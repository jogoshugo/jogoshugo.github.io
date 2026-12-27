// ===================== REAL PHYSICS FOR THE CAPTURES =====================
// physics.js (cannon-es) moves whatever has come loose: a beaten puppet on its joints, splinters, coins, crowns, confetti.
// Everything touches the stage with its own outermost carved points; between each other things meet as a few balls, which is cheap and steady.
const PHY={w:null,rags:[],bits:[],posts:new Map(),acc:0,light:false,sound:0,slow:0};
const PG={STAGE:1,RAG:2,BIT:4,POST:8};
const cv=v=>new CANNON.Vec3(v.x,v.y,v.z),cq=q=>new CANNON.Quaternion(q.x,q.y,q.z,q.w);
const _pq=new THREE.Quaternion(),_pq2=new THREE.Quaternion(),_pv=new THREE.Vector3(),_ps=new THREE.Vector3();

// ---------- the stage: board, raised frame around it, and the floor below ----------
const stageY=(x,z)=>{const m=Math.max(Math.abs(x),Math.abs(z));return m<4?0:m<4.55?0.03:-0.3};
function phyWorld(){if(PHY.w)return PHY.w;const w=PHY.w=new CANNON.World({gravity:new CANNON.Vec3(0,-9.8,0)});w.allowSleep=true;w.solver.iterations=16;w.solver.tolerance=1e-5;
  w.defaultContactMaterial.friction=0.45;w.defaultContactMaterial.restitution=0.22;w.defaultContactMaterial.contactEquationRelaxation=4;
  const stage=new CANNON.Body({mass:0,collisionFilterGroup:PG.STAGE,collisionFilterMask:PG.RAG|PG.BIT});stage.addShape(new CANNON.Plane());stage.quaternion.setFromEuler(-Math.PI/2,0,0);w.addBody(stage);
  // the engine only knows an endless floor: ask for the real height under every point instead (and let things drop off the edge or down a hole)
  const N=w.narrowphase,wv=new CANNON.Vec3();
  N.planeConvex=function(ps,cs,pp,cp,pq,cqt,pb,b,si,sj,just){if(b.hole)return;const lim=[];const out=stageY(b.position.x,b.position.z)<-0.2&&b.position.y<0.05;
    for(const v of cs.vertices){cqt.vmult(v,wv);wv.vadd(cp,wv);let y=stageY(wv.x,wv.z),n=null;if(out&&y>-0.2){if(wv.y>=0.02)continue;const ax=Math.abs(b.position.x)>Math.abs(b.position.z);n=ax?[Math.sign(b.position.x),0]:[0,Math.sign(b.position.z)];y=wv.y+(4.55-Math.abs(ax?wv.x:wv.z))}
      if(wv.y<=y)lim.push({x:wv.x,y:wv.y,z:wv.z,g:y,n,d:y-wv.y})}
    // four well spread points carry it as well as forty
    if(lim.length>5){lim.sort((a,c)=>c.d-a.d);const keep=[lim[0]];while(keep.length<5){let best=null,bd=-1;for(const p of lim){let m=9;for(const k of keep)m=Math.min(m,(p.x-k.x)**2+(p.z-k.z)**2);if(m>bd){bd=m;best=p}}keep.push(best)}lim.length=0;lim.push(...keep)}
    for(const p of lim){if(just)return true;const r=this.createContactEquation(pb,b,ps,cs,si,sj);if(p.n){r.ni.set(p.n[0],0,p.n[1]);r.ri.set(p.x+p.n[0]*p.d-pb.position.x,p.y-pb.position.y,p.z+p.n[1]*p.d-pb.position.z)}else{r.ni.set(0,1,0);r.ri.set(p.x-pb.position.x,p.g-pb.position.y,p.z-pb.position.z)}
      r.rj.set(p.x-b.position.x,p.y-b.position.y,p.z-b.position.z);if(b.bounce!=null)r.restitution=b.bounce;this.result.push(r);if(!b.slip)this.createFrictionEquationsFromContact(r,this.frictionResult)}};
  return w}

