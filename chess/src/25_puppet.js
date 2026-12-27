// ===================== PUPPETS: CARVED MODELS, MOVING FACES, STRING PHYSICS =====================
// Shapes and paint come from puppets.js (made by chess/tools). Every puppet is a chain of joints:
//   root (place on the board) > lag (swings on the strings) > sway (what the acts pose) > body, neck > head > hat, arms > hands
// The acts only touch root, sway, head and arms; lag, neck and the inner arm joints belong to the physics below.
const PT={P:1,N:2,B:3,R:4,Q:5,K:6};
const PNAME=['','Pawn','Knight','Bishop','Rook','Queen','King'];
const PKEY=['','pawn','knight','bishop','rook','queen','king'];
const PUP={};
function mesh(geo,mat,parent,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function G(key,fn){return GEO[key]||(GEO[key]=fn())}

// ---------- loading ----------
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function puppetGeo(p){const g=new THREE.BufferGeometry(),q=new Uint16Array(bytes(p.p)),v=new Float32Array(q.length);for(let i=0;i<q.length;i++)v[i]=q[i]/65535*p.sc+p.lo[i%3];
  g.setAttribute('position',new THREE.BufferAttribute(v,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(bytes(p.n)),4,true));
  g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(bytes(p.uv)),2,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(p.i)),1));g.computeBoundingSphere();return g}
async function picture(src,srgb){const im=new Image();im.src=src;await im.decode();const t=new THREE.Texture(im);t.flipY=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t}
async function loadPuppets(){await Promise.all(PKEY.slice(1).map(async k=>{const d=window.PUPPETS[k];const [w,b,rm,nm]=await Promise.all([picture(d.w,true),picture(d.b,true),picture(d.rm),picture(d.nm)]);
    const mat=map=>new THREE.MeshStandardMaterial({map,roughnessMap:rm,metalnessMap:rm,normalMap:nm,normalMapType:THREE.ObjectSpaceNormalMap,roughness:1,metalness:1});
    const geo={};for(const n in d.parts)geo[n]=puppetGeo(d.parts[n]);geo.body.computeBoundingBox();geo.body.translate(0,-geo.body.boundingBox.min.y,0); /* stands right on the board */
    PUP[k]={d,geo,w:mat(w),b:mat(b),mouth:d.mouth&&mouthGeo(d.mouth)}}));
  GEO.bMitre=PUP.bishop.geo.hat;GEO.qCrown=PUP.queen.geo.hat;GEO.kCrown=PUP.king.geo.hat;window.PUPPETS=null;buildFaces()}
function mouthGeo(m){const g=new THREE.PlaneGeometry(m.w*2,m.h*2,12,7),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,m.z[i]);g.computeVertexNormals();return g}

