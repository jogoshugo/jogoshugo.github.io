# packs the puppets (shapes, paint for both sides, where eyes and mouth sit) into one script file
import numpy as np,json,base64,io,sys
from PIL import Image
from scipy import ndimage as nd
H=dict(pawn=.85,knight=1.1,bishop=1.22,rook=1.02,queen=1.24,king=1.36)
LEN=dict(pawn=.225,knight=.215,bishop=.215,rook=.185,queen=.225,king=.24)     # shoulder to palm
REST=dict(pawn=.62,knight=.5,bishop=.42,rook=.3,queen=.85,king=.62)
EYE=dict(king=(.033,.802,.0185),queen=(.029,.797,.0165),bishop=(.027,.727,.0165),rook=(.037,.752,.024),pawn=(.055,.742,.034))
MOUTH=dict(king=(.735,.034,.02),queen=(.742,.05,.03),bishop=(.688,.045,.022),rook=(.668,.06,.03),pawn=(.655,.105,.05))
CROWN=dict(king=.852,queen=.873,bishop=.757,pawn=.82)
b64=lambda b:base64.b64encode(b).decode()
def q(a,lo,sc):return b64(np.round((a-lo)/sc*65535).clip(0,65535).astype('<u2').tobytes())
def webp(a,ql):
    f=io.BytesIO();Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f,'WEBP',quality=ql,method=6);return 'data:image/webp;base64,'+b64(f.getvalue())
def front(v,t,x,y): # frontmost z of the mesh at x,y, and its normal
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]];d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);d=np.where(abs(d)<1e-12,1e-12,d)
    u=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/d;w=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/d;k=1-u-w
    ok=(u>=-1e-4)&(w>=-1e-4)&(k>=-1e-4)
    if not ok.any():return None,None
    z=u*a[:,2]+w*b[:,2]+k*c[:,2];i=np.where(ok)[0][np.argmax(z[ok])];n=np.cross(b[i]-a[i],c[i]-a[i]);return z[i],n/np.linalg.norm(n)
def paint(tex):
    a=tex.astype(np.float32)/255;mx=a.max(2);mn=a.min(2);s=(mx-mn)/(mx+1e-5);r,g,b=a[...,0],a[...,1],a[...,2]
    L=.3*r+.59*g+.11*b
    ss=lambda e0,e1,x:(lambda t:t*t*(3-2*t))(np.clip((x-e0)/(e1-e0),0,1))
    teal=ss(.0,.035,g-r)*ss(-.02,.02,b-r+.02)
    hue=(g-b)/(r-b+1e-3)
    ivory=(1-teal)*np.clip(ss(.44,.34,s)+ss(.56,.46,s)*ss(.62,.68,hue)*ss(.35,.5,L),0,1)*ss(.12,.3,L)
    rest=(1-teal)*(1-ivory)
    gold=rest*ss(.40,.5,s)*ss(.43,.5,hue)*ss(.62,.5,L)*ss(.1,.2,L)
    skin=rest*(1-gold)
    # dark side: teal -> crimson, ivory -> ebony with a warm sheen, gold -> old silver, skin -> walnut
    cr=np.stack([L*1.6+.03,L*.24+.005,L*.3+.01],-1)
    k=(L**1.35)*.42+.03;eb=np.stack([k*.98,k*.93,k*1.02],-1)
    si=np.stack([L*2.3+.08,L*2.2+.07,L*2.15+.08],-1)
    wa=np.stack([r*.78,g*.66,b*.62],-1)
    dark=cr*teal[...,None]+eb*ivory[...,None]+si*gold[...,None]+wa*skin[...,None]
    # both armies are carved from the same light wood: only clothes, hair and stone change colour
    face=nd.gaussian_filter(((rest*(1-gold)*ss(.29,.36,hue))>.5).astype(np.float32),1.0) if False else skin*ss(.29,.36,hue)*ss(.05,.11,L)
    # even out the studio shading baked into the bare wood, so faces are never blotchy
    fm=nd.gaussian_filter(face,22)+1e-3;avg=nd.gaussian_filter(L*face,22)/fm;k=(np.clip(.60/np.maximum(avg,.08),.8,4.5)**.85)[...,None]
    base=np.array([.80,.585,.40]);wood=np.clip(a*k,0,1);wl=(.3*wood[...,0]+.59*wood[...,1]+.11*wood[...,2])[...,None];wood=wood*.45+base*(wl/.63)*.55;wood=np.clip(wood,0,1)
    a=a*(1-face[...,None])+wood*face[...,None];dark=cr*teal[...,None]+eb*ivory[...,None]+si*gold[...,None]+(wood*face[...,None]+wa*(1-face[...,None]))*skin[...,None]
    m=lambda q:nd.gaussian_filter(q,1.2)
    lum=nd.gaussian_filter(L,.7);hp=np.clip(.5+(lum-nd.gaussian_filter(L,14))*1.7,0,1)
    rough=.50*m(ivory)+.42*m(teal)+.30*m(gold)+.46*m(skin)+np.clip(.5-hp,0,.5)*.5
    rm=np.stack([ivory*0,rough,m(gold)*.45],-1)
    # white side: a little brighter and cleaner
    a=a*(1-gold[...,None])+np.clip(a*np.array([1.5,1.42,1.2])+.04,0,1)*gold[...,None];light=np.clip(a*1.14+.015,0,1)
    return light*255,dark.clip(0,1)*255,rm*255
