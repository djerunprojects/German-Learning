"""Splits a finished painting into what the living portrait needs.
  cut.py <k>   reads fin/<k>.png (painting), fin/<k>_c.png (eyes closed), fin/<k>_b.png (empty backdrop), picks.json
  writes art/<k>.webp (cut-out), <k>_m.webp (motion map), <k>_e.webp (closed eyes), <k>_b.webp (backdrop) and js/atlas.js"""
import sys,json,os,numpy as np,onnxruntime as ort,torch
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from transformers import CLIPSegProcessor,CLIPSegForImageSegmentation,AutoImageProcessor,AutoModelForDepthEstimation
D=os.path.dirname(os.path.abspath(__file__)); OUT=os.environ.get('OUT','/home/user/German-Learning/manifest-game/'); P=json.load(open(D+'/picks.json'))
sess=ort.InferenceSession(D+'/aux/isnetis.onnx'); cp=CLIPSegProcessor.from_pretrained(D+'/aux/clipseg'); cm=CLIPSegForImageSegmentation.from_pretrained(D+'/aux/clipseg'); dp=AutoImageProcessor.from_pretrained(D+'/aux/depth'); dm=AutoModelForDepthEstimation.from_pretrained(D+'/aux/depth')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
KEY={'lidya':lambda r,g,b:(r<54)&(g<42)&(b<88),'sueda':lambda r,g,b:(g>r+28)&(g>b+45)&(r>95),'mina':lambda r,g,b:(r>228)&(g>188)&(b<178)&(g-b>48)&(r-g<62)}
def matte(im):
    w,h=im.size;s=1024/max(w,h);W,H=round(w*s),round(h*s);a=np.zeros((1024,1024,3),'f4');y,x=(1024-H)//2,(1024-W)//2;a[y:y+H,x:x+W]=np.asarray(im.resize((W,H),1),'f4')/255
    m=sess.run(None,{'img':a.transpose(2,0,1)[None]})[0][0,0][y:y+H,x:x+W]; return np.asarray(Image.fromarray(m).resize((w,h),Image.BICUBIC)).clip(0,1)
@torch.no_grad()
def seg(im,words):
    x=cp(text=words,images=[im]*len(words),padding=True,return_tensors='pt'); r=torch.sigmoid(cm(**x).logits); r=r if r.ndim==3 else r[None]
    return [np.asarray(Image.fromarray(q.numpy()).resize(im.size,Image.BICUBIC)) for q in r]
@torch.no_grad()
def depth(im):
    d=dm(**dp(images=im,return_tensors='pt')).predicted_depth[0].numpy(); d=np.asarray(Image.fromarray(d).resize(im.size,Image.BICUBIC)); return d
def spread(v,m,r):  # carry values past the outline so moving edges do not tear
    i=nd.distance_transform_edt(m<.5,return_distances=False,return_indices=True); return nd.gaussian_filter(v[tuple(i)],r)