// ---------- shapes ----------
const thin=(pts,n)=>{if(pts.length<=n)return pts;const o=[];for(let i=0;i<n;i++)o.push(pts[Math.floor(i*pts.length/n)]);return o};
// outermost points of a carved part (a box or a coin simply gives its corners)
const HULL=new Map();
function hullPts(geo){let r=HULL.get(geo);if(r)return r;const p=geo.attributes.position;if(p.count<=60){const m=new Map();for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);m.set([v.x,v.y,v.z].map(q=>q.toFixed(3)).join(),v)}r=[...m.values()]}else r=rim(geo);HULL.set(geo,r);return r}
function hullOf(pts){const h=new CANNON.ConvexPolyhedron({vertices:pts.map(cv),faces:[]});h.collisionFilterGroup=PG.RAG|PG.BIT;h.collisionFilterMask=PG.STAGE;return h}
// n balls stacked along the part's height, as wide as the part is there
const BALLS=new Map();
function ballsOf(geo,n){let r=BALLS.get(geo);if(r)return r;geo.computeBoundingBox();const b=geo.boundingBox,p=geo.attributes.position,h=b.max.y-b.min.y;r=[];for(let i=0;i<n;i++){const lo=b.min.y+h*i/n,hi=b.min.y+h*(i+1)/n;let x0=9,x1=-9,z0=9,z1=-9;for(let j=0;j<p.count;j++){const y=p.getY(j);if(y<lo||y>hi)continue;const x=p.getX(j),z=p.getZ(j);if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
    if(x1<x0)continue;r.push({c:new THREE.Vector3((x0+x1)/2,(lo+hi)/2,(z0+z1)/2),r:Math.min(x1-x0,z1-z0)/2})}BALLS.set(geo,r);return r}
function addBalls(body,list,c,s,g,m){for(const b of list){const q=new CANNON.Sphere(b.r*s);q.collisionFilterGroup=g;q.collisionFilterMask=m;body.addShape(q,cv(_pv.copy(b.c).sub(c).multiplyScalar(s)))}}
const boxOf=pts=>{const b=new THREE.Box3();for(const p of pts)b.expandByPoint(p);return b};
function setInertia(b,box,m){const s=box.getSize(_ps),k=m/12;const f=q=>Math.max(q,0.03)**2;b.inertia.set(k*(f(s.y)+f(s.z)),k*(f(s.x)+f(s.z)),k*(f(s.x)+f(s.y)));b.invInertia.set(1/b.inertia.x,1/b.inertia.y,1/b.inertia.z);b.updateInertiaWorld(true)}

// ---------- a puppet that nobody holds up any more ----------
// o.v speed, o.w turning (world axes), o.stiff all in one piece, o.keep strings stay on, o.slip slides like on ice, o.hole falls through the board
function ragStart(P,o={}){ragStop(P);const w=phyWorld();P.cut=P.cut&&!o.keep;const sc=P.sway.scale;if(!o.stiff)sc.set(1,1,1);P.lag.scale.set(1,1,1);P.root.updateWorldMatrix(true,true);
  if(!P.cut&&!o.keep)cutStrings(P,P.root.position.y+P.h*P.root.scale.y+(o.len??0.3));
  const s=P.root.scale.x,U=PUP[PKEY[P.type]],d=U.d,mask=PG.STAGE|PG.BIT|PG.POST;const R=P.rag={P,s,parts:[],cons:[],t:0,still:0,down:false,o,free:false};
  const part=(node,pts,balls,mass,com,damp)=>{const e=node.matrixWorld;const q=new THREE.Quaternion(),p=new THREE.Vector3(),k=new THREE.Vector3();e.decompose(p,q,k);const box=boxOf(pts),c=box.getCenter(new THREE.Vector3());if(com!=null)c.y=box.min.y+(box.max.y-box.min.y)*com;
    const b=new CANNON.Body({mass,collisionFilterGroup:PG.RAG,collisionFilterMask:mask,linearDamping:0.02,angularDamping:damp,allowSleep:false});b.addShape(hullOf(thin(pts,44).map(v=>v.clone().sub(c).multiplyScalar(s))));if(balls)addBalls(b,balls,c,s,PG.RAG,PG.BIT|PG.POST);
    b.position.copy(cv(c.clone().multiplyScalar(s).applyQuaternion(q).add(p)));b.quaternion.copy(cq(q));w.addBody(b);setInertia(b,new THREE.Box3(box.min.clone().multiplyScalar(s),box.max.clone().multiplyScalar(s)),mass);b.rag=R;b.slip=o.slip;b.hole=o.hole;b.addEventListener('collide',ragHit);const t={b,c};R.parts.push(t);return t};
  const shown=g=>P.solid.some(m=>m.geometry===g&&m.visible);
  const headPts=hullPts(U.geo.head).concat(U.geo.hat&&shown(U.geo.hat)?hullPts(U.geo.hat).map(v=>v.clone().add(new THREE.Vector3(0,d.hat,0))):[]);
  if(o.stiff){const inv=new THREE.Matrix4(),pts=[],e=P.sway.matrixWorld,q=new THREE.Quaternion();e.decompose(new THREE.Vector3(),q,new THREE.Vector3());_pv.setFromMatrixPosition(e);inv.compose(_pv,q,new THREE.Vector3(s,s,s)).invert();
    for(const m of P.solid)if(m.visible){const k=inv.clone().multiply(m.matrixWorld);for(const v of thin(hullPts(m.geometry),30))pts.push(v.clone().applyMatrix4(k))}R.stiff=true;part(P.sway,thin(pts,120),sc.y>0.5?ballsOf(U.geo.body,3):null,1.6,null,0.12);R.pts=pts}
  else{const B=part(P.sway,hullPts(U.geo.body),ballsOf(U.geo.body,3),1.2,0.42,0.12),H=part(P.head,headPts,ballsOf(U.geo.head,1),0.5,null,0.3),AR=part(P.swR,hullPts(U.geo.armR),ballsOf(U.geo.armR,1),0.16,null,0.3),AL=part(P.swL,hullPts(U.geo.armL),ballsOf(U.geo.armL,1),0.16,null,0.3);
    const joint=(X,at,axA,axB,angle,twist)=>{const piv=(p,c)=>cv(p.clone().sub(c).multiplyScalar(s));const j=new CANNON.ConeTwistConstraint(B.b,X.b,{pivotA:piv(at,B.c),pivotB:piv(new THREE.Vector3(),X.c),axisA:axA,axisB:axB,angle,twistAngle:twist||3,collideConnected:false});if(!twist)j.twistEquation.enabled=false;w.addConstraint(j);R.cons.push(j)};
    joint(H,new THREE.Vector3(0,d.neck,0),new CANNON.Vec3(0,1,0),new CANNON.Vec3(0,1,0),0.75,0.9);
    for(const [X,k] of [[AR,-1],[AL,1]]){const a=new CANNON.Vec3(k*0.96,-0.28,0);a.normalize();joint(X,new THREE.Vector3(k*d.sh[0],d.sh[1],0),a,new CANNON.Vec3(0,-1,0),1.38)}}
  // never start inside the board, or it would be shot into the air
  let up=0;for(const {b} of R.parts)for(const v of b.shapes[0].vertices){const q=b.quaternion.vmult(v).vadd(b.position);up=Math.max(up,stageY(q.x,q.z)-q.y)}if(!o.hole&&up<0.4)for(const {b} of R.parts)b.position.y+=up+0.002;
  P.sink=true;ragPush(P,o.v,o.w);PHY.rags.push(R);phyPosts();ragPose(R);return R}
// give it a push: speed v and turning w around its middle
function ragPush(P,v,w){const R=P.rag;if(!R)return;const c=R.parts[0].b.position;for(const {b} of R.parts){b.wakeUp();if(v)b.velocity.set(v.x,v.y,v.z);if(w){const x=b.position.x-c.x,y=b.position.y-c.y,z=b.position.z-c.z;b.angularVelocity.set(w.x,w.y,w.z);b.velocity.x+=w.y*z-w.z*y;b.velocity.y+=w.z*x-w.x*z;b.velocity.z+=w.x*y-w.y*x}}}
// o.fall: the way it goes down; its knees give in until it can't stand any more
function ragTip(R){const b=R.parts[0].b,u=b.quaternion.vmult(new CANNON.Vec3(0,1,0));if(u.y<0.78){R.o.fall=null;return}const f=R.o.fall,k=(R.stiff?5:4)*(R.o.force||1)*R.s;b.torque.x+=f.z*k;b.torque.z-=f.x*k}
const ragSpeed=R=>{const v=R.parts[0].b.velocity,w=R.parts[0].b.angularVelocity;return Math.hypot(v.x,v.y,v.z)+0.15*Math.hypot(w.x,w.y,w.z)};
function ragStop(P){const R=P.rag;if(!R)return;P.rag=null;for(const c of R.cons)PHY.w.removeConstraint(c);for(const {b} of R.parts)PHY.w.removeBody(b);if(R.hook)PHY.w.removeBody(R.hook);PHY.rags.splice(PHY.rags.indexOf(R),1)}
// from the bodies back to the puppet's own joints
function ragPose(R){const P=R.P,B=R.parts[0],q=_pq.copy(B.b.quaternion),s=R.s;P.root.position.copy(B.b.position).sub(_pv.copy(B.c).multiplyScalar(s).applyQuaternion(q));P.lag.position.set(0,0,0);P.lag.rotation.set(0,0,0);P.sway.position.set(0,0,0);P.sway.quaternion.copy(P.root.quaternion).invert().multiply(q);
  if(R.stiff)return;const inv=_pq2.copy(q).invert(),[,H,AR,AL]=R.parts;P.neck.quaternion.copy(inv).multiply(_pq.copy(H.b.quaternion));P.head.rotation.set(0,0,0);P.armR.quaternion.copy(inv).multiply(_pq.copy(AR.b.quaternion));P.swR.rotation.set(0,0,0);P.armL.quaternion.copy(inv).multiply(_pq.copy(AL.b.quaternion));P.swL.rotation.set(0,0,0)}
function ragHit(e){const R=this.rag,o=e.body,v=Math.abs(e.contact.getImpactVelocityAlongNormal());if(o.collisionFilterGroup===PG.STAGE){R.touched=true}
  else if(o.post&&v>0.6&&o.post!==ACT.A){const s=o.post.ph;if(s){const k=Math.min(3,v)*1.3,a=o.post.root.rotation.y,x=o.position.x-this.position.x,z=o.position.z-this.position.z,l=Math.hypot(x,z)||1;s.v.bx+=k*(x*Math.sin(a)+z*Math.cos(a))/l;s.v.bz-=k*(x*Math.cos(a)-z*Math.sin(a))/l}}
  if(v>1.1&&ANIM.t-PHY.sound>0.07&&!ANIM.skip){PHY.sound=ANIM.t;if(this===R.parts[0].b&&v>3){sfx.thud();CAM.shake=Math.max(CAM.shake,Math.min(0.5,v*0.08));fxPuff(V3(this.position.x,Math.max(0.05,this.position.y-0.15),this.position.z),{n:5,size:0.38})}else sfx.clack(0.8+Math.random()*0.8)}}

// ---------- the others on the board: they stand firm, but wobble when something runs into them ----------
function phyPosts(){for(const P of PIECES){if(PHY.posts.has(P)||P.sq<0||(PHY.light&&P!==ACT.A&&P.busy))continue;const U=PUP[PKEY[P.type]],b=new CANNON.Body({mass:0,type:CANNON.Body.KINEMATIC,collisionFilterGroup:PG.POST,collisionFilterMask:PG.RAG|PG.BIT}),o=new THREE.Vector3();addBalls(b,ballsOf(U.geo.body,3),o,1,PG.POST,PG.RAG|PG.BIT);
    addBalls(b,ballsOf(U.geo.head,1).map(q=>({r:q.r,c:q.c.clone().add(new THREE.Vector3(0,U.d.neck,0))})),o,1,PG.POST,PG.RAG|PG.BIT);b.post=P;b.position.set(P.root.position.x,P.root.position.y,P.root.position.z);PHY.w.addBody(b);PHY.posts.set(P,b)}}
function ragTouches(R,post){const c=[];for(let i=0;i<post.shapes.length;i++){const o=post.shapeOffsets[i];c.push([post.position.x+o.x,post.position.y+o.y,post.position.z+o.z,post.shapes[i].radius])}
  for(const {b} of R.parts)for(let i=0;i<b.shapes.length;i++){if(!b.shapes[i].radius)continue;const o=b.quaternion.vmult(b.shapeOffsets[i]).vadd(b.position);for(const q of c)if(Math.hypot(o.x-q[0],o.y-q[1],o.z-q[2])<q[3]+b.shapes[i].radius+0.015)return true}return false}
function stepPosts(dt){for(const [P,b] of PHY.posts){const p=P.root.position,on=P.root.visible&&!P.rag&&P.root.parent&&P.root.scale.x>0.9&&P.sway.scale.y>0.8;const y=on?p.y:-50;
    // a puppet that begins to tumble while something still touches it slips free first
    if(dt>0&&on&&b.position.y>-40)b.velocity.set(clamp((p.x-b.position.x)/dt,-5,5),clamp((y-b.position.y)/dt,-5,5),clamp((p.z-b.position.z)/dt,-5,5));else b.velocity.set(0,0,0);b.position.set(p.x,y,p.z);b.aabbNeedsUpdate=true;
    if(on&&P===ACT.A)for(const R of PHY.rags)if(!R.free)R.free=!ragTouches(R,b);b.collisionResponse=on&&!(P===ACT.A&&PHY.rags.some(R=>!R.free))}}

// ---------- loose things ----------
// o.v speed, o.w turning, o.grav own gravity (paper falls slowly), o.drag air, o.bounce, o.life seconds before it fades (0 = stays till the show is over)
function toss(m,o={}){const w=phyWorld();if(!m.parent)scene.add(m);m.updateWorldMatrix(true,true);const q=new THREE.Quaternion(),p=new THREE.Vector3(),k=new THREE.Vector3();m.matrixWorld.decompose(p,q,k);let pts=o.pts;
  if(!pts){pts=[];const inv=m.matrixWorld.clone().invert(),e=new THREE.Matrix4();m.traverse(x=>{if(x.isMesh&&x.visible&&x.geometry.type!=='PlaneGeometry'){e.multiplyMatrices(inv,x.matrixWorld);for(const v of hullPts(x.geometry))pts.push(v.clone().applyMatrix4(e))}})}
  const box=boxOf(pts),c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()).multiply(k),mass=o.mass||0.08;const b=new CANNON.Body({mass,collisionFilterGroup:PG.BIT,collisionFilterMask:PG.STAGE|PG.RAG|PG.POST|(PHY.light||o.solo?0:PG.BIT),linearDamping:o.drag??0.03,angularDamping:o.drag?0.5:0.12,allowSleep:true,sleepSpeedLimit:0.12,sleepTimeLimit:0.4});
  const pv=thin(pts,30).map(v=>v.clone().sub(c).multiply(k));b.addShape(hullOf(pv));const r=Math.max(0.008,Math.min(sz.x,sz.y,sz.z)/2);const ball=new CANNON.Sphere(r);ball.collisionFilterGroup=PG.BIT;ball.collisionFilterMask=PG.RAG|PG.POST|PG.BIT;b.addShape(ball);
  b.bounce=o.bounce;b.slip=o.slip;
  b.position.copy(cv(c.clone().multiply(k).applyQuaternion(q).add(p)));b.quaternion.copy(cq(q));setInertia(b,new THREE.Box3(sz.clone().multiplyScalar(-0.5),sz.clone().multiplyScalar(0.5)),mass);if(o.v)b.velocity.set(o.v.x,o.v.y,o.v.z);if(o.w)b.angularVelocity.set(o.w.x,o.w.y,o.w.z);w.addBody(b);phyPosts();
  if(o.sound)b.addEventListener('collide',e=>{const v=Math.abs(e.contact.getImpactVelocityAlongNormal());if(v>0.7&&ANIM.t-PHY.sound>0.06&&!ANIM.skip){PHY.sound=ANIM.t;o.sound(v)}});
  const it={o:m,t:0,life:o.life||60,b,c,k,g:o.grav,end:()=>{w.removeBody(b);PHY.bits.splice(PHY.bits.indexOf(it),1)},upd:()=>{const f=it.t/it.life,z=f>0.85?Math.max(0.01,1-(f-0.85)/0.15):1;m.scale.copy(k).multiplyScalar(z);bitPose(it)}};
  if(m.parent!==scene)scene.attach(m);const i=FX.props.indexOf(m);if(i>=0)FX.props.splice(i,1);FX.items.push(it);PHY.bits.push(it);return it}
