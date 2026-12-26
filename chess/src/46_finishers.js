// ===================== CAPTURE FINISHERS: one for every attacker x victim pair =====================
// Each runs with A (attacker) already facing V (victim) at a short distance and the camera close.
// They only move things around; afterwards the game hides the victim, resets the attacker and finishes the move.

// ---------- ways to leave the stage ----------
async function fateFlyOff(V,dir,o={}){const v=dir.clone().setY(0).normalize().multiplyScalar(o.speed||6).add(V3(0,o.up||5.5,0));setExpr(V,'shock');sfx.whistle(1.2);
  await fly(V,v,o.d||1.3,{spin:o.spin||V3(9,4,6),shrink:0.4});fxSpark(V.root.position,{n:10,size:0.7,speed:1.2});sfx.twinkle();V.root.visible=false}
async function fateTrapdoor(V,o={}){const p=V.root.position.clone();const hole=prop(PROPS.hole());hole.position.set(p.x,0.016,p.z);hole.scale.setScalar(0.01);sfx.clunk();
  await tw(0.22,e=>hole.scale.setScalar(Math.max(0.01,e)),ease.back);setExpr(V,'shock');await wait(o.hang??0.5);setExpr(V,'sad');await wait(0.2);sfx.slide(false);
  await tw(0.55,e=>V.root.position.y=-1.8*e,ease.in);V.root.visible=false;await tw(0.2,e=>hole.scale.setScalar(Math.max(0.01,1-e)))}
async function fateFlat(V,o={}){setExpr(V,'dizzy');if(!o.already)await scaleTo(V,1.5,0.06,0.1,ease.out);await wait(o.hold||0.5);
  // the flat puppet peels off the floor and flutters away like paper
  V.cut=true;sfx.flutter();const p0=V.root.position.clone();const dx=(Math.random()<0.5?-1:1);
  await tw(1.3,e=>{V.root.position.set(p0.x+Math.sin(e*7)*0.4*dx,p0.y+e*3.2,p0.z-e*0.8);V.sway.rotation.set(-Math.PI/2*Math.min(1,e*4)+Math.sin(e*9)*0.4,0,Math.sin(e*6)*0.6)},ease.in);V.root.visible=false}
async function fatePop(V,o={}){await tw(o.d||0.35,e=>V.root.scale.setScalar(Math.max(0.01,1-e)),ease.in);sfx.pop();fxConfetti(V.root.position.clone().add(V3(0,0.3,0)),40);fxText('POP!',headPos(V,0.1),{color:'#ff8ad8',size:0.8});V.root.visible=false}
async function fateCrumble(V,o={}){const M=V.white?MAT.w:MAT.b;sfx.crash();fxBits(V.root.position.clone().add(V3(0,V.h*0.5,0)),{n:o.n||26,mats:[M.body,M.body2,M.accent,M.trim],speed:2.2,up:3.5,life:2,size:1.3});fxPuff(V.root.position.clone().add(V3(0,0.3,0)),{n:10});V.root.visible=false;await wait(o.after??0.7)}
async function fateCollapse(V){V.cut=true;sfx.clatter();setExpr(V,'dizzy');await all(armTo(V,'R',0.2,-0.05,0.25,ease.bounce),armTo(V,'L',0.2,0.05,0.25,ease.bounce),tilt(V,0.5,0.25,0.4,ease.bounce),scaleTo(V,1.15,0.45,0.4,ease.bounce));
  await wait(0.6);fxPuff(V.root.position.clone().add(V3(0,0.2,0)),{n:8});await tw(0.35,e=>V.root.scale.setScalar(Math.max(0.01,1-e)));V.root.visible=false}
async function fateShrinkAway(V,d=0.4){fxPuff(V.root.position.clone().add(V3(0,0.15,0)),{n:8});await tw(d,e=>V.root.scale.setScalar(Math.max(0.01,1-e)));V.root.visible=false}
async function swing(P,side='R',d=0.32){const k=side==='R'?1:-1,y=P.root.rotation.y;await all(armTo(P,side,-2.8,undefined,d*0.6,ease.out),tw(d*0.6,e=>{P.root.rotation.y=y-k*0.35*e;P.sway.rotation.x=-0.16*e},ease.out));
  await all(armTo(P,side,-0.95,undefined,d*0.4,ease.in),tw(d*0.4,e=>{P.root.rotation.y=y-k*0.35+k*0.55*e;P.sway.rotation.x=-0.16+0.38*e},ease.in));tw(0.22,e=>{P.root.rotation.y=y+k*0.2*(1-e);P.sway.rotation.x=0.22*(1-e)},ease.out)}

const FIN={};
// ---------------- PAWN ----------------
FIN['1x1']={name:'Snip Snip!',async run(A,V,{dir}){
  const sc=hold(A,PROPS.scissors(0.7),'R',0);await armTo(A,'R',-2.9,undefined,0.3,ease.back);
  // the pawn hops up and snips the strings above the victim
  const p0=A.root.position.clone();await hop(A,between(A,V,0.55).setY(0.35),0.3,0.35);
  for(let i=0;i<2;i++){sfx.snip();const b=sc.userData.blades;await tw(0.12,e=>{b[0].rotation.z=-0.35*(1-e);b[1].rotation.z=0.35*(1-e)});fxText('SNIP!',headPos(V,0.6),{size:0.7});await tw(0.1,e=>{b[0].rotation.z=-0.35*e;b[1].rotation.z=0.35*e})}
  hop(A,p0.setY(0),0.3,0.2);await fateCollapse(V)}};
