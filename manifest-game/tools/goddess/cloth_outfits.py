"""The six outfits: patterns, drape settings, fabrics and hardware."""
from cloth_garments import *
from cloth_bits import *
from cloth_paint import *
WHITE=(1,1,1); GOLD=(1.,.76,.34); SILVER=(.93,.94,1.)
def neckV(bot,w,back=1.405,top=1.40): return lambda P:np.where(P[:,2]>.0,np.maximum(abs(P[:,0])*((top-bot)/w)+bot-P[:,1],-9),back-P[:,1])
def crew(front,back,z0=-.03,z1=.07): return lambda P:ip(P[:,2],[z0,z1],[back,front])-P[:,1]
def tone(col,c,dark=.34,light=.12): # fold shading that lives in the albedo
    k=np.clip(-c.cav,0,1)*dark; l=np.clip(c.cav,0,1)*light; return col*(1-k[:,None])+(1-col)*l[:,None]*.5
def edgeseam(c,h,col,thread=None,at=.0042,depth=.0011,p=.007,line=.75,twin=0):
    """seam groove at panel edges, optional top stitching"""
    g=sm(.0032,.0004,c.d); h=h-depth*g+.0004*sm(.0105,.003,c.d)*(1-g); col=col*(1-(1-line)*g)[:,None]
    if thread is not None:
        for a in((at,at+twin) if twin else (at,)): q=stitch(c.d,c.e,a,p); col=mix(col,thread,q*.9); h=h+.0004*q
    return col,h
# ---------------------------------------------------------------- footwear
def pair(up,so): # collision mesh of both feet
    P=[];F=[];b=0
    for q in(up,so):
        for s in(1,-1): P.append(q.X*[s,1,1]); F.append((q.F if s>0 else q.F[:,::-1])+b); b+=len(q.X)
    return np.concatenate(P),np.concatenate(F)
def shoe_w(cut=.15):
    def f(X):
        W=np.zeros((len(X),len(BN))); ball=sm(.112,.150,X[:,2])*(1-sm(.075,.11,X[:,1])); calf=sm(.085,cut,X[:,1]); W[:,B['ball_l']]=ball; W[:,B['calf_l']]=calf*(1-ball); W[:,B['foot_l']]=(1-ball)*(1-calf); return W
    return f
def shoe_f(X):
    W=np.zeros((len(X),len(BN))); b=sm(.115,.145,X[:,2]); W[:,B['ball_l']]=b; W[:,B['foot_l']]=1-b; return W
def sole_paint(side,tread,stripe=None,grooves=(-.012,),ribs=True,y0=-.034,rough=.55,speck=None):
    side,tread=np.array(side),np.array(tread)
    def f(c):
        X=c.X; y=X[:,1]-.012*np.clip((X[:,2]-.13)/.10,0,1.2)**2; w=c.wall; col=np.tile(side,(len(y),1)); h=np.zeros(len(y))
        for g in grooves: q=band(y,g,.0022,.0008); h-=q*.0012; col=col*(1-.45*q)[:,None]
        if stripe: col=mix(col,stripe[2],band(y,stripe[0],stripe[1],.0006))
        if ribs: q=(.5+.5*np.sign(np.sin(c.u*2*np.pi*46)))*band(y,y0+.009,.010,.001); h+=q*.0012; col=col*(1-.18*(1-q)*band(y,y0+.009,.010,.001))[:,None]
        if speck is not None: col=mix(col,speck,sm(.60,.66,noise(X,520,2)))
        col=col*(1-.30*sm(.004,-.003,y-y0-.004)*w)[:,None]; bot=w<.5; q=((np.floor(X[:,0]/.012)+np.floor(X[:,2]/.012))%2); col[bot]=(tread*(.6+.4*q[:,None]))[bot]; h=np.where(bot,q*.0015,h); n=noise(X,60,3); col*=(.93+.14*n)[:,None]; return col,h,rough+.15*(n-.5)
    return f
def upper_paint(main,cap=None,quarter=None,counter=None,thread=None,lining=(.8,.8,.8),rough=.5,grain=.0002,collar=True,boot=False,tongue=None,suede=False):
    M_=[None if v is None else np.array(v) for v in(main,cap,quarter,counter)]; main,cap,quarter,counter=M_
    def f(c):
        X=c.X; x,y,z=X.T; n=noise(X,70,3); col=np.tile(main,(len(x),1)); h=(leather(X)-.5)*grain; cx=.163+.0*z; ax=abs(x-cx-.004); thr=np.array(thread if thread is not None else main*.8)
        def panel(d,fill,h): # raised overlay where d>0 (metres) with stitching just inside the edge
            nonlocal col
            q=sm(-.0006,.0006,d); 
            if fill is not None: col=mix(col,fill,q)
            col=col*(1-.42*band(d,-.0005,.0018,.0009))[:,None]; st=stitch(d,x*.7+y+z,.0034,.0052,.0008)*q; col=mix(col,thr,st*.9); return h+q*.0013+st*.0003
        if cap is not None: h=panel(z-(.172+.9*np.maximum(y-.05,0))-.5*ax*0-.010*np.cos(ax*45),cap,h)
        if counter is not None: h=panel(.022-z+.25*(y-.03)-0*ax,counter,h) if not boot else panel(np.minimum(.018-z,.085-y),counter,h)
        if quarter is not None and not boot: h=panel(np.minimum(.030-abs(ax-.036)-0*z,np.minimum(z-.035,.150-z)) if not boot else np.minimum(.013-abs(ax-.026),np.minimum(.163-z,y-.03)),quarter,h)
        tg=sm(.0145,.013,ax)*sm(.078,.084,z)*sm(.156,.15,z)*(1 if not boot else 1)
        if tongue is not None: col=mix(col,tongue,tg); h=h-tg*.0022
        cr=np.sin(z*900+3*np.sin(x*90))*sm(.110,.125,z)*sm(.165,.150,z)*sm(.045,.06,y)*sm(.02,.05,ax+.03); h+=cr*.0005; col*=(1-.05*np.clip(-cr,0,1))[:,None]
        if collar and not boot: q=sm(.080,.088,y)*sm(.075,.05,z); h+=q*.0012*np.cos(np.clip((y-.08)/.03,0,1)*9)
        if boot: w=np.sin(y*330+4*noise(X,22,2)+z*30)*sm(.085,.10,y)*sm(.175,.14,y); h+=w*.0011; col*=(1+.05*w)[:,None]
        col*=(1-.35*sm(.012,.002,y-.012*np.clip((z-.13)/.1,0,1.2)**2))[:,None]
        if suede: col*=(.86+.28*noise(X,300,2))[:,None]
        ins=c.inside; col=mix(col,np.array(lining),ins); col*=(1-.6*ins*sm(.0,.03,0*y+.03))[:,None]; col*=(.93+.14*n)[:,None]; return col,h,np.clip(rough+.22*(n-.5)+.2*ins,.05,1)
    return f
def footwear(o,style,up,so,top=None,ntri=(510,265),dens=(1.15,1.0),M=(0,0,0,.5),Ms=(0,0,0,.5)):
    u,s=shoe(style,top); o.sole=max(o.sole,-float(s.X[:,1].min())); o.shoes=(u,s); o.add('upper',u,ntri[0],up,dens[0],weights=shoe_w(),mirror=True,ws=2,M=M); o.add('sole',s,ntri[1],so,dens[1],weights=shoe_f,mirror=True,ws=1,M=Ms); return pair(u,s)
def on_shoe(o): return Surf([(o.shoes[0].X,o.shoes[0].F)])
def laces(o,col,n=6,z0=.146,z1=.088,w=.017,r=.0019,bow=True,eyes=None,boot_rows=0,finish='matte'):
    S_=on_shoe(o); b=o.bits; k0=len(b.p); d=nrm(np.array([0,-1.,-.55])); hit=lambda x,z,y=.0:(lambda h:(h[0]+h[1]*r*1.0,h[1]))(S_.ray(np.array([x,.0,z])-d*.5+[0,.06,0],d)); L=None
    for i in range(n):
        z=z0+(z1-z0)*i/(n-1); C=[];N=[]
        for x in np.linspace(-1,1,5): p,m=hit(.1655+x*w,z-.006*(1-x*x)); C.append(p+m*.0012*(1-x*x)); N.append(m)
        P,F=tube(C,r,4,normals=N); b.add(P,F,finish,col,bone=[('ball_l',.35),('foot_l',.65)] if z>.128 else 'foot_l')
        if eyes is not None:
            for x in(-1,1): p,m=hit(.1655+x*(w+.002),z); b.add(*torus(p+m*.0004,m,.0034,.0011,7,3),eyes,WHITE,bone='foot_l')
        L=(hit(.1655,z),z)
    if bow:
        (p,m),z=L; p=p+m*.003; up=nrm(np.array([0,.8,-.5]))
        for s in(1,-1):
            q=[p,p+[s*.012,.006,.004],p+[s*.026,.003,.007],p+[s*.025,-.006,.010],p+[s*.010,-.003,.006],p+[0,0,.001]]; P,F=tube(q,r*.95,4,normals=np.tile(m,(6,1))); b.add(P,F,finish,col,bone='foot_l')
            q=[p,p+[s*.010,-.006,.012],p+[s*.016,-.016,.022]]; P,F=tube(q,r*.95,4,normals=np.tile(m,(3,1))); b.add(P,F,finish,col,bone='foot_l')
        b.add(*sphere(p,.0036,6,3),finish,col,bone='foot_l')
    b.mirror(k0)
