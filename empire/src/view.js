// Everything you see: the world, cities, armies, battles, camera and touch. It knows no rules: main.js tells it how things stand (sync) and what happened (play).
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
import {ART,loadArt,artStep} from './art.js';
import {models} from './models.js';
import BIN from '../textures/models.bin';
import META from '../models.json';
import {sfx,mute} from './sound.js';
import W from '../world.json';
import {NB} from './rules.js';
import {filming} from './intro.js';

const $=s=>document.querySelector(s),MOB=Math.min(innerWidth,innerHeight)<520||matchMedia('(pointer:coarse)').matches;
export const ST={};for(const id of W.ids)ST[id]={o:-1,cap:0,w:0,f:0,port:0,wr:0,air:0,flak:0,fl:0,site:null,lv:0,u:{i:0,t:0,a:0,s:0}};
let POW=[],ME=0,vis=new Set(),seen=new Set(),ships=[];
// what the page wants to hear about
export const on={tap(){},drop(){},grab(){return false},ready(){},done(){}};
export let L=(en,pt)=>en;export const setL=f=>L=f;
const $E='#skip';
const renderer=new T.WebGLRenderer({canvas:$('#c'),antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.36;renderer.info.autoReset=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,900);
const load=(f,o={})=>new T.TextureLoader().loadAsync(FILES[f]).then(t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=o.near?1:8;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(o.near){t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false}return t});
const msg=t=>{$('#load span').textContent=t};
const uni={uTime:{value:0},uCam:{value:new T.Vector3()},uHaze:{value:80},uDusk:{value:0}};
// the day goes by with the rounds: five of afternoon, five towards sunset and back
let dusk=0;export const setRound=(n,now)=>{dusk=Math.pow(.5-.5*Math.cos((n-1)/10*2*Math.PI),1.4);if(now)uni.uDusk.value=dusk};
const wx=x=>x/10-80,wz=y=>y/10-41;
let hData,hW,hH,cData,coData;const ground=(x,z)=>{const u=(x+80)/160*hW-.5,v=(z+41)/82*hH-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;const q=(a,b)=>{a=Math.min(hW-1,Math.max(0,a));b=Math.min(hH-1,Math.max(0,b));const e=hData[b*hW+a];return 2.5*e*e};return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g};
// the height picture has only 256 steps and single-pixel peaks, which gave knife-edged mountains up close: blur the land, keep the sea flat
function soften(d){const N=hW*hH,land=new Float32Array(N);let h=new Float32Array(N);for(let i=0;i<N;i++){h[i]=d[i*4]/255;land[i]=h[i]>.004?1:0}
  const blur=(s,R)=>{for(const[n,m,a,b]of[[hW,hH,1,hW],[hH,hW,hW,1]]){const o=new Float32Array(N);for(let j=0;j<m;j++){let t=0;const at=i=>s[j*b+Math.min(n-1,Math.max(0,i))*a];for(let i=-R;i<=R;i++)t+=at(i);for(let i=0;i<n;i++){o[j*b+i*a]=t/(2*R+1);t+=at(i+R+1)-at(i-R)}}s=o}return s};
  let b=blur(blur(blur(h,2),2),1),l=blur(blur(land,2),1);hData=new Float32Array(N);const half=new Uint16Array(N);for(let i=0;i<N;i++){const q=Math.min(1,Math.max(0,(l[i]-.42)/.45));hData[i]=(b[i]*.86+h[i]*.14*land[i])*q*q*(3-2*q);half[i]=T.DataUtils.toHalfFloat(hData[i])}
  const t=new T.DataTexture(half,hW,hH,T.RedFormat,T.HalfFloatType);t.flipY=true;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
const pix=(t,w,h)=>{const c=document.createElement('canvas');c.width=w||t.image.width;c.height=h||t.image.height;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=!!w;x.drawImage(t.image,0,0,c.width,c.height);return x.getImageData(0,0,c.width,c.height)};
const lin=h=>new T.Color(h);

const FW=400,FH=205,fogNow=new Float32Array(FW*FH),fogGoal=new Float32Array(FW*FH),fogPx=new Uint8Array(FW*FH*4);let fogTex,idSmall,idFull,ownTex;
function fogUpdate(first){
    const a=new Float32Array(FW*FH);for(let i=0;i<a.length;i++){const k=idSmall[i];a[i]=k>0&&k<60?(vis.has(W.ids[k-1])?1:seen.has(W.ids[k-1])?.72:0):0}
  let s=a;for(let p=0;p<3;p++){const R=4;for(const[dx,dy]of[[1,0],[0,1]]){const d=new Float32Array(s.length);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){let t=0;for(let r=-R;r<=R;r++){const X=Math.min(FW-1,Math.max(0,x+dx*r)),Y=Math.min(FH-1,Math.max(0,y+dy*r));t+=s[Y*FW+X]}d[y*FW+x]=t/(2*R+1)}s=d}}
  for(let i=0;i<s.length;i++)fogGoal[i]=Math.min(1,Math.max(0,(s[i]-.12)*1.75));if(first)fogNow.set(fogGoal);fogLive=true;if(first==='now'){for(let i=0;i<fogNow.length;i++)fogPx[i*4]=fogNow[i]*255;fogTex.needsUpdate=true}}
let fogLive=false;
function fogStep(dt){if(!fogLive)return;let m=0;const k=1-Math.exp(-dt*1.6);for(let i=0;i<fogNow.length;i++){const d=fogGoal[i]-fogNow[i];if(d>m)m=d;fogNow[i]+=d*k;fogPx[i*4]=fogNow[i]*255}fogTex.needsUpdate=true;if(m<.004)fogLive=false}
function owners(){const d=ownTex.image.data;d.fill(0);W.ids.forEach((id,i)=>{const o=ST[id].o;if(o>=0){const c=lin(POW[o].c);d.set([c.r,c.g,c.b,1],(i+1)*4)}const q=SITE[id];if(q)d.set([q.x,q.z,q.k,ST[id].cap?.88:o>=0?.66:.46],(65+i)*4)});ownTex.needsUpdate=true}

// ---- models, drawn as instances
let mat,shadMat,shadLite,uAll,qFade={value:1};const shScene=new T.Scene(),shCam=new T.OrthographicCamera(-1,1,1,-1,.1,120),sets={};let GEO;const dyn=[];
let _r=77;const rnd=()=>{_r=_r+0x6D2B79F5|0;let t=Math.imul(_r^_r>>>15,1|_r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function unpack(k){const m=META[k],b=BIN.buffer,o=BIN.byteOffset,g=new T.BufferGeometry();g.setAttribute('pm',new T.BufferAttribute(new Int16Array(b,o+m.p,m.n*4),4));g.setAttribute('nm',new T.BufferAttribute(new Int8Array(b,o+m.q,m.n*4),4,true));g.setAttribute('ca',new T.BufferAttribute(new Uint8Array(b,o+m.c,m.n*4),4,true));g.setAttribute('an',new T.BufferAttribute(new Int16Array(b,o+m.a,m.n*4),4));g.setIndex(new T.BufferAttribute(m.w===2?new Uint16Array(b,o+m.x,m.i):new Uint32Array(b,o+m.x,m.i),1));return g}
class Batch{constructor(g,max,shadow,name){if(name){g=unpack(name);const veh=/^(tank|gun)/.test(name),man=/^man/.test(name),defines=veh?{VEH:1,PITCH:(META._.plen/44).toFixed(5)}:man?{MAN:1}:{};const uS={value:META[name].s/32767},ex=veh?{tPa:uAll.tPa,uPl:{value:META._.plen},uTz:{value:0},uRc:{value:name.startsWith('tank')?new T.Vector3(0,0,-.55):new T.Vector3(0,-.50,-.72)}}:{};if(veh||man){this.ia=new T.InstancedBufferAttribute(new Float32Array(max*4),4);g.setAttribute('ia',this.ia)}this.m=new T.InstancedMesh(g,new T.ShaderMaterial({defines,uniforms:{...uAll,...ex,uS},vertexShader:S.unitV,fragmentShader:S.unitF}),max);
    this.d=new T.InstancedMesh(g,new T.ShaderMaterial({defines,uniforms:{tBn:uAll.tBn,...ex,uS},vertexShader:S.depthV,fragmentShader:S.depthF,side:T.DoubleSide}),max);this.d.instanceMatrix=this.m.instanceMatrix;this.d.frustumCulled=false;shScene.add(this.d)}
  else this.m=new T.InstancedMesh(g.clone(),mat,max);
  this.t=new T.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);this.m.geometry.setAttribute('tint',this.t);this.m.count=0;this.m.frustumCulled=false;scene.add(this.m);
  if(shadow){const q=new T.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);q.translate(0,0,-.5);this.s=new T.InstancedMesh(q,shadow.a?shadLite:shadMat,max);this.s.count=0;this.s.frustumCulled=false;this.s.renderOrder=1;scene.add(this.s);this.sh=shadow}}
  reset(){this.m.count=0;if(this.s)this.s.count=0}
  add(x,y,z,ry,sx,sy,sz,c,a,q){const i=this.m.count++;if(i>=this.t.count){this.m.count--;return}if(a)this.ia.setXYZW(i,a[0],a[1],a[2],a[3]);_m.compose(_p.set(x,y,z),q||_q.setFromAxisAngle(_y,ry),_s.set(sx,sy,sz));this.m.setMatrixAt(i,_m);if(c)this.t.setXYZ(i,c.r,c.g,c.b);
    if(this.s){this.s.count++;const L=this.sh.h*sy*2.6;_m.compose(_p.set(x+.02,y+.018,z+.02),_q.setFromAxisAngle(_y,SHA),_s.set(this.sh.w*Math.max(sx,sz)*1.15,1,L+this.sh.w*sz*.5));this.s.setMatrixAt(i,_m)}}
  done(){for(const m of[this.m,this.s])if(m)m.instanceMatrix.needsUpdate=true;this.t.needsUpdate=true;if(this.ia)this.ia.needsUpdate=true;if(this.d)this.d.count=this.m.count}}
const _m=new T.Matrix4(),_p=new T.Vector3(),_q=new T.Quaternion(),_s=new T.Vector3(),_y=new T.Vector3(0,1,0),SHA=Math.atan2(-.6,-.8);

