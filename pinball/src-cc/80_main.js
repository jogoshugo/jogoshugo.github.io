// ===================== RENDERER / SCENE / LOOP =====================
const TEST=location.hash.includes('test');
let QUALITY='high';try{QUALITY=localStorage.getItem('ccQ')||((matchMedia('(pointer:coarse)').matches)?'medium':'high')}catch(e){}
const qSel=document.getElementById('q');qSel.value=QUALITY;
qSel.addEventListener('change',()=>{try{localStorage.setItem('ccQ',qSel.value)}catch(e){}location.reload()});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
// game speed: scales simulated time, so every shot and path keeps its tuning, just slower
let SPEED=0.8;try{const v=parseFloat(localStorage.getItem('ccSpeed'));if(v>0.3&&v<=1)SPEED=v}catch(e){}
const spdSels=['spd','spd2'].map(id=>document.getElementById(id));
const setSpeed=v=>{SPEED=v;for(const el of spdSels)el.value=String(v);try{localStorage.setItem('ccSpeed',String(v))}catch(e){}};
setSpeed(SPEED);for(const el of spdSels)el.addEventListener('change',()=>setSpeed(parseFloat(el.value)));

// Faster start: three.js writes every light out in full in every shader, and Windows browsers (Firefox above all) then
// need most of a second to compile each one. Lights without shadows go in a real loop instead: same picture, shorter
// shaders. The loop end depends on a uniform (the added term is always 0) so the compiler can't write it out again.
(function compactLights(){
  const K=THREE.ShaderChunk,src=K.lights_fragment_begin,END='#pragma unroll_loop_end';
  const block=n=>{const i=src.indexOf('#pragma unroll_loop_start',src.indexOf('NUM_'+n+'_LIGHTS > 0')),j=src.indexOf(END,i);return src.slice(i,j+END.length)};
  const pt=block('POINT'),sp=block('SPOT'),count=n=>n+' + int( min( 0.0, ambientLightColor.r ) )';
  const shade='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  if(![pt,sp].every(b=>b.includes(shade)))return; // another three.js version: leave it alone
  const ptLoop=`for ( int i = 0; i < ${count('NUM_POINT_LIGHTS')}; i ++ ) {
    pointLight = pointLights[ i ];
    getPointLightInfo( pointLight, geometryPosition, directLight );
    ${shade}
  }`;
  const spLoop=`
  #if NUM_SPOT_LIGHTS > NUM_SPOT_LIGHT_SHADOWS
  for ( int i = NUM_SPOT_LIGHT_SHADOWS; i < ${count('NUM_SPOT_LIGHTS')}; i ++ ) {
    spotLight = spotLights[ i ];
    getSpotLightInfo( spotLight, geometryPosition, directLight );
    ${shade}
  }
  #endif`;
  K.lights_fragment_begin=src.replace(pt,()=>ptLoop).replace(sp,()=>sp.replace('i < NUM_SPOT_LIGHTS;','i < NUM_SPOT_LIGHT_SHADOWS;')+spLoop);
})();

const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:TEST});
let PR={high:Math.min(1.5,devicePixelRatio),medium:Math.min(1.5,devicePixelRatio),low:1}[QUALITY];
renderer.setPixelRatio(PR);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.93;
renderer.shadowMap.enabled=QUALITY!=='low';renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const SUN=11;let ENV_DAY,ENV_NIGHT;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(46,1,0.01,20);

