"""Garment patterns: loose shapes grown from the suit mesh, then draped by Blender's cloth solver (results cached by content hash)."""
import hashlib, copy, time
from cloth_lib import *
SUIT=None
def suit():
    global SUIT
    if SUIT is None: SUIT=coords(Mesh(TV,TF,2),TW)
    return copy.deepcopy(SUIT)
def coords(m,W0):
    P=m.P; W=m.M@W0; m.W0=W0; L=P[:,0]>0; (al,ll),(ar,lr)=limb(P,1),limb(P,-1); pick=lambda a,b:np.where(L if a.ndim==1 else L[:,None],a,b)
    f=m.f; f['sa'],qa,ta=[pick(a,b) for a,b in zip(al,ar)]; f['sl'],ql,tl=[pick(a,b) for a,b in zip(ll,lr)]
    f['arm']=weights_of(W,['upperarm','lowerarm','hand','thumb','index','middle','ring','pinky']); f['leg']=weights_of(W,['thigh','calf','foot','ball'])
    for n,a in(('qa',qa),('ta',ta),('ql',ql),('tl',tl),('B',P)): f[n]=a
    return m
ZC=lambda y:ip(y,[.8,.9,1.0,1.1,1.2,1.35],[.02,.02,.0,.01,.012,.0])
def torso_ease(P,front,back,side):
    d=nrm(np.stack([P[:,0],0*P[:,0],(P[:,2]-ZC(P[:,1]))],1)); s=abs(d[:,0])**2; f=(1-s)*(d[:,2]>0); b=(1-s)*(d[:,2]<=0); y=P[:,1]
    g=lambda t:ip(y,*zip(*t)); return d*(s*g(side)+f*g(front)+b*g(back))[:,None]
