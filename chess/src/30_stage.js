// ===================== STAGE: RENDERER, THEATRE, BOARD, HIGHLIGHTS, STRINGS =====================
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x07040a);scene.fog=new THREE.Fog(0x07040a,18,34);
const camera=new THREE.PerspectiveCamera(42,1,0.1,80);
const STAGE={};
function buildStage(){
  // lights: warm key spot with shadows, cool rim, footlight glow, ambient
  // the theatre hall itself lights the varnish: warm lamps above, footlights on both sides
  {const rm=new THREE.Scene();const wall=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide});rm.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,12),new THREE.MeshBasicMaterial({color:0x2a1210,side:THREE.BackSide})));
    const box=(w,h,x,y,z,c,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wall(c,k));m.position.set(x,y,z);m.lookAt(0,0,0);rm.add(m)};
    box(9,4,0,9,12,0xffd9a8,3.4);box(9,4,0,9,-12,0xffd9a8,3.4);box(4,7,13,6,0,0xffe8d0,1.8);box(4,7,-13,6,0,0xffe8d0,1.8);box(7,7,0,16,0,0xfff0dc,2);box(16,1.2,0,1.2,14,0xffb060,4);box(16,1.2,0,1.2,-14,0xffb060,4);
    const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(rm,0.03).texture;pm.dispose()}
  scene.add(new THREE.HemisphereLight(0xffe8d0,0x40241c,0.5));
  const key=new THREE.DirectionalLight(0xffe6c4,1.9);key.position.set(-4.5,11,3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:2,far:30});key.shadow.bias=-0.0004;key.shadow.normalBias=0.02;scene.add(key);
  const rim=new THREE.DirectionalLight(0xffdcb8,0.8);rim.position.set(5,6,-7);scene.add(rim);
  const foot=new THREE.PointLight(0xffa040,6,12,1.6);foot.position.set(0,0.6,6.2);scene.add(foot);STAGE.foot=foot;
  const foot2=new THREE.PointLight(0xffa040,3,12,1.6);foot2.position.set(0,0.6,-6.2);scene.add(foot2);
  // the board: two woods, one canvas texture
  const S=1024,c=mkCanvas(S,S),g=c.getContext('2d');
  const lightW=genGrain(256,256,'#e9c88e','#c99a5c',3,4),darkW=genGrain(256,256,'#7a3e22','#4a2010',5,4);
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const light=(r+f)%2===1;g.save();g.translate(f*128,r*128);if((f*7+r*3)%2){g.translate(128,0);g.rotate(Math.PI/2)}g.drawImage(light?lightW:darkW,(f*37)%128,(r*53)%128,128,128,0,0,128,128);g.restore()}
  g.strokeStyle='rgba(0,0,0,0.35)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,S);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(S,i*128);g.stroke()}
  const top=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.MeshStandardMaterial({map:ctex(c),roughness:0.5,metalness:0,envMapIntensity:0.5}));top.rotation.x=-Math.PI/2;top.receiveShadow=true;scene.add(top);STAGE.top=top;
  // frame with letters and numbers
  const fc=mkCanvas(2048,256),fg=fc.getContext('2d');fg.drawImage(genGrain(512,128,'#5a2a14','#2a1006',11,9),0,0,2048,256);
  fg.strokeStyle='#e0b75c';fg.lineWidth=10;fg.strokeRect(12,12,2024,232);fg.lineWidth=3;fg.strokeRect(30,30,1988,196);
  const frameMat=new THREE.MeshStandardMaterial({map:ctex(fc),roughness:0.35});
  const W=0.55,FH=0.32;
  const mkLabelTex=(chars,flip)=>{const lc=mkCanvas(2048,256),lg=lc.getContext('2d');lg.drawImage(fc,0,0);lg.fillStyle='#f2d58a';lg.font='bold 120px Georgia';lg.textAlign='center';lg.textBaseline='middle';
    const usable=2048*8/(8+2*W);const off=(2048-usable)/2;chars.forEach((ch,i)=>{const x=off+(i+0.5)*usable/8;lg.save();lg.translate(x,128);if(flip)lg.rotate(Math.PI);lg.fillText(ch,0,8);lg.restore()});
    return new THREE.MeshStandardMaterial({map:ctex(lc),roughness:0.35})};
  const sides=[[0,4+W/2,0,'abcdefgh'.split(''),false],[0,-4-W/2,Math.PI,'abcdefgh'.split('').reverse(),false],[-4-W/2,0,Math.PI/2,'12345678'.split(''),false],[4+W/2,0,-Math.PI/2,'87654321'.split(''),false]];
  for(const [x,z,ry,chars] of sides){const m=new THREE.Mesh(new THREE.BoxGeometry(8+2*W,FH,W),[frameMat,frameMat,mkLabelTex(chars),frameMat,frameMat,frameMat]);
    // top face (index 2) carries the labels; rotate group so the strip runs along its side
    m.position.set(x,-FH/2+0.03,z);m.rotation.y=ry;m.castShadow=false;m.receiveShadow=true;scene.add(m)}
  const under=new THREE.Mesh(new THREE.BoxGeometry(8,0.3,8),new THREE.MeshStandardMaterial({color:0x2a1006}));under.position.y=-0.151;scene.add(under);
  // footlight bulbs around the frame
  const bulbG=new THREE.SphereGeometry(0.06,12,8),bulbM=new THREE.MeshBasicMaterial({color:0xffd890});const bulbs=new THREE.InstancedMesh(bulbG,bulbM,36);let bi=0;const mtx=new THREE.Matrix4();
  for(let i=0;i<9;i++)for(const [x,z] of [[-4+i,4+W+0.12],[-4+i,-4-W-0.12],[-4-W-0.12,-4+i],[4+W+0.12,-4+i]]){mtx.makeTranslation(x,0.0,z);bulbs.setMatrixAt(bi++,mtx)}
  scene.add(bulbs);
  // round stage floor of planks
  const pc=mkCanvas(1024,1024),pg=pc.getContext('2d');const pw=genGrain(256,1024,'#6a3a1c','#3a1a0a',21,10);for(let i=0;i<16;i++){pg.drawImage(pw,0,(i*197)%700,256,1024-((i*197)%700),i*64,0,64,1024)}
  pg.strokeStyle='rgba(0,0,0,0.5)';pg.lineWidth=3;for(let i=0;i<16;i++){pg.beginPath();pg.moveTo(i*64,0);pg.lineTo(i*64,1024);pg.stroke()}
  const ft=ctex(pc,true,true);ft.repeat.set(3,3);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(15,64),new THREE.MeshStandardMaterial({map:ft,roughness:0.85,envMapIntensity:0.35}));floor.rotation.x=-Math.PI/2;floor.position.y=-0.3;floor.receiveShadow=true;scene.add(floor);
  const rimRing=new THREE.Mesh(new THREE.TorusGeometry(15,0.15,8,96),MAT.w.trim);rimRing.rotation.x=Math.PI/2;rimRing.position.y=-0.3;scene.add(rimRing);
  // velvet curtains all around
  const cg=new THREE.CylinderGeometry(19,19,16,240,1,true);const cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const x=cp.getX(i),z=cp.getZ(i),a=Math.atan2(z,x),k=1+0.025*Math.sin(a*70);cp.setX(i,x*k);cp.setZ(i,z*k)}cg.computeVertexNormals();
  const curt=new THREE.Mesh(cg,new THREE.MeshStandardMaterial({color:0x7a0e1a,roughness:0.85,side:THREE.BackSide}));curt.position.y=7.5;scene.add(curt);
  // gold-tasselled valance and a dark fly tower
  const val=new THREE.Mesh(new THREE.CylinderGeometry(18.6,18.6,1.6,120,1,true),new THREE.MeshStandardMaterial({color:0x5a0a12,roughness:0.8,side:THREE.BackSide}));val.position.y=9.5;scene.add(val);
  const vt=new THREE.Mesh(new THREE.TorusGeometry(18.55,0.08,6,160),MAT.w.trim);vt.rotation.x=Math.PI/2;vt.position.y=8.7;scene.add(vt);
  // highlight layers
  STAGE.hl=new THREE.Group();scene.add(STAGE.hl);
  STAGE.dotGeo=new THREE.CircleGeometry(0.16,24).rotateX(-Math.PI/2);STAGE.ringGeo=new THREE.RingGeometry(0.36,0.46,32).rotateX(-Math.PI/2);STAGE.sqGeo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  STAGE.mat={move:new THREE.MeshBasicMaterial({color:0x7fffd0,transparent:true,opacity:0.55,depthWrite:false}),cap:new THREE.MeshBasicMaterial({color:0xff6a50,transparent:true,opacity:0.7,depthWrite:false}),
    sel:new THREE.MeshBasicMaterial({color:0xffe080,transparent:true,opacity:0.38,depthWrite:false}),last:new THREE.MeshBasicMaterial({color:0xffc040,transparent:true,opacity:0.22,depthWrite:false}),
    check:new THREE.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:0.5,depthWrite:false}),hint:new THREE.MeshBasicMaterial({color:0x60c8ff,transparent:true,opacity:0.5,depthWrite:false})};
  // marionette strings: one line set for all pieces, fading upward
  const NS=40*4;const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(NS*2*3),3));
  const col=new Float32Array(NS*2*4);for(let i=0;i<NS;i++){col.set([0.95,0.9,0.8,0.6],i*8);col.set([0.95,0.9,0.8,0],i*8+4)}sg.setAttribute('color',new THREE.BufferAttribute(col,4));
  STAGE.strings=new THREE.LineSegments(sg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));STAGE.strings.frustumCulled=false;scene.add(STAGE.strings);
}
const _v=new THREE.Vector3();
function updateStrings(pieces){const pos=STAGE.strings.geometry.attributes.position;let i=0;const max=pos.count/2;
  for(const P of pieces){if(!P.root.visible||P.cut||!P.root.parent)continue;const top=P.root.position.y+P.h+1.8*P.root.scale.y;
    for(const a of P.anchors){if(i>=max)break;a.getWorldPosition(_v);pos.setXYZ(i*2,_v.x,_v.y,_v.z);
      const bx=P.root.position.x+(_v.x-P.root.position.x)*0.6,bz=P.root.position.z+(_v.z-P.root.position.z)*0.6;pos.setXYZ(i*2+1,bx,top+(P.stringLift||0),bz);i++}}
  for(;i<max;i++){pos.setXYZ(i*2,0,-9,0);pos.setXYZ(i*2+1,0,-9,0)}pos.needsUpdate=true}
function clearHL(){while(STAGE.hl.children.length)STAGE.hl.remove(STAGE.hl.children[0])}
function addHL(sq,kind){const geo=kind==='move'?STAGE.dotGeo:kind==='cap'?STAGE.ringGeo:STAGE.sqGeo;const m=new THREE.Mesh(geo,STAGE.mat[kind]);const p=sqPos(sq);m.position.set(p.x,kind==='last'?0.004:kind==='move'||kind==='cap'?0.012:0.008,p.z);m.renderOrder=2;STAGE.hl.add(m);return m}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
  // narrow screens get a wider lens so the board is not pushed far away
  camera.fov=Math.min(68,Math.max(42,2*Math.atan(Math.tan(THREE.MathUtils.degToRad(17))/camera.aspect)*180/Math.PI));camera.updateProjectionMatrix()}
addEventListener('resize',resize);
