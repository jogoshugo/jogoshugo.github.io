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
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.info.autoReset=false;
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
let mat,shadMat,shadLite,sets={},GEO;const dyn=[];
let _r=77;const rnd=()=>{_r=_r+0x6D2B79F5|0;let t=Math.imul(_r^_r>>>15,1|_r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
class Batch{constructor(g,max,shadow){this.m=new T.InstancedMesh(g.clone(),mat,max);this.t=new T.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);this.m.geometry.setAttribute('tint',this.t);this.m.count=0;this.m.frustumCulled=false;scene.add(this.m);
  if(shadow){const q=new T.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);q.translate(0,0,-.5);this.s=new T.InstancedMesh(q,shadow.a?shadLite:shadMat,max);this.s.count=0;this.s.frustumCulled=false;this.s.renderOrder=1;scene.add(this.s);this.sh=shadow}}
  reset(){this.m.count=0;if(this.s)this.s.count=0}
  add(x,y,z,ry,sx,sy,sz,c){const i=this.m.count++;_m.compose(_p.set(x,y,z),_q.setFromAxisAngle(_y,ry),_s.set(sx,sy,sz));this.m.setMatrixAt(i,_m);if(c)this.t.setXYZ(i,c.r,c.g,c.b);
    if(this.s){this.s.count++;const L=this.sh.h*sy*2.6;_m.compose(_p.set(x+.02,y+.018,z+.02),_q.setFromAxisAngle(_y,SHA),_s.set(this.sh.w*Math.max(sx,sz)*1.15,1,L+this.sh.w*sz*.5));this.s.setMatrixAt(i,_m)}}
  done(){for(const m of[this.m,this.s])if(m)m.instanceMatrix.needsUpdate=true;this.t.needsUpdate=true}}
const _m=new T.Matrix4(),_p=new T.Vector3(),_q=new T.Quaternion(),_s=new T.Vector3(),_y=new T.Vector3(0,1,0),SHA=Math.atan2(-.6,-.8);

const SITE={};
function sites(){for(const id of W.ids){const t=W.t[id];const x=wx(t.x),z=wz(t.y),big=t.a>9000;SITE[id]={x,z,k:big?1.28:.86}}SITE.ita.z-=.0;SITE.egy.x+=0}
function buildStatic(){
  for(const k of['house','roofed','wall','derrick','factory','flag'])sets[k].reset();
  for(const id of W.ids){const s=ST[id],p=SITE[id],c=s.o>=0?lin(POW[s.o].c):lin('#8d8a80'),k=p.k;p.y=ground(p.x,p.z);
    const seed=(id.charCodeAt(0)*31+id.charCodeAt(1)*7+id.charCodeAt(2));let r=seed;const R=()=>{r=(r*16807+11)%2147483647;return r/2147483647};R();R();
    const n=s.cap?46:s.o>=0?24:13,rad=(s.cap?.78:s.o>=0?.60:.44)*k;
    for(let i=0;i<n;i++){const q=Math.sqrt((i+.5)/n),a=i*2.39996+R()*.5,d=q*rad,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,mid=1-q;const h=(.10+R()*.13+(s.cap?mid*mid*.95*(.5+R()*.6):mid*.22*R()))*k,b=(.075+R()*.055)*k*(s.cap&&mid>.6?1.15:1);
      sets[h>.2*k?'house':'roofed'].add(x,ground(x,z)-.02,z,Math.floor(R()*4)*.4,b*1.2,h,b,c)}
    if(s.w)sets.wall.add(p.x,p.y-.04,p.z,.3,rad*1.28,.55+.28*s.w*k,rad*1.28,c);
    if(s.o>=0)sets.flag.add(p.x-.05*k,p.y+(s.cap?.55:.12)*k,p.z+.1*k,-.35,k*1.05,k*1.05,k*1.05,c);
    if(s.oil)for(const[a,b]of[[1.25,-.55],[1.7,-.25],[1.45,-1.0]]){const x=p.x+a*k,z=p.z+b*k;sets.derrick.add(x,ground(x,z),z,.4,k,k,k,c)}
    if(s.f){const x=p.x-1.35*k,z=p.z-.35;sets.factory.add(x,ground(x,z),z,.25,1.25*k,1.25*k,1.25*k,c)}
  }
  for(const k of['house','roofed','wall','derrick','factory','flag'])sets[k].done()}
