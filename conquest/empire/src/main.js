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
import {sfx,mute} from './sound.js';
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
const UNITS=['tank','tankL','gun','gunL','man','manL','craft'];
const TEAM=[[0,.0,.1],[-.17,-.10,-.2],[.16,-.13,.3],[-.02,-.27,.0]];
const CL=META._.clips,H=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
function animTex(){const B=new Float32Array(BIN.buffer.slice(BIN.byteOffset+META._.bones,BIN.byteOffset+META._.bones+META._.rows*14*48)),t=new T.DataTexture(B,42,META._.rows,T.RGBAFormat,T.FloatType);t.needsUpdate=true;
  const q=new Float32Array(BIN.buffer.slice(BIN.byteOffset+META._.path,BIN.byteOffset+META._.path+2048)),p=new T.DataTexture(q,128,1,T.RGBAFormat,T.FloatType);p.needsUpdate=true;return{tBn:{value:t},tPa:{value:p}}}
// frame pair for a clip at time t (0..1 per loop); falls stay on their last frame
const _a=[0,0,0,0];
function clip(name,t){const[o,n]=CL[name];if(name[0]==='f'&&name[1]==='a'){const f=Math.min(1,Math.max(0,t))*(n-1),i=Math.floor(f);_a[0]=o+i;_a[1]=o+Math.min(n-1,i+1);_a[2]=f-i}else{const f=(t-Math.floor(t))*n,i=Math.floor(f)%n;_a[0]=o+i;_a[1]=o+(i+1)%n;_a[2]=f-Math.floor(f)}_a[3]=0;return _a}
// water under a point?
const wet=(x,z)=>{const i=Math.floor((x+80)/160*800),j=Math.floor((z+41)/82*410);return !(coData[(Math.min(409,Math.max(0,j))*800+Math.min(799,Math.max(0,i)))*4]>126)};
function slots(id,u){const p=SITE[id],k=p.k,out=[];const row=(type,n,dz,gap)=>{for(let i=0;i<n;i++)out.push([type,p.x+(i-(n-1)/2)*gap*k,p.z+(dz+(type==='tank'?Math.abs(i-(n-1)/2)*.12:0))*k,i])};const f=ST[id].w||ST[id].cap?1.55:1.05;row('gun',Math.min(u.a,4),f+.0,1.0);row('tank',Math.min(u.t,4),f+(u.a?.95:.20),.68);row('man',Math.min(u.i,6),f+(u.a?.95:.10)+(u.t?.85:0),.50);return out}
const face=(id,i)=>(ST[id].o===0?.55:-.55)+((i*37)%5-2)*.05;
// one drawn thing: a vehicle or a single soldier
function actors(id,u,side,c){const k=SITE[id].k,L=[];for(const[ty,x,z,i]of slots(id,u)){const ry=face(id,i);const base={side,c,k,ty,unit:ty+i,ry,alive:1,dist:0,tur:0,rec:0,burn:0,cl:'idle',ct:H(i+x),v:0,sink:0,shot:0};
    if(ty==='man')TEAM.forEach(([a,b,t],j)=>{const cs=Math.cos(ry),sn=Math.sin(ry);L.push({...base,j,seed:i*4+j,x:x+(a*cs+b*sn)*k,z:z+(-a*sn+b*cs)*k,ry:ry+t,ct:H(i*4+j+x),of:[a,b]})});else L.push({...base,j:0,seed:i,x,z,of:[0,0]})}return L}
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
  for(const id of W.ids){const s=ST[id];if(!seen.has(id)||(OP&&OP.def&&OP.b===id))continue;const c=s.o>=0?lin(POW[s.o].c):lin('#a39d8c');for(const o of cache(id,s,c)){if(o.ty==='man')o.ct=now*.16+H(o.seed+id.charCodeAt(0));drawActor(o,far,now)}}
  if(OP){for(const o of OP.all)if(!o.gone)drawActor(o,far,now);for(const b of OP.boats)if(b.on){const s=.105*b.k;sets.craft.add(b.x,.02+.09*b.k+Math.sin(now*2+b.k*9)*.004,b.z,b.ry,s,s,s,b.c)}}
  for(const k of UNITS)sets[k].done()}
