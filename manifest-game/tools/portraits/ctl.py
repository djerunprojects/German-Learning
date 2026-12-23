# full-quality candidates; each prompt tuned for one clean, readable portrait
from add import *
import sys
for a in sys.argv[1:]:
    k,s=a.split(':'); add(f'f_{s}_{k}',out=f'o/f_{k}_{s}.png',prompt=prompt(k),neg=neg(k),seed=int(s),steps=24,cfg=5)
