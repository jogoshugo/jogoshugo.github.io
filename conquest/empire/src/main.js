import f0 from '../textures/color.webp';
import f1 from '../textures/sun.webp';
import f2 from '../textures/ao.webp';
import f3 from '../textures/coast.webp';
import f4 from '../textures/border.webp';
import f5 from '../textures/id.png';
import f6 from '../textures/deep.webp';
import f7 from '../textures/lights.webp';
import f8 from '../textures/noise.webp';
import f9 from '../textures/height.webp';
import f10 from '../textures/puff.webp';
const FILES={'color.webp':f0,'sun.webp':f1,'ao.webp':f2,'coast.webp':f3,'border.webp':f4,'id.png':f5,'deep.webp':f6,'lights.webp':f7,'noise.webp':f8,'height.webp':f9,'puff.webp':f10};
import * as T from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import * as S from './shaders.js';
import {models} from './models.js';
import BIN from '../textures/models.bin';
import META from '../models.json';
import W from '../world.json';

const $=s=>document.querySelector(s),MOB=Math.min(innerWidth,innerHeight)<520||matchMedia('(pointer:coarse)').matches;
const NAMES={usa:'USA',cam:'Central America',col:'Colombia',per:'Peru',arg:'Argentina',gbr:'United Kingdom',ibe:'Iberia',deu:'Germany',sca:'Scandinavia',ukr:'Ukraine',bal:'Balkans',mar:'Morocco',egy:'Egypt',ngr:'Nigeria',cod:'Congo',ken:'Kenya',zaf:'South Africa',tur:'Turkey',sau:'Arabia',irn:'Iran',ind:'India',kaz:'Kazakhstan',rus:'Russia',chn:'China',tha:'Thailand',idn:'Indonesia',can:'Canada',mex:'Mexico',grl:'Greenland',bra:'Brazil',fra:'France',ita:'Italy',mdg:'Madagascar',jpn:'Japan',aus:'Australia',nzl:'New Zealand'};
const POW=[{n:'Hugo',c:'#2f9bff'},{n:'Tsar Bolo',c:'#ff3b30'},{n:'Marshal Kato',c:'#ffb01f'},{n:'Duchess Mira',c:'#a65cff'}];
const U=(i,t,a)=>({i,t,a});
const ST={egy:{o:0,cap:1,w:3,u:U(4,2,1),f:1},mar:{o:0,w:0,u:U(2,1,0)},ngr:{o:0,w:1,u:U(3,0,1),oil:1},
 tur:{o:1,cap:1,w:2,u:U(5,2,1)},irn:{o:1,w:0,u:U(3,1,0),oil:1},ukr:{o:1,w:0,u:U(2,0,0)},
 ita:{o:2,cap:1,w:2,u:U(4,1,1)},fra:{o:2,w:1,u:U(3,1,0)},ibe:{o:2,w:0,u:U(2,0,0)},
 chn:{o:3,cap:1,w:3,u:U(6,2,1)},ind:{o:3,w:0,u:U(3,0,0)},tha:{o:3,w:0,u:U(2,0,0)}};
for(const id of W.ids)ST[id]??={o:-1,w:0,u:U(1+id.charCodeAt(1)%3,0,0)};ST.sau.oil=1;
const NB={};for(const id of W.ids)NB[id]=new Set();for(const[a,b]of[...W.adj,...W.sea]){NB[a].add(b);NB[b].add(a)}
const seen=new Set(['egy','mar','ngr','cod','ken','sau','tur','ibe','ita','bal','fra','irn']);

const renderer=new T.WebGLRenderer({canvas:$('#c'),antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.36;renderer.info.autoReset=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,900);
const load=(f,o={})=>new T.TextureLoader().loadAsync(FILES[f]).then(t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=o.near?1:8;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(o.near){t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false}return t});
const msg=t=>{$('#load span').textContent=t};
const uni={uTime:{value:0},uCam:{value:new T.Vector3()},uHaze:{value:80}};
const wx=x=>x/10-80,wz=y=>y/10-41;
let hData,hW,hH,cData,coData;const ground=(x,z)=>{const u=(x+80)/160*hW-.5,v=(z+41)/82*hH-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;const q=(a,b)=>{a=Math.min(hW-1,Math.max(0,a));b=Math.min(hH-1,Math.max(0,b));const e=hData[(b*hW+a)*4]/255;return 2.5*e*e};return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g};
const pix=(t,w,h)=>{const c=document.createElement('canvas');c.width=w||t.image.width;c.height=h||t.image.height;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=!!w;x.drawImage(t.image,0,0,c.width,c.height);return x.getImageData(0,0,c.width,c.height)};
const lin=h=>new T.Color(h);