# ---------------------------------------------------------------- hardware helpers
def necklace(o,surf,low,width=.062,back=1.418,r=.003,n=64,slack=1.0,it=220,z_back=-.05):
    """hanging loop round the neck reaching roughly y=low on the chest"""
    a=np.linspace(0,2*np.pi,n,endpoint=False); f=(1+np.cos(a))/2; yy=lambda t:low+(back-low)*(1-((1+np.cos(t))/2)**1.5); P=[]
    for t in a:
        y=yy(t); ax=np.array([0,y,.0 if y>1.36 else .01]); d=np.array([np.sin(t),0,np.cos(t)]); 
        if abs(np.sin(t))*.3>width and y<1.40: pass
        x=np.clip(np.sin(t)*.12,-width,width) if np.cos(t)>-.2 else None
        if x is not None:
            h=surf.ray(np.array([x,y,.5]),np.array([0,0,-1.]))
            if h is not None and h[0][2]>-.02: P.append(h[0]+h[1]*r); continue
        h=surf.ray(ax+d*.4,-d); P.append(h[0]+h[1]*r if h else ax+d*.06)
    P=np.array(P); L=L0=np.linalg.norm(np.roll(P,-1,0)-P,axis=1).sum()*.94
    for _ in range(4): # choose the chain length that makes it end where asked
        Q,N=hang(P,surf,r,length=L,it=it,pins=(n//2,)); e=Q[:,1].min()-low
        if abs(e)<.004: break
        L=np.clip(L+1.8*e,.72*L0,1.2*L0)
    return Q,N
def hoop(o,R,r,finish='gold',col=GOLD,k='mina',swing=True):
    """earring on both lobes with a two-bone swing"""
    e=earlobe(k); k0=len(o.bits.p); c=e+[.0015,-R-.002,.0]; 
    for s,x in((1,'l'),(-1,'r')):
        n=o.chain('e'+x,[e*[s,1,1],(e+[.001,-R,0])*[s,1,1],(e+[.002,-2*R-.004,0])*[s,1,1]],'head',radius=.004,stiffness=.15,damping=.2) if swing else ['head']
        P,F=torus(c,(1,0,.25),R,r,16,4); P=P*[s,1,1]; F=F if s>0 else F[:,::-1]; o.bits.add(P,F,finish,col,bone=n[0])
def earlobe(k='mina'):
    V=np.load(S+f'/g3/data/base_{k}.npz')['V'][BI]; q=V[(V[:,0]>.055)&(V[:,1]>1.49)&(V[:,1]<1.60)&(abs(V[:,2]-.02)<.05)]; e=q[q[:,0]>q[:,0].max()-.012]; i=np.argmin(e[:,1]); return e[i]+[.001,.004,0]
def zip_strip(o,surf,y0,y1,x=0.,w=.0135,n=40,tape=(.05,.05,.06),metal=(.80,.82,.88),slider=True,follow=None,finish='silver',dens=1.3):
    ys=np.linspace(y0,y1,n); C=[];N=[]
    for y in ys: p,m=surf.front(x,y); C.append(p+m*.0014);N.append(m)
    C=smooth_line(np.array(C),4); N=nrm(np.array(N)); P,F,U=ribbon(C,N,[(-w/2,-.0005),(-w*.36,.0018),(-w*.18,.0026),(w*.18,.0026),(w*.36,.0018),(w/2,-.0005)]); m=Hard(P,F[:,::-1] if (np.cross(P[F[0,1]]-P[F[0,0]],P[F[0,2]]-P[F[0,0]])@N[0])<0 else F); 
    if m.F is not F: U=U[:,::-1]
    m.f['ac']=np.tile(np.array([-1,-.72,-.36,.36,.72,1.]),n); m.f['al']=np.repeat(ys-y0,6); tape=np.array(tape);metal=np.array(metal)
    def f(c):
        a=abs(c.ac); te=(np.sin(2*np.pi*c.al/.0078+np.pi*(c.ac>0))>-.15).astype(float); k=sm(.40,.34,a); col=np.tile(tape,(len(a),1)); col=col*(1+.25*(twill(c.s,c.t,.005)-.5))[:,None]; col=mix(col,metal*np.where(te>0,1,.18)[:,None],k); st=stitch(1-a,c.al,.16,.008,.05); col=mix(col,np.clip(tape*2.2+.05,0,1),st*.6); return col,k*te*.0016,np.where(k>.5,.3,.8)
    o.add('zip',m,None,f,dens,uv=U,ws=0,Mf=lambda M,fl,P:np.c_[(abs(fl['ac'])<.5)*.85,M[:,1:]])
    if slider:
        p,q=C[-1]+N[-1]*.004-[0,.006,0],N[-1]; r=charm(np.array([(-.7,1),(-1,.2),(-.6,-1),(.6,-1),(1,.2),(.7,1)]),p,q,.0075,.005); o.bits.add(*r,finish,WHITE); o.bits.add(*torus(p+q*.0035-[0,.010,0],q,.0042,.0012,8,4),finish); o.bits.add(*charm(np.array([(-.45,1),(-.6,-.7),(0,-1),(.6,-.7),(.45,1)]),p+q*.0035-[0,.025,0],q,.012,.0028),finish)
    return C,N
def smooth_line(C,k):
    for _ in range(k): C[1:-1]=C[1:-1]*.5+(C[:-2]+C[2:])*.25
    return C
def hem_chains(o,m,y_top,y_hem,off=.0,amt=.30,names=('cf','cl','cb','cr'),tag='top',stiff=.45):
    """soft swing for the lower edge of a top: four short chains round the hips"""
    sf=Surf([(m.X,m.F)]); ang=[0,np.pi/2,np.pi,-np.pi/2]
    for n,a in zip(names,ang):
        pts=[]
        for y in np.linspace(y_top,y_hem,4): d=np.array([np.sin(a),0,np.cos(a)]); h=sf.ray(np.array([0,y,ZC0(y)])+d*.5,-d); pts.append(h[0] if h else np.array([0,y,ZC0(y)])+d*.13)
        o.chain(n,pts,'pelvis','cloth',radius=.012,stiffness=stiff,damping=.35)
    def f(A,bi,tags):
        t=np.zeros(len(A['P']),bool); t[np.unique(A['I'][np.isin(tags,(tag,tag+'_hem'))])]=True; P=A['P']; a=amt*sm(y_top,y_hem,P[:,1])*t; k=np.where(a>.002)[0]; th=np.arctan2(P[k,0],P[k,2]-ZC0(P[k,1])); l=np.clip((y_top-P[k,1])/(y_top-y_hem)*3,0,2.999); i=np.minimum(l.astype(int),2); fr=np.clip(l-i-.5,-.5,.5)
        add=np.zeros((len(k),A['W'].shape[1]))
        for n,g in zip(names,ang):
            w=np.clip(np.cos(np.clip(abs((th-g+np.pi)%(2*np.pi)-np.pi),0,np.pi/2)),0,1)**2
            for q in range(3): add[np.arange(len(k)),bi[f'{n}_{q}']]+=w*np.clip(1-abs(l-.5-q),0,1)
        add/=np.maximum(add.sum(1,keepdims=True),1e-9); A['W'][k]=A['W'][k]*(1-a[k])[:,None]+add*a[k][:,None]
    o.pmods.append(f)
# ---------------------------------------------------------------- outfits
def jeans_paint(base,light,hem,thread=(.72,.52,.28),fade=.75,seamx=True,wash=0.):
    base,light=np.array(base),np.array(light)
    def f(c):
        P=c.P; y=c.B[:,1]; fr_=sm(.0,.05,P[:,2]-.02); L=np.where(P[:,0]>0,1,-1); wear=.34+wash+.42*fade*fr_*np.exp(-((y-.62)/.16)**2)*np.exp(-((abs(P[:,0])-.125)/.05)**2)+.25*fr_*np.exp(-((y-.47)/.06)**2)*np.exp(-((abs(P[:,0])-.145)/.05)**2)+.45*np.clip(c.cav,0,1)-.30*np.clip(-c.cav,0,1)+.35*(noise(P,14,3)-.5)
        wh=np.sin((y*1.0+abs(P[:,0])*.55)*2*np.pi/.026+3*noise(P,18,2)); wear+=.05*wh*fr_*sm(.70,.76,y)*sm(.86,.80,y); wear+=.22*sm(.012,.004,c.d)
        col,h=denim(c,c.s,c.t,P,base,light,wear); col,h=edgeseam(c,h,col,thread,.0045,twin=.0055,line=.62); return tone(col,c,.30,.10),h,.82-.1*c.cav
    return f
def mina(o):
    tan=(.62,.42,.25); sh=footwear(o,'sneaker',upper_paint(tan,cap=(.55,.36,.20),quarter=(.50,.32,.18),counter=(.55,.36,.20),thread=(.92,.78,.58),lining=(.86,.76,.62),rough=.78,tongue=(.68,.48,.30),suede=True),sole_paint((.90,.84,.72),(.42,.28,.16),stripe=(-.006,.003,(.62,.42,.25)),grooves=(-.0005,-.0135),y0=-.034)); laces(o,(.93,.88,.78),n=3,z1=.122,bow=False)
    t=trousers([(0,.08),(.25,.092),(.45,.092),(.62,.094),(.9,.106)],waist=.965,hem=(.074,.0),long=1.07,restr=1.05,ease=.004); drape(t,'mina_leg',[(sh[0],sh[1],.003)],frames=36,bend=2.0,tension=22,mass=.35); settle(t); t.drop((t.f['B'][:,1]>.897)[t.F].all(1));
    o.add('trousers',t,1370,jeans_paint((.30,.45,.66),(.74,.84,.93),None,thread=(.80,.62,.36)),.72,hems=[dict(where=lambda p:p[:,1]<.3,th=.004,depth=.015)],ws=14)
    m=top([(.82,.034),(.90,.026),(.95,.010),(.985,.001),(1.095,.001),(1.14,.026),(1.2,.030),(1.27,.018),(1.34,.003)],back=[(.82,.026),(.90,.016),(.95,.006),(.985,.001),(1.095,.001),(1.15,.018),(1.27,.012),(1.34,.003)],
        sleeve=[(0,.058),(.1,.066),(.25,.070)],sleeve_end=.235,neck=neckV(1.322,.070,1.424),hem=.862,pin_waist=(.985,1.093),sleeve_long=1.10,resty=1.06,restx=1.05,shoulder=.004)
    drape(m,'mina_top',frames=34,bend=1.2,tension=16); settle(m)
    # corset over the jersey
    c=corset(ctop,cbot,m,.0045,.0)
    white,yel,navy=np.array((.97,.97,1.)),np.array((1.,.80,.18)),np.array((.075,.115,.33)); D=seventeen(1.196,.112)
    def jersey(q):
        P=q.B; x,y=P[:,0],P[:,1]; fr=P[:,2]>.02; hol=mesh_knit(q.s,q.t,.0066); col=np.tile(navy,(len(x),1))*(1-.26*hol)[:,None]; h=-hol*.0004; sheen=noise(P,9,2); col*=(.92+.2*sheen)[:,None]
        def stripe(d,w1,w2,g=0): # white-yellow-white ribbing from an edge
            nonlocal col,h
            for a,b_,cl in((.0,w1,white),(w1,w1+w2,yel),(w1+w2,2*w1+w2,white)): k=sm(-.0005,.0005,d-g-a)*sm(.0005,-.0005,d-g-b_); col=mix(col,cl,k); h=h+k*(.0006+.0003*rib(q.s+q.t,.005))-.0012*band(d,g+a,.0012,.0006)
        sleeve=q.ah<=0
        nd=np.where(fr,abs(x)*((1.40-1.322)/.070)+1.322-y,9)*.69; nb=np.where(~fr,1.424-y,9); d=np.minimum(nd,nb); stripe(np.where(sleeve&(abs(x)>.13),9,d),.0055,.0055)
        stripe(np.where(sleeve,.235-q.sa,9),.006,.007,.012); stripe(np.where(~sleeve,y-.862,9),.0055,.006,.010)
        dd=D.dist(x,y,fr&~sleeve); col=mix(col,yel*.98,ink(dd,.0072)); col=mix(col,navy*.55,ink(dd,.0040)); col=mix(col,white,ink(dd,0)); k=ink(dd,.0072); h=h*(1-k)+k*.0011+.0005*ink(dd,0)
        shp=sm(.0,.004,.0)*0; sh=band(np.where(sleeve,q.qa[:,1]+.0-y,9),-.030,.0,.001); col,h=edgeseam(q,h,col,None,line=.6); return tone(col,q,.42,.16),h,.60-.10*k+.12*hol
    o.add('top',m,2560,jersey,lambda i,m_,t:1.32 if m_.f['B'][m_.F[t]][:,:,2].mean()>.03 and m_.f['arm'][m_.F[t]].mean()<.4 else .92,hems=[dict(where=lambda p:(p[:,1]>1.2)&(abs(p[:,0])<.13),th=.0035,depth=.016),dict(where=lambda p:abs(p[:,0])>.18,th=.003,depth=.03,steps=(1.,)),dict(where=lambda p:(p[:,1]<.93),th=.003,depth=.03)],ws=16)
    t.X=tuck(t.X,(m.X,m.F))
    under(m,c); corset_item(o,c,630); front_lacing(o,c)
    hem_chains(o,m,.950,.862,amt=.30)
    surf=Surf([(m.X,m.F),(c.X,c.F),(TV,TF)])
    # belt of gold links and green stones, resting on the hips
    P,N=surf.ring(lambda a:.944+.016*np.cos(a+np.pi)-.004*np.cos(2*a),96,.004); P=hang(P,surf,.004,it=60,slack=1.0,g=.0004)[0]; Q,NN=resample(P,.053,True,N)
    T=nrm(np.roll(Q,-1,0)-np.roll(Q,1,0))
    for p,n,tg in zip(Q,NN,T):
        n=nrm(n*[1,.4,1]); o.bits.add(*torus(p+n*.001,n,1,.0024,7,3,up=np.cross(n,tg),sx=.0140,sy=.0105),'gold',GOLD,at=p); q,f=sphere([0,0,0],1,6,4); r_,u_,n_=frame(n,np.cross(n,tg)); keep=(q[f][:,:,2].max(1)>.0); q=p+q[:,:1]*r_*.0128+q[:,1:2]*u_*.0093+q[:,2:]*n_*.0052; o.bits.add(q,f[keep],'gloss',(.02,.50,.24),emit=.10,at=p)
    M_=(Q+np.roll(Q,-1,0))/2; M_=np.array([surf.near(p,.05)[0]+n*.003 for p,n in zip(M_,NN)])
    for p,n,tg in zip(M_,NN,np.roll(Q,-1,0)-Q): o.bits.add(*torus(p+n*.001,nrm(n*[1,.4,1]),1,.0018,6,3,up=np.cross(n,nrm(tg)),sx=.0105,sy=.0046),'gold',GOLD,at=p)
    # necklace with a gold diamond, hoops
    P,N=necklace(o,surf,1.352,width=.05,r=.0022,it=120); chain(o.bits,P,N,L=.0125,wd=.0034,r=.0012,a=6,b=3,finish='gold',col=GOLD,closed=True,plain=lambda p:p[2]<.045)
    i=np.argmin(P[:,1]); p=P[i]+N[i]*.002; n=o.chain('pend',[p,p+[0,-.012,.003],p+[0,-.026,.005]],'spine_03',radius=.006); o.bits.add(*torus(p-[0,.004,0],(1,0,0),.0035,.001,7,3),'gold',GOLD,bone=n[0]); o.bits.add(*charm(np.array([(0,1),(-.72,0),(0,-1),(.72,0)]),p-[0,.017,-.002],N[i],.0115,.006,bevel=.55),'gold',(1,.80,.36),emit=.25,bone=n[1])
    hoop(o,.027,.0021)
ctop=lambda P:1.106+.016*np.exp(-(P[:,0]/.045)**2)*sm(-.02,.04,P[:,2])-P[:,1]
cbot=lambda P:P[:,1]-(.972-.022*np.exp(-(P[:,0]/.045)**2)*sm(-.02,.04,P[:,2]))
def corset(topf,botf,under,gap,bridge=0,it=30,lift=.0):
    """rigid bodice: smooth shell grown over the layer beneath"""
    m=suit(); m.drop((m.f['arm']>.35)[m.F].any(1)); X0=m.P.copy(); m.f['P0']=X0; 
    A=m.lap(); b=m.boundary; Y=smooth(X0,A,it,.6,mask=np.where(b,0,1.)); m.f['P0']=Y; m.split(topf(m.f['B']),keep=True); m.split(botf(m.f['B']),keep=True); m.split(m.f['B'][:,2]-ZC(m.f['B'][:,1]),seam=lambda p:np.ones(len(p),bool)); m.X=m.f['P0'].copy(); A=m.lap(); b=m.boundary; TVF=(np.r_[TV,under.X],np.r_[tri(TF),under.F+len(TV)])
    e,cn=uedges(m.F); e=e[cn==1]; nn=len(m.P); Ab=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(nn,nn)); Ab=sp.diags(1/np.maximum(np.asarray(Ab.sum(1)).ravel(),1))@Ab; bm=np.where(b,1.,0.)
    for k in range(5):
        m.X=smooth(m.X,A,10,.6,mask=1-bm); m.X=smooth(m.X,Ab,8,.5,mask=bm); m=settle(m,0,0,gap*(1 if k<4 else .8),TVF)
    m.X=smooth(m.X,A,2,.4,mask=1-bm); m.X=smooth(m.X,Ab,3,.5,mask=bm)
    s=Surf([(under.X,under.F)])
    m.kind='corset'; return m
def corset_item(o,c,ntri,base=(.050,.048,.062)):
    base=np.array(base)
    def f(q):
        P=q.B; P_=q.X; th=np.arctan2(P_[:,0],P_[:,2]-.0); w=2*np.pi/16; a=(th+np.pi+w/2)%w-w/2; r=.125; bone=band(a*r,0,.010,.0014); lace=noise2(q.s,q.t,120,3); br=rib(a*r+.5,.0062); col=np.tile(base,(len(th),1)); col=mix(col,np.array((.13,.125,.16)),br*.45*(1-bone)); h=bone*.0016+br*.00030*(1-bone)
        for d_ in(.0062,-.0062): st=stitch(abs(a*r-d_),q.t,0,.0055,.0007); col=mix(col,(.30,.29,.36),st*.8)
        tr=sm(.0085,.0075,q.d)*(abs(P[:,0])>-1); edge=sm(.0082,.0074,np.minimum(q.topd,q.botd)); col=mix(col,(.085,.08,.10),edge); h=h*(1-edge)+edge*(.0017+.0003*rib(q.s,.004)); sat=np.exp(-((a*r)/.0035)**2)*bone; col=col+sat[:,None]*.05; ctr=sm(.013,.011,abs(P[:,0]))*(P[:,2]>.02); col=mix(col,(.02,.02,.028),ctr*(1-edge)); h=h-ctr*.0016*(1-edge); return tone(col,q,.2,.1),h,.50-.18*bone-.08*edge+.1*(lace-.5)
    P=c.f['B']; fr=(P[:,2]>0); c.f['topd']=ctop(P); c.f['botd']=cbot(P)
    o.add('corset',c,ntri,f,1.15,hems=[dict(where=lambda p:p[:,1]>-1,th=.0042,depth=.010,steps=())],ws=10)
def front_lacing(o,c,y0=1.112,y1=.965,n=7,w=.0145,col=(.10,.10,.13)):
    s=Surf([(c.X,c.F)]); ys=np.linspace(y0,y1,n); g=lambda x,y,h:(lambda q:(q[0]+q[1]*h,q[1]))(s.front(x,y))
    for i,y in enumerate(ys):
        for x in(-1,1): p,m=g(x*w,y,.0008); o.bits.add(*ring(p,m,.0055,.0030),'silver',SILVER)
        if i<n-1:
            for x in(-1,1): q=[g(x*w*(1-2*t),y+(ys[i+1]-y)*t,.0022+.0016*(x>0)*np.sin(np.pi*t)) for t in(0,.33,.67,1)]; P,F=tube([a[0] for a in q],.0017,4,normals=[a[1] for a in q],caps=False); o.bits.add(P,F,'gloss',col)
    p,m=g(0,ys[-1]-.002,.004)
    for s_ in(1,-1):
        q=[p,p+[s_*.014,.009,.004],p+[s_*.029,.004,.006],p+[s_*.024,-.010,.007],p+[s_*.008,-.006,.004],p]; P,F=tube(q,.0017,4,normals=np.tile(m,(6,1)),caps=False); o.bits.add(P,F,'gloss',col,at=p)
        q=[p,p+[s_*.006,-.022,.006],p+[s_*.012,-.045,.010],p+[s_*.010,-.066,.011]]; P,F=tube(q,.0017,4,normals=np.tile(m,(4,1))); o.bits.add(P,F,'gloss',col,at=p); o.bits.add(*cone(q[-1],(0,-1,0),.0026,.009,5),'silver',at=p)

def leg_chains(o,m,y0=.40,y1=.03,amt=.38,tag='trousers',stiff=.5):
    """a little lag in wide hems: front and back chain on each calf"""
    sf=Surf([(m.X,m.F)]); H=[]
    for s_,x in((1,'l'),(-1,'r')):
        for a,n in((.0,'f'),(np.pi,'b')):
            pts=[]
            for y in np.linspace(y0,y1,4): c=np.array([s_*ip(y,[0,.07,.50],[.165,.161,.134]),y,ip(y,[0,.07,.5],[.03,.026,.048])]); d=np.array([0,0,np.cos(a)]); h=sf.ray(c+d*.4,-d); pts.append(h[0] if h else c+d*.09)
            nm='w'+n+x; o.chain(nm,pts,'calf_'+x,'cloth',radius=.01,stiffness=stiff,damping=.4); H.append((nm,s_,np.cos(a)))
    def f(A,bi,tags):
        t=np.zeros(len(A['P']),bool); t[np.unique(A['I'][np.isin(tags,(tag,tag+'_hem'))])]=True; P=A['P']; a=amt*sm(y0,y1,P[:,1])*t; k=np.where(a>.002)[0]; l=np.clip((y0-P[k,1])/(y0-y1)*3,0,2.999); add=np.zeros((len(k),A['W'].shape[1])); zf=np.clip((P[k,2]-.03)/.16+.5,0,1); zf=zf*zf*(3-2*zf)
        for nm,s_,c in H:
            w=(P[k,0]*s_>0)*(zf if c>0 else 1-zf)
            for q in range(3): add[np.arange(len(k)),bi[f'{nm}_{q}']]+=w*np.clip(1-abs(l-.5-q),0,1)
        add/=np.maximum(add.sum(1,keepdims=True),1e-9); A['W'][k]=A['W'][k]*(1-a[k])[:,None]+add*a[k][:,None]
    o.pmods.append(f)
def edge_curve(m,where,n=160,step=None):
    """ordered points, normals and outward directions along one open edge of a mesh"""
    e=np.concatenate([np.stack([m.F[:,i],m.F[:,(i+1)%3]],1) for i in range(3)]); s=np.sort(e,1); _,inv,c=np.unique(s,axis=0,return_inverse=True,return_counts=True); e=e[c[inv.ravel()]==1]; e=e[where(m.X[e].mean(1))]; nx=dict(e.tolist()); a=e[0,0]; L=[a]
    while nx.get(L[-1],a)!=a and len(L)<5000: L.append(nx[L[-1]])
    N=vnormals(m.X,m.F); C=m.X[L]; T=nrm(np.roll(C,-1,0)-np.roll(C,1,0)); return C,N[L],-np.cross(N[L],T)
def fabric(col,weave=.0050,amp=.00022,rough=.72,seam=None,line=.6,trim=None,var=.12,twin=0,extra=None,dark=.35,light=.14):
    """plain dyed cloth with twill weave, seams, optional extra(q,col,h)->col,h,rough"""
    col=np.array(col)
    def f(q):
        n=noise(q.P,12,3); tw=twill(q.s,q.t,weave); a=np.tile(col,(len(n),1))*(1+var*(n-.5)*2+.10*(tw-.5))[:,None]; h=(tw-.5)*amp; r=rough+.1*(n-.5); a,h=edgeseam(q,h,a,seam,line=line,twin=twin)
        if extra: a,h,r=extra(q,a,h,r)
        return tone(a,q,dark,light),h,r
    return f
def slip(a,outer,gap):
    """move an inner layer under an outer one without creasing it"""
    e,_=uedges(a.F); n=len(a.X); A=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)); A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for g in(gap+.002,gap): a.X=a.X+smooth(tuck(a.X,outer,g,.03)-a.X,A,10,.6)
    return tuck(a.X,outer,gap*.6,.03)
