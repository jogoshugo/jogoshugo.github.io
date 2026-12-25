# Turns the pictures made with Higgsfield into the files the game loads (art/*.webp; surfaces and skies in art/src, which build.sh packs into art/pictures.js).
# python3 tools/make-art.py <folder with the original pictures> [surfaces sky faces scenes]     needs numpy, scipy, pillow. Originals: empire-higgsfield/originals in the project files.
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC=sys.argv[1];ONLY=sys.argv[2:];ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=ROOT+'/art/';os.makedirs(OUT+'src',exist_ok=True)
want=lambda k:not ONLY or k in ONLY
load=lambda n:np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB'),np.float32)/255
pic=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
# even out slow changes of brightness, then make the edges meet by crossing each border over into its opposite side
def flat(a,s):
    k=np.stack([nd.zoom(nd.gaussian_filter(a[::8,::8,c],s/8,mode='reflect'),8,order=1) for c in range(3)],-1);return np.clip(a*(a.mean((0,1))/np.maximum(k,.02))**.9,0,1)
def seamless(a,m):
    for ax in(0,1):
        a=np.moveaxis(a,ax,0);n=len(a)-m;t=np.linspace(0,1,m,dtype=np.float32)[:,None,None];t=t*t*(3-2*t);b=a[:n].copy();b[:m]=a[:m]*t+a[n:]*(1-t);a=np.moveaxis(b,0,ax)
    return a
if want('surfaces'):
    for n,s,m in(('grass',150,320),('rock',200,320),('sand',200,320),('snow',200,320),('roof',260,102),('wall',240,260),('armour',240,60)):
        pic(seamless(flat(load(n),s),m)).resize((1024,1024),Image.LANCZOS).save(OUT+'src/'+n+'.webp',quality=78,method=6)
if want('sky'):
    for i in(0,1):pic(load(f'sky{i}')).resize((2048,872),Image.LANCZOS).save(OUT+f'src/sky{i}.webp',quality=84,method=6)
# who sits where: sheet, column, row, then the square to cut out (centre x, centre y, half side, in thousandths of one portrait)
WHO=dict(general=(0,0,0,470,420,420),guardian=(0,1,0,440,380,380),banker=(0,0,1,470,380,380),spy=(0,1,1,400,400,390),
  petra=(1,0,0,480,430,400),brann=(1,1,0,480,440,430),sakai=(1,0,1,490,430,430),ivo=(1,1,1,480,430,430),
  bolo=(2,0,0,480,470,470),zia=(2,1,0,480,430,420),rex=(2,0,1,560,430,430),oda=(2,1,1,480,430,430),
  mira=(3,0,0,480,430,420),kato=(3,1,0,470,430,430),nala=(3,0,1,470,430,430),vex=(3,1,1,480,430,420))
if want('faces'):
    sheets=[load(f'faces{i}') for i in range(4)]
    for k,(s,c,r,x,y,h) in WHO.items():
        a=sheets[s];n=a.shape[0]//2;q=n/1000;x0=round(c*n+max(8,(x-h)*q));y0=round(r*n+max(8,(y-h)*q));w=round(2*h*q);x1=min(x0+w,(c+1)*n-8);y1=min(y0+w,(r+1)*n-8);w=min(x1-x0,y1-y0)
        b=a[y0:y0+w,x0:x0+w];pic(np.clip(b,0,1)**.82).resize((384,384),Image.LANCZOS).save(OUT+k+'.webp',quality=82,method=6)
if want('scenes'):
    for n in('victory','defeat'):pic(load(n)).resize((1360,768),Image.LANCZOS).save(OUT+n+'.webp',quality=80,method=6)
    c=pic(load('sea'));c.resize((1600,904),Image.LANCZOS).save(OUT+'intro.webp',quality=82,method=6)
