// Builds every model offline: shapes from code, baked ambient occlusion, packed to src/models.bin + src/models.json.
// Run: npm i && node tools/make-models.mjs   (all sizes are in game units: 20 units = 1 metre, the runner is about 41 tall)
import * as T from 'three';import fs from 'fs';
import {mergeGeometries,mergeVertices,toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TessellateModifier} from 'three/examples/jsm/modifiers/TessellateModifier.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {MeshBVH} from 'three-mesh-bvh';import {MeshoptSimplifier as MS} from 'meshoptimizer';await MS.ready;
const M={cloth:0,paint:1,metal:2,rubber:3,skin:4,rock:5,glass:6,shell:7,glow:8,wood:9,robe:10,bone:11,crystal:12};
const PI=Math.PI,X=PI/2;
const mx=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1));
const V3=a=>new T.Vector3(...a);
let BONE=0,TE=0;
// one hard part: geometry, colour, material, matrix
function P(g,rgb,mat,m,crease=.6){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position')g.deleteAttribute(k);if(m)g.applyMatrix4(m);if(TE)g=new TessellateModifier(TE,5).modify(g);g=toCreasedNormals(g,crease);
  const n=g.attributes.position.count,c=new Float32Array(n*4),q=new Float32Array(n*4);for(let i=0;i<n;i++){c.set([...rgb,mat],i*4);q.set([BONE,BONE,1000,0],i*4)}
  g.setAttribute('col',new T.BufferAttribute(c,4));g.setAttribute('an',new T.BufferAttribute(q,4));return g}
const kit=()=>{const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,M[m],t[0] instanceof T.Matrix4?t[0]:mx(...t)));a.p=p;a.bar=(A,B,r,c,m,s=8,r2=r)=>{const d=V3(B).sub(V3(A));p.push(P(cyl(r2,r,d.length(),s),c,M[m],new T.Matrix4().compose(V3(A).add(V3(B)).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1))))};a.done=()=>mergeGeometries(p);return a};
const box=(x,y,z,r=.4)=>r?new RoundedBoxGeometry(x,y,z,2,Math.min(r,x*.3,y*.3,z*.3)):new T.BoxGeometry(x,y,z);
const cyl=(a,b,h,s=16)=>new T.CylinderGeometry(a,b,h,s),cone=(r,h,s=10)=>new T.ConeGeometry(r,h,s),tor=(r,t,a=8,b=24,arc=2*PI)=>new T.TorusGeometry(r,t,a,b,arc);
// side profile (x,y) pushed out along z, with bevelled edges
function prof(pts,w,b=.5){const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,bevelOffset:-b});g.translate(0,0,-(w-2*b)/2);return g}
const tube=(pts,r,s=24,q=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V3)),s,r,q);