def under(m,c,margin=.018):
    """cut away the inner layer m wherever the garment c hides it, so it can never show through"""
    from scipy.spatial import cKDTree
    bv=BVHTree.FromPolygons(c.X.tolist(),c.F.tolist()); d=cKDTree(c.X[c.boundary]).query(m.X)[0]; N=vnormals(m.X,m.F); k=np.zeros(len(m.X),bool)
    for i in np.where((d>margin)&(m.X[:,1]<c.X[:,1].max())&(m.X[:,1]>c.X[:,1].min()))[0]: k[i]=bv.ray_cast(Vector(m.X[i]-N[i]*.006),Vector(N[i]),.03)[0] is not None
    n=len(m.F); m.drop(k[m.F].all(1)); print('  hidden layer cut:',n-len(m.F),'of',n)
def into_boots(o,t,deep=.018):
    """slim the trouser ends so that they slide cleanly inside the boot shafts, and drop what is out of sight"""
    u=o.shoes[0]; top=u.X[:,1].max(); a0=u.X[u.X[:,1]>top-.012]; c0=(a0.max(0)+a0.min(0))/2; bv=BVHTree.FromPolygons(u.X.tolist(),u.F.tolist())
    th=np.linspace(-np.pi,np.pi,49); lim=[]
    for a in th:
        d=Vector((np.sin(a),0,np.cos(a))); lim.append(min((h[3] for y in np.linspace(top-deep,top-.004,6) if (h:=bv.ray_cast(Vector((c0[0],y,c0[2])),d,.2))[0] is not None),default=.05))
    X=t.X.copy(); s_=np.sign(X[:,0]); q=np.stack([X[:,0]*s_-c0[0],X[:,2]-c0[2]],1); R=np.linalg.norm(q,axis=1); L=np.interp(np.arctan2(q[:,0],q[:,1]),th,lim)-.0045; y=X[:,1]; L=L+.35*np.maximum(y-top-.004,0); k=(y<top+.09)&(R>L); f=np.where(k,L/np.maximum(R,1e-6),1.)
    X[:,0]=(c0[0]+q[:,0]*f)*s_; X[:,2]=c0[2]+q[:,1]*f; t.X=np.where((y<top+.09)[:,None],X,t.X); t.drop((t.X[:,1]<top-deep)[t.F].all(1))
