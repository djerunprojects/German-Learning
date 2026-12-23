"""Hair and faux fur for the goddesses: strand atlas, simulated hair cards, fur hats and coat.
  python hair.py tex            -> $S/g3/tex/strand.png
  python hair.py hair [k ...]   -> $S/g3/parts/<k>_hair.npz
  python hair.py fur [k ...]    -> $S/g3/parts/<k>_fur.npz   (sueda, esin, zoktay)
  python hair.py check
Everything is procedural; the only input is body.py's data. See CONTRACT.md for the file format."""
import os, sys, json, numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
from numba import njit
G=os.environ['S']+'/g3/'; SIZE=1024
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

# ---------------------------------------------------------------- atlas
# name: x0,y0,x1,y1 in pixels from the top left. Roots at the top of each cell (v high), tips at the bottom.
CELL={'d0':(4,4,164,1020),'d1':(172,4,332,1020),'m0':(340,4,460,1020),'m1':(468,4,588,1020),'w0':(596,4,692,1020),'w1':(700,4,772,1020),
      'f0':(780,4,816,1020),'b0':(824,4,918,372),'b1':(926,4,1020,372),'t0':(824,380,886,596),'t1':(892,380,954,596),'t2':(960,380,1020,596),
      't3':(824,604,918,800),'t4':(926,604,1020,800),'cap':(824,808,1020,1020)}
@njit(cache=True)
def _paint(R,G_,B,A,xs,ws,br,dep,rid,y0,y1,ss):
    n,h=xs.shape
    for s in range(n):
        for y in range(h):
            w=ws[s,y]
            if w<=.02: continue
            c=xs[s,y]*ss; hw=max(w*ss*.5,.5); a=int(np.floor(c-hw)); b=int(np.ceil(c+hw))
            for x in range(max(a,0),min(b+1,R.shape[1])):
                d=(x+.5-c)/hw
                if abs(d)>1: continue
                # rounded strand: lit ridge, darker rims
                R[y,x]=br[s]*(1-.42*d*d)+.05*(1-abs(d)); G_[y,x]=dep[s]*(1-.18*abs(d)); B[y,x]=rid[s]; A[y,x]=1
def cell_strands(rng,w,h,n,locks,wid,tip,gather,spread=1.,wob=1.,rootfill=1.,fur=False):
    """n strands grouped in `locks` tapered sub-clumps inside a w x h cell; tip=(earliest,latest) end of strand."""
    t=np.linspace(0,1,h)[None]; m=w*.045
    lc=(np.arange(locks)+.5+rng.uniform(-.3,.3,locks))/locks; lt=(np.arange(locks)+.5)/locks*.86+.07+rng.uniform(-.06,.06,locks)
    lend=rng.uniform(.55,1,locks); lend[rng.integers(locks)]=1
    L=rng.integers(0,locks,n); L[:locks]=np.arange(locks); u=rng.uniform(-1,1,n); u=np.sign(u)*abs(u)**.8
    splay=rng.normal(0,.085,n) if fur else 0.; root=(lc[L]+u*.62/locks)*rootfill+(1-rootfill)*.5; end=lt[L]+u*.5/locks+splay
    e=tip[0]+(tip[1]-tip[0])*np.clip(lend[L]*rng.uniform(.7,1.05,n)*(1-.30*abs(u)),0,1)
    if fur: e=tip[0]+(tip[1]-tip[0])*rng.uniform(0,1,n)**.75*(1-.25*abs(u))
    if not fur: k_=rng.random(n)<.45; e=np.where(k_,e*rng.uniform(.55,1.,n),e)
    g=np.clip(t/e[:,None],0,1)**1.3; x=root[:,None]*(1-g)+end[:,None]*g
    conv=gather*np.clip(t/e[:,None],0,1)**2.2 # locks pull together towards their tips
    x=x*(1-conv)+(lt[L][:,None]+(u*.05/locks)[:,None])*conv
    lp=rng.uniform(0,6.3,(locks,2)); f=rng.uniform(.7,1.3,(locks,2))
    x=x+wob*.022*(np.sin(t*5.2*f[L][:,:1]+lp[L][:,:1])+.5*np.sin(t*11*f[L][:,1:]+lp[L][:,1:]))*np.minimum(t*3,1)
    p=rng.uniform(0,6.3,(n,2)); fr=rng.uniform(3,9,(n,1)); am=rng.exponential(.02 if fur else .006,(n,1))
    x=x+am*np.sin(t*fr+p[:,:1])*np.minimum(t*4,1)+rng.normal(0,.006,(n,1))*t
    px=m+(np.clip(x,-.02,1.02))*(w-2*m)
    W=wid*rng.uniform(.6,1.25,(n,1))*(1-sm(e[:,None]-(.5 if fur else .3)*rng.uniform(.5,1,(n,1)),e[:,None],t))*(t<e[:,None])
    st=rng.uniform(0,1,(n,1))**1.4*(.10 if fur else .085)+.07*np.clip(abs(root[:,None]*2-1)-.6,0,1)*rng.uniform(0,1,(n,1)); W=W*sm(st,st+.03,t)*(t>=st) # roots start raggedly, more so at the sides
    ed=np.clip(abs(root*2-1)-.45,0,1)/.55; W*=(rng.random(n)>.8*ed)[:,None] # the sides thin out so neighbouring cards melt together
    W=np.where(W>0,np.maximum(W,.55),0)
    dep=rng.uniform(0,1,n)*(1-.5*abs(u)**2) # darker valleys between locks
    return np.clip(px,1.5,w-1.5),W,dep,rng.uniform(0,1,n)