// ---- soft distance fields -> mesh (surface nets)
const fr=x=>x-Math.floor(x),hs=(x,y,z)=>fr(Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453);
function n3(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),s=t=>t*t*(3-2*t),f=s(x-i),g=s(y-j),h=s(z-k),l=(a,b,t)=>a+(b-a)*t;const q=(a,b)=>l(hs(i,j+a,k+b),hs(i+1,j+a,k+b),f);return l(l(q(0,0),q(1,0),g),l(q(0,1),q(1,1),g),h)*2-1}
const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=n3(x,y,z)*a;x=x*2.03+7.1;y=y*2.03+3.3;z=z*2.03+1.7;a*=.5}return s};
const cap=(a,b,ra,rb,c,m,k)=>{const A=V3(a),D=V3(b).sub(A),L=D.lengthSq();return{c,m,k,f(x,y,z){let t=((x-A.x)*D.x+(y-A.y)*D.y+(z-A.z)*D.z)/L;t=t<0?0:t>1?1:t;return Math.hypot(x-A.x-D.x*t,y-A.y-D.y*t,z-A.z-D.z*t)-(ra+(rb-ra)*t)}}};
const ell=(o,r,c,m,k,cut)=>({c,m,k,f(x,y,z){const a=(x-o[0])/r[0],b=(y-o[1])/r[1],d=(z-o[2])/r[2],q=Math.hypot(a,b,d),g=Math.hypot(a/r[0],b/r[1],d/r[2]),s=q<.001?-Math.min(...r):q*(q-1)/g;return cut?Math.max(s,cut(x,y,z)):s}});
const bx=(o,h,r,c,m,k,rot=[0,0,0])=>{const N=mx(...o,...rot).invert().elements;return{c,m,k,f(x,y,z){const a=Math.abs(N[0]*x+N[4]*y+N[8]*z+N[12])-h[0]+r,b=Math.abs(N[1]*x+N[5]*y+N[9]*z+N[13])-h[1]+r,d=Math.abs(N[2]*x+N[6]*y+N[10]*z+N[14])-h[2]+r;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r}}};
function net(prims,lo,hi,h,wob){const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz);
  const field=(x,y,z)=>{let d=1e9;for(const p of prims){const e=p.f(x,y,z);if(e>d+p.k)continue;const q=Math.max(p.k-Math.abs(d-e),0)/(p.k||1);d=Math.min(d,e)-q*q*p.k*.25}return wob?d+wob(x,y,z):d};
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[(k*ny+j)*nx+i]=field(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  const id=new Int32Array(F.length).fill(-1),V=[],I=[],at=(i,j,k)=>(k*ny+j)*nx+i;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const s=[0,0,0];let c=0;const v=(a,b,d)=>F[at(i+a,j+b,k+d)];
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(const[p,q,m]of[[[0,a,b],[1,a,b],0],[[a,0,b],[a,1,b],1],[[a,b,0],[a,b,1],2]]){const u=v(...p),w=v(...q);if(u<0!==w<0){const t=u/(u-w);s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[m]+=t;c++}}
    if(c){id[at(i,j,k)]=V.length/3;V.push(lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h)}}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[at(i,j,k)]<0;
    if(s!==F[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(s!==F[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(s!==F[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
  const nv=V.length/3,N=new Float32Array(nv*3),C=new Float32Array(nv*4),W=new Float32Array(nv*4),e=h*.6;
  for(let i=0;i<nv;i++){const x=V[i*3],y=V[i*3+1],z=V[i*3+2],g=new T.Vector3(field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)).normalize();N.set([g.x,g.y,g.z],i*3);
    let b=null,bd=1e9;const near={};for(const p of prims){const d=p.f(x,y,z);if(d<bd){bd=d;b=p}const q=p.b||0,t=Math.max(d,0);if(!(near[q]<=t))near[q]=t}
    C.set([...b.c,M[b.m]],i*4);const o=Object.entries(near).sort((a,b)=>a[1]-b[1]),R=h*1.0,w0=1/(o[0][1]+R)**2,w1=o[1]&&o[1][1]<h*7?1/(o[1][1]+R)**2:0;W.set([+o[0][0],o[1]?+o[1][0]:0,Math.round(1000*w0/(w0+w1)),0],i*4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('col',new T.BufferAttribute(C,4));g.setAttribute('an',new T.BufferAttribute(W,4));g.setIndex(I);return g}
// a chipped convex block: random cutting planes, then weathering
let _s=5;const R=()=>{_s=_s*16807%2147483647;return _s/2147483647};
function chip(o,r,n,seed,c=[1,1,1],k=0,flat=.0){_s=seed;const pl=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.4+R()*.7,q=Math.sqrt(1-y*y);const d=new T.Vector3(Math.cos(a)*q+R()*.3,y+R()*.2-.1,Math.sin(a)*q+R()*.3).normalize();pl.push([d.x/r[0],d.y/r[1],d.z/r[2],.80+R()*.22])}const m=Math.min(...r);
  return{c,m:'rock',k,f(x,y,z){x-=o[0];y-=o[1];z-=o[2];let d=-9;for(const p of pl){const e=(x*p[0]+y*p[1]+z*p[2]-p[3]);if(e>d)d=e}return d*m*.8}}}

// ---------------- the runner (metres, scaled to units at the end) ----------------
// bones: 0 hips 1 chest 2 head, left 3 thigh 4 shin 5 foot, right 6 7 8, left 9 upper arm 10 forearm, right 11 12
const REST={pel:[0,.95,0],che:[0,1.31,.02]};
function nomad(){const p=[];const B=(b,...a)=>{for(const x of a)x.b=b;p.push(...a)};
  const RO=[.20,.135,.085],LI=[.36,.27,.175],LE=[.085,.05,.03],WR=[.42,.34,.24],SK=[.40,.24,.15],GL=[.05,.04,.035],BL=[.055,.13,.33];
  B(0,ell([0,.95,0],[.155,.13,.125],RO,'cloth',.05),bx([0,1.045,0],[.165,.045,.135],.03,LE,'wood',.008),bx([.0,1.045,.135],[.045,.038,.018],.008,[.45,.30,.12],'metal',.002));
  // short split tunic
  B(0,{c:RO,m:'cloth',k:.03,f(x,y,z){const t=(1.0-y)/.34;if(t<-.1)return .2;const a=Math.atan2(z,x),fo=1+.10*Math.sin(a*9)*Math.max(t,0),r=(.15+.085*Math.max(t,0))*fo;const d=Math.abs(Math.hypot(x,z*1.08)-r)-.012;return Math.max(d,y-1.02,.68+.05*Math.sin(a*3+1)-y,.035-Math.abs(x)+(z>0?0:.2))}});
  B(1,cap([0,1.02,0],[0,1.31,.02],.140,.165,RO,'cloth',.05),ell([0,1.36,.0],[.185,.13,.135],LI,'cloth',.03));
  B(1,cap([.15,1.44,.09],[-.13,1.09,.135],.028,.028,LE,'wood',.006),cap([.15,1.44,-.09],[-.13,1.09,-.125],.028,.028,LE,'wood',.006));
  for(let i=0;i<3;i++)B(1,bx([.085-i*.075,1.355-i*.095,.155],[.026,.034,.018],.008,LE,'wood',.002,[-.05,0,.65]));
  B(1,cap([0,1.42,0],[0,1.52,.01],.105,.085,BL,'cloth',.03),ell([0,1.485,.035],[.135,.060,.115],BL,'cloth',.03));
  // still tubes and a small water pack
  B(1,bx([0,1.27,-.185],[.115,.145,.05],.04,LE,'wood',.012),cap([-.115,1.28,-.20],[-.115,1.44,-.19],.036,.036,[.16,.14,.12],'metal',.004),cap([.115,1.28,-.20],[.115,1.44,-.19],.036,.036,[.16,.14,.12],'metal',.004),cap([.10,1.44,-.15],[.06,1.52,.08],.010,.010,GL,'rubber',.004));
  for(const s of[1,-1]){const o=s>0?0:3,hip=[s*.088,.92,0],kn=[s*.10,.51,.03],an=[s*.11,.12,-.01],to=[s*.125,.045,.15];
    B(3+o,cap(hip,kn,.098,.066,LI,'cloth',.03));B(4+o,cap(kn,an,.068,.050,WR,'cloth',.02));for(let i=0;i<6;i++){const y=.44-i*.052;B(4+o,{c:WR,m:'cloth',k:.004,f:(x,yy,z)=>{const t=(kn[1]-y)/(kn[1]-an[1]),cx=kn[0]+(an[0]-kn[0])*t,cz=kn[2]+(an[2]-kn[2])*t,q=Math.hypot(x-cx,z-cz)-(.070-.018*t);return Math.hypot(q,yy-y+(x-cx)*.35)-.013}})}
    B(4+o,ell([kn[0],kn[1],kn[2]+.022],[.056,.075,.058],LE,'wood',.008));
    B(5+o,cap(an,[an[0],an[1]+.09,an[2]],.055,.060,LE,'wood',.01),cap([an[0],an[1]-.045,an[2]-.02],to,.048,.042,LE,'wood',.02),bx([s*.118,.012,.06],[.050,.012,.135],.01,GL,'rubber',.006));
    const q=s>0?0:2,sh=[s*.185,1.435,0],e=[s*.235,1.17,-.03],h=[s*.245,.93,.05];
    B(9+q,ell(sh,[.080,.078,.082],LI,'cloth',.05),cap(sh,e,.064,.050,LI,'cloth',.03));B(10+q,cap(e,h,.048,.036,WR,'cloth',.02),cap([e[0]*.7+h[0]*.3,e[1]*.7+h[1]*.3,e[2]*.7+h[2]*.3],[e[0]*.15+h[0]*.85,e[1]*.15+h[1]*.85,e[2]*.15+h[2]*.85],.053,.043,LE,'wood',.004),ell([h[0],h[1]-.03,h[2]+.01],[.030,.055,.042],GL,'wood',.012),cap([h[0]-s*.02,h[1]-.015,h[2]+.03],[h[0]-s*.03,h[1]-.055,h[2]+.055],.014,.012,GL,'wood',.008))}
  // head: wrapped face, goggles, deep hood
  B(2,ell([0,1.655,.02],[.080,.105,.092],SK,'skin',.02),ell([0,1.605,.045],[.080,.058,.082],BL,'cloth',.02),cap([-.070,1.665,.088],[.070,1.665,.088],.031,.031,GL,'rubber',.012));
  for(const s of[1,-1])B(2,ell([s*.036,1.667,.113],[.027,.025,.016],[.10,.55,.95],'glow',.001));
  const hood=(k)=>(x,y,z)=>{const dx=x/ (.128+k),dy=(y-1.665)/(.150+k),dz=(z+.012)/(.152+k);const pk=Math.max(0,-(z+.05))*.55;const q=Math.hypot(dx*(1+pk*2),dy-(pk>0?pk*1.0:0),dz);return (q-1)*.12};const h0=hood(.012),h1=hood(-.010);
  B(2,{c:RO,m:'cloth',k:.004,f:(x,y,z)=>Math.max(h0(x,y,z),-h1(x,y,z),z-.098+Math.abs(y-1.665)*.25,1.50-y)});
  B(1,{c:RO,m:'cloth',k:.02,f:(x,y,z)=>{const t=(1.56-y)/.16;const r=.115+.10*Math.max(0,t)**1.4;return Math.max(Math.abs(Math.hypot(x*.86,z+.01)-r)-.014,y-1.56,1.405-y)}});
  const g=net(p,[-.36,-.03,-.34],[.36,1.90,.30],.0108,(x,y,z)=>.0035*Math.sin(y*46+Math.sin(x*21)*1.6+z*17));
  return g}
const nomadGear=()=>{const a=kit(),m=(x,y,z,...r)=>mx(x,y,z,...r);BONE=0;a(box(.03,.24,.055,.01),[.10,.06,.035],'wood',.18,.93,-.05,.25);a(cyl(.014,.016,.11,8),[.05,.04,.03],'wood',.185,1.085,-.09,.25);a(cyl(.022,.022,.02,8),[.5,.38,.16],'metal',.185,1.03,-.076,.25);
  a(box(.075,.09,.05,.015),[.10,.06,.035],'wood',-.165,.99,.04,0,-.3);a(cyl(.045,.05,.13,12),[.16,.12,.08],'wood',-.15,.98,-.09,.1);return a.done()};

// ---------------- machines ----------------
const GU=[.115,.112,.105],DK=[.035,.035,.038],MT=[.16,.155,.15],RU=[.20,.095,.045],SAND=[.42,.30,.18],BR=[.42,.27,.10];
function gunship(){const a=kit(); // faces -x, about 114 long; bones 1,2 fans, 3 gun
  BONE=0;a(prof([[-60,2],[-50,-9],[-10,-15],[34,-13],[50,-4],[51,8],[30,15],[-14,17],[-40,12]],22,2.2),GU,'paint');
  a(prof([[-46,-7],[-14,-12],[30,-10],[40,6],[8,11],[-30,8]],34,2.5),GU,'paint');
  a(prof([[-52,4],[-38,11.4],[-20,14.6],[-20,6],[-46,0]],17,1.4),[.55,.25,.06],'glass');for(const z of[-5.5,0,5.5])a.bar([-55,3.6,z*.8],[-21,15.6,z],.55,DK,'metal',6);
  a.bar([-37,11.8,-8.6],[-37,11.8,8.6],.55,DK,'metal',6);a(box(30,5,13,1),GU,'paint',6,18.5,0);a(box(24,1.2,11,.2),DK,'metal',6,21.4,0);for(let i=0;i<9;i++)a(box(.8,1.6,10.4,0),MT,'metal',-4+i*2.5,21.9,0,0,0,.5);
  // tail engines
  for(const s of[-1,1]){a(cyl(5.4,6.6,24,18),GU,'paint',42,2,s*11,0,0,X);a(cyl(5.8,4.6,6,18),MT,'metal',56,2,s*11,0,0,X);a(cyl(4.4,4.0,.6,18),[1,.42,.10],'glow',59,2,s*11,0,0,X);a(tor(6.8,.7,8,20),DK,'metal',31,2,s*11,0,X);a(prof([[30,8],[46,24],[54,24],[49,8]],1.6,.4),GU,'paint',0,0,s*11);
    // arm and ducted fan
    a(prof([[-12,-2],[-8,3],[10,3],[14,-2]],20,.8),GU,'paint',0,4,s*24);a(tor(17,2.0,10,36),GU,'paint',0,5,s*47,X);a(cyl(18.6,18.6,4.6,36,1),DK,'metal',0,5,s*47);
    a(cyl(19,18.4,3.2,36),GU,'paint',0,5,s*47);
    for(let i=0;i<3;i++)a(box(34,1.0,1.4,.2),MT,'metal',0,2.6,s*47,0,i*PI/3);
    // rocket pods and hanging grabs
    a(cyl(4.6,4.6,20,16),GU,'paint',-6,-7,s*21,0,0,X);for(let i=0;i<6;i++){const u=i*PI/3;a(cyl(1.15,1.15,1,10),[.01,.01,.01],'rubber',-16.2,-7+Math.cos(u)*2.8,s*21+Math.sin(u)*2.8,0,0,X)}a(box(3,6,3,.4),MT,'metal',-6,-2,s*20);
    a.bar([22,-12,s*7],[26,-20,s*9],1.0,MT,'metal');a.bar([26,-20,s*9],[14,-22.5,s*9],1.1,DK,'metal');}
  for(let i=0;i<4;i++)a(new T.SphereGeometry(4.2,14,10),DK,'metal',-8+i*9,-15.5,0);a(box(42,3,12,.8),GU,'paint',5,-12.5,0);
  for(const[x,y]of[[-30,-3],[-8,2],[14,4],[30,0]])for(const s of[-1,1])a(box(11,.5,.5,.1),DK,'metal',x,y,s*17.2);
  a(cyl(.4,.7,16,6),DK,'metal',22,27,3,.1);a(cyl(.3,.5,10,6),DK,'metal',28,24,-3);a(box(6,3,.4,0),[.8,.12,.04],'paint',30,3,17.4);a(box(6,3,.4,0),[.8,.12,.04],'paint',30,3,-17.4);
  BONE=3;a(new T.SphereGeometry(5,16,12),MT,'metal',-49,-7,0);a(new T.SphereGeometry(2.7,14,10),[1,.10,.03],'glow',-53,-5.4,0);for(const s of[-1,1])a(cyl(.9,1.1,17,8),DK,'metal',-59,-9,s*2,0,0,X);
  for(const[i,s]of[[1,1],[2,-1]]){BONE=i;a(cyl(2.6,3,5,14),MT,'metal',0,6.5,s*47);for(let k=0;k<5;k++)a(box(16,.5,3.2,.1),DK,'metal',mx(0,7,s*47,0,k*PI*.4).multiply(mx(8.4,0,0,.42)))}
  BONE=0;return a.done()}
function drone(){const a=kit();BONE=0;a(new T.SphereGeometry(5.6,18,12).scale(1.25,.72,1),[.13,.13,.135],'paint');a(box(9,1.4,7,.4),DK,'metal',1,3.2,0);a(new T.SphereGeometry(2.3,14,10),[1,.10,.03],'glow',-6.1,-.3,0);a(tor(2.7,.55,6,16),DK,'metal',-5.6,-.3,0,0,X);
  for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]]){a.bar([x*3,1,z*3],[x*8.6,2.6,z*8.6],.75,MT,'metal');a(tor(4.4,.6,8,22),[.13,.13,.135],'paint',x*9.2,3,z*9.2,X);a(cyl(.8,.9,2,8),MT,'metal',x*9.2,3,z*9.2);for(let i=0;i<2;i++)a(box(8.4,.25,.9,0),DK,'metal',x*9.2,3.9,z*9.2,0,i*X+x+z)}
  a.bar([2,3,0],[4,8,0],.25,DK,'metal',5);a.bar([-2,-3,0],[-7,-5,0],.7,DK,'metal');return a.done()}
function raider(){const a=kit(); // faces +x, 120 long, 56 tall; bones 1..5 wheel rows, 6 turret, 7 harpoon arm
  BONE=0;a(prof([[-58,12],[-54,26],[-40,40],[20,40],[40,31],[58,20],[54,11]],40,1.4),RU,'paint');a(prof([[-50,8],[-50,16],[52,16],[50,8]],30,1),DK,'metal');
  a(prof([[-36,38],[-30,52],[2,52],[12,38]],30,1.4),RU,'paint');a(prof([[1,41],[6,41],[2.5,49.5],[-2,49.5]],25,.3),[.9,.50,.14],'glass');for(const z of[-8,0,8])a.bar([12,39,z],[1.5,51,z],.9,DK,'metal',6);
  for(const s of[-1,1]){for(let i=0;i<6;i++){const g=.8+((i*7)%5)*.09;a(box(16.5,13+((i*3)%4),1.4,.25),i%3===1?[.30*g,.22*g,.14*g]:[.19*g,.10*g,.055*g],'paint',-45+i*17.4,27+((i*5)%3),s*20.6,0,0,((i*13)%7-3)*.018);for(const q of[-6,6])for(const r of[-4,4])a(cyl(.55,.55,.7,6),MT,'metal',-45+i*17.4+q,27+r,s*21.5,X)}
    a(box(104,2,9,.4),[.13,.09,.06],'paint',0,20.5,s*22);a(prof([[-60,19],[-56,24],[-44,24],[-40,20]],8,.3),RU,'paint',0,0,s*22);
    for(let i=0;i<5;i++){BONE=1+i;const x=-46+i*23;a(tor(6.6,2.7,12,26),[.03,.028,.027],'rubber',x,9.2,s*23.5);a(cyl(6.6,6.6,6.4,22),[.03,.028,.027],'rubber',x,9.2,s*23.5,X);for(let k=0;k<18;k++){const u=k/18*2*PI;a(box(1.4,1.5,8.2,.2),[.03,.028,.027],'rubber',x+Math.cos(u)*9.0,9.2+Math.sin(u)*9.0,s*23.5,0,0,u+X)}a(cyl(4.4,4.4,7.4,14),MT,'metal',x,9.2,s*23.6,X);a(cyl(1.5,2,8.8,10),RU,'paint',x,9.2,s*23.8,X);for(let k=0;k<6;k++){const u=k*PI/3;a(cyl(.6,.6,8.2,6),DK,'metal',x+Math.cos(u)*3,9.2+Math.sin(u)*3,s*23.6,X)}BONE=0}
    for(let i=0;i<3;i++)a(cone(1.4,11,8),[.33,.27,.20],'metal',-30+i*22,41,s*17,s*.7);
    a.bar([-50,30,s*12],[-52,62,s*13],2.0,MT,'metal',12);a.bar([-52,62,s*13],[-58,66,s*13],2.0,MT,'metal',12);for(let i=0;i<4;i++)a(tor(2.3,.4,6,14),DK,'metal',-50.4-i*.3,36+i*5,s*12.2,X);
    a(cyl(3.4,3.4,2,16),[1,.62,.22],'glow',56.2,24,s*11,0,0,X);a(tor(3.6,.7,8,18),DK,'metal',56.6,24,s*11,0,X);a.bar([18,41,s*13],[18,47,s*13],.6,DK,'metal');}
  // ram and spikes
  a(prof([[56,6],[60,24],[66,19],[72,11],[68,5]],44,1),MT,'metal');for(let i=0;i<6;i++){const z=-19+i*7.6;a(cone(2.2,15,10),[.36,.32,.27],'metal',75,13+(i%2)*3,z,0,0,-X-.1)}
  a(box(20,10,24,1),[.23,.18,.11],'cloth',-44,46,0);a(cyl(4,4,22,14),[.30,.22,.13],'cloth',-44,53,0,X);a(box(9,7,9,.5),[.12,.13,.08],'metal',-29,56,8);for(let i=0;i<5;i++)a(tor(3.4,.7,6,14),[.10,.10,.10],'metal',30-i*.1+i*4,39.5-i*1.4,-6+i*1.5,X);
  a.bar([-34,52,-9],[-36,86,-9],.5,DK,'metal',6);a(prof([[0,0],[-17,-2],[-14,-6],[-19,-10],[0,-11]],.5,.1),[.42,.07,.03],'cloth',-36,85,-9);
  BONE=6;a(cyl(8,9,4,20),MT,'metal',6,54,0);a(box(13,8,2,.4),RU,'paint',9,60,6);a(box(13,8,2,.4),RU,'paint',9,60,-6);
  BONE=7;a(box(18,4.4,5,.8),MT,'metal',12,61,0);a.bar([14,61,0],[46,61,0],1.3,[.42,.38,.33],'metal');a(cone(3,10,4),[.5,.46,.4],'metal',50,61,0,0,0,-X);for(const s of[-1,1]){a.bar([22,61,0],[10,64,s*18],.9,DK,'metal');a.bar([10,64,s*18],[4,61,0],.25,[.5,.45,.35],'cloth',5)}
  BONE=0;return a.done()}
function scarab(){ // faces +x, about 100 long and 52 tall; bones 1 head, 2..7 legs, 8,9 wing cases
  const p=[];const B=(b,...a)=>{for(const x of a)x.b=b;p.push(...a)};const IR=[.10,.072,.045],HI=[.17,.115,.055],BK=[.045,.035,.028];
  const seam=(x,y,z)=>-1e9;
  B(0,ell([-4,15,0],[40,13,24],BK,'shell',3));
  for(const s of[1,-1])B(s>0?8:9,ell([-9,18,s*.5],[43,34,29],HI,'shell',.6,(x,y,z)=>Math.max(-s*z+.7,14-y,x-24+Math.abs(z)*.12)));
  B(0,ell([24,20,0],[19,24,24],IR,'shell',.8,(x,y,z)=>Math.max(12-y,18-x+Math.abs(z)*.1)));
  B(1,ell([43,16,0],[13,11,13],IR,'shell',2),cap([48,20,0],[60,34,0],4.2,2.4,HI,'shell',3),cap([60,34,0],[64,45,0],2.6,.7,HI,'shell',2),cap([51,12,6],[64,9,8.5],2.6,1.3,HI,'shell',1),cap([64,9,8.5],[69,11,2.5],1.4,.5,HI,'shell',1),cap([51,12,-6],[64,9,-8.5],2.6,1.3,HI,'shell',1),cap([64,9,-8.5],[69,11,-2.5],1.4,.5,HI,'shell',1));
  B(0,cap([22,38,0],[36,50,0],5,1.2,HI,'shell',3));
  for(let i=0;i<3;i++)for(const s of[1,-1]){const x=[24,2,-22][i],dx=[13,1,-12][i],b=2+i*2+(s>0?0:1);B(b,cap([x,11,s*16],[x+dx*.6,20,s*33],3.4,2.8,IR,'shell',1),cap([x+dx*.6,20,s*33],[x+dx*1.2,1,s*43],2.7,1.0,IR,'shell',1),cap([x+dx*1.2,1.4,s*43],[x+dx*1.2+8,1,s*46],1.2,.6,BK,'shell',.6),cap([x+dx*.9,11,s*38],[x+dx*.9-3,13,s*42],1.1,.2,IR,'shell',.3))}
  const g=net(p,[-56,-2,-50],[72,56,50],1.05,(x,y,z)=>{const e=y>15&&x<22?.45*Math.max(0,Math.sin(z*1.15)):0;return e+.35*fbm(x*.14,y*.14,z*.14,3)});
  const a=kit();BONE=1;for(const s of[1,-1]){a(new T.SphereGeometry(2.5,14,10),[1,.16,.04],'glow',50,19,s*8.4)}BONE=0;
  for(const s of[1,-1]){BONE=s>0?8:9;for(let i=0;i<7;i++){const u=i/6,x=-44+u*62,q=Math.sqrt(Math.max(0,1-((x+9)/43)**2));a(new T.SphereGeometry(1.0,8,6),BR,'metal',x,18+34*q*.52,s*(.5+29*q*.85))}}BONE=0;
  return[g,a.done()]}
function golem(){ // faces +x, 114 tall; bones 1 head, 2 3 near arm, 4 5 far arm, 6 7 near leg, 8 9 far leg
  const p=[];const B=(b,...a)=>{for(const x of a)x.b=b;p.push(...a)};const c=[.95,.92,.88],d=[.72,.68,.64];
  B(0,chip([-1,70,0],[25,27,33],16,11,c,3),chip([-6,86,20],[19,17,18],13,23,c,2),chip([-6,86,-20],[19,17,18],13,31,c,2),chip([0,45,0],[18,14,21],13,47,d,3));
  B(1,chip([10,102,0],[13,12,12],14,59,c,1.5),chip([16,97,0],[9,6,10],11,61,d,1));
  for(const s of[1,-1]){const o=s>0?0:2;B(2+o,chip([-4,76,s*39],[13,19,12],13,71+s,c,1.5),chip([-3,58,s*41],[10,12,10],12,79+s,d,1.5));B(3+o,chip([3,43,s*42],[13,16,13],13,83+s,c,1.5),chip([8,27,s*42],[14,12,14],14,97+s,d,1.5),chip([18,23,s*36],[6,6,5],9,101,d,1),chip([18,23,s*46],[6,6,5],9,103,d,1));
    const l=s>0?6:8;B(l,chip([1,32,s*14],[13,15,12],13,107+s,c,1.5));B(l+1,chip([1,16,s*15],[12,13,12],12,113+s,d,1.5),chip([7,5,s*15],[17,7,13],13,127+s,c,1.5))}
  const g=net(p,[-34,-1,-60],[40,120,60],1.35,(x,y,z)=>1.5*fbm(x*.10,y*.10,z*.10,4)+.5*Math.abs(Math.sin(y*.55+fbm(x*.05,y*.05,z*.05)*5)));
  const a=kit();BONE=0;const cr=(x,y,z,r,h,...q)=>a(new T.OctahedronGeometry(1,0).scale(r,h,r),[1,.45,.10],'glow',x,y,z,...q);cr(24,66,0,6.5,13,.1,.2,-.25);cr(22,58,7,3.6,8,.5,0,-.4);cr(22,60,-7,3.4,8,-.5,0,-.4);cr(20,76,5,3,7,.2,0,-.7);BONE=1;for(const s of[1,-1])a(new T.SphereGeometry(2.1,10,8),[1,.45,.10],'glow',22,103.5,s*4.6);BONE=0;return[g,a.done()]}
function wraith(){ // faces +x, floats around its own centre; bones 1 2 arms, 3 head
  const p=[];const B=(b,...a)=>{for(const x of a)x.b=b;p.push(...a)};const C=[.27,.19,.125],D=[.15,.10,.065];
  B(0,{c:C,m:'robe',k:2,f(x,y,z){const t=(20-y)/70;if(t<-.2)return 9;const a=Math.atan2(z,x),q=Math.max(t,0),r=(7+19*q**.8)*(1+(.10+.16*q)*Math.sin(a*7+q*5)*q+.05*Math.sin(a*13));return Math.max((Math.abs(Math.hypot((x+q*q*9),z)-r)-.8)*.8,y-20,-50-y)}});
  B(0,ell([-1,14,0],[10,8,15],C,'robe',4),ell([-2,4,0],[8,14,11],D,'robe',3));
  const hood=k=>(x,y,z)=>(Math.hypot(x/(11+k),(y-25-Math.max(0,-x)*.22)/(12.5+k),z/(10+k))-1)*9,h0=hood(1),h1=hood(-.8);B(3,{c:C,m:'robe',k:.5,f:(x,y,z)=>Math.max(h0(x,y,z),-h1(x,y,z),x-8.5+Math.abs(y-25)*.22)});B(3,ell([-2,25,0],[7.5,9,7],[.012,.010,.010],'rubber',0));
  for(const s of[1,-1]){const b=s>0?1:2;B(b,cap([0,15,s*13],[10,9,s*22],4.6,5,C,'robe',3),{c:C,m:'robe',k:2,f(x,y,z){const t=(x-10)/15;if(t<0||t>1)return 6;const cy=9-t*1,cz=s*(22-t*2),r=4.5+t*3.2;return Math.abs(Math.hypot((y-cy+t*4)*.7,z-cz)-r)-.7}},cap([18,8,s*21],[28,7,s*19],1.5,1.3,[.34,.27,.19],'bone',.6));for(let i=-1;i<3;i++)B(b,cap([28,7,s*19],[34,8+i*1.6,s*19+i*1.5],1.0,.7,[.34,.27,.19],'bone',.6),cap([34,8+i*1.6,s*19+i*1.5],[39,4+i*1.4,s*19+i*1.8],.75,.25,[.34,.27,.19],'bone',.4))}
  const g=net(p,[-42,-54,-40],[42,42,40],.95,(x,y,z)=>.6*Math.sin(y*.5+z*.4+Math.sin(x*.3)*2)*.5);
  const a=kit();BONE=3;for(const s of[1,-1])a(new T.SphereGeometry(1.35,10,8),[.20,.85,1],'glow',6.4,26,s*3.1);BONE=0;return[g,a.done()]}
// the worm's head, radius 1, looks along +x; three jaws (bones 1..3) hinge at x=0
function maw(){const parts=[];
  for(let j=0;j<3;j++){const a0=j*2*PI/3+X;const pr=[{c:[1,1,1],m:'shell',k:.02,b:1+j,f(x,y,z){const r=Math.hypot(y,z),a=Math.atan2(z,y),u=((a-a0)%(2*PI)+3*PI)%(2*PI)-PI;const t=Math.min(1,Math.max(0,x/1.25)),R0=1.0*Math.sqrt(Math.max(.0,1-Math.pow(t,2.1)*.93));const sh=Math.abs(r-R0+.09)-.105*(1-.45*t);const w=(1.045-.30*t*t)-Math.abs(u);return Math.max(sh*.8,-w*Math.max(r,.2)*.9,-x-.12,x-1.30)}}];
    const g=net(pr,[-.2,-1.2,-1.2],[1.4,1.2,1.2],.035,(x,y,z)=>.018*Math.sin(x*26)+.02*fbm(x*5,y*5,z*5,3));parts.push(simp(g,3600,.01).toNonIndexed());
    const a=kit();BONE=1+j;for(let r=0;r<4;r++)for(let i=0;i<9-r;i++){const u=a0+(i-(8-r)/2)*.205,x=.16+r*.27,t=x/1.25,R0=Math.sqrt(1-Math.pow(t,2.1)*.93)-.17,h=.20+.13*Math.sin(i*2.1+r);const d=new T.Vector3(.38,-Math.cos(u),-Math.sin(u)).normalize();a.p.push(P(cone(.036,h,7),[.80,.70,.52],M.bone,new T.Matrix4().compose(new T.Vector3(x,Math.cos(u)*R0,Math.sin(u)*R0).addScaledVector(d,h*.4),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(1,1,1))))}parts.push(a.done());BONE=0}
  const a=kit();const th=[];for(let i=0;i<=14;i++){const t=i/14;th.push(new T.Vector2(.90-.55*t+.035*Math.sin(t*40),.12-t*1.3))}a(new T.LatheGeometry(th,40),[.30,.055,.035],'skin',0,0,0,0,0,-X);
  for(let r=0;r<4;r++)for(let i=0;i<22-r*3;i++){const u=i/(22-r*3)*2*PI+r*.2,x=-.02-r*.20,R0=.84-r*.105,h=.27-r*.03,d=new T.Vector3(.55,-Math.cos(u),-Math.sin(u)).normalize();a.p.push(P(cone(.032,h,6),[.80,.70,.52],M.bone,new T.Matrix4().compose(new T.Vector3(x,Math.cos(u)*R0,Math.sin(u)*R0).addScaledVector(d,h*.42),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(1,1,1))))}
  parts.push(a.done());return mergeGeometries(parts)}

// ---------------- small things ----------------
function knife(){const a=kit();a(prof([[0,-1.5],[9,-1.3],[14,0],[9,.9],[0,1.2]],.7,.25),[.62,.62,.64],'metal');a(box(1,4.2,1.5,.2),BR,'metal',-.4,-.1,0);a(cyl(.75,.85,6.5,10),[.10,.055,.03],'wood',-4,0,0,0,0,X);a(new T.SphereGeometry(1.05,10,8),BR,'metal',-7.6,0,0);return a.done()}
function bomb(){const a=kit();a(new T.SphereGeometry(5,20,14).scale(1,1.25,1),[.07,.07,.075],'paint');a(tor(5.05,.5,8,22),BR,'metal',0,0,0,X);for(let i=0;i<4;i++)a(box(.5,5,4,.1),[.10,.10,.10],'metal',mx(0,6.5,0,0,i*X).multiply(mx(0,0,3)));a(new T.SphereGeometry(1.5,10,8),[1,.12,.04],'glow',0,-6,0);a(tor(4.1,.35,6,18),MT,'metal',0,8.4,0,X);return a.done()}
function missile(){const a=kit();a(cyl(2.7,2.7,20,18),[.62,.60,.56],'paint',0,0,0,0,0,X);a(new T.SphereGeometry(2.7,16,10).scale(2.5,1,1),[.62,.06,.03],'paint',10,0,0);a(cyl(2.8,2.8,1.4,18),[.62,.06,.03],'paint',4,0,0,0,0,X);a(cyl(2.2,1.7,2.4,14),DK,'metal',-11,0,0,0,0,X);for(let i=0;i<4;i++)a(prof([[-10,2],[-13,8],[-9,8],[-3,2]],.6,.15),[.12,.12,.12],'paint',mx(0,0,0,i*X+.78));return a.done()}
function spike(){const a=kit();a(cone(2.6,17,9),[.62,.53,.40],'bone',2,0,0,0,0,-X);a(cyl(2.6,1.6,3,9),[.28,.20,.13],'bone',-8,0,0,0,0,X);return a.done()}
function harpoon(){const a=kit();a.bar([-14,0,0],[12,0,0],.9,[.45,.42,.38],'metal');a(cone(2.8,9,4),[.55,.52,.46],'metal',15,0,0,0,0,-X);for(const s of[-1,1])a.bar([11,0,0],[5,s*3.4,0],.6,[.5,.46,.4],'metal',6);return a.done()}
function drum(){const a=kit();a.bar([0,-8,0],[0,30,0],1.7,[.16,.10,.06],'wood',10,1.3);a(cyl(6,5.2,11,20),[.23,.12,.055],'wood',0,33,0);a(cyl(6.2,6.2,.8,20),[.55,.42,.28],'cloth',0,38.8,0);for(const y of[28.4,37.6])a(tor(6,.55,8,24),BR,'metal',0,y,0,X);for(let i=0;i<10;i++){const u=i*PI/5;a.bar([Math.cos(u)*5.4,28.4,Math.sin(u)*5.4],[Math.cos(u+.3)*6.3,37.8,Math.sin(u+.3)*6.3],.28,[.5,.4,.27],'cloth',5)}for(let i=0;i<3;i++){const u=i*2.09+.5;a.bar([0,12,0],[Math.cos(u)*10,-5,Math.sin(u)*10],.9,[.16,.10,.06],'wood')}
  a(cyl(1.1,1.1,2,10),[1,.6,.2],'glow',0,20,0);a(tor(1.9,.35,6,14),BR,'metal',0,21.2,0,X);a(tor(1.9,.35,6,14),BR,'metal',0,18.8,0,X);return a.done()}
function flask(){const a=kit();a(new T.SphereGeometry(8.5,24,16).scale(1,1.08,.52),[.10,.26,.36],'paint');a(tor(8.6,.7,8,30),BR,'metal',0,0,0);a(cyl(2.4,2.8,4,14),BR,'metal',0,10.4,0);a(cyl(2.9,2.9,2.4,14),[.10,.055,.03],'wood',0,13.2,0);for(const s of[-1,1])a(tor(2,.4,6,14),BR,'metal',s*8.4,5.5,0);a(tube([[-8.4,6,0],[-7,15,0],[0,19,0],[7,15,0],[8.4,6,0]],.6,20,6),[.12,.07,.035],'wood');a(new T.OctahedronGeometry(1,0).scale(2.4,3.4,1.2),[.25,.75,1],'glow',0,0,4.2);return a.done()}
// spice: amber crystals with flat, uneven faces, grown out of a chip of dark rock
function gem(r,h,sd){const n=6,p=[],R=k=>hs(sd,k,3.7)-.5,ring=(y,q,o)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI+R(i)*.45;const w=r*q*(1+R(i+9)*.38);return[Math.cos(a)*w,y+o*R(i+20)*h,Math.sin(a)*w*.86]});
  const A=ring(0,.72,0),B=ring(h*.40,1.0,.05),D=ring(h*.74,.86,.22),t=[R(40)*r*.8,h,R(41)*r*.6],t2=[t[0]+R(43)*r*.7,h*.965,t[2]+r*.28];const tri=(...q)=>{for(const v of q)p.push(...v)};
  for(let i=0;i<n;i++){const k=(i+1)%n;tri(A[i],B[i],B[k]);tri(A[i],B[k],A[k]);tri(B[i],D[i],D[k]);tri(B[i],D[k],B[k]);tri(D[i],i<3?t2:t,D[k])}tri(D[0],t,t2);tri(D[3],t2,t);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));return g}
