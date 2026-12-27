// The 3D picture. It only reads the game (game.js); it never changes it. Game units: x along the run, y down with sand at GY. Here y is up with sand at 0, and x is counted from the left edge of the camera.
import * as T from 'three';
import * as S from './shaders.js';
import BIN from './models.bin';
import META from './models.json';
import {makeArt} from './art.js';
import {Fighter,OLDRUN} from './nomad.js';
import {Runner,rebone,NB} from './runner.js';
import {R as RP,setEngine,Field,Near,Town,scrap,SCRAP,cut} from './solid.js';
import {G,P,ents,segs,ledges,parts,W,H,GY,BIOME_M,dune,groundY,baseAt,hsh,clamp,lerp,rnd,wormR,wyrmPt,TOUCH,PAL} from './game.js';
const PER=S.PERIOD,PI=Math.PI,LOW=/[?&]low\b/.test(location.search),MOB=TOUCH&&Math.min(screen.width,screen.height)<900;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mod=(a,n)=>((a%n)+n)%n;
// ---- light and colour of the four regions
const RE=[
 {el:.205,sun:[4.1,2.40,1.10],zen:[.055,.165,.44],hor:[.70,.47,.33],glow:[1.35,.72,.31],amb:[.30,.34,.46],bnc:[.30,.185,.10],sand:[.62,.355,.165],rock:[.30,.165,.095],fog:1/4300,amp:1,mesa:.12,salt:0,night:0,cl:.75,ridge:1,exp:1},
 {el:.46,sun:[2.75,2.40,1.90],zen:[.045,.165,.46],hor:[.44,.56,.70],glow:[.9,.78,.58],amb:[.24,.32,.45],bnc:[.26,.24,.20],sand:[.50,.445,.365],rock:[.27,.225,.19],fog:1/6000,amp:.05,mesa:.25,salt:1,night:0,cl:1,ridge:1.5,exp:.86},
 {el:.17,sun:[4.1,1.75,.62],zen:[.13,.10,.25],hor:[.90,.36,.19],glow:[1.5,.60,.22],amb:[.31,.25,.34],bnc:[.32,.12,.055],sand:[.56,.215,.095],rock:[.40,.125,.06],fog:1/3400,amp:.42,mesa:1,salt:0,night:0,cl:.9,ridge:1.3,exp:1.02},
 {el:.46,sun:[.62,.82,1.30],zen:[.006,.012,.040],hor:[.050,.085,.165],glow:[.13,.18,.30],amb:[.055,.080,.150],bnc:[.040,.040,.055],sand:[.46,.36,.31],rock:[.20,.165,.165],fog:1/3600,amp:1.1,mesa:.3,salt:0,night:1,cl:.35,ridge:1,exp:1.35}];
const KG=[.74,.80,.80,.55];const L={};function region(){const d=G.dist/BIOME_M,i=Math.floor(d),t=clamp((d-i-.86)/.14,0,1),e=t*t*(3-2*t),a=RE[i%4],b=RE[(i+1)%4];art.setSky(i%4,(i+1)%4,e,KG[i%4],KG[(i+1)%4]);for(const k in a)L[k]=Array.isArray(a[k])?a[k].map((v,j)=>lerp(v,b[k][j],e)):lerp(a[k],b[k],e)}
const AZ=[.52,-.854];
// ---- renderer
export const glc=document.getElementById('g');
const R=new T.WebGLRenderer({canvas:glc,antialias:false,powerPreference:'high-performance',alpha:false});if(!R.capabilities.isWebGL2)throw new Error('no WebGL2');
R.autoClear=false;R.info.autoReset=false;R.outputColorSpace=T.LinearSRGBColorSpace;
const HF=T.HalfFloatType;if(!R.extensions.has('EXT_color_buffer_float')&&!R.extensions.has('EXT_color_buffer_half_float'))throw new Error('no float targets');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,5,14000);cam.matrixAutoUpdate=true;
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const qs=new T.Scene(),qm=new T.Mesh(tri),qc=new T.Camera();qm.frustumCulled=false;qs.add(qm);
const pass=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(qs,qc)};
const full=(f,u)=>new T.ShaderMaterial({vertexShader:S.ptV,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
// tileable noise: r,g,b = clouds of different grain, a = distance to the edge between cells (dried salt)
function noiseTex(){const n=256,D=new Uint8Array(n*n*4);let s=9;const r=()=>{s=s*16807%2147483647;return s/2147483647};
  for(let c=0;c<3;c++){const F=new Float32Array(n*n);let lo=9,hi=-9;let a=1;for(let o=0;o<5;o++){const m=[4,5,7][c]*2**o,q=new Float32Array(m*m).map(r);for(let y=0;y<n;y++){const v=y/n*m,j=v|0,fy=v-j,gy=fy*fy*(3-2*fy),j1=(j+1)%m;for(let x=0;x<n;x++){const u=x/n*m,i=u|0,fx=u-i,gx=fx*fx*(3-2*fx),i1=(i+1)%m;F[y*n+x]+=a*((q[j*m+i]*(1-gx)+q[j*m+i1]*gx)*(1-gy)+(q[j1*m+i]*(1-gx)+q[j1*m+i1]*gx)*gy)}}a*=.56}
    for(const v of F){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<F.length;i++)D[i*4+c]=(F[i]-lo)/(hi-lo)*255}
  const m=12,pt=[];for(let i=0;i<m*m;i++)pt.push([(i%m+.15+.7*r())/m,((i/m|0)+.15+.7*r())/m]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,ci=u*m|0,cj=v*m|0;let a=9,b=9;for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){const q=pt[mod(cj+dj,m)*m+mod(ci+di,m)];let dx=Math.abs(q[0]-u),dy=Math.abs(q[1]-v);if(dx>.5)dx=1-dx;if(dy>.5)dy=1-dy;const d=Math.hypot(dx,dy)*m;if(d<a){b=a;a=d}else if(d<b)b=d}D[(y*n+x)*4+3]=Math.min(255,(b-a)*255)}
  const t=new T.DataTexture(D,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=MOB?4:8;t.needsUpdate=true;return t}
const tN=noiseTex();
// height field of the dunes, made once on the graphics card: height, slope, and how high the horizon stands toward the sun
const FN=1024,rt=(w,h,o)=>new T.WebGLRenderTarget(w,h,{type:HF,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const f1=rt(FN,FN,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping}),f2=rt(FN,FN,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4});
pass(full(S.fieldF,{}),f1);{const l=Math.hypot(...AZ);pass(full(S.field2F,{tH:{value:f1.texture},uAz:{value:new T.Vector2(AZ[0]/l,AZ[1]/l)},uN:{value:FN}}),f2)}R.setRenderTarget(null);f1.dispose();
// ---- shared settings of all materials
const arr=(n,f)=>Array.from({length:n},f),v4=()=>new T.Vector4();
const SH=LOW?[1024,512]:MOB?[1536,768]:[2048,1024];
const shRT=new T.WebGLRenderTarget(SH[0],SH[1],{minFilter:T.NearestFilter,magFilter:T.NearestFilter});shRT.depthTexture=new T.DepthTexture(SH[0],SH[1],T.UnsignedIntType);
const U={uCam:{value:V()},uSun:{value:V()},uTime:{value:0},uTm:{value:0},uOx:{value:0},uFog:{value:0},uNight:{value:0},uStorm:{value:0},tN:{value:tN},tF:{value:f2.texture},uLP:{value:arr(S.NL,v4)},uLC:{value:arr(S.NL,()=>V())},tSh:{value:shRT.depthTexture},uShM:{value:new T.Matrix4()},uShOn:{value:1},uShPx:{value:new T.Vector2(1/SH[0],1/SH[1])},
  uAmp:{value:1},uLane:{value:v4()},uMound:{value:arr(S.NM,v4)},uGap:{value:arr(S.NG,v4)},uRing:{value:arr(S.NR,v4)},uSalt:{value:0},uGrid:{value:v4()},uCl:{value:1},uRidge:{value:1}};
for(const[k,n]of[['uSunC','sun'],['uZen','zen'],['uHor','hor'],['uGlow','glow'],['uAmb','amb'],['uBnc','bnc'],['uSand','sand'],['uRock','rock']])U[k]={value:V(),k:n};
const art=makeArt(U,{small:MOB||LOW,aniso:MOB?4:8});export const ready=art.ready;
const COLS=['uSunC','uZen','uHor','uGlow','uAmb','uBnc','uSand','uRock'].map(k=>[U[k].value,U[k].k]);
const DEF={TAPS:LOW?4:MOB?6:10};
const mat=(vs,fs,u={},o={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...U,...u},defines:{...DEF,...(o.def||{})},side:o.side??T.FrontSide,transparent:!!o.blend,depthWrite:!o.blend,...(o.blend?{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation}:{})});
const add=(g,m,order=0)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=order;scene.add(q);return q};
const casters=[];const cast=(m,d)=>{m.userData.d=d;casters.push(m);return m};
// ---- ground, sky
{const cols=LOW?140:MOB?200:280,z=[];let q=560;while(q>-9200){z.push(q);q-=q>240?16:q>-130?(MOB?6:4.5):Math.max(8,(640-q)*(MOB?.027:.0195))}z.push(-9400);const g=new T.BufferGeometry(),n=cols+1,p=new Float32Array(n*z.length*3),a=new Float32Array(n*z.length),ix=[];
  z.forEach((zz,j)=>{for(let i=0;i<n;i++){p[(j*n+i)*3]=i/cols*2-1;a[j*n+i]=zz;if(j<z.length-1&&i<cols){const k=j*n+i;ix.push(k,k+1,k+n,k+1,k+n+1,k+n)}}});
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aZ',new T.BufferAttribute(a,1));g.setIndex(ix);add(g,mat(S.terrainV,S.terrainF),5);U.uGrid.value.z=cols}
add(new T.BoxGeometry(2,2,2),mat(S.skyV,S.skyF,{},{side:T.BackSide}),9).material.depthFunc=T.LessEqualDepth;
const chasms=[];{const g=new T.BufferGeometry(),p=[],ix=[];for(let s=0;s<2;s++)for(let i=0;i<=90;i++)for(let j=0;j<=16;j++){p.push(s,i/90,j/16);if(i<90&&j<16){const k=s*91*17+i*17+j;ix.push(k,k+1,k+17,k+1,k+18,k+17)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);for(let i=0;i<S.NG;i++){const m=add(g,mat(S.chasmV,S.chasmF,{uG:{value:v4()}},{side:T.DoubleSide}),4);m.visible=false;chasms.push(m)}}
// ---- models
const geo={};function model(k){if(geo[k])return geo[k];const m=META[k],b=BIN.buffer,o=BIN.byteOffset,g=new T.BufferGeometry();g.setAttribute('pm',new T.BufferAttribute(new Int16Array(b,o+m.p,m.n*4),4));g.setAttribute('nm',new T.BufferAttribute(new Int8Array(b,o+m.q,m.n*4),4,true));g.setAttribute('ca',new T.BufferAttribute(new Uint8Array(b,o+m.c,m.n*4),4,true));g.setAttribute('an',new T.BufferAttribute(new Uint8Array(b,o+m.a,m.n*4),4));if(m.t!==undefined)g.setAttribute('tx',new T.BufferAttribute(new Uint16Array(b,o+m.t,m.n*2),2,true));g.setIndex(new T.BufferAttribute(m.w===2?new Uint16Array(b,o+m.x,m.i):new Uint32Array(b,o+m.x,m.i),1));return geo[k]=g}
const mu=(k,o)=>({uS:{value:META[k].s/32767},uFlash:{value:0},uFade:{value:1},uHeat:{value:0},uRk:{value:o.rk||0},tA:art.skin(o.skin||k)});
// one of a kind, with bones
class One{constructor(k,o={}){const u=mu(k,o),def={BONES:1,...(o.def||{})};this.B=arr(o.def&&o.def.NB||13,()=>new T.Matrix4());u.uB={value:this.B};this.u=u;this.m=add(o.geo||model(k),mat(S.modelV,o.frag||S.modelF,{...u,...(o.u||{})},{def,side:T.DoubleSide}),1);this.m.matrixAutoUpdate=false;this.m.visible=false;if(!o.noCast)cast(this.m,mat(S.depthV,S.depthF,u,{def,side:T.DoubleSide}))}
  hide(){this.m.visible=false}
  put(x,y,z,ry=0,s=1,rz=0,rx=0){this.m.visible=true;this.m.matrix.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YZX')),_s.setScalar(s))}
  bone(i,px,py,pz,rx,ry,rz,par,dx=0,dy=0,dz=0){const M=this.B[i];M.makeRotationFromEuler(_e.set(rx,ry,rz,'YXZ'));M.setPosition(px+dx,py+dy,pz+dz);_m.makeTranslation(-px,-py,-pz);M.multiply(_m);if(par!==undefined)M.premultiply(this.B[par])}}
// many of a kind
class Many{constructor(k,max,o={}){k=o.as||k;const u=o.geo?{...mu('knife',o),uS:{value:.001}}:mu(k,o);this.u=u;const M=mat(S.modelV,S.modelF,u,o.def?{def:o.def}:{});this.m=new T.InstancedMesh(o.geo||model(k),M,max);this.m.count=0;this.m.frustumCulled=false;this.m.renderOrder=1;this.max=max;scene.add(this.m);if(o.flat){const f=new T.InstancedMesh(this.m.geometry,mat(S.flatV,S.flatF,u,{side:T.DoubleSide}),1);f.material.blending=T.CustomBlending;f.material.blendEquation=T.MinEquation;f.material.blendSrc=f.material.blendDst=T.OneFactor;f.material.transparent=true;f.material.depthWrite=false;f.instanceMatrix=this.m.instanceMatrix;f.frustumCulled=false;f.renderOrder=8;scene.add(f);this.f=f}if(!o.noCast)cast(this.m,mat(S.depthV,S.depthF,u))}
  addQ(p,q,s){if(this.m.count>=this.max)return;this.m.setMatrixAt(this.m.count++,_m.compose(p,q,_s.setScalar(s)));this.m.instanceMatrix.needsUpdate=true}
  add(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,ord='YXZ'){if(this.m.count>=this.max)return;_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,ord)),_s.set(sx,sy,sz));this.m.setMatrixAt(this.m.count++,_m);this.m.instanceMatrix.needsUpdate=true}}