const FW=400,FH=205,fogNow=new Float32Array(FW*FH),fogGoal=new Float32Array(FW*FH),fogPx=new Uint8Array(FW*FH*4);let fogTex,idSmall,idFull,ownTex;
function fogUpdate(first){
  const vis=new Set();for(const id of W.ids)if(ST[id].o===0){vis.add(id);for(const n of NB[id]){vis.add(n);seen.add(n)}}
  const a=new Float32Array(FW*FH);for(let i=0;i<a.length;i++){const k=idSmall[i];a[i]=k>0&&k<60?(vis.has(W.ids[k-1])?1:seen.has(W.ids[k-1])?.72:0):0}
  let s=a;for(let p=0;p<3;p++){const R=4;for(const[dx,dy]of[[1,0],[0,1]]){const d=new Float32Array(s.length);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){let t=0;for(let r=-R;r<=R;r++){const X=Math.min(FW-1,Math.max(0,x+dx*r)),Y=Math.min(FH-1,Math.max(0,y+dy*r));t+=s[Y*FW+X]}d[y*FW+x]=t/(2*R+1)}s=d}}
  for(let i=0;i<s.length;i++)fogGoal[i]=Math.min(1,Math.max(0,(s[i]-.12)*1.75));if(first)fogNow.set(fogGoal);fogLive=true;}
let fogLive=false;
function fogStep(dt){if(!fogLive)return;let m=0;const k=1-Math.exp(-dt*1.6);for(let i=0;i<fogNow.length;i++){const d=fogGoal[i]-fogNow[i];if(d>m)m=d;fogNow[i]+=d*k;fogPx[i*4]=fogNow[i]*255}fogTex.needsUpdate=true;if(m<.004)fogLive=false}
function owners(){const d=ownTex.image.data;d.fill(0);W.ids.forEach((id,i)=>{const o=ST[id].o;if(o>=0){const c=lin(POW[o].c);d.set([c.r*255,c.g*255,c.b*255,255],(i+1)*4)}});ownTex.needsUpdate=true}

// ---- models, drawn as instances
let mat,shadMat,shadLite,uAll,qFade={value:1};const shScene=new T.Scene(),shCam=new T.OrthographicCamera(-1,1,1,-1,.1,120),sets={};let GEO;const dyn=[];
let _r=77;const rnd=()=>{_r=_r+0x6D2B79F5|0;let t=Math.imul(_r^_r>>>15,1|_r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function unpack(k){const m=META[k],b=BIN.buffer,o=BIN.byteOffset,g=new T.BufferGeometry();g.setAttribute('pm',new T.BufferAttribute(new Int16Array(b,o+m.p,m.n*4),4));g.setAttribute('nm',new T.BufferAttribute(new Int8Array(b,o+m.q,m.n*4),4,true));g.setAttribute('ca',new T.BufferAttribute(new Uint8Array(b,o+m.c,m.n*4),4,true));g.setIndex(new T.BufferAttribute(m.w===2?new Uint16Array(b,o+m.x,m.i):new Uint32Array(b,o+m.x,m.i),1));return g}
class Batch{constructor(g,max,shadow,name){if(name){g=unpack(name);const uS={value:META[name].s/32767};this.m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:{...uAll,uS},vertexShader:S.unitV,fragmentShader:S.unitF}),max);
    this.d=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:{uS},vertexShader:S.depthV,fragmentShader:S.depthF,side:T.DoubleSide}),max);this.d.instanceMatrix=this.m.instanceMatrix;this.d.frustumCulled=false;shScene.add(this.d)}
  else this.m=new T.InstancedMesh(g.clone(),mat,max);
  this.t=new T.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);this.m.geometry.setAttribute('tint',this.t);this.m.count=0;this.m.frustumCulled=false;scene.add(this.m);
  if(shadow){const q=new T.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);q.translate(0,0,-.5);this.s=new T.InstancedMesh(q,shadow.a?shadLite:shadMat,max);this.s.count=0;this.s.frustumCulled=false;this.s.renderOrder=1;scene.add(this.s);this.sh=shadow}}
  reset(){this.m.count=0;if(this.s)this.s.count=0}
  add(x,y,z,ry,sx,sy,sz,c){const i=this.m.count++;_m.compose(_p.set(x,y,z),_q.setFromAxisAngle(_y,ry),_s.set(sx,sy,sz));this.m.setMatrixAt(i,_m);if(c)this.t.setXYZ(i,c.r,c.g,c.b);
    if(this.s){this.s.count++;const L=this.sh.h*sy*2.6;_m.compose(_p.set(x+.02,y+.018,z+.02),_q.setFromAxisAngle(_y,SHA),_s.set(this.sh.w*Math.max(sx,sz)*1.15,1,L+this.sh.w*sz*.5));this.s.setMatrixAt(i,_m)}}
  done(){for(const m of[this.m,this.s])if(m)m.instanceMatrix.needsUpdate=true;this.t.needsUpdate=true;if(this.d)this.d.count=this.m.count}}
