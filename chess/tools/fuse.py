# builds one puppet (body, head, hat, armL, armR) from its front, side and back pictures. usage: fuse.py name [voxels]
import sys,numpy as np,json,time
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage import measure
import fast_simplification as fs, xatlas
n=sys.argv[1];VX=int(sys.argv[2]) if len(sys.argv)>2 else 300;TEX=1024;T0=time.time()
def poly(px,py,pts): # signed distance-ish of a polygon in the plane, >0 inside
    pts=np.array(pts,float);d=np.full(px.shape,9.);ins=np.zeros(px.shape,bool)
    for (ax,ay),(bx,by) in zip(pts,np.roll(pts,-1,0)):
        ex,ey=bx-ax,by-ay;t=np.clip(((px-ax)*ex+(py-ay)*ey)/(ex*ex+ey*ey),0,1);d=np.minimum(d,np.hypot(px-ax-t*ex,py-ay-t*ey))
        if ay!=by:c=((ay>py)!=(by>py))&(px<(bx-ax)*(py-ay)/(by-ay)+ax);ins^=c
    return np.where(ins,d,-d)
box=lambda x0,y0,y1:[(x0,y0),(.45,y0),(.45,y1),(x0,y1)]
C={
 'king':dict(arm=[(.108,.665),(.45,.665),(.45,.49),(.23,.49),(.205,.5),(.108,.553)],piv=(.1,.615),hat=(.846,0),nose=(0,.775,.098,.016,.022,.024),neck=.715,
   head=lambda x,y,z:np.maximum(y-.715,np.minimum(np.minimum(y-.555,z-.035-(.715-y)*.42),.03+(y-.565)*.42-np.abs(x))),tri=(3800,3400,1400,500)),
 'queen':dict(arm=box(.068,.545,.668),piv=(.078,.61),hat=(.868,0),nose=(0,.775,.092,.011,.014,.016),neck=.712,head=lambda x,y,z:y-.712+.13*z,hole=[(-.055,.53),(-.055,.67),(.06,.67),(.06,.53)],hollow=(.905,.052,.25),tri=(4000,2600,1500,500)),
 'bishop':dict(arm=box(.088,.553,.665),piv=(.082,.607),hat=(.757,.28),nose=(0,.712,.08,.013,.015,.018),neck=.666,head=lambda x,y,z:y-.666,tri=(3800,2200,1200,500)),
 'knight':dict(arm=box(.128,.43,.54),piv=(.118,.487),hat=None,nose=None,neck=.55,head=lambda x,y,z:np.maximum(y-.552,np.minimum(y-.5,-.118-z)),tri=(3200,4400,0,500)),
 'rook':dict(arm=box(.143,.46,.585),piv=(.133,.525),hat=None,nose=(0,.705,.148,.02,.021,.024),neck=.725,ball=(0,.727,.057,.094),hole=[(-.05,.455),(-.05,.585),(.045,.585),(.045,.455)],hollow=(.94,.118,0),tri=(5200,1300,0,450)),
 'pawn':dict(arm=box(.102,.49,.612),piv=(.09,.55),hat=(.8165,.3),nose=(0,.702,.15,.02,.021,.024),neck=.607,head=lambda x,y,z:y-.607,tri=(2600,1600,900,400)),
}[n]
# ---------- pictures ----------
P=1360.;px2=lambda x:x*P+768;py2=lambda y:1448-y*P
IM={};MK={};DP={}
for v in'FSB':
    im=np.asarray(Image.open(f'v_{n}_{v}.png')).astype(np.float32);m=np.load(f'v_{n}_{v}_m.npy')
    d=np.load(f'd_v1l1036_{n}_{v}.npy');d=np.asarray(Image.fromarray(d).resize((1536,1536),Image.BICUBIC))
    if v=='B':im=im[:,::-1];m=m[:,::-1];d=d[:,::-1]       # so that column = +x like the front view
    if v=='S':im=im[:,::-1];m=m[:,::-1];d=d[:,::-1]       # so that column = +z
    IM[v]=im;MK[v]=m.copy();DP[v]=d.copy()
Yp,Xp=np.mgrid[0:1536,0:1536];xx=(Xp-767.5)/P;yy=(1448-Yp)/P
armR=lambda m,s:m&(poly(s*xx,yy,C['arm'])>0)
ARM={(v,s):armR(MK[v],s) for v in'FB' for s in(1,-1)}
BM={v:MK[v]&~ARM[v,1]&~ARM[v,-1] for v in'FB'};BM['S']=MK['S']
for v in BM: # drop loose crumbs
    l,k=nd.label(BM[v]);sz=nd.sum(BM[v],l,range(1,k+1));BM[v]=np.isin(l,1+np.where(sz>1500)[0])