const _p=V(),_q=new T.Quaternion(),_e=new T.Euler(),_s=V(),_m=new T.Matrix4(),_v=V(),_w=V();
rebone.s=META.nomad.s/32767;const hero=new Runner(),heroM=new One('nomad',{skin:'runner',rk:1.55,geo:OLDRUN?null:rebone(model('nomad')),def:{GOGGLES:1,...(OLDRUN?{}:{NB})}});heroM.u.uB.value=hero.M;heroM.m.userData.d.uniforms.uB.value=hero.M;
const clothU={uFade:heroM.u.uFade},cloth=cast(add(hero.geo,mat(S.clothV,S.clothF,clothU,{side:T.DoubleSide}),1),new T.ShaderMaterial({vertexShader:S.clothV,fragmentShader:S.plainF,side:T.DoubleSide}));cloth.matrixAutoUpdate=false;
const boss={gunship:new One('gunship'),raider:new One('raider'),scarab:new One('scarab'),golem:new One('golem',{rk:1.75,def:{MAGMA:1}}),wraith:new One('wraith',{def:{SWAY:1,ROBE:1}})};
const M={};for(const[k,n,o]of[['drone',12],['knife',64],['bomb',12],['missile',2],['spike',14],['harpoon',8],['drum',1],['flask',4],['spice',90,{def:{GEM:1}}],['shard',14,{rk:0}],['rock0',230],['rock1',230],['rock2',230],['rock3',230],['arch0',4],['arch1',4],['pillar0',4],['pillar1',4],['butte0',40,{noCast:1}],['butte1',40,{noCast:1}],['butte2',40,{noCast:1}],['harvester',2,{noCast:1,flat:1,rk:1.7,def:{LAMPS:1}}],['flyer',10,{noCast:1,flat:1}],['blade',80,{noCast:1,flat:1}],['tent0',6,{noCast:1,flat:1}],['tent1',12,{noCast:1,flat:1}],['folk',40,{noCast:1,flat:1}],['town0',14,{noCast:1}],['town1',14,{noCast:1}],['keep',4,{noCast:1}],...['plate','pipe','beam','wheel'].map(k=>[k,40,{geo:scrap(k)}]),...['plate','pipe','beam','wheel'].map(k=>['F'+k,40,{geo:scrap(k),noCast:1}]),...[0,1,2,3].map(i=>['Frock'+i,40,{as:'rock'+i,noCast:1}])])M[k]=new Many(k,n,o);
const rope=add(new T.CylinderGeometry(.32,.32,1,5,1),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:S.COMMON+`varying vec3 vP;void main(){gl_FragColor=vec4(haze(vec3(.42,.32,.20)*(uAmb+uSunC*.35),vP),1.);}`}),1),rope2=rope.clone();rope2.frustumCulled=false;scene.add(rope2);
// ---- worms
const tube=(n,m)=>{const g=new T.BufferGeometry(),p=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=j/m*2*PI;p.push(i/n,Math.cos(a),Math.sin(a));if(i<n&&j<m){const k=i*(m+1)+j;ix.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
const tubeHi=tube(MOB?150:230,MOB?28:40),tubeLo=tube(60,14);
class Worm{constructor(hi){this.P=arr(48,v4);const u=this.u={uP:{value:this.P},uRing:{value:.6},uSkin:{value:V(.30,.215,.145)},uFlash:{value:0}};this.b=cast(add(hi?tubeHi:tubeLo,mat(S.wormV,S.wormF,u,{side:T.DoubleSide}),2),mat(S.wormDV,S.plainF,u,{side:T.DoubleSide}));this.h=new One('maw',{frag:S.mawF,u:{uSkin:u.uSkin,uFlash:u.uFlash}});this.h.u.uFlash=u.uFlash;this.hide()}
  hide(){this.b.visible=false;this.h.hide()}
  // pts: [x,y,z,r] from the head backward; open 0..1
  set(pts,open,ring){this.b.visible=true;const n=pts.length;let len=0;for(let i=0;i<48;i++){const f=i/47*(n-1),j=Math.min(n-2,f|0),t=f-j,a=pts[j],b=pts[j+1],o=this.P[i];o.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t);if(i)len+=Math.hypot(o.x-this.P[i-1].x,o.y-this.P[i-1].y,o.z-this.P[i-1].z)}
    for(let i=40;i<48;i++)this.P[i].w*=Math.sqrt((47.2-i)/7.2);const r=this.P[0].w;this.u.uRing.value=Math.max(.05,Math.round(len/(r*.44))/47);const a=this.P[0],b=this.P[2];_v.set(a.x-b.x,a.y-b.y,a.z-b.z).normalize();const h=this.h;h.m.visible=true;_q.setFromUnitVectors(_w.set(1,0,0),_v).multiply(FLIP);h.m.matrix.compose(_p.set(a.x,a.y,a.z),_q,_s.setScalar(r*1.0));h.B[0].identity();
    for(let j=0;j<3;j++){const u=j*2*PI/3+PI/2;_m.makeRotationAxis(_w.set(0,-Math.sin(u),Math.cos(u)),open*.95);const B=h.B[1+j];const y=Math.cos(u)*.95,z=Math.sin(u)*.95;B.makeTranslation(0,y,z).multiply(_m).multiply(_m2.makeTranslation(0,-y,-z))}}}
const _m2=new T.Matrix4(),FLIP=new T.Quaternion(1,0,0,0);const worms=[new Worm(1),new Worm(1),new Worm(1)],farW=new Worm(1),eels=arr(5,()=>new Worm(0));let wn=0,en=0;for(const e of eels)e.h.m.userData.small=1;farW.b.userData.far=farW.h.m.userData.far=1;
// ---- smoke, dust, sparks and glows
const FX=LOW?1000:MOB?1500:2800,fxg=new T.InstancedBufferGeometry();{const q=new T.PlaneGeometry(2,2);fxg.setAttribute('position',q.attributes.position);fxg.setAttribute('uv',q.attributes.uv);fxg.setIndex(q.index)}
const fa=['pa','pb','pc'].map(k=>{const a=new T.InstancedBufferAttribute(new Float32Array(FX*4),4).setUsage(T.DynamicDrawUsage);fxg.setAttribute(k,a);return a}),fd=new T.InstancedBufferAttribute(new Float32Array(FX*3),3).setUsage(T.DynamicDrawUsage);fxg.setAttribute('pd',fd);
const fxm=add(fxg,mat(S.fxV,S.fxF,{},{blend:1,side:T.DoubleSide}),20);let fn=0;
// kind: 0 lit dust, 1 glow, 2 grain, 3 bubble
function spr(x,y,z,s,r,g,b,a,kind=0,rot=0,seed=0,st=0,dx=1,dy=0,dz=0){if(fn>=FX||a<=.003)return;const i=fn*4;fa[0].array.set([x,y,z,s],i);fa[1].array.set([r,g,b,a],i);fa[2].array.set([rot,seed,kind,st],i);fd.array.set([dx,dy,dz],fn*3);fn++}
let puffs=[];const PF=LOW?240:MOB?460:1100;
function puff(x,y,z,o={}){if(puffs.length>PF)return;puffs.push({x,y,z,vx:0,vy:0,vz:0,s:4,gr:10,l:0,ml:1,a:.5,c:null,g:0,dr:1.2,k:0,st:0,rot:Math.random()*6.3,rv:rnd(-.6,.6),sd:Math.random()*9,...o})}
// grains of sand that fly like sand: thrown up, streaked by their speed, falling back
function grit(x,y,z,n,vx,vy,sp,o={}){if(LOW)n*=.4;else if(MOB)n*=.55;for(let i=0;i<n;i++){if(puffs.length>PF)return;const a=Math.random();puff(x+rnd(-1,1)*(o.w||3),y+rnd(0,2),z+rnd(-1,1)*(o.d||4),{vx:vx*(.4+.8*a)+rnd(-sp,sp),vy:vy*rnd(.25,1.1),vz:rnd(-sp,sp)*.6,s:rnd(.35,.85)*(o.s||1),gr:0,ml:o.ml||rnd(.5,1.1),a:rnd(.5,.95),k:2,st:o.st||.020,g:o.g||420,dr:.7,c:o.c})}}
const sparks=(x,y,z,n,v)=>{for(let i=0;i<n;i++)puff(x,y,z,{vx:rnd(-v,v),vy:rnd(-.2,1)*v,vz:rnd(-v,v)*.5,s:rnd(.4,.9),gr:0,ml:rnd(.25,.7),a:1,k:1,st:.030,c:[4.2,2.2,.6],g:380,dr:1})};
// a sheet of sand that rises like a curtain, with stones in it
function plume(x,n,pw,sz=1){if(pw>.4){grit(x,2,0,n*1.6,0,330*pw,90*pw,{w:26*sz,d:26*sz,s:1.5*Math.sqrt(sz),st:.026});if(Math.random()<n*.03||n>20)stones(x,4,0,Math.ceil(n*.14),230*pw,.8*sz)}for(let i=0;i<n;i++){const a=rnd(-1,1);puff(x+a*30*sz,rnd(-4,8),rnd(-28,28)*sz,{vx:a*70*pw+rnd(-25,25),vy:rnd(60,300)*pw,vz:rnd(-60,60)*pw,s:rnd(7,16)*sz,gr:rnd(18,36)*sz,ml:rnd(1.1,2.3),a:rnd(.45,.8),g:210,dr:1.5})}}
let lights=[];const light=(x,y,z,r,R_,G_,B_,k=1)=>lights.push([x,y,z,r,R_*k,G_*k,B_*k]);
// ---- rock shelves: built when they come into play
const shelf=new Map();
function buildShelf(s){const Lx=s.x1-s.x0,nx=Math.ceil(Lx/5)+8,prof=[[-1,-14],[-.92,10],[-.80,30],[-.66,0,1],[-.50,0,1],[-.36,0,1],[-.24,0,1],[-.12,0,1],[0,0,1],[.1,0,1],[.19,0,1],[.24,-2],[.26,-7],[.275,-12],[.30,-17],[.305,-24],[.33,-30],[.345,-38],[.38,-45],[.42,-53],[.46,-62],[.52,-80]],m=prof.length,p=[],ix=[],sd=hsh(s.x0)*99;const nz=(a,b,c)=>{const q=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hsh(i+j*57.3+sd),hsh(i+1+j*57.3+sd),u),lerp(hsh(i+(j+1)*57.3+sd),hsh(i+1+(j+1)*57.3+sd),u),v)-.5};return q(a,b+c*7.7)};
  for(let i=0;i<nx;i++){const x=clamp((i-1)*5,-4,Lx+16),gx=s.x0+clamp(x,0,Lx-.01);let top=GY-groundY(gx);const base=GY-dune(s.x0+x);if(x>Lx)top=lerp(top,base-14,sm(0,14,x-Lx));if(x<=0)top=base-6;const hgt=Math.max(0,top-base);
    for(let j=0;j<m;j++){const[zf,dy,flat]=prof[j],near=j<=10&&j>=5;let z=zf*(zf<0?210:150),y;if(flat){y=top+(near&&z>-55?0:nz(x*.035,z*.05,1)*Math.min(26,hgt*.5)*sm(50,120,-z)+sm(60,150,-z)*Math.min(18,hgt*.3))}else if(z<0)y=base+(top-base)*(1+Math.min(.5,.012*dy))*(j===0?0:1)*sm(-1,-.75,zf)-8*(j===0?1:0);else y=Math.max(top+dy*(.4+.6*Math.min(1,hgt/50)),base-9-(z-24)*.055-(j===m-1?12:0));
      const w=near?0:1;p.push(x+nz(y*.06+z*.02,x*.05,2)*13*w*(z>0?1:.4),y+(flat&&!near?nz(x*.11,z*.11,3)*7:0),z+(z>30?(nz(x*.030,y*.02,4)*44+nz(x*.09,y*.11,5)*20+Math.sin(y*.42+nz(x*.03,1,8)*6)*3.2):0)*Math.min(1,hgt/20));if(i<nx-1&&j<m-1){const k=i*m+j;ix.push(k,k+1,k+m,k+1,k+m+1,k+m)}}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const n=p.length/3,q=g.attributes.position.array,N=g.attributes.normal.array,pm=new Float32Array(n*4),nm=new Float32Array(n*4),ca=new Float32Array(n*4).fill(1),an=new Float32Array(n*4);
  for(let i=0;i<n;i++){pm.set([q[i*3],q[i*3+1],q[i*3+2],5],i*4);nm.set([N[i*3],N[i*3+1],N[i*3+2],0],i*4);const zf=prof[i%m];ca[i*4+3]=zf[0]>.2?clamp(1-(zf[0]-.2)*2.2,.35,1):zf[0]<-.6?.6:1}
  g=new T.BufferGeometry();for(const[k,a]of[['pm',pm],['nm',nm],['ca',ca],['an',an]])g.setAttribute(k,new T.BufferAttribute(a,4));g.setIndex(ix);const u={uS:{value:1},uFlash:{value:0},uFade:{value:1},uHeat:{value:0},uRk:{value:0}};const me=add(g,mat(S.modelV,S.modelF,u,{side:T.DoubleSide}),1);cast(me,shelfD);me.matrixAutoUpdate=false;return me}
const shelfD=mat(S.depthV,S.depthF,{uS:{value:1},uFade:{value:1}},{side:T.DoubleSide});
// ---- picture passes
// soft contact shadows and depth of field: 2 = all, 1 = shadows only (phones), 0 = none (?low, or a device that can't keep up)
let FXQ=LOW?0:MOB?1:2,ao1,ao2,d1,d2;const mA=full('#define AON '+(MOB?7:12)+'\n'+S.aoF,{tD:{value:null},uPI:{value:new T.Matrix4()},uPx:{value:new T.Vector2()},uPr:{value:1},uFogA:U.uFog}),mAB=full(S.aoB,{tA:{value:null},uPx:{value:new T.Vector2()}}),mD=full(S.dofF,{tA:{value:null},tZ:{value:null},uPx:{value:new T.Vector2()},uF:{value:590}});
let hd,b1,b2,b3,b4,ry,pw=0,ph=0,PR=1;const BL=!LOW;
const mB=full(S.brightF,{tA:{value:null},uPx:{value:new T.Vector2()}}),mG=full(S.blurF,{tA:{value:null},uPx:{value:new T.Vector2()}}),mR=full(S.raysF,{tA:{value:null},uS2:{value:new T.Vector2()},uT:U.uTime}),mF=full(S.finalF,{tA:{value:null},tB1:{value:null},tB2:{value:null},tR:{value:null},tN:{value:tN},uExp:{value:1},uT:U.uTime,uFl:{value:0},uHit:{value:0},uSt:U.uStorm,uRay:{value:0},uBloom:{value:BL?1:0},uDust:{value:V()},tZ:{value:null},tD5:{value:null},uAo:{value:0},uDof:{value:0},uF:mD.uniforms.uF});
function size(){const w=Math.max(2,Math.round(parseFloat(glc.style.width)*PR)),h=Math.max(2,Math.round(parseFloat(glc.style.height)*PR));if(w===pw&&h===ph)return;pw=w;ph=h;R.setPixelRatio(1);R.setSize(w,h,false);for(const t of[hd,b1,b2,b3,b4,ry,ao1,ao2,d1,d2])if(t){t.depthTexture?.dispose();t.dispose()}ao1=ao2=d1=d2=null;
  hd=rt(w,h,{depthBuffer:true,samples:LOW?0:4});const q=(k)=>rt(Math.max(1,w/k|0),Math.max(1,h/k|0));b1=q(4);b2=q(4);b3=q(10);b4=q(10);ry=q(6);if(FXQ){hd.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);const k=MOB?2.6:2;ao1=q(k);ao2=q(k);for(const t of[ao1,ao2])t.texture.minFilter=t.texture.magFilter=T.LinearFilter;if(FXQ>1){d1=q(4);d2=q(4)}}}
export function resize3d(w,h,dpr){glc.style.width=w+'px';glc.style.height=h+'px';if(!PR0){const px=w*h,cap=LOW?.6e6:MOB?1.15e6:2.6e6;PR0=PR=Math.min(dpr,Math.sqrt(cap/px))}size()}let PR0=0;
// ---- camera
const C={D:590,e:132,yaw:.15,zoom:1,low:-68,cx:.5,y:0,init:false};
const goal=()=>{const g={D:590,e:132,yaw:.15,zoom:1,low:-68,cx:.5};
  if(G.mode==='title')Object.assign(g,{D:430,e:44,yaw:.09+.02*Math.sin(U.uTime.value*.13),zoom:.50,low:-34,cx:.40});
  else if(P.state==='ride')Object.assign(g,{D:690,e:62,yaw:.24,zoom:1.13,low:-72,cx:.53});
  else if(G.mode==='dying')Object.assign(g,{D:560,e:84,yaw:.08,zoom:.80,low:-52,cx:.36});
  else if(G.arena)Object.assign(g,{D:640,e:118,yaw:0,zoom:1.02,low:-70});
  else if(G.boss)Object.assign(g,G.boss.id==='raider'?{yaw:.03,zoom:1.06,cx:.47}:{yaw:.10,zoom:1.05});
  return g};
