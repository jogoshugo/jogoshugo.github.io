// ===================== THE FAR END: STAND, SCOREBOARD AND THE OPPONENT =====================
// The opponent is "the Bot": an original toy robot with a racket, standing behind the far baseline.
const STG={cheer:0,night:0};
function buildBot(){
  const M={
    shell:new THREE.MeshPhysicalMaterial({color:0xf2f4ec,roughness:0.3,clearcoat:0.8,clearcoatRoughness:0.2}),
    kit:new THREE.MeshPhysicalMaterial({color:TOURS[0].kit,roughness:0.45,clearcoat:0.4}),
    dark:new THREE.MeshStandardMaterial({color:0x1a2220,roughness:0.5,metalness:0.4}),
    visor:new THREE.MeshPhysicalMaterial({color:0x0a1210,roughness:0.08,clearcoat:1}),
    eye:new THREE.MeshStandardMaterial({color:0x101010,emissive:0xc8ff3a,emissiveIntensity:2.2,roughness:0.4}),
    ball:new THREE.MeshStandardMaterial({map:ctex(paintBall(256)),roughness:0.9}),
    frame:new THREE.MeshPhysicalMaterial({color:0xd82a2a,roughness:0.3,clearcoat:1}),
    strings:new THREE.MeshStandardMaterial({map:(()=>{const c=mkCanvas(128,128),g=c.getContext('2d');g.clearRect(0,0,128,128);g.strokeStyle='rgba(255,255,255,0.95)';g.lineWidth=2;for(let i=4;i<128;i+=10){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(128,i);g.stroke()}return ctex(c)})(),transparent:true,alphaTest:0.3,side:THREE.DoubleSide,roughness:0.6})
  };
  const root=new THREE.Group();const J={};
  const jnt=(name,parent,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);parent.add(o);J[name]=o;return o};
  const mesh=(geo,mat,parent,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m};
  jnt('body',root,0,0,0);
  // legs and shoes
  for(const sx of [-1,1]){const leg=jnt('leg'+(sx<0?'L':'R'),J.body,sx*0.014,0.046,0);mesh(new THREE.CapsuleGeometry(0.0062,0.026,6,12),M.shell,leg,0,-0.02,0);
    const shoe=mesh(new THREE.SphereGeometry(0.0095,16,12),M.kit,leg,0,-0.040,0.004);shoe.scale.set(0.9,0.6,1.5)}
  // hips, torso
  jnt('hips',J.body,0,0.048,0);mesh(new THREE.CylinderGeometry(0.021,0.018,0.016,24),M.dark,J.hips,0,0.004,0);
  jnt('chest',J.hips,0,0.014,0);
  mesh(new THREE.CapsuleGeometry(0.024,0.022,8,24),M.kit,J.chest,0,0.026,0);
  {const b=mesh(new THREE.SphereGeometry(0.0085,20,14),M.ball,J.chest,0,0.03,0.0215);b.scale.z=0.45}
  mesh(new THREE.TorusGeometry(0.0235,0.0022,8,32),M.shell,J.chest,0,0.05,0).rotation.x=Math.PI/2;
  // head: rounded shell, dark visor, two glowing eyes, headband, antenna with a tennis ball
  jnt('neck',J.chest,0,0.062,0);mesh(new THREE.CylinderGeometry(0.006,0.007,0.01,12),M.dark,J.neck,0,0.003,0);
  jnt('head',J.neck,0,0.008,0);
  {const h=mesh(new THREE.SphereGeometry(0.026,32,24),M.shell,J.head,0,0.024,0);h.scale.set(1.08,0.92,1)}
  {const v=mesh(new THREE.SphereGeometry(0.0235,32,16,Math.PI/2-1.0,2.0,Math.PI*0.30,Math.PI*0.34),M.visor,J.head,0,0.024,0.0035);v.scale.set(1.08,0.92,1)}
  J.eyes=[];for(const sx of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.0052,16,12),M.eye,J.head,sx*0.0105,0.026,0.0245);e.scale.set(1,1,0.35);e.castShadow=false;J.eyes.push(e)}
  mesh(new THREE.TorusGeometry(0.0262,0.0034,8,36),M.kit,J.head,0,0.036,0).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(0.0009,0.0009,0.022,6),M.dark,J.head,0.012,0.057,0);
  jnt('antenna',J.head,0.012,0.069,0);mesh(new THREE.SphereGeometry(0.0055,16,12),M.ball,J.antenna);
  for(const sx of [-1,1]){const ear=mesh(new THREE.CylinderGeometry(0.0062,0.0062,0.005,16),M.dark,J.head,sx*0.028,0.024,0);ear.rotation.z=Math.PI/2}
  // arms: shoulder -> elbow -> hand; the right hand (the player's left) holds the racket
  for(const sx of [-1,1]){const n=sx<0?'L':'R';
    const sh=jnt('sh'+n,J.chest,sx*0.029,0.044,0);mesh(new THREE.SphereGeometry(0.0078,16,12),M.shell,sh);
    mesh(new THREE.CapsuleGeometry(0.0052,0.02,6,12),M.shell,sh,0,-0.015,0);
    const el=jnt('el'+n,sh,0,-0.03,0);mesh(new THREE.SphereGeometry(0.0058,14,10),M.dark,el);
    mesh(new THREE.CapsuleGeometry(0.0048,0.018,6,12),M.shell,el,0,-0.014,0);
    const hand=jnt('hand'+n,el,0,-0.029,0);mesh(new THREE.SphereGeometry(0.0066,14,10),M.kit,hand)}
  {const r=jnt('racket',J.handR,0,0,0);r.rotation.x=-Math.PI/2;
   mesh(new THREE.CylinderGeometry(0.0022,0.0026,0.03,10),M.dark,r,0,-0.014,0);
   const head=new THREE.Group();head.position.y=-0.052;r.add(head);
   const fr=mesh(new THREE.TorusGeometry(0.02,0.0021,10,40),M.frame,head);fr.scale.set(0.82,1.12,1);
   const st=mesh(new THREE.CircleGeometry(0.0195,32),M.strings,head);st.scale.set(0.82,1.12,1);st.castShadow=false;
   const th=mesh(new THREE.CylinderGeometry(0.0018,0.0018,0.012,8),M.frame,r,0,-0.031,0)}
  root.scale.setScalar(1.55);
  return {root,J,M};
}
// ---------- bot animation: a few named poses blended with springs ----------
const BKEYS=['x','hop','lean','twist','headX','headZ','shRx','shRz','elR','shLx','shLz','elL','rack'];
function makeBotAnim(P){const st={};for(const k of BKEYS)st[k]={x:0,v:0};return {P,st,mode:'idle',mt:0,lookX:0,eye:new THREE.Color(0xc8ff3a),K:120,C:13}}
function setBotMode(A,m){if(A.mode==='cheer'&&m==='swing')return;A.mode=m;A.mt=0}
function botTargets(A,t){
  const T={x:clamp(A.lookX,-0.125,0.125),hop:Math.abs(Math.sin(t*5.2))*0.004,lean:0.12,twist:Math.sin(t*1.3)*0.08,headX:0.12,headZ:Math.sin(t*0.9)*0.05,
    shRx:-0.5,shRz:-0.35,elR:-0.9,shLx:-0.3,shLz:0.3,elL:-0.8,rack:0.2};
  const m=A.mode,u=A.mt;
  if(m==='swing'){ // forehand: racket back, then through
    const k=u<0.16?u/0.16:1,f=u<0.16?0:clamp((u-0.16)/0.16,0,1);
    T.twist=-0.9*k+1.9*f;T.shRx=-0.4-1.1*f;T.shRz=-1.5*k+2.3*f;T.elR=-0.5+0.2*f;T.rack=-0.6*k+1.2*f;T.lean=0.25;T.hop=f>0&&f<1?0.008:0;
    if(u>0.6)A.mode='idle'}
  else if(m==='cheer'){ // arms up, bouncing
    T.hop=Math.abs(Math.sin(u*11))*0.016;T.shRx=-2.9;T.shRz=-0.4+Math.sin(u*14)*0.25;T.elR=-0.2;T.shLx=-2.9;T.shLz=0.4-Math.sin(u*14)*0.25;T.elL=-0.2;T.headX=-0.3;T.lean=-0.05;T.twist=Math.sin(u*7)*0.3;
    if(u>1.7)A.mode='idle'}
  else if(m==='slump'){ // head down, arms hanging
    T.hop=0;T.headX=0.75;T.lean=0.35;T.shRx=0.1;T.shRz=-0.12;T.elR=-0.1;T.shLx=0.1;T.shLz=0.12;T.elL=-0.1;T.headZ=Math.sin(u*9)*0.12*Math.max(0,1-u);T.twist=0;
    if(u>1.7)A.mode='idle'}
  else if(m==='ready'){ // waiting for your serve: low and swaying
    T.lean=0.3;T.hop=0.002;T.twist=Math.sin(t*3.2)*0.18;T.x=Math.sin(t*1.7)*0.02}
  return T;
}
function updateBot(A,t,dt){
  A.mt+=dt;const T=botTargets(A,t),s=A.st;dt=Math.min(dt,0.033);
  for(const k of BKEYS){const q=s[k],K=k==='x'?28:A.K,C=k==='x'?9:A.C;q.v+=((T[k]-q.x)*K-q.v*C)*dt;q.x+=q.v*dt}
  const J=A.P.J,r=A.P.root;
  r.position.x=s.x.x;r.position.y=STG.botY+s.hop.x;
  J.hips.rotation.y=s.twist.x*0.4;J.chest.rotation.set(s.lean.x,s.twist.x*0.6,0);
  J.head.rotation.set(s.headX.x-s.lean.x*0.6,-s.twist.x*0.5,s.headZ.x);
  J.shR.rotation.set(s.shRx.x,0,s.shRz.x);J.elR.rotation.x=s.elR.x;J.shL.rotation.set(s.shLx.x,0,s.shLz.x);J.elL.rotation.x=s.elL.x;J.handR.rotation.z=s.rack.x;
  J.antenna.position.x=0.012+Math.sin(t*6)*0.0012-s.x.v*0.01;
  // eyes: lime normally, gold when celebrating, dim red when beaten; a blink now and then
  const want=A.mode==='cheer'?0xffd34d:A.mode==='slump'?0xff4a3a:0xc8ff3a;A.eye.lerp(new THREE.Color(want),Math.min(1,dt*6));A.P.M.eye.emissive.copy(A.eye);
  const blink=fract(t*0.23)>0.97?0.15:1;for(const e of J.eyes)e.scale.y=blink*(A.mode==='slump'?0.45:1);
}

