"""Skin part and painted face texture per goddess. All makeup is painted in face-plane coordinates (metres, x right of image
= her left) against landmarks measured on the sculpt, then projected to the texture through a position map."""
import sys, gzip, math
from body import *
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as gf, map_coordinates
OUT=os.environ['S']+'/g3/'; N=1024; SS=2
C_=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
# ---- looks: tone, blush, lip colour, lid colours, liner strength, brow colour, iris (outer, inner), options
FACE={
 'zoktay':dict(skin='#f3d0c0',blush='#e58a8a',bl=.30,lip='#c9666c',lid=('#8f7ba6','#5a4a78'),lidk=.55,liner=1.0,wing=.010,brow='#33262c',iris=('#2f5a78','#8fd0e6'),lipk=.75),
 'sueda':dict(skin='#eec0a2',blush='#dd7a6c',bl=.38,lip='#c8646a',lid=('#b9795c','#6e3f33'),lidk=.6,liner=1.05,wing=.012,brow='#6a4430',iris=('#5a3418','#b9803e'),lipk=.9),
 'mina':dict(skin='#f4cdb8',blush='#e8846f',bl=.36,lip='#c95f54',lid=('#d09a6a','#8a4e36'),lidk=.5,liner=.95,wing=.011,brow='#8a4527',iris=('#2f6457','#9ad8b4'),lipk=.8,freckle=.35),
 'esin':dict(skin='#f6d0bd',blush='#ee8583',bl=.42,lip='#d4706f',lid=('#e0b0b4','#a8757f'),lidk=.42,liner=.75,wing=.006,brow='#a77b4c',iris=('#3a6a8c','#a8dcf0'),lipk=.65,freckle=1.),
 'hilal':dict(skin='#dfa680',blush='#cc6a55',bl=.36,lip='#b65a5a',lid=('#a9a6c4','#5b3b3c'),lidk=.6,liner=1.15,wing=.014,brow='#2a1a18',iris=('#4a4a22','#a9a45c'),lipk=.85),
 'lidya':dict(skin='#f5cdc0',blush='#ee7f92',bl=.42,lip='#c96570',lid=('#cdaade','#8d6bb0'),lidk=.55,liner=.9,wing=.010,brow='#a98272',iris=('#5a3420','#c08a56'),lipk=.8),
}
F0=np.array(-1)
TRI=[]; TG=[]
for q,g in zip(BASE[2],BASE[4]):
    TRI.append([q[0],q[1],q[2]]);TG.append(g)
    if len(q)==4 and q[3]!=q[0]: TRI.append([q[0],q[2],q[3]]);TG.append(g)