def mirror_leg(t,y0=.50,y1=.62):
    """use the better draped leg (her left) for both trouser ends"""
    from scipy.spatial import cKDTree
    P=t.f['P0']; j=np.where(P[:,0]>.002)[0]; i=np.where((P[:,0]<-.002)&(t.f['B'][:,1]<y1))[0]; d,n=cKDTree(P[j]).query(P[i]*[-1,1,1],k=3); w=1/np.maximum(d,1e-6)**2; w/=w.sum(1,keepdims=True); k=(1-sm(y0,y1,t.f['B'][i,1]))[:,None]; print('  mirrored leg: worst match',d[:,0].max().round(4)); t.X[i]=t.X[i]*(1-k)+(t.X[j[n]]*w[...,None]).sum(1)*[-1,1,1]*k
def tidy(o,t,m,y): # drop trouser cloth nobody can see and keep layers in order
    t.drop((t.f['B'][:,1]>y)[t.F].all(1)); t.X=tuck(t.X,(m.X,m.F))
CHEST=lambda i,m_,t:1.28 if m_.f['B'][m_.F[t]][:,:,2].mean()>.03 and m_.f['arm'][m_.F[t]].mean()<.4 else .92
NECK=dict(where=lambda p:(p[:,1]>1.2)&(abs(p[:,0])<.13),th=.0035,depth=.016); HEM=lambda y:dict(where=lambda p:p[:,1]<y,th=.003,depth=.028)
CUFF=lambda th=.0025,d=.02:dict(where=lambda p:(abs(p[:,0])>.20)&(p[:,1]>.95),th=th,depth=d)
def trouser_hem(th=.0035,d=.015): return dict(where=lambda p:p[:,1]<.35,th=th,depth=d)
# ---------------------------------------------------------------- esin
def esin(o):
    red,white=np.array((.86,.08,.13)),np.array((.96,.96,.98)); sh=footwear(o,'sneaker',upper_paint((.93,.93,.95),cap=(.97,.97,.98),quarter=(.80,.10,.15),counter=(.62,.48,.90),thread=(.75,.75,.80),lining=(.85,.84,.90),rough=.42,tongue=(.88,.88,.92)),sole_paint((.95,.95,.97),(.62,.50,.86),stripe=(-.006,.0026,(.80,.10,.15)),y0=-.034),dens=(1.25,1.05)); laces(o,(.96,.96,.98),n=5,z1=.10,bow=True)
    t=trousers([(0,.08),(.25,.086),(.45,.079),(.62,.078),(.9,.088)],waist=.98,hem=(.082,.016),long=1.08,restr=1.05,ease=.004); drape(t,'esin_leg',[(sh[0],sh[1],.003)],frames=36,bend=.9,tension=18,mass=.28); settle(t)
    m=top([(.82,.040),(.90,.034),(1.0,.018),(1.08,.016),(1.14,.026),(1.2,.032),(1.27,.020),(1.34,.004)],back=[(.82,.030),(.90,.022),(1.0,.014),(1.10,.016),(1.2,.018),(1.27,.012),(1.34,.004)],side=[(.82,.036),(.90,.022),(1.0,.012),(1.08,.014),(1.2,.026),(1.27,.020),(1.34,.004)],
        sleeve=[(0,.062),(.1,.072),(.27,.080)],sleeve_end=.255,neck=neckV(1.318,.074,1.424),hem=.838,sleeve_long=1.10,resty=1.07,restx=1.06,shoulder=.007)
    drape(m,'esin_top',frames=38,bend=.9,tension=14,mass=.22); settle(m); D=flake(0,1.165,.062)
    def jersey(q):
        P=q.B; x,y=P[:,0],P[:,1]; fr=P[:,2]>.02; sl=q.ah<=0; hol=mesh_knit(q.s,q.t,.0064); col=np.tile(np.array((.060,.056,.080)),(len(x),1))*(1+.25*(noise(P,10,2)-.5)*2)[:,None]*(1-.42*hol)[:,None]; h=-hol*.0004
        def st(d,parts):
            nonlocal col,h
            for a,b_,cl in parts: k=sm(-.0005,.0005,d-a)*sm(.0005,-.0005,d-b_); col=mix(col,cl,k); h=h*(1-k)+k*(.0007+.0003*rib(q.s+q.t,.005))
        nd=np.where(fr,abs(x)*((1.40-1.318)/.074)+1.318-y,9)*.67; d=np.where(sl&(abs(x)>.13),9,np.minimum(nd,np.where(~fr,1.424-y,9))); st(d,((-.01,.0105,red),(.0105,.0140,white),(.0140,.0185,red)))
        st(np.where(sl,.255-q.sa,9),((.010,.019,red),(.021,.0255,white),(.0275,.0365,red))); st(np.where(~sl,y-.838,9),((.012,.018,red),(.020,.0235,white)))
        # side panels in deep violet mesh
        th=abs(np.arctan2(P[:,0],P[:,2]-ZC(P[:,1]))); k=band(th,np.pi/2,.62,.02)*(~sl)*sm(1.24,1.20,y)*(y>.866); col=mix(col,np.array((.20,.13,.36))*(1-.4*hol)[:,None],k)
        dd=D.dist(x,y,fr&~sl); col=mix(col,red,ink(dd,.0055)); col=mix(col,(.05,.02,.05),band(dd,.0,.0022,.0005)); col=mix(col,white,ink(dd,-.0008)); k=ink(dd,.0055); h=h*(1-k)+k*.0010+.0006*ink(dd,0); r=.50-.05*k+.14*hol
        col,h=edgeseam(q,h,col,None,line=.55); return tone(col,q,.38,.26),h,r
    def track(q,a,h,r):
        d=abs(q.zo); out=(abs(q.P[:,0])>abs(q.ql[:,0]))&(q.B[:,1]<.93); k=sm(.0145,.0138,d)*out; w=sm(.0052,.0045,d)*out; a=mix(a,red,k); a=mix(a,white,w); h=h*(1-k)+k*(.0008+.0005*w); pi=band(d,.0,.0,.001); return a,h,r-.12*k
    o.add('trousers',t,1550,fabric((.070,.066,.090),.0046,.00016,.58,None,line=.55,extra=track,light=.22),.72,hems=[trouser_hem()],ws=14); o.add('top',m,2900,jersey,CHEST,hems=[NECK,dict(where=lambda p:abs(p[:,0])>.18,th=.003,depth=.03,steps=(1.,)),HEM(.9)],ws=16); tidy(o,t,m,.876)
    # mesh sleeves and fingerless gloves
    a=top([(.8,.0),(1.4,0)],sleeve=[(0,.0),(.5,.0)],sleeve_end=.452,sleeve_long=1.16,restx=1.06,hem=.9); a.split(np.minimum(a.f['sa']-.185,a.f['arm']-.5),keep=True); a.f['P0']=a.f['P0']+vnormals(a.f['P0'],a.F)*.0015; a.pin=np.where(a.boundary,.9,.0); drape(a,'esin_slv',frames=26,bend=.35,tension=14,mass=.15); settle(a); a.X=slip(a,(m.X,m.F),.0045)
    def net(q):
        ang=np.arctan2(q.P[:,1]-q.qa[:,1],q.P[:,2]-q.qa[:,2])*.040; u,v=(ang+q.sa)/.0075,(ang-q.sa)/.0075; g=np.minimum(abs(frac(u)-.5),abs(frac(v)-.5)); hole=sm(.10,.22,g); col=mix(np.tile(np.array((.055,.05,.07)),(len(u),1)),np.array((.26,.17,.17)),hole*.75); h=-hole*.0004; col,h=edgeseam(q,h,col,None,line=.6); return tone(col,q,.35,.2),h,.62-.1*hole
    o.add('sleeve',a,620,net,.85,ws=6); gloves(o,(.050,.046,.064),accent=red)
    beads(o,Surf([(TV,TF)]),GOLD); hem_chains(o,m,.955,.838,amt=.30); hoop(o,.0085,.0016,k='esin',swing=False)
