// Builds the unit and building models offline: real proportions in metres, baked ambient occlusion, packed to out/models.bin
import * as T from 'three';import fs from 'fs';
import {mergeGeometries,mergeVertices,toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TessellateModifier} from 'three/examples/jsm/modifiers/TessellateModifier.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {MeshBVH} from 'three-mesh-bvh';import {MeshoptSimplifier as MS} from 'meshoptimizer';await MS.ready;
export const MAT={cloth:0,armor:1,metal:2,rubber:3,skin:4,concrete:5,facade:6,glass:7,lamp:8,team:9,tile:10};
const PI=Math.PI;
const mx=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1));
let TAG=[0,0,0,0],TE=0;
function P(g,rgb,mat,m,crease=.6){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position')g.deleteAttribute(k);if(m)g.applyMatrix4(m);g=toCreasedNormals(g,crease);if(TE)g=new TessellateModifier(TE,5).modify(g);
  const n=g.attributes.position.count,c=new Float32Array(n*4);for(let i=0;i<n;i++)c.set([...rgb,mat],i*4);g.setAttribute('col',new T.BufferAttribute(c,4));const q=new Float32Array(n*4);for(let i=0;i<n;i++)q.set(TAG,i*4);g.setAttribute('an',new T.BufferAttribute(q,4));return g}
let LO=false;
const box=(x,y,z,r=.02)=>r&&!LO?new RoundedBoxGeometry(x,y,z,1,Math.min(r,x*.3,y*.3,z*.3)):new T.BoxGeometry(x,y,z);
const cyl=(a,b,h,s=16)=>new T.CylinderGeometry(a,b,h,LO?Math.min(s,s>18?12:7):s);const big=g=>{if(!LO)return true;g.computeBoundingBox();const d=g.boundingBox.getSize(new T.Vector3()).toArray().sort((a,b)=>b-a);return d[0]>.26&&d[1]>.09};
const X=PI/2;
// side profile (z,y) pushed out along x, with bevelled edges
function prof(pts,w,b=.03){const s=new T.Shape(pts.map(([z,y])=>new T.Vector2(z,y)));const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:LO?1:2,bevelOffset:-b});g.translate(0,0,-(w-2*b)/2);g.applyMatrix4(new T.Matrix4().set(0,0,-1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1));return g}
// outline (x,z) at two heights, joined
function loft(a,ya,b,yb){const v=[],n=a.length,t=(p,q,r)=>v.push(...p,...q,...r);const A=a.map(([x,z])=>[x,ya,z]),B=b.map(([x,z])=>[x,yb,z]);
  for(let i=0;i<n;i++){const j=(i+1)%n;t(A[i],B[i],A[j]);t(A[j],B[i],B[j])}
  const f=(r,up)=>{const c=T.ShapeUtils.triangulateShape(r.map(p=>new T.Vector2(p[0],p[2])),[]);for(const[i,j,k]of c)up?t(r[i],r[k],r[j]):t(r[i],r[j],r[k])};f(B,1);f(A,0);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3()),p=g.attributes.position;const o=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3();let out=0;for(let i=0;i<p.count;i+=3){o.fromBufferAttribute(p,i);q.fromBufferAttribute(p,i+1);r.fromBufferAttribute(p,i+2);out+=o.clone().sub(c).dot(q.clone().sub(o).cross(r.clone().sub(o)))}
  if(out<0)for(let i=0;i<p.count;i+=3){o.fromBufferAttribute(p,i+1);q.fromBufferAttribute(p,i+2);p.setXYZ(i+1,...q);p.setXYZ(i+2,...o)}return g}
const tube=(pts,r,s=24)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),s,r,6);
const AR=[1,1,1],MT=[.10,.10,.105],DK=[.045,.045,.045],RB=[.035,.034,.033],CV=[.24,.22,.15],GL=[.02,.03,.04];

