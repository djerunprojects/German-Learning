from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from scipy import ndimage as nd
from add import *; from looks import *; from cut import matte
from fix import mask
pm=lambda n,p,b: np.asarray(Image.open(mask(n,[p],b)),'f4')[...,None]/255
yy,xx=np.mgrid[0:1216,0:832]
im=Image.open('o/f_hilal_32.png').convert('RGB'); al=np.clip((matte(im)-.06)/.88,0,1)[...,None]
b=np.asarray(Image.open('o/hl_base.png').convert('RGB'),'f4'); mo=Image.open('fin/hilal_b0.png').convert('RGB').crop((150,95,790,1030)).resize((832,1216),1); mo.save('t/moon.png'); mo=np.asarray(mo,'f4')
a0=np.asarray(im,'f4'); a=np.where(al>.98,b,a0)
tee=pm('tee',[(196,765),(222,776),(250,777),(276,762),(248,818),(222,850),(205,800)],1.5); g=np.array([222,226,240])*(1-.28*np.clip((xx-300)/60,0,1))[...,None]*(1-.15*np.clip((yy-1040)/90,0,1))[...,None]; a=a*(1-tee)+g*tee
Image.fromarray((a*al+mo*(1-al)).clip(0,255).astype('u1')).save('o/hl_base.png')
S=np.asarray(Image.open('o/f_sueda_31.png').convert('RGB'),'f4'); w0=np.asarray(Image.open('o/s_base.png').convert('RGB'),'f4').copy(); src=np.roll(np.roll(w0,-95,1),35,0); f0=np.clip(1.6-np.hypot((xx-140)/38,(yy-190)/46),0,1)[...,None]; w0=w0*(1-f0)+src*np.array([.86,.88,.95])*f0; h=np.asarray(Image.open('t/hat.png'),'f4')[...,None]/255; S=S*(1-h)+w0*h
P0=S.copy(); hr=(P0[...,0]-P0[...,2]>34)&(P0.mean(2)<150)&(P0.mean(2)>20); hr=nd.binary_opening(hr,iterations=2); lb,n=nd.label(hr); sz=nd.sum(hr,lab:=lb,range(1,n+1)); hr=np.isin(lab,[1+i for i,v in enumerate(sz) if v>4000]); hr=nd.gaussian_filter(nd.binary_dilation(hr,iterations=2).astype('f4'),1)*np.clip((900-yy)/60,0,1); hr=hr[...,None]
body=pm('sb',[(222,440),(370,430),(420,500),(500,510),(556,580),(590,700),(600,906),(10,906),(40,660),(120,500)],5); mid=pm('sm',[(248,440),(368,430),(392,520),(400,700),(385,906),(285,906),(265,640),(240,520)],3)
den=np.array([66,100,150])*(1.12-.35*np.clip((yy-600)/600,0,1)-.25*np.clip((xx-560)/200,0,1))[...,None]; br=np.array([104,66,50])*(1.1-.3*np.clip((yy-600)/600,0,1))[...,None]
S=S*(1-body*(1-hr))+(den*(1-mid)+br*mid)*body*(1-hr); Image.fromarray(S.clip(0,255).astype('u1')).save('o/s_pre.png')
if __name__=='__main__': add('a_sueda2',pri=1,kind='p',img='o/s_pre.png',mask='t/sb.png',out='o/s_base2.png',strength=.84,steps=30,cfg=6,seed=11,prompt=A+"brown hair, long wavy hair, fluffy white fur hat, loose open denim jacket, blue denim, jean jacket, collar, brown turtleneck sweater, silver chain necklace, silver heart pendant, green background, "+ST+Q,neg="white shirt, corset, belt, "+neg('sueda'))