def texture():
    rng=np.random.default_rng(7); im=np.zeros((SIZE,SIZE,4),np.float32); ss=4
    spec={ # strands, locks, width px, tip range, gather, root fill
     'd0':(430,6,2.4,(.74,1.02),.55,1),'d1':(420,5,2.4,(.70,1.02),.5,1),'m0':(240,4,2.3,(.68,1.02),.62,1),'m1':(230,3,2.3,(.74,1.02),.66,1),
     'w0':(64,5,2.2,(.45,1.0),.7,.9),'w1':(40,3,2.2,(.5,1.0),.75,.8),'f0':(11,3,2.0,(.5,1.0),.4,.7),
     'b0':(130,6,2.3,(.72,1.0),.72,1),'b1':(120,5,2.3,(.62,1.0),.78,1),
     't0':(150,5,1.45,(.30,1.04),.34,.7),'t1':(150,6,1.45,(.30,1.04),.34,.75),'t2':(140,4,1.5,(.30,1.04),.34,.65),'t3':(230,8,1.45,(.30,1.04),.34,.85),'t4':(220,7,1.5,(.30,1.04),.34,.8)}
    for n,(x0,y0,x1,y1) in CELL.items():
        w,h=x1-x0,y1-y0; R=np.zeros((h,w*ss),np.float32); g=R.copy(); B=R.copy(); A=R.copy()
        if n=='cap':
            # opaque mat of strands whose top edge (hairline) breaks up into fine baby hairs
            N=1100; X=np.repeat(rng.uniform(1,w-1,(N,1)),h,1)+6*np.sin(np.linspace(0,3,h)[None]*rng.uniform(.6,1.4,(N,1))+rng.uniform(0,6,(N,1)))
            t=np.linspace(0,1,h)[None]; st=.01+.33*rng.uniform(0,1,(N,1))**.47
            W=2.4*rng.uniform(.6,1.2,(N,1))*sm(0,.08,t-st)*(t>st); W=np.where((t>st)&(W<.6),.6,W)
            dep=np.sort(rng.uniform(0,1,N)); _paint(R,g,B,A,X,W,.35+.45*rng.uniform(0,1,N),.55+.45*dep,rng.uniform(0,1,N),0,h,ss)
            A[int(h*.42):]=1
        else:
            N,l,wd,tp,ga,rf=spec[n]; X,W,dep,rid=cell_strands(rng,w,h,N,l,wd,tp,ga,rootfill=rf,wob=.6 if n[0] in 'bt' else 1,fur=n[0]=='t')
            o=np.argsort(dep); X,W,dep,rid=X[o],W[o],dep[o],rid[o]
            fu=n[0]=='t'; _paint(R,g,B,A,X,W,(.55+.28*rng.uniform(0,1,N)) if fu else .43+.44*rng.uniform(0,1,N)*(.55+.45*dep),(.74+.26*dep) if fu else .42+.58*dep,rid,0,h,ss)
        t=np.linspace(0,1,h)[:,None]
        if n!='cap': g*=((.8+.2*sm(0,.45,t)) if n[0]=='t' else (.62+.38*sm(0,.3,t))) # root shade
        c=np.stack([R,g,B,A],-1).reshape(h,w,ss,4); a=c[...,3:].sum(2); rgb=c[...,:3].sum(2)/np.maximum(a,1e-6)
        im[y0:y1,x0:x1,:3]=np.where(a>0,rgb,0); im[y0:y1,x0:x1,3:]=a/ss
    # bleed colours into the empty texels so mipmaps never go dark
    i=distance_transform_edt(im[...,3]<.2,return_distances=False,return_indices=True); im[...,:3]=im[...,:3][i[0],i[1]]
    from PIL import Image
    os.makedirs(G+'tex',exist_ok=True); I=Image.fromarray((im.clip(0,1)*255+.5).astype(np.uint8),'RGBA'); I.save(G+'tex/strand.png')
    for n,(x0,y0,x1,y1) in CELL.items(): a=im[y0:y1,x0:x1,3]; print(n,'coverage root/mid/tip',a[:len(a)//4].mean().round(2),a[len(a)//3:2*len(a)//3].mean().round(2),a[3*len(a)//4:].mean().round(2))
    return I

# ---------------------------------------------------------------- body: distance field, skull, hairline
C0=np.array([0,1.585,.045]); H=.008; LO=np.array([-.52,.70,-.30]); DIM=(131,128,84)
class Body:
    def __init__(s,k):
        import body as B
        d=np.load(G+f'data/base_{k}.npz'); s.k=k; s.V=d['V']; s.W=d['W']; s.bones=[str(x) for x in d['bones']]; s.head=d['head']; s.tail=d['tail']
        q=np.array(B.faces('body')); s.F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); s.tights=np.array(B.group('helper-tights')); s.tq=np.array(B.faces('helper-tights'))
        s.tree=None
        g=[LO[i]+H*np.arange(DIM[i]) for i in range(3)]; P=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3)
        import hashlib; c=f"{G}hprev/sdf_{hashlib.md5(s.V.astype(np.float32).tobytes()).hexdigest()[:10]}_{DIM[0]}.npy"
        if os.path.exists(c): g_=np.load(c)
        else: g_=s.signed(P).reshape(DIM); os.makedirs(G+'hprev',exist_ok=True); np.save(c,g_)
        s.g0=g_; s.setgrid(g_)
        # skull radius per direction, ears smoothed away
        az=np.radians(np.arange(-180,180,3)); el=np.radians(np.arange(-90,91,3)); A,E=np.meshgrid(az,el,indexing='ij'); D=s.dirs(A,E); R=np.full(A.shape,.02)
        for _ in range(60): R+=np.maximum(-s.d(C0+D*R[...,None]),-.004)*.7
        ear=(abs(abs(np.degrees(A))-90)<30)&(np.degrees(E)<2)&(np.degrees(E)>-48); Rf=R.copy(); m=np.where(ear,0.,1.)
        for _ in range(3): n=gaussian_filter(Rf*m,3,mode=('wrap','nearest'))/np.maximum(gaussian_filter(m,3,mode=('wrap','nearest')),1e-3); Rf=np.where(ear,n,Rf); m[:]=1
        s.R=gaussian_filter(Rf,.7,mode=('wrap','nearest')); m=(np.degrees(E)>-6)&~ear
        for i,j in np.argwhere(m): # outermost true surface on the scalp
            for t in s.trees():
                h=t.ray_cast((C0+D[i,j]*.2).tolist(),(-D[i,j]).tolist())
                if h[0] is not None and h[3]<.13: s.R[i,j]=max(s.R[i,j],.2-h[3])
    def samples(s,F,h):
        P=s.V[F]; a=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); ar=np.linalg.norm(a,axis=1)/2
        vn=np.zeros_like(s.V); [np.add.at(vn,F[:,i],a) for i in range(3)]; s.VN=vn=nz(vn)
        n=np.maximum(np.ceil(ar/h**2*1.3),1).astype(int); i=np.repeat(np.arange(len(F)),n); r=np.random.default_rng(1).uniform(0,1,(len(i),2)); f=r.sum(1)>1; r[f]=1-r[f]
        w=np.stack([1-r.sum(1),r[:,0],r[:,1]],1); return (P[i]*w[...,None]).sum(1),nz((vn[F[i]]*w[...,None]).sum(1))
    def signed(s,P):
        if s.tree is None: s.S,s.SN=s.samples(s.F,.0028); s.tree=cKDTree(s.S)
        d,i=s.tree.query(P,k=4,workers=2); q=(P[:,None]-s.S[i]); pl=(q*s.SN[i]).sum(-1).mean(1); near=d[:,0]<.012
        return np.where(near,pl,np.sign(pl)*d[:,0])
    def setgrid(s,g): s.g=g; s.gb=gaussian_filter(g,3.); s.gr=[np.gradient(gaussian_filter(g,.8),H,axis=i) for i in range(3)]; s.gbr=[np.gradient(s.gb,H,axis=i) for i in range(3)]
    def _l(s,a,P): return map_coordinates(a,((P-LO)/H).reshape(-1,3).T,order=1,mode='nearest').reshape(P.shape[:-1])
    def d(s,P): return s._l(s.g,P)
    def n(s,P,blur=False): return nz(np.stack([s._l(a,P) for a in (s.gbr if blur else s.gr)],-1))
    dirs=staticmethod(lambda A,E:np.stack([np.sin(A)*np.cos(E),np.sin(E),np.cos(A)*np.cos(E)],-1))
    def trees(s):
        """base body, plus the finished skin part when it exists: its skull can sit a few mm further out"""
        if not hasattr(s,'_b'):
            import bpy; from mathutils.bvhtree import BVHTree; s._b=[BVHTree.FromPolygons(s.V.tolist(),s.F.tolist())]; f=G+f'parts/{s.k}_skin.npz'
            if os.path.exists(f):
                d=np.load(f,allow_pickle=True); P=d['P'].astype(float); I=d['I'][(P[d['I']][:,:,1]>1.42).all(1)]; s._b.append(BVHTree.FromPolygons(P.tolist(),I.tolist()))
        return s._b
    def exact(s,P):
        """true signed distance and direction to the nearest of the body meshes"""
        o=np.full(len(P),9.); n=np.zeros_like(P); out=s._l(s.g0,P)>.006 # nearest-face signs flip at sharp or open edges (ears): the solid body grid decides there
        for t in s.trees():
            for i,p in enumerate(P.tolist()):
                q,m,_,d=t.find_nearest(p); d*=1 if (p[0]-q[0])*m[0]+(p[1]-q[1])*m[1]+(p[2]-q[2])*m[2]>=0 else -1
                if d<0 and out[i]: d=-d; m=[(a-c)/max(d,1e-9) for a,c in zip(p,q)]
                if d<o[i] and d>-.03: o[i]=d; n[i]=m
        return o,n
    def lift(s,P,dist,it=3):
        sh=P.shape; P=P.reshape(-1,3).copy(); dist=np.broadcast_to(dist,sh[:-1]).ravel()
        for _ in range(it):
            d,n=s.exact(P); P+=n*(dist-d).clip(0)[:,None]
        return P.reshape(sh)
    def outer(s,P,gap):
        """push points radially out to at least gap over the outermost skin seen from the front"""
        sh=P.shape; P=P.reshape(-1,3).copy()
        for i in range(len(P)):
            v=P[i]-C0; r=np.linalg.norm(v); d=v/r
            for t in s.trees():
                h=t.ray_cast((C0+d*.3).tolist(),(-d).tolist())
                if h[0] is not None and h[3]<.3: r=max(r,.3-h[3]+gap)
            P[i]=C0+d*r
        return P.reshape(sh)
    def rad(s,D):
        az=np.degrees(np.arctan2(D[...,0],D[...,2])); el=np.degrees(np.arcsin(D[...,1].clip(-1,1))); return map_coordinates(s.R,[((az+180)/3).ravel(),((el+90)/3).ravel()],order=1,mode='grid-wrap').reshape(az.shape)
    def skull(s,D,off=0): return C0+D*(s.rad(D)+off)[...,None]
# height of the hairline by azimuth from the front: forehead, temple recession, sideburn, over the ear, nape
_HA=[0,14,30,43,54,63,72,82,96,108,122,142,180]; _HY=[1.6335,1.6375,1.6365,1.6285,1.609,1.584,1.562,1.571,1.576,1.560,1.533,1.505,1.493]
def hairline(az): from_=np.abs(np.degrees(az)); return .0022*np.sin(az*9+.6)+.0019*np.sin(az*23+1)+.0012*np.sin(az*47+2)+ np.interp(from_,_HA,_HY)
def hairelev(b,az,dy=0.):
    """elevation at which the skull reaches the hairline height"""
    e=np.zeros_like(az)
    for _ in range(25): y=C0[1]+np.sin(e)*b.rad(b.dirs(az,e)); e+=(hairline(az)+dy-y)/.095*.6
    return e
def scalp(b,rng,n,ymax=9,ymin=0,test=None,relax=30,dy=.0015):
    """n evenly spread directions on the scalp (Lloyd relaxation of random points)"""
    D=nz(rng.normal(size=(24000,3))); P=b.skull(D); az=np.arctan2(D[:,0],D[:,2]); ok=(P[:,1]>hairline(az)+dy)&(P[:,1]<ymax)&(P[:,1]>ymin)
    if test is not None: ok&=test(P,D)
    D=D[ok]; P=P[ok]; c=P[rng.choice(len(P),n,replace=False)]
    for _ in range(relax):
        i=cKDTree(c).query(P)[1]; m=np.bincount(i,minlength=n)
        c=np.where(m[:,None]>0,np.stack([np.bincount(i,P[:,j],minlength=n) for j in range(3)],1)/np.maximum(m,1)[:,None],c)
    return nz(c-C0+rng.normal(0,.002,c.shape))

# ---------------------------------------------------------------- growth and simulation
def comb(b,r,rng,lay,L,st,K=40):
    """Lay strands over the skull from root directions r, away from the parting, then let them hang. lay: offset from the scalp (n,)."""
    n=len(r); P=b.skull(r); px=st.get('part',0.)*sm(-.03,.12,P[:,2]); side=np.where(P[:,0]-px>=0,1.,-1.); nearp=(1-sm(.0,.05,abs(P[:,0]-px)))*sm(-.03,.03,P[:,2]); top=sm(1.60,1.66,P[:,1])
    zf=np.clip((.137-P[:,2])/.187,0,1); az=np.radians((st.get('front',56)+(180-st.get('front',56))*zf**st.get('back',1.)+rng.normal(0,5,n)).clip(50,184)); fl=((abs(np.arctan2(r[:,0],r[:,2]))<np.radians(82)) if st.get('hat')=='fur' else (P[:,2]>.094))&(rng.random(n)<st.get('locks',.5)); az=np.where(fl,np.radians(rng.normal(st.get('front',56)+4,4,n)),np.maximum(az,np.radians(94)+np.radians(60)*zf)); low=(1-sm(.25,.95,abs(r[:,1])))*.6*(~fl); az=az*(1-low)+np.maximum(abs(np.arctan2(r[:,0],r[:,2])),np.radians(94))*low
    r1=b.dirs(side*az,np.radians(rng.normal(-14,3,n))); fr=sm(.095,.125,P[:,2]); rm=nz((r+r1)/2+np.array([0,1,0])*((.30*top+.1)*(1-.75*fr))[:,None]*st.get('lift',1.)+np.array([1,0,0])*(side*.30*nearp)[:,None])
    u=np.linspace(0,1,40)[None,:,None]; D=nz((1-u)**2*r[:,None]+2*u*(1-u)*rm[:,None]+u*u*r1[:,None]); a=np.linspace(0,1,40)
    lift=st.get('vol',1.)*(.35+.65*top)[:,None]
    off=.0025+(lay[:,None]-.0025)*np.where(np.arange(n)[:,None]*0+st.get('_part',0),sm(-.07,.28,a),sm(0,.26,a))**(1-.25*nearp[:,None])+.006*lift*(np.sin(np.pi*np.clip(a*1.15,0,1))**1.0)[None]*sm(.006,.014,lay)[:,None]
    tp=sm(.05,.75,D[...,1]); off=off*(1-tp)*.92+tp*(np.minimum(off,.004)+(off-.004).clip(0)*.45)
    X=C0+D*(b.rad(D)+off)[...,None]
    # resample to K nodes of length L (hanging part straight down)
    seg=np.linalg.norm(np.diff(X,axis=1),axis=-1); s_=np.concatenate([np.zeros((n,1)),np.cumsum(seg,1)],1); O=np.zeros((n,K,3)); free=np.zeros((n,K))
    for i in range(n):
        t=np.linspace(0,1,K)*L[i]; e=s_[i,-1]
        for j in range(3): O[i,:,j]=np.interp(t,s_[i],X[i,:,j])
        h=(t-e).clip(0); O[i,:,1]-=h; free[i]=sm(e-.05,e+.05,t)
    return O,free,side,az