let PATH;
function tank(){const p=[];const a=(g,c,m,...t)=>big(g)&&p.push(P(g,c,MAT[m],mx(...t)));
  a(prof([[-3.35,.95],[-3.05,.46],[2.55,.46],[3.4,.95]],2.1),AR,'armor');
  a(prof([[-3.6,.98],[-3.55,1.50],[-1.2,1.58],[1.75,1.58],[3.62,1.13],[3.5,.96]],3.36,.035),AR,'armor');
  // fenders and skirts
  for(const s of[-1,1]){a(box(.62,.035,7.15,.01),AR,'armor',s*1.5,1.14,0);
    for(let i=0;i<7;i++)a(box(.055,.60-(i%6?0:.06),.93,.015),AR,'armor',s*1.79,.90,-2.92+i*.965,0,0,s*.05);
    for(let i=0;i<7;i++)for(const o of[-.3,.3])a(cyl(.025,.025,.03,6),MT,'metal',s*1.83,1.10,-2.92+i*.965+o,0,0,X);
    // running gear
    for(let i=0;i<7;i++){const z=-2.36+i*.79;TAG=[3,420,Math.round(z*1000),335];for(const o of[-.11,.11]){a(cyl(.335,.335,.15,22),RB,'rubber',s*1.42+o,.42,z,0,0,X);a(cyl(.255,.255,.165,20),AR,'armor',s*1.42+o,.42,z,0,0,X)}a(cyl(.10,.12,.48,12),AR,'armor',s*1.42,.42,z,0,0,X);for(let k=0;k<6;k++)a(cyl(.02,.02,.46,5),MT,'metal',s*1.42,.42+Math.cos(k*1.047)*.17,z+Math.sin(k*1.047)*.17,0,0,X);TAG=[0,0,0,0]}
    TAG=[3,780,-3020,330];    a(cyl(.33,.33,.42,12),MT,'metal',s*1.42,.78,-3.02,0,0,X);TAG=[3,720,3000,330];a(cyl(.29,.29,.44,18),AR,'armor',s*1.42,.72,3.0,0,0,X);TAG=[0,0,0,0];for(let i=0;i<3;i++)a(cyl(.10,.10,.4,12),MT,'metal',s*1.42,.98,-1.6+i*1.6,0,0,X);
    // track links
    const path=new T.CurvePath();const L=(z0,y0,z1,y1)=>path.add(new T.LineCurve3(new T.Vector3(0,y0,z0),new T.Vector3(0,y1,z1)));
    const arc=(cz,cy,r,a0,a1,n=7)=>{for(let i=0;i<n;i++){const u=a0+(a1-a0)*i/n,v=a0+(a1-a0)*(i+1)/n;L(cz+Math.cos(u)*r,cy+Math.sin(u)*r,cz+Math.cos(v)*r,cy+Math.sin(v)*r)}};
    L(-2.42,.055,2.42,.055);L(2.42,.055,3.0+Math.cos(-.95)*.33,.72+Math.sin(-.95)*.33);arc(3.0,.72,.33,-.95,X);L(3.0,1.05,-3.02,1.12);arc(-3.02,.78,.35,X,PI+.95);L(-3.02+Math.cos(PI+.95)*.35,.78+Math.sin(PI+.95)*.35,-2.42,.055);
    PATH=path;const N=LO?44:88;for(let i=0;i<N;i++){const u=(i+.5)/N,q=path.getPointAt(u),d=path.getTangentAt(u),an=Math.atan2(-d.y,d.z);
      const lk=(g,c,m,x,ly)=>{const e=P(g,c,MAT[m],mx(x,ly,0)),A=e.attributes.position,B=e.attributes.normal,t=e.attributes.an,cs=Math.cos(an),sn=Math.sin(an);for(let v=0;v<A.count;v++){const y=A.getY(v),z=A.getZ(v);t.setXYZW(v,4,Math.round(u*32000),Math.round(y*1000),Math.round(z*1000));A.setXYZ(v,A.getX(v),q.y+y*cs-z*sn,q.z+y*sn+z*cs)}p.push(e)};
      lk(box(.60,.045,LO?.32:.165,.012),MT,'metal',s*1.42,0);if(!LO)lk(box(.25,.035,.05,0),DK,'rubber',s*1.42+(i%2?.14:-.14),-.03)}
    // lights, mudguards, tow hooks, stowage
    a(box(.60,.03,.42,.01),AR,'armor',s*1.5,1.02,3.72,.5);a(box(.60,.03,.40,.01),RB,'rubber',s*1.5,.92,-3.72,-.15);
    a(cyl(.085,.085,.10,14),MT,'metal',s*1.18,1.31,3.28,X);a(cyl(.07,.07,.02,14),[.9,.8,.6],'glass',s*1.18,1.31,3.335,X);
    a(new T.TorusGeometry(.08,.025,6,12),MT,'metal',s*.8,.86,3.52,0,X);a(box(.52,.20,1.1),AR,'armor',s*1.44,1.28,-1.6);a(box(.52,.17,.8),AR,'armor',s*1.44,1.27,-.5);
    a(tube([[s*1.05,1.62,1.5],[s*1.2,1.63,.4],[s*1.12,1.63,-.9],[s*1.22,1.62,-2.3]],.022),MT,'metal');}
  // engine deck
  for(let k=0;k<3;k++){a(box(.80,.05,1.02,.01),DK,'metal',-.92+k*.92,1.565,-2.70);for(let i=0;i<10;i++)a(box(.78,.03,.035,0),AR,'armor',-.92+k*.92,1.60,-3.14+i*.098,.5)}
  a(box(1.0,.22,.08),DK,'metal',0,1.26,-3.60);for(let i=0;i<6;i++)a(box(.98,.02,.07,0),AR,'armor',0,1.17+i*.036,-3.64,.5);
  for(const s of[-1,1])a(cyl(.17,.17,.62,14),AR,'armor',s*.95,1.28,-3.80,0,0,X);
  a(box(.62,.05,.52),AR,'armor',0,1.62,1.45,.05);for(let i=-1;i<2;i++)a(box(.15,.07,.10,.01),GL,'glass',i*.19,1.66,1.76,.1,-i*.3);
  // spare links on the glacis
  for(let i=0;i<6;i++)a(box(.17,.05,.36,.01),MT,'metal',-.5+i*.2,1.37,2.72,.235);
  // turret
  const T0=[[-.55,2.05],[.55,2.05],[1.42,.95],[1.50,-.9],[1.22,-1.85],[-1.22,-1.85],[-1.50,-.9],[-1.42,.95]],T1=[[-.50,1.35],[.50,1.35],[1.02,.65],[1.12,-.9],[1.02,-1.75],[-1.02,-1.75],[-1.12,-.9],[-1.02,.65]];
  TAG=[1,0,0,0];a(cyl(1.12,1.12,.12,32),AR,'armor',0,1.62,0);a(loft(T0,1.68,T1,2.36),AR,'armor');
  // add-on blocks on the cheeks
  for(const s of[-1,1])for(let r=0;r<2;r++)for(let i=0;i<4;i++){const t=(i+.5)/4,z=1.98-t*1.02,x=.62+t*.80;a(box(.30,.25,.11,.015),AR,'armor',s*(x-.07-r*.10),1.87+r*.27,z-.10-r*.16,-.42,s*.67,0)}
  a(box(.86,.52,.62,.06),AR,'armor',0,1.97,1.72);a(cyl(.20,.24,.5,18),AR,'armor',0,1.98,2.15,X);
  TAG=[2,0,0,0];a(cyl(.095,.115,4.7,20),AR,'armor',0,1.98,4.45,X);a(cyl(.145,.145,.80,20),AR,'armor',0,1.98,4.7,X);for(const z of[2.9,3.6,5.6,6.2])a(cyl(.122,.122,.05,18),MT,'metal',0,1.98,z,X);a(cyl(.125,.125,.24,18),MT,'metal',0,1.98,6.72,X);a(cyl(.065,.065,.02,14),[0,0,0],'rubber',0,1.98,6.845,X);TAG=[1,0,0,0];
  a(cyl(.035,.035,.5,8),MT,'metal',.28,2.0,2.15,X);
  // hatches, sights, machine gun
  a(cyl(.36,.38,.13,24),AR,'armor',-.45,2.41,-.35);a(cyl(.29,.31,.06,24),AR,'armor',-.45,2.50,-.35);for(let i=0;i<8;i++)a(box(.14,.075,.06,.01),GL,'glass',-.45+Math.sin(i*.785)*.37,2.43,-.35+Math.cos(i*.785)*.37,0,i*.785);
  a(cyl(.30,.32,.07,22),AR,'armor',.48,2.39,-.30);a(box(.10,.03,.18),MT,'metal',.48,2.44,-.30);
  a(box(.38,.34,.40,.03),AR,'armor',.55,2.52,.42);a(box(.24,.18,.02,0),GL,'glass',.55,2.55,.625);a(cyl(.13,.15,.30,16),AR,'armor',-.62,2.50,.38);a(box(.2,.16,.2),AR,'armor',-.62,2.70,.38);a(box(.13,.09,.02,0),GL,'glass',-.62,2.70,.485);
  a(cyl(.025,.025,.35,8),MT,'metal',-.45,2.66,.0);a(box(.10,.13,.62,.015),MT,'metal',-.45,2.84,.12);a(cyl(.018,.022,.85,8),MT,'metal',-.45,2.86,.80,X);a(box(.17,.14,.22),CV,'cloth',-.60,2.80,.10);
  for(const s of[-1,1]){for(let i=0;i<4;i++)a(cyl(.045,.045,.24,10),MT,'metal',s*(1.30+i*.03),2.12,.62-i*.13,.75,s*.9);a(cyl(.012,.022,1.9,6),DK,'metal',s*.85,3.25,-1.55,-.09);a(cyl(.05,.05,.12,8),MT,'metal',s*.85,2.40,-1.55);
    a(box(.05,.34,1.0,.02),[1,1,1],'team',s*1.335,2.05,-.42,0,s*.04,s*.50);a(box(.30,.36,1.15,.03),AR,'armor',s*1.33,2.0,-1.15,0,-s*.12)}
  // rear basket with kit
  for(const y of[1.80,2.0,2.2])a(tube([[-1.15,y,-1.8],[-1.12,y,-2.42],[0,y,-2.50],[1.12,y,-2.42],[1.15,y,-1.8]],.02,20),MT,'metal');for(let i=0;i<9;i++)a(cyl(.014,.014,.42,5),MT,'metal',-1.04+i*.26,2.0,-2.46+Math.abs(i-4)*.012);a(box(2.2,.02,.6,0),MT,'metal',0,1.80,-2.14);
  a(cyl(.17,.17,1.0,12),CV,'cloth',-.5,2.02,-2.14,0,0,X);a(cyl(.15,.15,.8,12),[.17,.18,.12],'cloth',.55,2.0,-2.26,0,0,X);a(box(.5,.34,.36,.06),[.20,.18,.12],'cloth',.45,2.04,-1.98,0,.1);a(box(.32,.30,.3,.03),[.10,.12,.08],'metal',.98,2.0,-2.15);a(cyl(.11,.11,1.5,10),[.26,.23,.16],'cloth',0,2.30,-2.12,0,.05,X);
  a(cyl(.42,.42,.012,24),[1,1,1],'team',.48,2.375,-1.15);
  TAG=[0,0,0,0];return mergeGeometries(p)}

function howitzer(){const p=[];const a=(g,c,m,...t)=>big(g)&&p.push(P(g,c,MAT[m],mx(...t)));const E=-.62; // barrel lifted
  const at=(g,c,m,x,y,z,rx=0,rz=0)=>{const M=mx(0,1.35,0,E).multiply(mx(x,y,z,rx,0,rz));p.push(P(g,c,MAT[m],M))};
  for(const s of[-1,1]){TAG=[3,560,0,560];a(cyl(.56,.56,.30,28),RB,'rubber',s*1.12,.56,0,0,0,X);a(new T.TorusGeometry(.47,.10,8,28),RB,'rubber',s*1.26,.56,0,0,X);a(cyl(.32,.32,.34,20),AR,'armor',s*1.12,.56,0,0,0,X);a(cyl(.12,.14,.42,12),AR,'armor',s*1.12,.56,0,0,0,X);for(let k=0;k<8;k++)a(cyl(.022,.022,.38,6),MT,'metal',s*1.12,.56+Math.cos(k*.785)*.22,Math.sin(k*.785)*.22,0,0,X);
    for(let k=0;k<26;k++){const u=k/26*2*PI;a(box(.30,.03,.06,0),RB,'rubber',s*1.12,.56+Math.cos(u)*.565,Math.sin(u)*.565,u,s*.35)}
    TAG=[0,0,0,0];
    // trails
    const R=.34*s;const M=mx(s*.42,.62,-.25,0,-R+PI);const q=(g,c,m,...t)=>p.push(P(g,c,MAT[m],M.clone().multiply(mx(...t))));q(prof([[0,-.13],[0,.15],[4.0,-.18],[4.0,-.38]],.22),AR,'armor');q(box(.62,.60,.07),AR,'armor',0,-.42,4.05,.35);q(box(.10,.10,.7),AR,'armor',0,-.18,4.35);q(box(.08,.30,.9),AR,'armor',0,.16,1.4);q(cyl(.03,.03,1.5,8),[.22,.15,.08],'cloth',s*.16,.10,2.2,X)
    a(prof([[-.45,.75],[-.45,1.15],[.12,1.72],[.34,1.72],[.34,.75]],.10),AR,'armor',s*.36,0,0);}
  a(box(2.0,.24,.40,.05),AR,'armor',0,.60,0);a(cyl(.52,.58,.16,24),AR,'armor',0,.80,-.05);a(cyl(.40,.46,.10,20),MT,'metal',0,.05,.35);a(cyl(.10,.10,.5,12),MT,'metal',0,.32,.35);
  at(box(.44,.22,2.7,.04),AR,'armor',0,-.18,.55);TAG=[2,0,0,0];at(cyl(.12,.17,5.6,22),AR,'armor',0,.12,2.55,X);at(cyl(.21,.21,1.0,20),AR,'armor',0,.12,.10,X);at(box(.54,.50,.46,.05),MT,'metal',0,.12,-.62);at(cyl(.09,.09,.10,12),DK,'metal',0,.12,-.90,X);TAG=[0,0,0,0];
  for(const s of[-1,1]){at(cyl(.085,.085,2.1,14),AR,'armor',s*.17,.40,.75,X);at(cyl(.055,.055,.5,10),[.45,.45,.46],'metal',s*.17,.40,2.0,X)}at(cyl(.10,.10,1.8,14),AR,'armor',0,-.34,.7,X);
  TAG=[2,0,0,0];at(box(.36,.30,.62,.05),MT,'metal',0,.12,5.45);for(const s of[-1,1])for(const z of[5.30,5.56])at(box(.02,.20,.13,0),[0,0,0],'rubber',s*.182,.12,z);TAG=[0,0,0,0];
  at(box(.16,.26,.22),MT,'metal',-.42,.18,-.05);at(cyl(.04,.04,.25,10),DK,'metal',-.42,.38,.02,X);a(new T.TorusGeometry(.15,.018,6,20),MT,'metal',-.60,1.15,-.15,0,X);a(new T.TorusGeometry(.13,.018,6,20),MT,'metal',.60,1.05,-.2,0,X);
  for(const s of[-1,1]){a(box(.62,.72,.03,.01),AR,'armor',s*.76,1.36,.42,-.22);a(box(.40,.12,.045,.01),[1,1,1],'team',s*.78,1.52,.40,-.22)}
  // ammunition
  for(let i=0;i<4;i++){a(box(.95,.26,.34,.02),[.20,.21,.12],'cloth',2.0,.13+(i>>1)*.27,-1.6-(i&1)*.4,0,.1)}for(let i=0;i<6;i++){a(cyl(.078,.078,.52,12),[.18,.20,.12],'metal',1.75+(i%3)*.2,.27,-2.65-(i>2)*.22);a(new T.ConeGeometry(.078,.26,12),[.32,.26,.10],'metal',1.75+(i%3)*.2,.66,-2.65-(i>2)*.22)}
  return mergeGeometries(p)}