def gloves(o,col,accent):
    g=Mesh(BV[BI],BF,0); g=coords(g,BW[BI]); add_ax(g); W=g.M@g.W0; tip=weights_of(W,['index_','middle_','ring_','pinky_','thumb_02','thumb_03']); g.f['tip']=tip; g.f['wr']=g.f['sa']
    g.split(np.minimum(g.f['sa']-.425,g.f['ax']-.3),keep=True); g.split(.50-g.f['tip'],keep=True); g.f['P0']=g.P+vnormals(g.P,g.F)*.0024; y=g.f['B']; hx=g.f['B']; # seam between palm and back of the hand
    Hn=vnormals(g.P,g.F); hd=nrm(np.array([.55,.45,.35])); 
    c=np.array([.445,1.0,.20]); s_=np.sign(g.P[:,0]); q=np.stack([g.P[:,0]*s_,g.P[:,1],g.P[:,2]],1); palm=nrm(np.cross(HEAD[B['pinky_01_l']]-HEAD[B['hand_l']],HEAD[B['index_01_l']]-HEAD[B['hand_l']])); ctr=HEAD[B['middle_01_l']]*.5+HEAD[B['hand_l']]*.5; g.split((q-ctr)@palm+.001,seam=lambda p:np.ones(len(p),bool)); g.X=g.f['P0'].copy(); col,accent=np.array(col),np.array(accent)
    def f(q):
        n=noise(q.P,60,3); rb=rib(np.arctan2(q.P[:,1]-q.qa[:,1],q.P[:,2]-q.qa[:,2])*.03,.0042); cuff=sm(.452,.449,q.sa); a=np.tile(col,(len(n),1))*(.9+.2*n)[:,None]; h=cuff*(.0008+.0004*rb); a=mix(a,accent,band(q.sa,.447,.0035,.0006)); e=sm(.30,.42,q.tip); h=h+e*.0006; a=a*(1+.5*band(q.tip,.36,.05,.02))[:,None]; a,h=edgeseam(q,h,a,None,line=.7); return a,h,.66-.1*n
    o.add('glove',g,900,f,.95,ws=2)
def beads(o,surf,col,y0=1.398,y1=1.440,r=.0062,n=None,finish='gold'):
    P,N=surf.ring(lambda a:y1-(y1-y0)*(1+np.cos(a))/2,120,r*.9,axis=lambda y:np.array([0,y,.0])); P=hang(P,surf,r*.9,it=60,g=.0003)[0]; Q,NN=resample(P,r*2.03,True,N)
    for i,p in enumerate(Q): k=r*(1.18 if i==int(np.argmax(Q[:,2])) else 1); o.bits.add(*sphere(p,k,6,4 if p[2]>.02 else 3,(1,1,1)),finish,col)
    return Q,NN
# ---------------------------------------------------------------- hilal
def hilal(o):
    navy,white=np.array((.095,.150,.330)),np.array((.93,.95,1.)); sh=footwear(o,'sneaker',upper_paint((.94,.95,.97),cap=(.98,.98,1.),quarter=(.80,.84,.93),counter=(.12,.18,.38),thread=(.62,.68,.82),lining=(.55,.62,.80),rough=.40,tongue=(.90,.92,.96)),sole_paint((.96,.96,.98),(.70,.75,.88),stripe=(-.007,.0026,(.12,.18,.38)),y0=-.034),ntri=(760,360),dens=(1.25,1.05)); laces(o,(.97,.97,1.),n=4,z1=.108,bow=False)
    t=trousers([(0,.08),(.22,.078),(.40,.066),(.60,.082),(.9,.122)],waist=.97,hem=(.080,.0),long=1.05,restr=1.05,ease=.0035); drape(t,'hilal_leg',[(sh[0],sh[1],.003)],frames=36,bend=1.4,tension=20,mass=.3); settle(t)
    m=top([(.84,.012),(.92,.010),(1.0,.008),(1.08,.008),(1.14,.013),(1.2,.014),(1.27,.010),(1.34,.004)],back=[(.84,.010),(.92,.006),(1.0,.008),(1.08,.010),(1.2,.010),(1.27,.008),(1.34,.004)],side=[(.84,.010),(.92,.006),(1.0,.005),(1.1,.007),(1.2,.012),(1.34,.004)],sleeve=[(0,.050),(.12,.054),(.24,.052),(.36,.047),(.425,.036),(.46,.032)],sleeve_end=.455,neck=crew(1.450,1.462),hem=.875,sleeve_long=1.12,resty=1.05,restx=1.04,neck_ease=.011,cuff=(.022,.034),shoulder=.003)
    m.pin=np.maximum(m.pin,sm(.905,.895,m.f['B'][:,1])*.8); drape(m,'hilal_top',frames=36,bend=1.0,tension=18,mass=.25); settle(m); yoke=lambda P:1.262+.055*sm(.03,.16,abs(P[:,0]))
    def jacket(q):
        P=q.B; x,y=P[:,0],P[:,1]; fr=P[:,2]>ZC(y); sl=q.ah<=0; n=noise(P,11,3); tw=twill(q.s,q.t,.0046); col=np.tile(navy,(len(x),1))*(.88+.24*n+.08*(tw-.5))[:,None]; h=(tw-.5)*.00008
        dk=np.array((.055,.085,.205)); ua=(q.qa[:,1]-y); side=band(abs(np.arctan2(x,P[:,2]-ZC(y))),np.pi/2,.52,.01)*(~sl)*(y<1.255); col=mix(col,dk,side); yo=(y-yoke(P))*fr*(~sl); col=mix(col,dk*1.15,sm(0,.0008,yo)*(y<1.408)*fr*(~sl))
        def pipe(d,w=.0030):
            nonlocal col,h
            k=sm(w,w-.0010,abs(d)); col=mix(col*(1-.45*band(abs(d),w+.001,.002,.0008))[:,None],white,k); h=h*(1-k)+k*.0016*np.sqrt(np.clip(1-(d/w)**2,0,1))
        pipe(np.where(fr&~sl&(abs(x)>.005),y-yoke(P),9)); top_=np.arctan2(P[:,2]-q.qa[:,2],y-q.qa[:,1])*.045; pipe(np.where(sl&(q.sa<.430),top_,9)); pipe(np.where((abs(x)<.075)&(y>1.3),y-(1.412-.012*fr),9),.0022)
        rb=rib(np.where(sl,np.arctan2(P[:,2]-q.qa[:,2],y-q.qa[:,1])*.034,q.s),.0062); cu=np.maximum(sl*sm(.4335,.4345,q.sa),(~sl)*sm(.9005,.8995,y)); h=h*(1-cu)+cu*(rb*.0010-.0004); col=mix(col,dk*(.75+.5*rb)[:,None],cu); pipe(np.where(sl,q.sa-.4335,np.where(y<1.2,y-.9005,9)),.0016)
        col,h=edgeseam(q,h,col,None,line=.6); return tone(col,q,.38,.18),h,.56+.12*cu+.08*(n-.5)
    def pi(q,a,h,r):
        d=q.zo; out=(abs(q.P[:,0])>abs(q.ql[:,0])); k=sm(.0032,.0022,abs(d))*out; e=band(abs(d),.0042,.002,.0008)*out; a=mix(a*(1-.45*e)[:,None],white,k); return a,h*(1-k)+k*.0016,r-.1*k
    o.add('trousers',t,2300,fabric(navy,.0046,.00008,.58,None,line=.6,extra=pi,light=.18),.74,hems=[trouser_hem()],ws=14); o.add('top',m,4100,jacket,CHEST,hems=[NECK,CUFF(),HEM(.92)],ws=8); tidy(o,t,m,.935)
    surf=Surf([(m.X,m.F)]); zip_strip(o,surf,.882,1.446,tape=(.045,.07,.17),n=36)
    # glowing crescent and star, stitched on her left chest
    p,n=surf.front(.064,1.215,.0010); o.bits.add(*charm(crescent(13),p,n,.0245,.0036,bevel=.88,up=(-.35,1,0),back=False),'gloss',(.92,.95,1.),emit=.45); p,n=surf.front(.0835,1.2255,.0014); o.bits.add(*charm(star(4,.30),p,n,.0085,.003,bevel=.7,back=False),'gloss',(1,1,1),emit=.6)
    leg_chains(o,t); e=earlobe('hilal')
    for s_,x in((1,'l'),(-1,'r')):
        a=e*[s_,1,1]; n=o.chain('e'+x,[a,a+[s_*.001,-.012,0],a+[s_*.002,-.026,0]],'head',radius=.004,stiffness=.1,damping=.2); o.bits.add(*sphere(a+[s_*.0015,0,0],.0030,6,3),'silver',SILVER,bone='head'); o.bits.add(*tube([a,a+[s_*.001,-.013,0]],.0009,3,normals=[(0,0,1)]*2),'silver',SILVER,bone=n[0]); o.bits.add(*charm(crescent(6),a+[s_*.0016,-.020,0],(s_*.55,0,1),.0072,.0024,up=(0,1,0)),'silver',SILVER,emit=.12,bone=n[1])
