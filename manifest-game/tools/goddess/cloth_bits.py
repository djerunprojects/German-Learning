"""Hardware: chains, charms, belts, zips, laces, fringe, buttons. Pieces are returned as dicts of low-poly geometry."""
import sys
from cloth_shoes import *
def frame(n,up=(0,1,0)):
    n=nrm(np.asarray(n,float)); r=np.cross(up,n); r=nrm(r) if np.linalg.norm(r)>1e-4 else np.array([1.,0,0]); return r,np.cross(n,r),n
class Bits:
    """collects small rigid pieces sharing one finish. finish: silver gold gloss matte (texture swatch)"""
    def __init__(s): s.p=[]
    def add(s,P,F,finish='silver',col=(1,1,1),emit=0.,sheen=0.,at=None,bone=None,soft=False,rough=.5):
        """at: point whose skin weight the whole piece takes; bone: name to follow rigidly; soft: weights per vertex"""
        P=np.asarray(P,float); s.p.append(dict(P=P,F=np.asarray(F),fin=finish,col=np.broadcast_to(np.asarray(col,float),(len(P),3)).copy(),emit=np.broadcast_to(emit,(len(P),)).copy(),sheen=sheen,at=P.mean(0) if at is None else np.asarray(at,float),bone=bone,soft=soft,rough=rough,src='/'.join(sys._getframe(i).f_code.co_name for i in(1,2)))); return s
    def tris(s): return sum(len(q['F']) for q in s.p)
    def mirror(s,k0): # copy pieces from index k0 to the other side
        for q in s.p[k0:]:
            r=dict(q); r['P']=q['P']*[-1,1,1]; r['F']=q['F'][:,::-1]; r['at']=q['at']*[-1,1,1]; r['bone']=[(b[:-2]+'_r',w) if b.endswith('_l') else (b,w) for b,w in q['bone']] if isinstance(q['bone'],list) else (q['bone'][:-2]+'_r' if q['bone'] and q['bone'].endswith('_l') else q['bone']); s.p.append(r)
def torus(c,n,R,r,a=10,b=4,up=(0,1,0),sx=1.,sy=1.):
    x,y,z=frame(n,up); t=np.arange(a)*2*np.pi/a; p=np.arange(b)*2*np.pi/b+np.pi/b; e=np.cos(t)[:,None]*x*sx+np.sin(t)[:,None]*y*sy; o=nrm(np.cos(t)[:,None]*x/sx+np.sin(t)[:,None]*y/sy)
    P=np.asarray(c)+R*e[:,None]+r*(np.cos(p)[None,:,None]*o[:,None]+np.sin(p)[None,:,None]*z); i=np.arange(a*b).reshape(a,b); j=np.roll(i,-1,0); k=np.roll(i,-1,1); l=np.roll(j,-1,1)
    return P.reshape(-1,3),np.concatenate([np.stack([i,j,l],-1).reshape(-1,3),np.stack([i,l,k],-1).reshape(-1,3)])
def sphere(c,r,a=6,b=4,sq=(1,1,1)):
    P=[[0,1,0]]; 
    for i in range(1,b):
        for j in range(a): t=np.pi*i/b; p=2*np.pi*(j+.5*(i%2))/a; P.append([np.sin(t)*np.sin(p),np.cos(t),np.sin(t)*np.cos(p)])
    P.append([0,-1,0]); F=[[0,1+j,1+(j+1)%a] for j in range(a)]
    for i in range(b-2):
        for j in range(a): q=1+i*a; F+=[[q+j,q+a+j,q+a+(j+1)%a],[q+j,q+a+(j+1)%a,q+(j+1)%a]]
    q=1+(b-2)*a; F+=[[q+j,len(P)-1,q+(j+1)%a] for j in range(a)]; return np.array(P)*r*np.array(sq)+np.asarray(c),np.array(F)
def cone(c,n,r,h,a=7):
    x,y,z=frame(n); t=np.arange(a)*2*np.pi/a; P=np.concatenate([np.asarray(c)+r*(np.cos(t)[:,None]*x+np.sin(t)[:,None]*y),np.asarray(c)+r*.72*(np.cos(t)[:,None]*x+np.sin(t)[:,None]*y)+z*h*.18,[np.asarray(c)+z*h]])
    F=[]; 
    for i in range(a): j=(i+1)%a; F+=[[i,j,a+j],[i,a+j,a+i],[a+i,a+j,2*a]]
    return P,np.array(F)