// ---- soldiers: a soft distance field for body and clothing, hard parts for the rifle
const V3=(a)=>new T.Vector3(...a);
function cone(a,b,ra,rb,c,m,k=.028){const A=V3(a),D=V3(b).sub(A),L=D.lengthSq();return{c,m,k,f(x,y,z){let t=((x-A.x)*D.x+(y-A.y)*D.y+(z-A.z)*D.z)/L;t=t<0?0:t>1?1:t;return Math.hypot(x-A.x-D.x*t,y-A.y-D.y*t,z-A.z-D.z*t)-(ra+(rb-ra)*t)}}}
function ell(o,r,c,m,k=.02,cut){return{c,m,k,f(x,y,z){const X=(x-o[0])/r[0],Y=(y-o[1])/r[1],Z=(z-o[2])/r[2],q=Math.hypot(X,Y,Z),s=(q-1)*Math.min(...r);return cut===undefined?s:Math.max(s,cut-y)}}}
function bx(o,h,r,c,m,rot=[0,0,0],k=.010){const M=mx(...o,...rot).invert().elements;return{c,m,k,f(x,y,z){const X=Math.abs(M[0]*x+M[4]*y+M[8]*z+M[12])-h[0]+r,Y=Math.abs(M[1]*x+M[5]*y+M[9]*z+M[13])-h[1]+r,Z=Math.abs(M[2]*x+M[6]*y+M[10]*z+M[14])-h[2]+r;return Math.hypot(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r}}}
function net(prims,lo,hi,h){const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz);
  const field=(x,y,z)=>{let d=9;for(const p of prims){const e=p.f(x,y,z);if(e>d+.1)continue;const q=Math.max(p.k-Math.abs(d-e),0)/p.k;d=Math.min(d,e)-q*q*p.k*.25}return d};
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[(k*ny+j)*nx+i]=field(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  const id=new Int32Array(F.length).fill(-1),V=[],I=[];const at=(i,j,k)=>(k*ny+j)*nx+i;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let s=[0,0,0],c=0;const v=(a,b,d)=>F[at(i+a,j+b,k+d)];
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){for(const[p,q,m]of[[[0,a,b],[1,a,b],0],[[a,0,b],[a,1,b],1],[[a,b,0],[a,b,1],2]]){const u=v(...p),w=v(...q);if(u<0!==w<0){const t=u/(u-w);s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[m]+=t;c++}}}
    if(c){id[at(i,j,k)]=V.length/3;V.push(lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h)}}
  const quad=(a,b,c,d,f)=>f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[at(i,j,k)]<0;
    if(s!==F[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(s!==F[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(s!==F[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
  const nv=V.length/3,N=new Float32Array(nv*3),C=new Float32Array(nv*4),W=new Float32Array(nv*4),e=.006;
  for(let i=0;i<nv;i++){const x=V[i*3],y=V[i*3+1],z=V[i*3+2],g=new T.Vector3(field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)).normalize();N.set([g.x,g.y,g.z],i*3);let b=null,bd=9;for(const p of prims){const d=p.f(x,y,z);if(d<bd){bd=d;b=p}}C.set([...b.c,b.m],i*4);const near={};for(const p of prims){const d=Math.max(p.f(x,y,z),0);if(!(near[p.b]<d))near[p.b]=d}const o=Object.entries(near).sort((a,b)=>a[1]-b[1]),w0=1/(o[0][1]+.012)**2,w1=o[1][1]<.09?1/(o[1][1]+.012)**2:0;W.set([+o[0][0],+o[1][0],Math.round(1000*w0/(w0+w1)),0],i*4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('col',new T.BufferAttribute(C,4));g.setAttribute('an',new T.BufferAttribute(W,4));g.setIndex(I);return g}
function rifle(butt,dir,up=[0,1,0]){const z=V3(dir).normalize(),x=V3(up).cross(z).normalize(),y=z.clone().cross(x);const M=new T.Matrix4().makeBasis(x,y,z).setPosition(...butt),p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],M.clone().multiply(mx(...t))));const G=[.05,.05,.052];
  a(box(.045,.12,.20,.012),G,'metal',0,-.02,.08);a(cyl(.018,.018,.16,8),G,'metal',0,.01,.22,X);a(box(.05,.075,.24,.01),G,'metal',0,.01,.36);a(box(.035,.11,.045,.01),G,'metal',0,-.075,.31,.35);a(box(.028,.17,.062,.01),G,'metal',0,-.11,.42,-.18);a(box(.052,.062,.27,.01),[.13,.12,.09],'metal',0,.012,.60);a(cyl(.011,.011,.30,8),G,'metal',0,.015,.85,X);a(cyl(.017,.017,.08,8),G,'metal',0,.015,.99,X);
  a(box(.03,.02,.38,0),G,'metal',0,.055,.50);a(cyl(.024,.024,.13,10),G,'metal',0,.092,.38,X);a(box(.05,.045,.07,.01),G,'metal',0,.085,.38);a(cyl(.02,.02,.10,8),G,'metal',.04,.012,.68,X);a(box(.03,.09,.03,.008),G,'metal',0,-.05,.62);return p}
const UN=[.30,.27,.18],VE=[.17,.165,.105],PO=[.20,.19,.12],BO=[.13,.09,.055],GV=[.07,.065,.055],SK=[.46,.29,.20],HE=[.23,.22,.145];
function soldier(j,rf){const c=MAT.cloth,p=[];const Bn=(b,...a)=>{for(const x of a)x.b=b;p.push(...a)};const{pel,che,head,yaw=0}=j;
  Bn(0,ell(pel,[.155,.13,.125],UN,c,.05));Bn(1,cone([pel[0],pel[1]+.05,pel[2]],che,.135,.165,UN,c,.05));
  for(const s of[1,-1]){const L=s>0?j.L:j.R;const hip=[pel[0]+s*.088,pel[1]-.03,pel[2]];const o=s>0?0:3;Bn(3+o,cone(hip,L.k,.097,.068,UN,c,.03));Bn(4+o,cone(L.k,L.a,.070,.052,UN,c,.02),ell([L.k[0],L.k[1],L.k[2]+.018],[.062,.080,.062],VE,c,.008));
    const mid=(u)=>hip.map((v,i)=>v+(L.k[i]-v)*u);const cp=mid(.52);Bn(3+o,bx([cp[0]+s*.078,cp[1],cp[2]],[.030,.080,.068],.015,UN,c,[0,0,0],.012));
    Bn(5+o,cone(L.a,[L.a[0],L.a[1]+.10,L.a[2]],.055,.056,BO,c,.01),cone([L.a[0],L.a[1]-.045,L.a[2]-.02],L.t,.048,.042,BO,c,.02));
    const A=s>0?j.l:j.r;const sh=[che[0]+s*.185,che[1]+.125,che[2]-.005];const q=s>0?0:2;Bn(9+q,ell(sh,[.078,.075,.08],UN,c,.05),cone(sh,A.e,.063,.050,UN,c,.03));Bn(10+q,cone(A.e,A.h,.050,.034,UN,c,.02),ell(A.e,[.054,.054,.054],VE,c,.01),ell(A.h,[.038,.042,.050],GV,c,.012));}
  const C=(x,y,z)=>[che[0]+x,che[1]+y,che[2]+z];
  Bn(2,cone(C(0,.12,0),[head[0],head[1]-.08,head[2]-.01],.062,.055,SK,MAT.skin,.03),ell(head,[.078,.105,.092],SK,MAT.skin,.03),ell([head[0],head[1]-.055,head[2]+.045],[.050,.045,.045],SK,MAT.skin,.03),ell([head[0],head[1]-.012,head[2]+.095],[.014,.022,.016],SK,MAT.skin,.015));
  Bn(2,ell([head[0],head[1]+.030,head[2]-.008],[.122,.118,.140],HE,c,.006,head[1]+.012),ell([head[0],head[1]+.005,head[2]-.035],[.118,.085,.105],HE,c,.006,head[1]-.045),bx([head[0],head[1]+.028,head[2]+.088],[.074,.026,.024],.012,[.03,.03,.035],MAT.glass,[0,0,0],.004),bx([head[0],head[1]+.105,head[2]+.112],[.020,.022,.020],.006,GV,MAT.metal,[-.5,0,0],.004));
  // vest, pouches, pack
  Bn(1,bx(C(0,.0,.095),[.140,.175,.050],.030,VE,c,[-.05,0,0],.012),bx(C(0,.01,-.105),[.140,.175,.045],.030,VE,c,[.05,0,0],.012));for(const s of[1,-1])Bn(1,bx(C(s*.150,-.07,0),[.028,.085,.11],.02,VE,c,[0,0,0],.012),bx(C(s*.095,.165,0),[.030,.022,.12],.015,VE,c,[0,0,0],.012));
  for(let i=-1;i<2;i++)Bn(1,bx(C(i*.088,-.085,.165),[.038,.062,.024],.010,PO,c,[-.05,0,0],.003));Bn(1,bx(C(.08,.075,.155),[.036,.036,.018],.008,PO,c,[0,0,0],.003),bx(C(-.115,.06,.145),[.020,.05,.018],.006,GV,c,[0,0,0],.003));
  Bn(1,bx(C(0,.0,-.225),[.135,.195,.082],.045,PO,c,[.06,0,0],.012),bx(C(0,-.07,-.315),[.095,.085,.035],.022,VE,c,[.06,0,0],.006),cone(C(-.13,.225,-.20),C(.13,.225,-.20),.052,.052,[.20,.19,.14],c,.008),cone(C(-.10,-.02,-.15),C(-.11,.42,-.17),.006,.004,GV,c,.002));
  Bn(0,bx([pel[0],pel[1]+.075,pel[2]],[.158,.026,.130],.02,VE,c,[0,0,0],.006),bx([pel[0]-.175,pel[1]-.10,pel[2]+.01],[.024,.075,.045],.01,GV,c,[0,0,0],.004),bx([pel[0]+.155,pel[1]+.0,pel[2]-.05],[.035,.065,.05],.015,PO,c,[0,0,0],.004));
  const g=net(p,[-.55,-.02,-.75],[.55,1.95,.75],.0135);
  // owner's band round the left arm and a panel on the pack
  TAG=[13,13,1000,0];const h=rifle(rf.b,rf.d);const band=[];TAG=[9,9,1000,0];const sh=[che[0]+.185,che[1]+.125,che[2]],e=j.l.e,m=sh.map((v,i)=>v+(e[i]-v)*.45),dir=V3(e).sub(V3(sh)).normalize();const M=new T.Matrix4().compose(V3(m),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir),new T.Vector3(1,1,1));
  band.push(P(cyl(.066,.063,.07,14),[1,1,1],MAT.team,M));TAG=[1,1,1000,0];band.push(P(box(.15,.10,.012,.004),[1,1,1],MAT.team,mx(...C(0,.085,-.312),.06)));TAG=[0,0,0,0];return{soft:g,hard:mergeGeometries([...h,...band])}}
const REST={pel:[0,.95,0],che:[0,1.31,.04],head:[-.02,1.65,.11],L:{k:[.10,.51,.03],a:[.11,.12,-.01],t:[.125,.045,.15]},R:{k:[-.10,.51,.03],a:[-.11,.12,-.01],t:[-.125,.045,.15]},l:{e:[.25,1.18,.31],h:[.03,1.34,.59]},r:{e:[-.33,1.19,.09],h:[-.10,1.33,.29]}},RIF={b:[-.10,1.41,.09],d:[.12,-.02,1]};
// ---- clips: joint angles over time -> one 3x4 matrix per bone and frame. The body is always set down on whatever touches the ground.
const PAR=[-1,0,1, 0,3,4, 0,6,7, 1,9,1,11,1],PIV=[[0,.95,0],[0,1.05,0],[0,1.47,.05],[.088,.92,0],[.10,.51,.03],[.11,.12,-.01],[-.088,.92,0],[-.10,.51,.03],[-.11,.12,-.01],[.185,1.435,.035],[.25,1.18,.31],[-.185,1.435,.035],[-.33,1.19,.09],[0,1.43,.05]];
const PTS=[[0,[0,.95,0],.12],[1,[0,1.31,-.02],.17],[1,[0,1.31,-.24],.09],[2,[-.02,1.66,.09],.12],[4,[.10,.51,.03],.07],[7,[-.10,.51,.03],.07],[5,[.11,.03,-.05],.03],[5,[.125,.03,.18],.03],[8,[-.11,.03,-.05],.03],[8,[-.125,.03,.18],.03]];
function solve(q){ // q: {rot:{bone:[x,y,z]}, arms:[x,y,z], x,z, air}
  const M=[];for(let b=0;b<14;b++){let rr=q.rot[b]||[0,0,0];const pv=PIV[b],R=mx(0,0,0,...rr);let L=mx(...pv).multiply(R).multiply(mx(-pv[0],-pv[1],-pv[2]));
    if(b===9||b===11||b===13){const a=q.arms||[0,0,0];L=mx(0,1.43,.03).multiply(mx(0,0,0,...a)).multiply(mx(0,-1.43,-.03)).multiply(L)}
    M[b]=PAR[b]<0?L:M[PAR[b]].clone().multiply(L)}
  let lo=9;for(const[b,p,rad]of PTS){const v=V3(p).applyMatrix4(M[b]);lo=Math.min(lo,v.y-rad)}
  const up=new T.Matrix4().makeTranslation(q.x||0,(q.air||0)-lo,q.z||0);return M.map(m=>up.clone().multiply(m))}
const S=Math.sin,Cs=Math.cos,mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const leg=(ph,A,off,K0,K1)=>{const h=-(off+A*S(ph)),k=K0+K1*Math.max(0,Cs(ph))**1.3+.12*Math.max(0,S(ph-2.2));return[h,k,-(h+k)*.8+.45*Math.max(0,-S(ph))]};
const gait=(A,off,K0,K1,lean,arms,air,sway)=>t=>{const p=t*2*PI,L=leg(p,A,off,K0,K1),R=leg(p+PI,A,off,K0,K1);return{rot:{0:[lean*.35,sway*S(p),.03*Cs(p)],1:[lean*.65+.03*S(2*p),-sway*1.9*S(p),-.03*Cs(p)],2:[-lean*.8,sway*.9*S(p),0],3:[L[0],0,.02],4:[L[1],0,0],5:[L[2],0,0],6:[R[0],0,-.02],7:[R[1],0,0],8:[R[2],0,0]},arms:[arms[0]+.05*S(2*p+.6),arms[1]+sway*.8*S(p),arms[2]],air:air*Math.max(0,S(2*p-.5))}};
const KN={3:[-1.42,.12,.05],4:[1.45,0,0],5:[-.03,0,0],6:[.12,-.1,-.05],7:[1.48,0,0],8:[.55,0,0]};
const kick=t=>{const u=(t*4)%1;return Math.exp(-u*7)*(1-Math.exp(-u*60))};
const fall=(back)=>t=>{const a=ease(t/.30),b=ease((t-.12)/.55),c=ease((t-.3)/.45),d=back?-1:1;const j=.05*S(Math.min(1,Math.max(0,(t-.62)/.2))*PI);
  return{rot:{0:[d*(1.50*b)+j*-d,.25*b,(back?.12:-.10)*b],1:[back?-.35*a*(1-b)+.10*c:.45*a*(1-c)+.05*c,.3*b,.08*c],2:[back?-.35*a+.55*c:.35*a-.35*c,.5*c,.1*c],3:[mix(-.65*a,back?-.30:.06,c),0,.22*c],4:[mix(1.1*a,back?.55:.12,c),0,0],5:[.35*c,0,0],6:[mix(-.35*a,back?-.04:-.22,c),0,-.16*c],7:[mix(.9*a,back?.10:.60,c),0,0],8:[.45*c,0,0],9:[back?-.5*b:.6*b,0,1.15*b],10:[.3*b,0,-.2*b],11:[back?-.35*b:.35*b,0,-.75*b]},arms:[.35*b,0,0],z:d*.42*b,air:0}};
const CLIPS={idle:[32,t=>{const p=t*2*PI;return{rot:{0:[0,.05*S(p),0],1:[.03+.012*S(p*2),.06*S(p),0],2:[.04,.45*S(p)*Math.abs(S(p)),0],3:[-.10,0,.07],4:[.10,0,0],5:[0,0,-.05],6:[.06,0,-.07],7:[.06,0,0],8:[-.12,0,.05]},arms:[.62+.012*S(p*2),.28,.10]}}],
 walk:[24,gait(.42,.05,.10,.62,.10,[.52,.24,.08],0,.09)],run:[20,gait(.74,.16,.24,1.12,.34,[.30,.16,.06],.045,.13)],
 fire:[20,t=>{const k=kick(t);return{rot:{0:[.04,.10,0],1:[.10-.05*k,-.08,0],2:[.03-.05*k,0,.10],3:[-.38,.05,.04],4:[.42,0,0],5:[-.04,0,0],6:[.30,-.15,-.05],7:[.12,0,0],8:[-.40,0,0]},arms:[-.10-.05*k,.0,0],z:-.012*k}}],
 kneel:[20,t=>{const k=kick(t+.13);return{rot:{0:[.05,.12,0],1:[.08-.05*k,-.10,0],2:[.02-.04*k,0,.10],...KN},arms:[-.11-.05*k,0,0],z:-.010*k}}],
 fallb:[28,fall(true)],fallf:[28,fall(false)],
 cheer:[24,t=>{const p=t*2*PI,k=.5+.5*S(p);return{rot:{0:[-.03,0,0],1:[-.10-.05*k,.1*S(p),0],2:[-.22,0,0],3:[-.12*(1-k),0,.09],4:[.22*(1-k),0,0],5:[-.08*(1-k),0,-.05],6:[-.05*(1-k),0,-.09],7:[.16*(1-k),0,0],8:[-.08*(1-k),0,.05]},arms:[-1.15-.35*k,.1,.1],air:.02*k}}]};
const rows=[],CL={};for(const[k,[n,f]]of Object.entries(CLIPS)){CL[k]=[rows.length,n];const hold=k.startsWith('fall');for(let i=0;i<n;i++)rows.push(solve(f(i/(hold?n-1:n))))}
const bones=new Float32Array(rows.length*14*12);rows.forEach((M,i)=>M.forEach((m,b)=>{const e=m.elements;bones.set([e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]],(i*14+b)*12)}));
function craft(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const GR=[.20,.225,.235];
  a(prof([[-7.2,-.9],[-7.4,.9],[6.2,.9],[7.6,.6],[5.2,-.9]],5.6,.08),GR,'armor');for(const s of[-1,1]){a(prof([[-7.4,.9],[-7.4,2.6],[5.6,2.3],[6.2,.9]],.28,.03),GR,'armor',s*2.7);a(box(.12,.10,13,0),MT,'metal',s*2.7,2.55,-.8);for(let i=0;i<5;i++)a(new T.TorusGeometry(.36,.14,6,14),RB,'rubber',s*2.95,1.2,-5+i*2.5,0,X);a(box(.04,.5,1.6,0),[1,1,1],'team',s*2.86,1.75,-6.2)}
  a(box(5.1,.10,12.4,0),[.10,.11,.11],'metal',0,.95,-.6);a(prof([[0,0],[0,.22],[2.9,.12],[2.9,0]],5.2,.03),GR,'armor',0,.95,6.1,-.95);
  a(box(5.2,1.7,2.0,.06),GR,'armor',0,1.75,-6.3);a(box(2.6,1.7,1.6,.06),GR,'armor',0,3.4,-6.3);a(box(2.4,.5,.05,0),GL,'glass',0,3.7,-5.48);a(box(3.0,.12,2.1,.02),GR,'armor',0,4.3,-6.3);a(cyl(.05,.08,2.6,7),MT,'metal',.7,5.6,-6.5);a(box(1.0,.10,.16,0),MT,'metal',.7,6.2,-6.5);a(cyl(.22,.25,1.3,12),MT,'metal',-.9,4.9,-6.8);
  return mergeGeometries(p)}

// a destroyer, bow toward +z, waterline at y=0
function ship(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const GR=[.27,.30,.32],DE=[.15,.16,.165],LG=[.34,.37,.39];
  const out=(w,z0,z1,bow)=>[[0,z1],[w*.42,z1-bow*.45],[w*.86,z1-bow],[w,z1-bow*1.7],[w,0],[w*.94,z0+2],[w*.78,z0],[-w*.78,z0],[-w*.94,z0+2],[-w,0],[-w,z1-bow*1.7],[-w*.86,z1-bow],[-w*.42,z1-bow*.45]];
  a(loft(out(1.15,-10.4,9.6,3.2),-.9,out(1.45,-11,11.6,4.2),1.15),GR,'metal');a(loft(out(1.45,-1,11.6,4.2),1.15,out(1.5,-1,12,4.3),1.75),GR,'metal');a(loft(out(1.17,-10.42,9.75,3.2),-.35,out(1.21,-10.55,10,3.3),-.08),[.05,.05,.05],'metal');
  a(box(2.7,.04,9.6,0),DE,'metal',0,1.17,-6);a(box(2.5,.04,7.2,0),DE,'metal',0,1.77,3.2);
  // superstructure, leaning inward
  const sl=(w,l,h,y,z,k=.8)=>a(loft([[-w,-l],[w,-l],[w,l],[-w,l]],y,[[-w*k,-l*.9],[w*k,-l*.9],[w*k,l*.82],[-w*k,l*.82]],y+h),LG,'metal',0,0,z);
  sl(1.25,2.7,1.7,1.7,1.6);sl(.95,1.7,1.25,3.4,1.7);sl(1.15,2.1,1.5,1.15,-4.6);a(box(1.62,.30,.06,0),GL,'glass',0,4.12,3.13,-.2);for(const q of[-1,1])a(box(.05,.28,1.5,0),GL,'glass',q*.86,4.12,2.1,0,0,q*.14);
  a(loft([[-.55,-.9],[.55,-.9],[.55,.9],[-.55,.9]],2.6,[[-.42,-.8],[.42,-.8],[.42,.55],[-.42,.55]],4.5),GR,'metal',0,0,-1.8);a(box(.7,.12,1.2,0),[.04,.04,.04],'metal',0,4.52,-1.95);
  // mast and radars
  a(cyl(.07,.16,3.6,8),MT,'metal',0,6.3,1.0);a(box(1.9,.07,.10,0),MT,'metal',0,6.6,1.0);a(box(1.2,.06,.09,0),MT,'metal',0,7.4,1.0);a(box(1.3,.42,.10,.02),DE,'metal',0,5.3,1.5,-.15,.3);a(new T.SphereGeometry(.34,14,9),[.62,.62,.6],'metal',0,3.0,-4.9);a(new T.SphereGeometry(.24,12,8),[.62,.62,.6],'metal',.55,4.9,.6);
  // guns, launchers, boats, helicopter deck
  const gun=(y,z,f)=>{a(loft([[-.62,-.75],[.62,-.75],[.62,.75],[-.62,.75]],y,[[-.38,-.6],[.38,-.6],[.34,.35],[-.34,.35]],y+.8),LG,'metal',0,0,z);a(cyl(.07,.10,2.7,12),MT,'metal',0,y+.62,z+f*1.7,X-.13*f)};gun(1.78,6.0,1);
  for(let i=0;i<8;i++)a(box(.30,.05,.42,0),MT,'metal',-.54+(i%4)*.36,1.82,3.9+(i>>2)*.52);for(const q of[-1,1])for(let i=0;i<2;i++)a(cyl(.16,.16,1.7,10),MT,'metal',q*.45,1.75+i*.36,-2.9,X-.35,q*1.2);
  for(const q of[-1,1]){a(box(.36,.30,1.6,.1),[.42,.16,.06],'cloth',q*1.18,1.9,-.9);a(box(.05,.5,1.7,0),[1,1,1],'team',q*1.36,.78,-8.6,0,0,-q*.12);for(let i=0;i<17;i++)a(cyl(.014,.014,.34,4),MT,'metal',q*1.36,1.34,-10.4+i*.55);a(box(.02,.02,9.0,0),MT,'metal',q*1.36,1.5,-6)}
  a(cyl(1.0,1.0,.012,28),[.5,.5,.47],'metal',0,1.20,-8.6);a(cyl(.88,.88,.014,28),DE,'metal',0,1.202,-8.6);a(box(1.3,.35,.05,0),[1,1,1],'team',0,3.75,-.72);return mergeGeometries(p)}
// quay, crane, stacked containers and a shed; the water is toward +z
function port(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const bar=bars(p,.13,[.46,.20,.05]);const CO=[.36,.35,.32];
  a(box(15,1.6,6,.05),CO,'concrete',0,-.35,0);a(box(3.2,1.3,8,.05),CO,'concrete',-4.6,-.3,6);for(let i=0;i<8;i++)a(cyl(.16,.2,.4,8),MT,'metal',-6.6+i*1.9,.62,2.7);for(let i=0;i<4;i++)for(const q of[-1,1])a(cyl(.2,.2,2.6,8),[.18,.14,.10],'concrete',-4.6+q*1.3,-1.1,4.6+i*1.5);
  a(box(5,2.6,3,.03),[.33,.28,.23],'facade',4.6,1.75,-1);a(prof([[-1.6,0],[0,.9],[1.6,0]],5.2,.02),[.20,.21,.22],'metal',4.6,3.05,-1);a(box(3,.5,.05,0),[1,1,1],'team',4.6,2.55,.53);
  const K=[[.30,.09,.05],[.07,.17,.27],[.36,.25,.07],[.14,.24,.14],[.33,.33,.32]];for(let i=0;i<14;i++)a(box(2.0,.82,.80,0),K[(i*7)%5],'metal',-1.2-(i%3)*2.15,.86+Math.floor(i/6)*.84,-2.3+(Math.floor(i/3)%2)*.9);
  for(const x of[-.7,1.7])for(const z of[.2,2.6]){bar([x,.45,z],[x,6.2,z*.5+.7]);}bar([-.7,3,.7],[1.7,3,.7],.09);bar([-.7,3,2.2],[1.7,3,2.2],.09);a(box(3,.4,2,.03),[.46,.20,.05],'metal',.5,6.3,1.4);for(const x of[.1,.9])bar([x,6.6,-2.6],[x,6.6,7.6],.12);for(let i=0;i<9;i++)bar([.1,6.6,-2.4+i*1.2],[.9,6.6,-1.8+i*1.2],.05);bar([.5,6.5,1],[.5,9,1],.14);bar([.5,9,1],[.5,6.7,7.2],.05);bar([.5,9,1],[.5,6.7,-2.4],.05);a(box(.9,.8,1,.03),[.6,.6,.58],'metal',.5,5.7,2.4);bar([.5,6.5,5.8],[.5,2.6,5.8],.03,[.1,.1,.1]);a(box(1.9,.76,.78,0),K[1],'metal',.5,2.2,5.8);a(cyl(.12,.12,.12,6),[1,.4,.15],'lamp',.5,9.1,1);return mergeGeometries(p)}
// a twin-engined bomber, nose toward +z
function plane(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const GR=[.25,.28,.24],LG=[.40,.43,.44],DK=[.08,.08,.08];
  const ring=(w,h,y)=>{const r=[];for(let i=0;i<14;i++){const u=i/14*2*PI;r.push([-Math.sin(u)*w,Math.cos(u)*h+y])}return r};const S=[[-7.2,.16,.24,.55],[-5.2,.42,.55,.35],[-2,.78,.92,.05],[1.8,.86,1.0,0],[4.6,.76,.86,-.05],[6.3,.5,.55,-.15],[7.1,.16,.18,-.2]];
  for(let i=0;i<S.length-1;i++){const q=S[i],r=S[i+1];a(loft(ring(q[1],q[2],-q[3]),q[0],ring(r[1],r[2],-r[3]),r[0]),GR,'metal',0,0,0,PI/2)}
  a(new T.SphereGeometry(.62,16,10),GL,'glass',0,.72,3.6,0,0,0);a(new T.SphereGeometry(.42,14,8),GL,'glass',0,-.05,6.55);
  for(const q of[-1,1]){const o=r=>q>0?r:r.reverse(),w=loft(o([[0,-1.5],[q*8.4,-.75],[q*8.4,.35],[0,1.75]]),-.10,o([[0,-1.3],[q*8.3,-.6],[q*8.3,.2],[0,1.4]]),.12);a(w,LG,'metal',0,.02,.6,0,0,q*.05);a(box(1.5,.05,1.0,0),[1,1,1],'team',q*6.6,.50,.38,0,0,q*.05);
    a(cyl(.52,.36,3.4,16),GR,'metal',q*3.1,.12,1.6,X);a(cyl(.54,.50,.5,16),DK,'metal',q*3.1,.12,3.1,X);a(new T.ConeGeometry(.20,.6,10),LG,'metal',q*3.1,.12,3.6,X);for(let i=0;i<3;i++)a(box(.16,2.5,.05,0),DK,'metal',q*3.1,.12,3.52,0,0,i*PI/3);
    a(loft(o([[0,-.8],[q*2.9,-.45],[q*2.9,.25],[0,.8]]),-.05,o([[0,-.7],[q*2.8,-.35],[q*2.8,.15],[0,.7]]),.06),LG,'metal',0,.55,-6.2);a(box(.10,1.5,1.2,.02),[1,1,1],'team',q*2.75,.95,-6.3)}
  return mergeGeometries(p)}
// twin anti-aircraft gun in a ring of sandbags, barrels up and toward +z
function flak(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const GR=[.22,.25,.19],SB=[.42,.35,.24];a(cyl(3.0,3.1,.12,26),[.30,.26,.20],'concrete',0,.06,0);
  for(let r=0;r<3;r++)for(let i=0;i<20;i++){const u=(i+(r%2)*.5)/20*2*PI;if(Math.abs(u-PI)<.24)continue;a(box(.92,.34,.52,.1),SB.map(x=>x*(.85+(i*7%5)*.07)),'cloth',Math.sin(u)*2.75,.24+r*.3,Math.cos(u)*2.75,0,u,0)}
  a(cyl(1.0,1.15,.35,18),GR,'metal',0,.28,0);a(cyl(.42,.55,.8,14),GR,'metal',0,.8,0);for(const q of[-1,1])a(box(.14,1.1,1.0,.02),GR,'metal',q*.62,1.55,0);const E=-.92,c=Math.cos(E),s=Math.sin(E),at=(y,z)=>[1.7+y*c-z*s,y*s+z*c];const b=(g,k,m,x,y,z,rx=0)=>{const[Y,Z]=at(y,z);a(g,k,m,x,Y,Z,E+rx)};
  b(box(.95,.5,1.9,.04),GR,'metal',0,0,.1);for(const q of[-1,1]){b(cyl(.075,.10,3.9,10),MT,'metal',q*.28,.04,2.9,X);b(cyl(.13,.13,.5,10),MT,'metal',q*.28,.04,4.7,X);b(box(.2,.5,.6,.02),MT,'metal',q*.28,.45,.1)}
  for(const q of[-1,1])a(box(.95,1.25,.06,0),GR,'armor',q*.95,1.6,.85,-.25,q*.15);a(box(.8,.28,.04,0),[1,1,1],'team',.95,1.75,.92,-.25,.15);a(box(.8,.28,.04,0),[1,1,1],'team',-.95,1.75,.92,-.25,-.15);for(let i=0;i<3;i++)a(box(.7,.4,.45,.02),[.20,.22,.13],'metal',1.6-i*.2,.32+(i>1)*.4,-1.3-(i%2)*.5);return mergeGeometries(p)}
// runway, apron, hangar and control tower
function airfield(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const TA=[.12,.12,.125],CO=[.33,.32,.30],Wt=[.75,.75,.72];
  a(box(5,.5,26,.03),TA,'concrete',-5.5,0,0);a(box(12,.44,12,.03),CO,'concrete',2.6,0,-2);a(box(4,.42,3,.03),TA,'concrete',-2,0,9);
  for(let i=0;i<8;i++)a(box(.28,.02,1.5,0),Wt,'concrete',-5.5,.26,-9+i*2.6);for(const z of[-11.8,11.8])for(let i=0;i<5;i++)a(box(.35,.02,1.4,0),Wt,'concrete',-7+i*.75,.26,z);for(const q of[-1,1])for(let i=0;i<9;i++)a(new T.SphereGeometry(.11,6,4),[1,.8,.45],'lamp',-5.5+q*2.7,.32,-12+i*3);
  const arc=[];for(let i=0;i<=12;i++){const u=PI*i/12;arc.push([-Math.cos(u)*3.4,Math.sin(u)*3.2])}a(prof(arc,6.5,.02),[.27,.29,.28],'metal',6,.2,-8.6);a(box(4.8,2.3,.12,0),[.09,.10,.11],'metal',6,1.35,-5.3);a(box(3.2,.4,.12,0),[1,1,1],'team',6,2.85,-5.3);
  a(box(1.5,4.6,1.5,.03),CO,'concrete',7.4,2.3,5.6);a(box(2.6,1.2,2.6,.05),GL,'glass',7.4,5.2,5.6);a(box(2.9,.22,2.9,.03),CO,'concrete',7.4,5.9,5.6);a(cyl(.03,.03,1.6,6),MT,'metal',7.4,6.7,5.6);a(new T.SphereGeometry(.12,6,5),[1,.25,.12],'lamp',7.4,7.5,5.6);a(box(4,1.6,2.4,.03),[.42,.40,.36],'facade',4.2,.95,6.4);return mergeGeometries(p)}
function bunkerWall(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const n=26,R=10,CO=[.34,.32,.29];
  for(let i=0;i<n;i++){const u=(i+.5)/n*2*PI;if(i===6)continue;const x=Math.sin(u)*R,z=Math.cos(u)*R,w=2*R*Math.sin(PI/n)-.07;const M=mx(x,0,z,0,u);p.push(P(prof([[-.75,0],[-.75,.35],[-.24,.9],[-.17,3.0],[.17,3.0],[.24,.9],[.75,.35],[.75,0]],w,.03),[CO[0]*(.9+(i*7%5)*.05),CO[1]*(.9+(i*7%5)*.05),CO[2]*(.9+(i*7%5)*.05)],MAT.concrete,M));
    p.push(P(tube([[-w/2,3.2,0],[-w/4,3.45,.12],[0,3.2,0],[w/4,3.45,-.12],[w/2,3.2,0]],.035,20),MT,MAT.metal,M))}
  for(let i=0;i<5;i++){const u=(i+.5)/5*2*PI+.12,x=Math.sin(u)*(R+.1),z=Math.cos(u)*(R+.1),M=mx(x,0,z,0,u);const q=(g,c,m,...t)=>p.push(P(g,c,MAT[m],M.clone().multiply(mx(...t))));q(box(2.1,4.2,2.1,.06),CO,'concrete',0,2.1,0);q(box(2.7,.22,2.7,.04),CO,'concrete',0,4.3,0);q(box(2.4,.95,2.4,.04),AR,'armor',0,4.85,0);q(box(2.42,.34,2.42,0),GL,'glass',0,5.05,0);for(const[s,t]of[[1,1],[1,-1],[-1,1],[-1,-1]])q(box(.16,1.1,.16,0),AR,'armor',s*1.18,5.6,t*1.18);q(box(3.0,.16,3.0,.03),AR,'armor',0,6.15,0);q(cyl(.03,.03,1.8,6),MT,'metal',.9,7.0,.9);q(cyl(.22,.26,.3,14),MT,'metal',0,6.4,.9);q(cyl(.19,.19,.02,14),[1,.85,.6],'lamp',0,6.42,1.12,X);q(box(1.3,.5,.03,0),[1,1,1],'team',0,3.55,1.07)}
  return mergeGeometries(p)}
function block(kind){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));
  if(kind===0){a(box(1,1,1,0),[.42,.37,.31],'facade',0,.5,0);a(box(1.03,.03,1.03,0),[.30,.27,.24],'concrete',0,1.0,0);a(box(.92,.012,.92,0),[.10,.10,.10],'concrete',0,1.016,0);a(box(.26,.06,.22,0),[.36,.36,.36],'metal',.2,1.04,-.15);a(box(.18,.05,.18,0),[.36,.36,.36],'metal',-.22,1.035,.2);a(box(.3,.10,.3,0),[.36,.32,.28],'concrete',-.15,1.05,-.22)}
  if(kind===1){a(box(1,.72,1,0),[.46,.40,.32],'facade',0,.36,0);a(loft([[-.55,-.55],[.55,-.55],[.55,.55],[-.55,.55]],.72,[[-.30,-.03],[.30,-.03],[.30,.03],[-.30,.03]],1.0),[.27,.115,.07],'tile');a(box(.1,.26,.1,0),[.3,.2,.16],'concrete',.25,.92,.18)}
  if(kind===2){a(box(1,.55,1,0),[.26,.30,.34],'facade',0,.275,0);a(box(.78,.3,.78,0),[.26,.30,.34],'facade',0,.70,0);a(box(.5,.15,.5,0),[.26,.30,.34],'facade',0,.925,0);a(box(1.02,.012,1.02,0),[.2,.2,.2],'concrete',0,.552,0);a(box(.8,.012,.8,0),[.2,.2,.2],'concrete',0,.852,0);a(box(.52,.01,.52,0),[.2,.2,.2],'concrete',0,1.0,0);a(cyl(.006,.012,.22,5),MT,'metal',0,1.11,0);a(cyl(.012,.012,.008,6),[1,.2,.1],'lamp',0,1.222,0)}
  return mergeGeometries(p)}
