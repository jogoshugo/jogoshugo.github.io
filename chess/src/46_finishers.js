// ===================== CAPTURE FINISHERS: one for every attacker x victim pair =====================
// Each runs with A (attacker) already facing V (victim) at a short distance and the camera close.
// They only move things around; afterwards the game hides the victim, resets the attacker and finishes the move.

// ---------- ways to leave the stage ----------
async function fateFlyOff(V,dir,o={}){const d=dir.clone().setY(0).normalize(),v=d.clone().multiplyScalar((o.speed||6)*0.62).add(V3(0,(o.up||5.5)*0.62,0)),w=(o.spin||V3(9,4,6)).clone().multiplyScalar(0.7).applyQuaternion(V.root.quaternion);setExpr(V,'shock');sfx.whistle(1.2);
  // knocked off its strings: it flies, lands where it lands and tumbles on until it lies still or has left the stage
  {const p=V.root.position;clearPath(p,d,0.9);camAction(p.clone().setY(0).addScaledVector(d,-0.5),p.clone().setY(0).addScaledVector(d,2.1),{top:1.7,k:3})}
  ragStart(V,{v,w});await settle(V,2.8);if(offStage(V)){sfx.twinkle();V.root.visible=false;await wait(0.3)}else await reelIn(V)}
async function fateTrapdoor(V,o={}){V.sink=true;const p=V.root.position.clone();const hole=prop(PROPS.hole());hole.position.set(p.x,0.016,p.z);hole.scale.setScalar(0.01);sfx.clunk();
  await tw(0.22,e=>hole.scale.setScalar(Math.max(0.01,e)),ease.back);setExpr(V,'shock');await wait(o.hang??0.5);setExpr(V,'sad');await wait(0.2);sfx.slide(false);
  // the arms fly up as it drops
  const R=ragStart(V,{hole:true,len:0.5,v:V3(0,-0.4,0)});const f=V3(1,0,0).applyQuaternion(V.root.quaternion);for(const [i,k] of [[2,1],[3,1]])R.parts[i].b.angularVelocity.set(-f.x*11*k,0,-f.z*11*k);
  await tw(0.75,()=>{},ease.lin,()=>V.root.position.y<-1.7);V.root.visible=false;ragStop(V);await tw(0.2,e=>hole.scale.setScalar(Math.max(0.01,1-e)))}
async function fateFlat(V,o={}){setExpr(V,'dizzy');if(!o.already)await scaleTo(V,1.5,0.06,0.1,ease.out);await wait(o.hold||0.5);
  // flat as a plate: a string takes it by the rim and it swings away
  V.cut=true;sfx.flutter();ragStart(V,{stiff:true});await reelIn(V,{d:1.3})}
async function fatePop(V,o={}){await tw(o.d||0.35,e=>V.root.scale.setScalar(Math.max(0.01,1-e)),ease.in);sfx.pop();fxConfetti(V.root.position.clone().add(V3(0,0.3,0)),46);fxText('POP!',headPos(V,0.1),{color:'#ff8ad8',size:0.8});V.root.visible=false;await wait(0.5)}
async function fateCrumble(V,o={}){const M=V.white?MAT.w:MAT.b;sfx.crash();CAM.shake=Math.max(CAM.shake,0.35);V.root.updateWorldMatrix(true,true);const mid=V.sway.localToWorld(V3(0,V.h*0.45,0));breakUp(V,{speed:o.speed,up:o.up,dir:o.dir,dirK:o.dirK});
  fxBits(mid,{n:o.n||14,mats:[M.body,M.body2,M.accent,M.trim],speed:1.8,up:2.6,life:2.6,size:0.7});fxPuff(mid,{n:10});await wait(o.after??1.5)}
async function fateCollapse(V){setExpr(V,'dizzy');sfx.clatter();const b=V3(0,0,1).applyQuaternion(V.root.quaternion),s=Math.random()-0.5;
  // nothing holds it up any more
  if(!V.cut)cutStrings(V,V.root.position.y+V.h+0.35);V.cut=true;await all(scaleTo(V,1.05,0.9,0.12,ease.out),armTo(V,'R',0.2,-0.05,0.2,ease.bounce),armTo(V,'L',0.2,0.05,0.2,ease.bounce),tw(0.2,e=>V.head.rotation.x=0.55*e));await scaleTo(V,1,1,0.08);
  ragStart(V,{fall:V3(-b.x-b.z*s,0,-b.z+b.x*s),w:V3(-b.z*0.5,s*2,b.x*0.5)});await settle(V,2);await wait(0.3);await reelIn(V)}
async function fateShrinkAway(V,d=0.4){if(V.rag){await settle(V,1.1);await reelIn(V);return}fxPuff(V.root.position.clone().add(V3(0,0.15,0)),{n:6,size:0.42});await tw(d,e=>V.root.scale.setScalar(Math.max(0.01,1-e)));V.root.visible=false}
async function swing(P,side='R',d=0.32,hit=-0.95){const k=side==='R'?1:-1,y=P.root.rotation.y;await all(armTo(P,side,-2.8,undefined,d*0.6,ease.out),tw(d*0.6,e=>{P.root.rotation.y=y-k*0.35*e;P.sway.rotation.x=-0.16*e},ease.out));
  await all(armTo(P,side,hit,undefined,d*0.4,ease.in),tw(d*0.4,e=>{P.root.rotation.y=y-k*0.35+k*0.55*e;P.sway.rotation.x=-0.16+0.38*e},ease.in));tw(0.22,e=>{P.root.rotation.y=y+k*0.2*(1-e);P.sway.rotation.x=0.22*(1-e)},ease.out)}

const FIN={};
// ---------------- PAWN ----------------
FIN['1x1']={name:'Snip Snip!',async run(A,V,{dir}){
  const sc=hold(A,PROPS.scissors(0.7),'R');sc.children.forEach(m=>m.position.y+=0.085);await armTo(A,'R',-2.7,undefined,0.3,ease.back);
  // the pawn hops up twice and snips the strings above the victim
  await stepIn(A,V,0.55,0.25,0.1);const b=sc.userData.blades;
  for(let i=0;i<2;i++){const p=A.root.position.clone();await all(hop(A,p,0.42,0.42),(async()=>{await wait(0.1);sfx.snip();await tw(0.1,e=>{b[0].rotation.z=-0.35*(1-e);b[1].rotation.z=0.35*(1-e)});fxText('SNIP!',headPos(V,0.6),{size:0.7});await tw(0.1,e=>{b[0].rotation.z=-0.35*e;b[1].rotation.z=0.35*e})})())}
  stepIn(A,V,0.95,0.3,0.15);await fateCollapse(V)}};