const SITE={};
function sites(){for(const id of W.ids){const t=W.t[id];const x=wx(t.x),z=wz(t.y),big=t.a>9000;SITE[id]={x,z,k:big?1.28:.86}}SITE.ita.z-=.0;SITE.egy.x+=0}
// each city's ground: the side where its army parades, and dry places around it for mines, factories and so on
const idxAt=(x,z)=>{const k=idFull[Math.floor((z+41)/82*820)*1600+Math.floor((x+80)/160*1600)];return k&&k<60?k-1:-1};
// where a city meets the sea: the quay stands on the shore and warships lie in front of it
function harbour(id,n){const p=SITE[id];let b=null;const same=(x,z)=>idxAt(x,z)===n;for(let i=0;i<72;i++){const a=i/72*6.2832,s=Math.sin(a),c=Math.cos(a);for(let d=1.1*p.k;d<13;d+=.12){const x=p.x+s*d,z=p.z+c*d;if(Math.abs(x)>79||Math.abs(z)>40)break;if(!wet(x,z))continue;
    // open water, not a lake or a creek
    let open=0;for(let q=0;q<9;q++){const e=a+(q-4)*.22;for(const m of[.7,1.5,2.6])open+=wet(x+Math.sin(e)*m,z+Math.cos(e)*m)?1:0}
    const land=same(x-s*.25,z-c*.25)?0:4,cost=d+(27-open)*.42+land-c*.5;if(!b||cost<b.cost)b={x:x-s*.12*p.k,z:z-c*.12*p.k,a,cost};break}}
  p.har=b||{x:p.x,z:p.z+2,a:0}}
function lots(){W.ids.forEach((id,n)=>{harbour(id,n);const p=SITE[id];p.y=ground(p.x,p.z);const dry=(a,d,m=0)=>{const x=p.x+(Math.sin(a)*d+Math.cos(a)*m)*p.k,z=p.z+(Math.cos(a)*d-Math.sin(a)*m)*p.k;return inland(x,z)&&idxAt(x,z)===n?1-Math.min(.6,Math.abs(ground(x,z)-p.y)*.5):0};
  let b=-1;for(let i=0;i<24;i++){const a=i/24*6.2832;let s=0;for(const d of[1.3,1.9,2.6,3.3])for(const m of[-1,0,1])s+=dry(a,d,m);s+=Math.cos(a)*1.1;if(s>b){b=s;p.dir=a}}
  const used=[p.dir];p.lot=[1.55,1.62,1.7,1.4,1.4,1.4].map(d=>{let q=null,t=-9;for(let i=0;i<30;i++)for(const e of[d,d*.8,d*1.25]){const a=i/30*6.2832,near=Math.min(...used.map(u=>Math.abs(((a-u)%6.2832+9.4248)%6.2832-3.1416)));let s=dry(a,e)+dry(a,e,.45)+dry(a,e,-.45)+Math.min(near,1.1)*1.6-Math.cos(a)*-.15-(e===d?0:.1);if(s>t){t=s;q=[a,e]}}used.push(q[0]);return{x:p.x+Math.sin(q[0])*q[1]*p.k,z:p.z+Math.cos(q[0])*q[1]*p.k}})})}
const STAT=['flak','airfield','port','block0','block1','block2','wall','derrick','plant','mine','dish'];
function buildStatic(){
  for(const k of STAT)sets[k].reset();
  for(const id of W.ids){const s=ST[id],p=SITE[id],c=s.o>=0?lin(POW[s.o].c):lin('#8d8a80'),k=p.k;p.y=ground(p.x,p.z);
    let r=id.charCodeAt(0)*31+id.charCodeAt(1)*7+id.charCodeAt(2);const R=()=>{r=(r*16807+11)%2147483647;return r/2147483647};R();R();
    const n=(s.cap?76:s.o>=0?36:20)+Math.min(9,s.lv)*4,rad=(s.cap?.88:s.o>=0?.66:.46)*k,tw=R()*1.5;
    // streets: a slightly turned grid, tall in the middle, thinning out toward the edge
    const st=rad*2/Math.ceil(Math.sqrt(n)*1.13),ca=Math.cos(tw),sa=Math.sin(tw);
    for(let gx=-rad;gx<=rad;gx+=st)for(let gz=-rad;gz<=rad;gz+=st){const q=Math.hypot(gx,gz)/rad;if(q>1||R()<q*q*.45)continue;const jx=gx+(R()-.5)*st*.16,jz=gz+(R()-.5)*st*.16,x=p.x+jx*ca-jz*sa,z=p.z+jx*sa+jz*ca,mid=1-q;
      const tall=s.cap&&mid>.42&&R()<.55,h=(tall?.17+(mid-.4)*(.15+R()*.62):.05+R()*.07+mid*.10*R())*k,bw=st*(.52+R()*.26),bd=st*(.52+R()*.26);const g=.8+R()*.55,hu=R();const pa=[[1.12,1.06,.96],[1.12,1.06,.96],[1.20,.98,.66],[1.18,.80,.62],[1.22,1.10,.78],[.92,.96,1.02]][Math.floor(hu*5.99)],bc=new T.Color(g*pa[0],g*pa[1],g*pa[2]);
      const type=tall&&R()<.6?'block2':(h<.125*k&&R()<.85)?'block1':'block0';sets[type].add(x,ground(x,z)-.015,z,-tw+(R()<.5?0:Math.PI/2),bw,h,bd,bc)}
    // farms and suburbs outside the town
    if(!s.w)for(let i=0;i<(s.cap?16:s.o>=0?11:7);i++){const a=R()*6.2832,d=rad*(1.12+R()*R()*1.9),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,w=st*(.42+R()*.2),g=.9+R()*.4;if(inland(x,z)&&p.lot.every(l=>Math.hypot(l.x-x,l.z-z)>.34*k)&&(!p.har||Math.hypot(p.har.x-x,p.har.z-z)>.5*k))sets.block1.add(x,ground(x,z)-.015,z,a,w,(.045+R()*.03)*k,w*1.25,new T.Color(g*1.15,g*1.02,g*.82))}
    if(s.w)sets.wall.add(p.x,p.y-.05,p.z,-.35,rad*.128,.038+.017*s.w*k,rad*.128,c);
    const[l0,l1]=p.lot;if(s.site==='oil')for(const[a,b]of[[-.28,.12],[.30,.22],[.02,-.36]]){const x=l0.x+a*k,z=l0.z+b*k;sets.derrick.add(x,ground(x,z)-.01,z,.4+a,.042*k,.042*k,.042*k,c)}
    if(s.site==='mine'){const{x,z}=l0;sets.mine.add(x,ground(x,z)-.01,z,.6,.050*k,.050*k,.050*k,c)}
    if(s.site==='lab'){const{x,z}=l0;sets.dish.add(x,ground(x,z)-.01,z,-.5,.052*k,.052*k,.052*k,c)}
    if(s.port){const{x,z,a}=p.har,q=.052*k*(.9+s.port*.12);sets.port.add(x,Math.max(.035,Math.min(.12,ground(x,z))),z,a,q,q,q,c)}
    for(let i=0;i<s.flak;i++){const f=p.lot[3+i],q=.05*k;sets.flak.add(f.x,ground(f.x,f.z)-.005,f.z,Math.atan2(f.x-p.x,f.z-p.z),q,q,q,c)}
    if(s.air){const q=.042*k*(.9+s.air*.08),f=p.lot[2];sets.airfield.add(f.x,ground(f.x,f.z),f.z,AIRA,q,q,q,c)}
    if(s.f){const{x,z}=l1;sets.plant.add(x,ground(x,z)-.01,z,.35,.052*k,.052*k,.052*k,c)}
  }
  for(const k of STAT)sets[k].done()}