def top(front,back=None,side=None,sleeve=None,sleeve_end=9,neck=None,hem=.85,restx=1.03,resty=1.0,sleeve_long=1.06,pin_waist=None,neck_pin=.9,neck_ease=0,sleeve_from=(.03,.13),shoulder=0,cuff=None,armhole=.168,hemf=None):
    """neck: function(P)->field (keep >=0). cuff=(length,radius) gathers the sleeve end."""
    m=suit(); f=m.f; P=m.P; side=side or front; back=back or front; y=P[:,1]
    w=sm(*sleeve_from,f['sa'])*sm(.3,.75,f['arm']); r=P-f['qa']; rl=np.linalg.norm(r,axis=1)
    e=torso_ease(P,front,back,side); up=sm(1.27,1.36,y)*(1-w); T=P+e
    if neck_ease: T=T+nrm(np.stack([P[:,0],0*y,P[:,2]-.0],1))*(sm(1.37,1.43,y)*neck_ease)[:,None]
    if shoulder: k=sm(.09,.17,abs(P[:,0]))*sm(1.24,1.33,y); T=T+np.stack([np.sign(P[:,0])*.35,np.ones(len(P))*.5,0*y],1)*(k*shoulder)[:,None]
    R=ip(f['sa'],*zip(*sleeve)); Sl=f['qa']+nrm(r)*np.maximum(rl+.0015,R)[:,None]; w3=w[:,None]
    P0=T*(1-w3)+Sl*w3
    rest=P0+f['ta']*(w*np.maximum(f['sa']-.05,0)*(sleeve_long-1))[:,None]; rest[:,1]=1.0+(rest[:,1]-1.0)*(1+(resty-1)*(1-w)); cr=1+(restx-1)*sm(.02,.06,torso_ease(P,front,back,side)@np.zeros(3)+1); rest[:,0]*=restx*(1-w)+w; rest[:,2]*=restx*(1-w)+w
    rest=rest+(P0-f['qa'])*(w*(restx-1))[:,None]
    f['P0']=P0; f['rest']=rest; f['w']=w; f['up']=np.where(f['arm']>.5,2-f['sa'],y)
    m.split(P[:,1]-hem if hemf is None else hemf(P),keep=True); f=m.f
    if sleeve_end<.6: m.split(np.maximum(sleeve_end-f['sa'],(.5-f['arm'])*.3),keep=True)
    if neck is not None: m.split(neck(m.f['B']),keep=True)
    # UV seams: armhole first, then side/shoulder line; a sleeve is only cut along its underarm
    f=m.f; g=armhole+(f['B'][:,1]-1.30)*.12-f['ax']; f['ah']=np.where(f['arm']>.02,g,np.maximum(g,.01)); m.split(f['ah'],seam=lambda p:np.ones(len(p),bool)); arms=set(m.seams); m.seams=set(); m.f['ah'][np.unique(np.array(list(arms),int))]=0 if arms else 0
    f=m.f; B0=f['B']; m.f['_s']=np.zeros(len(m.P)); 
    if arms: m.f['_s'][np.unique(np.array(list(arms)))]=1.
    m.seams=arms; m.split(np.where(f['ah']<=0,B0[:,2]-f['qa'][:,2],B0[:,2]-ip(B0[:,1],[.8,1.2,1.3,1.42],[.02,.01,.005,-.012])),seam=lambda p:np.ones(len(p),bool))
    f=m.f; keep=set()
    for a,b in m.seams:
        ring=f['_s'][a]>.99 and f['_s'][b]>.99
        if ring or max(f['ah'][a],f['ah'][b])>1e-6 or (f['B'][a,1]<f['qa'][a,1] and f['B'][b,1]<f['qa'][b,1]): keep.add((a,b))
    m.seams=keep
    f=m.f; y=f['B'][:,1]; pin=np.zeros(len(m.P)); b=m.boundary
    if pin_waist: a,c=pin_waist; pin=np.maximum(pin,sm(a-.012,a+.004,y)*(1-sm(c-.004,c+.012,y))*(f['w']<.2))
    pin[b&(y>1.2)&(f['ax']<.14)]=neck_pin
    if neck_ease: pin=np.maximum(pin,sm(1.38,1.41,y)*(f['ax']<.1)*neck_pin)
    if cuff: pin=np.maximum(pin,sm(sleeve_end-cuff[0]-.01,sleeve_end-cuff[0],f['sa'])*(f['arm']>.5)*.9)
    m.pin=pin; m.kind='top'; return m