FIN['1x2']={name:'Frying Pan',async run(A,V){
  hold(A,PROPS.pan());await armTo(A,'R',-2.9,undefined,0.3,ease.back);await all(stepIn(A,V,0.8,0.26,0.3),(async()=>{await wait(0.13);await armTo(A,'R',-1.95,undefined,0.13,ease.in)})());
  sfx.bonk();fxText('BONK!',headPos(V,0.25));setExpr(V,'dizzy');fxStars(V,1.8);armTo(A,'R',-2.3,undefined,0.15).then(()=>stepIn(A,V,1,0.25,0.1));
  const h0=V.head.rotation.y;await tw(1.0,e=>V.head.rotation.y=h0+e*TAU*3,ease.out);await wait(0.2);
  await fallBack(V,0.45,ease.bounce);await wait(0.35);await fateShrinkAway(V)}};
FIN['1x3']={name:'Banana Peel',async run(A,V,{dir}){
  const peel=PROPS.banana();const s=ahead(A,0.25).setY(0.45);peel.position.copy(s);prop(peel);const tgt=between(A,V,0.66).setY(0.02);sfx.whoosh(0.3);
  await armTo(A,'R',-2.2,undefined,0.15);await tw(0.45,e=>{peel.position.lerpVectors(s,tgt,e);peel.position.y=lerp(s.y,0.02,e)+Math.sin(e*Math.PI)*0.5;peel.rotation.y=e*8},ease.lin);sfx.splat(0.3);armTo(A,'R',0,undefined,0.3);
  setExpr(V,'happy');await wait(0.2);await hop(V,tgt.clone().setY(0),0.28,0.2);peel.scale.y=0.15;sfx.slip();setExpr(V,'shock');fxText('WHOOPS!',headPos(V,0.3),{size:0.8,color:'#ffe24a'});
  // the feet shoot out from under it, the peel flies off to the side, and it lands flat on its back
  const p0=V.root.position.clone(),q0=peel.position.clone(),sd=V3(-dir.z,0,dir.x).multiplyScalar(-0.7).addScaledVector(dir,-0.1);peel.scale.y=1;tw(0.55,e=>{peel.position.copy(q0).addScaledVector(sd,e);peel.position.y=0.02+Math.sin(e*Math.PI)*0.7;peel.rotation.y=e*14},ease.out);
  const ax=V3(1,0,0).applyQuaternion(V.root.quaternion);ragStart(V,{v:dir.clone().multiplyScalar(0.5).add(V3(0,2.5,0)),w:ax.multiplyScalar(-3.4)});await landed(V,1.2);setExpr(V,'dizzy');await wait(0.8);await fateShrinkAway(V)}};
FIN['1x4']={name:'The Trapdoor Lever',async run(A,V){
  const lv=prop(PROPS.lever());lv.position.copy(ahead(A,0.36));lv.rotation.y=A.root.rotation.y;await wait(0.15);
  await armTo(A,'R',-0.95,-0.1,0.25);sfx.creak();await all(tw(0.3,e=>lv.userData.stick.rotation.x=lerp(-0.6,0.6,e),ease.back),armTo(A,'R',-1.35,-0.1,0.3),tilt(A,0.38,0,0.3));fxText('CLUNK!',ahead(A,0.2,0.7),{size:0.7});
  tilt(A,0,0,0.3);armTo(A,'R',0,undefined,0.3);await fateTrapdoor(V,{hang:0.7})}};
FIN['1x5']={name:'Pie in the Face',async run(A,V){
  const pie=hold(A,PROPS.pie(),'R',0);pie.position.y=-0.06;await armTo(A,'R',-2.6,undefined,0.3,ease.back);await wait(0.15);
  const s=pie.getWorldPosition(V3());A.handR.remove(pie);prop(pie);pie.position.copy(s);const tgt=facePt(V,A,0,0.05);
  armTo(A,'R',-1.2,undefined,0.15);sfx.whoosh(0.4);await tw(0.35,e=>{pie.position.lerpVectors(s,tgt,e);pie.position.y+=Math.sin(e*Math.PI)*0.3;pie.rotation.set(e*Math.PI/2,Math.atan2(tgt.x-s.x,tgt.z-s.z),0,'YXZ')},ease.lin);
  sfx.splat(1);fxText('SPLAT!',headPos(V,0.35),{color:'#fff7e0'});pie.visible=false;
  const sp=PROPS.splat();V.head.add(sp);V.props.push(sp);sp.position.set(0,0.1,0.1);sp.rotation.x=Math.PI/2;sp.scale.set(1.25,0.7,1.15);
  fxBits(tgt,{n:12,mat:MAT.cream,shape:'ball',speed:1.4,up:2,size:0.8});setExpr(V,'dizzy');
  await spin(V,2,1,ease.out);await fallBack(V,0.4,ease.bounce);await wait(0.5);await fateShrinkAway(V)}};
// ---------------- KNIGHT ----------------
FIN['2x1']={name:'Horse Kick',async run(A,V,{dir}){
  await turn(A,A.root.rotation.y+Math.PI,0.3);fxText('HEE-HAW?',headPos(A,0.3),{size:0.6,color:'#fff'});sfx.neigh();await wait(0.3);
  A.tail.rotation.x=-0.8;const back=await backKick(A,V);fxText('KICK!',between(A,V,0.6).setY(0.9));CAM.shake=0.4;
  back();await fateFlyOff(V,dir,{speed:5,up:7,d:1.5,spin:V3(14,0,8)})}};
