// ===================== ANIMATION: TWEENS, EFFECTS, CAMERA, PUPPET MOVES =====================
const ANIM={t:0,list:[],skip:false};
const ease={lin:t=>t,io:t=>t<0.5?2*t*t:1-2*(1-t)*(1-t),out:t=>1-(1-t)*(1-t),in:t=>t*t,back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  bounce:t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+0.75;if(t<2.5/d)return n*(t-=2.25/d)*t+0.9375;return n*(t-=2.625/d)*t+0.984375},
  elastic:t=>t===0||t===1?t:Math.pow(2,-10*t)*Math.sin((t*10-0.75)*TAU/3)+1};
// stop (optional): ends the tween early when it returns true
function tw(d,fn,e=ease.io,stop){return new Promise(res=>{if(ANIM.skip||d<=0){fn(1);res();return}ANIM.list.push({t0:ANIM.t,d,fn,e,res,stop})})}
const wait=d=>tw(d,()=>{});
const all=(...p)=>Promise.all(p);
function stepTweens(dt){ANIM.t+=dt;const l=ANIM.list;for(let i=0;i<l.length;i++){const a=l[i];const k=clamp((ANIM.t-a.t0)/a.d,0,1);a.fn(a.e(k));if(k>=1||(a.stop&&a.stop())){l.splice(i--,1);a.res()}}}
function flushTweens(){ANIM.skip=true;const l=ANIM.list.splice(0);for(const a of l){a.fn(1);a.res()}}
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};

// ---------- effects ----------
const FX={items:[],props:[]};
function textSprite(txt,color='#ffd23a',stroke='#3a0a0a',size=1){const c=mkCanvas(512,256),g=c.getContext('2d');const font=n=>g.font=`900 ${n}px "Arial Black",Impact,Cinzel,sans-serif`;font(120);{const w=g.measureText(txt).width;if(w>470)font(Math.max(34,120*470/w))}g.textAlign='center';g.textBaseline='middle';
  // spiky burst behind the word
  if(txt!=='★'){g.fillStyle='#fff7e0';starPath(g,256,128,130,85,14);g.fill();g.lineWidth=8;g.strokeStyle=stroke;g.stroke()}
  g.lineWidth=16;g.strokeStyle=stroke;g.strokeText(txt,256,132);g.fillStyle=color;g.fillText(txt,256,132);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex(c),transparent:true,depthTest:false}));s.renderOrder=10;s.scale.set(1.2*size,0.6*size,1);return s}
function starPath(ctx,x,y,r1,r2,n=5,rot=-Math.PI/2){ctx.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;ctx.lineTo(x+Math.cos(a)*r*(i%2?1:1.0),y+Math.sin(a)*r*0.62)}ctx.closePath()}
function fxText(txt,pos,o={}){o=Object.assign({},o,{size:(o.size||1)*(camera.aspect<0.8?0.72:1)});const s=textSprite(txt,o.color,o.stroke,o.size);s.position.copy(pos);scene.add(s);const life=o.life||0.9;s.userData.word=o.size;
  // a new word takes the place of an older one it would cover
  for(const it of FX.items){const w=it.o.userData.word;if(w&&Math.hypot(it.o.position.x-pos.x,it.o.position.z-pos.z)<0.5*(w+o.size)&&Math.abs(it.o.position.y-pos.y)<0.24*(w+o.size))it.t=Math.max(it.t,it.life*0.88)}
  FX.items.push({o:s,t:0,life,upd:(it,dt)=>{const k=it.t/life;const sc=(o.size||1)*(k<0.15?ease.back(k/0.15):1)*(1+k*0.15);s.scale.set(1.2*sc,0.6*sc,1);s.material.rotation=Math.sin(k*9)*0.05;s.material.opacity=k>0.75?1-(k-0.75)/0.25:1;s.position.y+=dt*0.25}})}