export let vp=new T.Matrix4();
function camera(dt){const ti=G.mode==='title';if(ti!==wasTitle){wasTitle=ti;C.init=false}const g=goal(),k=C.init?1-Math.exp(-dt*(G.mode==='title'?1.2:2.4)):1;C.init=true;for(const q in g)C[q]+=(g[q]-C[q])*k;const up=-G.camY;C.y+=(up-C.y)*(1-Math.exp(-dt*8));
  const sh=G.shake*.5,sx=(Math.random()-.5)*sh,sy=(Math.random()-.5)*sh,D=C.D*C.zoom,cx=W*C.cx,e=C.e+C.y*.8;cam.position.set(cx-Math.sin(C.yaw)*D+sx,Math.max(e+sy,10),Math.cos(C.yaw)*D);cam.rotation.set(0,-C.yaw,0);cam.updateMatrixWorld();
  const n=5,q=n/D,hw=W/2*C.zoom,bot=C.low*C.zoom+C.y-cam.position.y,top=bot+H*C.zoom;cam.projectionMatrix.makePerspective(-hw*q,hw*q,top*q,bot*q,n,14000);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();U.uCam.value.copy(cam.position);
  U.uGrid.value.x=hw/D*(1.16+Math.abs(C.yaw)*.9);U.uGrid.value.y=Math.tan(C.yaw);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)}
// where a point of the game (x, y as the game counts them) lands on the score panel
export function project(x,y){_v.set(x-ox,GY-y,0).applyMatrix4(vp);return[(_v.x*.5+.5)*W,(.5-_v.y*.5)*H]}
let ox=0;const shCam=new T.OrthographicCamera(-1,1,1,-1,1,3000);
function shadows(){const w=W*.5*C.zoom,sx=w*.88+150,sy=235*C.zoom;shCam.left=-sx;shCam.right=sx;shCam.top=sy;shCam.bottom=-sy;shCam.updateProjectionMatrix();const c=_v.set(W*C.cx,62+C.y*.5,10);shCam.position.copy(c).addScaledVector(U.uSun.value,1400);shCam.lookAt(c);shCam.updateMatrixWorld();
  U.uShM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(shCam.projectionMatrix).multiply(shCam.matrixWorldInverse);
  const keep=[];for(const o of scene.children){keep.push(o.visible);const d=o.userData.d;if(d){o.userData.m=o.material;o.material=d}if(!d||bigBusy&&o.userData.far)o.visible=false}
  R.setRenderTarget(shRT);R.clear();R.render(scene,shCam);scene.children.forEach((o,i)=>{o.visible=keep[i];if(o.userData.d)o.material=o.userData.m})}
// ---- the scene, frame by frame
const seenB=new WeakSet(),seenF=new WeakMap(),was={ground:true,ride:false,slide:0};let lt=0,bossOut=null,thrown=new WeakSet();
const X=x=>x-ox,Y=y=>GY-y,sandC=()=>[L.sand[0]*1.05,L.sand[1]*1.05,L.sand[2]*1.08];
function mounds(){let i=0;const m=(x,w,h,tail=0)=>{if(i<S.NM)U.uMound.value[i++].set(X(x),w,h,tail)};
  if(G.ws)m(G.ws.x,46,G.ws.safe?16:27,3.2);if(G.drum&&G.drum.t>.9)m(P.x-280+(G.drum.t-.9)*260,46,24,3);
  const B=G.boss;if(B&&B.id==='wyrm'){if(B.st==='under')m(B.rx,38,15);if(B.st==='warn')m(B.rx,46,26);if((B.st==='burst'||B.st==='rear'||B.st==='dive')&&!B.dead)m(B.rx,62,17)}
  for(const e of ents){if(e.k==='wave')m(e.x,15,14);if(e.k==='eel'&&!e.dead&&e.x-P.x<W){if(e.st===0)m(e.x,17,5+2.5*Math.sin(U.uTime.value*9));else if(e.hgt>1)m(e.x,22,8)}}
  const r=G.ride;if(r&&r.t<1.2)m(P.x-20,70,20*(1-r.t/1.2));while(i<S.NM)U.uMound.value[i++].set(0,1,0,0)}
function worldRocks(){const T0=U.uTime.value;
  // small stones and boulders lying about: fixed places in the world, never on the running line
  for(let l=0;l<7;l++){const z0=[60,110,-90,-150,-230,-400,-680][l],st=[190,260,170,150,170,240,330][l],a=Math.floor((ox-700-l*160)/st),b=Math.ceil((ox+W+700+l*220)/st);for(let c=a;c<b;c++){const h=hsh(c*3.1+l*71.7);if(h>[.42,.4,.55,.5,.45,.4,.36][l]*(L.salt>.5?.6:1))continue;const h2=hsh(c*7.7+l*13.1),h3=hsh(c*1.9+l*5.3),x=(c+h2)*st,z=z0-h3*[30,60,40,60,120,190,300][l],r=[.07,.12,.09,.16,.32,.62,1.1][l]*(.5+1.1*h3);if(l>1){if(segs.some(s=>s.t==='gap'&&x>s.x0-20&&x<s.x1+20&&z>-440))continue}else if(segs.some(s=>x>s.x0-30&&x<s.x1+30))continue;
      M['rock'+(c&3)].add(X(x),hgt(X(x),z)-r*3,z,h2*.5,h*19,h3*.5,r,r*(.6+h2*.6),r)}}
  for(let l=0;l<4;l++){const z0=[-1250,-2100,-3500,-5600][l],st=[900,1100,1500,2200][l],k=C.D*C.zoom,half=(k-z0)*(W/2/k)*1.4+st,cx=ox+W/2+(k-z0)*Math.tan(C.yaw),a=Math.floor((cx-half)/st),b=Math.ceil((cx+half)/st);
    for(let c=a;c<=b;c++){const h=hsh(c*5.3+l*31.1),me=L.mesa,p=(me-h*.92)*4;if(p<=0)continue;const h2=hsh(c*2.3+l*17.9),h3=hsh(c*9.1+l*3.7),x=(c+.2+.6*h2)*st,z=z0-h3*st*.5,H0=(170+h3*300)*[.62,1,1.5,2.1][l]*(.35+.65*sm(.2,.9,me))*Math.min(1,p),kk=[0,1,0,2,0][(h2*50|0)%5],w=H0*(.7+h*.9)/100;M['butte'+kk].add(X(x),hgt(X(x),z)-H0*.03,z,0,h3*6.3,0,w,H0/100,w)}}}
// same height the ground shader uses (coarse copy of the dune field, read back once)
let FD=null;const FS=512;function hgt(x,z){const g=x+ox,e=L.amp*sm(70,1000,-z)*(.45+.55*sm(800,3200,-z)),ln=Y(dune(g));let f=38;if(FD){const u=mod(g/PER,1)*FS-.5,v=mod(z/PER,1)*FS-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=(i,j)=>FD[mod(j,FS)*FS+mod(i,FS)];f=(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}
  return ln*(1-sm(200,900,-z))+(f-38)*e-Math.max(z-24,0)*.055-Math.max(z-60,0)*.10}
{const t=new T.WebGLRenderTarget(FS,FS,{type:T.FloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});try{const half=!R.extensions.has('EXT_color_buffer_float');if(half)t.texture.type=HF;pass(full(`varying vec2 vU;uniform sampler2D tA;void main(){gl_FragColor=vec4(texture2D(tA,vU).r,0.,0.,1.);}`,{tA:{value:f2.texture}}),t);const b=half?new Uint16Array(FS*FS*4):new Float32Array(FS*FS*4);R.readRenderTargetPixels(t,0,0,FS,FS,b);FD=new Float32Array(FS*FS);for(let i=0;i<FD.length;i++)FD[i]=half?T.DataUtils.fromHalfFloat(b[i*4]):b[i*4]}catch(e){FD=null}t.dispose();R.setRenderTarget(null)}

function terrain(){let i=0;for(const s of segs)if(s.t==='gap'&&i<S.NG&&s.x1>ox-500&&s.x0<ox+W+900){const g=U.uGap.value[i].set(X(s.x0),X(s.x1),hsh(s.x0),1);chasms[i].visible=true;chasms[i].material.uniforms.uG.value.copy(g);i++}for(;i<S.NG;i++){U.uGap.value[i].w=0;chasms[i].visible=false}
  const live=new Set();for(const s of segs)if(s.t==='rock'){live.add(s.x0);let m=shelf.get(s.x0);if(!m)shelf.set(s.x0,m=buildShelf(s));m.matrix.makeTranslation(X(s.x0),0,0);m.visible=s.x0<ox+W+700}for(const[k,m]of shelf)if(!live.has(k)){scene.remove(m);casters.splice(casters.indexOf(m),1);m.geometry.dispose();m.material.dispose();shelf.delete(k)}
  for(const l of ledges){const w=l.x1-l.x0;M['pillar'+(l.x0&1)].add(X((l.x0+l.x1)/2),Y(l.y),0,0,0,0,w/104,1,.95)}
  worldRocks()}
// ---- sights on the horizon: a crawling harvester, camps, cities. Each has a fixed place in the world, one after the other
let harvX=1e9,tiZ=0,wasTitle=null;const SIGHT=2900,seen=new Map();let sq=null,sqT=3;
// a flyer: body and eight long blades that beat too fast to follow
function flyer(x,y,z,ry,s,t,beat=1,pitch=0){M.flyer.add(x,y,z,0,ry,pitch,s);const c=Math.cos(ry),n=Math.sin(ry);for(let i=0;i<8;i++){const sd=i<4?1:-1,k=i&3,sw=(-.62+k*.42),fl=beat?(.10+.34*Math.sin(t*41+k*1.7)):.03-.05*k*.5,px=(6-k*3.4)*s,pz=sd*3.4*s,a=ry+sd*-(PI/2+sw*-1);M.blade.add(x+px*c+pz*n,y+3.6*s,z-px*n+pz*c,0,a,fl,s*(k===0||k===3?.92:1),s,s)}}
function smoke(x,y,z,s,k,vx){if(puffs.length<PF*.75)puff(x,y,z,{vx:vx??rnd(-30,4),vy:rnd(24,60)*k,vz:rnd(-14,14),s,gr:s*.75,ml:rnd(2.2,3.8),a:.42,g:-8,dr:.35,c:L.night>.5?[.10,.10,.12]:[L.hor[0]*.55+.05,L.hor[1]*.5+.04,L.hor[2]*.48+.04]})}
// ---- things that happen on the horizon while you run past (only to look at; nothing here touches the game)
const acts=new Map(),across=(x,z)=>{const k=C.D*C.zoom;return(x-W/2-(k-z)*Math.tan(C.yaw))/(W*(k-z)/k/2)}; // -1 left edge of the picture, 1 right edge
let bigBusy=0,focus=[0,0,0,1];const every=(dt,n)=>Math.random()<dt*n;
const act=(c,x,z,at)=>{let a=acts.get(c);if(!a){if(G.mode==='title'||G.arena||G.boss||across(x,z)>at)return-1;acts.set(c,a={t:0,f:{}});if(acts.size>8)acts.delete(acts.keys().next().value)}return a};
const cloud=(x,y,z,s,o={})=>puff(x+rnd(-1,1)*s,y+rnd(0,.4)*s,z+rnd(-.3,.7)*s,{vx:rnd(-.7,.7)*s,vy:rnd(.2,1.3)*s,vz:rnd(-.3,.6)*s,s:s*rnd(.28,.5),gr:s*.3,ml:rnd(1.5,3),a:.62,g:s*.4,dr:1,...o});
// A worm opens its mouth under the harvester. The machine is longer than the mouth is wide, so the sand gives way under its tail first: it tips up, slides down the throat, and only then the jaws close.
function feast(c,x,z,s,t,dt,ry){const a=act(c,x,z,.66),g=hgt(x,z)-7,Rw=s*66;if(a===-1){M.harvester.add(x,g+1.2*Math.sin(t*1.7),z,0,ry,0,s);if(every(dt,7))smoke(x-57*s*Math.cos(ry),g+63*s,z,s*3.4,1);return}
  a.t+=dt;focus=[x,g+Rw*.8,z,Rw*2.0];const q=a.t,cr=Math.cos(ry),sr=Math.sin(ry);
  // height of the rim of the mouth over the sand; the jaws lie flat until the machine stands on end inside the ring
  const rim=lerp(-Rw*.62,Rw*.34,sm(1.75,2.9,q))-Rw*2.7*sm(3.45,5.5,q),open=lerp(1.42,-.15,sm(2.15,3.3,q))+(q>3.2?.03*Math.sin(q*11):0);
  const tilt=.07*sm(.5,.8,q)-.05*sm(.8,1.05,q)+1.34*sm(.95,2.0,q)**1.4,fall=s*(9*sm(.7,1.1,q)+(q>1.75?70*Math.min(1.35,q-1.75)**2:0)),shake=q<2?s*.5*sm(0,.8,q):0;
  // middle of the machine (model: 160 long, 62 high, standing on its origin)
  const my=g+31*s-fall+s*20*Math.sin(tilt),mx=-31*s*Math.sin(tilt),ox_=x+rnd(-shake,shake)-mx*cr,oy=my-31*s*Math.cos(tilt),oz=z+mx*sr;
  if(q<3.4){M.harvester.add(ox_,oy,oz,0,ry,tilt,s);if(q>1.3)M.harvester.skip=1} // its flat shadow only fits while it stands on the sand
  // plates, pipes and beams tear off, fly and roll down into the hole or stay in the sand
  if(RP){if(!a.w){a.w=1;if(far)far.free();far=new Field(60,11.6,MOB?16:44);far.flat(0);far.c=c}
    if(far.c===c){if(q>1.05&&q<3.5&&every(dt,MOB?6:15)){const u=rnd(-70,76)*s,px=u*Math.cos(tilt)*cr+(ox_-x),py=oy-g+u*Math.sin(tilt)+s*rnd(14,40),k=['plate','pipe','beam','plate','wheel'][Math.random()*5|0];if(py>0)far.toss({k,p:[px,py,s*rnd(18,34)],s:s*rnd(.5,1.25),v:[rnd(-1,1)*Rw*.8,rnd(.1,1)*Rw,rnd(.1,.9)*Rw],w:[rnd(-5,5),rnd(-5,5),rnd(-5,5)],box:SCRAP[k],life:rnd(6,11),re:.25})}
      if(dt>0)far.step(dt);for(const o of far.items){const f=far.at(o,_w,_q),d=Math.hypot(_w.x,_w.z/.9);if(!o.sunk&&d<Rw*.86&&_w.y<rim+12&&q<5){o.sunk=1;far.sink(o)}if(o.hit>1.5&&!o.sunk)cloud(x+_w.x,g,z+_w.z,s*13,{a:.5});_w.x+=x;_w.z+=z;_w.y+=lerp(hgt(_w.x,_w.z),g,clamp(_w.y/200,0,1));M['F'+o.k].addQ(_w,_q,o.s*f)}}}
  if(q>1.2&&rim>-Rw*2.1&&q<5.5){bigBusy=2;const pts=[];for(let i=0;i<40;i++){const d=i*Rw*.09;pts.push([x+Math.sin(q*1.3)*i*Rw*.002,g+rim-d,z-i*Rw*.004,Rw])}farW.u.uSkin.value.set(...L.rock.map((v,i)=>v*.45+L.sand[i]*.30));farW.u.uFlash.value=0;farW.set(pts,open,1)}
  // sand: first a boiling ring, then it pours in where the tail goes down, then the jaws throw it up
  if(q<5.6)for(let i=0;i<(MOB?1:2);i++)if(every(dt,q<.9?20:q<3.4?34:44)){const an=rnd(0,2*PI),e=Rw*rnd(1,1.3),k=q<.9?.16:q<3.5?.27:.36;cloud(x+Math.cos(an)*e,g+2,z+Math.sin(an)*e*.55,Rw*k,{vy:rnd(.25,1.1)*Rw*(q<.9?.2:.36),a:.5})}
  if(q>.9&&q<2.4&&every(dt,40))cloud(x-cr*s*rnd(20,85),g,z+sr*s*50+s*rnd(10,34),Rw*.24,{vy:rnd(.2,.8)*Rw*.5});
  if(q>.9&&q<3.1&&every(dt,24)){const u=rnd(-60,75)*s,px=ox_+u*Math.cos(tilt)*cr,py=oy+u*Math.sin(tilt)+s*20;if(py>g)puff(px,py,oz+s*26,{vx:rnd(-.5,.5)*Rw,vy:rnd(.1,.8)*Rw,s:s*.8,gr:0,ml:rnd(.4,1),a:1,k:1,c:[3.2,1.3,.32],g:Rw*1.6,dr:.5})}
  if(q>1&&q<3.2&&every(dt,10))smoke(ox_+60*s*Math.cos(tilt)*cr,oy+60*s*Math.sin(tilt)+20*s,oz,s*5,1.4);
  if(q>5.4&&q<10&&every(dt,3))cloud(x+rnd(-1,1)*Rw,g,z,Rw*.2,{vy:rnd(10,60)})}
// ---- a city that can fall: its houses are taken apart once, so that each can be hit, topple and break on its own
const blocks={};function houses(k){if(blocks[k])return blocks[k];const G_=model(k),pm=G_.getAttribute('pm'),nm=G_.getAttribute('nm'),ca=G_.getAttribute('ca'),an=G_.getAttribute('an'),ix=G_.index.array,S_=META[k].s/32767,par=[],find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},key=new Map(),id=[];
  for(let i=0;i<pm.count;i++){const q=pm.getX(i)+','+pm.getY(i)+','+pm.getZ(i);if(!key.has(q)){key.set(q,par.length);par.push(par.length)}id.push(key.get(q))}
  for(let i=0;i<ix.length;i+=3){par[find(id[ix[i]])]=find(id[ix[i+1]]);par[find(id[ix[i]])]=find(id[ix[i+2]])}
  const P_=new Map();for(let i=0;i<pm.count;i++){const r=find(id[i]);let p=P_.get(r);if(!p)P_.set(r,p={lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],r});const v=[pm.getX(i)*S_,pm.getY(i)*S_,pm.getZ(i)*S_];for(let j=0;j<3;j++){p.lo[j]=Math.min(p.lo[j],v[j]);p.hi[j]=Math.max(p.hi[j],v[j])}}
  const all=[...P_.values()],wide=p=>p.hi[0]-p.lo[0],wall=all.filter(p=>wide(p)>100),main=all.filter(p=>wide(p)<100&&wide(p)>7&&p.lo[1]<2&&p.hi[1]>8&&p.lo[2]<29).map(p=>({...p,tri:[]})),own=new Map();
  // windows, roofs, domes and chimneys go with the house they stand on
  for(const h of main)own.set(h.r,h);
  for(const p of all.sort((a,b)=>a.lo[1]-b.lo[1])){if(own.has(p.r)||wall.includes(p))continue;const m=[0,1,2].map(j=>(p.lo[j]+p.hi[j])/2);if(p.lo[2]>29&&p.lo[1]<1&&wide(p)<14){own.set(p.r,-1);continue}
    // first look for what it stands on (a dome on a chimney goes with the chimney), then for the nearest house
    let b=null,bd=3;for(const u of all)if(u!==p&&own.has(u.r)&&own.get(u.r)!==-1&&m[0]>u.lo[0]-.5&&m[0]<u.hi[0]+.5&&m[2]>u.lo[2]-.5&&m[2]<u.hi[2]+.5){const d=Math.abs(p.lo[1]-u.hi[1]);if(d<bd){bd=d;b=own.get(u.r)}}
    if(!b){bd=1e9;for(const h of main){const d=Math.hypot(Math.max(0,h.lo[0]-m[0],m[0]-h.hi[0]),Math.max(0,h.lo[2]-m[2],m[2]-h.hi[2]))*3+Math.max(0,p.lo[1]-h.hi[1]);if(d<bd){bd=d;b=h}}}own.set(p.r,b)}
  let any=0;for(let i=0;i<ix.length;i+=3){const b=own.get(find(id[ix[i]]));if(b&&b!==-1)b.tri.push(ix[i],ix[i+1],ix[i+2]);else if(wall.some(w=>w.r===find(id[ix[i]])))any=ix[i]}
  const out=main.filter(h=>h.tri.length).map(h=>{const g=new T.BufferGeometry();for(const n of['pm','nm','ca','an'])g.setAttribute(n,G_.getAttribute(n));g.setIndex(h.tri);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const i of h.tri)[pm.getX(i),pm.getY(i),pm.getZ(i)].forEach((v,j)=>{lo[j]=Math.min(lo[j],v*S_);hi[j]=Math.max(hi[j],v*S_)});return{g,lo,hi:[hi[0],Math.min(hi[1],h.hi[1]+4),hi[2]]}});
  // the town wall, in eight pieces
  for(let n=0;n<8;n++){const x0=-67+n*16.75,b=new T.BoxGeometry(16.4,9+(n%3),4),p=b.attributes.position,q=b.attributes.normal,N=p.count,A=new Int16Array(N*4),B=new Int8Array(N*4),C_=new Uint8Array(N*4),D=new Uint8Array(N*4);for(let i=0;i<N;i++){A.set([(p.getX(i)+x0+8.4)/S_,(p.getY(i)+(9+n%3)/2)/S_,(p.getZ(i)+33)/S_,pm.getW(any)],i*4);B.set([q.getX(i)*127,q.getY(i)*127,q.getZ(i)*127,nm.array[any*4+3]],i*4);for(let j=0;j<4;j++){C_[i*4+j]=ca.array[any*4+j];D[i*4+j]=an.array[any*4+j]}}
    const g=new T.BufferGeometry();g.setAttribute('pm',new T.BufferAttribute(A,4));g.setAttribute('nm',new T.BufferAttribute(B,4,true));g.setAttribute('ca',new T.BufferAttribute(C_,4,true));g.setAttribute('an',new T.BufferAttribute(D,4));g.setIndex(b.index);out.push({g,lo:[x0+.2,0,31],hi:[x0+16.6,9+n%3,35]})}
  return blocks[k]=out}
