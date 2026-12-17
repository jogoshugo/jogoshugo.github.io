// ===================== MORE FINISHERS: three per pair, picked at random =====================
for(const k in FIN)FIN[k]=[FIN[k]];
const addFin=(k,name,run,gap)=>FIN[k].push({name,run,gap});

// ---------- more ways to leave the stage ----------
async function fateRocket(V,o={}){setExpr(V,'shock');sfx.whoosh(0.8);const p0=V.root.position.clone();
  await tw(o.d||1.1,e=>{V.root.position.y=p0.y+e*e*7;V.root.position.x=p0.x+Math.sin(e*12)*0.08*e;V.sway.rotation.z=Math.sin(e*20)*0.1;if(Math.random()<0.6)fxPuff(V.root.position.clone(),{n:1,size:0.35,speed:0.4,color:0xffc080})},ease.lin);
  V.root.visible=false;sfx.boom();const top=p0.clone().setY(4.2);fxSpark(top,{n:40,color:0xff60a0,speed:3.5,size:0.35,grav:1.5,life:1.4});fxSpark(top,{n:30,color:0x60e0ff,speed:2.5,size:0.3,grav:1.5,life:1.4});fxText(o.word||'KA-BLOOEY!',top.clone().add(V3(0,-0.8,0)),{size:1})}
async function fateBalloon(V,o={}){setExpr(V,'shock');sfx.slide(true);await tw(0.6,e=>V.sway.scale.set(1+e*0.9,1+e*0.25,1+e*0.9),ease.elastic);
  const p0=V.root.position.clone();await tw(1.4,e=>{V.root.position.set(p0.x+Math.sin(e*7)*0.25,p0.y+e*e*4,p0.z);V.sway.rotation.z=Math.sin(e*9)*0.2},ease.lin);
  sfx.pop();fxConfetti(V.root.position.clone().add(V3(0,0.4,0)),40);fxText('POP!',V.root.position.clone().add(V3(0,0.6,0)),{color:'#ff8ad8'});V.root.visible=false}
async function fateFreeze(V){const ice=prop(new THREE.Mesh(new THREE.BoxGeometry(0.62,V.h+0.15,0.62),new THREE.MeshStandardMaterial({color:0xbfe8ff,transparent:true,opacity:0.55,roughness:0.05,metalness:0.1})));
  ice.position.copy(V.root.position).setY((V.h+0.15)/2);ice.scale.setScalar(0.01);sfx.zap();await tw(0.3,e=>ice.scale.setScalar(Math.max(0.01,e)),ease.back);setExpr(V,'shock');V.busy=true;fxText('BRRR!',headPos(V,0.5),{size:0.8,color:'#bfe8ff'});await wait(0.9);
  sfx.crash();ice.visible=false;V.root.visible=false;fxBits(ice.position,{n:26,mat:ice.material,speed:2.4,up:3,size:1.4});await wait(0.4)}
async function fateRafters(V,o={}){setExpr(V,o.expr||'shock');sfx.slide(true);V.stringLift=0;const p0=V.root.position.clone();await tw(o.d||1.1,e=>{V.root.position.y=p0.y+e*e*6;V.sway.rotation.z=Math.sin(e*14)*0.25;V.armR.rotation.z=-1.2;V.armL.rotation.z=1.2},ease.in);V.root.visible=false}
async function fateSlideOff(V,dir,o={}){setExpr(V,'shock');const p0=V.root.position.clone(),p1=p0.clone().addScaledVector(dir,o.dist||6);sfx.slide(false);
  await tw(o.d||1,e=>{V.root.position.lerpVectors(p0,p1,e);V.sway.rotation.z=Math.sin(e*18)*0.3;V.root.rotation.y+=o.spin||0},ease.in);
  V.root.visible=false}
async function fateRollAway(V,dir,o={}){const p0=V.root.position.clone(),p1=p0.clone().addScaledVector(dir,o.dist||6);const ax=V3(dir.z,0,-dir.x);V.cut=true;setExpr(V,'dizzy');
  await tilt(V,0,Math.PI/2,0.25,ease.bounce);V.sway.position.y=0.2;sfx.rumble(1.2);await tw(o.d||1.3,e=>{V.root.position.lerpVectors(p0,p1,e);V.sway.rotation.set(0,0,0);V.sway.rotateOnWorldAxis(ax,-e*18);V.sway.rotateZ(Math.PI/2)},ease.in);V.root.visible=false}
async function fateSleep(V){setExpr(V,'dizzy');for(let i=0;i<3;i++){fxText('Z',headPos(V,0.3+i*0.25).add(V3(0.15*i,0,0)),{size:0.4+i*0.15,color:'#b8d8ff',life:1.2});sfx.creak();await wait(0.3)}
  await tilt(V,-1.5,0.1,0.5,ease.bounce);sfx.thud();await wait(0.5);await fateShrinkAway(V)}
async function fateRunOff(V,dir,o={}){setExpr(V,'shock');if(o.word)fxText(o.word,headPos(V,0.35),{size:0.7,color:'#fff'});const away=V.root.position.clone().addScaledVector(dir,6);await faceTo(V,away,0.1);sfx.squeak();
  for(let i=0;i<12;i++)await hop(V,V.root.position.clone().lerp(away,0.16),0.08,0.12);V.root.visible=false}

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
  spoon:()=>grp(M_(new THREE.BoxGeometry(0.06,0.04,1.2),MAT.wood,0,0,-0.4),M_(new THREE.SphereGeometry(0.32,16,8,0,TAU,Math.PI/2,Math.PI/2),MAT.wood,0,0.04,0.3)),
  horn:()=>M_(new THREE.ConeGeometry(0.03,0.2,10),MAT.yellow),
  rockers:()=>M_(new THREE.TorusGeometry(0.6,0.025,6,24,Math.PI*0.5),MAT.wood,0,0.6,0,0,Math.PI/2,Math.PI*1.25),
  mirror:()=>grp(M_(new THREE.CylinderGeometry(0.012,0.012,0.14,6),MAT.brass,0,0.07),M_(new THREE.CylinderGeometry(0.11,0.11,0.02,20),MAT.brass,0,0.24,0,Math.PI/2),M_(new THREE.CylinderGeometry(0.095,0.095,0.025,20),MAT.steel,0,0.24,0,Math.PI/2)),
  card:(i)=>{const m=M_(new THREE.BoxGeometry(0.2,0.005,0.28),[MAT.cream,MAT.cream,i%2?MAT.red:MAT.cream,MAT.red,MAT.cream,MAT.cream]);return m},
  scroll:()=>grp(M_(new THREE.CylinderGeometry(0.05,0.05,0.5,12),MAT.cream,0,0,0,0,0,Math.PI/2)),
  pillow:()=>{const m=M_(new THREE.SphereGeometry(0.22,16,10),MAT.ivory,0,0.3);m.scale.set(1,0.5,0.7);return grp(m)},
  tramp:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.42,0.42,0.02,24),MAT.black,0,0.12),M_(new THREE.TorusGeometry(0.43,0.03,6,24),MAT.red,0,0.12,0,Math.PI/2));for(let i=0;i<4;i++){const a=i/4*TAU+0.4;g.add(M_(new THREE.CylinderGeometry(0.015,0.015,0.12,5),MAT.steel,Math.cos(a)*0.4,0.06,Math.sin(a)*0.4))}return g},
  posts:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.025,0.025,1.6,6),MAT.yellow,-0.45,0.8),M_(new THREE.CylinderGeometry(0.025,0.025,1.6,6),MAT.yellow,0.45,0.8),M_(new THREE.CylinderGeometry(0.025,0.025,0.9,6),MAT.yellow,0,0.6,0,0,0,Math.PI/2));return g},
  stamp:()=>grp(M_(new THREE.CylinderGeometry(0.22,0.22,0.08,24),MAT.red,0,0.04),M_(new THREE.CylinderGeometry(0.05,0.07,0.3,12),MAT.wood,0,0.23),M_(new THREE.SphereGeometry(0.08,12,8),MAT.wood,0,0.42)),
  flowers:()=>{const g=new THREE.Group();g.add(M_(new THREE.ConeGeometry(0.05,0.18,8),MAT.green,0,0.09,0,Math.PI));for(let i=0;i<5;i++){const a=i/5*TAU;g.add(M_(new THREE.SphereGeometry(0.035,8,6),[MAT.red,MAT.pink,MAT.yellow][i%3],Math.cos(a)*0.05,0.22,Math.sin(a)*0.05))}return g},
  plank:(w,l)=>M_(new THREE.BoxGeometry(w,0.05,l),MAT.wood,0,0,l/2),
  drumstick:()=>grp(M_(new THREE.CylinderGeometry(0.012,0.012,0.12,6),MAT.cream,0,0.06),M_(new THREE.SphereGeometry(0.06,12,8),MAT.orange,0,0.17)),
  anvil:()=>grp(M_(new THREE.BoxGeometry(0.5,0.18,0.3),MAT.iron,0,0.35),M_(new THREE.BoxGeometry(0.25,0.2,0.2),MAT.iron,0,0.17),M_(new THREE.BoxGeometry(0.4,0.08,0.3),MAT.iron,0,0.04)),
};
const holdP=(P,o,rx)=>hold(P,o,'R',rx);
async function throwThing(obj,from,to,d=0.4,arc=0.4,spin=8){prop(obj);await tw(d,e=>{obj.position.lerpVectors(from,to,e);obj.position.y+=Math.sin(e*Math.PI)*arc;obj.rotation.x=e*spin},ease.lin)}
const handPos=(P)=>P.handR.getWorldPosition(V3());