FIN['1x2']={name:'Frying Pan',async run(A,V){
  hold(A,PROPS.pan());await armTo(A,'R',-2.8,undefined,0.3,ease.back);await hop(A,ahead(A,0.25),0.2,0.25);await armTo(A,'R',-1.0,undefined,0.13,ease.in);
  sfx.bonk();fxText('BONK!',headPos(V,0.25));setExpr(V,'dizzy');fxStars(V,1.8);
  const h0=V.head.rotation.y;await tw(1.0,e=>V.head.rotation.y=h0+e*TAU*3,ease.out);await wait(0.2);
  await tilt(V,0,Math.PI/2*0.95,0.45,ease.bounce);sfx.thud();await wait(0.35);await fateShrinkAway(V)}};
FIN['1x3']={name:'Banana Peel',async run(A,V,{dir}){
  const peel=prop(PROPS.banana());const s=A.handR.getWorldPosition(V3());peel.position.copy(s);const tgt=between(A,V,0.6).setY(0.02);sfx.whoosh(0.3);
  await armTo(A,'R',-2.2,undefined,0.15);await tw(0.45,e=>{peel.position.lerpVectors(s,tgt,e);peel.position.y=lerp(s.y,0.02,e)+Math.sin(e*Math.PI)*0.5;peel.rotation.y=e*8},ease.lin);sfx.splat(0.3);
  setExpr(V,'happy');await wait(0.2);await hop(V,between(V,A,0.3),0.25,0.1);sfx.slip();setExpr(V,'shock');fxText('WHOOPS!',headPos(V,0.3),{size:0.8,color:'#ffe24a'});
  // feet fly out: up, flip backwards, land flat
  const p0=V.root.position.clone();await tw(0.6,e=>{V.root.position.y=p0.y+Math.sin(e*Math.PI)*0.8;V.sway.rotation.x=-e*Math.PI*1.5},ease.lin);
  sfx.thud();CAM.shake=0.5;fxPuff(V.root.position.clone(),{n:10});V.sway.rotation.x=-Math.PI/2;V.sway.position.y=0.08;setExpr(V,'dizzy');fxStars(V,1.2);await wait(0.8);await fateShrinkAway(V)}};
FIN['1x4']={name:'The Trapdoor Lever',async run(A,V){
  const lv=prop(PROPS.lever());lv.position.copy(ahead(A,0.36));lv.rotation.y=A.root.rotation.y;await wait(0.15);
  await armTo(A,'R',-1.6,undefined,0.2);sfx.creak();await tw(0.3,e=>lv.userData.stick.rotation.x=lerp(-0.6,0.6,e),ease.back);fxText('CLUNK!',ahead(A,0.2,0.7),{size:0.7});
  await fateTrapdoor(V,{hang:0.7})}};
FIN['1x5']={name:'Pie in the Face',async run(A,V){
  const pie=hold(A,PROPS.pie(),'R',0);pie.position.y=-0.06;await armTo(A,'R',-2.6,undefined,0.3,ease.back);await wait(0.15);
  const s=pie.getWorldPosition(V3());A.handR.remove(pie);prop(pie);pie.position.copy(s);const tgt=headPos(V,-0.02).add(dirAV(V,A).multiplyScalar(0.1));
  armTo(A,'R',-1.2,undefined,0.15);sfx.whoosh(0.4);await tw(0.35,e=>{pie.position.lerpVectors(s,tgt,e);pie.position.y+=Math.sin(e*Math.PI)*0.3;pie.rotation.x=-e*Math.PI/2},ease.lin);
  sfx.splat(1);fxText('SPLAT!',headPos(V,0.35),{color:'#fff7e0'});pie.visible=false;
  const sp=PROPS.splat();V.head.add(sp);V.props.push(sp);sp.position.set(0,0,0.06);sp.rotation.x=Math.PI/2;sp.scale.set(1.4,0.6,1.4);
  fxBits(tgt,{n:12,mat:MAT.cream,shape:'ball',speed:1.4,up:2,size:0.8});setExpr(V,'dizzy');
  await spin(V,2,1,ease.out);await tilt(V,-1.45,0,0.4,ease.bounce);sfx.thud();await wait(0.5);await fateShrinkAway(V)}};
// ---------------- KNIGHT ----------------
FIN['2x1']={name:'Horse Kick',async run(A,V,{dir}){
  await turn(A,A.root.rotation.y+Math.PI,0.3);fxText('HEE-HAW?',headPos(A,0.3),{size:0.6,color:'#fff'});sfx.neigh();await wait(0.3);
  await tilt(A,0.6,0,0.12,ease.out);A.tail.rotation.x=-0.8;sfx.kick();fxText('KICK!',between(A,V,0.6).setY(0.6));CAM.shake=0.4;
  tilt(A,0,0,0.3,ease.bounce);await fateFlyOff(V,dir,{speed:5,up:7,d:1.5,spin:V3(14,0,8)})}};
FIN['2x2']={name:'The Joust',async run(A,V,{dir}){
  const MA=A.white?MAT.w:MAT.b,MV=V.white?MAT.w:MAT.b;const la=hold(A,PROPS.lance(MA),'R',Math.PI/2),lv=hold(V,PROPS.lance(MV),'R',Math.PI/2);
  for(const l of [la,lv])l.position.y=0;
  await all(armTo(A,'R',-0.4,undefined,0.3),armTo(V,'R',-0.4,undefined,0.3));
  const back=A.root.position.clone().addScaledVector(dir,-0.6),vb=V.root.position.clone().addScaledVector(dir,0.4);await all(hop(A,back,0.35,0.15),hop(V,vb,0.35,0.15));
  sfx.trumpetCall();await wait(0.5);sfx.gallop();const meet=between(A,V,0.62);
  await all(hop(A,meet.clone().addScaledVector(dir,-0.45),0.5,0.18),hop(V,meet.clone().addScaledVector(dir,0.45),0.5,0.18));
  sfx.clang();fxText('CLANG!',meet.clone().setY(0.8));fxSpark(meet.clone().setY(0.6),{n:20,color:0xffe080});CAM.shake=0.5;setExpr(V,'dizzy');
  V.props.forEach(p=>p.parent&&p.parent.remove(p));await fly(V,dir.clone().multiplyScalar(2.2).add(V3(0,3,0)),0.65,{spin:V3(0,30,0)});
  sfx.thud();await tilt(V,0,1.5,0.3,ease.bounce);fxStars(V,1);await wait(0.6);await fateShrinkAway(V)}};