// the way of the worm, in town units: up outside the walls, over and down into the houses, up again in the middle, over and down for good
const WAY=(()=>{const p=[],go=(x,y)=>p.push([x,y]);for(let y=-330;y<0;y+=6)go(214,y);for(let a=0;a<=PI;a+=.06)go(146+68*Math.cos(a),92*Math.sin(a));for(let y=-4;y>-46;y-=6)go(78,y);for(let a=0;a<=PI;a+=.12)go(44+34*Math.cos(a),-46-34*Math.sin(a));for(let y=-46;y<0;y+=6)go(10,y);for(let a=0;a<=PI;a+=.06)go(-58+68*Math.cos(a),92*Math.sin(a));for(let y=-4;y>-520;y-=6)go(-126,y);let l=0;return p.map((q,i)=>{if(i)l+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);return[...q,l]})})();
const way=d=>{let a=0,b=WAY.length-1;d=clamp(d,0,WAY[b][2]);while(b-a>1){const m=(a+b)>>1;if(WAY[m][2]<=d)a=m;else b=m}const A=WAY[a],B=WAY[b],u=(d-A[2])/(B[2]-A[2]||1);return[lerp(A[0],B[0],u),lerp(A[1],B[1],u)]};
// break a house where the worm meets it: two or three pieces, each a body of its own
function crack(S_,o){const parts_=o.b0.parts??=(()=>{const c=o.b0,h=c.hi[1],w=c.hi[0]-c.lo[0],r=o.r*2-1,cx=(c.lo[0]+c.hi[0])/2,n=[.45*r,.89,0],S0=META.town0.s/32767;let l=cut(c.g,n,n[0]*cx+n[1]*h*.5,S0);if(l.length===2&&!MOB&&w>9){const u=l[1],m=cut(u.g,[.97,-.22*r,0],.97*(u.lo[0]+u.hi[0])/2-.22*r*(u.lo[1]+u.hi[1])/2,S0);if(m.length===2)l=[l[0],...m]}return l})();
  if(parts_.length<2)return[o];S_.w.gone(o);scene.remove(o.m);S_.h.splice(S_.h.indexOf(o),1);return parts_.map((c,i)=>{const m=add(c.g,cityMat,1);m.matrixAutoUpdate=false;const c0=[0,1,2].map(j=>(c.lo[j]+c.hi[j])/2),p=V((c0[0]-o.c0[0]),(c0[1]-o.c0[1])*o.sy,(c0[2]-o.c0[2])).applyQuaternion(o.q).add(o.p),n={m,sy:o.sy,c0,p,q:o.q.clone(),e:[(c.hi[0]-c.lo[0])/2,(c.hi[1]-c.lo[1])/2*o.sy,(c.hi[2]-c.lo[2])/2],r:(o.r+i*.37)%1,st:2,b0:c};S_.h.push(n);S_.w.house(n);return n})}
function townStep(S_,h,x,g0,z,s){const D=S_.d,pts=[];for(let i=0;i<34;i++)pts.push(way(D-i*SP));const hd=pts[0],h2=way(D-3),vx=(hd[0]-h2[0])*47,vy=(hd[1]-h2[1])*47,W_=S_.w,cross=S_.y!==undefined&&(S_.y>0)!==(hd[1]>0);S_.y=hd[1];
  const dust=(o,k)=>cloud(x+o.p.x*s+rnd(-1,1)*o.e[0]*s,g0,z+(o.p.z+o.e[2])*s,s*19*k,{a:.55,ml:rnd(2,4),vy:rnd(5,18)*s});
  for(const o of[...S_.h]){if(!o.live){const d=Math.abs(o.p.x-hd[0]);if(cross&&!o.wait&&(d<58&&o.r<.8||o.r<.12))o.wait=.1+d*.009+o.r*.5;
      let l=1e9,at=null;for(const w of pts){if(w[1]<-RW)continue;const dx=clamp(w[0],o.p.x-o.e[0],o.p.x+o.e[0])-w[0],dy=clamp(w[1],o.p.y-o.e[1],o.p.y+o.e[1])-w[1],dz=clamp(.5,o.p.z-o.e[2],o.p.z+o.e[2])-.5,q=Math.hypot(dx,dy,dz);if(q<l){l=q;at=w}}
      if(l<RW+1.5){for(let n=0;n<(MOB?2:4);n++)dust(o,1);for(const n of crack(S_,o)){const sx=Math.sign(n.p.x-at[0])||1,k=.5+n.r;W_.loose(n,[vx*.45*k+sx*16,Math.max(0,vy)*.42*k+10*n.r,(n.p.z>0?22:-22)*k],[(n.r-.4)*3,(n.r-.5)*2,-Math.sign(vx||sx)*(.6+1.6*n.r)])}
        if(!MOB)for(let i=0;i<4;i++){const k='rock'+(Math.random()*4|0);W_.toss({k,p:[o.p.x+rnd(-8,8),o.p.y+rnd(0,8),o.p.z+rnd(0,8)],s:rnd(.05,.13),v:[vx*.5+rnd(-40,40),rnd(10,70),rnd(-10,50)],hull:hull(k),life:rnd(5,10)})}continue}
      if(o.wait>0){o.wait-=h;if(o.wait<=0){o.wait=-1;const side=Math.sign(o.p.x-hd[0])||1,H=o.e[1];W_.loose(o,[side*H*.55,0,o.r>.5?H*.4:0],[o.r>.5?.4:0,0,-side*.55]);o.push=.7;o.sd=side}}}
    else{if(o.push>0){o.push-=h;const m=o.b.mass();o.b.applyImpulseAtPoint({x:o.sd*m*h*7,y:0,z:o.r>.5?m*h*4:0},{x:o.p.x/10,y:(o.p.y+o.e[1]*.8)/10,z:o.p.z/10},true)}
      if(o.hit>1.6)for(let n=0;n<(MOB?1:3);n++)dust(o,clamp(o.hit*.22,.5,1.2));if(!o.under&&vy<-20)for(let i=0;i<8;i++)if(pts[i][1]<26&&pts[i][1]>-20&&Math.abs(pts[i][0]-o.p.x)<RW*.9&&o.p.y<30){W_.hole(o);break}
      if(o.dead){W_.gone(o);scene.remove(o.m);S_.h.splice(S_.h.indexOf(o),1)}}}
  W_.worm(pts,RW);W_.run(h)}
const RW=25,SP=6.6,cityM=new Map();let cityMat=null;
function ruin(c,x,z,s,t,dt){const a=act(c,x,z,.80),on=a!==-1,g0=hgt(x,z)-4;let S_=cityM.get(c);
  if(!S_){for(const[k,o]of cityM){for(const h of o.h)scene.remove(h.m);if(o.w)o.w.free();cityM.delete(k)}cityMat??=mat(S.modelV,S.modelF,mu('town0',{}),{side:T.DoubleSide});S_={h:[],d:300,k:0};
    for(let i=0;i<3;i++){const u=1-i,k='town'+(i&1),sy=1.12+.2*hsh(c+i*6.1);for(const b of houses(k)){const m=add(b.g,cityMat,1);m.matrixAutoUpdate=false;const cx=(b.lo[0]+b.hi[0])/2,cz=(b.lo[2]+b.hi[2])/2,h=b.hi[1]*sy;S_.h.push({m,sy,c0:[cx,b.hi[1]/2,cz],p:V(cx+u*122,h/2,cz+(i%2)*6),v:V(),q:new T.Quaternion(),w:V(),e:[(b.hi[0]-b.lo[0])/2,h/2,(b.hi[2]-b.lo[2])/2],st:0,wait:0,ax:V(),an:0,av:0,r:hsh(c*3+S_.h.length*1.7),b0:b})}}if(RP){S_.w=new Town();for(const o of S_.h)S_.w.house(o)}cityM.set(c,S_)}
  S_.seen=2;focus=[x,g0+s*50,z,s*130];if(on)a.t+=dt;const q=on?a.t:0,wx=u=>x+u*s;
  // the worm moves at an even pace; steps are kept short so that it never jumps through a house
  if(on&&q>.5&&q<14){const n=Math.max(1,Math.ceil(dt/.017)),h=dt/n;for(let i=0;i<n;i++){S_.d+=142*h;(S_.w?townStep:fallCity)(S_,h,x,g0,z,s)}
    const D=S_.d,L_=47*SP;if(D-L_<WAY[WAY.length-1][2]-150){bigBusy=2;const pts=[];for(let i=0;i<48;i++){const w=way(D-i*SP);pts.push([wx(w[0]),g0+w[1]*s,z+s*3,wormR(i,48,RW*s)])}farW.u.uSkin.value.set(...L.rock.map((v,i)=>v*.45+L.sand[i]*.30));farW.u.uFlash.value=0;farW.set(pts,way(D)[1]>8?.95:.35,1);
      // sand flies wherever the body goes through the ground
      for(let i=1;i<48;i++){const A=way(D-i*SP),B=way(D-(i-1)*SP);if((A[1]>0)!==(B[1]>0)&&every(dt,MOB?14:26))cloud(wx(A[0])+rnd(-1,1)*RW*s,g0,z+s*rnd(5,30),RW*s*(i<8?.8:.45),{a:.55})}}}
  if(on&&q<.95&&q>.2&&every(dt,26))cloud(wx(214)+rnd(-1,1)*RW*s,g0,z+s*rnd(-5,25),RW*s*.4);
  if(S_.w&&on){S_.w.age(dt);for(const o of S_.w.items){const f=S_.w.at(o,_w,_q);M['F'+o.k].addQ(_p.set(x+_w.x*s,g0+_w.y*s,z+_w.z*s).clone(),_q,o.s*s*f)}}
  let i=0;for(const o of S_.h){const m=o.m;m.visible=true;_m.makeTranslation(-o.c0[0],-o.c0[1],-o.c0[2]);m.matrix.compose(_p.set(wx(o.p.x),g0+o.p.y*s,z+o.p.z*s),o.q,_s.setScalar(s));m.matrix.multiply(_m2.makeScale(1,o.sy,1)).multiply(_m);if((o.st===3||o.live&&o.rest)&&(i++%5===0)&&q<18&&every(dt,.8))smoke(wx(o.p.x),g0+4*s,z+o.p.z*s,s*3,1.1,-14)}
  if(!on&&every(dt,1.5))smoke(x+rnd(-90,90)*s,g0+45*s,z,18,1.2,-20)}