function bitPose(it){const m=it.o;m.quaternion.copy(it.b.quaternion);m.position.copy(it.b.position).sub(_pv.copy(it.c).multiply(m.scale).applyQuaternion(m.quaternion))}

// ---------- the clock ----------
function stepPhysics(dt){if(!PHY.w||(!PHY.rags.length&&!PHY.bits.length)||dt<=0)return;const h=PHY.light?1/60:1/120,w=PHY.w;stepPosts(dt);PHY.acc=Math.min(PHY.acc+dt,0.06);
  for(;PHY.acc>=h;PHY.acc-=h){for(const it of PHY.bits)if(it.g!=null)it.b.force.y+=(9.8-it.g)*it.b.mass;for(const R of PHY.rags){if(R.o.pull)R.o.pull(R);if(R.o.fall)ragTip(R)}w.step(h)}
  for(const [,b] of PHY.posts)b.velocity.set(0,0,0);
  for(const R of PHY.rags){R.t+=dt;ragPose(R);followRag(R);R.off=offStage(R.P)?(R.off||0)+dt:0;const up=R.parts[0].b.quaternion.vmult(new CANNON.Vec3(0,1,0)).y;if(R.touched&&up<0.42)R.down=true;R.still=ragSpeed(R)<0.22&&R.touched?R.still+dt:0}}