def add_ax(m): m.f['ax']=abs(m.P[:,0]); return m
_s=suit
def suit(): return add_ax(_s())
def trousers(radius,waist=1.0,hem=.02,ease=.003,long=1.04,restr=1.02,wide_from=(.10,.34),cut=.105,cx=None,squash=1.0):
    """radius: [(s,R)] target leg radius along the thigh-knee-ankle axis; hem: height of the finished hem"""
    m=suit(); f=m.f; P=m.P; y=P[:,1]; s=f['sl']; L=np.sign(P[:,0]+1e-9); c=spline([HEAD[B['thigh_l']],HEAD[B['calf_l']],HEAD[B['foot_l']]-[0,.06,0]],60); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    s_cut=np.interp(-cut,-c[:,1],d); dv=nrm(c[-1]-c[-2]); r0=nrm((P-f['ql'])*[1,0,1]); hf=hem[1]+(hem[0]-hem[1])*np.clip((r0[:,2]+1)/2,0,1)**1.6 if isinstance(hem,tuple) else hem; s_hem=s_cut+(cut-hf); k=np.clip((s-.42)/(s_cut-.42),0,None); s2=s+(s_hem-s_cut)*k; ex=np.maximum(s2-d[-1],0)[:,None]
    ax=lambda t:np.stack([np.interp(t,d,c[:,i]) for i in range(3)],1); A=ax(s2)+ex*dv; A[:,0]*=L
    if cx is not None: A[:,0]+=L*ip(s2,*zip(*cx))
    N0=vnormals(P,m.F); r=P-f['ql']; r-=f['tl']*(r*f['tl']).sum(1,keepdims=True); rl=np.linalg.norm(r,axis=1); R=ip(s2,*zip(*radius)); w=sm(*wide_from,s)*sm(.45,.95,f['leg']); u=nrm(r); R=R*np.sqrt(u[:,0]**2+(u[:,2]*squash)**2+u[:,1]**2)
    Q=A+u*np.maximum(rl+ease,R)[:,None]; P0=(P+N0*ease)*(1-w)[:,None]+Q*w[:,None]; lim=sm(.80,.72,y)*.014 if 0 else (1-sm(.72,.80,y))*.014; bad=(P0[:,0]*L<lim)&(y<.80); P0[bad,0]=(L*lim)[bad]
    rest=P0.copy(); q=(P0-A); rest=rest+q*(w*(restr-1))[:,None]; rest[:,1]-=np.maximum(.80-y,0)*(long-1)*w/.8*.8
    f['P0']=P0; f['rest']=rest; f['w']=w; f['s2']=s2; f['zo']=P0[:,2]-A[:,2]
    m.drop(((m.f['arm']>.5)|(m.f['ax']>.27))[m.F].any(1)&(m.P[m.F][:,:,1].min(1)>.9)); m.split(waist-m.f['B'][:,1],keep=True); m.split(m.f['B'][:,1]-cut,keep=True)
    # panels: out/inseam, centre front/back
    f=m.f; m.split(np.where(f['B'][:,1]<.84,f['B'][:,2]-f['ql'][:,2]+.004,f['B'][:,2]-ZC(f['B'][:,1])),seam=lambda p:np.ones(len(p),bool))
    m.split(m.f['B'][:,0]*1.0,seam=lambda p:p[:,1]>.70)
    y=m.f['B'][:,1]; pin=np.maximum(sm(waist-.05,waist-.03,y),.0); m.pin=np.maximum(pin,.35*sm(.86,.93,y)); m.kind='trousers'; return m
def drape(m,name,colliders=(),shoes=None,**kw):
    f=m.f; P0,rest=f['P0'],f['rest']; body=((TV,TF,kw.pop('cdist',.0025)),) if kw.pop('body',True) else (); col=list(body)+list(colliders)
    h=hashlib.md5(); [h.update(np.ascontiguousarray(np.round(a,5)).tobytes()) for a in [P0,rest,m.pin,m.F]+[c[0] for c in col]]; h.update(repr(sorted(kw.items())).encode()); fn=CA+f'sim/{name}_{h.hexdigest()[:10]}.npy'
    if os.path.exists(fn): X=np.load(fn)
    else:
        t=time.time(); X=simulate(P0,m.F,rest,m.pin,col,**kw); np.save(fn,X); print('  sim',name,len(P0),'verts',round(time.time()-t),'s',flush=True)
    post=max(0,kw.get('post',0)); m.X=X; return m
def settle(m,it=2,w=.4,gap=.0022,body=(TV,TF)):
    """relax solver noise and lift every vertex clear of the body"""
    A=m.lap(); b=m.boundary; X=smooth(m.X,A,it,w,mask=np.where(b,0,1.)); t=BVHTree.FromPolygons(body[0].tolist(),tri(body[1]).tolist())
    for i,p in enumerate(X):
        h,n,_,d=t.find_nearest(Vector(p),.03)
        if h is not None:
            s=(Vector(p)-h).dot(n)
            if s<gap: X[i]=p+np.array(n)*(gap-s)
    m.X=X; return m
def tuck(X,outer,gap=.003,reach=.03):
    """push inner-layer points inside an outer garment (P,F)"""
    t=BVHTree.FromPolygons(outer[0].tolist(),outer[1].tolist()); X=X.copy()
    for i,p in enumerate(X):
        h,n,_,d=t.find_nearest(Vector(p),reach)
        if h is not None:
            v=Vector(p)-h; s=v.dot(n)
            if s>-gap and abs(s)>.5*d: X[i]=p-np.array(n)*(s+gap)
    return X