def fill(im,m): # push colours outwards past the outline
    m=nd.binary_erosion(m,iterations=3);i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);return im[i[0],i[1]],i
FI={}
for v in BM:FI[v],i=fill(IM[v],BM[v]);DP[v]=DP[v][i[0],i[1]]
sdt=lambda m:(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))/P
SD={v:nd.gaussian_filter(sdt(BM[v]),1.5) for v in BM}
rows=np.where(BM['F'].any(1)&BM['S'].any(1)&BM['B'].any(1))[0]
def edge(m,first):
    e=np.full(1536,np.nan)
    for r in np.where(m.any(1))[0]:
        w=np.where(m[r])[0];e[r]=(w[0] if first else w[-1])
    return (e-767.5)/P
zf,zb,xr,xl=edge(BM['S'],0),edge(BM['S'],1),edge(BM['F'],0),edge(BM['F'],1)
def calib(v,front,half0,half1,sign): # depth picture -> metres: a*D + b(row), so that the nearest point of each row touches the outline seen from the side
    D=DP[v];m=BM[v]
    if v=='S' and 'hole' in C:m=m&(poly(xx,yy,[(a*1.25,b) for a,b in C['hole']])<0)
    num=[];rowsv=[]
    top=np.full(1536,np.nan)
    for r in rows:
        w=np.where(m[r])[0]
        if len(w)<30:continue
        top[r]=np.percentile(D[r,w],96)
    for r in rows[::6]:
        if np.isnan(top[r]):continue
        c=(half0[r]+half1[r])/2;h=(half1[r]-half0[r])/2
        if h<.05:continue
        dz=abs(front[0][r]-front[1][r])/2;u=np.linspace(-.8,.8,17);cols=((c+u*h)*P+767.5).astype(int);ok=m[r,cols]
        drop=dz*(1-np.sqrt(1-u**2));dd=top[r]-D[r,cols];num.append(np.stack([drop[ok],dd[ok]],1))
    q=np.concatenate(num);q=q[q[:,1]>0];a=np.median((q[:,0]+.004)/(q[:,1]+.6));a2=(q[:,0]*q[:,1]).sum()/(q[:,1]**2).sum()
    a=(a+a2)/2;print(v,'scale',round(float(a*100),3),round(float(a2*100),3))
    b=sign*front[0]-a*top;ok=~np.isnan(b);b=np.interp(np.arange(1536),np.where(ok)[0],b[ok]);b=nd.gaussian_filter1d(nd.median_filter(b,91),14)
    return a*D+b[:,None]
ZF=calib('F',(zf,zb),xl,xr,1);ZB=calib('B',(zb,zf),xl,xr,-1);w=(xr,xl)
sm=lambda e:nd.median_filter(np.interp(np.arange(1536),np.where(~np.isnan(e))[0],e[~np.isnan(e)]),61)
XR=calib('S',(xr,xl),zb,zf,1);XL=XR-sm(xr)[:,None]-sm(xl)[:,None]
if 'hole' in C: # arm stubs in the side picture say nothing about the body
    h=poly(xx,yy,C['hole'])>0;XR=np.where(h,9,XR);XL=np.where(h,9,XL)
# fine carving: grooves are darker than their surroundings in the pictures
def carve(v,im=None):
    L=(FI[v] if im is None else im)@np.array([.3,.59,.11])/255;s=nd.gaussian_filter(L,1.6);d=np.clip(s-nd.gaussian_filter(L,16),-.14,.10);return d*DET
