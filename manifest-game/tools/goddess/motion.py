"""Goddess motion: real motion capture (CMU) retargeted to the 53-bone skeleton, plus authored hands and poses.

  . $S/env.sh; $PY tools/goddess/motion.py [--no-sheets]     writes $S/g3/{motion.json, motion.bin, motion_dense.json, motion_sample.js, motion_sheets/*.png}
  $PY tools/goddess/pack.py --motion $S/g3/motion_dense.json ...   (pack.py reads the dense variant)
Needs numpy, scipy, Pillow (and numba for the sheets), $S/g3/data/base_zoktay.npz and the BVH files:
  git clone --filter=blob:none --no-checkout https://github.com/una-dinosauria/cmu-mocap $S/mocap/cmu   (or set CMU to the clone)
  git -C $S/mocap/cmu sparse-checkout set data/015 data/018 data/040 data/060 data/061 data/094 data/113 data/120 data/137 data/141 data/143; git -C $S/mocap/cmu checkout

SOURCE AND TERMS. CMU Graphics Lab Motion Capture Database, BVH conversion by Bruce Hahne (cgspeed.com). mocap.cs.cmu.edu: "This data is free for
use in research and commercial projects worldwide." README of the conversion: "CMU places no restrictions on the use of the original dataset, and
I (Bruce) place no additional restrictions on the use of this particular BVH conversion." Requested credit: "The data used in this project was
obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."

FORMAT. Everything little endian and 16 bit; +Y up, +Z her front, +X her left, metres, 30 fps.
motion.json  {version, fps, bones:[53 names], posScale, credit, licence, mic:{right hand socket}, clips:{name:{
    kind 'idle'|'dance'|'greet'|'finale', goddess, n (frames), duration = (n-1)/fps, loop (true: frame n-1 repeats frame 0),
    source (CMU trial), dance only: beats per loop, bpm, firstBeat (s), offset (firstBeat in beats),
    greet only: idleIn, idleOut (s, where in idle_<goddess> the greeting starts and ends), finale only: loopStart, loopEnd (s),
    pos: [keys, at],  rot: [[bone, keys, at], ...] }}}      at = index into motion.bin seen as Int16Array
motion.bin   per track: `keys` uint16 frame numbers (strictly rising, first 0, last n-1; a single key = constant), then the values:
    rotations keys*4 int16 x y z w / 32767, local to the parent (rest pose = identity everywhere; neighbouring keys share a hemisphere, so
    plain lerp + normalise is right); pelvis position keys*3 int16 / posScale. Bones without a track are identity.
motion_dense.json  the same clips unreduced: rot [n][53][4], pos [n][3], for pack.py.
Dances follow the music with  time = (beat + offset) * duration / beats, so that whole beats fall on the accents.
"""
import os, sys, json, glob, numpy as np
from scipy.signal import butter, filtfilt
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.optimize import minimize

S = os.environ.get('S', '/tmp/claude-0/s/621235855088/scratchpad')
OUT = S + '/g3/'
CMU = os.environ.get('CMU', S + '/mocap/cmu') + '/data/'
FPS = 30

# ---------------------------------------------------------------- skeleton
_d = np.load(OUT + 'data/base_zoktay.npz', allow_pickle=False)
BONES = [str(b) for b in _d['bones']]; PAR = _d['parent'].astype(int); HEAD = _d['head'].astype(float); TAIL = _d['tail'].astype(float)
NB = len(BONES); B = {b: i for i, b in enumerate(BONES)}
OFF = np.array([HEAD[i] - HEAD[PAR[i]] if PAR[i] >= 0 else HEAD[i] for i in range(NB)])
X, Y, Z = np.eye(3)

# ---------------------------------------------------------------- small maths (all vectorised over leading axes)
def nrm(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def T_(m): return np.swapaxes(m, -1, -2)
def mv(m, v): return np.einsum('...ij,...j->...i', m, v)
def qmat(q):
    x, y, z, w = np.moveaxis(q, -1, 0)
    return np.stack([1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), 2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), 2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)], -1).reshape(q.shape[:-1] + (3, 3))
def matq(m):
    m = np.asarray(m, float); sh = m.shape[:-2]; m = m.reshape(-1, 3, 3)
    K = np.empty((len(m), 4, 4)); a = m
    K[:, 0, 0] = a[:,0,0]-a[:,1,1]-a[:,2,2]; K[:, 1, 1] = a[:,1,1]-a[:,0,0]-a[:,2,2]; K[:, 2, 2] = a[:,2,2]-a[:,0,0]-a[:,1,1]; K[:, 3, 3] = a[:,0,0]+a[:,1,1]+a[:,2,2]
    K[:, 0, 1] = K[:, 1, 0] = a[:,1,0]+a[:,0,1]; K[:, 0, 2] = K[:, 2, 0] = a[:,2,0]+a[:,0,2]; K[:, 1, 2] = K[:, 2, 1] = a[:,2,1]+a[:,1,2]
    K[:, 0, 3] = K[:, 3, 0] = a[:,2,1]-a[:,1,2]; K[:, 1, 3] = K[:, 3, 1] = a[:,0,2]-a[:,2,0]; K[:, 2, 3] = K[:, 3, 2] = a[:,1,0]-a[:,0,1]
    q = np.linalg.eigh(K)[1][:, :, 3]; q *= np.where(q[:, 3:] < 0, -1, 1); return q.reshape(sh + (4,))
def qcont(q):
    """Hemisphere continuity along axis 0."""
    s = np.sign((q[1:] * q[:-1]).sum(-1, keepdims=True)); s[s == 0] = 1; q = q.copy(); q[1:] *= np.cumprod(s, 0); return q
def slerp(a, b, t):
    d = (a * b).sum(-1, keepdims=True); b = np.where(d < 0, -b, b); d = np.clip(abs(d), 0, 1); th = np.arccos(d); s = np.sin(th)
    ok = s > 1e-4; s_ = np.where(ok, s, 1)
    return nrm(np.where(ok, np.sin((1 - t) * th) / s_, 1 - t) * a + np.where(ok, np.sin(t * th) / s_, t) * b)
def mix(A, B_, t): return qmat(slerp(matq(A), matq(B_), np.asarray(t)[..., None]))          # rotation matrices
def rot(axis, ang):
    axis = nrm(np.asarray(axis, float)); ang = np.asarray(ang, float)[..., None] / 2; return qmat(np.concatenate([axis * np.sin(ang), np.broadcast_to(np.cos(ang), (axis * np.sin(ang)).shape[:-1] + (1,))], -1))
def rotvec(v): a = np.linalg.norm(v, axis=-1); return rot(np.where(a[..., None] > 1e-9, v, X), a)
def logrot(m): q = matq(m); a = 2 * np.arctan2(np.linalg.norm(q[..., :3], axis=-1), q[..., 3]); return nrm(q[..., :3]) * a[..., None]
def align(a, b):
    """Shortest rotation taking direction a to b."""
    a, b = np.broadcast_arrays(nrm(np.asarray(a, float)), nrm(np.asarray(b, float))); w = 1 + (a * b).sum(-1, keepdims=True); return qmat(nrm(np.concatenate([np.cross(a, b), np.maximum(w, 1e-6)], -1)))
def frame(d, h):
    """Orthonormal frame: x along d, z near h (columns)."""
    x = nrm(d); z = nrm(h - (h * x).sum(-1, keepdims=True) * x); return np.stack([x, np.cross(z, x), z], -1)
def twist_about(m, ax):
    """Signed angle of rotation m about unit axis ax (swing-twist)."""
    q = matq(m); a = 2 * np.arctan2((q[..., :3] * ax).sum(-1), q[..., 3]); return (a + np.pi) % (2 * np.pi) - np.pi
def smooth(x, s, loop=True): return gaussian_filter1d(x, s, axis=0, mode='wrap' if loop else 'nearest') if s > 0 else x
def smoothR(m, s, loop=True):
    """Gaussian smoothing of a rotation track (sign-invariant quaternion averaging)."""
    if s <= 0: return m
    q = matq(m); K = np.einsum('...i,...j->...ij', q, q); return qmat(np.linalg.eigh(smooth(K, s, loop))[1][..., :, 3])

# ---------------------------------------------------------------- BVH
def load_bvh(path, cut=7.0):
    """CMU BVH (120 fps, frame 0 = T-pose) -> names, T-pose G0/P0, low-passed 30 fps world rotations and joint positions."""
    L = open(path).read().split('\n'); names, par, off, st, i = [], [], [], [], 0; end = False
    while not L[i].startswith('MOTION'):
        t = L[i].split()
        if t:
            if t[0] in ('ROOT', 'JOINT'): names.append(t[1]); par.append(st[-1] if st else -1); cur = len(names) - 1; end = False
            elif t[0] == 'End': cur = -9; end = True
            elif t[0] == '{': st.append(cur)
            elif t[0] == '}': st.pop()
            elif t[0] == 'OFFSET' and not end: off.append([float(x) for x in t[1:4]])
        i += 1
    D = np.array([[float(x) for x in l.split()] for l in L[i + 3:] if l.strip()]); n = len(names); off = np.array(off)
    e = np.radians(D[:, 3:].reshape(len(D), n, 3)); R = rot(Z, e[..., 0]) @ rot(Y, e[..., 1]) @ rot(X, e[..., 2])
    def fk(R, p0):
        G = np.empty_like(R); P = np.empty(R.shape[:-1])
        for j in range(n):
            if par[j] < 0: G[:, j] = R[:, j]; P[:, j] = p0
            else: G[:, j] = G[:, par[j]] @ R[:, j]; P[:, j] = P[:, par[j]] + mv(G[:, par[j]], off[j])
        return G, P
    G0, P0 = fk(R[:1], D[:1, :3]); b, a = butter(3, cut / 60); pad = min(60, len(D) - 3)
    q = filtfilt(b, a, qcont(matq(R[1:])), axis=0, padlen=pad); p = filtfilt(b, a, D[1:, :3], axis=0, padlen=pad)
    G, P = fk(qmat(nrm(q))[::4], p[::4]); return dict(n={k: j for j, k in enumerate(names)}, G0=G0[0], P0=P0[0], G=G, P=P)
_src = {}
def source(clip):
    if clip not in _src:
        os.makedirs(S + '/mocap/cache', exist_ok=True); c = S + f'/mocap/cache/{clip}.npz'
        if not os.path.exists(c):
            a = clip.split('_')[0]; r = load_bvh(CMU + f'{int(a):03d}/{clip}.bvh'); np.savez(c, names=np.array(list(r['n'])), **{k: r[k] for k in ('G0', 'P0', 'G', 'P')})
        z = np.load(c); _src[clip] = dict(n={str(k): j for j, k in enumerate(z['names'])}, **{k: z[k] for k in ('G0', 'P0', 'G', 'P')})
    return _src[clip]

# ---------------------------------------------------------------- retarget: source -> world-space track
UPLEN = {s: np.linalg.norm(HEAD[B['lowerarm_' + s]] - HEAD[B['upperarm_' + s]]) for s in 'lr'}; LOLEN = {s: np.linalg.norm(HEAD[B['hand_' + s]] - HEAD[B['lowerarm_' + s]]) for s in 'lr'}
THIGH = np.linalg.norm(HEAD[B['calf_l']] - HEAD[B['thigh_l']]); CALF = np.linalg.norm(HEAD[B['foot_l']] - HEAD[B['calf_l']]); ANK = HEAD[B['foot_l']][1]; BALLY = HEAD[B['ball_l']][1]
def restdir(a, b): return nrm(HEAD[B[b]] - HEAD[B[a]])
HANDF = {}  # rest hand frame: x along the fingers, z = back of the hand (out of the knuckles)
for s in 'lr':
    f = nrm(HEAD[B['middle_01_' + s]] - HEAD[B['hand_' + s]]); w = HEAD[B['pinky_01_' + s]] - HEAD[B['index_01_' + s]]; HANDF[s] = frame(f, np.cross(f, w) * (1 if s == 'l' else -1))