function phyClear(){for(const R of PHY.rags.slice())ragStop(R.P);for(const it of PHY.bits.slice())it.end();if(PHY.w)for(const b of PHY.posts.values())PHY.w.removeBody(b);PHY.posts.clear();PHY.acc=0}

// ---------- what the captures use ----------
// wait until it lies still (or is out of sight)
// out of sight for good (what is still high above the picture will come down again)
const gone=P=>(P.rag?P.rag.off>0.4:offStage(P))&&!(P.rag&&P.rag.t<2.5&&P.root.position.y>1&&Math.hypot(P.root.position.x,P.root.position.z)<4.5);
// the camera keeps the loser in the picture while it tumbles
function followRag(R){const A=ACT.A,b=R.parts[0].b.position;if(!A||!GAME.inFinisher||R.hook||R.o.far||R.o.hole||ANIM.t<(R.cam||0)||b.y>1.6)return;R.cam=ANIM.t+0.1;const m=Math.max(Math.abs(b.x),Math.abs(b.z));if(m>4.6)return;const a=A.root.position.clone().setY(0),c=V3(b.x,0,b.z);if(a.distanceTo(c)>3.6)return;camAction(a,c,{top:Math.max(1.35,A.h+0.2),r:0.6,k:3,same:true})}
const settle=(P,max=2.2,hold=0.2)=>tw(max,()=>{},ease.lin,()=>!P.rag||P.rag.still>hold||gone(P));
const landed=(P,max=1.4)=>tw(max,()=>{},ease.lin,()=>!P.rag||P.rag.down||gone(P));
// fresh strings come down, catch it by the head and reel it in, limp as it is
async function reelIn(P,o={}){if(!P.rag||offStage(P)){P.root.visible=false;ragStop(P);return}const R=P.rag,w=PHY.w,H=R.stiff?R.parts[0]:R.parts[1],top=new THREE.Vector3();
  if(R.stiff){let b=-1;for(const v of R.pts){const l=v.y*0.2+Math.hypot(v.x,v.z)+Math.max(0,v.z)*0.3;if(l>b){b=l;top.copy(v)}}}else top.set(0,PUP[PKEY[P.type]].d.hat*0.6+0.05,0);
  const local=top.clone().sub(H.c).multiplyScalar(R.s),at=()=>{const v=H.b.quaternion.vmult(cv(local));return V3(v.x+H.b.position.x,v.y+H.b.position.y,v.z+H.b.position.z)};
  for(const it of FX.items)if(it.limp===P)it.t=it.life;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xf2e6cc,transparent:true,opacity:0.7}));l.frustumCulled=false;prop(l);const a=g.attributes.position,rope=y=>{const p=at();a.setXYZ(0,p.x,lerp(p.y+4,p.y,y),p.z);a.setXYZ(1,p.x,p.y+6,p.z);a.needsUpdate=true};
  await tw(0.22,rope,ease.in);sfx.boing();const p=at(),hook=R.hook=new CANNON.Body({mass:0,type:CANNON.Body.KINEMATIC,collisionFilterGroup:0,collisionFilterMask:0});hook.position.copy(cv(p));w.addBody(hook);const c=new CANNON.PointToPointConstraint(H.b,cv(local),hook,new CANNON.Vec3(),60);w.addConstraint(c);R.cons.push(c);
  R.t=1;R.free=true;let y0=p.y,last=0;await tw(o.d||1,e=>{if(!P.rag)return;const y=5.5*e;hook.position.set(p.x,y0+y,p.z);rope(1)},ease.in,()=>offStage(P));l.visible=false;P.root.visible=false;ragStop(P)}