FIN['2x3']={name:'Pancake Jump',async run(A,V){
  const p0=A.root.position.clone(),top=V.root.position.clone().setY(0);sfx.boing();
  await tw(0.45,e=>{A.root.position.lerpVectors(p0,top,e);A.root.position.y=e<1?Math.sin(e*Math.PI*0.5)*2.4:0},ease.lin);
  setExpr(V,'shock');await wait(0.15);await tw(0.22,e=>A.root.position.y=2.4*(1-e)+V.h*0.06*e,ease.in);
  sfx.squash();scaleTo(V,1.6,0.06,0.08,ease.out);fxText('SQUASH!',headPos(V,0.6));CAM.shake=0.6;fxPuff(top,{n:14,speed:2});
  await scaleTo(A,1.2,0.75,0.1);await scaleTo(A,1,1,0.25,ease.elastic);await hop(A,p0,0.4,0.5);await fateFlat(V,{already:true,hold:0.3})}};
FIN['2x4']={name:'The Lasso',async run(A,V,{dir}){
  const ring=prop(PROPS.lasso());const hc=()=>headPos(A,0.25);ring.position.copy(hc());sfx.whirl();
  await tw(0.9,e=>{const a=e*TAU*4;ring.position.copy(hc()).add(V3(Math.cos(a)*0.12,0,Math.sin(a)*0.12));ring.rotation.set(Math.PI/2,0,0)},ease.lin);
  const s=ring.position.clone(),t=V.root.position.clone().setY(V.h*0.7);sfx.whoosh(0.4);await tw(0.35,e=>{ring.position.lerpVectors(s,t,e);ring.position.y+=Math.sin(e*Math.PI)*0.4;ring.scale.setScalar(1+e*0.2)},ease.lin);
  const rope=prop(new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.01,1,5),MAT.rope));const upd=()=>{const a=headPos(A,-0.1),b=ring.position;rope.position.copy(a).add(b).multiplyScalar(0.5);rope.scale.y=a.distanceTo(b);rope.lookAt(b);rope.rotateX(Math.PI/2)};upd();
  await tw(0.3,e=>{ring.position.y=lerp(t.y,V.h*0.55,e);ring.scale.setScalar(1.2-e*0.15);upd()});setExpr(V,'shock');sfx.neigh();fxText('YEE-HAW!',headPos(A,0.4),{size:0.7});
  await tilt(A,-0.4,0,0.15);const y0=V.root.rotation.y;await tw(0.8,e=>{V.root.rotation.y=y0+e*TAU*2;V.sway.rotation.x=-e*1.4;ring.position.copy(V.root.position).add(V3(0,V.h*0.55*(1-e*0.5),0));upd()},ease.in);
  tilt(A,0,0,0.3);rope.visible=false;ring.visible=false;await fateCrumble(V)}};
FIN['2x5']={name:'The Big Sneeze',async run(A,V,{dir}){
  for(const t of ['AH…','AH…']){fxText(t,headPos(A,0.35),{size:0.6,color:'#fff'});sfx.sniff();await tilt(A,-0.35,0,0.3);await wait(0.15)}
  await tilt(A,0.45,0,0.08,ease.in);sfx.sneeze();fxText('CHOO!',between(A,V,0.4).setY(1),{size:1.1,color:'#9fe8ff'});CAM.shake=0.7;
  for(let i=0;i<4;i++)fxPuff(headPos(A,-0.2).addScaledVector(dir,0.3+i*0.2),{n:6,speed:2.5,size:0.4});
  tilt(A,0,0,0.4,ease.bounce);setExpr(V,'shock');await fateFlyOff(V,dir,{speed:7,up:3.5,d:1.2,spin:V3(3,12,10)})}};
// ---------------- BISHOP ----------------
FIN['3x1']={name:'Bonk, Bonk, Bonk',async run(A,V){
  hold(A,PROPS.crook(A.white?MAT.w:MAT.b),'R',Math.PI);
  for(let i=0;i<3;i++){await swing(A,'R',0.34);sfx.bonk(1+i*0.15);fxText(['BONK!','BONK!!','BONK!!!'][i],headPos(V,0.3),{size:0.7+i*0.15});setExpr(V,i<2?'shock':'dizzy');
    const y0=V.root.position.y;await tw(0.12,e=>V.root.position.y=y0-0.22*e,ease.out);fxPuff(V.root.position.clone().setY(0.02),{n:5,speed:0.8,size:0.4});await wait(0.08)}
  await wait(0.2);sfx.pop();await tw(0.3,e=>V.root.position.y=-0.66-0.6*e,ease.in);V.root.visible=false}};