// ---------- faces: glass eyes that turn, lids, brows, painted mouths ----------
const EXPRS=['happy','shock','dizzy','angry','sad','sleep'];
//            lid   eye size  brow height  brow tilt
const EXPR={happy:[0.12,1,0.05,0.08],shock:[-0.25,1.22,0.75,0.25],dizzy:[0.5,1.05,0.1,0.35],angry:[0.42,1,-0.42,-0.55],sad:[0.5,1,0.25,0.6],sleep:[1.5,1,-0.1,0.15]};
const FACE={mouth:{},eye:{}};
function buildFaces(){
  for(const e of EXPRS)FACE.mouth[e]=new THREE.MeshStandardMaterial({map:mouthTex(e),transparent:true,roughness:0.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  for(const [k,c1,c2] of [['w','#1c6f78','#0b2f38'],['b','#8a4a1c','#2c1206']]){const c=mkCanvas(512,256),g=c.getContext('2d');g.fillStyle='#fbf4e4';g.fillRect(0,0,512,256);const x=128,y=128;
    const gr=g.createRadialGradient(x,y,6,x,y,40);gr.addColorStop(0,c1);gr.addColorStop(0.8,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.beginPath();g.arc(x,y,40,0,TAU);g.fill();
    g.strokeStyle='rgba(255,230,180,0.25)';g.lineWidth=1.5;for(let i=0;i<28;i++){const a=i/28*TAU;g.beginPath();g.moveTo(x+Math.cos(a)*22,y+Math.sin(a)*22);g.lineTo(x+Math.cos(a)*36,y+Math.sin(a)*36);g.stroke()}
    g.fillStyle='#0a0504';g.beginPath();g.arc(x,y,21,0,TAU);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(x+13,y-14,7.5,0,TAU);g.fill();g.beginPath();g.arc(x-12,y+12,3.5,0,TAU);g.fill();
    FACE.eye[k]=new THREE.MeshStandardMaterial({map:ctex(c),roughness:0.12})}
  const std=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.5});
  FACE.tail={w:std(0x1d4a44),b:std(0x6e1420)};FACE.lid={w:std(0xd09a68),b:std(0xd09a68),wn:std(0xd9c5a2),bn:std(0x3a2a28)};FACE.brow={w:{king:std(0xe8dcc4),queen:std(0x5a2418),bishop:std(0x4a2a1a),rook:std(0x6a4426),pawn:std(0x5a3418)},b:{king:std(0x4a4244),queen:std(0x1c1010),bishop:std(0x1c1210),rook:std(0x24140e),pawn:std(0x24140e)}};
}
function mouthTex(e){const c=mkCanvas(256,128),g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
  if(e!=='sleep')for(const x of [34,222]){const gr=g.createRadialGradient(x,40,1,x,40,32);gr.addColorStop(0,'rgba(205,62,58,0.5)');gr.addColorStop(1,'rgba(205,62,58,0)');g.fillStyle=gr;g.fillRect(x-34,0,68,80)}
  g.strokeStyle='#35130c';g.lineWidth=5;
  if(e==='shock'){g.fillStyle='#2c0807';g.beginPath();g.ellipse(128,70,22,34,0,0,TAU);g.fill();g.stroke();g.fillStyle='#b8433e';g.beginPath();g.ellipse(128,90,13,10,0,0,TAU);g.fill()}
  else if(e==='angry'){g.fillStyle='#fff6e2';g.beginPath();g.moveTo(80,78);g.quadraticCurveTo(128,46,176,78);g.quadraticCurveTo(128,92,80,78);g.fill();g.stroke();g.lineWidth=3;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(128+i*17,62+Math.abs(i)*4);g.lineTo(128+i*17,82-Math.abs(i)*1);g.stroke()}}
  else if(e==='sad'){g.lineWidth=7;g.beginPath();g.moveTo(92,88);g.quadraticCurveTo(128,48,164,88);g.stroke()}
  else if(e==='dizzy'){g.lineWidth=6;g.beginPath();for(let i=0;i<=8;i++)g.lineTo(80+i*12,68+(i%2?10:-10));g.stroke()}
  else if(e==='sleep'){g.fillStyle='#35130c';g.beginPath();g.ellipse(128,70,11,9,0,0,TAU);g.fill()}
  else{g.fillStyle='#571511';g.beginPath();g.moveTo(74,50);g.quadraticCurveTo(128,72,182,50);g.quadraticCurveTo(160,104,128,104);g.quadraticCurveTo(96,104,74,50);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff6e2';g.beginPath();g.moveTo(88,58);g.quadraticCurveTo(128,74,168,58);g.quadraticCurveTo(164,70,158,74);g.quadraticCurveTo(128,84,98,74);g.closePath();g.fill();g.fillStyle='#c0504a';g.beginPath();g.ellipse(128,96,17,7,0,0,TAU);g.fill()}
  return ctex(c)}
function addFace(P,key,head){const d=PUP[key].d,sd=P.white?'w':'b',r=d.er,horse=key==='knight';P.eyeL=[];
  const EY=G('eye',()=>new THREE.SphereGeometry(1,20,14)),LD=G('lid',()=>new THREE.SphereGeometry(1.1,18,8,0,TAU,0,Math.PI*0.5)),BR=G('brow',()=>{const c=new THREE.QuadraticBezierCurve3(V3(-1.05,-0.12,0),V3(0,0.62,0.18),V3(1.05,-0.12,0));return new THREE.TubeGeometry(c,8,0.2,6)});
  for(const e of d.eye){const g=new THREE.Group();g.position.set(e[0],e[1],e[2]-r*0.28);g.rotation.y=e[3];g.scale.setScalar(r);head.add(g);const sq=new THREE.Group();sq.scale.set(1,1.06,0.82);g.add(sq);
    const ball=new THREE.Mesh(EY,FACE.eye[sd]),lid=new THREE.Mesh(LD,FACE.lid[sd+(horse?'n':'')]);ball.receiveShadow=true;sq.add(ball,lid);let brow=null;
    if(!horse){brow=new THREE.Mesh(BR,FACE.brow[sd][key]);g.add(brow)}
    P.eyeL.push({g,ball,lid,brow,s:e[0]<0?-1:1})}
  if(d.mouth){P.mouth=new THREE.Mesh(PUP[key].mouth,FACE.mouth.happy);P.mouth.position.y=d.mouth.y;head.add(P.mouth)}
  P.fx=EXPR.happy.slice()}

// ---------- building one ----------
function makeArm(P,s,key,mat){ // s: -1 = the puppet's right (local -x)
  const d=PUP[key].d,pv=new THREE.Group();pv.position.set(s*d.sh[0],d.sh[1],0);P.sway.add(pv);const sw=new THREE.Group();pv.add(sw);
  mesh(PUP[key].geo[s<0?'armR':'armL'],mat,sw);const hand=new THREE.Group();hand.position.set(0,-d.len,0);sw.add(hand);return {pv,sw,hand}}
function makePiece(type,white){const key=PKEY[type],U=PUP[key],d=U.d,mat=white?U.w:U.b,M=white?MAT.w:MAT.b;
  const P={type,white,root:new THREE.Group(),lag:new THREE.Group(),sway:new THREE.Group(),neck:new THREE.Group(),head:new THREE.Group(),anchors:[],cut:false,busy:false,phase:Math.random()*TAU,sq:-1,props:[],h:d.h,headY:0,armRest:d.rest,
    expr:'happy',blink:Math.random()*4,blinkT:1,gl:{t:Math.random()*3,yaw:0,pitch:0},yaw:0,pitch:0,lift:0,ph:null};
  P.root.add(P.lag);P.lag.add(P.sway);P.root.userData.piece=P;mesh(U.geo.body,mat,P.sway);
  P.neck.position.y=d.neck;P.sway.add(P.neck);P.neck.add(P.head);mesh(U.geo.head,mat,P.head);if(U.geo.hat)mesh(U.geo.hat,mat,P.head,0,d.hat,0);
  addFace(P,key,P.head);
  const R=makeArm(P,-1,key,mat),L=makeArm(P,1,key,mat);Object.assign(P,{armR:R.pv,swR:R.sw,handR:R.hand,armL:L.pv,swL:L.sw,handL:L.hand});
  if(type===PT.N){const tail=new THREE.Group();tail.position.set(0,0.36,-0.14);P.sway.add(tail);P.tail=tail; // a carved horse tail over the tunic
    mesh(G('nTail',()=>{const c=new THREE.CatmullRomCurve3([V3(0,0,0.04),V3(0,0.05,-0.06),V3(0,-0.04,-0.13),V3(0,-0.17,-0.13),V3(0,-0.25,-0.17)]);const g=new THREE.TubeGeometry(c,14,0.034,9),p=g.attributes.position;
      for(let i=0;i<p.count;i++){const k=Math.floor(i/10)/14,q=c.getPointAt(Math.min(1,k)),w=0.55+Math.sin(Math.min(1,k*1.15)*Math.PI)*0.75-k*0.4;p.setXYZ(i,q.x+(p.getX(i)-q.x)*w,q.y+(p.getY(i)-q.y)*w,q.z+(p.getZ(i)-q.z)*w)}g.computeVertexNormals();return g}),FACE.tail[white?'w':'b'],tail)}
  // where the strings are tied
  const anc=(parent,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);parent.add(o);P.anchors.push(o)};
  const top=type===PT.N?0.3:type===PT.R?0:d.hat;if(type===PT.R){anc(P.sway,-0.13,d.h*0.97,0);anc(P.sway,0.13,d.h*0.97,0)}else{anc(P.head,-0.08,top,0);anc(P.head,0.08,top,0)}
  anc(P.handR,0,0,0);anc(P.handL,0,0,0);P.solid=[];P.root.traverse(o=>{if(o.isMesh&&Object.values(U.geo).includes(o.geometry))P.solid.push(o)});P.root.traverse(o=>{if(o.isMesh)o.userData.piece=P});return P}