function plant(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const BR=[.27,.17,.13];a(box(11,4.2,7,.03),BR,'facade',0,2.1,0);for(let i=0;i<4;i++){a(prof([[-3.5,0],[-3.5,.3],[3.2,2.0],[3.5,2.0],[3.5,0]],2.7,.02),[.20,.21,.22],'metal',-4.1+i*2.74,4.2,0);a(box(2.4,1.3,.04,0),GL,'glass',-4.1+i*2.74,5.25,3.52)}for(const x of[6.6,8.4]){a(cyl(.55,.85,13-(x>7)*2,20),[.34,.25,.21],'concrete',x,6.5-(x>7),-2);for(const y of[8,9.6])a(cyl(.70,.72,.5,20),[.45,.12,.08],'concrete',x,y-(x>7),-2)}
  a(cyl(1.5,1.5,3.4,24),[.38,.38,.37],'metal',7.4,1.7,2.0);a(new T.SphereGeometry(1.5,20,8,0,2*PI,0,1.2),[.38,.38,.37],'metal',7.4,3.0,2.0);a(tube([[5.4,3.6,1],[6,4.4,1.3],[7.4,4.5,2]],.16),MT,'metal');a(box(3.2,3.0,.1,0),[.16,.17,.18],'metal',-2.4,1.5,3.52);a(box(3.2,.55,.08,0),[1,1,1],'team',-2.4,3.5,3.54);return mergeGeometries(p)}