// ---------- the stadium: the table stands on a big court, in the sun or under floodlights ----------
function buildEnv(night){
  return makeRoom((R,es)=>{
    // sky with soft clouds, darker and starry at night
    {const W=2048,H=512,c=mkCanvas(W,H),g=c.getContext('2d');const q=g.createLinearGradient(0,0,0,H);
     if(night){q.addColorStop(0,'#03050f');q.addColorStop(0.6,'#0a1230');q.addColorStop(1,'#1c2452')}else{q.addColorStop(0,'#2f6fc4');q.addColorStop(0.55,'#6aa6e2');q.addColorStop(1,'#cfe4f4')}
     g.fillStyle=q;g.fillRect(0,0,W,H);
     if(!night)for(let i=0;i<26;i++){const x=h2(i,1,3)*W,y=H*(0.35+0.45*h2(i,2,3)),w=70+h2(i,3,3)*130;for(let k=0;k<12;k++){const px=x+(h2(i,k,5)-0.5)*w*2,py=y+(h2(i,k,6)-0.5)*w*0.3,r=w*(0.18+0.25*h2(i,k,7));const u=g.createRadialGradient(px,py,0,px,py,r);u.addColorStop(0,'rgba(255,255,255,0.5)');u.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=u;g.fillRect(px-r,py-r,r*2,r*2)}}
     const t=ctex(c),m=new THREE.Mesh(new THREE.SphereGeometry(30,48,24,0,TAU,0,Math.PI*0.55),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,color:new THREE.Color().setScalar(night?0.8:1)}));es.add(m)}
    // the court around the table
    {const S=1024,c=mkCanvas(S,S),g=c.getContext('2d');g.fillStyle=night?'#1b3a2c':'#5a7f45';g.fillRect(0,0,S,S);g.fillStyle=night?'#224a34':'#6b9152';for(let i=0;i<S;i+=64)g.fillRect(i,0,32,S);
     g.fillStyle='rgba(255,255,255,0.05)';for(let i=0;i<5000;i++)g.fillRect(h2(i,1,9)*S,h2(i,2,9)*S,2,3);
     g.strokeStyle='#f2f6f2';g.lineWidth=7;g.strokeRect(200,120,624,784);g.strokeRect(280,120,464,784);g.beginPath();g.moveTo(280,320);g.lineTo(744,320);g.moveTo(280,704);g.lineTo(744,704);g.stroke();
     // shadow of the table, falling away from the sun
     g.save();g.translate(488,520);g.scale(0.5,0.85);const q=g.createRadialGradient(0,0,10,0,0,150);q.addColorStop(0,'rgba(4,14,10,0.72)');q.addColorStop(0.6,'rgba(4,14,10,0.5)');q.addColorStop(1,'rgba(0,8,16,0)');g.fillStyle=q;g.fillRect(-160,-160,320,320);g.restore();
     R.panel(11,14,c,[0,-0.95,-1],[-Math.PI/2,0,0],0.75)}
    // stands full of people behind green boards
    {const W=2048,H=512,c=mkCanvas(W,H),g=c.getContext('2d');g.fillStyle=night?'#10142c':'#33443f';g.fillRect(0,0,W,H);
     const cols=['#f4f1e6','#e7c9a2','#d8503c','#2f6fc0','#f0d24a','#9ad0ee','#ffffff','#3f8c55','#c78a5a'];
     for(let r=0;r<17;r++)for(let i=0;i<150;i++){if(h2(i,r,2)<0.12)continue;const x=(i+0.5*(r%2)+h2(i,r,4)*0.3)*W/150,y=20+r*21;g.globalAlpha=night?0.4:0.85;g.fillStyle=cols[Math.floor(h2(i,r,1)*cols.length)];g.fillRect(x,y+7,9,12);g.fillStyle='#c99873';g.beginPath();g.arc(x+4.5,y+4,4,0,TAU);g.fill()}
     g.globalAlpha=1;g.fillStyle=night?'#0b2a20':'#0f5a3a';g.fillRect(0,H*0.77,W,H*0.23);g.fillStyle='#e8efe6';g.fillRect(0,H*0.765,W,6);
     g.font=`800 60px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(240,246,238,0.9)';for(let i=0;i<6;i++)g.fillText(i%2?'ACE':'CENTRE COURT',(i+0.5)*W/6,H*0.89);
     const cp=()=>{const d=mkCanvas(W,H);d.getContext('2d').drawImage(c,0,0);return d},k=night?0.7:1;
     R.panel(11.5,3.2,cp(),[0,0.6,-8],[-0.25,0,0],0.9*k);R.panel(13,3.2,cp(),[-5.4,0.6,-1.5],[0,Math.PI/2,0],0.62*k);R.panel(13,3.2,cp(),[5.4,0.6,-1.5],[0,-Math.PI/2,0],0.95*k);R.panel(11.5,3.2,cp(),[0,0.6,5.2],[0,Math.PI,0],0.8*k)}
    // the sun (or the floodlights), off to the side so its glare stays clear of the playfield
    if(night)for(const s of [-1,1]){R.lamp(2.6,1.3,0xf4f2ff,14,[s*5,4.4,-4.5]);R.lamp(2.6,1.3,0xf4f2ff,10,[s*5,4.4,3.5])}
    else{R.lamp(2.2,2.2,0xfff0d0,26,[5.5,6.5,-0.6]);R.lamp(9,4,0xffffff,0.35,[-5,6,-4])}
  });
}

let TABLE,STAGE,BALLMESH={},PARTS,FLASH,LIGHTS={},composer,bloom,finalPass,blobT;
const root=new THREE.Group();root.rotation.x=TILT;scene.add(root);

// start-up timing: open the page with ?timing to see how long each step took
const LT=[];const lmark=name=>LT.push([name,Math.round(performance.now())]);lmark('3D library loaded');
function showTiming(){if(!/[?&]timing/.test(location.search))return;const d=document.createElement('pre');
  d.style.cssText='position:fixed;left:8px;bottom:8px;z-index:50;margin:0;padding:8px 10px;background:#000c;color:#f1e2c4;font:12px/1.4 monospace;border:1px solid #6b5326;border-radius:6px;pointer-events:none';
  let prev=0;d.textContent='Start-up (ms since page open)\n'+LT.map(([n,t])=>{const s=`${String(t).padStart(6)}  +${String(t-prev).padStart(5)}  ${n}`;prev=t;return s}).join('\n')+
  `\n${navigator.userAgent.match(/(Chrome|Firefox|Edg|OPR|Safari)\/[\d.]+/g)?.join(' ')||''}  ${renderer.capabilities.isWebGL2?'WebGL2':'WebGL1'}  par:${!!renderer.extensions.get('KHR_parallel_shader_compile')}`;
  document.body.appendChild(d)}
// Faster start, part 2: each different mix of textures needs its own shader. Giving every solid material the same mix
// (a plain white texture, a flat normal map, an invisible varnish) lets them share a few shaders. Same picture.
function shareShaders(){
  const px=(r,g,b)=>{const t=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.needsUpdate=true;return t};
  const white=px(255,255,255),flat=px(128,128,255),done=new Set();
  const conv=m=>{
    if(!m||!m.isMeshStandardMaterial||done.has(m))return;
    if(m.isMeshPhysicalMaterial&&!m.sheen&&!m.clearcoat)m.clearcoat=1e-6;
    if(!m.map)m.map=white;if(!m.emissiveMap)m.emissiveMap=white;if(!m.roughnessMap)m.roughnessMap=white;if(!m.normalMap){m.normalMap=flat;m.normalScale.set(0,0)}
    m.needsUpdate=true;done.add(m)};
  scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(conv)});
}
// compile a few materials at a time so the progress bar keeps moving
async function compileAll(prog){
  const seen=new Set(),list=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine)&&o.material){const f=[].concat(o.material).filter(m=>!seen.has(m));if(f.length){f.forEach(m=>seen.add(m));list.push(o)}}});
  const gl=renderer.getContext(),done=new Set();let t=performance.now();
  for(let i=0;i<list.length;i++){
    renderer.setRenderTarget(composer.renderTarget1);renderer.compile(list[i],camera,scene);renderer.setRenderTarget(null);
    for(const p of renderer.info.programs)if(!done.has(p)){done.add(p);gl.getProgramParameter(p.program,gl.LINK_STATUS)}
    if(performance.now()-t>60){prog((i+1)/list.length);await yield_();t=performance.now()}
  }
}
async function init(){
  const bar=document.querySelector('#load i'),lt=document.getElementById('loadt');
  const prog=(p,txt)=>{(window.__loadT=window.__loadT||[]).push([p,Math.round(performance.now())]);bar.style.width=(p*100).toFixed(0)+'%';if(txt)lt.textContent=txt};
  try{await Promise.race([Promise.all([document.fonts.load('800 40px "Barlow Condensed"'),document.fonts.load('600 20px "Barlow Condensed"')]),new Promise(r=>setTimeout(r,3000))])}catch(e){}
  lmark('fonts');
  prog(0.03,'Rolling the court…');await yield_();
  ENV_DAY=buildEnv(false);ENV_NIGHT=buildEnv(true);scene.environment=scene.background=ENV_DAY;scene.backgroundBlurriness=0.085;
  buildMaterials(QUALITY);lmark('environment + materials');prog(0.08,'Painting the lines…');await yield_();
  TABLE=await buildTable(root,QUALITY,p=>prog(p*0.6,p<0.6?'Painting the lines…':'Putting up the net…'));
  lmark('playfield + table');prog(0.5,'Waking up the Bot…');await yield_();
  STAGE=buildStage(TABLE);
  lmark('bot + stand');prog(0.6,'Switching on the floodlights…');await yield_();
  buildLights();buildFX();buildPost();MIRROR.gain=1.1;mirrorInit(2.4);
  {const dyn=new Set([PF_MESH,...(VIS.standups||[]).map(v=>v.g),VIS.spinner&&VIS.spinner.pivot.parent,...VIS.flippers.map(v=>v.g),...VIS.bumpers.map(v=>v.g),...VIS.slings.map(v=>v.band),...VIS.drops.map(v=>v.m),...VIS.lanes.map(v=>v.w),VIS.plungerTip,VIS.knob,VIS.rod,VIS.gate,STG.P.root,STG.crowd,VIS.umpire.um,VIS.net]);
   window.__merge=mergeStatic(TABLE,dyn)}
  lmark('lights, effects, merge');
  blobT=blobTex();
  resize();addEventListener('resize',resize);
  dmdInit();refreshLamps();scoresInit();
  // warm-up: build every shader for the composer's render target (building for the canvas makes a second, unused set),
  // then draw one real frame, so nothing is left to compile when the game starts
  updateVisuals(0.016,0);prog(0.65,'Filling the stand…');await yield_();
  shareShaders();await compileAll(k=>prog(0.65+k*0.33));
  lmark('shaders compiled');
  frame(0.016);lmark('first frame drawn');
  prog(1,'New balls, please.');
  const btn=document.getElementById('play');btn.disabled=false;btn.focus();
  showHigh();showTiming();
  if(!TEST)requestAnimationFrame(loop);
}
function showHigh(){renderBoard()}

function buildLights(){
  // the sun: from the right, so shadows fall across the court and its glare stays outside the playfield
  const gi=new THREE.SpotLight(0xfff0d6,SUN,5,0.45,0.6,1.2);gi.position.copy(P3(0.98,0.30,1.45));gi.target.position.copy(P3(0,0.56,0));
  TABLE.add(gi,gi.target);gi.castShadow=QUALITY!=='low';gi.shadow.mapSize.set(QUALITY==='high'?2048:1024,QUALITY==='high'?2048:1024);gi.shadow.bias=-0.0004;gi.shadow.normalBias=0.006;gi.shadow.camera.near=0.6;gi.shadow.camera.far=2.8;gi.shadow.radius=2.5;LIGHTS.gi=gi;
  const fill=new THREE.SpotLight(0xd6e6ff,0.8,4,0.7,1,2);fill.position.copy(P3(-0.9,0.1,0.9));fill.target.position.copy(P3(0,0.6,0));TABLE.add(fill,fill.target);LIGHTS.fill=fill;
  const st=new THREE.SpotLight(0xffffff,0.6,3,0.32,0.7,2);st.position.copy(P3(0.0,0.62,0.7));st.target.position.copy(P3(0,1.14,0.08));TABLE.add(st,st.target);LIGHTS.stage=st;
  // camera flashes in the stand
  FLASH=[];for(const [x,col] of [[-0.205,0xffffff],[0.205,0xffffff]]){const dome=new THREE.Mesh(new THREE.SphereGeometry(0.012,20,12,0,TAU,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:col,emissive:col,emissiveIntensity:0.2,roughness:0.1,transparent:true,opacity:0.85,clearcoat:1}));
    dome.position.copy(P3(x,1.03,0.0));TABLE.add(dome);const base=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,0.004,20),MAT.darkMetal);base.position.copy(P3(x,1.03,0.002));TABLE.add(base);
    const pl=new THREE.PointLight(col,0,0.7,2);pl.position.copy(P3(x,1.03,0.04));TABLE.add(pl);FLASH.push({dome,pl,col})}
}

// ---------- particles: sparks + dust motes ----------
function pointsMat(add=true){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{uScale:{value:1}},
  vertexShader:'attribute float size;attribute vec3 col;attribute float alpha;varying vec3 vC;varying float vA;uniform float uScale;void main(){vC=col;vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=1.-smoothstep(0.,.5,r);gl_FragColor=vec4(vC*a*vA,a*vA);}'})}
function buildFX(){
  const N=500;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(N*3),3));g.setAttribute('size',new THREE.Float32BufferAttribute(new Float32Array(N),1));g.setAttribute('col',new THREE.Float32BufferAttribute(new Float32Array(N*3),3));g.setAttribute('alpha',new THREE.Float32BufferAttribute(new Float32Array(N),1));
  PARTS={pts:new THREE.Points(g,pointsMat(true)),N,p:[],next:0};PARTS.pts.frustumCulled=false;TABLE.add(PARTS.pts);
  for(let i=0;i<N;i++)PARTS.p.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,max:1,c:new THREE.Color(),s:1});
}
function spark(b,col,n){const c=new THREE.Color(col);for(let i=0;i<n;i++){const p=PARTS.p[PARTS.next];PARTS.next=(PARTS.next+1)%PARTS.N;const v=P3(b.x,b.y,0.02);
  const a=rr(0,TAU),s=rr(0.2,0.9);p.x=v.x;p.y=v.y;p.z=v.z;p.vx=Math.cos(a)*s;p.vz=Math.sin(a)*s;p.vy=rr(0.3,1.1);p.life=p.max=rr(0.25,0.6);p.c.copy(c);p.s=rr(1.5,3.5)}}
function confetti(){for(let i=0;i<60;i++){const p=PARTS.p[PARTS.next];PARTS.next=(PARTS.next+1)%PARTS.N;const v=P3(rr(-0.15,0.15),1.12,0.3);p.x=v.x;p.y=v.y;p.z=v.z;p.vx=rr(-0.15,0.15);p.vy=rr(-0.05,0.2);p.vz=rr(0,0.25);p.life=p.max=rr(1.5,2.5);p.c.setHSL([0.19,0.0,0.33,0.58][Math.floor(RNG()*4)],0.9,RNG()<0.25?0.8:0.5);p.s=rr(1.6,3.2)}}

// ---------- post processing ----------
const FinalShader={uniforms:{tDiffuse:{value:null},uT:{value:0},uRes:{value:new THREE.Vector2(1,1)},uFlash:{value:new THREE.Vector3()}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uT;uniform vec2 uRes;uniform vec3 uFlash;varying vec2 vUv;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 c=vUv-.5;float r=dot(c,c);vec2 off=c*r*0.006;
    vec3 col=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b);
    col*=1.-smoothstep(0.18,0.7,r)*0.34;
    col+=uFlash*0.25*(1.-r*2.);
    float g=hash(vUv*uRes+fract(uT*7.3))-.5;col+=g*0.014;
    gl_FragColor=vec4(col,1.);}`};
function buildPost(){
  const rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:QUALITY==='low'?0:4});
  composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));
  // clamp HDR fireflies (pinpoint specular on the chrome ball) before bloom, so they can't smear into square blocks
  composer.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 v=c.rgb;if(!(v.r==v.r&&v.g==v.g&&v.b==v.b))v=vec3(0.);float m=max(v.r,max(v.g,v.b));if(m>4.)v*=4./m;gl_FragColor=vec4(v,c.a);}'}));
  bloom=new UnrealBloomPass(new THREE.Vector2(256,256),0.12,0.4,1.0);if(QUALITY!=='low')composer.addPass(bloom);
  composer.addPass(new OutputPass());finalPass=new ShaderPass(FinalShader);composer.addPass(finalPass);
}
function resize(){const w=innerWidth,h=innerHeight;FIT.cache={};autoCam();renderer.setSize(w,h,false);composer&&composer.setSize(w,h);mirrorResize(w*PR,h*PR);camera.aspect=w/h;camera.updateProjectionMatrix();
  if(bloom)bloom.resolution.set(w/2,h/2);if(finalPass)finalPass.uniforms.uRes.value.set(w,h);if(PARTS){PARTS.pts.material.uniforms.uScale.value=h*PR*0.004}}