FIN['2x2']={name:'The Joust',async run(A,V,{dir}){
  const MA=A.white?MAT.w:MAT.b,MV=V.white?MAT.w:MAT.b;hold(A,PROPS.lance(MA),'R',Math.PI/2);hold(V,PROPS.lance(MV),'R',Math.PI/2);
  await all(armTo(A,'R',-0.4,undefined,0.3),armTo(V,'R',-0.4,undefined,0.3));
  const back=A.root.position.clone().addScaledVector(dir,-0.6),vb=V.root.position.clone().addScaledVector(dir,0.4);await all(hop(A,back,0.35,0.15),hop(V,vb,0.35,0.15));
  sfx.trumpetCall();await wait(0.5);sfx.gallop();const meet=between(A,V,0.62);
  await all(hop(A,meet.clone().addScaledVector(dir,-0.45),0.5,0.18),hop(V,meet.clone().addScaledVector(dir,0.45),0.5,0.18));
  sfx.clang();fxText('CLANG!',meet.clone().setY(0.8));fxSpark(meet.clone().setY(0.6),{n:20,color:0xffe080});CAM.shake=0.5;setExpr(V,'dizzy');
  V.props.forEach(p=>p.parent&&p.parent.remove(p));ragStart(V,{v:dir.clone().multiplyScalar(1.6).add(V3(0,3.2,0)),w:V3(dir.z*2,14,-dir.x*2)});
  await settle(V,2.2);await wait(0.2);await fateShrinkAway(V)}};
FIN['2x3']={name:'Pancake Jump',async run(A,V){
  const p0=await pancake(A,V);await hop(A,p0,0.4,0.5);await fateFlat(V,{already:true,hold:0.3})}};
FIN['2x4']={name:'The Lasso',async run(A,V,{dir}){
  const ring=prop(PROPS.lasso());const hc=()=>headPos(A,0.35);ring.position.copy(hc());sfx.whirl();
  await tw(0.9,e=>{const a=e*TAU*4;ring.position.copy(hc()).add(V3(Math.cos(a)*0.12,0,Math.sin(a)*0.12));ring.scale.setScalar(1+e*0.35)},ease.lin);
  // over the battlements first, then down around the tower
  const s=ring.position.clone(),over=V.root.position.clone().setY(V.h+0.14);sfx.whoosh(0.4);await tw(0.35,e=>{ring.position.lerpVectors(s,over,e);ring.position.y+=Math.sin(e*Math.PI)*0.4},ease.lin);
  const rope=prop(new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.01,1,5),MAT.rope));const upd=()=>{const a=ahead(A,0.36,A.h*0.68+A.root.position.y),c=ring.getWorldPosition(V3()),b=c.clone().addScaledVector(dirAV(V,A),0.24);rope.position.copy(a).add(b).multiplyScalar(0.5);rope.scale.y=a.distanceTo(b);rope.lookAt(b);rope.rotateX(Math.PI/2)};upd();
  armTo(V,'R',0,-0.02,0.1);armTo(V,'L',0,0.02,0.1);await tw(0.3,e=>{ring.position.y=lerp(over.y,V.h*0.52,e);upd()},ease.in);await tw(0.1,e=>{ring.scale.setScalar(1.35-0.12*e);upd()});V.sway.attach(ring);setExpr(V,'shock');sfx.neigh();fxText('YEE-HAW!',headPos(A,0.4),{size:0.7});
  await tilt(A,-0.4,0,0.15);const y0=V.root.rotation.y;await tw(0.8,e=>{V.root.rotation.y=y0+e*TAU*2;V.sway.rotation.x=-e*1.4;upd()},ease.in);
  tilt(A,0,0,0.3);rope.visible=false;ring.visible=false;await fateCrumble(V)}};
FIN['2x5']={name:'The Big Sneeze',async run(A,V,{dir}){
  for(const t of ['AH…','AH…']){fxText(t,headPos(A,0.35),{size:0.6,color:'#fff'});sfx.sniff();await tilt(A,-0.35,0,0.3);await wait(0.15)}
  await tilt(A,0.45,0,0.08,ease.in);sfx.sneeze();fxText('CHOO!',between(A,V,0.4).setY(1),{size:1.1,color:'#9fe8ff'});CAM.shake=0.7;
  for(let i=0;i<4;i++)fxPuff(headPos(A,-0.2).addScaledVector(dir,0.3+i*0.2),{n:6,speed:2.5,size:0.4});
  tilt(A,0,0,0.4,ease.bounce);setExpr(V,'shock');await fateFlyOff(V,dir,{speed:7,up:3.5,d:1.2,spin:V3(3,12,10)})}};
// ---------------- BISHOP ----------------
FIN['3x1']={name:'Bonk, Bonk, Bonk',async run(A,V){
  hold(A,PROPS.crook(A.white?MAT.w:MAT.b),'R');await all(armTo(A,'R',-2.4,undefined,0.2),stepIn(A,V,0.7,0.2,0.08));V.sink=true;
  const hole=prop(PROPS.hole());hole.position.copy(V.root.position).setY(0.014);hole.scale.setScalar(0.01);
  for(let i=0;i<3;i++){await swing(A,'R',0.34,[-1.72,-1.42,-1.12][i]);sfx.bonk(1+i*0.15);fxText(['BONK!','BONK!!','BONK!!!'][i],headPos(V,0.35),{size:0.7+i*0.15});setExpr(V,i<2?'shock':'dizzy');hole.scale.setScalar(0.52);
    const y0=V.root.position.y;await tw(0.12,e=>V.root.position.y=y0-0.22*e,ease.out);fxPuff(V.root.position.clone().setY(0.02),{n:5,speed:0.8,size:0.4});await wait(0.08)}
  await wait(0.2);sfx.pop();await tw(0.3,e=>V.root.position.y=-0.66-0.6*e,ease.in);V.root.visible=false}};
