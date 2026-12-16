// ===================== STAGE + MARIONETTE =====================
const STG={};
function paintFace(){
  const w=1024,h=512;
  const g0=genCracked(w,h,(u,v,gr)=>{const fu=Math.abs(u-0.25);const pale=sstep(0.35,0.05,fu)*sstep(0.95,0.3,v);
    return [lerp(150,236,pale)-gr*20,lerp(128,214,pale)-gr*24,lerp(88,168,pale)-gr*30]},{cells:26,width:0.05,seed:21});
  const g=g0.col.getContext('2d');const X=u=>u*w,Y=v=>v*h;
  // sunken shading under the eyes
  for(const u of [0.186,0.314]){const gr=g.createRadialGradient(X(u),Y(0.47),4,X(u),Y(0.47),70);gr.addColorStop(0,'rgba(40,30,20,0.75)');gr.addColorStop(1,'rgba(40,30,20,0)');g.fillStyle=gr;g.beginPath();g.ellipse(X(u),Y(0.47),70,46,0,0,TAU);g.fill()}
  // brows: sharp painted arches
  g.strokeStyle='#2a160b';g.lineCap='round';g.lineWidth=9;
  g.beginPath();g.moveTo(X(0.145),Y(0.38));g.quadraticCurveTo(X(0.18),Y(0.30),X(0.232),Y(0.355));g.stroke();
  g.beginPath();g.moveTo(X(0.355),Y(0.38));g.quadraticCurveTo(X(0.32),Y(0.30),X(0.268),Y(0.355));g.stroke();
  // curled painted moustache
  g.lineWidth=11;g.beginPath();g.moveTo(X(0.25),Y(0.585));g.bezierCurveTo(X(0.22),Y(0.565),X(0.18),Y(0.58),X(0.175),Y(0.55));g.stroke();
  g.beginPath();g.moveTo(X(0.25),Y(0.585));g.bezierCurveTo(X(0.28),Y(0.565),X(0.32),Y(0.58),X(0.325),Y(0.55));g.stroke();
  // grin with stitch marks
  g.lineWidth=6;g.strokeStyle='#3a0e08';g.beginPath();g.moveTo(X(0.185),Y(0.625));g.quadraticCurveTo(X(0.25),Y(0.68),X(0.315),Y(0.625));g.stroke();
  g.lineWidth=3;for(let i=0;i<9;i++){const t=i/8,x=lerp(0.195,0.305,t),y=0.638+Math.sin(t*Math.PI)*0.02;g.beginPath();g.moveTo(X(x),Y(y-0.018));g.lineTo(X(x),Y(y+0.014));g.stroke()}
  // smile lines
  g.lineWidth=4;g.strokeStyle='rgba(60,30,15,0.55)';g.beginPath();g.arc(X(0.17),Y(0.6),40,-0.6,0.9);g.stroke();g.beginPath();g.arc(X(0.33),Y(0.6),40,Math.PI-0.9,Math.PI+0.6);g.stroke();
  return {map:ctex(g0.col),normal:ctex(normalCanvas(g0.hf,w,h,3,true),false)};
}
function paintTunic(){
  const s=512,c=mkCanvas(s,s),g=c.getContext('2d');const cols=['#16605d','#c8962c','#5e1222','#c8962c'];
  const n=6,dw=s/n;for(let j=-1;j<=n*2;j++)for(let i=-1;i<=n;i++){const cx=i*dw+(j%2?dw/2:0),cy=j*dw/2;g.fillStyle=cols[(i+j*3+40)%4];g.beginPath();g.moveTo(cx,cy-dw/2);g.lineTo(cx+dw/2,cy);g.lineTo(cx,cy+dw/2);g.lineTo(cx-dw/2,cy);g.closePath();g.fill();g.strokeStyle='#e8c76a';g.lineWidth=2.5;g.stroke()}
  const im=g.getImageData(0,0,s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const k=0.82+0.18*fb2(x/s*64,y/s*64,64,64,2,9)+(((x+y)&3)===0?-0.05:0);const i=(y*s+x)*4;im.data[i]*=k;im.data[i+1]*=k;im.data[i+2]*=k}
  g.putImageData(im,0,0);const t=ctex(c,true,true);return t;
}
function eyeTex(){const s=256,c=mkCanvas(s,s),g=c.getContext('2d');g.fillStyle='#e8dcc0';g.fillRect(0,0,s,s);
  // sphere uv: front (+z) at u=0.25
  const cx=s*0.25,cy=s*0.5;const gr=g.createRadialGradient(cx,cy,2,cx,cy,30);gr.addColorStop(0,'#000');gr.addColorStop(0.28,'#000');gr.addColorStop(0.32,'#ffcf4a');gr.addColorStop(0.7,'#d86a10');gr.addColorStop(1,'#3a1204');
  g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,30,58,0,0,TAU);g.fill();return ctex(c)}