function trees(){const N=MOB?8000:20000;let n=0;const tw=800,th=410;for(let g=0;g<N*45&&n<N;g++){const x=rnd()*160-80,z=rnd()*76-38,u=Math.floor((x+80)/160*tw),v=Math.floor((z+41)/82*th),i=(v*tw+u)*4;const k=idSmall[Math.floor(v/2)*FW+Math.floor(u/2)];if(!k||k>59||coData[i]<150)continue;const cl=Math.sin(x*1.7+z*.9)*Math.sin(z*2.1-x*.6)+rnd()*1.1;if(cl<.25)continue;
    const r=cData[i],G=cData[i+1],b=cData[i+2];if(G<r*1.02||G<b*1.15||r>105)continue;if(rnd()>.25+(G-r)/22)continue;const y=ground(x,z);if(y>.95)continue;const near=SITE[W.ids[k-1]];if(Math.hypot(near.x-x,near.z-z)<1.25)continue;
    const s=.075+rnd()*.075;const trop=Math.abs((z-8)/40)<.30&&rnd()<.75;sets[trop?'palm':'tree'].add(x,y-.02,z,rnd()*6,s,s*(1+rnd()*.5),s);n++}sets.tree.done();sets.palm.done()}
function slots(id,u){const p=SITE[id],k=p.k,out=[];const row=(type,n,dz,gap)=>{for(let i=0;i<n;i++)out.push([type,p.x+(i-(n-1)/2)*gap*k,p.z+dz*k])};const f=ST[id].w||ST[id].cap?1.42:1.02;row('tank',u.t,f+.02,.58);row('infantry',Math.min(u.i,5),f+(u.t?.62:.05),.44);row('artillery',u.a,f+(u.t?1.12:.55),.6);return out}
const MOVES=[];
function drawUnits(now){for(const k of['tank','infantry','artillery'])sets[k].reset();
  const put=(ty,x,z,ry,c,k)=>{const y=ground(x,z)+(ty==='infantry'?0:.005);sets[ty].add(x,Math.max(y,.02),z,ry,k,k,k,c)};
  for(const id of W.ids){const s=ST[id];if(!seen.has(id))continue;const c=s.o>=0?lin(POW[s.o].c):lin('#a39d8c'),k=SITE[id].k*1.08;for(const[ty,x,z]of slots(id,s.u))put(ty,x,z,s.o===0?.35:-.5,c,k)}
  for(const m of MOVES){const t=Math.min(1,(now-m.t0)/m.dur),e=t<.5?2*t*t:1-(2-2*t)**2/2,A=SITE[m.a],B=SITE[m.b],ang=Math.atan2(B.x-A.x,B.z-A.z);let i=0;const c=lin(POW[0].c),k=(A.k+B.k)/2;
    const list=[...Array(m.u.t).fill('tank'),...Array(m.u.i).fill('infantry'),...Array(m.u.a).fill('artillery')];
    for(const ty of list){const lag=Math.floor(i/2)*.62,side=(i%2-.5)*.62;i++;const L=Math.hypot(B.x-A.x,B.z-A.z),d=Math.max(0,Math.min(L-1.1,e*(L+2)-lag));put(ty,A.x+Math.sin(ang)*d+Math.cos(ang)*side*k,A.z+Math.cos(ang)*d-Math.sin(ang)*side*k,ang,c,k)}}
  for(const k of['tank','infantry','artillery'])sets[k].done()}

// ---- camera
const V={x:-2,z:3,d:62,gx:-2,gz:3,gd:46,intro:0,az:0};
const pitchOf=d=>{const t=Math.min(1,Math.max(0,(d-7)/52));return T.MathUtils.degToRad(23+33*Math.pow(t,.75))};
function place(dt){const k=1-Math.exp(-dt*(V.intro>0?.95:7));V.x+=(V.gx-V.x)*k;V.z+=(V.gz-V.z)*k;V.d+=(V.gd-V.d)*k;
  let p=pitchOf(V.d);if(V.intro>0){V.intro=Math.max(0,V.intro-dt/4.2);const e=V.intro*V.intro*(3-2*V.intro);p=p*(1-e)+.075*e;V.az=-.42*e}else V.az=0;
  const gy=Math.max(0,ground(V.x,V.z)),h=Math.sin(p)*V.d,r=Math.cos(p)*V.d;cam.position.set(V.x-Math.sin(V.az)*r,gy+h,V.z+Math.cos(V.az)*r);
  cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+.8);cam.lookAt(V.x,gy+(V.intro>0?V.intro*1.2:0),V.z);cam.updateMatrixWorld();uni.uCam.value.copy(cam.position);uni.uHaze.value=26+V.d*1.75}