ARMF = {s: frame(restdir('upperarm_' + s, 'lowerarm_' + s), np.cross(restdir('upperarm_' + s, 'lowerarm_' + s), restdir('lowerarm_' + s, 'hand_' + s))) for s in 'lr'}
FARMF = {s: frame(restdir('lowerarm_' + s, 'hand_' + s), np.cross(restdir('upperarm_' + s, 'lowerarm_' + s), restdir('lowerarm_' + s, 'hand_' + s))) for s in 'lr'}
LEGF = {s: frame(restdir('thigh_' + s, 'calf_' + s), X) for s in 'lr'}; CALFF = {s: frame(restdir('calf_' + s, 'foot_' + s), X) for s in 'lr'}
SIDE = {'l': 'Left', 'r': 'Right'}

def retarget(clip, a=0, b=None, travel=1., mirror=False, loose=1.):
    """World-space track for frames a..b: rotations of the main bones (rest = identity), pelvis, ball and pole data."""
    q = source(clip); n = q['n']; G, P = q['G'][a:b], q['P'][a:b]; D = G @ T_(q['G0'])[None]; J = lambda k: P[:, n[k]]; T = len(P); t = {}
    leg = np.mean([np.linalg.norm(q['P0'][n[c + 'Leg']] - q['P0'][n[c + 'UpLeg']]) + np.linalg.norm(q['P0'][n[c + 'Foot']] - q['P0'][n[c + 'Leg']]) for c in ('Left', 'Right')]); k = (THIGH + CALF) / leg
    full = P if T >= 60 else q['P']; ay = np.percentile(np.minimum(full[:, n['LeftFoot'], 1], full[:, n['RightFoot'], 1]), 8); ty = np.percentile(np.minimum(full[:, n['LeftToeBase'], 1], full[:, n['RightToeBase'], 1]), 8)
    c = J('Hips')[:, [0, 2]].mean(0)
    def pos(p, y0, yt): o = np.empty_like(p); o[:, 0] = (p[:, 0] - c[0]) * k * travel; o[:, 2] = (p[:, 2] - c[1]) * k * travel; o[:, 1] = yt + (p[:, 1] - y0) * k; return o
    R = {'pelvis': D[:, n['Hips']], 'spine_01': D[:, n['LowerBack']], 'spine_02': D[:, n['Spine']], 'spine_03': D[:, n['Spine1']], 'neck_01': mix(D[:, n['Neck']], D[:, n['Neck1']], np.full(T, .6)), 'head': D[:, n['Head']]}
    if T >= 60:   # floor drift: outside of real jumps the lowest foot part rests on the floor
        gl = [np.minimum(pos(J(c_ + 'ToeBase'), ty, BALLY)[:, 1] - BALLY, pos(J(c_ + 'Foot'), ay, ANK)[:, 1] - ANK) for c_ in SIDE.values()]; drift = smooth(np.minimum(*gl), 4, False)
        pos0 = pos; pos = lambda p, y0, yt: pos0(p, y0, yt) - drift[:, None] * Y
    hipm = pos((J('LeftUpLeg') + J('RightUpLeg')) / 2, ay, ANK); t['pelvis'] = hipm + mv(R['pelvis'], HEAD[B['pelvis']] - (HEAD[B['thigh_l']] + HEAD[B['thigh_r']]) / 2)
    for s, c_ in SIDE.items():
        sg = 1 if s == 'l' else -1; u = J(c_ + 'ForeArm') - J(c_ + 'Arm'); l = J(c_ + 'Hand') - J(c_ + 'ForeArm')
        # elbow hinge: measured bend normal, falling back on the clip-average hinge in upper-arm space when nearly straight
        cr = np.cross(nrm(u), nrm(l)); bend = np.linalg.norm(cr, axis=-1); Ga = D[:, n[c_ + 'Arm']]; loc = mv(T_(Ga), cr); av = nrm((loc * (bend > .3)[:, None]).sum(0) + 1e-6 * Y)
        w = sm(.12, .4, bend)[:, None]; h = nrm(nrm(cr) * w + mv(Ga, av) * (1 - w)); R['upperarm_' + s] = frame(u, h) @ ARMF[s].T; R['lowerarm_' + s] = frame(l, h) @ FARMF[s].T
        R['hand_' + s] = D[:, n[c_ + 'Hand']] @ frame(q['P0'][n[c_ + 'HandIndex1']] - q['P0'][n[c_ + 'Hand']], Y) @ HANDF[s].T   # T-pose palms face the floor
        kn = J(c_ + 'Leg') - J(c_ + 'UpLeg'); an = J(c_ + 'Foot') - J(c_ + 'Leg'); cr = np.cross(nrm(kn), nrm(an)); bd = np.linalg.norm(cr, axis=-1)[:, None]; w = sm(.1, .35, bd); xh = mv(D[:, n[c_ + 'UpLeg']], X)
        w = w * sm(.35, .75, (nrm(cr) * xh).sum(-1))[:, None]; t['pole_' + s] = nrm(nrm(cr) * w + xh * (1 - w))   # knee hinge axis (rest: +X)
        DF = D[:, n[c_ + 'Foot']]; toe = pos(J(c_ + 'ToeBase'), ty, BALLY); ank = pos(J(c_ + 'Foot'), ay, ANK); sp = np.linalg.norm(np.gradient(toe, axis=0), axis=-1) * FPS
        con = (1 - sm(.030, .060, toe[:, 1] - BALLY)) * (1 - sm(.25 * loose, .65 * loose, smooth(sp, .8, False))); t['sl_' + s] = sp + 8 * np.maximum(toe[:, 1] - BALLY, 0); flat = con * (1 - sm(.012, .045, ank[:, 1] - ANK))
        m = flat > .6
        if m.sum() < 5: m = flat >= np.percentile(flat, 85)
        A = align(Y, np.median(mv(T_(DF[m]), Y), 0)); R['foot_' + s] = DF @ A
        lat = np.linalg.norm((q['P0'][n['LeftUpLeg']] - q['P0'][n['RightUpLeg']])[[0, 2]]) / 2 * k; hw = abs(HEAD[B['thigh_l']][0]); fwd = nrm(R['pelvis'][:, :, 0] * [1, 0, 1])
        t['ball_' + s] = toe + fwd * (hw - lat) * sg; t['con_' + s] = con; t['flat_' + s] = flat
        t['srcank_' + s] = ank + fwd * (hw - lat) * sg
    a, b_ = t.pop('sl_l'), t.pop('sl_r'); none = (t['con_l'] < .5) & (t['con_r'] < .5)   # somebody has to carry the weight: the slower, lower foot
    for s, v, o in (('l', a, b_), ('r', b_, a)): t['con_' + s] = np.where(none & (v <= o) & (v < 1.1 * loose), .6, t['con_' + s])
    t['R'] = R; return mirrored(t) if mirror else t
def mirrored(t):
    M = np.diag([-1., 1, 1]); f = lambda k: k[:-1] + {'l': 'r', 'r': 'l'}[k[-1]] if k[-2:] in ('_l', '_r') else k; o = {}
    for k, v in t.items():
        if k == 'R': o[k] = {f(b): M @ m @ M for b, m in v.items()}
        elif k.startswith('pole'): o[f(k)] = v * [1, -1, -1]
        elif k == 'beta': o[k] = v
        elif v.ndim == 2: o[f(k)] = v * [-1, 1, 1]
        else: o[f(k)] = v
    return o

# ---------------------------------------------------------------- loop, facing, posture
def tmap(t, f):
    """Apply f(array, is_rotation) to every channel of a track."""
    return {k: ({b: f(m, True) for b, m in v.items()} if k == 'R' else f(v, False)) for k, v in t.items()}
def close_loop(t, a, n, N):
    """Loop a..a+n: the last N frames are cross-faded with the N frames preceding a, so frame n continues into frame 0."""
    w = sm(0, 1, (np.arange(N) + 1) / (N + 1))
    def f(v, r):
        o = v[a:a + n].copy(); pre = v[a - N:a]; o[-N:] = mix(o[-N:], pre, w) if r else o[-N:] * (1 - w.reshape((-1,) + (1,) * (v.ndim - 1))) + pre * w.reshape((-1,) + (1,) * (v.ndim - 1)); return o
    return tmap(t, f)
def yaw_of(G): return np.unwrap(np.arctan2(G[..., 0, 2], G[..., 2, 2]))
def turn(t, ang, pivot):
    """Rotate the whole track about vertical by ang (per frame) around pivot (xz per frame)."""
    Q = rot(Y, ang); pv = pivot * [1, 0, 1]; o = {}
    for k, v in t.items():
        if k == 'R': o[k] = {b: Q @ m for b, m in v.items()}
        elif k.startswith('pole'): o[k] = mv(Q, v)
        elif v.ndim == 2: o[k] = mv(Q, v - pv) + pv
        else: o[k] = v
    return o
def calm(t, yawk=.5, travk=.3, sig=20, loop=True, face=0.):
    """Stay on the pedestal: compress slow turning (about the pelvis) and slow travel; quick accents survive untouched."""
    y = yaw_of(t['R']['pelvis']); mid = np.median(y) if yawk > 0 else 0; low = smooth(y - y[0] - (y[-1] - y[0]) * 0, sig, loop) + y[0]; t = turn(t, -(1 - yawk) * (low - mid) - mid + np.radians(face), t['pelvis']); p = t['pelvis'] * [1, 0, 1]
    d = smooth(p, sig, loop) * (1 - travk) + p.mean(0) * travk; o = dict(t)
    for k in ('pelvis', 'ball_l', 'ball_r'): o[k] = t[k] - d
    return o
CORE = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head']
def posture(t, keep=(.5, .45, .4, .35, .3, .25), lift=0., gaze=.55, tuck=4., still=1.):
    """Remove most of the clip-average pitch/yaw of the spine relative to the heading (keeps contrapposto roll); gaze pulls the head to the front."""
    yaw = smooth(yaw_of(t['R']['pelvis']), 12); H = rot(Y, yaw); o = dict(t); o['R'] = dict(t['R'])
    for b, k in zip(CORE, keep):
        L = T_(H) @ t['R'][b]; q = matq(L);  M = qmat(np.linalg.eigh(q.T @ q)[1][:, 3]); v = logrot(M); c = rotvec(v * [k, k, .8] - [np.radians(tuck) * {'pelvis': 1, 'spine_01': .5}.get(b, 0) + (lift if b != 'pelvis' else 0), 0, 0]); dv = logrot(M.T @ L); o['R'][b] = H @ M @ rotvec(dv * still) @ M.T @ c
    hy = yaw_of(o['R']['head']); hy = (hy + np.pi) % (2 * np.pi) - np.pi; o['R']['head'] = rot(Y, -gaze * hy) @ o['R']['head']; ny = (yaw_of(o['R']['neck_01']) + np.pi) % (2 * np.pi) - np.pi; o['R']['neck_01'] = rot(Y, -gaze * .5 * ny) @ o['R']['neck_01']
    return o

# ---------------------------------------------------------------- feet
from body import group
BODYV = _d['V'].astype(float); W = _d['W'].astype(float); _bv = np.zeros(len(BODYV), bool); _bv[group('body')] = 1
SOLE = {s: np.where(_bv & ((W[:, B['foot_' + s]] + W[:, B['ball_' + s]]) > .6) & (BODYV[:, 1] < .035))[0] for s in 'lr'}
def runs(m):
    """Circular runs of True as lists of indices."""
    n = len(m)
    if m.all(): return [np.arange(n)]
    k = int(np.where(~m)[0][0]); r = np.roll(m, -k); e = np.flatnonzero(np.diff(np.concatenate([[0], r.astype(int), [0]]))); return [(np.arange(a, b) + k) % n for a, b in zip(e[::2], e[1::2])]
def fill(off, m):
    """Circularly interpolate offsets defined where m is True across the gaps with smoothstep."""
    if m.all() or not m.any(): return off if m.any() else off * 0
    o = off.copy(); n = len(m)
    for g in runs(~m):
        a, b = off[(g[0] - 1) % n], off[(g[-1] + 1) % n]; w = sm(0, 1, (np.arange(len(g)) + 1) / (len(g) + 1))[:, None]; o[g] = a * (1 - w) + b * w
    return o
