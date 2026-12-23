# zoktay: lift the greyish skin to a warmer, brighter tone (face and neck only)
from PIL import Image; import numpy as np; from scipy import ndimage as nd; import os,shutil
W,H=1248,1824; yy,xx=np.mgrid[0:H,0:W]; z=np.clip((1-np.hypot((xx/W-.42)/.27,(yy/H-.40)/.20))*6,0,1)
for n in('zoktay','zoktay_c'):
    if not os.path.exists(f'fin/{n}_v1.png'): shutil.copy(f'fin/{n}.png',f'fin/{n}_v1.png')
    a=np.asarray(Image.open(f'fin/{n}_v1.png').convert('RGB'),'f4'); r,g,b=a[...,0],a[...,1],a[...,2]
    light=np.clip((r-145)/25,0,1)*np.clip((r-b+42)/22,0,1)*np.clip((r-g+6)/8,0,1); shade=np.clip((r-90)/30,0,1)*np.clip((r-b-4)/10,0,1); m=np.maximum(light,shade)*z
    if n=='zoktay':  # leave the whites and irises alone
        for ex,ey in((.298,.403),(.500,.382)): m=m*np.clip((np.hypot((xx/W-ex)/.050,(yy/H-ey)/.026)-.85)*5,0,1)
    m=nd.gaussian_filter(m,1.2)[...,None]
    t=a/255; o=np.stack([1-(1-t[...,0])**1.55,1-(1-t[...,1])**1.28,1-(1-t[...,2])**1.12],2)*255
    Image.fromarray((a*(1-m)+o*m).clip(0,255).astype('u1')).save(f'fin/{n}.png')