out={}
for n in sys.argv[1:]:
    z=np.load(f'o_{n}.npz');S=H[n];neck=float(z['neck']);px,py=z['piv'];P={}
    hy=CROWN.get(n,0)
    for k in map(str,z['names']):
        v,N,uv,t=[z[f'{k}_{c}'].copy() for c in('v','n','uv','t')]
        if k=='head':v0,t0=v.copy(),t;v=v-[0,neck,0]
        if k=='hat':v=v-[0,hy,0]
        if k in('armL','armR'):
            s=1 if k=='armL' else -1;v=v-[s*px,py,0]
            rz=lambda a:np.stack([a[:,1]*s,-a[:,0]*s,a[:,2]],1)          # outstretched -> hanging
            ry=lambda a:np.stack([-a[:,2]*s,a[:,1],a[:,0]*s],1)           # thumb to the front
            v=ry(rz(v));N=ry(rz(N))
        v=v*S;lo=v.min(0);sc=float((v.max(0)-lo).max());nn=np.concatenate([np.round(N*127).clip(-127,127),np.zeros((len(N),1))],1).astype(np.int8)
        P[k]=dict(p=q(v,lo,sc),lo=[round(float(c),5) for c in lo],sc=round(sc,6),n=b64(nn.tobytes()),uv=b64(np.round(uv.clip(0,1)*65535).astype('<u2').tobytes()),i=b64(t.astype('<u2').tobytes()))
    o=dict(h=S,neck=round(neck*S,4),sh=[round(float(px*S),4),round(float(py*S),4)],len=round(LEN[n]*S,4),rest=REST[n],hat=round((hy-neck)*S,4) if hy else 0,parts=P)
    if n in EYE:
        ex,ey,er=EYE[n];E=[]
        for s in(-1,1):
            zz,nr=front(v0,t0,s*ex,ey);zs=[front(v0,t0,s*ex+a,ey+b)[0] for a in(-er*.5,0,er*.5) for b in(-er*.5,0,er*.5)];zz=np.median([c for c in zs if c is not None])
            E.append([s*ex*S,(ey-neck)*S,float(zz)*S,s*np.arctan2(ex,max(.05,float(zz)))*.8])
        my,mw,mh=MOUTH[n];g=[]
        for j in range(8):
            for i in range(13):
                x=(i/12*2-1)*mw;y=my+(1-j/7*2)*mh;zz,_=front(v0,t0,x,y);g.append(np.nan if zz is None else zz)
        g=np.array(g).reshape(8,13);bad=np.isnan(g)
        if bad.any():i=nd.distance_transform_edt(bad,return_distances=False,return_indices=True);g=g[i[0],i[1]]
        g=nd.gaussian_filter(nd.grey_closing(g,3),.6)+.0035
        o['mouth']=dict(y=(my-neck)*S,w=mw*S,h=mh*S,z=[round(float(c*S),4) for c in g.ravel()])
    else: # the horse: eyes on the sides of the head
        er=.021;E=[]
        for s in(-1,1):
            d=np.hypot(v0[:,1]-.822,v0[:,2]-.112)+(v0[:,0]*s<0)*9;i=np.argmin(d);E.append([float(v0[i,0])*S,(.822-neck)*S,.112*S,s*.95])
    o['eye']=[[round(c,4) for c in e] for e in E];o['er']=round(er*S,4)
    l,d,rm=paint(np.asarray(Image.open(f'o_{n}.png')))
    k=np.load(f'bk_{n}.npz');nm=k['n'].astype(np.float32);ao=k['a'].astype(np.float32)/255;hole=nm.sum(2)<30
    i=nd.distance_transform_edt(hole,return_distances=False,return_indices=True);nm=nm[i[0],i[1]];ao=nd.gaussian_filter(ao[i[0],i[1]],1.2);sh=(.42+.58*ao)[...,None]
    l=l*sh;d=d*sh;half=lambda a:np.asarray(Image.fromarray(a.clip(0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS)).astype(np.float32)
    o['w']=webp(l,82);o['b']=webp(d,82);o['rm']=webp(half(rm),78);o['nm']=webp(nm,84);out[n]=o
    print(n,[len(o[c])//1024 for c in('w','b','rm','nm')],'KB; shapes',sum(len(json.dumps(p)) for p in P.values())//1024,'KB eyes',o['eye'])
    Image.fromarray(np.hstack([l,d,rm]).clip(0,255).astype(np.uint8)).save(f'p_{n}.jpg')
s='// Made by chess/tools (see chess/README.md): the six puppets, their paint for both sides and their shapes.\nwindow.PUPPETS='+json.dumps(out,separators=(',',':'))+';\n'
open('puppets.js','w').write(s);print(len(s)//1024,'KB')