// ================= PAWN =================
addFin('1x1','Tickle Attack',async(A,V,{dir})=>{holdP(A,P2.feather(),Math.PI);await armTo(A,'R',-1.4,undefined,0.2);
  for(let i=0;i<6;i++){await armTo(A,'R',-1.2-(i%2)*0.5,undefined,0.08);if(i%2)sfx.squeak()}setExpr(V,'happy');fxText('HA HA HA!',headPos(V,0.35),{size:0.8,color:'#fff'});
  await shake(V,0.06,0.6,60);await fateRollAway(V,dir,{d:1.2})});
addFin('1x1','Water Bucket',async(A,V,{dir})=>{const b=holdP(A,P2.bucket(),0);b.position.y=-0.05;await armTo(A,'R',-2.6,undefined,0.25,ease.back);await armTo(A,'R',-1.0,undefined,0.12,ease.in);
  sfx.splat(1);fxText('SPLOOSH!',headPos(V,0.35),{color:'#7fd0ff'});fxBits(headPos(V,0.1),{n:24,mat:P2.water(),shape:'ball',speed:1.6,up:2,size:0.9});setExpr(V,'sad');
  const puddle=prop(new THREE.Mesh(new THREE.CircleGeometry(0.35,24).rotateX(-Math.PI/2),P2.water()));puddle.position.copy(V.root.position).setY(0.014);puddle.scale.setScalar(0.1);
  await all(tw(1,e=>puddle.scale.setScalar(0.1+e*0.9)),tw(1,e=>V.root.scale.setScalar(Math.max(0.01,1-e*0.9)),ease.in));sfx.slide(false);V.root.visible=false;await wait(0.3)});
addFin('1x2','Slingshot',async(A,V,{dir})=>{await armTo(A,'R',-1.6,undefined,0.2);await armTo(A,'L',-1.6,undefined,0.2);fxText('stretch…',headPos(A,0.3),{size:0.5,color:'#fff'});await wait(0.4);sfx.boing();
  const s=handPos(A),pebble=P2.snowball();pebble.material=MAT.iron;await throwThing(pebble,s,headPos(V,-0.1),0.2,0.05);pebble.visible=false;sfx.bonk(1.4);fxText('PING!',headPos(V,0.3),{size:0.8});setExpr(V,'dizzy');fxStars(V,1.5);
  await wait(0.6);fxText('TIMBER!',headPos(V,0.5),{size:0.6});await tilt(V,1.55,0,0.6,ease.bounce);sfx.thud();CAM.shake=0.4;await wait(0.4);await fateShrinkAway(V)});
addFin('1x2','Bubble Trouble',async(A,V)=>{await armTo(A,'R',-1.5,undefined,0.2);const b=prop(P2.bubble(0.55));const s=handPos(A);b.position.copy(s);b.scale.setScalar(0.05);sfx.slide(true);
  const t=V.root.position.clone().setY(0.5);await tw(0.9,e=>{b.position.lerpVectors(s,t,e);b.scale.setScalar(0.05+e*0.95)},ease.out);setExpr(V,'shock');fxText('bloop',headPos(V,0.4),{size:0.5,color:'#bfe8ff'});
  const p0=V.root.position.clone();await tw(1.6,e=>{const y=e*e*4;V.root.position.set(p0.x+Math.sin(e*6)*0.3,y,p0.z);b.position.set(V.root.position.x,y+0.5,p0.z);V.sway.rotation.z=Math.sin(e*5)*0.4},ease.lin);
  sfx.pop();fxText('POP!',b.position,{color:'#bfe8ff'});fxSpark(b.position,{n:20,color:0xd0f0ff});b.visible=false;V.root.visible=false},1.1);
addFin('1x3','Rubber Chicken',async(A,V)=>{holdP(A,P2.chicken(),Math.PI);await swing(A,'R',0.35);sfx.quack(0.7);fxText('SQUAWK!',headPos(V,0.3),{color:'#ffd23a'});
  const m=V.head.children.find(x=>x.geometry===GEO.bMitre);if(m){const y0=m.position.y;tw(0.6,e=>m.position.y=y0+Math.sin(e*Math.PI)*0.35,ease.lin)}
  setExpr(V,'dizzy');await swing(A,'R',0.3);sfx.quack(0.9);await spin(V,3,1.1,ease.out);fxStars(V,1);await fateCollapse(V)});
addFin('1x3','Balloon Pump',async(A,V)=>{const pm=prop(P2.pump());pm.position.copy(between(A,V,0.6)).setY(0);fxText('pump!',headPos(A,0.3),{size:0.5,color:'#fff'});
  for(let i=0;i<3;i++){await armTo(A,'R',-1.2,undefined,0.12);await armTo(A,'R',-0.6,undefined,0.12);sfx.whoosh(0.15);const k=1+(i+1)*0.22;V.sway.scale.set(k,1+(i+1)*0.06,k)}
  pm.visible=false;await fateBalloon(V)});
addFin('1x4','Firecracker',async(A,V)=>{const fc=prop(P2.firecracker());fc.position.copy(V.root.position).addScaledVector(dirAV(V,A),0.3).setY(0);await armTo(A,'R',-1.3,undefined,0.2);
  sfx.creak();for(let i=0;i<8;i++){fxSpark(fc.position.clone().setY(0.3),{n:2,color:0xffc040,size:0.15,speed:0.6});await wait(0.08)}fxText('tsssss…',fc.position.clone().setY(0.6),{size:0.45,color:'#fff'});
  await all(hop(A,ahead(A,-0.5),0.3,0.2),wait(0.3));fc.visible=false;CAM.shake=0.6;await fateRocket(V)},1.2);
