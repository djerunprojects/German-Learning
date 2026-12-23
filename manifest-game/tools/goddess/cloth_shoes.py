"""Shoes and boots: lofted lasts (left foot, mirrored later). Dense meshes with panels sculpted in; the pipeline decimates and bakes them."""
from cloth_lib import *
from scipy.interpolate import CubicSpline
OUT=np.array([(.160,.234),(.192,.219),(.2195,.170),(.2225,.125),(.2145,.07),(.210,.02),(.196,-.019),(.171,-.033),(.146,-.021),(.134,.02),(.128,.07),(.1175,.125),(.1185,.170),(.133,.214)])
_sp=CubicSpline(np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[OUT,OUT[:1]],axis=0),axis=1))],np.r_[OUT,OUT[:1]],bc_type='periodic')
def outline(N):
    t=np.linspace(0,_sp.x[-1],N,endpoint=False); p=_sp(t); d=_sp(t,1); n=np.stack([-d[:,1],d[:,0]],1); n/=np.linalg.norm(n,axis=1)[:,None]; c=p-[.17,.09]; n*=np.sign((n*c).sum(1))[:,None]; return p,n
class Hard:
    """plain triangle mesh with seams and per-vertex fields, same interface as a draped garment"""
    def __init__(s,P,F,seams=(),f=None,W=None): s.X=np.asarray(P,float); s.P=s.X; s.F=np.asarray(F); s.seams=set(seams); s.f=f or {}; s.f.setdefault('P0',s.X); s.W=W
    @property
    def boundary(s): e,c=uedges(s.F); b=np.zeros(len(s.X),bool); b[e[c==1].ravel()]=True; return b
def grid(rows,closed=True,flip=False):
    """rows (R,N,3) -> P, F with outward normals for a ring stack going up, seam at column 0"""
    R,N,_=rows.shape; i=np.arange(R*N).reshape(R,N); j=np.roll(i,-1,1) if closed else i[:,1:]; i2=i if closed else i[:,:-1]
    a,b,c,d=i2[:-1],j[:-1],j[1:],i2[1:]; F=np.concatenate([np.stack([a,b,c],-1).reshape(-1,3),np.stack([a,c,d],-1).reshape(-1,3)]); return rows.reshape(-1,3),(F[:,::-1] if flip else F)
def prof(tab,t):
    a=np.array(tab,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a*[.10,1],axis=0),axis=1))]; return CubicSpline(s/s[-1],a)(t)