def planted(con, minrun=4):
    m = con > .5
    for r in runs(m) if m.any() else []:
        if len(r) < minrun and len(r) < len(m): m[r] = False
    for r in runs(~m) if m.any() else []:
        if len(r) <= 3 and len(r) < len(m): m[r] = True
    return m
def stance(t, minrun=4):
    """Planted masks of both feet; short moments with neither foot planted become a clean hand-over from the leaving to the arriving foot."""
    m = {s: planted(t['con_' + s], minrun) for s in 'lr'}; n = len(m['l']); none = ~(m['l'] | m['r'])
    if none.any() and not none.all():
        for r in runs(none):
            a, b = (r[0] - 1) % n, (r[-1] + 1) % n; out = 'l' if m['l'][a] else 'r'; into = 'l' if m['l'][b] else 'r'
            if len(r) <= 9: h = (len(r) + 1) // 2; m[out][r[:h]] = True; m[into][r[h:]] = True
    return m
def relative(t):
    """Express the feet relative to the pelvis and the pelvis by its velocity, so travel can be re-planned."""
    o = dict(t); p = t['pelvis'] * [1, 0, 1]; o['vel'] = np.gradient(p, axis=0); o['pelvis'] = t['pelvis'] - p; o['ball_l'] = t['ball_l'] - p; o['ball_r'] = t['ball_r'] - p; return o
def settle(t, maxr=.16, sway=1.):
    """Re-plan the pelvis path on the pedestal: least squares over the loop so that planted feet stay where they land, leg geometry and
    accelerations match the recording, and the path stays inside maxr. The stretch of a travelling step is moved into the swing phase."""
    import scipy.sparse as sp, scipy.sparse.linalg as sl
    n = len(t['pelvis']); st = stance(t); con = {s: runs(st[s]) if st[s].any() else [] for s in 'lr'}; nc = sum(map(len, con.values())); v = t['vel'][:, [0, 2]] * sway; v = v - v.mean(0); acc = v - np.roll(v, 1, 0); beta = .02
    r_, c_, d_, rhs, k, ci = [], [], [], [], 0, n
    for s in 'lr':
        rel = t['ball_' + s][:, [0, 2]]
        for run in con[s]:
            for f in run: r_ += [k, k]; c_ += [f, ci]; d_ += [1, -1]; rhs.append(-rel[f]); k += 1
            ci += 1
    I = np.arange(n); D2 = sp.csr_matrix((np.r_[np.ones(n), -2 * np.ones(n), np.ones(n)], (np.r_[I, I, I], np.r_[(I + 1) % n, I, (I - 1) % n])), (n, n + nc)); D1 = sp.csr_matrix((np.r_[np.ones(n), -np.ones(n)], (np.r_[I, I], np.r_[(I + 1) % n, I])), (n, n + nc)); P0 = sp.csr_matrix((np.ones(n), (I, I)), (n, n + nc)); A0 = sp.csr_matrix((d_, (r_, c_)), (k, n + nc)) if k else sp.csr_matrix((0, n + nc)); R0 = np.array(rhs).reshape(-1, 2)
    for _ in range(40):
        A = sp.vstack([3 * A0, 25 * D2, 2 * D1, np.sqrt(beta) * P0]).tocsc(); b = np.concatenate([3 * R0, 25 * acc[(I + 1) % n], 2 * v, np.zeros((n, 2))]); x = np.stack([sl.spsolve((A.T @ A + 1e-9 * sp.eye(n + nc)).tocsc(), A.T @ b[:, i]) for i in (0, 1)], 1)[:n]; x = x - (x.max(0) + x.min(0)) / 2
        if np.linalg.norm(x, axis=1).max() < maxr: break
        beta *= 1.5
    o = dict(t); q = np.stack([x[:, 0], np.zeros(n), x[:, 1]], 1); o['pelvis'] = t['pelvis'] + q; o['ball_l'] = t['ball_l'] + q; o['ball_r'] = t['ball_r'] + q; o['beta'] = np.array([beta]); return o
def part(t, gap=.14, loop=True):
    """Keep the feet (and with them the shins) from passing through each other: planted feet are re-placed, stepping feet go around."""
    st = stance(t); n = len(t['pelvis']); f = {s: nrm(t['R']['foot_' + s][:, :, 2] * [1, 0, 1]) for s in 'lr'}; lat = nrm(t['R']['pelvis'][:, :, 0] * [1, 0, 1]); t = dict(t); us = (-.02, .05, .12)   # samples from the ball towards the heel
    for _ in range(120):
        pts = {s: np.stack([t['ball_' + s] * [1, 0, 1] - f[s] * u for u in us], 1) for s in 'lr'}; d = pts['l'][:, :, None] - pts['r'][:, None]; D = np.linalg.norm(d, axis=-1).reshape(n, -1); j = D.argmin(1); v = d.reshape(n, -1, 3)[np.arange(n), j]; D = D[np.arange(n), j]
        need = np.maximum(gap - D, 0) * (abs(t['ball_l'][:, 1] - t['ball_r'][:, 1]) < .15)
        if need.max() < .004: break
        push = nrm(v + lat * .01 * np.where((v * lat).sum(1, keepdims=True) < 0, -1, 1)) * need[:, None]
        for s, g in (('l', .5), ('r', -.5)):
            o = push * g; q = np.zeros_like(o)
            for r in (runs(st[s]) if st[s].any() else []): k = np.linalg.norm(o[r], axis=1).argmax(); q[r] = o[r][k]
            q = np.where(st[s][:, None], q, 0); q = fill(q, st[s]); sw = ~st[s]; q[sw] += smooth(o * sw[:, None], 1.5, loop)[sw]; t['ball_' + s] = t['ball_' + s] + q
    return t
def feet(t, minrun=4):
    """Foot locking: planted balls hold one spot, soles flat, heel lifts kept; returns ball position, foot and toe rotations, planted mask."""
    o = {}; st = stance(t, minrun)
    for s in 'lr':
        ball = t['ball_' + s].copy(); flat = t['flat_' + s]; F = t['R']['foot_' + s]; m = st[s]
        off = np.zeros_like(ball); lk = 0
        for r in runs(m): c = np.median(ball[r], 0); c[1] = BALLY; off[r] = c - ball[r]; lk = max(lk, np.linalg.norm(off[r][:, [0, 2]], axis=1).max())
        ball = ball + fill(off, m); w = smooth(m.astype(float), 1.3); fl = smooth(np.where(m, flat, 0), 1.6)
        f = F[:, :, 2]; yaw = np.unwrap(np.arctan2(f[:, 0], f[:, 2])); pitch = np.arcsin(np.clip(-f[:, 1], -1, 1)); roll = np.arcsin(np.clip(F[:, 1, 0], -1, 1))
        ys = smooth(yaw, 1.5)   # hold the yaw of flat feet
        yo = np.zeros((len(yaw), 1))
        for r in runs(m & (flat > .5)):
            if np.ptp(ys[r]) < np.radians(18): yo[r, 0] = np.median(ys[r]) - ys[r]
        ys = ys + smooth(fill(yo, m & (flat > .5)) if (m & (flat > .5)).any() else yo, 1.5)[:, 0]
        pitch = np.clip(pitch, -.5, 1.05); pitch = pitch * (1 - fl) * np.where(pitch < 0, 1 - w, 1); roll = np.clip(roll, -.5, .5) * (1 - w)
        G = rot(Y, ys) @ rot(X, pitch) @ rot(Z, roll); toe = rot(Y, ys) @ rot(X, pitch * (1 - np.maximum(w, .0)) * .75) @ rot(Z, roll)
        o['lock_' + s] = lk; o['m_' + s] = m; o['G_' + s] = G; o['toe_' + s] = toe
        fb, bb = B['foot_' + s], B['ball_' + s]; wt = (W[SOLE[s], bb] / (W[SOLE[s], bb] + W[SOLE[s], fb]))[None, :]; P = BODYV[SOLE[s]]
        yb = np.einsum('tj,vj->tv', toe[:, 1], P - HEAD[bb]); yf = np.einsum('tj,vj->tv', G[:, 1], P - HEAD[bb]); low = (ball[:, 1:2] + yb * wt + yf * (1 - wt)).min(1)
        clear = np.zeros(len(ball))   # a stepping foot clears the floor in proportion to its stride instead of skimming over it
        for r in (runs(~m) if m.any() else []):
            x = ball[r][:, [0, 2]]; d = np.linalg.norm(x - x[:1], axis=1).max(); u = (np.arange(len(r)) + 1) / (len(r) + 1); clear[r] = min(.035, .30 * d) * np.sin(np.pi * u) ** .7
        ball[:, 1] += np.maximum(clear - low, 0); o['ball_' + s] = ball; o['low_' + s] = np.maximum(low, clear)
    return o

# ---------------------------------------------------------------- torso collision field (height table of superellipses in rest space)
_core = [B[b] for b in CORE + ['clavicle_l', 'clavicle_r', 'thigh_l', 'thigh_r']]; _tv = BODYV[_bv & (W[:, _core].sum(1) > .75)]
_ys = np.arange(.80, 1.70, .02); _tab = []
for y in _ys:
    q = _tv[abs(_tv[:, 1] - y) < .02]; q = q[abs(q[:, 0]) < .19] if y < 1.36 else q
    _tab.append([abs(q[:, 0]).max(), q[:, 2].max(), q[:, 2].min()] if len(q) else _tab[-1])
_tab = gaussian_filter1d(np.array(_tab), 1, axis=0)
TB = [B[b] for b in CORE]; TBY = np.array([.93, 1.005, 1.08, 1.24, 1.47, 1.63]); TBS = np.array([.05, .035, .05, .09, .04, .08])
def torso_push(p, G, P, margin):
    """Outward push (world) for points p (T,3) penetrating the inflated torso."""
    L = mv(T_(G[:, TB]), p[:, None] - P[:, TB]) + HEAD[TB]; w = np.exp(-.5 * ((L[..., 1] - TBY) / TBS) ** 2) + 1e-9; w /= w.sum(1, keepdims=True); q = (L * w[..., None]).sum(1); y = q[:, 1]
    a, zf, zb = [np.interp(y, _ys, _tab[:, i]) for i in range(3)]; a = a + margin; cz = (zf + zb) / 2; b = (zf - zb) / 2 + margin; u = np.stack([q[:, 0] / a, (q[:, 2] - cz) / b], -1); r = (abs(u) ** 2.4).sum(-1) ** (1 / 2.4) + 1e-6
    g = nrm(np.stack([np.sign(u[:, 0]) * abs(u[:, 0]) ** 1.4 / a, 0 * r, np.sign(u[:, 1]) * abs(u[:, 1]) ** 1.4 / b], -1)); rad = np.linalg.norm(q[:, [0, 2]] - np.stack([0 * cz, cz], -1), axis=-1) / r
    dep = np.clip(1 - r, 0, 1) * rad * ((y > .8) & (y < 1.70)); return np.einsum('tk,tkij,tj->ti', w, G[:, TB], g) * dep[:, None], dep
def capsule_push(p, a, b, ra, rb):
    d = b - a; t = np.clip(((p - a) * d).sum(-1) / (d * d).sum(-1), 0, 1); c = a + d * t[:, None]; v = p - c; l = np.linalg.norm(v, axis=-1); r = ra + (rb - ra) * t; dep = np.clip(r - l, 0, None); return nrm(v) * dep[:, None], dep

# ---------------------------------------------------------------- hands
def _fa(s):  # flexion axis of the fingers in rest space, positive curls into the palm
    return HANDF[s][:, 1] * 1.
