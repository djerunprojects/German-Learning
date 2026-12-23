"""Geometry, simulation, UV and baking helpers for the goddess costumes. Metres, Y up, +Z front, her left = +X.
Every garment starts from the body's own suit mesh, so a sparse matrix carries all vertex data (weights, fields) along."""
import os, json, numpy as np, scipy.sparse as sp, bpy, numba as nb
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from body import *
S=os.environ['S']; CA=S+'/ca/'; os.makedirs(CA+'sim',exist_ok=True)
D=np.load(S+'/g3/data/base_mina.npz'); BV=D['V'].astype(float); BW=D['W'].astype(float); HEAD=D['head']; TAIL=D['tail']; BN=[str(b) for b in D['bones']]
B={b:i for i,b in enumerate(BN)}
TI=np.array(group('helper-tights')); _m=np.full(len(BV),-1); _m[TI]=np.arange(len(TI)); TV=BV[TI]; TF=_m[np.array(faces('helper-tights'))]; TW=BW[TI]
BI=np.array(group('body')); _m2=np.full(len(BV),-1); _m2[BI]=np.arange(len(BI)); BF=_m2[np.array(faces('body'))]
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def _bridge(V):
    """tailoring form: fabric spans the chest, so the suit is filled out to its convex cross-section there and softened"""
    from scipy.spatial import ConvexHull
    V=V.copy(); y=V[:,1]; ok=(abs(V[:,0])<.15)&(V[:,2]>.0)&(y>1.06)&(y<1.33); w=np.interp(y,[1.09,1.15,1.27,1.32],[0,1,1,0]); O=V.copy()
    for i in np.where(ok&(w>0))[0]:
        k=(abs(y-y[i])<.010)&(abs(V[:,0])<.15); Q=O[k][:,[0,2]]; h=ConvexHull(Q); n=h.equations; d=V[i,[0,2]]-[0,.0]; r=np.linalg.norm(d); u=d/r; a=n[:,:2]@u; t=np.min(np.where(a>1e-6,-n[:,2]/np.maximum(a,1e-6),9)); V[i,[0,2]]+=u*max(0,t-r)*w[i]*.92
    e=np.concatenate([TF[:,[j,(j+1)%4]] for j in range(4)]); n=len(V); A=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)); A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A; m=(ok*w)[:,None]
    for _ in range(9): V+=(A@V-V)*m*.6
    b=(V[:,2]<.0)&(abs(V[:,0])<.10)&(y>.78)&(y<1.0); wb=np.interp(y,[.79,.83,.94,.99],[0,1,1,0]); O=V.copy()
    for i in np.where(b)[0]:
        k=(abs(y-y[i])<.010)&(abs(V[:,0])<.2); Q=O[k][:,[0,2]]; n=ConvexHull(Q).equations; u=np.array([0,-1.]); a=n[:,:2]@u; t=np.min(np.where(a>1e-6,-(n[:,:2]@O[i,[0,2]]+n[:,2])/np.maximum(a,1e-6),9)); V[i,2]-=max(0,t)*wb[i]*.8
    hp=np.interp(y,[.80,.86,1.04,1.10],[0,1,1,0])[:,None]*(abs(V[:,0])<.25)[:,None]
    for _ in range(5): V+=(A@V-V)*hp*.5
    V+=nrm(V*[1,0,1])*hp*.0015
    # the form must enclose the body everywhere: swell it softly where skin comes closer than 4 mm
    T4=np.concatenate([TF[:,[0,1,2]],TF[:,[0,2,3]]]); Y=BV[BI].copy(); e=np.concatenate([BF[:,[j,(j+1)%4]] for j in range(4)]); m=len(Y); K=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(m,m)); K=sp.diags(1/np.asarray(K.sum(1)).ravel())@K
    aw=BW[BI][:,[i for i,b in enumerate(BN) if b.startswith(('upperarm','lowerarm','hand','clavicle'))]].sum(1); tr=((Y[:,1]>.82)&(Y[:,1]<1.30)&(abs(Y[:,0])<.19)&(aw<.04)).astype(float); tr=(K@(K@tr))[:,None] # the covered trunk only has to clear a softened body (its skin is never drawn)
    for _ in range(110): Y+=(K@Y-Y)*tr*.6
    c=Y[(tr[:,0]>.98)]
    for r in range(14):
        t=BVHTree.FromPolygons(V.tolist(),T4.tolist()); g=np.zeros(len(V)); N=np.zeros_like(V); a=V[T4]; nn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); [np.add.at(N,T4[:,j],nn) for j in range(3)]; N=nrm(N); worst=0
        for p in c:
            h,m,_,d=t.find_nearest(Vector(p),.03)
            if h is None: continue
            q=(Vector(p)-h).dot(m)+.004
            if q>0 and m.dot(Vector(p)-h)>-.03: worst=max(worst,q); g=np.maximum(g,q*np.exp(-((V-p)**2).sum(1)/(2*.020**2)))
        if worst<.0005: break
        V+=N*g[:,None]
    return V