FIN['3x2']={name:'Get Off the Stage!',async run(A,V,{dir}){
  const side=V3(-dir.z,0,dir.x);if(side.z*CAM.side<0)side.negate();side.negate();// hook enters from the far side
  await armTo(A,'R',-1.5,-0.9,0.25,ease.back);fxText('OFF!',headPos(A,0.35),{size:0.7});
  const hk=prop(PROPS.hook());const vp=V.root.position.clone();const start=vp.clone().addScaledVector(side,5).add(V3(0,-2.7,0));const grab=vp.clone().addScaledVector(side,0.34).add(V3(0,-2.85+V.h,0));
  hk.lookAt(hk.position.clone().add(side));hk.rotation.y+=Math.PI/2;const rotY=Math.atan2(-side.x,-side.z)-Math.PI/2;hk.rotation.set(0,rotY,0);
  hk.position.copy(start);sfx.slide(true);await tw(0.5,e=>hk.position.lerpVectors(start,grab,e),ease.out);setExpr(V,'shock');sfx.boing();await wait(0.25);
  const v0=V.root.position.clone(),h0=hk.position.clone();sfx.whoosh(0.6);
  await tw(0.55,e=>{const off=side.clone().multiplyScalar(6*e);hk.position.copy(h0).add(off);V.root.position.copy(v0).add(off);V.sway.rotation.z=-e*0.8},ease.in);V.root.visible=false}};
FIN['3x3']={name:'Mitre Frisbee',async run(A,V,{dir}){
  const hat=A.head.children.find(m=>m.geometry===GEO.bMitre);const hw=hat.getWorldPosition(V3());const fr=prop(new THREE.Mesh(hat.geometry,hat.material));fr.position.copy(hw);hat.visible=false;
  await armTo(A,'R',-1.4,-1.2,0.2);sfx.whoosh(0.5);const tgt=headPos(V,0.05);
  await tw(0.4,e=>{fr.position.lerpVectors(hw,tgt,e);fr.rotation.set(1.2,e*20,0)},ease.lin);sfx.clang();fxText('THWACK!',headPos(V,0.4),{size:0.8});
  const vh=V.head.children.find(m=>m.geometry===GEO.bMitre);if(vh){const f2=prop(new THREE.Mesh(vh.geometry,vh.material));const w=vh.getWorldPosition(V3());vh.visible=false;f2.position.copy(w);const d=dir.clone();
    tw(1,e=>{f2.position.set(w.x+d.x*1.5*e,w.y+Math.sin(e*Math.PI)*1-e*w.y,w.z+d.z*1.5*e);f2.rotation.x=e*12},ease.lin)}
  // the frisbee comes back to its owner while the victim spins like a top and drills into the floor
  tw(0.6,e=>{fr.position.lerpVectors(tgt,hw,e);fr.rotation.y=20+e*20},ease.out).then(()=>{fr.visible=false;hat.visible=true});
  setExpr(V,'dizzy');sfx.drill();const y0=V.root.rotation.y;
  await tw(1.6,e=>{V.root.rotation.y=y0+e*e*TAU*10;V.sway.rotation.z=Math.sin(e*40)*0.1*(1-e);V.root.position.y=-Math.max(0,e-0.35)*1.6;if(Math.random()<0.3)fxPuff(V.root.position.clone().setY(0.02),{n:1,size:0.3})},ease.lin);V.root.visible=false}};
FIN['3x4']={name:'Ding Dong',async run(A,V){
  await armTo(A,'R',-2.9,undefined,0.25,ease.back);fxText('RING!',headPos(A,0.4),{size:0.6});
  const bell=prop(PROPS.bell());const vp=V.root.position.clone();bell.position.set(vp.x,7,vp.z);bell.scale.setScalar(1.05);sfx.whistle(0.6);
  await tw(0.55,e=>bell.position.y=7*(1-e),ease.in);sfx.dong();CAM.shake=0.9;fxText('DONNNG!',vp.clone().setY(1.5),{size:1.2,life:1.2});V.root.visible=false;
  await tw(0.6,e=>{bell.rotation.z=Math.sin(e*30)*0.06*(1-e)},ease.lin);await wait(0.3);
  // lift the bell: a tiny, dazed rook runs off squeaking
  V.root.visible=true;V.root.scale.setScalar(0.3);setExpr(V,'dizzy');await tw(0.5,e=>bell.position.y=e*7,ease.in);sfx.squeak();
  const away=V.root.position.clone().add(dirAV(A,V).multiplyScalar(5));await faceTo(V,away,0.1);for(let i=0;i<10;i++){await hop(V,V.root.position.clone().lerp(away,0.18),0.09,0.06)}V.root.visible=false}};
FIN['3x5']={name:'Shrinking Spell',async run(A,V){
  const cr=hold(A,PROPS.crook(A.white?MAT.w:MAT.b),'R',Math.PI);await armTo(A,'R',-1.6,undefined,0.25,ease.back);
  const tip=()=>cr.localToWorld(V3(0.05,0.45,0));sfx.magic();for(let i=0;i<6;i++){fxSpark(tip(),{n:5,color:0xc0a0ff,size:0.25,speed:0.8});await wait(0.06)}
  const beam=prop(new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1,8),MAT.magic));const s=tip(),t=headPos(V,-0.2);beam.position.copy(s).add(t).multiplyScalar(0.5);beam.scale.y=s.distanceTo(t);beam.lookAt(t);beam.rotateX(Math.PI/2);
  fxSpark(t,{n:30,color:0xd0b0ff,speed:1.5});await wait(0.3);beam.visible=false;setExpr(V,'shock');
  for(const k of [0.7,0.45,0.25]){sfx.bloop(k);const s0=V.root.scale.x;await tw(0.25,e=>V.root.scale.setScalar(lerp(s0,k,e)),ease.elastic);await wait(0.15)}
  fxText('teeny!',headPos(V,0.2),{size:0.5,color:'#d0b0ff'});await wait(0.3);await fatePop(V,{d:0.2})}};