addFin('1x4','The Big Push',async(A,V)=>{await armTo(A,'R',-1.5,undefined,0.15);await armTo(A,'L',-1.5,undefined,0.15);fxText('NNNGH!',headPos(A,0.3),{size:0.7,color:'#fff'});
  await shake(A,0.03,0.9,70);fxText('…',headPos(V,0.3),{size:0.5,color:'#fff'});await all(armTo(A,'R',0,undefined,0.2),armTo(A,'L',0,undefined,0.2));await wait(0.3);
  await armTo(A,'R',-1.55,undefined,0.3);fxText('poke.',headPos(A,0.3),{size:0.5,color:'#fff'});setExpr(V,'shock');await tilt(V,-0.15,0,0.3);await wait(0.2);
  sfx.creak();await tilt(V,-1.57,0,0.6,ease.in);sfx.thud();await fateCrumble(V)},0.7);
addFin('1x5','Mouse Scare',async(A,V,{dir})=>{const m=prop(P2.mouse());const s=ahead(A,0.25).setY(0);m.position.copy(s);m.rotation.y=Math.atan2(dir.x,dir.z);fxText('squeak!',s.clone().setY(0.4),{size:0.5,color:'#fff'});
  sfx.squeak();await tw(0.5,e=>{m.position.lerpVectors(s,V.root.position.clone().addScaledVector(dir,-0.3),e);m.rotation.z=Math.sin(e*40)*0.2},ease.lin);
  setExpr(V,'shock');sfx.slide(true);fxText('EEEEK!',headPos(V,0.4),{size:1,color:'#ff8ad8'});const p0=V.root.position.clone();await tw(0.4,e=>V.root.position.y=Math.sin(e*Math.PI)*1.2,ease.lin);
  await fateRunOff(V,dir)});
addFin('1x5','Itching Powder',async(A,V,{dir})=>{await armTo(A,'R',-2,undefined,0.2);fxSpark(headPos(V,0),{n:30,color:0xffffa0,size:0.15,speed:0.8,grav:1});sfx.sniff();await wait(0.4);
  setExpr(V,'shock');fxText('ITCHY!',headPos(V,0.35),{size:0.8,color:'#ffd23a'});sfx.jig();
  for(let i=0;i<6;i++){await all(hop(V,V.root.position.clone().addScaledVector(dir,0.12),0.15,0.2),armTo(V,'R',-2.6+(i%2),undefined,0.15),armTo(V,'L',-1.6-(i%2),undefined,0.15))}
  await fateRunOff(V,dir,{word:'SCRATCH!'})});
// ================= KNIGHT =================
addFin('2x1','Hoof Stomp',async(A,V)=>{const p0=A.root.position.clone();fxText('NEIGH!',headPos(A,0.3),{size:0.6});sfx.neigh();await tilt(A,-0.7,0,0.35);await wait(0.2);
  await tw(0.3,e=>{A.root.position.lerpVectors(p0,V.root.position,e*0.5);A.root.position.y=Math.sin(e*Math.PI)*0.6},ease.lin);await tilt(A,0.3,0,0.1,ease.in);
  sfx.squash();CAM.shake=0.5;scaleTo(V,1.6,0.06,0.08);fxText('STOMP!',headPos(V,0.6));fxPuff(V.root.position.clone().setY(0.05),{n:10});await tilt(A,0,0,0.3,ease.bounce);await hop(A,p0,0.3,0.2);await fateFlat(V,{already:true,hold:0.3})});
addFin('2x1','Tail Whip',async(A,V,{dir})=>{sfx.whirl();await spin(A,1.25,0.5,ease.in);A.tail.rotation.x=-1;sfx.slap();fxText('WHIP!',headPos(V,0.3),{color:'#ff8ad8'});CAM.shake=0.3;
  spin(A,0.75,0.4,ease.out).then(()=>A.tail.rotation.x=0);setExpr(V,'dizzy');sfx.drill();const y0=V.root.rotation.y;
  await tw(1,e=>{V.root.rotation.y=y0+e*TAU*6},ease.out);await fateFlyOff(V,dir,{speed:5,up:5,d:1.2,spin:V3(0,20,6)})});
addFin('2x2','Dance-Off',async(A,V)=>{sfx.jig();fxText('DANCE-OFF!',between(A,V,0.5).setY(1.4),{size:0.8,color:'#7fffd0'});
  for(let i=0;i<4;i++){await all(hop(A,A.root.position.clone(),0.2,0.25),tilt(A,0,(i%2?1:-1)*0.3,0.2));await all(hop(V,V.root.position.clone(),0.2,0.25),tilt(V,0,(i%2?1:-1)*0.3,0.2))}
  fxText('ta-da!',headPos(A,0.4),{size:0.6});await spin(A,1,0.6);setExpr(V,'dizzy');fxText('oops…',headPos(V,0.4),{size:0.5,color:'#fff'});await spin(V,2.4,0.9,ease.out);await fateCollapse(V)});
addFin('2x2','Leapfrog Kick',async(A,V,{dir})=>{const p0=A.root.position.clone(),over=V.root.position.clone().addScaledVector(dir,0.7);sfx.boing();
  await tw(0.6,e=>{A.root.position.lerpVectors(p0,over,e);A.root.position.y=Math.sin(e*Math.PI)*1.6;A.sway.rotation.x=e*TAU},ease.lin);A.sway.rotation.x=0;
  await turn(A,yawTo(A,V.root.position),0.15);await turn(A,A.root.rotation.y+Math.PI,0.2);await tilt(A,0.6,0,0.1);sfx.kick();fxText('BUCK!',between(A,V,0.5).setY(0.7));CAM.shake=0.4;tilt(A,0,0,0.3,ease.bounce);
  await fateFlyOff(V,dir.clone().negate(),{speed:5,up:6,d:1.3})},1.1);
addFin('2x3','Horseshoe Ringer',async(A,V)=>{const hs=P2.horseshoe();const s=headPos(A,0);sfx.whoosh(0.4);await tilt(A,-0.4,0,0.2);tilt(A,0.2,0,0.2);
  await throwThing(hs,s,V.root.position.clone().setY(V.h+0.4),0.6,0.8,0);hs.rotation.set(Math.PI/2,0,0);await tw(0.4,e=>hs.position.y=lerp(V.h+0.4,0.4,e),ease.bounce);sfx.clang();fxText('RINGER!',headPos(V,0.4),{color:'#7fffd0'});
  setExpr(V,'shock');await wait(0.4);hs.visible=false;await fatePop(V)});
addFin('2x3','Revolving Door',async(A,V,{dir})=>{const p0=A.root.position.clone(),p1=V.root.position.clone().addScaledVector(dir,1);sfx.gallop();setExpr(V,'shock');
  const y0=V.root.rotation.y;await tw(0.6,e=>{A.root.position.lerpVectors(p0,p1,e);A.root.position.y=Math.abs(Math.sin(e*20))*0.1;if(e>0.4)V.root.rotation.y=y0+(e-0.4)*TAU*8},ease.lin);
  fxText('WHOOOSH!',headPos(V,0.4));await tw(1,e=>V.root.rotation.y=y0+TAU*4.8+e*TAU*4,ease.out);await tilt(V,1.5,0,0.4,ease.bounce);sfx.thud();await hop(A,p0,0.4,0.3);await fateShrinkAway(V)});
addFin('2x4','Battering Ram',async(A,V)=>{const p0=A.root.position.clone();await hop(A,ahead(A,-0.4),0.3,0.1);fxText('CHARGE!',headPos(A,0.3),{size:0.6});sfx.gallop();
  await tw(0.3,e=>A.root.position.lerpVectors(ahead(A,0),V.root.position.clone().addScaledVector(dirAV(A,V),-0.35),e),ease.in);sfx.bonk(0.6);fxText('BONK!',headPos(V,0));CAM.shake=0.6;setExpr(A,'dizzy');fxStars(A,1.4);
  await hop(A,p0,0.35,0.3);await wait(0.6);fxText('crack…',headPos(V,0.3),{size:0.5,color:'#fff'});await shake(V,0.04,0.5);await fateCrumble(V)},1.2);
