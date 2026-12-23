"""Costumes for the goddesses: python cloth.py <key ...|all>  (needs MH MPFB S PYTHONPATH, see CONTRACT). Draped shapes are cached in $S/ca/sim.
Drape -> unwrap -> pack -> decimate -> hems -> weights -> bake folds + fabric into one 1024 atlas per goddess."""
import sys, time, hashlib
from cloth_garments import *
from cloth_bits import *
import cloth_paint as cp
G3=S+'/g3/'; T0=time.time(); ATLAS=1024; SS=2
log=lambda *a:print(f'[{time.time()-T0:5.0f}s]',*a,flush=True)
class Ctx:
    def __getattr__(s,k):
        if k.startswith('__') or 'f' not in s.__dict__: raise AttributeError(k)
        return s.f[k]
class Outfit:
    def __init__(s,k): s.k=k; s.items=[]; s.bits=Bits(); s.newbones=[]; s.chains=[]; s.sole=0.; s.hems_w=[]; s.pmods=[]
    def add(s,name,m,ntri,paint,dens=1.,hems=(),weights=None,M=(0,0,0,.5),mirror=False,uv=None,Mf=None,ws=12,normal_boost=1.,Cf=None):
        s.items.append(dict(name=name,m=m,ntri=ntri,paint=paint,dens=dens,hems=list(hems),weights=weights,M=M,mirror=mirror,uv=uv,Mf=Mf,ws=ws,nb=normal_boost,Cf=Cf)); return m
    def chain(s,name,pts,parent,kind='metal',radius=.008,stiffness=.2,damping=.25,gravity=1.):
        """register bones along pts (root..tip); returns their names"""
        names=[f'{name}_{i}' for i in range(len(pts)-1)]
        for i,n in enumerate(names): s.newbones.append(dict(name=n,parent=parent if i==0 else names[i-1],head=[round(float(x),5) for x in pts[i]]))
        s.newbones[-1]['tail']=[round(float(x),5) for x in pts[-1]]; s.chains.append(dict(bones=names,kind=kind,radius=radius,stiffness=stiffness,damping=damping,gravity=gravity,tip=[round(float(x),5) for x in pts[-1]])); return names
def cached_unwrap(P,F,seams,up=None):
    h=hashlib.md5(np.round(P,5).tobytes()+F.tobytes()+repr(sorted((int(a),int(b)) for a,b in seams)).encode()).hexdigest()[:12]; fn=CA+f'sim/uw_{h}.npy'
    if os.path.exists(fn): return metric_uv(P,F,np.load(fn),up)[0]
    u=unwrap(P,F,seams); np.save(fn,u); return metric_uv(P,F,u,up)[0]
SW=['silver','gold','gloss','matte']
def suit_weights(P):
    """skin weights interpolated from the nearest point of the body suit"""
    M,_,_=nearest(TV,tri(TF),P); return M@TW
