// ===================== MORE FINISHERS: three per pair, picked at random =====================
for(const k in FIN)FIN[k]=[FIN[k]];
const addFin=(k,name,run,gap)=>FIN[k].push({name,run,gap});

// ---------- more ways to leave the stage ----------
async function fateRocket(V,o={}){setExpr(V,'shock');sfx.whoosh(0.8);const p0=V.root.position.clone();
  await tw(o.d||1.1,e=>{V.root.position.y=p0.y+e*e*7;V.root.position.x=p0.x+Math.sin(e*12)*0.08*e;V.sway.rotation.z=Math.sin(e*20)*0.1;if(Math.random()<0.6)fxPuff(V.root.position.clone(),{n:1,size:0.35,speed:0.4,color:0xffc080})},ease.lin);
  sfx.boom();const top=p0.clone().setY(4.2);V.root.position.copy(top).setY(4);breakUp(V,{speed:1.5,up:1.5,life:3.2});fxSpark(top,{n:40,color:0xff60a0,speed:3.5,size:0.35,grav:1.5,life:1.4});fxSpark(top,{n:30,color:0x60e0ff,speed:2.5,size:0.3,grav:1.5,life:1.4});fxText(o.word||'KA-BLOOEY!',top.clone().add(V3(0,-0.8,0)),{size:1});await wait(2)}
async function fateBalloon(V,o={}){setExpr(V,'shock');sfx.slide(true);await tw(0.6,e=>V.sway.scale.set(1+e*0.9,1+e*0.25,1+e*0.9),ease.elastic);
  const p0=V.root.position.clone();await tw(1.4,e=>{V.root.position.set(p0.x+Math.sin(e*7)*0.25,p0.y+e*e*4,p0.z);V.sway.rotation.z=Math.sin(e*9)*0.2},ease.lin);
  sfx.pop();fxConfetti(V.root.position.clone().add(V3(0,0.4,0)),40);fxText('POP!',V.root.position.clone().add(V3(0,0.6,0)),{color:'#ff8ad8'});await fateDrop(V)}
// let go high up: down it comes
async function fateDrop(V,o={}){V.sway.scale.set(1,1,1);setExpr(V,'shock');const a=Math.random()*TAU,d=ACT.A?dirAV(ACT.A,V):V3();ragStart(V,{v:V3(d.x*0.55,-0.5,d.z*0.55),w:V3(Math.cos(a)*3.5,1,Math.sin(a)*3.5),len:0.6});await landed(V,1.8);setExpr(V,'dizzy');await settle(V,1.6);await wait(0.2);await reelIn(V)}
async function fateFreeze(V){const ice=prop(new THREE.Mesh(new THREE.BoxGeometry(0.62,V.h+0.15,0.62),new THREE.MeshStandardMaterial({color:0xbfe8ff,transparent:true,opacity:0.55,roughness:0.05,metalness:0.1})));
  ice.position.copy(V.root.position).setY((V.h+0.15)/2);ice.scale.y=0.01;sfx.zap();await tw(0.4,e=>{const k=Math.max(0.01,e);ice.scale.y=k;ice.position.y=(V.h+0.15)/2*k},ease.out);setExpr(V,'shock');V.busy=true;fxText('BRRR!',headPos(V,0.5),{size:0.8,color:'#bfe8ff'});await wait(0.9);
  sfx.crash();ice.visible=false;fxBits(ice.position,{n:26,mat:ice.material,speed:2.2,up:2.6,size:1.4,life:3,sound:v=>v>1&&sfx.clack(2.2)});
  // still frozen stiff
  const b=V3(0,0,1).applyQuaternion(V.root.quaternion);ragStart(V,{stiff:true,v:V3(-b.x*0.2,0.6,-b.z*0.2),fall:b.clone().negate(),w:V3(0,0.6,0)});await settle(V,2);await wait(0.2);await reelIn(V)}
async function fateRafters(V,o={}){setExpr(V,o.expr||'shock');sfx.slide(true);V.stringLift=0;const p0=V.root.position.clone();await tw(o.d||1.1,e=>{V.root.position.y=p0.y+e*e*6;V.sway.rotation.z=Math.sin(e*14)*0.25;V.armR.rotation.z=-1.2;V.armL.rotation.z=1.2},ease.in,()=>offStage(V));V.root.visible=false;await wait(0.3)}
async function fateSlideOff(V,dir,o={}){setExpr(V,'shock');sfx.slide(false);
  // no grip at all: it skates away on its feet until something trips it
  ragStart(V,{slip:true,v:dir.clone().multiplyScalar(1.5),w:V3(0,(o.spin||0)*12,0),pull:R=>{if(R.t<0.6)for(const {b} of R.parts){b.force.x+=dir.x*8*b.mass;b.force.z+=dir.z*8*b.mass}}});await settle(V,2.4);
  if(offStage(V)){V.root.visible=false;await wait(0.3)}else await reelIn(V)}
async function fateRollAway(V,dir,o={}){const c=V3(-dir.z,0,dir.x);V.cut=true;setExpr(V,'dizzy');await tilt(V,0,Math.PI/2,0.25,ease.bounce);sfx.rumble(1.2);await rollOff(V,dir)}
// lying down: set rolling along dir
async function rollOff(V,dir,far){const ax=V3(dir.z,0,-dir.x);ragStart(V,{far,v:dir.clone().multiplyScalar(2),w:ax.clone().multiplyScalar(9),pull:R=>{if(R.t<0.9){const b=R.parts[0].b;for(const q of R.parts){q.b.force.x+=dir.x*6*q.b.mass;q.b.force.z+=dir.z*6*q.b.mass}b.torque.x+=ax.x*0.12;b.torque.z+=ax.z*0.12}}});await settle(V,2.6);
  if(offStage(V)){V.root.visible=false;await wait(0.3)}else await reelIn(V)}
async function fateSleep(V){setExpr(V,'sleep');for(let i=0;i<3;i++){fxText('Z',headPos(V,0.3+i*0.25).add(V3(0.15*i,0,0)),{size:0.4+i*0.15,color:'#b8d8ff',life:1.2});sfx.creak();await wait(0.3)}
  await fallBack(V,0.5);await wait(0.5);await fateShrinkAway(V)}
// already lying down: rolls away sideways like a log
async function fateLogRoll(V,o={}){const s=V3(CAM.actP.x,0,CAM.actP.z).normalize().negate();if(ACT.A)s.addScaledVector(dirAV(ACT.A,V),0.55).normalize();V.cut=true;setExpr(V,'dizzy');sfx.rumble(1.2);clearPath(V.root.position,s);await rollOff(V,s,true)}
async function fateRunOff(V,dir,o={}){setExpr(V,'shock');if(o.word)fxText(o.word,headPos(V,0.35),{size:0.7,color:'#fff'});const away=V.root.position.clone().addScaledVector(dir,6);await faceTo(V,away,0.1);sfx.squeak();
  const step=away.clone().sub(V.root.position).multiplyScalar(0.075);for(let i=0;i<13&&!offStage(V);i++)await hop(V,V.root.position.clone().add(step),0.08,0.12);V.root.visible=false;await wait(0.35)}