const CA={};const cache=(id,s,c)=>{const key=s.o+'|'+s.u.i+'|'+s.u.t+'|'+s.u.a+'|'+s.cap;if(CA[id]?.key!==key)CA[id]={key,L:actors(id,s.u,0,c)};return CA[id].L};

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

// ---- one operation at a time: march, battle, capture
let OP=null;const tNow={v:0};
const inland=(x,z)=>!wet(x,z)&&!wet(x+.25,z)&&!wet(x-.25,z);
function lineAt(B,ang,R,n){return[B.x+Math.sin(ang)*R+Math.cos(ang)*n,B.z+Math.cos(ang)*R-Math.sin(ang)*n]}
function launch(a,b,u,res){const A=SITE[a],B=SITE[b],d=ST[b],c=lin(POW[0].c),mine=d.o===0;
  const all=actors(a,u,0,c),k=B.k;let ang=Math.atan2(A.x-B.x,A.z-B.z),best=ang,R=(d.w||d.cap?3.05:2.6)*k;
  // look for firm ground to fight on, as close as possible to the way we came
  find:for(const q of[R,R*.84,R*.7])for(const o of[0,.3,-.3,.6,-.6,.9,-.9,1.3,-1.3,1.7,-1.7,2.2,-2.2,2.8]){const g=ang+o;if([-.8,0,.8].every(m=>inland(...lineAt(B,g,q-.3*k,m*k))&&inland(...lineAt(B,g,q+(u.a?1.25:.5)*k,m*k)))&&inland(...lineAt(B,g,q*.6,0))){best=g;R=q;break find}}ang=best;
  const def=mine?null:actors(b,d.u,1,d.o>=0?lin(POW[d.o].c):lin('#a39d8c'));for(const o of[...all,...(def||[])])o.act=1;
  OP={a,b,u,res,all:[...all,...(def||[])],att:all,def,ph:'march',t0:tNow.v,boats:[],ang,R,mine,shots:[]};
  const goal=(L,rad,out)=>{const g={};for(const o of L)(g[o.ty]??=new Set()).add(o.unit);for(const o of L){const us=[...g[o.ty]],i=us.indexOf(o.unit),n=us.length,gap=(o.ty==='tank'?.74:o.ty==='gun'?.95:.52)*k,row=o.ty==='tank'?(out?.10:.0):o.ty==='gun'?(out?.95:-.25):(out?-.32:.35);const[x,z]=lineAt(B,ang,rad+row*k,o.ty==='man'&&g.tank?(i%2?1:-1)*(g.tank.size*.37+.28+(i>>1)*.5)*k:(i-(n-1)/2)*gap);const h=ang+(out?Math.PI:0),cs=Math.cos(h),sn=Math.sin(h);o.gx=x+(o.of[0]*cs*1.25+o.of[1]*sn)*o.k;o.gz=z+(-o.of[0]*sn*1.25+o.of[1]*cs)*o.k;for(let i=0;i<12&&!inland(o.gx,o.gz);i++){o.gx+=(B.x-o.gx)*.07;o.gz+=(B.z-o.gz)*.07}o.gr=h}};
  if(mine){const all2={i:d.u.i+u.i,t:d.u.t+u.t,a:d.u.a+u.a},P=slots(b,all2);const pool={};for(const q of P)(pool[q[0]]??=[]).push(q);const by={};for(const o of all){by[o.unit]??=pool[o.ty]?.pop()||[o.ty,B.x,B.z+2*k,0];const q=by[o.unit];o.gx=q[1]+o.of[0]*k;o.gz=q[2]+o.of[1]*k;o.gr=face(b,q[3])}}
  else{goal(all,R,true);goal(def,(d.w||d.cap?1.62:1.15)*k,false);for(const o of def)o.wait=1}
  let dmax=0;for(const o of all)dmax=Math.max(dmax,Math.hypot(o.gx-o.x,o.gz-o.z));OP.speed=Math.max(1.0,dmax/9);all.forEach((o,i)=>{o.delay=(o.ty==='tank'?0:o.ty==='man'?.35:.9)+H(i)*.35;if(o.ty==='gun')o.towed=1});
  $('#skip').hidden=false;$('#end').hidden=true;V.slow=1;sfx('go',V.d)}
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
  if(!OP)return;const O=OP;const el=t-O.t0;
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
    let cx=0,cz=0;for(const o of O.att){cx+=o.x;cz+=o.z}cx/=O.att.length;cz/=O.att.length;look(cx,cz+.25,Math.min(12,9+O.speed*1.5));
    if(!left||el>26){if(O.mine)return finish();O.ph='fight';O.t1=t;plan(t)}}
  else if(O.ph==='fight'){const e=t-O.t1,A=live(O.att),D=live(O.def);for(const o of[...A,...D]){const foes=o.side?A:D;if(o.ty==='man'){if(!o.st)o.st=H(o.seed+o.side*7)<.45?'kneel':'fire';if(Math.hypot(o.gx-o.x,o.gz-o.z)>.05)move(o,.62);else{o.cl=o.st;o.ct=(t-(o.last||t))*.5<.5?(t-(o.last||0))*.75:.24}}else if(Math.hypot(o.gx-o.x,o.gz-o.z)>.05)move(o,.62);
      const f=o.tg&&o.tg.alive?o.tg:foes[(o.seed*5+o.j)%Math.max(1,foes.length)];if(f&&o.v<.05){const g=Math.atan2(f.x-o.x,f.z-o.z);if(o.ty==='tank'){let q=((g-o.ry)%6.28319+9.42478)%6.28319-3.14159;o.tur+=(Math.max(-1.6,Math.min(1.6,q))-o.tur)*Math.min(1,dt*2.4)}else face2(o,g,dt,4)}
      if(foes.length&&t>=(o.next??=t+.3+Math.random()*1.4)){shoot(o,foes,t);o.last=t}}
    for(const q of O.kills)if(!q.done&&e>=q.t){q.done=1;die(q.o)}
    const B=SITE[O.b];look(B.x+Math.sin(O.ang)*O.R*.62,B.z+Math.cos(O.ang)*O.R*.62+.2,Math.max(4.6,6.4-e*.3)*Math.max(.8,O.R/2.6)*(MOB&&innerWidth<innerHeight?1.35:1),Math.sin(e*.22)*.34);
    if(e>O.T){O.ph='storm';O.t1=t;settle();const win=O.res.win?O.att:O.def;const s=ST[O.b];const P=slots(O.b,s.u),pool={};for(const q of P)(pool[q[0]]??=[]).push(q);const by={};for(const o of live(win)){by[o.unit]??=(pool[o.ty]||[]).shift();const q=by[o.unit];if(!q){o.gx=o.x;o.gz=o.z;o.gr=o.ry;continue}const r=face(O.b,q[3]),cs=Math.cos(r),sn=Math.sin(r);o.gx=q[1]+(o.of[0]*cs+o.of[1]*sn)*o.k;o.gz=q[2]+(-o.of[0]*sn+o.of[1]*cs)*o.k;o.gr=r+(TEAM[o.j]?.[2]||0)*(o.ty==='man'?1:0)}}}
  else if(O.ph==='storm'){const e=t-O.t1,win=live(O.res.win?O.att:O.def);let left=0;for(const o of win){if(o.ty==='tank')o.tur*=Math.exp(-dt*2);if(e<1.7){if(o.ty==='man'){o.cl='cheer';o.ct=e*1.1+H(o.seed)*.5}left++}else if(!move(o,.85))left++}
    const B=SITE[O.b];look(B.x,B.z+.9,Math.min(14,9+e*.7),.34*Math.exp(-e*.5));if(!left||e>14){O.ph='end';O.t1=t}}
  else if(O.ph==='end'&&t-O.t1>.5)finish()}