DET=.045
FA={s:fill(IM['F'],ARM['F',s])[0] for s in(1,-1)}
ZF=ZF+carve('F');ZB=ZB+carve('B');cs=carve('S');XR=XR+cs;XL=XL+cs
# ---------- volume ----------
h=1/VX;gx=np.arange(-.27,.27,h);gy=np.arange(-.012,1.012,h);gz=np.arange(-.27,.27,h)
X,Y,Z=np.meshgrid(gx,gy,gz,indexing='ij',sparse=True)
def s2(im,u,y):return nd.map_coordinates(im,[1448-y*P,u*P+767.5],order=1,mode='nearest')
A,B_=np.meshgrid(gx,gy,indexing='ij');zF=s2(nd.gaussian_filter(ZF,1.0),A,B_)[:,:,None];zB=s2(nd.gaussian_filter(ZB,1.0),A,B_)[:,:,None];sF=s2(SD['F'],A,B_)[:,:,None];sB=s2(SD['B'],A,B_)[:,:,None]
G,H=np.meshgrid(gy,gz,indexing='ij');xR=s2(nd.gaussian_filter(XR,1.0),H,G)[None];xL=s2(nd.gaussian_filter(XL,1.0),H,G)[None];sS=s2(SD['S'],H,G)[None]
lim=4/300;cl=lambda a:np.clip(a,-lim,lim)
f=cl(zF-Z)
for g in(Z+zB,xR-X,X+xL,sF,sB,sS,Y+0*X):f=np.minimum(f,cl(g))
yb={'knight':.145,'pawn':.16}.get(n,.075) # turned foot: a clean lathe shape from the outline
wd=(sm(xr)-sm(xl))/2;prof=np.interp(gy,((1448-np.arange(1536))/P)[::-1],nd.gaussian_filter1d(wd,2)[::-1])[None,:,None]
R=np.sqrt(X*X+Z*Z);f=np.where(Y<yb-.004,cl(np.minimum(prof-R,np.minimum(Y,yb+.02-Y))),f)
if 'hollow' in C:
    y0,r0,k=C['hollow'];f=np.minimum(f,cl(np.maximum(R-r0-k*(Y-y0),y0-Y)))
f=nd.gaussian_filter(f.astype(np.float32),.75*VX/300)
if C['nose']:
    a,b,c,r1,r2,r3=C['nose'];q=np.sqrt(((X-a)/r1)**2+((Y-b)/r2)**2+((Z-c)/r3)**2);nose=cl((1-q)*r1);f=np.maximum(f,nose)
print('volume',round(time.time()-T0,1),f.shape)
parts={}
if 'ball' in C:
    a,b,c,r=C['ball'];q=np.sqrt((X-a)**2+(Y-b)**2+(Z-c)**2);ball=cl(r-q);parts['head']=np.maximum(ball,nose);parts['body']=np.minimum(f,cl(q-r-.004))
    parts['body']=np.minimum(parts['body'],cl(np.maximum(np.maximum(.1-R*0-Z,0),np.hypot(X-a,(Y-b)*1.05)-r-.006)*1.) if False else cl(np.maximum(np.hypot(X-a,Y-b)-r-.004,c-Z)))
else:
    hd=C['head'](X,Y,Z)
    if C['hat']:
        ht=Y-C['hat'][0]-C['hat'][1]*Z;parts['hat']=np.minimum(f,cl(ht));hc=C['hat'][0]
        # skull under the hat
        sk=np.minimum(f,cl(ht+.0));yy0=hc;rr=.075 if n!='pawn' else .13
        dome=cl((1-np.sqrt((X/rr)**2+((Y-hc+.02)/(rr*.95))**2+((Z+(.0 if n!='pawn' else .01))/rr)**2))*rr)
        parts['head']=np.minimum(cl(hd),np.maximum(np.minimum(f,cl(-ht+.004)),np.minimum(dome,f-2.5/300)))
    else:parts['head']=np.minimum(f,cl(hd))
    parts['body']=np.minimum(f,cl(-hd-.002))
VIS=f>0
full={'F':np.where(VIS.any(2),gz[VIS.shape[2]-1-np.argmax(VIS[:,:,::-1],2)],-9),'B':np.where(VIS.any(2),gz[np.argmax(VIS,2)],9),
 'R':np.where(VIS.any(0),gx[VIS.shape[0]-1-np.argmax(VIS[::-1],0)],-9),'L':np.where(VIS.any(0),gx[np.argmax(VIS,0)],9)}
def surf(vol,ox,oy,oz):
    vol=np.pad(vol,1,constant_values=-lim);v,t,_,_=measure.marching_cubes(vol,0);v=(v-1)*h+np.array([ox,oy,oz]);t=t[:,::-1]
    m=len(v);e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);from scipy.sparse import coo_matrix
    import scipy.sparse as sp;A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)).tocsr();A=A+A.T;A.data[:]=1;D=sp.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()));L=D@A
    for _ in range(3):v=v+.5*(L@v-v);v=v-.52*(L@v-v)
    # keep the big pieces only
    nc,lab=sp.csgraph.connected_components(A);cnt=np.bincount(lab);keep=cnt[lab]>max(150,cnt.max()*.004);t=t[keep[t].all(1)];u,inv=np.unique(t,return_inverse=True);return v[u].astype(np.float32),inv.reshape(-1,3).astype(np.int32)
