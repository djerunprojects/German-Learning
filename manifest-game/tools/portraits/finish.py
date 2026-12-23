"""finish.py <stage> <k>...   stages: hi (detail pass at 1248x1824), eyes (closed eyes, on a face crop), bg (empty backdrop). Jobs go to the painter's queue."""
import sys,json,os,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
from add import *
from looks import L,A,ST,Q
P=json.load(open('picks.json')); W,H=1248,1824; st=sys.argv[1]; os.makedirs('fin',exist_ok=True); os.makedirs('t',exist_ok=True)
def crop(q):  # square around the face, in full size pixels
    f=q['f']*W; s=int(f*1.5); x=int(np.clip(q['x']*W-s/2,0,W-s)); y=int(np.clip(q['y']*H-s*.42,0,H-s)); return x,y,s
for k in sys.argv[2:]:
    q=P[k]
    if st=='hi': add('h_'+k,pri=1,kind='i',img=q['src'],out=f'fin/{k}.png',w=W,h=H,strength=q.get('hi',.34),steps=26,cfg=5,seed=7,prompt=prompt(k),neg=neg(k))
    if st=='eyes':
        x,y,s=crop(q); im=Image.open(f'fin/{k}.png').convert('RGB').crop((x,y,x+s,y+s)).resize((1024,1024),1); im.save(f't/{k}_f.png'); m=np.zeros((1024,1024),'f4'); yy,xx=np.mgrid[0:1024,0:1024]
        for ex,ey,r in q['eyes']: m=np.maximum(m,(np.hypot((xx-(ex*W-x)/s*1024)/(r*W/s*1024*1.25),(yy-(ey*H-y)/s*1024)/(r*W/s*1024*.95))<1).astype('f4'))
        Image.fromarray((nd.gaussian_filter(m,6)*255).astype('u1')).save(f't/{k}_m.png')
        add('i_'+k,pri=2,kind='p',img=f't/{k}_f.png',mask=f't/{k}_m.png',out=f't/{k}_c.png',w=1024,h=1024,strength=q.get('es',.92),steps=20,cfg=q.get('ec',6),seed=q.get('eseed',3),prompt="1girl, solo, close-up, face, (closed eyes), closed eyes, eyes shut, both eyes closed, sleeping, long eyelashes, eyeliner, eyeshadow, "+(L[k][0] if q.get('es',0)<.99 else L[k][0].split(', looking')[0].replace('happy, cheerful smile','gentle smile')).replace('looking at viewer, ','').replace('grey eyes','').replace('brown eyes','').replace('green eyes','').replace('light blue eyes','').replace('blue eyes','')+", anime coloring, clean lineart, "+Q,neg="open eyes, half-closed eyes, iris, pupils, one eye closed, lowres, bad anatomy, worst quality, low quality, blurry")
    if st=='bg':
        im=Image.open(f'fin/{k}.png').convert('RGB'); from cut import matte
        a=matte(im); a=nd.binary_dilation(a>.08,iterations=26); a=Image.fromarray((nd.gaussian_filter(a.astype('f4'),8).clip(0,1)*255).astype('u1')).resize((832,1216)); a.save(f't/{k}_bm.png')
        im.save(f't/{k}_bi.png'); add('j_'+k,pri=3,kind='p',img=f't/{k}_bi.png',mask=f't/{k}_bm.png',out=f'fin/{k}_b.png',strength=1.0,steps=22,cfg=5.5,seed=5,prompt="no humans, scenery, empty, background, "+L[k][1]+", anime background, "+Q,neg="1girl, person, people, face, hair, hat, clothes, animal, text, watermark, lowres, worst quality, low quality")
    if st=='join':
        x,y,s=crop(q); im=Image.open(f'fin/{k}.png').convert('RGB'); c=Image.open(f't/{k}_c.png').convert('RGB').resize((s,s),1); m=Image.open(f't/{k}_m.png').resize((s,s),1); im.paste(c,(x,y),m.filter(ImageFilter.GaussianBlur(2))); im.save(f'fin/{k}_c.png')