toB=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1); fromB=lambda p:np.stack([p[...,0],p[...,2],-p[...,1]],-1)
TV0=TV; _fn=CA+'form.npy'
if os.path.exists(_fn): TV=np.load(_fn)
else: TV=_bridge(TV); np.save(_fn,TV)
def tri(Q): # quads -> triangles along the shorter... consistent diagonal
    Q=np.asarray(Q); return Q if Q.shape[1]==3 else np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def tri_short(Q,P):
    d=np.linalg.norm(P[Q[:,0]]-P[Q[:,2]],axis=1)<=np.linalg.norm(P[Q[:,1]]-P[Q[:,3]],axis=1)
    return np.concatenate([Q[d][:,[0,1,2]],Q[d][:,[0,2,3]],Q[~d][:,[0,1,3]],Q[~d][:,[1,2,3]]])
def vnormals(P,F):
    n=np.zeros_like(P); a=P[F]; c=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])
    for i in range(3):
        e1=nrm(a[:,(i+1)%3]-a[:,i]); e2=nrm(a[:,(i+2)%3]-a[:,i]); w=np.arccos(np.clip((e1*e2).sum(1),-1,1)); np.add.at(n,F[:,i],nrm(c)*w[:,None])
    return nrm(n)
def edges(F):
    F=np.asarray(F); k=F.shape[1]; e=np.concatenate([F[:,[i,(i+1)%k]] for i in range(k)]); return e
def uedges(F):
    e=np.sort(edges(F),1); u,c=np.unique(e,axis=0,return_counts=True); return u,c