function leaves(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let a=5;const R=()=>{a=(a*16807)%2147483647;return a/2147483647};
  for(let i=0;i<900;i++){const t=R()*6.283,d=Math.sqrt(R())*104*(.78+.22*Math.sin(t*5+1)*Math.sin(t*3)),X=128+Math.cos(t)*d,Y=128+Math.sin(t)*d,v=Math.floor(60+R()*110+(128-Y)*.45+i*.03);x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(X,Y,6+R()*6,2.6+R()*2.4,R()*6.283,0,6.3);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4;return t}
function trees(){const N=MOB?9000:28000;let n=0;const tw=800,th=410;for(let g=0;g<N*45&&n<N;g++){const x=rnd()*160-80,z=rnd()*76-38,u=Math.floor((x+80)/160*tw),v=Math.floor((z+41)/82*th),i=(v*tw+u)*4;const k=idSmall[Math.floor(v/2)*FW+Math.floor(u/2)];if(!k||k>59||coData[i]<150)continue;const cl=Math.sin(x*1.7+z*.9)*Math.sin(z*2.1-x*.6)+rnd()*1.1;if(cl<.25)continue;
    const r=cData[i],G=cData[i+1],b=cData[i+2];if(G<r*1.02||G<b*1.15||r>105)continue;if(rnd()>.25+(G-r)/22)continue;const y=ground(x,z);if(y>.95)continue;const near=SITE[W.ids[k-1]];const q=near.k,dz=z-near.z;if(Math.abs(near.x-x)<2.1*q&&dz>-1.4*q&&dz<3.5*q)continue;
    const s=.075+rnd()*.07;const trop=Math.abs((z-8)/40)<.30&&rnd()<.75;sets[trop?'palm':'tree'].add(x,y-.02,z,rnd()*6,s,s*(1+rnd()*.5),s);n++}sets.tree.done();sets.palm.done()}
const ftz=(x,z)=>{const h=ground(x,z);return Math.max(h,.02)};
const AIRA=.5;
const UNITS=['plane','tank','tankL','gun','gunL','man','manL','craft','ship'];
const TEAM=[[0,.0,.1],[-.17,-.10,-.2],[.16,-.13,.3],[-.02,-.27,.0]];
const CL=META._.clips,H=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
function animTex(){const B=new Float32Array(BIN.buffer.slice(BIN.byteOffset+META._.bones,BIN.byteOffset+META._.bones+META._.rows*14*48)),t=new T.DataTexture(B,42,META._.rows,T.RGBAFormat,T.FloatType);t.needsUpdate=true;
  const q=new Float32Array(BIN.buffer.slice(BIN.byteOffset+META._.path,BIN.byteOffset+META._.path+2048)),p=new T.DataTexture(q,128,1,T.RGBAFormat,T.FloatType);p.needsUpdate=true;return{tBn:{value:t},tPa:{value:p}}}
// frame pair for a clip at time t (0..1 per loop); falls stay on their last frame
const _a=[0,0,0,0];
function clip(name,t){const[o,n]=CL[name];if(name[0]==='f'&&name[1]==='a'){const f=Math.min(1,Math.max(0,t))*(n-1),i=Math.floor(f);_a[0]=o+i;_a[1]=o+Math.min(n-1,i+1);_a[2]=f-i}else{const f=(t-Math.floor(t))*n,i=Math.floor(f)%n;_a[0]=o+i;_a[1]=o+(i+1)%n;_a[2]=f-Math.floor(f)}_a[3]=0;return _a}
// water under a point?
const wet=(x,z)=>{const i=Math.floor((x+80)/160*800),j=Math.floor((z+41)/82*410);return !(coData[(Math.min(409,Math.max(0,j))*800+Math.min(799,Math.max(0,i)))*4]>126)};
function slots(id,u){const p=SITE[id],k=p.k,out=[];const row=(type,n,dz,gap)=>{for(let i=0;i<n;i++)out.push([type,p.x+(i-(n-1)/2)*gap*k,p.z+(dz+(type==='tank'?Math.abs(i-(n-1)/2)*.12:0))*k,i])};const f=ST[id].w||ST[id].cap?1.55:1.05;row('gun',Math.min(u.a,4),f+.0,1.0);row('tank',Math.min(u.t,4),f+(u.a?.95:.20),.68);row('man',Math.min(u.i,6),f+(u.a?.95:.10)+(u.t?.85:0),.50);for(let i=0;i<Math.min(u.s||0,3);i++)out.push(['scout',p.x+(1.35+i*.3)*k,p.z+(.55+i*.22)*k,i]);const cs=Math.cos(p.dir),sn=Math.sin(p.dir);for(const o of out){let x=o[1]-p.x,z=o[2]-p.z;[x,z]=[x*cs+z*sn,-x*sn+z*cs];for(let n=0;n<14&&!inland(p.x+x,p.z+z)&&Math.hypot(x,z)>.95*k;n++){x*=.92;z*=.92}o[1]=p.x+x;o[2]=p.z+z}return out}
const face=(id,i)=>(ST[id].o===ME?.55:-.55)+((i*37)%5-2)*.05;
// one drawn thing: a vehicle or a single soldier
function actors(id,u,side,c){const k=SITE[id].k,L=[];for(const[ty,x,z,i]of slots(id,u)){const ry=face(id,i);const base={side,c,k,ty:ty==='scout'?'man':ty,kind:ty,unit:ty+i,ry,alive:1,dist:0,tur:0,rec:0,burn:0,cl:'idle',ct:H(i+x),v:0,sink:0,shot:0};
    if(ty==='man')TEAM.forEach(([a,b,t],j)=>{const cs=Math.cos(ry),sn=Math.sin(ry);L.push({...base,j,seed:i*4+j,x:x+(a*cs+b*sn)*k,z:z+(-a*sn+b*cs)*k,ry:ry+t,ct:H(i*4+j+x),of:[a,b]})});else L.push({...base,j:0,seed:i+(ty==='scout'?50:0),x,z,of:[0,0]})}return L}
const _n=new T.Vector3(),_f=new T.Vector3(),_rt=new T.Vector3(),_b=new T.Matrix4(),_qq=new T.Quaternion();
function lie(o,ry,w,l,dt){ // sit a vehicle on the slope, on springs: it dips and rocks instead of snapping to the ground
  const sx=Math.sin(ry),cz=Math.cos(ry),x=o.x,z=o.z,g=(a,b)=>ftz(x+sx*a+cz*b,z+cz*a-sx*b),f=g(l,0),b=g(-l,0),L=g(0,w),R=g(0,-w),c=ftz(x,z);
  let y=Math.max((f+b)/2,c-.012),pi=o.boat?0:Math.max(-.55,Math.min(.55,Math.atan2(f-b,2*l))),ro=o.boat?0:Math.max(-.4,Math.min(.4,Math.atan2(L-R,2*w)));if(o.boat)y=.02+.165*o.k+Math.sin(tNow.v*2+o.seed)*.004;
  if(o.act){if(o.sy===undefined){o.sy=y;o.sp=pi;o.sr=ro;o.kp=o.kv=o.lv=0}
    if(dt>0){const q=1-Math.exp(-dt*7);o.sy+=(y-o.sy)*(1-Math.exp(-dt*(y>o.sy?18:13)));o.sp+=(pi-o.sp)*q;o.sr+=(ro-o.sr)*q;
      // nose lifts when it pulls away, dips when it brakes, rocks back when the gun fires
      const ac=Math.max(-3,Math.min(3,(o.v-o.lv)/dt));o.lv=o.v;const n=Math.max(1,Math.ceil(dt/.016)),h=dt/n;for(let i=0;i<n;i++){o.kv+=(-190*(o.kp-ac*.05)-9*o.kv)*h;o.kp+=o.kv*h}}
    y=o.sy;pi=o.sp+Math.max(-.2,Math.min(.2,o.kp))+(o.v>.05&&o.alive?Math.sin(o.dist*2.3+o.seed)*.012:0);ro=o.sr}
  _f.set(sx*Math.cos(pi),Math.sin(pi),cz*Math.cos(pi));_rt.set(cz*Math.cos(ro),Math.sin(ro),-sx*Math.cos(ro));_n.crossVectors(_f,_rt).normalize();_rt.crossVectors(_n,_f).normalize();_b.makeBasis(_rt,_n,_f);_qq.setFromRotationMatrix(_b);return y}
let lastD=0,dD=0;
function drawActor(o,far,now){const k=o.k,L=far?'L':'';
  if(o.ty==='man'){const s=.132*k*(far?1.35:1);let y=ftz(o.x,o.z);if(o.boat)y=.02+.165*k+Math.sin(now*2+o.seed)*.004;if(o.act){o.sy??=y;o.sy+=(y-o.sy)*(1-Math.exp(-dD*(y>o.sy?22:11)));y=o.sy}const a=clip(o.cl,o.ct);sets['man'+L].add(o.x,y-o.sink,o.z,o.ry,s,s,s,o.c,a);return}
  const s=(o.ty==='tank'?.098:.090)*k*(far?1.18:1);const q=_qq,y=lie(o,o.towed?o.ry+Math.PI:o.ry,.13*k,.30*k,dD);
  _a[0]=o.towed?-o.dist:o.dist;_a[1]=o.tur;_a[2]=o.rec;_a[3]=o.burn;sets[o.ty+L].add(o.x,y-o.sink,o.z,o.towed?o.ry+Math.PI:o.ry,s,s,s,o.c,_a,q)}
function drawUnits(now){dD=Math.min(.1,Math.max(0,now-lastD));lastD=now;const far=V.d>(MOB?13:19);for(const k of UNITS)sets[k].reset();
  for(const id of W.ids){const s=ST[id];if(!vis.has(id)||(OP&&OP.def&&OP.b===id&&!OP.settled)||(OP&&OP.settled&&OP.b===id))continue;const c=s.o>=0?lin(POW[s.o].c):lin('#a39d8c');for(const o of cache(id,s,c)){if(o.ty==='man')o.ct=now*.16+H(o.seed+id.charCodeAt(0));drawActor(o,far,now)}}
  for(const id of W.ids){const s=ST[id];if(!s.wr||!vis.has(id))continue;const n=Math.min(3,s.wr)-(SEA.id===id?SEA.gone:0);for(let i=0;i<n;i++)hull(id,i,now,s.o>=0?lin(POW[s.o].c):lin('#a39d8c'))}
  for(const id of W.ids){const s=ST[id];if(!s.fl||!vis.has(id))continue;const p=SITE[id],f=p.lot[2],q=.021*p.k,e=.042*p.k;for(let i=0;i<Math.min(3,s.fl)-(AIR.id===id?AIR.gone:0);i++){const m=(-.8+i%2*5.6)*e,d=(1.2-(i>>1)*6-i%2*1.5)*e;sets.plane.add(f.x+Math.cos(AIRA)*m+Math.sin(AIRA)*d,ground(f.x,f.z)+.018*p.k+.02*p.k,f.z-Math.sin(AIRA)*m+Math.cos(AIRA)*d,AIRA-.7,q,q,q,lin(POW[s.o]?.c||'#a39d8c'))}}
  for(const b of AIR.l)if(b.on){const q=.05*b.k;_e.set(b.pitch,b.ry,b.roll,'YXZ');sets.plane.add(b.x,b.y,b.z,0,q,q,q,b.c,null,_fq.setFromEuler(_e))}
  for(const b of SEA.hulls){const q=.068*b.k;sets.ship.add(b.x,.03-b.sink+Math.sin(now*1.4+b.x)*.005,b.z,b.ry,q,q,q,b.c)}
  if(OP){for(const o of OP.all)if(!o.gone)drawActor(o,far,now);for(const b of OP.boats)if(b.on){const s=.105*b.k;sets.craft.add(b.x,.02+.09*b.k+Math.sin(now*2+b.k*9)*.004,b.z,b.ry,s,s,s,b.c)}}
  for(const s of ships){const k=.9,q=.105*k;if(s.u.w){const h=.068*k;for(let i=0;i<Math.min(2,s.u.w);i++){const e=i?-1:1;sets.ship.add(s.x+Math.cos(s.ry)*.62*e+Math.sin(s.ry)*.5,.03+Math.sin(now*1.3+i*2+s.x)*.005,s.z-Math.sin(s.ry)*.62*e+Math.cos(s.ry)*.5,s.ry,h,h,h,lin(POW[s.p].c))}if(!(s.u.i||s.u.a||s.u.t))continue}sets.craft.add(s.x,.02+.09*k+Math.sin(now*1.7+s.x)*.006,s.z,s.ry,q,q,q,lin(POW[s.p].c));const n=['t','a','i'].find(k=>s.u[k]);const o=s.act??={side:0,c:lin(POW[s.p].c),k:.75,ty:n==='t'?'tank':n==='a'?'gun':'man',kind:'',unit:'x',ry:s.ry,alive:1,dist:0,tur:0,rec:0,burn:0,cl:'idle',ct:0,v:0,sink:0,seed:3,x:s.x,z:s.z,boat:1,act:0};o.ct=now*.16;drawActor(o,far,now)}
  for(const k of UNITS)sets[k].done()}
// warships at anchor off the quay
const berth=(id,i)=>{const p=SITE[id],h=p.har,k=p.k,m=(i===0?0:i===1?1:-1)*1.0,f=.72+(i?.32:0);return{x:h.x+(Math.sin(h.a)*f+Math.cos(h.a)*m)*k,z:h.z+(Math.cos(h.a)*f-Math.sin(h.a)*m)*k,ry:h.a+Math.PI/2+(i-1)*.12,k}};
function hull(id,i,now,c){const b=berth(id,i),q=.068*b.k;sets.ship.add(b.x,.03+Math.sin(now*1.4+i*2+b.x)*.005,b.z,b.ry,q,q,q,c)}
const CA={};const cache=(id,s,c)=>{const key=s.o+'|'+s.u.i+'|'+s.u.t+'|'+s.u.a+'|'+s.u.s+'|'+s.cap+(s.o===ME);if(CA[id]?.key!==key)CA[id]={key,L:actors(id,s.u,0,c)};return CA[id].L};

// ---- particles
const FX=[],FXN=MOB?700:1500,SCAR=[...Array(12)].map(()=>new T.Vector4(0,0,1,0));let fxM,fxA,scarI=0;const uCap={value:new T.Vector4(0,0,99,-9)},uCapC={value:new T.Vector4()};
function buildFx(u,sm){const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(2,2);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);fxA=['pa','pb','pc','pd'].map(n=>{const a=new T.InstancedBufferAttribute(new Float32Array(FXN*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a});g.instanceCount=0;
  fxM=new T.Mesh(g,sm(S.fxV,S.fxF,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,side:T.DoubleSide}));fxM.frustumCulled=false;fxM.renderOrder=40;scene.add(fxM)}
const rn=(a=1)=>(Math.random()*2-1)*a;
// kind 0 = lit smoke or dust, 1 = glowing
function puff(x,y,z,o){if(FX.length>=FXN)FX.splice(0,1);FX.push({x,y,z,vx:0,vy:0,vz:0,s:.1,g:0,l:1,t:0,a:1,r:1,gr:1,b:1,k:0,dr:1.5,w:0,sd:Math.random()*9,ro:Math.random()*6.3,rv:rn(.5),L:0,...o})}
function fxStep(dt){let n=0,cover=0;const[A,B,C,D]=fxA;for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.t+=dt;if(p.t>=p.l){FX.splice(i,1);continue}}
  FX.sort((a,b)=>a.k-b.k||a.z-b.z);
  for(const p of FX){if(p.t<0)continue;const e=Math.exp(-p.dr*dt);p.vx*=e;p.vy=p.vy*e-p.w*dt;p.vz*=e;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.g*dt;p.ro+=p.rv*dt;const u=p.t/p.l,big=p.s/Math.max(.5,p.k?9:cam.position.distanceTo(_p.set(p.x,p.y,p.z)));cover+=p.k?0:big*big*12;const thin=(cover>4?4/cover:1)*(big>.3?Math.max(0,1-(big-.3)*4):1),fade=thin*(p.k?(1-u)*(1-u*.4):Math.min(1,p.t*(p.fi||9))*(1-u)**1.2);
    A.setXYZW(n,p.x,p.y,p.z,p.s);B.setXYZW(n,p.r,p.gr,p.b,p.a*fade);C.setXYZW(n,p.ro,p.sd,p.k,0);if(p.L){const m=Math.hypot(p.vx,p.vy,p.vz)||1;D.setXYZW(n,p.vx/m,p.vy/m,p.vz/m,p.L)}else D.setXYZW(n,0,1,0,0);n++}
  fxM.geometry.instanceCount=n;for(const a of fxA)a.needsUpdate=true;fxM.visible=n>0}