const _bitGeo={};
function fxBits(pos,o={}){const n=o.n||14;const geo=o.geo||(_bitGeo[o.shape||'cube']||(_bitGeo[o.shape||'cube']=o.shape==='ball'?new THREE.SphereGeometry(0.05,8,6):o.shape==='flat'?new THREE.BoxGeometry(0.1,0.01,0.06):new THREE.BoxGeometry(0.07,0.07,0.07)));
  for(let i=0;i<n;i++){const mats=o.mats||[o.mat||MAT.cream];const m=new THREE.Mesh(geo,mats[i%mats.length]);m.castShadow=true;m.position.copy(pos);const sc=(o.size||1)*(0.6+Math.random()*0.8);m.scale.setScalar(sc);scene.add(m);
    const a=Math.random()*TAU,sp=(o.speed||2.5)*(0.4+Math.random()*0.8);const v=V3(Math.cos(a)*sp,(o.up||3)*(0.6+Math.random()*0.7),Math.sin(a)*sp);if(o.dir)v.addScaledVector(o.dir,o.dirK||2);
    const w=V3(Math.random()-0.5,Math.random()-0.5,Math.random()-0.5).multiplyScalar(14);const life=(o.life||1.6)*(0.7+Math.random()*0.6);
    FX.items.push({o:m,t:0,life,upd:(it,dt)=>{v.y-=(o.grav??9)*dt;m.position.addScaledVector(v,dt);m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;
      if(m.position.y<0.03&&Math.abs(m.position.x)<4.6&&Math.abs(m.position.z)<4.6&&v.y<0){m.position.y=0.03;v.y*=-0.35;v.x*=0.6;v.z*=0.6;w.multiplyScalar(0.5)}
      const k=it.t/life;if(k>0.8)m.scale.setScalar(sc*(1-(k-0.8)/0.2))}})}}
let _glowT;function glowTex(){if(_glowT)return _glowT;const c=mkCanvas(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.35,'rgba(255,255,255,0.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return _glowT=ctex(c)}
function fxSpark(pos,o={}){const n=o.n||24;for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:o.color??0xfff0a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.position.copy(pos);const sz=(o.size||0.25)*(0.5+Math.random());s.scale.setScalar(sz);scene.add(s);
  const v=V3(Math.random()-0.5,Math.random()-0.3,Math.random()-0.5).normalize().multiplyScalar((o.speed||2)*(0.3+Math.random()));const life=(o.life||0.9)*(0.6+Math.random()*0.8);
  FX.items.push({o:s,t:0,life,upd:(it,dt)=>{v.y-=(o.grav||0)*dt;s.position.addScaledVector(v,dt);v.multiplyScalar(1-dt*1.5);const k=it.t/life;s.material.opacity=1-k;s.scale.setScalar(sz*(1-k*0.5))}})}}
function fxPuff(pos,o={}){const n=o.n||12;for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:o.color??0xd8ccbc,transparent:true,opacity:0.8,depthWrite:false}));s.position.copy(pos).add(V3((Math.random()-0.5)*0.3,Math.random()*0.2,(Math.random()-0.5)*0.3));scene.add(s);
  const v=V3(Math.random()-0.5,0.4+Math.random()*0.6,Math.random()-0.5).multiplyScalar(o.speed||1.4);const life=(o.life||1)*(0.7+Math.random()*0.6),sz=(o.size||0.6)*(0.6+Math.random()*0.6);
  FX.items.push({o:s,t:0,life,upd:(it,dt)=>{s.position.addScaledVector(v,dt);v.multiplyScalar(1-dt*2);const k=it.t/life;s.scale.setScalar(sz*(0.5+k));s.position.y=Math.max(s.position.y,s.scale.x*0.46); /* never cut off by the board */s.material.opacity=0.6*(1-k)}})}}
function fxConfetti(pos,n=50){const cols=[0xff4060,0xffd23a,0x40c8ff,0x60e080,0xff8ad8,0xffffff].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
  fxBits(pos,{n,mats:cols,shape:'flat',speed:2.4,up:4,grav:3.5,life:2.4,size:0.9})}