function spice(){const a=kit();[[0,-4,0,3.7,15,0,0,.07],[2.0,-4,.9,2.7,10.5,.16,0,-.34],[-2.3,-4,.4,2.9,9,.08,0,.38],[.6,-4.2,2.3,2.3,7,.55,0,-.10],[-.5,-4,-2.1,2.5,8.5,-.42,0,.12],[3.2,-4.6,-.4,1.7,5.5,-.1,0,-.80],[-3.2,-4.6,1.2,1.5,5,.25,0,.85]].forEach(([x,y,z,r,h,...t],i)=>a(gem(r,h,i*3.1+2),[.90-.08*(i%3),.26-.03*(i%3),.03],'crystal',x,y,z,...t));
  const rk=new T.IcosahedronGeometry(3.1,1);const q=rk.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=1+.42*(hs(Math.round(x*9),Math.round(y*9),Math.round(z*9))-.5);q.setXYZ(i,x*k*1.1,y*k*.62,z*k)}rk.computeVertexNormals();a(rk,[.24,.15,.10],'skin',0,-4,0);return a.done()}
function rockModel(o,r,n,seed,h,amp,extra=[]){return net([chip(o,r,n,seed),...extra],o.map((v,i)=>v-r[i]*1.35),o.map((v,i)=>v+r[i]*1.35),h,(x,y,z)=>amp*(fbm(x/r[0]*1.9+seed,y/r[1]*1.9,z/r[2]*1.9,5)*1.6+.30*Math.abs(Math.sin(y/r[1]*9+3*fbm(x/r[0]+seed,y/r[1]*.6,z/r[2],2)))))}
// rock overhang above the path: under side at y=0, 70 wide (x -35..35), carried by a mass behind it
function overhang(seed){const c=[1,1,1];return net([bx([0,46,-36],[45,46,46],10,c,'rock',12),bx([0,42,-100],[62,140,52],16,c,'rock',26),bx([-14,96,-50],[40,34,42],12,c,'rock',18,[.1,.3,.06]),bx([18,140,-92],[38,46,40],12,c,'rock',22,[0,.5,-.08])],[-84,-110,-175],[84,215,30],3.4,(x,y,z)=>{const near=Math.max(0,1-Math.abs(y)/14)*(z>-60?1:0);return (1-near*.75)*(9*fbm(x*.030+seed,y*.036,z*.030,5)+2.6*Math.abs(Math.sin(y*.16+3*fbm(x*.012+seed,y*.01,z*.012,2))))+(z>-52?Math.max(0,3-y)*.6:0)})}
function pillar(seed){return net([{c:[1,1,1],m:'rock',k:0,f(x,y,z){const t=-y/420,r=1+.10*t+.10*Math.sin(y*.035+seed);const q=Math.pow(Math.pow(Math.abs(x)/(50*r),4)+Math.pow(Math.abs(z+8)/(42*r),4),.25);return Math.max((q-1)*40,y,-430-y)}}],[-80,-425,-75],[80,6,60],4,(x,y,z)=>y>-3?0:(5*fbm(x*.045+seed,y*.03,z*.045,4)+2*Math.abs(Math.sin(y*.13+2*fbm(x*.02,y*.01,z*.02+seed,2))))*Math.min(1,-y/12))}
// buttes for the horizon: 100 tall
function butte(k){const c=[1,1,1],pr=[];if(k===0)pr.push(bx([0,50,0],[46,50,34],9,c,'rock',10),bx([38,34,8],[24,34,24],8,c,'rock',10));if(k===1)pr.push(bx([0,50,0],[15,50,13],6,c,'rock',8),bx([24,32,4],[9,32,9],4,c,'rock',8),bx([-22,40,-4],[8,40,9],4,c,'rock',8));if(k===2)pr.push(bx([-34,50,0],[18,50,18],7,c,'rock',10),bx([36,46,0],[17,46,18],7,c,'rock',10),bx([0,78,0],[48,15,14],7,c,'rock',16));
  pr.push({c,m:'rock',k:22,f:(x,y,z)=>(y-34*Math.exp(-((x/(k===1?34:60))**2+(z/(k===1?30:44))**2)*1.1))*.75});
  return net(pr,[-95,-4,-75],[95,108,75],2.1,(x,y,z)=>(y>97?.2:1)*(5.5*fbm(x*.05+k*9,y*.045,z*.05,5)+(y>28?2.0*Math.abs(Math.sin(x*.32+z*.32+4*fbm(x*.02,y*.004,z*.02+k,2))):0)+1.4*Math.abs(Math.sin(y*.20+fbm(x*.02,y*.02,z*.02+k,2)))))}