def ftl(X,l0):
    """restore segment lengths from the root down, so hair cannot stretch"""
    for j in range(2,X.shape[1]): d=X[:,j]-X[:,j-1]; X[:,j]=X[:,j-1]+d*(l0[:,j-1]/np.maximum(np.linalg.norm(d,axis=-1,keepdims=True),1e-6))
    return X
@njit(cache=True)
def _links(X,l0,w,free,stiff,it):
    """Gauss-Seidel over the distance and straightness constraints of every strand"""
    n,K,_=X.shape
    for s in range(n):
        for q in range(it):
            for jj in range(K-1):
                j=jj if q%2==0 else K-2-jj
                a=w[j];c=w[j+1]
                if a+c==0: continue
                dx=X[s,j+1]-X[s,j]; l=np.sqrt((dx*dx).sum())+1e-9; g=dx*(1-l0[s]/l)/(a+c); X[s,j]+=a*g; X[s,j+1]-=c*g
            for j in range(K-2):
                a=w[j];c=w[j+2]
                if a+c==0: continue
                dx=X[s,j+2]-X[s,j]; l=np.sqrt((dx*dx).sum())+1e-9
                if l<2*l0[s]: g=dx*(1-2*l0[s]/l)/(a+c)*stiff; X[s,j]+=a*g; X[s,j+2]-=c*g
def simulate(b,X,free,lay,grp,st,margin,flare,steps=200):
    """Position based strands: gravity, inextensible segments, bending, skull goal shape, collision with the body's distance field."""
    n,K,_=X.shape; sx=np.where(X[:,K//3:,0].mean(1)<0,-1.,1.)[:,None]; goal=X.copy(); l0=np.linalg.norm(np.diff(X,axis=1),axis=-1,keepdims=True).mean(1,keepdims=True)*np.ones((1,K-1,1))
    V=np.zeros_like(X); dt=1/45.; w=np.ones((1,K,1)); w[:,:2]=0; hold=((1-free)*.9)[...,None]; stiff=st.get('stiff',.35)
    for it in range(steps):
        V[...,1]-=9.8*dt*free
        # hair parts over the shoulder: front locks slide forward, back locks backward; everything keeps off the face
        y=X[...,1]; band=sm(1.22,1.32,y)*(1-sm(1.46,1.54,y)); zz=X[...,2]; V[...,2]+=dt*np.where(grp[:,None]>0,4.*(1-sm(.06,.10,zz)),-8.*sm(-.075,-.03,zz))*band
        V[...,0]+=dt*9*sx*(grp[:,None]>0)*(1-sm(.075,.115,X[...,0]*sx))*(1-sm(1.44,1.50,y)) # front locks frame the chest instead of closing over it
        o=X*[1,0,1]-[0,0,.01]; o[...,2]*=np.where(grp[:,None]>0,.35,1.); V+=dt*nz(o)*(flare[:,None]*free*(1-sm(1.46,1.54,y))*np.where(grp[:,None]>0,.45,1.))[...,None]
        V*=.93; Q=X; X=X+V*dt*w
        for _ in range(3):
            X+=(goal-X)*hold*w*.5; _links(X,l0[:,0,0],w[0,:,0],free,stiff,8)
            m=margin(X,lay); s=b.d(X); h=(m-s).clip(0)*(free>.02); X+=b.n(X)*h[...,None]*w
        V=(X-Q)/dt*np.where(((margin(X,lay)-b.d(X))>-.002)[...,None],.8,1)
    for _ in range(8): X=ftl(X,l0); X+=b.n(X)*((margin(X,lay)-b.d(X)).clip(0)*(free>.02))[...,None]*w
    return X
def clump(X,rng,nc,amt,free,seeds=None):
    """Locks: every strand is drawn towards a nearby leader along its length."""
    n=len(X); f=np.concatenate([X[:,12],X[:,21],X[:,30]],1); c=f[rng.choice(n,min(nc,n),replace=False)]
    for _ in range(12):
        i=cKDTree(c).query(f)[1]; c=np.array([f[i==j].mean(0) if (i==j).any() else c[j] for j in range(len(c))])
    i=cKDTree(c).query(f)[1]; M=np.array([X[i==j].mean(0) if (i==j).any() else X[0] for j in range(len(c))]); K=X.shape[1]
    t=np.linspace(0,1,K)[None,:,None]; return X+(M[i]-X)*(amt*sm(.25,1,t)+.22*sm(.65,1,t))*free[...,None],i

@njit(cache=True)
def _order(X,N,T,W,rank,free,ptr,idx,D,cnt,gap):
    n,K,_=X.shape
    for a in range(n*K):
        s,i=a//K,a%K
        for q in range(ptr[a],ptr[a+1]):
            b=idx[q]; r,j=b//K,b%K
            if r==s: continue
            d=X[s,i]-X[r,j]; al=(d*T[s,i]).sum()
            if abs(al)>.011: continue
            m=N[s,i]+N[r,j]; m/=np.sqrt((m*m).sum())+1e-9; h=(d*m).sum(); la=np.sqrt(max((d*d).sum()-al*al-h*h,0.))
            if la>.5*(W[s,i]+W[r,j]): continue
            up=1. if rank[s]>rank[r] else -1.
            e=gap-h*up
            if e>0:
                g=up*min(e,.006)*.5; D[s,i]+=g*N[s,i]; cnt[s,i]+=1
def separate(b,X,W,rank,free,mg,lay,gap=.0032,it=36):
    """Give overlapping locks one consistent order from the scalp outwards, at least `gap` apart, so cards never swap depth."""
    n,K,_=X.shape
    for k in range(it):
        if k%6==0:
            T,_,_,N=frames(b,X); N=nz(N-T*(N*T).sum(-1,keepdims=True)); t=cKDTree(X.reshape(-1,3)); l=t.query_ball_point(X.reshape(-1,3),.042,workers=2,return_sorted=False); ptr=np.concatenate([[0],np.cumsum([len(x) for x in l])]).astype(np.int64); idx=np.concatenate([np.asarray(x) for x in l]).astype(np.int64)
        D=np.zeros_like(X); c=np.zeros((n,K)); _order(X,N,T,W,rank,free,ptr,idx,D,c,gap); D=D/np.maximum(c,1)[...,None]*1.7
        for i in range(3): D[...,i]=gaussian_filter(D[...,i],(0,1.3),mode='nearest')
        X=X+D*np.maximum(free,.25*(rank<.018)[:,None])[...,None]*sm(0,4,np.arange(K))[None,:,None]; X+=b.n(X)*((mg(X,lay*0+.006)-b.d(X)).clip(0)*(free>.3))[...,None]
    return X

# ---------------------------------------------------------------- cards
def frames(b,X):
    T=nz(np.gradient(X,axis=1)); y=X[...,1:2]; h=sm(1.47,1.56,y); N=nz(nz(X-C0-[0,.01,0])*h+(1-h)*b.n(X,True))
    for i in range(3): N[...,i]=gaussian_filter(N[...,i],(0,1.6),mode='nearest')
    Sd=np.cross(T,N); w=np.linalg.norm(Sd,axis=-1,keepdims=True); 
    for j in range(1,X.shape[1]): Sd[:,j]*=np.where((Sd[:,j]*Sd[:,j-1]).sum(-1,keepdims=True)<0,-1,1)
    for i in range(3): Sd[...,i]=gaussian_filter(Sd[...,i],(0,1.8),mode='nearest')
    Sd=nz(Sd-T*(Sd*T).sum(-1,keepdims=True)); Nc=np.cross(Sd,T); f=np.where((Nc*N).sum(-1).mean(1)<0,-1,1)[:,None,None]; return T,Sd*f,Nc*f,N
class Mesh:
    def __init__(s): s.P=[];s.N=[];s.UV=[];s.I=[];s.C=[];s.M=[];s.T=[];s.key=[];s.n=0
    def add(s,P,N,UV,I,C,T,key,M=(0,0,0,.5)):
        P=P.reshape(-1,3); m=len(P); s.P.append(P); s.N.append(N.reshape(-1,3)); s.UV.append(UV.reshape(-1,2)); s.I.append(np.asarray(I)+s.n); s.C.append(np.broadcast_to(C,(m,3)) if np.ndim(C)<2 else C.reshape(-1,3)); s.T.append(T.reshape(-1,3)); s.key.append(key.reshape(-1,key.shape[-1])); s.M.append(np.broadcast_to(M,(m,4))); s.n+=m
def uvcell(n,u,v): x0,y0,x1,y1=CELL[n]; return np.stack([(x0+u*(x1-x0))/SIZE,1-(y0+v*(y1-y0))/SIZE],-1)
def cards(ms,b,X,cell,width,seg,cols,col,rng,key,arch=.35,twist=14,taper=(.6,1,.8),vend=1.,push=None,bend=0.):
    """Turn centre lines into bent ribbons. col(u (n,seg+1), across (cols+1)) -> rgb; key (n,2) travels with the vertices for skinning."""
    n,K,_=X.shape; T,Sd,Nc,Nv=frames(b,X); w=np.radians(rng.normal(0,twist,(n,1,1))*np.linspace(.15,1,K)[None,:,None]+rng.normal(0,twist,(n,1,1))*np.linspace(0,1,K)[None,:,None]); c,s=np.cos(w),np.sin(w); Sd,Nc=Sd*c+Nc*s,Nc*c-Sd*s
    g0=np.linspace(0,1,seg+1); u=g0+bend*(g0**1.9-g0); j=u*(K-1); a=np.floor(j).astype(int).clip(0,K-2); f=(j-a)[None,:,None]; g=lambda A:A[:,a]*(1-f)+A[:,a+1]*f
    x,t,sd,nc,nv=g(X),nz(g(T)),nz(g(Sd)),nz(g(Nc)),nz(g(Nv)); W=np.interp(u,[0,.12,.45,.8,1],[taper[0],.5*(taper[0]+taper[1]),taper[1],.5*(taper[1]+taper[2])+.05,taper[2]])[None,:]*width[:,None]
    e=np.linspace(-1,1,cols+1); P=x[:,:,None]+sd[:,:,None]*(W[...,None]*e*.5)[...,None]-nc[:,:,None]*(W[...,None]*.5*arch*(.35+.65*sm(.05,.45,u))[None,:,None]*e*e)[...,None]
    if push is not None: P=push(P)
    rl=sm(.05,.45,u)[None,:,None]; N=nz((nc*(.12+.33*rl)+nv*(.88-.33*rl))[:,:,None]+sd[:,:,None]*(e[None,None,:]*(.10+.35*rl))[...,None]); flip=rng.random(n)<.5; uu=np.where(flip[:,None],1-(e+1)/2,(e+1)/2)*.98+.01
    UV=uvcell(cell,np.broadcast_to(uu[:,None],(n,seg+1,cols+1)),np.broadcast_to(u[None,:,None]*vend,(n,seg+1,cols+1))); q=cols+1; i=np.arange(seg)[:,None]*q+np.arange(cols)[None]; i=i.ravel()
    I=np.concatenate([np.stack([i,i+q,i+1],1),np.stack([i+1,i+q,i+q+1],1)]); I=(I[None]+np.arange(n)[:,None,None]*(seg+1)*q).reshape(-1,3)
    uk=np.broadcast_to(u[None,:,None,None],P.shape[:3]+(1,)); kk=np.broadcast_to(key[:,None,None],P.shape[:3]+(key.shape[-1],)); CC=np.broadcast_to(col(u,rng)[:,:,None],P.shape)*(1-.10*abs(e))[None,None,:,None]
    ms.add(P,N,UV,orient(P.reshape(-1,3),N.reshape(-1,3),I),CC,np.broadcast_to(t[:,:,None],P.shape),np.concatenate([uk,kk],-1)); return x
def orient(P,N,I):
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); f=(g*N[I].sum(1)).sum(1)<0; I=I.copy(); I[f]=I[f][:,[0,2,1]]; return I

# ---------------------------------------------------------------- the six hairstyles
# colours are linear RGB: root, lengths, tips, streak. wave: amplitude m, wavelength m, onset (0..1 of the length)
LOOK={
 'zoktay':dict(col=[(.005,.006,.011),(.006,.008,.017),(.012,.052,.34),(.020,.105,.72)],stops=(0,.76,1),hs=(.7,1.),streak=.095,len=0.66,wave=(.004,.30,.4),vol=1.0,stiff=.45,cloth=.013,front=64,locks=.4,collide='coat',seg=16,two=2,bend=.45,flare=.9,cards=1.,wide=1.),
 'sueda':dict(col=[(.10,.042,.015),(.27,.125,.045),(.46,.24,.095),(.66,.40,.18)],streak=.20,len=0.58,wave=(.012,.26,.3),bend=.15,flare=1.6,locks=.75,cards=1.05,vol=.35,stiff=.3,cloth=.013,front=60,hat='fur'),
 'mina':dict(col=[(.13,.016,.006),(.36,.042,.010),(.55,.095,.020),(.80,.20,.045)],streak=.16,len=0.62,wave=(.017,.185,.2),bend=.15,flare=2.2,vol=1.1,stiff=.3,cloth=.016,front=56),
 'esin':dict(col=[(.33,.19,.07),(.74,.48,.19),(.94,.70,.35),(1.,.84,.52)],streak=.22,len=0.35,wave=(.012,.17,.2),bend=.15,flare=1.2,cards=1.05,locks=.8,vol=.35,stiff=.25,cloth=.018,front=60,hat='fur'),
 'hilal':dict(col=[(.010,.006,.005),(.026,.013,.008),(.052,.025,.014),(.13,.062,.032)],streak=.14,len=0.56,wave=(.015,.175,.16),bend=.15,flare=2.,cards=.74,vol=1.1,stiff=.25,cloth=.014,front=60,fringe=1,shag=.5),
 'lidya':dict(col=[(.32,.15,.15),(.62,.33,.34),(.76,.47,.48),(.90,.66,.64)],streak=.2,len=0.61,wave=(.014,.20,.22),bend=.15,flare=1.6,cards=.99,vol=.2,stiff=.3,cloth=.022,front=58,hat='beanie'),
}
def ramp(cs,u,x=(0,.42,1)): return np.stack([np.interp(u,x,[c[i] for c in cs]) for i in range(3)],-1)
def margin_fn(b,st):
    """Clearance over the body: scalp layer offset above the neck, clothing plus layer below."""
    ex=st.get('coat')
    def f(X,lay):
        y=X[...,1]; c=1-sm(1.40,1.45,y); m=np.maximum(lay[:,None]*np.where(y>1.5,1,.8),.004)+st['cloth']*c
        return m if ex is None else np.maximum(m,ex(X)+lay[:,None]*.6)
    return f
def cap(ms,b,st,nr=9,na=40):
    """Opaque dark mat right on the scalp; its lower edge is the hairline with fine baby hairs."""
    hat=st.get('hat'); az=np.radians(np.linspace(-180,180,na+1)); e0=gaussian_filter(hairelev(b,az[:-1],-.004),.6,mode='wrap'); e0=np.append(e0,e0[0]); top=np.radians(90)
    f=np.array([0,.055,.14,.27,.42,.57,.72,.87,1.])[:nr]; D=b.dirs(az[None],e0[None]+(top-e0[None])*f[:,None]); of=np.array([.0014,.0026,.0034,.0038,.0040,.0044,.0050,.0055,.0055])[:nr]; P=b.lift(C0+D*(b.rad(D)+of[:,None])[...,None],of[:,None])
    N=nz(D*.7+b.n(P)*.3); u=abs((np.arange(na+1)*.5)%2-1); dist=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=-1).mean(1))]); v=np.interp(dist,[0,.026,.06,.2],[.02,.36,.7,.98])
    UV=uvcell('cap',np.broadcast_to(u,(nr,na+1)),np.broadcast_to(v[:,None],(nr,na+1))); q=na+1; i=(np.arange(nr-1)[:,None]*q+np.arange(na)[None]).ravel(); I=np.concatenate([np.stack([i,i+q,i+1],1),np.stack([i+1,i+q,i+q+1],1)])
    g=P.reshape(-1,3)[I]; I=I[np.linalg.norm(np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]),axis=1)>1e-8]
    if hat=='fur': I=I[P.reshape(-1,3)[I][:,:,1].min(1)<1.60]
    C=np.array(st['col'][0])*np.interp(f,[0,.1,.3,1],[1.15,.8,.6,.7])[:,None,None]*np.ones((1,q,1)); T=np.gradient(P,axis=0); ms.add(P,N,UV,orient(P.reshape(-1,3),N.reshape(-1,3),I),C,nz(T),np.tile([0,0,0.],(nr*q,1)))
    if not hat: # the parting: a hair-thin line of scalp
        n=14; e=np.linspace(1.80,hairelev(b,np.zeros(1))[0]+.02,n); D=np.stack([np.zeros(n),np.sin(e),np.cos(e)],1); hw=.0011*np.sin(np.linspace(.25,2.9,n))+.0003; wob=.0012*np.sin(np.arange(n)*1.1)
        Q=np.stack([b.skull(D,.005)+np.array([1,0,0])*(wob+sg*hw)[:,None] for sg in(-1,1)],1); Q=b.lift(Q,.0048,2); i=np.arange(n-1)*2; J=np.concatenate([np.stack([i,i+1,i+2],1),np.stack([i+1,i+3,i+2],1)]); v=np.linspace(.6,.95,n)[:,None]*np.ones(2)
        NN=np.repeat(D[:,None],2,1); ms.add(Q,NN,uvcell('cap',np.array([[.4,.42]]).repeat(n,0),v),orient(Q.reshape(-1,3),NN.reshape(-1,3),J),np.array((.40,.24,.18))*.10+np.array(st['col'][0])*1.0,nz(np.gradient(Q,axis=0)),np.tile([0,0,0.],(2*n,1)))