function fxStars(P,dur=1.6){const g=new THREE.Group();const y=P.h+0.08;for(let i=0;i<4;i++){const s=textSprite('★','#ffd21a','#6a3a00',0.42);s.material.depthTest=true;s.position.set(Math.cos(i/4*TAU)*0.22,0,Math.sin(i/4*TAU)*0.22);g.add(s)}
  scene.add(g);const at=()=>{P.head.getWorldPosition(g.position);const lying=Math.cos(P.sway.rotation.x)*Math.cos(P.sway.rotation.z);g.position.y+=Math.max(0.22,(y-P.neck.position.y)*lying)*P.root.scale.y;g.visible=P.root.visible;g.scale.setScalar(P.root.scale.y)};at();FX.items.push({o:g,t:0,life:dur,upd:(it,dt)=>{g.rotation.y+=dt*6;at();g.position.y+=Math.sin(it.t*8)*0.02}})}
function prop(o,parent=scene){parent.add(o);FX.props.push(o);o.traverse(m=>{if(m.isMesh)m.castShadow=true});return o}
function stepFX(dt){for(let i=0;i<FX.items.length;i++){const it=FX.items[i];it.t+=dt;it.upd(it,dt);if(it.t>=it.life){(it.parent||scene).remove(it.o);FX.items.splice(i--,1)}}}
function clearFX(){for(const it of FX.items)(it.parent||it.o.parent||scene).remove(it.o);FX.items.length=0;for(const p of FX.props)p.parent&&p.parent.remove(p);FX.props.length=0}

// ---------- camera rig ----------
const CAM={pos:V3(0,10,10),look:V3(0,0,0.6),cur:V3(0,10,10),curLook:V3(0,0,0.6),k:3,side:1,view:0,shake:0};
// fit a set of points on screen: camera sits on the ray look + dir*dist; find the smallest dist that keeps them all inside
const _fc=new THREE.PerspectiveCamera(),_fv=new THREE.Vector3();
function fitDist(look,dir,pts,o={}){_fc.fov=camera.fov;_fc.aspect=camera.aspect;_fc.near=0.1;_fc.far=200;_fc.updateProjectionMatrix();
  // screen room: leave space for the top bar (and the finisher title) and a margin on every side
  const top=1-2*(o.topPx??70)/innerHeight,bot=-1+2*(o.botPx??24)/innerHeight,side=1-2*(o.sidePx??16)/innerWidth;
  const ok=d=>{_fc.position.copy(look).addScaledVector(dir,d);_fc.lookAt(look);_fc.updateMatrixWorld();for(const p of pts){_fv.copy(p).project(_fc);if(_fv.z>1||_fv.x<-side||_fv.x>side||_fv.y<bot||_fv.y>top)return false}return true};
  let lo=0.5,hi=80;for(let i=0;i<28;i++){const m=(lo+hi)/2;if(ok(m))hi=m;else lo=m}return hi}
const BOARD_PTS=[];for(const x of [-4.75,4.75])for(const z of [-4.75,4.75])for(const y of [-0.3,0.9])BOARD_PTS.push(V3(x,y,z));
const VIEW_ELEV=[0.83,1.45,0.6];const viewElev=v=>v===0&&camera.aspect<0.8?1.05:v===2&&camera.aspect<0.8?0.8:VIEW_ELEV[v]; // radians above the board: normal, top-down, low
function boardView(){const v=CAM.view%3,s=CAM.side;const el=viewElev(v)*(v===1||ZOOM.away?1:1-0.2*(ZOOM.k-1)/(ZOOM.max-1));const dir=V3(0,Math.sin(el),Math.cos(el)*s).normalize();
  // aim a little toward the player's side so the board sits low on the screen, under the buttons
  const look=V3(0,-0.2,v===1?0.15*s:0.35*s);const d=fitDist(look,dir,BOARD_PTS,{topPx:66,sidePx:6});return applyZoom({pos:look.clone().addScaledVector(dir,d),look},dir,d)}
