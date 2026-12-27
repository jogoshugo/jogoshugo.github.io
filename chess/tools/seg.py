import numpy as np
from PIL import Image
from scipy import ndimage as nd
N=['king','queen','bishop','knight','rook','pawn']
S=Image.new('RGB',(1800,1530))
for i,n in enumerate(N):
    a=np.asarray(Image.open(f'orig/{n}.png').convert('RGB')).astype(np.float32)
    mx=a.max(2);mn=a.min(2)
    s=nd.gaussian_filter(a[...,0]-a[...,2],1)  # warm
    t=nd.gaussian_filter(a[...,1]-a[...,0],1)  # teal
    bgw=np.median(s[:60]);
    m=(s-bgw>9)|(t>10)|(nd.gaussian_filter(mx,1)<75)
    m=nd.binary_opening(m,iterations=2);m=nd.binary_closing(m,iterations=5)
    l,k=nd.label(m);sz=nd.sum(m,l,range(1,k+1));m=np.isin(l,1+np.where(sz>40000)[0]);
    m=nd.binary_fill_holes(m)
    l,k=nd.label(m);bb=nd.find_objects(l);print(n,[(b[1].start,b[1].stop,b[0].start,b[0].stop) for b in bb],bgw)
    np.save(f'{n}_m.npy',m)
    v=a.copy();v[~m]=[255,0,255]
    S.paste(Image.fromarray(v.astype(np.uint8)).resize((900,508)),(900*(i%2),510*(i//2)))
S.save('seg.jpg')
