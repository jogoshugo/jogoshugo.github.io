// Things that fall, roll and tumble for real (Rapier). Only for the eye: nothing here touches the rules of the game.
import * as T from 'three';
import {PIV,NB} from './runner.js';
const K=22.5,clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const v1=V(),v2=V(),v3=V(),q1=Q(),q2=Q(),q3=Q();
export let R=null;export const setEngine=r=>R=r;
const GND=0x0001,OBJ=0x0002,RAG=0x0004,grp=(is,hits)=>(is<<16)|hits;
const xyz=(x,y,z)=>({x,y,z}),quat=q=>({x:q.x,y:q.y,z:q.z,w:q.w});
// A small world. unit: how many game units a metre is.
export class Field{
  constructor(unit,grav,max){this.u=unit;this.w=new R.World(xyz(0,-grav,0));this.items=[];this.max=max;this.acc=0;this.w.timestep=1/60}
  free(){this.w.free();this.w=null}
  flat(y){this.fl=this.w.createCollider(R.ColliderDesc.cuboid(400,5,400).setTranslation(0,y/this.u-5,0).setFriction(.9).setCollisionGroups(grp(GND,0xffff)))}
  // o: k (which model), p [x,y,z], s (size), v, w (speed, spin), hull or box [half sizes] or ball, life
  toss(o){if(this.items.length>=this.max){const i=this.items.findIndex(q=>!q.keep);if(i<0)return null;this.drop(i)}const u=this.u,b=this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(o.p[0]/u,o.p[1]/u,o.p[2]/u).setLinvel(o.v[0]/u,o.v[1]/u,o.v[2]/u).setAngvel(xyz(...(o.w||[rnd(-9,9),rnd(-9,9),rnd(-9,9)]))).setRotation(o.q?quat(o.q):quat(q1.setFromEuler(new T.Euler(rnd(0,6),rnd(0,6),rnd(0,6))))).setLinearDamping(.12).setAngularDamping(.35));
    let c=o.hull?R.ColliderDesc.convexHull(o.hull.map(v=>v*o.s/u)):o.box?R.ColliderDesc.cuboid(...o.box.map(v=>Math.max(.01,v*o.s/u))):R.ColliderDesc.ball(o.ball*o.s/u);c??=R.ColliderDesc.ball(o.s/u);
    this.w.createCollider(c.setFriction(o.fr??.8).setRestitution(o.re??.18).setDensity(o.den??1500).setCollisionGroups(grp(OBJ,o.solo?GND:GND|OBJ|RAG)),b);const it={...o,b,t:0,life:o.life??6,vy:0,hit:0};this.items.push(it);return it}
  drop(i){this.w.removeRigidBody(this.items[i].b);this.items.splice(i,1)}
  sink(it){for(let i=0;i<it.b.numColliders();i++)it.b.collider(i).setCollisionGroups(grp(OBJ,0));it.b.wakeUp()}
  step(dt,each){this.acc=Math.min(this.acc+dt,.05);while(this.acc>=1/60){this.acc-=1/60;if(each)each(1/60);this.w.step()}this.age(dt)}
  age(dt){for(let i=this.items.length;i--;){const o=this.items[i];o.t+=dt;const v=o.b.linvel();o.hit=o.vy<-2.2&&v.y>o.vy*.5?-o.vy:0;o.vy=v.y;if(o.t>o.life||o.b.translation().y<-60)this.drop(i)}}
  // where something is, in game units
  at(o,p,q){const t=o.b.translation(),r=o.b.rotation();p.set(t.x,t.y,t.z).multiplyScalar(this.u);q.set(r.x,r.y,r.z,r.w);return Math.min(1,(o.life-o.t)*2.5)}
}
// The strip of desert around the runner: his dunes, the edges of the chasms, the rock shelves.
export class Near extends Field{
  constructor(max){super(K,34,max);this.fq=Q();this.fe=new T.Euler();this.x0=1e9}
  // absolute x of the game is counted from ax so that the numbers stay small
  ground(gx,walk,wide,edges){if(Math.abs(gx-this.x0)<260&&this.key===edges.join())return;this.key=edges.join();const A=this.ax;if(A===undefined||Math.abs(gx-A)>6000){this.clear();this.ax=gx}this.x0=gx;if(this.gc)this.w.removeCollider(this.gc,false);
    const xs=[];for(let x=gx-420;x<gx+1150;x+=13)xs.push(x);for(const e of edges)if(e>gx-420&&e<gx+1150)xs.push(e-.3,e+.3);xs.sort((a,b)=>a-b);const zs=[-330,-200,-120,-64,-30,0,30,64,110],P=new Float32Array(xs.length*zs.length*3),I=[];
    xs.forEach((x,i)=>zs.forEach((z,j)=>{const g=walk(x),y=g===null?-330:Math.abs(z)<40?g:wide(x,z),k=(i*zs.length+j)*3;P[k]=(x-this.ax)/K;P[k+1]=y/K;P[k+2]=z/K;if(i<xs.length-1&&j<zs.length-1){const a=i*zs.length+j,b=a+1,c=a+zs.length,d=c+1;I.push(a,b,c,b,d,c)}}));
    this.gc=this.w.createCollider(R.ColliderDesc.trimesh(P,new Uint32Array(I)).setFriction(.95).setRestitution(.05).setCollisionGroups(grp(GND,0xffff)))}
  clear(){while(this.items.length)this.drop(0);this.ragEnd()}
  // ---- the runner as a loose body: ten limbs, held together at the joints, with a little strength left in the muscles
  rag(h,x,y,vx,vy,spin,o={}){this.ragEnd();const w=this.w,B=this.B={},rq=q3.setFromRotationMatrix(h.root).clone(),off=V((x-this.ax)/K,y/K,0);this.ragO=o;this.ragT=0;
    const body=(b,den,...cs)=>{const p=V().copy(h.Ps[b]).applyMatrix4(h.root).divideScalar(K).add(off),q=Q().multiplyQuaternions(rq,h.Rw[b]);const rb=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(quat(q)).setLinvel(vx/K,vy/K,0).setAngvel(xyz(0,0,spin)).setAngularDamping(1.1).setLinearDamping(.05).setCcdEnabled(true).setGravityScale(o.g||1));
      for(const c of cs)w.createCollider(c.setDensity(den*1000).setFriction(.85).setRestitution(.08).setCollisionGroups(grp(RAG,GND|OBJ)),rb);B[b]=rb;return rb};
    const m=(b,x,y,z)=>[x-PIV[b][0]/K,y-PIV[b][1]/K,z-PIV[b][2]/K],cap=(b,A,E,r)=>{const a=V(...m(b,...A)),e=V(...m(b,...E)),l=a.distanceTo(e),c=a.clone().add(e).multiplyScalar(.5),q=Q().setFromUnitVectors(V(0,1,0),e.sub(a).normalize());return R.ColliderDesc.capsule(l/2,r).setTranslation(c.x,c.y,c.z).setRotation(quat(q))};
    body(0,1.2,cap(0,[-.07,.93,0],[.07,.93,0],.125));body(15,1,cap(15,[-.09,1.36,-.01],[.09,1.36,-.01],.14),cap(15,[-.04,1.16,0],[.04,1.16,0],.13));body(2,.9,cap(2,[0,1.60,.0],[0,1.68,.01],.12));
    for(const s of[1,-1]){const t=s>0?3:6,a=s>0?9:11;body(t,1.1,cap(t,[s*.09,.84,0],[s*.10,.56,.02],.082));body(t+1,1,cap(t+1,[s*.10,.47,.03],[s*.11,.15,0],.062),cap(t+1,[s*.115,.05,-.03],[s*.125,.045,.17],.045));body(a,.8,cap(a,[s*.19,1.41,0],[s*.23,1.20,-.02],.055));body(a+1,.8,cap(a+1,[s*.236,1.14,-.02],[s*.246,.90,.05],.045))}
    this.J=[];const hold=(p,c,at,hinge)=>{const a=xyz(...m(p,...at)),b=xyz(...m(c,...at));const j=w.createImpulseJoint(hinge?R.JointData.revolute(a,b,xyz(1,0,0)):R.JointData.spherical(a,b),B[p],B[c],true);if(hinge){j.setLimits(...hinge);j.configureMotorPosition(hinge[2],70,9)}else this.J.push([p,c,new T.Quaternion().setFromEuler(new T.Euler(...({15:[.25,0,0],2:[.15,0,0],3:[-.5,0,.12],6:[-.25,0,-.12],9:[-.5,0,.6],11:[-.7,0,-.6]}[c]))),{15:.55,2:.8,3:1.25,6:1.25,9:1.9,11:1.9}[c],{15:16,2:5,3:11,6:11,9:3.4,11:3.4}[c]])};
    const p=b=>PIV[b].map(v=>v/K);hold(0,15,p(1));hold(15,2,p(2));for(const t of[3,6]){hold(0,t,p(t));hold(t,t+1,p(t+1),[0,2.4,.7])}for(const a of[9,11]){hold(15,a,p(a));hold(a,a+1,p(a+1),[-2.4,0,-.6])}}
  // muscles: pull every joint gently to a natural bend, hard when it is bent too far
  tone(h){const o=this.ragO,B=this.B;this.ragT+=h;const k0=o.weak?Math.max(.12,.8-this.ragT*.9):.8;for(const[p,c,rest,lim,kk]of this.J){const a=B[p],b=B[c];let r=a.rotation();q1.set(r.x,r.y,r.z,r.w);r=b.rotation();q2.set(r.x,r.y,r.z,r.w);q3.copy(q1).multiply(o.weak?rest:this.flail(c,rest)).multiply(q2.invert());if(q3.w<0)q3.set(-q3.x,-q3.y,-q3.z,-q3.w);const s=Math.hypot(q3.x,q3.y,q3.z),an=2*Math.atan2(s,q3.w);if(s<1e-4)continue;const f=(k0*an+Math.max(0,an-lim)*6)*kk*6*h/s,wa=a.angvel(),wb=b.angvel(),d=kk*.55*h*(an>lim?2.5:1);const t=xyz(q3.x*f-(wb.x-wa.x)*d,q3.y*f-(wb.y-wa.y)*d,q3.z*f-(wb.z-wa.z)*d);b.applyTorqueImpulse(t,true);a.applyTorqueImpulse(xyz(-t.x,-t.y,-t.z),true)}
    // he stays on the running line, and near the place where the game has him
    const g=B[0],t=g.translation(),v=g.linvel();if(o.home){const hx=(o.home()-this.ax)/K-t.x;for(const b of[0,15]){const M=B[b].mass();B[b].applyImpulse(xyz((clamp(hx*22,-40,40)-v.x*1.5)*M*h,0,(-t.z*9-v.z*2)*M*h),true)}}}
  // still falling: arms and legs row through the air
  flail(c,rest){const t=this.ragT*13,a={9:[-1.6+1.3*Math.sin(t),.9],11:[-1.6-1.3*Math.sin(t+.6),-.9],3:[-.6+.7*Math.sin(t*.7+1),.15],6:[-.3-.7*Math.sin(t*.7+1),-.15]}[c];return a?this.fq.setFromEuler(this.fe.set(a[0],0,a[1])):rest}
  // what the picture needs: turn and place of the limbs, seen from (x,y)
  ragPut(x,y){const out=this.out??=Array.from({length:NB},()=>null),B=this.B;for(let b=0;b<NB;b++){const r=B[b];if(!r){out[b]=null;continue}const o=this['o'+b]??={p:V(),q:Q()},t=r.translation(),q=r.rotation();o.p.set(t.x*K+this.ax-x,t.y*K-y,t.z*K);o.q.set(q.x,q.y,q.z,q.w);out[b]=o}
    // the waist sits between hips and chest
    const w=this.o1??={p:V(),q:Q()};w.q.copy(out[0].q).slerp(out[15].q,.5);w.p.set(...PIV[1]).sub(v1.set(...PIV[0])).applyQuaternion(out[0].q).add(out[0].p);out[1]=w;return out}
  ragEnd(){if(this.B){for(const b in this.B)this.w.removeRigidBody(this.B[b]);this.B=null}}
}
// ---- pieces of machines, made here: bent plates, pipes, beams, wheels. Same layout as the models in models.bin
export function scrap(kind){const g={plate:()=>new T.BoxGeometry(12,.7,8,5,1,3),pipe:()=>new T.CylinderGeometry(1.1,1.1,15,9,3),beam:()=>new T.BoxGeometry(17,1.6,1.6,4,1,1),wheel:()=>new T.CylinderGeometry(5.5,5.5,2.4,14,1)}[kind]();const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(kind==='plate')p.setY(i,y+.035*x*x*.6-.12*z+Math.sin(x*1.7+z)*.35);if(kind==='pipe')p.setX(i,x+.018*y*y);if(kind==='beam')p.setY(i,y+Math.sin(x*.18)*1.3)}g.computeVertexNormals();
  const n=p.count,A=new Int16Array(n*4),B=new Int8Array(n*4),C=new Uint8Array(n*4),D=new Uint8Array(n*4),N=g.attributes.normal,col={plate:[118,92,72],pipe:[84,76,70],beam:[128,84,54],wheel:[60,56,54]}[kind];for(let i=0;i<n;i++){A.set([p.getX(i)*1000,p.getY(i)*1000,p.getZ(i)*1000,kind==='wheel'?2:1],i*4);B.set([N.getX(i)*127,N.getY(i)*127,N.getZ(i)*127,0],i*4);C.set([...col.map(v=>v*1.25),235],i*4)}
  const o=new T.BufferGeometry();o.setAttribute('pm',new T.BufferAttribute(A,4));o.setAttribute('nm',new T.BufferAttribute(B,4,true));o.setAttribute('ca',new T.BufferAttribute(C,4,true));o.setAttribute('an',new T.BufferAttribute(D,4));o.setIndex(g.index);return o}
