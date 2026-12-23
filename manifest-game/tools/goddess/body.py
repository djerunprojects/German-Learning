"""Parametric human base for the goddesses, built from MakeHuman's CC0 base mesh and morph targets.
MH must point at a checkout of github.com/makehumancommunity/makehuman, MPFB at .../mpfb2."""
import os, gzip, json, numpy as np
MH=os.environ['MH']+'/makehuman/data/'; MPFB=os.environ['MPFB']+'/src/mpfb/data/'
def obj(p):
    v,vt,f,ft,g=[],[],[],[],[];cur=''
    for l in open(p):
        t=l.split()
        if not t: continue
        if t[0]=='v': v.append([float(x) for x in t[1:4]])
        elif t[0]=='vt': vt.append([float(x) for x in t[1:3]])
        elif t[0]=='g': cur=t[1]
        elif t[0]=='f':
            q=[x.split('/') for x in t[1:]]; f.append([int(x[0])-1 for x in q]); ft.append([int(x[1])-1 for x in q]); g.append(cur)
    return np.array(v),np.array(vt),f,ft,np.array(g)
_c={}
def target(n):
    if n not in _c:
        a=np.array([[float(x) for x in l.split()] for l in open(MH+'targets/'+n+'.target') if l.strip() and l[0]!='#'] or [[0,0,0,0]]); _c[n]=(a[:,0].astype(int),a[:,1:4])
    return _c[n]
BASE=obj(MH+'3dobjs/base.obj')
def both(d): # 'eyes/*-eye-scale-incr' -> l and r
    o={}
    for k,w in d.items():
        if '*' in k: o[k.replace('*','l')]=w;o[k.replace('*','r')]=w
        else: o[k]=w
    return o
IDEAL={ # shared idealisation, tuned by eye on close-up renders
 'macrodetails/caucasian-female-young':1,'macrodetails/universal-female-young-averagemuscle-averageweight':.55,'macrodetails/universal-female-young-averagemuscle-minweight':.45,
 'macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions':.6,
}
def shape(extra={}):
    v=BASE[0].copy()
    for n,w in both({**IDEAL,**extra}).items():
        i,d=target(n); v[i]+=d*w
    return v

KEYS=['zoktay','sueda','mina','esin','hilal','lidya']
EXPR='expression/units/caucasian/'
RIG=json.load(open(MPFB+'rigs/standard/rig.game_engine.json')); RIG=RIG.get('bones',RIG)
WTS=json.load(open(MPFB+'rigs/standard/weights.game_engine.json'))['weights']
def _joint(v,h):
    s=h['strategy']
    if s=='CUBE':
        i=_ji.get(h['cube_name'])
        if i is None: i=_ji[h['cube_name']]=sorted({a for q,b in zip(BASE[2],BASE[4]) if b==h['cube_name'] for a in q})
        return v[i].mean(0)
    if s=='VERTEX': return v[h['vertex_index']]
    if s=='MEAN': return v[h['vertex_indices']].mean(0)
    return np.array(h['default_position'])
_ji={}
def order():
    o=[];r=['Root']
    while r:
        n=r.pop(0);o.append(n);r+=sorted(b for b in RIG if RIG[b]['parent']==n)
    return o
BONES=order(); PARENT=[BONES.index(RIG[b]['parent']) if RIG[b]['parent'] in RIG else -1 for b in BONES]
def group(prefix): return sorted({a for q,b in zip(BASE[2],BASE[4]) if b.startswith(prefix) for a in q})
def faces(prefix): return [q for q,b in zip(BASE[2],BASE[4]) if b.startswith(prefix)]
def weights():
    W=np.zeros((len(BASE[0]),len(BONES)),np.float32)
    for b,l in WTS.items():
        if b in BONES:
            for i,w in l: W[int(i),BONES.index(b)]=w
    s=W.sum(1,keepdims=True); return W/np.maximum(s,1e-6)
def metres(v): # decimetres -> metres, feet on y=0; faces +Z, her left is +X
    m=v/10; m=m-[0,_ground(v)/10,0]; return m