def style(b,rng,st):
    """All strand layers: (name, directions, layer offset, length, cell, width, segments, columns, shade, wave gain)"""
    L=st['len']; hat=st.get('hat'); hi=1.605 if hat=='fur' else 1.66 if hat else 9; o=.55 if hat else 1.
    side=lambda P,D:(abs(np.arctan2(D[:,0],D[:,2]))>np.radians(48)); T=side if hat=='fur' else None
    def mk(name,n,off,ln,cell,w,seg,cols,shade,wg,**k):
        if name!='under': n=int(n*qn); w=w*wd
        r=scalp(b,rng,n,ymax=k.pop('ymax',hi),test=k.pop('test',T),**k); return dict(name=name,r=r,lay=rng.uniform(*off,n)*o,L=L*rng.uniform(*ln,n),cell=cell,w=w,seg=seg,cols=cols,shade=shade,wg=wg)
    sh=st.get('shag',0); s=[]
    sg=st.get('seg',30); qn=st.get('cards',.8); wd=st.get('wide',1.1); two=st.get('two',1) # wavy hair spends triangles along the length, straight hair across it
    s.append(mk('under',36,(.006,.010),(.60,.84),'d0',.068,12,1,.62,.6,ymax=min(hi,1.64),dy=.014))
    s.append(mk('mid',29,(.011,.018),(.80,1.0),'d1',.058,sg,two,.92,.9))
    s.append(mk('main',36,(.017,.026),(.72-sh*.2,1.0),'d0',.054,sg,two,.95,1.))
    s.append(mk('top',30,(.022,.032),(.58-sh*.2,.98),'m1',.040,sg,1,1.,1.05))
    s.append(mk('detail',22,(.024,.035),(.55-sh*.2,1.02),'m0',.030,sg,1,1.03,1.15))
    if not hat: # rows of roots right at the parting, combed flat to either side
        n=int(15*qn+1.5); z=np.linspace(-.022,.128,n); q=[]
        for sd in(-1,1):
            zz=z+rng.normal(0,.003,n); a=np.arctan2(zz-C0[2],np.full(n,1.)); d=np.stack([np.full(n,sd*.02)+rng.normal(0,.008,n)*0,np.full(n,.7),np.zeros(n)],1); el=np.linspace(-.75,.93,n)+rng.normal(0,.02,n); q.append(nz(np.stack([np.full(n,sd*.035),np.cos(el),np.sin(el)],1)))
        r=np.concatenate(q); n=len(r); s.append(dict(name='part',r=r,lay=rng.uniform(.012,.020,n),L=L*rng.uniform(.7,1.,n),cell='d1',w=.044*wd,seg=sg,cols=1,shade=.98,wg=1.))
    s.append(mk('wisp',22,(.022,.034),(.45,1.06),'w0',.024,14,1,1.03,1.))
    s.append(mk('wisp',18,(.024,.036),(.40,1.02),'w1',.015,14,1,1.03,1.15))
    return s
def waves(X,free,wave,gain,rng,grp,ph):
    n,K,_=X.shape; A,lam,on=wave; T=nz(np.gradient(X,axis=1)); out=nz(X-np.array([0,0,.03])-np.array([0,1,0])*X[...,1:2]+1e-6); S_=nz(np.cross(T,out)); O=np.cross(S_,T)
    s=np.concatenate([np.zeros((n,1)),np.cumsum(np.linalg.norm(np.diff(X,axis=1),axis=-1),1)],1); L=s[:,-1:]; cf=rng.uniform(.88,1.14,(n,2)); f=cf[grp,:1]*rng.uniform(.975,1.025,(n,1)); g=cf[grp,1:]*rng.uniform(.65,1.25,(n,1))*gain
    a=A*g*sm(on*.35,on+.35,s/L)*(.55+.45*s/L)*np.maximum(free,.35); p=ph[:,None]+rng.normal(0,.3,(n,1))+6.283*s/lam*f
    return X+S_*(a*np.sin(p))[...,None]+O*(a/g*cf[grp,1:]*gain*.7*np.cos(ph[:,None]+6.283*s/lam*cf[grp,:1]))[...,None]