export const SCRAP={plate:[6,.6,4],pipe:[1.2,7.5,1.2],beam:[8.5,1,1],wheel:[5,1.2,5]};
// ---- cutting a house in two along a slanted plane: walls are cut through, so both halves have ragged but fitting edges
// piece: {g,tri:[i...]} with the attributes of the model; n·p<d goes to the first half
export function cut(g,n,d,S){const at=['pm','nm','ca','an'].map(k=>g.getAttribute(k)),ix=g.index.array,out=[0,1].map(()=>({v:[[],[],[],[]],i:[],m:new Map()}));
  const put=(o,vs)=>{for(let k=0;k<4;k++)o.v[k].push(...vs[k]);return o.v[0].length/4-1},get=i=>at.map(a=>[...a.array.subarray(i*4,i*4+4)]),old=(s,i)=>{const o=out[s];let k=o.m.get(i);if(k===undefined)o.m.set(i,k=put(o,get(i)));return k};
  const D=i=>{const a=at[0].array,j=i*4,x=a[j]*S,y=a[j+1]*S,z=a[j+2]*S;return n[0]*x+n[1]*y+n[2]*z-d+.9*Math.sin(x*1.9+z*1.3+y)},mid=(a,b,t)=>get(a).map((u,k)=>{const w=at[k].array,j=b*4;return k===3||k===0?u.map((q,e)=>e===3||k===3?q:q+(w[j+e]-q)*t):u.map((q,e)=>q+(w[j+e]-q)*t)});
  for(let t=0;t<ix.length;t+=3){const T_=[ix[t],ix[t+1],ix[t+2]],e=T_.map(D),s=e.map(v=>v<0?0:1);if(s[0]===s[1]&&s[1]===s[2]){out[s[0]].i.push(...T_.map(i=>old(s[0],i)));continue}
    const k=s[0]===s[1]?2:s[1]===s[2]?0:1,a=T_[k],b=T_[(k+1)%3],c=T_[(k+2)%3],ea=e[k],eb=e[(k+1)%3],ec=e[(k+2)%3],m1=mid(a,b,ea/(ea-eb)),m2=mid(a,c,ea/(ea-ec)),A=out[s[k]],B=out[1-s[k]],sa=s[k];
    A.i.push(old(sa,a),put(A,m1),put(A,m2));const p=put(B,m1),q=put(B,m2);B.i.push(p,old(1-sa,b),old(1-sa,c),p,old(1-sa,c),q)}
  return out.filter(o=>o.i.length>5).map(o=>{const h=new T.BufferGeometry();h.setAttribute('pm',new T.BufferAttribute(new Int16Array(o.v[0]),4));h.setAttribute('nm',new T.BufferAttribute(new Int8Array(o.v[1]),4,true));h.setAttribute('ca',new T.BufferAttribute(new Uint8Array(o.v[2]),4,true));h.setAttribute('an',new T.BufferAttribute(new Uint8Array(o.v[3]),4));h.setIndex(o.i);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],a=o.v[0];for(let i=0;i<a.length;i+=4)for(let j=0;j<3;j++){const v=a[i+j]*S;lo[j]=Math.min(lo[j],v);hi[j]=Math.max(hi[j],v)}return{g:h,lo,hi}})}