const _m=new T.Matrix4(),_p=new T.Vector3(),_q=new T.Quaternion(),_s=new T.Vector3(),_y=new T.Vector3(0,1,0),SHA=Math.atan2(-.6,-.8);

const SITE={};
function sites(){for(const id of W.ids){const t=W.t[id];const x=wx(t.x),z=wz(t.y),big=t.a>9000;SITE[id]={x,z,k:big?1.28:.86}}SITE.ita.z-=.0;SITE.egy.x+=0}
const STAT=['block0','block1','block2','wall','derrick','plant','flag'];
function buildStatic(){
  for(const k of STAT)sets[k].reset();
  for(const id of W.ids){const s=ST[id],p=SITE[id],c=s.o>=0?lin(POW[s.o].c):lin('#8d8a80'),k=p.k;p.y=ground(p.x,p.z);
    let r=id.charCodeAt(0)*31+id.charCodeAt(1)*7+id.charCodeAt(2);const R=()=>{r=(r*16807+11)%2147483647;return r/2147483647};R();R();
    const n=s.cap?84:s.o>=0?44:22,rad=(s.cap?.88:s.o>=0?.66:.46)*k,tw=R()*1.5;
    // streets: a slightly turned grid, tall in the middle, thinning out toward the edge
    const st=rad*2/Math.ceil(Math.sqrt(n)*1.13),ca=Math.cos(tw),sa=Math.sin(tw);
    for(let gx=-rad;gx<=rad;gx+=st)for(let gz=-rad;gz<=rad;gz+=st){const q=Math.hypot(gx,gz)/rad;if(q>1||R()<q*q*.45)continue;const jx=gx+(R()-.5)*st*.16,jz=gz+(R()-.5)*st*.16,x=p.x+jx*ca-jz*sa,z=p.z+jx*sa+jz*ca,mid=1-q;
      const tall=s.cap&&mid>.42&&R()<.55,h=(tall?.17+(mid-.4)*(.15+R()*.62):.05+R()*.07+mid*.10*R())*k,bw=st*(.52+R()*.26),bd=st*(.52+R()*.26);const g=.8+R()*.55,hu=R();const bc=new T.Color(g*(1+hu*.16),g,g*(1.08-hu*.30));
      const type=tall&&R()<.6?'block2':(h<.11*k&&R()<.65)?'block1':'block0';sets[type].add(x,ground(x,z)-.015,z,-tw+(R()<.5?0:Math.PI/2),bw,h,bd,bc)}
    if(s.w)sets.wall.add(p.x,p.y-.05,p.z,-.35,rad*.128,.038+.017*s.w*k,rad*.128,c);
    if(s.oil)for(const[a,b]of[[1.35,-.55],[1.9,-.15],[1.6,-1.1]]){const x=p.x+a*k,z=p.z+b*k;sets.derrick.add(x,ground(x,z)-.01,z,.4+a,.042*k,.042*k,.042*k,c)}
    if(s.f){const x=p.x-1.62*k,z=p.z-.25;sets.plant.add(x,ground(x,z)-.01,z,.35,.052*k,.052*k,.052*k,c)}
  }
  for(const k of STAT)sets[k].done()}