const DUST={r:.42,gr:.33,b:.23},SMK={r:.15,gr:.145,b:.14};
function flash(x,y,z,s){puff(x,y,z,{k:1,s,l:.07,r:5,gr:3.2,b:1.3,a:1})}
function tracer(a,b,h0,h1,v=14){const x0=a.x,y0=ftz(a.x,a.z)+h0,z0=a.z,x1=b.x+rn(.12),y1=ftz(b.x,b.z)+h1+rn(.03),z1=b.z+rn(.12),d=Math.hypot(x1-x0,y1-y0,z1-z0),t=d/v;puff(x0,y0,z0,{k:1,vx:(x1-x0)/t,vy:(y1-y0)/t,vz:(z1-z0)/t,dr:0,s:.007,L:.13,l:t,r:4.5,gr:2.6,b:1,a:1.6});if(Math.random()<.5)puff(x1,Math.max(y1-h1,.02),z1,{t:-t,s:.03,g:.12,l:.6,vy:.15,a:.5,...DUST})}
function blast(x,y,z,s,big){flash(x,y+.08*s,z,.55*s);for(let i=0;i<(big?14:7);i++)puff(x+rn(.08*s),y+.06*s,z+rn(.08*s),{k:1,vx:rn(.7*s),vy:.5*s+Math.random()*.7*s,vz:rn(.7*s),s:(.10+Math.random()*.10)*s,g:.28*s,l:.28+Math.random()*.35,r:3.4,gr:1.15,b:.24,a:.9});
  for(let i=0;i<(big?14:8);i++)puff(x+rn(.1*s),y+.04*s,z+rn(.1*s),{vx:rn(.8*s),vy:(.35+Math.random()*.9)*s,vz:rn(.8*s),s:.10*s,g:.30*s,l:1.2+Math.random()*(big?2.2:1),a:.85,dr:2.2,...(big&&i%2?SMK:DUST)});
  for(let i=0;i<(big?16:8);i++)puff(x,y+.05,z,{k:1,vx:rn(1.8*s),vy:.8*s+Math.random()*1.8*s,vz:rn(1.8*s),w:3.2,dr:.3,s:.008,L:.035,l:.5+Math.random()*.5,r:4,gr:1.9,b:.5,a:1.3});
  const q=SCAR[scarI++%12];q.set(x,z,.26*s,.85);V.shake=Math.min(1.2,V.shake+(big?.75:.3)*s);sfx(big?'boom':'hit',V.d)}

// ---- a fight on the water in front of a harbour. the rules have decided it already: ev.gone ships sink on both sides, ev.sunk units go down with their boats
const SEA={id:null,gone:0,hulls:[],q:[],end:0,done:null};
function endSea(){const d=SEA.done;SEA.id=null;SEA.gone=0;SEA.hulls=[];SEA.q=[];SEA.done=null;V.slow=0;$('#skip').hidden=true;d?.()}
export const seaFight=ev=>new Promise(ok=>{if(SEA.done)endSea();const p=SITE[ev.b],h=p.har,k=p.k,t=tNow.v,sx=Math.sin(h.a),cz=Math.cos(h.a),mine=lin(POW[ev.p].c),lost=ev.sunk.i+ev.sunk.a+ev.sunk.t,n=Math.min(3,Math.max(1,ev.u.w||0)),foe=Math.min(3,ev.gone+ev.left);
  SEA.id=ev.b;SEA.done=ok;SEA.gone=Math.min(3,ST[ev.b].wr);SEA.end=t+5.2;const add=(x,z,ry,c,dies)=>SEA.hulls.push({x,z,ry,c,k,sink:0,dies});
  for(let i=0;i<foe;i++){const b=berth(ev.b,i);add(b.x,b.z,b.ry,lin(POW[ev.was]?.c||'#a39d8c'),i<ev.gone?t+2.2+i*.5:0)}
  if(ev.u.w)for(let i=0;i<n;i++){const m=(i-(n-1)/2)*1.2*k;add(h.x+sx*3.4*k+cz*m,h.z+cz*3.4*k-sx*m,h.a+Math.PI/2,mine,i<ev.gone?t+2.5+i*.5:0)}
  const at=(d,m)=>[h.x+sx*d*k+cz*m*k,h.z+cz*d*k-sx*m*k];
  for(let i=0;i<9;i++)SEA.q.push([t+.6+i*.32,()=>{const a=SEA.hulls[i%SEA.hulls.length];if(!a||a.sink>.02)return;const o=i%2?at(3.2,rn(1.4)):at(1,rn(1.2));flash(a.x,.2,a.z,.16*k);tracer({x:a.x,z:a.z},{x:o[0],z:o[1]},.18,.04,20);sfx('cannon',V.d);SEA.q.push([tNow.v+.2,()=>blast(o[0],.03,o[1],.5*k)])}]);
  for(let i=0;i<Math.min(4,lost);i++)SEA.q.push([t+2+i*.55,()=>{const o=at(2.4,rn(1.5));blast(o[0],.05,o[1],1.1*k,true)}]);
  V.gx=h.x+sx*1.7*k;V.gz=h.z+cz*1.7*k;V.gd=(innerWidth<innerHeight?11:7.5)*Math.max(.9,k);clampV();V.slow=1;$('#skip').hidden=false});
function seaStep(t,dt){if(!SEA.done)return;for(const q of SEA.q.splice(0))q[0]<=t?q[1]():SEA.q.push(q);for(const b of SEA.hulls)if(b.dies&&t>b.dies){if(!b.hit){b.hit=1;blast(b.x,.12,b.z,1.2*b.k,true)}b.sink+=dt*.11;if(Math.random()<dt*12)puff(b.x+rn(.2),.15,b.z+rn(.2),{vy:.34,vx:.1,s:.08,g:.2,l:2.4,a:.6,dr:.3,...SMK})}SEA.hulls=SEA.hulls.filter(b=>b.sink<.42);if(t>SEA.end)endSea()}