const bars=(p,r0,c0)=>(A,B,r=r0,c=c0)=>{const d=V3(B).sub(V3(A)),g=cyl(r,r,d.length(),6);p.push(P(g,c,MAT.metal,new T.Matrix4().compose(V3(A).add(V3(B)).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1))))};
// winding tower over a shaft, its hall and a heap of spoil
function mine(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const bar=bars(p,.16,[.30,.10,.07]);const h=11;
  for(const[x,z]of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]]){bar([x,0,z],[x*.62,h,z*.62]);bar([x,0,z],[-x*.8,h*.45,z*.8],.09);bar([x*.8,h*.45,z*.8],[-x*.62,h,z*.62],.09)}bar([0,h-.4,1],[0,1,8.5],.2);bar([-.9,h-.4,1],[-1.2,0,8.5],.18);
  for(const x of[-.55,.55])a(new T.TorusGeometry(1.25,.13,8,24),[.16,.16,.17],'metal',x,h+1,0,0,Math.PI/2,0);for(const x of[-.55,.55])for(let i=0;i<4;i++)a(box(.07,2.4,.07,0),[.16,.16,.17],'metal',x,h+1,0,i*Math.PI/4,0,0);a(box(2.6,.3,2.6,.02),[.22,.20,.19],'metal',0,h,0);
  a(box(5,3.4,4.4,.03),[.30,.19,.14],'facade',0,1.7,9.6);a(prof([[-2.5,0],[0,1.3],[2.5,0]],5.4,.02),[.17,.18,.19],'metal',0,3.4,9.6);a(new T.ConeGeometry(3.6,2.7,18),[.20,.17,.14],'concrete',6.6,1.3,2);a(new T.ConeGeometry(2.5,1.9,16),[.24,.19,.14],'concrete',8.6,.9,5);bar([2,2.6,1],[6.4,3.4,2],.3,[.18,.18,.19]);return mergeGeometries(p)}