HEART=np.array([(0,-1),(.55,-.45),(.95,.1),(.92,.55),(.6,.82),(.25,.75),(0,.48),(-.25,.75),(-.6,.82),(-.92,.55),(-.95,.1),(-.55,-.45)])
BOLT=np.array([(-.15,1),(.45,1),(.15,.28),(.55,.28),(-.35,-1),(-.05,-.1),(-.5,-.1)])[::-1]
def star(k=5,r=.42): a=np.pi/2+np.arange(2*k)*np.pi/k; q=np.where(np.arange(2*k)%2,r,1); return np.stack([q*np.cos(a),q*np.sin(a)],1)
def crescent(n=9): a=np.linspace(np.radians(50),np.radians(310),n); o=np.stack([np.cos(a),np.sin(a)],1); b=np.linspace(np.radians(300),np.radians(60),n-2); i=np.stack([.36+.80*np.cos(b),.80*np.sin(b)],1); return np.r_[o,i]
FLAKE=lambda:None
def charm(poly,c,n,size,thick,bevel=.72,up=(0,1,0),dome=1.35,back=True):
    """bevelled solid from a 2D outline (counter-clockwise), star-shaped about its centroid"""
    x,y,z=frame(n,up); q=np.asarray(poly,float); 
    if (q[:,0]*np.roll(q[:,1],-1)-np.roll(q[:,0],-1)*q[:,1]).sum()<0: q=q[::-1]
    m=len(q); cen=q.mean(0); g=lambda u,h:np.asarray(c)+size*(u[:,:1]*x+u[:,1:]*y)+h*z
    P=[g(q,-thick/2),g(q,thick/2*.4),g(cen+(q-cen)*bevel,thick/2*dome)]; F=[]
    for k in(0,1):
        for i in range(m): j=(i+1)%m; a=k*m; F+=[[a+i,a+j,a+m+j],[a+i,a+m+j,a+m+i]]
    P=np.concatenate(P); F+=[[2*m+a,2*m+b,2*m+d] for a,b,d in ear(cen+(q-cen)*bevel)]
    if back: F+=[[a,d,b] for a,b,d in ear(q)]
    return P,np.array(F)
def ear(q):
    I=list(range(len(q))); T=[]; cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    while len(I)>3:
        for k in range(len(I)):
            a,b,c=I[k-1],I[k],I[(k+1)%len(I)]
            if cr(q[a],q[b],q[c])<=1e-9: continue
            if any(cr(q[a],q[b],q[p])>=0 and cr(q[b],q[c],q[p])>=0 and cr(q[c],q[a],q[p])>=0 for p in I if p not in(a,b,c)): continue
            T.append((a,b,c)); I.pop(k); break
        else: break
    T.append(tuple(I[:3])); return T
def tube(C,r,b=5,closed=False,normals=None,caps=True):
    C=np.asarray(C,float); n=len(C); t=nrm(np.roll(C,-1,0)-np.roll(C,1,0)) if closed else nrm(np.gradient(C,axis=0)); u=np.asarray(normals,float) if normals is not None else np.tile([0.,0,1],(n,1)); 
    u=nrm(u-t*(u*t).sum(1,keepdims=True)+1e-9); v=np.cross(t,u); r=np.broadcast_to(r,(n,)); a=np.arange(b)*2*np.pi/b; rows=C[:,None]+r[:,None,None]*(np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*v[:,None]); i=np.arange(n*b).reshape(n,b); j=np.roll(i,-1,1)
    A,B_=(i,np.roll(i,-1,0)) if closed else (i[:-1],i[1:]); J,JB=(j,np.roll(j,-1,0)) if closed else (j[:-1],j[1:]); F=np.concatenate([np.stack([A,J,JB],-1).reshape(-1,3),np.stack([A,JB,B_],-1).reshape(-1,3)])
    if caps and not closed: F=np.concatenate([F,[[0,k+1,k] for k in range(1,b-1)],[[(n-1)*b,(n-1)*b+k,(n-1)*b+k+1] for k in range(1,b-1)]])
    return rows.reshape(-1,3),F
def resample(C,pitch,closed=False,normals=None):
    C=np.asarray(C,float); Q=np.r_[C,C[:1]] if closed else C; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; n=max(2,int(round(d[-1]/pitch))); t=np.linspace(0,d[-1],n+1)[:n] if closed else np.linspace(0,d[-1],n+1); f=lambda a:np.stack([np.interp(t,d,a[:,i]) for i in range(3)],1)
    return f(Q) if normals is None else (f(Q),nrm(f(np.r_[normals,normals[:1]] if closed else normals)))