// ---------- extra props ----------
const P2={
  feather:()=>{const g=new THREE.Group();const f=M_(new THREE.SphereGeometry(0.06,10,8),MAT.pink,0,0.22);f.scale.set(0.5,2.6,0.2);g.add(f,M_(new THREE.CylinderGeometry(0.006,0.006,0.3,5),MAT.ivory,0,0.15));return g},
  bucket:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.11,0.08,0.16,16,1,true),MAT.steel,0,0),M_(new THREE.CircleGeometry(0.1,16),new THREE.MeshBasicMaterial({color:0x4aa8ff}),0,0.05,0,-Math.PI/2));return g},
  water:()=>new THREE.MeshStandardMaterial({color:0x60b8ff,transparent:true,opacity:0.75,roughness:0.1}),
  bubble:(r=0.5)=>M_(new THREE.SphereGeometry(r,24,16),new THREE.MeshStandardMaterial({color:0xd0f0ff,transparent:true,opacity:0.28,roughness:0.05,metalness:0.3,depthWrite:false})),
  chicken:()=>{const g=new THREE.Group();const b=M_(new THREE.CapsuleGeometry(0.04,0.3,4,8),MAT.yellow,0,0.2);g.add(b,M_(new THREE.SphereGeometry(0.05,10,8),MAT.yellow,0,0.42),M_(new THREE.ConeGeometry(0.02,0.05,6),MAT.orange,0,0.42,0.06,Math.PI/2),M_(new THREE.BoxGeometry(0.02,0.04,0.03),MAT.red,0,0.48));return g},
  pump:()=>grp(M_(new THREE.CylinderGeometry(0.04,0.04,0.3,12),MAT.red,0,0.15),M_(new THREE.CylinderGeometry(0.01,0.01,0.25,6),MAT.steel,0,0.4),M_(new THREE.BoxGeometry(0.16,0.025,0.025),MAT.wood,0,0.52)),
  firecracker:()=>grp(M_(new THREE.CylinderGeometry(0.05,0.05,0.22,12),MAT.red,0,0.11),M_(new THREE.CylinderGeometry(0.006,0.006,0.1,5),MAT.rope,0,0.26)),
  mouse:()=>{const g=new THREE.Group();const b=M_(new THREE.SphereGeometry(0.07,12,8),MAT.iron,0,0.05);b.scale.set(0.8,0.7,1.3);g.add(b,M_(new THREE.SphereGeometry(0.03,8,6),MAT.pink,0.04,0.1,0.06),M_(new THREE.SphereGeometry(0.03,8,6),MAT.pink,-0.04,0.1,0.06),M_(new THREE.CylinderGeometry(0.006,0.006,0.16,4),MAT.pink,0,0.04,-0.15,Math.PI/2));return g},
  snowball:()=>M_(new THREE.SphereGeometry(0.07,12,8),MAT.cream),
  mallet:()=>grp(M_(new THREE.CylinderGeometry(0.014,0.014,0.32,8),MAT.wood,0,0.16),M_(new THREE.CylinderGeometry(0.08,0.08,0.18,14),MAT.red,0,0.36,0,0,0,Math.PI/2)),
  horseshoe:()=>M_(new THREE.TorusGeometry(0.14,0.03,8,20,Math.PI*1.4),MAT.steel,0,0,0,0,0,-Math.PI*0.2),
  censer:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.005,0.005,0.3,4),MAT.brass,0,0.15),M_(new THREE.SphereGeometry(0.06,12,8),MAT.brass,0,0.32));return g},
  book:()=>{const g=new THREE.Group();g.add(M_(new THREE.BoxGeometry(0.3,0.03,0.22),MAT.red,0,0,0),M_(new THREE.BoxGeometry(0.28,0.035,0.2),MAT.cream,0,0.005,0));return g},
  net:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.012,0.012,0.6,6),MAT.wood,0,0.3));const r=M_(new THREE.TorusGeometry(0.3,0.015,6,24),MAT.steel,0,0.9,0,0,0,0);g.add(r);
    const n=M_(new THREE.ConeGeometry(0.3,0.5,16,1,true),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:0.45,side:THREE.DoubleSide,wireframe:true}),0,0.9,-0.25,-Math.PI/2);g.add(n);return g},
  pendulum:()=>grp(M_(new THREE.CylinderGeometry(0.004,0.004,0.3,4),MAT.brass,0,0.15),M_(new THREE.SphereGeometry(0.05,12,8),MAT.yellow,0,0.32)),
  plunger:()=>grp(M_(new THREE.CylinderGeometry(0.008,0.008,0.3,5),MAT.wood,0,0,0,Math.PI/2),M_(new THREE.ConeGeometry(0.035,0.04,10,1,true),MAT.red,0,0,0.16,-Math.PI/2)),
  cage:()=>{const g=new THREE.Group();for(let i=0;i<12;i++){const a=i/12*TAU;g.add(M_(new THREE.CylinderGeometry(0.015,0.015,1.3,5),MAT.iron,Math.cos(a)*0.38,0.65,Math.sin(a)*0.38))}g.add(M_(new THREE.TorusGeometry(0.38,0.03,6,24),MAT.iron,0,1.3,0,Math.PI/2),M_(new THREE.TorusGeometry(0.38,0.03,6,24),MAT.iron,0,0.02,0,Math.PI/2),M_(new THREE.SphereGeometry(0.4,16,8,0,TAU,0,Math.PI/2),MAT.iron,0,1.3));g.children.at(-1).scale.y=0.4;return g},
  bowling:()=>{const g=new THREE.Group();g.add(M_(new THREE.SphereGeometry(0.16,20,14),new THREE.MeshStandardMaterial({color:0x3050c0,roughness:0.15,metalness:0.2})));return g},
  // a big wooden spoon that turns around the end of its handle; the bowl is 0.95 away
  spoon:()=>{const b=M_(new THREE.SphereGeometry(0.34,20,8,0,TAU,Math.PI/2,Math.PI/2),MAT.wood,0,0.02,0.95);b.scale.y=0.45;b.material=MAT.wood.clone();b.material.side=THREE.DoubleSide;return grp(M_(new THREE.BoxGeometry(0.07,0.04,0.64),MAT.wood,0,0,0.32),b)},
  horn:()=>M_(new THREE.ConeGeometry(0.03,0.2,10),MAT.yellow),
  rockers:()=>{const g=G('rock',()=>new THREE.TorusGeometry(0.6,0.03,8,24,Math.PI*0.5).rotateZ(-Math.PI*0.75).rotateY(Math.PI/2).translate(0,0.63,0));return grp(M_(g,MAT.wood,-0.13),M_(g,MAT.wood,0.13),M_(new THREE.BoxGeometry(0.3,0.03,0.05),MAT.wood,0,0.07,0.2),M_(new THREE.BoxGeometry(0.3,0.03,0.05),MAT.wood,0,0.07,-0.2))},
  mirror:()=>grp(M_(new THREE.CylinderGeometry(0.012,0.012,0.14,6),MAT.brass,0,0.07),M_(new THREE.CylinderGeometry(0.11,0.11,0.02,20),MAT.brass,0,0.24,0,Math.PI/2),M_(new THREE.CylinderGeometry(0.095,0.095,0.025,20),MAT.steel,0,0.24,0,Math.PI/2)),
  card:(i)=>{const m=M_(new THREE.BoxGeometry(0.2,0.005,0.28),[MAT.cream,MAT.cream,i%2?MAT.red:MAT.cream,MAT.red,MAT.cream,MAT.cream]);return m},
  scroll:()=>grp(M_(new THREE.CylinderGeometry(0.05,0.05,0.5,12),MAT.cream,0,0,0,0,0,Math.PI/2)),
  pillow:()=>{const m=M_(new THREE.SphereGeometry(0.22,16,10),MAT.ivory,0,0.3);m.scale.set(1,0.5,0.7);return grp(m)},
  tramp:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.42,0.42,0.02,24),MAT.black,0,0.12),M_(new THREE.TorusGeometry(0.43,0.03,6,24),MAT.red,0,0.12,0,Math.PI/2));for(let i=0;i<4;i++){const a=i/4*TAU+0.4;g.add(M_(new THREE.CylinderGeometry(0.015,0.015,0.12,5),MAT.steel,Math.cos(a)*0.4,0.06,Math.sin(a)*0.4))}return g},
  posts:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.025,0.025,1.6,6),MAT.yellow,-0.6,0.8),M_(new THREE.CylinderGeometry(0.025,0.025,1.6,6),MAT.yellow,0.6,0.8),M_(new THREE.CylinderGeometry(0.025,0.025,1.2,6),MAT.yellow,0,0.6,0,0,0,Math.PI/2));return g},
  stamp:()=>grp(M_(new THREE.CylinderGeometry(0.22,0.22,0.08,24),MAT.red,0,0.04),M_(new THREE.CylinderGeometry(0.05,0.07,0.3,12),MAT.wood,0,0.23),M_(new THREE.SphereGeometry(0.08,12,8),MAT.wood,0,0.42)),
  flowers:()=>{const g=new THREE.Group();g.add(M_(new THREE.ConeGeometry(0.05,0.18,8),MAT.green,0,0.09,0,Math.PI));for(let i=0;i<5;i++){const a=i/5*TAU;g.add(M_(new THREE.SphereGeometry(0.035,8,6),[MAT.red,MAT.pink,MAT.yellow][i%3],Math.cos(a)*0.05,0.22,Math.sin(a)*0.05))}return g},
  plank:(w,l)=>grp(M_(new THREE.BoxGeometry(w,0.05,l),MAT.wood,0,0,l/2)),
  drumstick:()=>grp(M_(new THREE.CylinderGeometry(0.012,0.012,0.12,6),MAT.cream,0,0.06),M_(new THREE.SphereGeometry(0.06,12,8),MAT.orange,0,0.17)),
  anvil:()=>grp(M_(new THREE.BoxGeometry(0.5,0.18,0.3),MAT.iron,0,0.35),M_(new THREE.BoxGeometry(0.25,0.2,0.2),MAT.iron,0,0.17),M_(new THREE.BoxGeometry(0.4,0.08,0.3),MAT.iron,0,0.04)),
};
const holdP=(P,o,rx)=>hold(P,o,'R',rx);
async function throwThing(obj,from,to,d=0.4,arc=0.4,spin=8){obj.position.copy(from);prop(obj);await tw(d,e=>{obj.position.lerpVectors(from,to,e);obj.position.y+=Math.sin(e*Math.PI)*arc;obj.rotation.x=e*spin},ease.lin)}
const handPos=(P)=>P.handR.getWorldPosition(V3());

// ================= PAWN =================
addFin('1x1','Tickle Attack',async(A,V,{dir})=>{holdP(A,P2.feather(),Math.PI);await armTo(A,'R',-1.4,undefined,0.2);
  for(let i=0;i<6;i++){await armTo(A,'R',-1.35-(i%2)*0.35,undefined,0.08);if(i%2)sfx.squeak()}setExpr(V,'happy');fxText('HA HA HA!',headPos(V,0.35),{size:0.8,color:'#fff'});
  await shake(V,0.06,0.6,60);await stepIn(A,V,0.95,0.2,0.08);armTo(A,'R',0,undefined,0.2);await fateRollAway(V,dir,{d:1.2})},0.66);
addFin('1x1','Water Bucket',async(A,V,{dir})=>{const b=holdP(A,P2.bucket(),0);b.position.y=-0.05;await armTo(A,'R',-2.6,undefined,0.25,ease.back);await armTo(A,'R',-1.0,undefined,0.12,ease.in);
  sfx.splat(1);fxText('SPLOOSH!',headPos(V,0.35),{color:'#7fd0ff'});fxBits(headPos(V,0.1),{n:24,mat:P2.water(),shape:'ball',speed:1.6,up:2,size:0.9});setExpr(V,'sad');
  const puddle=prop(new THREE.Mesh(new THREE.CircleGeometry(0.35,24).rotateX(-Math.PI/2),P2.water()));puddle.position.copy(V.root.position).setY(0.014);puddle.scale.setScalar(0.1);
  await all(tw(1,e=>puddle.scale.setScalar(0.1+e*0.9)),tw(1,e=>V.root.scale.setScalar(Math.max(0.01,1-e*0.9)),ease.in));sfx.slide(false);V.root.visible=false;await wait(0.3)});
addFin('1x2','Slingshot',async(A,V,{dir})=>{await armTo(A,'R',-1.6,undefined,0.2);await armTo(A,'L',-1.6,undefined,0.2);fxText('stretch…',headPos(A,0.3),{size:0.5,color:'#fff'});await wait(0.4);sfx.boing();
  const s=handPos(A),pebble=P2.snowball();pebble.material=MAT.iron;await throwThing(pebble,s,facePt(V,A,-0.05,0.05),0.2,0.05);sfx.bonk(1.4);fxText('PING!',headPos(V,0.3),{size:0.8});setExpr(V,'dizzy');fxStars(V,1.5);
  toss(pebble,{v:dir.clone().multiplyScalar(-1).add(V3(-dir.z*0.9,1.4,dir.x*0.9)),bounce:0.45,mass:0.2,sound:()=>sfx.tap()});
  await wait(0.6);fxText('TIMBER!',headPos(V,0.5),{size:0.6});await fallBack(V,0.6,ease.bounce);CAM.shake=0.4;await wait(0.4);await fateShrinkAway(V)});