// ---------- scoreboard above the stand ----------
const BOARD={c:null,g:null,tex:null,key:''};
function drawBoard(){
  if(!BOARD.g)return;const key=[G.pts,G.games,G.tour,G.mode,G.lap].join('|');if(key===BOARD.key)return;BOARD.key=key;
  const g=BOARD.g,w=512,h=192;g.fillStyle='#08130e';g.fillRect(0,0,w,h);g.strokeStyle='#ffffff';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);
  const t=TOURS[G.tour];g.fillStyle=t.lamp;g.font=`800 30px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t.name+(G.lap?'  ·  SLAM '+(G.lap+1):''),w/2,30);
  const P=pointNames();
  const row=(y,name,pts,games,col)=>{g.fillStyle=col;g.font=`800 50px ${FONT}`;g.textAlign='left';g.fillText(name,26,y);
    g.textAlign='center';g.fillStyle='#ffffff';g.fillText(String(games),330,y);g.fillStyle='#ffe14a';g.fillText(pts,430,y);
    g.strokeStyle='rgba(255,255,255,0.35)';g.lineWidth=2;g.strokeRect(296,y-28,68,56);g.strokeRect(378,y-28,104,56)};
  row(88,'YOU',P[0],G.games[0],'#c8ff3a');row(150,'BOT',P[1],G.games[1],'#ff8a7c');
  BOARD.tex.needsUpdate=true;
}

// ---------- stand ----------
function buildStage(T){
  const Gp=new THREE.Group();T.add(Gp);
  const SH=0.035,FRONT_R=ARC_R+0.008,X0=-0.205,X1=0.205,BACK=Y_MAX;
  // the far run-back behind the baseline, following the curve of the playfield
  const pts=[];for(let i=0;i<=40;i++){const x=lerp(X0,X1,i/40);pts.push([x,ARC_CY+Math.sqrt(Math.max(0,FRONT_R*FRONT_R-x*x))])}
  const outline=[...pts,[X1,BACK],[X0,BACK]];
  STG.floorM=new THREE.MeshStandardMaterial({color:new THREE.Color(TOURS[0].court),roughness:0.8});
  const fg=extrudeShape(shapeFrom(outline),SH-0.002,0.0012,0,8);
  const fl=new THREE.Mesh(fg,[STG.floorM,MAT.green]);Gp.add(fl);fl.receiveShadow=true;fl.castShadow=true;
  Gp.add(new THREE.Mesh(tubeAlong(pts.map(([x,y])=>P3(x,y+0.0015,SH+0.0005)),0.0022,120),MAT.gold));
  // low boards along the front edge, like the advertising boards behind a baseline
  for(let i=0;i<5;i++){const x=lerp(-0.15,0.15,i/4),y=ARC_CY+Math.sqrt(FRONT_R*FRONT_R-x*x)+0.006;
    const bd=new THREE.Mesh(new THREE.BoxGeometry(0.058,0.012,0.003),i%2?MAT.white:MAT.green);bd.position.copy(P3(x,y,SH+0.006));bd.rotation.y=-Math.atan2(x,Math.sqrt(FRONT_R*FRONT_R-x*x));Gp.add(bd);bd.castShadow=true}
  // the crowd: a raked stand
  const cTex=ctex(paintCrowd());
  STG.crowdM=new THREE.MeshStandardMaterial({map:cTex,roughness:0.9,emissive:0xffffff,emissiveMap:cTex,emissiveIntensity:0.12});
  const crowd=new THREE.Mesh(new THREE.PlaneGeometry(0.44,0.25),STG.crowdM);crowd.position.copy(P3(0,BACK-0.012,SH+0.125));crowd.rotation.x=-0.16;Gp.add(crowd);crowd.receiveShadow=true;STG.crowd=crowd;STG.crowdY=crowd.position.y;
  // scoreboard
  BOARD.c=mkCanvas(512,192);BOARD.g=BOARD.c.getContext('2d');BOARD.tex=ctex(BOARD.c);
  const bm=new THREE.MeshStandardMaterial({map:BOARD.tex,roughness:0.5,emissive:0xffffff,emissiveMap:BOARD.tex,emissiveIntensity:0.75});
  const board=new THREE.Mesh(new THREE.BoxGeometry(0.30,0.1125,0.01),[MAT.green,MAT.green,MAT.green,MAT.green,bm,MAT.green]);board.position.copy(P3(0,BACK-0.03,SH+0.288));board.rotation.x=0.12;Gp.add(board);board.castShadow=true;
  for(const sx of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.004,0.3,10),MAT.white);p.position.copy(P3(sx*0.135,BACK-0.022,SH+0.15));Gp.add(p)}
  // floodlight towers at the back corners
  STG.floods=[];
  for(const sx of [-1,1]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.005,0.007,0.40,12),MAT.steel);pole.position.copy(P3(sx*0.232,BACK-0.03,SH+0.20));Gp.add(pole);pole.castShadow=true;
    const fm=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff6d8,emissiveIntensity:0.6,roughness:0.3});
    const head=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.045,0.012),[MAT.darkMetal,MAT.darkMetal,MAT.darkMetal,MAT.darkMetal,fm,MAT.darkMetal]);head.position.copy(P3(sx*0.222,BACK-0.03,SH+0.41));head.rotation.y=-sx*0.5;head.rotation.x=0.45;Gp.add(head);
    const pl=new THREE.SpotLight(0xfff2d0,0,2.5,0.7,0.8,2);pl.position.copy(P3(sx*0.22,BACK-0.03,SH+0.42));pl.target.position.copy(P3(-sx*0.03,0.75,0));Gp.add(pl,pl.target);
    STG.floods.push({fm,pl})}
  // side wings to close the box
  for(const sx of [-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(0.09,0.26),MAT.green);w.position.copy(P3(sx*0.214,1.13,SH+0.13));w.rotation.y=-sx*Math.PI/2;Gp.add(w)}
  // the Bot
  const P=buildBot();STG.botY=SH;P.root.position.copy(P3(0,1.128,SH));Gp.add(P.root);
  STG.P=P;STG.A=makeBotAnim(P);STG.G=Gp;
  return {G:Gp,P};
}
// new tournament: the run-back takes the court colour and the Bot changes kit
function stageTour(ti){const t=TOURS[ti];STG.floorM.color.set(t.court);STG.P.M.kit.color.setHex(t.kit)}
function updateStage(t,dt){
  STG.cheer=Math.max(0,STG.cheer-dt*0.55);
  STG.crowdM.emissiveIntensity=0.12+STG.cheer*0.5+STG.night*0.1;STG.crowd.position.y=STG.crowdY+Math.abs(Math.sin(t*13))*0.004*STG.cheer;
  const nt=TOURS[G.tour].id==='night'?1:0;STG.night+=(nt-STG.night)*Math.min(1,dt*1.5);
  for(const f of STG.floods){f.fm.emissiveIntensity=0.6+STG.night*5;f.pl.intensity=STG.night*1.6}
}
