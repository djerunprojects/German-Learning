"""Splits a finished painting into what the living portrait needs.
  cut.py <k>   reads fin/<k>.png (painting), fin/<k>_c.png (eyes closed), fin/<k>_b.png (empty backdrop), picks.json
  writes art/<k>.webp (cut-out), <k>_m.webp (motion map), <k>_e.webp (closed eyes), <k>_b.webp (backdrop) and js/atlas.js"""
import sys,json,os,numpy as np,onnxruntime as ort,torch
from PIL import Image
from scipy import ndimage as nd
from transformers import CLIPSegProcessor,CLIPSegForImageSegmentation,AutoImageProcessor,AutoModelForDepthEstimation
D=os.path.dirname(os.path.abspath(__file__)); OUT=os.environ.get('OUT','/home/user/German-Learning/manifest-game/'); P=json.load(open(D+'/picks.json'))
sess=ort.InferenceSession(D+'/aux/isnetis.onnx'); cp=CLIPSegProcessor.from_pretrained(D+'/aux/clipseg'); cm=CLIPSegForImageSegmentation.from_pretrained(D+'/aux/clipseg'); dp=AutoImageProcessor.from_pretrained(D+'/aux/depth'); dm=AutoModelForDepthEstimation.from_pretrained(D+'/aux/depth')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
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
    q=P[k]; im=Image.open(f'{D}/fin/{k}.png').convert('RGB'); W,H=im.size; a=matte(im); a=ss(.06,.94,a); F=np.asarray(im,'f4')
    core=a>.96; i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); near=F[tuple(i)]; near=np.stack([nd.gaussian_filter(near[...,c],1.2) for c in range(3)],2); edge=((a<.96)*.8)[...,None]; F=F*(1-edge)+near*edge
    yy,xx=np.mgrid[0:H,0:W]; x,y=q['x']*W,q['y']*H; fw=q['f']*W   # between the eyes, face width
    hs,sk,cl,ht=seg(im,['long hair','face skin','clothes','hat']); hair=ss(.25,.6,hs)*(1-ss(.35,.7,sk))*(1-.8*ss(.45,.8,cl)*(yy>y+fw*.8))*(1-ss(.4,.7,ht)); hair*=a
    fall=ss(y-fw*.1,y+fw*2.1,yy)*(.25+.75*ss(fw*.36,fw*.8,np.hypot(xx-x,(yy-y-fw*.25)*.75))); hair=spread(hair*fall,a,fw*.07)
    d=depth(im); m=a>.5; lo,hi=np.percentile(d[m],[3,99]); dn=spread(np.clip((d-lo)/(hi-lo),0,1),a,fw*.09)
    chin=y+fw*.72; head=nd.gaussian_filter(1-ss(chin-fw*.05,chin+fw*.75,yy),fw*.05)
    M=np.stack([hair,dn,head],2); Image.fromarray((M.clip(0,1)*255).astype('u1')).resize((W//3,H//3),Image.BOX).save(OUT+f'art/{k}_m.webp',quality=92,method=6)
    C=np.asarray(Image.open(f'{D}/fin/{k}_c.png').convert('RGB').resize((W,H),1),'f4'); O=np.asarray(im,'f4'); df=nd.gaussian_filter(np.abs(C-O).mean(2),fw*.012)
    x0,x1,y0,y1=[int(v) for v in (x-fw*.52,x+fw*.52,y-fw*.24,y+fw*.22)]; x0,y0=max(0,x0),max(0,y0); box=np.minimum.reduce([ss(x0,x0+fw*.07,xx),ss(-x1,-x1+fw*.07,-xx),ss(y0,y0+fw*.06,yy),ss(-y1,-y1+fw*.06,-yy)])
    ea=nd.gaussian_filter(nd.binary_dilation(df>7,iterations=max(2,int(fw*.012))).astype('f4'),fw*.012)*box; E=np.dstack([C,ea*255])[y0:y1,x0:x1]; Image.fromarray(E.clip(0,255).astype('u1')).save(OUT+f'art/{k}_e.webp',quality=90,alpha_quality=90,method=6)
    Image.fromarray(np.dstack([F,a*255]).clip(0,255).astype('u1')).save(OUT+f'art/{k}.webp',quality=int(os.environ.get('Q',88)),alpha_quality=92,method=6)
    b=Image.open(f'{D}/fin/{k}_b.png').convert('RGB'); b.resize((W//2,H//2),1).save(OUT+f'art/{k}_b.webp',quality=84,method=6)
    r=lambda v:round(float(v),5); json.dump(dict(w=W,h=H,x=r(x),y=r(y),s=r(210/fw),eye=[r(x0/W),r(y0/H),r((x1-x0)/W),r((y1-y0)/H)]),open(f'{D}/fin/{k}.json','w'))
    dbg=Image.new('RGB',(W,H//2)); g=Image.new('RGB',(W,H),(255,0,255)); g.paste(Image.fromarray(F.clip(0,255).astype('u1')),(0,0),Image.fromarray((a*255).astype('u1'))); dbg.paste(g.resize((W//2,H//2)),(0,0)); dbg.paste(Image.fromarray((M.clip(0,1)*255).astype('u1')).resize((W//2,H//2)),(W//2,0)); dbg.save(f'{D}/fin/{k}_dbg.png'); print(k,W,H,[os.path.getsize(OUT+f'art/{k}{z}.webp')//1024 for z in('','_m','_e','_b')],'KB')
if __name__=='__main__':
    for k in sys.argv[1:]: one(k)
    ks=[k for k in('zoktay','sueda','mina','esin','hilal','lidya') if os.path.exists(f'{D}/fin/{k}.json')]
    open(OUT+'js/atlas.js','w').write("// Generated with art/*.webp by tools/portraits/cut.py: size in pixels, the point between the eyes, painting units per pixel, and where the closed eyes go\nexport const ART={"+',\n'.join(f"{k}:{json.dumps(json.load(open(f'{D}/fin/{k}.json')),separators=(',',':'))}" for k in ks)+"};\n")