addFin('1x2','Bubble Trouble',async(A,V)=>{await armTo(A,'R',-1.5,undefined,0.2);const b=prop(P2.bubble(0.68));const s=ahead(A,0.3).setY(0.45);b.position.copy(s);b.scale.setScalar(0.05);sfx.slide(true);
  const t=V.root.position.clone().setY(0.6);await tw(0.9,e=>{b.position.lerpVectors(s,t,e);b.scale.setScalar(0.05+e*0.95)},ease.out);setExpr(V,'shock');fxText('bloop',headPos(V,0.4),{size:0.5,color:'#bfe8ff'});
  const p0=V.root.position.clone();await tw(1.6,e=>{const y=e*e*4;V.root.position.set(p0.x+Math.sin(e*6)*0.3,y,p0.z);b.position.set(V.root.position.x,y+0.6,p0.z);const w=Math.sin(e*5)*0.4;V.sway.rotation.z=w;V.sway.position.set(Math.sin(w)*0.55,0.55*(1-Math.cos(w)),0)},ease.lin);
  sfx.pop();fxText('POP!',b.position,{color:'#bfe8ff'});fxSpark(b.position,{n:20,color:0xd0f0ff});b.visible=false;V.sway.position.set(0,0,0);await fateDrop(V)},1.2);
addFin('1x3','Rubber Chicken',async(A,V)=>{holdP(A,P2.chicken(),Math.PI);const hit=async d=>{await all(swing(A,'R',d,-1.75),hop(A,A.root.position.clone(),d,0.3))};await armTo(A,'R',-2.2,undefined,0.2);await hit(0.36);sfx.quack(0.7);fxText('SQUAWK!',headPos(V,0.3),{color:'#ffd23a'});
  const m=V.head.children.find(x=>x.geometry===GEO.bMitre);if(m){const y0=m.position.y;tw(0.6,e=>m.position.y=y0+Math.sin(e*Math.PI)*0.35,ease.lin)}
  setExpr(V,'dizzy');await hit(0.32);sfx.quack(0.9);stepIn(A,V,0.95,0.3,0.1);await spin(V,3,1.1,ease.out);fxStars(V,1);await fateCollapse(V)},0.68);
addFin('1x3','Balloon Pump',async(A,V)=>{const pm=P2.pump(),pp=ahead(A,0.27).setY(0);pm.position.copy(pp);pm.rotation.y=A.root.rotation.y;prop(pm);const [,rod,bar]=pm.children;fxText('pump!',headPos(A,0.3),{size:0.5,color:'#fff'});
  const h1=pp.clone().addScaledVector(dirAV(A,V),0.04).setY(0.03),h2=V.root.position.clone().addScaledVector(dirAV(V,A),0.14).setY(0.05);prop(M_(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([h1,h1.clone().lerp(h2,0.5).add(V3(0,0,0.12)).setY(0.02),h2]),16,0.014,6),MAT.rope));
  const at=k=>{rod.position.y=0.4-0.15*k;bar.position.y=0.52-0.15*k;const a=lerp(-1.75,-0.95,k);A.armR.rotation.x=A.armL.rotation.x=a;A.armR.rotation.z=0.15;A.armL.rotation.z=-0.15;A.sway.rotation.x=0.2*k};await tw(0.2,e=>{A.armR.rotation.x=A.armL.rotation.x=-1.75*e});
  for(let i=0;i<3;i++){sfx.whoosh(0.15);await tw(0.16,e=>{at(e);const k=1+(i+e)*0.22;V.sway.scale.set(k,1+(i+e)*0.06,k)},ease.io);await tw(0.13,e=>at(1-e))}
  await all(armTo(A,'R',0,undefined,0.2),armTo(A,'L',0,undefined,0.2),fateBalloon(V))});
addFin('1x4','Firecracker',async(A,V)=>{const fc=prop(P2.firecracker());fc.position.copy(V.root.position).addScaledVector(dirAV(V,A),0.3).setY(0);await armTo(A,'R',-1.3,undefined,0.2);
  sfx.creak();for(let i=0;i<8;i++){fxSpark(fc.position.clone().setY(0.3),{n:2,color:0xffc040,size:0.15,speed:0.6});await wait(0.08)}fxText('tsssss…',fc.position.clone().setY(0.6),{size:0.45,color:'#fff'});
  await all(hop(A,ahead(A,-0.5),0.3,0.2),wait(0.3));fc.visible=false;CAM.shake=0.6;await fateRocket(V)},1.2);
addFin('1x4','The Big Push',async(A,V)=>{await all(armTo(A,'R',-1.5,-0.1,0.15),armTo(A,'L',-1.5,0.1,0.15));fxText('NNNGH!',headPos(A,0.3),{size:0.7,color:'#fff'});
  await tilt(A,0.12,0,0.1);await shake(A,0.02,0.9,70);fxText('…',headPos(V,0.3),{size:0.5,color:'#fff'});await all(tilt(A,0,0,0.2),armTo(A,'R',0,undefined,0.2),armTo(A,'L',0,undefined,0.2));await wait(0.3);
  await armTo(A,'R',-1.55,-0.05,0.3);fxText('poke.',headPos(A,0.3),{size:0.5,color:'#fff'});setExpr(V,'shock');await tilt(V,-0.15,0,0.3);await wait(0.2);
  sfx.creak();await fallBack(V,0.6,ease.in);await fateCrumble(V)},0.41);
addFin('1x5','Mouse Scare',async(A,V,{dir})=>{const m=P2.mouse();const s=ahead(A,0.32).setY(0);m.position.copy(s);m.rotation.y=Math.atan2(dir.x,dir.z);prop(m);fxText('squeak!',s.clone().setY(0.4),{size:0.5,color:'#fff'});
  sfx.squeak();const e1=V.root.position.clone().addScaledVector(dir,-0.44);await tw(0.5,e=>{m.position.lerpVectors(s,e1,e);m.rotation.z=Math.sin(e*40)*0.2},ease.lin);m.rotation.z=0;
  setExpr(V,'shock');sfx.slide(true);fxText('EEEEK!',headPos(V,0.4),{size:1,color:'#ff8ad8'});await tw(0.4,e=>V.root.position.y=Math.sin(e*Math.PI)*1.2,ease.lin);
  await fateRunOff(V,dir)});
addFin('1x5','Itching Powder',async(A,V,{dir})=>{await armTo(A,'R',-2.6,undefined,0.2);await armTo(A,'R',-1.7,undefined,0.1,ease.in);const h=handPos(A);for(let i=0;i<5;i++)fxSpark(h.clone().lerp(headPos(V,0.05),i/4),{n:5+i*3,color:0xffffa0,size:0.15,speed:0.3+i*0.15,grav:1});sfx.sniff();await wait(0.4);
  setExpr(V,'shock');fxText('ITCHY!',headPos(V,0.35),{size:0.8,color:'#ffd23a'});sfx.jig();
  for(let i=0;i<6;i++){await all(hop(V,V.root.position.clone().addScaledVector(dir,0.12),0.15,0.2),armTo(V,'R',-2.6+(i%2),undefined,0.15),armTo(V,'L',-1.6-(i%2),undefined,0.15))}
  await fateRunOff(V,dir,{word:'SCRATCH!'})},0.75);
// ================= KNIGHT =================
addFin('2x1','Hoof Stomp',async(A,V)=>{fxText('NEIGH!',headPos(A,0.3),{size:0.6});sfx.neigh();await tilt(A,-0.6,0,0.35);await wait(0.2);
  tilt(A,0,0,0.3);const p0=await pancake(A,V,{apex:1.7,up:0.36,word:'STOMP!'});await hop(A,p0,0.35,0.4);await fateFlat(V,{already:true,hold:0.3})});
addFin('2x1','Tail Whip',async(A,V,{dir})=>{sfx.whirl();const y0=A.root.rotation.y;A.tail.rotation.x=-0.9;await all(spin(A,1.5,0.5,ease.in),(async()=>{await wait(0.2);await stepIn(A,V,0.45,0.3,0.05)})());sfx.slap();fxText('WHIP!',headPos(V,0.3),{color:'#ff8ad8'});CAM.shake=0.3;
  all(spin(A,0.5,0.35,ease.out),stepIn(A,V,0.95,0.35,0.08)).then(()=>{A.tail.rotation.x=0;A.root.rotation.y=y0});setExpr(V,'dizzy');sfx.drill();const v0=V.root.rotation.y;
  await tw(1,e=>{V.root.rotation.y=v0+e*TAU*6},ease.out);await fateFlyOff(V,dir,{speed:5,up:5,d:1.2,spin:V3(0,20,6)})});
addFin('2x2','Dance-Off',async(A,V)=>{sfx.jig();fxText('DANCE-OFF!',between(A,V,0.5).setY(1.4),{size:0.8,color:'#7fffd0'});
  for(let i=0;i<4;i++){await all(hop(A,A.root.position.clone(),0.2,0.25),tilt(A,0,(i%2?1:-1)*0.3,0.2));await all(hop(V,V.root.position.clone(),0.2,0.25),tilt(V,0,(i%2?1:-1)*0.3,0.2))}
  fxText('ta-da!',headPos(A,0.4),{size:0.6});await spin(A,1,0.6);setExpr(V,'dizzy');fxText('oops…',headPos(V,0.4),{size:0.5,color:'#fff'});await spin(V,2.4,0.9,ease.out);await fateCollapse(V)});
addFin('2x2','Leapfrog Kick',async(A,V,{dir})=>{const p0=A.root.position.clone(),over=V.root.position.clone().addScaledVector(dir,0.8);sfx.boing();
  await tw(0.65,e=>{A.root.position.lerpVectors(p0,over,e);A.root.position.y=Math.pow(Math.sin(e*Math.PI),0.7)*2;tumble(A,e*TAU)},ease.lin);tumble(A,0);sfx.clack();
  await wait(0.12);const back=await backKick(A,V);fxText('BUCK!',between(A,V,0.5).setY(1));CAM.shake=0.4;back();
  await fateFlyOff(V,dir.clone().negate(),{speed:5,up:6,d:1.3})},1.1);