def fringe(ms,b,rng,st,col):
    """Soft full bangs: from the front of the crown down over the forehead, longer at the temples."""
    for n,cell,w,off,sh,seg,vend in((12,'b0',.040,.007,.55,6,1),(18,'b0',.028,.012,.95,7,1),(15,'b1',.022,.016,1.1,7,1),(12,'w0',.012,.018,1.1,6,1)):
        a=np.linspace(-1,1,n)+rng.normal(0,.045,n); K=26; u=np.linspace(0,1,K)[None]; az1=np.radians(a*58); az0=az1*.55
        e0=np.radians(rng.uniform(58,72,n)); brow=1.583-.034*sm(.76,1,abs(a))**1.0+rng.normal(0,.0045,n)-(rng.random(n)<.25)*.005+.004*(1-abs(a))
        az=az0[:,None]+(az1-az0)[:,None]*u**.8; el1=np.arcsin(((brow-C0[1])/.115).clip(-1,1)); el=e0[:,None]+(el1-e0)[:,None]*u**1.15
        D=b.dirs(az,el); o=off*rng.uniform(.8,1.25,(n,1)); prof=sm(0,.22,u)*o+.008*np.sin(np.pi*u.clip(0,.75)/.75)*sm(.0,.3,u)-.002; X=C0+D*(b.rad(D)+prof)[...,None]
        sw=rng.normal(0,.0035,(n,1))+.0035*np.sin(a*7)[:,None]; X[...,0]+=sw*u**2; X[:,8:]=b.outer(X[:,8:],.0045)
        cards(ms,b,X,cell,rng.uniform(.8,1.2,n)*w,seg,1,lambda u,r,s_=sh,m=n:col(u*.45,r,m,s_),rng,np.zeros((n,2)),arch=.25,twist=8,taper=(.7,1,.8))
def babyhair(ms,b,rng,st,col,n=66):
    hat=st.get('hat'); az=np.linspace(-1,1,n)*np.radians(82)+rng.normal(0,.03,n)
    if st.get('fringe') or hat=='fur': az=np.where(abs(az)<np.radians(46),np.sign(az+1e-9)*rng.uniform(np.radians(48),np.radians(84),n),az)
    if hat=='beanie': az=np.where(abs(az)<np.radians(52),np.sign(az+1e-9)*rng.uniform(np.radians(54),np.radians(84),n),az)
    e=hairelev(b,az,.002); s=np.sign(az+1e-9); K=26; u=np.linspace(0,1,K)[None]; L=rng.uniform(.02,.05,n); tm=sm(np.radians(40),np.radians(62),abs(az)); L=L*(1-tm)+rng.uniform(.025,.055,n)*tm
    # from the hairline out and back along the growth direction, at the temples falling in front of the ear
    da=s*(L/.1*(.75-.55*tm)); fw=(rng.random(n)<.42)&(tm<.5); L=np.where(fw,rng.uniform(.010,.022,n),L); da=np.where(fw,s*L/.1*.9,da); de=np.where(fw,-L/.1*.7,L/.1*(.55-1.65*tm)); A=az[:,None]+da[:,None]*u; E=e[:,None]+de[:,None]*u**1.2; D=b.dirs(A,E); X=C0+D*(b.rad(D)+.0005+(.004+.004*rng.random((n,1)))*np.sin(np.pi*.6*u))[...,None]; X=b.lift(X,.0012,2)
    cards(ms,b,X,'w1',np.where(fw,.0035,rng.uniform(.005,.009,n)),3,1,lambda u,r:col(.01+u*.12,r,n,.8),rng,np.zeros((n,2)),arch=.1,twist=4,taper=(.9,1,.6))
def build_hair(k):
    st=dict(LOOK[k]); st['k']=k; rng=np.random.default_rng(sum(map(ord,k))); b=Body(k); ms=Mesh()
    if st.get('collide')=='coat': b.setgrid(np.minimum(b.g,coat_field(b)-.020))
    mg=margin_fn(b,st); cs=st['col']
    def col(u,r,n,sh,streak=0.,tone=None):
        c=ramp(cs[:3],np.broadcast_to(u,(n,)+np.shape(u)[-1:]),st.get('stops',(0,.42,1))); v=np.sqrt(sm(.03,.45,u))[None,:,None] if u[0]==0 else 1.; c=c*(1+((r.uniform(.84,1.17,(n,1,1)) if tone is None else tone[:,None,None])*(1+r.normal(0,.025,(n,1,3)))-1)*v); sh=.86+(sh-.86)*(sm(.03,.4,u)[None,:,None] if u[0]==0 else 1.); k_=np.broadcast_to(streak,(n,))[:,None,None]*sm(.10,.55,u)[None,:,None]
        return (c*(1-k_)+np.array(cs[3])*k_)*sh
    hat_=st.get('hat'); cap(ms,b,st); L=style(b,rng,st); X=[];F=[];A=[];Y=[];lay=np.concatenate([l['lay'] for l in L]); Gp=[]
    for l in L:
        st['_part']=l['name']=='part'; x,f,side,az=comb(b,l['r'],rng,l['lay'],l['L'],st)
        if l['name']=='under': rs=rng.bit_generator.state; l['L']=np.where(np.degrees(az)<90,np.minimum(l['L'],.30 if not hat_ else .22),l['L']); x,f,side,az=comb(b,l['r'],rng,l['lay'],l['L'],st)
        X.append(x);F.append(f);A.append(np.degrees(side*az))
    X=np.concatenate(X);F=np.concatenate(F);A=np.concatenate(A); grp=np.where(abs(A)<80,1.,-1.)
    X=simulate(b,X,F,lay,grp,st,mg,rng.uniform(.3,1.5,len(X))*st.get('flare',1.)*sm(.004,.03,lay)*np.concatenate([np.full(len(l['L']),.55 if l['name']=='wisp' else 1.) for l in L])); X,ci=clump(X,rng,26,st.get('clump',.36),F)
    nl=ci.max()+1; rk=rng.random(nl); mA=np.array([A[ci==q].mean() if (ci==q).any() else 180. for q in range(nl)])
    for sd in(-1,1): q=np.argmin(np.where(mA*sd>0,abs(mA),999)); rk[q]=-1 # the face-framing lock on each side always catches the light
    hl=(np.argsort(np.argsort(rk))<np.ceil(st['streak']*1.6*nl))[ci]*rng.uniform(*st.get('hs',(.25,.6)),len(ci)); tn=rng.uniform(.88,1.12,nl)[ci]*rng.uniform(.93,1.07,len(ci)); ph=rng.uniform(0,6.283,nl)[ci]; wg=np.concatenate([np.full(len(l['L']),l['wg']) for l in L]); X=waves(X,F,st['wave'],wg[:,None],rng,ci,ph)
    for _ in range(6):
        h=(mg(X,lay)-b.d(X)).clip(0)*(F>.3); X+=b.n(X)*h[...,None]*.7
        Z=X.copy(); Z[:,1:-1]=X[:,1:-1]*.6+(X[:,2:]+X[:,:-2])*.2; q=gaussian_filter((h>.002).astype(float),(0,1.2))[...,None].clip(0,.5)*2; X=X+(Z-X)*q
    Wd=np.concatenate([np.full(len(l['L']),l['w']) for l in L]); order={q:i for i,q in enumerate(('under','mid','main','part','top','detail','wisp'))}; rank=np.concatenate([np.full(len(l['L']),order[l['name']]*.004) for l in L])+lay
    X=separate(b,X,Wd[:,None]*np.interp(np.linspace(0,1,X.shape[1]),[0,.12,.45,.8,1],[.42,.7,1,.7,.3])[None],rank,F,mg,lay)
    lim=.0045
    def push(P):
        P=P.copy(); need=lambda Q:b.n(Q)*((np.where(Q[...,1]<1.42,st['cloth']*.95,lim)-b.d(Q)).clip(0)*(Q[...,1]<1.56))[...,None]
        for _ in range(6): # vertices, then points along the edges between rows
            P+=need(P)
            for f in(.33,.67): q=need(P[:,:-1]*(1-f)+P[:,1:]*f); P[:,:-1]+=q*(1-f)*1.3; P[:,1:]+=q*f*1.3
            P+=need(P.mean(2,keepdims=True))
        nr=(P[...,1]>1.43)&(P[...,1]<1.63)&(P[...,2]>.02) # next to the face the grid is too coarse: use the true mesh
        for _ in range(2):
            Z=P.copy(); Z[nr]=b.lift(P[nr],.0075,2); m=nr[:,:-1]&nr[:,1:]
            for f in(.25,.5,.75): md=Z[:,:-1]*(1-f)+Z[:,1:]*f; g=np.zeros_like(md); g[m]=b.lift(md[m],.0065,1)-md[m]; Z[:,:-1]+=g*(1-f)*1.3; Z[:,1:]+=g*f*1.3
            P=Z
        # nothing but the fringe may cross the face
        sg=np.where(P[:,2:,:,0].mean((1,2))<0,-1.,1.)[:,None,None]; f=sm(1.45,1.48,P[...,1])*(1-sm(1.585,1.60,P[...,1]))*sm(.055,.075,P[...,2]); P[...,0]+=sg*(.071-P[...,0]*sg).clip(0)*f; P[...,2]-=(P[...,2]-.108).clip(0)*f
        return P
    i=0
    for l in L:
        n=len(l['L']); key=np.stack([A[i:i+n],np.arange(i,i+n)+1.],1); stk=hl[i:i+n]*(0 if l['name']=='under' else 1); tt=tn[i:i+n]
        cards(ms,b,X[i:i+n],l['cell'],rng.uniform(.78,1.2,n)*l['w'],l['seg'],l['cols'],lambda u,r,s_=l['shade'],k_=stk,m=n,t_=tt:col(u,r,m,s_,k_,t_),rng,key,push=push,taper=(.42,1,.26),bend=st.get('bend',.55),twist={'wisp':10,'detail':5}.get(l['name'],2.5),arch=.12); i+=n
    if st.get('fringe'): fringe(ms,b,rng,st,col)
    babyhair(ms,b,rng,st,col)
    tuck(ms,b)
    P=np.concatenate(ms.P); K_=np.concatenate(ms.key); h=np.where(K_[:,2]>0)[0]; Q=P[h]; T_=np.concatenate(ms.T)[h]; N_=np.concatenate(ms.N); C_=np.concatenate(ms.C); d=b.d(Q); _,j=cKDTree(Q).query(Q,k=56,workers=2)
    al=((Q[j]-Q[:,None])*T_[:,None]).sum(-1); w=np.exp(-(al/.02)**2); w/=w.sum(1,keepdims=True); mean=lambda A:(A[j]*w[...,None]).sum(1)
    rel=(d-mean(d[:,None])[:,0])/np.maximum(d[j].std(1),.004); f=mean((.84+.22*sm(-1.4,1.2,rel))[:,None])*.6+(.84+.22*sm(-1.4,1.2,rel))[:,None]*.4
    C_[h]=C_[h]*f; C_[h]=mean(C_[h])*.85+C_[h]*.15; C_[h]=mean(C_[h])*.7+C_[h]*.3; N_[h]=nz(mean(N_[h])*.75+N_[h]*.45); o=0
    for i_,c_ in enumerate(ms.C): m_=len(c_); ms.C[i_]=C_[o:o+m_]; ms.N[i_]=N_[o:o+m_]; o+=m_
    save(k,'hair',ms,b,*chains_for(ms,b,X,A,F,k))