function look(x,z,d,az=0){V.baz+=(az-V.baz)*.03;if(OP.free)return;V.gx=x;V.gz=z;V.gd=d}
// who falls and when: the result is already known from the rules, the battle only shows it
function plan(t){const O=OP,R=O.res;O.T=O.def.length&&R.def>0?Math.min(11,5.5+O.all.length*.06):2;O.kills=[];const lose=R.win?O.def:O.att,win=R.win?O.att:O.def,keep=R.left;
  const put=(L,a,b)=>L.forEach(o=>O.kills.push({o,t:a+(b-a)*Math.random()}));put(lose,1.2,O.T-.8);
  const n={},drop=[];for(const o of win){const k={man:'i',tank:'t',gun:'a'}[o.ty];n[k]??=new Set();n[k].add(o.unit)}for(const k in n){const us=[...n[k]],shown=Math.min(us.length,k==='i'?6:4),gone=Math.max(0,shown-Math.min(shown,keep[k]));for(const u of us.slice(0,gone))drop.push(...win.filter(o=>o.unit===u))}put(drop,1,O.T-1)}
function settle(){const O=OP;if(O.settled)return;O.settled=1;const d=ST[O.b],old=d.o,R=O.res;
  if(O.mine){for(const k in O.u)d.u[k]+=O.u[k];d.moved=1}
  else if(R.win){Object.assign(d,{o:0,cap:0,u:{...R.left},moved:1});const c=old>=0?lin(POW[old].c):null;uCapC.value.set(c?c.r:0,c?c.g:0,c?c.b:0,c?1:0);uCap.value.set(SITE[O.b].x,SITE[O.b].z,.2,W.ids.indexOf(O.b)+1);owners();fogUpdate();buildStatic();sfx('win',V.d)}
  else d.u={...R.left};
  relabel();if(!O.mine){const L=n=>['i','t','a'].map((k,j)=>n[k]?n[k]+' '+(n[k]>1?['infantry','tanks','artillery']:['infantry','tank','artillery'])[j]:'').filter(Boolean).join(', ')||'nothing';toast(R.win?NAMES[O.b]+' is yours':'The attack on '+NAMES[O.b]+' failed','You lost '+L(R.lost))}}
