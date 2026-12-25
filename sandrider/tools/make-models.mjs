// Builds every model offline: shapes from code, baked ambient occlusion, packed to src/models.bin + src/models.json.
// Run: npm i && node tools/make-models.mjs   (all sizes are in game units: 20 units = 1 metre, the runner is about 41 tall)
import * as T from 'three';import fs from 'fs';
import {mergeGeometries,mergeVertices,toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TessellateModifier} from 'three/examples/jsm/modifiers/TessellateModifier.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {MeshBVH} from 'three-mesh-bvh';import {MeshoptSimplifier as MS} from 'meshoptimizer';await MS.ready;
const M={cloth:0,paint:1,metal:2,rubber:3,skin:4,rock:5,glass:6,shell:7,glow:8,wood:9,robe:10,bone:11,crystal:12,pic:13};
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
// ---- models built from their pictures (make-art.py): shape from the outlines, skin from the front, side and back view
const LAY=JSON.parse(fs.readFileSync(new URL('layout.json',import.meta.url))),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const line=(pts,y)=>{if(typeof pts==='number')return pts;let i=0;while(i<pts.length-2&&y>pts[i+1][0])i++;const[a,b]=[pts[i],pts[i+1]],t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t};
class Pic{constructor(k){this.l=LAY[k];[this.w,this.h]=this.l.size;this.d=fs.readFileSync(new URL(k+'-shape.bin',import.meta.url))}
  uv(v,x,y){const{px:p,u}=this.l[v];return[Math.min(u[1]-.002,Math.max(u[0]+.002,u[0]+(u[1]-u[0])*(x-p[0])/(p[2]-p[0]))),Math.min(1,Math.max(0,(y-p[1])/(p[3]-p[1])))]}
  at(u,v){return this.d[Math.min(this.h-1,Math.max(0,v*this.h|0))*this.w+Math.min(this.w-1,Math.max(0,u*this.w|0))]}
  // left and right end of the figure at height y, between two given lines
  span(v,y,L,R){let a=1e9,b=-1e9;const l=line(L,y),r=line(R,y);for(let x=l;x<=r;x+=1.5)if(this.at(...this.uv(v,x,y))){a=Math.min(a,x);b=Math.max(b,x)}return a>b?null:[a,b]}
  spans(v,y0,y1,L,R,st=4){const o=[];for(let y=y0;y<=y1;y+=st)o.push(this.span(v,y,L,R));let last=o.find(q=>q);const f=o.map(q=>last=q||last);return y=>{const t=Math.min(f.length-1,Math.max(0,(y-y0)/st)),r=[0,0];let w=0;for(let i=Math.max(0,Math.floor(t)-1);i<=Math.min(f.length-1,Math.floor(t)+2);i++){const k=Math.max(0,2-Math.abs(i-t));r[0]+=f[i][0]*k;r[1]+=f[i][1]*k;w+=k}return[r[0]/w,r[1]/w]}}}
