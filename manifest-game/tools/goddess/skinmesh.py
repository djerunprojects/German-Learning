"""Builds <k>_skin.npz: decimated head/hands/visible skin, mouth, geometry lashes, eyeballs, expression morphs."""
import bpy, ctypes, meshoptimizer as mo
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from skin import *
HEAD=4900;HAND=1200
MORPHS={'blink_l':{'eye-left-closure':1},'blink_r':{'eye-right-closure':1},'smile':{'mouth-corner-puller':.55,'mouth-elevation':.08,'eye-left-slit':.10,'eye-right-slit':.10},
 'open':{'mouth-open':.33,'mouth-part-later':.25,'mouth-protusion':.12},'brow':{'eyebrows-left-up':.6,'eyebrows-right-up':.6,'eyebrows-left-inner-up':.35,'eyebrows-right-inner-up':.35}}
from meshoptimizer._loader import lib as _mo
_p=ctypes.c_void_p;_z=ctypes.c_size_t;_mo.meshopt_simplifyWithAttributes.argtypes=[_p,_p,_z,_p,_z,_z,_p,_z,_p,_z,_p,_z,ctypes.c_float,ctypes.c_uint,_p];_mo.meshopt_simplifyWithAttributes.restype=_z
def simplify(V,NR,Q,lock,tris,extra):
    """meshoptimizer keeps original vertices, so weights and morphs stay exact; locked vertices never move"""
    A=np.ascontiguousarray(np.concatenate([NR,extra],1),np.float32);dst=np.zeros(Q.size,np.uint32);w=np.array([.25,.25,.25]+[.5]*extra.shape[1],np.float32);sc=np.ptp(V[np.unique(Q)],0).max()
    n=mo.simplify_with_attributes(dst,Q.ravel().astype(np.uint32),V.astype(np.float32),A,w,vertex_lock=lock.astype(np.uint8),target_index_count=tris*3,target_error=.2,options=0);return dst[:n].reshape(-1,3).astype(int)
def tuck(k,V,D,T,hd,cloth):
    """Hide skin under cloth. Rays start inside the body, so skin that pokes through the cloth also counts as covered. Covered skin near an opening stays, pushed below the cloth."""
    from scipy.spatial import cKDTree
    bv=BVHTree.FromPolygons(cloth['P'].astype(float).tolist(),cloth['I'].tolist());N=normals(V,T);rs=np.random.default_rng(3);J=np.concatenate([[[0,0,0]],rs.normal(size=(8,3))*.32])
    ids=np.unique(T);ids=ids[(V[ids][:,1]<1.50)&(V[ids][:,1]>.10)];cov=np.zeros(len(V),bool);gap=np.full(len(V),9.)
    for i in ids:
        o=V[i]-N[i]*.022;hits=0
        for q,j in enumerate(J):
            d=N[i]+j;d/=np.linalg.norm(d);h=bv.ray_cast(Vector(o),Vector(d),.15)
            if h[0] is not None:
                hits+=1
                if q==0: gap[i]=h[3]-.022
        cov[i]=hits>=8 and gap[i]<9
    bare=ids[~cov[ids]];d=cKDTree(V[bare]).query(V[ids])[0];deep=np.zeros(len(V),bool);deep[ids]=cov[ids]&(d>.030);low=(V[:,1]<=.10)&hd
    rim=np.zeros(len(V),bool);rim[ids]=cov[ids]&~deep[ids];push=np.where(rim,np.clip(.006-gap,0,.02),0);V=V-N*push[:,None]
    hd=hd|deep|low;print(k,'covered',int(cov.sum()),'removed',int(hd[ids].sum()),'poking through before',int((cov&(gap<0)).sum()),'rim pushed in',int((push>0).sum()));return V,D,hd