TRI=np.array(TRI);TG=np.array(TG)
def _uvf(n): return np.array([int(i) for i in json.load(gzip.open(MPFB+f'uv_layers/{n}.json.gz'))])
LIPQ=sorted({a for i in _uvf('lips_solid') for a in BASE[2][i]})
# lip border, traced once on the neutral sculpt and carried by barycentric anchors so it follows every face shape
_UP=[(0,1.5094),(.0045,1.5114),(.010,1.5104),(.0155,1.5076),(.020,1.5036),(.0231,1.5003)];_LO=[(.0205,1.4966),(.0155,1.4927),(.010,1.4906),(.005,1.4897),(0,1.4895)];_SEAM=[(0,1.5014),(.0215,1.5002)]
def _anchor(pts):
    sv=dict(LOOKS),dict(SCULPT);k=KEYS[0];LOOKS[k]={};SCULPT[k]={};V=build(k);LOOKS[k],SCULPT[k]=sv[0][k],sv[1][k]
    T=TRI[TG=='body'];T=T[(V[T][:,:,2].min(1)>.09)&(np.abs(V[T][:,:,0]).max(1)<.05)&(V[T][:,:,1].min(1)>1.46)&(V[T][:,:,1].max(1)<1.54)];o=[]
    for p in pts:
        best=None
        for t in T:
            a,b,c=V[t][:,:2];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            if abs(d)<1e-12: continue
            u=((p[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(p[1]-a[1]))/d;v=((b[0]-a[0])*(p[1]-a[1])-(p[0]-a[0])*(b[1]-a[1]))/d
            if u>-.05 and v>-.05 and u+v<1.05:
                z=V[t][:,2]@[1-u-v,u,v]
                if best is None or z>best[0]: best=(z,t,np.array([1-u-v,u,v]))
        o.append(best[1:])
    return o
_LIPA=_anchor(_UP+_LO+_SEAM)
def lips(V): P=np.array([w@V[t] for t,w in _LIPA]);return P[:len(_UP)],P[len(_UP):-2],P[-2:]
def normals(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);o=np.zeros_like(V)
    for i in range(3): np.add.at(o,T[:,i],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
def raster(p2,T,attr,W,H,z=None):
    """p2 pixel coords, attr (n,c); returns image (H,W,c) and depth, nearest z wins if z is given"""
    img=np.zeros((H,W,attr.shape[1]),np.float32);zb=np.full((H,W),-1e9,np.float32)
    for t in T:
        a,b,c=p2[t];x0=max(int(min(a[0],b[0],c[0])),0);x1=min(int(max(a[0],b[0],c[0]))+2,W);y0=max(int(min(a[1],b[1],c[1])),0);y1=min(int(max(a[1],b[1],c[1]))+2,H)
        if x1<=x0 or y1<=y0: continue
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5)
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;m=(u>-.02)&(v>-.02)&(u+v<1.02)
        if not m.any(): continue
        w=np.stack([1-u-v,u,v],-1);k=w@attr[t]
        zz=(w@z[t]) if z is not None else np.zeros_like(u)
        s=zb[y0:y1,x0:x1];m&=zz>s;s[m]=zz[m];img[y0:y1,x0:x1][m]=k[m]
    return img,zb
# ---- unwrap: cylinder around the head axis, front gets most of the width
HY0,HY1,HZ=1.385,1.735,.045; TOP=.25   # head uses v in [TOP,1]; the strip below holds the eye tile and flat swatches
def unwrap(P):
    th=np.arctan2(P[:,0],P[:,2]-HZ); a=np.abs(th)/np.pi; f=np.where(a<.5,a*.84,.42+(a-.5)*.16)
    return np.stack([.5+np.sign(th)*f,TOP+.004+(1-TOP-.008)*np.clip((P[:,1]-HY0)/(HY1-HY0),0,1)],1)
EYE=(.125,.125,.047,.12)
SW={'skin':(.32,.2),'white':(.42,.2),'mouth':(.52,.2),'nail':(.62,.2)}
# ---- face plane
FP=dict(x0=-.1,x1=.1,y0=1.42,y1=1.70); PX=2000; PY_=int(PX*(FP['y1']-FP['y0'])/(FP['x1']-FP['x0'])); K=PX/(FP['x1']-FP['x0'])
def px(x,y): return (np.asarray(x)-FP['x0'])*K,(FP['y1']-np.asarray(y))*K
def eyeball(k):
    """Centre and radius of her left eyeball, measured before any lid morph (those also drag the helper eye around)."""
    V=build(k);e=V[group('helper-l-eye')];p=e[e[:,2]<np.median(e[:,2])+.008];A=np.c_[2*p,np.ones(len(p))];s=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0];c=s[:3];r=float(np.sqrt(s[3]+c@c))
    N_=normals(V,TRI[TG=='body']);B=np.array(group('body'));d=V[B]-c;de=np.linalg.norm(d,axis=1);m=(de<.024)&(d[:,2]>.2*r)&((N_[B]*d).sum(1)/de>-.1);return c,min(r,float(np.percentile(de[m],1))-.0004)
def _sph(c,r):
    P=[];T=[]
    for i in range(25):
        for j in range(40):
            a=i/24*math.pi*.6;b=j/40*2*math.pi;P.append(c+r*np.array([math.sin(a)*math.cos(b),math.sin(a)*math.sin(b),math.cos(a)]))
    for i in range(24):
        for j in range(40): q=lambda i,j:i*40+j%40;T+=[[q(i,j),q(i+1,j),q(i+1,j+1)],[q(i,j),q(i+1,j+1),q(i,j+1)]]
    return np.array(P),np.array(T)
def landmarks(V,eb):
    skin=TRI[(TG=='body')&(V[TRI][:,:,1].mean(1)>1.42)&(V[TRI][:,:,2].mean(1)>.07)]
    c,r=eb;n0=len(V);p1,t1=_sph(c,r);p2_,t2=_sph(c*[-1,1,1],r);V=np.concatenate([V,p1,p2_]);T=np.concatenate([skin,t1+n0,t2+n0+len(p1)])
    q=np.stack(px(V[:,0],V[:,1]),1)/4;W,H=PX//4,PY_//4;A=np.zeros((len(V),1),np.float32);A[n0:]=1
    img,_=raster(q,T,A,W,H,V[:,2]); op=img[...,0]>.5; L={}
    for s,n in((1,'l'),(-1,'r')):
        m=op.copy();xs=(np.arange(W)+.5)*4/K+FP['x0'];m[:,(xs*s)<0]=0;cols=np.where(m.sum(0)>1)[0];X=xs[cols];up=[];lo=[]
        for c in cols: r=np.where(m[:,c])[0];up.append(FP['y1']-r[0]*4/K);lo.append(FP['y1']-(r[-1]+1)*4/K)
        o=np.argsort(X*s);L[n]=dict(x=X[o]*s,up=gf(np.array(up)[o],2.),lo=gf(np.array(lo)[o],2.))
    return L
def stroke_img(draw,scale=1):
    im=Image.new('L',(PX,PY_),0);draw(ImageDraw.Draw(im));return np.asarray(im,np.float32)/255
def tap(d,pts,w0,w1=0,fill=255):
    p=np.array(pts);n=len(p)
    for i in range(n-1):
        w=w0+(w1-w0)*(i/(n-1));a,b=p[i],p[i+1];t=b-a;l=np.hypot(*t) or 1;m=np.array([-t[1],t[0]])/l*w/2;d.polygon([tuple(a+m),tuple(b+m),tuple(b-m),tuple(a-m)],fill=fill);d.ellipse([a[0]-w/2,a[1]-w/2,a[0]+w/2,a[1]+w/2],fill=fill)
def noise(shape,s,rs): n=gf(rs.standard_normal(shape),s,mode='wrap');return n/n.std()
def paint(k,V):
    f=FACE[k];rs=np.random.default_rng(KEYS.index(k)+7);L=landmarks(V,eyeball(k));H,W=PY_,PX
    X,Y=np.meshgrid((np.arange(W)+.5)/K+FP['x0'],FP['y1']-(np.arange(H)+.5)/K); AX=np.abs(X)
    base=C_(f['skin']);A=np.ones((H,W,3),np.float32)*base;R=np.full((H,W),.47,np.float32)
    def mix(c,m): 
        nonlocal A;c=C_(c) if isinstance(c,str) else c;A=A+(c-A)*np.clip(m,0,1)[...,None]
    def mul(c,m):
        nonlocal A;c=C_(c) if isinstance(c,str) else np.array(c);A=A*(1+(c-1)*np.clip(m,0,1)[...,None])
    G=lambda x,y,sx,sy:np.exp(-((AX-x)/sx)**2-((Y-y)/sy)**2)
    l=L['l'];ex=(l['x'][0]+l['x'][-1])/2;ew=(l['x'][-1]-l['x'][0])/2;ey=(l['up'].max()+l['lo'].min())/2
    lu,ll,se=lips(V);ly=se[0,1];lx=lu[-1,0];nose=V[(np.abs(V[:,0])<.004)&(V[:,1]>ly+.02)&(V[:,1]<ey)&(V[:,2]<.2)];ny=nose[nose[:,2].argmax(),1]
    L['m']=dict(ex=ex,ew=ew,ey=ey,ly=ly,lx=lx,ny=ny)
    # skin: warm/cool zones, pores, soft contour and highlight
    mul('#f6a596',.16*G(0,ny,.012,.010)+.10*G(.012,ny-.004,.008,.007)+.07*G(0,ly-.03,.018,.012)); mix('#fbe6d2',.10*G(0,1.64,.05,.03))
    mul([.93,.88,.86],.5*(noise((H//8,W//8),3,rs).repeat(8,0).repeat(8,1)[:H,:W]*.12+.1).clip(0))if H%8==0 and W%8==0 else 0
    mix(f['blush'],f['bl']*(G(ex+.012,ey-.027,.022,.014)+.35*G(0,ny+.010,.016,.007)))
    mul([.80,.66,.60],.08*np.exp(-(((AX-.055)*.82-(Y-(ey-.046))*.58)/.022)**2-(((AX-.055)*.58+(Y-(ey-.046))*.82)/.0095)**2)) # under the cheekbone
    mul([.84,.72,.68],.10*G(.011,ny+.018,.0045,.022)+.12*G(.014,ey+.011,.007,.009)); mul([.85,.72,.68],.20*G(0,ly-.0185,.016,.0045))
    hi=.30*G(0,ny+.020,.0028,.020)+.34*G(ex+.017,ey-.013,.012,.006)+.25*G(0,ly+.0135,.004,.0035)+.2*G(0,ly-.029,.008,.006); mix('#fff2e6',hi*.8); R-=hi*.34
    if f.get('freckle'):
        def fr(d):
            for _ in range(int(150*f['freckle'])):
                x=rs.normal(0,.026);y=ey-.021+rs.normal(0,.0075)+.006*(abs(x)<.012);r=rs.uniform(.00022,.00062)*K;a,b=px(x,y);d.ellipse([a-r,b-r,a+r,b+r],fill=int(rs.uniform(60,190)))
        mix('#b5694c',gf(stroke_img(fr),1.6)*.55)
    # eyes: shadow to the crease, liner with a wing, tight line, lower lash shade
    for s,n in((1,'l'),(-1,'r')):
        e=L[n];sx=X*s;up=np.interp(sx,e['x'],e['up'],left=e['up'][0],right=e['up'][-1]);lo=np.interp(sx,e['x'],e['lo'],left=e['lo'][0],right=e['lo'][-1])
        t=(sx-e['x'][0])/(e['x'][-1]-e['x'][0]);h=Y-up;side=sm(-.18,.12,t)*(1-sm(1.12,1.5,t))*(sx>0)
        hc=.0095+.003*np.sin(np.clip(t,0,1)*np.pi)
        out=sm(.35,1.05,t); mix(f['lid'][0],f['lidk']*side*sm(-.002,.0005,h)*(1-sm(hc*.75,hc*1.75,h))*.95)
        mix(f['lid'][1],f['lidk']*side*(.95*out*sm(-.003,.001,h)*(1-sm(hc*.5,hc*1.5,h))+.65*np.exp(-((h-hc)/.0022)**2)))
        mix('#fff0e2',.42*np.exp(-((t-.5)/.2)**2-((h-.0045)/.0022)**2)+.45*np.exp(-((t+.06)/.09)**2-((Y-(up+lo)/2)/.003)**2)); R-=.16*side*np.exp(-((h-.005)/.004)**2)*(f['lidk'])
        mix(f['lid'][1],.42*f['lidk']*sm(.15,.9,t)*(1-sm(1.02,1.18,t))*sm(-.0052,-.0008,Y-lo)*(Y<lo+.001)); mix('#e9a79c',.55*side*((Y<lo+.0006)&(Y>lo-.0011)))
        def liner(d):
            x=np.linspace(e['x'][0]+.0006,e['x'][-1],60);u=np.interp(x,e['x'],e['up']);tt=np.linspace(0,1,60);w=(.0006+.0021*tt**1.4)*f['liner']
            top=[tuple(px(s*a,b+c)) for a,b,c in zip(x,u,w)];bot=[tuple(px(s*a,b-.0026)) for a,b in zip(x,u)]
            tip=px(s*(x[-1]+f['wing']*.92),u[-1]+f['wing']*.62);d.polygon(top[:-3]+[tip]+[tuple(px(s*(x[-1]+.0006),u[-1]-.0016))]+bot[::-1],fill=255)
        q=gf(stroke_img(liner),2.0);mix('#140d12',q*.96);R+=q*.1
        def under(d):
            x=np.linspace(e['x'][0]+.010,e['x'][-1],40);u=np.interp(x,e['x'],e['lo']);d.polygon([tuple(px(s*a,b+.0012)) for a,b in zip(x,u)]+[tuple(px(s*a,b-.0011*np.clip((i-3)/20,0,1))) for i,(a,b) in reversed(list(enumerate(zip(x,u))))],fill=200)
        mix('#2a1a1c',gf(stroke_img(under),3)*.62*f['liner'])
        # brow: soft fill plus hair strokes, arched
        bx=lambda t:ex-ew*1.02+ew*2.35*t; by=lambda t:ey+.0208+.0068*np.sin(np.clip(t,0,1)**1.25*np.pi*.92)-.0022*t; bw=lambda t:(.0036*(1-.12*t))*(1-sm(.55,1,t)*.82)
        def brow(d):
            for i in range(520):
                t=rs.random()**.9;v=rs.uniform(-.5,.5)*(1-.25*(1-sm(0,.2,t)));x,y=bx(t)-rs.uniform(0,.0025)*(1-sm(0,.2,t)),by(t)+v*bw(t)*1.7;dirx=.55+.45*sm(.05,.45,t);diry=(1-sm(.05,.6,t))*.95-.32*sm(.45,1,t)-v*.5;le=rs.uniform(.0038,.0072)*(1-.35*t)
                p=[px(s*(x+dirx*le*u),y+diry*le*u*(1-.35*u)) for u in np.linspace(0,1,6)];tap(d,p,rs.uniform(1.7,3.0),.7,int(rs.uniform(110,235)*(.35+.65*sm(0,.16,t))))
        tt=np.linspace(0,1,400);BX=bx(tt);T_=np.interp(sx,BX,tt,left=-1,right=2);body=np.exp(-((Y-by(np.clip(T_,0,1)))/(bw(np.clip(T_,0,1))*.95+1e-5))**2)*sm(-.02,.14,T_)*(1-sm(.96,1.02,T_))*(T_>=0)
        mix(f['brow'],body*.36*sm(0,.25,T_)+body*.10);mix(f['brow'],gf(stroke_img(brow),1.0)*.80)
    from scipy.interpolate import PchipInterpolator as PI_
    def lipd(d):
        x=np.linspace(0,lu[-1,0],60);o=np.argsort(lu[:,0]);yu=PI_(lu[o,0],lu[o,1])(x);lq=np.concatenate([lu[-1:],ll]);o=np.argsort(lq[:,0]);yl=PI_(lq[o,0],lq[o,1])(x)
        R_=[px(a,b) for a,b in zip(x,yu)]+[px(a,b) for a,b in zip(x[::-1],yl[::-1])];d.polygon([tuple(q) for q in R_],fill=255);d.polygon([tuple(px(-(q[0]/K+FP['x0']),FP['y1']-q[1]/K)) for q in R_],fill=255)
    L['lip']=gf(stroke_img(lipd),3.2)
    return A,R,L,(X,Y)
def texture(k,V,path):
    f=FACE[k];A,R,L,(X,Y)=paint(k,V);n=N*SS;rs=np.random.default_rng(3)
    # position map of the head in texture space
    T=TRI[(TG=='body')];T=T[(V[T][:,:,1].min(1)>HY0-.02)];uv=unwrap(V);ok=np.ptp(uv[T][:,:,0],axis=1)<.3
    lipm=np.zeros(len(V),np.float32); NR=normals(V,TRI[TG=='body'])
    p2=np.stack([uv[:,0]*n,(1-uv[:,1])*n],1);img,z=raster(p2,T[ok],np.concatenate([V,lipm[:,None],NR],1).astype(np.float32),n,n,np.linalg.norm(V[:,[0,2]]-[0,HZ],axis=1))
    P=img[...,:3];have=z>-1e8;mask=img[...,3]
    from scipy.ndimage import distance_transform_edt as edt
    i=edt(~have,return_distances=False,return_indices=True);P=P[i[0],i[1]];mask=mask[i[0],i[1]];NZ=img[...,6][i[0],i[1]]
    c=[(FP['y1']-P[...,1])*K-.5,(P[...,0]-FP['x0'])*K-.5];front=sm(.02,.045,P[...,2])*sm(-.1,.25,NZ+.05)
    base=np.ones((n,n,3),np.float32)*C_(f['skin']);col=np.stack([map_coordinates(A[...,j],c,order=1,mode='nearest') for j in range(3)],-1);col=base+(col-base)*front[...,None]
    rough=.47+(map_coordinates(R,c,order=1,mode='nearest')-.47)*front
    # fine skin variation and pores
    v=noise((n,n),1.2,rs)*.006+noise((n,n),5,rs)*.006+noise((n,n),40,rs)*.010;col*=(1+v[...,None]*[.8,1.05,1.05])
    ear=sm(.069,.078,np.abs(P[...,0]))*sm(1.50,1.53,P[...,1])*(1-sm(1.59,1.61,P[...,1]));col*=1+(np.array([1.02,.84,.80])-1)*(ear*.28)[...,None]
    neck=1-sm(1.42,1.47,P[...,1]); 
    # lips: gradient tint, darker line at the seam, crisp but soft border, lip texture, gloss
    mask=map_coordinates(L['lip'],c,order=1)*(P[...,2]>.1);m=sm(.2,.8,mask);lc=C_(f['lip']);ly=L['m']['ly'];w=np.abs(P[...,0])/L['m']['lx']
    seam=np.exp(-((P[...,1]-ly-.0004)/.0016)**2);lines=noise((n,n),1.0,rs);lines=gf(lines,[4,.6]);lines/=lines.std()
    lcol=lc*(1+.16*(1-w[...,None])*[1,.9,.9])*(1-.20*seam[...,None]*[.8,1,1])*(1+.03*lines[...,None]);lcol=lcol+(np.array([1,.86,.84])-lcol)*(.20*np.exp(-((P[...,1]-(ly-.0052))/.0022)**2)*np.exp(-(P[...,0]/.010)**2))[...,None]
    col=col+(lcol-col)*(m*f['lipk'])[...,None];edge=np.exp(-((mask-.5)/.22)**2);col=col+(lc*.80-col)*(edge*.22)[...,None];rough=rough+(.24-rough)*m*.9
    # scalp is tinted so partings read as hair, not bald skin
    out=np.concatenate([np.clip(col,0,1),np.clip(rough,.05,1)[...,None]],-1)
    # strip: swatches, eye tile
    yy=lambda v:int((1-v)*n)
    out[yy(TOP):]=[*C_(f['skin']),.5]
    for nme,cc,r in(('skin',C_(f['skin']),.5),('white',np.array([.93,.91,.88]),.25),('mouth',np.array([.42,.13,.14]),.4),('nail',C_({'zoktay':'#2a3f7a','sueda':'#d9a7a0','mina':'#c0392b','esin':'#a58be0','hilal':'#2b3350','lidya':'#ff7fbf'}[k]),.15)):
        u,v_=SW[nme];out[yy(v_+.045):yy(v_-.045),int((u-.045)*n):int((u+.045)*n)]=[*cc,r]
    out[yy(.2499):yy(0)-0,0:int(.25*n)]=eye(k,int(.25*n))[:yy(0)-yy(.2499)]
    im=Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA').resize((N,N),Image.LANCZOS);im.save(path);return L
def eye(k,n):
    f=FACE[k];rs=np.random.default_rng(5);y,x=np.mgrid[0:n,0:n];x=(x+.5)/n*.25-EYE[0];y=EYE[1]-(y+.5)/n*.25;r=np.hypot(x,y)/EYE[2];a=np.arctan2(y,x)
    o,i=C_(f['iris'][0]),C_(f['iris'][1]);sc=np.ones((n,n,3))*[.95,.93,.92];sc*=1-(.20*sm(1.3,2.4,r)[...,None]*[.55,1,1])
    fib=sum(np.sin(a*q+rs.uniform(0,6.28)+np.sin(r*5+q)*.7)*w for q,w in((23,.35),(41,.3),(67,.25),(97,.2),(151,.15)))
    c=o+(i-o)*(np.exp(-((r-.5)/.26)**2)*.95+.12*fib*sm(.25,.5,r))[...,None];c+=(np.array([1,.85,.55])-c)*(.18*np.exp(-((r-.42)/.10)**2)*(1+.6*fib))[...,None]
    c*=(1-.72*sm(.78,1.0,r))[...,None];c+=(c*1.5+.08-c)*(np.clip(-y/EYE[2],0,1)*sm(.3,.7,r)*(1-sm(.75,.95,r))*.75)[...,None];c*=(1-.35*np.clip(y/EYE[2],0,1))[...,None]
    c=c*sm(.38,.45,r)[...,None]+.012*(1-sm(.38,.45,r))[...,None];t=sm(.95,1.07,r)[...,None];c=c*(1-t)+sc*t
    return np.concatenate([np.clip(c,0,1),np.full((n,n,1),.06)],-1)
_r=lambda slit,smile,brow=0:{'eye-left-slit':slit,'eye-right-slit':slit,'mouth-corner-puller':smile,**({'eyebrows-left-inner-up':brow,'eyebrows-right-inner-up':brow} if brow else {})}
REST={'zoktay':_r(.10,.14),'sueda':_r(.07,.20),'mina':_r(.08,.22),'esin':_r(.02,.40),'hilal':_r(.10,.14),'lidya':_r(.03,.44)}
def neutral(k): return build(k)+morph(k,REST[k])
if __name__=='__main__':
    os.makedirs(OUT+'tex',exist_ok=True)
    for k in sys.argv[1:] or KEYS: V=neutral(k);L=texture(k,V,OUT+f'tex/{k}_skin_a.png');print(k,{a:round(float(b),4) for a,b in L['m'].items()})