addFin('2x3','Horseshoe Ringer',async(A,V)=>{const hs=P2.horseshoe();hs.rotation.x=Math.PI/2;hs.scale.setScalar(1.15);const s=headPos(A,0.3);sfx.whoosh(0.4);await tilt(A,-0.4,0,0.2);tilt(A,0.2,0,0.2);const up=V.root.position.clone().setY(V.h+0.25);
  hs.position.copy(s);prop(hs);await tw(0.6,e=>{hs.position.lerpVectors(s,up,e);hs.position.y+=Math.sin(e*Math.PI)*0.7;hs.rotation.z=e*TAU*2},ease.lin);const nk=PUP.bishop.d.neck+0.05;await tw(0.4,e=>hs.position.y=lerp(up.y,nk,e),ease.bounce);sfx.clang();fxText('RINGER!',headPos(V,0.4),{color:'#7fffd0'});
  tilt(A,0,0,0.2);setExpr(V,'shock');await wait(0.4);V.root.attach(hs);await fatePop(V)});
addFin('2x3','Revolving Door',async(A,V,{dir})=>{const vp=V.root.position.clone(),d0=A.root.position.distanceTo(vp),sd=V3(-dir.z,0,dir.x).multiplyScalar(CAM.actP.x*-dir.z+CAM.actP.z*dir.x>0?1:-1);sfx.gallop();setExpr(V,'shock');
  // the horse brushes past and sets the bishop spinning
  const path=e=>{A.root.position.copy(vp).addScaledVector(dir,lerp(-d0,1,e)).addScaledVector(sd,0.46*Math.sin(e*Math.PI));A.root.position.y=Math.abs(Math.sin(e*Math.PI*5))*0.1};const y0=V.root.rotation.y;
  await tw(0.6,e=>{path(e);if(e>0.45)V.root.rotation.y=y0+(e-0.45)*TAU*8},ease.lin);turn(A,A.root.rotation.y+Math.PI,0.3);
  fxText('WHOOOSH!',headPos(V,0.4));const y1=V.root.rotation.y,end=y0+TAU*8;await tw(1,e=>V.root.rotation.y=lerp(y1,end,e),ease.out);const w=V3(Math.cos(end),0,-Math.sin(end)).dot(sd)>0?1:-1;
  ragStart(V,{fall:V3(-Math.cos(end),0,Math.sin(end)).multiplyScalar(w),w:V3(0,5,0)});await settle(V,1.8);await fateShrinkAway(V);await tw(0.45,e=>path(1-e),ease.lin)});
addFin('2x4','Battering Ram',async(A,V)=>{const p0=A.root.position.clone();await hop(A,ahead(A,-0.4),0.3,0.1);fxText('CHARGE!',headPos(A,0.3),{size:0.6});sfx.gallop();
  const s=A.root.position.clone(),t=atGap(A,V,0.6);await tw(0.3,e=>{A.root.position.lerpVectors(s,t,e);A.sway.rotation.x=0.3*e},ease.in);sfx.bonk(0.6);fxText('BONK!',headPos(V,0));CAM.shake=0.6;setExpr(A,'dizzy');fxStars(A,1.4);tilt(A,0,0,0.2);
  await hop(A,p0,0.35,0.3);await wait(0.6);fxText('crack…',headPos(V,0.3),{size:0.5,color:'#fff'});await shake(V,0.04,0.5);await fateCrumble(V)},1.2);
addFin('2x4','Top-Heavy',async(A,V,{dir})=>{const p0=A.root.position.clone(),q=V3();sfx.boing();const seat=()=>{V.sway.updateWorldMatrix(true,false);return V.sway.localToWorld(q.set(0,V.h*0.99,0))};const top=seat().clone();frameUp(A,V,V.h+A.h+0.2);
  await tw(0.5,e=>{A.root.position.lerpVectors(p0,top,e);A.root.position.y=top.y*Math.min(1,e*1.6)+Math.sin(e*Math.PI)*0.7},ease.lin);
  // riding the tower: the horse goes wherever the battlements go
  fxText('wobble…',headPos(A,0.3),{size:0.5,color:'#fff'});let r=0;for(let i=0;i<3;i++){const r0=r;r=(i%2?1:-1)*0.13*(i+1);const r1=r;await tw(0.28,e=>{V.sway.rotation.z=lerp(r0,r1,e);A.root.position.copy(seat());A.sway.rotation.z=-V.sway.rotation.z*0.6},ease.io)}
  tilt(A,0,0,0.2);tilt(V,0,0,0.2);await hop(A,p0,0.4,0.6);frameUp(A,V,0);setExpr(V,'shock');await tilt(V,0,0.2,0.2,ease.in);{const f=fwd(V);ragStart(V,{fall:V3(-f.z,0,f.x)})}await landed(V);await fateCrumble(V)},1);
addFin('2x5','Horse Laugh',async(A,V)=>{fxText('HA-HA-HA-HEE!',headPos(A,0.4),{size:0.8,color:'#fff'});sfx.neigh();sfx.rumble(1.2);
  await tw(1.2,e=>{A.sway.rotation.x=Math.sin(e*30)*0.2;CAM.shake=0.3;V.sway.position.x=Math.sin(e*50)*0.03},ease.lin);await fateTrapdoor(V,{hang:0.4})});
addFin('2x5','Double Kick',async(A,V,{dir})=>{await turn(A,A.root.rotation.y+Math.PI,0.3);let back=await backKick(A,V);fxText('KICK!',headPos(V,0.2),{size:0.7});
  const cr=V.head.children.filter(m=>m.geometry===GEO.qCrown);if(cr.length)dropHat(V,dir.clone().multiplyScalar(0.9).add(V3(dir.z*0.8,2.4,-dir.x*0.8)),null,{bounce:0.35});
  await back();setExpr(V,'shock');await wait(0.25);fxText('my crown!',headPos(V,0.4),{size:0.5,color:'#fff'});await wait(0.5);back=await backKick(A,V);fxText('KICK!!',headPos(V,0.2));CAM.shake=0.5;
  back();await fateFlyOff(V,dir,{speed:6,up:6,d:1.3})});
// ================= BISHOP =================
addFin('3x1','Holy Smoke',async(A,V)=>{const c=holdP(A,P2.censer(),Math.PI);for(let i=0;i<4;i++){await armTo(A,'R',-1.2+(i%2?0.6:-0.6),undefined,0.2);fxPuff(c.localToWorld(V3(0,0.32,0)),{n:4,size:0.5,speed:0.8})}
  fxPuff(V.root.position.clone().setY(0.3),{n:24,size:0.8,speed:0.8,life:1.6});sfx.poof();fxText('cough cough!',headPos(V,0.4),{size:0.6,color:'#fff'});await wait(0.6);V.root.visible=false;await wait(0.9);fxText('…gone!',V.root.position.clone().setY(0.6),{size:0.6,color:'#fff'});await wait(0.4)});
addFin('3x1','Crook Swing',async(A,V,{dir})=>{const cr=holdP(A,PROPS.crook(A.white?MAT.w:MAT.b),Math.PI);await armTo(A,'R',-1.6,undefined,0.2);fxText('HOOKED!',headPos(V,0.3),{size:0.7});sfx.boing();setExpr(V,'shock');
  const c=A.root.position.clone();await tw(1.2,e=>{const a=e*e*TAU*2.5+Math.atan2(V.root.position.x-c.x,V.root.position.z-c.z)*0;const r=0.85;V.root.position.set(c.x+Math.sin(A.root.rotation.y+e*e*TAU*2.5)*r,0.3+e*0.8,c.z+Math.cos(A.root.rotation.y+e*e*TAU*2.5)*r);A.root.rotation.y+=0.12*e;V.sway.rotation.x=-1.2},ease.lin);
  sfx.whoosh(0.5);await fateFlyOff(V,V.root.position.clone().sub(c).setY(0).normalize(),{speed:8,up:4,d:1})},0.7);
addFin('3x2','The Long Sermon',async(A,V)=>{const b=holdP(A,P2.book(),-Math.PI/2);await armTo(A,'R',-1.4,-0.3,0.3);await armTo(A,'L',-1.4,0.3,0.3);
  for(const t of ['Blah blah…','…and furthermore…','…in conclusion…']){fxText(t,headPos(A,0.4),{size:0.5,color:'#fff',life:0.8});sfx.creak();await wait(0.5)}
  await fateSleep(V)});
addFin('3x2','Cork Pop',async(A,V,{dir})=>{fxText('shake shake',headPos(A,0.5),{size:0.5,color:'#fff'});await shake(A,0.05,0.8,50);
  const cork=M_(new THREE.CylinderGeometry(0.05,0.04,0.08,10),MAT.sack);const s=headPos(A,0.4);sfx.pop();sfx.boom();fxSpark(s,{n:20,color:0xffffff,speed:2});fxText('POP!',s.clone().add(V3(0,0.3,0)),{size:0.8});
  await throwThing(cork,s,facePt(V,A,-0.05,0.04),0.25,0.3,15);toss(cork,{v:dir.clone().multiplyScalar(-0.9).add(V3(-dir.z*0.7,2,dir.x*0.7)),w:V3(9,3,6),bounce:0.5,mass:0.04,sound:()=>sfx.tap()});sfx.bonk();fxText('BOINK!',headPos(V,0.3));await fateFlyOff(V,dir,{speed:5,up:6,d:1.3})});
addFin('3x3','Mirror Mime',async(A,V)=>{fxText('copycat!',between(A,V,0.5).setY(1.4),{size:0.6,color:'#fff'});
  for(const [r,l] of [[-2.8,0],[0,-2.8],[-1.5,-1.5]]){await all(armTo(A,'R',r,undefined,0.3),armTo(A,'L',l,undefined,0.3),armTo(V,'R',r,undefined,0.3),armTo(V,'L',l,undefined,0.3));sfx.tap();await wait(0.2)}
  await all(armTo(A,'R',0,undefined,0.2),armTo(A,'L',0,undefined,0.2));await armTo(V,'R',-2.9,undefined,0.2);fxText('BONK!',headPos(V,0.3));sfx.bonk();await armTo(V,'R',-3.3,undefined,0.1);
  fxText('oops…',headPos(V,0.5),{size:0.5,color:'#fff'});fxStars(V,1.2);await fateCollapse(V)});