// ---------- cameras ----------
// 'player' shows the whole table; 'pan' (default on phones and tablets held sideways) shows a closer slice that
// slides up and down the table with the ball, so the table can use the full width of a wide screen.
let camMode=0,camChosen=false;const CAMS=['player','pan','high','follow'];
const CAMNAMES=['Whole table','Close-up (follows the ball)','Overhead view','Follow view'];
const TOUCH=document.body.classList.contains('touch');
function autoCam(){if(!camChosen&&camMode>=0)camMode=(TOUCH&&innerWidth/innerHeight>1.2)?1:0}
function nextCam(){camChosen=true;camMode=(camMode+1)%CAMS.length;showMsg(CAMNAMES[camMode])}
const _v=new THREE.Vector3(),_t=new THREE.Vector3();
function tableToWorld(x,y,h){return P3(x,y,h).applyMatrix4(root.matrixWorld)}
// Moves a camera back and along the table until the given table points fit the screen, clear of the score display
// (above the table in portrait, in the top-right corner on wide screens) and of the bottom edge.
const FIT={cam:new THREE.PerspectiveCamera(),cache:{}};
const FITPTS=[[-0.3,-0.12,0.11],[0.3,-0.12,0.11],[-0.28,Y_MIN,0],[0.28,Y_MIN,0],[-0.3,1.1,0.11],[0.3,1.1,0.11],[-0.2,1.14,0.385],[0.2,1.14,0.385]];
function fitView(name,ptsT,p,l,fov){
  const key=[name,innerWidth,innerHeight].join();if(FIT.cache[key])return FIT.cache[key];
  const c=FIT.cam,d=document.getElementById('dmd').getBoundingClientRect(),side=d.left>innerWidth*0.4;
  const top=side?0.98:1-2*(d.bottom+4)/innerHeight,bot=-0.98,dY=1-2*(d.bottom+6)/innerHeight,dX=Math.max(0.3,2*(d.left-6)/innerWidth-1);
  const pts=ptsT.map(q=>tableToWorld(...q)),up=tableToWorld(0,1,0).sub(tableToWorld(0,0,0)).normalize(),back=p.clone().sub(l);
  c.fov=fov;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();let fillV=1,fillW=1;
  for(let i=0;i<60;i++){
    c.position.copy(l).add(back);c.lookAt(l);c.updateMatrixWorld();
    let hi=-9,lo=9,wide=0,w0=0;for(const q of pts){_v.copy(q).project(c);hi=Math.max(hi,_v.y);lo=Math.min(lo,_v.y);const ax=Math.abs(_v.x);w0=Math.max(w0,ax/0.99);wide=Math.max(wide,side&&_v.y>dY?ax/dX:ax/0.99)}
    fillV=(hi-lo)/(top-bot);fillW=w0;
    const k=Math.max(fillV,wide),off=(hi+lo-top-bot)/2;
    back.multiplyScalar(1+(k-1)*0.5);l.addScaledVector(up,off*back.length()*0.25);
  }
  return FIT.cache[key]=[l.clone().add(back),l,fov,fillV*fillW];
}
function band(y0,y1){const o=[];for(const y of [y0,y1])for(const x of [-0.3,0.3])o.push([x,y,0],[x,y,0.11]);
  if(y0<0)o.push([-0.3,-0.12,0.11],[0.3,-0.12,0.11],[-0.28,Y_MIN,0],[0.28,Y_MIN,0]);if(y1>1.15)o.push([-0.2,1.17,0.33],[0.2,1.17,0.33]);return o}
