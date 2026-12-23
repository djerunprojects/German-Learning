"""Packs the goddess parts into models/<k>.json, webp textures and models/motion.json.
  . $S/env.sh; $PY tools/goddess/pack.py [--parts DIR] [--tex DIR] [--fallback DIR] [--out DIR] [--motion FILE] [--no-tex] [zoktay ...]
Per goddess one vertex buffer (32 bytes/vertex) and one index buffer with the ranges skin, cloth, strand, each in two
levels of detail, plus a sloppy shadow proxy. Columns are delta coded and split in byte planes, which gzip likes.
meshoptimizer (MIT) is taken from $S/g3/pydeps (pip install --target $S/g3/pydeps --no-deps meshoptimizer)."""
import io,os,sys,json,gzip,base64,glob,argparse,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
S=os.environ['S']+'/g3/'; sys.path.append(S+'pydeps')
from body import KEYS
here=os.path.dirname(os.path.abspath(__file__))
ap=argparse.ArgumentParser(); ap.add_argument('keys',nargs='*'); ap.add_argument('--parts',default=S+'parts'); ap.add_argument('--tex',default=S+'tex'); ap.add_argument('--fallback',default=''); ap.add_argument('--out',default=here+'/../../models'); ap.add_argument('--motion',default=S+'motion_dense.json'); ap.add_argument('--no-tex',action='store_true'); ap.add_argument('--no-ao',action='store_true')
a=ap.parse_args(); OUT=a.out.rstrip('/')+'/'; os.makedirs(OUT,exist_ok=True)
CAP=dict(skin=9000,cloth=24500,strand=13500) # triangles; anything above is simplified
MORPHS=['blink_l','blink_r','smile','open','brow']; KINDS=['skin','cloth','strand']
import meshoptimizer as mo
from meshoptimizer import simplifier as ms
import ctypes as ct
_u,_f,_b,_z=ct.POINTER(ct.c_uint),ct.POINTER(ct.c_float),ct.POINTER(ct.c_ubyte),ct.c_size_t
_s=ms.lib.meshopt_simplifyWithAttributes; _s.argtypes=[_u,_u,_z,_f,_z,_z,_f,_z,_f,_z,_b,_z,ct.c_float,ct.c_uint,_f]; _s.restype=_z # the binding forgets these

def put(f,b): # whole file or nothing: a page that loads meanwhile never sees half a file
    open(f+'.tmp','wb').write(b); os.replace(f+'.tmp',f)
def webp(im,f,**k): b=io.BytesIO(); im.save(b,'WEBP',**k); put(f,b.getvalue())
def asjson(about,H,body):
    """Like glTF: a readable header, then each column of numbers as base64 text. Some hosts do not serve binary files to every visitor."""
    ks=sorted(H['buf'],key=lambda k:H['buf'][k]['o']); en=[H['buf'][k]['o'] for k in ks[1:]]+[len(body)]
    cols={k:base64.b64encode(body[H['buf'][k]['o']:e]).decode() for k,e in zip(ks,en)}
    H=dict(H,buf={k:{q:v for q,v in b.items() if q!='o'} for k,b in H['buf'].items()})
    return json.dumps(dict(about=about,format='columns: little endian, split in byte planes, delta coded where d is set, base64',head=H,columns=cols),separators=(',',':')).encode()
def norm(v): return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9)
def octa(n):
    n=norm(n); p=n[:,:2]/np.abs(n).sum(1,keepdims=True); f=(1-np.abs(p[:,::-1]))*np.where(p>=0,1,-1)
    return np.where(n[:,2:3]<0,f,p)
def vnormals(P,I):
    """Area weighted normals over position-welded vertices."""
    _,w=np.unique(np.round(P*2e5).astype(np.int64),axis=0,return_inverse=True); w=w.ravel(); t=P[I]; c=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); n=np.zeros((w.max()+1,3))
    for i in range(3): np.add.at(n,w[I[:,i]],c)
    return norm(n)[w]
def load(k):
    fs=sorted(glob.glob(f'{a.parts}/{k}_*.npz')); got={str(np.load(f,allow_pickle=True)['kind']) for f in fs}
    if a.fallback:
        for f in sorted(glob.glob(f'{a.fallback}/{k}_*.npz')):
            q=str(np.load(f)['kind']); n=os.path.basename(f)
            if not(n in {os.path.basename(x) for x in fs} if q=='strand' else q in got): fs.append(f)
    return [(os.path.basename(f)[len(k)+1:-4],dict(np.load(f,allow_pickle=True))) for f in fs]