// ---- an air raid. ev.shot planes are hit by the guns on the ground, ev.gone meet defenders in the air and both go down, the others drop one bomb each (ev.hit units)
const AIR={id:null,gone:0,l:[],q:[],end:0,done:null},_e=new T.Euler(),_fq=new T.Quaternion();
function endAir(){const d=AIR.done;AIR.id=null;AIR.gone=0;AIR.l=[];AIR.q=[];AIR.done=null;V.slow=0;$('#skip').hidden=true;d?.()}
export const raid=ev=>new Promise(ok=>{if(AIR.done)endAir();const A=SITE[ev.a],p=SITE[ev.b],k=p.k,t=tNow.v,wrap=Math.abs(A.x-p.x)>80,ry=Math.atan2(wrap?A.x-p.x:p.x-A.x,p.z-A.z),n=Math.min(5,ev.n),lost=Math.min(ev.gone,n,3),shot=Math.min(ev.shot,n-lost),guns=SITE[ev.b].lot.slice(3,3+Math.max(1,ST[ev.b].flak)),c=lin(POW[ev.p].c),foe=lin(POW[ev.was]?.c||'#a39d8c');
  AIR.id=ev.b;AIR.gone=Math.min(3,ST[ev.b].fl);AIR.done=ok;AIR.end=t+5.6;const y=p.y+1.15*k;
  for(let i=0;i<n;i++){const w=Math.ceil(i/2)*(i%2?1:-1);AIR.l.push({k,c,ry,lane:w*.85*k,d:-8*k-Math.abs(w)*.5*k,v:3.1*k,y,x0:p.x,z0:p.z,dies:i>=n-lost?t+1.45+(n-1-i)*.28:i>=n-lost-shot?t+2.1+(n-lost-1-i)*.22:0})}
  for(let i=0;i<lost;i++){const m=AIR.l[n-1-i];AIR.l.push({k,c:foe,ry:ry+Math.PI,lane:-m.lane-.25*k,d:-4.4*k,v:2*k,y:y+.12*k,x0:p.x-Math.sin(ry)*2.5*k,z0:p.z-Math.cos(ry)*2.5*k,dies:m.dies+.1})}
  const hits=Math.min(6,ev.hit.i+ev.hit.a+ev.hit.t);for(let i=0;i<hits;i++){const x=p.x+rn(.75*k),z=p.z+rn(.6*k),T0=t+2.5+i*.2;AIR.q.push([T0-.45,()=>puff(x-Math.sin(ry)*.5*k,y-.1,z-Math.cos(ry)*.5*k,{vx:Math.sin(ry)*1.1*k,vz:Math.cos(ry)*1.1*k,vy:-(y-p.y)/.45,dr:0,s:.035,l:.45,a:1,r:.05,gr:.05,b:.05})]);AIR.q.push([T0,()=>blast(x,ftz(x,z),z,.95*k,i%2===0)])}
  for(let i=0;i<Math.min(3,ev.shot)*9;i++)AIR.q.push([t+.9+i*(1.7/(Math.min(3,ev.shot)*9)),()=>{const u=guns[i%guns.length],m=AIR.l[n-lost-1-i%shot]||AIR.l[0];if(!m)return;const x=m.x+rn(.3*k),z=m.z+rn(.3*k),h=m.y+rn(.2*k),y0=ftz(u.x,u.z)+.12*k,D=Math.hypot(x-u.x,h-y0,z-u.z),T1=D/16;flash(u.x,y0,u.z,.12*k);puff(u.x,y0,u.z,{k:1,vx:(x-u.x)/T1,vy:(h-y0)/T1,vz:(z-u.z)/T1,dr:0,s:.009,L:.16,l:T1,r:4.5,gr:2.6,b:1,a:1.6});puff(x,h,z,{t:-T1,s:.07,g:.2,l:1.2,a:.8,...SMK});sfx('rifle',V.d)}]);
  AIR.q.push([t+.3,()=>sfx('plane',V.d)]);V.gx=p.x;V.gz=p.z+.4*k;V.gd=(innerWidth<innerHeight?13:9.5)*Math.max(.9,k);clampV();V.slow=1;$('#skip').hidden=false});
function airStep(t,dt){if(!AIR.done)return;for(const q of AIR.q.splice(0))q[0]<=t?q[1]():AIR.q.push(q);
  for(const b of AIR.l){b.d+=b.v*dt;const s=Math.sin(b.ry),c=Math.cos(b.ry);b.x=b.x0+s*b.d+c*b.lane;b.z=b.z0+c*b.d-s*b.lane;b.on=1;b.pitch=0;b.roll=Math.sin(t*1.3+b.lane)*.05;if(b.dies&&t>b.dies){if(!b.hit){b.hit=1;b.f=0;flash(b.x,b.y,b.z,.5*b.k);for(let i=0;i<7;i++)puff(b.x,b.y,b.z,{k:1,vx:rn(1),vy:rn(1),vz:rn(1),s:.12*b.k,g:.3,l:.4,r:3.4,gr:1.2,b:.25})}b.f+=dt;b.y-=b.f*2.2*dt*b.k;b.pitch=Math.min(1,b.f*.8);b.roll=b.f*2.4;puff(b.x,b.y,b.z,{s:.07,g:.22,l:1.8,a:.7,dr:.3,...SMK});if(b.y<ftz(b.x,b.z)+.05){blast(b.x,ftz(b.x,b.z),b.z,.9*b.k,true);b.off=1}}}
  AIR.l=AIR.l.filter(b=>!b.off&&Math.abs(b.d)<12*b.k);if(t>AIR.end)endAir()}

// ---- one operation at a time: march, battle, capture
export let OP=null;const tNow={v:0};
function inland(x,z){return !wet(x,z)&&!wet(x+.25,z)&&!wet(x-.25,z)}//=>!wet(x,z)&&!wet(x+.25,z)&&!wet(x-.25,z);
function lineAt(B,ang,R,n){return[B.x+Math.sin(ang)*R+Math.cos(ang)*n,B.z+Math.cos(ang)*R-Math.sin(ang)*n]}
function launch(ev){const{a,b,u}=ev,res=ev.kind==='battle'?ev:null,A=SITE[a],B=SITE[b],d=ST[b],c=lin(POW[ev.p].c),mine=!res;const far=Math.hypot(A.x-B.x,A.z-B.z),wrap=Math.abs(A.x-B.x)>80;
  const all=actors(a,u,0,c),k=B.k;let ang=Math.atan2(wrap?B.x-A.x:A.x-B.x,A.z-B.z),best=ang,R=(d.w||d.cap?3.05:2.6)*k;
  // look for firm ground to fight on, as close as possible to the way we came
  find:for(const q of[R,R*.84,R*.7])for(const o of[0,.3,-.3,.6,-.6,.9,-.9,1.3,-1.3,1.7,-1.7,2.2,-2.2,2.8]){const g=ang+o;if([-.8,0,.8].every(m=>inland(...lineAt(B,g,q-.3*k,m*k))&&inland(...lineAt(B,g,q+(u.a?1.25:.5)*k,m*k)))&&inland(...lineAt(B,g,q*.6,0))){best=g;R=q;break find}}ang=best;
  const def=mine?null:actors(b,{...ev.garrison,s:0},1,ev.was>=0?lin(POW[ev.was].c):lin('#a39d8c'));for(const o of[...all,...(def||[])])o.act=1;
  // long ways start nearer by, and an army that sailed starts from its boat
  const lim=ev.p===ME&&res?13:mine?16:9;if(ev.sea||wrap||far>lim){let x=B.x+Math.sin(ang)*lim*.8,z=B.z+Math.cos(ang)*lim*.8;if(ev.sea&&ev.at0){x=ev.at0.x;z=ev.at0.z}for(const o of all){o.x+=x-A.x;o.z+=z-A.z;o.x=Math.max(-79,Math.min(79,o.x))}}
  OP={ev,p:ev.p,a,b,u,res,all:[...all,...(def||[])],att:all,def,ph:'march',t0:tNow.v,boats:[],ang,R,mine,shots:[]};
  const goal=(L,rad,out)=>{const g={};for(const o of L)(g[o.ty]??=new Set()).add(o.unit);for(const o of L){const us=[...g[o.ty]],i=us.indexOf(o.unit),n=us.length,gap=(o.ty==='tank'?.74:o.ty==='gun'?.95:.52)*k,row=o.ty==='tank'?(out?.10:.0):o.ty==='gun'?(out?.95:-.25):(out?-.32:.35);const[x,z]=lineAt(B,ang,rad+row*k,o.ty==='man'&&g.tank?(i%2?1:-1)*(g.tank.size*.37+.28+(i>>1)*.5)*k:(i-(n-1)/2)*gap);const h=ang+(out?Math.PI:0),cs=Math.cos(h),sn=Math.sin(h);o.gx=x+(o.of[0]*cs*1.25+o.of[1]*sn)*o.k;o.gz=z+(-o.of[0]*sn*1.25+o.of[1]*cs)*o.k;for(let i=0;i<12&&!inland(o.gx,o.gz);i++){o.gx+=(B.x-o.gx)*.07;o.gz+=(B.z-o.gz)*.07}o.gr=h}};
  if(mine){const all2={i:d.u.i+u.i,t:d.u.t+u.t,a:d.u.a+u.a,s:(d.u.s||0)+(u.s||0)},P=slots(b,all2);const pool={};for(const q of P)(pool[q[0]]??=[]).push(q);const by={};for(const o of all){by[o.unit]??=pool[o.kind]?.pop()||[o.ty,B.x,B.z+2*k,0];const q=by[o.unit];o.gx=q[1]+o.of[0]*k;o.gz=q[2]+o.of[1]*k;o.gr=face(b,q[3])}}
  else{goal(all,R,true);goal(def,(d.w||d.cap?1.62:1.15)*k,false);for(const o of def)o.wait=1}
  let dmax=0;for(const o of all)dmax=Math.max(dmax,Math.hypot(o.gx-o.x,o.gz-o.z));OP.speed=mine?Math.max(2.2,dmax/3):Math.max(1.15,dmax/6.5);if(!res||!def.length)OP.speed*=1.25;all.forEach((o,i)=>{o.delay=(o.ty==='tank'?0:o.ty==='man'?.35:.9)+H(i)*.35;if(o.ty==='gun')o.towed=1});
  if(res){$('#skip').hidden=false;V.slow=1}if(ev.p===ME)sfx('go',V.d);on.busy?.(true)}
// walk toward a goal, going round the two cities instead of through them
function step(o,dt,sp){const dx=o.gx-o.x,dz=o.gz-o.z,d=Math.hypot(dx,dz);if(d<.03){o.v=0;return true}
  let vx=dx/d,vz=dz/d;for(const id of[OP.a,OP.b]){const c=SITE[id],r=((ST[id].cap?.88:ST[id].o>=0||id===OP.a?.66:.46)*(ST[id].w?1.34:1.05)+.24)*c.k,ex=o.x-c.x,ez=o.z-c.z,e=Math.hypot(ex,ez)||1;if(e<r+.35){const nx=ex/e,nz=ez/e,into=-(vx*nx+vz*nz);if(into>0&&(c.x-o.x)*dx+(c.z-o.z)*dz>0){const f=Math.min(1,(r+.35-e)/.35);const s=(vx*-nz+vz*nx)>=0?1:-1;vx+=nx*into*f+-nz*s*f*into;vz+=nz*into*f+nx*s*f*into}if(e<r){vx+=nx*(r-e)*4;vz+=nz*(r-e)*4}}}
  // prefer the lower side when the ground rises ahead
  if(d>1){const q=.55,L=ftz(o.x+(vx*.8+vz)*q,o.z+(vz*.8-vx)*q),R=ftz(o.x+(vx*.8-vz)*q,o.z+(vz*.8+vx)*q),g=Math.max(-.9,Math.min(.9,(R-L)*1.6));vx+=vz*g*.9;vz-=vx*g*.9}
  const m=Math.hypot(vx,vz)||1,sl=Math.min(1,.25+d*2),v=Math.min(sp*sl,d/dt);o.x+=vx/m*v*dt;o.z+=vz/m*v*dt;o.v=v;face2(o,Math.atan2(vx,vz),dt,o.ty==='man'?9:3.2);const sc=(o.ty==='man'?.132:.095)*o.k;o.dist+=v*dt/sc;return false}