addFin('3x3','Hat Trick',async(A,V)=>{const m=V.head.children.find(x=>x.geometry===GEO.bMitre);if(!m)return fatePop(V);const big=new THREE.Mesh(m.geometry,m.material);const w=m.getWorldPosition(V3());big.position.copy(w);prop(big);m.visible=false;
  await armTo(A,'R',-2.4,undefined,0.2);fxText('Abraca…',headPos(A,0.4),{size:0.5,color:'#fff'});await tw(0.4,e=>{big.position.y=w.y+e*0.8;big.scale.setScalar(1+e*3.6)},ease.out);sfx.whistle(0.4);
  await tw(0.3,e=>{big.position.y=lerp(w.y+0.8,0.09,e);V.sway.scale.setScalar(1-0.35*e)},ease.in);V.root.visible=false;sfx.thud();fxText('…DABRA!',headPos(A,0.4),{size:0.7});sfx.magic();await wait(0.4);
  fxSpark(big.position.clone().setY(0.4),{n:30});await tw(0.4,e=>{big.position.y=0.09+e*0.8;big.scale.setScalar(4.6-e*3.6)});big.visible=false;fxText('empty!',V.root.position.clone().setY(0.5),{size:0.6,color:'#fff'});await wait(0.4)},1.1);
addFin('3x4','The Leaning Tower',async(A,V)=>{holdP(A,PROPS.crook(A.white?MAT.w:MAT.b),Math.PI);const ang=[0.12,0.24,0.38];await armTo(A,'R',-1.95,undefined,0.2);
  for(let i=0;i<3;i++){await all(armTo(A,'R',-1.95,undefined,0.2),stepIn(A,V,0.92-[0,0.06,0.15][i],0.2,0.04));await armTo(A,'R',-1.62,undefined,0.12,ease.in);sfx.tap();sfx.creak();await tilt(V,-ang[i],0,0.4,ease.bounce);fxText(['tip','tip…','TIP!'][i],headPos(V,0.3),{size:0.4+i*0.15,color:'#fff'})}
  await wait(0.3);setExpr(V,'shock');await fallBack(V,0.5,ease.in);await fateCrumble(V)},1.1);
addFin('3x4','Stained Glass',async(A,V)=>{const cr=holdP(A,PROPS.crook(A.white?MAT.w:MAT.b),Math.PI);await armTo(A,'R',-1.6,undefined,0.25);sfx.magic();
  const cols=[0xff4060,0xffd23a,0x40c8ff,0x60e080,0xb070ff];for(const c of cols){fxSpark(headPos(V,-0.3),{n:8,color:c,speed:1.5});await wait(0.08)}
  const glass=cols.map(c=>new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:0.7,roughness:0.05}));let i=0;const keep=[];V.root.traverse(o=>{if(o.isMesh&&!o.material.transparent){keep.push([o,o.material]);o.material=glass[i++%glass.length]}});
  fxText('shiny!',headPos(V,0.4),{size:0.6,color:'#fff'});await wait(0.8);sfx.crash();glass.forEach(m=>m.side=THREE.DoubleSide);breakUp(V,{mats:glass,speed:1.5,up:1.8});fxBits(V.root.position.clone().setY(0.4),{n:20,mats:glass,shape:'flat',speed:2,up:3,size:1.1,life:3});keep.forEach(([o,m])=>o.material=m);await wait(1.5)},1.2);
addFin('3x5','Butterfly Net',async(A,V)=>{const n=holdP(A,P2.net(),Math.PI);await armTo(A,'R',-2.9,undefined,0.3,ease.back);await armTo(A,'R',-2.15,undefined,0.2,ease.in);setExpr(V,'shock');sfx.whoosh(0.3);fxText('GOTCHA!',headPos(V,0.5),{color:'#7fffd0'});
  // she shrinks into the net as it comes down
  const p0=V.root.position.clone(),ride=e=>{n.updateWorldMatrix(true,false);V.root.position.lerpVectors(p0,n.localToWorld(V3(0,0.9,-0.04)),e)};V.cut=V.sink=true;
  await all(armTo(A,'R',-1.5,undefined,0.4,ease.in),tw(0.4,e=>{V.root.scale.setScalar(1-0.68*e);ride(e)},ease.in));sfx.thud();await wait(0.15);
  tw(1.6,()=>{ride(1);V.sway.rotation.z=Math.sin(ANIM.t*22)*0.25},ease.lin);await armTo(A,'R',-2.2,undefined,0.35);fxText('flutter flutter',headPos(A,0.6),{size:0.5,color:'#fff'});for(let i=0;i<5;i++){n.position.x=0.02;await wait(0.08);n.position.x=-0.02;await wait(0.08)}},1.15);
addFin('3x5','Sleepwalker',async(A,V,{dir})=>{const p=holdP(A,P2.pendulum(),Math.PI);await armTo(A,'R',-1.5,undefined,0.2);fxText('you are getting sleepy…',headPos(A,0.5),{size:0.5,color:'#fff',life:1.4});
  await tw(1.5,e=>A.armR.rotation.z=-0.18+Math.sin(e*TAU*3)*0.5,ease.lin);setExpr(V,'dizzy');sfx.creak();const away=V.root.position.clone().addScaledVector(dir,5);await faceTo(V,away,0.3);const step=dir.clone().multiplyScalar(0.36);
  for(let i=0;i<14&&!offStage(V);i++){if(i%2===0)fxText('z',headPos(V,0.3),{size:0.4,color:'#b8d8ff'});await hop(V,V.root.position.clone().add(step),0.26,0.04)}V.root.visible=false;await wait(0.3)});
// ================= ROOK =================
addFin('4x1','Drawbridge',async(A,V)=>{const pl=prop(P2.plank(0.3,1.1),A.sway);A.props.push(pl);const py=0.6,pz=0.27,d0=A.root.position.distanceTo(V.root.position)-pz,end=Math.atan((py-0.1)/d0);pl.position.set(0,py,pz);pl.rotation.x=-Math.PI/2;sfx.creak();fxText('creeeak…',headPos(A,0.3),{size:0.5,color:'#fff'});
  await tw(0.2,e=>pl.scale.setScalar(Math.max(0.01,e)),ease.out);setExpr(V,'shock');
  // the pawn is pushed down exactly as far as the bridge has come
  await tw(0.7,e=>{const a=lerp(-Math.PI/2,end,e*e);pl.rotation.x=a;const near=d0-0.14;press(V,a<-1.4?9:Math.min(py-Math.tan(a)*near,py-Math.tan(a)*(d0+0.14))-0.05)},ease.in);sfx.squash();CAM.shake=0.6;fxText('SLAM!',headPos(V,0.6));fxPuff(V.root.position.clone().setY(0.05),{n:10});
  await wait(0.4);await tw(0.5,e=>pl.rotation.x=lerp(end,-Math.PI/2,e));await fateFlat(V,{already:true,hold:0.2})},1);
addFin('4x1','Plunger Arrows',async(A,V,{dir})=>{for(let i=0;i<5;i++){const pa=P2.plunger();const s=ahead(A,0.36,0.62+i*0.03);const t=bodyPt(V,A,0.24+i*0.09,0.17-Math.max(0,0.3-i*0.09)*0.05).add(V3(-dir.z,0,dir.x).multiplyScalar((i%2?1:-1)*0.035));sfx.boing();
    pa.position.copy(s);prop(pa);pa.lookAt(t);await tw(0.15,e=>pa.position.lerpVectors(s,t,e),ease.lin);sfx.pop();V.sway.attach(pa);setExpr(V,'shock')}
  fxText('THWUP THWUP!',headPos(V,0.4),{size:0.7});await shake(V,0.05,0.5);await fallBack(V,0.5,ease.bounce,0.15);await wait(0.4);await fateShrinkAway(V)},1.4);
addFin('4x2','Portcullis Cage',async(A,V)=>{const cg=prop(P2.cage());const vp=V.root.position.clone();cg.position.set(vp.x,6,vp.z);sfx.whistle(0.5);await tw(0.5,e=>cg.position.y=6*(1-e),ease.in);
  sfx.clang();CAM.shake=0.5;fxText('CLANG!',vp.clone().setY(1.5));setExpr(V,'sad');fxText('neigh…',headPos(V,0.3),{size:0.5,color:'#fff'});await wait(0.7);
  sfx.slide(true);V.busy=true;await tw(1,e=>{cg.position.y=e*e*6;V.root.position.y=e*e*6},ease.in);V.root.visible=false});
addFin('4x2','Moat Splash',async(A,V)=>{const w=new THREE.Mesh(new THREE.CircleGeometry(0.45,24).rotateX(-Math.PI/2),P2.water());w.position.copy(V.root.position).setY(0.016);w.scale.setScalar(0.01);prop(w);sfx.creak();V.sink=true;
  fxText('MOAT!',headPos(A,0.3),{size:0.6});await tw(0.4,e=>w.scale.setScalar(Math.max(0.01,e)),ease.back);setExpr(V,'shock');await wait(0.4);sfx.splat(1);fxBits(V.root.position.clone().setY(0.1),{n:24,mat:P2.water(),shape:'ball',speed:1.4,up:3});
  fxText('SPLASH!',headPos(V,0.3),{color:'#7fd0ff'});await tw(0.6,e=>V.root.position.y=-1.6*e,ease.in);V.root.visible=false;fxText('blub blub',V.root.position.clone().setY(0.4),{size:0.5,color:'#bfe8ff'});await wait(0.5)});