import scipy.sparse.csgraph
M={};HI={}
tr=dict(zip(('body','head','hat','arm'),C['tri']))
for k,vol in parts.items():
    v,t=surf(vol,gx[0],gy[0],gz[0]);nt=len(t);HI[k]=(v,t);v,t=fs.simplify(v,t,target_count=tr[k],agg=4);M[k]=(v,t);print(k,nt,len(t))
# ---------- arms: rounded from their outline ----------
for s,k in((1,'armL'),(-1,'armR')):
    m=ARM['F',s];l,c=nd.label(m);m=l==1+np.argmax(nd.sum(m,l,range(1,c+1)));sd=nd.gaussian_filter(sdt(m),1.5)
    ax=np.arange(C['piv'][0]-.04,.40,h);ay=np.arange(C['piv'][1]-.16,C['piv'][1]+.08,h);az=np.arange(-.06,.06,h);AX,AY=np.meshgrid(ax,ay,indexing='ij')
    q=s2(sd,s*AX,AY);RR=.036;r=np.clip(q,0,RR);hh=np.sqrt(r*(2*RR-r))*.95;det=s2(nd.gaussian_filter(carve('F',FA[s]),1),s*AX,AY)*np.clip(q/.008,0,1);hh=hh+det
    vol=np.minimum(hh[:,:,None]-np.abs(az)[None,None],np.clip(q,-lim,lim)[:,:,None]);sph=.034-np.sqrt((AX-C['piv'][0])**2+(AY-C['piv'][1])**2)[:,:,None]
    sph=.034-np.sqrt((AX[:,:,None]-C['piv'][0])**2+(AY[:,:,None]-C['piv'][1])**2+az[None,None]**2);vol=nd.gaussian_filter(np.clip(np.maximum(vol,sph),-lim,lim).astype(np.float32),.8)
    v,t=surf(vol,ax[0],ay[0],az[0]);hv=v*[s,1,1];HI[k]=(hv.astype(np.float32),t if s>0 else t[:,::-1]);v,t=fs.simplify(v,t,target_count=tr['arm'],agg=3)
    if s<0:v=v*[-1,1,1];t=t[:,::-1]
    M[k]=(v.astype(np.float32),t)
    ARM['F',s]=m
v,t=M['body'];M['body']=(v,t[~((v[t][:,:,1]<.012).all(1)&(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])[:,1]<0)&(np.ptp(v[t][:,:,1],axis=1)<.004))])
print('meshes',round(time.time()-T0,1))
# ---------- unwrap everything into one picture ----------
def normals(v,t):
    c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);N=np.zeros_like(v);[np.add.at(N,t[:,i],c) for i in range(3)];return N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
names=list(M);at=xatlas.Atlas()
for k in names:at.add_mesh(M[k][0],M[k][1],normals(*M[k]))
co=xatlas.ChartOptions();co.max_cost=8;co.normal_deviation_weight=1.2;po=xatlas.PackOptions();po.resolution=TEX;po.padding=4;po.bilinear=True;at.generate(co,po);print('charts',at.chart_count,'util',round(at.utilization,2),at.width,at.height,round(time.time()-T0,1))
OUT=[];ID=np.zeros((TEX,TEX),np.int32)-1;tris=[];base=0
from PIL import ImageDraw
idi=Image.new('I',(TEX*1,TEX*1),0);dr=ImageDraw.Draw(idi);VV=[];NN=[];UU=[];TT=[];PT=[]
vb=0
for i,k in enumerate(names):
    vm,ti,uv=at[i];v,t=M[k];N=normals(v,t);v=v[vm];N=N[vm];OUT.append((k,v,N,uv,ti.astype(np.int32)));VV.append(v);NN.append(N);UU.append(uv);TT.append(ti.astype(np.int64)+vb);PT+= [i]*len(ti);vb+=len(v)
V=np.concatenate(VV);Nn=np.concatenate(NN);U=np.concatenate(UU)*TEX;T=np.concatenate(TT);PT=np.array(PT)
for j,t in enumerate(T):
    p=U[t];c=p.mean(0);p=c+(p-c)*(1+2.2/np.maximum(2,np.linalg.norm(p-c,axis=1,keepdims=True)));dr.polygon([tuple(q) for q in p],fill=j+1)