LAYER=dict(sleeve=1,glove=1,trousers=2,top=3,zip=4,collar=4,corset=4,belt=5)
def conform(o):
    """each layer takes the skin weights of what lies directly beneath it, so layers bend together and never cross"""
    from scipy.spatial import cKDTree
    armw=lambda W:weights_of(W,['upperarm','lowerarm','hand','thumb','index','middle','ring','pinky'])
    XS=[BV[BI]];NS=[vnormals(BV[BI],tri(BF))];WS=[BW[BI]];LS=[np.zeros(len(BI))]
    for it in sorted([i for i in o.items if i['name'] in LAYER],key=lambda i:LAYER[i['name']]):
        L=LAYER[it['name']]; X=it['X']; F=it['F']; N=vnormals(X,F); W=it['WH']; SX,SN,SW_,SL=map(np.concatenate,(XS,NS,WS,LS)); g=SL<L; SX,SN,SW_=SX[g],SN[g],SW_[g]
        d,j=cKDTree(SX).query(X,k=48); diff=np.abs(armw(SW_)[j]-armw(W)[:,None]); same=(SN[j]*N[:,None]).sum(2); side=(SX[j][...,0]*X[:,None,0]<-4e-4)
        e=d+.05*diff+.05*np.clip(.2-same,0,1)+.05*side; r=e.min(1,keepdims=True); w=np.exp(-((e-r)/.012)**2)*np.exp(-(d/ .06)**2); w/=w.sum(1,keepdims=True); T=(SW_[j]*w[...,None]).sum(1)
        lam=1-sm(.045,.085,d[:,0]); lam=lam*(sm(.10,.24,X[:,1]) if it['name']=='trousers' else 1.); W2=W+(T-W)*lam[:,None]; ed,_=uedges(F); n=len(X); A=sp.csr_matrix((np.ones(2*len(ed)),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(n,n)); A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
        it['WH']=smooth(W2,A,5,.6); XS.append(X);NS.append(N);WS.append(it['WH']);LS.append(np.full(n,L))
def build(o):
    k=o.k
    # 1. UVs and packing
    isl=[];sc=[];ref=[]
    for it in o.items:
        m=it['m']; it['F']=m.F; it['X']=m.X; u=it['uv'] if it['uv'] is not None else cached_unwrap(m.f['P0'],m.F,m.seams,m.f.get('up')); it['muv']=u; I=islands(m.F,u); it['isl']=I
        for i in range(I.max()+1): t=I==i; isl.append(u[t]); sc.append(it['dens'](i,m,t) if callable(it['dens']) else it['dens']); ref.append((it,t))
    for w in SW: isl.append(np.array([[[0,0],[.022,0],[.022,.022]],[[0,0],[.022,.022],[0,.022]]],float)); sc.append(1.)
    R,g=pack(isl,sc); log(k,'packed',len(isl),'islands; texel size',round(1000/g/ATLAS,2),'mm')
    for it in o.items: it['uvp']=np.zeros_like(it['muv']); it['scale']=np.zeros(len(it['F']))
    for (it,t),u,(r,s_,off) in zip(ref,isl,R): it['uvp'][t]=(u@r.T)*s_+off; it['scale'][t]=s_
    swc={w:(isl[len(ref)+i]@R[len(ref)+i][0].T*R[len(ref)+i][1]+R[len(ref)+i][2]).reshape(-1,2).mean(0) for i,w in enumerate(SW)}; sws=g*.022
    for it in o.items:
        m=it['m']; F=it['F']; X=it['X']
        if it['weights'] is not None: WH=it['weights'](X)
        elif hasattr(m,'M') : WH=m.M@m.W0
        else: WH=suit_weights(X)
        if it['ws']: 
            e,_=uedges(F); n=len(X); A=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)); A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A; WH=smooth(WH,A,it['ws'],.7)
        it['WH']=np.asarray(WH)
    conform(o)
    # 2. low meshes
    occ=[(TV,tri(TF))]+[(it['X'],it['F']) for it in o.items]
    out=dict(P=[],N=[],UV=[],I=[],W=[],C=[],M=[],T=[]); nb_=len(BN)+len(o.newbones); names=BN+[b['name'] for b in o.newbones]; bi={n:i for i,n in enumerate(names)}; base=0; LOW=[]
    def emit(P,N,UV,F,W,C,M,tag):
        nonlocal base; W4=np.zeros((len(P),nb_)); W4[:,:W.shape[1]]=W; out['P'].append(P);out['N'].append(N);out['UV'].append(UV);out['I'].append(F+base);out['W'].append(W4);out['C'].append(C);out['M'].append(M);out['T']+=[tag]*len(F);base+=len(P)
    for it in o.items:
        m=it['m']; F=it['F']; X=it['X']
        if it['ntri'] and it['ntri']<len(F): LP,LF,LU=lowpoly(X,F,it['uvp'],it['ntri'])
        else: LP,LF,LU=X,F,it['uvp']
        LU=np.clip(LU,.002,.998); Mx,fi,_=nearest(X,F,LP); NH=vnormals(X,F); it['NH']=NH
        WH=it['WH']; W=np.asarray(Mx@WH); LN=vnormals(LP,LF)
        corner=LF.reshape(-1); cu=LU.reshape(-1,2); key=np.c_[corner,np.round(cu*2e5)]; _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); v=corner[ix]
        P,N,UV,W_=LP[v],LN[v],cu[ix],W[v]; F2=inv.reshape(-1,3); it['low']=(LP,LF,LU,LN); fl={q:np.asarray(Mx@a) for q,a in m.f.items()}; it['lowf']=fl
        ao=occlusion(P,N,occ,n=36); C=np.ones((len(P),4)); C[:,:3]=(1-.55*ao)[:,None]
        if it['Cf']: C[:,:3]*=it['Cf'](LP,fl)[v]
        Mv=np.tile(np.array(it['M'],float),(len(P),1))
        if it['Mf']: Mv=it['Mf'](Mv,{q:a[v] for q,a in fl.items()},P)
        emit(P,N,UV,F2,W_,C,Mv,it['name'])
        if it['mirror']: s_=np.array([-1,1,1]); emit(P*s_,N*s_,UV,F2[:,::-1],mirrorW(W_),C,Mv,it['name'])
        # hems with thickness and inside
        for h in it['hems']:
            q=hem(LP,LF,LU,LN,h,fl)
            if q is None: continue
            hP,hN,hU,hF,src,shade=q; hC=np.ones((len(hP),4)); hC[:,:3]=shade[:,None]; hM=np.tile(np.array(it['M'],float),(len(hP),1)); hM[:,2]=0
            emit(hP,hN,hU,hF,W[src],hC,hM,it['name']+'_hem')
            if it['mirror']: s_=np.array([-1,1,1]); emit(hP*s_,hN*s_,hU,hF[:,::-1],mirrorW(W[src]),hC,hM,it['name']+'_hem')
    # 3. hardware
    cnt={}
    for q in o.bits.p: cnt[q['src']]=cnt.get(q['src'],0)+len(q['F'])
    log(k,'hardware',cnt)
    allH=np.concatenate([it['X'] for it in o.items]); allW=np.concatenate([it['WH'] for it in o.items]); body_ok=BV[BI]; 
    from scipy.spatial import cKDTree
    TT=cKDTree(np.r_[allH,body_ok]); WW=np.r_[allW,BW[BI]]
    rng=np.random.default_rng(3)
    for q in o.bits.p:
        P,F=q['P'],q['F']; n=len(P); N=vnormals(P,F); W=np.zeros((n,nb_))
        if q['bone']:
            b=q['bone']; b=[(b,1.)] if isinstance(b,str) else b
            for a,w in b: W[:,bi[a]]+=w
        elif q['soft']: W[:,:len(BN)]=WW[TT.query(P,k=4)[1]].mean(1)
        else: W[:,:len(BN)]=WW[TT.query(q['at'],k=8)[1]].mean(0)
        uv=swc[q['fin']]+(P[:,:2]-P[:,:2].mean(0))/(np.ptp(P[:,:2],0).max()+1e-9)*sws*.5; C=np.c_[q['col'],np.ones(n)]; C[:,:3]*=(1-.35*occlusion(P,N,occ[1:] ,dist=.02,n=8))[:,None] if n<400 else 1
        M=np.zeros((n,4)); M[:,0]=q['fin'] in('silver','gold'); M[:,1]=q['sheen']; M[:,2]=q['emit']; M[:,3]=q['rough']; emit(P,N,uv,F,W,C,M,'bits')
    A={a:np.concatenate(out[a]) for a in('P','N','UV','I','W','C','M')}; tags=np.array(out['T'])
    for fn in o.pmods: fn(A,bi,tags)
    W=A['W']; top4=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,top4,1); w[w<.004]=0; w/=w.sum(1,keepdims=True)
    tr={t:int((tags==t).sum()) for t in dict.fromkeys(tags)}; log(k,'triangles',len(A['I']),tr)
    np.savez(G3+f'parts/{k}_cloth.npz',P=A['P'].astype(np.float32),N=nrm(A['N']).astype(np.float32),UV=A['UV'].astype(np.float32),I=A['I'].astype(np.int32),BI=top4.astype(np.int32),BW=w.astype(np.float32),bonenames=np.array(names),newbones=json.dumps(o.newbones),chains=json.dumps(o.chains),C=np.clip(A['C'],0,1).astype(np.float32),M=np.clip(A['M'],0,1).astype(np.float32),kind='cloth',soleheight=np.float32(o.sole),tags=tags)
    bake(o,swc,sws); hide(o,A); return A