const PAN={s:0};
function camTarget(t){
  const a=camera.aspect;const port=a<0.9;
  if(G.mode!=='play'){ // slow cinematic drift around the stage
    const k=t*0.08;const p=tableToWorld(Math.sin(k)*0.35,0.45+Math.cos(k*0.7)*0.1,0.45+Math.sin(k*0.5)*0.05);const l=tableToWorld(0,1.05,0.14);return [p,l,40]}
  const m=CAMS[camMode];
  if(m==='player'){
    if(!port)return fitView('player',FITPTS,tableToWorld(0,-0.33,0.66),tableToWorld(0,0.60,0.03),47);
    // tall screens: tip the camera further over the table until the table fills the height as well as the width
    let best=null;for(const e of [39,45,51,57]){const r=e*Math.PI/180,v=fitView('player'+e,FITPTS,tableToWorld(0,0.62-1.31*Math.cos(r),0.03+1.31*Math.sin(r)),tableToWorld(0,0.62,0.03),62);if(!best||v[3]>best[3]*1.04)best=v}
    return best}
  if(m==='pan'){
    const B=clamp(1.15-0.2*a,0.66,0.95);
    const lo=fitView('panLo'+B,band(Y_MIN,Y_MIN+B),tableToWorld(0,-0.42,0.6),tableToWorld(0,0.3,0.03),44);
    const hi=fitView('panHi'+B,band(Y_MAX-B,Y_MAX),tableToWorld(0,0.16,0.62),tableToWorld(0,0.88,0.05),44);
    // follow the ball closest to the flippers, looking ahead along its path when it falls
    let y=0;const live=W.balls.filter(b=>b.state!=='gone');if(live.length)y=Math.min(...live.map(b=>b.y+Math.min(0,b.vy)*0.15));
    const s=clamp((y-0.3)/0.5,0,1);PAN.s=s*s*(3-2*s);
    return [lo[0].clone().lerp(hi[0],PAN.s),lo[1].clone().lerp(hi[1],PAN.s),44]}
  if(m==='high')return fitView('high',FITPTS,tableToWorld(0,0.30,1.25),tableToWorld(0,0.56,0),port?64:46);
  let fy=0.3,fx=0;const live=W.balls.filter(b=>b.state!=='gone');if(live.length){fy=live.reduce((s,b)=>s+b.y,0)/live.length;fx=live.reduce((s,b)=>s+b.x,0)/live.length}
  return [tableToWorld(fx*0.4,clamp(fy,0.2,0.9)-0.45,0.42),tableToWorld(fx*0.6,clamp(fy,0.2,0.9)+0.12,0),port?60:44];
}
let camInit=false;const camLook=new THREE.Vector3();
function updateCamera(dt,t){root.updateMatrixWorld();const [p,l,fov]=window.__camOverride||camTarget(t);const k=camInit?Math.min(1,dt*(CAMS[camMode]==='pan'?4:2.2)):1;camInit=true;
  camera.position.lerp(p,k);camLook.lerp(l,k);camera.fov+=(fov-camera.fov)*k;camera.updateProjectionMatrix();
  if(G.shake>0){camera.position.x+=Math.sin(t*90)*0.004*G.shake;camera.position.y+=Math.cos(t*77)*0.003*G.shake;G.shake=Math.max(0,G.shake-dt*4)}
  camera.lookAt(camLook)}