// ---------------- ROOK ----------------
async function rookCannon(A){const c=prop(PROPS.cannon(),A.sway);c.position.set(0,A.h-0.05,0);c.scale.setScalar(0.01);A.props.push(c);sfx.creak();await tw(0.3,e=>{c.scale.setScalar(Math.max(0.01,e));c.position.y=A.h-0.05+e*0.08},ease.back);return c}
async function fireBall(A,c,t,d=0.3){const s=c.localToWorld(V3(0,0,0.34));sfx.boom();CAM.shake=0.4;fxPuff(s,{n:10,speed:1.2,size:0.4});fxSpark(s,{n:8,color:0xffa040,size:0.4});
  await tw(0.08,e=>c.position.z=-0.08*Math.sin(e*Math.PI));const b=prop(PROPS.ball());await tw(d,e=>{b.position.lerpVectors(s,t,e);b.position.y+=Math.sin(e*Math.PI)*0.15},ease.lin);return b}
FIN['4x1']={name:'Cannonball!',async run(A,V,{dir}){
  const c=await rookCannon(A);await wait(0.2);fxText('FIRE!',headPos(A,0.5),{size:0.6});const b=await fireBall(A,c,headPos(V,-0.2));
  fxText('KA-POW!',headPos(V,0.3));b.visible=false;await fateFlyOff(V,dir,{speed:7,up:4,d:1.2,spin:V3(-14,0,4)})}};
FIN['4x2']={name:'Steamroller',async run(A,V,{dir}){
  fxText('TIMBER!',headPos(A,0.3),{size:0.7});sfx.creak();await tilt(A,Math.PI/2,0,0.4,ease.in);sfx.thud();sfx.squash();CAM.shake=0.4;scaleTo(V,1.6,0.05,0.08);fxText('FLAT!',headPos(V,0.4));
  // roll forward over the knight (rolling the tipped tower about its own axis)
  const p0=A.root.position.clone(),p1=V.root.position.clone().addScaledVector(dir,0.6);sfx.rumble(1.1);
  await tw(1.1,e=>{A.root.position.lerpVectors(p0,p1,e);A.sway.rotation.y=e*8;A.sway.position.y=0.22},ease.io);
  A.sway.rotation.y=0;await tilt(A,0,0,0.35,ease.back);A.sway.position.y=0;await hop(A,p0,0.4,0.2);await fateFlat(V,{already:true,hold:0.3})}};
FIN['4x3']={name:'Spring Punch',async run(A,V,{dir}){
  const g=prop(PROPS.glove(),A.sway);A.props.push(g);g.position.set(0,A.h*0.6,0.2);g.userData.gl.position.z=0;g.userData.spring.scale.y=0.01;g.userData.spring.position.z=0;
  sfx.creak();await wait(0.3);const reach=A.root.position.distanceTo(V.root.position)-0.18;sfx.boing();
  await tw(0.12,e=>{g.userData.gl.position.z=reach*e;g.userData.spring.scale.y=Math.max(0.01,reach*e);g.userData.spring.position.z=reach*e/2},ease.out);
  sfx.punch();fxText('POW!',headPos(V,0.25),{size:1.1});CAM.shake=0.5;
  tw(0.3,e=>{g.userData.gl.position.z=reach*(1-e);g.userData.spring.scale.y=Math.max(0.01,reach*(1-e));g.userData.spring.position.z=reach*(1-e)/2},ease.elastic);
  await fateFlyOff(V,dir,{speed:6,up:5,d:1.2,spin:V3(0,25,3)})}};
FIN['4x4']={name:'Cannon Barrage',async run(A,V){
  const c=await rookCannon(A);for(let i=0;i<3;i++){const b=await fireBall(A,c,V.root.position.clone().setY(V.h*(0.75-i*0.2)),0.22);b.visible=false;fxText(['BOOM!','BAM!','KABOOM!'][i],headPos(V,0.2),{size:0.7+i*0.2});
    const M=V.white?MAT.w:MAT.b;fxBits(V.root.position.clone().setY(V.h*(0.8-i*0.2)),{n:8,mats:[M.body,M.body2],speed:2,up:2.5});setExpr(V,i<2?'shock':'dizzy');
    const s0=V.sway.scale.y;await tw(0.15,e=>V.sway.scale.y=lerp(s0,s0-0.22,e),ease.out);await wait(0.12)}
  await fateCrumble(V,{n:20})}};
FIN['4x5']={name:'The 1000 kg Sandbag',async run(A,V){
  const rope=prop(PROPS.rope());rope.position.copy(ahead(A,0.25)).setY(0);await armTo(A,'R',-2.9,-0.1,0.25);await armTo(A,'R',-2.2,-0.1,0.15);sfx.creak();fxText('heave!',headPos(A,0.4),{size:0.5,color:'#fff'});
  const sack=prop(PROPS.sack());const vp=V.root.position.clone();sack.position.set(vp.x,8,vp.z);sack.rotation.y=CAM.side>0?0:Math.PI;setExpr(V,'shock');
  await tw(0.25,e=>V.head.rotation.x=-0.6*e);sfx.whistle(0.7);await tw(0.6,e=>sack.position.y=8-(8-V.h*0.2)*e,ease.in);
  sfx.thud();sfx.squash();CAM.shake=1;fxText('THUD!',vp.clone().setY(1.4),{size:1.3});fxPuff(vp.clone().setY(0.1),{n:18,speed:2.5});scaleTo(V,1.6,0.05,0.08);
  await tw(0.15,e=>sack.position.y=V.h*0.2*(1-e)+0.05*e);await wait(0.5);await tw(0.6,e=>sack.position.y=0.05+e*8,ease.in);await fateFlat(V,{already:true,hold:0.3})}};