const face2=(o,g,dt,r)=>{let e=((g-o.ry)%6.28319+9.42478)%6.28319-3.14159;o.ry+=e*Math.min(1,dt*r)};
const live=L=>L.filter(o=>o.alive);
function die(o,from){if(!o.alive)return;o.alive=0;o.td=tNow.v;if(o.ty==='man'){o.cl=Math.random()<.6?'fallb':'fallf';o.ct=0;const y=ftz(o.x,o.z);puff(o.x,y+.08,o.z,{s:.03,g:.2,l:.7,a:.45,...DUST})}else{const y=ftz(o.x,o.z);blast(o.x,y+.05,o.z,1.15*o.k,true);o.burn=1;o.tur=rn(.9);o.rec=0}}
function shoot(o,foes,now){const f=foes[Math.floor(Math.random()*foes.length)];if(!f)return;o.tg=f;const h=o.ry,k=o.k;
  if(o.ty==='man'){const y=ftz(o.x,o.z)+(o.cl==='kneel'?.125:.185)*k,sx=o.x+Math.sin(h)*.14*k,sz=o.z+Math.cos(h)*.14*k;for(let i=0;i<3;i++)OP.shots.push([now+i*.11,()=>{if(!o.alive)return;flash(sx,y,sz,.035*k);tracer({x:sx,z:sz},f,y-ftz(sx,sz),.12);if(i===0)sfx('rifle',V.d)}]);o.next=now+.7+Math.random()*1.3}
  else if(o.ty==='tank'){const a=h+o.tur,y=ftz(o.x,o.z)+.20*k,x=o.x+Math.sin(a)*.70*k,z=o.z+Math.cos(a)*.70*k;o.rec=1;o.kv=(o.kv||0)+1.5*Math.cos(o.tur);flash(x,y,z,.16*k);for(let i=0;i<7;i++)puff(x,y,z,{vx:Math.sin(a)*(.5+Math.random())+rn(.15),vy:rn(.12)+.08,vz:Math.cos(a)*(.5+Math.random())+rn(.15),s:.04,g:.22,l:.9+Math.random()*.6,a:.6,dr:3,r:.36,gr:.345,b:.32});for(let i=0;i<6;i++)puff(o.x+rn(.2),ftz(o.x,o.z)+.03,o.z+rn(.2),{vx:rn(.3),vy:.08,vz:rn(.3),s:.05,g:.2,l:.9,a:.5,...DUST});sfx('cannon',V.d);V.shake+=.16;
    const tx=f.x+rn(.22),tz=f.z+rn(.22);OP.shots.push([now+.14,()=>blast(tx,ftz(tx,tz),tz,.6*k)]);tracer({x,z},{x:tx,z:tz},y-ftz(x,z),.05,26);o.next=now+2.1+Math.random()*1.3}
  else{const y=ftz(o.x,o.z)+.46*k,x=o.x+Math.sin(h)*.38*k,z=o.z+Math.cos(h)*.38*k;o.rec=1;flash(x,y,z,.2*k);for(let i=0;i<9;i++)puff(x,y,z,{vx:Math.sin(h)*Math.random()+rn(.15),vy:.35+Math.random()*.4,vz:Math.cos(h)*Math.random()+rn(.15),s:.05,g:.28,l:1.2+Math.random()*.7,a:.6,dr:2.5,r:.36,gr:.345,b:.32});sfx('cannon',V.d);V.shake+=.2;
    const B=SITE[OP.b],wall=o.side===0&&ST[OP.b].w&&Math.random()<.6,g=OP.ang+rn(.5),tx=wall?B.x+Math.sin(g)*1.25*B.k:f.x+rn(.4),tz=wall?B.z+Math.cos(g)*1.25*B.k:f.z+rn(.4),T1=.95,y1=ftz(tx,tz),w=4.4;puff(x,y,z,{k:1,vx:(tx-x)/T1,vz:(tz-z)/T1,vy:(y1-y)/T1+w*T1/2,w,dr:0,s:.012,L:.06,l:T1,r:3,gr:2,b:1,a:1.3});OP.shots.push([now+T1,()=>blast(tx,y1+(wall?.12:0),tz,.95*k,true)]);o.next=now+2.6+Math.random()*1.2}}
function warStep(t,dt){tNow.v=t;
  if(uCap.value.z<60){uCap.value.z+=dt*(2.2+uCap.value.z*1.1);if(uCap.value.z>40)uCap.value.set(0,0,99,-9)}
  for(const q of SCAR)if(q.w>0&&!OP)q.w=Math.max(0,q.w-dt*.04);
  seaStep(t,dt);airStep(t,dt);if(!OP)return;const O=OP;const el=t-O.t0;
  for(let i=O.shots.length-1;i>=0;i--)if(O.shots[i][0]<=t){const[f]=O.shots.splice(i,1);f[1]();if(OP!==O)return}
  for(const o of O.all){o.rec*=Math.exp(-dt*3.2);if(!o.alive){const a=t-o.td;if(o.ty==='man'){o.ct=a/1.05}else if(Math.random()<dt*9)puff(o.x+rn(.08),ftz(o.x,o.z)+.16*o.k,o.z+rn(.08),{vy:.34,vx:.10,vz:.05,s:.07,g:.17,l:2.6,a:.62,dr:.3,...SMK});if(O.ph==='end'&&a>1.5){o.sink+=dt*.10;if(o.sink>.4)o.gone=1}}}
  const move=(o,sp)=>{const done=step(o,dt,sp);const w=wet(o.x,o.z);o.boat=w&&O.sea!==0;if(o.ty==='man'){if(done||o.boat){if(!o.alive)return done;o.cl=done?(o.cl==='run'?'idle':o.cl):'idle';o.ct=t*.2+H(o.seed)}else{o.cl='run';o.ct=(o.dist/2.7)*.62+H(o.seed)}}
    else if(!done&&!o.boat&&Math.random()<dt*(o.ty==='tank'?16:7))for(const s of[-1,1])puff(o.x-Math.sin(o.ry)*.33*o.k+Math.cos(o.ry)*s*.14*o.k,ftz(o.x,o.z)+.02,o.z-Math.cos(o.ry)*.33*o.k-Math.sin(o.ry)*s*.14*o.k,{vx:rn(.06),vy:.07,vz:rn(.06),s:.04,g:.15,l:1.3,a:.42,...DUST});
    if(done){o.towed=0;face2(o,o.gr,dt,5)}return done};
  // boats carry whoever is over water
  O.boats.length=0;const seen2={};for(const o of O.all)if(o.boat&&o.alive&&!o.gone){const q=seen2[o.unit+o.side];if(q){q.x+=o.x;q.z+=o.z;q.n++}else seen2[o.unit+o.side]={x:o.x,z:o.z,n:1,ry:o.ry,k:o.k*(o.ty==='man'?.78:1),c:o.c,on:1}}
  for(const q of Object.values(seen2)){q.x/=q.n;q.z/=q.n;O.boats.push(q);if(Math.random()<dt*22)for(const s of[-1,1])puff(q.x-Math.sin(q.ry)*.62*q.k+Math.cos(q.ry)*s*.2,.04,q.z-Math.cos(q.ry)*.62*q.k-Math.sin(q.ry)*s*.2,{vx:Math.cos(q.ry)*s*.13,vz:-Math.sin(q.ry)*s*.13,vy:.03,s:.035,g:.10,l:1.2,a:.28,r:.5,gr:.55,b:.58})}
  if(O.ph==='march'){let left=0;for(const o of O.att)if(el<o.delay||!move(o,O.speed*(o.ty==='gun'?.95:1)))left++;
    let near=9e9;for(const o of O.att)near=Math.min(near,Math.hypot(o.x-SITE[O.b].x,o.z-SITE[O.b].z));if(O.def&&(near<O.R+2.6))for(const o of O.def)move(o,.62);
    let cx=0,cz=0;for(const o of O.att){cx+=o.x;cz+=o.z}cx/=O.att.length;cz/=O.att.length;if(!O.mine)look(cx,cz+.25,Math.min(12,9+O.speed*1.5));
    if(!left||el>(O.mine?6:11)){if(O.mine)return finish();O.ph='fight';O.t1=t;plan(t)}}
  else if(O.ph==='fight'){const e=t-O.t1,A=live(O.att),D=live(O.def);for(const o of[...A,...D]){const foes=o.side?A:D;if(o.ty==='man'){if(!o.st)o.st=H(o.seed+o.side*7)<.45?'kneel':'fire';if(Math.hypot(o.gx-o.x,o.gz-o.z)>.05)move(o,.62);else{o.cl=o.st;o.ct=(t-(o.last||t))*.5<.5?(t-(o.last||0))*.75:.24}}else if(Math.hypot(o.gx-o.x,o.gz-o.z)>.05)move(o,.62);
      const f=o.tg&&o.tg.alive?o.tg:foes[(o.seed*5+o.j)%Math.max(1,foes.length)];if(f&&o.v<.05){const g=Math.atan2(f.x-o.x,f.z-o.z);if(o.ty==='tank'){let q=((g-o.ry)%6.28319+9.42478)%6.28319-3.14159;o.tur+=(Math.max(-1.6,Math.min(1.6,q))-o.tur)*Math.min(1,dt*2.4)}else face2(o,g,dt,4)}
      if(foes.length&&t>=(o.next??=t+.3+Math.random()*1.4)){shoot(o,foes,t);o.last=t}}
    for(const q of O.kills)if(!q.done&&e>=q.t){q.done=1;die(q.o)}
    const B=SITE[O.b];look(B.x+Math.sin(O.ang)*O.R*.62,B.z+Math.cos(O.ang)*O.R*.62+.2,Math.max(4.6,6.4-e*.3)*Math.max(.8,O.R/2.6)*(MOB&&innerWidth<innerHeight?1.35:1),Math.sin(e*.22)*.34);
    if(e>O.T){O.ph='storm';O.t1=t;settle();const win=O.res.win?O.att:O.def;const P=slots(O.b,{...O.res.left,s:0}),pool={};for(const q of P)(pool[q[0]]??=[]).push(q);const by={};for(const o of live(win)){by[o.unit]??=(pool[o.kind]||[]).shift();const q=by[o.unit];if(!q){o.gx=o.x;o.gz=o.z;o.gr=o.ry;continue}const r=face(O.b,q[3]),cs=Math.cos(r),sn=Math.sin(r);o.gx=q[1]+(o.of[0]*cs+o.of[1]*sn)*o.k;o.gz=q[2]+(-o.of[0]*sn+o.of[1]*cs)*o.k;o.gr=r+(TEAM[o.j]?.[2]||0)*(o.ty==='man'?1:0)}}}
  else if(O.ph==='storm'){const e=t-O.t1,win=live(O.res.win?O.att:O.def);let left=0;for(const o of win){if(o.ty==='tank')o.tur*=Math.exp(-dt*2);if(e<1.7){if(o.ty==='man'){o.cl='cheer';o.ct=e*1.1+H(o.seed)*.5}left++}else if(!move(o,.85))left++}
    const B=SITE[O.b];look(B.x,B.z+.9,Math.min(14,9+e*.7),.34*Math.exp(-e*.5));if(!left||e>6){O.ph='end';O.t1=t}}
  else if(O.ph==='end'&&t-O.t1>.5)finish()}