// ---------------- finish: weld, bake occlusion, reduce, pack ----------------
function bake(g,rays,floor,far0){const n=g.index?g:mergeVertices(g,1e-4),src=n.clone(),bvh=new MeshBVH(src);const Q=n.attributes.position,N=n.attributes.normal,ao=new Float32Array(Q.count),r=new T.Ray(),d=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),nn=new T.Vector3();n.computeBoundingSphere();const S=n.boundingSphere.radius,far=far0||S*.6;
  for(let i=0;i<Q.count;i++){nn.fromBufferAttribute(N,i);q.setFromUnitVectors(up,nn);let o=0;for(let k=0;k<rays;k++){const u=(k+.5)/rays,ph=k*2.39996,s=Math.sqrt(u);d.set(Math.cos(ph)*s,Math.sqrt(1-u),Math.sin(ph)*s).applyQuaternion(q);r.origin.fromBufferAttribute(Q,i).addScaledVector(nn,S*.002);r.direction.copy(d);const h=bvh.raycastFirst(r,T.DoubleSide);let t=h?h.distance:1e9;if(floor!==undefined&&d.y<-.02)t=Math.min(t,Math.max(0,(r.origin.y-floor)/-d.y));if(t<far)o+=1-t/far}ao[i]=1-o/rays}
  n.setAttribute('ao',new T.BufferAttribute(ao,1));return n}