function camToBoard(snap){const v=boardView();CAM.pos.copy(v.pos);CAM.look.copy(v.look);CAM.k=2.6;if(snap){CAM.cur.copy(v.pos);CAM.curLook.copy(v.look)}}
function camAction(a,b,o={}){ // close-up from the audience side of a fight between points a and b, fitted to the screen
  const mid=a.clone().add(b).multiplyScalar(0.5);const d=b.clone().sub(a);d.y=0;if(d.lengthSq()<1e-4)d.set(1,0,0);d.normalize();let p=V3(-d.z,0,d.x);if(p.z*CAM.side<0)p.negate();
  p.applyAxisAngle(V3(0,1,0),(o.yaw||(camera.aspect<0.8?0.75:0.35))*(p.x>0?-1:1)*CAM.side);
  const r=o.r||0.36,top=o.top||1.42;const look=mid.clone().add(V3(0,o.lookY||top*0.44,0));const dir=p.clone().add(V3(0,o.elev||0.3,0)).normalize();
  // keep both puppets, a margin around them and the comic words above their heads in view
  const pts=[];for(const c of [a,b])for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]])for(const y of [0,top])pts.push(V3(c.x+dx,y,c.z+dz));
  const dist=Math.max(o.min||1.9,fitDist(look,dir,pts,{topPx:clamp(innerHeight*0.14,56,110),botPx:clamp(innerHeight*0.07,20,50),sidePx:8}));
  CAM.pos.copy(look).addScaledVector(dir,dist);CAM.look.copy(look);CAM.k=o.k||2.2;CAM.actMid=mid;CAM.actP=p}
function stepCam(dt){const k=1-Math.exp(-dt*CAM.k);CAM.cur.lerp(CAM.pos,k);CAM.curLook.lerp(CAM.look,k);camera.position.copy(CAM.cur);
  const cd=CAM.cur.distanceTo(CAM.curLook);scene.fog.near=cd+8;scene.fog.far=cd+26;
  if(CAM.shake>0){CAM.shake=Math.max(0,CAM.shake-dt*1.5);camera.position.x+=(Math.random()-0.5)*CAM.shake*0.3;camera.position.y+=(Math.random()-0.5)*CAM.shake*0.3}
  camera.lookAt(CAM.curLook)}

// ---------- puppet movement helpers ----------
const yawTo=(P,t)=>Math.atan2(t.x-P.root.position.x,t.z-P.root.position.z);
async function turn(P,yaw,d=0.25){const y0=P.root.rotation.y,dy=angDiff(yaw,y0);if(Math.abs(dy)<0.01)return;await tw(d,e=>P.root.rotation.y=y0+dy*e)}
const faceTo=(P,t,d)=>turn(P,yawTo(P,t),d);
async function hop(P,to,d=0.3,h=0.22){const p0=P.root.position.clone();await tw(d,e=>{P.root.position.lerpVectors(p0,to,e);P.root.position.y=lerp(p0.y,to.y,e)+4*h*e*(1-e);P.sway.rotation.x=Math.sin(e*Math.PI)*0.15},ease.lin);P.sway.rotation.x=0}
// every puppet has its own way of walking; e.step is the pace the acts ask for
async function walkTo(P,to,o={}){const dist=Math.hypot(to.x-P.root.position.x,to.z-P.root.position.z);if(dist<0.02)return;if(!o.noTurn)await faceTo(P,to,0.18);
  WATCH.p=P;WATCH.until=ANIM.t+1.6;const g=GAIT[P.type];if(P.type===PT.N&&!o.walk)await leap(P,to,dist);else if(g.glide&&dist>0.6&&!o.step)await glide(P,to,dist,g);else await march(P,to,dist,g,o.step)}