// splinters: the body falls apart into pieces of its own shell
const SHARD=new Map();
function shardsOf(geo,n){let r=SHARD.get(geo);if(r)return r;const p=geo.attributes.position,ix=geo.index,b=boxOf(hullPts(geo)),H=b.max.y-b.min.y,rows=3,cols=Math.round(n/rows),bins=new Map();
  for(let i=0;i<ix.count;i+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){const k=ix.getX(i+j);x+=p.getX(k)/3;y+=p.getY(k)/3;z+=p.getZ(k)/3}const row=clamp(Math.floor((y-b.min.y)/H*rows+Math.sin(Math.atan2(x,z)*5)*0.18),0,rows-1),col=Math.floor(((Math.atan2(x,z)/TAU+1.5+row*0.13+Math.sin(y*30)*0.012)%1)*cols);const key=row*20+col;(bins.get(key)||bins.set(key,[]).get(key)).push(ix.getX(i),ix.getX(i+1),ix.getX(i+2))}
  r=[];for(const l of bins.values()){if(l.length<12)continue;const g=new THREE.BufferGeometry(),map=new Map(),id=[];for(const v of l){if(!map.has(v))map.set(v,map.size);id.push(map.get(v))}const c=new THREE.Vector3();for(const v of map.keys())c.add(_pv.fromBufferAttribute(p,v));c.divideScalar(map.size);
    for(const n in geo.attributes){const A=geo.attributes[n],q=new A.array.constructor(map.size*A.itemSize);let j=0;for(const v of map.keys()){for(let e=0;e<A.itemSize;e++)q[j*A.itemSize+e]=A.array[v*A.itemSize+e]-(n==='position'?c.getComponent(e):0);j++}g.setAttribute(n,new THREE.BufferAttribute(q,A.itemSize,A.normalized))}
    r.push({g:thicken(g,id,c),c})}SHARD.set(geo,r);return r}