function deformHead(geo){
  const p=geo.attributes.position,v=new THREE.Vector3();
  const eyes=[new THREE.Vector3(-0.38,0.18,0.9).normalize(),new THREE.Vector3(0.38,0.18,0.9).normalize()];
  const brows=[new THREE.Vector3(-0.38,0.42,0.82).normalize(),new THREE.Vector3(0.38,0.42,0.82).normalize()];
  const cheeks=[new THREE.Vector3(-0.6,-0.1,0.78).normalize(),new THREE.Vector3(0.6,-0.1,0.78).normalize()];
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const r=v.length(),d=v.clone().normalize();let k=1;
    for(const e of eyes){const t=1-d.dot(e);if(t<0.07)k-=0.13*Math.pow(1-t/0.07,2)}
    for(const b of brows){const t=1-d.dot(b);k+=0.07*Math.exp(-t*90)}
    for(const c of cheeks){const t=1-d.dot(c);k+=0.06*Math.exp(-t*40)}
    k+=d.z>0.5&&Math.abs(d.y+0.05)<0.1&&Math.abs(d.x)<0.1?0.05:0;
    let x=d.x*r*k,y=d.y*r*k,z=d.z*r*k;
    if(d.y>0){y*=1.14}else{const s=1+0.28*d.y;x*=s;z*=lerp(1,s,0.5);y*=1.05}
    if(d.z<-0.3)z*=0.92;
    p.setXYZ(i,x,y,z)}
  geo.computeVertexNormals();return geo;
}

