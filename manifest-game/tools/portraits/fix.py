from add import *
from looks import *
from PIL import Image,ImageDraw,ImageFilter
def mask(n,polys,blur=10):
    m=Image.new('L',(832,1216));d=ImageDraw.Draw(m)
    for p in polys: d.polygon([(x/.745,y/.745) for x,y in p],fill=255)
    m.filter(ImageFilter.GaussianBlur(blur)).save(f't/{n}.png'); return f't/{n}.png'
if __name__=='__main__':
    m=mask('su',[[(0,110),(70,110),(118,165),(140,205),(118,240),(60,240),(0,225)],[(362,0),(440,0),(440,140),(395,135),(372,90)],[(222,440),(370,430),(420,505),(480,500),(540,560),(600,700),(600,906),(20,906),(60,640),(130,500)]])
    add('a_sueda',pri=2,kind='p',img='o/f_sueda_31.png',mask=m,out='o/s_base.png',strength=.97,steps=26,cfg=5.5,seed=4,prompt=A+"brown hair, long wavy hair, fluffy white fur hat, brown turtleneck, loose oversized denim jacket, blue denim, jacket buttoned, collar, silver chain necklace, heart charms, green background, "+ST+Q,neg="wings, feathers, corset, belt, "+neg('sueda'))
    m=mask('hi',[[(0,570),(40,560),(100,530),(240,640),(400,620),(500,440),(620,440),(620,906),(0,906)]])
    add('a_hilal',pri=2,kind='p',img='o/f_hilal_31.png',mask=m,out='o/h_a.png',strength=.95,steps=26,cfg=5.5,seed=4,prompt=A+"black hair, long wavy hair, navy blue loose track jacket, high collar, jacket fully zipped up, white piping, plain fabric, silver crescent moon necklace over jacket, night, "+ST+Q,neg="open jacket, collarbone, three stripes, multiple stripes, logo, "+neg('hilal'))
    add('b_moon',pri=2,out='fin/hilal_b0.png',prompt="no humans, scenery, huge full moon, detailed moon, moon in center, night sky, starry sky, clouds, moonlight, silver glow, dark blue sky, anime background, "+Q,neg="person, city, water, tree, text, lowres, worst quality, low quality",seed=9,steps=22,cfg=5.5)