function compact(g,o){const map=new Map(),A={};for(const k in g.attributes)A[k]=[];const I=[];for(const i of o){let j=map.get(i);if(j===undefined){j=map.size;map.set(i,j);for(const k in g.attributes){const a=g.attributes[k];for(let c=0;c<a.itemSize;c++)A[k].push(a.array[i*a.itemSize+c])}}I.push(j)}const h=new T.BufferGeometry();for(const k in A)h.setAttribute(k,new T.Float32BufferAttribute(A[k],g.attributes[k].itemSize));h.setIndex(I);return h}
function simp(g,target,err=.03){if(g.index.count/3<=target)return g;const[o]=MS.simplify(new Uint32Array(g.index.array),new Float32Array(g.attributes.position.array),3,Math.floor(target)*3,err,[]);return compact(g,o)}
const tess=(f,e)=>{TE=e;const g=f();TE=0;return g};
const both=([soft,hard],n,err)=>mergeGeometries([simp(soft,n,err).toNonIndexed(),hard.index?hard.toNonIndexed():hard]);
// ---------------- far sights: spice harvester, flyers, camps, cities ----------------
const HU=[.235,.165,.095],HD=[.15,.105,.065],HL=[.33,.235,.135],WL=[1,.62,.24];
// the harvester faces +x, 128 long; hull on eight track blocks, spinning-drum intake in front, chimneys at the back
function harvester(){const a=kit(),R=(k)=>hs(k,5.1,9.3);
  a(prof([[-60,17],[-56,13],[34,13],[46,19],[46,27],[38,33],[-52,33],[-60,29]],46,1.6),HU,'paint');
  a(prof([[-50,33],[-46,41],[2,41],[10,33]],38,1.2),HU,'paint');a(prof([[-40,41],[-37,46],[-14,46],[-9,41]],26,1),HL,'paint');
  a(prof([[12,33],[15,38],[32,38],[37,33]],30,1),HL,'paint');a(prof([[33,33.5],[34,37.2],[37.6,33.5]],24,.2),[.9,.55,.2],'glass');
  a(prof([[44,17],[50,12],[60,10],[63,14],[56,24],[46,28]],40,1),HD,'paint');a(cyl(7.2,7.2,42,20),DK,'metal',61,8.6,0,X);for(let i=0;i<9;i++)for(let k=0;k<7;k++){const u=k/7*2*PI+i*.4;a(box(3.2,1.1,2.2,0),MT,'metal',mx(61,8.6,-18+i*4.5,0,0,u).multiply(mx(8,0,0)))}
  for(const z of[-21,21]){a(prof([[42,20],[58,12],[64,6],[66,12],[58,20],[46,27]],2.4,.4),HU,'paint',0,0,z)}
  for(const s of[1,-1]){
    for(let i=0;i<8;i++)a(prof([[0,14],[2,31],[5,31],[6.5,14]],1.6,.3),i%3?HD:HL,'paint',-55+i*11.4,0,s*23.6);
    a(box(100,1.6,3,.3),HL,'paint',-6,31.6,s*24);a(box(94,1.2,2.6,.2),DK,'metal',-8,15,s*24);
    for(let i=0;i<26;i++)if(R(i+s)>.35)a(box(1.1,.75,.4,0),WL,'glow',-53+i*3.5,R(i*3+s)>.5?26.5:22.5,s*(23.7));
    // track blocks: leaning wedges with ribbed belts
    for(let i=0;i<4;i++){const x=-46+i*25,z=s*(i%2?20:23);a(prof([[-11,1.4],[-8.4,0],[8.4,0],[11,1.4],[7.2,11.2],[5.6,12.4],[-5.6,12.4],[-7.2,11.2]],9,.6),DK,'metal',x,0,z);for(let k=0;k<9;k++){a(box(1.1,1.1,10,.1),MT,'metal',x-8+k*2,.3,z);if(k<5){for(const q of[1,-1])a(box(.9,2.6,10,.1),MT,'metal',mx(x+q*(10.6-k*.92),1.8+k*2.35,z,0,0,q*.36))}}a(prof([[-6,3],[6,3],[4,9.6],[-4,9.6]],10.4,.5),HD,'paint',x,0,z);a(box(7,8,6,.8),HD,'paint',x,13,z)}
  }
  for(const[x,z,h]of[[-52,-13,20],[-52,-4,26],[-52,6,22],[-46,14,16]]){a(cyl(2.3,3.1,h,14),HD,'metal',x,33+h/2,z);a(tor(2.5,.5,6,14),DK,'metal',x,33+h,z,X);a(tor(2.9,.4,6,14),DK,'metal',x,33+h*.6,z,X)}
  a.bar([-20,46,6],[-20,63,6],.5,DK,'metal',6);a.bar([-24,46,-6],[-24,58,-6],.4,DK,'metal',6);a(cyl(3.4,1,1.6,14),HL,'paint',-20,57,6,.5);a(new T.SphereGeometry(.9,8,6),[1,.1,.04],'glow',-20,63.6,6);
  a.bar([20,38,-9],[44,52,-9],1,HD,'metal',6);a.bar([44,52,-9],[56,34,-9],.8,HD,'metal',6);a.bar([20,38,-9],[34,33,-9],.7,DK,'metal',6);
  for(let i=0;i<34;i++){const x=-48+R(i)*52,z=(R(i+50)-.5)*32,top=x<4&&x>-46&&!(x<-10&&x>-39&&Math.abs(z)<13)?41:x<-10&&x>-39&&Math.abs(z)<13?46:33;a(box(2+R(i+9)*6,.8+R(i+19)*2.4,2+R(i+29)*5,.2),i%3?HU:HD,'paint',x,top+.6,z)}
  a(cyl(7,7,.7,24),HD,'paint',-26,46.4,0);a(tor(5.4,.3,4,24),[.75,.55,.2],'paint',-26,46.9,0,X);
  return a.done()}
