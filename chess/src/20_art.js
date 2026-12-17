// ===================== ART: TEXTURES, MATERIALS, MARIONETTES =====================
const sqX=f=>f-3.5,sqZ=r=>3.5-r;
const sqPos=sq=>new THREE.Vector3(sqX(sq&7),0,sqZ(sq>>4));
const lathe=(pts,seg=32)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

function genGrain(w,h,light,dark,seed,ring=6){ // plain wood grain canvas
  const L=hexc(light),D=hexc(dark),c=mkCanvas(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;
  for(let y=0;y<h;y++){const v=y/h;for(let x=0;x<w;x++){const u=x/w;const warp=fbm(u*3,v*1,3,3,seed);
    const rg=fract(u*ring+warp*2.2+fbm(u*2,v*6,2,2,seed+5)*0.25);const late=Math.pow(sstep(0.55,0.98,rg),1.5)+Math.pow(1-rg,18)*0.5;
    const streak=fbm(u*60,v*3,60,3,seed+9);const t=clamp(late*0.55+streak*0.4-0.1,0,1);const i=(y*w+x)*4;
    d[i]=L[0]+(D[0]-L[0])*t;d[i+1]=L[1]+(D[1]-L[1])*t;d[i+2]=L[2]+(D[2]-L[2])*t;d[i+3]=255}}
  g.putImageData(im,0,0);return c}
function hexc(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}

// ---------- faces (transparent decals; expression = happy | shock | dizzy | angry | sad) ----------
function faceTex(expr,w,h,cu){
  const c=mkCanvas(w,h),g=c.getContext('2d');const cx=cu*w,s=h/256,ey=h*0.43,my=h*0.6,dx=30*s;
  g.lineCap='round';g.lineJoin='round';
  // cheeks
  for(const sx of [-1,1]){const gr=g.createRadialGradient(cx+sx*44*s,h*0.56,1,cx+sx*44*s,h*0.56,18*s);gr.addColorStop(0,'rgba(230,80,90,0.55)');gr.addColorStop(1,'rgba(230,80,90,0)');g.fillStyle=gr;g.fillRect(cx+sx*44*s-20*s,h*0.56-20*s,40*s,40*s)}
  const eye=(x,big,py)=>{g.fillStyle='#fffaf0';g.strokeStyle='#1a0d08';g.lineWidth=3*s;g.beginPath();g.ellipse(x,ey,(big?15:12)*s,(big?19:15)*s,0,0,TAU);g.fill();g.stroke();
    g.fillStyle='#1a0d08';g.beginPath();g.ellipse(x,ey+(py||2)*s,(big?5:7.5)*s,(big?6:9)*s,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+2.5*s,ey-2*s,2.6*s,0,TAU);g.fill()};
  g.strokeStyle='#2a140a';g.lineWidth=5*s;
  if(expr==='dizzy'){for(const sx of [-1,1]){g.beginPath();for(let a=0;a<14;a+=0.3){const r=a*1.1*s;g.lineTo(cx+sx*dx+Math.cos(a)*r,ey+Math.sin(a)*r)}g.stroke()}
    g.beginPath();for(let i=0;i<=8;i++){g.lineTo(cx-22*s+i*5.5*s,my+(i%2?5:-5)*s)}g.stroke()}
  else{
    eye(cx-dx,expr==='shock');eye(cx+dx,expr==='shock');
    // brows
    g.lineWidth=5*s;g.strokeStyle='#2a140a';
    for(const sx of [-1,1]){g.beginPath();if(expr==='angry'){g.moveTo(cx+sx*(dx+16*s),ey-24*s);g.lineTo(cx+sx*(dx-12*s),ey-16*s)}else if(expr==='shock'){g.arc(cx+sx*dx,ey-14*s,16*s,-Math.PI*0.85,-Math.PI*0.15)}else if(expr==='sad'){g.moveTo(cx+sx*(dx+14*s),ey-14*s);g.lineTo(cx+sx*(dx-12*s),ey-24*s)}else{g.arc(cx+sx*dx,ey-10*s,16*s,-Math.PI*0.8,-Math.PI*0.2)}g.stroke()}
    // mouth
    if(expr==='shock'){g.fillStyle='#3a0a0a';g.beginPath();g.ellipse(cx,my+6*s,9*s,12*s,0,0,TAU);g.fill()}
    else if(expr==='angry'){g.fillStyle='#fffaf0';g.strokeStyle='#2a140a';g.lineWidth=3*s;g.beginPath();g.moveTo(cx-20*s,my);g.quadraticCurveTo(cx,my+14*s,cx+20*s,my);g.closePath();g.fill();g.stroke();g.beginPath();for(let i=-2;i<=2;i++){g.moveTo(cx+i*7*s,my+2*s);g.lineTo(cx+i*7*s,my+8*s)}g.stroke()}
    else if(expr==='sad'){g.beginPath();g.arc(cx,my+16*s,14*s,-Math.PI*0.8,-Math.PI*0.2);g.stroke()}
    else{g.fillStyle='#7a1010';g.beginPath();g.moveTo(cx-20*s,my-2*s);g.quadraticCurveTo(cx,my+22*s,cx+20*s,my-2*s);g.quadraticCurveTo(cx,my+6*s,cx-20*s,my-2*s);g.fill();g.lineWidth=3.5*s;g.stroke()}
  }
  return ctex(c)}
const EXPRS=['happy','shock','dizzy','angry','sad'];

// ---------- shared materials ----------
let MAT,FACES,GEO={};
function buildMaterials(){
  const grain=ctex(genGrain(256,256,'#ffffff','#cfc3b0',7,5),true,true);
  const std=(o)=>new THREE.MeshStandardMaterial(o);
  const side=w=>({
    body:std({color:w?0xf4e7cf:0x3a2028,map:grain,roughness:0.36}),
    body2:std({color:w?0xe4d2b0:0x281418,map:grain,roughness:0.4}),
    accent:std({color:w?0x1f7a74:0xa3182c,roughness:0.55}),
    trim:std({color:w?0xe0b75c:0xc9ccd6,metalness:0.85,roughness:0.28}),
    skin:std({color:w?0xf5d2a6:0xc08a5e,map:grain,roughness:0.5}),
    hair:std({color:w?0xf8f2e2:0x1a1214,roughness:0.7}),
    cape:std({color:w?0x1f7a74:0xa3182c,roughness:0.55,side:THREE.DoubleSide}),
  });
  MAT={w:side(true),b:side(false),
    dark:std({color:0x150a0a,roughness:0.9}),black:new THREE.MeshBasicMaterial({color:0x040202}),
    ivory:std({color:0xfff6e2,roughness:0.4}),
    iron:std({color:0x2c2c30,metalness:0.7,roughness:0.4}),brass:std({color:0xd6a84a,metalness:0.9,roughness:0.25}),
    wood:std({color:0xb07a46,map:grain,roughness:0.55}),rope:std({color:0xcaa874,roughness:0.9}),
    red:std({color:0xd02030,roughness:0.5}),cream:std({color:0xfff1d8,roughness:0.8}),pink:std({color:0xf7a1b8,roughness:0.6}),
    yellow:std({color:0xffd23a,roughness:0.45}),orange:std({color:0xff8a1a,roughness:0.5}),sack:std({color:0x9b7a4c,roughness:0.95}),
    green:std({color:0x3aa860,roughness:0.5}),steel:std({color:0xdfe4ea,metalness:0.9,roughness:0.2}),
    magic:new THREE.MeshBasicMaterial({color:0xb8f0ff,transparent:true,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false}),
    hole:new THREE.MeshBasicMaterial({color:0x000000}),
  };
  FACES={sph:{},cyl:{}};
  for(const e of EXPRS){FACES.sph[e]=faceMat(faceTex(e,512,256,0.25));FACES.cyl[e]=faceMat(faceTex(e,1024,256,0.5))}
}
function faceMat(t){return new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:0.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}

// ---------- marionette pieces ----------
const PT={P:1,N:2,B:3,R:4,Q:5,K:6};
const PNAME=['','Pawn','Knight','Bishop','Rook','Queen','King'];
function mesh(geo,mat,parent,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function G(key,fn){return GEO[key]||(GEO[key]=fn())}
function makeArm(P,s,y,x,len,M){ // s: -1 = piece's right (local -x)
  const pv=new THREE.Group();pv.position.set(s*x,y,0);P.sway.add(pv);
  mesh(G('shoulder',()=>new THREE.SphereGeometry(0.04,12,8)),M.accent,pv);
  mesh(G('arm'+len,()=>new THREE.CapsuleGeometry(0.026,len,4,8)),M.accent,pv,0,-len/2-0.02,0);
  const hand=new THREE.Group();hand.position.set(0,-len-0.06,0);pv.add(hand);
  mesh(G('hand',()=>new THREE.SphereGeometry(0.042,12,8)),M.skin,hand);
  pv.rotation.z=s*0.18;return {pv,hand};
}
function makeHead(P,M,y,r,expr0='happy'){
  const head=new THREE.Group();head.position.y=y;P.sway.add(head);
  mesh(G('head'+r,()=>new THREE.SphereGeometry(r,32,20)),M.skin,head);
  const f=new THREE.Mesh(G('face'+r,()=>new THREE.SphereGeometry(r*1.012,32,20)),FACES.sph[expr0]);head.add(f);P.faces.push({m:f,set:FACES.sph});
  // nose
  mesh(G('nose',()=>new THREE.SphereGeometry(0.022,10,8)),M.skin,head,0,-r*0.08,r*0.98);
  return head}
function makePiece(type,white){
  const M=white?MAT.w:MAT.b;
  const P={type,white,root:new THREE.Group(),sway:new THREE.Group(),faces:[],anchors:[],cut:false,busy:false,phase:Math.random()*TAU,sq:-1,props:[]};
  P.root.add(P.sway);P.root.userData.piece=P;
  const base=(r,h=0.1)=>{mesh(G('base'+r,()=>lathe([[0,0],[r,0],[r+0.01,0.035],[r-0.02,0.065],[r-0.07,0.085],[r-0.08,h]],40)),M.body2,P.sway);mesh(G('band'+r,()=>new THREE.TorusGeometry(r-0.015,0.012,6,40).rotateX(Math.PI/2)),M.trim,P.sway,0,0.045,0)};
  let head,armY,armX,armLen=0.13,h;
  if(type===PT.P){
    base(0.26);mesh(G('pBody',()=>lathe([[0.18,0.1],[0.16,0.18],[0.12,0.3],[0.1,0.36],[0.15,0.38],[0.15,0.405],[0.08,0.42],[0,0.43]])),M.body,P.sway);
    head=makeHead(P,M,0.53,0.115);
    mesh(G('pHat',()=>new THREE.SphereGeometry(0.122,24,12,0,TAU,0,Math.PI*0.42)),M.accent,head,0,0.012,-0.01).rotation.x=-0.25;
    mesh(G('pPom',()=>new THREE.SphereGeometry(0.035,10,8)),M.trim,head,0,0.13,-0.03);
    armY=0.36;armX=0.13;h=0.68;
  }else if(type===PT.R){
    base(0.3);mesh(G('rBody',()=>lathe([[0.22,0.1],[0.2,0.2],[0.19,0.6],[0.235,0.64],[0.235,0.7],[0,0.7]])),M.body,P.sway);
    mesh(G('rBand',()=>new THREE.CylinderGeometry(0.197,0.2,0.05,32)),M.accent,P.sway,0,0.24,0);
    for(let i=0;i<5;i++){const a=i/5*TAU;const m=mesh(G('rMerl',()=>new THREE.BoxGeometry(0.1,0.09,0.07)),M.body,P.sway,Math.sin(a)*0.2,0.74,Math.cos(a)*0.2);m.rotation.y=a}
    head=new THREE.Group();P.sway.add(head);head.position.y=0.47;
    const f=new THREE.Mesh(G('rFace',()=>new THREE.CylinderGeometry(0.193,0.194,0.3,40,1,true,-Math.PI,TAU)),FACES.cyl.happy);head.add(f);P.faces.push({m:f,set:FACES.cyl});
    mesh(G('nose',()=>new THREE.SphereGeometry(0.022,10,8)),M.body,head,0,-0.01,0.2);
    armY=0.5;armX=0.2;h=0.8;
  }else if(type===PT.N){
    base(0.28);mesh(G('nBody',()=>lathe([[0.2,0.1],[0.16,0.18],[0.15,0.3],[0.18,0.33],[0,0.34]])),M.body,P.sway);
    head=new THREE.Group();head.position.set(0,0.34,0);P.sway.add(head);
    const neck=mesh(G('nNeck',()=>new THREE.CapsuleGeometry(0.1,0.28,6,14)),M.body,head,0,0.17,-0.02);neck.rotation.x=0.25;
    const skull=mesh(G('nSkull',()=>new THREE.CapsuleGeometry(0.095,0.2,6,14)),M.body,head,0,0.4,0.08);skull.rotation.x=Math.PI/2-0.35;
    mesh(G('nSnout',()=>new THREE.SphereGeometry(0.085,16,12)),M.skin,head,0,0.33,0.24).scale.set(1,0.85,1.05);
    for(const sx of [-1,1]){mesh(G('nNost',()=>new THREE.SphereGeometry(0.014,8,6)),MAT.black,head,sx*0.035,0.35,0.32);
      const ear=mesh(G('nEar',()=>new THREE.ConeGeometry(0.035,0.1,10)),M.body,head,sx*0.05,0.56,0.0);ear.rotation.z=-sx*0.25;
      const eye=mesh(G('nEye',()=>new THREE.SphereGeometry(0.04,14,10)),MAT.ivory,head,sx*0.075,0.46,0.13);
      const pup=mesh(G('nPup',()=>new THREE.SphereGeometry(0.022,10,8)),MAT.black,eye,sx*0.012,0.002,0.026);P.pupils=(P.pupils||[]).concat(pup);P.eyes=(P.eyes||[]).concat(eye)}
    for(let i=0;i<6;i++){const t=i/5;mesh(G('nMane',()=>new THREE.SphereGeometry(0.04,10,8)),M.accent,head,0,0.53-t*0.36,-0.06-t*0.07+(t>0.5?(t-0.5)*0.1:0)).scale.set(0.7,1,1.2)}
    mesh(G('nBridle',()=>new THREE.TorusGeometry(0.088,0.012,6,24)),M.trim,head,0,0.36,0.2).rotation.x=0.35;
    const tail=new THREE.Group();tail.position.set(0,0.22,-0.17);P.sway.add(tail);mesh(G('nTail',()=>new THREE.ConeGeometry(0.05,0.2,10)),M.accent,tail,0,-0.07,-0.05).rotation.x=-2.4;P.tail=tail;
    armY=0.3;armX=0.16;armLen=0.1;h=0.95;
  }else if(type===PT.B){
    base(0.27);mesh(G('bBody',()=>lathe([[0.19,0.1],[0.16,0.2],[0.12,0.45],[0.1,0.55],[0.14,0.58],[0.14,0.61],[0.07,0.63],[0,0.635]])),M.body,P.sway);
    mesh(G('bSash',()=>new THREE.TorusGeometry(0.135,0.022,8,30).rotateX(Math.PI/2)),M.accent,P.sway,0,0.3,0);
    head=makeHead(P,M,0.73,0.11);
    const mitre=mesh(G('bMitre',()=>lathe([[0.0,0],[0.1,0],[0.112,0.06],[0.1,0.14],[0.065,0.22],[0.02,0.27],[0,0.28]])),M.accent,head,0,0.06,-0.005);
    mesh(G('bSlit',()=>new THREE.BoxGeometry(0.025,0.13,0.24)),MAT.dark,head,0,0.25,0).rotation.x=0.35;
    mesh(G('bBall',()=>new THREE.SphereGeometry(0.03,10,8)),M.trim,head,0,0.355,0);
    mesh(G('bBand',()=>new THREE.TorusGeometry(0.103,0.012,6,24).rotateX(Math.PI/2)),M.trim,head,0,0.075,0);
    armY=0.52;armX=0.12;h=1.05;
  }else if(type===PT.Q){
    base(0.3);mesh(G('qBody',()=>lathe([[0.23,0.1],[0.22,0.2],[0.15,0.4],[0.085,0.55],[0.09,0.66],[0.13,0.7],[0.13,0.72],[0.06,0.74],[0,0.745]])),M.body,P.sway);
    mesh(G('qBelt',()=>new THREE.TorusGeometry(0.09,0.018,8,28).rotateX(Math.PI/2)),M.trim,P.sway,0,0.56,0);
    {const g=new THREE.TorusGeometry(0.12,0.03,10,48);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),a=Math.atan2(y,x),k=1+0.25*Math.sin(a*14);const R=Math.hypot(x,y),nx=x/R*0.12,ny=y/R*0.12;p.setXYZ(i,nx+(x-nx)*k,ny+(y-ny)*k,p.getZ(i)*k)}g.computeVertexNormals();g.rotateX(Math.PI/2);mesh(G('qRuff',()=>g),M.accent,P.sway,0,0.72,0)}
    head=makeHead(P,M,0.84,0.115);
    mesh(G('qHair',()=>new THREE.SphereGeometry(0.122,24,14,0,TAU,0,Math.PI*0.5)),M.hair,head,0,0.0,-0.02).rotation.x=-0.5;
    mesh(G('qCrown',()=>new THREE.CylinderGeometry(0.085,0.075,0.05,24,1,true)),M.trim,head,0,0.12,0);
    for(let i=0;i<8;i++){const a=i/8*TAU;const sp=mesh(G('qSpike',()=>new THREE.ConeGeometry(0.018,0.07,6)),M.trim,head,Math.sin(a)*0.083,0.175,Math.cos(a)*0.083);mesh(G('qPearl',()=>new THREE.SphereGeometry(0.014,8,6)),MAT.ivory,sp,0,0.04,0)}
    armY=0.66;armX=0.1;armLen=0.15;h=1.12;
  }else{ // king
    base(0.31);mesh(G('kBody',()=>lathe([[0.22,0.1],[0.2,0.22],[0.15,0.45],[0.13,0.66],[0.16,0.7],[0.16,0.73],[0.07,0.75],[0,0.755]])),M.body,P.sway);
    mesh(G('kBelt',()=>new THREE.TorusGeometry(0.152,0.02,8,30).rotateX(Math.PI/2)),M.trim,P.sway,0,0.42,0);
    const cape=mesh(G('kCape',()=>new THREE.CylinderGeometry(0.175,0.26,0.62,24,1,true,Math.PI*0.62,Math.PI*0.76)),M.cape,P.sway,0,0.41,0);
    head=makeHead(P,M,0.86,0.12);
    mesh(G('kBeard',()=>new THREE.SphereGeometry(0.1,20,12,0,TAU,Math.PI*0.5,Math.PI*0.5)),M.hair,head,0,-0.03,0.05).scale.set(1,1.3,0.9);
    mesh(G('kCrown',()=>new THREE.CylinderGeometry(0.1,0.09,0.11,24)),M.trim,head,0,0.15,0);
    mesh(G('kVelv',()=>new THREE.SphereGeometry(0.085,16,10,0,TAU,0,Math.PI*0.5)),M.accent,head,0,0.2,0);
    mesh(G('kCrossV',()=>new THREE.BoxGeometry(0.03,0.12,0.03)),M.trim,head,0,0.33,0);mesh(G('kCrossH',()=>new THREE.BoxGeometry(0.09,0.03,0.03)),M.trim,head,0,0.34,0);
    armY=0.66;armX=0.15;armLen=0.15;h=1.25;
  }
  P.head=head;P.h=h;P.headY=head.position.y;
  const R=makeArm(P,-1,armY,armX,armLen,M),L=makeArm(P,1,armY,armX,armLen,M);P.armR=R.pv;P.handR=R.hand;P.armL=L.pv;P.handL=L.hand;P.armRest=0.18;
  // string anchors (local objects that the strings attach to)
  const anc=(parent,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);parent.add(o);P.anchors.push(o);return o};
  if(type===PT.N){anc(head,0,0.55,0.05);anc(P.sway,0,0.2,-0.15)}else if(type===PT.R){anc(P.sway,-0.15,0.78,0);anc(P.sway,0.15,0.78,0)}else{anc(head,-0.1,0.05,0);anc(head,0.1,0.05,0)}
  anc(P.handR,0,-0.03,0);anc(P.handL,0,-0.03,0);
  P.root.traverse(o=>{if(o.isMesh)o.userData.piece=P});
  return P;
}
function setExpr(P,e){for(const f of P.faces)f.m.material=f.set[e]||f.set.happy;
  if(P.pupils){const k=e==='shock'?0.6:e==='dizzy'?1.3:1;for(const p of P.pupils)p.scale.setScalar(k);for(const s of P.eyes)s.scale.setScalar(e==='shock'?1.25:1)}}
function resetPose(P){P.sway.traverse(o=>{if(o.isMesh)o.visible=true});P.sway.position.set(0,0,0);P.sway.rotation.set(0,0,0);P.sway.scale.set(1,1,1);P.head.rotation.set(0,0,0);P.head.scale.set(1,1,1);P.head.position.set(0,P.headY,0);P.head.visible=true;
  P.armR.rotation.set(0,0,-P.armRest);P.armL.rotation.set(0,0,P.armRest);setExpr(P,'happy');P.root.scale.set(1,1,1);P.sway.visible=true;
  if(P.tail)P.tail.rotation.set(0,0,0);for(const p of P.props)p.parent&&p.parent.remove(p);P.props.length=0}