def one(k):
    q=P[k]; im=Image.open(f'{D}/fin/{k}.png').convert('RGB'); W,H=im.size; a=matte(im); a=ss(q.get('lo',.34),.88,a); F=np.asarray(im,'f4')
    for cx,cy,rx,ry in q.get('drop',[]):  # stray shapes to remove outright
        Y,X=np.mgrid[0:H,0:W]; body=nd.gaussian_filter(nd.binary_dilation(nd.binary_opening(F.mean(2)>150,iterations=6),iterations=5).astype('f4'),1.2); a=a*(1-np.clip((1-np.hypot((X/W-cx)/rx,(Y/H-cy)/ry))*6,0,1)*(1-body))
    def poly(p):
        m=Image.new('L',(W,H),0)
        if p: ImageDraw.Draw(m).polygon([(x*W,y*H) for x,y in p],fill=255)
        return np.asarray(m)>0
    if q.get('add'):  # solid parts the matte missed: everything brighter than the dark sky inside this outline
        a=np.maximum(a,ss(60,130,F.max(2))*nd.gaussian_filter(poly(q['add']).astype('f4'),3))
    if k in KEY:  # patches of the old background seen through the hair
        yy,xx=np.mgrid[0:H,0:W]; z=KEY[k](*[F[...,c] for c in range(3)])&(np.hypot(xx/W-q['x'],(yy/H-q['y'])*H/W)>q['f']*(.62 if k=='sueda' else .9)); z=nd.binary_opening(z&~poly(q.get('keep')),iterations=3); lb,n=nd.label(z); sz=nd.sum(z,lb,range(1,n+1)); z=np.isin(lb,[1+i for i,v in enumerate(sz) if v>260]); a=a*(1-nd.gaussian_filter(nd.binary_dilation(z,iterations=5).astype('f4'),1.4))
    for cx,cy,rx,ry in q.get('cut',[]):  # background caught in loops of hair: drop what matches the sky around it
        Y,X=np.mgrid[0:H,0:W]; i=nd.distance_transform_edt(a>.03,return_distances=False,return_indices=True); sky=np.stack([nd.gaussian_filter(F[...,c][tuple(i)],6) for c in range(3)],2); z=np.clip((1-np.hypot((X/W-cx)/rx,(Y/H-cy)/ry))*5,0,1); a=a*(1-z*(1-ss(26,60,np.abs(F-sky).sum(2))))
    core=a>.97; far,i=nd.distance_transform_edt(~core,return_indices=True); near=F[tuple(i)]; near=np.stack([nd.gaussian_filter(near[...,c],1.2) for c in range(3)],2); edge=((a<.97)*.85*np.clip((9-far)/5,0,1))[...,None]; F=F*(1-edge)+near*edge
    yy,xx=np.mgrid[0:H,0:W]; x,y=q['x']*W,q['y']*H; fw=q['f']*W   # between the eyes, face width
    small=im.resize((W//2,H//2),1); n1,n2,sk,cl,ht=[np.asarray(Image.fromarray(v).resize((W,H),Image.BICUBIC)) for v in seg(small,['long hair','flowing hair strands','face','clothes','fur hat'])]; hs=np.maximum(n1,n2)
    if q.get('dbg'): print(k,[round(float(np.percentile(v,95)),2) for v in(n1,n2,sk,cl,ht)])
    hair=ss(.10,.32,hs)*(1-ss(.3,.6,sk))*(1-ss(.35,.65,cl)*(hs<cl*1.1))*(1-ss(.3,.6,ht)*(hs<ht*1.2))*ss(-fw*1.05,-fw*.45,yy-y)*a
    fall=ss(fw*.5,fw*1.6,np.hypot(xx-x,(yy-y-fw*.2)*.9)); hair=spread(hair*fall,a,fw*.06)
    d=depth(im); m=a>.5; lo,hi=np.percentile(d[m],[3,99]); dn=spread(np.clip((d-lo)/(hi-lo),0,1),a,fw*.09)
    chin=y+fw*.72; head=nd.gaussian_filter(1-ss(chin-fw*.05,chin+fw*.75,yy),fw*.05)
    M=np.stack([hair,dn,head],2); Image.fromarray((M.clip(0,1)*255).astype('u1')).resize((W//3,H//3),Image.BOX).save(OUT+f'art/{k}_m.webp',quality=92,method=6)
    C=np.asarray(Image.open(f'{D}/fin/{k}_c.png').convert('RGB').resize((W,H),1),'f4'); O=np.asarray(im,'f4'); df=nd.gaussian_filter(np.abs(C-O).mean(2),fw*.012)
    x0,x1,y0,y1=[int(v) for v in (x-fw*.52,x+fw*.52,y-fw*.24,y+fw*.22)]; x0,y0=max(0,x0),max(0,y0); box=np.minimum.reduce([ss(x0,x0+fw*.07,xx),ss(-x1,-x1+fw*.07,-xx),ss(y0,y0+fw*.06,yy),ss(-y1,-y1+fw*.06,-yy)])
    ea=nd.gaussian_filter(nd.binary_dilation(df>7,iterations=max(2,int(fw*.012))).astype('f4'),fw*.012)*box; E=np.dstack([C,ea*255])[y0:y1,x0:x1]; Image.fromarray(E.clip(0,255).astype('u1')).save(OUT+f'art/{k}_e.webp',quality=90,alpha_quality=90,method=6)
    Image.fromarray(np.dstack([F,a*255]).clip(0,255).astype('u1')).save(OUT+f'art/{k}.webp',quality=int(os.environ.get('Q',88)),alpha_quality=92,method=6)
    b=Image.open(f'{D}/fin/{k}_b.png').convert('RGB'); b.resize((W//2,H//2),1).save(OUT+f'art/{k}_b.webp',quality=84,method=6)
    r=lambda v:round(float(v),5); json.dump(dict(w=W,h=H,x=r(x),y=r(y),s=r(210/fw),eye=[r(x0/W),r(y0/H),r((x1-x0)/W),r((y1-y0)/H)],lid=[r((e[1]*H-y0)/(y1-y0)) for e in sorted(q['eyes'])]),open(f'{D}/fin/{k}.json','w'))
    dbg=Image.new('RGB',(W,H//2)); g=Image.new('RGB',(W,H),(255,0,255)); g.paste(Image.fromarray(F.clip(0,255).astype('u1')),(0,0),Image.fromarray((a*255).astype('u1'))); dbg.paste(g.resize((W//2,H//2)),(0,0)); dbg.paste(Image.fromarray((M.clip(0,1)*255).astype('u1')).resize((W//2,H//2)),(W//2,0)); dbg.save(f'{D}/fin/{k}_dbg.png'); print(k,W,H,[os.path.getsize(OUT+f'art/{k}{z}.webp')//1024 for z in('','_m','_e','_b')],'KB')
if __name__=='__main__':
    for k in sys.argv[1:]: one(k)
    ks=[k for k in('zoktay','sueda','mina','esin','hilal','lidya') if os.path.exists(f'{D}/fin/{k}.json')]
    open(OUT+'js/atlas.js','w').write("// Generated with art/*.webp by tools/portraits/cut.py: size in pixels, the point between the eyes, painting units per pixel, and where the closed eyes go\nexport const ART={"+',\n'.join(f"{k}:{json.dumps(json.load(open(f'{D}/fin/{k}.json')),separators=(',',':'))}" for k in ks)+"};\n")