FIN['3x2']={name:'Get Off the Stage!',async run(A,V,{dir}){
  const side=V3(-dir.z,0,dir.x);if(side.z*CAM.side<0)side.negate();side.negate();// the hook comes from the far side
  await armTo(A,'R',-1.5,-0.9,0.25,ease.back);fxText('OFF!',headPos(A,0.35),{size:0.7});
  const hk=PROPS.hook();hk.rotation.y=Math.atan2(-side.z,side.x);const vp=V.root.position.clone(),above=vp.clone().setY(V.h+0.12),start=above.clone().addScaledVector(side,5);hk.position.copy(start);prop(hk);
  sfx.slide(true);turn(V,Math.atan2(side.x,side.z),0.35);await tw(0.5,e=>hk.position.lerpVectors(start,above,e),ease.out);setExpr(V,'shock');await wait(0.12);const neck=PUP.knight.d.neck+0.03;await tw(0.18,e=>hk.position.y=lerp(above.y,neck,e),ease.in);sfx.boing();await wait(0.2);
  // caught by the neck and pulled off, feet dragging behind
  const h0=hk.position.clone();sfx.whoosh(0.6);
  await tw(0.6,e=>{const off=side.clone().multiplyScalar(6*e),t=Math.min(1,e*8)*0.5;hk.position.copy(h0).add(off);V.sway.rotation.x=t;V.root.position.copy(vp).add(off).addScaledVector(side,-Math.sin(t)*neck);V.root.position.y=neck*(1-Math.cos(t))},ease.in);V.root.visible=false}};
FIN['3x3']={name:'Mitre Frisbee',async run(A,V,{dir}){
  const hat=A.head.children.find(m=>m.geometry===GEO.bMitre);const hw=hat.getWorldPosition(V3());const fr=new THREE.Mesh(hat.geometry,hat.material);fr.position.copy(hw);prop(fr);hat.visible=false;
  await armTo(A,'R',-1.4,-1.2,0.2);sfx.whoosh(0.5);const tgt=facePt(V,A,0.08,0.14),up=hw.clone().setY(hw.y+0.25);
  await tw(0.45,e=>{fr.position.lerpVectors(hw,tgt,e);fr.position.y+=Math.sin(e*Math.PI)*0.3;fr.rotation.set(1.2*Math.min(1,e*4),e*20,0)},ease.lin);sfx.clang();fxText('THWACK!',headPos(V,0.4),{size:0.8});
  dropHat(V,dir.clone().multiplyScalar(1.7).add(V3(dir.z*0.5,2.6,-dir.x*0.5)),V3(dir.z*9,3,-dir.x*9));
  // the frisbee comes back to its owner while the victim spins like a top and drills into the floor
  tw(0.6,e=>{fr.position.lerpVectors(tgt,hw,e);fr.position.y+=Math.sin(e*Math.PI)*0.45;fr.rotation.set(1.2*(1-e),20+e*20,0)},ease.lin).then(()=>{fr.visible=false;hat.visible=true});
  setExpr(V,'dizzy');sfx.drill();const y0=V.root.rotation.y;V.sink=true;const hole=PROPS.hole();hole.position.copy(V.root.position).setY(0.014);hole.scale.setScalar(0.01);prop(hole);
  await tw(1.6,e=>{V.root.rotation.y=y0+e*e*TAU*10;V.sway.rotation.z=Math.sin(e*40)*0.1*(1-e);hole.scale.setScalar(clamp((e-0.2)*3,0.01,0.7));V.root.position.y=-Math.max(0,e-0.35)*2;if(Math.random()<0.3)fxPuff(V.root.position.clone().setY(0.02),{n:1,size:0.3})},ease.lin);V.root.visible=false}};