addFin('4x3','Strike!',async(A,V,{dir})=>{const b=P2.bowling();const s=A.root.position.clone().addScaledVector(dir,0.4).setY(0.165),hit=V.root.position.clone().addScaledVector(dir,-0.31).setY(0.165),off=hit.clone().addScaledVector(dir,7),ax=V3(dir.z,0,-dir.x);b.position.copy(s);prop(b);sfx.creak();await tw(0.2,e=>b.scale.setScalar(Math.max(0.01,e)),ease.back);await wait(0.15);
  let last=0;const to=(p,q)=>e=>{b.position.lerpVectors(p,q,e);const d=b.position.distanceTo(s);b.rotateOnWorldAxis(ax,(d-last)/0.16);last=d};sfx.rumble(0.7);await tw(0.7,to(s,hit),ease.in);sfx.crash();fxText('STRIKE!',headPos(V,0.4),{color:'#7fffd0'});tw(1.6,to(hit,off),ease.lin);
  await fateFlyOff(V,dir,{speed:3,up:7,d:1.4,spin:V3(10,0,14)})},1.6);
addFin('4x3','Custard Slide',async(A,V,{dir})=>{fxText('glug glug',headPos(A,0.4),{size:0.5,color:'#fff'});const cu=new THREE.MeshStandardMaterial({color:0xffe070,roughness:0.2});
  for(let i=0;i<6;i++){fxBits(headPos(A,0.05),{n:3,mat:cu,shape:'ball',speed:1.2,up:1,dir,dirK:1.5});await wait(0.08)}
  const pud=prop(new THREE.Mesh(new THREE.CircleGeometry(0.5,24).rotateX(-Math.PI/2),cu));pud.position.copy(V.root.position).setY(0.014);await tw(0.3,e=>pud.scale.setScalar(Math.max(0.01,e)));
  sfx.slip();fxText('WHEEE!',headPos(V,0.3),{color:'#ffe070'});await fateSlideOff(V,dir,{d:1.1,spin:0.25})});
addFin('4x4','Tower Sumo',async(A,V,{dir})=>{fxText('HAKKEYOI!',between(A,V,0.5).setY(1.5),{size:0.8});await stepIn(A,V,0.6,0.2,0.08);for(let i=0;i<2;i++){await all(tilt(A,0,0.22,0.25),tilt(V,0,-0.22,0.25));sfx.thud();await all(tilt(A,0,-0.22,0.25),tilt(V,0,0.22,0.25));sfx.thud()}
  await all(tilt(A,0,0,0.2),tilt(V,0,0,0.2));await stepIn(A,V,touch(A,V)-0.02,0.12,0.02);sfx.clunk();CAM.shake=0.3;await tw(0.4,e=>{const w=Math.sin(e*TAU*3)*0.05;A.sway.rotation.z=w;V.sway.rotation.z=-w});const a0=A.root.position.clone(),v0=V.root.position.clone();sfx.rumble(1);setExpr(V,'shock');
  await tw(1,e=>{const x=e*5;V.root.position.copy(v0).addScaledVector(dir,x);A.root.position.copy(a0).addScaledVector(dir,Math.min(x,0.7));A.sway.rotation.x=0.14*Math.min(1,x*3);V.sway.rotation.x=-0.14*Math.min(1,x*3)},ease.in);V.root.visible=false;tilt(A,0,0,0.2);fxText('OUT!',v0.clone().setY(1),{size:1});await hop(A,a0,0.4,0.1)},0.75);
addFin('4x4','Stacked',async(A,V)=>{const p0=A.root.position.clone();frameUp(A,V,V.h+A.h+0.25);sfx.boing();await tw(0.5,e=>{A.root.position.lerpVectors(p0,V.root.position,e);A.root.position.y=V.h*Math.min(1,e*1.6)+Math.sin(e*Math.PI)*0.6},ease.lin);setExpr(V,'shock');
  for(let i=0;i<3;i++){sfx.squash();const s0=V.sway.scale.y,x0=V.sway.scale.x;await all(tw(0.2,e=>{V.sway.scale.set(x0+0.18*e,lerp(s0,s0-0.31,e),x0+0.18*e);A.root.position.y=V.h*V.sway.scale.y},ease.out),scaleTo(A,1.1,0.85,0.1));fxText(['SQUISH','SQUASH','SQUOOSH'][i],headPos(A,0.4),{size:0.6});await scaleTo(A,1,1,0.15);if(i<2){const y=A.root.position.y;await hop(A,V.root.position.clone().setY(y),0.22,0.3)}}
  frameUp(A,V,0,p0);await hop(A,p0,0.4,0.4);await fateFlat(V,{already:true,hold:0.2})},1);
addFin('4x5','Fireworks',async(A,V)=>{const c=await rookCannon(A);c.rotation.x=-0.8;await wait(0.2);sfx.boom();fxSpark(c.localToWorld(V3(0,0,0.34)),{n:20,color:0xffa040});
  for(let i=0;i<3;i++){const s=c.localToWorld(V3(0,0,0.34)),t=headPos(V,0.6+i*0.3);fxSpark(t,{n:20,color:[0xff60a0,0x60e0ff,0xffe24a][i],speed:2});sfx.pop();await wait(0.15)}
  fxText('OOOH!',headPos(V,0.6),{size:0.7,color:'#fff'});await fateRocket(V,{word:'AAAAH!'})},1.5);
addFin('4x5','The Catapult',async(A,V,{dir})=>{const sp=P2.spoon();const vp=V.root.position.clone(),H=0.24;sp.position.copy(vp).setY(H).addScaledVector(dir,-0.95);sp.rotation.set(0,Math.atan2(dir.x,dir.z),0,'YXZ');const block=M_(new THREE.CylinderGeometry(0.1,0.13,H,14),MAT.wood);block.position.copy(sp.position).setY(H/2-0.02);const foot=M_(new THREE.CylinderGeometry(0.08,0.1,H-0.14,14),MAT.wood);foot.position.copy(vp).setY((H-0.14)/2);
  sfx.creak();setExpr(V,'shock');const p0=V.root.position.clone();await tw(0.25,e=>V.root.position.y=0.55*e,ease.out);for(const o of [sp,block,foot]){prop(o);tw(0.2,e=>o.scale.setScalar(Math.max(0.01,e)),ease.back)}await wait(0.22);await tw(0.15,e=>V.root.position.y=lerp(0.55,H+0.04,e),ease.in);sfx.clunk();
  fxText('3… 2… 1…',headPos(A,0.4),{size:0.6,color:'#fff'});await wait(0.8);sfx.boing();
  await all(tw(0.36,e=>sp.rotation.x=-e*1.25,ease.io),fateFlyOff(V,dir,{speed:3.5,up:8.5,d:1.5,spin:V3(12,0,0)}))},1.35);
// ================= QUEEN =================
addFin('5x1','Magic Bubble',async(A,V)=>{await wandZap(A,headPos(V,-0.2),0xbfe8ff);const b=prop(P2.bubble(0.45));b.position.copy(V.root.position).setY(0.4);b.scale.setScalar(0.01);sfx.bloop(1);await tw(0.4,e=>b.scale.setScalar(Math.max(0.01,e)),ease.elastic);
  const p0=V.root.position.clone();setExpr(V,'shock');await tw(1.5,e=>{V.root.position.set(p0.x+Math.sin(e*7)*0.2,e*e*3.6,p0.z);b.position.copy(V.root.position).add(V3(0,0.35,0))},ease.lin);
  sfx.pop();fxConfetti(b.position.clone(),30);fxText('POP!',b.position,{color:'#bfe8ff'});b.visible=false;await fateDrop(V)});
addFin('5x1','Shrink and Flick',async(A,V,{dir})=>{await wandZap(A,headPos(V,-0.2),0xd0b0ff);sfx.bloop(0.3);await tw(0.4,e=>V.root.scale.setScalar(1-e*0.8),ease.elastic);fxText('tiny!',headPos(V,0.1),{size:0.4,color:'#d0b0ff'});armTo(A,'R',-0.3,undefined,0.3);
  // she lifts it to the tip of her finger and flicks it away
  const p0=V.root.position.clone(),p1=ahead(A,0.4,0.62).addScaledVector(V3(Math.cos(A.root.rotation.y),0,-Math.sin(A.root.rotation.y)),0.1);await all(tw(0.6,e=>{V.root.position.lerpVectors(p0,p1,e);V.root.position.y+=Math.sin(e*Math.PI)*0.2;fxSpark(V.root.position,{n:1,color:0xd0b0ff,size:0.18,speed:0.3})},ease.io),armTo(A,'L',-0.75,0.05,0.5));await wait(0.15);
  await armTo(A,'L',-1.35,0.05,0.06);sfx.clack(2);fxText('FLICK!',headPos(V,0.3),{size:0.6});armTo(A,'L',-1.8,undefined,0.1);await fateFlyOff(V,dir,{speed:6,up:4,d:1.1})},1.2);
addFin('5x2','Rocking Horse',async(A,V,{dir})=>{await wandZap(A,headPos(V,-0.2),0xffd090);sfx.poof();fxPuff(V.root.position.clone().setY(0.3),{n:14,size:0.6});const rk=prop(P2.rockers(),V.sway);V.props.push(rk);const lift=0.075;rk.position.y=-lift;V.root.position.y=lift;
  fxText('wooden!',headPos(V,0.4),{size:0.6,color:'#ffd090'});const p0=V.root.position.clone();sfx.creak();const y0=V.root.rotation.y;
  // rocks on its rails around the centre of their curve, then trots off
  const rock=e=>tumble(V,Math.sin(e*TAU*1.5)*0.3,0.63-lift);await tw(0.9,rock,ease.lin);await tw(0.35,e=>{V.root.rotation.y=y0+Math.PI*e;V.root.position.y=lift+Math.sin(e*Math.PI)*0.2},ease.io);
  await tw(1.5,e=>{rock(e*1.6);V.root.position.copy(p0).addScaledVector(dir,e*e*5.5)},ease.lin);V.root.visible=false},1.2);