// ---------- per-frame visual sync ----------
// voice on / off
{const v=document.getElementById('voice');if(v){v.value=VOICE.on?'1':'0';if(!VOICE.ok)v.closest('label,span')&&(v.parentElement.style.display='none');v.addEventListener('change',()=>{VOICE.on=v.value==='1';try{localStorage.setItem('ccVoice',VOICE.on?'1':'0')}catch(e){}})}}
const ballGeo=new THREE.SphereGeometry(BALL_R,40,28);
const ballTex=ctex(paintBall(512));const ballMat=new THREE.MeshStandardMaterial({map:ballTex,color:0xffffff,metalness:0,roughness:0.92,envMapIntensity:0.5});
const GHOSTS=5;
function getBallMesh(b){let m=BALLMESH[b.id];if(!m){const mesh=new THREE.Mesh(ballGeo,ballMat);mesh.castShadow=true;const blob=new THREE.Mesh(new THREE.PlaneGeometry(BALL_R*3.2,BALL_R*3.2),new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,opacity:0.55}));blob.rotation.x=-Math.PI/2;TABLE.add(mesh,blob);
  const streak=new THREE.Mesh(streakGeo,ghostMat.clone());streak.visible=false;streak.renderOrder=2;TABLE.add(streak);const ghosts=[streak];
  m=BALLMESH[b.id]={mesh,blob,ghosts,last:null}}return m}