FIN['3x4']={name:'Ding Dong',async run(A,V){
  await armTo(A,'R',-2.9,undefined,0.25,ease.back);fxText('RING!',headPos(A,0.4),{size:0.6});
  const bell=PROPS.bell();const vp=V.root.position.clone();bell.position.set(vp.x,7,vp.z);bell.scale.set(1.05,1.25,1.05);prop(bell);sfx.whistle(0.6);armTo(V,'R',0,-0.05,0.3);armTo(V,'L',0,0.05,0.3);
  await tw(0.55,e=>bell.position.y=7-6.97*e,ease.in);sfx.dong();CAM.shake=0.9;fxText('DONNNG!',vp.clone().setY(1.5),{size:1.2,life:1.2});V.root.visible=false;
  await tw(0.6,e=>{bell.rotation.z=Math.sin(e*30)*0.04*(1-e);bell.position.y=0.03+Math.abs(bell.rotation.z)*0.5},ease.lin);await wait(0.3);
  // lift the bell: a tiny, dazed rook runs off squeaking
  V.root.visible=true;V.root.scale.setScalar(0.3);setExpr(V,'dizzy');await tw(0.5,e=>bell.position.y=0.03+e*7,ease.in);sfx.squeak();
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
  await tw(0.08,e=>c.position.z=-0.08*Math.sin(e*Math.PI));const b=PROPS.ball();b.position.copy(s);prop(b);await tw(d,e=>{b.position.lerpVectors(s,t,e);b.position.y+=Math.sin(e*Math.PI)*0.15},ease.lin);return b}
FIN['4x1']={name:'Cannonball!',async run(A,V,{dir}){
  const c=await rookCannon(A);await wait(0.2);fxText('FIRE!',headPos(A,0.5),{size:0.6});const b=await fireBall(A,c,bodyPt(V,A,0.68,0.08));
  fxText('KA-POW!',headPos(V,0.3));toss(b,{v:dir.clone().multiplyScalar(-1.2).add(V3(dir.z*0.8,1.5,-dir.x*0.8)),mass:0.6,bounce:0.35,sound:()=>sfx.clunk()});await fateFlyOff(V,dir,{speed:7,up:4,d:1.2,spin:V3(-14,0,4)})}};
FIN['4x2']={name:'Steamroller',async run(A,V,{dir}){
  // the tower topples sideways, right across the lane, and rolls over the knight like a garden roller
  const right=fwd(A).cross(V3(0,1,0)),far=right.x*CAM.actP.x+right.z*CAM.actP.z<0?1:-1,side=right.multiplyScalar(far),p0=A.root.position.clone(),R=0.18,L=lie(A)*far;fxText('TIMBER!',headPos(A,0.3),{size:0.7});sfx.creak();A.sway.rotation.order='ZYX';armTo(A,'R',0,-0.02,0.3);armTo(A,'L',0,0.02,0.3);
  await tw(0.55,e=>{A.sway.rotation.z=e*L;A.root.position.copy(p0).addScaledVector(side,e*A.h*0.5)},ease.in);sfx.thud();CAM.shake=0.4;await wait(0.2);
  camAction(p0,V.root.position.clone().addScaledVector(dir,0.6),{top:1.5,r:0.5});const q0=A.root.position.clone(),vp=V.root.position.clone(),d0=p0.distanceTo(vp),len=d0+0.75;sfx.rumble(1.2);let hit=false,low=9;
  const roll=x=>{A.root.position.copy(q0).addScaledVector(dir,x);A.sway.rotation.y=x/R;const gap=d0-x-R; // from the roller's front to the knight's middle
    if(gap<0.2){low=Math.min(low,V.h*clamp((gap+0.12)/0.32,0,1));press(V,low)}const over=clamp(1-Math.abs(d0-x)/0.42,0,1);A.root.position.y=0.07*over;if(!hit&&gap<0){hit=true;sfx.squash();fxText('FLAT!',vp.clone().setY(0.9))}};
  await tw(1.2,e=>roll(len*e),ease.io);await wait(0.15);sfx.rumble(0.8);await tw(0.8,e=>roll(len*(1-e)),ease.io);
  const y1=A.sway.rotation.y%TAU;A.sway.rotation.y=y1;const p1=A.root.position.clone();await tw(0.4,e=>{A.sway.rotation.z=(1-e)*L;A.sway.rotation.y=y1*(1-e);A.root.position.lerpVectors(p1,p0,Math.min(1,e))},ease.io);A.sway.rotation.set(0,0,0,'XYZ');sfx.clunk();await fateFlat(V,{already:true,hold:0.3})}};
FIN['4x3']={name:'Spring Punch',async run(A,V,{dir}){
  const g=prop(PROPS.glove(),A.sway),{gl,spring}=g.userData;A.props.push(g);const z0=0.34,y=A.h*0.62;g.position.set(0,y,z0);const ext=x=>{gl.position.z=x;const l=Math.max(0.02,x+z0-0.24);spring.scale.y=l;spring.position.z=x-0.12-l/2};ext(0);
  sfx.creak();await tw(0.3,e=>g.scale.setScalar(Math.max(0.01,e)),ease.back);await wait(0.1);const reach=A.root.position.distanceTo(V.root.position)-z0-0.11-0.12;sfx.boing();
  await tw(0.12,e=>ext(reach*e),ease.out);
  sfx.punch();fxText('POW!',headPos(V,0.25),{size:1.1});CAM.shake=0.5;
  tw(0.35,e=>ext(reach*(1-e)),ease.elastic);
  await fateFlyOff(V,dir,{speed:6,up:5,d:1.2,spin:V3(0,25,3)})}};
FIN['4x4']={name:'Cannon Barrage',async run(A,V){
  const c=await rookCannon(A);for(let i=0;i<3;i++){const b=await fireBall(A,c,bodyPt(V,A,V.h*V.sway.scale.y*0.72,0.09),0.22);const d=dirAV(A,V);toss(b,{v:d.clone().multiplyScalar(-1).add(V3(d.z*(i-1),1.6,-d.x*(i-1))),mass:0.6,bounce:0.35,sound:()=>sfx.clunk()});fxText(['BOOM!','BAM!','KABOOM!'][i],headPos(V,0.2),{size:0.7+i*0.2});
    const M=V.white?MAT.w:MAT.b;fxBits(V.root.position.clone().setY(V.h*V.sway.scale.y),{n:8,mats:[M.body,M.body2],speed:2,up:2.5});setExpr(V,i<2?'shock':'dizzy');
    const s0=V.sway.scale.y;await tw(0.15,e=>V.sway.scale.y=lerp(s0,s0-0.22,e),ease.out);await wait(0.12)}
  await fateCrumble(V,{n:20})}};
FIN['4x5']={name:'The 1000 kg Sandbag',async run(A,V){
  const rope=PROPS.rope(),rp=ahead(A,0.29);rope.position.copy(rp).setY(4.35);prop(rope);const pull=async(a,b,d)=>{const y=rope.position.y;await all(armTo(A,'R',b,-0.1,d),tw(d,e=>rope.position.y=y-(b>a?0.16*e:0)))};await armTo(A,'R',-2.2,-0.1,0.25);await pull(-2.2,-1.3,0.2);await armTo(A,'R',-2.2,-0.1,0.12);await pull(-2.2,-1.3,0.15);sfx.creak();fxText('heave!',headPos(A,0.4),{size:0.5,color:'#fff'});
  const sack=PROPS.sack();const vp=V.root.position.clone();sack.position.set(vp.x,8,vp.z);sack.rotation.y=Math.atan2(CAM.pos.x-vp.x,CAM.pos.z-vp.z);prop(sack);setExpr(V,'shock');
  await tw(0.25,e=>V.head.rotation.x=-0.6*e);sfx.whistle(0.7);await tw(0.6,e=>{sack.position.y=8-7.92*e;press(V,sack.position.y-0.03)},ease.in);
  sfx.thud();sfx.squash();CAM.shake=1;fxText('THUD!',vp.clone().setY(1.4),{size:1.3});fxPuff(vp.clone().setY(0.1),{n:18,speed:2.5});
  await tw(0.09,e=>sack.scale.set(1+0.12*e,1-0.16*e,1+0.12*e),ease.out);await tw(0.2,e=>sack.scale.set(1.12-0.12*e,0.84+0.16*e,1.12-0.12*e),ease.back);await wait(0.4);await tw(0.6,e=>sack.position.y=0.08+e*8,ease.in);await fateFlat(V,{already:true,hold:0.3})}};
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
  spin(A,1,0.5,ease.out);await tw(0.6,e=>{tor.position.lerpVectors(s,t,e);tor.scale.set(0.6+e*0.4,0.2+e*0.8,0.6+e*0.4);tor.rotation.y+=0.4},ease.io);setExpr(V,'shock');
  const y0=V.root.rotation.y;await tw(1.2,e=>{tor.rotation.y+=0.5;V.root.rotation.y=y0+e*e*TAU*6;V.root.position.y=e*e*5;V.sway.rotation.z=e*0.6;tor.position.y=e*e*5;if(Math.random()<0.4)fxPuff(t.clone().setY(0.1),{n:1,size:0.4})},ease.lin);
  V.root.visible=false;await tw(0.3,e=>tor.scale.setScalar(1-e*0.99))}};