// ---------------- QUEEN ----------------
async function wandZap(A,t,col=0xfff080){const w=hold(A,PROPS.wand(),'R',Math.PI);await armTo(A,'R',-2.8,undefined,0.2,ease.back);sfx.magic();
  const tip=()=>w.localToWorld(V3(0,0.33,0));for(let i=0;i<5;i++){fxSpark(tip(),{n:4,color:col,size:0.25,speed:0.8});await wait(0.06)}await armTo(A,'R',-1.4,undefined,0.15,ease.in);
  const s=tip(),b=prop(new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})));b.scale.setScalar(0.4);sfx.zap();
  await tw(0.3,e=>{b.position.lerpVectors(s,t,e);fxSpark(b.position,{n:1,color:col,size:0.2,speed:0.3,life:0.4})},ease.lin);b.visible=false;fxSpark(t,{n:30,color:col,speed:2});return w}
FIN['5x1']={name:'Rubber Duck',async run(A,V,{dir}){
  await wandZap(A,headPos(V,-0.2));sfx.poof();fxPuff(V.root.position.clone().add(V3(0,0.3,0)),{n:20,size:0.7,speed:1.5});V.root.visible=false;
  const duck=prop(PROPS.duck());duck.position.copy(V.root.position);duck.rotation.y=V.root.rotation.y;fxText('QUACK!',headPos(V,0.1),{size:0.8,color:'#ffd23a'});sfx.quack();await wait(0.6);
  const away=duck.position.clone().addScaledVector(dir,4);duck.rotation.y=Math.atan2(dir.x,dir.z);const p0=duck.position.clone();sfx.quack(1.2);
  await tw(1.4,e=>{duck.position.lerpVectors(p0,away,e);duck.rotation.z=Math.sin(e*40)*0.25},ease.in);duck.visible=false}};
FIN['5x2']={name:'Carrot on a Stick',async run(A,V,{dir}){
  const w=hold(A,PROPS.wand(),'R',Math.PI);const car=PROPS.carrot();w.add(car);car.position.set(0,0.36,0);car.rotation.x=0;
  await armTo(A,'R',-1.7,undefined,0.3);setExpr(V,'happy');fxText('♥',headPos(V,0.3),{size:0.6,color:'#ff6080'});sfx.neigh();
  const sw=A.root.rotation.y;await tw(0.8,e=>{A.root.rotation.y=sw+Math.sin(e*TAU*1.5)*0.4;V.root.rotation.y=yawTo(V,A.root.position)+Math.sin(e*TAU*1.5)*0.4},ease.lin);
  // the carrot is thrown far away and the horse gallops after it
  const s=car.getWorldPosition(V3());w.remove(car);prop(car);const far=V.root.position.clone().addScaledVector(dir,7).setY(0);sfx.whoosh(0.6);fxText('FETCH!',headPos(A,0.4),{size:0.7});
  armTo(A,'R',-2.8,undefined,0.15);tw(0.8,e=>{car.position.lerpVectors(s,far,e);car.position.y+=Math.sin(e*Math.PI)*2;car.rotation.x=e*10},ease.lin);await wait(0.2);
  await faceTo(V,far,0.15);sfx.gallop();const p0=V.root.position.clone();await tw(1,e=>{V.root.position.lerpVectors(p0,far,e);V.root.position.y=Math.abs(Math.sin(e*30))*0.15;V.sway.rotation.x=Math.sin(e*30)*0.2},ease.in);V.root.visible=false}};
FIN['5x3']={name:'Royal Tornado',async run(A,V){
  fxText('WHIRL!',headPos(A,0.4),{size:0.7});sfx.wind(2.2);await spin(A,3,0.8,ease.in);const tor=prop(PROPS.tornado());const s=A.root.position.clone(),t=V.root.position.clone();tor.position.copy(s);tor.scale.setScalar(0.2);
  spin(A,1,0.5,ease.out);await tw(0.6,e=>{tor.position.lerpVectors(s,t,e);tor.scale.setScalar(0.2+e*0.8);tor.rotation.y+=0.4},ease.io);setExpr(V,'shock');
  const y0=V.root.rotation.y;await tw(1.2,e=>{tor.rotation.y+=0.5;V.root.rotation.y=y0+e*e*TAU*6;V.root.position.y=e*e*5;V.sway.rotation.z=e*0.6;tor.position.y=e*e*1.5;if(Math.random()<0.4)fxPuff(t.clone().setY(0.1),{n:1,size:0.4})},ease.lin);
  V.root.visible=false;await tw(0.3,e=>tor.scale.setScalar(1-e*0.99))}};
FIN['5x4']={name:'Piggy Bank',async run(A,V,{dir}){
  const w=hold(A,PROPS.wand(),'R',Math.PI);await armTo(A,'R',-2.4,undefined,0.25,ease.back);sfx.magic();fxText('UP!',headPos(V,0.3),{size:0.6});
  const p0=V.root.position.clone();setExpr(V,'shock');await tw(0.7,e=>{V.root.position.y=e*1.2;V.sway.rotation.x=e*Math.PI;fxSpark(V.root.position.clone().add(V3(0,0.4,0)),{n:1,color:0xfff080,size:0.3,speed:0.5})},ease.io);
  // upside-down tower: shake out the coins
  for(let i=0;i<3;i++){sfx.coins();await tw(0.3,e=>V.root.position.x=p0.x+Math.sin(e*TAU*2)*0.15,ease.lin);
    for(let k=0;k<5;k++){const c=PROPS.coin();fxBits(V.root.position.clone().add(V3(0,-0.1,0)),{n:1,geo:c.geometry,mat:MAT.brass,speed:0.8,up:0.5,life:1.8})}}
  fxText('CLINK!',p0.clone().setY(0.6),{size:0.7,color:'#ffe24a'});await wait(0.2);sfx.whoosh(0.6);await armTo(A,'R',-1.2,undefined,0.15);await fateFlyOff(V,dir,{speed:6,up:3,d:1.1,spin:V3(5,0,10)})}};