const ghostMat=new THREE.MeshStandardMaterial({color:0xd2ee2e,metalness:0,roughness:0.9,transparent:true,opacity:0.3,depthWrite:false});
const streakGeo=new THREE.CylinderGeometry(BALL_R*0.96,BALL_R*0.96,1,20,1,true);const _up=new THREE.Vector3(0,1,0);
function updateVisuals(dt,t){
  // balls
  const seen=new Set();
  const al=W.alpha||0;
  for(const b of W.balls){if(b.state==='gone')continue;seen.add(b.id);const m=getBallMesh(b);
    const cur=P3(lerp(b.px??b.x,b.x,al),lerp(b.py??b.y,b.y,al),lerp(b.ph??b.h,b.h,al)+BALL_R);
    m.mesh.position.copy(cur);m.mesh.quaternion.copy(b.q);
    // motion blur: spread translucent copies back along the path travelled this frame
    const prev=m.last||cur;const span=prev.distanceTo(cur);const blur=span>BALL_R*0.8&&span<0.3;
    {const g=m.ghosts[0];g.visible=blur;if(blur){g.position.copy(prev).lerp(cur,0.5);g.quaternion.setFromUnitVectors(_up,cur.clone().sub(prev).normalize());g.scale.set(1,span,1);g.material.opacity=clamp(0.9*2*BALL_R/span,0.1,0.42)}}
    m.mesh.material=ballMat;
    m.last=cur.clone();
    const onRamp=b.state==='ramp';m.blob.position.copy(P3(b.x+(onRamp?b.h*0.25:0),b.y-(onRamp?b.h*0.5:0),0.0009));m.blob.material.opacity=onRamp?0.25:(b.h<0?0:0.55);m.blob.scale.setScalar(onRamp?1.6:1)}
  for(const id in BALLMESH)if(!seen.has(+id)){TABLE.remove(BALLMESH[id].mesh,BALLMESH[id].blob,...BALLMESH[id].ghosts);delete BALLMESH[id]}
  for(const v of VIS.flippers)v.g.rotation.y=v.f.ang;
  for(const [bi,v] of VIS.bumpers.entries()){v.t=Math.max(0,v.t-dt*7);v.ring.position.y=0.016-0.009*v.t;v.ringTop.position.y=0.019-0.009*v.t;
    const lit=G.mode!=='play'||G.mbActive||isLit('volley'),wild=G.wildT>0;
    const base=wild?0.8+0.7*Math.max(0,Math.sin(t*9+bi*2.1)):(lit?(0.45+0.4*Math.max(0,Math.sin(t*6+bi))):0.12);
    v.light.intensity=(lit||wild?0.1:0.02)+v.t*0.6;v.capMat.emissiveIntensity=base+v.t*2.2;v.sideMat.emissiveIntensity=(lit||wild?0.5:0.1)+v.t*2}
  if(VIS.standups)for(const v of VIS.standups){v.t=Math.max(0,v.t-dt*6);v.plate.rotation.x=-0.25*v.t*Math.sin(v.t*20)}
  if(VIS.spinner){VIS.spinner.pivot.rotation.x=G.spinA}
  for(const v of VIS.slings){v.t=Math.max(0,v.t-dt*12);v.band.position.x=v.dir*0.0025*v.t}
  for(const v of VIS.drops){const tgt=v.d.active?0:1;v.pos+=(tgt-v.pos)*Math.min(1,dt*(tgt?30:8));v.m.position.y=0.015-0.033*v.pos}
  for(const v of VIS.lanes){v.t=Math.max(0,v.t-dt*5);v.w.position.y=-0.004*v.t}
  // inserts
  for(const k in VIS.inserts){const L=VIS.inserts[k];let tgt=L.target;if(L.blink===1)tgt=(Math.floor(t*3)%2)?L.target:0.08;else if(L.blink===2)tgt=(Math.floor(t*7)%2)?L.target:0.1;
    if(G.mode!=='play'){tgt=0.5+0.5*Math.sin(t*2+L.d.x*30+L.d.y*12)}
    L.v+=(tgt-L.v)*Math.min(1,dt*18);L.m.emissiveIntensity=L.v*2.4;L.halo.material.opacity=L.v*0.55;L.halo.visible=L.v>0.02}
  // plunger
  const tipY=plunger.pulling?plunger.tipY:plunger.tipY;VIS.plungerTip.position.z=-(tipY);VIS.spring.scale.z=clamp((tipY+0.02)/0.082,0.3,1.2);VIS.knob.position.z=-Y_MIN+0.075+(0.062-tipY)*1.0;VIS.rod.position.z=-Y_MIN+0.04+(0.062-tipY);
  // the Bot watches the highest ball; the stand, the umpire, day and night
  {const live=W.balls.filter(b=>b.state==='play'||b.state==='ramp');let bx=0;if(live.length){const b=live.reduce((a,c)=>c.y>a.y?c:a);bx=b.x}
   STG.A.lookX+=(bx*0.75-STG.A.lookX)*Math.min(1,dt*3);updateBot(STG.A,t,dt);updateStage(t,dt)}
  if(VIS.umpire){const u=VIS.umpire;u.t=Math.max(0,u.t-dt);u.armU.rotation.z=-2.4+(u.t>0?1.9+Math.sin(t*16)*0.25:0);u.um.rotation.y=Math.sin(t*0.6)*0.5}
  // day turns to night: the light dips, the room picture changes in the dark, the floodlights come up
  {const n=STG.night,env=n>0.5?ENV_NIGHT:ENV_DAY,dip=0.15+0.85*Math.min(1,Math.abs(n-0.5)*2);if(scene.environment!==env)scene.environment=scene.background=env;
   LIGHTS.gi.intensity=SUN*(1-0.72*n);LIGHTS.gi.color.setRGB(1,0.93-0.04*n,0.82+0.18*n);LIGHTS.fill.intensity=0.8-0.4*n;scene.environmentIntensity=dip*0.5;scene.backgroundIntensity=dip*(n>0.5?0.9:0.8)}
  // flashers
  G.flash=Math.max(0,G.flash-dt*1.6);const fl=G.flash>0?(Math.floor(t*14)%2?1:0.25)*Math.min(1,G.flash):0;
  for(const f of FLASH){f.pl.intensity=fl*1.6;f.dome.material.emissiveIntensity=0.2+fl*6}
  if(finalPass){finalPass.uniforms.uT.value=t;const c=new THREE.Color(G.flashCol);finalPass.uniforms.uFlash.value.set(c.r*fl,c.g*fl,c.b*fl)}
  // particles
  if(PARTS){const g=PARTS.pts.geometry,pa=g.attributes.position.array,sa=g.attributes.size.array,ca=g.attributes.col.array,aa=g.attributes.alpha.array;
    for(let i=0;i<PARTS.N;i++){const p=PARTS.p[i];if(p.life>0){p.life-=dt;p.vy-=dt*2.2;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<0.002){p.y=0.002;p.vy*=-0.3}}
      const a=p.life>0?p.life/p.max:0;pa[i*3]=p.x;pa[i*3+1]=p.y;pa[i*3+2]=p.z;sa[i]=p.s;ca[i*3]=p.c.r;ca[i*3+1]=p.c.g;ca[i*3+2]=p.c.b;aa[i]=a}
    g.attributes.position.needsUpdate=g.attributes.size.needsUpdate=g.attributes.col.needsUpdate=g.attributes.alpha.needsUpdate=true;
}
  LIGHTS.stage.intensity=0.5+STG.night*0.9;
}