function buildPuppet(){
  const face=paintFace(),tunicMap=paintTunic(),eyeMap=eyeTex();const pw=woodMaterialSet({light:'#9a6838',dark:'#3e200d',seed:41,ring:4,bump:2},256);
  const M={
    wood:new THREE.MeshPhysicalMaterial({map:pw.map,normalMap:pw.normalMap,roughnessMap:pw.roughnessMap,roughness:1,clearcoat:0.55,clearcoatRoughness:0.3}),
    face:new THREE.MeshPhysicalMaterial({map:face.map,normalMap:face.normal,normalScale:new THREE.Vector2(0.5,0.5),roughness:0.42,clearcoat:0.7,clearcoatRoughness:0.25}),
    tunic:new THREE.MeshPhysicalMaterial({map:tunicMap,roughness:0.75,sheen:0.6,sheenColor:new THREE.Color(0xffe0a0),sheenRoughness:0.5}),
    ruff:new THREE.MeshPhysicalMaterial({color:0xe9dfc6,roughness:0.8,sheen:0.5,sheenColor:new THREE.Color(0xffffff)}),
    felt:new THREE.MeshPhysicalMaterial({color:0x123c3a,roughness:0.95,sheen:1,sheenColor:new THREE.Color(0x60b0a0),sheenRoughness:0.6}),
    leather:new THREE.MeshPhysicalMaterial({color:0x4a0c12,roughness:0.45,clearcoat:0.5}),
    eye:new THREE.MeshPhysicalMaterial({map:eyeMap,emissive:0xff8a20,emissiveMap:eyeMap,emissiveIntensity:0.6,roughness:0.05,clearcoat:1}),
    mouth:new THREE.MeshBasicMaterial({color:0x050101}),
    gold:MAT.gold,teeth:MAT.ivory
  };
  const root=new THREE.Group();const S=0.0088;const body=new THREE.Group();body.scale.setScalar(S);root.add(body);
  const J={};const jnt=(name,parent,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);parent.add(o);J[name]=o;return o};
  const mesh=(geo,mat,parent,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m};
  const lathe=(pts,seg=32)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
  jnt('pelvis',body,0,7.6,0);
  // breeches with zig-zag hem
  {const g=lathe([[0.01,-1.4],[1.4,-1.35],[1.95,-0.6],[1.85,0.4],[1.5,0.9],[0.01,0.95]],36);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<-1.2){const a=Math.atan2(p.getZ(i),p.getX(i));p.setY(i,y-0.35*Math.abs(Math.sin(a*6)))}}g.computeVertexNormals();mesh(g,M.tunic,J.pelvis)}
  jnt('spine',J.pelvis,0,0.7,0);jnt('chest',J.spine,0,2.5,0);
  mesh(lathe([[0.01,-2.6],[1.6,-2.5],[2.05,-1.3],[2.15,0.2],[1.95,0.9],[1.1,1.25],[0.5,1.35],[0.01,1.36]],40),M.tunic,J.chest);
  for(let i=0;i<3;i++)mesh(new THREE.SphereGeometry(0.22,12,8),M.gold,J.chest,0,-1.6+i*0.8,2.08-Math.abs(i-1)*0.02);
  // pleated ruff
  {const g=new THREE.TorusGeometry(1.45,0.6,16,72);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(y,x),R=Math.hypot(x,y);const k=1+0.32*Math.sin(a*22);const nx=x/R*1.45,ny=y/R*1.45;p.setXYZ(i,nx+(x-nx)*k,ny+(y-ny)*k,z*k)}g.computeVertexNormals();g.rotateX(Math.PI/2);mesh(g,M.ruff,J.chest,0,1.25,0)}
  jnt('neck',J.chest,0,1.35,0);mesh(new THREE.CylinderGeometry(0.42,0.5,1.2,16),M.wood,J.neck,0,0.5,0);
  jnt('head',J.neck,0,1.0,0);
  const headC=new THREE.Group();headC.position.set(0,1.75,0);J.head.add(headC);
  mesh(deformHead(new THREE.SphereGeometry(1.75,64,48)),M.face,headC);
  // eyes in sockets
  J.eyes=[];for(const sx of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.4,24,16),M.eye,headC,sx*0.6,0.3,1.42);J.eyes.push(e)}
  // eyelids (carved, half-closed for a sly look)
  for(const sx of [-1,1]){const lid=mesh(new THREE.SphereGeometry(0.43,24,12,0,TAU,0,Math.PI*0.42),M.face,headC,sx*0.6,0.3,1.42);lid.rotation.x=0.5}
  // long carved nose, slightly upturned
  {const g=lathe([[0.01,0],[0.46,0.05],[0.42,0.6],[0.3,1.5],[0.17,2.3],[0.08,2.75],[0.01,2.8]],20);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)-0.07*y*y)}g.computeVertexNormals();g.rotateX(Math.PI/2);const n=mesh(g,M.face,headC,0,-0.12,1.45);n.rotation.x=-0.05}
  // ears
  for(const sx of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.45,16,12),M.face,headC,sx*1.72,0.05,0);e.scale.set(0.35,1,0.7)}
  // mouth cavity + hinged jaw
  mesh(new THREE.SphereGeometry(0.75,20,12),M.mouth,headC,0,-0.75,0.95).scale.set(1.1,0.55,0.6);
  jnt('jaw',headC,0,-0.55,0.2);
  {const g=new THREE.SphereGeometry(1.25,40,20,0,TAU,Math.PI*0.5,Math.PI*0.5);g.scale(1.02,0.62,1.0);const j=mesh(g,M.face,J.jaw,0,-0.12,0.32);
   for(let i=0;i<6;i++){mesh(new THREE.BoxGeometry(0.16,0.2,0.1),M.teeth,J.jaw,-0.45+i*0.18,-0.05,1.48-Math.abs(i-2.5)*0.05)}}
  // crooked hat with brass bell
  {const g=lathe([[0.01,0],[1.85,0],[1.7,0.4],[1.2,1.6],[0.7,3.0],[0.3,4.2],[0.01,4.6]],32);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)-0.12*y*y);p.setZ(i,p.getZ(i)-0.04*y*y)}g.computeVertexNormals();
   const hat=new THREE.Group();hat.position.set(0.15,1.55,-0.1);hat.rotation.z=0.12;headC.add(hat);mesh(g,M.felt,hat);
   const band=mesh(new THREE.TorusGeometry(1.72,0.16,10,40),M.gold,hat,0,0.28,0);band.rotation.x=Math.PI/2;
   const bell=mesh(new THREE.SphereGeometry(0.32,16,12),MAT.brass,hat,-0.12*4.6*4.6,4.7,-0.04*4.6*4.6);J.bell=bell}
  // arms
  for(const [s,n] of [[-1,'L'],[1,'R']]){
    const sh=jnt('sh'+n,J.chest,s*2.1,0.55,0);mesh(new THREE.SphereGeometry(0.55,16,12),M.wood,sh);
    const sl=mesh(new THREE.SphereGeometry(1,20,16),M.tunic,sh,0,-1.35,0);sl.scale.set(0.82,1.45,0.82);
    const el=jnt('el'+n,sh,0,-2.9,0);mesh(new THREE.SphereGeometry(0.42,14,10),M.wood,el);
    mesh(new THREE.CapsuleGeometry(0.34,1.7,6,12),M.wood,el,0,-1.25,0);
    const wr=jnt('wr'+n,el,0,-2.45,0);mesh(new THREE.SphereGeometry(0.3,12,8),M.wood,wr);
    const hand=mesh(new THREE.SphereGeometry(0.62,18,14),M.wood,wr,0,-0.75,0.05);hand.scale.set(0.82,1.2,0.45);
    const th=mesh(new THREE.CapsuleGeometry(0.15,0.5,4,8),M.wood,wr,-s*0.45,-0.5,0.2);th.rotation.z=s*0.6;
  }
  // legs
  for(const [s,n] of [[-1,'L'],[1,'R']]){
    const hp=jnt('hip'+n,J.pelvis,s*1.0,-0.6,0);
    const th=mesh(new THREE.SphereGeometry(1,20,16),M.tunic,hp,0,-1.3,0);th.scale.set(0.85,1.55,0.85);
    const kn=jnt('kn'+n,hp,0,-3.2,0);mesh(new THREE.SphereGeometry(0.46,14,10),M.wood,kn);
    mesh(new THREE.CapsuleGeometry(0.38,2.0,6,12),M.wood,kn,0,-1.5,0);
    const an=jnt('an'+n,kn,0,-3.1,0);
    // curled pointed shoe
    {const g=lathe([[0.01,-0.2],[0.45,0.0],[0.55,0.7],[0.4,1.6],[0.2,2.3],[0.01,2.6]],18);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>1.3){const t=(y-1.3);p.setZ(i,p.getZ(i)+t*t*0.55)}}g.computeVertexNormals();g.rotateX(Math.PI/2);g.scale(1,0.75,1);
     mesh(g,M.leather,an,0,-0.15,-0.2)}
  }
  // wooden control bar (the "airplane")
  const bar=new THREE.Group();
  {const a=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.008,0.012),MAT.lightWood),b=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.008,0.09),MAT.lightWood),c=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.008,0.01),MAT.lightWood);c.position.z=0.04;bar.add(a,b,c);shadowAll(bar)}
  // string anchors: [puppet joint, local offset (cm), bar local point (m)]
  const anchors=[[J.wrL,[0,-0.4,0],[-0.068,0,0]],[J.wrR,[0,-0.4,0],[0.068,0,0]],[headC,[-1.75,0.1,0],[-0.03,0,0.04]],[headC,[1.75,0.1,0],[0.03,0,0.04]],[J.knL,[0,0,0.4],[-0.022,0,-0.042]],[J.knR,[0,0,0.4],[0.022,0,-0.042]],[J.pelvis,[0,0.4,-1.9],[0,0,-0.03]]];
  const sGeo=new THREE.BufferGeometry();sGeo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(anchors.length*2*3),3));
  const strings=new THREE.LineSegments(sGeo,new THREE.LineBasicMaterial({color:0xf3ead2,transparent:true,opacity:0.75}));strings.frustumCulled=false;
  const dGeo=new THREE.BufferGeometry();dGeo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(anchors.length*2*3),3));
  const dangles=new THREE.LineSegments(dGeo,new THREE.LineBasicMaterial({color:0xf3ead2,transparent:true,opacity:0.0}));dangles.frustumCulled=false;
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  return {root,body,J,M,bar,anchors,strings,dangles,headC};
}