def build_part(k,full=False):
    f=FACE[k];V=neutral(k);D={n:morph(k,u) for n,u in MORPHS.items()};W=weights();c,r=eyeball(k);L=landmarks(V,(c,r));print(k,'eyeball',c.round(4),round(r,4))
    hide=OUT+f'parts/{k}_hide.npy';hd=np.load(hide) if os.path.exists(hide) and not full else np.zeros(len(V),bool)
    T=TRI[TG=='body'];cl=OUT+f'parts/{k}_cloth.npz'
    if not full and os.path.exists(cl): V,D,hd=tuck(k,V,D,T,hd,np.load(cl))
    T=T[~hd[T].any(1)] if hd.any() else T
    if not full and not hd.any(): T=T[(V[T][:,:,1].min(1)>1.33)|(np.abs(V[T][:,:,0]).min(1)>.40)]
    NR=normals(V,TRI[TG=='body']);x,y,z=V.T
    face=sm(.045,.075,z)*sm(1.455,1.475,y)*(1-sm(1.60,1.64,y))
    
    de=np.linalg.norm((V-c*[1,1,1])*[1,1,1],axis=1);de=np.minimum(de,np.linalg.norm(V-c*[-1,1,1],axis=1));dl=np.linalg.norm((V-[0,lips(V)[2][0,1],lips(V)[2][0,2]])*[.8,1.4,1],axis=1)
    seamy=lips(V)[2][0,1];front=(z>c[2]+r*.0)|(de>r*1.12);eyel=(de<.0245)&front;lipl=(dl<.021)&(z>.116)
    ink=np.stack([np.exp(-(de/.022)**2),np.exp(-(dl/.02)**2)],1)
    hm=(V[T][:,:,1].mean(1)>1.33)&(np.abs(V[T][:,:,0]).max(1)<.2);hand=np.abs(V[T][:,:,0]).mean(1)>.42
    out=[simplify(V,NR,T[hm],eyel|lipl,HEAD,ink)]
    for m,nn in((hand,HAND),(~hm&~hand,None)):
        if m.any(): out.append(simplify(V,NR,T[m],np.zeros(len(V),bool),nn or max(int(m.sum()*.35),60),ink))
    Q=np.concatenate(out);u=np.unique(Q);ix_=-np.ones(len(V),int);ix_[u]=range(len(u));T2=ix_[Q];P=V[u];n=len(P)
    lift=lambda A:A[u];Nn=NR[u];WW=W[u];MP={q:d[u] for q,d in D.items()}
    print(k,'head tris',len(out[0]),'locked verts',int((eyel|lipl)[np.unique(T[hm])].sum()))
    # split the vertices along the back seam of the unwrap, flat swatch for hands and arms
    uv=unwrap(P);low=np.abs(P[:,0])>.25;uv[low]=SW['skin'];C=np.ones((n,4));Mx=np.tile([0,.15,0,.5],(n,1)).astype(float)
    ls=lift((np.isin(np.arange(len(V)),LIPQ)*1.)[:,None])[:,0]
    mz=V[LIPQ][:,2];mouth=(P[:,2]<.119)&(np.abs(P[:,1]-lips(V)[2][0,1])<.03)&(np.abs(P[:,0])<.034)&(P[:,2]>.04);mouth&=(np.einsum('ij,ij->i',Nn,P-[0,P[mouth][:,1].mean() if mouth.any() else 0,.08])<0.004)&(ls<.5)
    uv[mouth]=SW['mouth'];Mx[mouth]=[0,0,1,.5]
    Mx[:,1]=np.clip(Mx[:,1]+.75*sm(.069,.076,np.abs(P[:,0]))*(np.abs(P[:,0])<.12)*sm(1.5,1.53,P[:,1]),0,1);hnd=np.abs(P[:,0])>.42;Mx[hnd,1]=.45
    # soft occlusion under the chin and inside the ears and nostrils, redder finger ends
    ao=1-.30*sm(1.500,1.462,P[:,1])*sm(-.1,.75,-Nn[:,1])*(np.abs(P[:,0])<.1);C[:,:3]=ao[:,None]**np.array([.75,1.1,1.1])
    HD,TL=skeleton(V)
    tips=[BONES.index(f'{a}_03_{s}') for a in('thumb','index','middle','ring','pinky') for s in 'lr'];tw=WW[:,tips].sum(1);C[:,1:3]*=(1-.07*tw)[:,None]
    for b in tips: # nails: the back-of-hand side of the last phalanx tips
        dv=TL[b]-HD[b];ln=np.linalg.norm(dv);dv/=ln;s=(P-HD[b])@dv/ln;m=(WW[:,b]>.6)&(s>.42);up=np.array([np.sign(HD[b][0])*.55,.55,.35]);up-=up@dv*dv;up/=np.linalg.norm(up);m&=(Nn@up>.55);uv[m]=SW['nail'];C[m,:3]=1
    # a triangle is nail or skin, never a blend: blending would sweep across the swatches in between
    nl=np.all(np.isclose(uv,SW['nail']),1);nt=nl[T2].sum(1);dup=[];du=[]
    for ti in np.where((nt>0)&(nt<3))[0]:
        t=nt[ti]>=2
        for j in range(3):
            if nl[T2[ti,j]]!=t: dup.append(T2[ti,j]);du.append(SW['nail'] if t else SW['skin']);T2[ti,j]=len(P)+len(dup)-1
    if dup: P,Nn,WW,C,Mx=[np.concatenate([A,A[dup]]) for A in(P,Nn,WW,C,Mx)];MP={q:np.concatenate([d,d[dup]]) for q,d in MP.items()};uv=np.concatenate([uv,np.array(du)])
    seam=[];uvT=uv[T2];wide=np.ptp(uvT[:,:,0],axis=1)>.3;nv=len(P);P=list(P);ext=[]
    for ti in np.where(wide)[0]:
        for j in range(3):
            if uvT[ti,j,0]<.3: ext.append(T2[ti,j]);T2[ti,j]=nv+len(ext)-1
    e=np.array(ext,int);app=lambda A,B=None:np.concatenate([A,A[e] if B is None else B]);P=np.array(P);u2=uv[e]+[1,0];u2[:,0]=np.minimum(u2[:,0],1)
    P=app(P);Nn=app(Nn);WW=app(WW);C=app(C);Mx=app(Mx);uv=app(uv,u2);MP={q:app(d) for q,d in MP.items()}
    names=list(BONES)+['eye_l','eye_r'];WW=np.concatenate([WW,np.zeros((len(WW),2))],1)
    A=dict(P=[P],N=[Nn],UV=[uv],W=[WW],C=[C],M=[Mx],I=[T2]);mp={q:[d] for q,d in MP.items()};cnt=len(P)
    def add(p,nn,u,w,c_,m,t,mm={}):
        nonlocal cnt;p=np.asarray(p,float)
        for a,b in zip('P N UV C M'.split(),(p,nn,u,c_,m)):A[a].append(np.broadcast_to(np.asarray(b,float),(len(p),{'P':3,'N':3,'UV':2,'C':4,'M':4}[a])))
        A['W'].append(w);A['I'].append(np.asarray(t)+cnt);cnt+=len(p)
        for q in mp: mp[q].append(mm.get(q,np.zeros((len(p),3))))
    one=lambda b,n:np.eye(len(names))[[names.index(b)]*n]
    # upper teeth
    tt=TRI[TG=='helper-upper-teeth'];u=np.unique(tt);m=-np.ones(len(V),int);m[u]=range(len(u));add(V[u],normals(V,tt)[u],SW['white'],np.concatenate([W[u],np.zeros((len(u),2))],1),[.92,.9,.88,1],[0,0,1,.5],m[tt])
    IR=math.radians(27.5)
    for s,nme in((1,'l'),(-1,'r')):
        cc=c*[s,1,1];R=r*1.0;rg=7;sg=18;ps=[cc+[0,0,R]];us=[EYE[:2]];ns=[[0,0,1]];tr=[]
        for i in range(1,rg+1):
            a=math.radians(100)*(i/rg)**.9
            for j in range(sg):
                q=j/sg*2*math.pi;d=np.array([math.sin(a)*math.cos(q),math.sin(a)*math.sin(q),math.cos(a)]);ps.append(cc+d*R);ns.append(d);rr=math.sin(min(a,math.pi/2))/math.sin(IR)*EYE[2];us.append([EYE[0]+rr*math.cos(q),EYE[1]+rr*math.sin(q)])
        ix=lambda i,j:1+(i-1)*sg+j%sg
        for j in range(sg): tr.append([0,ix(1,j),ix(1,j+1)])
        for i in range(1,rg):
            for j in range(sg): tr+=[[ix(i,j),ix(i+1,j),ix(i+1,j+1)],[ix(i,j),ix(i+1,j+1),ix(i,j+1)]]
        add(ps,ns,us,one('eye_'+nme,len(ps)),1,[1,0,0,.5],tr)
        # lashes: tapered curved blades rooted on the measured lid edge
        l=L[nme];rs=np.random.default_rng(11);bd=D['blink_'+nme];cand=np.where((np.linalg.norm(bd,axis=1)>.0025)&(np.abs(V[:,2]-c[2])<.05))[0]
        for upper,cntl in((1,46),(0,15)):
            ee=l['up'] if upper else l['lo'];t=np.linspace(.10 if upper else .35,1.0,cntl)+rs.uniform(-.008,.008,cntl);t=np.clip(t,0,1)
            for q in t:
                X=np.interp(q,np.linspace(0,1,len(l['x'])),l['x']);Y=np.interp(X,l['x'],ee);z0=c[2]+math.sqrt(max(r*r-(X-c[0])**2-(Y-c[1])**2,0))+.0012;root=np.array([s*X,Y,z0])
                ln=((.0052+.0046*q**1.3) if upper else (.0024+.0012*q))*rs.uniform(.8,1.12);side=(q-.42)*1.25+rs.uniform(-.09,.09);d0=np.array([s*side*.7,-.10 if upper else -.55,1.]);d1=np.array([s*side,1.25 if upper else -1.0,.35]);d0/=np.linalg.norm(d0);d1/=np.linalg.norm(d1)
                p1=root+d0*ln*.45;p2=p1+(d0*.45+d1)*ln*.42;p3=p2+d1*ln*.36;wv=np.cross(d0,d1);wv/=np.linalg.norm(wv);ww=.00060 if upper else .00036
                pts=np.array([root-wv*ww,root+wv*ww,p1-wv*ww*.8,p1+wv*ww*.8,p2-wv*ww*.45,p2+wv*ww*.45,p3]);tr=[[0,1,3],[0,3,2],[2,3,6]];tr=tr+[x[::-1] for x in tr]
                mm={}
                for g_ in D:
                    j=cand[np.argsort(np.linalg.norm(V[cand]-root,axis=1))[:4]];dl_=D[g_][j].mean(0)*(0 if g_[:5]=='blink' and not upper else 1);de_=np.tile(dl_,(7,1))
                    if g_=='blink_'+nme and upper: off=pts-root;de_=de_+np.where(np.arange(7)[:,None]>1,off*[0,-1.55,.25],0)
                    mm[g_]=de_
                add(pts,[0,.3,.95],SW['white'],one('head',7),[.045,.03,.035,1],[0,0,1,.5],tr,mm)
    if k=='lidya': # a fine gold ring through the rim of her left nostril
        B=V[group('body')];m=(np.abs(B[:,1]-1.5245)<.005)&(B[:,2]>.125)&(B[:,0]>.008)&(B[:,0]<.02);q=B[m][np.argmax(B[m][:,0]+B[m][:,2]*.8)];C0=q+[-.0012,-.0022,-.0006];ax=np.array([.62,0,.78]);e1=np.array([.78,0,-.62]);e2=np.array([0,1.,0]);ps=[];ns=[];nu,nv=18,5
        for i in range(nu):
            for j in range(nv):
                a_=i/nu*2*math.pi;b_=j/nv*2*math.pi;d=e1*math.cos(a_)+e2*math.sin(a_);nn=d*math.cos(b_)+ax*math.sin(b_);ps.append(C0+d*.0036+nn*.00042);ns.append(nn)
        ix=lambda i,j:(i%nu)*nv+j%nv;tr=[t for i in range(nu) for j in range(nv) for t in([ix(i,j),ix(i,j+1),ix(i+1,j+1)],[ix(i,j),ix(i+1,j+1),ix(i+1,j)])];ps=np.array(ps);tr=np.array(tr)
        t0=ps[tr[0]];tr=tr if np.cross(t0[1]-t0[0],t0[2]-t0[0])@ns[tr[0][0]]>0 else tr[:,::-1];vi=np.where(np.all(np.isclose(V,q),1))[0][0]
        add(ps,np.array(ns),SW['white'],one('head',len(ps)),[1.,.72,.34,1],[0,0,0,.1],tr,{g_:np.tile(D[g_][vi],(len(ps),1)) for g_ in D})
    w=np.concatenate(A['W']);b4=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,b4,1);w4/=w4.sum(1,keepdims=True)
    o={a:np.concatenate(A[a]).astype(np.float32) for a in('P','N','UV','C','M')};o.update(I=np.concatenate(A['I']),BI=b4,BW=w4.astype(np.float32),bonenames=np.array(names),kind='skin',chains='[]',eyetile=np.array([EYE[0],EYE[1],EYE[2],EYE[3]]),
      newbones=json.dumps([dict(name='eye_'+n,parent='head',head=[float(v) for v in c*[s,1,1]]) for s,n in((1,'l'),(-1,'r'))]))
    for q in mp:o['MP_'+q]=np.concatenate(mp[q]).astype(np.float32)
    return o
if __name__=='__main__':
    full='--full' in sys.argv;ks=[a for a in sys.argv[1:] if a[0]!='-'] or KEYS;os.makedirs(OUT+'parts',exist_ok=True)
    for k in ks:
        o=build_part(k,full);np.savez(OUT+(f'full_{k}.npz' if full else f'parts/{k}_skin.npz'),**o);print(k,'verts',len(o['P']),'tris',len(o['I']),'finite',np.isfinite(o['P']).all())