function look(x,z,d,az=0){V.baz+=(az-V.baz)*.03;if(OP.free)return;V.gx=x;V.gz=z;V.gd=d}
// who falls and when: the result is already known from the rules, the battle only shows it
function plan(t){const O=OP,R=O.res;O.T=O.def.length&&R.df>0?Math.min(10.5,3.2+O.all.length*.13):.15;O.kills=[];const lose=R.win?O.def:O.att,win=R.win?O.att:O.def,keep=R.left;
  const put=(L,a,b)=>L.forEach(o=>O.kills.push({o,t:a+(b-a)*Math.random()}));put(lose,1.2,O.T-.8);
  const n={},drop=[];for(const o of win){const k={man:'i',tank:'t',gun:'a'}[o.ty];n[k]??=new Set();n[k].add(o.unit)}for(const k in n){const us=[...n[k]],shown=Math.min(us.length,k==='i'?6:4),gone=Math.max(0,shown-Math.min(shown,keep[k]));for(const u of us.slice(0,gone))drop.push(...win.filter(o=>o.unit===u))}put(drop,1,O.T-1)}
function settle(){const O=OP;if(O.settled)return;O.settled=1;
  on.settle?.(O.ev);if(O.res)sfx(O.p===ME===!!O.res.win?'win':'lose',V.d)}
function finish(){settle();for(const id of[OP.a,OP.b])delete CA[id];const O=OP;OP=null;V.baz=0;V.slow=0;$('#skip').hidden=true;on.busy?.(false);O.done?.()}
export const skip=()=>{if(SEA.done)endSea();if(AIR.done)endAir();if(OP)finish()};
// shows a march or a battle; resolves when it is over
export const play=ev=>new Promise(ok=>{if(OP)finish();launch(ev);OP.done=ok});

let shRT;const zU={value:1};const SUNV=new T.Vector3(-.6,.26,-.8).normalize();
function shadowPass(){const on=T.MathUtils.clamp((44-V.d)/8,0,1);zU.value=T.MathUtils.smoothstep(V.d,9,32);uAll.uShOn.value=on;qFade.value=1-on;uAll.uTm.value=T.MathUtils.smoothstep(V.d,14,42);if(!on)return;
  const h=Math.min(30,Math.max(4,V.d*.80)),r=shCam;r.left=r.bottom=-h;r.right=r.top=h;r.near=.1;r.far=h*2+70;const f=_s.set(V.x,.3,V.z-V.d*.10);r.position.copy(f).addScaledVector(SUNV,h+34);r.up.set(0,1,0);r.lookAt(f);r.updateProjectionMatrix();r.updateMatrixWorld();
  uAll.uShM.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);uAll.uShPx.value=1/shRT.width;
  renderer.setRenderTarget(shRT);renderer.clear();renderer.render(shScene,r);renderer.setRenderTarget(null)}

// ---- camera
const V={x:-2,z:3,d:62,gx:-2,gz:3,gd:46,intro:0,az:0,baz:0,shake:0,slow:0};
const pitchOf=d=>{const t=Math.min(1,Math.max(0,(d-4)/55));return T.MathUtils.degToRad(innerWidth<innerHeight?9+47*Math.pow(t,.75):10+46*Math.pow(t,.64))};
function place(dt){const k=1-Math.exp(-dt*(V.intro>0?.95:V.slow?1.5:7));V.x+=(V.gx-V.x)*k;V.z+=(V.gz-V.z)*k;V.d+=(V.gd-V.d)*k;
  let p=pitchOf(V.d);if(V.intro>0){V.intro=Math.max(0,V.intro-dt/4.2);const e=V.intro*V.intro*(3-2*V.intro);p=p*(1-e)+.075*e;V.az=-.42*e}else V.az=V.baz;
  const gy=Math.max(0,ground(V.x,V.z)),h=Math.sin(p)*V.d,r=Math.cos(p)*V.d;cam.position.set(V.x-Math.sin(V.az)*r,gy+h,V.z+Math.cos(V.az)*r);
  cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+.45);{const q=V.shake;if(q>.002){V.shake*=Math.exp(-dt*5);const t=uni.uTime.value*41,w=q*V.d*.016;cam.position.x+=Math.sin(t)*w;cam.position.y+=Math.sin(t*1.3+1)*w}}cam.lookAt(V.x,gy+(V.intro>0?V.intro*1.2:0),V.z);cam.updateMatrixWorld();uni.uCam.value.copy(cam.position);uni.uHaze.value=26+V.d*1.75}
function clampV(){V.gd=Math.min(MOB&&innerWidth<innerHeight?150:104,Math.max(3.6,V.gd));V.gx=Math.min(72,Math.max(-72,V.gx));V.gz=Math.min(37,Math.max(-32,V.gz))}
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.12);
function pick(px,py){ray.setFromCamera({x:px/innerWidth*2-1,y:1-py/innerHeight*2},cam);const p=ray.ray.intersectPlane(plane,new T.Vector3());return p&&Math.abs(p.x)<80&&Math.abs(p.z)<41?p:null}
function idAt(px,py){let b=null,bd=30;for(const id in LAB){const l=LAB[id];if(l.on&&Math.hypot(l.sx-px,l.sy-py)<bd){b=id;bd=Math.hypot(l.sx-px,l.sy-py)}}if(b)return b;const p=pick(px,py);if(!p)return null;const k=idFull[Math.floor((p.z+41)/82*820)*1600+Math.floor((p.x+80)/160*1600)];return k&&k<60?W.ids[k-1]:null}

// ---- labels
const LAB={};
function labels(){const box=$('#labels');for(const id of W.ids){const e=document.createElement('div');e.className='lab';box.append(e);LAB[id]={e}}}
// html(id) gives the text of a label, or null when the place is unknown
export function relabel(f){for(const id of W.ids){const q=f(id),l=LAB[id];l.vis=!!q;if(q&&(l.h!==q.h||l.c!==q.c||l.k!==q.k)){Object.assign(l,q);l.e.style.setProperty('--c',q.c);l.e.className='lab '+(q.k||'');l.e.innerHTML=q.h}}}
function placeLabels(){const v=_p;for(const id of W.ids){const l=LAB[id],p=SITE[id];v.set(p.x,p.y+(ST[id].cap?1.35:.75)*p.k,p.z).project(cam);const on=l.vis&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05&&V.intro<.25&&(1-v.y)/2*innerHeight>64;l.sx=(v.x+1)/2*innerWidth;l.sy=(1-v.y)/2*innerHeight;if(on!==l.on){l.on=on;l.e.style.opacity=on?1:0}if(on)l.e.style.transform=`translate(${l.sx.toFixed(1)}px,${l.sy.toFixed(1)}px) translate(-50%,-100%) scale(${Math.min(1,Math.max(.72,40/V.d+.25)).toFixed(3)})`}
  if(arrow){const a=LAB[arrow.id];const x=a.sx,y=a.sy+14,dx=arrow.x-x,dy=arrow.y-y;$('#arrow').innerHTML=`<path d="M${x} ${y}Q${x+dx/2} ${y+dy/2-Math.hypot(dx,dy)*.22} ${arrow.x} ${arrow.y}"/><circle cx="${arrow.x}" cy="${arrow.y}" r="13"/>`}}
let arrow=null;
const tU={uSel:{value:-1},uHov:{value:-1}};
export const mark=id=>tU.uSel.value=id?W.ids.indexOf(id)+1:-1;
const now=()=>performance.now()/1000;

// ---- how things stand. s: {T: id -> {o,cap,w,f,site,lv,u}, players, me, vis, known, ships}. sweep: this place has just changed hands
let stat='';
export function sync(s,{sweep,instant}={}){POW=s.players;const me=ME!==s.me;ME=s.me;vis=s.vis;seen=s.known;const old=sweep&&ST[sweep].o;for(const id of W.ids)Object.assign(ST[id],s.T[id]);
  ships=s.ships.map(q=>{const p=afloat(q.a,q.b);return{...q,...p}});
  if(sweep&&!instant&&old!==ST[sweep].o){const c=old>=0?lin(POW[old].c):null;uCapC.value.set(c?c.r:0,c?c.g:0,c?c.b:0,c?1:0);uCap.value.set(SITE[sweep].x,SITE[sweep].z,.2,W.ids.indexOf(sweep)+1)}
  const k=W.ids.map(id=>{const t=ST[id];return[t.o,t.cap,t.w,t.f?1:0,t.port,t.air,t.flak,t.site,t.lv]}).join();if(k!==stat){stat=k;owners();buildStatic()}
  fogUpdate(instant||me?'now':undefined)}
// where a ship waits between two shores
export function afloat(a,b){const A=SITE[a],B=SITE[b],wrap=Math.abs(A.x-B.x)>80,ry=Math.atan2(wrap?A.x-B.x:B.x-A.x,B.z-A.z);if(wrap)return{x:A.x+Math.sin(ry)*4,z:A.z+Math.cos(ry)*4,ry};let bst=null;for(let i=2;i<39;i++){const t=i/40,x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t;if(!wet(x,z))continue;const m=Math.abs(t-.5);if(!bst||m<bst.m)bst={x,z,ry,m}}return bst||{x:(A.x+B.x)/2,z:(A.z+B.z)/2,ry}}
export function goTo(id,d,cut){const p=SITE[id];V.gx=p.x;V.gz=p.z+(d||16)*.06;if(d)V.gd=d;clampV();if(cut){V.x=V.gx;V.z=V.gz;V.d=V.gd}}
// keep a chosen city clear of the panel: above it on a phone held upright, beside it otherwise
export function reveal(id){const p=SITE[id],l=LAB[id],s=V.d*Math.tan(cam.fov*Math.PI/360)*2/innerHeight;if(innerWidth<641){V.gx=p.x;V.gz=p.z+V.gd*.25}else if(l.sx<450)V.gx-=(450-l.sx)*s;clampV()}
export const zoomed=()=>V.gd;export const portrait=()=>innerWidth<innerHeight;