def chain(B_,C,normals,L=.012,wd=.0042,r=.0014,a=8,b=3,finish='silver',col=(1,1,1),closed=False,bones=None,emit=0,flat=.35,plain=None,bars=True):
    """interlocked links along a curve; bones(i,point)->bone for swinging chains"""
    P,N=resample(C,L*.74,closed,normals); T=nrm(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else nrm(np.gradient(P,axis=0))
    pl=np.array([bool(plain and plain(p)) for p in P])
    if pl.any() and closed: # links nobody sees (nape, under hair) become a thin cord
        r0=np.roll(np.arange(len(P)),-int(np.where(~pl)[0][0])); k=r0[pl[r0]]; k=np.r_[k[0]-1,k,k[-1]+1]%len(P); q,f=tube(P[k[::2]] if len(k)%2 else np.r_[P[k[::2]],P[k[-1:]]],wd*.5,3,normals=N[k[::2]] if len(k)%2 else np.r_[N[k[::2]],N[k[-1:]]],caps=False); B_.add(q,f,finish,col,soft=True)
    for i in np.where(~pl)[0]:
        n=nrm(N[i]-T[i]*(N[i]@T[i]))
        if bars and i%2: # every other link is seen edge-on: a slim bar reads the same for a fraction of the cost
            q,f=tube([P[i]-T[i]*(L/2-r*.4),P[i]+T[i]*(L/2-r*.4)],r*1.25,4,normals=[n,n]); B_.add(q,f,finish,col,emit,bone=bones(i,P[i]) if bones else None); continue
        s=np.cross(T[i],n); k=(flat*.4 if bars else flat) if i%2==0 else np.pi/2-flat; z=n*np.cos(k)+s*np.sin(k); q,f=torus(P[i],z,1,r,a,b,up=T[i],sx=wd,sy=L/2-r); B_.add(q,f,finish,col,emit,bone=bones(i,P[i]) if bones else None)
    return P,N
def ring(c,n,R,w,a=6,h=.0014):
    """cheap eyelet: dished washer"""
    x,y,z=frame(n); t=np.arange(a)*2*np.pi/a; e=np.cos(t)[:,None]*x+np.sin(t)[:,None]*y; c=np.asarray(c); P=np.concatenate([c+e*R,c+e*(R-w*.5)+z*h,c+e*(R-w)]); F=[]
    for k in(0,1):
        for i in range(a): j=(i+1)%a; F+=[[k*a+i,k*a+j,k*a+a+j],[k*a+i,k*a+a+j,k*a+a+i]]
    return P,np.array(F)
class Surf:
    """ray queries against the dressed figure"""
    def __init__(s,meshes): s.t=[BVHTree.FromPolygons(p.tolist(),np.asarray(f).tolist()) for p,f in meshes]
    def ray(s,o,d,far=2):
        best=None
        for t in s.t:
            h=t.ray_cast(Vector(o),Vector(d),far)
            if h[0] is not None and (best is None or h[3]<best[2]): best=(np.array(h[0]),np.array(h[1]),h[3])
        return best
    def near(s,p,r=.05):
        best=None
        for t in s.t:
            h=t.find_nearest(Vector(p),r)
            if h[0] is not None and (best is None or h[3]<best[2]): best=(np.array(h[0]),np.array(h[1]),h[3])
        return best
    def ring(s,y,n=72,off=0.,axis=None,a0=0,a1=2*np.pi,closed=True):
        """points around the body at height y(theta); theta 0 = front, + towards her left"""
        P=[];N=[]
        for th in np.linspace(a0,a1,n,endpoint=not closed):
            yy=y(th) if callable(y) else y; d=np.array([np.sin(th),0,np.cos(th)]); c=np.array([0,yy,ZC0(yy)]) if axis is None else np.asarray(axis(yy)); h=s.ray(c+d*.45,-d)
            if h is None: h=(c+d*.1,d,0)
            P.append(h[0]+nrm(h[1]*[1,.3,1])*off); N.append(nrm(h[1]*.5+d*.5))
        return np.array(P),np.array(N)
    def front(s,x,y,off=0.): h=s.ray([x,y,.6],[0,0,-1]); return h[0]+h[1]*off,h[1]
ZC0=lambda y:ip(y,[.8,.9,1.0,1.1,1.2,1.35,1.45],[.02,.02,.0,.01,.012,.0,.0])
def hang(P,surf,r,closed=True,pins=(),length=None,it=260,g=.0009,slack=1.0):
    """relaxed hanging chain with surface contact"""
    P=np.asarray(P,float).copy(); n=len(P); L=np.linalg.norm(np.roll(P,-1,0)-P,axis=1)[:None if closed else -1]; L=L*0+(length or L.sum())/len(L)*slack; pv=P.copy(); pin=list(pins); P0=P.copy(); N=np.tile([0.,0,1],(n,1))
    for k in range(it):
        v=(P-pv)*.9; pv=P.copy(); P=P+v; P[:,1]-=g
        for _ in range(14):
            for o in(0,1):
                i=np.arange(o,n if closed else n-1,2); j=(i+1)%n; d=P[j]-P[i]; l=np.linalg.norm(d,axis=1); e=(d*((l-L[i])/np.maximum(l,1e-9)/2)[:,None]); P[i]+=e; P[j]-=e
            P[pin]=P0[pin]
        for i in range(n):
            h=surf.near(P[i],.04)
            if h is not None:
                s=(P[i]-h[0])@h[1]; 
                if s<r: P[i]=h[0]+h[1]*r; pv[i]+= (P[i]-pv[i])*.6; 
                N[i]=h[1]
        P[pin]=P0[pin]
    for _ in range(3): N=nrm(N+np.roll(N,1,0)+np.roll(N,-1,0))
    return P,N
def ribbon(C,N,prof,closed=False):
    """strip following a curve: prof list of (across, height). Returns P,F and metric corner UVs"""
    C=np.asarray(C,float); T=nrm(np.roll(C,-1,0)-np.roll(C,1,0)) if closed else nrm(np.gradient(C,axis=0)); N=nrm(N-T*(N*T).sum(1,keepdims=True)); A=np.cross(N,T); p=np.array(prof,float); n,m=len(C),len(p); P=(C[:,None]+p[None,:,:1]*A[:,None]+p[None,:,1:]*N[:,None]).reshape(-1,3)
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[C,C[:1]] if closed else C,axis=0),axis=1))]; a=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; F=[];U=[]
    for i in range(n if closed else n-1):
        i2=(i+1)%n
        for j in range(m-1):
            v=[i*m+j,i*m+j+1,i2*m+j+1,i2*m+j]; u=[(a[j],d[i]),(a[j+1],d[i]),(a[j+1],d[i+1]),(a[j],d[i+1])]
            F+=[[v[0],v[1],v[2]],[v[0],v[2],v[3]]]; U+=[[u[0],u[1],u[2]],[u[0],u[2],u[3]]]
    return P,np.array(F),np.array(U,float)