addFin('2x4','Top-Heavy',async(A,V,{dir})=>{const p0=A.root.position.clone(),top=V.root.position.clone().setY(V.h*0.98);sfx.boing();await tw(0.5,e=>{A.root.position.lerpVectors(p0,top,e);A.root.position.y=lerp(0,top.y,e)+Math.sin(e*Math.PI)*0.8},ease.lin);
  fxText('wobble…',headPos(V,1),{size:0.5,color:'#fff'});for(let i=0;i<3;i++){await tilt(V,0,(i%2?1:-1)*0.2*(i+1),0.25);A.root.position.x=V.root.position.x+Math.sin(V.sway.rotation.z)*0.3}
  await hop(A,p0,0.4,0.6);setExpr(V,'shock');await tilt(V,0,1.57,0.4,ease.in);sfx.thud();await fateCrumble(V)},1);
addFin('2x5','Horse Laugh',async(A,V)=>{fxText('HA-HA-HA-HEE!',headPos(A,0.4),{size:0.8,color:'#fff'});sfx.neigh();sfx.rumble(1.2);
  await tw(1.2,e=>{A.sway.rotation.x=Math.sin(e*30)*0.2;CAM.shake=0.3;V.sway.position.x=Math.sin(e*50)*0.03},ease.lin);await fateTrapdoor(V,{hang:0.4})});
addFin('2x5','Double Kick',async(A,V,{dir})=>{await turn(A,A.root.rotation.y+Math.PI,0.3);await tilt(A,0.6,0,0.12);sfx.kick();fxText('KICK!',headPos(V,0.2),{size:0.7});
  const cr=V.head.children.filter(m=>m.geometry===GEO.qCrown||m.geometry===GEO.qSpike);cr.forEach(m=>m.visible=false);fxBits(headPos(V,0.1),{n:8,mat:(V.white?MAT.w:MAT.b).trim,speed:1.5,up:3});
  await tilt(A,0,0,0.25,ease.bounce);setExpr(V,'shock');fxText('my crown!',headPos(V,0.4),{size:0.5,color:'#fff'});await wait(0.4);await tilt(A,0.6,0,0.12);sfx.kick();fxText('KICK!!',headPos(V,0.2));CAM.shake=0.5;
  tilt(A,0,0,0.3,ease.bounce);await fateFlyOff(V,dir,{speed:6,up:6,d:1.3})});
// ================= BISHOP =================
addFin('3x1','Holy Smoke',async(A,V)=>{const c=holdP(A,P2.censer(),Math.PI);for(let i=0;i<4;i++){await armTo(A,'R',-1.2+(i%2?0.6:-0.6),undefined,0.2);fxPuff(c.localToWorld(V3(0,0.32,0)),{n:4,size:0.5,speed:0.8})}
  fxPuff(V.root.position.clone().setY(0.3),{n:24,size:0.8,speed:0.8,life:1.6});sfx.poof();fxText('cough cough!',headPos(V,0.4),{size:0.6,color:'#fff'});await wait(0.6);V.root.visible=false;await wait(0.9);fxText('…gone!',V.root.position.clone().setY(0.6),{size:0.6,color:'#fff'});await wait(0.4)});
addFin('3x1','Crook Swing',async(A,V,{dir})=>{const cr=holdP(A,PROPS.crook(A.white?MAT.w:MAT.b),Math.PI);await armTo(A,'R',-1.6,undefined,0.2);fxText('HOOKED!',headPos(V,0.3),{size:0.7});sfx.boing();setExpr(V,'shock');
  const c=A.root.position.clone();await tw(1.2,e=>{const a=e*e*TAU*2.5+Math.atan2(V.root.position.x-c.x,V.root.position.z-c.z)*0;const r=0.7;V.root.position.set(c.x+Math.sin(A.root.rotation.y+e*e*TAU*2.5)*r,0.3+e*0.8,c.z+Math.cos(A.root.rotation.y+e*e*TAU*2.5)*r);A.root.rotation.y+=0.12*e;V.sway.rotation.x=-1.2},ease.lin);
  sfx.whoosh(0.5);await fateFlyOff(V,V.root.position.clone().sub(c).setY(0).normalize(),{speed:8,up:4,d:1})},0.7);
addFin('3x2','The Long Sermon',async(A,V)=>{const b=holdP(A,P2.book(),-Math.PI/2);await armTo(A,'R',-1.4,-0.3,0.3);await armTo(A,'L',-1.4,0.3,0.3);
  for(const t of ['Blah blah…','…and furthermore…','…in conclusion…']){fxText(t,headPos(A,0.4),{size:0.5,color:'#fff',life:0.8});sfx.creak();await wait(0.5)}
  if(V.pupils)V.pupils.forEach(p=>p.scale.setScalar(0.4));await fateSleep(V)});
addFin('3x2','Cork Pop',async(A,V,{dir})=>{const m=A.head.children.find(x=>x.geometry===GEO.bMitre);fxText('shake shake',headPos(A,0.5),{size:0.5,color:'#fff'});await shake(A,0.05,0.8,50);
  const cork=prop(M_(new THREE.CylinderGeometry(0.05,0.04,0.08,10),MAT.sack));const s=headPos(A,0.4);cork.position.copy(s);sfx.pop();sfx.boom();fxSpark(s,{n:20,color:0xffffff,speed:2});fxText('POP!',s.clone().add(V3(0,0.3,0)),{size:0.8});
  await throwThing(cork,s,headPos(V,-0.1),0.25,0.3,15);cork.visible=false;sfx.bonk();fxText('BOINK!',headPos(V,0.3));await fateFlyOff(V,dir,{speed:5,up:6,d:1.3})});
addFin('3x3','Mirror Mime',async(A,V)=>{fxText('copycat!',between(A,V,0.5).setY(1.4),{size:0.6,color:'#fff'});
  for(const [r,l] of [[-2.8,0],[0,-2.8],[-1.5,-1.5]]){await all(armTo(A,'R',r,undefined,0.3),armTo(A,'L',l,undefined,0.3),armTo(V,'R',r,undefined,0.3),armTo(V,'L',l,undefined,0.3));sfx.tap();await wait(0.2)}
  await all(armTo(A,'R',0,undefined,0.2),armTo(A,'L',0,undefined,0.2));await armTo(V,'R',-2.9,undefined,0.2);fxText('BONK!',headPos(V,0.3));sfx.bonk();await armTo(V,'R',-3.3,undefined,0.1);
  fxText('oops…',headPos(V,0.5),{size:0.5,color:'#fff'});fxStars(V,1.2);await fateCollapse(V)});
addFin('3x3','Hat Trick',async(A,V)=>{const m=V.head.children.find(x=>x.geometry===GEO.bMitre);if(!m)return fatePop(V);const big=prop(new THREE.Mesh(m.geometry,m.material));const w=m.getWorldPosition(V3());big.position.copy(w);m.visible=false;
  await armTo(A,'R',-2.4,undefined,0.2);fxText('Abraca…',headPos(A,0.4),{size:0.5,color:'#fff'});await tw(0.4,e=>{big.position.y=w.y+e*0.8;big.scale.setScalar(1+e*3.6)},ease.out);sfx.whistle(0.4);
  await tw(0.3,e=>big.position.y=w.y+0.8-e*(w.y+0.8-0.02),ease.in);V.root.visible=false;sfx.thud();fxText('…DABRA!',headPos(A,0.4),{size:0.7});sfx.magic();await wait(0.4);
  fxSpark(big.position.clone().setY(0.4),{n:30});await tw(0.4,e=>{big.position.y=0.02+e*0.8;big.scale.setScalar(4.6-e*3.6)});big.visible=false;fxText('empty!',V.root.position.clone().setY(0.5),{size:0.6,color:'#fff'});await wait(0.4)},1.1);