def skeleton(k,parts):
    d=np.load(S+f'data/base_{k}.npz'); names=[str(b) for b in d['bones']]; par=d['parent'].tolist(); head=[h.tolist() for h in d['head']]; chains=[]; nb={}
    for _,p in parts:
        for b in json.loads(str(p['newbones'])): nb.setdefault(b['name'],b)
        chains+=json.loads(str(p['chains'])) if 'chains' in p else []
    todo=[b for n,b in nb.items() if n not in names]
    while todo:
        r=[b for b in todo if b['parent'] in names]; assert r,('orphan bones',[b['name'] for b in todo][:5])
        for b in r: par.append(names.index(b['parent'])); names.append(b['name']); head.append(b['head'])
        todo=[b for b in todo if b['name'] not in names]
    seen=set(); chains=[c for c in chains if not(c['bones'][0] in seen or seen.add(c['bones'][0]))]
    return d,names,par,np.array(head,float),chains
def merge(parts,kind,names):
    o={x:[] for x in['P','N','UV','I','BI','BW','C','M','T','W']+['MP_'+m for m in MORPHS]}; n=0; eye=None
    for name,p in parts:
        if str(p['kind'])!=kind: continue
        m=len(p['P']); mp=np.array([names.index(str(b)) for b in p['bonenames']]); fz=np.zeros(m)
        if kind=='strand':
            M=p.get('M'); fz=M[:,1].clip(0,1) if M is not None and M[:,1].max()>.05 else np.full(m,float(any(s in name.lower() for s in('fur','hat','coat','collar','fuzz'))))
            fz=np.round(fz*255)+256*np.round((M[:,2].clip(0,1) if M is not None else fz*0)*255)
        for x in('BI','BW'): p[x]=np.pad(p[x],((0,0),(0,max(0,4-p[x].shape[1]))))
        w=p['BW'].astype(float); j=np.argsort(-w,1)[:,:4]; w=np.take_along_axis(w,j,1); w/=np.maximum(w.sum(1,keepdims=True),1e-9)
        o['P'].append(p['P']);o['N'].append(norm(p['N']));o['UV'].append(p['UV']);o['I'].append(p['I']+n);o['BI'].append(mp[np.take_along_axis(p['BI'].astype(int),j,1)]);o['BW'].append(w);o['W'].append(fz)
        o['C'].append(p['C'] if 'C' in p else np.ones((m,4)));o['M'].append(p['M'] if 'M' in p else np.tile([0,0,0,.5],(m,1)));o['T'].append(norm(p['T']) if 'T' in p else np.tile([0.,-1,0],(m,1)))
        for q in MORPHS: o['MP_'+q].append(p.get('MP_'+q,np.zeros((m,3))))
        if 'eyetile' in p: eye=p['eyetile'].tolist()
        n+=m
    if not n: return None
    o={x:np.concatenate(v).astype(np.int64 if x in('I','BI') else float) for x,v in o.items()}; o['eye']=eye; assert np.isfinite(o['P']).all()
    t=o['P'][o['I']]; ok=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)>1e-11; o['I']=o['I'][ok]
    o['key']=[x for x in o if x not in('I','eye','key')]; return o
def take(o,idx):
    for x in o['key']: o[x]=o[x][idx]
def order(o):
    """Weld exact duplicates, then vertex cache and fetch order."""
    r=np.concatenate([np.round(o['P']*1e5),np.round(o['N']*250),np.round(o['UV']*8192),np.round(o['C']*255),np.round(o['M']*255),np.round(o['T']*250),o['BI'],np.round(o['BW']*255),o['W'][:,None]],1).astype(np.int32)
    _,f,inv=np.unique(r,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); o['I']=inv[o['I']]; take(o,f)
    I=o['I']; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; o['I']=cache(I,len(o['P'])); u,first=np.unique(o['I'].ravel(),return_index=True); u=u[np.argsort(first)]; mp=np.full(len(o['P']),-1); mp[u]=np.arange(len(u)); o['I']=mp[o['I']]; take(o,u)