// a carved shell becomes a chunk: the same surface again further in, and walls along the break
function thicken(g,id,c){const n=g.attributes.position.count,o=new THREE.BufferGeometry(),k=0.42;for(const a in g.attributes){const A=g.attributes[a],w=A.itemSize,q=new A.array.constructor(n*2*w);q.set(A.array);q.set(A.array,n*w);
    if(a==='position')for(let i=n;i<n*2;i++){q[i*3]=(q[i*3]+c.x)*k-c.x;q[i*3+1]*=0.92;q[i*3+2]=(q[i*3+2]+c.z)*k-c.z}o.setAttribute(a,new THREE.BufferAttribute(q,w,A.normalized))}
  const pos=o.attributes.position,key=i=>[0,1,2].map(j=>Math.round(pos.array[i*3+j]*2000)).join(),ix=id.slice(),E=new Map();for(let i=0;i<id.length;i+=3){ix.push(id[i]+n,id[i+2]+n,id[i+1]+n);for(let j=0;j<3;j++){const a=id[i+j],b=id[i+(j+1)%3],x=key(b)+'|'+key(a);if(E.has(x))E.delete(x);else E.set(key(a)+'|'+key(b),[a,b])}}
  for(const [a,b] of E.values())ix.push(b,a,a+n,b,a+n,b+n);o.setIndex(ix);o.computeBoundingSphere();return o}