function setExpr(P,e){P.expr=EXPR[e]?e:'happy';if(P.mouth)P.mouth.material=FACE.mouth[P.expr]}
function resetPose(P){ragStop(P);P.limp=false;P.sway.traverse(o=>{if(o.isMesh)o.visible=true});P.sway.position.set(0,0,0);P.sway.rotation.set(0,0,0);P.sway.scale.set(1,1,1);P.head.rotation.set(0,0,0);P.head.scale.set(1,1,1);P.head.position.set(0,0,0);P.head.visible=true;
  P.armR.rotation.set(0,0,-P.armRest);P.armL.rotation.set(0,0,P.armRest);setExpr(P,'happy');P.root.scale.set(1,1,1);P.sway.visible=true;P.lift=0;P.ph=null;P.sink=P.gripR=P.gripL=false;P.lag.position.set(0,0,0);P.sway.rotation.order='XYZ';P.lag.rotation.set(0,0,0);P.lag.scale.set(1,1,1);P.neck.rotation.set(0,0,0);P.swR.rotation.set(0,0,0);P.swL.rotation.set(0,0,0);
  if(P.tail)P.tail.rotation.set(0,0,0);for(const p of P.props)p.parent&&p.parent.remove(p);P.props.length=0}

// ---------- string physics: whatever moves a puppet, body, head, arms and tail swing after it ----------
//          name  stiffness damping
const SPR={bx:[130,9],bz:[130,9],nx:[210,13],nz:[210,13],ax:[70,5.5],az:[80,6],cx:[70,5.5],cz:[80,6],sq:[420,20]};
const LIM={bx:0.34,bz:0.34,nx:0.45,nz:0.4,ax:1.3,az:0.9,cx:1.3,cz:0.9,sq:0.16};
function stepPuppet(P,dt){if(dt<=0)return;const r=P.root,p=r.position,s=P.ph;
  if(!s){P.ph={x:p.x,y:p.y,z:p.z,yaw:r.rotation.y,vx:0,vy:0,vz:0,vw:0,q:{},v:{}};for(const k in SPR){P.ph.q[k]=0;P.ph.v[k]=0}return}
  const cl=(v,m)=>v<-m?-m:v>m?m:v;const nvx=cl((p.x-s.x)/dt,14),nvy=cl((p.y-s.y)/dt,14),nvz=cl((p.z-s.z)/dt,14),nvw=cl(angDiff(r.rotation.y,s.yaw)/dt,30);
  s.x=p.x;s.y=p.y;s.z=p.z;s.yaw=r.rotation.y;const dx=nvx-s.vx,dy=nvy-s.vy,dz=nvz-s.vz,dw=nvw-s.vw;s.vx=nvx;s.vy=nvy;s.vz=nvz;s.vw=nvw;
  // the push as the puppet feels it: f = forward, l = to its left
  const c=Math.cos(s.yaw),n=Math.sin(s.yaw),f=dx*n+dz*c,l=dx*c-dz*n,v=s.v,q=s.q,spin=Math.min(1,Math.abs(nvw)/14);
  v.bx-=f*0.8;v.bz+=l*0.8;v.nx-=f*0.9+dy*0.35;v.nz+=l*0.9;v.sq+=cl(dy,6)*0.22;
  v.ax+=f*1.7;v.cx+=f*1.7;v.az-=l*1.2-dy*0.9-dw*0.05;v.cz-=l*1.2+dy*0.9-dw*0.05;
  const tgt={az:-spin*0.9,cz:spin*0.9};const h=dt/2;for(let i=0;i<2;i++)for(const k in SPR){const [K,D]=SPR[k];v[k]+=(-K*(q[k]-(tgt[k]||0))-D*v[k])*h;q[k]+=v[k]*h;if(q[k]>LIM[k]){q[k]=LIM[k];v[k]*=-0.3}else if(q[k]<-LIM[k]){q[k]=-LIM[k];v[k]*=-0.3}}
  // arms swing outward freely but stop at the skirt
  P.lag.rotation.set(q.bx,0,q.bz);P.lag.scale.set(1-q.sq*0.5,1+q.sq,1-q.sq*0.5);const gr=P.gripR?0.12:1,gl=P.gripL?0.12:1;P.swR.rotation.set(q.ax*gr,0,Math.min(0.12,q.az)*gr);P.swL.rotation.set(q.cx*gl,0,Math.max(-0.12,q.cz)*gl);P.wob=[q.nx,q.nz];if(P.tail&&!P.busy)P.tail.rotation.set(-q.bx*2+Math.sin(ANIM.t*2+P.phase)*0.06,0,-q.bz*2+Math.sin(ANIM.t*1.4+P.phase)*0.18)}