def _ground(v): return v[group('body')][:,1].min()
def skeleton(m): return np.array([_joint(m,RIG[b]['head']) for b in BONES]),np.array([_joint(m,RIG[b]['tail']) for b in BONES])
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def stylise(v,eye=1.1,head=1.07,jaw=.0,ear=.86):
    """Hand sculpting on top of the morphs, in decimetres."""
    v=v.copy(); le=v[group('helper-l-eye')]; c=(le.max(0)+le.min(0))/2
    for s in(1,-1): # larger eyes: scale lids, lashes and eyeball about the eye centre with a soft falloff
        p=c*[s,1,1]; d=np.linalg.norm((v-p)*[1,1.25,.8],axis=1); w=1-sm(.2,.62,d); v+=(v-p)*((eye-1)*w)[:,None]*[1,1.12,.6]
    n=_joint(v,RIG['neck_01']['tail']); y=v[:,1]
    # narrower, slightly shorter jaw
    face=sm(n[1]+.2,n[1]+.9,y)*1; w=(1-sm(c[1]-1.15,c[1]-.25,y))*sm(c[1]-2.3,c[1]-1.7,y)*sm(-.1,.5,v[:,2]); v[:,0]*=1-jaw*w; v[:,1]+=jaw*.35*w*(c[1]-.9-y).clip(0)
    # ears tucked in
    e=sm(.66,.78,abs(v[:,0]))*sm(c[1]-1.1,c[1]-.8,y)*(1-sm(c[1]+.35,c[1]+.6,y)); v[:,0]-=np.sign(v[:,0])*(abs(v[:,0])-.70)*e*(1-ear)*2.2
    # head scaled about the top of the neck
    w=sm(n[1]-.25,n[1]+.45,y); v=v+(v-n)*((head-1)*w)[:,None]
    # longer legs, stage proportions
    h=_joint(v,RIG['thigh_l']['head'])[1]; v[:,1]-=(h-v[:,1]).clip(0)*.07; return v
_E='eyes/*-eye-';_N='nose/nose-';_M='mouth/mouth-';_C='cheek/*-cheek-';_H='head/head-';_J='chin/chin-'
_B={_E+'height2-incr':.45,_E+'corner2-up':.20,_N+'scale-horiz-decr':.18,_N+'scale-vert-decr':.30,_N+'point-width-decr':.10,_N+'width3-decr':.12,_N+'point-up':.25,_N+'hump-decr':.3,_M+'upperlip-volume-incr':.30,_M+'lowerlip-volume-incr':.30,
 _C+'volume-incr':.25,_J+'width-decr':.30,_J+'height-decr':.25,_J+'jaw-drop-decr':.2,'ears/*-ear-scale-decr':.7,'ears/*-ear-wing-decr':.5}
def _mk(**o): return o
LOOKS={ # six different people, all adults, idealised; not measured from anyone
 'zoktay':{**_B,_E+'corner2-up':.36,_C+'bones-incr':.22,_C+'volume-incr':.12,_J+'width-decr':.40,_H+'oval':.35,_N+'width2-decr':.12},
 'sueda':{**_B,_H+'oval':.45,_M+'upperlip-volume-incr':.55,_M+'lowerlip-volume-incr':.55,_M+'scale-horiz-decr':.10,_E+'corner2-up':.25},
 'mina':{**_B,_E+'corner2-up':.42,_C+'bones-incr':.22,_C+'volume-incr':.18,_H+'oval':.30,_M+'cupidsbow-incr':.4},
 'esin':{**_B,_H+'round':.35,_C+'volume-incr':.42,_E+'height2-incr':.6,_E+'corner2-up':.08,_N+'point-up':.5,_N+'scale-vert-decr':.42,_J+'height-decr':.4},
 'hilal':{**_B,_E+'corner2-up':.42,_H+'invertedtriangular':.20,_C+'bones-incr':.22,_C+'volume-incr':.15,_M+'upperlip-volume-incr':.5,_M+'lowerlip-volume-incr':.45},
 'lidya':{**_B,_H+'round':.20,_C+'volume-incr':.35,_E+'height2-incr':.52,_N+'point-up':.4,_M+'scale-horiz-incr':.15,_J+'width-decr':.40},
}
SCULPT={'zoktay':dict(eye=1.26,jaw=.05),'sueda':dict(eye=1.28,jaw=.05),'mina':dict(eye=1.24,jaw=.05),'esin':dict(eye=1.33,jaw=.03),'hilal':dict(eye=1.26,jaw=.05),'lidya':dict(eye=1.32,jaw=.05)}
REFERENCE=dict(LOOKS={},SCULPT={})
def build(k):
    v=shape(LOOKS[k]); return metres(stylise(v,**SCULPT[k]))
def morph(k,units):
    """Offset field of expression units, sculpted the same way."""
    a=shape(LOOKS[k]); b=a.copy()
    for n,w in units.items():
        i,d=target(EXPR+n); b[i]+=d*w
    f=lambda x:stylise(x,**SCULPT[k])/10; return f(b)-f(a)
if __name__=='__main__':
    out=os.environ['S']+'/g3/data/'; os.makedirs(out,exist_ok=True); W=weights()
    for k in KEYS:
        m=build(k); H,T=skeleton(m); np.savez(out+f'base_{k}.npz',V=m,W=W,bones=np.array(BONES),parent=np.array(PARENT),head=H,tail=T)
        print(k,'height',m[group('body')][:,1].max().round(3),'eye',m[group('helper-l-eye')].mean(0).round(3))
    print('weights cover tights',(W[group('helper-tights')].sum(1)>.5).mean(),'hair',(W[group('helper-hair')].sum(1)>.5).mean(),'skirt',(W[group('helper-skirt')].sum(1)>.5).mean())
    for b,h,p in zip(BONES,H,PARENT): print(b,BONES[p] if p>=0 else '-',h.round(3)) if 'index' not in b and 'pinky' not in b and 'ring' not in b and 'middle' not in b else 0