// st 0 stands, 1 topples over its foot, 2 flies, 3 lies in the sand
function fallCity(S_,h,x,g0,z,s){const D=S_.d,pts=[];for(let i=0;i<34;i++){const w=way(D-i*SP);if(w[1]>-RW*1.1)pts.push(w)}const hd=way(D),h2=way(D-3),vx=(hd[0]-h2[0])*47,vy=(hd[1]-h2[1])*47;
  // the ground shakes when the head goes through it: weak houses near by lean over a little later
  const cross=S_.y!==undefined&&(S_.y>0)!==(hd[1]>0);S_.y=hd[1];
  const dust=(o,k)=>cloud(x+o.p.x*s+rnd(-1,1)*o.e[0]*s,g0,z+(o.p.z+o.e[2])*s,s*19*k,{a:.55,ml:rnd(2,4),vy:rnd(5,18)*s});
  for(const o of S_.h){if(cross&&o.st===0&&!o.wait){const d=Math.abs(o.p.x-hd[0]);if(d<52&&o.r<.82||o.r<.15)o.wait=.12+d*.009+o.r*.5}
    // touch: the nearest point of the house to the worm's body
    if(o.st<3||o.p.y>-o.e[1])for(const w of pts){const ex=o.st===0||o.st===1?o.e[0]:Math.min(o.e[0],o.e[1]),ey=o.st===0?o.e[1]:Math.min(o.e[0],o.e[1]),dx=clamp(w[0],o.p.x-ex,o.p.x+ex)-w[0],dy=clamp(w[1],o.p.y-ey,o.p.y+ey)-w[1],dz=clamp(.5,o.p.z-o.e[2],o.p.z+o.e[2])-.5,l=Math.hypot(dx,dy,dz);if(l>=RW)continue;
      const nx=l>1?dx/l:Math.sign(o.p.x-w[0])||1,ny=l>1?dy/l:.3,nz=l>1?dz/l:0,push=RW-l;if(o.st!==2){o.st=2;o.v.set(vx*.35+nx*30,Math.min(42,Math.max(0,vy)*.26+16*o.r),nz*26+(o.r-.5)*20);o.w.set((o.r<.5?-1:1)*(.8+1.6*o.r),(o.r-.5)*1.5,-Math.sign(vx*.35+nx*30||1)*(1.3+1.8*o.r));for(let n=0;n<(MOB?2:4);n++)dust(o,1)}
      o.p.x+=nx*push*.6;o.p.y+=ny*push*.6;o.p.z+=nz*push*.6;if(vy<-20&&w[1]<30&&Math.abs(w[0]-o.p.x)<RW)o.under=1;o.v.x+=nx*push*4*h*60*.2;o.v.z+=nz*push*4*h*60*.2}
    if(o.wait>0&&o.st===0){o.wait-=h;if(o.wait<=0){o.st=1;const side=Math.sign(o.p.x-hd[0])||1;o.dx=o.r>.6?0:side;o.dz=o.r>.6?1:0;o.an=.02;o.av=.12;o.b=o.p.clone();o.wait=-1}}
    if(o.st===1){const H=o.e[1],W_=o.dx?o.e[0]:o.e[2];o.av+=Math.sin(o.an)*42/H*h*1.6+.25*h;o.an+=o.av*h;const c_=Math.cos(o.an),n_=Math.sin(o.an),k=o.dx||1;/* round the lower edge on the falling side */const lx=-W_*c_+H*n_,ly=W_*n_+H*c_;const off=W_+lx;if(o.dx){o.p.x=o.b.x+k*off;o.q.setFromAxisAngle(_w.set(0,0,1),-k*o.an)}else{o.p.z=o.b.z+off;o.q.setFromAxisAngle(_w.set(1,0,0),o.an)}o.p.y=ly-o.an*o.an*1.1;if(every(h,9))dust(o,.7);if(o.an>1.5){o.st=3;o.sink=o.e[0]*.7;for(let n=0;n<(MOB?2:5);n++)dust(o,1.1)}}
    if(o.st===2){o.v.y-=80*h;o.p.addScaledVector(o.v,h);const wl=o.w.length();if(wl>1e-3)o.q.premultiply(_q.setFromAxisAngle(_w.copy(o.w).divideScalar(wl),wl*h));
      // how far the turned block reaches down
      const E=o.e,Q=o.q,low=Math.abs(2*(Q.x*Q.y+Q.w*Q.z))*E[0]+Math.abs(1-2*(Q.x*Q.x+Q.z*Q.z))*E[1]+Math.abs(2*(Q.y*Q.z-Q.w*Q.x))*E[2];
      if(!o.under&&o.p.y<low*.72){o.p.y=low*.72;if(o.v.y<-30)for(let n=0;n<(MOB?1:3);n++)dust(o,1);o.v.y=o.v.y<-40?-o.v.y*.12:0;o.v.x*=Math.exp(-h*7);o.v.z*=Math.exp(-h*7);o.w.multiplyScalar(Math.exp(-h*8));if(o.v.lengthSq()<9&&o.w.lengthSq()<.02){o.st=3;o.sink=low*.35}}
      if(o.under&&o.p.y<-low-6){o.st=3;o.sink=0}}
    if(o.st===3&&o.sink>0){const k=Math.min(o.sink,h*2);o.sink-=k;o.p.y-=k}}}
// two bands with swords on the near dunes
const FN_=MOB?6:10,band=[],rear=[];const troop=()=>{if(!band.length)for(let i=0;i<FN_;i++){const f=new Fighter(),m=new One('nomad',{skin:i%2?'nomad':'runner',rk:1.55});m.u.uB.value=f.M;m.m.userData.d.uniforms.uB.value=f.M;band.push({f,m})}if(!rear.length)for(let i=0;i<(MOB?4:8);i++){const m=new One('nomad',{skin:i%2?'nomad':'runner',rk:1.55,noCast:1});m.u.uB.value=band[(i+2)%FN_].f.M;rear.push(m)}return band};let fightOn=false;
function battle(c,x,t,dt){const near=across(x,-400);if(near<-2.2||near>2.6)return;
  if(every(dt,3))smoke(x+rnd(-300,300),hgt(x,-660)+8,-680,14,1,-12);if(G.arena||G.boss)return;fightOn=true;const T_=troop();
  const sword=(m,B)=>{const K_=M.knife;if(K_.m.count<K_.max){_m2.makeRotationFromEuler(_e.set(0,-PI/2,.25)).scale(_s.set(1.35,1.1,1.1)).setPosition(-.245*22.5,.90*22.5,.34*22.5);_m.multiplyMatrices(m.m.matrix,B[12]).multiply(_m2);K_.m.setMatrixAt(K_.m.count++,_m);K_.m.instanceMatrix.needsUpdate=true}};
  const stand=(m,x,z,ry)=>{m.m.visible=true;m.m.matrix.compose(_p.set(x,hgt(x,z),z),_q.setFromEuler(_e.set(0,ry,0)),_s.setScalar(1.12))};
  for(let p=0;p<FN_/2;p++){const q=hsh(c*2.3+p*4.1),px=x+(p-(FN_/2-1)/2)*(MOB?150:122)+q*36,pz=-330-(p%2)*105-q*40,ax=(q-.5)*.9,clk=t+p*2.63+q*3,cx=Math.cos(ax)*21,cz=Math.sin(ax)*21;
    for(let s=0;s<2;s++){const{f,m}=T_[p*2+s],o=s?1:-1,fx=px+cx*o,fz=pz+cz*o,y=hgt(fx,fz),ry=Math.atan2(-cx*o,-cz*o);f.step(Math.max(dt,.0001),clk,s);stand(m,fx,fz,ry);sword(m,f.M);
      if(f.clash&&s===0)for(let n=0;n<7;n++)puff(px,hgt(px,pz)+31,pz+6,{vx:rnd(-90,90),vy:rnd(-20,110),vz:rnd(-40,40),s:rnd(.8,1.5),gr:0,ml:rnd(.2,.45),a:1,k:1,c:[3.6,2.2,.8],g:260});if(every(dt,2.5))puff(fx,y+2,fz,{vx:rnd(-20,20),vy:rnd(6,26),s:3,gr:12,ml:.9,a:.4})}}
  // a second row farther back repeats the same duels
  for(let i=0;i<rear.length;i++){const p=i>>1,o=i%2?-1:1,q=hsh(c*5.1+p*3.3),ax=(q-.5)*1.6,px=x-250+p*(MOB?330:165)+q*60,pz=-590-q*110-(p%2)*60,cx=Math.cos(ax)*21*o,cz=Math.sin(ax)*21*o;stand(rear[i],px+cx,pz+cz,Math.atan2(-cx,-cz));sword(rear[i],rear[i].u.uB.value)}}
function sights(t,dt){bigBusy=Math.max(0,bigBusy-1);if(G.mode==='title'||G.dist<30)acts.clear();fightOn=false;scenery(t,dt);for(const[k,o]of cityM)if(--o.seen<1){for(const q of o.h)scene.remove(q.m);if(o.w)o.w.free();cityM.delete(k)}if(!fightOn){for(const b of band)b.m.hide();for(const m of rear)m.hide()}}
function scenery(t,dt){harvX=1e9;tiZ=G.mode==='title'?1:0; /* the title shows the harvester farther away; no gliding between the two, or it seems to grow at the start of a run */ const k=C.D*C.zoom,z0=-1000,mid=ox+W/2+(k+1000)*Math.tan(C.yaw),half=2400,a=Math.floor((mid-half-2600)/SIGHT),b=Math.ceil((mid+half+1200)/SIGHT);
  for(let c=Math.max(0,a);c<=b;c++){const h=hsh(c*4.7+2.1),h2=hsh(c*8.3+5.5),kind=[0,4,5,1,6,4,0,2][c%8],wx=c*SIGHT+(c?h*500:760);
    if(!seen.has(c))seen.set(c,t);const age=t-seen.get(c);if(seen.size>12)for(const q of seen.keys())if(q<a-1||q>b+1)seen.delete(q);
    if(kind===4){battle(c,X(wx+500),t,dt);continue}
    if(kind===5){const z=-1750-h2*200,s=6.6,x=X(wx+900);if(x<-2600||x>4400)continue;harvX=x;feast(c,x,z,s,t,dt,.24-.5*h);const a=acts.get(c),q=a?a.t:0;for(let i=0;i<9;i++){const o=i%2?1:-1,r0=hsh(c+i*3.3),px=x+(o*(860+r0*230))+o*Math.max(0,q-.2-r0*.4)*150,pz=z+260+r0*150;M.folk.add(px,hgt(px,pz)+(q>.2?Math.abs(Math.sin(t*13+i))*3:0),pz,0,q>.2?o*PI/2:i,q>.2?.18*o:0,1.25)}continue}
    if(kind===6){const x=X(wx+1100);if(x<-3400||x>5600)continue;ruin(c,x,-2150,5.4,t,dt);continue}
    if(kind===0){ // the harvester at work, flyers around it, men on the sand
      const z=-1180-h2*420-tiZ*1000,s=5.9,x=X(wx+age*9+tiZ*330),g=hgt(x,z)-7,ry=.24-.5*h,cs=Math.cos(ry),sn=Math.sin(ry);if(x<-1500||x>3000)continue;harvX=x;const at=(lx,ly,lz)=>[x+(lx*cs+lz*sn)*s,g+ly*s,z+(-lx*sn+lz*cs)*s];
      M.harvester.add(x,g+1.2*Math.sin(t*1.7),z,0,ry,.004*Math.sin(t*1.1),s);if(tiZ)M.harvester.skip=1;
      if(Math.random()<dt*9){const p=at(-57,63,rnd(-5,5));smoke(...p,rnd(16,24),1)}if(Math.random()<dt*13){const p=at(rnd(54,78),rnd(1,8),rnd(-22,26));puff(...p,{vx:rnd(-10,60),vy:rnd(20,80),vz:rnd(-20,50),s:rnd(18,30),gr:26,ml:rnd(1.4,2.6),a:.5,g:26})}if(Math.random()<dt*9){const p=at(rnd(-62,40),1,rnd(20,34));puff(...p,{vx:-rnd(5,40),vy:rnd(8,30),vz:rnd(0,30),s:rnd(14,24),gr:18,ml:rnd(1.4,2.4),a:.34,g:10})}
      for(const[q,w]of[[4.6,63.5],[-12,57]]){const p=at(q,w,0),o=Math.sin(t*2.6+q)>.3?1:.08;spr(...p,16,2.6,.25,.08,.8*o,1)}const p=at(40,25,0),n=.10+.5*L.night;spr(p[0],p[1],p[2]+20,70,1.7,1.0,.45,n,1);if(L.night>.3)light(...at(76,16,18),420,2.4,1.5,.7,L.night);
      const f=at(-10,0,90),fg=hgt(f[0],f[2]);flyer(f[0],fg+9*2.1,f[2],ry+.5,2.1,t,0);for(let i=0;i<7;i++){const q=at(-30+hsh(c+i*3.3)*80,0,62+hsh(c*2+i*7.1)*50),j=Math.sin(t*.35+i*2)*14;M.folk.add(q[0]+j,hgt(q[0]+j,q[2]),q[2],0,i,.05*Math.sin(t*5+i),.92)}
      const u=t*.32+c,R1=470;flyer(x+Math.cos(u)*R1,g+430+30*Math.sin(t*.7),z-80+Math.sin(u)*R1*.6,-u-PI/2,2.2,t,1,-.10)}
    else if(kind===1){ // a camp behind the running line
      const z=-590-h2*190,x=X(wx+300);if(x<-900||x>1900)continue;const n=4+(h*3|0);for(let i=0;i<n;i++){const q=hsh(c*3+i*5.1),r=hsh(c*7+i*2.7),tx=x+(i-(n-1)/2)*215+q*60,tz=z-(i%2?200:0)-r*110,big=i%3===1;M[big?'tent0':'tent1'].add(tx,hgt(tx,tz)-3,tz,0,-.35+q*.7,0,big?.95:1.0)}
      const fx=x+40,fz=z+105,fg=hgt(fx,fz);for(let i=0;i<5;i++){const u=(t*(.9+i*.13)+i*.37)%1;spr(fx+Math.sin(t*6+i*2)*3*u,fg+3+u*22,fz,(9-6*u),2.8,1.0-.5*u,.20,.8*(1-u),1,0,i)}light(fx,fg+16,fz,230,2.6,1.05,.30,.35+.9*L.night);if(Math.random()<dt*4)smoke(fx,fg+26,fz,7,1,-8);
      for(let i=0;i<8;i++){const q=hsh(c*1.3+i*4.4),wk=i>4,j=wk?Math.sin(t*.22+i*2.1)*90:0,px=wk?x-200+q*420+j:fx+Math.cos(i*1.35)*58,pz=wk?fz-20-q*60:fz+Math.sin(i*1.35)*34;M.folk.add(px,hgt(px,pz)+(wk?Math.abs(Math.sin(t*6+i))*1.2:0),pz,0,i,wk?.05*Math.sin(t*6+i):.03*Math.sin(t+i),.98)}
      if(h2>.35){const px=x+430,pz=z-60;flyer(px,hgt(px,pz)+17,pz,2.6,2,t,0)}}
    else{ // a city far away (kind 3: a small one, closer)
      const z=kind===2?-3500:-2500,s=kind===2?7:5,n=kind===2?7:3,x=X(wx+1500);if(x<-3600||x>6200)continue;const g0=hgt(x,z);if(kind===2)M.keep.add(x,g0+30,z-260,0,.2,0,6);for(let i=0;i<n;i++){const u=i-(n-1)/2,q=hsh(c+i*6.1),tx=x+u*108*s,tz=z-Math.abs(u)*70+(i%2)*160;M['town'+(i&1)].add(tx,Math.min(hgt(tx,tz),g0+40)-18+(kind===2?Math.max(0,60-Math.abs(u)*20):0),tz,0,-.12*u+q*.12,0,s,s*(1.15+.25*q),s)}
      if(Math.random()<dt*2)smoke(x+rnd(-300,300)*s/5,g0+45*s,z,26,1.2,-20);const u=t*.11+c;flyer(x+Math.cos(u)*900,g0+720,z+300+Math.sin(u)*300,-u-PI/2,3.4,t)}}
  // now and then a flight of them crosses the sky
  if(!G.arena&&!G.boss&&G.mode!=='title'){sqT-=dt;if(!sq&&sqT<=0){const d=Math.random()<.65?1:-1;sq={d,z:rnd(-1500,-850),y:rnd(330,520),n:2+(Math.random()*2|0),v:d>0?rnd(560,680):-rnd(150,240),x:ox+(d>0?-900:2600)}}}
  if(sq){sq.x+=sq.v*dt;const x=X(sq.x);if(x<-1300||x>3200||G.boss){sq=null;sqT=rnd(9,18)}else for(let i=0;i<sq.n;i++){const q=i*2.4;flyer(x-sq.d*i*130,sq.y-((i+1)>>1)*26+12*Math.sin(t*1.3+q),sq.z+(i%2?150:-110)*Math.ceil(i/2),sq.d>0?.12:PI-.12,2.3,t+q,1,-.12)}}}