// a solid whose outline is `A` seen from the front (sideways axis) and `D` seen from the side (depth axis); pw sets how square the corners are
const hull=(A,D,top,bot,pw,k,rd)=>({c:[1,1,1],m:'pic',k,f(s,y,d){const[a0,a1]=A(y),[d0,d1]=D(y),w=Math.max(.02*rd,(a1-a0)/2),e=Math.max(.02*rd,(d1-d0)/2),q=Math.pow(Math.pow(Math.abs(s-(a0+a1)/2)/w,pw)+Math.pow(Math.abs(d-(d0+d1)/2)/e,pw),1/pw),i=(q-1)*Math.min(w,e),j=Math.max(y-top,bot-y);const a=i+rd,b=j+rd;return Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-rd}});
// every triangle takes the view it faces most, so the three pictures meet at hard edges
function wrap(g,choose){const h=g.toNonIndexed(),P=h.attributes.position,N=h.attributes.normal,n=P.count,uv=new Float32Array(n*2),a=new T.Vector3(),m=new T.Vector3(),W=h.attributes.an;for(let i=0;i<n;i+=3){m.set(0,0,0);for(let j=0;j<3;j++)m.add(a.fromBufferAttribute(N,i+j));m.normalize();const f=choose(m,W.getX(i));for(let j=0;j<3;j++){const t=f(P.getX(i+j),P.getY(i+j),P.getZ(i+j),N.getY(i+j));uv[(i+j)*2]=t[0];uv[(i+j)*2+1]=t[1]}}h.setAttribute('uv',new T.BufferAttribute(uv,2));return mergeVertices(h,1e-5)}
function golem(){ // faces +x, 114 tall; bones 1 head, 2 3 near arm, 4 5 far arm, 6 7 near leg, 8 9 far leg
  const I=new Pic('golem'),K=.136,Y=p=>(925-p)*K,py=y=>925-y/K,xs=p=>(p-470)*K,p=[];
  const part=(b,y0,y1,L,R,SL,SR,k=1.5,pw=3.4,far)=>{const a=I.spans('front',y0,y1,L,R),d=I.spans('side',y0,y1,SL,SR);const F=y=>{const[l,r]=a(py(y));return[(499.5-r)*K,(499.5-l)*K]},D=y=>{const[l,r]=d(py(y));return[xs(l),xs(r)]};const h=hull(F,D,Y(y0),Y(y1),pw,k,2.2);p.push({b,...h,f:(x,y,z)=>h.f(z,y,x)})};
  const mir=q=>typeof q==='number'?999-q:q.map(([y,x])=>[y,999-x]);
  part(0,99,612,[[97,360],[130,352],[250,340],[330,318],[400,350],[610,380]],mir([[97,360],[130,352],[250,340],[330,318],[400,350],[610,380]]),[[97,400],[200,355],[330,352],[450,400],[610,420]],[[97,500],[204,505],[215,670]],2);
  part(1,90,206,445,555,482,620,1,3);
  for(const s of[1,-1]){const o=s>0?0:2,l=s>0?6:8,q=(b,y0,y1,L,R,...t)=>s>0?part(b,y0,y1,L,R,...t):part(b,y0,y1,mir(R),mir(L),...t);
    q(2+o,125,420,[[125,150],[325,185],[345,205],[420,232]],[[125,365],[250,350],[330,325],[430,300]],[[125,300],[300,340],[420,350]],[[123,563],[268,563],[292,500],[410,495]]);
    q(3+o,333,690,40,[[335,200],[410,268],[500,277],[690,277]],300,[[335,480],[540,500],[572,533],[690,533]]);
    q(l,505,690,[[505,330],[690,310]],[[505,470],[610,497],[690,480]],[[505,400],[690,395]],[[505,570],[690,545]]);
    q(l+1,655,925,250,498,340,[[660,535],[850,535],[882,598],[925,598]])}
  let g=simp(net(p,[-34,-1.5,-68],[34,118,68],1.3,(x,y,z)=>.8*fbm(x*.09,y*.09,z*.09,3)),24000,.008);
  const near=d=>Math.max(0,d);
  const view=(m,b)=>{const top=sm(.35,.9,m.y);if(Math.abs(m.z)*1.05>Math.abs(m.x)){const out=m.z*(b===4||b===5||b>7?-1:1)>0;return(x,y,z)=>{let q=py(y),X=470+x/K;if(b===0){X=525+(x+16)/40*110;q=Math.max(q,232)}else if(b===6||b===8){q=Math.min(870,q+165);X-=20}else if(b===1)X=Math.max(X,512);return I.uv('side',X,q+(out?0:0)+top*near(24-Math.abs(Math.abs(z)-32))*1.5)}}
    const f=m.x>0;return(x,y,z)=>I.uv(f?'front':'back',499.5-(f?z:-z)/K,py(y)+top*near(20-Math.abs(x))*2)};
  // blocks stand out, cracks go in
  g=wrap(g,view);{const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,mv=new Map();for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*200)).join();const h=I.at(U.getX(i),U.getY(i))/255;const e=mv.get(k)||[0,0];e[0]+=h;e[1]++;mv.set(k,e)}
    for(let i=0;i<P.count;i++){const e=mv.get([P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*200)).join()),h=Math.max(-1.7,Math.min(1.5,(e[0]/e[1]-.34)*8));P.setXYZ(i,P.getX(i)+N.getX(i)*h,P.getY(i)+N.getY(i)*h,P.getZ(i)+N.getZ(i)*h)}
    const t=g.clone();t.deleteAttribute('uv');t.deleteAttribute('normal');t.deleteAttribute('an');t.deleteAttribute('col');const w=mergeVertices(t,1e-3);w.computeVertexNormals();const M2=new Map(),wp=w.attributes.position,k3=(p,i)=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*100)).join();for(let i=0;i<wp.count;i++)M2.set(k3(wp,i),i);for(let i=0;i<P.count;i++){const j=M2.get(k3(P,i));if(j!==undefined)N.setXYZ(i,w.attributes.normal.getX(j),w.attributes.normal.getY(j),w.attributes.normal.getZ(j))}}
  return g}