FIN['5x5']={name:'The Fan Slap',async run(A,V){
  const fan=hold(A,PROPS.fan(),'R',Math.PI);await armTo(A,'R',-1.6,-1.6,0.3,ease.back);fxText('Hmph!',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.2);
  await armTo(A,'R',-1.6,0.9,0.12,ease.in);sfx.slap();fxText('SLAP!',headPos(V,0.3),{size:1,color:'#ff8ad8'});CAM.shake=0.4;setExpr(V,'dizzy');
  const y0=V.root.rotation.y;sfx.drill();await tw(1.6,e=>{V.root.rotation.y=y0+(1-(1-e)*(1-e))*TAU*7;V.sway.rotation.z=Math.sin(e*25)*0.15*e},ease.lin);fxStars(V,1.4);await wait(0.3);
  await tilt(V,-1.5,0,0.4,ease.bounce);sfx.thud();await wait(0.4);await fateShrinkAway(V)}};
// ---------------- KING ----------------
FIN['6x1']={name:'Royal Seat',async run(A,V){
  fxText('Ahem.',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.3);const p0=A.root.position.clone(),t=V.root.position.clone();setExpr(V,'shock');
  await turn(A,A.root.rotation.y+Math.PI,0.3);await tw(0.5,e=>{A.root.position.lerpVectors(p0,t,e);A.root.position.y=Math.sin(e*Math.PI)*1+(e>0.5?V.h*0.1*(e-0.5):0)},ease.lin);
  sfx.squash();scaleTo(V,1.6,0.05,0.1,ease.out);fxText('SQUISH!',headPos(V,0.8));CAM.shake=0.5;await scaleTo(A,1.15,0.8,0.12);await scaleTo(A,1,1,0.3,ease.elastic);
  fxText('Much better.',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.5);await hop(A,p0,0.4,0.4);await fateFlat(V,{already:true,hold:0.2})}};
FIN['6x2']={name:'Royal Fanfare',async run(A,V,{dir}){
  const tr=hold(A,PROPS.trumpet(A.white?MAT.w:MAT.b),'R',Math.PI);await armTo(A,'R',-1.75,0.35,0.3);await wait(0.2);sfx.fanfare();
  for(let i=0;i<5;i++){fxText(['♪','♫','♪','TOOT!','TOOOT!'][i],headPos(A,0.1).addScaledVector(dir,0.4+i*0.25),{size:0.4+i*0.15,color:'#ffe24a'});await wait(0.15)}
  for(let i=0;i<5;i++)fxPuff(headPos(A,-0.15).addScaledVector(dir,0.4+i*0.25),{n:3,speed:2,size:0.3});setExpr(V,'shock');CAM.shake=0.6;
  // the blast rolls the knight away like tumbleweed
  const p0=V.root.position.clone(),p1=p0.clone().addScaledVector(dir,6);const ax=V3(dir.z,0,-dir.x);V.cut=true;
  await tw(1.4,e=>{V.root.position.lerpVectors(p0,p1,e);V.root.position.y=Math.abs(Math.sin(e*12))*0.25;V.sway.rotation.set(0,0,0);V.sway.rotateOnWorldAxis(ax,-e*22)},ease.in);V.root.visible=false}};
FIN['6x3']={name:'The Puppet Master',async run(A,V){
  // the king takes over the bishop's strings and makes him dance, then lets go
  await armTo(A,'R',-2.9,undefined,0.25);await armTo(A,'L',-2.9,undefined,0.25);fxText('Dance!',headPos(A,0.5),{size:0.6});V.stringLift=0;sfx.jig();
  const p0=V.root.position.clone();await tw(2,e=>{const t=e*16;V.root.position.y=Math.abs(Math.sin(t))*0.3;V.armR.rotation.x=-1.5-Math.sin(t)*1.3;V.armL.rotation.x=-1.5+Math.sin(t)*1.3;V.sway.rotation.z=Math.sin(t*0.5)*0.3;
    A.armR.rotation.x=-2.9+Math.sin(t)*0.3;A.armL.rotation.x=-2.9-Math.sin(t)*0.3;if(e>0.4)setExpr(V,'dizzy')},ease.lin);
  fxText('…oops.',headPos(A,0.5),{size:0.5,color:'#fff'});await all(armTo(A,'R',0,undefined,0.2),armTo(A,'L',0,undefined,0.2));sfx.snip();V.root.position.y=0;await fateCollapse(V)}};
FIN['6x4']={name:'Royal Golf',async run(A,V,{dir}){
  const club=hold(A,PROPS.scepter(A.white?MAT.w:MAT.b),'R',Math.PI);
  // a hole with a flag appears down the board
  const hp=V.root.position.clone().addScaledVector(dir,3.2);hp.x=clamp(hp.x,-4.3,4.3);hp.z=clamp(hp.z,-4.3,4.3);hp.y=0;const hole=prop(PROPS.hole());hole.position.copy(hp).setY(0.016);hole.scale.setScalar(0.6);const flag=prop(PROPS.flag());flag.position.copy(hp).add(V3(0.15,0,0));
  sfx.pop();await tilt(V,Math.PI/2,0,0.3,ease.bounce);V.sway.position.y=0.2;fxText('FORE!',headPos(A,0.3),{size:0.7});
  await armTo(A,'R',-0.2,1.6,0.35,ease.out);await armTo(A,'R',-0.2,-1.4,0.15,ease.in);sfx.clack(1.6);fxText('THWOCK!',headPos(V,-0.4));
  const p0=V.root.position.clone();await tw(1.1,e=>{V.root.position.lerpVectors(p0,hp,e);V.root.position.y=Math.sin(e*Math.PI)*2.5;V.sway.rotation.y=e*20},ease.lin);
  sfx.slide(false);await tw(0.3,e=>{V.root.scale.setScalar(1-e);V.root.position.y=-e*0.4});V.root.visible=false;sfx.fanfare(0.5);fxText('HOLE IN ONE!',hp.clone().setY(0.8),{size:1,color:'#7fffd0'});fxConfetti(hp.clone().setY(0.3),30);await wait(0.6)}};