function leaves(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let a=5;const R=()=>{a=(a*16807)%2147483647;return a/2147483647};
  for(let i=0;i<900;i++){const t=R()*6.283,d=Math.sqrt(R())*104*(.78+.22*Math.sin(t*5+1)*Math.sin(t*3)),X=128+Math.cos(t)*d,Y=128+Math.sin(t)*d,v=Math.floor(60+R()*110+(128-Y)*.45+i*.03);x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(X,Y,6+R()*6,2.6+R()*2.4,R()*6.283,0,6.3);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4;return t}
function trees(){const N=MOB?9000:28000;let n=0;const tw=800,th=410;for(let g=0;g<N*45&&n<N;g++){const x=rnd()*160-80,z=rnd()*76-38,u=Math.floor((x+80)/160*tw),v=Math.floor((z+41)/82*th),i=(v*tw+u)*4;const k=idSmall[Math.floor(v/2)*FW+Math.floor(u/2)];if(!k||k>59||coData[i]<150)continue;const cl=Math.sin(x*1.7+z*.9)*Math.sin(z*2.1-x*.6)+rnd()*1.1;if(cl<.25)continue;
    const r=cData[i],G=cData[i+1],b=cData[i+2];if(G<r*1.02||G<b*1.15||r>105)continue;if(rnd()>.25+(G-r)/22)continue;const y=ground(x,z);if(y>.95)continue;const near=SITE[W.ids[k-1]];const q=near.k,dz=z-near.z;if(Math.abs(near.x-x)<2.1*q&&dz>-1.4*q&&dz<3.5*q)continue;
    const s=.075+rnd()*.07;const trop=Math.abs((z-8)/40)<.30&&rnd()<.75;sets[trop?'palm':'tree'].add(x,y-.02,z,rnd()*6,s,s*(1+rnd()*.5),s);n++}sets.tree.done();sets.palm.done()}
const ftz=(x,z)=>{const h=ground(x,z);return Math.max(h,.02)};
// a tank or gun is one vehicle; an infantry unit is a fire team
const TEAM=[[0,.0,0,.1],[-.17,-.10,1,-.2],[.16,-.13,0,.3],[-.02,-.27,2,.0]];
function slots(id,u){const p=SITE[id],k=p.k,out=[];const row=(type,n,dz,gap)=>{for(let i=0;i<n;i++)out.push([type,p.x+(i-(n-1)/2)*gap*k,p.z+(dz+(type==='tank'?Math.abs(i-(n-1)/2)*.12:0))*k,i])};const f=ST[id].w||ST[id].cap?1.55:1.05;row('gun',u.a,f+.0,1.0);row('tank',Math.min(u.t,4),f+(u.a?.95:.20),.68);row('man',Math.min(u.i,6),f+(u.a?.95:.10)+(u.t?.85:0),.50);return out}
const MOVES=[];
function drawUnits(now){const far=V.d>(MOB?13:19),K=k=>far?k+'L':k;for(const k of UNITS)sets[k].reset();
  const put=(ty,x,z,ry,c,k,seed,mv)=>{
    if(ty==='man'){TEAM.forEach(([a,b,pose,t],i)=>{const cs=Math.cos(ry),sn=Math.sin(ry),X=x+(a*cs+b*sn)*k,Z=z+(-a*sn+b*cs)*k,q=mv?(i%2?2:0):(pose+seed)%3,s=.132*k*(far?1.35:1),bob=mv?Math.abs(Math.sin(now*7+i*1.7+seed))*.008:0;sets[K('man'+q)].add(X,ftz(X,Z)+bob,Z,ry+t*(mv?.3:1),s,s,s,c)});return}
    const s=(ty==='tank'?.098:.090)*k*(far?1.18:1);sets[K(ty)].add(x,ftz(x,z)+.002,z,ty==='gun'&&mv?ry+Math.PI:ry,s,s,s,c)};
  for(const id of W.ids){const s=ST[id];if(!seen.has(id))continue;const c=s.o>=0?lin(POW[s.o].c):lin('#a39d8c'),k=SITE[id].k;for(const[ty,x,z,i]of slots(id,s.u))put(ty,x,z,(s.o===0?.55:-.55)+((i*37)%5-2)*.05,c,k,i)}
  for(const m of MOVES){const t=Math.min(1,(now-m.t0)/m.dur),e=t<.5?2*t*t:1-(2-2*t)**2/2,A=SITE[m.a],B=SITE[m.b],ang=Math.atan2(B.x-A.x,B.z-A.z);let i=0;const c=lin(POW[0].c),k=(A.k+B.k)/2;
    const list=[...Array(m.u.t).fill('tank'),...Array(m.u.i).fill('man'),...Array(m.u.a).fill('gun')];
    for(const ty of list){const lag=Math.floor(i/2)*.85,side=(i%2-.5)*.72;i++;const L=Math.hypot(B.x-A.x,B.z-A.z),d=Math.max(0,Math.min(L-1.1,e*(L+2)-lag));put(ty,A.x+Math.sin(ang)*d+Math.cos(ang)*side*k,A.z+Math.cos(ang)*d-Math.sin(ang)*side*k,ang,c,k,i,true)}}
  for(const k of UNITS)sets[k].done()}
const UNITS=['tank','tankL','gun','gunL',...[0,1,2].flatMap(i=>['man'+i,'man'+i+'L'])];
let shRT;const zU={value:1};const SUNV=new T.Vector3(-.6,.26,-.8).normalize();
function shadowPass(){const on=T.MathUtils.clamp((44-V.d)/8,0,1);zU.value=T.MathUtils.smoothstep(V.d,9,32);uAll.uShOn.value=on;qFade.value=1-on;uAll.uTm.value=T.MathUtils.smoothstep(V.d,14,42);if(!on)return;
  const h=Math.min(30,Math.max(4,V.d*.80)),r=shCam;r.left=r.bottom=-h;r.right=r.top=h;r.near=.1;r.far=h*2+70;const f=_s.set(V.x,.3,V.z-V.d*.10);r.position.copy(f).addScaledVector(SUNV,h+34);r.up.set(0,1,0);r.lookAt(f);r.updateProjectionMatrix();r.updateMatrixWorld();
  uAll.uShM.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);uAll.uShPx.value=1/shRT.width;
  renderer.setRenderTarget(shRT);renderer.clear();renderer.render(shScene,r);renderer.setRenderTarget(null)}