function runner(){ // metres, faces +z, same bones as before
  const I=new Pic('runner'),K=.002033,B=957,Y=p=>(B-p)*K,py=y=>B-y/K,FX=q=>32.3+q*1.0409,SX=q=>267.4+(q-656)*1.0452,YY=q=>52.7+q*1.0407,p=[],CX=373.5,CZ=360;
  const cv=(q,f)=>typeof q==='number'?f(q):q.map(([y,x])=>[YY(y),f(x)]);
  const part=(b,y0,y1,L,R,SL,SR,k=.02,pw=2.3)=>{y0=YY(y0);y1=YY(y1);const a=I.spans('front',y0,y1,cv(L,FX),cv(R,FX)),d=I.spans('side',y0,y1,cv(SL,SX),cv(SR,SX));const h=hull(y=>a(py(y)).map(v=>(v-CX)*K),y=>d(py(y)).map(v=>(v-CZ)*K),Y(y0),Y(y1),pw,k,.02);p.push({b,...h})};
  part(2,0,165,250,405,686,840,.02,2.2);part(1,138,372,[[138,268],[165,240],[230,233],[365,232]],[[138,388],[165,416],[230,423],[365,424]],[[138,700],[200,690],[365,686]],845,.03,2.6);
  part(0,350,475,[[350,234],[475,236]],[[350,421],[475,420]],[[350,684],[475,682]],[[350,822],[475,806]],.03,2.6);
  for(const s of[-1,1]){const m=q=>typeof q==='number'?656-q:q.map(([y,x])=>[y,656-x]),q=(b,y0,y1,L,R,...t)=>s<0?part(b,y0,y1,L,R,...t):part(b,y0,y1,m(R),m(L),...t),o=s>0?0:3,a=s>0?0:2;
    q(3+o,440,618,[[440,234],[618,232]],[[440,326],[618,322]],[[440,682],[618,686]],[[440,803],[560,785],[618,776]]);q(4+o,585,795,228,322,680,[[585,776],[720,764],[795,764]]);q(5+o,772,866,205,322,676,815,.015,2.4);
    const sh=[s*.178,1.425,0],e=[s*.235,1.17,-.03],h=[s*.245,.93,.05],W=(...x)=>x.forEach(v=>p.push({...v,b:v.B}));const c=[1,1,1];
    W({B:9+a,...ell(sh,[.075,.082,.085],c,'pic',.04)},{B:9+a,...cap(sh,e,.064,.052,c,'pic',.03)},{B:10+a,...cap(e,h,.052,.038,c,'pic',.02)},{B:10+a,...ell([h[0],h[1]-.035,h[2]+.012],[.032,.066,.046],c,'pic',.015)},{B:10+a,...cap([h[0]-s*.015,h[1]-.02,h[2]+.035],[h[0]-s*.02,h[1]-.075,h[2]+.06],.015,.012,c,'pic',.01)})}
  const wr=(x,y,z)=>.0025*Math.sin(y*46+Math.sin(x*21)*1.6+z*17),limb=(q,n)=>simp(net(q,[-.34,-.02,-.24],[.34,1.86,.26],.0105,wr),n,.004);
  // the arms are meshes of their own: beside the body they touch it, and one skin for all would stretch between hand and hip
  let g=mergeGeometries([limb(p.filter(q=>q.b<9),8600),limb(p.filter(q=>q.b===9||q.b===10),1500),limb(p.filter(q=>q.b>10),1500)]);
  const poly=(pts,t)=>{let i=0;while(i<pts.length-2&&t>pts[i+1][0])i++;const a=pts[i],b=pts[i+1],k=(t-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,b[1]-a[1],b[2]-a[2]]};
  const AX=[[1.50,.178,0],[1.425,.178,0],[1.17,.235,-.03],[.93,.245,.05],[.84,.248,.075]].reverse(),SI=[[1.50,718,165],[1.425,718,195],[1.17,703,310],[.93,716,425],[.84,738,488]].reverse(),FR=[[1.50,238,165],[1.425,226,190],[1.17,122,275],[.93,42,350],[.84,8,384]].reverse();
  g=wrap(g,(m,b)=>{const arm=b>8,side=Math.abs(m.x)*(arm?1.5:1.25)>Math.abs(m.z),f=m.z>0,s=b===9||b===10?1:-1;if(arm)return(x,y,z)=>{const c=poly(AX,y);if(side){const q=poly(SI,y);return I.uv('side',SX(q[0]+(z-c[1])/K*.92),YY(q[1]))}const q=poly(FR,y),l=Math.hypot(q[2],q[3]),d=(x*s-c[0])/K*.8;const X=q[0]-(-q[3])/l*d*-1,Q=q[1]+(q[2])/l*d;const xx=s<0===true?X:656-X;return I.uv(f?'front':'back',FX(f?xx:656-xx),YY(Q))};
    if(side)return(x,y,z)=>{let X=CZ+z/K,q=py(y);if(b<2){const t=Math.min(1,Math.max(0,(z+.15)/.27));X=SX(756+t*64);if(b===0)X=SX(764+t*42)}else if(b===3||b===6)q=Math.max(q,YY(506)+(q-YY(440))*.35);if(b===2)X=Math.min(X,SX(812));return I.uv('side',X,q)};
    return(x,y,z)=>I.uv(f?'front':'back',CX+(f?x:-x)/K,py(y))});
  {const P=g.attributes.position,W=g.attributes.an;for(let i=0;i<P.count;i++)if(W.getX(i)===2)P.setXYZ(i,P.getX(i)*.90,1.50+(P.getY(i)-1.50)*.92,.005+(P.getZ(i)-.005)*.92)}
  // the end of the cape, wound around neck and shoulders in thick folds
  const c=[.28,.119,.048],fold=(x,y,z)=>.0065*Math.sin(y*85+Math.atan2(z,x)*2+z*16),wrapped=net([
    {b:1,c,m:'cloth',k:.03,f(x,y,z){const v=y+z*.30+Math.abs(x)*.12,t=(1.555-v)/.17,r=.100+.092*Math.max(0,t)**1.2,a=Math.abs(Math.hypot(x*.82,(z+.012)*(z>0?.88:1))-r),b=Math.max(v-1.53,1.435-v,0);return (Math.hypot(a,b)-.030)*.85}},
    {b:1,...cap([.12,1.50,.03],[-.10,1.45,.125],.040,.042,c,'cloth',.03)},{b:1,...cap([-.10,1.45,.125],[-.18,1.47,-.03],.042,.045,c,'cloth',.03)},{b:1,...cap([.12,1.50,.03],[.10,1.50,-.10],.040,.05,c,'cloth',.03)},{b:1,...cap([.10,1.50,-.10],[-.18,1.47,-.03],.05,.05,c,'cloth',.03)}],[-.30,1.30,-.28],[.30,1.66,.26],.0095,fold);
  const w=simp(wrapped,3600,.004);w.setAttribute('uv',new T.BufferAttribute(new Float32Array(w.attributes.position.count*2),2));
  return mergeGeometries([g,w])}
