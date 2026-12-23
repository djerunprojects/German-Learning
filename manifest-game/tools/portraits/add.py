import json,sys,os
from looks import prompt,neg
def add(name,**j): json.dump(j,open(f'q/{name}.t','w')); os.rename(f'q/{name}.t',f'q/{name}.json')
if __name__=='__main__':
    for a in sys.argv[1:]:
        k,s=a.split(':'); add(f'd_{s}_{k}',out=f'o/d_{k}_{s}.png',prompt=prompt(k),seed=int(s),fast=1)