// a big radio dish and a small laboratory
function dish(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const bar=bars(p,.12,[.62,.62,.60]);const Wt=[.72,.72,.69];
  a(cyl(1.5,1.9,3.2,20),Wt,'concrete',0,1.6,0);a(box(2.6,1.2,2.2,.05),[.55,.56,.56],'metal',0,3.7,0);
  const t=-.62,sh=[];for(let i=0;i<=12;i++){const r=5.4*i/12;sh.push(new T.Vector2(r,r*r*.062))}for(let i=12;i>=0;i--){const r=5.4*i/12;sh.push(new T.Vector2(r,r*r*.062-.18))}sh.reverse();a(new T.LatheGeometry(sh,36),Wt,'metal',0,5.3,0,t+1.24,0,0);
  const c=Math.cos(.62),s=Math.sin(.62),q=(x,y,z)=>[x,5.3+y*c-z*s,y*s+z*c];for(let i=0;i<3;i++){const g=i*2.094;bar(q(Math.cos(g)*4.4,1.2,Math.sin(g)*4.4),q(0,5.2,0))}a(cyl(.45,.3,.9,12),[.3,.3,.32],'metal',...q(0,5.1,0),.62,0,0);
  a(box(6,2.8,4,.03),[.55,.55,.53],'facade',7.6,1.4,2);a(box(6.3,.3,4.3,.03),[.3,.31,.32],'concrete',7.6,2.9,2);a(new T.SphereGeometry(1.35,20,12),Wt,'metal',6.4,3.1,2);return mergeGeometries(p)}