function harvester(){ // side view with a thickness for every point; 160 long, moves towards +x
  const[W,H]=LAY.harvester,t=fs.readFileSync(new URL('harvester-shape.bin',import.meta.url)),s=160/W,V=[],Uv=[],I=[];
  const sheet=(sel,zc,zmax)=>{const id=new Int32Array(W*H).fill(-1);for(const f of[1,-1]){id.fill(-1);const v=(i,j)=>{const k=j*W+i;if(id[k]<0){id[k]=V.length/3;V.push((i-W/2)*s,(H-j)*s-.3,zc+f*Math.min(zmax,sel(i,j)?t[k]/255*31:0));Uv.push((i+.5)/W,(j+.5)/H)}return id[k]};
    for(let j=0;j<H-2;j+=1)for(let i=0;i<W-2;i+=1){const c=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]];if(!c.some(([a,b])=>t[b*W+a]&&sel(a,b)))continue;const[a,b,d,e]=c.map(q=>v(...q));f>0?I.push(a,d,b,b,d,e):I.push(a,b,d,b,e,d)}}};
  const leg=(i,j)=>j>150&&i<372;sheet((i,j)=>!(j>157&&i<372),0,99);sheet(leg,17,6);sheet(leg,-17,6);
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));g.setIndex(I);g=simp(g,30000,.003);g.computeVertexNormals();const n=g.attributes.position.count,c=new Float32Array(n*4),a=new Float32Array(n*4);for(let i=0;i<n;i++){c.set([1,1,1,M.pic],i*4);a.set([0,0,1000,0],i*4)}g.setAttribute('col',new T.BufferAttribute(c,4));g.setAttribute('an',new T.BufferAttribute(a,4));return g}
const OUT={},t0=Date.now();const only=process.argv[2]&&process.argv[2].split(',').filter(Boolean),dirS=new URL('../src/',import.meta.url),oldM=only?JSON.parse(fs.readFileSync(new URL('models.json',dirS))):{},oldB=only?fs.readFileSync(new URL('models.bin',dirS)):null;
// node tools/make-models.mjs            every model;   node tools/make-models.mjs town0,keep   only these, the others are kept
const put=(k,mk)=>{if(only&&!only.includes(k)&&oldM[k]){OUT[k]=null;return}const g=mk();OUT[k]=g;g.computeBoundingBox();const b=g.boundingBox;console.log(k,g.attributes.position.count,'v',g.index.count/3,'t',b.min.toArray().map(Math.round).join(),'..',b.max.toArray().map(Math.round).join(),((Date.now()-t0)/1000).toFixed(0)+'s')};
put('nomad',()=>{const g=runner();g.scale(22.5,22.5,22.5);return bake(g,40,undefined,9)});
put('gunship',()=>bake(tess(gunship,11),32,undefined,24));put('drone',()=>bake(drone(),24));put('raider',()=>bake(simp(mergeVertices(tess(raider,11),1e-4),42000,.004),28,0,24));
put('scarab',()=>bake(both(scarab(),15000,.01),32,0,26));put('golem',()=>bake(golem(),32,0,30));put('wraith',()=>bake(both(wraith(),11000,.01),28,undefined,22));put('maw',()=>bake(maw(),28,undefined,.9));
for(const[k,f]of Object.entries({knife,bomb,missile,spike,harpoon,drum,flask,spice}))put(k,()=>bake(f(),24));
[[11],[29],[53],[71]].forEach(([s],i)=>put('rock'+i,()=>bake(simp(rockModel([0,8,0],[14,13+i,13],13+i,s,.62,1.5),2600,.02),32,0,14)));
put('shard',()=>bake(simp(rockModel([0,0,0],[8,12,8],10,17,.6,1),900,.03),24));
[3,8].forEach((s,i)=>put('arch'+i,()=>bake(simp(overhang(s),9000,.02),36,-22,70)));[2,6].forEach((s,i)=>put('pillar'+i,()=>bake(simp(pillar(s),4500,.02),28,undefined,60)));
[0,1,2].forEach(k=>put('butte'+k,()=>bake(simp(butte(k),9000,.01),32,0,40)));
put('harvester',()=>bake(harvester(),24,0,26));put('flyer',()=>bake(flyer(),16));put('blade',()=>bake(blade(),4));put('tent0',()=>bake(tess(()=>camp(0),26),24,0,40));put('tent1',()=>bake(tess(()=>camp(1),26),24,0,36));put('folk',()=>bake(folk(),12,0,20));
put('town0',()=>bake(simp(mergeVertices(town(1),1e-4),6500,.004),20,0,24));put('town1',()=>bake(simp(mergeVertices(town(2),1e-4),6500,.004),20,0,24));put('keep',()=>bake(simp(mergeVertices(tess(keep,16),1e-4),6000,.004),20,0,34));
const meta={},buf=[];let off=0;const add=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;buf.push(b,Buffer.alloc(pad));const o=off;off+=b.length+pad;return o};
for(const[k,g]of Object.entries(OUT)){if(!g){const m=oldM[k],c=(o,l)=>add(new Uint8Array(oldB.buffer,oldB.byteOffset+o,l));meta[k]={...m,p:c(m.p,m.n*8),q:c(m.q,m.n*4),c:c(m.c,m.n*4),a:c(m.a,m.n*4),x:c(m.x,m.i*m.w),...(m.t===undefined?{}:{t:c(m.t,m.n*4)})};continue}const n=g.attributes.position.count,A=g.attributes;let s=0;for(const v of A.position.array)s=Math.max(s,Math.abs(v));const p=new Int16Array(n*4),q=new Int8Array(n*4),c=new Uint8Array(n*4),an=new Uint8Array(n*4);
  for(let i=0;i<n;i++){for(let j=0;j<3;j++){p[i*4+j]=Math.round(A.position.array[i*3+j]/s*32767);q[i*4+j]=Math.round(A.normal.array[i*3+j]*127);c[i*4+j]=Math.round(Math.sqrt(Math.min(1,Math.max(0,A.col.array[i*4+j])))*255)}p[i*4+3]=A.col.array[i*4+3];c[i*4+3]=Math.round(Math.min(1,Math.max(0,A.ao.array[i]))*255);an[i*4]=A.an.array[i*4];an[i*4+1]=A.an.array[i*4+1];an[i*4+2]=Math.round(A.an.array[i*4+2]*.255)}
  const I=n<65536?new Uint16Array(g.index.array):new Uint32Array(g.index.array);meta[k]={s,n,i:I.length,w:I.BYTES_PER_ELEMENT,p:add(p),q:add(q),c:add(c),a:add(an),x:add(I),...(A.uv?{t:add(new Uint16Array(A.uv.array).map((_,i)=>Math.round(A.uv.array[i]*65535)))}:{})}}
fs.writeFileSync(new URL('../src/models.bin',import.meta.url),Buffer.concat(buf));fs.writeFileSync(new URL('../src/models.json',import.meta.url),JSON.stringify(meta));console.log('bytes',off);