function entities(t){const bx=G.camX-200,ex=G.camX+W+500;let nl=0;
  for(const e of ents){if(e.dead||e.x<bx||e.x>ex)continue;const x=X(e.x),y=Y(e.y);
    if(e.k==='spice'){const b=Math.sin(G.t*3+e.ph)*2;M.spice.add(x,y+b,0,.10,t*.9+e.ph,.10,1.12);spr(x,y+b,-6,15,1.2,.40,.06,(.10+.30*L.night),1,0,e.ph);for(let q=0;q<2;q++){const a=t*(1.3+q*.5)+e.ph*3+q*3.1,tw=Math.sin(t*7+e.ph*5+q*2)**8;spr(x+Math.cos(a)*(8+q*2),y+b+Math.sin(a*1.4+q)*7,Math.sin(a)*8,.55+.5*tw,2.4,.95,.25,.35+.6*tw,2)}if(L.night>.3&&nl<4&&e.x>P.x-60){nl++;light(x,y,6,85,1.6,.62,.14,L.night)}continue}
    if(e.k==='flask'){const b=Math.sin(G.t*3)*2;M.flask.add(x,y+b,0,0,.5+Math.sin(t*1.3)*.6,0,1.05);spr(x,y+b,-2,25,.18,.55,1.0,.45,1);continue}
    if(e.k==='shield'){const b=Math.sin(G.t*3)*2;spr(x,y+b,0,14,.45,1.1,1.5,.95,3);spr(x,y+b,0,20,.25,.65,1.0,.35,1);for(let i=0;i<8;i++){const a=t*2.4+i*PI/4;spr(x+Math.cos(a)*15,y+b+Math.sin(a*1)*3,Math.sin(a)*15,2.2,1.6,1.1,.45,.9,1)}continue}
    if(e.k==='blades'){const b=Math.sin(G.t*3)*2;for(const s of[-1,1])M.knife.add(x,y+b,s,0,Math.sin(t*1.5)*.5,PI/2+s*.7,1.15);spr(x,y+b,-2,26,1.4,.5,.10,.6,1);continue}
    if(e.k==='rock'){const h=hsh(e.x),s=e.r*1.34/24;M['rock'+(h*4|0)].add(x,y-1.5,-2,0,h*40,0,s*1.05,s,s*1.2);continue}
    if(e.k==='arch'){const h=hsh(e.x);M['arch'+(h*2|0)].add(x+e.w/2,y,0,0,0,0,e.w/84,1,1);continue}
    if(e.k==='drone'){M.drone.add(x,y,0,0,.35,Math.sin(e.ph)*.06+.10,1.02);spr(x-6,y,5,7,2.2,.28,.10,.6+.3*Math.sin(t*10),1);if(L.night>.3)light(x-8,y,8,60,1.6,.2,.08);continue}
    if(e.k==='bolt'){if(e.harpoon){M.harpoon.add(x,y,0,t*9,0,0,1);puffTrail(x-14,y,.25);continue}spr(x+3,y,0,3.4,3.4,1.5,.45,1,1,0,0,15,1,0,0);spr(x-4,y,0,11,1.6,.42,.10,.6,1);light(x,y,8,80,2.4,.8,.2);continue}
    if(e.k==='eel'){if(e.st===1&&e.hgt>1&&en<eels.length){const w=eels[en++],pts=[];for(let i=0;i<16;i++){const u=1-i/15*1.35,yy=e.hgt*u;pts.push([x+Math.sin(u*3+G.t*6)*3.2*Math.max(u,0)-8*Math.max(0,u)**2,y+yy,Math.cos(u*2.4+G.t*4)*2.5*Math.max(u,0)-2,lerp(9.0,6.4,clamp(u,0,1))])}w.u.uSkin.value.set(...L.rock.map((v,i)=>v*.7+L.sand[i]*.22));w.set(pts,.45+.4*Math.sin(G.t*9),1);if(e.t<.35&&Math.random()<.7)plume(x,1,.55,.45)}continue}
    if(e.k==='knife'){M.knife.add(x,y,0,0,0,-e.ang,.95,.95,.95);if(e.fire){spr(x-Math.cos(e.ang)*5,y+Math.sin(e.ang)*5,0,5,2.4,.8,.15,.9,1,0,t,13,Math.cos(e.ang),-Math.sin(e.ang),0);light(x,y,6,60,2,.7,.15)}continue}
    if(e.k==='bomb'){M.bomb.add(x,y,0,t*3,0,t*4,1.05);spr(x,y-3,4,8,2.4,.3,.08,Math.sin(G.t*20)>0?.9:.2,1);const gy=Y(baseAt(e.x));spr(x,gy+2,0,10,1.6,.25,.08,.5,1);continue}
    if(e.k==='missile'){M.missile.add(x,y,0,0,0,-e.ang,1.05);const c=Math.cos(e.ang),s=-Math.sin(e.ang);spr(x-c*17,y-s*17,0,5,3.5,1.7,.6,1,1,0,t,13,c,s,0);light(x-c*14,y-s*14,6,170,4,1.9,.7);puffTrail(x-c*20,y-s*20,1);continue}
    if(e.k==='spike'){const a=Math.atan2(-e.vy,e.vx);M.spike.add(x,y,0,0,0,a,.95);continue}
    if(e.k==='ball'){M.rock0.add(x,y-4,0,t*5,0,t*4,.34);puffTrail(x,y,.35);continue}
    if(e.k==='wave'){if(Math.random()<.8)puff(x+rnd(-9,9),rnd(4,16),rnd(-16,14),{vy:rnd(20,90),vx:e.vx*.35,s:6,gr:26,ml:.7,a:.6});continue}
    if(e.k==='boulder'){const s=e.r/15;_m.makeTranslation(0,-8,0);const m=M.rock2.m;if(m.count<M.rock2.max){_m2.compose(_p.set(x,y+e.r,0),_q.setFromEuler(_e.set(0,0,-e.rot)),_s.setScalar(s));_m2.multiply(_m);m.setMatrixAt(m.count++,_m2);m.instanceMatrix.needsUpdate=true}if(Math.random()<.5)puff(x,3,rnd(-9,9),{vy:rnd(10,40),s:5,gr:22,ml:.8,a:.5});continue}
    if(e.k==='drop'){const gy=Y(baseAt(e.x));if(e.l<e.warn){const k=e.l/e.warn;spr(x,gy+1.5,0,8+9*k,.02,.015,.01,.35+.35*k,2,0,0,10+12*k,1,0,0);spr(x,gy+3,2,14,1.8,.35,.08,.35+.3*Math.sin(G.t*14),1);if(Math.random()<.25)puff(x+rnd(-6,6),rnd(120,230),rnd(-6,6),{s:2,gr:3,ml:.7,a:.6,g:300})}else{M.shard.add(x,y+9,0,.3,e.warn*40,.25,.9);puffTrail(x,y+20,.5)}continue}
    if(e.k==='orb'){spr(x,y,0,11,1.05,.66,.34,.95,0,t*3,e.x*.01);spr(x,y,1,9,2.0,1.1,.4,.85,1);for(let i=0;i<4;i++){const a=t*7+i*PI/2;spr(x+Math.cos(a)*10,y+Math.sin(a)*7,Math.sin(a)*8,3.2,L.sand[0],L.sand[1],L.sand[2],.8,0,a,i)}light(x,y,8,75,1.7,.95,.35);continue}
    if(e.k==='devil'){const gy=Y(baseAt(e.x));for(let i=0;i<17;i++){const u=i/16,a=t*(11-u*4)+i*2.4,r=(4+17*u*u)*(1+.15*Math.sin(t*5+i));spr(x+Math.cos(a)*r+Math.sin(t*3+u*4)*5*u,gy+2+u*62,Math.sin(a)*r,7+13*u,...sandC(),.72*(1-u*.55),0,a,i*.3)}if(Math.random()<.5)puff(x+rnd(-12,12),3,rnd(-10,10),{vx:rnd(-60,60),vy:rnd(10,50),s:6,gr:24,ml:.8,a:.5});continue}
    if(e.k==='fire'){const a=1-Math.max(0,e.l-2)/.6,gy=y;for(let i=0;i<7;i++){const u=(t*1.9+i*.143)%1;spr(x+Math.sin(i*2.4+t*3)*9*(1-u*.5),gy+u*24,Math.cos(i*1.9)*6,(1-u)*8+2,3.0*(1-u*.4),1.1*(1-u*.7),.18,a*(1-u)*.95,1,i,i+t*.4)}spr(x,gy+30+6*Math.sin(t*2),-3,14,.05,.045,.04,.30*a,0,t,3);light(x,gy+12,6,130,3.4,1.25,.28,a*(.85+.15*Math.sin(t*23)));continue}}}
function puffTrail(x,y,k){puff(x,y,0,{s:3+3*k,gr:14,ml:.35+.5*k,a:.3+.3*k,c:[.55,.52,.48],vy:8})}
// ---- loose things (solid.js): stones, scrap, the runner's own body when he goes down
let near=null,far=null,hulls=null;const EN=[];const NMAX=MOB?34:90;
if(!LOW)ready.then(()=>setTimeout(()=>{const go=()=>{setEngine(window.SandPhysics);near=new Near(NMAX);let i=0;const warm=()=>{if(i<4){hull('rock'+i++);setTimeout(warm,60)}};warm()};if(window.SandPhysics)return go();addEventListener('sandphysics',go);const q=document.createElement('script');q.src='physics.js?v=0210';document.head.append(q)},600));
// a rock as the physics sees it: its outermost points
function hull(k){hulls??={};if(hulls[k])return hulls[k];const a=model(k).getAttribute('pm'),s=META[k].s/32767,D=[];for(let i=0;i<20;i++){const y=1-2*(i+.5)/20,r=Math.sqrt(1-y*y),t=i*2.4;let b=-1e9,p=null;for(let j=0;j<a.count;j+=3){const X_=a.getX(j)*s,Y_=a.getY(j)*s,Z_=a.getZ(j)*s,d=X_*r*Math.cos(t)+Y_*y+Z_*r*Math.sin(t);if(d>b){b=d;p=[X_,Y_,Z_]}}D.push(...p)}return hulls[k]=D}
function stones(x,y,z,n,v,sz=1,o={}){if(!near||near.ax===undefined)return;for(let i=0;i<n;i++){const k='rock'+(Math.random()*4|0),s=rnd(.06,.26)*sz;near.toss({k,p:[x+ox-near.ax+rnd(-14,14)*sz,y+rnd(2,10),z+rnd(-12,12)*sz],s,v:[rnd(-.6,.6)*v+(o.vx||0),rnd(.5,1.15)*v,rnd(-.45,.35)*v],hull:hull(k),life:rnd(3.5,7)})}}
function junk(x,y,z,n,v,s,o={}){if(!near||near.ax===undefined)return;for(let i=0;i<n;i++){const k=['plate','pipe','beam','wheel'][Math.random()*3.4|0];near.toss({k,p:[x+ox-near.ax+rnd(-6,6),y+rnd(-3,6),z+rnd(-6,6)],s:s*rnd(.6,1.2),v:[rnd(-.7,.7)*v+(o.vx||0),rnd(.3,1.1)*v,rnd(-.4,.5)*v],box:SCRAP[k],life:rnd(4,7),re:.3})}}
const rocksSeen=new Map();
function solids(dt){if(!near)return;const mode=G.mode;if(mode==='title'){if(near.items.length||near.B)near.clear();rocksSeen.clear();return}
  const ed=[];for(const s of segs)ed.push(s.x0,s.x1);near.ground(P.x,x=>{const g=groundY(x);return g===null?null:Y(g)},(x,z)=>hgt(X(x),z),ed);
  // a rock or a drone that was there a moment ago and is gone was smashed
  const now=new Set(ents);for(const[e,x]of rocksSeen)if(!now.has(e)||e.dead){rocksSeen.delete(e);if(e.x>G.camX-20&&e.x<G.camX+W+60&&mode==='play'){const X_=X(x),v=G.ride?160:60;if(e.k==='rock'){stones(X_,Y(e.y)+e.r*.6,0,MOB?5:9,210,e.r/22,{vx:v});grit(X_,Y(e.y)+6,0,40,v,240,90,{w:e.r,s:1.3});for(let i=0;i<5;i++)puff(X_+rnd(-9,9),Y(e.y)+rnd(3,16),rnd(-6,8),{vx:v*.4+rnd(-40,40),vy:rnd(10,70),s:7,gr:26,ml:rnd(.6,1.2),a:.6})}else{junk(X_,Y(e.y),0,MOB?4:7,190,.36,{vx:v});sparks(X_,Y(e.y),2,26,230)}}}
  for(const e of ents)if((e.k==='rock'||e.k==='drone')&&!e.dead)rocksSeen.set(e,e.x);
  if(dt>0)near.step(dt,near.B?h=>near.tone(h):null);
  for(const o of near.items){const f=near.at(o,_w,_q);_w.x+=near.ax-ox;M[o.k].addQ(_w,_q,o.s*f);if(o.hit>2.5&&o.s>.05){puff(_w.x,_w.y,_w.z,{vx:rnd(-20,20),vy:rnd(6,30),s:2+o.s*9,gr:14,ml:.7,a:.5});grit(_w.x,_w.y,_w.z,3,0,90,40)}}}
// a worm that follows points of the game: list from the head backward
function wormFrom(list,rh,n,o={}){if(wn>=worms.length)return;const w=worms[wn++];const pts=list.map((q,i)=>[X(q.x),Y(q.y),(o.z||0)+Math.sin(i*.16-U.uTime.value*3)*2.5*Math.min(1,i/12),wormR(i,n,rh)]);w.u.uSkin.value.set(...(o.skin||L.rock.map((v,i)=>v*.45+L.sand[i]*.30)));w.u.uFlash.value=o.flash||0;w.set(pts,o.open??.6,1);
  // sand thrown up where the body passes through the ground
  if(!o.quiet)for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if((a[1]>4)!==(b[1]>4)){const p=clamp(Math.abs(o.v??1),.25,1.2);if(Math.random()<.85)plume(a[0],MOB?1:2,.55*p,rh/34);spr(a[0],6,16,rh*1.15,...sandC(),.55,0,i,i*.3)}}
  return w}