def catmull(n,Q):
    """One Catmull-Clark step: returns matrix (new x old) and quads."""
    m=len(Q); E=np.sort(edges(Q),1); u,inv,c=np.unique(E,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel(); ne=len(u)
    Fm=sp.csr_matrix((np.full(4*m,.25),(np.repeat(np.arange(m),4),Q.ravel())),(m,n))
    Em=sp.csr_matrix((np.full(2*ne,.5),(np.repeat(np.arange(ne),2),u.ravel())),(ne,n)); bd=c==1
    fi=np.tile(np.arange(m),4); EF=sp.csr_matrix((np.ones(4*m),(inv,fi)),(ne,m)); EF=sp.diags(1/c)@EF
    En=sp.diags(np.where(bd,1.,.5))@Em+sp.diags(np.where(bd,0.,.5))@EF@Fm
    # vertices
    val=np.bincount(u.ravel(),minlength=n); vb=np.zeros(n,bool); vb[u[bd].ravel()]=True
    VF=sp.csr_matrix((np.ones(4*m),(Q.ravel(),np.repeat(np.arange(m),4))),(n,m)); nf=np.maximum(np.asarray(VF.sum(1)).ravel(),1); VE=sp.csr_matrix((np.ones(2*ne),(u.ravel(),np.repeat(np.arange(ne),2))),(n,ne))
    v=np.maximum(val,1.); I=sp.identity(n,format='csr')
    inn=sp.diags(1/v/nf)@VF@Fm+sp.diags(2/v/v)@VE@Em+sp.diags((v-3)/v)@I
    VB=VE@sp.diags(bd.astype(float)); bn=np.maximum(np.asarray(VB.sum(1)).ravel(),1); bnd=.5*I+.5*sp.diags(1/bn)@VB@Em
    Vn=sp.diags((~vb).astype(float))@inn+sp.diags(vb.astype(float))@bnd
    M=sp.vstack([Vn,En,Fm]).tocsr(); a=n+inv.reshape(4,m); f=n+ne+np.arange(m)
    Qn=np.concatenate([np.stack([Q[:,i],a[i],f,a[(i-1)%4]],1) for i in range(4)]); return M,Qn
class Mesh:
    """Triangles F over vertices M@base. fields live on base vertices or on the mesh's own vertices (self.f)."""
    def __init__(s,base,Q,levels=2):
        n=len(base); M=sp.identity(n,format='csr')
        for _ in range(levels): m,Q=catmull(M.shape[0],Q); M=(m@M).tocsr()
        s.M=M; s.P=M@base; s.F=tri_short(Q,s.P); s.f={}; s.seams=set(); s.compact()
    def compact(s):
        u,inv=np.unique(s.F,return_inverse=True)
        if len(u)<s.M.shape[0]:
            mp=np.full(s.M.shape[0],-1); mp[u]=np.arange(len(u)); s.M=s.M[u]; s.P=s.P[u]; s.F=mp[s.F]; s.f={k:v[u] for k,v in s.f.items()}
            for q in('X','pin'):
                if hasattr(s,q) and len(getattr(s,q))==len(mp): setattr(s,q,getattr(s,q)[u])
            s.seams={(mp[a],mp[b]) for a,b in s.seams if mp[a]>=0 and mp[b]>=0}
    def split(s,g,keep=False,seam=None,snap=.22):
        """Insert vertices along g=0. keep=True drops g<0. seam: None or function(P)->mask choosing which cut edges are UV seams."""
        g=np.array(g,float); u,_=uedges(s.F); a,b=u[:,0],u[:,1]; x=g[a]*g[b]<0
        t=np.where(x,g[a]/np.where(x,g[a]-g[b],1),0)
        # snap vertices that lie close to the line on to it
        best={}
        for i in np.where(x&((t<snap)|(t>1-snap)))[0]:
            v,o,d=(a[i],b[i],t[i]) if t[i]<.5 else (b[i],a[i],1-t[i])
            if v not in best or d<best[v][1]: best[v]=(o,d)
        if best:
            vs=np.array(list(best)); os_=np.array([best[v][0] for v in vs]); ds=np.array([best[v][1] for v in vs]); n=len(g)
            D1=np.ones(n); D1[vs]=1-ds; T=(sp.diags(D1)+sp.csr_matrix((ds,(vs,os_)),(n,n))).tocsr()
            s.M=(T@s.M).tocsr(); s.P=T@s.P; s.f={k:T@v for k,v in s.f.items()}; g[vs]=0
        x=g[a]*g[b]<0; ci=np.where(x)[0]; t=g[a[ci]]/(g[a[ci]]-g[b[ci]]); n=len(g); k=len(ci)
        T=sp.vstack([sp.identity(n),sp.csr_matrix((np.concatenate([1-t,t]),(np.tile(np.arange(k),2),np.concatenate([a[ci],b[ci]]))),(k,n))]).tocsr()
        s.M=(T@s.M).tocsr(); s.P=T@s.P; s.f={q:T@v for q,v in s.f.items()}; g=np.concatenate([g,np.zeros(k)])
        mid={(int(a[c]),int(b[c])):n+i for i,c in enumerate(ci)}; m=lambda p,q:mid.get((min(p,q),max(p,q)))
        out=[]; sg=np.sign(g).astype(int); cr=np.array([ (sg[s.F]>0).any(1)&(sg[s.F]<0).any(1)])[0]; out.append(s.F[~cr])
        new=[]
        for f in s.F[cr]:
            f=[int(q) for q in f]
            for r in range(3):
                p,q,w=f[r],f[(r+1)%3],f[(r+2)%3]
                if sg[p]==0 and sg[q]*sg[w]<0: h=m(q,w); new+=[[p,q,h],[p,h,w]]; break
                if sg[p]!=0 and sg[q]*sg[p]<0 and sg[w]*sg[p]<0: h1,h2=m(p,q),m(p,w); new+=[[p,h1,h2],[h1,q,w],[h1,w,h2]]; break
        if new: out.append(np.array(new))
        F=np.concatenate(out)
        ns=set()
        for p,q in s.seams:
            h=m(p,q)
            if h is None: ns.add((p,q))
            else: ns|={(min(p,h),max(p,h)),(min(h,q),max(h,q))}
        s.seams=ns
        if keep: F=F[(g[F]>=-1e-12).all(1)&(g[F].max(1)>1e-12)]
        s.F=F
        if seam is not None:
            e,_=uedges(F); z=(g[e]==0).all(1); z&=seam(s.P[e].mean(1)); s.seams|={(int(p),int(q)) for p,q in e[z]}
        s.compact(); return s
    def drop(s,mask): s.F=s.F[~mask]; s.compact(); return s
    @property
    def boundary(s): e,c=uedges(s.F); b=np.zeros(len(s.P),bool); b[e[c==1].ravel()]=True; return b
    def lap(s):
        e,_=uedges(s.F); n=len(s.P); A=sp.csr_matrix((np.ones(2*len(e)),(np.concatenate([e[:,0],e[:,1]]),np.concatenate([e[:,1],e[:,0]]))),(n,n)); return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def smooth(P,A,it,w=.5,mask=1.):
    m=np.broadcast_to(mask,(len(P),)).reshape((-1,)+(1,)*(P.ndim-1))*w
    for _ in range(it): P=P+(A@P-P)*m
    return P
# --- limb coordinates on the suit -----------------------------------------------------------
def poly_project(P,pts):
    """nearest point on polyline: arclength s, foot point, tangent"""
    best=np.full(len(P),1e9); S0=np.zeros(len(P)); Q=np.zeros_like(P); T=np.zeros_like(P); L=0
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]; d=b-a; l=np.linalg.norm(d); d=d/l; t=(P-a)@d; tc=np.clip(t,0 if i else -1e9,l if i<len(pts)-2 else 1e9); q=a+tc[:,None]*d; r=np.linalg.norm(P-q,axis=1); k=r<best
        best[k]=r[k]; S0[k]=L+tc[k]; Q[k]=q[k]; T[k]=d; L+=l
    return S0,Q,T