for j,t in enumerate(T):dr.polygon([tuple(q-.5) for q in U[t]],fill=j+1)
ID=np.asarray(idi)-1;ys,xs=np.where(ID>=0);t=T[ID[ys,xs]];a,b,c=U[t[:,0]],U[t[:,1]],U[t[:,2]];p=np.stack([xs+.5,ys+.5],1)
d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);d=np.where(np.abs(d)<1e-9,1e-9,d);w0=((b[:,1]-c[:,1])*(p[:,0]-c[:,0])+(c[:,0]-b[:,0])*(p[:,1]-c[:,1]))/d;w1=((c[:,1]-a[:,1])*(p[:,0]-c[:,0])+(a[:,0]-c[:,0])*(p[:,1]-c[:,1]))/d
W=np.stack([w0,w1,1-w0-w1],1).clip(-.2,1.2);W/=W.sum(1,keepdims=True);pos=(V[t]*W[...,None]).sum(1);nor=(Nn[t]*W[...,None]).sum(1);nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9;pt=PT[ID[ys,xs]]
col=np.zeros((len(ys),3),np.float32);ws=np.zeros(len(ys),np.float32)
def pic(im,u,y):return np.stack([nd.map_coordinates(im[...,c],[1448-y*P,u*P+767.5],order=1,mode='nearest') for c in range(3)],-1)
body=~np.isin(pt,[names.index('armL'),names.index('armR')]);x,y,z=pos.T
ix=lambda a,g:np.clip(np.round((a-g[0])/h).astype(int),0,len(g)-1)
eps=.02
hole=(poly(z,y,C['hole'])>0) if 'hole' in C else np.zeros(len(z),bool)
if C['nose']:near=np.sqrt((x-C['nose'][0])**2+(y-C['nose'][1])**2+(z-C['nose'][2])**2)<C['nose'][3]*1.9
else:near=np.zeros(len(z),bool)
for v,ax,sg,im,u in(('F',2,1,FI['F'],x),('B',2,-1,FI['B'],x),('R',0,1,FI['S'],z),('L',0,-1,FI['S'],z)):
    dep=full[v][ix(x,gx),ix(y,gy)] if v in'FB' else full[v][ix(y,gy),ix(z,gz)]
    vis=(sg*(dep-pos[:,ax])<eps)&body
    if v in'RL':vis&=~hole&~near
    k=np.where(vis,np.clip(nor[:,ax]*sg-.12,0,1)**2.2,0)*(1.35 if v in'FB' else 1)
    s=k>0;col[s]+=pic(im,u[s],y[s])*k[s,None];ws+=k
for s,k in((1,'armL'),(-1,'armR')):
    q=pt==names.index(k);af,_=fill(IM['F'],ARM['F',s]);ab,_=fill(IM['B'],ARM['B',s]);w=1/(1+np.exp(-nor[q,2]*9));xc=x[q];col[q]=pic(af,xc,y[q])*w[:,None]+pic(ab,xc,y[q])*(1-w[:,None]);ws[q]=1
good=ws>.02;col[good]/=ws[good,None]
for i in range(len(names)): # hidden spots borrow the colour of the nearest seen spot of the same part
    g=np.where((pt==i)&good)[0];b=np.where((pt==i)&~good)[0]
    if len(b) and len(g):
        g2=g[::3];dd,j=cKDTree(pos[g2]).query(pos[b],k=6);col[b]=col[g2][j].mean(1)
    print(names[i],'hidden',len(b),'of',len(b)+len(g))
tex=np.zeros((TEX,TEX,3),np.float32);tex[ys,xs]=col;m=ID>=0;i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);tex=tex[i[0],i[1]]
Image.fromarray(tex.clip(0,255).astype(np.uint8)).save(f'o_{n}.png')
np.savez(f'hi_{n}.npz',**{f'{k}_{q}':a for k,(v,t) in HI.items() for q,a in(('v',v),('t',t))})
np.savez(f'o_{n}.npz',**{f'{k}_{q}':a for k,v,N,uv,t in OUT for q,a in(('v',v),('n',N),('uv',uv),('t',t))},piv=np.array(C['piv']),neck=C['neck'],names=np.array(names))
print('done',round(time.time()-T0,1),{k:len(t) for k,_,_,_,t in OUT})