const Final={uniforms:{tDiffuse:{value:null},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;vec2 q=u-.5;c*=1.-dot(q,q)*.34;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.20);c=mix(c,c*vec3(.93,1.,1.10),smoothstep(.35,0.,l));c+=(fract(sin(dot(u*vec2(1920.,1080.)+t,vec2(12.98,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`};
(async()=>{
  try{
  const [tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH,tPf]=await Promise.all([load('color.webp'),load('sun.webp'),load('ao.webp'),load('coast.webp'),load('border.webp'),load('id.png',{near:1}),load('deep.webp'),load('lights.webp'),load('noise.webp',{rep:1}),load('height.webp'),load('puff.webp',{rep:1})]);
  const hp=pix(tH);hW=hp.width;hH=hp.height;cData=pix(tC,800,410).data;coData=pix(tCo,800,410).data;const tHs=soften(hp.data);
  const f=pix(tI),half=(w,h)=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+x]=f.data[(Math.floor((y+.5)*f.height/h)*f.width+Math.floor((x+.5)*f.width/w))*4];return o};idSmall=half(FW,FH);idFull=half(1600,820);
  // keep the ids that spilled into the sea out of the fog mask, so only land counts
  fogTex=new T.DataTexture(fogPx,FW,FH);fogTex.flipY=true;fogTex.minFilter=fogTex.magFilter=T.LinearFilter;
  ownTex=new T.DataTexture(new Float32Array(128*4),64,2,T.RGBAFormat,T.FloatType);owners();
  const tex={tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH:tHs,tPf};shRT=new T.WebGLRenderTarget(MOB?1536:2560,MOB?1536:2560,{depthTexture:new T.DepthTexture(MOB?1536:2560,MOB?1536:2560,T.UnsignedIntType)});const shU={tSh:{value:shRT.depthTexture},uShM:{value:new T.Matrix4()},uShOn:{value:1},uShPx:{value:1/2048}};uAll={...uni,...ART,...shU,tN:{value:tN},uTm:{value:0},...animTex()};const u={...uni,...ART,...tU,...shU,uZoom:zU,uCap,uCapC,uScar:{value:SCAR},tLf:{value:leaves()},tO:{value:ownTex},tF:{value:fogTex}};for(const k in tex)u[k]={value:tex[k]};
  const sm=(v,fr,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:fr,...o});
  const g=new T.PlaneGeometry(160,82,MOB?500:1000,MOB?256:512);g.rotateX(-Math.PI/2);const ter=new T.Mesh(g,sm(S.terrainV,S.terrainF));ter.frustumCulled=false;scene.add(ter);
  { // open sea around the map
    const ps=[];const add=(x0,x1,z0,z1)=>{const q=new T.PlaneGeometry(x1-x0,z1-z0);q.rotateX(-Math.PI/2);q.translate((x0+x1)/2,0,(z0+z1)/2);const uv=q.attributes.uv,p=q.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/160+.5,.5-p.getZ(i)/82);const m=new T.Mesh(q,sm('varying vec2 vUv;varying vec3 vP,vG;void main(){vUv=uv;vP=position;vG=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',S.terrainF));m.frustumCulled=false;scene.add(m)};
    add(-500,500,-500,-41);add(-500,500,41,300);add(-500,-80,-41,41);add(80,500,-41,41)}
  const sky=new T.Mesh(new T.SphereGeometry(400,32,20),sm(S.skyV,S.skyF,{side:T.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
  mat=sm(S.modelV,S.modelF,{side:T.DoubleSide});shadMat=new T.ShaderMaterial({vertexShader:S.shadV,fragmentShader:S.shadF,uniforms:{uA:{value:.62},uQ:qFade},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  shadLite=shadMat.clone();shadLite.uniforms={uA:{value:.34},uQ:{value:1}};GEO=models();const mk=(k,n,s)=>sets[k]=new Batch(GEO[k],n,s);
  const mu=(k,n,s)=>sets[k]=new Batch(null,n,s,k);
  mu('block0',2200,{w:1,h:.9});mu('block1',3400,{w:1,h:.8});mu('block2',300,{w:.9,h:.9});mu('wall',40);mu('mine',14,{w:8,h:9});mu('dish',12,{w:8,h:7});mu('derrick',60,{w:1.6,h:14});mu('plant',40,{w:9,h:5});mu('port',40,{w:9,h:6});mu('airfield',40,{w:9,h:4});mu('flak',110,{w:4,h:2});for(const k of UNITS)mu(k,k.startsWith('man')?700:90,k.startsWith('tank')?{w:3.6,h:2.3}:k.startsWith('gun')?{w:2.4,h:2.4}:{w:.6,h:1.6});
  mk('tree',30000,{w:.6,h:.8,a:1});mk('palm',30000,{w:.6,h:.7,a:1});
  msg(L('Raising the clouds','A levantar as nuvens'));sites();lots();trees();labels();on.world();
  const layers=MOB?7:14;for(let i=0;i<layers;i++){const k=i/(layers-1),q=new T.PlaneGeometry(420,300);q.rotateX(-Math.PI/2);const m=new T.Mesh(q,sm(S.cloudV,S.cloudF,{transparent:true,depthWrite:false,side:T.DoubleSide}));m.material.uniforms={...u,uK:{value:k},uJ:{value:1/(layers-1)},uOp:{value:MOB?1:.8}};m.position.y=2.1+k*1.5;m.renderOrder=5+i;m.frustumCulled=false;scene.add(m);dyn.push(m)}
  buildFx(u,sm);
  let pr=Math.min(devicePixelRatio||1,MOB?1.5:1.75);const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:MOB?2:4});const comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(256,256),.30,.6,1.0);comp.addPass(bloom);comp.addPass(new OutputPass());const fin=new ShaderPass(Final);comp.addPass(fin);
  const size=()=>{const w=innerWidth,h=innerHeight;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?46:34;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
  // input
  const ptr=new Map();let drag=null,pinch=0;const cv=$('#c');
  cv.addEventListener('pointerdown',e=>{if(e.button)return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1){const id=idAt(e.clientX,e.clientY);drag={x:e.clientX,y:e.clientY,m:0,from:id&&on.grab(id)&&Math.hypot(LAB[id].sx-e.clientX,LAB[id].sy+22-e.clientY)<Math.max(58,innerHeight*.5/V.d*2)?id:null}}else{drag=null;unarrow();const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}V.intro=Math.min(V.intro,.001)});
  cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId)){const id=idAt(e.clientX,e.clientY);tU.uHov.value=id&&seen.has(id)?W.ids.indexOf(id)+1:-1;cv.style.cursor=id&&seen.has(id)?'pointer':'grab';return}const o=ptr.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&d){if(OP)OP.free=1;V.slow=0;V.gd*=pinch/d;clampV()}pinch=d;return}
    if(!drag)return;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>7&&drag.from){arrow={id:drag.from,x:e.clientX,y:e.clientY};$('#arrow').style.display='block';const id=idAt(e.clientX,e.clientY);tU.uHov.value=id&&id!==drag.from&&seen.has(id)?W.ids.indexOf(id)+1:-1;return}if(drag.m>7){if(OP)OP.free=1;V.slow=0;const s=V.d*Math.tan(T.MathUtils.degToRad(cam.fov/2))*2/innerHeight;V.gx-=dx*s;V.gz-=dy*s/Math.sin(pitchOf(V.d));clampV();V.x+=(V.gx-V.x)*.6;V.z+=(V.gz-V.z)*.6}});
  const unarrow=()=>{arrow=null;$('#arrow').style.display='none'};const up=e=>{const d=drag;ptr.delete(e.pointerId);unarrow();if(d&&e.type==='pointerup'&&(d.m<=7||d.from)){const id=idAt(e.clientX,e.clientY),k=id&&seen.has(id)?id:null;if(d.m<=7)on.tap(k);else if(k&&k!==d.from)on.drop(d.from,k)}if(!ptr.size)drag=null;pinch=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();if(OP)OP.free=1;V.slow=0;V.intro=Math.min(V.intro,.001);const z=Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004);const p=pick(e.clientX,e.clientY);if(p&&z<1){V.gx+=(p.x-V.gx)*(1-z);V.gz+=(p.z-V.gz)*(1-z)}V.gd*=z;clampV()},{passive:false});
  addEventListener('keydown',e=>{if(e.target.closest?.('input,select,.over'))return;const s=V.gd*.08;({ArrowLeft:()=>V.gx-=s,ArrowRight:()=>V.gx+=s,ArrowUp:()=>V.gz-=s,ArrowDown:()=>V.gz+=s,'+':()=>V.gd*=.85,'=':()=>V.gd*=.85,'-':()=>V.gd*=1.18})[e.key]?.();clampV()});
  $('#skip').onclick=skip;$('#zi').onclick=()=>{V.gd*=.72;clampV()};$('#zo').onclick=()=>{V.gd*=1.38;clampV()};
  let last=now(),slow=0,frames=0;const draw=(t,dt)=>{uni.uTime.value=t;artStep(dt);uni.uDusk.value+=(dusk-uni.uDusk.value)*(1-Math.exp(-dt*.7));place(dt);fogStep(dt);warStep(t,dt);drawUnits(t);fxStep(dt);for(const m of dyn)m.visible=V.d>9;fin.uniforms.t.value=t%7;renderer.info.reset();shadowPass();comp.render();placeLabels()};
  const sim=(t,dt)=>{uni.uTime.value=t;place(dt);fogStep(dt);warStep(t,dt);fxStep(dt)};const loop=()=>{const t=now(),dt=Math.min(.1,t-last);last=t;if(filming()){if(!window.__stop)requestAnimationFrame(loop);return}draw(t,dt);if(++frames>30&&document.visibilityState==='visible'){slow=slow*.95+dt*.05;if(slow>.034&&pr>.7){pr*=.82;size();slow=.016;frames=0}}if(!window.__stop)requestAnimationFrame(loop)};
  window.__e={ART,sim,units:drawUnits,V,ST,SITE,draw,renderer,get OP(){return OP},FX,LAB,wet,setPr:x=>{pr=x;size()}};
  draw(now(),.001);$('#load').classList.add('off');document.body.classList.add('ready');on.ready();last=now();if(!window.__stop)requestAnimationFrame(loop);window.__ready=true;loadArt(MOB);
  }catch(e){console.error(e);$('#load').innerHTML='<b>Empire</b><span>This device could not start the 3D view.<br>'+String(e.message||e).replace(/</g,'&lt;')+'</span>'}
})();