const clampV=()=>{V.gd=Math.min(MOB&&innerWidth<innerHeight?150:104,Math.max(7,V.gd));V.gx=Math.min(72,Math.max(-72,V.gx));V.gz=Math.min(37,Math.max(-32,V.gz))};
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.12);
function pick(px,py){ray.setFromCamera({x:px/innerWidth*2-1,y:1-py/innerHeight*2},cam);const p=ray.ray.intersectPlane(plane,new T.Vector3());return p&&Math.abs(p.x)<80&&Math.abs(p.z)<41?p:null}
function idAt(px,py){let b=null,bd=30;for(const id in LAB){const l=LAB[id];if(l.on&&Math.hypot(l.sx-px,l.sy-py)<bd){b=id;bd=Math.hypot(l.sx-px,l.sy-py)}}if(b)return b;const p=pick(px,py);if(!p)return null;const k=idFull[Math.floor((p.z+41)/82*820)*1600+Math.floor((p.x+80)/160*1600)];return k&&k<60?W.ids[k-1]:null}

// ---- labels and panels
const LAB={};
function labels(){const box=$('#labels');for(const id of W.ids){const e=document.createElement('div');e.className='lab';box.append(e);LAB[id]={e}}relabel()}
const I={i:'<svg viewBox="0 0 16 16"><path d="M8 1.5a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8M3.6 14.5V10c0-2 1.600-3 4.400-3s4.400 1 4.400 3v4.500z"/></svg>',t:'<svg viewBox="0 0 16 16"><path d="M5 4h5v1h5v1.500h-5V8H5zM2 8.500h12l1 2-1.500 2.500h-11L1 10.500z"/></svg>',a:'<svg viewBox="0 0 16 16"><path d="M14.500 3 15.300 4.300 8.500 8.600A3 3 0 1 1 6 7.900zM1 12h3v1.500H1z"/></svg>'};
function relabel(){for(const id of W.ids){const s=ST[id],vis=seen.has(id),near=s.o===0||[...NB[id]].some(n=>ST[n].o===0);const c=s.o>=0?POW[s.o].c:'#b9b19f';LAB[id].vis=vis;
  LAB[id].e.style.setProperty('--c',c);LAB[id].e.innerHTML=`<b>${s.cap?'<i>★</i>':''}${NAMES[id]}</b><span>${near?['i','t','a'].filter(k=>s.u[k]).map(k=>I[k]+s.u[k]).join(''):'?'}</span>`}}
function placeLabels(){const v=_p;for(const id of W.ids){const l=LAB[id],p=SITE[id];v.set(p.x,p.y+(ST[id].cap?1.55:.95)*p.k,p.z).project(cam);const on=l.vis&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05&&V.intro<.25&&(1-v.y)/2*innerHeight>86;l.sx=(v.x+1)/2*innerWidth;l.sy=(1-v.y)/2*innerHeight;if(on!==l.on){l.on=on;l.e.style.opacity=on?1:0}if(on)l.e.style.transform=`translate(${l.sx.toFixed(1)}px,${l.sy.toFixed(1)}px) translate(-50%,-100%) scale(${Math.min(1,Math.max(.72,40/V.d+.25)).toFixed(3)})`}}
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