addFin('3x4','The Leaning Tower',async(A,V)=>{const cr=holdP(A,PROPS.crook(A.white?MAT.w:MAT.b),Math.PI);const ang=[0.12,0.24,0.38];
  for(let i=0;i<3;i++){await armTo(A,'R',-1.6,undefined,0.2);sfx.tap();await armTo(A,'R',-1.3,undefined,0.15);sfx.creak();await tilt(V,-ang[i],0,0.4,ease.bounce);fxText(['tip','tip…','TIP!'][i],headPos(V,0.3),{size:0.4+i*0.15,color:'#fff'})}
  await wait(0.3);setExpr(V,'shock');await tilt(V,-1.57,0,0.5,ease.in);sfx.thud();await fateCrumble(V)},1.1);
addFin('3x4','Stained Glass',async(A,V)=>{const cr=holdP(A,PROPS.crook(A.white?MAT.w:MAT.b),Math.PI);await armTo(A,'R',-1.6,undefined,0.25);sfx.magic();
  const cols=[0xff4060,0xffd23a,0x40c8ff,0x60e080,0xb070ff];for(const c of cols){fxSpark(headPos(V,-0.3),{n:8,color:c,speed:1.5});await wait(0.08)}
  const glass=cols.map(c=>new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:0.7,roughness:0.05}));let i=0;const keep=[];V.root.traverse(o=>{if(o.isMesh&&!o.material.transparent){keep.push([o,o.material]);o.material=glass[i++%glass.length]}});
  fxText('shiny!',headPos(V,0.4),{size:0.6,color:'#fff'});await wait(0.8);sfx.crash();V.root.visible=false;fxBits(V.root.position.clone().setY(0.4),{n:34,mats:glass,shape:'flat',speed:2.4,up:3.5,size:1.4});keep.forEach(([o,m])=>o.material=m);await wait(0.6)},1.2);
addFin('3x5','Butterfly Net',async(A,V)=>{const n=holdP(A,P2.net(),Math.PI);await armTo(A,'R',-2.8,undefined,0.3,ease.back);await armTo(A,'R',-1.1,undefined,0.25,ease.in);sfx.whoosh(0.3);fxText('GOTCHA!',headPos(V,0.4),{color:'#7fffd0'});
  setExpr(V,'shock');await tw(0.4,e=>V.root.scale.setScalar(Math.max(0.01,1-e)),ease.in);V.root.visible=false;await armTo(A,'R',-2.4,undefined,0.3);fxText('flutter flutter',headPos(A,0.6),{size:0.5,color:'#fff'});await wait(0.5)},1.15);
addFin('3x5','Sleepwalker',async(A,V,{dir})=>{const p=holdP(A,P2.pendulum(),Math.PI);await armTo(A,'R',-1.5,undefined,0.2);fxText('you are getting sleepy…',headPos(A,0.5),{size:0.5,color:'#fff',life:1.4});
  await tw(1.5,e=>A.armR.rotation.z=-0.18+Math.sin(e*TAU*3)*0.5,ease.lin);setExpr(V,'dizzy');sfx.creak();const away=V.root.position.clone().addScaledVector(dir,5);await faceTo(V,away,0.3);
  for(let i=0;i<6;i++){fxText('z',headPos(V,0.3),{size:0.3,color:'#b8d8ff'});await hop(V,V.root.position.clone().lerp(away,0.3),0.3,0.05)}V.root.visible=false});
// ================= ROOK =================
addFin('4x1','Drawbridge',async(A,V)=>{const pl=prop(P2.plank(0.32,0.9),A.sway);A.props.push(pl);pl.position.set(0,0.62,0.2);pl.rotation.x=-Math.PI/2;sfx.creak();fxText('creeeak…',headPos(A,0.3),{size:0.5,color:'#fff'});
  setExpr(V,'shock');await tw(0.7,e=>pl.rotation.x=-Math.PI/2+e*e*Math.PI/2*1.2,ease.in);sfx.squash();CAM.shake=0.6;scaleTo(V,1.6,0.06,0.08);fxText('SLAM!',headPos(V,0.6));fxPuff(V.root.position.clone().setY(0.05),{n:10});
  await wait(0.4);await tw(0.5,e=>pl.rotation.x=lerp(Math.PI*0.1,-Math.PI/2,e));await fateFlat(V,{already:true,hold:0.2})},1);
addFin('4x1','Plunger Arrows',async(A,V)=>{for(let i=0;i<5;i++){const pa=P2.plunger();const s=headPos(A,-0.3+i*0.04);const t=V.root.position.clone().setY(0.25+i*0.08).addScaledVector(dirAV(V,A),0.12);sfx.boing();
    prop(pa);pa.position.copy(s);pa.lookAt(t);await tw(0.15,e=>pa.position.lerpVectors(s,t,e),ease.lin);sfx.pop();setExpr(V,'shock')}
  fxText('THWUP THWUP!',headPos(V,0.4),{size:0.7});await shake(V,0.05,0.5);await tilt(V,-1.5,0.2,0.5,ease.bounce);sfx.thud();await wait(0.4);await fateShrinkAway(V)},1.4);
addFin('4x2','Portcullis Cage',async(A,V)=>{const cg=prop(P2.cage());const vp=V.root.position.clone();cg.position.set(vp.x,6,vp.z);sfx.whistle(0.5);await tw(0.5,e=>cg.position.y=6*(1-e),ease.in);
  sfx.clang();CAM.shake=0.5;fxText('CLANG!',vp.clone().setY(1.5));setExpr(V,'sad');fxText('neigh…',headPos(V,0.3),{size:0.5,color:'#fff'});await wait(0.7);
  sfx.slide(true);V.busy=true;await tw(1,e=>{cg.position.y=e*e*6;V.root.position.y=e*e*6},ease.in);V.root.visible=false});
addFin('4x2','Moat Splash',async(A,V)=>{const w=prop(new THREE.Mesh(new THREE.CircleGeometry(0.45,24).rotateX(-Math.PI/2),P2.water()));w.position.copy(V.root.position).setY(0.016);w.scale.setScalar(0.01);sfx.creak();
  fxText('MOAT!',headPos(A,0.3),{size:0.6});await tw(0.4,e=>w.scale.setScalar(Math.max(0.01,e)),ease.back);setExpr(V,'shock');await wait(0.4);sfx.splat(1);fxBits(V.root.position.clone().setY(0.1),{n:24,mat:P2.water(),shape:'ball',speed:1.4,up:3});
  fxText('SPLASH!',headPos(V,0.3),{color:'#7fd0ff'});await tw(0.6,e=>V.root.position.y=-1.6*e,ease.in);V.root.visible=false;fxText('blub blub',V.root.position.clone().setY(0.4),{size:0.5,color:'#bfe8ff'});await wait(0.5)});
addFin('4x3','Strike!',async(A,V,{dir})=>{const b=prop(P2.bowling());const s=A.root.position.clone().addScaledVector(dir,0.3).setY(0.16);b.position.copy(s);sfx.creak();await wait(0.3);
  sfx.rumble(0.7);await tw(0.7,e=>{b.position.lerpVectors(s,V.root.position.clone().setY(0.16),e);b.rotation.x+=0.3},ease.in);sfx.crash();fxText('STRIKE!',headPos(V,0.4),{color:'#7fffd0'});b.visible=false;
  await fateFlyOff(V,dir,{speed:3,up:7,d:1.4,spin:V3(10,0,14)})},1.6);