def spline(pts,n):
    from scipy.interpolate import CubicSpline
    pts=np.array(pts,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; return CubicSpline(t,pts)(np.linspace(0,t[-1],n))
def limb(P,side):
    """arm and leg coordinates for points on her left (side=1) or right"""
    x='l' if side>0 else 'r'; a=spline([HEAD[B['upperarm_'+x]],HEAD[B['lowerarm_'+x]],HEAD[B['hand_'+x]]],24); l=spline([HEAD[B['thigh_'+x]],HEAD[B['calf_'+x]],HEAD[B['foot_'+x]]-[0,.06,0]],24)
    return poly_project(P,a),poly_project(P,l)
def weights_of(W,names): return W[:,[i for i,b in enumerate(BN) if any(b.startswith(n) for n in names)]].sum(1)
ip=lambda x,xs,ys:np.interp(x,xs,ys)
# --- blender -------------------------------------------------------------------------------
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def bmesh_obj(name,P,F,uv=None):
    me=bpy.data.meshes.new(name); me.from_pydata(toB(P).tolist(),[],np.asarray(F).tolist()); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    if uv is not None: l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',np.asarray(uv,np.float32).reshape(-1))
    return o
def getP(me): a=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',a); return fromB(a.reshape(-1,3))
def simulate(P,F,rest,pin,colliders,frames=40,mass=.25,tension=20,bend=.4,shear=8,damp=6,gravity=1.,dist=.003,quality=7,pinstiff=1.,selfc=False,pressure=0,shrink=0,friction=8,air=1.,wind=None):
    sc=reset(); sc.frame_start=1; sc.frame_end=frames; sc.gravity=(0,0,-9.81*gravity)
    for i,(cp,cf,th) in enumerate(colliders):
        c=bmesh_obj('col%d'%i,cp,cf); c.modifiers.new('c','COLLISION'); k=c.collision; k.thickness_outer=th; k.thickness_inner=.02; k.cloth_friction=friction; k.damping=.5; k.use_culling=True; k.use_normal=False
    o=bmesh_obj('cloth',P,F); o.shape_key_add(name='Basis'); r=o.shape_key_add(name='rest'); r.data.foreach_set('co',toB(rest).ravel()); r.value=0
    vg=o.vertex_groups.new(name='pin'); q=np.round(pin,2)
    for w in np.unique(q):
        if w>0: vg.add(np.where(q==w)[0].tolist(),float(w),'REPLACE')
    m=o.modifiers.new('cloth','CLOTH'); s=m.settings; s.quality=quality; s.mass=mass; s.tension_stiffness=s.compression_stiffness=tension; s.shear_stiffness=shear; s.bending_stiffness=bend; s.tension_damping=s.compression_damping=damp; s.shear_damping=damp; s.bending_damping=.5; s.air_damping=air
    s.vertex_group_mass='pin'; s.pin_stiffness=pinstiff; s.rest_shape_key=r; s.shrink_min=shrink
    if pressure: s.use_pressure=True; s.uniform_pressure_force=pressure
    c=m.collision_settings; c.distance_min=dist; c.collision_quality=3; c.use_self_collision=selfc; c.self_distance_min=dist
    m.point_cache.frame_start=1; m.point_cache.frame_end=frames
    if wind:
        e=bpy.data.objects.new('w',None); sc.collection.objects.link(e); bpy.context.view_layer.objects.active=e
    for f in range(1,frames+1): sc.frame_set(f)
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); out=getP(ev.data); assert np.isfinite(out).all(); return out
def unwrap(P,F,seams,iters=0):
    reset(); o=bmesh_obj('u',P,F); me=o.data; ek={tuple(sorted(e.vertices)):e for e in me.edges}
    for a,b in seams:
        e=ek.get((min(a,b),max(a,b)))
        if e: e.use_seam=True
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=0,fill_holes=False); bpy.ops.object.mode_set(mode='OBJECT')
    uv=np.empty(len(me.loops)*2,np.float32); me.uv_layers.active.data.foreach_get('uv',uv); return uv.reshape(-1,3,2).astype(float)