def mirrorW(W):
    ix=[B[b[:-2]+('_r' if b.endswith('_l') else '_l')] if b[-2:] in('_l','_r') else B[b] for b in BN]; return W[:,ix]
def hem(P,F,U,N,h,fl):
    """fold the open edge under: rounded lip and inner facing, textured from the cloth's own outside"""
    e=np.concatenate([np.stack([F[:,i],F[:,(i+1)%3]],1) for i in range(3)]); fi=np.tile(np.arange(len(F)),3); ci=np.repeat(np.arange(3),len(F)); s=np.sort(e,1); _,inv,c=np.unique(s,axis=0,return_inverse=True,return_counts=True); b=c[inv.ravel()]==1; mid=P[e].mean(1); ok=b&h['where'](mid)
    if not ok.any(): return None
    e,fi,ci=e[ok],fi[ok],ci[ok]; th,dp=h.get('th',.003),h.get('depth',.03); vs=np.unique(e); mp={v:i for i,v in enumerate(vs)}
    # inward direction along the cloth at each boundary vertex
    D_=np.zeros_like(P); t=P[e[:,1]]-P[e[:,0]]; cn=np.cross(N[e].mean(1),t); np.add.at(D_,e[:,0],nrm(cn)); np.add.at(D_,e[:,1],nrm(cn)); d=nrm(D_[vs]); n=N[vs]; d=nrm(d-n*(d*n).sum(1,keepdims=True)); T=BVHTree.FromPolygons(P.tolist(),F.tolist())
    rows=[P[vs]-d*th*.3-n*th*.85]; nr=[nrm(-n*.5-d)]; ds=[th*.4]
    for q in h.get('steps',(1.,)):
        a=P[vs]+d*dp*q; r=[]
        for i in range(len(vs)): x,nn,_,_=T.find_nearest(Vector(a[i])); r.append(np.array(x)-np.array(nn)*(th+.35*min(dp*q,.016)))
        rows.append(np.array(r)); nr.append(-n); ds.append(dp*q)
    R=len(rows); K=len(vs); HP=[];HN=[];HU=[];HF=[];src=[];sh=[]; shade=[.72]+[.42*(1-.5*q) for q in h.get('steps',(1.,))]
    for j in range(len(e)): # quads per boundary edge with its own uv corners
        f=fi[j]; c0,c1=ci[j],(ci[j]+1)%3; a,b_=e[j]; u=U[f]; p=P[F[f]]; M2=np.linalg.pinv(np.stack([p[1]-p[0],p[2]-p[0]],1)); J=np.stack([u[1]-u[0],u[2]-u[0]],1)@M2; o=len(HP)
        for v,c in((a,c0),(b_,c1)):
            i=mp[v]; ud=J@d[i]; HP+=[P[v]]+[r[i] for r in rows]; HN+=[nrm(N[v]*.6-d[i]*.6)]+[r[i] for r in nr]; HU+=[u[c]]+[u[c]+ud*max(x,.0008) for x in ds]; src+=[v]*(R+1); sh+=[.95]+shade
        for r in range(R): q=[o+r,o+r+1,o+R+1+r+1,o+R+1+r]; HF+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
    HP=np.array(HP);HF=np.array(HF); HN=np.array(HN); fn=np.cross(HP[HF[:,1]]-HP[HF[:,0]],HP[HF[:,2]]-HP[HF[:,0]]); 
    if (fn*HN[HF].mean(1)).sum()<0: HF=HF[:,::-1]
    return HP,HN,np.array(HU),HF,np.array(src),np.array(sh)