# ---------------------------------------------------------------- hats: hair stays inside them
def hatmap(b):
    """Outer radius of the hat around C0 per direction (3 degree grid, inf where uncovered) or None. Fur hats: their core surface; beanie: the cloth part without its metal."""
    from mathutils.bvhtree import BVHTree; hat=LOOK[b.k].get('hat')
    if not hat: return None
    f=G+f"parts/{b.k}_{'fur' if hat=='fur' else 'cloth'}.npz"
    if not os.path.exists(f): print('  no hat part yet:',f); return None
    z=np.load(f,allow_pickle=True); P=z['P'].astype(float); I=z['I']
    if hat=='fur': I=I[(I<370).all(1)&(I>=37).all(1)]
    else: I=I[(P[I][:,:,1]>1.53).all(1)&(z['M'][I][:,:,0]<.5).all(1)]; q=P[I].mean(1); I=I[np.linalg.norm(q-C0,axis=1)<.19]
    t=BVHTree.FromPolygons(P.tolist(),I.tolist()); A,E=np.meshgrid(np.radians(np.arange(-180,180,3)),np.radians(np.arange(-90,91,3)),indexing='ij'); D=b.dirs(A,E); R=np.full(A.shape,np.inf)
    for i,j in np.ndindex(R.shape):
        if E[i,j]>-.9:
            h=t.ray_cast((C0+D[i,j]*.4).tolist(),(-D[i,j]).tolist())
            if h[0] is not None and h[3]<.4: R[i,j]=.4-h[3]
    # solid from the rim upwards: holes of an open knit count as covered
    rim=np.array([np.degrees(E[i,np.argmax(np.isfinite(R[i]))]) if np.isfinite(R[i]).any() else 90 for i in range(len(R))]); e=np.degrees(E[0])
    for i in range(len(R)):
        m=np.isfinite(R[i])
        if m.any(): u=e>=rim[i]; R[i,u]=np.interp(e[u],e[m],R[i,m])
    return R,rim,t
def tuck(ms,b):
    """Squeeze hair under a hat to at least 4 mm inside its surface, keeping the order of the layers; let it widen again below the rim; drop what is buried."""
    hm=hatmap(b)
    if hm is None: return
    R,rim,_=hm; e=np.arange(-90,91,3.); L=R-.0065; i0=[int(np.argmax(np.isfinite(r))) if np.isfinite(r).any() else -1 for r in R]
    for i,j in enumerate(i0):
        if j>=0: x=np.radians(rim[i]-e[:j]); L[i,:j]=L[i,j]+.064*x+.30*x*x
    from scipy.ndimage import minimum_filter; L=np.where(np.isfinite(L),L,9.); L=np.minimum(L,minimum_filter(L,3,mode=('wrap','nearest'))+.0015)
    look=lambda A,D:map_coordinates(A,[((np.degrees(np.arctan2(D[...,0],D[...,2]))+180)/3).ravel(),((np.degrees(np.arcsin(D[...,1].clip(-1,1)))+90)/3).ravel()],order=1,mode='grid-wrap')
    for c in range(len(ms.P)):
        P=ms.P[c]; v=P-C0; r=np.linalg.norm(v,axis=1); D=v/r[:,None]; near=(P[:,1]>1.40)&(r<.30); l=look(L,D); s_=np.minimum(b.rad(D),l-.0008); a=(l-s_).clip(.0008); o=(r-s_).clip(0); n=s_+a*(1-np.exp(-o/a)); m=near&(n<r); ms.P[c]=np.where(m[:,None],C0+D*np.minimum(n,r)[:,None],P)
        az=np.degrees(np.arctan2(D[:,0],D[:,2])); deep=np.degrees(np.arcsin(D[:,1].clip(-1,1)))-np.interp(az,np.arange(-180,180,3),rim,period=360)>17; I=ms.I[c]; o_=sum(len(x) for x in ms.P[:c]); ms.I[c]=I[~deep[I-o_].all(1)]
    # exact pass on vertices and edge midpoints against the real surface
    P=np.concatenate(ms.P).astype(float); I=np.concatenate(ms.I); ed=np.unique(np.sort(np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[0,2]]]),1),axis=0); ed=ed[(P[ed][:,:,1]>1.48).any(1)]; vi=np.unique(ed)
    for _ in range(4):
        for i in vi:
            e_=over(hm[2],P[i],.005)
            if e_>0: v=P[i]-C0; P[i]-=v/np.linalg.norm(v)*e_
        for i,j in ed:
            m=(P[i]+P[j])/2; e_=over(hm[2],m,.0045)
            if e_>0: v=m-C0; v=v/np.linalg.norm(v)*e_; P[i]-=v; P[j]-=v
    bad=np.zeros(len(P),bool)
    for i in vi:
        e_=over(hm[2],P[i],.005)
        if e_>0: v=P[i]-C0; P[i]-=v/np.linalg.norm(v)*e_
        bad[i]=over(hm[2],P[i],.0042)>0
    bad[vi]|=b.exact(P[vi])[0]<-.0028 # squeezed into the skull: hidden, not needed
    be={(int(i),int(j)) for i,j in ed if over(hm[2],(P[i]+P[j])/2,.001)>0}; o=0
    for c in range(len(ms.P)):
        k_=len(ms.P[c]); ms.P[c]=P[o:o+k_]; o+=k_; I=ms.I[c]; ms.I[c]=I[[not(bad[t].any() or any((min(t[x],t[y]),max(t[x],t[y])) in be for x,y in((0,1),(1,2),(0,2)))) for t in I]] # whatever still cuts the hat goes
def over(t,p,gap):
    """how far p is above (hat surface - gap) along the ray from the head centre; 0 if uncovered"""
    v=p-C0; r=float(np.linalg.norm(v)); d=v/r; h=t.ray_cast((C0+d*.4).tolist(),(-d).tolist()); return r-(.4-h[3]-gap) if h[0] is not None and h[3]<.4 else 0.
# ---------------------------------------------------------------- skinning and chains
def chains_for(ms,b,X,A,F,k,nb=6):
    cen=np.array([-168,-140,-112,-84,-62,62,84,112,140,168.]); K=np.concatenate(ms.key); P=np.concatenate(ms.P); n=len(P); names=['head']; nw=[]; ch=[]; Js=[]
    circ=lambda a,c:abs((a-c+180)%360-180)
    for c,a in enumerate(cen):
        w=np.exp(-(circ(A,a)/11)**2)*(np.linalg.norm(np.diff(X,axis=1),axis=-1).sum(1)>.0); w/=w.sum(); m=np.zeros((60,3)); L=np.linalg.norm(np.diff(X,axis=1),axis=-1).sum(1); lm=np.sort(L[np.argsort(-w)[:16]])[-3]
        # mean curve from ear height to the longest tips
        q=np.linspace(0,1,60); acc=np.zeros((60,3)); tot=0
        for i in np.argsort(-w)[:14]:
            if L[i]<lm*.8: continue
            y0=np.argmax(X[i,:,1]<1.535); s=np.linspace(y0,X.shape[1]-1,60); acc+=w[i]*np.stack([np.interp(s,np.arange(X.shape[1]),X[i,:,j]) for j in range(3)],1); tot+=w[i]
        m=acc/tot
        for j in range(3): m[:,j]=gaussian_filter(m[:,j],4,mode='nearest')
        J=m[np.round(np.linspace(0,59,nb)).astype(int)]; Js.append(J); nm=[f'h{c:02d}_{i}' for i in range(nb)]; names+=nm
        nw+=[dict(name=x,parent='head' if i==0 else nm[i-1],head=[round(float(v),5) for v in J[i]]) for i,x in enumerate(nm)]
        ch.append(dict(bones=nm,kind='hair',radius=.022,stiffness=LOOK[k]['stiff']*.6+.05,damping=.12,gravity=1.))
    W=np.zeros((n,len(names)),np.float32); az=K[:,1]; hang=K[:,2]>0; cw=np.exp(-(np.stack([circ(az,c) for c in cen],1)/15)**2); s=-np.sort(-cw,1); cw=(cw-s[:,2:3]*.999).clip(1e-9); cw/=cw.sum(1,keepdims=True)
    for c,J in enumerate(Js):
        d=J[1:]-J[:-1]; t=(((P[:,None]-J[None,:-1])*d).sum(-1)/(d*d).sum(-1)); tc=t.clip(0,1); dist=np.linalg.norm(P[:,None]-J[None,:-1]-d*tc[...,None],axis=-1); w=np.exp(-((dist-dist.min(1,keepdims=True))/.02)**2); 
        s_=((np.arange(nb-1)+np.where(np.arange(nb-1)==0,t.clip(-2,1),tc))*w).sum(1)/w.sum(1) # smooth parameter along the chain, negative above it
        s_=np.minimum(s_,(1.56-P[:,1])*30); hw=1-sm(-.35,.75,s_); W[:,0]+=cw[:,c]*hw; r=cw[:,c]*(1-hw); g=(s_-.5).clip(0,nb-1.001); i=np.floor(g).astype(int); f=sm(.15,.85,g-i); W[np.arange(n),1+c*nb+i]+=r*(1-f); W[np.arange(n),1+c*nb+(i+1).clip(0,nb-1)]+=r*f
    W[~hang]=0; W[~hang,0]=1; return names,W,nw,ch