addFin('5x2','Unicorn Glitter',async(A,V)=>{await wandZap(A,headPos(V,-0.2),0xff9ad8);const h=prop(P2.horn(),V.head);V.props.push(h);h.position.set(0,0.55,0.1);h.rotation.x=0.5;sfx.magic();
  fxText('SPARKLE!',headPos(V,0.5),{size:0.8,color:'#ff9ad8'});for(let i=0;i<5;i++){fxSpark(headPos(V,0),{n:6,color:[0xff4060,0xffd23a,0x40c8ff,0x60e080,0xb070ff][i],speed:1.5});await wait(0.1)}
  setExpr(V,'happy');const p0=V.root.position.clone();await tw(1.4,e=>{V.root.position.y=e*e*6;V.sway.rotation.x=-0.5*e;fxSpark(V.root.position.clone(),{n:1,color:[0xff4060,0xffd23a,0x40c8ff][Math.floor(e*30)%3],size:0.3,speed:0.2,life:1})},ease.in);V.root.visible=false},1.3);
addFin('5x3','Magic Mirror',async(A,V,{dir})=>{const m=holdP(A,P2.mirror(),Math.PI*0.5);await armTo(A,'R',-1.6,undefined,0.3);fxText('Mirror, mirror…',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.4);
  setExpr(V,'shock');fxText('AAAH!',headPos(V,0.4),{size:1});sfx.slide(true);await tw(0.3,e=>V.root.position.y=Math.sin(e*Math.PI)*0.6,ease.lin);await wait(0.45);await fateRunOff(V,dir,{word:'not my good side!'})});
addFin('5x3','Ice Queen',async(A,V)=>{await wandZap(A,headPos(V,-0.2),0x9fe8ff);await fateFreeze(V)});
addFin('5x4','Light as a Feather',async(A,V,{dir})=>{await wandZap(A,headPos(V,-0.1),0xffffff);fxText('floaty!',headPos(V,0.4),{size:0.6,color:'#fff'});const p0=V.root.position.clone();
  await tw(0.6,e=>V.root.position.y=e*0.5,ease.out);await armTo(A,'L',-1.5,undefined,0.2);fxText('phoo!',headPos(A,0.2),{size:0.5,color:'#fff'});sfx.wind(1.6);fxPuff(headPos(A,0).addScaledVector(dir,0.3),{n:6,speed:1.5,size:0.3});
  await tw(1.8,e=>{V.root.position.set(p0.x+dir.x*e*5,0.5+e*2+Math.sin(e*10)*0.15,p0.z+dir.z*e*5);V.sway.rotation.z=Math.sin(e*8)*0.5},ease.in);V.root.visible=false});
addFin('5x4','House of Cards',async(A,V)=>{await wandZap(A,headPos(V,-0.1),0xff6080);sfx.poof();fxPuff(V.root.position.clone().setY(0.5),{n:12,size:0.6});V.root.visible=false;const vp=V.root.position.clone();const cards=[],yaw=A.root.rotation.y+Math.PI/2;
  // a real card house: leaning pairs with a flat card on each pair; H = how tall a leaning pair is
  const T=0.38,H=0.28*Math.cos(T),D=0.14*Math.sin(T)+0.004,ax=V3(Math.cos(yaw),0,-Math.sin(yaw));const add=(x,y,lean,i)=>{const c=P2.card(i);c.rotation.set(lean===null?0:Math.PI/2,yaw+Math.PI/2,lean||0,'YXZ');if(lean!==null){c.rotation.set(Math.PI/2+lean,yaw+Math.PI/2,0,'YXZ')}c.position.copy(vp).addScaledVector(ax,x).setY(y);cards.push(prop(c))};
  let i=0;for(const [y,xs] of [[0,[-0.24,0,0.24]],[H+0.012,[-0.12,0.12]],[2*(H+0.012),[0]]]){for(const x of xs){add(x-D,y+H/2,T,i++);add(x+D,y+H/2,-T,i++)}for(const x of xs.slice(1))add((x+xs[0])/2+(xs.length>2?(x>0.1?0.12:0):0),y+H+0.005,null,i++)}
  fxText('hmm…',vp.clone().setY(1.25),{size:0.5,color:'#fff'});await wait(0.7);await armTo(A,'L',-1.5,undefined,0.2);fxText('phoo.',headPos(A,0.2),{size:0.5,color:'#fff'});sfx.flutter();const dir=dirAV(A,V);
  await all(wait(1.6),...cards.map(async(c,i)=>{const h=c.position.y;await wait(0.12*(1-Math.min(1,h)));toss(c,{v:dir.clone().multiplyScalar(0.7+h*1.6+Math.random()*0.5).add(V3((Math.random()-0.5)*0.9,0.5*h,(Math.random()-0.5)*0.9)),w:V3((Math.random()-0.5)*6,(Math.random()-0.5)*6,(Math.random()-0.5)*6),grav:7,drag:0.35,bounce:0.05,mass:0.02,sound:v=>v>1&&sfx.tap()})}));await wait(0.3)});
addFin('5x5','Royal Curtsy',async(A,V,{dir})=>{fxText('Your Majesty.',headPos(A,0.4),{size:0.5,color:'#fff'});await tilt(A,0.4,0,0.5);await tilt(A,0,0,0.4);
  fxText('No, YOUR Majesty!',headPos(V,0.4),{size:0.5,color:'#fff'});await tilt(V,0.55,0,0.4);stepIn(A,V,1.75,0.5,0.08);await tilt(V,0.85,0,0.4);setExpr(V,'shock');fxText('whoa-oa!',headPos(V,0.3),{size:0.6});await tilt(V,lie(V),0,0.35,ease.in);sfx.thud();CAM.shake=0.3;
  await fateLogRoll(V,{d:1.3})},1.3);
addFin('5x5','Wand Duel',async(A,V)=>{hold(V,PROPS.wand(),'R',Math.PI);hold(A,PROPS.wand(),'R',Math.PI);await all(armTo(A,'R',-1.5,undefined,0.3),armTo(V,'R',-1.5,undefined,0.3));sfx.zap();
  const ball=prop(new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffe080,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})));ball.scale.setScalar(0.6);
  const a=headPos(A,-0.25),b=headPos(V,-0.25);fxText('DUEL!',between(A,V,0.5).setY(1.5),{size:0.8});sfx.drill();
  await tw(1.8,e=>{const k=0.5+Math.sin(e*12)*0.15*(1-e)+e*e*0.5;ball.position.lerpVectors(a,b,k);fxSpark(ball.position,{n:1,color:0xffe080,size:0.2,speed:1,life:0.4})},ease.lin);
  ball.visible=false;sfx.boom();fxText('KAZAM!',headPos(V,0.3),{size:1});await fatePop(V)});
// ================= KING =================
addFin('6x1','Arise, Sir Pawn',async(A,V)=>{holdP(A,PROPS.scepter(A.white?MAT.w:MAT.b),Math.PI);fxText('I dub thee…',headPos(A,0.4),{size:0.5,color:'#fff'});
  for(const z of [-0.12,0.48]){await armTo(A,'R',-1.95,z,0.25);await armTo(A,'R',-1.27,z,0.2,ease.in);sfx.tap();await wait(0.15);await armTo(A,'R',-1.95,z,0.15)}fxText('…SIR PAWN!',headPos(A,0.4),{size:0.6});sfx.fanfare(0.6);setExpr(V,'happy');await armTo(A,'R',-2.6,undefined,0.2);
  fxText('♥',headPos(V,0.3),{size:0.6,color:'#ff6080'});await scaleTo(V,1.3,1.3,0.4,ease.elastic);fxText('so proud!',headPos(V,0.5),{size:0.5,color:'#fff'});await fateRafters(V,{expr:'happy'})},0.76);
addFin('6x1','Royal Sneeze',async(A,V)=>{fxText('ah… AH…',headPos(A,0.4),{size:0.6,color:'#fff'});await tilt(A,-0.3,0,0.4);sfx.sneeze();await tilt(A,0.3,0,0.1);fxText('CHOO!',headPos(A,0.2),{size:0.8,color:'#9fe8ff'});
  const parts=A.head.children.filter(m=>m.geometry===GEO.kCrown);const cg=new THREE.Group();const hw=parts[0].getWorldPosition(V3());cg.position.copy(hw);prop(cg);
  for(const m of parts){const c=new THREE.Mesh(m.geometry,m.material);c.rotation.y=A.root.rotation.y;cg.add(c);m.visible=false}
  // up in the air, growing, then straight down over the pawn
  const t=V.root.position.clone().setY(V.h+0.35);tilt(A,0,0,0.3);await tw(0.42,e=>{cg.position.lerpVectors(hw,t,e);cg.position.y+=Math.sin(e*Math.PI)*0.5;cg.scale.setScalar(1+e*3)},ease.lin);await tw(0.16,e=>{cg.position.y=lerp(t.y,0.05,e);V.sway.scale.setScalar(1-0.25*e)},ease.in);
  sfx.clang();V.root.visible=false;CAM.shake=0.4;fxText('CLONK!',t.clone().setY(0.9));await wait(0.5);const b=t.clone().setY(0.05);await tw(0.5,e=>{cg.position.lerpVectors(b,hw,e);cg.position.y=lerp(0.05,hw.y,Math.min(1,e*1.5))+Math.sin(e*Math.PI)*0.7;cg.scale.setScalar(4-e*3)},ease.lin);
  cg.visible=false;parts.forEach(m=>m.visible=true);fxText('…pawn?',t.clone().setY(0.5),{size:0.5,color:'#fff'});await wait(0.3)});
addFin('6x2','Royal Decree',async(A,V,{dir})=>{const yaw=Math.atan2(dir.x,dir.z),r=0.055,sc=P2.scroll();const s=ahead(A,0.4).setY(r);sc.position.copy(s);sc.rotation.set(0,yaw,0,'YXZ');prop(sc);fxText('HEAR YE!',headPos(A,0.4),{size:0.7});sfx.fanfare(0.5);await tw(0.2,e=>sc.scale.setScalar(Math.max(0.01,e)),ease.back);await wait(0.5);
  const paper=new THREE.Mesh(new THREE.PlaneGeometry(0.4,1).rotateX(-Math.PI/2).translate(0,0,0.5),MAT.cream);paper.position.copy(s).setY(0.012);paper.rotation.y=yaw;paper.scale.z=0.01;prop(paper);
  // the paper rolls out, catches the knight's feet and carries it off the stage
  const far=s.clone().addScaledVector(dir,7);sfx.rumble(1.4);let got=0;const v0=V.root.position.clone(),D=v0.distanceTo(s.clone().setY(0))-0.24;
  await tw(1.7,e=>{sc.position.lerpVectors(s,far,e);const d=e*7;paper.scale.z=Math.max(0.01,d);sc.rotation.x=d/r;if(d>D){if(!got){got=1;setExpr(V,'shock');sfx.whoosh(0.3);fxText('WHOA!',headPos(V,0.3),{size:0.7})}V.root.position.copy(v0).addScaledVector(dir,d-D);const k=Math.min(1,(d-D)/0.6);V.sway.rotation.x=lerp(0,-1.25,k)}},ease.in);
  V.root.visible=false},1.1);