STY={ # front/side/back profiles: (0 outline .. 1 collar, height above the insole)
 'sneaker':dict(front=[(0,0),(-.015,.018),(.02,.042),(.13,.058),(.42,.074),(.78,.104),(1.0,.128)],side=[(0,0),(-.07,.02),(-.02,.045),(.28,.068),(.7,.080),(1,.086)],back=[(0,0),(-.10,.02),(-.06,.045),(.10,.07),(.45,.092),(.62,.108)],
   collar=(.0385,.049,.021),sole=[(.014,.0005),(.012,.0045),(.004,.0075),(-.010,.0085),(-.024,.0095),(-.030,.0065),(-.034,.002)],spring=.012,shaft=None),
 'boot':dict(front=[(0,0),(-.02,.02),(.01,.046),(.12,.064),(.42,.080),(.80,.112),(1.0,.150)],side=[(0,0),(-.07,.02),(-.03,.05),(.22,.080),(.6,.108),(1,.14)],back=[(0,0),(-.10,.02),(-.10,.05),(.0,.085),(.28,.115),(.40,.15)],
   collar=(.043,.052,.020),sole=[(.014,.0005),(.013,.004),(.006,.0075),(-.006,.008),(-.010,.0050),(-.014,.0085),(-.046,.0085),(-.052,.0050),(-.054,.001)],spring=.012,shaft=[(.150,.044,.053,.020),(.19,.047,.056,.018),(.24,.053,.062,.013),(.29,.058,.068,.009)]),
}
def shoe(style,top=None,N=112,T=46,heel=0,rimw=.004,sculpt=None):
    st=STY[style]; o,n=outline(N); spr=lambda z:st['spring']*np.clip((z-.13)/.10,0,1.2)**2
    rx,rz,cz=st['collar']; a=np.arctan2((o[:,0]-.166)/rx,(o[:,1]-cz)/rz); col=np.stack([.166+rx*np.sin(a),cz+rz*np.cos(a)],1)
    zf=sm(.055,.215,o[:,1]); zb=sm(.035,-.028,o[:,1]) if 0 else 1-sm(-.028,.035,o[:,1]); t=np.linspace(0,1,T); A=[prof(st[k],t) for k in('front','side','back')]
    rows=[]
    for i in range(T):
        g=A[0][i,0]*zf+A[2][i,0]*zb+A[1][i,0]*(1-zf-zb); y=A[0][i,1]*zf+A[2][i,1]*zb+A[1][i,1]*(1-zf-zb); p=o+(col-o)*g[:,None]; rows.append(np.stack([p[:,0],y+spr(p[:,1]),p[:,1]],1))
    if st['shaft']:
        sh=np.array(st['shaft']); H=top or sh[-1,0]; last=rows[-1]
        for y in np.linspace(.158,H,max(6,int((H-.15)/.006))):
            w=sm(.15,.185,y); r1,r2,c=[ip(y,sh[:,0],sh[:,k]) for k in(1,2,3)]; cx=ip(y,[.15,.30],[.166,.157]); e=np.stack([cx+r1*np.sin(a),np.full(N,y),c+r2*np.cos(a)],1); q=last.copy(); q[:,1]=y; rows.append(q*(1-w)+e*w)
    top_i=len(rows)-1; r=rows[-1]; ctr=r.mean(0); inn=nrm((r-ctr)*[1,0,1]) # rolled padded rim and inner lining
    for d,h in((.35,.002),(.75,.0025),(1.15,.0005),(1.35,-.006),(1.4,-.018),(1.4,-.035)) if not st['shaft'] else ((.35,.002),(.75,.0025),(1.15,.0005),(1.5,-.005),(1.95,-.013),(2.3,-.021)): q=r-inn*rimw*d*(1.0); q[:,1]+=h; rows.append(q)
    R=np.stack(rows); P,F=grid(R); vt=np.repeat(np.arange(len(rows)),N)/len(rows); f={'t':vt,'u':np.tile(np.arange(N)/N,len(rows)),'inside':(np.repeat(np.arange(len(rows)),N)>top_i+1).astype(float)}
    back=int(np.argmin(o[:,1])); se=set(); idx=np.arange(len(P)).reshape(len(rows),N)
    for i in range(len(rows)-1): se.add((idx[i,back],idx[i+1,back]))
    for k in range(N): se.add(tuple(sorted((idx[top_i+2,k],idx[top_i+2,(k+1)%N]))))
    up=Hard(P,F,se,f)
    # sole: side wall and bottom
    ro=[]; 
    for y,off in st['sole']: q=o+n*off; hh=heel*(1-sm(.045,.055,q[:,1])) if heel else 0; ro.append(np.stack([q[:,0],y+spr(q[:,1])*(1 if y>-.02 else .85)+0*q[:,0],q[:,1]],1))
    dense=[]; # smooth wall
    for i in range(len(ro)-1):
        for w in np.linspace(0,1,5,endpoint=False): dense.append(ro[i]*(1-w)+ro[i+1]*w)
    dense.append(ro[-1]); nw=len(dense)-1; c=ro[-1].mean(0)
    for w in(.12,.35,.6,.85): q=ro[-1]*(1-w)+(c*[1,0,0]+ro[-1]*[0,0,1]*.6+c*[0,0,1]*.4)*w; q[:,1]=ro[-1][:,1]*(1-w*.0); dense.append(q)
    R2=np.stack(dense)[::-1]; P2,F2=grid(R2); idx=np.arange(len(P2)).reshape(len(dense),N); se=set(); L=len(dense)-1-nw
    for i in range(L,len(dense)-1): se.add((idx[i,back],idx[i+1,back]))
    for k in range(N): se.add(tuple(sorted((idx[L,k],idx[L,(k+1)%N]))))
    F2=np.concatenate([F2,[[idx[0,0],idx[0,k+1],idx[0,k]] for k in range(1,N-1)]])
    wall=np.repeat(np.arange(len(dense))>=L,N).astype(float); so=Hard(P2,F2,se,{'u':np.tile(np.arange(N)/N,len(dense)),'wall':wall})
    return up,so