// ---- camera
const V={x:-2,z:3,d:62,gx:-2,gz:3,gd:46,intro:0,az:0};
const pitchOf=d=>{const t=Math.min(1,Math.max(0,(d-4)/55));return T.MathUtils.degToRad(13.5+42.5*Math.pow(t,.58))};
function place(dt){const k=1-Math.exp(-dt*(V.intro>0?.95:7));V.x+=(V.gx-V.x)*k;V.z+=(V.gz-V.z)*k;V.d+=(V.gd-V.d)*k;
  let p=pitchOf(V.d);if(V.intro>0){V.intro=Math.max(0,V.intro-dt/4.2);const e=V.intro*V.intro*(3-2*V.intro);p=p*(1-e)+.075*e;V.az=-.42*e}else V.az=0;
  const gy=Math.max(0,ground(V.x,V.z)),h=Math.sin(p)*V.d,r=Math.cos(p)*V.d;cam.position.set(V.x-Math.sin(V.az)*r,gy+h,V.z+Math.cos(V.az)*r);
  cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+.45);cam.lookAt(V.x,gy+(V.intro>0?V.intro*1.2:0),V.z);cam.updateMatrixWorld();uni.uCam.value.copy(cam.position);uni.uHaze.value=26+V.d*1.75}
const clampV=()=>{V.gd=Math.min(MOB&&innerWidth<innerHeight?150:104,Math.max(3.6,V.gd));V.gx=Math.min(72,Math.max(-72,V.gx));V.gz=Math.min(37,Math.max(-32,V.gz))};
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.12);
function pick(px,py){ray.setFromCamera({x:px/innerWidth*2-1,y:1-py/innerHeight*2},cam);const p=ray.ray.intersectPlane(plane,new T.Vector3());return p&&Math.abs(p.x)<80&&Math.abs(p.z)<41?p:null}
function idAt(px,py){let b=null,bd=30;for(const id in LAB){const l=LAB[id];if(l.on&&Math.hypot(l.sx-px,l.sy-py)<bd){b=id;bd=Math.hypot(l.sx-px,l.sy-py)}}if(b)return b;const p=pick(px,py);if(!p)return null;const k=idFull[Math.floor((p.z+41)/82*820)*1600+Math.floor((p.x+80)/160*1600)];return k&&k<60?W.ids[k-1]:null}

// ---- labels and panels
const LAB={};
function labels(){const box=$('#labels');for(const id of W.ids){const e=document.createElement('div');e.className='lab';box.append(e);LAB[id]={e}}relabel()}
const I={i:'<svg viewBox="0 0 16 16"><path d="M8 1.5a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8M3.6 14.5V10c0-2 1.600-3 4.400-3s4.400 1 4.400 3v4.500z"/></svg>',t:'<svg viewBox="0 0 16 16"><path d="M5 4h5v1h5v1.500h-5V8H5zM2 8.500h12l1 2-1.500 2.500h-11L1 10.500z"/></svg>',a:'<svg viewBox="0 0 16 16"><path d="M14.500 3 15.300 4.300 8.500 8.600A3 3 0 1 1 6 7.900zM1 12h3v1.500H1z"/></svg>'};
function relabel(){for(const id of W.ids){const s=ST[id],vis=seen.has(id),near=s.o===0||[...NB[id]].some(n=>ST[n].o===0);const c=s.o>=0?POW[s.o].c:'#b9b19f';LAB[id].vis=vis;
  LAB[id].e.style.setProperty('--c',c);LAB[id].e.innerHTML=`<b>${s.cap?'<i>★</i>':''}${NAMES[id]}</b><span>${near?['i','t','a'].filter(k=>s.u[k]).map(k=>I[k]+s.u[k]).join(''):'?'}</span>`}}