// a dragonfly-like flyer facing +x, body 34 long; its long blades are a model of their own
function flyer(){const a=kit(),B1=[.12,.105,.085],B2=[.20,.155,.10];
  a(prof([[-6,-3.2],[8,-3.8],[15,-2],[18,.4],[13,3.6],[4,5],[-6,4],[-9,1]],7.4,1.6),B1,'paint');a(prof([[7.5,1.6],[9,4.6],[13.4,3.4],[17.3,.6],[13,-.6]],5.4,1.2),[.55,.33,.12],'glass');
  a.bar([-6,1,0],[-25,3.4,0],2.6,B2,'paint',10,1.0);a(prof([[-27,2],[-22,3],[-24,10],[-28,11]],.8,.2),B1,'paint');for(const s of[1,-1]){a(prof([[-27,0],[-20,0],[-23,8],[-26,8]],.7,.2),B1,'paint',mx(0,3,s*.4,s*1.2));a(cyl(2.1,2.5,9,12),B2,'paint',-3,3.6,s*4.6,0,0,X);a(cyl(1.7,1.7,.4,12),[1,.5,.16],'glow',-7.7,3.6,s*4.6,0,0,X);a.bar([4,-3,s*2.5],[7,-8,s*6],.45,DK,'metal',6);a.bar([-4,-3,s*2.5],[-5,-8,s*6],.45,DK,'metal',6);a.bar([4,-8,s*6],[10,-8,s*6],.4,DK,'metal',6);for(const x of[-3,1,5,9])a(new T.SphereGeometry(1.25,8,6),DK,'metal',x,3.4,s*3.6)}
  return a.done()}