function derrick(){const p=[];const a=(g,c,m,...t)=>p.push(P(g,c,MAT[m],mx(...t)));const bar=(A,B,r=.07,c=[.20,.17,.14])=>{const d=V3(B).sub(V3(A)),g=cyl(r,r,d.length(),6);p.push(P(g,c,MAT.metal,new T.Matrix4().compose(V3(A).add(V3(B)).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1))))};
  const w=y=>1.5*(1-y/14)+.35*(y/14),K=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let s=0;s<6;s++){const y0=s*2.33,y1=y0+2.33;for(let i=0;i<4;i++){const q=K[i],r=K[(i+1)%4];const f=(k,y)=>[k[0]*w(y),y+.6,k[1]*w(y)];bar(f(q,y0),f(q,y1),.09);bar(f(q,y1),f(r,y1),.05);bar(f(q,y0),f(r,y1),.04);bar(f(r,y0),f(q,y1),.04)}}
  a(box(4,.5,4,.05),[.3,.28,.25],'concrete',0,.25,0);a(box(1.0,.7,1.0),MT,'metal',0,14.9,0);for(const[x,z]of[[4,1.2],[4,-1.8]]){a(cyl(1.2,1.2,2.4,22),[.36,.35,.33],'metal',x,1.2,z);a(cyl(1.22,1.22,.2,22),[1,1,1],'team',x,2.0,z)}a(tube([[1,.9,0],[2.2,.8,.4],[3,1,1]],.12),MT,'metal');bar([-4.5,0,1],[-4.5,7,1],.10);a(new T.SphereGeometry(.42,10,8),[1,.55,.2],'lamp',-4.5,7.5,1);return mergeGeometries(p)}