# ---------------------------------------------------------------- sueda
def sueda(o):
    cream=(.90,.84,.73); sh=footwear(o,'boot',upper_paint(cream,cap=None,quarter=(.86,.79,.67),counter=(.84,.77,.65),thread=(.66,.55,.40),lining=(.96,.93,.86),rough=.70,boot=True,suede=True),sole_paint((.88,.82,.70),(.55,.42,.28),stripe=None,grooves=(-.0105,),y0=-.054),top=.175); laces(o,(.72,.58,.40),n=3,z1=.122,bow=False)
    t=trousers([(0,.08),(.25,.090),(.45,.092),(.62,.096),(.9,.110)],waist=.965,hem=(.076,.0),long=1.07,restr=1.05,ease=.004); drape(t,'sueda_leg',[(sh[0],sh[1],.003)],frames=36,bend=2.0,tension=22,mass=.35); settle(t); mirror_leg(t)
    m=top([(.84,.002),(1.1,.002),(1.2,.003),(1.34,.002)],sleeve=[(0,.040),(.12,.042),(.24,.040),(.36,.034),(.46,.026)],sleeve_end=.458,neck=crew(1.448,1.462),hem=.93,sleeve_long=1.17,restx=1.03,neck_ease=.004,cuff=(.014,.030)); m.pin=np.maximum(m.pin,sm(1.19,1.15,m.f['B'][:,1])*(m.f['arm']<.4)); drape(m,'sueda_top',frames=32,bend=.35,tension=16,mass=.18); settle(m)
    def marble(q):
        P=q.P; w=noise(P,7,3,2)-.5; v=noise(P+w[:,None]*.10,13,4,1); r1=np.exp(-((v-.5)/.028)**2); r2=np.exp(-((noise(P+w[:,None]*.08,21,3,5)-.52)/.022)**2); col=mix(np.tile(np.array((.235,.145,.105)),(len(v),1)),np.array((.42,.28,.20)),sm(.35,.68,v)); col=mix(col,np.array((.62,.46,.34)),r1*.55); col=mix(col,np.array((.15,.085,.065)),r2*.45); g=np.abs(frac(q.s/.0045)-.5)+np.abs(frac(q.t/.0045)-.5); h=-sm(.3,.1,g)*.00012; col=col*(1-.08*sm(.35,.1,g))[:,None]
        y=q.B[:,1]; nk=(y>1.38)&(q.ax<.09); rb=rib(np.arctan2(P[:,0],P[:,2])*.055,.0055); h=np.where(nk,h+rb*.0006,h); fold=band(y,1.425,.003,.002)*nk; h=h-fold*.0012; col=col*(1-.35*fold)[:,None]; col,h=edgeseam(q,h,col,None,line=.7); return tone(col,q,.34,.12),h,.50+.1*v
    o.add('trousers',t,1600,jeans_paint((.36,.50,.67),(.80,.87,.92),None,thread=(.86,.76,.58),fade=.6,wash=.05),.74,hems=[trouser_hem(.004)],ws=14); o.add('top',m,1750,marble,lambda i,m_,t_:.95,hems=[dict(NECK,where=lambda p:(p[:,1]>1.33)&(abs(p[:,0])<.13)),CUFF(.002,.016)],ws=6)
    bust=lambda P:1.226+.026*np.exp(-((abs(P[:,0])-.066)/.038)**2)*sm(-.01,.05,P[:,2])-.020*sm(.0,-.06,P[:,2])-.010*np.exp(-(P[:,0]/.02)**2)*sm(0,.05,P[:,2]); low=lambda P:.878-.030*np.exp(-(P[:,0]/.06)**2)*sm(-.02,.05,P[:,2])+.012*sm(.05,.13,abs(P[:,0]))
    c=corset(lambda P:bust(P)-P[:,1],lambda P:P[:,1]-low(P),m,.0050,it=26); c.f['topd']=bust(c.f['B'])-c.f['B'][:,1]; c.f['botd']=c.f['B'][:,1]-low(c.f['B'])
    def bodice(q):
        P=q.X; y=q.B[:,1]; fr=sm(-.01,.03,P[:,2]); x=abs(P[:,0]); wst=ip(y,[.87,.96,1.04,1.13,1.25],[1.25,1.05,.86,1.0,1.12]); th=np.arctan2(P[:,0],P[:,2]-.0); lines=[np.where(P[:,2]>0,x-.052*wst,9),(abs(th)-np.pi/2)*.115,np.where(P[:,2]<0,x-.045*wst,9),np.where(P[:,2]>0,x-.094*wst,9)]; cf=np.where(P[:,2]>0,x,9); d=np.min([abs(l) for l in lines],0)
        wear=.42+.45*np.clip(q.cav,0,1)-.3*np.clip(-q.cav,0,1)+.7*(noise(P,17,3)-.5)+.22*fr*np.exp(-((y-1.17)/.05)**2)*np.exp(-((x-.066)/.035)**2); wear=wear+.35*band(d,.0045,.004,.002)-.35*sm(.0014,.0004,d)
        col,h=denim(q,q.s,q.t,P,np.array((.25,.38,.56)),np.array((.70,.81,.90)),wear,.0050); thr=np.array((.93,.88,.76))
        for l in(d,): col=col*(1-.45*sm(.0016,.0003,l))[:,None]; h=h-.0013*sm(.0020,.0003,l)+.0007*sm(.008,.002,l); s1=stitch(l,q.t,.0042,.0066,.0010); col=mix(col,thr,s1*.9); h=h+s1*.0004
        for e_ in(q.topd,q.botd): col=mix(col,np.array((.90,.88,.80)),sm(.0060,.0015,e_)*.75*(.6+.8*noise2(q.s,q.t,400,2))); s1=stitch(e_,np.arctan2(P[:,0],P[:,2])*.12,.0105,.0066,.0010); col=mix(col,thr,s1*.9); h=h+s1*.0004
        k=sm(.0008,.0003,cf); col=col*(1-.4*k)[:,None]; return tone(col,q,.22,.10),h,.80
    o.add('corset',c,1050,bodice,1.22,hems=[dict(where=lambda p:p[:,1]>-1,th=.0045,depth=.01,steps=())],ws=8); tidy(o,t,c,.925); under(m,c); rng=np.random.default_rng(5)
    C,N,O=edge_curve(c,lambda p:p[:,1]>1.1); fringe(o.bits,C-O*.002,N,O,.0135,.0011,190,(.95,.92,.82),rng,closed=True,lift=.55,spread=.55); C,N,O=edge_curve(c,lambda p:p[:,1]<.95); fringe(o.bits,C-O*.002,N,O,.0095,.0010,120,(.93,.90,.80),rng,closed=True,lift=.35,spread=.5)
    surf=Surf([(m.X,m.F),(c.X,c.F),(TV,TF)]); y0=1.02 # press studs down the front
    for y in np.linspace(1.185,.90,7): p,n=surf.front(0,y,.0002); o.bits.add(*sphere(p,.0048,7,4,(1,1,.55)),'silver',(.86,.84,.80))
    P,N=necklace(o,surf,1.292,width=.052,r=.0042,it=160); chain(o.bits,P,N,L=.0225,wd=.0064,r=.0021,a=6,b=3,closed=True,bars=False,col=SILVER,plain=lambda p:p[2]<.02); i0=int(np.argmin(P[:,1])); n_=len(P); per=np.linalg.norm(np.roll(P,-1,0)-P,axis=1).mean()
    for j,(ds,sz) in enumerate(((0,.0195),(.031,.0135),(-.031,.0135),(.060,.0110),(-.060,.0110),(.088,.0095),(-.088,.0095))):
        i=(i0+int(round(ds/per)))%n_; p=P[i]+N[i]*.0035; q=p+[0,-.006,0]
        if j==0: b=o.chain('heart',[p,p+[0,-.016,.004],p+[0,-.044,.008]],'spine_03',radius=.008); bb=b[1]; o.bits.add(*torus(q,(1,0,.2),.0045,.0013,7,3),'silver',SILVER,bone=b[0])
        else: bb=None
        o.bits.add(*charm(HEART,p-[0,.008+sz*.85,0]+N[i]*.003,nrm(N[i]*[1,.2,1]+[0,0,.4]),sz,sz*.52,bevel=.68),'silver',SILVER if j else (1,.97,.98),emit=.04,bone=bb,at=p)
    hoop(o,.0145,.0021,'silver',SILVER,k='sueda'); leg_chains(o,t)
# ---------------------------------------------------------------- zoktay
def zoktay(o):
    blk=np.array((.050,.052,.066)); blue=np.array((.16,.52,1.)); sh=footwear(o,'boot',upper_paint((.062,.062,.075),cap=(.085,.085,.10),quarter=(.050,.050,.062),counter=(.085,.085,.10),thread=(.30,.34,.44),lining=(.10,.10,.14),rough=.34,boot=True,grain=.0003),sole_paint((.070,.070,.082),(.05,.05,.06),stripe=(-.0095,.0022,(.16,.46,.95)),grooves=(-.0105,-.020),y0=-.054,rough=.5),top=.285,ntri=(640,290),dens=(1.2,1.05)); boot_kit(o)
    t=trousers([(0,0),(.9,0)],waist=1.0,hem=.215,cut=.215,long=1.0,ease=.0065,restr=1.05); t.f['rest'][:,1]-=np.clip(.78-t.f['B'][:,1],0,1)*.10; t.pin=np.maximum(t.pin,sm(.25,.225,t.f['B'][:,1])*.9); drape(t,'zoktay_leg',frames=34,bend=.55,tension=18,mass=.25); settle(t); into_boots(o,t)
    m=top([(.88,.009),(.97,.005),(1.04,.005),(1.14,.010),(1.2,.010),(1.34,.004)],sleeve=[(0,.047),(.24,.045),(.46,.034)],sleeve_end=.45,neck=crew(1.452,1.464),hem=.925,sleeve_long=1.10,resty=1.03,restx=1.03,neck_ease=.008,cuff=(.012,.032)); m.pin=np.maximum(m.pin,sm(.955,.945,m.f['B'][:,1])*.7); drape(m,'zoktay_top',frames=32,bend=.8,tension=20,mass=.25); settle(m)
    def panel(q):
        P=q.P; y=q.B[:,1]; x=abs(P[:,0]); sl=q.ah<=0; fr=P[:,2]>ZC(y); wst=ip(y,[.92,1.04,1.15,1.25,1.35],[1.08,.86,1.05,1.12,1.0]); L1=np.where(~sl&(y<1.40),x-np.where(fr,.057,.05)*wst,9); L2=np.where(~sl&(y<1.24),(abs(np.arctan2(P[:,0],P[:,2]-ZC(y)))-np.pi/2)*.115-.02,9); L3=np.where(~sl&fr&(y>1.2),(y-1.300)-.35*(x-.05),9)*(1); n=noise(P,14,3); lt=leather(P,230); inner=sm(-.0004,.0004,-L1)*(~sl)*(y<1.4); col=np.tile(blk,(len(x),1))*(.9+.25*n)[:,None]; col=mix(col,np.array((.078,.080,.100))*(1+.3*(rib(y*1.0,.0075)-.5))[:,None],inner*fr); h=(lt-.5)*.00016*(1-inner)+inner*fr*rib(y,.0075)*.0004
        for d,g in((L1,1.),(L2,.35),(np.where(fr&~sl&(x>.057*wst),L3,9),.35)):
            k=sm(.0021,.0012,abs(d)); col=mix(col,blue*(.55*g+.12),k*(.85 if g==1 else .6)); h=h*(1-k)+k*.0014; st=stitch(abs(d),y+x,.0058,.0060,.0008); col=mix(col,(.34,.38,.50),st*.75)
        cb=(y>1.405)&(x<.09); h=h+cb*band(y,1.41,.002,.001)*-.001; col,h=edgeseam(q,h,col,None,line=.6); return tone(col,q,.35,.22),h,.56+.12*n+.08*inner*fr
    def pant(q,a,h,r):
        y=q.B[:,1]; out=(abs(q.P[:,0])>abs(q.ql[:,0]))&(y<.93); d=abs(q.zo+.004*0); k=sm(.0135,.0128,d)*out; a=mix(a,np.array((.105,.108,.135)),k); st=stitch(d,y,.0110,.006,.0009)*out; a=mix(a,(.40,.44,.55),st*.8); h=h+k*.0010+st*.0003; kn=band(y,.535,.004,.002)+band(y,.43,.004,.002); pk=band(np.where(q.P[:,2]>.0,(y-.868)+1.1*(abs(q.P[:,0])-.075),9),0,.003,.0015)*sm(.055,.06,abs(q.P[:,0]))*(y>.80); fly=band(np.where(q.P[:,2]>.0,q.P[:,0]-.017*sm(.80,.83,y),9),0,.0018,.001)*sm(.815,.83,y); kn=np.maximum(kn*(q.P[:,2]>.03),np.maximum(pk,fly)); h=h-kn*.0009; a=a*(1-.3*kn)[:,None]; return a,h,r-.08*k
    o.add('trousers',t,1650,fabric((.064,.064,.080),.0048,.00022,.66,None,line=.6,extra=pant,light=.26),.80,ws=4); o.add('top',m,2250,panel,lambda i,m_,t_:1.25 if m_.f['B'][m_.F[t_]][:,:,2].mean()>.03 and m_.f['arm'][m_.F[t_]].mean()<.4 else .78,hems=[NECK,CUFF(.002,.014),HEM(.95)],ws=6); tidy(o,t,m,.985)
    surf=Surf([(m.X,m.F)]); zip_strip(o,surf,.930,1.415,tape=(.035,.036,.048),n=34); legs=Surf([(t.X,t.F)]); allS=Surf([(m.X,m.F),(t.X,t.F),(TV,TF)])
    # belt
    P,N=legs.ring(lambda a:.905-.006*np.cos(a),44,.0046); P=smooth_ring(P,2); q,f,u=ribbon(P,N,[(-.0135,-.0012),(-.0125,.0022),(.0125,.0022),(.0135,-.0012)],True); f,u=face_out(q,f,u,N[0],P[0]); bl=Hard(q,f); bl.f['ac']=np.tile([-1.,-.9,.9,1.],44); bl.f['al']=np.repeat(np.arange(44)/44*.95,4)
    def lea(q_): a=np.tile(np.array((.075,.070,.082)),(len(q_.ac),1)); lt=leather(q_.X,300); st=stitch(1-abs(q_.ac),q_.al,.28,.0062,.06); return mix(a*(.85+.3*lt)[:,None],(.42,.46,.58),st*.8),(lt-.5)*.0003+st*.0003,.38+.1*lt
    o.add('belt',bl,None,lea,.8,uv=u,ws=0); bs=Surf([(bl.X,bl.F)]); p,n=bs.front(0,.899,.0018); o.bits.add(*torus(p,n,1,.0024,10,4,sx=.020,sy=.0165),'silver',SILVER); o.bits.add(*charm(BOLT,p+n*.002,n,.0135,.004,bevel=.7),'silver',(.75,.88,1.),emit=.35,at=p)
    for a in np.linspace(.45,2*np.pi-.45,11): d=np.array([np.sin(a),0,np.cos(a)]); h=bs.ray(np.array([0,.905-.006*np.cos(a),ZC0(.905)])+d*.4,-d); o.bits.add(*cone(h[0],h[1],.0052,.0062,5),'silver',SILVER)
    # eyelets down the outseam and swagged hip chains
    for s_ in(1,-1):
        for y in np.linspace(.835,.655,6): c=np.array([s_*.09,y,ip(y,[.5,.89],[.048,.016])-.004]); h=legs.ray(c+[s_*.3,0,0],np.array([-s_,0,0.])); o.bits.add(*ring(h[0]+h[1]*.0003,h[1],.0075,.0038,7),'silver',SILVER)
    def swag(a0,a1,drop,n=26):
        A=np.linspace(a0,a1,n); P_=[]
        for i,a in enumerate(A): y=.892-drop*np.sin(np.pi*i/(n-1)); d=np.array([np.sin(a),0,np.cos(a)]); h=Surf([(bl.X,bl.F),(t.X,t.F)]).ray(np.array([0,y,ZC0(y)])+d*.4,-d); P_.append(h[0]+h[1]*.0045)
        P_,N_=hang(P_,Surf([(bl.X,bl.F),(t.X,t.F)]),.004,closed=False,pins=(0,n-1),slack=1.02,it=120); chain(o.bits,P_,N_,L=.0215,wd=.0054,r=.0017,a=6,b=3,col=SILVER); return P_[0],P_[-1]
    p0,_=swag(.55,1.75,.070); swag(.62,1.70,.115)
    d=np.array([-1.,0,.32]); h=legs.ray(np.array([0,.888,.02])-nrm(-d)*0+nrm(d)*.4,-nrm(d)); p=h[0]+h[1]*.007; pts=[p+[-.002*i,-.046*i,.002*i] for i in range(5)]; b=o.chain('hip',pts,'pelvis',radius=.008,stiffness=.05,damping=.18); C=np.linspace(pts[0],pts[-1],20); chain(o.bits,C,np.tile(nrm(h[1]),(20,1)),L=.0215,wd=.0054,r=.0017,a=6,b=3,col=SILVER,bones=lambda i,q_:b[int(np.clip((pts[0][1]-q_[1])/.046,0,3))]); o.bits.add(*charm(BOLT,pts[-1]-[0,.018,0],h[1],.020,.005,bevel=.66),'silver',(.80,.90,1.),emit=.30,bone=b[-1])
    # chunky chain with the heart-bolt pendant
    P,N=necklace(o,Surf([(m.X,m.F),(TV,TF)]),1.296,width=.052,r=.0046,it=160); chain(o.bits,P,N,L=.0225,wd=.0064,r=.0023,a=7,b=3,closed=True,bars=False,col=SILVER,plain=lambda p_:p_[2]<.02); i=int(np.argmin(P[:,1])); p=P[i]+N[i]*.005; b=o.chain('pend',[p,p+[0,-.014,.003],p+[0,-.052,.006]],'spine_03',radius=.008); nn=nrm(N[i]*[0,.2,1]+[0,0,.4]); c=p-[0,.029,-.003]; o.bits.add(*torus(p-[0,.004,0],(1,0,0),.0052,.0016,7,3),'silver',SILVER,bone=b[0]); o.bits.add(*charm(HEART,c,nn,.0225,.0095,bevel=.70),'silver',(.88,.90,.97),bone=b[1]); o.bits.add(*charm(BOLT,c+nn*.0058,nn,.0135,.0035,bevel=.6,back=False),'gloss',(.40,.78,1.),emit=.9,bone=b[1])