function placeLabels(){const v=_p;for(const id of W.ids){const l=LAB[id],p=SITE[id];v.set(p.x,p.y+(ST[id].cap?1.35:.75)*p.k,p.z).project(cam);const on=l.vis&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05&&V.intro<.25&&(1-v.y)/2*innerHeight>86;l.sx=(v.x+1)/2*innerWidth;l.sy=(1-v.y)/2*innerHeight;if(on!==l.on){l.on=on;l.e.style.opacity=on?1:0}if(on)l.e.style.transform=`translate(${l.sx.toFixed(1)}px,${l.sy.toFixed(1)}px) translate(-50%,-100%) scale(${Math.min(1,Math.max(.72,40/V.d+.25)).toFixed(3)})`}}
let sel=null,turn=12;const RES={gold:145,oil:6,sci:18};
const tU={uSel:{value:-1},uHov:{value:-1}};
function select(id){sel=id;tU.uSel.value=id?W.ids.indexOf(id)+1:-1;const P=$('#panel');P.classList.toggle('on',!!id);if(!id)return;const s=ST[id],mine=s.o===0;
  P.style.setProperty('--c',s.o>=0?POW[s.o].c:'#b9b19f');P.innerHTML=`<h2>${NAMES[id]}</h2><p>${s.o>=0?POW[s.o].n:'Free land'}${s.cap?' · capital':''}${s.oil?' · oil field':''}${s.w?` · walls ${s.w}`:''}</p><div class="u">${[['i','Infantry'],['t','Tanks'],['a','Artillery']].map(([k,n])=>`<div>${I[k]}<b>${mine||[...NB[id]].some(q=>ST[q].o===0)?s.u[k]:'?'}</b><small>${n}</small></div>`).join('')}</div><p class="h">${mine?(s.moved?'This army has already moved.':'Tap a neighbour to send the army.'):'Select one of your blue territories first.'}</p>`}
const now=()=>performance.now()/1000;
function tap(id){if(!id)return select(null);
  if(sel&&sel!==id&&ST[sel].o===0&&NB[sel].has(id)&&!ST[sel].moved&&!MOVES.length){const s=ST[sel],u={i:Math.max(0,s.u.i-1),t:s.u.t,a:s.u.a};
    const str=u.i*2+u.t*7+u.a*3,d=ST[id],def=d.o===0?0:Math.ceil((d.u.i*3+d.u.t*5+d.u.a*3)*(1+.25*Math.max(0,d.w-u.a)));
    if(str<=0)return toast('One unit always stays behind');s.u={i:s.u.i-u.i,t:0,a:0};if(!s.u.i){s.u.i=1;u.i=0}
    const A=SITE[sel],B=SITE[id];MOVES.push({a:sel,b:id,u,str,def,t0:now(),dur:Math.max(1.8,Math.hypot(A.x-B.x,A.z-B.z)*.32)});relabel();V.gx=(A.x+B.x)/2;V.gz=(A.z+B.z)/2+1;V.gd=Math.min(V.gd,24);clampV();select(null);return}
  select(id)}
function arrive(m){const d=ST[m.b];if(d.o===0){for(const k in m.u)d.u[k]+=m.u[k];d.moved=1}
  else if(m.str>m.def){let dmg=m.def;const u={...m.u};for(const[k,v]of[['i',2],['a',3],['t',7]])while(u[k]&&dmg>=v){u[k]--;dmg-=v}if(!u.i&&!u.t&&!u.a)u.i=1;Object.assign(d,{o:0,cap:0,u,moved:1,w:d.w});toast(NAMES[m.b]+' is yours')}
  else{let dmg=m.str;for(const[k,v]of[['i',3],['a',3],['t',5]])while(d.u[k]&&dmg>=v&&d.u.i+d.u.t+d.u.a>1){d.u[k]--;dmg-=v}toast('The attack on '+NAMES[m.b]+' failed')}
  boom.at=now();boom.p.set(SITE[m.b].x,SITE[m.b].y+.5,SITE[m.b].z);owners();fogUpdate();buildStatic();relabel()}
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
const hud=()=>{$('#gold').textContent=RES.gold;$('#oil').textContent=RES.oil;$('#sci').textContent=RES.sci;$('#turn b').textContent=turn};
const boom={at:-9,p:new T.Vector3()};
function endTurn(){if(MOVES.length)return;turn++;const n=W.ids.filter(i=>ST[i].o===0);RES.gold+=n.length*2+15;RES.oil+=n.filter(i=>ST[i].oil).length;RES.sci+=4;for(const i of n){ST[i].moved=0;ST[i].u.i++}hud();relabel();select(null);toast('Turn '+turn)}

