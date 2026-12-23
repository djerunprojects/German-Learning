"""Procedural fabric shaders evaluated per texel. All lengths in metres; colours sRGB 0..1."""
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_vol=np.random.default_rng(7).random((48,48,48)).astype(np.float32)
def noise(P,f,o=3,seed=0):
    r=0;a=.5;n=0
    for k in range(o): r=r+a*map_coordinates(_vol,(np.asarray(P)*f*2**k+seed*7.3+k*3.1).T%48,order=1,mode='grid-wrap');n+=a;a*=.5
    return r/n
def noise2(s,t,f,o=3,seed=0): return noise(np.stack([s,t,0*s+seed*.37],1),f,o,seed)
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def mix(a,b,t): t=np.asarray(t); return np.asarray(a)*(1-t[...,None])+np.asarray(b)*t[...,None]
frac=lambda x:x-np.floor(x)
band=lambda x,c,w,s=.0012:sm(-s,s,w/2-abs(x-c)) # soft stripe
def twill(s,t,p=.0052): x=frac((s*.8+t)/p); return (np.sin(2*np.pi*x)*.5+.5)
def denim(c,s,t,P,base,light,wear,p=.0052):
    tw=twill(s,t,p); n=noise2(s,t*.25,240,2); a=mix(base,light,np.clip(wear+.34*(tw-.5)+.55*(n-.5),0,1)); return a,(tw-.5)*.00035+(n-.5)*.0002
def mesh_knit(s,t,p=.0065):
    r=np.floor(t/p); x=frac(s/p+.5*(r%2))-.5; y=frac(t/p)-.5; return sm(.36,.2,np.sqrt(x*x+y*y)) # 1 in the holes
def knit(s,t,w=.017,h=.0125):
    """chunky stocking stitch: returns height 0..1 and per-stitch column/row ids"""
    x=s/w; col=np.floor(x); u=(x-col)*2-1; side=np.where(u<0,0,1); a=abs(u); v=t/h-a*1.05; row=np.floor(v); q=v-row-.5; lens=np.clip(1-(q/.62)**2,0,1)*np.clip(1-((a-.48)/.52)**2,0,1); ply=.08*np.sin(2*np.pi*(q*1.5+a*2)); return np.sqrt(np.clip(lens,0,1))+ply*lens,col,row
def shell(s,t,w=.021,h=.013):
    """crochet shell rows"""
    r=np.floor(t/h); x=frac(s/w+.5*(r%2))*2-1; y=frac(t/h); d=np.sqrt((x*.95)**2+((1-y)*.95)**2); f=np.arctan2(x,1.08-y); ribs=.75+.25*np.cos(f*11); return np.clip(1-abs(d-.62)/.5,0,1)**.6*ribs*sm(1.12,.95,d)+.15,r
def rib(x,p=.008): return np.sqrt(np.clip(np.cos(2*np.pi*x/p)*.5+.5,0,1))
def stitch(d,e,at,p=.0065,w=.0011):
    """dashed thread line at distance `at` from an edge; e runs along the edge"""
    return sm(-.0005,.0005,w-abs(d-at))*sm(-.12,.0,.32-abs(frac(e/p)-.5))
def leather(P,f=260): a=noise(P,f,2,3); b=noise(P,f*.45,2,5); return (abs(a-.5)+abs(b-.5))*2
class Decal:
    """crisp antialiased artwork: polygons drawn large, sampled by garment coordinates. Layers of (mask) images."""
    def __init__(s,x0,x1,y0,y1,res=6000): s.b=(x0,x1,y0,y1); s.k=res; s.w=int((x1-x0)*res); s.h=int((y1-y0)*res); s.im=Image.new('L',(s.w,s.h),0); s.d=ImageDraw.Draw(s.im)
    def px(s,p): x0,x1,y0,y1=s.b; return [((x-x0)*s.k,(y1-y)*s.k) for x,y in p]
    def poly(s,p,v=255): s.d.polygon(s.px(p),fill=v); return s
    def line(s,p,w,v=255):
        q=s.px(p); r=w*s.k/2; s.d.line(q,fill=v,width=int(2*r)); [s.d.ellipse((x-r,y-r,x+r,y+r),fill=v) for x,y in q]; return s
    def dot(s,c,r,v=255): (x,y),=s.px([c]); r*=s.k; s.d.ellipse((x-r,y-r,x+r,y+r),fill=v); return s
    def grow(s,m):
        from scipy.ndimage import distance_transform_edt as E
        a=np.asarray(s.im)>127; sd=(E(~a)-E(a))/s.k; s.sd=sd.astype(np.float32); return s
    def dist(s,x,y,ok=True):
        """signed distance (metres, negative inside)"""
        if not hasattr(s,'sd'): s.grow(0)
        x0,x1,y0,y1=s.b; o=map_coordinates(s.sd,[np.clip((y1-y)*s.k,0,s.h-1),np.clip((x-x0)*s.k,0,s.w-1)],order=1); return np.where((x>x0)&(x<x1)&(y>y0)&(y<y1)&ok,o,1.)
ink=lambda d,off=0.,w=.0007:sm(w,-w,d-off)
def seventeen(cy,h,cx=0.):
    """block digits 17 with slab serifs"""
    D=Decal(cx-h*.95,cx+h*.95,cy-h*.75,cy+h*.75); f=lambda pts,ox:[(cx+(x+ox)*h,cy+(y-.5)*h) for x,y in pts]
    D.poly(f([(0,.0),(.50,.0),(.50,.17),(.37,.17),(.37,1),(.18,1),(0,.84),(0,.66),(.14,.70),(.14,.17),(0,.17)],-.63)); D.poly(f([(0,1),(0,.70),(.12,.70),(.17,.80),(.42,.80),(.10,.17),(.10,0),(.34,0),(.34,.12),(.63,.76),(.63,1)],0.0)); return D
def flake(cx,cy,r):
    D=Decal(cx-r*1.3,cx+r*1.3,cy-r*1.3,cy+r*1.3); w=r*.15
    for k in range(6):
        a=np.pi/2+k*np.pi/3; e=lambda q,b:(cx+np.cos(a)*q*r+np.cos(a+b)*0,cy+np.sin(a)*q*r); D.line([(cx,cy),e(.98,0)],w)
        for q,l in((.42,.34),(.70,.27)):
            c=e(q,0)
            for b in(np.pi/3.4,-np.pi/3.4): D.line([c,(c[0]+np.cos(a+b)*l*r,c[1]+np.sin(a+b)*l*r)],w*.85)
    return D
def moon(cx,cy,r):
    D=Decal(cx-r*1.5,cx+r*1.8,cy-r*1.5,cy+r*1.5); D.dot((cx,cy),r); D.dot((cx+r*.42,cy+r*.18),r*.80,0); s=[(cx+r*.62+np.cos(a)*q,cy+r*.32+np.sin(a)*q) for a,q in((np.pi/2+i*np.pi/4,(.40 if i%2==0 else .11)*r) for i in range(8))]; D.poly(s); return D
