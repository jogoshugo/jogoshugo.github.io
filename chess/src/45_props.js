// ===================== PROPS FOR THE FINISHERS =====================
// Built along +y from the grip; hold() turns them to point along the arm.
function grp(...ms){const g=new THREE.Group();for(const m of ms)g.add(m);return g}
function M_(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;return m}
const PROPS={
  sword:()=>grp(M_(new THREE.BoxGeometry(0.035,0.26,0.012),MAT.steel,0,0.17),M_(new THREE.BoxGeometry(0.09,0.02,0.03),MAT.brass,0,0.035),M_(new THREE.CylinderGeometry(0.014,0.014,0.06,8),MAT.wood,0,0)),
  // two crossed blades that taper to a point, a screw and oval handles; blades[i].rotation.z = +-angle opens them
  scissors:(s=1)=>{const g=new THREE.Group(),ex=(sh,d,m)=>{const q=new THREE.ExtrudeGeometry(sh,{depth:d*s,bevelEnabled:true,bevelSize:0.003*s,bevelThickness:0.003*s,bevelSegments:1,curveSegments:10});return new THREE.Mesh(q,m)};
    for(const k of [-1,1]){const b=new THREE.Group(),q=(x,y)=>[-k*x*s,y*s];const sh=new THREE.Shape();sh.moveTo(...q(-0.012,-0.05));sh.lineTo(...q(-0.006,0.02));sh.lineTo(...q(-0.002,0.33));sh.quadraticCurveTo(...q(0.04,0.2),...q(0.036,0.03));sh.lineTo(...q(0.016,-0.05));
      const m=ex(sh,0.008,MAT.blade);m.position.z=(k>0?0.002:-0.012)*s;const ring=M_(new THREE.TorusGeometry(0.047*s,0.013*s,10,28),MAT.red,k*0.058*s,-0.125*s,m.position.z+0.004*s);ring.scale.set(0.85,1.15,1);
      const sk=M_(new THREE.CylinderGeometry(0.013*s,0.016*s,0.06*s,10),MAT.red,k*0.017*s,-0.06*s,m.position.z+0.004*s);sk.rotation.z=k*0.45;b.add(m,ring,sk);b.rotation.z=k*0.35;b.userData.k=k;g.add(b)}
    const sc=M_(new THREE.CylinderGeometry(0.014*s,0.014*s,0.034*s,14),MAT.brass);sc.rotation.x=Math.PI/2;g.userData.blades=g.children.slice();g.add(sc);return g},
  pan:()=>grp(M_(new THREE.CylinderGeometry(0.014,0.014,0.2,8),MAT.wood,0,0.1),M_(new THREE.CylinderGeometry(0.13,0.11,0.03,24),MAT.iron,0,0.3,0,Math.PI/2)),
  pie:()=>grp(M_(new THREE.CylinderGeometry(0.11,0.09,0.05,20),MAT.orange),M_(new THREE.SphereGeometry(0.1,16,8,0,TAU,0,Math.PI/2),MAT.cream,0,0.02),M_(new THREE.SphereGeometry(0.025,8,6),MAT.red,0,0.11)),
  banana:()=>{const g=new THREE.Group();for(let i=0;i<3;i++){const m=M_(new THREE.CapsuleGeometry(0.025,0.12,4,8),MAT.yellow,Math.cos(i/3*TAU)*0.05,0.01,Math.sin(i/3*TAU)*0.05);m.rotation.set(Math.PI/2,0,-i/3*TAU);g.add(m)}g.add(M_(new THREE.SphereGeometry(0.035,8,6),MAT.yellow,0,0.02));return g},
  lever:()=>{const g=new THREE.Group();g.add(M_(new THREE.BoxGeometry(0.16,0.08,0.12),MAT.iron,0,0.04));const st=new THREE.Group();st.position.y=0.08;st.add(M_(new THREE.CylinderGeometry(0.012,0.012,0.3,8),MAT.steel,0,0.15),M_(new THREE.SphereGeometry(0.035,10,8),MAT.red,0,0.3));st.rotation.x=-0.6;g.add(st);g.userData.stick=st;return g},
  lance:(M)=>grp(M_(new THREE.ConeGeometry(0.045,0.9,12),M.trim,0,0.5),M_(new THREE.ConeGeometry(0.06,0.08,12),M.accent,0,0.06,0,Math.PI)),
  lasso:()=>M_(new THREE.TorusGeometry(0.2,0.014,6,32),MAT.rope,0,0,0,Math.PI/2),
  crook:(M)=>grp(M_(new THREE.CylinderGeometry(0.014,0.014,0.5,8),M.trim,0,0.18),M_(new THREE.TorusGeometry(0.05,0.014,6,16,Math.PI*1.3),M.trim,0.05,0.43,0,0,0,0)),
  bell:()=>{const g=new THREE.Group();g.add(M_(lathe([[0,0.95],[0.18,0.94],[0.28,0.8],[0.33,0.45],[0.42,0.12],[0.52,0],[0.5,-0.02],[0.42,0.08],[0.3,0.42],[0.25,0.78],[0.15,0.9],[0,0.91]],32),MAT.brass),M_(new THREE.TorusGeometry(0.06,0.02,6,12),MAT.brass,0,1.0));return g},
  cannon:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.06,0.08,0.4,16),MAT.iron,0,0,0.12,Math.PI/2),M_(new THREE.TorusGeometry(0.065,0.015,6,16),MAT.brass,0,0,0.3),M_(new THREE.SphereGeometry(0.08,12,8),MAT.iron,0,0,-0.08));return g},
  ball:()=>M_(new THREE.SphereGeometry(0.07,14,10),MAT.iron),
  glove:()=>{const g=new THREE.Group();const spring=M_(new THREE.CylinderGeometry(0.03,0.03,1,8,1),MAT.steel,0,0,0.5,Math.PI/2);g.add(spring);const gl=new THREE.Group();gl.add(M_(new THREE.SphereGeometry(0.11,16,12),MAT.red),M_(new THREE.SphereGeometry(0.045,10,8),MAT.red,0.09,0.03,-0.02),M_(new THREE.CylinderGeometry(0.07,0.08,0.08,14),MAT.cream,0,0,-0.1,Math.PI/2));g.add(gl);g.userData={spring,gl};return g},
  sack:()=>{const g=new THREE.Group();const s=M_(new THREE.SphereGeometry(0.42,20,14),MAT.sack,0,0.35);s.scale.set(1,0.9,0.9);g.add(s,M_(new THREE.ConeGeometry(0.14,0.25,12),MAT.sack,0,0.82),M_(new THREE.CylinderGeometry(0.01,0.01,12,4),MAT.rope,0,6.9));
    const c=mkCanvas(256,128),x=c.getContext('2d');x.fillStyle='#1a0c04';x.font='900 72px Arial Black,Impact,sans-serif';x.textAlign='center';x.fillText('1000',128,70);x.font='900 34px Arial Black,Impact,sans-serif';x.fillText('KG',128,112);
    const lab=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.25),new THREE.MeshBasicMaterial({map:ctex(c),transparent:true}));lab.position.set(0,0.38,0.385);g.add(lab);return g},
  rope:()=>M_(new THREE.CylinderGeometry(0.012,0.012,8,6),MAT.rope,0,4),
  wand:()=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?0.03:0.07,a=Math.PI/2+i*Math.PI/5;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    return grp(M_(new THREE.CylinderGeometry(0.01,0.01,0.3,8),MAT.ivory,0,0.13),M_(new THREE.ExtrudeGeometry(sh,{depth:0.02,bevelEnabled:false}),MAT.yellow,0,0.32,-0.01))},
  duck:()=>{const g=new THREE.Group();const b=M_(new THREE.SphereGeometry(0.16,16,12),MAT.yellow,0,0.14);b.scale.set(1,0.8,1.25);g.add(b,M_(new THREE.SphereGeometry(0.1,14,10),MAT.yellow,0,0.32,0.1),M_(new THREE.ConeGeometry(0.04,0.1,8),MAT.orange,0,0.31,0.22,Math.PI/2),M_(new THREE.SphereGeometry(0.018,8,6),MAT.black,0.05,0.35,0.18),M_(new THREE.SphereGeometry(0.018,8,6),MAT.black,-0.05,0.35,0.18),M_(new THREE.ConeGeometry(0.06,0.1,8),MAT.yellow,0,0.22,-0.2,-1.2));return g},
  carrot:()=>grp(M_(new THREE.ConeGeometry(0.04,0.2,10),MAT.orange,0,-0.1,0,Math.PI),M_(new THREE.ConeGeometry(0.03,0.08,6),MAT.green,0,0.03)),
  tornado:()=>{const m=new THREE.MeshBasicMaterial({color:0xd8e8ff,transparent:true,opacity:0.45,side:THREE.DoubleSide,depthWrite:false});m.opacity=0.38;const g=new THREE.Group();for(let i=0;i<15;i++){const k=i/14,r=0.27+k*k*0.24,c=M_(new THREE.TorusGeometry(r,0.012+0.02*k,6,40,TAU*0.86),m,Math.sin(i*1.3)*0.035,0.05+k*1.55,Math.cos(i*1.7)*0.035);c.rotation.set(Math.PI/2+Math.sin(i*2)*0.09,Math.cos(i*3)*0.07,i*1.9);g.add(c)}return g},
  coin:()=>M_(new THREE.CylinderGeometry(0.06,0.06,0.015,16),MAT.brass),
  fan:()=>{const g=new THREE.Group();const f=M_(new THREE.CircleGeometry(0.22,16,0,Math.PI),MAT.pink,0,0.04);f.material=MAT.pink.clone();f.material.side=THREE.DoubleSide;g.add(f,M_(new THREE.CylinderGeometry(0.012,0.012,0.1,6),MAT.wood,0,0));return g},
  trumpet:(M)=>grp(M_(new THREE.CylinderGeometry(0.015,0.015,0.36,8),M.trim,0,0.18),M_(new THREE.ConeGeometry(0.08,0.14,16,1,true),M.trim,0,0.38,0,Math.PI)),
  flag:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.012,0.012,0.7,6),MAT.ivory,0,0.35));const f=M_(new THREE.PlaneGeometry(0.25,0.16),MAT.red,0.125,0.6);f.material=MAT.red.clone();f.material.side=THREE.DoubleSide;g.add(f);return g},
  hole:()=>{const m=new THREE.Mesh(G('holeG',()=>new THREE.CircleGeometry(0.4,32).rotateX(-Math.PI/2)),MAT.hole);return m},
  // a long cane lying along +x, its crook (open towards +x) around the origin
  hook:(r=0.27)=>{const pts=[V3(7,0,r),V3(2,0,r),V3(0.5,0,r)];for(let i=0;i<=12;i++){const a=i/12*Math.PI*1.08;pts.push(V3(-Math.sin(a)*r,0,Math.cos(a)*r))}
    return M_(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',0.3),70,0.035,8),MAT.brass)},
  cape:(M)=>{const m=M_(new THREE.PlaneGeometry(0.5,0.4,8,4),MAT.red,0,-0.2);m.material=MAT.red.clone();m.material.side=THREE.DoubleSide;return m},
  scepter:(M)=>grp(M_(new THREE.CylinderGeometry(0.016,0.016,0.4,8),M.trim,0,0.18),M_(new THREE.SphereGeometry(0.045,12,8),M.accent,0,0.4)),
  splat:()=>{const m=M_(new THREE.SphereGeometry(0.11,14,10,0,TAU,0,Math.PI*0.5),MAT.cream);m.scale.set(1,0.5,1);return m},
};
// a held prop grows out of the hand while the arm comes up, so long ones never poke into the board
function hold(P,obj,side='R',rx=Math.PI){obj.scale.setScalar(0.01);tw(0.2,e=>obj.scale.setScalar(Math.max(0.01,e)),ease.in);obj.rotation.x=rx;(side==='R'?P.handR:P.handL).add(obj);if(side==='R')P.gripR=true;else P.gripL=true; /* a hand that holds something is a steady hand */P.props.push(obj);obj.traverse(m=>{if(m.isMesh)m.castShadow=true});return obj}
// ---------- contact: sizes and moves that make things touch without going through each other ----------
const GIRTH=[0,0.17,0.2,0.17,0.18,0.31,0.3],FACEZ=[0,0.15,0.3,0.1,0.17,0.13,0.15]; // widest radius, and how far the face sticks out
const ACT={A:null}; // who is attacking right now
// fall on the back, always away from the attacker, however far the puppet had turned
const fallAnim=(V,d,e,rz=0)=>all(tilt(V,-lie(V),rz,d,e),ACT.A&&ACT.A!==V?turn(V,yawTo(V,ACT.A.root.position),d*0.7):null);
// for real: it loses its balance, comes off its strings and drops; done once it is down
async function fallBack(V,d=0.5,e,rz=0){const b=ACT.A&&ACT.A!==V?dirAV(ACT.A,V):fwd(V).negate(),k=0.9+0.35/Math.max(0.3,d),r=rz+(Math.random()-0.5)*0.35;ragStart(V,{fall:V3(b.x-b.z*r,0,b.z+b.x*r),force:0.7+0.2/Math.max(0.3,d),w:V3(b.z*k*0.4,(Math.random()-0.5)*1.5,-b.x*k*0.4)});await landed(V,1.5)}
// open the picture up to the height top (0 = back to normal) while something happens high above the board
function frameUp(A,V,top,from){const n=Math.max(A.h,V.h)+0.46;camAction((from||A.root.position).clone().setY(0),V.root.position.clone().setY(0),{top:Math.max(n,top),k:5})}
const touch=(A,V)=>GIRTH[A.type]+GIRTH[V.type]+0.01;
const lie=P=>Math.PI/2+Math.atan((GIRTH[P.type]-0.13)/(P.h*0.8)); // lying down, the wide skirt keeps the feet higher than the head
function facePt(V,A,dy=0,r=0){return headPos(V,dy).addScaledVector(dirAV(V,A),FACEZ[V.type]+r)}
function bodyPt(V,A,y,r=0){return V.root.position.clone().setY(y).addScaledVector(dirAV(V,A),Math.min(0.15,GIRTH[V.type]*0.75)+r)}
function atGap(A,V,gap){return V.root.position.clone().setY(0).addScaledVector(dirAV(A,V),-gap)}
const stepIn=(A,V,gap,d=0.2,h=0.12)=>hop(A,atGap(A,V,gap),d,h);
// something comes down on V: its top never gets above y
function press(V,y){const k=clamp(y/V.h,0.05,1);V.sway.scale.set(1+0.6*(1-k),k,1+0.6*(1-k))}
// turn over around the puppet's middle (or the height c) instead of its feet
function tumble(P,rx,c=P.h*0.5){P.sway.rotation.x=rx;P.sway.position.y=c*(1-Math.cos(rx));P.sway.position.z=-c*Math.sin(rx)}
// jump high, come down on V and flatten it
async function pancake(A,V,o={}){const p0=A.root.position.clone(),top=V.root.position.clone().setY(0),apex=o.apex||V.h+0.75;frameUp(A,V,apex+A.h*0.9);sfx.boing();
  await tw(o.up||0.45,e=>{A.root.position.lerpVectors(p0,top,e*e*(3-2*e));A.root.position.y=apex*Math.sin(e*Math.PI/2)},ease.lin);setExpr(V,'shock');await wait(0.12);
  await tw(0.24,e=>{const y=Math.max(V.h*0.05,apex*(1-e));A.root.position.y=y;press(V,y)},ease.in);sfx.squash();fxText(o.word||'SQUASH!',top.clone().setY(A.h+0.3));CAM.shake=0.6;fxPuff(top,{n:14,speed:2});
  await scaleTo(A,1.15,0.78,0.1);frameUp(A,V,0,p0);await scaleTo(A,1,1,0.25,ease.elastic);return p0}
// a kick with the hind legs: the back is turned, the rump jumps into V and out again
async function backKick(A,V){const p0=A.root.position.clone(),to=atGap(A,V,touch(A,V)-0.09);await all(tilt(A,0.5,0,0.13,ease.out),tw(0.13,e=>{A.root.position.lerpVectors(p0,to,e);A.root.position.y=0.16*e},ease.in));sfx.kick();
  return ()=>all(tilt(A,0,0,0.3,ease.bounce),hop(A,p0,0.3,0.1))}
function fwd(P){const y=P.root.rotation.y;return V3(Math.sin(y),0,Math.cos(y))}
function ahead(P,d,y=0){return P.root.position.clone().addScaledVector(fwd(P),d).add(V3(0,y,0))}