const Final={uniforms:{tDiffuse:{value:null},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;vec2 q=u-.5;c*=1.-dot(q,q)*.34;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.20);c=mix(c,c*vec3(.93,1.,1.10),smoothstep(.35,0.,l));c+=(fract(sin(dot(u*vec2(1920.,1080.)+t,vec2(12.98,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`};
(async()=>{
  try{
  const [tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH,tPf]=await Promise.all([load('color.webp'),load('sun.webp'),load('ao.webp'),load('coast.webp'),load('border.webp'),load('id.png',{near:1}),load('deep.webp'),load('lights.webp'),load('noise.webp',{rep:1}),load('height.webp'),load('puff.webp',{rep:1})]);
  const hp=pix(tH);hData=hp.data;hW=hp.width;hH=hp.height;cData=pix(tC,800,410).data;coData=pix(tCo,800,410).data;
  const f=pix(tI),half=(w,h)=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+x]=f.data[(Math.floor((y+.5)*f.height/h)*f.width+Math.floor((x+.5)*f.width/w))*4];return o};idSmall=half(FW,FH);idFull=half(1600,820);
  // keep the ids that spilled into the sea out of the fog mask, so only land counts
  fogTex=new T.DataTexture(fogPx,FW,FH);fogTex.flipY=true;fogTex.minFilter=fogTex.magFilter=T.LinearFilter;
  ownTex=new T.DataTexture(new Uint8Array(64*4),64,1);owners();
  const tex={tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH,tPf};shRT=new T.WebGLRenderTarget(MOB?1536:2560,MOB?1536:2560,{depthTexture:new T.DepthTexture(MOB?1536:2560,MOB?1536:2560,T.UnsignedIntType)});const shU={tSh:{value:shRT.depthTexture},uShM:{value:new T.Matrix4()},uShOn:{value:1},uShPx:{value:1/2048}};uAll={...uni,...shU,tN:{value:tN},uTm:{value:0}};const u={...uni,...tU,...shU,uZoom:zU,tLf:{value:leaves()},tO:{value:ownTex},tF:{value:fogTex}};for(const k in tex)u[k]={value:tex[k]};
  const sm=(v,fr,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:fr,...o});
  const g=new T.PlaneGeometry(160,82,MOB?500:1000,MOB?256:512);g.rotateX(-Math.PI/2);const ter=new T.Mesh(g,sm(S.terrainV,S.terrainF));ter.frustumCulled=false;scene.add(ter);
  { // open sea around the map
    const ps=[];const add=(x0,x1,z0,z1)=>{const q=new T.PlaneGeometry(x1-x0,z1-z0);q.rotateX(-Math.PI/2);q.translate((x0+x1)/2,0,(z0+z1)/2);const uv=q.attributes.uv,p=q.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/160+.5,.5-p.getZ(i)/82);const m=new T.Mesh(q,sm('varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',S.terrainF));m.frustumCulled=false;scene.add(m)};
    add(-500,500,-500,-41);add(-500,500,41,300);add(-500,-80,-41,41);add(80,500,-41,41)}
  const sky=new T.Mesh(new T.SphereGeometry(400,32,20),sm(S.skyV,S.skyF,{side:T.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
  mat=sm(S.modelV,S.modelF,{side:T.DoubleSide});shadMat=new T.ShaderMaterial({vertexShader:S.shadV,fragmentShader:S.shadF,uniforms:{uA:{value:.62},uQ:qFade},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  shadLite=shadMat.clone();shadLite.uniforms={uA:{value:.34},uQ:{value:1}};GEO=models();const mk=(k,n,s)=>sets[k]=new Batch(GEO[k],n,s);
  const mu=(k,n,s)=>sets[k]=new Batch(null,n,s,k);
  mu('block0',2200,{w:1,h:.9});mu('block1',1400,{w:1,h:.8});mu('block2',300,{w:.9,h:.9});mu('wall',40);mu('derrick',20,{w:1.6,h:14});mu('plant',8,{w:9,h:5});for(const k of UNITS)mu(k,k.startsWith('man')?420:90,k.startsWith('tank')?{w:3.6,h:2.3}:k.startsWith('gun')?{w:2.4,h:2.4}:{w:.6,h:1.6});
  mk('flag',40);mk('tree',30000,{w:.6,h:.8,a:1});mk('palm',30000,{w:.6,h:.7,a:1});
  msg('Raising the clouds');sites();fogUpdate(true);for(let i=0;i<fogNow.length;i++)fogPx[i*4]=fogNow[i]*255;fogTex.needsUpdate=true;buildStatic();trees();labels();hud();
  const layers=MOB?7:14;for(let i=0;i<layers;i++){const k=i/(layers-1),q=new T.PlaneGeometry(420,300);q.rotateX(-Math.PI/2);const m=new T.Mesh(q,sm(S.cloudV,S.cloudF,{transparent:true,depthWrite:false,side:T.DoubleSide}));m.material.uniforms={...u,uK:{value:k},uOp:{value:MOB?1:.8}};m.position.y=2.1+k*1.5;m.renderOrder=5+i;m.frustumCulled=false;scene.add(m);dyn.push(m)}
  const bm=new T.Sprite(new T.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff3d0');r.addColorStop(.25,'#ffb054');r.addColorStop(1,'#ff500000');x.fillStyle=r;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})(),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));bm.renderOrder=30;scene.add(bm);
  let pr=Math.min(devicePixelRatio||1,MOB?1.5:1.75);const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:MOB?2:4});const comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(256,256),.30,.6,1.0);comp.addPass(bloom);comp.addPass(new OutputPass());const fin=new ShaderPass(Final);comp.addPass(fin);
  const size=()=>{const w=innerWidth,h=innerHeight;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?46:34;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
  // input
  const ptr=new Map();let drag=null,pinch=0;const cv=$('#c');
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)drag={x:e.clientX,y:e.clientY,p:pick(e.clientX,e.clientY),m:0};else{drag=null;const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}V.intro=Math.min(V.intro,.001)});
  cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId)){const id=idAt(e.clientX,e.clientY);tU.uHov.value=id&&seen.has(id)?W.ids.indexOf(id)+1:-1;cv.style.cursor=id&&seen.has(id)?'pointer':'grab';return}const o=ptr.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&d){V.gd*=pinch/d;clampV()}pinch=d;return}
    if(!drag)return;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>7){const s=V.d*Math.tan(T.MathUtils.degToRad(cam.fov/2))*2/innerHeight;V.gx-=dx*s;V.gz-=dy*s/Math.sin(pitchOf(V.d));clampV();V.x+=(V.gx-V.x)*.6;V.z+=(V.gz-V.z)*.6}});
  const up=e=>{const d=drag;ptr.delete(e.pointerId);if(d&&d.m<=7&&e.type==='pointerup'){const id=idAt(e.clientX,e.clientY);tap(id&&seen.has(id)?id:null)}if(!ptr.size)drag=null;pinch=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();V.intro=Math.min(V.intro,.001);const z=Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004);const p=pick(e.clientX,e.clientY);if(p&&z<1){V.gx+=(p.x-V.gx)*(1-z);V.gz+=(p.z-V.gz)*(1-z)}V.gd*=z;clampV()},{passive:false});
  addEventListener('keydown',e=>{const s=V.gd*.08;({ArrowLeft:()=>V.gx-=s,ArrowRight:()=>V.gx+=s,ArrowUp:()=>V.gz-=s,ArrowDown:()=>V.gz+=s,'+':()=>V.gd*=.85,'=':()=>V.gd*=.85,'-':()=>V.gd*=1.18,Enter:endTurn,Escape:()=>select(null)})[e.key]?.();clampV()});
  $('#end').onclick=endTurn;$('#zi').onclick=()=>{V.gd*=.72;clampV()};$('#zo').onclick=()=>{V.gd*=1.38;clampV()};
  let last=now(),slow=0,frames=0;const draw=(t,dt)=>{uni.uTime.value=t;place(dt);fogStep(dt);for(const m of[...MOVES])if(t-m.t0>=m.dur){MOVES.splice(MOVES.indexOf(m),1);arrive(m)}drawUnits(t);const b=t-boom.at;bm.visible=b<.9;if(bm.visible){bm.position.copy(boom.p);bm.scale.setScalar(1+b*5);bm.material.opacity=(1-b/.9)**2}for(const m of dyn)m.visible=V.d>9;fin.uniforms.t.value=t%7;renderer.info.reset();shadowPass();comp.render();placeLabels()};
  const loop=()=>{const t=now(),dt=Math.min(.1,t-last);last=t;draw(t,dt);if(++frames>30&&document.visibilityState==='visible'){slow=slow*.95+dt*.05;if(slow>.034&&pr>.7){pr*=.82;size();slow=.016;frames=0}}if(!window.__stop)requestAnimationFrame(loop)};
  V.x=-26;V.z=6;V.d=26;V.gx=SITE.egy.x-3;V.gz=SITE.egy.z-1;V.gd=innerWidth<innerHeight?38:29;V.intro=1;
  window.__e={V,ST,SITE,tap,select,draw,endTurn,renderer,MOVES,LAB,seen,setPr:x=>{pr=x;size()}};
  draw(now(),.001);$('#load').classList.add('off');document.body.classList.add('ready');last=now();if(!window.__stop)requestAnimationFrame(loop);window.__ready=true;
  }catch(e){console.error(e);$('#load').innerHTML='<b>Empire</b><span>This device could not start the 3D view.<br>'+String(e.message||e).replace(/</g,'&lt;')+'</span>'}
})();