// ---------- input ----------
const keys={};
function flipKey(side,down){const f=side<0?L.flL:L.flR;if(f.pressed===down)return;f.pressed=down;if(side>0)L.flU.pressed=down;if(G.mode==='play'&&f.enabled){SFX.flip(down);if(down){if(side<0){G.lanes.push(G.lanes.shift());G.skill=(G.skill+2)%3}else{G.lanes.unshift(G.lanes.pop());G.skill=(G.skill+1)%3}refreshLamps()}}}
function plungeKey(down){if(G.mode!=='play')return;if(down&&!plunger.pulling){plunger.pulling=true;SFX.pull()}else if(!down&&plunger.pulling){plungerRelease()}}
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(document.getElementById('nameEntry').classList.contains('open'))return;if(e.repeat){if([' ','ArrowDown','ArrowLeft','ArrowRight','ArrowUp'].includes(e.key))e.preventDefault();return}
  const k=e.key;
  if(document.getElementById('start').classList.contains('gone')===false){if(k==='Enter'||k===' '){e.preventDefault();begin()}return}
  if(paused){if(k==='Escape'||k==='p'||k==='P')setPaused(false);else if(k==='q'||k==='Q')quitToTitle();return}
  if(k==='z'||k==='Z'||k==='ArrowLeft'||(k==='Shift'&&e.location===1)){flipKey(-1,true);e.preventDefault()}
  if(k==='/'||k==='?'||k==='ArrowRight'||(k==='Shift'&&e.location===2)){flipKey(1,true);e.preventDefault()}
  if(k===' '||k==='ArrowDown'||k==='Enter'){plungeKey(true);e.preventDefault()}
  if(k==='n'||k==='N'||k==='ArrowUp'||k==='x'||k==='X'){doNudge();e.preventDefault()}
  if(k==='f'||k==='F'){FPS.on=!FPS.on;document.getElementById('fps').style.display=FPS.on?'block':'none'}
  if(k==='c'||k==='C')nextCam();
  if(k==='p'||k==='P'||k==='Escape'){togglePause();e.preventDefault()}
  if(k==='m'||k==='M'){audioMute(AU.on);showMsg(AU.on?'Sound on':'Sound off')}
});
addEventListener('keyup',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=e.key;
  if(k==='z'||k==='Z'||k==='ArrowLeft'||(k==='Shift'&&e.location===1))flipKey(-1,false);
  if(k==='/'||k==='?'||k==='ArrowRight'||(k==='Shift'&&e.location===2))flipKey(1,false);
  if(k===' '||k==='ArrowDown'||k==='Enter')plungeKey(false);
});
addEventListener('blur',()=>{flipKey(-1,false);flipKey(1,false);if(plunger.pulling)plungerRelease()});
const tz=(id,fn)=>{const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();fn(true)});for(const ev of ['pointerup','pointercancel','pointerleave'])el.addEventListener(ev,e=>fn(false))};
tz('tl',d=>flipKey(-1,d));tz('tr',d=>flipKey(1,d));tz('tp',d=>plungeKey(d));tz('tn',d=>{if(d)doNudge()});
let paused=false;function setPaused(v){if(G.mode!=='play'&&v)return;paused=v;document.body.classList.toggle('paused',paused);if(AU.ctx)paused?AU.ctx.suspend():AU.ctx.resume();if(paused){flipKey(-1,false);flipKey(1,false);plunger.pulling=false;plunger.pull=0;document.getElementById('resume').focus()}}
function togglePause(){setPaused(!paused)}
function quitToTitle(){setPaused(false);G.gameId++;G.mode='attract';W.balls.length=0;W.events.length=0;G.msgs.length=0;G.mbActive=false;G.toServe=0;MUS.intensity=0;G.rally='off';G.lit=[];if(typeof speechSynthesis!=='undefined')try{speechSynthesis.cancel()}catch(e){}refreshLamps();document.body.classList.remove('playing');showStart()}
document.getElementById('resume').addEventListener('click',()=>setPaused(false));
document.getElementById('restart').addEventListener('click',()=>{quitToTitle();begin()});
document.getElementById('quit').addEventListener('click',quitToTitle);
document.getElementById('menuBtn').addEventListener('click',()=>togglePause());
document.getElementById('camBtn').addEventListener('click',e=>{nextCam();e.currentTarget.blur()});
// phones and tablets: go full screen when the game starts (hides the browser bars; not on iPhone, which doesn't allow it)
function goFull(){if(!TOUCH||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;
  if(f&&!(document.fullscreenElement||document.webkitFullscreenElement))try{const r=f.call(d,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{})}catch(e){}}
let msgT=0;function showMsg(s){const m=document.getElementById('msg');m.textContent=s;msgT=2.2}
function showStart(){const s=document.getElementById('start');s.classList.remove('gone');document.getElementById('play').textContent='Play again';showHigh();document.getElementById('play').focus()}
function begin(){const s=document.getElementById('start');if(document.getElementById('play').disabled)return;s.classList.add('gone');goFull();audioInit();if(AU.ctx&&AU.ctx.state!=='running')AU.ctx.resume();startGame();
  showMsg(document.body.classList.contains('touch')?'Hold Serve, then let go. A soft serve reaches the left lane, a hard one the right':'Hold Space, then let go. A soft serve reaches the left lane, a hard one the right')}
document.getElementById('play').addEventListener('click',begin);

// ---------- main loop ----------
let last=performance.now(),T0=0;const PERF={phys:0,frame:0,n:0};
function frame(dt){
  const t0=performance.now();
  if(!paused){if(G.mode==='play'){physAdvance(dt*SPEED);handleEvents();gameTick(dt)}else{W.events.length=0}
}
  const t1=performance.now();T0+=paused?0:dt;
  audioFrame(W.balls,dt);updateVisuals(dt,T0);updateCamera(dt,T0);dmdDraw(dt);
  if(msgT>0){msgT-=dt;if(msgT<=0)document.getElementById('msg').textContent=''}
  mirrorRender(PF_MESH);composer.render(dt);
  PERF.phys+=t1-t0;PERF.frame+=performance.now()-t0;PERF.n++;
}
const ADAPT={acc:0,n:0};const FPS={acc:0,n:0,v:0,on:false};
function loop(now){const raw=(now-last)/1000,dt=Math.min(1/20,raw);FPS.acc+=raw;FPS.n++;if(FPS.acc>=0.5){FPS.v=FPS.n/FPS.acc;FPS.acc=FPS.n=0;if(FPS.on)document.getElementById('fps').textContent=`${FPS.v.toFixed(0)} fps · ${QUALITY} · ${(PR*100).toFixed(0)}% res`}last=now;frame(dt);
  // adaptive quality: if the GPU can't hold ~45 fps, drop the mirror image first, then step the pixel ratio down
  if(!paused&&raw<0.5){ADAPT.acc+=raw;ADAPT.n++;if(ADAPT.n>=120){const avg=ADAPT.acc/ADAPT.n;ADAPT.acc=ADAPT.n=0;
    if(avg>0.022&&MIRROR.rt)mirrorOff();else if(avg>0.022&&PR>0.75){PR=Math.max(0.75,PR-0.25);renderer.setPixelRatio(PR);resize()}}}
  requestAnimationFrame(loop)}

// test hooks (headless inspection)
window.__AU=AU;window.audioInit=audioInit;window.THREE=THREE;window.__pb={SC,saveScore,qualifies,askName,gameOver,getSpeed:()=>SPEED,tick:dt=>{physAdvance(dt);for(const e of W.events)(window.__evc=window.__evc||{})[e.type]=(window.__evc[e.type]||0)+1;handleEvents();gameTick(dt)},camAt:(a,b)=>{camMode=-1;camInit=false;window.__camOverride=[tableToWorld(...a),tableToWorld(...b),a[3]||40]},G,W,L,STG,VIS,plunger,serveBall,physAdvance,frame,startGame:()=>begin(),flipKey,plungeKey,plungerRelease,setCam:m=>{camMode=m;camChosen=true;camInit=false},renderer,camera,scene,PERF,refreshLamps,setBotMode,pointTo,startRally,paintSurface,stageTour,TOURS,SHOTS,PF,handleEvents,updateVisuals,updateCamera,newBall,MAT,MIRROR,INSERTS,
  ready:false,info:()=>({calls:renderer.info.render.calls,tris:renderer.info.render.triangles,tex:renderer.info.memory.textures,geo:renderer.info.memory.geometries})};
init().then(()=>{window.__pb.ready=true}).catch(e=>{console.error(e);document.getElementById('loadt').textContent='Error: '+e.message});