addFin('4x3','Custard Slide',async(A,V,{dir})=>{fxText('glug glug',headPos(A,0.4),{size:0.5,color:'#fff'});const cu=new THREE.MeshStandardMaterial({color:0xffe070,roughness:0.2});
  for(let i=0;i<6;i++){fxBits(headPos(A,0.05),{n:3,mat:cu,shape:'ball',speed:1.2,up:1,dir,dirK:1.5});await wait(0.08)}
  const pud=prop(new THREE.Mesh(new THREE.CircleGeometry(0.5,24).rotateX(-Math.PI/2),cu));pud.position.copy(V.root.position).setY(0.014);await tw(0.3,e=>pud.scale.setScalar(Math.max(0.01,e)));
  sfx.slip();fxText('WHEEE!',headPos(V,0.3),{color:'#ffe070'});await fateSlideOff(V,dir,{d:1.1,spin:0.25})});
addFin('4x4','Tower Sumo',async(A,V,{dir})=>{fxText('HAKKEYOI!',between(A,V,0.5).setY(1.5),{size:0.8});for(let i=0;i<2;i++){await all(tilt(A,0,0.25,0.25),tilt(V,0,-0.25,0.25));sfx.thud();await all(tilt(A,0,-0.25,0.25),tilt(V,0,0.25,0.25));sfx.thud()}
  await all(tilt(A,0,0,0.2),tilt(V,0,0,0.2));const a0=A.root.position.clone(),v0=V.root.position.clone();sfx.rumble(1);setExpr(V,'shock');
  await tw(1,e=>{V.root.position.copy(v0).addScaledVector(dir,e*5);A.root.position.copy(a0).addScaledVector(dir,Math.min(e,0.3)*1.2)},ease.in);V.root.visible=false;fxText('OUT!',v0.clone().setY(1),{size:1});await hop(A,a0,0.4,0.1)},0.75);
addFin('4x4','Stacked',async(A,V)=>{const p0=A.root.position.clone();sfx.boing();await tw(0.5,e=>{A.root.position.lerpVectors(p0,V.root.position,e);A.root.position.y=Math.sin(e*Math.PI*0.6)*1.4+e*V.h*0.5},ease.lin);
  for(let i=0;i<3;i++){sfx.squash();const s0=V.sway.scale.y;await all(tw(0.2,e=>V.sway.scale.y=lerp(s0,s0-0.3,e),ease.out),tw(0.2,e=>A.root.position.y=V.h*(s0-0.3*e)),scaleTo(A,1.1,0.85,0.1));fxText(['SQUISH','SQUASH','SQUOOSH'][i],headPos(V,0.6),{size:0.6});await scaleTo(A,1,1,0.15)}
  V.root.visible=false;await tw(0.3,e=>A.root.position.y=V.h*0.1*(1-e),ease.bounce);await hop(A,p0,0.4,0.3)},1);
addFin('4x5','Fireworks',async(A,V)=>{const c=await rookCannon(A);c.rotation.x=-0.8;await wait(0.2);sfx.boom();fxSpark(c.localToWorld(V3(0,0,0.34)),{n:20,color:0xffa040});
  for(let i=0;i<3;i++){const s=c.localToWorld(V3(0,0,0.34)),t=headPos(V,0.6+i*0.3);fxSpark(t,{n:20,color:[0xff60a0,0x60e0ff,0xffe24a][i],speed:2});sfx.pop();await wait(0.15)}
  fxText('OOOH!',headPos(V,0.6),{size:0.7,color:'#fff'});await fateRocket(V,{word:'AAAAH!'})},1.5);
addFin('4x5','The Catapult',async(A,V,{dir})=>{const sp=prop(P2.spoon());const vp=V.root.position.clone();sp.position.copy(vp).setY(0.05);sp.rotation.y=Math.atan2(dir.x,dir.z);sp.position.addScaledVector(dir,-0.3);V.root.position.y=0.1;
  sfx.creak();fxText('3… 2… 1…',headPos(A,0.4),{size:0.6,color:'#fff'});setExpr(V,'shock');await wait(0.9);sfx.boing();
  await all(tw(0.25,e=>sp.rotation.x=-e*1.1,ease.out),fateFlyOff(V,dir,{speed:4,up:8,d:1.5,spin:V3(12,0,0)}))},1.3);
// ================= QUEEN =================
addFin('5x1','Magic Bubble',async(A,V)=>{await wandZap(A,headPos(V,-0.2),0xbfe8ff);const b=prop(P2.bubble(0.45));b.position.copy(V.root.position).setY(0.4);b.scale.setScalar(0.01);sfx.bloop(1);await tw(0.4,e=>b.scale.setScalar(Math.max(0.01,e)),ease.elastic);
  const p0=V.root.position.clone();setExpr(V,'shock');await tw(1.5,e=>{V.root.position.set(p0.x+Math.sin(e*7)*0.2,e*e*3.6,p0.z);b.position.copy(V.root.position).add(V3(0,0.35,0))},ease.lin);
  sfx.pop();fxConfetti(b.position.clone(),30);fxText('POP!',b.position,{color:'#bfe8ff'});b.visible=false;V.root.visible=false});
addFin('5x1','Shrink and Flick',async(A,V,{dir})=>{await wandZap(A,headPos(V,-0.2),0xd0b0ff);sfx.bloop(0.3);await tw(0.4,e=>V.root.scale.setScalar(1-e*0.8),ease.elastic);fxText('tiny!',headPos(V,0.1),{size:0.4,color:'#d0b0ff'});
  await hop(A,ahead(A,0.35),0.25,0.1);await armTo(A,'L',-1.3,undefined,0.2);await armTo(A,'L',-1.7,undefined,0.06);sfx.clack(2);fxText('FLICK!',headPos(V,0.1),{size:0.6});await fateFlyOff(V,dir,{speed:6,up:4,d:1.1})},1.2);
addFin('5x2','Rocking Horse',async(A,V,{dir})=>{await wandZap(A,headPos(V,-0.2),0xffd090);sfx.poof();fxPuff(V.root.position.clone().setY(0.3),{n:14,size:0.6});const rk=prop(P2.rockers(),V.sway);V.props.push(rk);rk.position.set(0,-0.58,0);rk.rotation.set(0,Math.PI/2,Math.PI*1.25);
  fxText('wooden!',headPos(V,0.4),{size:0.6,color:'#ffd090'});const p0=V.root.position.clone();sfx.creak();
  await tw(2,e=>{V.sway.rotation.x=Math.sin(e*TAU*3)*0.35;V.root.position.copy(p0).addScaledVector(dir,e*e*5)},ease.lin);V.root.visible=false},1.2);
addFin('5x2','Unicorn Glitter',async(A,V)=>{await wandZap(A,headPos(V,-0.2),0xff9ad8);const h=prop(P2.horn(),V.head);V.props.push(h);h.position.set(0,0.55,0.1);h.rotation.x=0.5;sfx.magic();
  fxText('SPARKLE!',headPos(V,0.5),{size:0.8,color:'#ff9ad8'});for(let i=0;i<5;i++){fxSpark(headPos(V,0),{n:6,color:[0xff4060,0xffd23a,0x40c8ff,0x60e080,0xb070ff][i],speed:1.5});await wait(0.1)}
  setExpr(V,'happy');const p0=V.root.position.clone();await tw(1.4,e=>{V.root.position.y=e*e*6;V.sway.rotation.x=-0.5*e;fxSpark(V.root.position.clone(),{n:1,color:[0xff4060,0xffd23a,0x40c8ff][Math.floor(e*30)%3],size:0.3,speed:0.2,life:1})},ease.in);V.root.visible=false},1.3);