def bake(o,swc,sws):
    n=ATLAS*SS; alb=np.zeros((n,n,3),np.float32); nor=np.zeros((n,n,3),np.float32); nor[...]=(0,0,1); rough=np.full((n,n),.7,np.float32); done=np.zeros((n,n),bool)
    for it in o.items:
        F=it['F']; uv=it['uvp']; img=raster(uv.astype(float),n); mk=img[0]>=0; m=it['m']; X=it['X']
        LP,LF,LU,LN=it['low']; li=raster(LU.astype(float),n); lk=li[0]>=0; full=mk|lk
        # fields from the dense mesh
        c=Ctx(); c.f={}; f=F[img[0][mk]]; b,q=img[1][mk],img[2][mk]
        g=lambda a:(lambda sh:a[f[:,0]]*(1-b-q).reshape(sh)+a[f[:,1]]*b.reshape(sh)+a[f[:,2]]*q.reshape(sh))((-1,)+(1,)*(a.ndim-1)); cor=lambda a:(lambda t:t[:,0]*(1-b-q)[:,None]+t[:,1]*b[:,None]+t[:,2]*q[:,None])(a[img[0][mk]])
        for q_,a in m.f.items(): c.f[q_]=g(np.asarray(a,np.float32))
        c.f['P']=c.f['P0']; c.f['X']=g(X.astype(np.float32)); st=cor(it['muv'].astype(np.float32)); c.f['s'],c.f['t']=st[:,0],st[:,1]; NH=g(it['NH'].astype(np.float32)); c.f['N']=nrm(NH); c.f['isl']=it['isl'][img[0][mk]]
        e,_=uedges(F); nv=len(X); A=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(nv,nv)); A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A; bd=m.boundary; cv=((X-smooth(X,A,10,1.))*it['NH']).sum(1); cv2=((X-smooth(X,A,40,1.))*it['NH']).sum(1); cv[bd]=0;cv2[bd]=0; cv=smooth(cv,A,2,.6);cv2=smooth(cv2,A,3,.6); c.f['cav']=g((np.tanh(cv/.0011)*.55+np.tanh(cv2/.004)*.45).astype(np.float32))
        from scipy.ndimage import distance_transform_edt as EDT, gaussian_filter
        sci=it['scale'][img[0][mk]]; dd=EDT(mk).astype(np.float32); gy,gx=np.gradient(gaussian_filter(dd,2)); c.f['d']=dd[mk]/n/sci
        # direction along the nearest edge, expressed in metric coordinates
        dt=np.zeros((n,n),np.float32); tt=np.zeros((n,n),np.float32); ss=np.zeros((n,n),np.float32); tt[mk]=c.f['t']; ss[mk]=c.f['s']
        ts=np.abs(gx[mk]*np.gradient(tt,axis=1)[mk]+gy[mk]*np.gradient(tt,axis=0)[mk]); sss=np.abs(gx[mk]*np.gradient(ss,axis=1)[mk]+gy[mk]*np.gradient(ss,axis=0)[mk]); c.f['e']=np.where(ts>sss,c.f['s'],c.f['t'])
        col,h,ro=it['paint'](c); col=np.clip(np.broadcast_to(col,(mk.sum(),3)),0,1); ro=np.broadcast_to(ro,(mk.sum(),)); h=np.broadcast_to(h,(mk.sum(),))
        # height gradient in uv, slopes are metres per metre
        H=np.zeros((n,n),np.float32); H[mk]=h; near=EDT(~mk,return_distances=False,return_indices=True); H=H[near[0],near[1]]; dv,du=np.gradient(H); du=du[mk]*n*sci; dv=dv[mk]*n*sci
        a3=np.zeros((n,n,3),np.float32); a3[mk]=col; r3=np.zeros((n,n),np.float32); r3[mk]=ro; n3=np.zeros((n,n,3),np.float32); n3[mk]=c.f['N']; d3=np.zeros((n,n,2),np.float32); d3[mk]=np.stack([du,dv],1)
        for z in(a3,n3,d3): z[lk&~mk]=z[near[0][lk&~mk],near[1][lk&~mk]]
        r3[lk&~mk]=r3[near[0][lk&~mk],near[1][lk&~mk]]
        # tangent frame of the low mesh exactly as three.js derives it
        t=li[0][lk]; bb,cc=li[1][lk][:,None],li[2][lk][:,None]; Nl=nrm(LN[LF[t,0]]*(1-bb-cc)+LN[LF[t,1]]*bb+LN[LF[t,2]]*cc); p=LP[LF[t]]; u=LU[t]; e1,e2=p[:,1]-p[:,0],p[:,2]-p[:,0]; d1,d2=u[:,1]-u[:,0],u[:,2]-u[:,0]
        k1,k0=np.cross(e2,Nl),np.cross(Nl,e1); Tg=k1*d1[:,:1]+k0*d2[:,:1]; Bg=k1*d1[:,1:]+k0*d2[:,1:]; z=1/np.sqrt(np.maximum((Tg**2).sum(1),(Bg**2).sum(1))+1e-30); fl=np.sign((np.cross(e1,e2)*Nl).sum(1)); Tg*=(z*fl)[:,None]; Bg*=(z*fl)[:,None]
        Q=n3[lk]; Mx=np.stack([Tg,Bg,Nl],2); det=np.linalg.det(Mx); good=abs(det)>.05; ab=np.tile([0.,0,1],(len(Q),1)); ab[good]=np.linalg.solve(Mx[good],Q[good][...,None])[...,0]; ab=nrm(ab); ab[:,2]=np.maximum(ab[:,2],.25)
        sl=ab[:,:2]/ab[:,2:]*it['nb']-d3[lk]; T3=nrm(np.c_[sl,np.ones(len(sl))]); T3[:,2]=np.maximum(T3[:,2],.3); nor[lk]=nrm(T3); alb[lk]=a3[lk]; rough[lk]=r3[lk]; done|=lk; it['texmask']=lk.sum()
    for w,(a,r) in dict(silver=(.93,.24),gold=(.93,.26),gloss=(.98,.10),matte=(.98,.78)).items():
        c=swc[w]*n; h=int(sws*n*.55); y,x=int(c[1]),int(c[0]); z=(slice(y-h,y+h),slice(x-h,x+h)); alb[z]=a; rough[z]=r; nor[z]=(0,0,1); done[z]=True
    alb=fill(alb,done); nor=fill(nor,done); rough=fill(rough,done); dn=lambda a:a.reshape(ATLAS,SS,ATLAS,SS,-1).mean((1,3)); al=dn(alb); no=dn(nor); ro=dn(rough)[...,0]; le=np.linalg.norm(no,axis=2); ro=np.clip(np.sqrt(ro**2+(1-np.clip(le,.7,1))*.35),.03,1); no=nrm(no)
    from PIL import Image
    a=Image.fromarray((np.clip(al,0,1)[::-1]*255+.5).astype(np.uint8)); a.save(G3+f'tex/{o.k}_cloth_a.png',optimize=True); Image.fromarray((np.clip(np.dstack([no[...,0]*.5+.5,no[...,1]*.5+.5,ro]),0,1)[::-1]*255+.5).astype(np.uint8)).save(G3+f'tex/{o.k}_cloth_n.png',optimize=True); log(o.k,'textures; atlas used',round(done.mean(),2))