const TWOFACE=new Map(),twoFaced=m=>{let r=TWOFACE.get(m);if(!r){r=m.clone();r.side=THREE.DoubleSide;TWOFACE.set(m,r)}return r};
function looseCopy(n){const keep=[];n.traverse(x=>{keep.push([x,x.userData]);x.userData={}});const c=n.clone(true);for(const [x,u] of keep)x.userData=u;return c}
// o.speed, o.up, o.dir extra push, o.mats other materials (glass, ice), o.n splinters
function breakUp(P,o={}){P.root.updateWorldMatrix(true,true);const U=PUP[PKEY[P.type]],mat=P.white?U.w:U.b,mid=V3();P.solid[0].getWorldPosition(mid);const ctr=P.sway.localToWorld(V3(0,P.h*0.4,0)),sp=o.speed||1.8,up=o.up||2.2,life=o.life||3;let i=0;
  const go=(m,h=1)=>{const d=m.getWorldPosition(V3()).sub(ctr);d.y*=0.5;if(d.lengthSq()<1e-4)d.set(Math.random()-0.5,0,Math.random()-0.5);d.normalize().multiplyScalar(sp*(0.6+Math.random()*0.7));d.y=up*(0.4+Math.random()*0.8)*h;if(o.dir)d.addScaledVector(o.dir,(o.dirK||1)*(0.5+Math.random()));const w=()=>(Math.random()-0.5)*13;toss(m,{v:d,w:V3(w(),w(),w()),life:life*(0.85+Math.random()*0.3),mass:h>1?0.3:0.12,sound:()=>sfx.tap()})};
  for(const s of shardsOf(U.geo.body,PHY.light?9:15)){const m=new THREE.Mesh(s.g,o.mats?o.mats[i++%o.mats.length]:twoFaced(mat));m.castShadow=!PHY.light;m.position.copy(s.c);P.sway.add(m);scene.attach(m);go(m)}
  for(const n of [P.head,P.swR,P.swL]){const c=looseCopy(n);if(o.mats)c.traverse(x=>{if(x.isMesh)x.material=o.mats[i++%o.mats.length]});const e=n.matrixWorld;scene.add(c);e.decompose(c.position,c.quaternion,c.scale);const pts=[];if(n===P.head){pts.push(...hullPts(U.geo.head));if(U.geo.hat)pts.push(...hullPts(U.geo.hat).map(v=>v.clone().add(V3(0,U.d.hat,0))))}go(c,1.25)}
  P.root.visible=false;ragStop(P)}
// only the hat comes off
function dropHat(P,v,w,o={}){const g=PUP[PKEY[P.type]].geo.hat,m=g&&P.head.children.find(x=>x.geometry===g&&x.visible);if(!m)return null;const c=new THREE.Mesh(m.geometry,m.material);c.castShadow=true;m.updateWorldMatrix(true,false);m.matrixWorld.decompose(c.position,c.quaternion,c.scale);m.visible=false;scene.add(c);
  return toss(c,Object.assign({v,w:w||V3((Math.random()-0.5)*8,(Math.random()-0.5)*8,(Math.random()-0.5)*8),mass:0.2,sound:x=>sfx.clack(1.5)},o))}