addFin('5x3','Magic Mirror',async(A,V,{dir})=>{const m=holdP(A,P2.mirror(),Math.PI);await armTo(A,'R',-1.6,undefined,0.3);fxText('Mirror, mirror…',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.4);
  setExpr(V,'shock');fxText('AAAH!',headPos(V,0.4),{size:1});sfx.slide(true);await tw(0.3,e=>V.root.position.y=Math.sin(e*Math.PI)*0.6,ease.lin);await fateRunOff(V,dir,{word:'not my good side!'})});
addFin('5x3','Ice Queen',async(A,V)=>{await wandZap(A,headPos(V,-0.2),0x9fe8ff);await fateFreeze(V)});
addFin('5x4','Light as a Feather',async(A,V,{dir})=>{await wandZap(A,headPos(V,-0.1),0xffffff);fxText('floaty!',headPos(V,0.4),{size:0.6,color:'#fff'});const p0=V.root.position.clone();
  await tw(0.6,e=>V.root.position.y=e*0.5,ease.out);await armTo(A,'L',-1.5,undefined,0.2);fxText('phoo!',headPos(A,0.2),{size:0.5,color:'#fff'});sfx.wind(1.6);fxPuff(headPos(A,0).addScaledVector(dir,0.3),{n:6,speed:1.5,size:0.3});
  await tw(1.8,e=>{V.root.position.set(p0.x+dir.x*e*5,0.5+e*2+Math.sin(e*10)*0.15,p0.z+dir.z*e*5);V.sway.rotation.z=Math.sin(e*8)*0.5},ease.in);V.root.visible=false});
addFin('5x4','House of Cards',async(A,V)=>{await wandZap(A,headPos(V,-0.1),0xff6080);sfx.poof();V.root.visible=false;const vp=V.root.position.clone();const cards=[];
  for(let i=0;i<10;i++){const c=prop(P2.card(i));const fl=Math.floor(i/2),side=i%2;c.position.set(vp.x+(side?0.08:-0.08),0.15+fl*0.17,vp.z);c.rotation.set(0,0,side?0.4:-0.4);c.rotation.x=Math.PI/2;cards.push(c)}
  fxText('hmm…',vp.clone().setY(1.1),{size:0.5,color:'#fff'});await wait(0.6);await armTo(A,'L',-1.5,undefined,0.2);fxText('phoo.',headPos(A,0.2),{size:0.5,color:'#fff'});sfx.flutter();
  await all(...cards.map((c,i)=>{const p=c.position.clone(),r=V3(Math.random()-0.5,0,Math.random()-0.5).multiplyScalar(2);return tw(1,e=>{c.position.set(p.x+r.x*e,Math.max(0.02,p.y-e*e*p.y*1.2+Math.sin(e*Math.PI)*0.2),p.z+r.z*e);c.rotation.x=Math.PI/2*(1-e)+e*0.02;c.rotation.z+=0.05},ease.lin)}))});
addFin('5x5','Royal Curtsy',async(A,V,{dir})=>{fxText('Your Majesty.',headPos(A,0.4),{size:0.5,color:'#fff'});await tilt(A,0.4,0,0.5);await tilt(A,0,0,0.4);
  fxText('No, YOUR Majesty!',headPos(V,0.4),{size:0.5,color:'#fff'});await tilt(V,0.6,0,0.4);await tilt(V,1.0,0,0.4);setExpr(V,'shock');fxText('whoa-oa!',headPos(V,0.3),{size:0.6});await tilt(V,1.57,0,0.3,ease.in);sfx.thud();
  await fateRollAway(V,dir,{d:1.3})});
addFin('5x5','Wand Duel',async(A,V)=>{hold(V,PROPS.wand(),'R',Math.PI);hold(A,PROPS.wand(),'R',Math.PI);await all(armTo(A,'R',-1.5,undefined,0.3),armTo(V,'R',-1.5,undefined,0.3));sfx.zap();
  const ball=prop(new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffe080,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})));ball.scale.setScalar(0.6);
  const a=headPos(A,-0.25),b=headPos(V,-0.25);fxText('DUEL!',between(A,V,0.5).setY(1.5),{size:0.8});sfx.drill();
  await tw(1.8,e=>{const k=0.5+Math.sin(e*12)*0.15*(1-e)+e*e*0.5;ball.position.lerpVectors(a,b,k);fxSpark(ball.position,{n:1,color:0xffe080,size:0.2,speed:1,life:0.4})},ease.lin);
  ball.visible=false;sfx.boom();fxText('KAZAM!',headPos(V,0.3),{size:1});await fatePop(V)});
// ================= KING =================
addFin('6x1','Arise, Sir Pawn',async(A,V)=>{holdP(A,PROPS.scepter(A.white?MAT.w:MAT.b),Math.PI);fxText('I dub thee…',headPos(A,0.4),{size:0.5,color:'#fff'});
  for(const z of [-1.3,1.3]){await armTo(A,'R',-1.4,z,0.3);sfx.tap();await wait(0.15)}fxText('…SIR PAWN!',headPos(A,0.4),{size:0.6});sfx.fanfare(0.6);setExpr(V,'happy');
  fxText('♥',headPos(V,0.3),{size:0.6,color:'#ff6080'});await scaleTo(V,1.3,1.3,0.4,ease.elastic);fxText('so proud!',headPos(V,0.5),{size:0.5,color:'#fff'});await fateRafters(V,{expr:'happy'})});
addFin('6x1','Royal Sneeze',async(A,V)=>{fxText('ah… AH…',headPos(A,0.4),{size:0.6,color:'#fff'});await tilt(A,-0.3,0,0.4);sfx.sneeze();await tilt(A,0.3,0,0.1);fxText('CHOO!',headPos(A,0.2),{size:0.8,color:'#9fe8ff'});
  const parts=A.head.children.filter(m=>[GEO.kCrown,GEO.kVelv,GEO.kCrossV,GEO.kCrossH].includes(m.geometry));const cg=prop(new THREE.Group());const hw=A.head.getWorldPosition(V3());cg.position.copy(hw);
  for(const m of parts){const c=new THREE.Mesh(m.geometry,m.material);c.position.copy(m.position);cg.add(c);m.visible=false}
  const t=V.root.position.clone().setY(0);tilt(A,0,0,0.3);await tw(0.5,e=>{cg.position.lerpVectors(hw,t,e);cg.position.y=lerp(hw.y,-0.1,e)+Math.sin(e*Math.PI)*0.8;cg.scale.setScalar(1+e*3)},ease.lin);
  sfx.clang();V.root.visible=false;fxText('CLONK!',t.clone().setY(0.9));await wait(0.5);await tw(0.5,e=>{cg.position.lerpVectors(t,hw,e);cg.position.y=lerp(-0.1,hw.y,e)+Math.sin(e*Math.PI)*0.8;cg.scale.setScalar(4-e*3)},ease.lin);
  cg.visible=false;parts.forEach(m=>m.visible=true);fxText('…pawn?',t.clone().setY(0.5),{size:0.5,color:'#fff'});await wait(0.3)});
addFin('6x2','Royal Decree',async(A,V,{dir})=>{const sc=prop(P2.scroll());const s=ahead(A,0.3).setY(0.06);sc.position.copy(s);sc.rotation.y=Math.atan2(dir.x,dir.z)+Math.PI/2;fxText('HEAR YE!',headPos(A,0.4),{size:0.7});sfx.fanfare(0.5);
  const paper=prop(new THREE.Mesh(new THREE.PlaneGeometry(0.4,1).rotateX(-Math.PI/2).translate(0,0,0.5),MAT.cream));paper.position.copy(s).setY(0.012);paper.rotation.y=Math.atan2(dir.x,dir.z);paper.scale.z=0.01;
  const far=s.clone().addScaledVector(dir,7);sfx.rumble(1.4);let got=false;const v0=V.root.position.clone();
  await tw(1.6,e=>{sc.position.lerpVectors(s,far,e);paper.scale.z=Math.max(0.01,e*7);sc.rotation.x+=0.2;const d=sc.position.distanceTo(s);if(d>v0.distanceTo(s)-0.1){if(!got){got=true;setExpr(V,'shock');sfx.whoosh(0.3)}V.root.position.copy(sc.position).setY(0);V.sway.rotation.x=1.4;V.root.rotation.y+=0.3}},ease.in);
  V.root.visible=false});