def smooth_ring(P,k):
    for _ in range(k): P=P*.5+(np.roll(P,1,0)+np.roll(P,-1,0))*.25
    return P
def face_out(P,F,U,n,c):
    k=np.argmin(np.linalg.norm(P[F].mean(1)-c,axis=1)); a=P[F[k]]; return (F,U) if np.cross(a[1]-a[0],a[2]-a[0])@n>0 else (F[:,::-1],U[:,::-1])
def boot_kit(o,col=(.06,.06,.075),metal=SILVER,ys=(.150,.235),laced=True,stars=False):
    """straps with buckles round the shaft, plus lacing up the front"""
    S_=on_shoe(o); b=o.bits; k0=len(b.p)
    for y in ys:
        P=[];N=[]
        for a in np.linspace(0,2*np.pi,18,endpoint=False): d=np.array([np.sin(a),0,np.cos(a)]); h=S_.ray(np.array([.163,y,.022])+d*.2,-d); P.append(h[0]);N.append(nrm(h[1]*[1,.4,1]))
        q,f,u=ribbon(smooth_ring(np.array(P),1),N,[(-.0095,-.0002),(-.0085,.0050),(.0085,.0050),(.0095,-.0002)],True); f,u=face_out(q,f,u,N[0],P[0]); w='calf_l' if y>.14 else [('foot_l',.55),('calf_l',.45)]; b.add(q,f,'gloss' ,col,bone=w)
        d=nrm(np.array([.85,0,.55])); h=S_.ray(np.array([.163,y,.022])+d*.2,-d); n=nrm(h[1]*[1,.3,1]); p=h[0]+n*.0062
        if stars: b.add(*charm(star(5,.48),p,n,.0125,.005,bevel=.62),'silver',metal,emit=.06,bone=w)
        else: b.add(*torus(p,n,1,.0018,7,3,sx=.0098,sy=.0125),'silver',metal,bone=w); b.add(*tube([p-[0,.0115,0]*np.array([1,1,1.]),p+[0,.0115,0]],.0013,3,normals=[n,n]),'silver',metal,bone=w)
    b.mirror(k0)
# ---------------------------------------------------------------- lidya
def lidya(o):
    pink=np.array((.96,.55,.74)); sh=footwear(o,'boot',upper_paint((.95,.52,.72),cap=(.98,.64,.80),quarter=(.90,.42,.66),counter=(.90,.42,.66),thread=(1.,.86,.93),lining=(.98,.86,.92),rough=.28,boot=True),sole_paint((.99,.90,.95),(.85,.40,.62),stripe=(-.0095,.0024,(.95,.45,.70)),grooves=(-.0105,-.024),y0=-.054),top=.18); boot_kit(o,(.90,.40,.65),ys=(.112,),stars=True)
    t=trousers([(0,.08),(.25,.092),(.45,.094),(.62,.099),(.9,.114)],waist=.965,hem=(.088,-.014),long=1.07,restr=1.06,ease=.004); drape(t,'lidya_leg',[(sh[0],sh[1],.003)],frames=36,bend=1.4,tension=20,mass=.32); settle(t); mirror_leg(t)
    m=top([(.82,.022),(.90,.030),(1.0,.022),(1.08,.022),(1.14,.028),(1.2,.031),(1.27,.022),(1.34,.007)],back=[(.82,.018),(.90,.020),(1.0,.018),(1.10,.020),(1.2,.018),(1.27,.014),(1.34,.007)],side=[(.82,.016),(.90,.020),(1.0,.014),(1.08,.017),(1.2,.027),(1.27,.022),(1.34,.007)],sleeve=[(0,.060),(.12,.066),(.24,.064),(.36,.062),(.43,.042),(.47,.036)],sleeve_end=.458,neck=neckV(1.338,.066,1.420),hem=.838,sleeve_long=1.12,resty=1.06,restx=1.04,shoulder=.006,cuff=(.026,.040))
    y=m.f['B'][:,1]; m.pin=np.maximum(m.pin,sm(.878,.868,y)*.75); drape(m,'lidya_top',frames=36,bend=3.0,tension=18,mass=.45); settle(m,gap=.004); lil,flk=np.array((.70,.55,.86)),np.array((.95,.92,.94)); cols=np.array([(.99,.83,.35),(.98,.50,.70),(.97,.95,.97),(.42,.80,.95)])
    def knitted(q):
        P=q.B; y=P[:,1]; sl=q.ah<=0; a=np.where(sl,np.arctan2(P[:,2]-q.qa[:,2],y-q.qa[:,1])*.058,q.s); b_=np.where(sl,-q.sa,q.t); h0,c_,r_=knit(a,b_,.0165,.0122); rnd=frac(np.sin(c_*12.9898+r_*78.233)*43758.5453); rn2=frac(np.sin(c_*39.34+r_*11.13)*24634.63); col=np.tile(lil,(len(y),1))*(.86+.24*noise(q.P,16,3))[:,None]; col=mix(col,np.array((.80,.68,.93)),(rn2<.22)*.6); fk_=rnd<.085; col=np.where((fk_&(h0>.12))[:,None],cols[(rn2*3.999).astype(int)],col); col=mix(col,flk,sm(.60,.68,noise2(a,b_,330,2,3))*.45)
        bandm=np.maximum(sl*sm(.4315,.4325,q.sa),(~sl)*sm(.8790,.8780,y)); rb=rib(np.where(sl,np.arctan2(P[:,2]-q.qa[:,2],y-q.qa[:,1])*.045,q.s),.0098); h=(h0*.0034)*(1-bandm)+bandm*(rb*.0030); fz=noise2(a,b_,700,2,4)-.5; sh_=np.where(bandm>.5,.50+.55*rb,.50+.58*np.clip(h0,0,1)); col=mix(col,np.array((.93,.56,.78)),bandm*.85)*np.clip(sh_,0,1.06)[:,None]*(1+.18*fz)[:,None]; g=sm(.0028,.0004,q.d)*(q.d<.003); col=col*(1-.25*g)[:,None]; return tone(col,q,.25,.10),h+fz*.0003,.88+.08*fz
    def cord(q,a,h,r):
        th=np.arctan2(q.zo,(abs(q.P[:,0])-abs(q.ql[:,0]))); w=rib(q.s,.0072); fl=sm(.0,.05,q.B[:,1]*0+.05); a=a*(.70+.42*w)[:,None]; return a,h+w*.0009,r
    o.add('trousers',t,1340,fabric((.42,.20,.62),.0050,.00010,.70,(.72,.50,.90),line=.6,extra=cord,light=.18),.74,hems=[trouser_hem(.004)],M=(0,.35,0,.5),ws=14); o.add('top',m,2420,knitted,lambda i,m_,t_:1.15 if m_.f['arm'][m_.F[t_]].mean()<.4 else .95,hems=[CUFF(.005,.02),dict(where=lambda p:p[:,1]<.9,th=.005,depth=.03)],M=(0,.55,0,.5),ws=16); tidy(o,t,m,.876)
    # fuzzy collar
    C,N,O=edge_curve(m,lambda p:(p[:,1]>1.25)&(abs(p[:,0])<.14)); C,O=resample(C,.0155,True,O); N=np.array([Surf([(m.X,m.F)]).near(c,.05)[1] for c in C]); C=smooth_ring(C,2)+O*.002+N*.004; q,f=tube(C,.0125,7,closed=True,normals=N); col=Hard(q,f); n_=len(C); ii=np.arange(n_*7).reshape(n_,7); col.seams={tuple(sorted((int(ii[i,5]),int(ii[(i+1)%n_,5])))) for i in range(n_)}|{tuple(sorted((int(ii[0,j]),int(ii[0,(j+1)%7])))) for j in range(7)}
    def fur(q): v=noise(q.X,190,3); w=noise(q.X,60,2); return np.array((.99,.62,.80))*(.62+.62*v+.15*w)[:,None],(v-.5)*.0045,.95+0*v
    o.add('collar',col,None,fur,1.1,M=(0,1,0,.5),ws=0); rng=np.random.default_rng(9)
    for k,(d,cnt,L_) in enumerate(((N*.5+O*.2,26,.013),(N*.2-O*1.,40,.014),(N*.8-O*.4,30,.014))): fringe(o.bits,C+nrm(d)*.0110,nrm(d+N*.3),nrm(d),L_*.8,.0013,cnt,(1.,.62,.80),rng,closed=True,spread=.9,lift=.3,sheen=.5)
    surf=Surf([(m.X,m.F),(col.X,col.F),(TV,TF)]); P,N=necklace(o,surf,1.262,width=.060,r=.004,it=150); chain(o.bits,P,N,L=.0245,wd=.0058,r=.0018,a=5,b=3,closed=True,col=SILVER,plain=lambda p_:p_[2]<.045); i=int(np.argmin(P[:,1])); p=P[i]+N[i]*.004; b=o.chain('pend',[p,p+[0,-.014,.002],p+[0,-.056,.004]],'spine_03',radius=.007); o.bits.add(*torus(p-[0,.004,0],(1,0,0),.005,.0014,6,3),'silver',SILVER,bone=b[0]); sp_=np.array([(-.55,1),(-.85,.55),(0,-1.6),(.85,.55),(.55,1)]); o.bits.add(*charm(sp_,p-[0,.026,-.002],nrm(N[i]*[0,.2,1]),.0165,.008,bevel=.5),'silver',SILVER,emit=.05,bone=b[1])
    P,N=necklace(o,surf,1.305,width=.052,r=.0036,it=130); chain(o.bits,P,N,L=.0200,wd=.0044,r=.0014,a=5,b=3,closed=True,col=SILVER,plain=lambda p_:p_[2]<.05); i0=int(np.argmin(P[:,1])); per=np.linalg.norm(np.roll(P,-1,0)-P,axis=1).mean()
    for ds in(.034,-.034): i=(i0+int(round(ds/per)))%len(P); o.bits.add(*charm(HEART,P[i]-[0,.013,0]+N[i]*.004,nrm(N[i]*[1,.2,1]+[0,0,.3]),.0105,.0055),'silver',(1.,.86,.93),at=P[i])
    beanie(o,rng); hem_chains(o,m,.955,.838,amt=.30)