def islands(F,uv):
    """component id per triangle, connected through shared (vertex,uv)"""
    from scipy.sparse.csgraph import connected_components
    k=np.concatenate([F.reshape(-1,1),np.round(uv.reshape(-1,2)*1e5)],1); _,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.reshape(-1,3); n=inv.max()+1
    A=sp.csr_matrix((np.ones(2*len(F)),(np.r_[inv[:,0],inv[:,0]],np.r_[inv[:,1],inv[:,2]])),(n,n)); _,l=connected_components(A,False); return l[inv[:,0]]
def metric_uv(P,F,uv,up=None):
    """scale every island to metres and turn it so that +v is up on the garment (or +x when flat)"""
    isl=islands(F,uv); uv=uv.copy()
    for i in range(isl.max()+1):
        k=isl==i; a=P[F[k]]; q=uv[k]; A3=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1).sum(); d1,d2=q[:,1]-q[:,0],q[:,2]-q[:,0]; det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; A2=abs(det).sum()
        q=q*np.sqrt(A3/A2)
        if det.sum()<0: q[...,0]*=-1
        c=q.reshape(-1,2); h=(P[:,1] if up is None else up)[F[k]].ravel(); X=np.c_[c-c.mean(0),np.ones(len(c))]; g=np.linalg.lstsq(X,h-h.mean(),rcond=None)[0][:2]; an=np.arctan2(g[0],g[1]); R=np.array([[np.cos(an),-np.sin(an)],[np.sin(an),np.cos(an)]]); q=(c-c.mean(0))@R.T
        uv[k]=(q-q.min(0)).reshape(-1,3,2)
    return uv,isl