// ---- finish: weld, cut big faces for smooth shading, bake occlusion, reduce, pack
function bake(g,edge,rays,floor=true){let n=g.index?g:mergeVertices(g,1e-4);const src=n.clone();const bvh=new MeshBVH(src);const P=n.attributes.position,N=n.attributes.normal,ao=new Float32Array(P.count),r=new T.Ray(),d=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),nn=new T.Vector3();n.computeBoundingSphere();const R=n.boundingSphere.radius;const far=Math.min(R*.9,2.2*Math.max(1,R/4));
  for(let i=0;i<P.count;i++){nn.fromBufferAttribute(N,i);q.setFromUnitVectors(up,nn);let o=0;for(let k=0;k<rays;k++){const u=(k+.5)/rays,ph=k*2.39996,s=Math.sqrt(u);d.set(Math.cos(ph)*s,Math.sqrt(1-u),Math.sin(ph)*s).applyQuaternion(q);r.origin.fromBufferAttribute(P,i).addScaledVector(nn,R*.0015);r.direction.copy(d);const h=bvh.raycastFirst(r,T.DoubleSide);let t=h?h.distance:1e9;if(floor&&d.y<-.02)t=Math.min(t,-r.origin.y/d.y);if(t<far)o+=1-t/far}ao[i]=1-o/rays}
  n.setAttribute('ao',new T.BufferAttribute(ao,1));return n}
function simp(g,target,err=.05){const idx=new Uint32Array(g.index.array),[o]=MS.simplify(idx,new Float32Array(g.attributes.position.array),3,Math.floor(target)*3,err,[]);return compact(g,o)}
function sloppy(g,target){const w=mergeVertices((()=>{const h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position.clone());h.setAttribute('col',g.attributes.col.clone());h.setAttribute('ao',g.attributes.ao.clone());h.setAttribute('an',g.attributes.an.clone());h.setIndex(g.index.clone());return h})(),1e-3);const[o]=MS.simplifySloppy(new Uint32Array(w.index.array),new Float32Array(w.attributes.position.array),3,null,Math.floor(target)*3,.2);const c=compact(w,o);let f=c.toNonIndexed();f.computeVertexNormals();return mergeVertices(f,1e-4)}
function compact(g,o){const map=new Map(),A={};for(const k in g.attributes)A[k]=[];const I=[];for(const i of o){let j=map.get(i);if(j===undefined){j=map.size;map.set(i,j);for(const k in g.attributes){const a=g.attributes[k];for(let c=0;c<a.itemSize;c++)A[k].push(a.array[i*a.itemSize+c])}}I.push(j)}const h=new T.BufferGeometry();for(const k in A)h.setAttribute(k,new T.Float32BufferAttribute(A[k],g.attributes[k].itemSize));h.setIndex(I);return h}
const tess=(f,e)=>{TE=e;const g=f();TE=0;return g};
const OUT={};const put=(k,g)=>{OUT[k]=g;console.log(k,g.attributes.position.count,'v',g.index.count/3,'t')};
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),NEW={ship:()=>bake(tess(ship,1.6),0,32,false),port:()=>bake(port(),0,24),plane:()=>bake(tess(plane,1.6),0,32,false),airfield:()=>bake(airfield(),0,24),flak:()=>bake(flak(),0,24)}; // ONLY=ship,port adds or replaces just those in an existing models.bin
if(ONLY.length)for(const k of ONLY)put(k,NEW[k]());else{
{const t=bake(tess(tank,.45),0,56);put('tank',t);LO=true;put('tankL',bake(tess(tank,1.4),0,40));LO=false}
{const t=bake(tess(howitzer,.45),0,48);put('gun',t);LO=true;put('gunL',bake(tess(howitzer,1.4),0,40));LO=false}
{const{soft,hard}=soldier(REST,RIF);const m=bake(mergeGeometries([simp(soft,6200,.02).toNonIndexed(),hard]),0,48,false);put('man',m);put('manL',sloppy(m,1100))}
put('craft',bake(tess(craft,1.6),0,32));
{const w=bake(tess(bunkerWall,1.2),0,32);put('wall',w)}
for(let i=0;i<3;i++)put('block'+i,bake(tess(()=>block(i),.34),0,32));
put('plant',bake(tess(plant,1.6),0,32));put('derrick',bake(derrick(),0,16));put('mine',bake(mine(),0,16));put('dish',bake(dish(),0,20));for(const k in NEW)put(k,NEW[k]())}
// pack: int16 position, int8 normal, 4x uint8 colour+material, uint8 occlusion
const old=ONLY.length?fs.readFileSync('out/models.bin'):null;const meta=old?JSON.parse(fs.readFileSync('models.json')):{},buf=old?[old]:[];let off=old?old.length:0;const add=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;buf.push(b,Buffer.alloc(pad));const o=off;off+=b.length+pad;return o};
for(const[k,g]of Object.entries(OUT)){const n=g.attributes.position.count;let s=0;for(const v of g.attributes.position.array)s=Math.max(s,Math.abs(v));const p=new Int16Array(n*4),q=new Int8Array(n*4),c=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<3;j++){p[i*4+j]=Math.round(g.attributes.position.array[i*3+j]/s*32767);q[i*4+j]=Math.round(g.attributes.normal.array[i*3+j]*127);c[i*4+j]=Math.round(Math.sqrt(Math.min(1,g.attributes.col.array[i*4+j]))*255)}p[i*4+3]=g.attributes.col.array[i*4+3];c[i*4+3]=Math.round(Math.min(1,Math.max(0,g.attributes.ao.array[i]))*255)}
  const an=new Int16Array(g.attributes.an.array);const I=n<65536?new Uint16Array(g.index.array):new Uint32Array(g.index.array);meta[k]={s,n,i:I.length,w:I.BYTES_PER_ELEMENT,p:add(p),q:add(q),c:add(c),x:add(I),a:add(an)}}
if(!old){const pts=new Float32Array(128*4);for(let i=0;i<128;i++){const q=PATH.getPointAt(i/128),d=PATH.getTangentAt(i/128);pts.set([q.y,q.z,d.z,-d.y],i*4)}meta._={path:add(pts),plen:PATH.getLength(),bones:add(bones),rows:rows.length,clips:CL}}
fs.writeFileSync('out/models.bin',Buffer.concat(buf));fs.writeFileSync('models.json',JSON.stringify(meta));console.log('bytes',off);