def cache(I,n):
    s=I.ravel().astype(np.uint32); d=np.zeros_like(s); mo.optimize_vertex_cache(d,s,vertex_count=n); return d.reshape(-1,3).astype(np.int64)
def simplify(o,ratio,err=.02,lock=False):
    P=o['P'].astype(np.float32).copy(); s=o['I'].ravel().astype(np.uint32); d=np.zeros_like(s); at=np.concatenate([o['N'],o['UV'],o['C'][:,:3]],1).astype(np.float32).copy()
    n=ms.simplify_with_attributes(d,s,P,at,np.array([.5]*3+[.2]*2+[.3]*3,np.float32),vertex_lock=small(o) if lock else None,target_index_count=int(len(s)*ratio)//3*3,target_error=err); return cache(d[:n].reshape(-1,3).astype(np.int64),len(P))
def small(o):
    """chains, charms, laces: pieces under 6 cm or metal, which fall apart when simplified"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; I=o['I']; n=len(o['P']); _,w=np.unique(np.round(o['P']*1e5).astype(np.int64),axis=0,return_inverse=True); w=w.ravel(); k=w.max()+1; e=w[I]
    _,c=connected_components(coo_matrix((np.ones(len(I)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,2]])),(k,k)),False); c=c[w]; lo=np.full((c.max()+1,3),9.); hi=-lo; np.minimum.at(lo,c,o['P']); np.maximum.at(hi,c,o['P']); return ((np.linalg.norm(hi-lo,axis=1)[c]<.06)|(o['M'][:,0]>.5)).astype(np.uint8)
def sloppy(P,I,n):
    s=I.ravel().astype(np.uint32); d=np.zeros_like(s); c=ms.simplify_sloppy(d,s,P.astype(np.float32).copy(),target_index_count=n*3,target_error=.2); return cache(d[:c].reshape(-1,3).astype(np.int64),len(P))
def ao(ms_):
    """Per vertex occlusion in the rest pose; hair lets part of the light through."""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    solid=[m for q,m in ms_ if q!='strand']; P=np.concatenate([m['P'] for m in solid]); off=np.cumsum([0]+[len(m['P']) for m in solid]); I=np.concatenate([m['I']+o for m,o in zip(solid,off)])
    T=[(BVHTree.FromPolygons(P.tolist(),I.tolist()),1.)]; T+=[(BVHTree.FromPolygons(m['P'].tolist(),m['I'].tolist()),.45) for q,m in ms_ if q=='strand']
    n=20; i=np.arange(n)+.5; z=np.sqrt(1-i/n*.96); ph=i*2.39996; D=np.stack([np.sqrt(1-z*z)*np.cos(ph),np.sqrt(1-z*z)*np.sin(ph),z],1)
    for q,m in ms_:
        N=m['N']; h=np.where(np.abs(N[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]); X=norm(np.cross(h,N)); Y=np.cross(N,X); O=m['P']+N*(.004 if q!='strand' else .006); w=np.zeros(len(N)); W=0
        for d in D:
            R=X*d[0]+Y*d[1]+N*d[2]; W+=1
            hit=np.ones(len(N))
            for t,k in T:
                r=np.array([(lambda x:x if x is not None else 9.)(t.ray_cast(Vector(o),Vector(v),.22)[3]) for o,v in zip(O.tolist(),R.tolist())]); hit*=1-k*np.where(r<.22,1-(r/.22)**2*.8,0)
            w+=hit
        v=w/W; m['AO']=np.clip(v/.92,0,1)**.9
        if q=='skin': e=m['M'][:,0]>.5; m['AO'][e]=.35+.65*m['AO'][e]
def colliders(d,parts):
    """Capsules fitted to body + clothes: [bone, ax,ay,az, bx,by,bz, r] in rest space."""
    V=d['V'][:13380]; W=d['W'][:13380]; names=[str(b) for b in d['bones']]; H,T=d['head'],d['tail']; B=names.index; arm=sum(W[:,B(b+s)] for b in('upperarm','lowerarm','hand') for s in('_l','_r')); C=V[arm<.3]
    cl=[p['P'][p['P'][:,1]<1.42] for n,p in parts if str(p['kind'])=='cloth']; o=[]; ey=1.6 if 'eye_y' not in d else d['eye_y']
    def slab(bone,y,hw,hx,grow=0):
        s=C[(abs(C[:,1]-y)<.02)&(abs(C[:,0])<hx)]; z0,z1=s[:,2].min(),s[:,2].max(); r=(z1-z0)/2+.006+grow; o.append([B(bone),-hw,y,(z0+z1)/2,hw,y,(z0+z1)/2,r])
    y=H[B('neck_01')][1]; slab('spine_03',y-.075,.085,.12); slab('spine_03',y-.19,.055,.13); slab('spine_01',H[B('spine_01')][1]+.03,.045,.13); slab('pelvis',H[B('pelvis')][1],.075,.16)
    s=V[(W[:,B('head')]>.6)]; top=s[:,1].max(); cy=top-.095; q=s[(abs(s[:,1]-cy)<.03)&(abs(s[:,0])<.09)]; r=np.percentile(abs(q[:,0]),97); z0,z1=q[:,2].min(),q[:,2].max(); o.append([B('head'),0,cy,z0+r,0,cy,z1-r,r]); o.append([B('head'),0,cy-.075,(z0+z1)/2-.01,0,cy-.075,z1-r*.8,r*.8])
    def limb(b,t0=0,t1=1):
        i=B(b); q=V[W[:,i]>.6]; A,E=H[i],T[i]; u=(E-A)/np.linalg.norm(E-A); r=np.linalg.norm(np.cross(q-A,u),axis=1); o.append([i,*(A+(E-A)*t0),*(A+(E-A)*t1),float(np.percentile(r,70))+.012])
    limb('neck_01')
    for s in('_l','_r'): limb('upperarm'+s,.1); limb('lowerarm'+s); limb('thigh'+s,.1); limb('calf'+s)
    for s,c in zip(('_l','_r'),limbs(d,*[np.concatenate(x) for x in zip(*[(p['P'],np.array([names.index(str(b)) if str(b) in names else -1 for b in p['bonenames']])[p['BI']],p['BW']) for n,p in parts if 'fur' in n or str(p['kind'])=='cloth'])],('upperarm_l','upperarm_r'),60)): # wide sleeves
        for q in o:
            if q[0]==c[0]: q[7]=max(q[7],(c[4]+c[8])/2)
    return [[int(c[0])]+[round(float(x),4) for x in c[1:]] for c in o]
def hang(names,par,chains): # bones of hems and skirts: cloth chains that hang from the hips or the waist
    B=names.index; return [B(b) for c in chains if c.get('kind')=='cloth' and names[par[B(c['bones'][0])]].startswith(('pelvis','spine')) for b in c['bones']]
def settle_bits(p,names,hb):
    """Belts, gems and laces that rest on a hem move with the cloth beneath them, each piece as one rigid thing."""
    if 'tags' not in p: return
    P=p['P']; I=p['I']; bits=np.unique(I[p['tags']=='bits']); mp=np.array([names.index(str(b)) for b in p['bonenames']]); hw=(p['BW']*np.isin(mp[p['BI']],hb)).sum(1); H=np.flatnonzero(hw>.02)
    if not len(H) or not len(bits): return
    _,w=np.unique(np.round(P*2e4).astype(int),axis=0,return_inverse=True); w=w.ravel(); T=w[I]; n=w.max()+1; _,lab=connected_components(coo_matrix((np.ones(2*len(T)),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(n,n)),directed=False); lab=lab[w]; tr=cKDTree(P[H]); k=0
    for l in np.unique(lab[bits]):
        v=np.flatnonzero(lab==l)
        if np.ptp(P[v],axis=0).max()>.09: q,j=tr.query(P[v]); g=q<.025; v=v[g]; j=H[j[g]] # long pieces follow vertex by vertex
        else:
            q,j=tr.query(P[v].mean(0),k=24)
            if q[0]>.03: continue
            D=np.zeros(len(mp)); g=np.exp(-(q/.02)**2); [np.add.at(D,p['BI'][H[a]],p['BW'][H[a]]*x) for a,x in zip(j,g/g.sum())]; t=np.argsort(-D)[:p['BI'].shape[1]]; p['BI'][v]=t; p['BW'][v]=D[t]/D[t].sum(); k+=1; continue
        p['BI'][v]=p['BI'][j]; p['BW'][v]=p['BW'][j]; k+=1
    print('  pieces on the hem:',k)
def layers(m,hw):
    """How far (m) each hem vertex lies above the innermost layer around it."""
    v=np.flatnonzero(hw>.004); o=np.zeros(len(hw))
    if len(v):
        P=m['P'][v]; c=np.array([0,(P[:,2].min()+P[:,2].max())/2]); q=P[:,[0,2]]-c; ra=np.linalg.norm(q,axis=1); ex=np.ptp(q,axis=0); u=norm(np.stack([q[:,0]/ex[0]**2,0*ra,q[:,1]/ex[1]**2],1)); tr=cKDTree(P)
        for i,nb in enumerate(tr.query_ball_point(P,.016)):
            e=P[nb]-P[i]; h=e@u[i]; s=np.linalg.norm(e-h[:,None]*u[i],axis=1)<.007; o[v[i]]=max(0,-h[s].min())
    return o
def limbs(d,P,BI,BW,bones,pc=80):
    """Tapered capsules around limbs incl. their clothes: [bone, ax,ay,az,ra, bx,by,bz,rb]; the shader keeps hems off the legs and hair off the sleeves."""
    names=[str(b) for b in d['bones']]; H,T=d['head'],d['tail']; o=[]
    for b in bones:
        i=names.index(b); q=np.concatenate([d['V'][:13380][d['W'][:13380,i]>.6],P[(BW*(BI==i)).sum(1)>.6]]); A,E=H[i],T[i]; L=np.linalg.norm(E-A); u=(E-A)/L; t=(q-A)@u/L; rr=np.linalg.norm(np.cross(q-A,u),axis=1); k=(t>.12)&(t<.95); t,rr=t[k],rr[k]
        c=np.linspace(.15,.9,6); v=np.array([np.percentile(rr[abs(t-x)<.1],pc) if (abs(t-x)<.1).sum()>5 else np.nan for x in c]); g=np.isfinite(v); f=np.polyfit(c[g],v[g],1); r0,r1=[float(np.clip(np.polyval(f,x),.035,.15))+.004 for x in(0,1)]
        o.append([i,*A.round(4).tolist(),round(r0,4),*E.round(4).tolist(),round(r1,4)])
    return o
class Blob:
    def __init__(s): s.h={};s.b=[];s.n=0
    def add(s,name,arr,delta=True,m=1): # m: the loader multiplies by it (coarser steps, smaller files)
        arr=np.ascontiguousarray(arr); arr=arr[:,None] if arr.ndim==1 else arr; n,c=arr.shape; z=arr.itemsize; u=arr.view({1:'u1',2:'<u2'}[z]).T
        if delta: u=np.diff(u,axis=1,prepend=u.dtype.type(0)); sg=u.astype({1:'i1',2:'<i2'}[z]); u=((sg.astype(np.int32)<<1)^(sg.astype(np.int32)>>31)).astype(u.dtype) # zigzag
        raw=np.concatenate([np.ascontiguousarray(r).view('u1').reshape(-1,z)[:,k] for r in u for k in range(z)]).tobytes(); s.h[name]=dict(o=s.n,n=n,c=c,t={'u1':'u8','i1':'i8','u2':'u16','i2':'i16'}[arr.dtype.str[1:]],d=int(delta),m=m); s.b.append(raw); s.n+=len(raw)
def u8(x): return np.round(np.clip(x,0,1)*255).astype('u1')
def pack(k):
    parts=load(k); d,names,par,head,chains=skeleton(k,parts); hb=hang(names,par,chains)
    if hb:
        for _,p in parts:
            if str(p['kind'])=='cloth': settle_bits(p,names,hb)
    ms_=[(q,m) for q in KINDS if (m:=merge(parts,q,names))]
    for q,m in ms_:
        order(m)
        if len(m['I'])>CAP[q]*1.04: m['I']=simplify(m,CAP[q]/len(m['I']),.05,True); order(m)
    if a.no_ao:
        for q,m in ms_: m['AO']=np.ones(len(m['P']))
    else: ao(ms_)
    P=np.concatenate([m['P'] for _,m in ms_]); lo,hi=P.min(0),P.max(0); sc=float((hi-lo).max()/16383); n=len(P); assert n<65536,'too many vertices'; assert len(names)<=256
    aw=[];ax=[];uv=[];uvb={};rng={};idx=[];base=0;cnt=0;info={};morph=None;eye=None;lods=[]; leg=[]
    sel=[(m['P'][g],m['BI'][g],m['BW'][g]) for q,m in ms_ if q!='skin' for g in[np.ones(len(m['P']),bool) if q=='cloth' else (m['W'].astype(int)&255)>0]]; arm=limbs(d,*[np.concatenate(x) for x in zip(*sel)],('upperarm_l','upperarm_r'),84) # sleeves and fur: hair lies on them
    for q,m in ms_:
        c=len(m['P']); e=np.zeros((c,4),'u1')
        if q=='cloth' and hb: hw=(m['BW']*np.isin(m['BI'],hb)).sum(1); leg=limbs(d,m['P'][hw<.02],m['BI'][hw<.02],m['BW'][hw<.02],('thigh_l','thigh_r','calf_l','calf_r')); ly=np.round(layers(m,hw).clip(0,.0127)*2e4)
        if q=='strand': o=(np.round((octa(m['T'])*.5+.5)*1023)*64).astype('<u2'); e=o.view('u1').reshape(c,4)[:,[1,0,3,2]]; w=m['W'].astype('<u2')
        else: e=u8(m['M']); w=np.where(hw>.004,np.round(hw*255)+256*ly,0).astype('<u2') if q=='cloth' and hb else np.zeros(c,'<u2')
        if q=='skin':
            eye=m['eye']; D=np.stack([m['MP_'+x] for x in MORPHS]); hit=np.flatnonzero(np.abs(D).max((0,2))>2e-5)
            if len(hit):
                w[hit]=np.arange(len(hit))+1; n0=vnormals(m['P'],m['I']); dn=np.stack([vnormals(m['P']+x,m['I'])-n0 for x in D]); D=D[:,hit]; ms1=float(np.abs(D).max()); morph=(np.round(D/ms1*32767).astype('<i2').reshape(-1,3),np.round(np.clip(dn[:,hit]/2,-1,1)*127).astype('i1').reshape(-1,3),ms1,len(hit))
        aw.append(w);ax.append(e); a0,a1=m['UV'].min(0),m['UV'].max(0); s=np.maximum(a1-a0,1e-6); uvb[q]=[*a0.round(6).tolist(),*(s*65535/65528).round(6).tolist()]; uv.append(np.round((m['UV']-a0)/s*8191).astype('<u2'))
        L=[m['I'],simplify(m,.5 if q!='strand' else .55)]; lods.append(L); info[q]=dict(v=c,t=len(m['I']),t1=len(L[1]))
    v0=np.cumsum([0]+[len(m['P']) for _,m in ms_])
    for lv in range(2):
        for (q,m),L,b in zip(ms_,lods,v0): I=L[lv]+b; rng[f'{q}{lv}']=[cnt,I.size]; idx.append(I); cnt+=I.size
    sh=np.concatenate([L[1]+b for L,b in zip(lods,v0)]); I=sloppy(P,sh,3200); rng['shadow']=[cnt,I.size]; idx.append(I); cnt+=I.size; info['shadow']=len(I)
    cat=lambda x:np.concatenate([m[x] for _,m in ms_]); B=Blob()
    bw=cat('BW'); W=np.floor(bw*255).astype(int); r=255-W.sum(1); W[:,0]+=r; bi=cat('BI'); bi=np.where(W==0,bi[:,:1],bi)
    B.add('P',np.concatenate([np.round((P-lo)/sc).astype('<u2'),np.concatenate(aw)[:,None]],1)); B.add('N',np.round(octa(cat('N'))*511).astype('<i2'),m=64); B.add('U',np.concatenate(uv),m=8); B.add('J',bi.astype('u1')); B.add('W',W.astype('u1')); C=cat('C'); B.add('C',np.concatenate([u8(np.sqrt(np.clip(C[:,:3],0,1))),u8(cat('AO'))[:,None]],1)); B.add('X',np.concatenate(ax)); B.add('I',np.concatenate(idx).ravel().astype('<u2'))
    if morph: B.add('MP',morph[0]); B.add('MN',morph[1])
    H=dict(v=1,k=k,names=names,parent=par,head=head.round(5).tolist(),chains=chains,col=colliders(d,parts),leg=leg,arm=arm,lo=lo.round(6).tolist(),sc=sc,uv=uvb,ranges=rng,sole=round(max([float(p['soleheight']) for _,p in parts if 'soleheight' in p]+[0.]),4),eye=eye,morph=dict(names=MORPHS,s=morph[2],n=morph[3]) if morph else None,bound=[*((lo+hi)/2).round(4).tolist(),round(float(np.linalg.norm(hi-lo)/2),4)],buf=B.h)
    z=asjson(f'Mesh, skeleton and face shapes of {k}',H,b''.join(B.b)); put(OUT+k+'.json',z); z=gzip.compress(z,6)
    print(k,f'{len(z)/1024:.0f} KB gzipped',f'{n} verts',f'{len(names)} bones {len(chains)} chains',info,'morph',morph and morph[3],[p for p,_ in parts],flush=True)
def tex(k):
    def f(n):
        for d in(a.tex,a.fallback and a.fallback+'/tex'):
            if d and os.path.exists(f'{d}/{n}.png'): return Image.open(f'{d}/{n}.png')
    for n,q in(('cloth_a',86),('cloth_n',90),('skin_n',90)):
        if im:=f(f'{k}_{n}'): webp(im.convert('RGB'),OUT+f"{k}_{dict(cloth_a='a',cloth_n='n',skin_n='skn')[n]}.webp",quality=q,method=6,use_sharp_yuv=True)
    if im:=f(f'{k}_skin_a'): # roughness is kept in the upper half of alpha: browsers that premultiply lose nothing that way
        x=np.array(im.convert('RGBA')); x[...,3]=128+x[...,3]//2; webp(Image.fromarray(x,'RGBA'),OUT+k+'_sk.webp',quality=90,method=6,exact=True,alpha_quality=80,use_sharp_yuv=True)
def strand():
    for d in(a.tex,a.fallback and a.fallback+'/tex'):
        if d and os.path.exists(d+'/strand.png') and Image.open(d+'/strand.png').size[0]>=256: break
    else: return
    x=np.array(Image.open(d+'/strand.png').convert('RGBA')); z=min(1024,x.shape[0]); x=np.array(Image.fromarray(x,'RGBA').resize((z,z),Image.LANCZOS)) if x.shape[0]!=z else x
    # opaque: RGB on top, coverage below, so no browser can touch either
    webp(Image.fromarray(np.concatenate([x[...,:3],np.repeat(x[...,3:],3,2)],0)),OUT+'strand.webp',quality=88,method=6,use_sharp_yuv=True); print('strand',os.path.getsize(OUT+'strand.webp')//1024,'KB')
def motion():
    if not os.path.exists(a.motion): print('no motion file'); return
    m=json.load(open(a.motion)); bones=m['bones']; B=Blob(); clips={}
    for n,c in m['clips'].items():
        q=np.array(c.get('rot',c.get('quats',c.get('q'))),float); q=q.reshape(len(q),-1,4); assert q.shape[1]==len(bones),(n,q.shape); q/=np.linalg.norm(q,axis=2,keepdims=True)
        for i in range(1,len(q)): q[i]*=np.where((q[i]*q[i-1]).sum(1)<0,-1,1)[:,None]
        p=np.array(c.get('pos',c.get('pelvis')),float); B.add(n+'_q',np.round(q.reshape(len(q),-1)*32767).astype('<i2')); B.add(n+'_p',np.round(p*16384).astype('<i2')); clips[n]={x:v for x,v in c.items() if not isinstance(v,list) or len(v)<64}|dict(n=len(q))
    H=dict(v=1,fps=m.get('fps',30),bones=bones,clips=clips,extra={x:v for x,v in m.items() if x not in('clips','bones','fps')},buf=B.h); z=asjson('Idle, dance, greeting and finale motion; source: CMU motion capture database',H,b''.join(B.b)); put(OUT+'motion.json',z); z=gzip.compress(z,6); print('motion',len(z)//1024,'KB',{n:c['n'] for n,c in clips.items()})
if __name__=='__main__':
    for k in a.keys or KEYS:
        pack(k)
        if not a.no_tex: tex(k)
    if not a.no_tex: strand()
    motion()