function wormsAll(t,dt){const R_=G.ride;if(R_&&R_.trail.length>2){const tr=R_.trail.slice(0,80);const open=R_.t<1.1||R_.ending||R_.free?.95:.42+.14*Math.sin(t*2.2);wormFrom(tr,34,tr.length,{open})}
  for(const f of G.fx){const pts=[];for(let k=0;k<48;k++){const u=f.u-k*.0235;pts.push({x:f.x0+u*f.span,y:GY+30-(f.h+30)*Math.sin(clamp(u,-.4,1.4)*PI)})}wormFrom(pts,f.rh,48,{open:f.u<.55?1:.4});if(!seenF.has(f)){seenF.set(f,1);plume(X(f.x0),MOB?26:48,1.15,1.3)}}
  const B=G.boss;if(B&&B.id==='wyrm'&&!B.dead&&B.hy<GY+60){const pts=[];for(let i=0;i<=40;i++)pts.push(wyrmPt(B,i/40));wormFrom(pts,30,41,{skin:[.62,.56,.50],flash:B.flash>0?.5:0,open:B.st==='rear'?(B.fired?.35:.5+.5*Math.sin(clamp(B.stT/1.3,0,1)*PI)):.9,v:B.st==='burst'||B.st==='dive'?1.1:.25})}
  // the great one far away
  const f=G.farWorm;if(f&&!G.arena&&!bigBusy){const z=harvX<1e8?-2100:-1500,k=C.D*C.zoom,sc=(k-z)/k,cx=W/2+(k-z)*Math.tan(C.yaw)*.75,pts=[],x0=cx+(f.sx/W-.5)*W*sc*.8,sp=1150;const g0=hgt(x0,z),g1=hgt(x0+sp,z);for(let i=0;i<48;i++){const u=f.u-i*.022,h=Math.sin(clamp(u,-.35,1.35)*PI);pts.push([x0+u*sp,lerp(g0,g1,clamp(u,0,1))-90+h*370,z+Math.sin(u*2)*40,wormR(i,48,82)])}farW.u.uSkin.value.set(...L.rock.map((v,i)=>v*.45+L.sand[i]*.30));farW.set(pts,.8,1);
    for(const[x,g]of[[x0,g0],[x0+sp,g1]]){const head=pts[0][0],d=(head-x)/sp;if(d>-.08&&d<1.1&&Math.random()<dt*26)puff(x+rnd(-90,90),g+rnd(0,40),z+rnd(40,110),{vx:rnd(-50,50),vy:rnd(70,240),s:rnd(50,90),gr:60,ml:rnd(1.6,2.8),a:.7,g:110,dr:.8})}}}