FING = ['index', 'middle', 'ring', 'pinky']
# per finger (mcp, pip, dip flexion, spread) in degrees relative to the mesh rest pose; thumb: (oppose, in-palm, bend1, bend2)
FPOSE = {
 'rest':    dict(index=(0, 0, 0, 0), middle=(0, 0, 0, 0), ring=(0, 0, 0, 0), pinky=(0, 0, 0, 0), thumb=(0, 0, 0, 0)),
 'relaxed': dict(index=(6, 8, 3, -3), middle=(12, 12, 5, 0), ring=(17, 15, 7, 4), pinky=(20, 16, 7, 10), thumb=(6, 6, 6, 8)),
 'open':    dict(index=(-20, -14, -8, 3), middle=(-12, -10, -6, 0), ring=(-8, -9, -5, 1), pinky=(-14, -8, -4, 0), thumb=(-8, -6, -4, -6)),
 'grace':   dict(index=(-14, -6, -3, -2), middle=(6, 4, 1, 0), ring=(5, 5, 1, 4), pinky=(-12, -4, -1, 6), thumb=(8, 8, 2, 6)),
 'peace':   dict(index=(-22, -24, -14, 8), middle=(-20, -26, -16, -6), ring=(62, 68, 38, 4), pinky=(62, 66, 38, 13), thumb=(34, 26, 34, 34)),
 'fist':    dict(index=(58, 66, 34, -2), middle=(60, 70, 36, 0), ring=(62, 70, 36, 5), pinky=(60, 66, 36, 14), thumb=(30, 18, 30, 34)),
 'mic':     dict(index=(40, 46, 24, -2), middle=(44, 50, 28, 0), ring=(48, 52, 30, 5), pinky=(48, 50, 30, 13), thumb=(30, 6, 16, 18)),
}
def fingers(name, s):
    """Local rotation per finger bone for a named pose."""
    p = FPOSE[name]; ax = _fa(s); bk = HANDF[s][:, 2]; sg = 1 if s == 'l' else -1; o = {}
    for f in FING:
        a = np.radians(p[f]); d = nrm(HEAD[B[f'{f}_02_{s}']] - HEAD[B[f'{f}_01_{s}']])
        o[f'{f}_01_{s}'] = rot(bk, -sg * a[3]) @ rot(ax, a[0])
        o[f'{f}_02_{s}'] = rot(ax, a[1]); o[f'{f}_03_{s}'] = rot(ax, a[2])
    a = np.radians(p['thumb']); fd = HANDF[s][:, 0]; d = nrm(HEAD[B['thumb_03_' + s]] - HEAD[B['thumb_01_' + s]]); inx = nrm(np.cross(d, -bk)); acr = nrm(np.cross(d, ax * (-1)))
    side = HEAD[B['pinky_01_' + s]] - HEAD[B['index_01_' + s]]; bend = nrm(np.cross(d, side - (side @ d) * d))
    o['thumb_01_' + s] = rot(inx, a[0]) @ rot(bend, a[1]); o['thumb_02_' + s] = rot(bend, a[2]); o['thumb_03_' + s] = rot(bend, a[3]); return o

# ---------------------------------------------------------------- full-body solve
def ik(a, c, l1, l2, h, lim=.999):
    """Two-bone IK: joint between a and c in the plane normal to hinge h. Returns mid joint, reachable end."""
    d = c - a; L = np.linalg.norm(d, axis=-1, keepdims=True); L2 = np.minimum(L, (l1 + l2) * lim); L2 = np.maximum(L2, abs(l1 - l2) + .02); u = d / np.maximum(L, 1e-6); c = a + u * L2
    f = nrm(np.cross(u, h)); x = (l1 * l1 - l2 * l2 + L2 * L2) / (2 * L2); y = np.sqrt(np.maximum(l1 * l1 - x * x, 0)); return a + u * x + f * y, c
def softclip(x, lo, hi, k=.25):
    m, h = (lo + hi) / 2, (hi - lo) / 2; return m + h * np.tanh((x - m) / h) if k else np.clip(x, lo, hi)
def fkpos(G, pel):
    P = np.zeros((len(G), NB, 3)); P[:, 1] = pel
    for i in range(2, NB): P[:, i] = P[:, PAR[i]] + mv(G[:, PAR[i]], OFF[i])
    return P
def solve(t, fing=('relaxed', 'relaxed'), margin=.03, clav=1., loop=True, arms=None, kneeout=.35, bob=0., maxr=.17, cross=1.):
    """Turn a (looped) track into world rotations G (T,53,3,3) and pelvis positions."""
    n = len(t['pelvis']); G = np.tile(np.eye(3), (n, NB, 1, 1)); R = t['R']; pel = t['pelvis'].copy(); ft = feet(t); e_ = np.minimum(ft['low_l'], ft['low_r'])   # nobody hovers: if both feet are off the floor, set the lower one down
    for s in 'lr': ft['ball_' + s][:, 1] -= e_
    pel[:, 1] -= smooth(e_, 1.5, loop); info = dict(beta=float(t.get('beta', [0])[0]))
    # soft radius limit of the pelvis, feet follow so that nothing slides
    c = pel[:, [0, 2]].mean(0); 
    for k in ('l', 'r'): ft['ball_' + k][:, [0, 2]] -= c
    pel[:, [0, 2]] -= c; r = np.linalg.norm(pel[:, [0, 2]], axis=1).max()
    info['shrink'] = min(1, maxr / r)
    if r > maxr:
        for v in (pel, ft['ball_l'], ft['ball_r']): v[:, [0, 2]] *= maxr / r
    for b in CORE: G[:, B[b]] = R[b]
    hips = {s: HEAD[B['thigh_' + s]] - HEAD[B['pelvis']] for s in 'lr'}; ank = {}
    for s in 'lr': ank[s] = ft['ball_' + s] - mv(ft['G_' + s], HEAD[B['ball_' + s]] - HEAD[B['foot_' + s]])
    # lower the pelvis where a planted leg would be over-stretched
    need = np.zeros(n)
    for s in 'lr':
        h = pel + mv(G[:, 1], hips[s]); d = ank[s] - h; hor = np.linalg.norm(d[:, [0, 2]], axis=1); L = (THIGH + CALF) * .997; top = ank[s][:, 1] + np.sqrt(np.maximum(L * L - hor * hor, .2)); need = np.maximum(need, np.where(ft['m_' + s] | (ft['low_' + s] - e_ < .012), h[:, 1] - top, 0))
    pel[:, 1] -= smooth(maximum_filter1d(np.maximum(need, 0), 7, mode='wrap' if loop else 'nearest'), 2., loop); pel[:, 1] += bob; info['drop'] = need.max(); info['lock'] = (ft['lock_l'], ft['lock_r'])
    for s in 'lr':
        h = pel + mv(G[:, 1], hips[s]); fx = ft['G_' + s][:, :, 0]; pole = nrm(t['pole_' + s] * (1 - kneeout) + fx * kneeout); pole = nrm(smooth(pole, 1., loop)); k, a = ik(h, ank[s], THIGH, CALF, pole)
        G[:, B['thigh_' + s]] = frame(k - h, pole) @ LEGF[s].T; G[:, B['calf_' + s]] = frame(a - k, pole) @ CALFF[s].T; G[:, B['foot_' + s]] = ft['G_' + s]; G[:, B['ball_' + s]] = ft['toe_' + s]
        info['miss_' + s] = np.linalg.norm(a - ank[s], axis=1).max()
    for s in 'lr':
        for b in ('upperarm_', 'lowerarm_', 'hand_'): G[:, B[b + s]] = R[b + s]
    # clavicles follow the arms (scapulo-humeral rhythm)
    S3 = G[:, B['spine_03']]
    for _ in range(2 if arms else 1):
        for s in 'lr':
            sg = 1 if s == 'l' else -1; d = mv(T_(S3), mv(G[:, B['upperarm_' + s]], restdir('upperarm_' + s, 'lowerarm_' + s))); up = np.arcsin(np.clip(d[:, 1], -1, 1)); el = sm(-.9, 1.25, up) * np.radians(27) * clav - np.radians(3); fw = np.clip(d[:, 2] - np.clip(-d[:, 0] * sg, 0, 1) * -.5, -1, 1) * np.radians(11) * clav
            G[:, B['clavicle_' + s]] = S3 @ smoothR(rot(Z, sg * el) @ rot(Y, -sg * fw), 1., loop)
        if arms: arms(G, pel)
    arm_solve(G, pel, margin, loop, info, cross); despike(G, loop)
    for s, name in zip('lr', fing):   # name, or (name, other name, weight per frame)
        if isinstance(name, str): f_ = fingers(name, s)
        else: A_, B_ = fingers(name[0], s), fingers(name[1], s); f_ = {b: mix(np.tile(A_[b], (n, 1, 1)), np.tile(B_[b], (n, 1, 1)), name[2]) for b in A_}
        for b, r in f_.items(): i = B[b]; G[:, i] = G[:, PAR[i]] @ r
    info['m'] = {s: ft['m_' + s] for s in 'lr'}
    return dict(G=G, pel=pel, info=info)
def despike(G, loop, lo=17., hi=30.):
    """Where an arm bone turns faster than a graceful human arm (pole flips, mocap snaps) blend towards a smoothed track."""
    for s in 'lr':
        ix = [B[b + s] for b in ('upperarm_', 'lowerarm_', 'hand_')]
        for _ in range(3):
            q = matq(G[:, ix]); d = np.degrees(2 * np.arccos(np.clip(abs((q * np.roll(q, 1, 0)).sum(-1)), 0, 1))).max(1)
            if not loop: d[0] = 0
            d = np.maximum(d, np.roll(d, -1)); 
            if d.max() < lo: break
            w = smooth(maximum_filter1d(sm(lo, hi, d), 7, mode='wrap' if loop else 'nearest'), 2., loop)
            for i in ix: G[:, i] = mix(G[:, i], smoothR(G[:, i], 2.2, loop), w)