def save(k,part,ms,b,names,W,nw,ch):
    P,N,UV,I,C,T,M=[np.concatenate(x) for x in(ms.P,ms.N,ms.UV,ms.I,ms.C,ms.T,ms.M)]; o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w[w<.004]=0; w/=w.sum(1,keepdims=True)
    P=P.astype(float); d=b.exact(P)[0]; i=d<-.0005; v=P-C0; r=np.linalg.norm(v,axis=1); t=i&(v[:,1]>.35*r); D=v/r[:,None]; P[t]=C0+D[t]*np.maximum(r[t],b.rad(D[t])+.0008)[:,None]; i&=~t; P[i]=b.lift(P[i],.0015,6) # nothing ends up inside the body
    u,i=np.unique(I,return_inverse=True); I=i.reshape(-1,3); P,N,UV,C,T,M,o,w=[x[u] for x in(P,N,UV,C,T,M,o,w)] # drop unused vertices
    I=orient(P,N,I); np.savez(G+f'parts/{k}_{part}.npz',P=P.astype(np.float32),N=nz(N).astype(np.float32),UV=UV.astype(np.float32),I=I.astype(np.int32),BI=o.astype(np.int32),BW=w.astype(np.float32),C=np.concatenate([C.clip(0,1),np.ones((len(C),1))],1).astype(np.float32),M=M.astype(np.float32),T=nz(T).astype(np.float32),
        bonenames=np.array(names),newbones=json.dumps(nw),chains=json.dumps(ch),kind='strand'); print(k,part,'tris',len(I),'verts',len(P),'chains',len(ch))

# ---------------------------------------------------------------- faux fur
FUR={'sueda':((.78,.68,.53),(.88,.80,.67),(.96,.91,.81)),'esin':((.76,.78,.86),(.88,.89,.95),(.97,.97,1.)),'zoktay':((.006,.007,.011),(.010,.012,.022),(.018,.030,.080))}
def tufts(ms,rng,P,N,D,cell,length,width,seg,cols3,droop=.35,shade=(.55,1.),lean=.75,sink=.004,rnd=.42):
    """Short curved fur cards: P on the surface, N its normal, D pile direction (tangent)."""
    n=len(P); L=np.broadcast_to(length,(n,)); W=np.broadcast_to(width,(n,)); t=np.linspace(0,1,seg+1)[None,:,None]; d0=nz(N*(1.35-lean)+D*lean+rng.normal(0,rnd*.7,(n,3)))[:,None]; d1=nz(N*.18+D+np.array([0,-droop,0])+rng.normal(0,rnd,(n,3)))[:,None]
    X=P[:,None]-N[:,None]*sink+L[:,None,None]*(d0*(t-.5*t*t)+d1*.5*t*t); T=nz(d0*(1-t)+d1*t); sd=nz(np.cross(T,N[:,None]+rng.normal(0,.25,(n,1,3)))); w=W[:,None]*np.interp(t[0,:,0],[0,.5,1],[.8,1,.85])[None]
    e=np.array([-1.,1.]); Q=X[:,:,None]+sd[:,:,None]*(w[...,None]*e*.5)[...,None]; nn=nz(np.cross(sd,T)); nn*=np.where((nn*N[:,None]).sum(-1,keepdims=True)<0,-1,1); M=nz((nn*.16+N[:,None]*.84)[:,:,None]+sd[:,:,None]*(e*.16)[None,None,:,None])
    for c in range(len(cell)):
        m=np.arange(n)%len(cell)==c; k=m.sum()
        if not k: continue
        fl=(rng.random(k)<.5)[:,None]; u=np.where(fl,1-(e+1)/2,(e+1)/2)*.98+.01; UV=uvcell(cell[c],np.broadcast_to(u[:,None],(k,seg+1,2)),np.broadcast_to(t[0,:,0][None,:,None],(k,seg+1,2)))
        i=np.arange(seg)*2; I=np.concatenate([np.stack([i,i+2,i+1],1),np.stack([i+1,i+2,i+3],1)]); I=(I[None]+np.arange(k)[:,None,None]*(seg+1)*2).reshape(-1,3)
        C=ramp(cols3,np.broadcast_to(t[...,0],(k,seg+1)))*np.interp(t[0,:,0],[0,1],shade)[None,:,None]*rng.uniform(.86,1.1,(k,1,1))
        ms.add(Q[m],M[m],UV,orient(Q[m].reshape(-1,3),M[m].reshape(-1,3),I),np.broadcast_to(C[:,:,None],Q[m].shape),np.broadcast_to(T[m][:,:,None],Q[m].shape),np.zeros((k*(seg+1)*2,3)),(0,.6,0,.62))
def meshsample(rng,P,I,N,n,relax=12,weight=None):
    a=P[I]; ar=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1); ar=ar*(1 if weight is None else weight(a.mean(1))); i=rng.choice(len(I),n*25,p=ar/ar.sum()); r=rng.uniform(0,1,(n*25,2)); f=r.sum(1)>1; r[f]=1-r[f]; w=np.stack([1-r.sum(1),r[:,0],r[:,1]],1)[...,None]
    q=(a[i]*w).sum(1); m=nz((N[I[i]]*w).sum(1)); c=q[:n].copy()
    for _ in range(relax):
        j=cKDTree(c).query(q)[1]; k=np.maximum(np.bincount(j,minlength=n),1); c=np.stack([np.bincount(j,q[:,z],minlength=n) for z in range(3)],1)/k[:,None]
    j=cKDTree(q).query(c)[1]; return q[j],m[j]
def hatprofile(b,az,f,k):
    """Core of the fur hat: worn low, wide and a little slouched to the back. f: 0 brim .. 1 crown"""
    a=abs(np.degrees(az)); y=np.interp(a,[0,35,70,100,140,180],[1.608,1.606,1.593,1.575,1.553,1.546]); e=np.zeros_like(az)
    for _ in range(25): e+=(y-(C0[1]+np.sin(e)*b.rad(b.dirs(az,e))))/.095*.6
    el=e+(np.pi/2-e)*f; D=b.dirs(az,el); big=1. if k=='sueda' else .94
    off=np.interp(f,[0,.10,.28,.5,.75,1],[.016,.027,.036,.036,.031,.030])*big+.014*np.clip((D*nz(np.array([.22,.55,-.75]))).sum(-1),0,1)**2+.0025*np.sin(az*3+1.3)*np.sin(np.pi*f)
    return C0+D*(b.rad(D)+off)[...,None]
def build_hat(k):
    b=Body(k); rng=np.random.default_rng(5+len(k)); ms=Mesh(); cs=FUR[k]; na=36; f=np.array([0,0,.07,.18,.32,.47,.62,.78,.92,1.]); az=np.radians(np.linspace(-180,180,na+1)); A=np.broadcast_to(az,(len(f),na+1)); P=hatprofile(b,A,f[:,None]*np.ones((1,na+1)),k)
    inn=nz(P[0]-C0); P[0]=C0+inn*(b.rad(inn)+.005)[...,None]+[0,.004,0] # closed underside of the brim
    N=nz(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0))); N*=np.where((N*(P-C0)).sum(-1,keepdims=True)<0,-1,1); N[-1]=nz(P[-1]-C0); N[0]=[0,-1,0]; N[1]=nz(N[1]-[0,.6,0]); N[:,0]=N[:,-1]=nz(N[:,0]+N[:,-1])
    q=na+1; i=(np.arange(len(f)-1)[:,None]*q+np.arange(na)[None]).ravel(); I=np.concatenate([np.stack([i,i+q,i+1],1),np.stack([i+1,i+q,i+q+1],1)]); g=P.reshape(-1,3)[I]; I=I[np.linalg.norm(np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]),axis=1)>1e-8]
    u=abs((np.arange(q)*.5)%2-1); v=np.interp(np.arange(len(f)),[0,len(f)-1],[.45,.98]); UV=uvcell('cap',np.broadcast_to(u,(len(f),q)),np.broadcast_to(v[:,None],(len(f),q))); C=np.array(cs[0])*np.interp(f,[0,.15,1],[.55,.8,.95])[:,None,None]*np.ones((1,q,1)); C[0]*=.6
    ms.add(P,N,UV,orient(P.reshape(-1,3),N.reshape(-1,3),I),C,nz(-np.gradient(P,axis=0)+1e-6),np.zeros((q*len(f),3)),(0,.6,0,.62))
    cP,cN,cI=P[1:].reshape(-1,3),N[1:].reshape(-1,3),I[(I>=q).all(1)]-q; top=hatprofile(b,np.array([0.]),np.array([1.]),k)[0]+[.004,0,-.012]
    def pile(p,n): # whorl on the crown, combed outwards and down, slightly swirled
        d=p-top; d-=n*(d*n).sum(-1,keepdims=True); d=nz(d+1e-6); return nz(d+.35*np.cross(n,d)*np.sin(p[:,:1]*23+p[:,1:2]*31)+[0,-.15,0])
    for n,L,w,sh,lean,seg in((300,.036,.036,(.80,.94),.85,1),(330,.047,.034,(.84,1.),.70,2),(190,.056,.028,(.88,1.05),.5,2)):
        p,m=meshsample(rng,cP,cI,cN,n); front=(p[:,2]>.08)&(p[:,1]<1.625)
        tufts(ms,rng,p,m,pile(p,m),['t0','t1','t2','t3','t4'],L*rng.uniform(.8,1.2,n)*np.where(front,.66,1)*(1-.35*sm(1.69,1.73,p[:,1]))*(1-.5*(np.linalg.norm((p-top)*[1,0,1],axis=1)<.02)),w*rng.uniform(.8,1.25,n),seg,cs,droop=.25,shade=sh,lean=lean)
    n=64; a=np.linspace(-np.pi,np.pi,n,endpoint=False)+rng.normal(0,.03,n); p=hatprofile(b,a,np.full(n,.05)+rng.uniform(0,.08,n),k); m=p-C0; m[:,1]=0; m=nz(m); front=abs(a)<1.1
    tufts(ms,rng,p,m,nz(np.stack([rng.normal(0,.25,n),-np.ones(n),0*a],1)+m*.25),['t0','t1','t2'],np.where(front,.024,.034)*rng.uniform(.8,1.2,n),.028*rng.uniform(.8,1.2,n),2,cs,droop=.3,shade=(.6,.98),lean=.55)
    save(k,'fur',ms,b,['head'],np.ones((ms.n,1)),[],[])
# cropped coat -------------------------------------------------
def seg_d(P,a,c): t=(((P-a)*(c-a)).sum(-1)/((c-a)**2).sum()).clip(0,1); return np.linalg.norm(P-a-(c-a)*t[...,None],axis=-1),t
HEM=1.035
def coat_field(b):
    """Signed distance-like field of the coat's core: inflated body, cut at hem, wrists and front opening, plus a rolled collar."""
    g=[LO[i]+H*np.arange(DIM[i]) for i in range(3)]; P=np.stack(np.meshgrid(*g,indexing='ij'),-1); x,y,z=P[...,0],P[...,1],P[...,2]; ax=abs(x); J=lambda n:b.head[b.bones.index(n)]
    d=gaussian_filter(b.g,.9); f=d-(.033+.006*np.sin(y*46+ax*9)*np.sin(np.arctan2(z,x)*3+y*20)+.010*(1-sm(HEM,HEM+.09,y))*(ax<.24))
    el,wr=J('lowerarm_l'),J('hand_l'); u=nz(wr-el); Q=np.stack([ax,y,z],-1); past=((Q-wr)*u).sum(-1)+.012; f=f-.012*sm(-.10,-.02,past)*(ax>.3) # fuller cuffs
    f=np.maximum(f,np.where(ax>.27,past,-9)); f=np.maximum(f,np.where(ax<.24,HEM-y,-9)); f=np.maximum(f,y-1.425); f=np.maximum(f,np.where(z>.02,.062+.035*sm(1.24,1.40,y)-ax,-9))
    c=np.array([(.088,1.16,.128),(.092,1.24,.128),(.098,1.31,.098),(.100,1.365,.055),(.088,1.405,.010),(.055,1.425,-.035),(.0,1.432,-.052)]); r=np.full(f.shape,1e3)
    for i in range(len(c)-1): q,t=seg_d(Q,c[i],c[i+1]); r=np.minimum(r,q-np.interp(i+t,[0,1,3,6],[.012,.028,.036,.034]))
    k=.018; h=np.clip(.5+.5*(f-r)/k,0,1); return f*(1-h)+r*h-k*h*(1-h)