// ---- the falling city. Lengths in town units (10 to a metre here).
export class Town extends Field{
  constructor(){super(10,17,400);this.flat(0);this.balls=[];this.list=[]}
  // o: {p,q,e}: a house that stands until something touches it
  house(o){const b=this.w.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(o.p.x/10,o.p.y/10,o.p.z/10).setRotation(quat(o.q)));this.w.createCollider(R.ColliderDesc.cuboid(o.e[0]*.088,o.e[1]*.098,o.e[2]*.088).setFriction(.75).setRestitution(.04).setDensity(1.4).setCollisionGroups(grp(OBJ,GND|OBJ|RAG)),b);o.b=b;o.vy=0;this.list.push(o)}
  gone(o){this.w.removeRigidBody(o.b);this.list.splice(this.list.indexOf(o),1)}
  loose(o,v,w){o.b.setBodyType(R.RigidBodyType.Dynamic,true);o.b.setLinvel(xyz(v[0]/10,v[1]/10,v[2]/10),true);o.b.setAngvel(xyz(...w),true);o.b.setAngularDamping(.5);o.b.setLinearDamping(.15);o.live=1}
  hole(o){o.under=1;for(let i=0;i<o.b.numColliders();i++)o.b.collider(i).setCollisionGroups(grp(OBJ,RAG));o.b.wakeUp()}
  // the worm: a row of balls that nothing can stop
  worm(pts,r){while(this.balls.length<pts.length){const b=this.w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,-90,0));this.w.createCollider(R.ColliderDesc.ball(r/10).setFriction(.35).setCollisionGroups(grp(RAG,OBJ)),b);this.balls.push(b)}pts.forEach((p,i)=>{const b=this.balls[i],t=xyz(p[0]/10,p[1]/10,.05),far=Math.abs(b.translation().y-t.y)+Math.abs(b.translation().x-t.x)>4;if(far)b.setTranslation(t,true);b.setNextKinematicTranslation(t)})}
  run(h){this.w.timestep=h;this.w.step();for(const o of this.list){if(!o.live)continue;const t=o.b.translation(),r=o.b.rotation(),v=o.b.linvel();/* houses are heavy: the worm shoves them, it does not throw them */const hx=Math.hypot(v.x,v.z),k=hx>6?6/hx:1;if(k<1||v.y>6.5)o.b.setLinvel(xyz(v.x*k,Math.min(v.y,6.5),v.z*k),true);{const a=o.b.angvel(),l=Math.hypot(a.x,a.y,a.z);if(l>2.2)o.b.setAngvel(xyz(a.x*2.2/l,a.y*2.2/l,a.z*2.2/l),true)}o.p.set(t.x*10,t.y*10,t.z*10);o.q.set(r.x,r.y,r.z,r.w);o.hit=o.vy<-1.6&&v.y>o.vy*.45?-o.vy:0;o.vy=v.y;o.rest=o.b.isSleeping()||Math.abs(v.x)+Math.abs(v.y)<.15;if(o.under&&t.y<-9){o.dead=1}}}
}