def fringe(B_,C,N,D,length,width,count,col,rng,finish='matte',spread=.5,lift=.35,sheen=.6,closed=False,soft=True):
    """tapered threads along a curve; D = main direction per curve point"""
    m=len(C); t=np.sort(rng.random(count))*(m if closed else m-1); i=np.floor(t).astype(int)%m; j=(i+1)%m if closed else np.minimum(i+1,m-1); w=(t-np.floor(t))[:,None]; g=lambda a:a[i]*(1-w)+a[j]*w; c,n,d=g(np.asarray(C)),nrm(g(np.asarray(N))),nrm(g(np.asarray(D))); s=np.cross(n,d); P=[];F=[];K=[]
    for k in range(count):
        dd=nrm(d[k]+s[k]*rng.normal()*spread+n[k]*(lift*(.4+rng.random()))); L=length*(.6+.7*rng.random()); q=nrm(np.cross(dd,n[k]))*width*(.7+.6*rng.random()); b=c[k]-dd*length*.15; b0=len(P); sag=n[k]*.10*L
        P+=[b-q,b+q,b+dd*L*.55+q*.8+sag,b+dd*L*.55-q*.8+sag,b+dd*L]; F+=[[b0,b0+1,b0+2],[b0,b0+2,b0+3],[b0+3,b0+2,b0+4]]; v=.85+.2*rng.random(); K+=[[.7*v]*3]*2+[[v]*3]*2+[[1.08*v]*3]
    P=np.array(P);F=np.array(F); nn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); fl=(nn*np.repeat(n,3,0)).sum(1)<0; F[fl]=F[fl][:,::-1]
    B_.add(P,F,finish,np.array(K)*np.asarray(col),sheen=sheen,soft=soft); return B_