def surface_nets(f):
    """Isosurface at 0 as triangles"""
    n=np.array(f.shape)-1; g=lambda o:f[tuple(slice(o[i],n[i]+o[i]) for i in range(3))]; acc=np.zeros(tuple(n)+(3,)); cnt=np.zeros(tuple(n))
    for a in range(3):
        for o in np.ndindex(2,2,2):
            if o[a]: continue
            q=list(o); q[a]=1; A,B=g(o),g(q); m=(A<0)!=(B<0); t=np.where(m,A/np.where(m,A-B,1),0)
            for i in range(3): acc[...,i]+=m*(o[i]+(t if i==a else 0))
            cnt+=m
    on=cnt>0; idx=-np.ones(tuple(n),int); idx[on]=np.arange(on.sum()); P=(np.argwhere(on)+acc[on]/cnt[on][:,None])*H+LO; F=[]
    for a in range(3):
        ub,uc=np.eye(3,dtype=int)[(a+1)%3],np.eye(3,dtype=int)[(a+2)%3]; lo=[slice(1,-1)]*3; hi=list(lo); lo[a]=slice(0,-1); hi[a]=slice(1,None); e=np.argwhere((f[tuple(lo)]<0)!=(f[tuple(hi)]<0))+[0 if i==a else 1 for i in range(3)]
        q=[idx[tuple((e-w).T)] for w in(ub+uc,uc,0*uc,ub)]; F+=[np.stack([q[0],q[1],q[2]],1),np.stack([q[0],q[2],q[3]],1)]
    F=np.concatenate(F); return P,F[(F>=0).all(1)]
def decimate(P,F,n):
    import bpy; me=bpy.data.meshes.new('d'); me.from_pydata(P.tolist(),[],F.tolist()); me.validate(); o=bpy.data.objects.new('d',me); bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('s','SMOOTH'); m.iterations=3; m=o.modifiers.new('d','DECIMATE'); m.ratio=n/len(F); m=o.modifiers.new('t','TRIANGULATE'); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P=np.array([v.co for v in e.vertices]); F=np.array([tuple(p.vertices) for p in e.polygons]); bpy.data.objects.remove(o); return P,F
def build_coat(k='zoktay'):
    b=Body(k); rng=np.random.default_rng(11); ms=Mesh(); cs=FUR[k]; f=coat_field(b); P,F=surface_nets(f)
    # one consistent winding before decimation, faces hidden inside the body dropped
    fg=[np.gradient(gaussian_filter(f,1.),H,axis=i) for i in range(3)]; nf=lambda p:nz(np.stack([b._l(a,p) for a in fg],-1)); F=orient(P,nf(P),F); F=F[b.d(P[F].mean(1))>.004]; u,i=np.unique(F,return_inverse=True); P,F=decimate(P[u],i.reshape(-1,3),1050); N=nf(P); F=orient(P,N,F)
    J=lambda n:b.head[b.bones.index(n)]
    def pile(p,n): # down the torso and sleeves, outwards on the collar
        s_=np.where(p[:,:1]<0,-1.,1.); ax=abs(p[:,0]); arm=sm(.16,.24,ax-(1.33-p[:,1]).clip(0)*.45)[:,None]; q=np.stack([ax,p[:,1],p[:,2]],1); fa=nz(J('hand_l')-J('lowerarm_l')); lo=sm(-.03,.03,((q-J('lowerarm_l'))*fa).sum(1))[:,None]
        ad=(nz(J('lowerarm_l')-J('upperarm_l'))*(1-lo)+fa*lo)*np.concatenate([s_,s_*0+1,s_*0+1],1); d=np.array([0,-1.,0])*(1-arm)+ad*arm; d=d+sm(1.33,1.40,p[:,1])[:,None]*nz(p*[1,0,1])*.8
        d=d+.28*np.stack([np.sin(p[:,1]*37+p[:,2]*20),0*ax,np.cos(p[:,0]*31+p[:,1]*17)],1); d-=n*(d*n).sum(-1,keepdims=True); return nz(d)
    UV=uvcell('cap',np.clip(abs(((P[:,0]+P[:,2])*7)%2-1),.02,.98),.45+.5*abs((P[:,1]*6)%2-1)); ao=sm(-.002,.03,b.d(P)); ms.add(P,N,UV,F,np.array(cs[0])*(.5+.6*ao[:,None]),pile(P,N),np.zeros((len(P),3)),(0,.6,0,.62))
    G_=F[b.d(P[F].mean(1))>.012]
    for n,L,w,sh,lean,seg in((540,.046,.056,(.75,.9),.85,1),(340,.058,.046,(.8,1.),.70,2),(120,.066,.036,(.85,1.25),.55,2)):
        p,m=meshsample(rng,P,G_,N,n,weight=lambda c:1+.8*sm(1.28,1.38,c[:,1])); tufts(ms,rng,p,m,pile(p,m),['t3','t4','t1','t0'],L*rng.uniform(.8,1.2,n),w*rng.uniform(.8,1.2,n),seg,cs,droop=.3,shade=sh,lean=lean)
    Q=np.concatenate(ms.P); t=b.tights; d,i=cKDTree(b.V[t]).query(Q,k=10); w=1/(d+.006)**2; w/=w.sum(1,keepdims=True); W=(b.W[t][i]*w[...,None]).sum(1); u=np.where(W.max(0)>.01)[0]
    save(k,'fur',ms,b,[b.bones[j] for j in u],W[:,u],[],[])

# ---------------------------------------------------------------- checks
def check(ks):
    bad=0
    def t(ok,msg):
        nonlocal bad
        if not ok: bad+=1; print('   FAIL',msg)
    from PIL import Image
    im=Image.open(G+'tex/strand.png'); t(im.size==(1024,1024) and im.mode=='RGBA','atlas format')
    for k in ks:
        b=Body(k)
        for part,lo,hi in(('hair',7800,10000),('fur',3000,4050)):
            f=G+f'parts/{k}_{part}.npz'
            if part=='fur' and k not in FUR: continue
            z=np.load(f,allow_pickle=True); P,N,I,BI,BW,C,T,UV,M=[z[q] for q in('P','N','I','BI','BW','C','T','UV','M')]; n=len(P); names=[str(x) for x in z['bonenames']]; nb=json.loads(str(z['newbones'])); ch=json.loads(str(z['chains'])); new=[x['name'] for x in nb]
            t(lo<=len(I)<=hi,f'{k} {part} triangles {len(I)}'); t(all(np.isfinite(a).all() for a in(P,N,BW,C,T,UV,M)),f'{k} {part} not finite'); t(I.min()>=0 and I.max()<n,'index range'); t(str(z['kind'])=='strand','kind')
            t(abs(BW.sum(1)-1).max()<1e-4 and BW.min()>=0,'weights sum'); t(BI.min()>=0 and BI.max()<len(names),'bone index'); t(all(x in b.bones or x in new for x in names),'bone names')
            seen=set(b.bones)
            for x in nb: t(x['parent'] in seen,'parent order '+x['name']); seen.add(x['name'])
            fz=(abs(P[:,0])<.055)&(P[:,1]>1.47)&(P[:,1]<1.572)&(P[:,2]>.095); t(part=='fur' or not fz.any(),f'{k} {part} {fz.sum()} vertices across the face'); t(len(ch)<=14 and all(5<=len(c['bones'])<=6 and all(q in new for q in c['bones']) for c in ch),'chains')
            t(abs(np.linalg.norm(N,axis=1)-1).max()<1e-3 and abs(np.linalg.norm(T,axis=1)-1).max()<1e-3,'unit N,T'); t(UV.min()>=0 and UV.max()<=1 and C.min()>=0 and C.max()<=1,'uv/colour range')
            g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); a=np.linalg.norm(g,axis=1); t((a<1e-10).mean()<.01,f'{k} {part} degenerate {(a<1e-10).mean():.3f}'); con=((g*N[I].sum(1)).sum(1)[a>1e-10]>=0).mean(); t(con>.999,f'{k} {part} winding vs normals {con:.4f}')
            d=b.exact(P.astype(float))[0]; ins=d<-.003
            if part=='fur' or part=='hair': root=UV[:,1]>9; t(not (ins&~root).any(),f'{k} {part} {ins.sum()} vertices more than 3 mm inside the body, deepest {-d.min()*1000:.1f} mm')
            hm=hatmap(b) if part=='hair' else None
            if hm: # against the true hat surface: every covered vertex at least 4 mm inside
                Q=P.astype(float); e_=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[0,2]]]); e_=e_[(Q[e_][:,:,1]>1.5).all(1)]; out=sum(over(hm[2],p,.004)>1e-5 for p in Q[Q[:,1]>1.5]); hit=(Q[:,1]>1.5).sum(); thr=sum(over(hm[2],p,0.)>0 for p in Q[e_].mean(1)); t(thr==0,f'{k} hair {thr} edges poke through the hat')
                t(out==0,f'{k} hair {out} of {hit} vertices less than 4 mm inside the hat')
            print(f'{k:7s}{part:5s} tris {len(I):5d} verts {n:5d} chains {len(ch):2d} winding {con:.4f} deepest {max(-d.min(),0)*1000:4.1f} mm  y {P[:,1].min():.2f}..{P[:,1].max():.2f}')
    print('ALL OK' if not bad else f'{bad} problems'); return bad

if __name__=='__main__':
    os.makedirs(G+'parts',exist_ok=True); c=sys.argv[1] if len(sys.argv)>1 else 'all'; ks=sys.argv[2:]
    if c in('tex','all'): texture()
    if c in('fur','all'): [build_coat(k) if k=='zoktay' else build_hat(k) for k in FUR if not ks or k in ks]
    if c in('hair','all'): [build_hair(k) for k in ks or LOOK]
    if c in('check','all'): sys.exit(bool(check(ks or list(LOOK))))
