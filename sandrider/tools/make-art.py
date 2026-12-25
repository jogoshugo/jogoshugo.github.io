# Turns the pictures made with Higgsfield into the files the game loads (art/*.webp).
# python3 tools/make-art.py <folder with the original pictures>      needs numpy, scipy, pillow. Originals: sandrider-higgsfield/originals in the project files.
import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC=sys.argv[1];ONLY=sys.argv[2:]  # optional: surfaces sky runner golem harvester
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=ROOT+'/art/';want=lambda k:not ONLY or k in ONLY
load=lambda n,m='RGB':np.asarray(Image.open(f'{SRC}/{n}.png').convert(m),np.float32)/255
def save(a,n,q=82,size=None):
    i=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
    if size:i=i.resize(size,Image.LANCZOS)
    i.save(OUT+n+'.webp',quality=q,method=6)
# even out slow changes of brightness, then make the edges meet by crossing each border over into its opposite side
def flat(a,s):
    k=np.stack([nd.gaussian_filter(a[...,c],s,mode='reflect') for c in range(3)],-1);return np.clip(a*(a.mean((0,1))/np.maximum(k,.02))**.85,0,1)
def seamless(a,m):
    for ax in(0,1):
        a=np.moveaxis(a,ax,0);n=len(a)-m;t=np.linspace(0,1,m,dtype=np.float32)[:,None,None];t=t*t*(3-2*t);b=a[:n].copy();b[:m]=a[:m]*t+a[n:]*(1-t);a=np.moveaxis(b,0,ax)
    return a
if want('surfaces'):
  for n,s,m in(('sand',260,300),('salt',300,260),('rock',300,220),('hide',220,260),('hull',300,120)):
    save(seamless(flat(load(n),s),m),n,80,(1024,1024))
if want('sky'):
  for i in range(4):
    a=load(f'sky{i}');save(a,f'sky{i}',82,(2048,872))
# models: the plain backdrop is replaced by the nearest colour of the figure, so no grey shows at the edges
def cut(a,mask):
    j=nd.distance_transform_edt(~nd.binary_erosion(mask,iterations=5),return_distances=False,return_indices=True);return a[j[0],j[1]]
def figure(a,who):
    sat=a.max(-1)-a.min(-1)
    if who=='golem':      # red or dark stone against bluish grey: its shadow is neither
        g=nd.gaussian_filter(a,(1,1,0));m=nd.binary_closing((g[...,0]-g[...,2]>.035)|(g.max(-1)<.33),iterations=3);m[int(.927*len(a)):]=False
    else:
        bg=np.stack([nd.median_filter(np.concatenate([a[:,:40],a[:,-40:]],1).mean(1)[:,c],31) for c in range(3)],-1)[:,None];m=(np.abs(a-bg).max(-1)>.10)|(sat>.10)
    m=nd.binary_opening(m,iterations=2);l,k=nd.label(m);return l==1+np.argmax(nd.sum(m,l,range(1,k+1)))
# front, side and back view next to each other in one picture; layout.json keeps where each came from (units: thousandths of the picture's height)
LAY=ROOT+'/tools/layout.json';lay=json.load(open(LAY)) if os.path.exists(LAY) else {}
for who in('runner','golem'):
    if not want(who):continue
    row=[];rect=[];msk=[]
    for v in('front','side','back'):
        a=load(who[0]+v);m=figure(a,who);k=1000/a.shape[0];ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];c=cut(a,m)
        y0,y1,x0,x1=max(0,ys[0]-8),min(a.shape[0],ys[-1]+9),max(0,xs[0]-8),min(a.shape[1],xs[-1]+9);w=round((x1-x0)*1000/(y1-y0))
        row.append(np.asarray(Image.fromarray((c[y0:y1,x0:x1]*255).astype(np.uint8)).resize((w,1000),Image.LANCZOS)));msk.append(np.asarray(Image.fromarray((m[y0:y1,x0:x1]*255).astype(np.uint8)).resize((w,1000))));rect.append([x0*k,y0*k,x1*k,y1*k])
    at=np.concatenate(row,1);x=0;lay[who]={}
    for v,t,r in zip(('front','side','back'),row,rect):lay[who][v]=dict(px=[round(q,1) for q in r],u=[round(x/at.shape[1],5),round((x+t.shape[1])/at.shape[1],5)]);x+=t.shape[1]
    Image.fromarray(at).save(OUT+who+'.webp',quality=84,method=6)
    # a small picture of the shape for make-models.mjs: 0 outside the figure, else brightness
    sz=(at.shape[1]//4,250);g=nd.gaussian_filter(at.astype(np.float32).mean(-1),3);h=np.asarray(Image.fromarray(g.astype(np.uint8)).resize(sz));k=np.asarray(Image.fromarray(np.concatenate(msk,1)).resize(sz,Image.BOX))
    np.where(k>127,np.maximum(h,1),0).astype(np.uint8).tofile(ROOT+f'/tools/{who}-shape.bin');lay[who]['size']=list(sz)
if want('harvester'):
    a=load('hside','RGBA');m=a[...,3]>.5;ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
    c=cut(a[...,:3],m)[y0:y1,x0:x1];m=m[y0:y1,x0:x1];save(c,'harvester',84,(1800,round(1800*(y1-y0)/(x1-x0))))
    # how thick the machine is at each point: full in the middle of big shapes, thin at masts and cables; dark gaps sit a little deeper
    W=520;H=round(W*(y1-y0)/(x1-x0));mm=np.asarray(Image.fromarray((m*255).astype(np.uint8)).resize((W,H),Image.BOX))>110;d=nd.distance_transform_edt(np.pad(mm,1))[1:-1,1:-1]*134/W
    r=np.minimum(d/11,1);t=np.sqrt(1-(1-r)**2)*22;l=np.asarray(Image.fromarray((nd.gaussian_filter(c.mean(-1),4)*255).astype(np.uint8)).resize((W,H)),np.float32)/255;t=np.where(mm,np.maximum(.35,t+(l-.33)*np.minimum(d,5)*1.6),0)
    (np.clip(t/26,0,1)*255).astype(np.uint8).tofile(ROOT+'/tools/harvester-shape.bin');lay['harvester']=[W,H]
json.dump(lay,open(LAY,'w'))