def decimate(P,F,uv,ntri,density=None,fac=1.):
    reset(); o=bmesh_obj('d',P,F,uv); m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,ntri/len(F)); m.use_collapse_triangulate=True
    if density is not None:
        vg=o.vertex_groups.new(name='w'); q=np.round(density,2)
        for w in np.unique(q): vg.add(np.where(q==w)[0].tolist(),float(w),'REPLACE')
        m.vertex_group='w'; m.vertex_group_factor=fac
    me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); f=np.empty(len(me.polygons)*3,int); me.polygons.foreach_get('vertices',f); u=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get('uv',u)
    return getP(me),f.reshape(-1,3),u.reshape(-1,3,2).astype(float)
def nearest(P,F,Q):
    """sparse matrix: barycentric of nearest surface points on (P,F) for the query points"""
    t=BVHTree.FromPolygons(P.tolist(),F.tolist()); r=[t.find_nearest(Vector(q)) for q in Q]; fi=np.array([x[2] for x in r]); h=np.array([x[0] for x in r]); a=P[F[fi]]
    return sp.csr_matrix((bary(a,h).ravel(),(np.repeat(np.arange(len(Q)),3),F[fi].ravel())),(len(Q),len(P))),fi,h
def bary(a,h):
    v0,v1,v2=a[:,1]-a[:,0],a[:,2]-a[:,0],h-a[:,0]; d00,d01,d11,d20,d21=[(x*y).sum(1) for x,y in((v0,v0),(v0,v1),(v1,v1),(v2,v0),(v2,v1))]; dn=np.maximum(d00*d11-d01*d01,1e-18); v=np.clip((d11*d20-d01*d21)/dn,0,1); w=np.clip((d00*d21-d01*d20)/dn,0,1-v); return np.stack([1-v-w,v,w],1)
def occlusion(P,N,sets,dist=.12,n=40,seed=1):
    r=np.random.default_rng(seed); d=nrm(r.normal(size=(n,3))); ts=[BVHTree.FromPolygons(p.tolist(),f.tolist()) for p,f in sets]; o=np.zeros(len(P))
    for i in range(len(P)):
        k=nrm(d+N[i]*1.02); p=Vector(P[i]+N[i]*.004); s=0
        for v in k:
            for t in ts:
                h=t.ray_cast(p,Vector(v),dist)
                if h[0] is not None: s+=1-h[3]/dist; break
        o[i]=s/n
    return o
# --- raster --------------------------------------------------------------------------------
@nb.njit(cache=True)
def raster(uv,n):
    """uv (m,3,2) in 0..1, v up. Returns triangle id (row 0 = v 0) and two barycentrics."""
    I=np.full((n,n),-1,np.int32); A=np.zeros((n,n),np.float32); C=np.zeros((n,n),np.float32)
    for t in range(len(uv)):
        x0,y0=uv[t,0,0]*n-.5,uv[t,0,1]*n-.5; x1,y1=uv[t,1,0]*n-.5,uv[t,1,1]*n-.5; x2,y2=uv[t,2,0]*n-.5,uv[t,2,1]*n-.5
        d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-12: continue
        for y in range(max(0,int(np.ceil(min(y0,y1,y2)))),min(n-1,int(np.floor(max(y0,y1,y2))))+1):
            for x in range(max(0,int(np.ceil(min(x0,x1,x2)))),min(n-1,int(np.floor(max(x0,x1,x2))))+1):
                b=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d; c=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d
                if b>=-1e-6 and c>=-1e-6 and b+c<=1+1e-6: I[y,x]=t; A[y,x]=b; C[y,x]=c
    return I,A,C