// ---------- wood on wood: however an act tips, squashes or drops a puppet, no part of it goes through the board ----------
// each carved part is stood in for by its outermost points; P.sink lets a puppet go down a hole
const RIMS=new Map(),RIMDIR=[];for(let i=0;i<90;i++){const y=1-(i+0.5)/45,r=Math.sqrt(1-y*y),a=i*2.399963;RIMDIR.push([Math.cos(a)*r,y,Math.sin(a)*r])}
function rim(geo){let r=RIMS.get(geo);if(r)return r;const p=geo.attributes.position,s=new Set();for(const d of RIMDIR){let b=-1e9,k=0;for(let i=0;i<p.count;i++){const v=p.getX(i)*d[0]+p.getY(i)*d[1]+p.getZ(i)*d[2];if(v>b){b=v;k=i}}s.add(k)}
  r=[...s].map(i=>new THREE.Vector3().fromBufferAttribute(p,i));RIMS.set(geo,r);return r}
function lowest(P){let y=1e9;P.root.updateWorldMatrix(true,true);for(const m of P.solid){if(!m.visible)continue;const e=m.matrixWorld.elements;for(const v of rim(m.geometry)){const w=e[1]*v.x+e[5]*v.y+e[9]*v.z+e[13];if(w<y)y=w}}return y}
function groundPuppet(P){const l=P.lag.position;if(P.sink||!P.root.visible){l.y=0;return}l.y=0;if(P.root.position.y>2)return;const y=lowest(P);if(y<0)l.y=-y/Math.max(0.05,P.root.scale.y)}