FIN['5x4']={name:'Piggy Bank',async run(A,V,{dir}){
  hold(A,PROPS.wand(),'R',Math.PI);await armTo(A,'R',-2.4,undefined,0.25,ease.back);sfx.magic();fxText('UP!',headPos(V,0.3),{size:0.6});frameUp(A,V,1.95);
  const p0=V.root.position.clone();setExpr(V,'shock');await tw(0.7,e=>{V.root.position.y=e*0.55;tumble(V,e*Math.PI);fxSpark(V.root.position.clone().add(V3(0,0.5,0)),{n:1,color:0xfff080,size:0.3,speed:0.5})},ease.io);
  // upside-down tower: shake out the coins
  for(let i=0;i<3;i++){sfx.coins();await tw(0.3,e=>{V.root.position.x=p0.x+Math.sin(e*TAU*2)*0.12;V.root.position.y=0.55+Math.abs(Math.sin(e*TAU*2))*0.08},ease.lin);
    for(let k=0;k<5;k++){const c=PROPS.coin();fxBits(V.root.position.clone().setY(0.5),{n:1,geo:c.geometry,mat:MAT.brass,speed:0.9,up:0.5,life:4,bounce:0.4,sound:v=>v>1.2&&sfx.clack(2.6)})}}
  fxText('CLINK!',p0.clone().setY(0.6),{size:0.7,color:'#ffe24a'});await wait(0.2);sfx.whoosh(0.6);await armTo(A,'R',-1.2,undefined,0.15);await fateFlyOff(V,dir,{speed:6,up:3,d:1.1,spin:V3(5,0,10)})}};
FIN['5x5']={name:'The Fan Slap',async run(A,V){
  const fan=hold(A,PROPS.fan(),'R',Math.PI);await armTo(A,'R',-1.95,-1.3,0.3,ease.back);fxText('Hmph!',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.2);const y1=A.root.rotation.y;
  await all(armTo(A,'R',-1.95,0.15,0.13,ease.in),tw(0.13,e=>A.root.rotation.y=y1+0.18*e));sfx.slap();fxText('SLAP!',headPos(V,0.3),{size:1,color:'#ff8ad8'});CAM.shake=0.4;setExpr(V,'dizzy');all(armTo(A,'R',-1.95,0.7,0.12,ease.out),tw(0.25,e=>A.root.rotation.y=y1+0.18*(1-e))).then(()=>all(armTo(A,'R',-0.6,undefined,0.4),stepIn(A,V,0.95,0.35,0.05)));
  const y0=V.root.rotation.y;sfx.drill();await tw(1.6,e=>{V.root.rotation.y=y0+(1-(1-e)*(1-e))*TAU*7;V.sway.rotation.z=Math.sin(e*25)*0.12*e},ease.lin);fxStars(V,1.4);await wait(0.3);
  await fallBack(V,0.4,ease.bounce);await wait(0.4);await fateShrinkAway(V)}};
// ---------------- KING ----------------
FIN['6x1']={name:'Royal Seat',async run(A,V){
  fxText('Ahem.',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.3);setExpr(V,'shock');await turn(A,A.root.rotation.y+Math.PI,0.3);
  const p0=await pancake(A,V,{word:'SQUISH!'});
  fxText('Much better.',headPos(A,0.4),{size:0.5,color:'#fff'});await wait(0.5);await hop(A,p0,0.4,0.4);await fateFlat(V,{already:true,hold:0.2})}};
FIN['6x2']={name:'Royal Fanfare',async run(A,V,{dir}){
  hold(A,PROPS.trumpet(A.white?MAT.w:MAT.b),'R',Math.PI);await armTo(A,'R',-1.75,0.35,0.3);await wait(0.2);sfx.fanfare();
  for(let i=0;i<4;i++){fxText(i<3?['♪','♫','♪'][i]:'TOOOT!',i<3?headPos(A,0.15+i*0.16).addScaledVector(dir,0.5+i*0.05):headPos(V,0.4),{size:i<3?0.4:0.9,color:'#ffe24a'});await wait(0.2)}
  for(let i=0;i<5;i++)fxPuff(headPos(A,-0.05).addScaledVector(dir,0.85+i*0.12),{n:1,speed:1.2,size:0.3});setExpr(V,'shock');CAM.shake=0.6;
  // the blast rolls the knight away like tumbleweed
  
  {const p=V.root.position.clone().setY(0);clearPath(p,dir,0.9);camAction(p.clone().addScaledVector(dir,-0.6),p.clone().addScaledVector(dir,2.1),{top:1.7,k:3})}
  ragStart(V,{v:dir.clone().multiplyScalar(2.5).add(V3(0,2.4,0)),w:V3(dir.z*11,2,-dir.x*11),pull:R=>{if(R.t<0.7)for(const {b} of R.parts){b.force.x+=dir.x*3*b.mass;b.force.z+=dir.z*3*b.mass}}});await settle(V,2.4);await reelIn(V)}};
FIN['6x3']={name:'The Puppet Master',async run(A,V){
  // the king takes over the bishop's strings and makes him dance, then lets go
  await armTo(A,'R',-2.9,undefined,0.25);await armTo(A,'L',-2.9,undefined,0.25);fxText('Dance!',headPos(A,0.5),{size:0.6});V.stringLift=0;sfx.jig();
  await tw(2,e=>{const t=e*Math.PI*5;V.root.position.y=Math.abs(Math.sin(t))*0.3;V.armR.rotation.x=-1.5-Math.sin(t)*1.3;V.armL.rotation.x=-1.5+Math.sin(t)*1.3;V.sway.rotation.z=Math.sin(t*0.4)*0.3;
    A.armR.rotation.x=-2.9+Math.sin(t)*0.3;A.armL.rotation.x=-2.9-Math.sin(t)*0.3;if(e>0.4)setExpr(V,'dizzy')},ease.lin);
  fxText('…oops.',headPos(A,0.5),{size:0.5,color:'#fff'});await all(armTo(A,'R',0,undefined,0.2),armTo(A,'L',0,undefined,0.2));sfx.snip();await fateCollapse(V)}};