def hide(o,A):
    """body vertices with cloth in front of them in every nearby direction"""
    P=BV; bf=np.array(faces('body')); N=np.zeros_like(P); N[BI]=vnormals(BV[BI],tri(BF)); t=BVHTree.FromPolygons(A['P'].tolist(),A['I'].tolist()); hid=np.zeros(len(P),bool); rng=np.random.default_rng(1); jit=nrm(rng.normal(size=(9,3)))*.75; jit[0]=0
    for i in BI:
        ok=True
        for j in jit:
            d=nrm(N[i]+j); h=t.ray_cast(Vector(P[i]-N[i]*.002),Vector(d),.13)
            if h[0] is None: ok=False;break
        hid[i]=ok
    trunk=np.isin(np.arange(len(P)),BI)&(P[:,1]>.12)&(P[:,1]<1.285)&(weights_of(BW,['upperarm','lowerarm','hand','thumb','index','middle','ring','pinky'])<.35)&(abs(P[:,0])<.21)
    foot=(P[:,1]<.10)&np.isin(np.arange(len(P)),BI); hid|=foot; foot=foot|trunk; hid|=trunk
    e=np.unique(np.sort(edges(bf),1),axis=0); 
    nk=(P[:,1]>1.27)&(abs(P[:,0])<.15)
    for _ in range(3): v=~hid; bad=np.zeros(len(P),bool); bad[e[v[e[:,0]],1]]=True; bad[e[v[e[:,1]],0]]=True; hid&=~bad|foot
    cov=np.zeros(len(P),bool); src=BI[P[BI][:,1]<1.50]; i_=np.arange(48)+.5; z_=1-i_/48*.97; a_=i_*2.39996; Dh=np.stack([np.sqrt(1-z_*z_)*np.cos(a_),np.sqrt(1-z_*z_)*np.sin(a_),z_],1)
    for i in src: # nobody can see it: rays into the open run into cloth
        h_=np.array([0,1.,0]) if abs(N[i][1])<.9 else np.array([1.,0,0]); x_=nrm(np.cross(h_,N[i])); y_=np.cross(N[i],x_); p=Vector(P[i]-N[i]*.004)
        cov[i]=sum(t.ray_cast(p,Vector(x_*d[0]+y_*d[1]+N[i]*d[2]),.6)[0] is None for d in Dh)<=4 or sum(t.ray_cast(Vector(P[i]-N[i]*.02),Vector(nrm(N[i]+j*.45)),.12)[0] is not None for j in jit)>=8
    from scipy.sparse.csgraph import dijkstra
    bare=np.setdiff1d(src,np.where(cov)[0]); n=len(P); L=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)+1e-7; G=sp.csr_matrix((np.r_[L,np.full(len(bare),1e-7)],(np.r_[e[:,0],np.full(len(bare),n)],np.r_[e[:,1],bare])),(n+1,n+1)); hid|=cov&(dijkstra(G,directed=False,indices=n)[:n]>.020+.02*((P[:,1]>1.27)&(abs(P[:,0])<.15)))
    for a in o.pmods_hide if hasattr(o,'pmods_hide') else []: hid=a(hid)
    np.save(G3+f'parts/{o.k}_hide.npy',hid); log(o.k,'hidden body vertices',hid.sum(),'of',len(BI))