const blade=()=>{const a=kit();a(prof([[0,-.45],[10,-1.5],[44,-1.25],[60,-.2],[60,.2],[40,1.1],[8,.9],[0,.45]],.34,.08),[.21,.17,.12],'glass',0,0,0,X);a.bar([0,0,0],[52,0,0],.42,[.07,.06,.05],'metal',5,.15);return a.done()};
// cloth stretched over poles: height = highest pole pull, sagging between
function cloth(nx,nz,lx,lz,h,col){const p=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/nz*2-1;p.push(u*lx,Math.max(0,h(u*lx,v*lz,u,v)),v*lz);if(i<nx&&j<nz){const k=j*(nx+1)+i;ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return[g,col,'cloth']}
function camp(kind){const a=kit(),R=k=>hs(k,2.2,kind*7+1),dark=[.075,.05,.038],iv=[.50,.40,.28],red=[.30,.075,.045];
  if(kind===0){const pol=[[-52,0,50],[0,0,62],[52,0,50]];const h=(x,z,u,v)=>{let y=0;for(const[a0,b0,t]of pol)y=Math.max(y,t-1.05*Math.pow(Math.hypot((x-a0)*.62,(z-b0)*1.0),.93));return Math.max(y,20*(1-Math.pow(Math.abs(v),6))*(1-Math.pow(Math.abs(u),10)))*Math.min(1,(1-Math.pow(Math.abs(u),14))*3)};a(...cloth(52,28,92,50,h,dark));
    for(let i=0;i<5;i++)a(...cloth(2,28,2.4,50.4,(x,z,u,v)=>h(-72+i*36+x,z,(-72+i*36)/92,v)+.5,i%2?iv:red).map((q,k)=>k?q:q.translate(-72+i*36,0,0)));
    for(const[x,z,t]of pol)a.bar([x,0,z],[x,t+9,z],1,[.12,.08,.05],'wood',6);a(box(26,17,2,.4),[.02,.014,.01],'rubber',22,8.5,47);for(const x of[8,36])a.bar([x,0,54],[x,23,54],.7,[.14,.09,.05],'wood',5);a(...cloth(8,6,15,6.5,()=>.1,iv).map((q,k)=>k?q:q.applyMatrix4(mx(22,21,52,.16))));
    for(const x of[-92,-52,0,52,92])for(const s of[1,-1])a.bar([x*.93,17,s*46],[x*1.12,0,s*76],.35,[.30,.24,.16],'wood',4)}
  else{const h=(x,z)=>{const r=Math.hypot(x,z),an=Math.atan2(z,x);return r<34?58-r*.95+3*Math.sin(r*.09)*0:Math.max(0,25.7-(r-34)*(4.6)-.8*Math.abs(Math.sin(an*6)))};a(...cloth(40,40,42,42,h,iv));for(let i=0;i<12;i++){const u=i/12*2*PI;a.bar([Math.cos(u)*2,57,Math.sin(u)*2],[Math.cos(u)*34.5,26,Math.sin(u)*34.5],.9,red,'cloth',5);if(i%2)a.bar([Math.cos(u)*34,25,Math.sin(u)*34],[Math.cos(u)*62,0,Math.sin(u)*62],.3,[.30,.24,.16],'wood',4)}
    a.bar([0,0,0],[0,78,0],1,[.12,.08,.05],'wood',6);a(prof([[0,64],[20,67],[15,70],[20,74],[0,77]],.4,.1),red,'cloth');a(box(13,20,2,.4),[.02,.014,.01],'rubber',8,10,38.6)}
  for(let i=0;i<9;i++){const u=.5+R(i)*2.1,r=(kind?52:78)+R(i+10)*22,x=Math.cos(u)*r,z=Math.sin(u)*r*(kind?1:.85);if(i%3)a(box(7+R(i+20)*6,6+R(i+30)*5,7,.5),[.20,.125,.07],'wood',x,3.5,z,0,R(i+40)*3);else a(new T.SphereGeometry(4.4,12,9).scale(1,1.3,1),[.30,.15,.08],'skin',x,5,z)}
  return a.done()}
const folk=()=>{const a=kit();a(cone(7,30,10),[.17,.115,.075],'cloth',0,15,0);a(new T.SphereGeometry(4.6,10,8).scale(1,1.25,1),[.20,.135,.085],'cloth',0,32,0);a(cyl(4.6,6.6,8,10),[.24,.17,.11],'cloth',0,25,0);return a.done()};
// a block of a mud-brick town, about 120 wide; lit windows face the viewer
function town(sd){const a=kit(),R=k=>hs(k,sd*3.3+1,4.4),cs=[[.37,.255,.155],[.32,.215,.13],[.42,.30,.19]];
  const bl=(x,z,w,d,h,c,k)=>{const g=new T.CylinderGeometry(.707*.90,.707,1,4,1).rotateY(PI/4).scale(w,h,d);a(g,c,'skin',x,h/2,z);a(box(w*.93,1.4,d*.93,.2),[c[0]*.8,c[1]*.8,c[2]*.8],'skin',x,h+.3,z);const n=Math.max(1,w/5|0);for(let f=0;f<h/7-1;f++)for(let i=0;i<n;i++){const q=R(k*13+f*5+i);if(q<.3)continue;a(box(1.1,2,.5,0),q>.66?WL:[.03,.02,.014],q>.66?'glow':'rubber',x+(i-(n-1)/2)*(w*.8/n),5+f*7,z+d*.5-(5+f*7)/h*d*.05+.1)}};
  for(let i=0;i<17;i++){const u=(i+.5)/17*2-1,z=(R(i)-.5)*46-8*(i%2),w=11+R(i+20)*13,h=(11+R(i+40)*22)*(1.2-.55*Math.abs(u))+(i%5===2?10:0)-z*.18,c=cs[i%3];bl(u*56,z,w,11+R(i+60)*10,h,c,i);
    const t=R(i+80);if(t>.70)a(new T.SphereGeometry(w*.40,18,9,0,2*PI,0,PI/2).scale(1,1.12,1),cs[(i+1)%3],'skin',u*56,h+.6,z);else if(t<.22){a(cyl(2.2,3.4,h*.8+14,8),c,'skin',u*56+w*.2,h+h*.4,z);a(cyl(3.1,2.4,3,8),cs[2],'skin',u*56+w*.2,h+h*.8+7,z);a(new T.SphereGeometry(2.6,10,6,0,2*PI,0,PI/2),c,'skin',u*56+w*.2,h+h*.8+8.5,z)}}
  a(box(134,9,4,.4),cs[1],'skin',0,4.5,33);for(let i=0;i<5;i++){a(cyl(4,5,14,10),cs[0],'skin',-64+i*32,7,33);for(let k=0;k<5&&i<4;k++)a(box(2.6,2,4.2,.1),cs[1],'skin',-58+i*32+k*5,9.8,33)}
  return a.done()}
// the city's great hall: a wide dome with ribs, buttresses and four slim wind towers
function keep(){const a=kit(),c=[.40,.28,.175],d=[.31,.205,.125];a(cyl(40,47,26,8),d,'skin',0,13,0);a(cyl(33,36,14,24),c,'skin',0,33,0);a(new T.SphereGeometry(32,36,18,0,2*PI,0,PI/2).scale(1,1.05,1),c,'skin',0,40,0);for(let i=0;i<16;i++){const u=i/16*2*PI;a(new T.TorusGeometry(32.4,.8,5,16,PI/2).scale(1,1.05,1),d,'skin',0,40,0,0,u);a(box(3,10,1.2,0),i%3?WL:[.03,.02,.015],i%3?'glow':'rubber',mx(0,33,0,0,u+.2).multiply(mx(0,0,35)));a(prof([[0,0],[14,0],[3,26],[0,28]],4,.4),d,'skin',mx(0,0,0,0,u).multiply(mx(41,0,0)))}
  a(cyl(4,6,9,12),d,'skin',0,77,0);a.bar([0,80,0],[0,100,0],1,[.5,.36,.14],'metal',6,.2);for(const[x,z,h]of[[-52,14,84],[54,10,96],[-34,-40,104],[38,-38,78]]){a(cyl(4.4,7.5,h,10),c,'skin',x,h/2,z);a(cyl(6.4,4.6,7,10),d,'skin',x,h+3,z);for(let k=0;k<6;k++)a(box(1.4,3,.8,0),WL,'glow',mx(x,h+3,z,0,k*PI/3).multiply(mx(0,0,5.7)));a(cone(5.4,13,10),d,'skin',x,h+13,z)}return a.done()}
const OUT={},t0=Date.now();const only=process.argv[2]&&process.argv[2].split(',').filter(Boolean),dirS=new URL('../src/',import.meta.url),oldM=only?JSON.parse(fs.readFileSync(new URL('models.json',dirS))):{},oldB=only?fs.readFileSync(new URL('models.bin',dirS)):null;
// node tools/make-models.mjs            every model;   node tools/make-models.mjs town0,keep   only these, the others are kept
const put=(k,mk)=>{if(only&&!only.includes(k)&&oldM[k]){OUT[k]=null;return}const g=mk();OUT[k]=g;g.computeBoundingBox();const b=g.boundingBox;console.log(k,g.attributes.position.count,'v',g.index.count/3,'t',b.min.toArray().map(Math.round).join(),'..',b.max.toArray().map(Math.round).join(),((Date.now()-t0)/1000).toFixed(0)+'s')};
put('nomad',()=>{const g=mergeGeometries([simp(nomad(),9000,.01).toNonIndexed(),nomadGear()]);g.scale(22.5,22.5,22.5);return bake(g,40,undefined,9)});
put('gunship',()=>bake(tess(gunship,11),32,undefined,24));put('drone',()=>bake(drone(),24));put('raider',()=>bake(simp(mergeVertices(tess(raider,11),1e-4),42000,.004),28,0,24));
put('scarab',()=>bake(both(scarab(),15000,.01),32,0,26));put('golem',()=>bake(both(golem(),15000,.01),32,0,34));put('wraith',()=>bake(both(wraith(),11000,.01),28,undefined,22));put('maw',()=>bake(maw(),28,undefined,.9));
for(const[k,f]of Object.entries({knife,bomb,missile,spike,harpoon,drum,flask,spice}))put(k,()=>bake(f(),24));
[[11],[29],[53],[71]].forEach(([s],i)=>put('rock'+i,()=>bake(simp(rockModel([0,8,0],[14,13+i,13],13+i,s,.62,1.5),2600,.02),32,0,14)));
put('shard',()=>bake(simp(rockModel([0,0,0],[8,12,8],10,17,.6,1),900,.03),24));
[3,8].forEach((s,i)=>put('arch'+i,()=>bake(simp(overhang(s),9000,.02),36,-22,70)));[2,6].forEach((s,i)=>put('pillar'+i,()=>bake(simp(pillar(s),4500,.02),28,undefined,60)));
[0,1,2].forEach(k=>put('butte'+k,()=>bake(simp(butte(k),9000,.01),32,0,40)));
put('harvester',()=>bake(simp(mergeVertices(tess(harvester,9),1e-4),26000,.004),24,0,26));put('flyer',()=>bake(flyer(),16));put('blade',()=>bake(blade(),4));put('tent0',()=>bake(tess(()=>camp(0),26),24,0,40));put('tent1',()=>bake(tess(()=>camp(1),26),24,0,36));put('folk',()=>bake(folk(),12,0,20));
put('town0',()=>bake(simp(mergeVertices(town(1),1e-4),6500,.004),20,0,24));put('town1',()=>bake(simp(mergeVertices(town(2),1e-4),6500,.004),20,0,24));put('keep',()=>bake(simp(mergeVertices(tess(keep,16),1e-4),6000,.004),20,0,34));
const meta={},buf=[];let off=0;const add=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;buf.push(b,Buffer.alloc(pad));const o=off;off+=b.length+pad;return o};
for(const[k,g]of Object.entries(OUT)){if(!g){const m=oldM[k],c=(o,l)=>add(new Uint8Array(oldB.buffer,oldB.byteOffset+o,l));meta[k]={...m,p:c(m.p,m.n*8),q:c(m.q,m.n*4),c:c(m.c,m.n*4),a:c(m.a,m.n*4),x:c(m.x,m.i*m.w)};continue}const n=g.attributes.position.count,A=g.attributes;let s=0;for(const v of A.position.array)s=Math.max(s,Math.abs(v));const p=new Int16Array(n*4),q=new Int8Array(n*4),c=new Uint8Array(n*4),an=new Uint8Array(n*4);
  for(let i=0;i<n;i++){for(let j=0;j<3;j++){p[i*4+j]=Math.round(A.position.array[i*3+j]/s*32767);q[i*4+j]=Math.round(A.normal.array[i*3+j]*127);c[i*4+j]=Math.round(Math.sqrt(Math.min(1,Math.max(0,A.col.array[i*4+j])))*255)}p[i*4+3]=A.col.array[i*4+3];c[i*4+3]=Math.round(Math.min(1,Math.max(0,A.ao.array[i]))*255);an[i*4]=A.an.array[i*4];an[i*4+1]=A.an.array[i*4+1];an[i*4+2]=Math.round(A.an.array[i*4+2]*.255)}
  const I=n<65536?new Uint16Array(g.index.array):new Uint32Array(g.index.array);meta[k]={s,n,i:I.length,w:I.BYTES_PER_ELEMENT,p:add(p),q:add(q),c:add(c),a:add(an),x:add(I)}}
fs.writeFileSync(new URL('../src/models.bin',import.meta.url),Buffer.concat(buf));fs.writeFileSync(new URL('../src/models.json',import.meta.url),JSON.stringify(meta));console.log('bytes',off);