def interp(img,F,attr):
    I,A,C=img; k=I>=0; f=F[I[k]]; b,c=A[k],C[k]; a=np.asarray(attr); sh=(-1,)+(1,)*(a.ndim-1); return a[f[:,0]]*(1-b-c).reshape(sh)+a[f[:,1]]*b.reshape(sh)+a[f[:,2]]*c.reshape(sh)
def fill(img,mask):
    """nearest-value fill outside the mask (edge padding)"""
    from scipy.ndimage import distance_transform_edt
    i=distance_transform_edt(~mask,return_distances=False,return_indices=True); return img[i[0],i[1]]
cr2=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
def pack(isl,scales,n=256,pad=1):
    """isl: list of (k,3,2) metric triangles; scales: per-island density. Returns per-island (R,scale,offset) filling 0..1."""
    from scipy.signal import fftconvolve
    A=sum((abs(cr2(u[:,1]-u[:,0],u[:,2]-u[:,0])).sum()/2)*s*s for u,s in zip(isl,scales)); lo,hi=.3/np.sqrt(A),1.05/np.sqrt(A); best=None
    R=[np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]) for a in(0,np.pi/2,np.pi,-np.pi/2)]
    order=np.argsort([-max(np.ptp(u.reshape(-1,2),axis=0)*s) for u,s in zip(isl,scales)])
    def attempt(g):
        occ=np.zeros((n,n)); res=[None]*len(isl)
        for i in order:
            cand=[]
            for r in R:
                q=isl[i]@r.T*(scales[i]*g); mn=q.reshape(-1,2).min(0); q=q-mn; w,h=np.ceil(q.reshape(-1,2).max(0)*n).astype(int)+2*pad+1
                if w>=n or h>=n: continue
                m=raster(q+(pad+.5)/n,n)[0][:h,:w]>=0
                from scipy.ndimage import binary_dilation
                m=binary_dilation(m,np.ones((3,3)),iterations=pad); c=fftconvolve(occ,m[::-1,::-1].astype(float),mode='valid'); ok=np.argwhere(c<.5)
                if len(ok): j=np.argmin(ok[:,0]*1.0+ok[:,1]*.35+ (ok[:,0]+h)*.6); cand.append((ok[j,0]*1.6+ok[j,1]*.35+h*.6,ok[j],m,r,mn))
            if not cand: return None
            _,(y,x),m,r,mn=min(cand,key=lambda c:c[0]); occ[y:y+m.shape[0],x:x+m.shape[1]]+=m; res[i]=(r,scales[i]*g,np.array([x+pad+.5,y+pad+.5])/n-mn)
        return res
    for _ in range(9):
        g=(lo+hi)/2; r=attempt(g)
        if r: best=r;lo=g
        else: hi=g
    return best,lo