PTS = {'el': .035, 'fm': .03, 'wr': .024, 'pa': .03, 'tip': .012}
def arm_solve(G, pel, margin, loop, info, cross=1.):
    """Keep arms out of the torso / thighs / head / each other, limit elbows and wrists, spread forearm twist."""
    P = fkpos(G, pel); E, Wr, Sh, H, hin = {}, {}, {}, {}, {}; palm = {s: (HEAD[B['middle_01_' + s]] - HEAD[B['hand_' + s]]) for s in 'lr'}; tip = {s: (TAIL[B['middle_03_' + s]] - HEAD[B['hand_' + s]]) for s in 'lr'}
    for s in 'lr': Sh[s] = P[:, B['upperarm_' + s]]; E[s] = P[:, B['lowerarm_' + s]].copy(); Wr[s] = P[:, B['hand_' + s]].copy(); H[s] = G[:, B['hand_' + s]]; hin[s] = mv(G[:, B['upperarm_' + s]], ARMF[s][:, 2])
    dmax = 0
    for rnd in range(5):
        E0 = {s: E[s].copy() for s in 'lr'}; W0 = {s: Wr[s].copy() for s in 'lr'}
        for it in range(8):
            for s in 'lr':
                q = 'r' if s == 'l' else 'l'; e, w = E[s], Wr[s]; pts = [('el', e), ('fm', (e + w) / 2), ('wr', w), ('pa', w + mv(H[s], palm[s])), ('tip', w + mv(H[s], tip[s]))]; de = np.zeros_like(e); dw = np.zeros_like(w)
                for name, p in pts:
                    v, dep = torso_push(p, G, P, margin + PTS[name])
                    for k in 'lr': v2, _ = capsule_push(p, P[:, B['thigh_' + k]], P[:, B['calf_' + k]], .085 + margin + PTS[name], .06 + margin + PTS[name]); v = v + v2 * (name != 'el')
                    if name != 'el':
                        v2, _ = capsule_push(p, E[q], Wr[q], .045 + PTS[name], .035 + PTS[name]); v3, _ = capsule_push(p, Wr[q], Wr[q] + mv(H[q], tip[q]), .035 + PTS[name], .015 + PTS[name]); v = v + (v2 + v3) * .5 * cross
                    if name == 'el': de += v
                    elif name == 'fm': de += v * .6; dw += v * .9
                    else: dw = np.where((np.linalg.norm(v, axis=1) > np.linalg.norm(dw, axis=1))[:, None], v, dw)
                E[s] = e + de * .7; Wr[s] = w + dw * .7
                for _ in range(3): Wr[s] = E[s] + nrm(Wr[s] - E[s]) * LOLEN[s]; E[s] = Sh[s] + nrm(E[s] - Sh[s]) * UPLEN[s]
                Wr[s] = E[s] + nrm(Wr[s] - E[s]) * LOLEN[s]
        for s in 'lr':
            sg_ = [3., 2.5, 2., 1.5, 1.][rnd]; de = E[s] - E0[s]; dw = Wr[s] - W0[s]; dmax = max(dmax, np.linalg.norm(dw, axis=1).max())
            if rnd < 4: de = smooth(de, sg_, loop); dw = smooth(dw, sg_, loop)
            E[s] = Sh[s] + nrm(E0[s] + de - Sh[s]) * UPLEN[s]; Wr[s] = E[s] + nrm(W0[s] + dw - E[s]) * LOLEN[s]
    info['armfix'] = dmax
    for s in 'lr':
        u = nrm(E[s] - Sh[s]); l = nrm(Wr[s] - E[s]); cr = np.cross(u, l); bd = np.linalg.norm(cr, axis=1); w = sm(.06, .25, bd)[:, None]; h = nrm(nrm(cr) * np.where((cr * hin[s]).sum(1, keepdims=True) < 0, np.where(bd[:, None] > .5, 1, -1), 1) * w + hin[s] * (1 - w)); h = nrm(smooth(h, .8, loop)); h = nrm(h - (h * u).sum(1, keepdims=True) * u)
        # minimum bend of 8 degrees keeps the elbow from locking or hyperextending
        ang = np.arctan2((np.cross(u, l) * h).sum(1), (u * l).sum(1)); a2 = np.radians(8) + np.log1p(np.exp((ang - np.radians(8)) * 14)) / 14; l = mv(rot(h, a2), u); info['elbow_' + s] = (np.degrees(a2.min()), np.degrees(a2.max()))
        U = frame(u, h) @ ARMF[s].T; F = frame(l, h) @ FARMF[s].T; ax = FARMF[s][:, 0]; Hr = T_(F) @ H[s]; tw = np.unwrap(twist_about(Hr, ax)); tw -= 2 * np.pi * np.round(np.median(tw) / 2 / np.pi); sw = rot(ax, -tw) @ Hr
        tw = smooth(softclip(tw, np.radians(-95), np.radians(95)), .8, loop); v = logrot(sw); hf = HANDF[s]; c = mv(hf.T, v); c[:, 0] *= .3; c[:, 1] = softclip(c[:, 1], np.radians(-58), np.radians(58)); c[:, 2] = softclip(c[:, 2], np.radians(-24), np.radians(24)); sw = rotvec(mv(hf, c))
        G[:, B['upperarm_' + s]] = U; G[:, B['lowerarm_' + s]] = F @ rot(ax, tw * .62); G[:, B['hand_' + s]] = F @ rot(ax, tw) @ sw
        info['twist_' + s] = (np.degrees(tw.min()), np.degrees(tw.max()))

# ---------------------------------------------------------------- skinning and a small software rasteriser for review sheets
def skin(G, pel, V=None, frames=None):
    V = BODYV if V is None else V; P = fkpos(G, pel); out = []
    for f in (range(len(G)) if frames is None else frames): Q = np.einsum('ijk,ik->ij', G[f], -HEAD) + P[f]; out.append(np.einsum('vb,bjk,vk->vj', W, G[f], V, optimize=True) + W @ Q)
    return np.array(out)
_R = None
def raster_init():
    global _R
    import numba
    from body import faces
    F = np.array([t for q in faces('body') for t in ([q[0], q[1], q[2]], [q[0], q[2], q[3]])]); dom = W.argmax(1); col = np.tile([.86, .67, .57], (len(BODYV), 1)); nm = np.array(BONES)[dom]
    for i, b in enumerate(nm):
        if b.startswith(('spine', 'clav', 'upper', 'lowera')): col[i] = [.33, .42, .62] if not b.endswith('_r') else [.30, .36, .54]
        elif b.startswith(('pelvis', 'thigh', 'calf')): col[i] = [.42, .38, .40] if not b.endswith('_r') else [.35, .31, .34]
        elif b.startswith(('foot', 'ball')): col[i] = [.8, .78, .74]
        elif b == 'head' and (BODYV[i, 1] > 1.655 or (BODYV[i, 2] < .035 and BODYV[i, 1] > 1.52)): col[i] = [.35, .2, .13]
    @numba.njit(cache=True, fastmath=True)
    def tri(P, C, F, w, h, img, zb):
        for f in range(F.shape[0]):
            a, b, c = F[f, 0], F[f, 1], F[f, 2]; x0, y0, x1, y1, x2, y2 = P[a, 0], P[a, 1], P[b, 0], P[b, 1], P[c, 0], P[c, 1]; A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if abs(A) < 1e-9: continue
            for y in range(max(0, int(min(y0, y1, y2))), min(h - 1, int(max(y0, y1, y2)) + 1) + 1):
                for x in range(max(0, int(min(x0, x1, x2))), min(w - 1, int(max(x0, x1, x2)) + 1) + 1):
                    u = ((x1 - x) * (y2 - y) - (x2 - x) * (y1 - y)) / A; v = ((x2 - x) * (y0 - y) - (x0 - x) * (y2 - y)) / A; k = 1 - u - v
                    if u < 0 or v < 0 or k < 0: continue
                    z = u * P[a, 2] + v * P[b, 2] + k * P[c, 2]
                    if z > zb[y, x]:
                        zb[y, x] = z
                        for q in range(3): img[y, x, q] = u * C[a, q] + v * C[b, q] + k * C[c, q]
    _R = (F, col, tri)
def render(v, w=150, h=270, view=0., ss=2, ppm=None, centre=(0, .92, 0), floor=True):
    """One orthographic view of skinned vertices v. view = camera azimuth in degrees (0 front, 90 her left side)."""
    if _R is None: raster_init()
    F, col, tri = _R; a = np.radians(view); R = np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]]); p = (v - centre) @ R.T; ppm = ppm or h / 2.05; w2, h2 = w * ss, h * ss; k = ppm * ss
    n = np.cross(p[F[:, 1]] - p[F[:, 0]], p[F[:, 2]] - p[F[:, 0]]); N = np.zeros_like(p); [np.add.at(N, F[:, i], n) for i in range(3)]; N = nrm(N)
    li = .30 + .62 * np.clip(N @ nrm(np.array([-.45, .6, .75])), 0, 1) + .25 * np.clip(N @ nrm(np.array([.9, .2, .1])), 0, 1); C = np.clip(col * li[:, None], 0, 1); img = np.full((h2, w2, 3), .95); 
    if floor:
        yy = int(h2 / 2 + centre[1] * k); img[max(yy, 0):, :] = .84
        ry = max(int(.0 * k), 1); x0, x1 = int(w2 / 2 - .8 * k), int(w2 / 2 + .8 * k); img[max(yy, 0):yy + 3 * ss, max(x0, 0):max(x1, 0)] = [.55, .45, .75]
    zb = np.full((h2, w2), -1e9); s = np.stack([w2 / 2 + p[:, 0] * k, h2 / 2 - p[:, 1] * k, p[:, 2]], -1); tri(s, C, F, w2, h2, img, zb); return img.reshape(h, ss, w, ss, 3).mean((1, 3))