const GAIT={1:{len:0.5,t:0.17,h:0.13,roll:0.12,yaw:0.16,arm:0.85},2:{len:0.6,t:0.17,h:0.12,roll:0.05,yaw:0.05,arm:0.4},3:{glide:true,len:0.55,t:0.19,h:0.05,roll:0.1,yaw:0.05,arm:0.3,lean:0.2},
  4:{len:0.5,t:0.21,h:0.07,roll:0.2,yaw:0.24,arm:0.35,heavy:true},5:{glide:true,len:0.55,t:0.18,h:0.04,roll:0.07,yaw:0.06,arm:0.25,lean:0.13,twirl:true},6:{len:0.5,t:0.24,h:0.08,roll:0.13,yaw:0.13,arm:0.5}};
function dust(P,n=4,size=0.3){const p=P.root.position;if(p.y<0.1)fxPuff(V3(p.x,0.03,p.z),{n,size,speed:0.7,life:0.6,color:0xcbb89c})}
async function march(P,to,dist,g,step){const n=Math.max(1,Math.round(dist/g.len*0.85)),p0=P.root.position.clone(),y0=P.root.rotation.y,a=[P.armR.rotation.x,P.armL.rotation.x],dur=step||g.t;
  for(let i=0;i<n;i++){const s=i%2?1:-1,q0=p0.clone().lerp(to,i/n),q1=p0.clone().lerp(to,(i+1)/n);
    await tw(dur,e=>{const w=Math.sin(e*Math.PI),k=ease.io(e);P.root.position.lerpVectors(q0,q1,lerp(e,k,0.6));P.root.position.y=lerp(q0.y,q1.y,e)+g.h*w;P.root.rotation.y=y0+s*g.yaw*w;
      P.sway.rotation.z=-s*g.roll*w;P.sway.rotation.x=0.06*w;P.armR.rotation.x=a[0]-s*g.arm*w;P.armL.rotation.x=a[1]+s*g.arm*w},ease.lin);
    if(g.heavy){sfx.clunk();dust(P,4,0.35);CAM.shake=Math.max(CAM.shake,0.06)}else sfx.tap()}
  P.root.rotation.y=y0;P.sway.rotation.set(0,0,0);P.armR.rotation.x=a[0];P.armL.rotation.x=a[1]}
async function glide(P,to,dist,g){const p0=P.root.position.clone(),y0=P.root.rotation.y,d=0.32+dist*0.13,tw1=g.twirl&&dist>2.5?TAU:0;sfx.whoosh(d*0.8);let last=0;
  await tw(d,e=>{const k=ease.io(e),v=Math.sin(e*Math.PI);P.root.position.lerpVectors(p0,to,k);P.root.position.y=0.05*v;P.root.rotation.y=y0+tw1*ease.io(clamp((e-0.12)/0.76,0,1));P.sway.rotation.x=g.lean*Math.sin(e*TAU)*0.8+0.05*v;P.sway.rotation.z=Math.sin(k*dist*3)*g.roll*v;
    const m=Math.floor(k*dist*1.4);if(m!==last){last=m;sfx.tap()}},ease.lin);
  P.root.rotation.y=y0;P.sway.rotation.set(0,0,0);P.root.position.y=to.y;sfx.clack()}
async function leap(P,to,dist){const p0=P.root.position.clone(),a=[P.armR.rotation.x,P.armL.rotation.x],h=0.75+dist*0.13;
  // gather, rear up, fly over the others, land with a bounce
  await tw(0.13,e=>{P.sway.scale.set(1+0.08*e,1-0.13*e,1+0.08*e);P.sway.rotation.x=0.16*e},ease.out);sfx.neigh();sfx.whoosh(0.4);
  await tw(0.46+dist*0.06,e=>{P.root.position.lerpVectors(p0,to,e);P.root.position.y=lerp(p0.y,to.y,e)+4*h*e*(1-e);const s=Math.min(1,e*5);P.sway.scale.set(lerp(1.08,0.96,s),lerp(0.87,1.07,s),lerp(1.08,0.96,s));P.sway.rotation.x=lerp(-0.62,0.42,ease.io(e))*Math.sin(Math.min(1,e*1.15)*Math.PI);
    const k=Math.sin(e*Math.PI);P.armR.rotation.x=a[0]-1.9*k-Math.sin(e*16)*0.35*k;P.armL.rotation.x=a[1]-1.9*k+Math.sin(e*16)*0.35*k;if(P.tail)P.tail.rotation.x=0.9*k},ease.lin);
  sfx.clack();sfx.thud&&tone({f:120,f2:60,d:0.15,v:0.25});dust(P,8,0.4);P.sway.rotation.set(0,0,0);P.armR.rotation.x=a[0];P.armL.rotation.x=a[1];if(P.tail)P.tail.rotation.x=0;
  await tw(0.07,e=>P.sway.scale.set(1+0.12*e,1-0.16*e,1+0.12*e),ease.out);await tw(0.16,e=>P.sway.scale.set(1.12-0.12*e,0.84+0.16*e,1.12-0.12*e),ease.back);P.sway.scale.set(1,1,1)}