// ---------- where they look, blinking, brows ----------
const WATCH={p:null,until:0}; // something on stage worth looking at
const _w=new THREE.Vector3();
function stepFace(P,dt){const g=P.gl;let ty=0,tp=0;
  if(!P.busy&&P.expr!=='sleep'){let t=null;if(WATCH.p&&ANIM.t<WATCH.until&&WATCH.p!==P)t=WATCH.p.root.position;
    if(t&&t.distanceTo(P.root.position)<5.5){_w.copy(t).sub(P.root.position);ty=angDiff(Math.atan2(_w.x,_w.z),P.root.rotation.y);tp=-Math.atan2(_w.y+0.1,Math.hypot(_w.x,_w.z)+0.3)*0.7;if(Math.abs(ty)>2.2)ty=0;P.gl.t=0.5+Math.random()}
    else{g.t-=dt;if(g.t<0){g.t=1.2+Math.random()*4;const k=Math.random();g.pitch=0;if(k<0.4)g.yaw=0;else if(k<0.62&&!P.white===(CAM.side>0)){ // a glance at the audience
          g.yaw=angDiff(Math.atan2(CAM.cur.x-P.root.position.x,CAM.cur.z-P.root.position.z),P.root.rotation.y);g.pitch=-0.45}else{g.yaw=(Math.random()-0.5)*1.9;g.pitch=(Math.random()-0.5)*0.2}}ty=g.yaw;tp=g.pitch}}
  const k=1-Math.exp(-dt*9);const hy=clamp(ty*0.75,-0.95,0.95),hp=clamp(tp*0.8,-0.4,0.3);P.yaw+=(hy-P.yaw)*k;P.pitch+=(hp-P.pitch)*k;const w=P.wob||[0,0];if(!P.rag&&!P.limp)P.neck.rotation.set(P.pitch+w[0],P.yaw,w[1]+P.yaw*0.12);
  // eyes run ahead of the head
  const E=EXPR[P.expr],kf=1-Math.exp(-dt*16);for(let i=0;i<4;i++)P.fx[i]+=(E[i]-P.fx[i])*kf;
  P.blink-=dt;if(P.blink<0){P.blink=1.5+Math.random()*4.5;P.blinkT=0}if(P.blinkT<1)P.blinkT+=dt/0.16;const bl=P.blinkT<1?Math.sin(Math.PI*P.blinkT):0;
  const horse=P.type===PT.N,ex=clamp((hy-P.yaw)*0.9+clamp(ty,-1.2,1.2)*0.35,-0.55,0.55),ep=clamp(tp*0.5+(hp-P.pitch)*0.5,-0.35,0.35);
  for(const e of P.eyeL){const f=P.fx;e.ball.parent.scale.set(f[1],1.06*f[1],0.82);if(P.expr==='dizzy'){const a=ANIM.t*11*e.s;e.ball.rotation.set(Math.sin(a)*0.45,Math.cos(a)*0.45,0)}else e.ball.rotation.set(ep,ex-(horse?0:e.g.rotation.y*0.75),0);
    e.lid.rotation.x=lerp(-0.72+f[0]*1.05,1.5,bl);if(e.brow){e.brow.position.set(0,1.42+f[2]*0.55,0.45);e.brow.rotation.z=-e.s*f[3]}}}