// ---------- animation ----------
const PKEYS=['px','py','prz','prx','sx','sz','hx','hy','hz','jaw','sLx','sLa','eL','sRx','sRa','eR','hLx','hLa','kL','hRx','hRa','kR','barT','barR'];
function makePuppetAnim(P){const st={};for(const k of PKEYS)st[k]={x:0,v:0,t:0};return {P,st,mode:'idle',mt:0,cut:0,cutT:0,lookX:0,lookY:0.5,glow:0.6,K:80,C:8}}
function setPuppetMode(A,m){if(A.mode==='collapse'&&m!=='rise')return;A.mode=m;A.mt=0}
function puppetTargets(A,t,dt){
  const T={};for(const k of PKEYS)T[k]=0;const m=A.mode,mt=A.mt;
  // idle base: hanging, breathing, watching the ball
  T.px=clamp(A.lookX*0.35,-0.08,0.08);T.py=Math.sin(t*1.7)*0.12;T.prz=Math.sin(t*0.8)*0.05;
  T.hy=clamp(A.lookX*3,-0.7,0.7);T.hx=clamp(0.35-A.lookY*0.4,-0.2,0.5);T.hz=Math.sin(t*0.6)*0.1;
  T.sLa=0.18+Math.sin(t*1.3)*0.04;T.sRa=0.18+Math.sin(t*1.1+1)*0.04;T.eL=-0.25;T.eR=-0.25;T.sLx=Math.sin(t*0.9)*0.08;T.sRx=-Math.sin(t*0.9)*0.08;
  T.kL=0.08;T.kR=0.08;T.barT=Math.sin(t*0.8)*0.04;T.jaw=0.02;
  if(m==='dance'){const w=t*11;T.py=Math.abs(Math.sin(w))*0.9-0.2;T.hLx=-Math.max(0,Math.sin(w))*0.9;T.hRx=-Math.max(0,-Math.sin(w))*0.9;T.kL=Math.max(0,Math.sin(w))*1.2;T.kR=Math.max(0,-Math.sin(w))*1.2;
    T.sLa=1.3+Math.sin(w*0.5)*0.6;T.sRa=1.3-Math.sin(w*0.5)*0.6;T.eL=-0.9;T.eR=-0.9;T.hz=Math.sin(w*0.5)*0.35;T.barT=Math.sin(w*0.5)*0.25;T.barR=Math.sin(w)*0.15;T.jaw=0.3*Math.abs(Math.sin(w))}
  else if(m==='bow'){const k=sstep(0,0.3,mt)*sstep(1.6,1.1,mt);T.sx=0.95*k;T.hx=0.4*k+T.hx*(1-k);T.sRx=-1.3*k;T.eR=-1.4*k;T.sLa=0.9*k+0.18;T.sLx=0.6*k;T.hLx=0.2*k;T.kL=0.3*k;T.barT=0.3*k}
  else if(m==='laugh'){T.hx=-0.45;T.jaw=0.25+0.25*Math.abs(Math.sin(mt*24));T.sx=-0.15;T.py=Math.sin(mt*24)*0.15;T.sLa=0.5;T.sRa=0.5;T.eL=-1.6;T.eR=-1.6;T.sLx=-0.6;T.sRx=-0.6}
  else if(m==='wave'){T.sRa=2.4;T.eR=-0.6+Math.sin(mt*10)*0.5;T.hz=0.2;T.jaw=0.15}
  else if(m==='collapse'||m==='down'){const k=sstep(0,0.15,mt);T.py=-4.9*k;T.hLx=-1.45*k;T.hRx=-1.35*k;T.hLa=0.35*k;T.hRa=0.3*k;T.kL=0.25*k;T.kR=0.15*k;T.sx=0.3*k;T.hx=0.22*k;T.hz=0.75*k;T.hy=0.25*k;T.sLa=0.12;T.sRa=0.4*k;T.sLx=0.45*k;T.sRx=0.3*k;T.eL=-0.1;T.eR=-0.3;T.jaw=0.32*k;T.prz=0.12*k;T.prx=-0.15*k;T.px=A.st.px.x}
  return T;
}
function updatePuppet(A,t,dt){
  A.mt+=dt;
  if(A.mode==='dance'&&A.mt>1.3)A.mode='idle';
  if((A.mode==='bow'&&A.mt>1.7)||(A.mode==='laugh'&&A.mt>1.6)||(A.mode==='wave'&&A.mt>1.6))A.mode='idle';
  if(A.mode==='collapse'&&A.mt>0.2)A.mode='down';
  if(A.mode==='rise'&&A.mt>1.6)A.mode='idle';
  const T=puppetTargets(A,t,dt);
  const down=A.mode==='collapse'||A.mode==='down';
  const K=down?55:A.mode==='rise'?28:85,C=down?5.5:A.mode==='rise'?9:8.5;
  for(const k of PKEYS){const s=A.st[k];const a=K*(T[k]-s.x)-C*s.v;s.v+=a*dt;s.x+=s.v*dt}
  // strings: cut retracts upward, restring descends
  const cutTarget=down?1:0;A.cut+=(cutTarget-A.cut)*Math.min(1,dt*(down?6:1.8));
  const P=A.P,J=P.J,v=k=>A.st[k].x;
  P.body.position.x=v('px');
  J.pelvis.position.y=7.6+v('py');J.pelvis.rotation.z=v('prz');J.pelvis.rotation.x=v('prx');
  J.spine.rotation.x=v('sx');J.spine.rotation.z=v('sz');
  J.head.rotation.set(v('hx'),v('hy'),v('hz'));J.jaw.rotation.x=v('jaw');
  J.shL.rotation.set(v('sLx'),0,-v('sLa'));J.shR.rotation.set(v('sRx'),0,v('sRa'));J.elL.rotation.x=v('eL');J.elR.rotation.x=v('eR');
  J.hipL.rotation.set(v('hLx'),0,-v('hLa'));J.hipR.rotation.set(v('hRx'),0,v('hRa'));J.knL.rotation.x=v('kL');J.knR.rotation.x=v('kR');
  // feet stay roughly level with floor when dancing/standing
  J.anL.rotation.x=-(v('hLx')+v('kL'))*0.6;J.anR.rotation.x=-(v('hRx')+v('kR'))*0.6;
  // eyes track ball
  for(const e of J.eyes){e.rotation.y=clamp(A.lookX*2,-0.5,0.5);e.rotation.x=clamp(0.2-A.lookY*0.4,-0.3,0.4)}
  P.M.eye.emissiveIntensity=A.glow*(down?0.15:2.2);
  // bell jingle sway
  if(J.bell){J.bell.position.x+=(Math.sin(t*7)*0.05);}
  // control bar follows (moves with the puppet's x)
  P.bar.position.x=v('px');P.bar.rotation.z=v('barT');P.bar.rotation.x=v('barR');
  // strings in world space
  const pos=P.strings.geometry.attributes.position,dpos=P.dangles.geometry.attributes.position,a=new THREE.Vector3(),b=new THREE.Vector3();
  P.root.updateMatrixWorld(true);P.bar.updateMatrixWorld(true);
  P.anchors.forEach(([j,off,bl],i)=>{a.set(off[0],off[1],off[2]);j.localToWorld(a);b.set(bl[0],bl[1],bl[2]);P.bar.localToWorld(b);
    const c=A.cut;const lo=a.clone().lerp(b,c);pos.setXYZ(i*2,b.x,b.y,b.z);pos.setXYZ(i*2+1,lo.x,lo.y,lo.z);
    dpos.setXYZ(i*2,a.x,a.y,a.z);dpos.setXYZ(i*2+1,a.x+0.004*Math.sin(i),a.y-0.012*c,a.z+0.003)});
  pos.needsUpdate=true;dpos.needsUpdate=true;P.dangles.material.opacity=A.cut*0.7;P.strings.material.opacity=0.75*(1-A.cut*0.85);
}