function finish(){settle();for(const id of[OP.a,OP.b])delete CA[id];OP=null;V.baz=0;V.slow=0;$('#skip').hidden=true;$('#end').hidden=false}

let shRT;const zU={value:1};const SUNV=new T.Vector3(-.6,.26,-.8).normalize();
function shadowPass(){const on=T.MathUtils.clamp((44-V.d)/8,0,1);zU.value=T.MathUtils.smoothstep(V.d,9,32);uAll.uShOn.value=on;qFade.value=1-on;uAll.uTm.value=T.MathUtils.smoothstep(V.d,14,42);if(!on)return;
  const h=Math.min(30,Math.max(4,V.d*.80)),r=shCam;r.left=r.bottom=-h;r.right=r.top=h;r.near=.1;r.far=h*2+70;const f=_s.set(V.x,.3,V.z-V.d*.10);r.position.copy(f).addScaledVector(SUNV,h+34);r.up.set(0,1,0);r.lookAt(f);r.updateProjectionMatrix();r.updateMatrixWorld();
  uAll.uShM.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);uAll.uShPx.value=1/shRT.width;
  renderer.setRenderTarget(shRT);renderer.clear();renderer.render(shScene,r);renderer.setRenderTarget(null)}

// ---- camera
const V={x:-2,z:3,d:62,gx:-2,gz:3,gd:46,intro:0,az:0,baz:0,shake:0,slow:0};
const pitchOf=d=>{const t=Math.min(1,Math.max(0,(d-4)/55));return T.MathUtils.degToRad(13.5+42.5*Math.pow(t,.58))};
function place(dt){const k=1-Math.exp(-dt*(V.intro>0?.95:V.slow?1.5:7));V.x+=(V.gx-V.x)*k;V.z+=(V.gz-V.z)*k;V.d+=(V.gd-V.d)*k;
  let p=pitchOf(V.d);if(V.intro>0){V.intro=Math.max(0,V.intro-dt/4.2);const e=V.intro*V.intro*(3-2*V.intro);p=p*(1-e)+.075*e;V.az=-.42*e}else V.az=V.baz;
  const gy=Math.max(0,ground(V.x,V.z)),h=Math.sin(p)*V.d,r=Math.cos(p)*V.d;cam.position.set(V.x-Math.sin(V.az)*r,gy+h,V.z+Math.cos(V.az)*r);
  cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+.45);{const q=V.shake;if(q>.002){V.shake*=Math.exp(-dt*5);const t=uni.uTime.value*41,w=q*V.d*.016;cam.position.x+=Math.sin(t)*w;cam.position.y+=Math.sin(t*1.3+1)*w}}cam.lookAt(V.x,gy+(V.intro>0?V.intro*1.2:0),V.z);cam.updateMatrixWorld();uni.uCam.value.copy(cam.position);uni.uHaze.value=26+V.d*1.75}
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
function tap(id){if(OP)return;if(!id)return select(null);
  if(sel&&sel!==id&&ST[sel].o===0&&NB[sel].has(id)&&!ST[sel].moved){const s=ST[sel],u={i:s.u.i,t:s.u.t,a:s.u.a};
    // one unit stays behind: infantry if there is any
    if(u.i)u.i--;else if(u.a)u.a--;else u.t--;const d=ST[id],n=u.i+u.t+u.a;if(n<1)return toast('One unit always stays behind');
    const str=u.i*2+u.t*7+u.a*3,def=d.o===0?0:Math.ceil((d.u.i*3+d.u.t*5+d.u.a*3)*(1+.25*Math.max(0,d.w-u.a)));let res=null;
    if(d.o!==0){const win=str>def,left=win?{...u}:{...d.u};let dmg=win?def:str;for(const[k,v]of win?[['i',2],['a',3],['t',7]]:[['i',3],['a',3],['t',5]])while(left[k]&&dmg>=v&&left.i+left.t+left.a>1){left[k]--;dmg-=v}
      res={win,def,left,lost:win?{i:u.i-left.i,t:u.t-left.t,a:u.a-left.a}:{...u}}}
    for(const k in u)s.u[k]-=u[k];launchFrom(sel,id,u,res);return}
  select(id)}