// the victim keels over away from the attacker and shows it the soles of its feet, like a ball on a tee
const teeUp=async V=>{await fallAnim(V,0.3,ease.bounce);sfx.pop()};
FIN['6x4']={name:'Royal Golf',async run(A,V,{dir}){
  hold(A,PROPS.scepter(A.white?MAT.w:MAT.b),'R',Math.PI);armTo(A,'R',-0.6,undefined,0.2);
  // a hole with a flag appears down the board
  const vp=V.root.position.clone();let L=3.2;const far=()=>vp.clone().addScaledVector(dir,L);while(L>1.6&&(Math.abs(far().x)>4.1||Math.abs(far().z)>4.1))L-=0.1;const hp=far().setY(0);const hole=PROPS.hole();hole.position.copy(hp).setY(0.016);hole.scale.setScalar(0.75);prop(hole);const flag=PROPS.flag();flag.position.copy(hp).add(V3(0.2,0,0));prop(flag);
  await teeUp(V);fxText('FORE!',headPos(A,0.3),{size:0.7});
  // the golfer's stance: beside the ball, club swinging along the line of the shot
  const f=V3(-dir.z,0,dir.x),st=vp.clone().addScaledVector(f,-0.42).addScaledVector(dir,-0.4);await hop(A,st,0.3,0.15);await turn(A,Math.atan2(f.x,f.z),0.2);
  await armTo(A,'R',-0.5,-2,0.4,ease.out);await armTo(A,'R',-0.5,0.3,0.14,ease.in);sfx.clack(1.6);fxText('THWOCK!',headPos(V,-0.2));camAction(A.root.position,hp,{top:1.6,k:3.5});armTo(A,'R',-0.5,1.6,0.2,ease.out);
  const p0=V.root.position.clone(),r0=V.sway.rotation.x;V.sink=true;await tw(1.1,e=>{V.root.position.lerpVectors(p0,hp,e);V.root.position.y=0.2*(1-e)+Math.sin(e*Math.PI)*2;V.root.scale.setScalar(1-0.45*e);tumble(V,lerp(r0,-TAU*2,e),V.h*0.5*Math.min(1,e*4))},ease.lin);
  sfx.slide(false);await tw(0.35,e=>V.root.position.y=-0.8*e,ease.in);V.root.visible=false;sfx.fanfare(0.5);fxText('HOLE IN ONE!',hp.clone().setY(0.8),{size:1,color:'#7fffd0'});fxConfetti(hp.clone().setY(0.3),30);await wait(0.6)}};
FIN['6x5']={name:'Olé!',async run(A,V,{dir}){
  const cape=hold(A,PROPS.cape(),'R',1.4);cape.position.set(0,-0.02,0);await armTo(A,'R',-1.4,-0.6,0.3);
  await tw(0.6,e=>cape.rotation.y=Math.sin(e*TAU*2)*0.3,ease.lin);setExpr(V,'angry');fxText('GRRR!',headPos(V,0.3),{size:0.6});for(let i=0;i<2;i++){await hop(V,V.root.position.clone(),0.15,0.05);fxPuff(V.root.position.clone().setY(0.05),{n:3,size:0.3})}
  // the king steps aside at the last moment and lifts the cape; the queen charges straight past and off the stage
  const p0=V.root.position.clone(),p1=p0.clone().addScaledVector(dir,-7);const side=V3(dir.z,0,-dir.x);const a0=A.root.position.clone();sfx.gallop();const lean=0.2;
  tw(0.4,e=>{A.root.position.copy(a0).addScaledVector(side,e*0.72);A.root.position.y=Math.sin(e*Math.PI)*0.12;A.armR.rotation.x=lerp(-1.4,-1.7,e);A.armR.rotation.z=lerp(-0.6,-2.2,e)},ease.out);
  await tw(0.5,e=>{V.root.position.lerpVectors(p0,p1,e*0.3);V.sway.rotation.x=lean*Math.min(1,e*3)},ease.in);
  fxText('OLÉ!',headPos(A,0.4),{size:1,color:'#ff6040'});sfx.cheer();
  const q0=V.root.position.clone();await tw(0.5,e=>V.root.position.lerpVectors(q0,p1,e),ease.lin);setExpr(V,'shock');V.sink=true;await wait(0.4);sfx.whistle(0.8);await tw(0.6,e=>V.root.position.y=-6*e*e,ease.in);V.root.visible=false;
  await all(armTo(A,'R',0,undefined,0.3),hop(A,a0,0.3,0.1))}};
// gaps: how close the attacker walks before the show starts
const FIN_GAP={'5x5':0.64,'2x2':1.4,'4x1':1.6,'4x3':1.3,'4x4':1.6,'5x1':1.4,'5x2':1.1,'5x3':1.5,'5x4':1.4,'6x2':1.5,'6x5':1.5,'4x2':1.1,'2x3':1.1,'6x1':0.9,'3x2':1.1,'3x4':1.2,'3x5':1.3,'1x4':1.0};