def thin_edges(P,F,U,tol=.0007,maxlen=.034,seamtol=.0012,seamlen=.045):
    """collapse surplus vertices along open edges and UV seams, keeping both lines and their texture coordinates exact"""
    F=[list(map(int,f)) for f in F]; U=[u.copy() for u in U]; alive=[True]*len(F); inc={}
    for i,f in enumerate(F):
        for v in f: inc.setdefault(v,set()).add(i)
    key=lambda i,v:tuple(np.round(U[i][F[i].index(v)],5))
    def feature(v): # neighbours joined by an open edge or a seam, and whether v lies on an open edge
        c={}
        for i in inc[v]:
            for w in F[i]:
                if w!=v: c.setdefault(w,[]).append(i)
        o=[w for w,k in c.items() if len(k)==1]; q=[w for w,k in c.items() if len(k)==2 and (key(k[0],v)!=key(k[1],v) or key(k[0],w)!=key(k[1],w))]; return o,q
    fn=lambda a,b,c:np.cross(P[b]-P[a],P[c]-P[a]); fA=np.array(F); e,c=uedges(fA); uk=np.concatenate([fA.reshape(-1,1),np.round(np.array(U).reshape(-1,2)*1e5)],1).astype(int); uq=np.unique(uk,axis=0); B0=set(np.unique(e[c==1]).tolist())|set(np.where(np.bincount(uq[:,0])>1)[0].tolist())
    for rnd in range(9):
        cand=[]
        for v in B0:
            if not inc.get(v): continue
            o,q=feature(v); n=o if o else q
            if len(n)!=2 or (o and q): continue
            uv={key(i,v) for i in inc[v]}
            if len(uv)!=(1 if o else 2): continue
            a,b=P[n[0]],P[n[1]]; L=np.linalg.norm(b-a); t=np.clip((P[v]-a)@(b-a)/max(L*L,1e-12),0,1); d=np.linalg.norm(P[v]-a-t*(b-a)); T,ML=(tol,maxlen) if o else (seamtol,seamlen)
            if d<T*(1+1.5*(L<.016)) and L<ML: cand.append((d+L*.02,v,n))
        cand.sort(key=lambda c:c[:2]); touched=set(); k=0
        for _,v,n in cand:
            if v in touched: continue
            for u in sorted(n,key=lambda w:np.linalg.norm(P[w]-P[v])):
                sh=[i for i in inc[v] if u in F[i]]; mp={key(i,v):U[i][F[i].index(u)].copy() for i in sh}
                if len(mp)!=len(sh): continue
                nu={w for i in inc[u] for w in F[i]}; nv={w for i in inc[v] for w in F[i]}
                if len((nu&nv)-{u,v})!=len(sh): continue
                rest=[i for i in inc[v] if i not in sh]; good=True; new=[]
                for i in rest:
                    o=F[i]; m=[u if w==v else w for w in o]; a,b=fn(*o),fn(*m); su=mp.get(key(i,v))
                    if su is None or a@b<=.35*np.linalg.norm(a)*np.linalg.norm(b) or np.linalg.norm(b)<1e-7: good=False;break
                    q=U[i].copy(); q0=cr2(q[1]-q[0],q[2]-q[0]); q[o.index(v)]=su; q1=cr2(q[1]-q[0],q[2]-q[0])
                    if q0*q1<=0: good=False;break
                    new.append((i,m,q))
                if not good: continue
                for i,m,q in new: F[i]=m; U[i]=q; inc[u].add(i)
                for i in sh:
                    alive[i]=False
                    for w in F[i]: inc[w].discard(i)
                inc[v]=set(); touched|=nu|nv; k+=1; break
        if not k: break
    F=np.array([f for f,a in zip(F,alive) if a]); U=np.array([u for u,a in zip(U,alive) if a]); u,inv=np.unique(F,return_inverse=True); return P[u],inv.reshape(-1,3),U

def lowpoly(P,F,uv,ntri):
    """decimate the inside of every panel, then thin its outline; aims at ntri triangles"""
    k=np.unique(np.concatenate([F.reshape(-1,1),np.round(uv.reshape(-1,2)*1e5)],1).astype(int),axis=0); seam=np.bincount(k[:,0],minlength=len(P))>1; d=1.-seam; want=ntri+(2*seam.sum()*.75 if seam.any() else 0); best=None
    for _ in range(4):
        r=thin_edges(*decimate(P,F,uv,int(want),d)); e=len(r[1])-ntri; best=r
        if abs(e)<.03*ntri: break
        want=max(want-e,100)
    return best