// ---------- stage ----------
function buildStage(T){
  const G=new THREE.Group();T.add(G);
  const SH=0.035,FRONT_R=ARC_R+0.008,X0=-0.205,X1=0.205,BACK=Y_MAX;
  // stage floor with curved apron following the playfield arc
  const pts=[];for(let i=0;i<=40;i++){const x=lerp(X0,X1,i/40);pts.push([x,ARC_CY+Math.sqrt(Math.max(0,FRONT_R*FRONT_R-x*x))])}
  const outline=[...pts,[X1,BACK],[X0,BACK]];
  const boards=woodMaterialSet({light:'#8a5a34',dark:'#3b2112',seed:23,ring:6,bump:2.5},512);boards.map.repeat.set(3,1);boards.normalMap.repeat.set(3,1);
  const floorM=new THREE.MeshPhysicalMaterial({map:boards.map,normalMap:boards.normalMap,roughness:0.6,clearcoat:0.4});
  const pros=ctex(paintProscenium(),true,true);
  const moldM=new THREE.MeshPhysicalMaterial({map:pros,roughness:0.45,clearcoat:0.8,clearcoatRoughness:0.2});
  const fg=extrudeShape(shapeFrom(outline),SH-0.002,0.0012,0,8);planarUV(fg,X0,1.0,0.12,0.17);
  // side faces: map along x
  const fl=new THREE.Mesh(fg,[floorM,moldM]);G.add(fl);fl.receiveShadow=true;fl.castShadow=true;
  {const uv=fg.attributes.uv,p=fg.attributes.position;const grp=fg.groups.find(g=>g.materialIndex===1);if(grp){for(let i=grp.start;i<grp.start+grp.count;i++){const vi=fg.index?fg.index.getX(i):i;uv.setXY(vi,(p.getX(vi)+0.21)/0.42*2,p.getY(vi)/SH)}}}
  // gold nosing along the stage front
  G.add(new THREE.Mesh(tubeAlong(pts.map(([x,y])=>P3(x,y+0.0015,SH+0.0005)),0.0022,120),MAT.gold));
  // footlights: hooded bulbs along the front
  STG.foot=[];
  const bulbM=new THREE.MeshStandardMaterial({color:0xffe2a8,emissive:0xffb050,emissiveIntensity:3,roughness:0.3});
  for(let i=0;i<9;i++){const x=lerp(-0.16,0.16,i/8),y=ARC_CY+Math.sqrt(FRONT_R*FRONT_R-x*x)+0.008;
    const hood=new THREE.Mesh(new THREE.SphereGeometry(0.0085,16,8,0,Math.PI,0,Math.PI/2),MAT.brass);hood.rotation.x=0;hood.rotation.y=Math.PI;hood.position.copy(P3(x,y,SH+0.001));
    // orient hood opening toward the stage (up-table)
    hood.rotation.set(0,0,0);hood.rotation.y=0;G.add(hood);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.0042,12,8),bulbM);bulb.position.copy(P3(x,y+0.002,SH+0.004));G.add(bulb);STG.foot.push(bulb)}
  STG.bulbM=bulbM;
  const footLight=new THREE.PointLight(0xffa64d,0.12,0.5,2);footLight.position.copy(P3(0,1.095,SH+0.02));G.add(footLight);STG.footLight=footLight;
  // backdrop
  const bdTex=ctex(paintBackdrop());
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(0.44,0.33),new THREE.MeshStandardMaterial({map:bdTex,roughness:0.9,emissive:0xffffff,emissiveMap:bdTex,emissiveIntensity:0.08}));bd.position.copy(P3(0,BACK-0.004,SH+0.165));G.add(bd);bd.receiveShadow=true;
  // proscenium arch (extruded, opening with elliptical top)
  {const W2=0.23,Hh=0.40,ow=0.175,oh=0.25,ah=0.06;
   const s=new THREE.Shape();s.moveTo(-W2,0);s.lineTo(-ow,0);s.lineTo(-ow,oh);
   for(let i=1;i<=48;i++){const a=Math.PI-Math.PI*i/48;s.lineTo(Math.cos(a)*ow,oh+Math.sin(a)*ah)}
   s.lineTo(ow,0);s.lineTo(W2,0);s.lineTo(W2,Hh);s.lineTo(-W2,Hh);s.closePath();
   const g=new THREE.ExtrudeGeometry(s,{depth:0.016,bevelEnabled:true,bevelThickness:0.003,bevelSize:0.003,bevelSegments:3,curveSegments:48});
   pros.repeat.set(2.2,2.5);
   const arch=new THREE.Mesh(g,[moldM,MAT.gold]);arch.position.copy(P3(0,1.112,SH-0.001));G.add(arch);arch.castShadow=true;arch.receiveShadow=true;
   // gilded inner moulding
   const ip=[];for(let i=0;i<=60;i++){const a=Math.PI*i/60;ip.push(new THREE.Vector3(Math.cos(a)*ow,oh+Math.sin(a)*ah,0))}
   const ipts=[new THREE.Vector3(ow,0,0),...ip,new THREE.Vector3(-ow,0,0)].map(v=>v.add(new THREE.Vector3(0,SH,-1.112+0.02)));
   G.add(new THREE.Mesh(tubeAlong(ipts,0.004,160),MAT.gold));
   // crest cartouche
   const cc=mkCanvas(512,256),cg=cc.getContext('2d');cg.clearRect(0,0,512,256);cg.fillStyle=goldGrad(cg,0,0,512,256);cg.beginPath();cg.ellipse(256,128,230,110,0,0,TAU);cg.fill();cg.fillStyle='#3a0508';cg.beginPath();cg.ellipse(256,128,200,86,0,0,TAU);cg.fill();
   cg.fillStyle=goldGrad(cg,0,60,0,190);cg.font='400 60px "IM Fell English SC", serif';cg.textAlign='center';cg.textBaseline='middle';cg.fillText('Théâtre',256,110);cg.font='400 30px "IM Fell English SC", serif';cg.fillText('des Ficelles',256,160);
   const crest=new THREE.Mesh(new THREE.PlaneGeometry(0.15,0.075),new THREE.MeshStandardMaterial({map:ctex(cc),transparent:true,alphaTest:0.1,metalness:0.6,roughness:0.35,emissive:0xffffff,emissiveMap:ctex(cc),emissiveIntensity:0.06}));
   crest.position.copy(P3(0,1.094,SH+0.355));G.add(crest);
   // pilasters
   for(const sx of [-1,1]){const col=new THREE.Mesh(new THREE.CylinderGeometry(0.011,0.013,0.33,20),MAT.gold);col.position.copy(P3(sx*0.2,1.094,SH+0.165));G.add(col);col.castShadow=true;
     const capi=new THREE.Mesh(new THREE.BoxGeometry(0.034,0.014,0.026),MAT.gold);capi.position.copy(P3(sx*0.2,1.094,SH+0.335));G.add(capi);
     const basei=new THREE.Mesh(new THREE.BoxGeometry(0.032,0.012,0.026),MAT.gold);basei.position.copy(P3(sx*0.2,1.094,SH+0.006));G.add(basei)}
  }
  // side wings (dark flats) to close the box
  for(const sx of [-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(0.06,0.33),MAT.black);w.position.copy(P3(sx*0.2,1.14,SH+0.165));w.rotation.y=sx*Math.PI/2;G.add(w)}
  // curtains
  STG.curtains=[];for(const side of [-1,1]){const g=new THREE.PlaneGeometry(1,1,44,22);const m=new THREE.Mesh(g,MAT.velvet);m.castShadow=true;m.receiveShadow=true;G.add(m);STG.curtains.push({m,side,base:g.attributes.position.array.slice()})}
  STG.curtainOpen=0;STG.curtainTarget=1;
  // valance with tassel fringe
  {const vg=new THREE.PlaneGeometry(0.36,0.05,60,6);const p=vg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const sw=Math.abs(Math.sin((x/0.36+0.5)*Math.PI*3));p.setY(i,y-(y<0?sw*0.022:0));p.setZ(i,0.006*Math.sin(x*180))}vg.computeVertexNormals();
   const val=new THREE.Mesh(vg,MAT.velvet);val.position.copy(P3(0,1.106,SH+0.27));G.add(val);val.castShadow=true;
   for(let i=0;i<=24;i++){const x=-0.17+i*0.34/24;const sw=Math.abs(Math.sin((x/0.36+0.5)*Math.PI*3));const t=new THREE.Mesh(new THREE.ConeGeometry(0.0028,0.01,6),MAT.gold);t.rotation.x=Math.PI;t.position.copy(P3(x,1.104,SH+0.27-0.025-sw*0.022-0.004));G.add(t)}}
  // marionette
  const P=buildPuppet();P.root.position.copy(P3(0,1.135,SH));G.add(P.root);
  P.bar.position.set(0,0,0);const barHold=new THREE.Group();barHold.position.copy(P3(0,1.135,SH+0.33));G.add(barHold);barHold.add(P.bar);
  STG.P=P;STG.A=makePuppetAnim(P);STG.G=G;STG.puppetZ=P.root.position.z;STG.curtainDelay=0;
  return {G,P,strings:P.strings,dangles:P.dangles};
}
function closeCurtains(delay=0){STG.curtainTarget=0;STG.curtainDelay=delay}
function updateCurtains(t,dt){
  if(STG.curtainDelay>0)STG.curtainDelay-=dt; // e.g. let the puppet finish his bow first
  else STG.curtainOpen+=(STG.curtainTarget-STG.curtainOpen)*Math.min(1,dt*1.2);
  const o=sstep(0,1,STG.curtainOpen);
  // as the curtains close the puppet steps back, so his nose and hat stay behind the velvet
  STG.P.root.position.z=STG.puppetZ-0.016*(1-o);
  const SH=0.035,H=0.255,z=-1.104,half=0.178;
  for(const c of STG.curtains){const p=c.m.geometry.attributes.position,b=c.base;
    for(let i=0;i<p.count;i++){const u=b[i*3]+0.5,v=b[i*3+1]+0.5; // u 0 outer..1 inner
      const tie=0.34;const pinch=1-Math.exp(-Math.pow((v-tie)/0.22,2));
      const wOpen=lerp(0.018,0.06,pinch),wClosed=half+0.008;const w=lerp(wClosed,wOpen,o);
      const x=c.side*(half+0.004-u*w);
      const amp=lerp(0.0045,0.012,o)*(0.6+0.4*v);const fold=Math.sin(u*Math.PI*(12+o*6)+c.side)*amp;
      const sway=Math.sin(t*1.1+u*3+v*2+c.side)*0.0015*(1-v);
      p.setXYZ(i,x,SH+v*H,z+fold+sway-(1-v)*o*0.004+(1-o)*0.012*sstep(0.95,0.75,v))}
    p.needsUpdate=true;c.m.geometry.computeVertexNormals()}
}