def sheet(G, pel, path, frames, views=(0, 90), w=130, h=235, per=None, label=''):
    from PIL import Image, ImageDraw
    V = skin(G, pel, frames=frames); per = per or len(frames); rows = -(-len(frames) // per); im = np.ones((rows * len(views) * h, per * w, 3))
    for i, v in enumerate(V):
        for j, a in enumerate(views): r = (i // per) * len(views) + j; c = i % per; im[r * h:(r + 1) * h, c * w:(c + 1) * w] = render(v, w, h, a)
    I = Image.fromarray((im * 255).astype(np.uint8)); d = ImageDraw.Draw(I)
    for i, f in enumerate(frames): d.text(((i % per) * w + 3, (i // per) * len(views) * h + 2), f'{label if i == 0 else ""} {f}', fill=(0, 0, 0))
    I.save(path); return I

# ---------------------------------------------------------------- authored layers
def keyed(n, ks):
    """Smooth interpolation of keyed vectors [(time, v), ...] sampled at 30 fps (monotone cubic, no overshoot)."""
    from scipy.interpolate import PchipInterpolator
    t = np.array([k[0] for k in ks], float); v = np.array([k[1] for k in ks], float); return PchipInterpolator(t, v, axis=0)(np.clip(np.arange(n) / FPS, t[0], t[-1])) if len(ks) > 1 else np.repeat(v, n, 0)
def place(G, pel, s, w, bone, wrist, elbow, fingers_dir, back):
    """Blend an arm towards a pose given in the rest-space coordinates of `bone`: wrist position, elbow hint direction, finger and back-of-hand directions."""
    P = fkpos(G, pel); n = len(G); b = B[bone]; f = lambda v: np.broadcast_to(np.asarray(v, float), (n, 3)); d = lambda v: nrm(mv(G[:, b], f(v))); W_ = P[:, b] + mv(G[:, b], f(wrist) - HEAD[b]); a = P[:, B['upperarm_' + s]]
    u = nrm(W_ - a); h = nrm(np.cross(nrm(mv(G[:, B['spine_03']], f(elbow))), u)); k, c = ik(a, W_, UPLEN[s], LOLEN[s], h, .985); w = np.broadcast_to(np.asarray(w, float), (n,))
    for nme, M in (('upperarm_', frame(k - a, h) @ ARMF[s].T), ('lowerarm_', frame(c - k, h) @ FARMF[s].T), ('hand_', frame(d(fingers_dir), d(back)) @ HANDF[s].T)): i = B[nme + s]; G[:, i] = mix(G[:, i], M, w)
def graft(t, src, s, w, dst=None):
    """Copy arm s of track src (relative to its chest) onto track t with weight w."""
    dst = dst or s; S0, S1 = src['R']['spine_03'], t['R']['spine_03']; o = dict(t); o['R'] = dict(t['R'])
    for b in ('upperarm_', 'lowerarm_', 'hand_'): o['R'][b + s] = mix(t['R'][b + s], S1 @ T_(S0) @ src['R'][b + s], w)
    return o
def lean(t, d):
    """Add small rotations (degrees about x pitch, y yaw, z roll, arrays or constants) to bones, propagated up the spine."""
    n = len(t['pelvis']); o = dict(t); o['R'] = dict(t['R']); acc = np.tile(np.eye(3), (n, 1, 1)); H = rot(Y, smooth(yaw_of(t['R']['pelvis']), 12))
    for b in CORE:
        if b in d: acc = acc @ rotvec(np.radians(np.stack([np.broadcast_to(np.asarray(x, float), (n,)) for x in d[b]], -1)))
        o['R'][b] = H @ acc @ T_(H) @ t['R'][b]
    A = H @ acc @ T_(H); A3 = o['R']['spine_03'] @ T_(t['R']['spine_03'])
    for s in 'lr':
        for b in ('upperarm_', 'lowerarm_', 'hand_'): o['R'][b + s] = A3 @ t['R'][b + s]
    return o
def warp(t, ph):
    """Resample a track at fractional frames ph."""
    i = np.clip(np.floor(ph).astype(int), 0, len(t['pelvis']) - 2); f = np.clip(ph - i, 0, 1)
    return tmap(t, lambda v, r: mix(v[i], v[i + 1], f) if r else v[i] * (1 - f.reshape((-1,) + (1,) * (v.ndim - 1))) + v[i + 1] * f.reshape((-1,) + (1,) * (v.ndim - 1)))
def straighten(t, k, tall=0.):
    """Lift a crouched dance towards standing height: k=1 leaves it, 0 removes all bending of the average stance."""
    o = dict(t); y = t['pelvis'][:, 1]; top = max(np.percentile(y, 97), HEAD[B['pelvis']][1] - .006); o['pelvis'] = t['pelvis'].copy(); o['pelvis'][:, 1] = top + tall - k * (top - y); return o
def spread(t, d):
    o = dict(t); o['ball_l'] = t['ball_l'] + [d, 0, 0]; o['ball_r'] = t['ball_r'] - [d, 0, 0]; return o
def balance(t, target=.02):
    """The CMU hip markers sit forward of ours: slide the feet so that the hips stand over the arches."""
    Rp = t['R']['pelvis']; H = nrm(Rp[:, :, 2] * [1, 0, 1]); hip = mv(Rp, (HEAD[B['thigh_l']] + HEAD[B['thigh_r']]) / 2 - HEAD[B['pelvis']]); ank = (t['ball_l'] + t['ball_r']) / 2 - (t['R']['foot_l'][:, :, 2] + t['R']['foot_r'][:, :, 2]) / 2 * (HEAD[B['ball_l']][2] - HEAD[B['foot_l']][2])
    d = ((hip - ank) * H).sum(1); w = np.minimum(t['con_l'], t['con_r']); m = w > .5; e = np.clip((np.median(d[m]) if m.sum() > 12 else np.median(d)) - target, -.03, .1); o = dict(t); o['ball_l'] = t['ball_l'] + H * e; o['ball_r'] = t['ball_r'] + H * e; return o
def piece(clip, a, n, N=14, mirror=False, flip=False, face=0., sig=45, yawk=.3, maxr=.16, k=1., wide=.012, keep=(.1, .2, .2, .2, .15, .1), gaze=.6, lift=0., loose=1., tuck=4., yawmax=42., slow=1., still=1., plant=False, tall=0.):
    """Cut, calm and loop a stretch of mocap (mirror: append its left-right mirror image so both sides are danced)."""
    T = len(source(clip)['P']); pre = min(a, 60); post = min(T - a - n, 60); t = retarget(clip, a - pre, a + n + post, loose=loose); t = calm(t, yawk, 1., sig, False); y = yaw_of(t['R']['pelvis']); t = relative(turn(t, softclip(y, -np.radians(yawmax), np.radians(yawmax)) - y, t['pelvis']))
    if flip: t = mirrored(t)
    if mirror:
        m = mirrored(t)
        def cat(v, vm, r):
            o = v[pre:pre + n].copy(); q = vm[pre - N:pre]; f = sm(0, 1, (np.arange(N) + 1) / (N + 1)); g = f.reshape((-1,) + (1,) * (v.ndim - 1)); o[-N:] = mix(o[-N:], q, f) if r else o[-N:] * (1 - g) + q * g; return o
        A = {k_: ({b: cat(v[b], m['R'][b], True) for b in v} if k_ == 'R' else cat(v, m[k_], False)) for k_, v in t.items()}; M = mirrored(A)
        t = {k_: ({b: np.concatenate([v[b], M['R'][b]]) for b in v} if k_ == 'R' else np.concatenate([v, M[k_]])) for k_, v in A.items()}
    else: t = close_loop(t, pre, n, N)
    if slow != 1:   # tempo change on the closed loop
        m_ = len(t['pelvis']); u = tmap(t, lambda v, r: np.concatenate([v, v[:1]])); n2 = int(round(m_ * slow)); t = warp(u, np.arange(n2) * m_ / n2); t['vel'] = t['vel'] / slow
    if plant:
        for s in 'lr': t['con_' + s] = t['con_' + s] * 0 + 1; t['flat_' + s] = t['flat_' + s] * 0 + 1
    t = balance(t); t = part(settle(t, maxr)) if not plant else settle(t, maxr); b_ = t.pop('beta'); t.pop('vel')
    if face: t = turn(t, np.full(len(t['pelvis']), np.radians(face)), t['pelvis'] * 0)
    t = posture(t, gaze=gaze, lift=lift, tuck=tuck, still=still, keep=keep); t = spread(straighten(t, k, tall), wide); t['beta'] = b_; return t

# ---------------------------------------------------------------- automatic checks
def capsule_near(p, a, b): d = b - a; return a + d * np.clip(((p - a) * d).sum(-1) / (d * d).sum(-1), 0, 1)[:, None]
def check(G, pel, m, loop=True):
    """Numbers for one clip; m = planted masks. Distances in metres, angles in degrees."""
    n = len(G); P = fkpos(G, pel); r = {}; V = {s: np.stack([BODYV[SOLE[s]]] * 1)[0] for s in 'lr'}; low = 9; slide = 0; gap = 0
    for s in 'lr':
        i = SOLE[s]; w = W[i]; v = np.zeros((n, len(i), 3)); ws = np.zeros(len(i))
        for b in ('foot_', 'ball_', 'calf_'): j = B[b + s]; v += w[:, j][None, :, None] * (np.einsum('tij,vj->tvi', G[:, j], BODYV[i] - HEAD[j]) + P[:, j][:, None]); ws += w[:, j]
        v /= ws[None, :, None]; low = min(low, v[..., 1].min()); bl = P[:, B['ball_' + s]]
        for q in (runs(np.append(m[s], False)) if m[s].any() else []): c = bl[q][:, [0, 2]]; slide = max(slide, np.linalg.norm(c - c.mean(0), axis=1).max()); gap = max(gap, v[q][..., 1].min(1).max())
    bend = lambda a, b, c, h: np.degrees(np.arctan2((np.cross(P[:, B[b]] - P[:, B[a]], P[:, B[c]] - P[:, B[b]]) * h).sum(-1), ((P[:, B[b]] - P[:, B[a]]) * (P[:, B[c]] - P[:, B[b]])).sum(-1)))
    r['floor'] = -low; r['slide'] = slide; r['float'] = gap
    r['elbow'] = min(bend('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, mv(G[:, B['upperarm_' + s]], ARMF[s][:, 2])).min() for s in 'lr'); r['knee'] = min(bend('thigh_' + s, 'calf_' + s, 'foot_' + s, mv(G[:, B['thigh_' + s]], LEGF[s][:, 2])).min() for s in 'lr')
    r['radius'] = np.linalg.norm(pel[:, [0, 2]], axis=1).max(); r['yaw'] = np.degrees(abs((yaw_of(G[:, 1]) + np.pi) % (2 * np.pi) - np.pi).max()); r['head_yaw'] = np.degrees(abs((yaw_of(G[:, B['head']]) + np.pi) % (2 * np.pi) - np.pi).max())
    q = qcont(matq(G)); q2 = np.concatenate([q, q[:1] * np.sign((q[-1:] * q[:1]).sum(-1, keepdims=True))]); st = np.degrees(2 * np.arccos(np.clip(abs((q2[1:] * q2[:-1]).sum(-1)), 0, 1))); main = [i for i, b in enumerate(BONES) if '_0' not in b or 'spine' in b or 'neck' in b]
    r['seam'] = st[-1, main].max() if loop else 0; r['step_max'] = st[:-1, main].max(); r['jerk'] = np.degrees(np.linalg.norm(np.diff(np.unwrap(q, axis=0)[:, main], 3, axis=0), axis=-1)).max(); r['nan'] = bool(np.isnan(G).any() or np.isnan(pel).any())
    sk = []   # skid, independent of the planted masks: speed of the best-gripping sole vertex while the sole touches the floor (m per frame, m in total)
    for s in 'lr':
        v = skin(G, pel)[:, SOLE[s]]; low_ = v[..., 1] < .004; d = np.linalg.norm(np.diff(v[..., [0, 2]], axis=0), axis=-1); d = np.where(low_[1:] & low_[:-1], d, np.inf).min(1); d = np.where(np.isfinite(d), d, 0); sk.append((d.max(), d.sum()))
    r['skid'], r['skid_sum'] = np.max(sk, 0)
    leg = lambda a, b, c, d, u: np.linalg.norm(P[:, B[a]] * (1 - u) + P[:, B[b]] * u - capsule_near(P[:, B[a]] * (1 - u) + P[:, B[b]] * u, P[:, B[c]], P[:, B[d]]), axis=1).min()
    r['shins'] = min(leg('calf_l', 'foot_l', 'calf_r', 'foot_r', u) for u in np.linspace(0, 1, 6)); r['feet'] = min(leg('foot_l', 'ball_l', 'foot_r', 'ball_r', u) for u in np.linspace(0, 1, 6))
    F = 0
    for s in 'lr':
        for j, p in (('lowerarm_', None), ('hand_', None)): F = max(F, torso_push(P[:, B[j + s]], G, P, .02)[1].max())
    r['arm_in_torso'] = F; return r


# ---------------------------------------------------------------- clips
UP, DN, FW, IN = Y, -Y, Z, X
def hip_hand(s, w=1., y=.985, x=.150, z=.02):
    """Hand resting on the hip: heel of the hand on the iliac crest, fingers forward, elbow out."""
    g = 1 if s == 'l' else -1
    return lambda G, pel, n: place(G, pel, s, w if np.isscalar(w) else w, 'pelvis', [g * x, y, z], [g * 1., -.25, -.45], [-g * .30, -.42, .86], [g * .93, .25, .28])
def pocket_hand(s, w=1.):
    g = 1 if s == 'l' else -1; return lambda G, pel, n: place(G, pel, s, w, 'pelvis', [g * .185, .955, .055], [g * .8, -.1, -.8], [-g * .28, -.88, .38], [g * .9, -.15, .35])
MOUTH = np.array([0, 1.540, .158]); MICP, MICA = {}, {}   # microphone grip point and axis (towards the head of the microphone) in hand space
for s in 'lr':
    MICP[s] = (HEAD[B['middle_01_' + s]] + HEAD[B['index_01_' + s]]) / 2 - HEAD[B['hand_' + s]] - HANDF[s][:, 0] * .012 - HANDF[s][:, 2] * .030; MICA[s] = HANDF[s][:, 1] * (1 if s == 'r' else -1)
def mic_hand(s='r', w=1., back=(.861, .244, .447), aim=(-.112, -.766, .633), reach=.160):
    """Hold a microphone: its axis (thumb side of the fist) points at the mouth from below, `reach` metres from grip to lips."""
    g = 1 if s == 'l' else -1; aim = nrm(np.array(aim) * [g, 1, 1]); ax = -aim; grip = MOUTH + aim * reach + [0, 0, .012]; n = np.array(back) * [g, 1, 1]; n = nrm(n - (n @ ax) * ax); f = np.cross(ax * (1 if s == 'r' else -1), n); H = np.stack([f, ax * (1 if s == 'r' else -1), n], 1) @ HANDF[s].T
    return lambda G, pel, m: place(G, pel, s, w, 'head', grip - H @ MICP[s], [g * .55, -.95, .0], f, n)
def clasp(w=1., d=(0, 0, 0)):
    """Hands gently joined in front of the waist."""
    d = np.asarray(d, float)
    def f(G, pel, n): place(G, pel, 'r', w, 'spine_01', np.array([-.095, 1.045, .165]) + d, [-.9, -.35, -.35], [.90, -.18, .30], [.05, .75, .66]); place(G, pel, 'l', w, 'spine_01', np.array([.085, 1.060, .190]) + d, [.9, -.35, -.35], [-.92, -.22, .15], [.0, .55, .83])
    return f
def back_hands(w=1.):
    """Hands clasped behind the back."""
    def f(G, pel, n): place(G, pel, 'r', w, 'spine_01', [-.075, .985, -.155], [-.75, -.2, -.65], [.85, -.45, -.10], [-.1, .1, -1]); place(G, pel, 'l', w, 'spine_01', [.070, 1.000, -.175], [.75, -.2, -.65], [-.85, -.45, -.05], [.1, .1, -1])
    return f
def both_(*fs):
    def f(G, pel): [h(G, pel, len(G)) for h in fs]
    return f
def shade(w):
    """Right hand held at the brow like a sun visor, clear of the eyes."""
    return lambda G, pel, m: place(G, pel, 'r', w, 'head', [-.185, 1.645, .125], [-.9, -.35, .25], [.93, .20, .22], [-.15, .90, .40])
def _esin(n, x=None, k=1.):   # both hands on the hips; in the middle of the loop she peers into the crowd
    x = np.arange(n) / n if x is None else x; e = sm(.02, .10, x) * (1 - sm(.36, .50, x)); return both_(hip_hand('l'), hip_hand('r', (1 - e) * k), shade(sm(.06, .15, x) * (1 - sm(.35, .47, x)) * k))
IDLE = {   # mocap piece, finger poses (l, r), authored arm layer, solver options
 'zoktay': (dict(clip='18_08', a=128, n=150, k=.3, tall=.02, plant=True, still=.8, slow=1.15), ('relaxed', 'relaxed'), lambda n: both_(pocket_hand('l')), {}),
 'sueda':  (dict(clip='137_21', a=268, n=129, k=.3, tall=.02, plant=True, still=.55, slow=1.4), ('grace', 'mic'), lambda n: both_(mic_hand('r'), lambda G, pel, m: place(G, pel, 'l', .5, 'spine_03', [.300, 1.120, .230], [.7, -.8, -.2], [.35, .10, .9], [.35, .85, -.1])), {}),
 'mina':   (dict(clip='137_37', a=805, n=130, k=.3, tall=.02, plant=True, still=.7, slow=1.35), ('grace', 'relaxed'), lambda n: both_(hip_hand('r')), {}),
 'esin':   (dict(clip='40_10', a=572, n=135, k=.3, tall=.02, plant=True, still=.75, slow=1.25), ('relaxed', 'relaxed'), _esin, {}),
 'hilal':  (dict(clip='137_23', a=764, n=130, k=.3, tall=.02, plant=True, still=.7, slow=1.4, yawk=.15), ('grace', 'grace'), lambda n: both_(clasp(.88)), dict(cross=0., margin=.015)),
 'lidya':  (dict(clip='15_04', a=4028, n=118, mirror=True, k=.3, gaze=.9), ('relaxed', 'relaxed'), lambda n: both_(back_hands()), dict(cross=0., margin=.015)),
}
DANCE = {
 'zoktay': (dict(clip='120_04', a=547, n=85, mirror=True, k=.15, tall=.01, slow=1.8), ('open', 'open')),
 'sueda':  (dict(clip='94_09', a=58, n=326, k=.2, slow=1.1), ('grace', 'grace')),
 'mina':   (dict(clip='61_15', a=254, n=98, mirror=True, k=.6), ('grace', 'grace')),
 'esin':   (dict(clip='60_03', a=246, n=100, mirror=True, k=.6), ('relaxed', 'relaxed')),
 'hilal':  (dict(clip='94_11', a=859, n=204, k=.2), ('grace', 'grace')),
 'lidya':  (dict(clip='141_12', a=34, n=78, mirror=True, loose=2.5, k=.8, N=18, slow=1.5), ('open', 'open')),
}

def unroll(t, a, n):
    """Frames a..a+n of a closed loop, wrapping around."""
    m = len(t['pelvis']); i = np.arange(a, a + n) % m; return tmap({k: v for k, v in t.items() if k != 'beta'}, lambda v, r: v[i])
def crop(r, a, n): return dict(G=r['G'][a:a + n], pel=r['pel'][a:a + n], info={**r['info'], 'm': {s: m[a:a + n] for s, m in r['info']['m'].items()}})
PAD = 12
def gesture(clip, a, n, N, flip=False):
    """Arm motion for a greeting: mocap frames a..a+n stretched over N frames (held outside)."""
    t = retarget(clip); y = yaw_of(t['R']['pelvis'][a:a + n]); t = turn(t, np.full(len(t['pelvis']), -np.median(y)), t['pelvis'] * 0); t = mirrored(t) if flip else t
    return warp(t, np.clip(a + (np.arange(-PAD, N + PAD)) * n / N, max(a, 0), a + n - 1))
def greet(k):
    c, f, h, opt = IDLE[k]; N = {'zoktay': 72, 'sueda': 84, 'mina': 90, 'esin': 78, 'hilal': 87, 'lidya': 84}[k]; M = N + 2 * PAD; x = (np.arange(M) - PAD) / FPS; T = N / FPS; e = lambda a, b, c_, d: sm(a, b, x) * (1 - sm(c_, d, x)); O = 0 * x
    loop = piece(**c); L = len(loop['pelvis']); fl, fr = f
    if k == 'esin': a0 = b0 = 97; ix = 97 + 7 - 7 * np.cos(2 * np.pi * np.clip(x / T, 0, 1)); t = warp(unroll(loop, 0, L), ix)   # upright part of the idle, there and back
    else: a0 = 0; b0 = N % L; ix = np.arange(-PAD, M - PAD) % L; t = unroll(loop, -PAD, M)
    if k == 'zoktay':   # small, unhurried wave and a lifted chin
        w = e(.15, .75, 1.65, 2.25); t = lean(t, {'spine_02': (O, O, 2 * w), 'head': (-5 * w, -4 * w, -6 * e(.3, .8, 1.5, 2.2))}); t = graft(t, gesture('113_27', 15, 42, N), 'r', w); arm = both_(pocket_hand('l')); fr = (fr, 'open', w)
    elif k == 'sueda':  # soft wave of the free hand, voice hand stays
        w = e(.1, .8, 1.9, 2.65); t = lean(t, {'spine_02': (O, O, -3 * w), 'neck_01': (O, O, -3 * w), 'head': (3 * w, 5 * w, -6 * w)}); t = graft(t, gesture('143_25', 21, 46, N), 'l', w); arm = both_(mic_hand('r'), lambda G, pel, m: place(G, pel, 'l', .5 * (1 - w), 'spine_03', [.300, 1.120, .230], [.7, -.8, -.2], [.35, .10, .9], [.35, .85, -.1])); fl = (fl, 'open', w)
    elif k == 'mina':   # runs a hand through her hair and lets it fall
        w = e(.1, .8, 2.05, 2.85); t = lean(t, {'spine_03': (-3 * w, O, -2 * w), 'neck_01': (O, O, 2 * w), 'head': (-3 * w, -9 * e(.9, 1.5, 2.1, 2.8), 4 * w)}); kx = lambda *v: keyed(M, [(q + PAD / FPS, c_) for q, c_ in v])
        wr, fd, bn = kx((.75, [.155, 1.545, .090]), (1.25, [.170, 1.560, .005]), (1.55, [.200, 1.545, -.010]), (2.05, [.330, 1.440, .100])), kx((.75, [-.30, .75, -.50]), (1.25, [-.30, .55, -.80]), (2.05, [.35, .90, -.10])), kx((.75, [.85, .30, .15]), (1.25, [.85, .40, .0]), (2.05, [.55, -.1, .80]))
        def arm(G, pel): hip_hand('r')(G, pel, M); place(G, pel, 'l', w, 'head', wr, [.85, -.55, .45], fd, bn)
    elif k == 'esin':   # big friendly wave
        w = e(.1, .55, 1.95, 2.5); t = lean(t, {'spine_01': (O, O, 3 * w), 'spine_03': (O, O, 3 * w), 'head': (O, O, -7 * w)}); t = graft(t, gesture('141_16', 6, 40, N), 'r', w); arm = _esin(L, ix / L, (1 - w) ** 2); fr = (fr, 'open', w)
    elif k == 'hilal':  # hand to heart with a small bow
        w = e(.15, .85, 2.15, 2.8); b = e(.75, 1.35, 1.75, 2.45); t = lean(t, {'spine_01': (4 * b, O, O), 'spine_02': (5 * b, O, O), 'neck_01': (4 * b, O, O), 'head': (9 * b, O, 3 * w)})
        def arm(G, pel): clasp(.88 * (1 - w))(G, pel, M); place(G, pel, 'r', w, 'spine_03', [-.050, 1.230, .150], [-.75, -.75, -.15], [.88, .45, .15], [-.12, -.05, 1]); place(G, pel, 'l', w * .85, 'spine_01', [.205, .975, .125], [.8, -.3, -.5], [-.15, -.80, .55], [.75, .1, .65])
    else:               # peace sign by the cheek, other hand stays behind her back
        w = e(.15, .75, 2.0, 2.6); t = lean(t, {'spine_01': (O, O, 3 * w), 'spine_03': (O, 4 * w, 4 * w), 'neck_01': (O, O, 3 * w), 'head': (2 * w, O, 9 * w)}); fr = (fr, 'peace', sm(.2, .55, x) * (1 - sm(2.15, 2.6, x)))
        out = e(.05, .4, 2.25, 2.7); twist = 5 * np.sin(2 * np.pi * 1.6 * (x - .8)) * e(.8, 1., 1.7, 2.)
        def arm(G, pel):
            back_hands()(G, pel, M); place(G, pel, 'r', out, 'spine_03', [-.36, 1.10, .06], [-.8, -.4, -.4], [-.3, -.6, .75], [-.9, .2, -.1])
            d = np.stack([-.22 + np.radians(twist), O + 1, O + .12], -1); place(G, pel, 'r', w, 'head', [-.235, 1.450, .130], [-.55, -.95, .0], d, [-.10, .1, -1])
    r = solve(t, fing=(fl, fr), arms=arm, loop=False, **opt); r = crop(r, PAD, N); r['phase'] = (a0, b0); return r
def finale():
    """Shared finale: both arms sweep up into an open V; the last 2.4 s breathe and can loop (loopStart..end)."""
    N0, H = 48, 72; N = N0 + H; M = N + 2 * PAD; x = (np.arange(M) - PAD) / FPS; loop = piece(clip='18_08', a=128, n=150, k=.3, tall=.02, plant=True, still=.0); t = unroll(loop, 0, M); ph = 2 * np.pi * (x - 1.6) / 2.4; br = np.sin(ph) * sm(1.0, 1.6, x); b2 = np.cos(ph) * sm(1.0, 1.6, x)
    w = sm(.12, 1.15, x); over = np.exp(-((x - 1.12) / .22) ** 2); dip = np.exp(-((x - .28) / .22) ** 2); O = 0 * x
    t['pelvis'] = t['pelvis'] + np.stack([.008 * br, -.035 * dip, O], -1); t = lean(t, {'spine_01': (3 * dip, O, 2 * w), 'spine_02': (4 * dip - 3 * w - 2 * over - .8 * br, O, 1.0 * b2), 'spine_03': (4 * dip - 4 * w - 2 * over - .8 * br, O, 2 * w), 'neck_01': (-2 * w, O, -2 * w), 'head': (6 * dip - 4 * w, O, -5 * w + 1.2 * b2)})
    def arm(G, pel):
        for s, g, y, xx in (('r', -1, 1.80, .36), ('l', 1, 1.70, .45)):
            q = np.stack([g * (xx + .015 * b2 - .05 * over), y + .012 * br + .02 * over, .03 + .015 * b2 + O], -1); place(G, pel, s, sm(.12 + (.05 if s == 'l' else 0), 1.1 + (.06 if s == 'l' else 0), x), 'spine_03', q, [g * .75, -.2, .65], np.stack([g * (.42 + .10 * b2), O + 1, .10 - .25 * (1 - w)], -1), [-g * .2, .15, -1])
    r = solve(t, fing=(('relaxed', 'open', w), ('relaxed', 'open', w)), arms=arm, loop=False); return crop(r, PAD, N), N0

BEATS = dict(zoktay=(20, 10), sueda=(24, 24), mina=(10, 20), esin=(11, 22), hilal=(12, 12), lidya=(16, 32))   # beats per loop, accents per loop
def tempo(k, r):
    """bpm of a dance loop and the time of its first beat: the phase of the foot landings (or, for planted feet, of the moments when the arms hit and stop)."""
    G, pel = r['G'], r['pel']; n = len(G); P = fkpos(G, pel); on = np.zeros(n); beats, acc = BEATS[k]; t = np.arange(n)
    for s in 'lr': m = r['info']['m'][s]; on += m & ~np.roll(m, 1)
    sp = sum(np.linalg.norm(np.roll(P[:, B[b]], -1, 0) - np.roll(P[:, B[b]], 1, 0), axis=1) for b in ('hand_l', 'hand_r')); e = np.exp(-2j * np.pi * acc * t / n); c = (on * e).sum() / max(on.sum(), 1); f = (sp * e).sum() / abs(sp - sp.mean()).sum()
    use = on.sum() >= 6 and abs(c) > .2; ph = np.angle(c if use else -f); per = n / beats; off = (-ph / (2 * np.pi) * n / acc) % per
    return dict(beats=beats, bpm=round(beats * 60 * FPS / n, 3), firstBeat=round(off / FPS, 4), offset=round(off / per, 4)), dict(landings=int(on.sum()), clarity=round(abs(c if use else f), 2), by='feet' if use else 'arms')

# ---------------------------------------------------------------- export
def bake(kind, k):
    """One finished clip: dense world rotations, pelvis, contact masks and metadata. Loops get their first frame repeated at the end."""
    meta = dict(kind=kind, goddess=k, loop=kind in ('idle', 'dance'))
    if kind == 'idle': c, f, h, o = IDLE[k]; t = piece(**c); r = solve(t, fing=f, arms=h(len(t['pelvis'])), **o); meta['source'] = 'CMU ' + c['clip']
    elif kind == 'dance': c, f = DANCE[k]; r = solve(piece(**c), fing=f); meta |= tempo(k, r)[0]; meta['source'] = 'CMU ' + c['clip']
    elif kind == 'greet': r = greet(k); meta['idleIn'], meta['idleOut'] = [round(v / FPS, 4) for v in r['phase']]; g = dict(zoktay=' + 113_27', sueda=' + 143_25', esin=' + 141_16').get(k, ' + authored arms'); meta['source'] = 'CMU ' + IDLE[k][0]['clip'] + g
    else: r, a = finale(); meta |= dict(goddess=None, loopStart=round(a / FPS, 4)); meta['source'] = 'CMU 18_08 + authored arms'
    G, pel, m = r['G'], r['pel'], r['info']['m']
    if meta['loop']: G = np.concatenate([G, G[:1]]); pel = np.concatenate([pel, pel[:1]]); m = {s: np.append(v, v[0]) for s, v in m.items()}
    if kind == 'finale': G[-1], pel[-1] = G[a], pel[a]; meta['loopEnd'] = round((len(G) - 1) / FPS, 4)
    meta['n'] = len(G); meta['duration'] = round((len(G) - 1) / FPS, 4)
    L = G.copy(); L[:, 1:] = T_(G[:, PAR[1:]]) @ G[:, 1:]; q = qcont(matq(L)); q = q * np.where(q[:1, :, 3:] < 0, -1, 1); return meta, q, pel, m
def reduce_keys(v, tol, quat):
    """Greedy key reduction: the longest spans whose linear (or normalised linear) interpolation stays within tol (degrees / metres)."""
    n = len(v)
    def err(a, b):
        f = (np.arange(a, b + 1) - a)[:, None] / (b - a); x = v[a] * (1 - f) + v[b] * f
        if quat: return np.degrees(2 * np.arccos(np.clip(abs((nrm(x) * v[a:b + 1]).sum(1)), 0, 1))).max()
        return np.linalg.norm(x - v[a:b + 1], axis=1).max()
    if (np.degrees(2 * np.arccos(np.clip(abs((v * v[:1]).sum(1)), 0, 1))).max() if quat else np.linalg.norm(v - v[:1], axis=1).max()) < tol: return [0]
    k = [0]
    while k[-1] < n - 1:
        a = k[-1]; b = a + 1
        while b < n - 1 and b - a < 40 and err(a, b + 1) <= tol: b += 1
        k.append(b)
    return k
POS = 16384
def tolerance(b): return .06 if b in ('pelvis',) or b.startswith(('thigh', 'calf')) else .12 if b.startswith(('spine', 'foot', 'ball', 'clav', 'neck')) else .5 if '_0' in b else .2
def export(clips):
    out, buf, at = {}, [], 0
    def put(keys, v):
        nonlocal at
        a = at; k = np.array(keys, '<u2'); w = np.ascontiguousarray(v[keys]).astype('<i2'); buf.extend([k.tobytes(), w.tobytes()]); at += k.size + w.size; return a
    for name, (meta, q, pel, m) in clips.items():
        k = reduce_keys(pel, .0006, False); c = dict(meta); c['pos'] = [len(k), put(k, np.round(pel * POS))]; c['rot'] = []
        for i in range(NB):
            v = q[:, i]
            if np.degrees(2 * np.arccos(np.clip(abs(v[:, 3]), 0, 1))).max() < .02: continue
            k = reduce_keys(v, tolerance(BONES[i]), True); c['rot'].append([i, len(k), put(k, np.round(nrm(v) * 32767))])
        out[name] = c
    s = 'r'; mic = dict(bone='hand_r', grip=np.round(MICP[s], 4).tolist(), axis=np.round(MICA[s], 4).tolist(), note='local to the hand bone; axis points to the head of the microphone; meant for sueda (idle, greet)')
    js = dict(version=1, fps=FPS, bones=BONES, posScale=POS, licence='CMU motion capture: free for research and commercial use; BVH conversion by Bruce Hahne, no additional restrictions',
              credit='The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.', mic=mic, clips=out)
    clean = lambda o: o.item() if isinstance(o, np.generic) else o.tolist()
    open(OUT + 'motion.json', 'w').write(json.dumps(js, separators=(',', ':'), default=clean)); open(OUT + 'motion.bin', 'wb').write(b''.join(buf))
    dense = {n: {**{a: b for a, b in c.items() if a not in ('pos', 'rot')}, 'rot': np.round(clips[n][1], 5).tolist(), 'pos': np.round(clips[n][2], 5).tolist()} for n, c in out.items()}
    open(OUT + 'motion_dense.json', 'w').write(json.dumps(dict(fps=FPS, bones=BONES, credit=js['credit'], mic=mic, clips=dense), separators=(',', ':'), default=clean)); open(OUT + 'motion_sample.js', 'w').write(SAMPLER)
SAMPLER = """// Reference sampler for motion.json + motion.bin (format: see tools/goddess/motion.py).
//   const M = motion(await (await fetch('motion.json')).json(), await (await fetch('motion.bin')).arrayBuffer());
//   M.sample('dance_mina', t, quats /* Float32Array(53*4), local xyzw */, pelvis /* Float32Array(3) */);
//   dances: t = (beat + clip.offset) * clip.duration / clip.beats
export function motion(meta, buffer) {
  const I = new Int16Array(buffer), U = new Uint16Array(buffer), fps = meta.fps;
  const span = (at, n, f) => { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (U[at + m] <= f) a = m; else b = m; } return a; };
  function sample(name, time, outQuats, outPelvis) {
    const c = typeof name === 'string' ? meta.clips[name] : name, end = c.duration; let t = Math.max(time, 0);
    if (c.loop) t = ((time % end) + end) % end; else if (c.loopEnd && t > c.loopEnd) t = c.loopStart + (t - c.loopStart) % (c.loopEnd - c.loopStart); else t = Math.min(t, end);
    const f = t * fps;
    outQuats.fill(0); for (let i = 3; i < outQuats.length; i += 4) outQuats[i] = 1;
    for (const [bone, n, at] of c.rot) {
      const k = span(at, n, f), v = at + n + k * 4, o = bone * 4; let x = I[v], y = I[v + 1], z = I[v + 2], w = I[v + 3];
      if (n > 1) { const a = U[at + k], u = Math.min((f - a) / (U[at + k + 1] - a), 1); x += (I[v + 4] - x) * u; y += (I[v + 5] - y) * u; z += (I[v + 6] - z) * u; w += (I[v + 7] - w) * u; }
      const l = 1 / Math.hypot(x, y, z, w); outQuats[o] = x * l; outQuats[o + 1] = y * l; outQuats[o + 2] = z * l; outQuats[o + 3] = w * l;
    }
    const [n, at] = c.pos, k = span(at, n, f), v = at + n + k * 3, u = n > 1 ? Math.min((f - U[at + k]) / (U[at + k + 1] - U[at + k]), 1) : 0;
    for (let a = 0; a < 3; a++) outPelvis[a] = (I[v + a] + (n > 1 ? (I[v + 3 + a] - I[v + a]) * u : 0)) / meta.posScale;
    return c;
  }
  return { meta, clips: meta.clips, sample };
}
"""
def decode(name, js, raw, frames=None):
    """Read a clip back from the files: world rotations and pelvis at (fractional) frames, and the largest deviation of the quaternion norm from one."""
    c = js['clips'][name]; n = c['n']; f = np.arange(n) if frames is None else np.asarray(frames, float); I = raw.astype('<i2'); q = np.tile([0., 0, 0, 1], (len(f), NB, 1))
    def track(at, k, d):
        t = raw[at:at + k].astype(float); assert t[0] == 0 and (k == 1 or (np.diff(t) > 0).all() and t[-1] == n - 1); v = raw[at + k:at + k + k * d].view('<i2').reshape(k, d).astype(float)
        return v, (np.stack([np.interp(f, t, v[:, j]) for j in range(d)], 1) if k > 1 else np.repeat(v, len(f), 0))
    un = 0
    for b, k, at in c['rot']: v, x = track(at, k, 4); un = max(un, abs(np.linalg.norm(v / 32767, axis=1) - 1).max()); q[:, b] = nrm(x)
    pel = track(c['pos'][1], c['pos'][0], 3)[1] / js['posScale']; L = qmat(q); G = L.copy()
    for i in range(1, NB): G[:, i] = G[:, PAR[i]] @ L[:, i]
    return G, pel, un

def main():
    clips = {f'{kind}_{k}': bake(kind, k) for kind in ('idle', 'dance', 'greet') for k in IDLE} | {'finale': bake('finale', None)}
    export(clips); js = json.load(open(OUT + 'motion.json')); raw = np.fromfile(OUT + 'motion.bin', '<u2'); print('motion.bin', os.path.getsize(OUT + 'motion.bin') // 1024, 'KB  motion.json', os.path.getsize(OUT + 'motion.json') // 1024, 'KB'); G0 = {}
    os.makedirs(OUT + 'motion_sheets', exist_ok=True); bad = 0
    for name, (meta, q, pel, m) in clips.items():   # all checks run on the decoded files
        G, p, un = decode(name, js, raw); G0[name] = G, p; n = len(G); lp = meta['loop']; c = check(G[:-1] if lp else G, p[:-1] if lp else p, {s: v[:-1] if lp else v for s, v in m.items()}, lp)
        c['unit'] = un; c['joint_seam_mm'] = 1e3 * np.linalg.norm(fkpos(G[-1:], p[-1:]) - fkpos(G[:1], p[:1]), axis=-1).max() if lp else 0
        if meta['kind'] == 'greet':
            i = 'idle_' + meta['goddess']; e = [decode(i, js, raw, [meta[x] * FPS]) for x in ('idleIn', 'idleOut')]; c['to_idle_mm'] = 1e3 * max(np.linalg.norm(fkpos(G[j:][:1], p[j:][:1]) - fkpos(*x[:2]), axis=-1).max() for j, x in zip((0, n - 1), e))
        ok = c['floor'] < .01 and c['slide'] < .02 and c['skid'] < .01 and not c['nan'] and c['elbow'] > 0 and c['knee'] > 0 and c['radius'] <= .18 and c['yaw'] < 50 and un < 1e-3; bad += not ok
        print(name.ljust(13), 'ok ' if ok else 'BAD', f"{meta['duration']:5.2f}s", {a: round(float(b), 4) for a, b in c.items()})
        if '--no-sheets' not in sys.argv: sheet(G, p, OUT + f'motion_sheets/{name}.png', np.linspace(0, n - 1, 10).astype(int), views=(0, 45), per=10, w=175, h=330, label=name)
    print('all clips pass' if not bad else f'{bad} clips fail')
if __name__ == '__main__': main()