addFin('6x2','Horse Whisperer',async(A,V)=>{await hop(A,ahead(A,0.3),0.3,0.1);fxText('psst… good horsey…',headPos(A,0.4),{size:0.45,color:'#fff',life:1.4});await wait(0.6);
  setExpr(V,'happy');fxText('♥',headPos(V,0.3),{size:0.7,color:'#ff6080'});await wait(0.3);fxText('♥',headPos(V,0.5),{size:0.5,color:'#ff6080'});sfx.neigh();await fateSleep(V)},1.1);
addFin('6x3','Pillow Fight',async(A,V)=>{holdP(A,P2.pillow(),Math.PI);for(let i=0;i<3;i++){await swing(A,'R',0.3);sfx.whoosh(0.15);fxText(['WHUMP!','FWUMP!','FLOOMP!'][i],headPos(V,0.3),{size:0.7,color:'#fff'});fxBits(headPos(V,0),{n:8,mat:MAT.ivory,shape:'flat',speed:1.2,up:2,grav:1.2,life:2.5});setExpr(V,'dizzy')}
  await fateSleep(V)});
addFin('6x3','Royal Trampoline',async(A,V)=>{const tr=prop(P2.tramp());const vp=V.root.position.clone();tr.position.copy(vp).setY(0);V.root.position.y=0.13;sfx.boing();fxText('BOING?',headPos(V,0.4),{size:0.6,color:'#fff'});
  const p0=A.root.position.clone();await tw(0.5,e=>{A.root.position.lerpVectors(p0,vp,e*0.5);A.root.position.y=Math.sin(e*Math.PI)*1.2},ease.lin);sfx.thud();fxText('BOINNNG!',headPos(V,0.6),{size:1});
  await all(hop(A,p0,0.4,0.3),(async()=>{setExpr(V,'shock');await tw(1.1,e=>{V.root.position.y=0.13+e*7;V.sway.rotation.x=e*10},ease.in);V.root.visible=false})())},1.2);
addFin('6x4','Field Goal',async(A,V,{dir})=>{const gp=prop(P2.posts());const far=V.root.position.clone().addScaledVector(dir,3.4);far.x=clamp(far.x,-4.2,4.2);far.z=clamp(far.z,-4.2,4.2);gp.position.copy(far).setY(0);gp.rotation.y=Math.atan2(dir.x,dir.z)+Math.PI/2;
  await tilt(V,Math.PI/2,0,0.35,ease.bounce);V.sway.position.y=0.2;fxText('Ready…',headPos(A,0.3),{size:0.5,color:'#fff'});await hop(A,ahead(A,-0.3),0.3,0.1);await hop(A,ahead(A,0.4),0.2,0.1);
  await tilt(A,0.5,0,0.1);sfx.kick();fxText('KICK!',headPos(V,-0.3));tilt(A,0,0,0.3,ease.bounce);const p0=V.root.position.clone(),p1=far.clone().setY(1.2).addScaledVector(dir,1.5);
  await tw(1.1,e=>{V.root.position.lerpVectors(p0,p1,e);V.root.position.y=lerp(0,p1.y,e)+Math.sin(e*Math.PI)*1.5;V.sway.rotation.y=e*14},ease.lin);V.root.visible=false;sfx.cheer();fxText('GOAL!',far.clone().setY(1.6),{size:1.2,color:'#7fffd0'});fxConfetti(far.clone().setY(1.2),30);await wait(0.6)},0.8);
addFin('6x4','Royal Seal',async(A,V)=>{const st=prop(P2.stamp());const vp=V.root.position.clone();st.position.set(vp.x,5,vp.z);st.rotation.x=Math.PI;st.scale.setScalar(1.8);fxText('APPROVED!',headPos(A,0.4),{size:0.6});
  await armTo(A,'R',-2.8,undefined,0.2);sfx.whistle(0.4);await tw(0.4,e=>st.position.y=5-(5-V.h*0.08)*e,ease.in);sfx.squash();CAM.shake=0.7;scaleTo(V,1.5,0.06,0.08);fxText('STAMP!',vp.clone().setY(1.2),{size:1.1,color:'#ff6040'});
  await wait(0.3);await tw(0.4,e=>st.position.y=V.h*0.08+e*5,ease.in);const seal=prop(new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,0.03,24),MAT.red));seal.position.copy(vp).setY(0.03);V.root.visible=false;
  await wait(0.3);const dir=dirAV(A,V);await tw(1.2,e=>{seal.position.copy(vp).addScaledVector(dir,e*5);seal.position.y=0.4;seal.rotation.set(Math.PI/2,Math.atan2(dir.x,dir.z)+Math.PI/2,0);seal.rotateY(e*20)},ease.in);seal.visible=false});
addFin('6x5','Royal Waltz',async(A,V,{dir})=>{fxText('May I have this dance?',headPos(A,0.4),{size:0.45,color:'#fff',life:1.3});sfx.jig();await wait(0.5);
  const c=between(A,V,0.5);const a0=Math.atan2(A.root.position.x-c.x,A.root.position.z-c.z);const r=A.root.position.distanceTo(c);
  await tw(2,e=>{const a=a0+e*TAU*1.5;A.root.position.set(c.x+Math.sin(a)*r,0,c.z+Math.cos(a)*r);V.root.position.set(c.x-Math.sin(a)*r,0,c.z-Math.cos(a)*r);A.root.rotation.y=a+Math.PI;V.root.rotation.y=a},ease.io);
  fxText('…and SPIN!',headPos(A,0.4),{size:0.6});const out=V.root.position.clone().sub(c).setY(0).normalize();sfx.whoosh(0.6);const y0=V.root.rotation.y;const p0=V.root.position.clone();
  await tw(1.2,e=>{V.root.position.copy(p0).addScaledVector(out,e*6);V.root.rotation.y=y0+e*TAU*5},ease.in);V.root.visible=false;await hop(A,A.root.position.clone(),0.2,0.1)},0.9);
addFin('6x5','BOO!',async(A,V)=>{const cape=hold(A,PROPS.cape(),'R',1.4);await armTo(A,'R',-1.7,-0.2,0.3);fxText('hmm?',headPos(V,0.3),{size:0.5,color:'#fff'});await wait(0.5);
  await armTo(A,'R',-2.9,-0.6,0.1);fxText('BOO!',headPos(A,0.4),{size:1.1,color:'#ff6040'});sfx.boing();setExpr(V,'shock');await fateRafters(V,{d:0.7});
  await wait(0.4);const cr=prop(new THREE.Group());for(const m of V.head.children.filter(x=>x.geometry===GEO.qCrown||x.geometry===GEO.qSpike)){const c=new THREE.Mesh(m.geometry,m.material);c.position.copy(m.position);cr.add(c)}
  const vp=V.root.position.clone().setY(0);cr.position.copy(vp).setY(5);sfx.whistle(0.5);await tw(0.6,e=>cr.position.y=5-4.9*e,ease.bounce);sfx.clatter();fxText('…',vp.clone().setY(0.6),{size:0.5,color:'#fff'});await wait(0.4)});