const Final={uniforms:{tDiffuse:{value:null},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;vec2 q=u-.5;c*=1.-dot(q,q)*.62;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.10);c=mix(c,c*vec3(.93,1.,1.10),smoothstep(.35,0.,l));c+=(fract(sin(dot(u*vec2(1920.,1080.)+t,vec2(12.98,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`};
(async()=>{
  try{
  const [tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH,tPf]=await Promise.all([load('color.webp'),load('sun.webp'),load('ao.webp'),load('coast.webp'),load('border.webp'),load('id.png',{near:1}),load('deep.webp'),load('lights.webp'),load('noise.webp',{rep:1}),load('height.webp'),load('puff.webp',{rep:1})]);
  const hp=pix(tH);hData=hp.data;hW=hp.width;hH=hp.height;cData=pix(tC,800,410).data;coData=pix(tCo,800,410).data;
  const f=pix(tI),half=(w,h)=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+x]=f.data[(Math.floor((y+.5)*f.height/h)*f.width+Math.floor((x+.5)*f.width/w))*4];return o};idSmall=half(FW,FH);idFull=half(1600,820);
  // keep the ids that spilled into the sea out of the fog mask, so only land counts
  fogTex=new T.DataTexture(fogPx,FW,FH);fogTex.flipY=true;fogTex.minFilter=fogTex.magFilter=T.LinearFilter;
  ownTex=new T.DataTexture(new Uint8Array(64*4),64,1);owners();
  const tex={tC,tS,tA,tCo,tB,tI,tD,tL,tN,tH,tPf};const u={...uni,...tU,uZoom:{value:1},tO:{value:ownTex},tF:{value:fogTex}};for(const k in tex)u[k]={value:tex[k]};
  const sm=(v,fr,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:fr,...o});
  const g=new T.PlaneGeometry(160,82,MOB?500:1000,MOB?256:512);g.rotateX(-Math.PI/2);const ter=new T.Mesh(g,sm(S.terrainV,S.terrainF));ter.frustumCulled=false;scene.add(ter);
  { // open sea around the map
    const ps=[];const add=(x0,x1,z0,z1)=>{const q=new T.PlaneGeometry(x1-x0,z1-z0);q.rotateX(-Math.PI/2);q.translate((x0+x1)/2,0,(z0+z1)/2);const uv=q.attributes.uv,p=q.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/160+.5,.5-p.getZ(i)/82);const m=new T.Mesh(q,sm('varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',S.terrainF));m.frustumCulled=false;scene.add(m)};
    add(-500,500,-500,-41);add(-500,500,41,300);add(-500,-80,-41,41);add(80,500,-41,41)}
  const sky=new T.Mesh(new T.SphereGeometry(400,32,20),sm(S.skyV,S.skyF,{side:T.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
  mat=sm(S.modelV,S.modelF,{side:T.DoubleSide});shadMat=new T.ShaderMaterial({vertexShader:S.shadV,fragmentShader:S.shadF,uniforms:{uA:{value:.62}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  shadLite=shadMat.clone();shadLite.uniforms.uA.value=.30;GEO=models();const mk=(k,n,s)=>sets[k]=new Batch(GEO[k],n,s);
  mk('house',900,{w:1,h:1});mk('roofed',900,{w:1,h:.9});mk('wall',40);mk('derrick',20,{w:.12,h:.6});mk('factory',6,{w:.4,h:.25});mk('flag',40,{w:.04,h:.9});mk('tree',20000,{w:.6,h:.8,a:1});mk('palm',20000,{w:.6,h:.7,a:1});mk('tank',120,{w:.42,h:.24});mk('infantry',260,{w:.3,h:.2});mk('artillery',60,{w:.3,h:.25});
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
  let last=now(),slow=0,frames=0;const draw=(t,dt)=>{uni.uTime.value=t;place(dt);fogStep(dt);for(const m of[...MOVES])if(t-m.t0>=m.dur){MOVES.splice(MOVES.indexOf(m),1);arrive(m)}drawUnits(t);const b=t-boom.at;bm.visible=b<.9;if(bm.visible){bm.position.copy(boom.p);bm.scale.setScalar(1+b*5);bm.material.opacity=(1-b/.9)**2}for(const m of dyn)m.visible=V.d>5;fin.uniforms.t.value=t%7;renderer.info.reset();comp.render();placeLabels()};
  const loop=()=>{const t=now(),dt=Math.min(.1,t-last);last=t;draw(t,dt);if(++frames>30&&document.visibilityState==='visible'){slow=slow*.95+dt*.05;if(slow>.034&&pr>.7){pr*=.82;size();slow=.016;frames=0}}if(!window.__stop)requestAnimationFrame(loop)};
  V.x=-26;V.z=6;V.d=26;V.gx=SITE.egy.x-3;V.gz=SITE.egy.z-1;V.gd=innerWidth<innerHeight?44:36;V.intro=1;
  window.__e={V,ST,SITE,tap,select,draw,endTurn,renderer,MOVES,LAB,seen,setPr:x=>{pr=x;size()}};
  draw(now(),.001);$('#load').classList.add('off');document.body.classList.add('ready');last=now();if(!window.__stop)requestAnimationFrame(loop);window.__ready=true;
  }catch(e){console.error(e);$('#load').innerHTML='<b>Empire</b><span>This device could not start the 3D view.<br>'+String(e.message||e).replace(/</g,'&lt;')+'</span>'}
})();
