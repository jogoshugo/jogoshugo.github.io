import numpy as np,json
from PIL import Image;Image.MAX_IMAGE_PIXELS=None
from scipy import ndimage as nd
import os;os.makedirs('out',exist_ok=True)
W,H=3200,1640
inv=np.fromfile('inv.bin',np.float32).reshape(H,W,2);lon,lat=inv[...,0],np.clip(inv[...,1],-85,85);bad=lon>900
idr=np.array(Image.open('ids.png').convert('RGB'))[...,0]
idx=np.where(idr==250,60,np.round(idr/5)).astype(np.uint8);land=(idx>0)&~bad;idx[~land]=0
# elevation
E=np.zeros((8192,8192),np.float32)
for x in range(32):
  for y in range(32):
    a=np.array(Image.open(f't/{x}_{y}.png').convert('RGB')).astype(np.float32);E[y*256:y*256+256,x*256:x*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
u=((np.where(bad,0,lon)+180)%360)/360*8192;v=(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*8192
el=nd.map_coordinates(nd.uniform_filter(E,3),[v-.5,u-.5],order=1,mode='grid-wrap')
lel=np.where(land,np.maximum(el,8),0)
hh=2.5*(lel/8000)**.72
hs=nd.gaussian_filter(hh,1.0)
PX=160/W  # world units per pixel
# sun: from the north-west, low
alt=np.radians(17);az=np.array([-.6,-.8]);S=np.array([az[0]*np.cos(alt),np.sin(alt),az[1]*np.cos(alt)])
gy,gx=np.gradient(hs*1.25,PX);n=1/np.sqrt(1+gx**2+gy**2);nl=(-gx*S[0]+S[1]-gy*S[2])*n
# cast shadows: march toward the sun
sh=np.ones((H,W),np.float32);X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
occ=np.full((H,W),-9,np.float32);t=np.tan(alt)
for k in range(1,46):
  d=k*1.25;s=nd.shift(hs,[-az[1]*d,-az[0]*d],order=1,mode='nearest')
  occ=np.maximum(occ,s-d*PX*t)
sh=1-np.clip((occ-hs)/.06,0,1);sh=nd.gaussian_filter(sh,.7)
sun=np.clip(nl,0,1)*sh
ao=np.clip(.5+ (hs-nd.gaussian_filter(hs,9))*2.2+(hs-nd.gaussian_filter(hs,3))*3,0,1)
# colour
B=np.array(Image.open('node_modules/three-globe/example/img/earth-blue-marble.jpg').convert('RGB')).astype(np.float32);bh,bw=B.shape[:2];print('marble',bw,bh)
uu=((np.where(bad,0,lon)+180)%360)/360*bw-.5;vv=(90-lat)/180*bh-.5
C=np.stack([nd.map_coordinates(B[...,c],[vv,uu],order=1,mode='grid-wrap') for c in range(3)],-1)
sea_like=(C[...,2]>C[...,0]*1.25)&(C[...,2]>C[...,1]*1.05)&(C.sum(-1)<230)|((C[...,2]>C[...,0]*1.05)&(C[...,2]>C[...,1]*.88)&(C.sum(-1)<130))
good=land&~sea_like&(nd.distance_transform_edt(land)>2.5)
ix=nd.distance_transform_edt(~good,return_distances=False,return_indices=True);C=C[ix[0],ix[1]]
N=np.array(Image.open('node_modules/three-globe/example/img/earth-night.jpg').convert('RGB')).astype(np.float32);nh,nw=N.shape[:2]
L=nd.map_coordinates(N[...,0],[(90-lat)/180*nh-.5,((np.where(bad,0,lon)+180)%360)/360*nw-.5],order=1,mode='grid-wrap')*land
# coast sdf (+land), in px, and border distance
co=nd.distance_transform_edt(land)-nd.distance_transform_edt(~land)
coast=np.clip(128+nd.gaussian_filter(co,.6)*4,0,255)
deep=np.clip(nd.distance_transform_edt(~land)/70,0,1)*255
f=nd.distance_transform_edt(idx==0,return_distances=False,return_indices=True);idf=idx[f[0],f[1]]  # spread ids past the coast
e=np.zeros((H,W),bool);dx=idf[:,1:]!=idf[:,:-1];dy=idf[1:]!=idf[:-1];lx=land[:,1:]&land[:,:-1];ly=land[1:]&land[:-1]
e[:,1:]|=dx&lx;e[:,:-1]|=dx&lx;e[1:]|=dy&ly;e[:-1]|=dy&ly
bd=nd.distance_transform_edt(~e)
s=lambda a,n,**k:Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save('out/'+n,**k)
s(C,'color.webp',quality=86);s(sun*255,'sun.webp',quality=86);s(ao*255,'ao.webp',quality=80)
s(coast,'coast.webp',quality=92);s(np.clip(nd.gaussian_filter(bd,.7)*8,0,255),'border.webp',quality=92);s(L,'lights.webp',quality=80)
Image.fromarray(np.clip(nd.gaussian_filter(np.sqrt(hh/2.5),1)*255,0,255).astype(np.uint8)).resize((1600,820),3).save('out/height.webp',quality=94)
Image.fromarray(deep.astype(np.uint8)).resize((800,410)).save('out/deep.webp',quality=85)
Image.fromarray(idf).save('out/id.png',optimize=True)
prev=C*(sun[...,None]*2.2*np.array([1,.8,.55])+ao[...,None]*.5*np.array([.6,.75,1]));prev[~land]=[14,40,58]
Image.fromarray(np.clip(prev,0,255).astype(np.uint8)).save('prev.png')
# tileable cloud/wave noise: R fbm, G fine fbm
rng=np.random.default_rng(4);n=512;fx=np.fft.fftfreq(n)*n;k=np.hypot(*np.meshgrid(fx,fx));k[0,0]=1
def fbm(p,lo):
  F=np.fft.fft2(rng.normal(size=(n,n)))*k**-p;F[k<lo]=0;a=np.real(np.fft.ifft2(F));r=a.argsort(axis=None).argsort().reshape(n,n)/n/n;return r*255
def worley(c):
  pts=rng.random((c,c,2));yy,xx=np.mgrid[0:n,0:n]/n*c;b=np.full((n,n),9.)
  cy,cx=yy.astype(int),xx.astype(int)
  for a in(-1,0,1):
    for d in(-1,0,1):
      q=pts[(cy+a)%c,(cx+d)%c];b=np.minimum(b,np.hypot(cy+a+q[...,0]-yy,cx+d+q[...,1]-xx))
  return 1-np.clip(b,0,1)
Image.fromarray(np.stack([fbm(1.7,2),fbm(1.3,8),fbm(1.0,20)],-1).astype(np.uint8)).save('out/noise.webp',quality=92)
# clouds: rounded puffs from cell noise
c=worley(5)*.52+worley(11)*.28+worley(23)*.14+worley(47)*.06+fbm(2.2,1)/255*.35;c=(c-c.min())/(c.max()-c.min())
Image.fromarray((c*255).astype(np.uint8)).save('out/puff.webp',quality=92)