addFin('6x2','Horse Whisperer',async(A,V)=>{await hop(A,ahead(A,0.3),0.3,0.1);fxText('psst… good horsey…',headPos(A,0.4),{size:0.45,color:'#fff',life:1.4});await wait(0.6);
  setExpr(V,'happy');fxText('♥',headPos(V,0.3),{size:0.7,color:'#ff6080'});await wait(0.3);fxText('♥',headPos(V,0.5),{size:0.5,color:'#ff6080'});sfx.neigh();await fateSleep(V)},1.1);
addFin('6x3','Pillow Fight',async(A,V)=>{holdP(A,P2.pillow(),Math.PI);await armTo(A,'R',-2.3,undefined,0.2);for(let i=0;i<3;i++){await swing(A,'R',0.3,-1.62);sfx.whoosh(0.15);fxText(['WHUMP!','FWUMP!','FLOOMP!'][i],headPos(V,0.3),{size:0.7,color:'#fff'});fxBits(headPos(V,0),{n:8,mat:MAT.ivory,shape:'flat',speed:1.2,up:2,grav:1.2,life:2.5});setExpr(V,'dizzy');tilt(V,-0.2,0,0.08,ease.out).then(()=>tilt(V,0,0,0.2));await wait(0.1)}
  armTo(A,'R',-0.5,undefined,0.3);await wait(0.5);await fateSleep(V)},0.86);
addFin('6x3','Royal Trampoline',async(A,V)=>{const tr=P2.tramp();const vp=V.root.position.clone(),H=0.14;tr.position.copy(vp);tr.scale.set(1.9,1,1.9);const p0=A.root.position.clone();stepIn(A,V,1.35,0.2,0.1);await tw(0.2,e=>V.root.position.y=0.35*e,ease.out);prop(tr);await tw(0.15,e=>V.root.position.y=lerp(0.35,H,e),ease.in);sfx.boing();fxText('BOING?',headPos(V,0.4),{size:0.6,color:'#fff'});await wait(0.25);
  // the king lands beside the bishop and the bishop goes up
  const s=A.root.position.clone(),land=atGap(A,V,0.53).setY(H);frameUp(A,V,2.2,p0);await tw(0.5,e=>{A.root.position.lerpVectors(s,land,e);A.root.position.y+=Math.sin(e*Math.PI)*0.9},ease.lin);sfx.thud();fxText('BOINNNG!',headPos(V,0.6),{size:1});tr.scale.y=0.7;tw(0.3,e=>tr.scale.y=0.7+0.3*e,ease.elastic);
  await all(hop(A,atGap(A,V,1.4),0.5,0.5),(async()=>{setExpr(V,'shock');await tw(1.1,e=>{V.root.position.y=H+e*7;tumble(V,e*10)},ease.in);V.root.visible=false})())},1.35);
addFin('6x4','Field Goal',async(A,V,{dir})=>{const gp=P2.posts();const vp=V.root.position.clone();let L=3.4;const at=()=>vp.clone().addScaledVector(dir,L);while(L>1.8&&(Math.abs(at().x)>4.2||Math.abs(at().z)>4.2))L-=0.1;const far=at().setY(0);gp.position.copy(far);gp.rotation.y=Math.atan2(dir.x,dir.z);prop(gp);
  await teeUp(V);fxText('Ready…',headPos(A,0.3),{size:0.5,color:'#fff'});await stepIn(A,V,1.3,0.35,0.1);await wait(0.1);await all(stepIn(A,V,0.33,0.26,0.1),(async()=>{await wait(0.12);await tilt(A,-0.32,0,0.14,ease.out)})());
  sfx.kick();fxText('KICK!',headPos(V,-0.1));CAM.shake=0.4;camAction(A.root.position,far,{top:1.9,k:3.5});all(tilt(A,0,0,0.3,ease.bounce),stepIn(A,V,0.6,0.3,0.05));const p0=V.root.position.clone(),r0=V.sway.rotation.x,p1=far.clone().addScaledVector(dir,1.5),K=L/(L+1.5);
  await tw(1.1,e=>{V.root.position.lerpVectors(p0,p1,e);const c=e/K;V.root.position.y=Math.max(0,1.35*c+1.1*Math.sin(Math.min(1,c)*Math.PI)-(c>1?(c-1)*1.5:0));tumble(V,lerp(r0,-TAU*2,e),V.h*0.5*Math.min(1,e*4))},ease.lin);ragStart(V,{v:dir.clone().multiplyScalar(4).add(V3(0,-1.5,0)),w:V3(-dir.z*6,1,dir.x*6)});sfx.cheer();fxText('GOAL!',far.clone().setY(1.6),{size:1.2,color:'#7fffd0'});fxConfetti(far.clone().setY(1.2),30);await wait(0.6)},0.95);
addFin('6x4','Royal Seal',async(A,V)=>{const st=P2.stamp();const vp=V.root.position.clone();st.position.set(vp.x,5,vp.z);st.scale.setScalar(1.8);prop(st);fxText('APPROVED!',headPos(A,0.4),{size:0.6});
  await armTo(A,'R',-2.8,undefined,0.2);sfx.whistle(0.4);await all(armTo(A,'R',-1.2,undefined,0.4,ease.in),tw(0.4,e=>{st.position.y=5-4.94*e;press(V,st.position.y)},ease.in));sfx.squash();CAM.shake=0.7;fxText('STAMP!',vp.clone().setY(1.2),{size:1.1,color:'#ff6040'});
  await wait(0.3);const seal=M_(new THREE.CylinderGeometry(0.4,0.4,0.04,28),MAT.red);seal.position.copy(vp).setY(0.03);prop(seal);V.root.visible=false;await tw(0.4,e=>st.position.y=0.06+e*5,ease.in);st.visible=false;
  // the sealed rook rolls away like a coin
  await wait(0.3);const dir=dirAV(A,V),yaw=Math.atan2(dir.x,dir.z);seal.rotation.set(0,yaw,0,'YZX');await tw(0.3,e=>{seal.rotation.z=e*Math.PI/2;seal.position.y=0.03+0.4*Math.sin(e*Math.PI/2)},ease.io);await tw(1.2,e=>{seal.position.copy(vp).addScaledVector(dir,e*5).setY(0.41);seal.rotation.set(0,yaw,Math.PI/2);seal.rotateY(e*5/0.4)},ease.in);seal.visible=false});
addFin('6x5','Royal Waltz',async(A,V,{dir})=>{fxText('May I have this dance?',headPos(A,0.4),{size:0.45,color:'#fff',life:1.3});sfx.jig();await all(tilt(A,0.25,0,0.3),wait(0.3));await tilt(A,0,0,0.25);await stepIn(A,V,0.68,0.25,0.05);
  await all(armTo(A,'R',-1.35,-0.1,0.25),armTo(A,'L',-1.35,0.1,0.25),armTo(V,'R',-1.45,-0.1,0.25),armTo(V,'L',-1.45,0.1,0.25));
  const c=between(A,V,0.5);const a0=Math.atan2(A.root.position.x-c.x,A.root.position.z-c.z);const r=A.root.position.distanceTo(c);
  await tw(2.2,e=>{const a=a0+e*TAU*1.5;A.root.position.set(c.x+Math.sin(a)*r,0,c.z+Math.cos(a)*r);V.root.position.set(c.x-Math.sin(a)*r,0,c.z-Math.cos(a)*r);A.root.rotation.y=a+Math.PI;V.root.rotation.y=a;A.sway.rotation.z=Math.sin(e*TAU*3)*0.05;V.sway.rotation.z=-A.sway.rotation.z},ease.io);
  fxText('…and SPIN!',headPos(A,0.4),{size:0.6});const out=V.root.position.clone().sub(c).setY(0).normalize();sfx.whoosh(0.6);const y0=V.root.rotation.y;const p0=V.root.position.clone();all(armTo(A,'R',-2.4,undefined,0.25),armTo(A,'L',0,undefined,0.25),armTo(V,'R',0,undefined,0.2),armTo(V,'L',0,undefined,0.2));
  await tw(1.2,e=>{V.root.position.copy(p0).addScaledVector(out,e*6);V.root.rotation.y=y0+e*TAU*5},ease.in);V.root.visible=false;await hop(A,A.root.position.clone(),0.2,0.1)},0.95);
addFin('6x5','BOO!',async(A,V)=>{const cape=hold(A,PROPS.cape(),'R',1.4);await armTo(A,'R',-1.7,-0.2,0.3);fxText('hmm?',headPos(V,0.3),{size:0.5,color:'#fff'});await wait(0.5);
  await armTo(A,'R',-2.9,-0.6,0.1);fxText('BOO!',headPos(A,0.4),{size:1.1,color:'#ff6040'});sfx.boing();setExpr(V,'shock');await fateRafters(V,{d:0.7});
  await wait(0.4);const cr=prop(new THREE.Group());for(const m of V.head.children.filter(x=>x.geometry===GEO.qCrown)){const c=new THREE.Mesh(m.geometry,m.material);cr.add(c)}
  const vp=V.root.position.clone().setY(0);cr.position.copy(vp).setY(4);sfx.whistle(0.5);toss(cr,{w:V3(1.5,0.5,2),bounce:0.4,mass:0.25,sound:()=>sfx.clack(1.7)});await wait(1.5);fxText('…',vp.clone().setY(0.6),{size:0.5,color:'#fff'});await wait(0.4)});