function launchFrom(a,b,u,res){relabel();select(null);launch(a,b,u,res)}
let tt;function toast(t,sub){const e=$('#toast');e.textContent=t;if(sub){const q=document.createElement('small');q.textContent=sub;e.append(q)}e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),sub?4200:2600)}
const hud=()=>{$('#gold').textContent=RES.gold;$('#oil').textContent=RES.oil;$('#sci').textContent=RES.sci;$('#turn b').textContent=turn};
function endTurn(){if(OP)return;turn++;const n=W.ids.filter(i=>ST[i].o===0);RES.gold+=n.length*2+15;RES.oil+=n.filter(i=>ST[i].oil).length;RES.sci+=4;for(const i of n){ST[i].moved=0;ST[i].u.i++}hud();relabel();select(null);toast('Turn '+turn)}

const Final={uniforms:{tDiffuse:{value:null},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;vec2 q=u-.5;c*=1.-dot(q,q)*.34;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.20);c=mix(c,c*vec3(.93,1.,1.10),smoothstep(.35,0.,l));c+=(fract(sin(dot(u*vec2(1920.,1080.)+t,vec2(12.98,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`};
(async()=>{
  try{
  const [tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH,tPf]=await Promise.all([load('color.webp'),load('sun.webp'),load('ao.webp'),load('coast.webp'),load('border.webp'),load('id.png',{near:1}),load('deep.webp'),load('lights.webp'),load('noise.webp',{rep:1}),load('height.webp'),load('puff.webp',{rep:1})]);
  const hp=pix(tH);hData=hp.data;hW=hp.width;hH=hp.height;cData=pix(tC,800,410).data;coData=pix(tCo,800,410).data;
  const f=pix(tI),half=(w,h)=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+x]=f.data[(Math.floor((y+.5)*f.height/h)*f.width+Math.floor((x+.5)*f.width/w))*4];return o};idSmall=half(FW,FH);idFull=half(1600,820);
  // keep the ids that spilled into the sea out of the fog mask, so only land counts
  fogTex=new T.DataTexture(fogPx,FW,FH);fogTex.flipY=true;fogTex.minFilter=fogTex.magFilter=T.LinearFilter;
  ownTex=new T.DataTexture(new Uint8Array(64*4),64,1);owners();
  const tex={tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH,tPf};shRT=new T.WebGLRenderTarget(MOB?1536:2560,MOB?1536:2560,{depthTexture:new T.DepthTexture(MOB?1536:2560,MOB?1536:2560,T.UnsignedIntType)});const shU={tSh:{value:shRT.depthTexture},uShM:{value:new T.Matrix4()},uShOn:{value:1},uShPx:{value:1/2048}};uAll={...uni,...shU,tN:{value:tN},uTm:{value:0},...animTex()};const u={...uni,...tU,...shU,uZoom:zU,uCap,uCapC,uScar:{value:SCAR},tLf:{value:leaves()},tO:{value:ownTex},tF:{value:fogTex}};for(const k in tex)u[k]={value:tex[k]};
  const sm=(v,fr,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:fr,...o});
  const g=new T.PlaneGeometry(160,82,MOB?500:1000,MOB?256:512);g.rotateX(-Math.PI/2);const ter=new T.Mesh(g,sm(S.terrainV,S.terrainF));ter.frustumCulled=false;scene.add(ter);
  { // open sea around the map
    const ps=[];const add=(x0,x1,z0,z1)=>{const q=new T.PlaneGeometry(x1-x0,z1-z0);q.rotateX(-Math.PI/2);q.translate((x0+x1)/2,0,(z0+z1)/2);const uv=q.attributes.uv,p=q.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/160+.5,.5-p.getZ(i)/82);const m=new T.Mesh(q,sm('varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',S.terrainF));m.frustumCulled=false;scene.add(m)};
    add(-500,500,-500,-41);add(-500,500,41,300);add(-500,-80,-41,41);add(80,500,-41,41)}
  const sky=new T.Mesh(new T.SphereGeometry(400,32,20),sm(S.skyV,S.skyF,{side:T.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
  mat=sm(S.modelV,S.modelF,{side:T.DoubleSide});shadMat=new T.ShaderMaterial({vertexShader:S.shadV,fragmentShader:S.shadF,uniforms:{uA:{value:.62},uQ:qFade},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  shadLite=shadMat.clone();shadLite.uniforms={uA:{value:.34},uQ:{value:1}};GEO=models();const mk=(k,n,s)=>sets[k]=new Batch(GEO[k],n,s);
  const mu=(k,n,s)=>sets[k]=new Batch(null,n,s,k);
  mu('block0',2200,{w:1,h:.9});mu('block1',1400,{w:1,h:.8});mu('block2',300,{w:.9,h:.9});mu('wall',40);mu('derrick',20,{w:1.6,h:14});mu('plant',8,{w:9,h:5});mu('craft',60);for(const k of UNITS)mu(k,k.startsWith('man')?700:90,k.startsWith('tank')?{w:3.6,h:2.3}:k.startsWith('gun')?{w:2.4,h:2.4}:{w:.6,h:1.6});
  mk('flag',40);mk('tree',30000,{w:.6,h:.8,a:1});mk('palm',30000,{w:.6,h:.7,a:1});
  msg('Raising the clouds');sites();fogUpdate(true);for(let i=0;i<fogNow.length;i++)fogPx[i*4]=fogNow[i]*255;fogTex.needsUpdate=true;buildStatic();trees();labels();hud();
  const layers=MOB?7:14;for(let i=0;i<layers;i++){const k=i/(layers-1),q=new T.PlaneGeometry(420,300);q.rotateX(-Math.PI/2);const m=new T.Mesh(q,sm(S.cloudV,S.cloudF,{transparent:true,depthWrite:false,side:T.DoubleSide}));m.material.uniforms={...u,uK:{value:k},uOp:{value:MOB?1:.8}};m.position.y=2.1+k*1.5;m.renderOrder=5+i;m.frustumCulled=false;scene.add(m);dyn.push(m)}
  buildFx(u,sm);
  let pr=Math.min(devicePixelRatio||1,MOB?1.5:1.75);const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:MOB?2:4});const comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(256,256),.30,.6,1.0);comp.addPass(bloom);comp.addPass(new OutputPass());const fin=new ShaderPass(Final);comp.addPass(fin);
  const size=()=>{const w=innerWidth,h=innerHeight;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?46:34;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
  // input
  const ptr=new Map();let drag=null,pinch=0;const cv=$('#c');
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)drag={x:e.clientX,y:e.clientY,p:pick(e.clientX,e.clientY),m:0};else{drag=null;const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}V.intro=Math.min(V.intro,.001)});
  cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId)){const id=idAt(e.clientX,e.clientY);tU.uHov.value=id&&seen.has(id)?W.ids.indexOf(id)+1:-1;cv.style.cursor=id&&seen.has(id)?'pointer':'grab';return}const o=ptr.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&d){if(OP)OP.free=1;V.slow=0;V.gd*=pinch/d;clampV()}pinch=d;return}
    if(!drag)return;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>7){if(OP)OP.free=1;V.slow=0;const s=V.d*Math.tan(T.MathUtils.degToRad(cam.fov/2))*2/innerHeight;V.gx-=dx*s;V.gz-=dy*s/Math.sin(pitchOf(V.d));clampV();V.x+=(V.gx-V.x)*.6;V.z+=(V.gz-V.z)*.6}});
  const up=e=>{const d=drag;ptr.delete(e.pointerId);if(d&&d.m<=7&&e.type==='pointerup'){const id=idAt(e.clientX,e.clientY);tap(id&&seen.has(id)?id:null)}if(!ptr.size)drag=null;pinch=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();if(OP)OP.free=1;V.slow=0;V.intro=Math.min(V.intro,.001);const z=Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004);const p=pick(e.clientX,e.clientY);if(p&&z<1){V.gx+=(p.x-V.gx)*(1-z);V.gz+=(p.z-V.gz)*(1-z)}V.gd*=z;clampV()},{passive:false});
  addEventListener('keydown',e=>{const s=V.gd*.08;({ArrowLeft:()=>V.gx-=s,ArrowRight:()=>V.gx+=s,ArrowUp:()=>V.gz-=s,ArrowDown:()=>V.gz+=s,'+':()=>V.gd*=.85,'=':()=>V.gd*=.85,'-':()=>V.gd*=1.18,Enter:endTurn,Escape:()=>select(null)})[e.key]?.();clampV()});
  $('#end').onclick=endTurn;$('#skip').onclick=()=>OP&&finish();$('#snd').onclick=e=>{const m=mute();e.currentTarget.textContent=m?'Sound off':'Sound on'};$('#zi').onclick=()=>{V.gd*=.72;clampV()};$('#zo').onclick=()=>{V.gd*=1.38;clampV()};
  let last=now(),slow=0,frames=0;const draw=(t,dt)=>{uni.uTime.value=t;place(dt);fogStep(dt);warStep(t,dt);drawUnits(t);fxStep(dt);for(const m of dyn)m.visible=V.d>9;fin.uniforms.t.value=t%7;renderer.info.reset();shadowPass();comp.render();placeLabels()};
  const sim=(t,dt)=>{uni.uTime.value=t;place(dt);fogStep(dt);warStep(t,dt);fxStep(dt)};const loop=()=>{const t=now(),dt=Math.min(.1,t-last);last=t;draw(t,dt);if(++frames>30&&document.visibilityState==='visible'){slow=slow*.95+dt*.05;if(slow>.034&&pr>.7){pr*=.82;size();slow=.016;frames=0}}if(!window.__stop)requestAnimationFrame(loop)};
  V.x=-26;V.z=6;V.d=26;V.gx=SITE.egy.x-3;V.gz=SITE.egy.z-1;V.gd=innerWidth<innerHeight?38:29;V.intro=1;
  window.__e={sim,units:drawUnits,V,ST,SITE,tap,select,draw,endTurn,renderer,get OP(){return OP},FX,skip:()=>OP&&finish(),LAB,seen,setPr:x=>{pr=x;size()}};
  draw(now(),.001);$('#load').classList.add('off');document.body.classList.add('ready');last=now();if(!window.__stop)requestAnimationFrame(loop);window.__ready=true;
  }catch(e){console.error(e);$('#load').innerHTML='<b>Empire</b><span>This device could not start the 3D view.<br>'+String(e.message||e).replace(/</g,'&lt;')+'</span>'}
})();