// ---------- checkmate: the strings are cut and the curtain falls ----------
async function checkmateShow(K){
  const kp=K.root.position;camAction(kp.clone().add(V3(-0.6,0,0)),kp.clone().add(V3(0.6,0,0)),{top:2.1,lookY:0.95,yaw:0.2,elev:0.38});clearAround(kp);await wait(0.3);await turn(K,Math.atan2(CAM.pos.x-kp.x,CAM.pos.z-kp.z),0.5);await wait(0.1); // it turns to the audience for its big moment
 
  // the audience's right and the way to the audience, flat on the board
  const me=camera.matrixWorld.elements,right=V3(me[0],0,me[2]).normalize(),near=V3(me[8],0,me[10]).normalize(),up=V3(0,1,0);
  // big scissors glide in from the right, tipped so the audience sees them open; the strings run up between the blades
  const S=2.5,OPEN=0.5,sc=prop(PROPS.scissors(S)),b=sc.userData.blades,open=o=>{b[0].rotation.z=-o;b[1].rotation.z=o};open(OPEN);
  const ax=right.clone().negate().addScaledVector(up,-0.06).normalize(),n=up.clone().multiplyScalar(0.62).addScaledVector(near,0.78);n.addScaledVector(ax,-n.dot(ax)).normalize();
  sc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax.clone().cross(n),ax,n));
  const cut=headPos(K,0.62),at=d=>cut.clone().addScaledVector(ax,-d),far=at(4),wait1=at(1.15),in1=at(0.42);
  const move=(p,q,d,e)=>tw(d,k=>{sc.position.lerpVectors(p,q,k);sc.position.y+=Math.sin(ANIM.t*5)*0.012},e);
  const snip=async()=>{sfx.snip();await tw(0.09,e=>open(OPEN*(1-e)),ease.in);await tw(0.16,e=>open(OPEN*e),ease.out)};
  sfx.whistle(0.6);await move(far,wait1,0.7,ease.out);WATCH.p=null;
  // two snips in the air; the king hears them and slowly looks up
  await snip();setExpr(K,'shock');await all(snip(),tw(0.35,e=>{K.head.rotation.x=-0.42*e;K.head.rotation.z=-0.1*e}));
  await move(wait1,in1,0.45,ease.io);await wait(0.3);
  sfx.snip();await tw(0.07,e=>open(OPEN*(1-e)),ease.in);cutStrings(K,cut.y);CAM.shake=0.25;fxText('SNIP!',cut.clone().addScaledVector(up,0.42),{size:0.9});
  await wait(0.35);tw(0.2,e=>open(OPEN*0.5*e));move(in1,far,0.8,ease.in).then(()=>sc.visible=false);
  // nothing holds the king any more: arms drop, a last wobble, then it topples over and stays inside its own square
  const k0=kp.clone();setExpr(K,'sad');sfx.creak();await all(armTo(K,'R',0.15,-0.05,0.25,ease.bounce),armTo(K,'L',0.15,0.05,0.25,ease.bounce),tw(0.3,e=>{K.head.rotation.x=-0.42+0.8*e;K.head.rotation.z=-0.1*(1-e)}));
  await tilt(K,0,-0.08,0.22,ease.io);
  // the crown slips off and rolls; the king topples over; its feet slide away, so it ends up lying in its own square
  const cr=dropHat(K,right.clone().multiplyScalar(0.55).addScaledVector(near,0.7).add(V3(0,1.1,0)),near.clone().cross(up).multiplyScalar(2).addScaledVector(right,2.4),{bounce:0.35});setExpr(K,'dizzy');
  ragStart(K,{slip:true,fall:right.clone(),pull:R=>{const b=R.parts[0].b,x=k0.x-b.position.x,z=k0.z-b.position.z;for(const q of R.parts){q.b.slip=!R.down;if(R.down){q.b.force.x+=x*9*q.b.mass;q.b.force.z+=z*9*q.b.mass}}const c=cr&&cr.b;if(c){const cx=k0.x-c.position.x,cz=k0.z-c.position.z,l=Math.hypot(cx,cz);if(l>0.62){c.wakeUp();c.force.x+=(cx/l*1.5-c.velocity.x)*c.mass*4;c.force.z+=(cz/l*1.5-c.velocity.z)*c.mass*4}}}});
  await settle(K,3,0.35);await wait(0.7);
  // it stays on the board like this, crown and all
  ragStop(K);K.limp=true;if(cr){cr.end();FX.items.splice(FX.items.indexOf(cr),1);K.root.attach(cr.o)}
  await letDown();await wait(0.3)}
// The strings of a puppet are cut at height y: the lower ends fall down limp, the upper ends spring up into the dark.
function cutStrings(P,y){const root=P.root.position,top=root.y+P.h+1.8,N=9,mat=o=>new THREE.LineBasicMaterial({color:0xf2e6cc,transparent:true,opacity:o,depthWrite:false});P.cut=true;
  const line=(n,o)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const l=new THREE.Line(g,mat(o));l.frustumCulled=false;scene.add(l);return l};
  for(const a of P.anchors){const p0=a.getWorldPosition(V3()),t=V3(root.x+(p0.x-root.x)*0.6,top,root.z+(p0.z-root.z)*0.6),c=p0.clone().lerp(t,clamp((y-p0.y)/(top-p0.y),0,1));
    const pts=[],old=[],seg=p0.distanceTo(c)/(N-1);for(let i=0;i<N;i++){pts.push(p0.clone().lerp(c,i/(N-1)));old.push(pts[i].clone().add(V3((Math.random()-0.5)*0.02*i/N,0,(Math.random()-0.5)*0.02*i/N)))}
    const l=line(N,0.6),lp=l.geometry.attributes.position;let acc=0;
    FX.items.push({o:l,limp:P,t:0,life:60,upd:(it,dt)=>{for(acc=Math.min(acc+dt,0.05);acc>=1/120;acc-=1/120){for(let i=1;i<N;i++){const p=pts[i],q=p.clone();p.addScaledVector(q.clone().sub(old[i]),0.985);p.y-=9/14400;old[i].copy(q)}
        a.getWorldPosition(pts[0]);for(let r=0;r<6;r++)for(let i=1;i<N;i++){const d=pts[i].clone().sub(pts[i-1]),L=d.length()||1e-6,f=(L-seg)/L;if(i===1)pts[i].addScaledVector(d,-f);else{pts[i].addScaledVector(d,-f*0.5);pts[i-1].addScaledVector(d,f*0.5)}}
        for(const p of pts)if(p.y<0.02)p.y=0.02}
      pts.forEach((p,i)=>lp.setXYZ(i,p.x,p.y,p.z));lp.needsUpdate=true}});
    const u=line(2,0.35),up=u.geometry.attributes.position;FX.items.push({o:u,t:0,life:0.5,upd:it=>{const k=it.t/0.5,h=k*k*1.6;up.setXYZ(0,c.x,c.y+h,c.z);up.setXYZ(1,t.x,t.y+h*0.6,t.z);up.needsUpdate=true;u.material.opacity=0.35*(1-k)}})}}
