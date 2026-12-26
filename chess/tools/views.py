# splits each sheet into aligned front/side/back views (pixel masks cleaned), all scaled so figure height = 1360px, saves crops
import numpy as np
from PIL import Image
from scipy import ndimage as nd
N=['king','queen','bishop','knight','rook','pawn']
out={}
for n in N:
    a=np.asarray(Image.open(f'orig/{n}.png').convert('RGB')).astype(np.float32);m=np.load(f'{n}_m.npy')
    warm=nd.gaussian_filter(a[...,0]-a[...,2],1.5);dark=nd.gaussian_filter(a.max(2),1)
    H=m.shape[0]
    l,k=nd.label(m);bb=nd.find_objects(l);
    # base rows: bottom 9% of figure -> need real brown
    y0=min(b[0].start for b in bb);y1=max(b[0].stop for b in bb)
    yb=int(y1-(y1-y0)*{'knight':.13,'pawn':.13}.get(n,.075))
    m2=m.copy();m2[yb:]&=(warm[yb:]>26)
    m2=nd.binary_opening(m2,iterations=3);l,k=nd.label(m2);sz=nd.sum(m2,l,range(1,k+1));ids=1+np.argsort(-sz)[:3];
    vs=[]
    for i in ids:
        q=nd.binary_fill_holes(l==i);q=nd.binary_erosion(q,iterations=2);ys,xs=np.where(q);vs.append((xs.min(),q,ys.min(),ys.max(),xs.max()))
    vs.sort(key=lambda v:v[0]);print(n,[(v[0],v[4],v[2],v[3]) for v in vs])
    for name,v in zip('FSB',vs):
        x0,q,t,b,x1=v;s=1360/(b-t);
        W=1536;# canvas with figure centred on its base centre
        rows=q[b-60:b-10];xs=np.where(rows.any(0))[0];cx=(xs.min()+xs.max())/2
        # affine map output->input
        yy=(np.arange(1536)-1448)/s+b;xx=(np.arange(W)-W/2)/s+cx
        Y,X=np.meshgrid(yy,xx,indexing='ij')
        rgb=np.stack([nd.map_coordinates(a[...,c],[Y,X],order=1,mode='nearest') for c in range(3)],-1)
        mm=nd.map_coordinates(q.astype(np.float32),[Y,X],order=1)>.5
        np.save(f'v_{n}_{name}_m.npy',mm);Image.fromarray(rgb.astype(np.uint8)).save(f'v_{n}_{name}.png',compress_level=1)