FIN['6x5']={name:'Olé!',async run(A,V,{dir}){
  const cape=hold(A,PROPS.cape(),'R',1.4);cape.position.set(0,-0.02,0);await armTo(A,'R',-1.4,-0.6,0.3);
  await tw(0.6,e=>cape.rotation.y=Math.sin(e*TAU*2)*0.3,ease.lin);setExpr(V,'angry');fxText('GRRR!',headPos(V,0.3),{size:0.6});for(let i=0;i<2;i++){await hop(V,V.root.position.clone(),0.15,0.05);fxPuff(V.root.position.clone().setY(0.05),{n:3,size:0.3})}
  const p0=V.root.position.clone(),p1=p0.clone().addScaledVector(dir,-7);const side=V3(-dir.z,0,dir.x);const a0=A.root.position.clone();sfx.gallop();
  // the king steps aside at the last moment; the queen charges straight past and off the stage
  await tw(0.45,e=>{V.root.position.lerpVectors(p0,p1,e*0.35);A.root.position.copy(a0).addScaledVector(side,ease.io(Math.min(1,e*1.5))*0.45)},ease.in);
  fxText('OLÉ!',headPos(A,0.4),{size:1,color:'#ff6040'});sfx.cheer();
  const q0=V.root.position.clone();await tw(0.5,e=>V.root.position.lerpVectors(q0,p1,e),ease.lin);setExpr(V,'shock');await wait(0.4);sfx.whistle(0.8);await tw(0.6,e=>V.root.position.y=-6*e*e,ease.in);V.root.visible=false;
  await hop(A,a0,0.3,0.1)}};
// gaps: how close the attacker walks before the show starts
const FIN_GAP={'2x2':1.4,'4x1':1.6,'4x3':1.3,'4x4':1.6,'5x1':1.4,'5x2':1.1,'5x3':1.5,'5x4':1.4,'6x2':1.3,'6x5':1.5,'4x2':1.1,'2x3':1.1,'6x1':0.9,'3x2':1.1,'3x4':1.2,'3x5':1.3,'1x4':1.0};

// ---------- checkmate: the strings are cut and the curtain falls ----------
async function checkmateShow(K){
  const kp=K.root.position;camAction(kp.clone().add(V3(-0.6,0,0)),kp.clone().add(V3(0.6,0,0)),{top:2.9,lookY:1.2,yaw:0.2,elev:0.38});await wait(0.3);await turn(K,Math.atan2(CAM.pos.x-kp.x,CAM.pos.z-kp.z),0.5);await wait(0.1); // it turns to the audience for its big moment
 
  setExpr(K,'shock');await tw(0.3,e=>K.head.rotation.x=-0.5*e);
  const sc=prop(PROPS.scissors(2));const top=headPos(K,1.6);sc.position.copy(top).add(V3(0,4,0));sc.rotation.set(0,0,0);
  // build the scissors facing the camera
  sc.lookAt(camera.position.x,sc.position.y,camera.position.z);sfx.whistle(0.5);await tw(0.5,e=>sc.position.y=top.y+4*(1-e),ease.out);
  for(let i=0;i<3;i++){sfx.snip();const b=sc.userData.blades;await tw(0.12,e=>{b[0].rotation.z=-0.35*(1-e);b[1].rotation.z=0.35*(1-e)});await tw(0.12,e=>{b[0].rotation.z=-0.35*e;b[1].rotation.z=0.35*e})}
  fxText('SNIP!',headPos(K,0.9),{size:1});K.cut=true;tw(0.5,e=>sc.position.y=top.y+e*5,ease.in);setExpr(K,'sad');await tw(0.3,e=>K.head.rotation.x=-0.5+0.9*e);await wait(0.3);
  // the crown falls off and rolls away
  const cr=K.head.children.filter(m=>m.geometry===GEO.kCrown);const cg=prop(new THREE.Group());cr[0].getWorldPosition(cg.position);cg.rotation.y=K.root.rotation.y;
  for(const m of cr){const c=new THREE.Mesh(m.geometry,m.material);cg.add(c);m.visible=false}
  const c0=cg.position.clone(),c1=c0.clone().add(V3(0.8,0,0.6*CAM.side)).setY(0.05);sfx.clatter();
  tw(1.2,e=>{cg.position.lerpVectors(c0,c1,e);cg.position.y=lerp(c0.y,0.06,ease.bounce(e));cg.rotation.z=e*1.57;cg.rotation.y=e*6},ease.lin);
  await fateCollapseKeep(K);await wait(0.8)}
async function fateCollapseKeep(V){sfx.clatter();setExpr(V,'dizzy');await all(armTo(V,'R',0.2,-0.05,0.3,ease.bounce),armTo(V,'L',0.2,0.05,0.3,ease.bounce),tilt(V,0.5,0.3,0.5,ease.bounce),scaleTo(V,1.15,0.45,0.5,ease.bounce));sfx.thud()}