// seconds until he touches the ground, if nothing changes
function landIn(){let y=P.y,v=P.vy,t=0;const vx=G.arena?0:G.speed+P.boost,g=P.fastFall?3900:P.gliding?330:1500;for(;t<1.6;t+=.02){v+=g*.02;if(P.gliding&&v>80)v=80;y+=v*.02;if(v>0&&y>=baseAt(P.x+vx*t))break}return t}
let hitB=false;
function heroStep(t,dt){{const h=P.inv>1.2&&G.mode!=='title';if(h&&!hitB){const e=ents.find(e=>e.k==='rock'&&Math.abs(e.x-P.x)<34);if(e){stones(X(e.x),Y(e.y)+e.r,4,4,130,.55,{vx:70});sparks(X(e.x)-6,Y(P.y)+16,6,8,120)}grit(X(P.x),Y(P.y)+2,0,26,80,150,70)}hitB=h}const m=heroM,ti=G.mode==='title',gone=P.gone||(P.state==='dead'&&P.gone);if(gone){if(near)near.ragEnd();m.hide();cloth.visible=false;rope.visible=rope2.visible=false;hero.fresh=true;return}
  const ride=P.state==='ride',sl=P.slide>0&&P.ground&&P.state==='run',spd=G.arena?0:G.speed+P.boost,dead=P.state==='dead';let pose='run',v=0;
  if(ti)pose='idle';else if(dead)pose='dead';else if(ride){pose='ride';v=clamp((G.ride&&!G.ride.free?G.ride.vy:0)/600,-1,1)}else if(sl)pose='slide';else if(!P.ground)pose=P.gliding?'glide':P.vy<40?'up':'down';else if(G.arena){pose=Math.abs(P.x-(was.x??P.x))>.05?'run':'idle'}
  for(const e of ents)if(e.k==='knife'&&!thrown.has(e)){thrown.add(e);hero.thr=1}
  const x=ti?W*.20+ox:P.x,gy=ti?dune(x):P.y,sl_=ti||!P.ground||ride?0:clamp(((groundY(P.x+8)??P.y)-(groundY(P.x-8)??P.y))/16,-.5,.5);
  let lean=pose==='run'||pose==='slide'?-sl_*(pose==='slide'?1:hero.up?.0:hero.locks?.12:.35):0;if(ride&&G.ride){const a=G.ride.trail[3],b=G.ride.trail[9];if(a&&b)lean=clamp(Math.atan2(b.y-a.y,a.x-b.x),-.8,.8)*.6}
  const fc=P.face||1,gnd=ti?d=>Y(dune(x+d))-Y(gy):d=>{const q=x+d;if(P.onLedge)return P.onLedge.y===undefined||q>=P.onLedge.x0&&q<=P.onLedge.x1?Y(P.onLedge?.y??P.y)-Y(P.y):null;const g=groundY(q);return g===null?null:Y(g)-Y(P.y)};
  // he goes down: from here on his body belongs to the physics, until the game puts him back on his feet or the worm takes him
  const pit=!ti&&!ride&&!dead&&!P.ground&&!G.arena&&groundY(P.x)===null&&P.y>dune(P.x)+7,fall=near&&near.ax!==undefined&&hero.up&&(pit||dead);
  if(fall){const kind=pit?1:2;if(!near.B||near.ragO.kind!==kind&&kind===1){const vx=dead?(G.speed+P.boost)*.55:spd;near.rag(hero,X(x)+ox,Y(P.y),vx*fc,dead&&P.ground?rnd(90,150):-Math.min(P.vy,420),-fc*(dead?rnd(5,8):rnd(4,7)),{kind,weak:dead,g:pit?1.9:.9,home:dead?()=>P.x:null})}
    if(dt>0||hero.fresh){hero.limp(Math.max(dt,.001),{pose:'down',face:fc,vx:dead?G.speed*.6:spd*.7,vy:pit?-P.vy*.7:0,ground:false},near.ragPut(P.x,Y(P.y)),gnd)}m.m.visible=cloth.visible=true;m.m.matrix.makeTranslation(X(x),Y(gy),0);cloth.matrix.copy(m.m.matrix);m.u.uFlash.value=0;rope.visible=rope2.visible=false;
    const c=near.B[0],q=c.translation(),l=c.linvel(),sp=Math.hypot(l.x,l.y);if(dt>0&&q.y*22.5<Y(P.y)+9&&sp>1.5&&!pit){const x_=q.x*22.5+near.ax-ox;grit(x_,Y(P.y)+1,q.z*22.5,3,l.x*14,90,50);if(every(dt,34))puff(x_+rnd(-8,8),Y(P.y)+2,rnd(-6,8),{vx:l.x*8,vy:rnd(8,40),s:4,gr:22,ml:.9,a:.5})}
    was.x=P.x;was.ground=false;return}
  if(near&&near.B)near.ragEnd();
  hero.step(Math.max(dt,.001),{pose,v,gnd,tl:!ti&&!P.ground&&!ride?landIn():0,speed:G.arena?215:spd,face:P.face||1,lean,vx:ti?55:ride?G.speed*1.25*.75:G.arena?(P.x-(was.x??P.x))/Math.max(dt,.004):spd*.85,vy:ti?0:P.ground&&!ride?0:-(P.vy||0),ground:P.ground&&!ride,slope:G.arena||P.onLedge?0:-sl_,hurt:P.inv>1.2&&!ride,turn:ti?-.75:0});was.x=P.x;if(hero.foot&&pose==='run'&&hero.up){const L_=hero.lock[hero.cyc%1<.5?0:1],fx=X(x)+(L_.z||0)*fc,big=hero.foot>1?clamp((hero.fv0||0)/500,.4,1.6):0;grit(fx,Y(gy),(hero.cyc%1<.5?-2.4:2.4),big?34*big:9,-fc*(big?20:70),big?150:105,big?80:26,{s:.9});if(big)for(let i=0;i<8*big;i++)puff(fx+rnd(-6,6),Y(gy)+1,rnd(-8,8),{vx:rnd(-70,70),vy:rnd(6,34),vz:rnd(-40,40),s:3,gr:22*big,ml:rnd(.5,1),a:.5})}
  if(hero.foot&&pose==='run')for(let i=0;i<4;i++)puff(X(x)+rnd(-3,3),Y(gy)+1,rnd(-3,3),{vx:rnd(10,60),vy:rnd(8,46),vz:rnd(-16,16),s:rnd(1.2,2.4),gr:9,ml:rnd(.35,.6),a:.34,g:70});
  m.m.visible=cloth.visible=true;m.m.matrix.makeTranslation(X(x),Y(gy),0).multiply(hero.root);cloth.matrix.makeTranslation(X(x),Y(gy),0);
  if(OLDRUN)m.u.uFade.value=P.inv>0&&!ride&&!ti&&!dead&&Math.floor(P.inv*12)%2?.45:1;else m.u.uFlash.value=P.inv>0&&!ride&&!ti&&!dead?.022*Math.max(0,Math.sin(P.inv*19))**2:0;
  // reins to the worm
  rope.visible=rope2.visible=ride&&!!G.ride&&!G.ride.free;if(rope.visible){const q=G.ride.trail[0]||{x:P.x+30,y:P.y};[[10,.245,rope,-9],[12,-.245,rope2,11]].forEach(([b,sx,o,z])=>{hero.at(b,sx,.90,.06,_v);_v.x+=X(x);_v.y+=Y(gy);_w.set(X(q.x)+4,Y(q.y)+31,z).sub(_v);const l=_w.length();o.position.copy(_v).addScaledVector(_w,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(_s.set(0,1,0),_w.normalize())})}
  if(P.shield&&!ti){spr(X(x),Y(gy)+19,0,29,.30,.80,1.15,.75+.15*Math.sin(t*4),3)}
  if(P.blades>0&&!ti)light(X(x)+6,Y(gy)+20,14,70,1.4,.5,.1);
  if(ti||dead)return;
  if(P.ground&&!ride&&!G.arena){const n=dt*(sl?70:26);if(Math.random()<n)puff(X(P.x)-6,Y(P.y)+1,rnd(-5,5),{vx:-rnd(10,60)+(sl?-40:0),vy:rnd(8,sl?70:42),vz:rnd(-14,14),s:rnd(2,4),gr:sl?22:13,ml:rnd(.5,1),a:sl?.55:.4,g:30})}
  if(P.ground&&!was.ground&&!ride)for(let i=0;i<9;i++)puff(X(P.x)+rnd(-8,8),Y(P.y)+1,rnd(-9,9),{vx:rnd(-70,50),vy:rnd(6,38),vz:rnd(-30,30),s:3,gr:20,ml:rnd(.5,1),a:.5});was.ground=P.ground}
const A3=.30;
function bossStep(t,dt){for(const k in boss)if(!G.boss||G.boss.id!==k)boss[k].hide();const B=G.boss;if(!B||B.id==='wyrm')return;const b=boss[B.id],x=X(B.x),y=Y(B.y),fl=B.flash>0?.45:0;b.u.uFlash.value=fl;b.u.uHeat.value=0;for(const m of b.B)m.identity();
  const vx=((B.x-(b.lx??B.x))/Math.max(dt,.004))-(G.arena?0:G.speed);b.lx=B.x;b.sv=lerp(b.sv||0,vx,1-Math.exp(-dt*5));b.wh=(b.wh||0)+(G.arena?0:G.speed+vx)*dt;const face=B.face<0?PI:0;b.ry=lerp(b.ry??face,face,1-Math.exp(-dt*9));
  if(B.id==='gunship'){b.put(x,y,0,.30,1,clamp(-b.sv*.0022,-.25,.25)+.03*Math.sin(t*1.7),.05*Math.sin(t*1.3));for(const[i,s]of[[1,1],[2,-1]])b.bone(i,0,7,s*47,0,s*t*31,0);b.bone(3,-49,-7,0,0,0,.25+.2*Math.sin(t*1.1));
    for(const s of[-1,1]){const c=Math.cos(.3),q=Math.sin(.3);spr(x+58*c+s*11*q,y+1,s*11*c-58*q,9,3.2,1.35,.45,.95,1,0,t,16,1,.02,0)}light(x+55,y,10,190,2.4,1.1,.4);const gy=Y(baseAt(B.x));for(let i=0;i<2;i++)if(Math.random()<dt*34)puff(x+rnd(-55,55),gy+3,rnd(-60,40),{vx:rnd(-120,120),vy:rnd(5,28),vz:rnd(-60,60),s:9,gr:46,ml:1.1,a:.42})}
  else if(B.id==='raider'){const sl=clamp((baseAt(B.x+45)-baseAt(B.x-45))/90,-.4,.4),tel=B.st==='tele'?1:0;b.put(x,y+1+Math.abs(Math.sin(t*13))*1.2,-4,0,1,-sl+.012*Math.sin(t*17)+tel*.06,.012*Math.sin(t*11));for(let i=0;i<5;i++)b.bone(1+i,-46+i*23,9.2,0,0,0,-b.wh/10,undefined,0,Math.sin(t*19+i*1.7)*.7,0);
    const ty=-.1+.12*Math.sin(t*.9);b.bone(6,6,54,0,0,ty,0);b.bone(7,9,60,0,0,0,.10+.1*Math.sin(t*1.7),6);if(tel){spr(x+58,y+25,8,16+8*Math.sin(t*30),3,1.1,.3,.9,1);light(x+70,y+25,10,160,3,1.4,.5)}light(x+75,y+22,14,150,1.6,1,.45,L.night*.8+.2);
    for(let i=0;i<3;i++)if(Math.random()<dt*40)puff(x-46+rnd(-14,60),y+2,rnd(-26,30),{vx:-rnd(60,200),vy:rnd(10,80),s:rnd(5,10),gr:38,ml:rnd(.7,1.4),a:.6,g:20});for(const s of[-1,1])if(Math.random()<dt*22)puff(x-58,y+66,s*13,{vx:-rnd(60,120),vy:rnd(25,60),s:4,gr:20,ml:1.1,a:.6,c:[.07,.065,.06]})}
  else if(B.id==='scarab'){const run=B.st==='charge'||B.st==='enter',w=B.st==='dizzy'?1:0,sh=B.st==='tele'?rnd(-2,2):0;b.op=lerp(b.op||0,w,1-Math.exp(-dt*7));b.put(x+sh,y+B.jy,0,b.ry+(B.face<0?A3:-A3)*-1,.96,B.st==='tele'?-.10*(B.face<0?1:1):w*.03*Math.sin(t*7),0);
    b.bone(1,38,16,0,0,w*.25*Math.sin(t*6),(B.st==='tele'?-.3:B.st==='charge'?-.18:.05*Math.sin(t*2)));for(let i=0;i<6;i++){const s=i%2?-1:1,lx=[24,2,-22][i>>1],ph=t*(run?30:3)+i*PI*.9+(i>>1)*2.1,am=run?.42:.05,j=B.jy>2?.5:0;b.bone(2+i,lx,11,s*16,s*(-Math.max(0,Math.sin(ph))*am*.8-j*.6),Math.cos(ph)*am*s,0)}
    for(const[i,s]of[[8,1],[9,-1]])b.bone(i,20,30,s*4,s*b.op*.55,-s*b.op*.75,b.op*.35);if(w)dizzy(x,y+72,t);if(run&&Math.random()<.8)puff(x-B.face*40,y+3,rnd(-34,34),{vx:-B.face*rnd(20,90),vy:rnd(20,90),s:7,gr:34,ml:1,a:.6})}
  else if(B.id==='golem'){const st=B.st,T0=B.stT;const ti=st==='tired'?1:0;b.ti=lerp(b.ti||0,ti,1-Math.exp(-dt*6));const br=Math.sin(t*1.6);let L_=[.1*br,0],R_=[-.1*br,0],bend=.05*br;
    if(st==='boulder'){const k=T0<.5?T0/.5:Math.max(0,1-(T0-.5)/.5);const a=T0<.5?2.6*k:2.6*k-1.1*(1-k)*Math.max(0,1-(T0-.8));R_=[a,.7*k];L_=[-.3,0];bend=T0<.5?.25*k:-.35*k}
    if(st==='rocks'){const a=T0<.4?T0/.4*2.7:lerp(2.7,.55,sm(.4,.52,T0));L_=R_=[a,T0<.4?.4:.1];bend=T0<.4?.2:-.5*sm(.4,.5,T0)*(1-sm(1.2,1.9,T0))}if(st==='leap'){L_=R_=[1.7,.5];bend=-.2}
    const e=b.ti;b.put(x,y-e*3,0,b.ry+(B.face<0?.85:-.85),1,0,0);b.bone(0,0,54,0,0,0,bend*-1-e*.42);const s0=-.55*e;b.bone(1,8,99,0,0,.15*Math.sin(t*.8),-.3*e,0);b.bone(2,-4,97,31,-.05,0,R_[0]-s0*.3,0);b.bone(3,-7,76,41,0,0,R_[1]+.15+e*.3,2);b.bone(4,-4,97,-31,.05,0,L_[0]-s0*.3,0);b.bone(5,-7,76,-41,0,0,L_[1]+.15+e*.3,4);const wk=st==='enter'?Math.sin(t*5)*.4:st==='leap'?.6:0;b.bone(6,0,54,13.5,0,0,wk);b.bone(7,0,34,17.5,0,0,-Math.max(0,wk)*.8,6);b.bone(8,0,54,-13.5,0,0,st==='leap'?.3:-wk);b.bone(9,0,34,-17.5,0,0,-Math.max(0,-wk)*.8,8);
    const gl=ti?1:.45+.25*Math.sin(G.t*4);b.u.uHeat.value=.25+gl*.8;const cx=x+(B.face<0?-1:1)*24;spr(x+(B.face<0?-1:1)*17,y+84,20,22,1.7,.62,.13,.5*gl+(ti?.35:0),1);light(cx+(B.face<0?-12:12),y+80,34,170,2.6,1.0,.25,gl);if(ti)dizzy(x,y+122,t)}
  else if(B.id==='wraith'){const a=B.alpha??1;if(a<=.03){b.hide();return}const yy=y-(B.bob||0);b.put(x,yy-2,0,b.ry+(B.face<0?1:-1)*0+(P.x<B.x?0:0),1.02,0);const f=P.x<B.x?PI:0;b.fy=lerp(b.fy??f,f,1-Math.exp(-dt*6));b.put(x,yy-2,0,b.fy+(f?.45:-.45),1.02,0);b.u.uFade.value=a;const r=B.st==='orbs'?.9*Math.sin(clamp(B.stT/1.2,0,1)*PI):B.st==='devils'?1.2*Math.sin(clamp(B.stT/2.6,0,1)*PI):.12*Math.sin(t*2);b.bone(1,0,15,13,0,0,r);b.bone(2,0,15,-13,0,0,r*.9+.1*Math.sin(t*1.7));b.bone(3,0,16,0,0,.15*Math.sin(t*1.1),.06*Math.sin(t*1.9));
    for(let i=0;i<13;i++){const u=i/13,q=t*(2.2+u*1.6)+i*2.4,rr=24+u*18;spr(x+Math.cos(q)*rr,yy-38+u*56+Math.sin(q*1.7)*4,Math.sin(q)*rr*.8,8+7*u,...sandC(),.24*a*(1-u*.5),0,q,i*.4)}light(x+(f?-12:12),yy+24,16,90,.25,1.1,1.4,a);if(Math.random()<dt*22*a)puff(x+rnd(-14,14),yy-44,rnd(-12,12),{vy:-rnd(5,30),s:6,gr:22,ml:.9,a:.45})}}
function dizzy(x,y,t){for(let k=0;k<5;k++){const a=t*5+k*1.257;spr(x+Math.cos(a)*24,y+Math.sin(a*2)*3,Math.sin(a)*24,3.6,2.4,1.7,.5,.95,1)}}
function effects(t,dt){const s=sandC();
  for(const b of G.blasts){if(b.t<0)continue;const k=b.t/b.dur,big=b.r>200;if(!seenB.has(b)){seenB.add(b);if(b.r>25){stones(X(b.x),Y(b.y)+4,0,big?26:MOB?3:6,b.r*(big?1.6:3.4),big?1.5:.7);grit(X(b.x),Y(b.y)+2,0,big?160:46,0,b.r*(big?2.4:5),b.r*(big?1.8:2),{w:12,s:1.4})}const n=big?60:MOB?12:20,q=b.r/80;for(let i=0;i<n;i++){const a=Math.random()*6.3,e=rnd(-.2,1),v=rnd(.3,1)*b.r*1.9;puff(X(b.x)+Math.cos(a)*8,Y(b.y)+rnd(0,12),rnd(-14,14),{vx:Math.cos(a)*v,vy:e*v*.9,vz:rnd(-.5,.5)*v,s:rnd(7,15)*q,gr:26*q,ml:rnd(.8,2)*(big?1.5:1),a:.8,c:Math.random()<.5?[.11,.10,.09]:null,dr:2.4,g:30})}for(let i=0;i<(big?50:14);i++){const a=Math.random()*6.3,v=rnd(.6,1.5)*b.r*3;puff(X(b.x),Y(b.y)+4,0,{vx:Math.cos(a)*v,vy:Math.abs(Math.sin(a))*v,vz:rnd(-.4,.4)*v,s:rnd(1,2.2),gr:0,ml:rnd(.4,1),a:1,k:1,c:[3.4,1.4,.35],g:320,dr:1})}}
    const r=b.r*(.3+.7*Math.sqrt(k)),a=(1-k)*(1-k);for(let i=0;i<5;i++){const q=i*2.4;spr(X(b.x)+Math.cos(q)*r*.28,Y(b.y)+Math.sin(q)*r*.24,i*2,r*.55,3.6,1.5-k*.6,.40-k*.3,a*.85,1,q+k,i+b.x)}spr(X(b.x),Y(b.y),4,r*1.1,2.2,.8,.2,a*.4,1);light(X(b.x),Y(b.y)+14,20,b.r*4.2,7,3.2,1.1,a)}
  for(const p of parts){if(p.z===undefined){p.z=rnd(-10,10);p.sd=Math.random()*9}const a=1-p.l/p.ml,x=X(p.x),y=Y(p.y);if(p.glow){spr(x,y,p.z,p.s*2.4,2.6,1.0,.22,a*.8,1,0,p.sd);continue}const c=p.c,sand=PAL&&(c===PAL.near||Math.abs(c[0]-PAL.near[0])+Math.abs(c[1]-PAL.near[1])<24);if(sand)spr(x,y,p.z,p.s*(1.6+(1-a)*4),...s,a*.6,0,p.sd,p.sd);else spr(x,y,p.z,p.s*.75,(c[0]/255)**2,(c[1]/255)**2,(c[2]/255)**2,a,2,0,p.sd)}
  const mv=ox-(effects.ox??ox);effects.ox=ox;for(const p of puffs){p.l+=dt;const d=Math.exp(-dt*p.dr);p.vx*=d;p.vy=p.vy*d-p.g*dt;p.vz*=d;p.x+=p.vx*dt-mv;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gr*dt;p.rot+=p.rv*dt;if(p.y<0&&p.z>-300&&!p.k){p.y=0;p.vy=0}}
  puffs=puffs.filter(p=>p.l<p.ml&&p.x>-1500);for(const p of puffs){const u=p.l/p.ml,a=p.a*Math.min(1,u*9)*(1-u)*(p.k?1:1.0);spr(p.x,p.y,p.z,p.s,...(p.c||s),a,p.k,p.rot,p.sd,...(p.st?(()=>{const l=Math.hypot(p.vx,p.vy,p.vz)||1;return[p.s+l*p.st,p.vx/l,p.vy/l,p.vz/l]})():[]))}
  // rings that run out from the drum
  let i=0;if(G.drum)for(const r of G.drum.rings||[])if(i<S.NR)U.uRing.value[i++].set(X(G.drum.x),0,10+r*210,(1-r/1.2)*1.1);while(i<S.NR)U.uRing.value[i++].w=0;
  if(G.drum){const D=G.drum,k=D.rings&&D.rings.length?Math.max(0,1-D.rings[D.rings.length-1]*5):0;M.drum.add(X(D.x),Y(baseAt(D.x))-k*3,-7,0,.4,.05,.92);light(X(D.x),Y(baseAt(D.x))+18,0,90,1.8,.8,.25,.4+k)}
  // grains in the wind
  const n=Math.round((G.storm*150+(MOB?14:26))*1);for(let q=0;q<n;q++){const h=hsh(q+3),z=lerp(200,-320,hsh(q+91)),sp=(260+300*hsh(q+17))*(1+G.storm),x=mod(h*1900-t*sp-ox*1,1900)-450,y=(hsh(q+53)**(2-G.storm*1.2))*(60+G.storm*230)+4+6*Math.sin(t*3+q);spr(x,y,z,G.storm>.05?1.3+G.storm*1.2:.7,...s,.22+G.storm*.3,2,0,q,9+G.storm*34,-1,.04,0)}
  if(G.storm>.03)for(let q=0;q<16;q++){const x=mod(hsh(q+7)*2400-t*(420+120*hsh(q))-ox,2400)-700;spr(x,30+hsh(q+31)*170,lerp(-70,-420,hsh(q+71)),120,...s,.22*G.storm,0,q,q*.7+t*.05)}}
let slow=0,fast=0,acc=0,cnt=0;
export function draw3d(now){sim3d(now);render()}
export function sim3d(now){const t=now/1000,dt=lt?clamp(t-lt,.0005,.05):.016;lt=t;const run=G.paused?0:dt;acc+=dt;cnt++;
  if(cnt>=45&&!window.__fixed){const a=acc/cnt;acc=cnt=0;if(a>.024&&PR>PR0*.5){PR=Math.max(PR0*.5,PR*.84);if(FXQ&&PR<PR0*.72)FXQ--;pw=0;size()}}
  U.uTime.value+=run;U.uTm.value=U.uTime.value;const T0=U.uTime.value;ox=G.mode==='title'?T0*5:G.camX;region();
  for(const[v,k]of COLS)v.set(...L[k]);const c=Math.cos(L.el);U.uSun.value.set(AZ[0]*c,Math.sin(L.el),AZ[1]*c).normalize();const wsX=mod(ox,PER);U.uOx.value=wsX;U.uFog.value=L.fog;U.uNight.value=L.night;U.uStorm.value=G.storm;U.uAmp.value=L.amp;U.uSalt.value=L.salt;U.uCl.value=L.cl;U.uRidge.value=L.ridge;U.uLane.value.set(mod(ox*.0061,2*PI),mod(ox*.017+1.3,2*PI),mod(ox*.041,2*PI),0);
  camera(dt);fn=0;wn=0;en=0;lights=[];for(const k in M)M[k].m.count=0;
  mounds();terrain();sights(T0,run);entities(T0);solids(run);wormsAll(T0,run);heroStep(T0,run);bossStep(T0,run);effects(T0,run);
  for(let i=wn;i<worms.length;i++)worms[i].hide();for(let i=en;i<eels.length;i++)eels[i].hide();if((!G.farWorm||G.arena)&&!bigBusy)farW.hide();
  lights.sort((a,b)=>(Math.abs(a[0]-W/2)-a[3])-(Math.abs(b[0]-W/2)-b[3]));for(let i=0;i<S.NL;i++){const l=lights[i];if(l){U.uLP.value[i].set(l[0],l[1],l[2],l[3]);U.uLC.value[i].set(l[4],l[5],l[6])}else U.uLP.value[i].w=0}
  for(const k in M)if(M[k].f){M[k].f.count=Math.max(0,M[k].m.count-(M[k].skip||0));M[k].skip=0}fxg.instanceCount=fn;for(const a of[...fa,fd]){a.clearUpdateRanges();a.addUpdateRange(0,fn*a.itemSize);a.needsUpdate=true}
}
function render(){R.info.reset();shadows();R.setRenderTarget(hd);R.clear();R.render(scene,cam);
  const F=mF.uniforms;F.tA.value=hd.texture;F.uAo.value=FXQ?.92:0;F.uDof.value=FXQ>1?1:0;
  if(FXQ){const a=mA.uniforms,b=mAB.uniforms;a.tD.value=hd.depthTexture;a.uPI.value.copy(cam.projectionMatrixInverse);a.uPx.value.set(1/ao1.width,1/ao1.height);a.uPr.value=cam.projectionMatrix.elements[5];pass(mA,ao1);b.tA.value=ao1.texture;b.uPx.value.set(1/ao1.width,0);pass(mAB,ao2);b.tA.value=ao2.texture;b.uPx.value.set(0,1/ao1.height);pass(mAB,ao1);F.tZ.value=ao1.texture;
    if(FXQ>1){const d=mD.uniforms;d.tA.value=hd.texture;d.tZ.value=ao1.texture;d.uPx.value.set(1/pw,1/ph);d.uF.value=C.D*C.zoom;pass(mD,d1);for(let i=0;i<2;i++){mG.uniforms.tA.value=d1.texture;mG.uniforms.uPx.value.set((1+i*.6)/d1.width,0);pass(mG,d2);mG.uniforms.tA.value=d2.texture;mG.uniforms.uPx.value.set(0,(1+i*.6)/d1.height);pass(mG,d1)}F.tD5.value=d1.texture}}
  if(BL){mB.uniforms.tA.value=hd.texture;mB.uniforms.uPx.value.set(1/pw,1/ph);pass(mB,b1);const bl=(a,b,n)=>{for(let i=0;i<n;i++){mG.uniforms.tA.value=a.texture;mG.uniforms.uPx.value.set((1+i)/a.width,0);pass(mG,b);mG.uniforms.tA.value=b.texture;mG.uniforms.uPx.value.set(0,(1+i)/a.height);pass(mG,a)}};
    _v.copy(U.uSun.value).multiplyScalar(5000).add(cam.position).applyMatrix4(vp);mR.uniforms.uS2.value.set(_v.x*.5+.5,_v.y*.5+.5);const vis=Math.max(0,1-Math.max(0,Math.abs(_v.x)-1)*1.6)*Math.max(0,1-Math.max(0,Math.abs(_v.y)-1)*1.6);F.uRay.value=.20*vis*(1-L.night*.6);bl(b1,b2,1);mG.uniforms.tA.value=b1.texture;mG.uniforms.uPx.value.set(0,0);pass(mG,b3);bl(b3,b4,2);mR.uniforms.tA.value=b3.texture;pass(mR,ry);F.tB1.value=b1.texture;F.tB2.value=b3.texture;F.tR.value=ry.texture}
  F.uExp.value=L.exp;F.uFl.value=G.flash*.6;F.uHit.value=G.hitFlash;F.uDust.value.set(L.hor[0]*.55+L.sand[0]*.35,L.hor[1]*.55+L.sand[1]*.35,L.hor[2]*.55+L.sand[2]*.35);pass(mF,null)}
export const dbg={get near(){return near},get far(){return far},rag:()=>near&&near.B&&near.B[0].translation(),stones,junk,cityM,get puffs(){return puffs.length},get fn(){return fn},set FXQ(v){FXQ=v;pw=0;size()},get FXQ(){return FXQ},heroM,R,scene,render,cam,U,C,hero,L,boss,worms,acts,across,farW,M,get focus(){return focus},get PR(){return PR}};
