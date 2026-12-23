# guide drawing for closed eyes: skin over the remnants, then a lash line; the painter refines it
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
im=Image.open('t/esin_c.png').convert('RGB').resize((1024,1024)); S=2; g=im.resize((2048,2048),1)
def bez(a,c,b,n=60): t=np.linspace(0,1,n)[:,None]; a,c,b=map(np.array,(a,c,b)); return (1-t)**2*a+2*t*(1-t)*c+t*t*b
sk=im.getpixel((330,350)); lay=g.copy(); d=ImageDraw.Draw(lay)
for e in([(218,268),(262,254),(300,300),(330,430),(232,372),(212,330)],[(585,415),(660,405),(700,480),(760,520),(790,580),(690,590),(600,500)]): d.polygon([(x*S,y*S) for x,y in e],fill=sk)
m=Image.new('L',g.size,0); dm=ImageDraw.Draw(m)
for e in([(218,268),(262,254),(300,300),(330,430),(232,372),(212,330)],[(585,415),(660,405),(700,480),(760,520),(790,580),(690,590),(600,500)]): dm.polygon([(x*S,y*S) for x,y in e],fill=255)
g=Image.composite(lay,g,m.filter(ImageFilter.GaussianBlur(10)))
for a,c,b,o in(((362,425),(275,462),(203,352),-1),((612,500),(700,590),(836,548),1)):
    sh=Image.new('L',g.size,0); ds=ImageDraw.Draw(sh); p=bez(a,c,b); ds.line([(x*S,(y-20)*S) for x,y in p[12:]],fill=170,width=46); g=Image.composite(Image.new('RGB',g.size,(214,74,74)),g,sh.filter(ImageFilter.GaussianBlur(16)))
    d=ImageDraw.Draw(g)
    for i,(x,y) in enumerate(p):
        r=(2+9*(i/59)**.8)*S/2*1.3; d.ellipse([x*S-r,y*S-r,x*S+r,y*S+r],fill=(34,20,28))
    for i in range(14,60,6):
        x,y=p[i]; l=14+20*i/59; dx=o*l*(.2+.8*i/59); d.line([(x*S,y*S),((x+dx)*S,(y+l*(1-.6*i/59))*S)],fill=(34,20,28),width=7)
g=g.resize((1024,1024),1); g.save('t/esin_g.png')