function setArms(P,r,l){if(r)P.armR.rotation.set(r[0],r[1]||0,r[2]??-P.armRest);if(l)P.armL.rotation.set(l[0],l[1]||0,l[2]??P.armRest)}
async function armTo(P,side,rx,rz,d=0.2,e){const a=side==='R'?P.armR:P.armL;const x0=a.rotation.x,z0=a.rotation.z;const z1=rz??(side==='R'?-P.armRest:P.armRest);await tw(d,k=>{a.rotation.x=lerp(x0,rx,k);a.rotation.z=lerp(z0,z1,k)},e)}
async function tilt(P,rx,rz,d=0.2,e){const x0=P.sway.rotation.x,z0=P.sway.rotation.z;await tw(d,k=>{P.sway.rotation.x=lerp(x0,rx,k);P.sway.rotation.z=lerp(z0,rz,k)},e)}
async function scaleTo(P,sx,sy,d=0.2,e){const x0=P.sway.scale.x,y0=P.sway.scale.y;await tw(d,k=>{P.sway.scale.set(lerp(x0,sx,k),lerp(y0,sy,k),lerp(x0,sx,k))},e)}
async function shake(P,amp=0.08,d=0.4,f=40){await tw(d,k=>{P.sway.position.x=Math.sin(k*f)*amp*(1-k)},ease.lin);P.sway.position.x=0}
async function spin(P,turns,d,e=ease.io){const y0=P.root.rotation.y;await tw(d,k=>P.root.rotation.y=y0+turns*TAU*k,e)}
async function fly(P,vel,d,o={}){const p0=P.root.position.clone(),g=o.grav??9.8,sp=o.spin||V3(0,0,0),r0=P.sway.rotation.clone(),s0=P.root.scale.x;
  await tw(d,k=>{const t=k*d;P.root.position.set(p0.x+vel.x*t,p0.y+vel.y*t-0.5*g*t*t,p0.z+vel.z*t);P.sway.rotation.set(r0.x+sp.x*t,r0.y+sp.y*t,r0.z+sp.z*t);if(o.shrink)P.root.scale.setScalar(s0*(1-k*o.shrink))},ease.lin,()=>offStage(P))}
// has this puppet left the picture? (the show doesn't wait for what nobody sees)
function offStage(P){const r=P.root.position;if(!P.root.visible)return true;let l=0,g=0,u=0,b=0,n=0;for(const y of [0,P.h])for(const x of [-0.35,0.35]){const v=V3(r.x+x*camera.matrixWorld.elements[0],r.y+y,r.z+x*camera.matrixWorld.elements[2]).project(camera);n++;if(v.x<-1.05)l++;if(v.x>1.05)g++;if(v.y>1.05)u++;if(v.y<-1.05)b++}return l===n||g===n||u===n||b===n}
// local frame helpers: point at distance along the attacker->victim line
function between(A,V,t){return A.root.position.clone().lerp(V.root.position,t)}
function dirAV(A,V){const d=V.root.position.clone().sub(A.root.position);d.y=0;return d.lengthSq()<1e-6?V3(0,0,1):d.normalize()}
function headPos(P,dy=0){return P.root.position.clone().add(V3(0,P.h*0.82*P.root.scale.y+dy,0))}