def beanie(o,rng):
    V=np.load(S+'/g3/data/base_lidya.npz')['V'][BI]; hs=Surf([(V,tri(BF))]); c=np.array([0,1.60,.030]); n=96; Hrim=lambda a:1.582+.026*(np.cos(a)*.5+.5)-.030*(np.sin(a/1.0)**2)*0-.036*(.5-.5*np.cos(a)); a=np.linspace(0,2*np.pi,n,endpoint=False)+np.pi; R=40; rows=np.zeros((R,n,3)); base=np.zeros((R,n))
    e0=np.array([np.arctan2(Hrim(x)-c[1],.095) for x in a]); E=[e0+(np.pi/2-.02-e0)*(i/(R-1))**.92 for i in range(R)]
    for i in range(R):
        for j in range(n):
            el=E[i][j]; d=np.array([np.cos(el)*np.sin(a[j]),np.sin(el),np.cos(el)*np.cos(a[j])]); h=hs.ray(c+d*.35,-d); base[i,j]=np.linalg.norm(h[0]-c) if h else .10
    from scipy.ndimage import gaussian_filter
    ell=lambda d:1/np.sqrt((d[...,0]/.083)**2+(d[...,1]/.092)**2+(d[...,2]/.104)**2); D3=np.array([[ [np.cos(E[i][j])*np.sin(a[j]),np.sin(E[i][j]),np.cos(E[i][j])*np.cos(a[j])] for j in range(n)] for i in range(R)]); base=np.maximum(gaussian_filter(base,(3,3),mode=('nearest','wrap')),ell(D3)*.97)
    t=np.linspace(0,1,R)[:,None]; brim=t<.20; off=.0185+.0065*sm(.215,.185,t)-.004*sm(.19,.0,t)*0+.022*sm(.35,.85,t)*(.6-.4*np.cos(a)[None])*(1-.45*sm(.80,1,t))+.004*np.sin(a*5+1)*sm(.3,.6,t)*sm(1.,.8,t); r=base+off; rows=c+D3*r[...,None]
    inn=[]; # rolled rim, inner face
    for k,(dr,dy) in enumerate(((-.0035,-.0025),(-.0085,-.001),(-.010,.006),(-.010,.018))): q=c+D3[0]*(r[0]+dr)[:,None]; q[:,1]+=dy; inn.append(q)
    G=np.concatenate([np.array(inn[::-1]),rows]); P,F=grid(G); L=len(G); idx=np.arange(L*n).reshape(L,n); ap=len(P); P=np.r_[P,[G[-1].mean(0)+[0,.0008,0]]]; F=np.r_[F,[[idx[-1,j],idx[-1,(j+1)%n],ap] for j in range(n)]]
    if (np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])*(P[F].mean(1)-c)).sum()<0: F=F[:,::-1]
    m=Hard(P,F); tt=np.r_[np.repeat(np.r_[[-.04,-.03,-.02,-.01],np.linspace(0,1,R)],n),1.]; al=np.r_[np.zeros((4,n)),np.r_[np.zeros((1,n)),np.cumsum(np.linalg.norm(np.diff(rows,axis=0),axis=2),0)]].ravel(); m.f['tt']=tt; m.f['al']=np.r_[al,al[-1]+.002]; m.f['th']=np.r_[np.tile(np.linspace(0,2*np.pi,n,endpoint=False),L),0]; m.f['cx']=np.sin(m.f['th']);m.f['cz']=np.cos(m.f['th'])
    cut=4+int(.205*R); se={tuple(sorted((int(idx[cut,j]),int(idx[cut,(j+1)%n])))) for j in range(n)}|{tuple(sorted((int(idx[i,0]),int(idx[i+1,0])))) for i in range(L-1)}|{tuple(sorted((int(idx[i,j]),int(idx[i+1,j])))) for i in range(cut,L-1) for j in(n//4,n//2,3*n//4)}|{(int(idx[-1,j]),ap) for j in(0,n//4,n//2,3*n//4)}; m.seams=se
    def croc(q):
        th=np.arctan2(q.cx,q.cz); s_=th*.112; crown=sm(.198,.205,q.tt); wd=2*np.pi*.112/32; h1,r_=shell(s_+np.pi*.112,q.al,wd,.0150); rb=rib(s_,2*np.pi*.112/76); fz=noise(q.X,420,2)-.5; h=crown*h1*.0040+(1-crown)*(rb*.0024); sh_=crown*(.46+.58*np.clip(h1,0,1))+(1-crown)*(.58+.46*rb); alt=(r_%2)*.5; col=mix(np.tile(np.array((.97,.56,.76)),(len(th),1)),np.array((.86,.58,.90)),alt*.8*crown); col=mix(col,np.array((.99,.70,.84)),(1-crown)*.6)*np.clip(sh_,0,1.05)[:,None]*(1+.22*fz)[:,None]; col=col*(1-.45*sm(-.006,-.03,q.tt))[:,None]; return col,h+fz*.0003,.88+.1*fz
    hw=lambda X:np.eye(len(BN))[np.full(len(X),B['head'])]; o.add('beanie',m,980,croc,1.15,weights=hw,M=(0,.55,0,.5),ws=0)
    sf=Surf([(m.X,m.F)]); at=lambda ang,y,o_=0.:(lambda d:(lambda h:(h[0]+h[1]*o_,h[1]))(sf.ray(np.array([0,y,.03])+d*.3,-d)))(np.array([np.sin(ang),0,np.cos(ang)])); rim=lambda ang:Hrim(ang)
    # spikes round the brim, star in front, two swags of chain
    for k,ang in enumerate(np.linspace(-2.5,2.5,17)):
        if abs(ang)<.12: continue
        p,n_=at(ang,rim(ang)+.016,-.0005); o.bits.add(*cone(p,n_,.0058,.0165,6),'silver',SILVER,bone='head')
    p,n_=at(0,rim(0)+.016,.003); b=o.chain('star',[p,p+[0,-.010,.002],p+[0,-.030,.003]],'head',radius=.004,stiffness=.3); o.bits.add(*charm(star(5,.46),p,n_,.0185,.0065,bevel=.5),'silver',(1.,.93,.97),emit=.18,bone='head'); o.bits.add(*charm(HEART,p-[0,.0265,-.003],n_,.0068,.004),'silver',SILVER,bone=b[1]); o.bits.add(*tube([p-[0,.012,0],p-[0,.022,-.002]],.001,3,normals=[n_,n_]),'silver',SILVER,bone=b[0])
    for s_ in(1,-1):
        A=np.linspace(.16,1.35,20)*s_; C=[];N=[]
        for i,x in enumerate(A): y=rim(x)+.022-.015*np.sin(np.pi*i/19); d=np.array([np.sin(x),0,np.cos(x)]); h=sf.ray(np.array([0,max(y,rim(x)+.002),.03])+d*.3,-d); q=h[0]+h[1]*.0045; q[1]=y; C.append(q);N.append(h[1])
        chain(o.bits,np.array(C),np.array(N),L=.0235,wd=.0048,r=.0014,a=5,b=3,col=SILVER,bones=lambda i,q:'head')
        x=1.35*s_; p,n_=at(x,rim(x)+.006,.006); L_=.200; pts=[p+np.array([s_*.004*i,-L_/4*i,.004*i]) for i in range(5)]; b=o.chain('dl' if s_>0 else 'dr',pts,'head',radius=.007,stiffness=.04,damping=.16)
        for off,ln in(((0,0,0),1.),((0,.004,-.013),.62)):
            C=np.linspace(pts[0],pts[0]+(pts[-1]-pts[0])*ln,20)+np.array(off); chain(o.bits,C,np.tile([s_*1.,0,.3],(20,1)),L=.0250,wd=.0050,r=.0015,a=5,b=3,col=SILVER,bones=lambda i,q,b=b,y0=pts[0][1]:b[int(np.clip((y0-q[1])/(L_/4),0,3))]); q=C[-1]; o.bits.add(*charm(HEART if ln==1 else star(5,.45),q-[0,.011,0],(s_*.6,0,.8),.0105,.005),'silver',(1.,.88,.94),emit=.05,bone=b[int(np.clip((pts[0][1]-q[1]-.001)/(L_/4),0,3))])