def check(k):
    z=np.load(G3+f'parts/{k}_cloth.npz',allow_pickle=False); P,I,BIx,BWx=z['P'],z['I'],z['BI'],z['BW']; nb=json.loads(str(z['newbones'])); ch=json.loads(str(z['chains'])); names=[str(x) for x in z['bonenames']]
    assert all(np.isfinite(z[a]).all() for a in('P','N','UV','BW','C','M')); assert abs(BWx.sum(1)-1).max()<1e-4; assert z['UV'].min()>=0 and z['UV'].max()<=1; assert I.max()<len(P) and I.min()>=0; have=set(BN)|{b['name'] for b in nb}; assert set(names)<=have and all(b['parent'] in have for b in nb); assert BIx.max()<len(names)
    assert len(ch)<=8 and all(1<=len(c['bones'])<=4 for c in ch); a=P[I]; ar=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1); log(k,'OK tris',len(I),'verts',len(P),'chains',len(ch),'degenerate',int((ar<1e-10).sum()),'sole',float(z['soleheight'])); assert len(I)<=11000
if __name__=='__main__':
    import cloth_outfits as co
    ks=sys.argv[1:] or ['all']; ks=KEYS if ks==['all'] else ks
    for k in ks: o=Outfit(k); getattr(co,k)(o); log(k,'modelled'); build(o); check(k)
