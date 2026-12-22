// ===================== 3D TABLE (Centre Court) =====================
const MAT={};let PF_MESH;
const VIS={inserts:{},bumpers:[],drops:[],lanes:[],slings:[],flippers:[],lights:{},anim:[]};

// geometry along a 2D polyline: rectangular wall section (sides + top)
function stripGeo(pts,th,hgt,h0=0){
  const n=pts.length,Lf=[],Rt=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
    Lf.push([pts[i][0]-ty*th/2,pts[i][1]+tx*th/2]);Rt.push([pts[i][0]+ty*th/2,pts[i][1]-tx*th/2])}
  const pos=[],uv=[],idx=[];let base=0;const acc=[0];for(let i=1;i<n;i++)acc.push(acc[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const ribbon=(A,B,ha,hb)=>{for(let i=0;i<n;i++){pos.push(A[i][0],ha,-A[i][1],B[i][0],hb,-B[i][1]);uv.push(acc[i]*20,0,acc[i]*20,1)}
    for(let i=0;i<n-1;i++){const k=base+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}base+=n*2};
  ribbon(Lf,Lf,h0,h0+hgt);ribbon(Lf,Rt,h0+hgt,h0+hgt);ribbon(Rt,Rt,h0+hgt,h0);
  // fix winding of the right side by flipping order: simpler to use DoubleSide on thin strips
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function tubeAlong(points3,r,seg=64,closed=false){const c=new THREE.CatmullRomCurve3(points3,closed,'catmullrom',0.0);return new THREE.TubeGeometry(c,seg,r,8,closed)}
function polyTube(pts2,h,r){const path=new THREE.CurvePath();for(let i=0;i<pts2.length-1;i++)path.add(new THREE.LineCurve3(P3(pts2[i][0],pts2[i][1],h),P3(pts2[i+1][0],pts2[i+1][1],h)));return new THREE.TubeGeometry(path,Math.max(8,pts2.length*6),r,8,false)}
function shapeFrom(pts){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);s.closePath();return s}
function extrudeShape(shape,depth,bevel=0.0012,h0=0,curveSeg=24){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:curveSeg});g.rotateX(-Math.PI/2);g.translate(0,h0+bevel,0);return g}
function planarUV(geo,x0,y0,w,h){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,(p.getX(i)-x0)/w,(-p.getZ(i)-y0)/h)}uv.needsUpdate=true}
// belt (rubber band) around convex set of circles, ordered counter-clockwise
function beltPoints(circles,off,h){const pts=[],n=circles.length;
  for(let i=0;i<n;i++){const p=circles[(i+n-1)%n],c=circles[i],q=circles[(i+1)%n];
    const a0=Math.atan2(c.y-p.y,c.x-p.x)-Math.PI/2,a1=Math.atan2(q.y-c.y,q.x-c.x)-Math.PI/2;let da=a1-a0;while(da<0)da+=TAU;while(da>TAU)da-=TAU;
    const steps=Math.max(2,Math.ceil(da/0.25));for(let k=0;k<=steps;k++){const a=a0+da*k/steps;pts.push(P3(c.x+Math.cos(a)*(c.r+off),c.y+Math.sin(a)*(c.r+off),h))}}
  return pts}
function shadowAll(o,cast=true,recv=true){o.traverse(m=>{if(m.isMesh){m.castShadow=cast;m.receiveShadow=recv}})}

function buildMaterials(quality){
  const env=1.0;
  const br=genBrushed(256);
  MAT.chrome=new THREE.MeshStandardMaterial({color:0xe6e6ea,metalness:1,roughness:0.09,envMapIntensity:env});
  MAT.steel=new THREE.MeshStandardMaterial({color:0xc2c2c6,metalness:1,roughness:0.32,roughnessMap:br.r,normalMap:br.n,envMapIntensity:env});
  MAT.darkMetal=new THREE.MeshStandardMaterial({color:0x26302c,metalness:0.8,roughness:0.45});
  MAT.rubber=new THREE.MeshStandardMaterial({color:0x101010,roughness:0.55,metalness:0});
  MAT.rubberLime=new THREE.MeshStandardMaterial({color:0xb4d81c,roughness:0.5});
  MAT.white=new THREE.MeshPhysicalMaterial({color:0xf2f4ec,roughness:0.32,clearcoat:0.7,clearcoatRoughness:0.15});
  MAT.lime=new THREE.MeshPhysicalMaterial({color:0xc6e62a,roughness:0.3,clearcoat:1,clearcoatRoughness:0.1});
  MAT.red=new THREE.MeshPhysicalMaterial({color:0xc22a2a,roughness:0.28,clearcoat:1,clearcoatRoughness:0.08});
  MAT.green=new THREE.MeshPhysicalMaterial({color:0x0c4a30,roughness:0.4,clearcoat:0.8,clearcoatRoughness:0.2});
  MAT.pad=new THREE.MeshStandardMaterial({color:0x0f5a3a,roughness:0.85});
  MAT.clear=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.04,metalness:0,transparent:true,opacity:0.1,clearcoat:1,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.6});
  MAT.hole=new THREE.MeshBasicMaterial({color:0x000000});
  // cabinet: club-house green lacquer over wood grain, white trim
  const wd=woodMaterialSet({light:'#1c6a48',dark:'#0a3a26',seed:4,ring:9,bump:2.5},512);
  MAT.cab=new THREE.MeshPhysicalMaterial({map:wd.map,normalMap:wd.normalMap,roughnessMap:wd.roughnessMap,roughness:0.9,clearcoat:0.8,clearcoatRoughness:0.25,color:0xffffff});
  MAT.cab.normalScale.set(0.5,0.5);
  MAT.sideboard=new THREE.MeshStandardMaterial({color:0x0b2a1e,roughness:0.75});
  MAT.gold=new THREE.MeshStandardMaterial({color:0xf2f4ec,metalness:0.2,roughness:0.35}); // white trim
  MAT.rail=new THREE.MeshStandardMaterial({color:0xa8acb0,metalness:1,roughness:0.85,roughnessMap:br.r,envMapIntensity:env});
  MAT.trophy=new THREE.MeshStandardMaterial({color:0xe6c15a,metalness:1,roughness:0.25});
}

async function buildTable(root,quality,progress){
  const T=new THREE.Group();root.add(T);
  // ---------- playfield ----------
  const PFW={high:2048,medium:1536,low:1024}[quality];
  const art=await paintPlayfield(PFW,p=>progress(0.1+p*0.5));
  const pfMap=ctex(art.col,true),pfN=ctex(art.normal,false,true);pfN.repeat.set(14,31);PF.tex=pfMap;
  // alpha holes (chair scoop, drain, drop-target slots)
  const ac=mkCanvas(512,Math.round(512*(Y_MAX-Y_MIN)/(XR-XL))),ag=ac.getContext('2d');const AS=512/(XR-XL),AX=x=>(x-XL)*AS,AY=y=>(Y_MAX-y)*AS;
  ag.fillStyle='#fff';ag.fillRect(0,0,ac.width,ac.height);ag.fillStyle='#000';
  ag.beginPath();ag.arc(AX(L.scoop.x),AY(L.scoop.y),0.0165*AS,0,TAU);ag.fill();
  ag.beginPath();ag.roundRect(AX(CX-0.105),AY(0.068),0.21*AS,0.04*AS,6);ag.fill();
  for(const d of L.drops)ag.fillRect(AX(d.x-0.0145),AY(d.y+0.004),0.029*AS,0.008*AS);
  const pfA=ctex(ac,false);
  MAT.playfield=mirrorMaterial(new THREE.MeshPhysicalMaterial({map:pfMap,normalMap:pfN,normalScale:new THREE.Vector2(0.25,0.25),roughness:0.7,clearcoat:0.6,clearcoatRoughness:0.28,alphaMap:pfA,alphaTest:0.5}));
  const pfg=new THREE.PlaneGeometry(XR-XL,Y_MAX-Y_MIN,1,1);pfg.rotateX(-Math.PI/2);
  const pf=PF_MESH=new THREE.Mesh(pfg,MAT.playfield);pf.position.set((XL+XR)/2,0,-(Y_MIN+Y_MAX)/2);pf.receiveShadow=true;T.add(pf);
  const pit=new THREE.Mesh(new THREE.BoxGeometry(XR-XL,0.002,Y_MAX-Y_MIN),MAT.hole);pit.position.set(0,-0.04,-(Y_MIN+Y_MAX)/2);T.add(pit);
  progress(0.62);await yield_();

  // ---------- cabinet ----------
  const cabLen=Y_MAX-Y_MIN+0.06;
  for(const s of [-1,1]){
    const wall=new THREE.Mesh(new THREE.BoxGeometry(0.022,0.16,cabLen),MAT.cab);wall.position.set(s*(XR+0.011),0.03,-(Y_MIN+Y_MAX)/2+0.0);T.add(wall);shadowAll(wall,false,true);
    const inner=new THREE.Mesh(new THREE.PlaneGeometry(cabLen,0.075),MAT.sideboard);inner.rotation.y=s*-Math.PI/2;inner.position.set(s*(XR-0.0002),0.0375,-(Y_MIN+Y_MAX)/2);inner.receiveShadow=true;T.add(inner);
    const rail=new THREE.Mesh(new THREE.CapsuleGeometry(0.011,cabLen-0.02,6,16),MAT.rail);rail.rotation.x=Math.PI/2;rail.position.set(s*(XR+0.013),0.112,-(Y_MIN+Y_MAX)/2);T.add(rail);
  }
  const lock=new THREE.Mesh(new THREE.CapsuleGeometry(0.014,XR-XL+0.02,6,16),MAT.chrome);lock.rotation.z=Math.PI/2;lock.position.set(0,0.10,-Y_MIN+0.035);T.add(lock);
  const front=new THREE.Mesh(new THREE.BoxGeometry(XR-XL+0.044,0.16,0.03),MAT.cab);front.position.set(0,0.02,-Y_MIN+0.03);T.add(front);
  const back=new THREE.Mesh(new THREE.BoxGeometry(XR-XL+0.044,0.62,0.03),MAT.cab);back.position.set(0,0.22,-Y_MAX-0.03);T.add(back);shadowAll(back,false,true);
  // plunger knob (a tennis ball) + rod at the front right
  {const knob=new THREE.Mesh(new THREE.SphereGeometry(0.014,24,16),new THREE.MeshStandardMaterial({map:ctex(paintBall(256)),roughness:0.9}));knob.position.set(LANE_X+0.018,0.045,-Y_MIN+0.075);T.add(knob);VIS.knob=knob;
   const rod=new THREE.Mesh(new THREE.CylinderGeometry(0.003,0.003,0.06,12),MAT.chrome);rod.rotation.x=Math.PI/2;rod.position.set(LANE_X+0.018,0.045,-Y_MIN+0.04);T.add(rod);VIS.rod=rod}

  // ---------- walls ----------
  const stripMesh=(pts,th,hgt,mat)=>{const m=new THREE.Mesh(stripGeo(pts,th,hgt),mat.clone());m.material.side=THREE.DoubleSide;T.add(m);shadowAll(m);return m};
  const arcPts=L.arc.map(([x,y])=>[x*1.012,ARC_CY+(y-ARC_CY)*1.012]);
  stripMesh(arcPts,0.0016,0.036,MAT.steel);
  // serve lane divider: green with a white cap
  stripMesh([[LANE_X,-0.04],[LANE_X,0.79]],0.007,0.028,MAT.green);T.add(new THREE.Mesh(polyTube([[LANE_X,-0.04],[LANE_X,0.79]],0.029,0.0036),MAT.gold));
  // gate flaps (serve lane, tramline return, service gate on the arc)
  const flap=(gt,h=0.012,top=0.021)=>{const a=Math.atan2(gt.dy,gt.dx),len=Math.sqrt(gt.len2);const m=new THREE.Mesh(new THREE.BoxGeometry(len,h*1.2,0.0012),MAT.steel);m.position.copy(P3((gt.ax+gt.bx)/2,(gt.ay+gt.by)/2,top-h*0.6));m.rotation.y=a;T.add(m);m.castShadow=true;
    const ax=new THREE.Mesh(new THREE.CylinderGeometry(0.0014,0.0014,len,8),MAT.chrome);ax.rotation.z=Math.PI/2;ax.rotation.y=a;ax.position.copy(P3((gt.ax+gt.bx)/2,(gt.ay+gt.by)/2,top));T.add(ax);
    for(const [x,y] of [[gt.ax,gt.ay],[gt.bx,gt.by]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.002,0.002,top+0.002,8),MAT.chrome);p.position.copy(P3(x,y,(top+0.002)/2));T.add(p)}return m};
  VIS.gate=flap(L.gate);flap(L.orbitGate);flap(L.serveGate,0.014,0.024);
  // tramline wall (green with white edge)
  stripMesh(L.lineWall,0.007,0.03,MAT.green);T.add(new THREE.Mesh(polyTube(L.lineWall,0.031,0.0032),MAT.gold));
  // wire guides: inlanes, inlane rail, right alley guide
  const wireGuide=(pts)=>{for(const h of [0.007,0.019]){const m=new THREE.Mesh(polyTube(pts,h,0.0016),MAT.chrome);T.add(m);m.castShadow=true}
    for(const p of pts){const post=new THREE.Mesh(new THREE.CylinderGeometry(0.0022,0.0022,0.021,10),MAT.chrome);post.position.copy(P3(p[0],p[1],0.0105));T.add(post)}};
  wireGuide(L.guideL);wireGuide(L.guideR);wireGuide(L.rightGuide);wireGuide(L.upDeflect);wireGuide(L.outDeflect);wireGuide(L.inRail);
  // roofs behind the net: low wire rails
  for(const r of [L.roofL,L.roofR]){const m=new THREE.Mesh(polyTube(r,0.009,0.0014),MAT.chrome);T.add(m);for(const p of r){const post=new THREE.Mesh(new THREE.CylinderGeometry(0.0018,0.0018,0.01,8),MAT.chrome);post.position.copy(P3(p[0],p[1],0.005));T.add(post)}}
  for(const x of L.topGuides)stripMesh([[x,0.905],[x,0.965]],0.005,0.022,MAT.white);
  // lob ramp mouth: clear walls with white rails
  for(const pts of [L.rampL,L.rampR]){const m=new THREE.Mesh(stripGeo(pts,0.003,0.03),MAT.clear);T.add(m);T.add(new THREE.Mesh(polyTube(pts,0.03,0.0018),MAT.chrome))}
  // block between the tramline and the ramp
  {const blk=[L.lineWall[0],[CX-0.200,0.655],[-0.094,0.640],[-0.094,0.572],[-0.114,0.520]];const m=new THREE.Mesh(extrudeShape(shapeFrom(blk),0.012,0.0012),MAT.green);T.add(m);shadowAll(m)}
  progress(0.66);await yield_();

  // ---------- posts ----------
  for(const c of W.circles){
    if(c.kind==='bumper'||c.kind==='standup')continue;
    const g=new THREE.Group();g.position.copy(P3(c.x,c.y));T.add(g);
    if(c.mat==='pin'){const p=new THREE.Mesh(new THREE.CylinderGeometry(c.r*0.75,c.r*0.85,0.024,16),MAT.white);p.position.y=0.012;g.add(p);const t=new THREE.Mesh(new THREE.SphereGeometry(c.r*0.8,16,8,0,TAU,0,Math.PI/2),MAT.lime);t.position.y=0.024;g.add(t)}
    else{const post=new THREE.Mesh(new THREE.CylinderGeometry(0.0028,0.0028,0.03,12),MAT.chrome);post.position.y=0.015;g.add(post);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(Math.max(0.0035,c.r-0.0028),0.003,10,28),MAT.rubber);ring.rotation.x=Math.PI/2;ring.position.y=0.011;g.add(ring);
      const cap=new THREE.Mesh(new THREE.SphereGeometry(0.0062,14,10),MAT.lime);cap.position.y=0.033;cap.scale.y=0.7;g.add(cap);
      const star=new THREE.Mesh(new THREE.CylinderGeometry(0.0062,0.007,0.003,6),MAT.white);star.position.y=0.0015;g.add(star)}
    shadowAll(g);
  }

  // ---------- slingshots ----------
  const plasticSlingTex=ctex(paintPlastic());
  for(const [i,s] of L.slings.entries()){
    const left=i===0;
    const cs=[{x:s.A[0],y:s.A[1],r:0.0065},{x:s.B[0],y:s.B[1],r:0.0065},{x:s.C[0],y:s.C[1],r:0.0065}];
    const order=left?[cs[0],cs[1],cs[2]]:[cs[0],cs[2],cs[1]]; // CCW
    const grp=new THREE.Group();T.add(grp);
    const band=new THREE.Mesh(tubeAlong(beltPoints(order,-0.003,0.011),0.0034,120,true),MAT.rubberLime);grp.add(band);
    for(const c of cs){const post=new THREE.Mesh(new THREE.CylinderGeometry(0.0028,0.0028,0.034,12),MAT.chrome);post.position.copy(P3(c.x,c.y,0.017));grp.add(post)}
    const inset=(pts,k)=>{const cx=(pts[0][0]+pts[1][0]+pts[2][0])/3,cy=(pts[0][1]+pts[1][1]+pts[2][1])/3;return pts.map(p=>[cx+(p[0]-cx)*k,cy+(p[1]-cy)*k])};
    const tri=left?[s.A,s.B,s.C]:[s.A,s.C,s.B];
    const body=new THREE.Mesh(extrudeShape(shapeFrom(inset(tri,0.7)),0.018,0.002),MAT.green);grp.add(body);
    const pl=new THREE.Mesh(extrudeShape(shapeFrom(inset(tri,1.32)),0.0018,0.0006,0.034),[new THREE.MeshPhysicalMaterial({map:plasticSlingTex,roughness:0.18,clearcoat:1,transparent:true,opacity:0.94}),MAT.clear]);
    planarUV(pl.geometry,Math.min(s.A[0],s.C[0])-0.03,s.C[1]-0.03,0.12,0.16);grp.add(pl);
    shadowAll(grp);
    VIS.slings.push({band,dir:left?1:-1,t:0});
  }

  // ---------- cross-court target bank ----------
  {const body=new THREE.Mesh(extrudeShape(shapeFrom(L.island),0.02,0.0015),MAT.green);T.add(body);shadowAll(body);
   T.add(new THREE.Mesh(polyTube([...L.island,L.island[0]],0.0235,0.0018),MAT.gold));
   VIS.standups=L.standups.map((sg,i)=>{const g=new THREE.Group();g.position.copy(P3(sg.cx,sg.cy,0));g.rotation.y=sg.ang;T.add(g);
     const face=ctex(paintCross(i));
     const plate=new THREE.Mesh(new THREE.BoxGeometry(0.034,0.027,0.004),[MAT.white,MAT.white,MAT.white,MAT.white,new THREE.MeshPhysicalMaterial({map:face,roughness:0.3,clearcoat:0.8}),MAT.white]);
     plate.position.set(0,0.018,0);g.add(plate);
     const stem=new THREE.Mesh(new THREE.BoxGeometry(0.006,0.008,0.003),MAT.darkMetal);stem.position.set(0,0.004,-0.003);g.add(stem);
     shadowAll(g);return {g,plate,t:0}})}
  // ---------- topspin spinner in the tramline ----------
  {const sp=new THREE.Group();sp.position.copy(P3(L.spinner.x,L.spinner.y,0.032));T.add(sp);
   const W2=L.spinner.w;const spMat=()=>new THREE.MeshPhysicalMaterial({map:ctex(paintSpinner()),roughness:0.3,metalness:0.3,clearcoat:1});
   const plate=new THREE.Mesh(new THREE.BoxGeometry(W2-0.006,0.026,0.0016),[MAT.steel,MAT.steel,MAT.steel,MAT.steel,spMat(),spMat()]);
   plate.position.y=-0.0135;const pivot=new THREE.Group();pivot.add(plate);sp.add(pivot);
   const axle=new THREE.Mesh(new THREE.CylinderGeometry(0.0015,0.0015,W2,8),MAT.chrome);axle.rotation.z=Math.PI/2;sp.add(axle);
   for(const sx of [-1,1]){const br=new THREE.Mesh(new THREE.BoxGeometry(0.003,0.034,0.008),MAT.chrome);br.position.set(sx*W2/2,-0.015,0);sp.add(br)}
   shadowAll(sp);VIS.spinner={pivot,ang:0}}
  // ---------- volley bumpers (tennis balls on white bodies) ----------
  const capTex=ctex(paintCap());
  for(const [i,b] of L.bumpers.entries()){
    const g=new THREE.Group();g.position.copy(P3(b.x,b.y));T.add(g);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(0.031,0.033,0.006,40),MAT.green);base.position.y=0.003;g.add(base);
    const body=new THREE.Mesh(new THREE.LatheGeometry([[0.0,0.006],[0.022,0.006],[0.024,0.012],[0.0235,0.028],[0.026,0.031],[0,0.031]].map(p=>new THREE.Vector2(p[0],p[1])),40),MAT.white);g.add(body);
    const ring=new THREE.Mesh(new THREE.CylinderGeometry(0.0275,0.0275,0.006,40,1,true),MAT.chrome);ring.position.y=0.016;g.add(ring);
    const ringTop=new THREE.Mesh(new THREE.RingGeometry(0.0235,0.0275,40),MAT.chrome);ringTop.rotation.x=-Math.PI/2;ringTop.position.y=0.019;g.add(ringTop);
    const capMat=new THREE.MeshPhysicalMaterial({color:0xffffff,map:capTex,emissive:0xb8e020,emissiveMap:capTex,emissiveIntensity:0.4,roughness:0.6,clearcoat:0.3});
    const cap=new THREE.Mesh(new THREE.SphereGeometry(0.0285,40,20,0,TAU,0,Math.PI/2),capMat);cap.scale.y=0.62;cap.position.y=0.031;g.add(cap);
    const sideMat=new THREE.MeshPhysicalMaterial({color:0xd2ee2e,roughness:0.5,emissive:0xb8e020,emissiveIntensity:0.2});
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(0.0287,0.0287,0.004,40),sideMat);rim.position.y=0.031;g.add(rim);
    const skirt=new THREE.Mesh(new THREE.CylinderGeometry(0.031,0.036,0.005,40,1,true),MAT.lime);skirt.position.y=0.0045;g.add(skirt);
    const light=new THREE.PointLight(0xd8ff60,0.0,0.16,2);light.position.y=0.05;g.add(light);
    shadowAll(g);cap.castShadow=true;
    VIS.bumpers.push({g,ring,ringTop,cap,capMat,sideMat,light,t:0});
  }
  progress(0.7);await yield_();

  // ---------- flippers (two at the baseline, the volley racket high on the right) ----------
  for(const f of W.flippers){
    const shp=new THREE.Shape();const r0=f.r0-0.0012,r1=f.r1-0.0012,len=f.len;
    const a=Math.asin((r0-r1)/len);
    shp.absarc(0,0,r0,Math.PI/2-a,Math.PI*1.5+a,false);shp.absarc(len,0,r1,-Math.PI/2+a,Math.PI/2-a,false);shp.closePath();
    const bat=new THREE.Mesh(extrudeShape(shp,0.016,0.0015,0.003,32),MAT.white);
    const rshp=new THREE.Shape();rshp.absarc(0,0,f.r0,Math.PI/2-a,Math.PI*1.5+a,false);rshp.absarc(len,0,f.r1,-Math.PI/2+a,Math.PI/2-a,false);rshp.closePath();
    const rub=new THREE.Mesh(extrudeShape(rshp,0.0075,0.0012,0.0075,32),f.upper?MAT.red:MAT.rubberLime);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.0065,0.0065,0.004,24),MAT.chrome);cap.position.y=0.023;
    const logo=new THREE.Mesh(new THREE.CircleGeometry(0.004,16),MAT.lime);logo.rotation.x=-Math.PI/2;logo.position.set(len*0.62,0.0212,0);
    const g=new THREE.Group();g.add(bat,rub,cap,logo);g.position.copy(P3(f.px,f.py));T.add(g);shadowAll(g);
    VIS.flippers.push({g,f});
  }

  // ---------- A-C-E drop targets ----------
  for(const [i,d] of L.drops.entries()){
    const face=ctex(paintTargetFace(i));
    const m=new THREE.Mesh(new THREE.BoxGeometry(0.027,0.03,0.006),[MAT.white,MAT.white,MAT.white,MAT.white,new THREE.MeshPhysicalMaterial({map:face,roughness:0.3,clearcoat:0.8}),MAT.white]);
    m.position.copy(P3(d.x,d.y+0.001,0.015));T.add(m);shadowAll(m);
    VIS.drops.push({m,d,pos:0});
  }

  // ---------- top lane rollovers ----------
  for(const x of L.topLanes){const w=new THREE.Mesh(new THREE.TorusGeometry(0.009,0.0011,8,20,Math.PI),MAT.chrome);w.position.copy(P3(x,0.935,0.0));w.rotation.y=Math.PI/2;T.add(w);VIS.lanes.push({w,t:0})}

  // ---------- umpire's chair over the scoop ----------
  {const g=new THREE.Group();g.position.copy(P3(L.scoop.x,L.scoop.y));T.add(g);
   const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.0165,0.0165,0.03,32,1,true),MAT.darkMetal.clone());cup.position.y=-0.015;cup.material.side=THREE.DoubleSide;g.add(cup);
   const bot=new THREE.Mesh(new THREE.CircleGeometry(0.0165,32),MAT.hole);bot.rotation.x=-Math.PI/2;bot.position.y=-0.029;g.add(bot);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(0.0172,0.0012,8,32),MAT.gold);rim.rotation.x=Math.PI/2;rim.position.y=0.0005;g.add(rim);
   shadowAll(g);VIS.scoop=g;
   // padded backstop
   const hd=new THREE.Mesh(stripGeo(L.hood,0.006,0.026),MAT.pad.clone());hd.material.side=THREE.DoubleSide;T.add(hd);shadowAll(hd);
   T.add(new THREE.Mesh(polyTube(L.hood,0.027,0.0032),MAT.gold));
   // the chair: four legs up to a seat above the backstop, with a small umpire
   const ch=new THREE.Group();ch.position.copy(P3(L.scoop.x+0.012,L.scoop.y+0.026,0));T.add(ch);
   const SH2=0.074;for(const [lx,lz] of [[-0.016,-0.013],[0.016,-0.013],[-0.016,0.013],[0.016,0.013]]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.0013,0.0013,SH2,6),MAT.white);leg.position.set(lx*1.25,SH2/2,lz*1.25);leg.rotation.z=lx>0?0.08:-0.08;ch.add(leg)}
   for(let k=1;k<4;k++){const rung=new THREE.Mesh(new THREE.CylinderGeometry(0.001,0.001,0.036,6),MAT.white);rung.rotation.z=Math.PI/2;rung.position.set(0,SH2*k/4.4,0.016);ch.add(rung)}
   const seat=new THREE.Mesh(new THREE.BoxGeometry(0.034,0.003,0.028),MAT.green);seat.position.y=SH2;ch.add(seat);
   const backr=new THREE.Mesh(new THREE.BoxGeometry(0.034,0.02,0.003),MAT.green);backr.position.set(0,SH2+0.011,-0.0125);ch.add(backr);
   const um=new THREE.Group();um.position.y=SH2+0.0015;ch.add(um);
   const bodyU=new THREE.Mesh(new THREE.CapsuleGeometry(0.007,0.008,6,12),MAT.white);bodyU.position.y=0.011;um.add(bodyU);
   const headU=new THREE.Mesh(new THREE.SphereGeometry(0.0062,16,12),new THREE.MeshStandardMaterial({color:0xe8c8a0,roughness:0.7}));headU.position.y=0.027;um.add(headU);
   const hat=new THREE.Mesh(new THREE.CylinderGeometry(0.0085,0.0085,0.0012,16),MAT.lime);hat.position.y=0.0325;um.add(hat);const hat2=new THREE.Mesh(new THREE.CylinderGeometry(0.0052,0.0058,0.005,16),MAT.lime);hat2.position.y=0.035;um.add(hat2);
   const armU=new THREE.Group();armU.position.set(0.008,0.019,0);um.add(armU);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.0022,0.012,4,8),MAT.white);arm.position.y=0.008;armU.add(arm);armU.rotation.z=-2.4;
   shadowAll(ch);VIS.umpire={um,armU,t:0}}

  // ---------- the net ----------
  {const x0=XL+0.004,x1=LANE_X-0.006,NB=0.036,NH=0.026;const tex=ctex(paintNet(),true,true);tex.repeat.set(3,1);
   const net=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,NH,40,1),new THREE.MeshStandardMaterial({map:tex,transparent:true,alphaTest:0.25,side:THREE.DoubleSide,roughness:0.9}));
   // a real net sags a little in the middle
   {const p=net.geometry.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/((x1-x0)/2);p.setY(i,p.getY(i)-0.004*(1-u*u))}net.geometry.computeVertexNormals()}
   net.position.copy(P3((x0+x1)/2,NET_Y+0.004,NB+NH/2));T.add(net);net.castShadow=false;VIS.net=net;
   for(const x of [x0,x1]){const post=new THREE.Mesh(new THREE.CylinderGeometry(0.003,0.003,NB+NH+0.004,12),MAT.white);post.position.copy(P3(x,NET_Y+0.004,(NB+NH+0.004)/2));T.add(post);post.castShadow=true;
     const knob=new THREE.Mesh(new THREE.SphereGeometry(0.0042,12,8),MAT.lime);knob.position.copy(P3(x,NET_Y+0.004,NB+NH+0.005));T.add(knob)}}

  // ---------- wire ramp: the lob ----------
  {const pts=RAMP.pts,N=pts.length-1;const frames=[];
    for(let i=0;i<=N;i++){const p=pts[i],q=pts[Math.min(N,i+1)],o=pts[Math.max(0,i-1)];let tx=q.x-o.x,ty=q.y-o.y;const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;frames.push({x:p.x,y:p.y,h:p.z,nx:-ty,ny:tx})}
    const rail=(lat,dh,from,to)=>{const arr=[];for(let i=from;i<=to;i+=4){const f=frames[i];arr.push(P3(f.x+f.nx*lat,f.y+f.ny*lat,f.h+BALL_R+dh))}return arr};
    const start=Math.round(N*0.12),end=N-Math.round(N*0.03);
    for(const [lat,dh] of [[-0.0085,-0.0105],[0.0085,-0.0105],[-0.0165,0.001],[0.0165,0.001]]){
      const m=new THREE.Mesh(tubeAlong(rail(lat,dh,start,end),0.00135,320),MAT.chrome);T.add(m);m.castShadow=true}
    for(let i=start;i<=end;i+=14){const f=frames[i];const hoop=new THREE.Mesh(new THREE.TorusGeometry(0.017,0.0011,6,20,Math.PI),MAT.chrome);
      hoop.position.copy(P3(f.x,f.y,f.h+BALL_R-0.0005));hoop.rotation.order='YXZ';hoop.rotation.y=Math.atan2(f.ny,f.nx)+Math.PI;hoop.rotation.x=Math.PI;T.add(hoop);hoop.castShadow=true;
      if(i%28===0&&f.h>0.02){const post=new THREE.Mesh(new THREE.CylinderGeometry(0.0018,0.0018,f.h+0.004,8),MAT.chrome);post.position.copy(P3(f.x,f.y,(f.h+0.004)/2));T.add(post);post.castShadow=true}}
    // clear plastic entry chute (sweep a U profile)
    const prof=[];for(let k=0;k<=12;k++){const a=Math.PI*k/12;prof.push([Math.cos(a)*0.019,-Math.sin(a)*0.012+0.004])}
    const pos=[],idx=[];const n1=start+6;
    for(let i=0;i<=n1;i++){const f=frames[i];for(const [lx,lh] of prof){const v=P3(f.x+f.nx*lx,f.y+f.ny*lx,f.h+BALL_R+lh-0.0045);pos.push(v.x,v.y,v.z)}}
    const pn=prof.length;for(let i=0;i<n1;i++)for(let k=0;k<pn-1;k++){const a=i*pn+k;idx.push(a,a+pn,a+1,a+1,a+pn,a+pn+1)}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));cg.setIndex(idx);cg.computeVertexNormals();
    T.add(new THREE.Mesh(cg,MAT.clear));
    // sign over the entrance
    const sc=mkCanvas(512,160),sg=sc.getContext('2d');sg.fillStyle='#0c3a26';sg.fillRect(0,0,512,160);sg.strokeStyle='#ffffff';sg.lineWidth=10;sg.strokeRect(7,7,498,146);
    sg.fillStyle='#e6ff5a';sg.font=`800 112px ${FONT}`;sg.textAlign='center';sg.textBaseline='middle';sg.fillText('LOB',256,88);
    const st=ctex(sc);const sign=new THREE.Mesh(new THREE.PlaneGeometry(0.062,0.0194),new THREE.MeshStandardMaterial({map:st,roughness:0.4,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0.25}));
    sign.position.copy(P3(L.rampX,0.652,0.078));sign.rotation.x=-0.35;T.add(sign);
    for(const sx of [L.rampX-0.033,L.rampX+0.033]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.0018,0.0018,0.076,8),MAT.chrome);p.position.copy(P3(sx,0.652,0.038));T.add(p)}
  }
  progress(0.74);await yield_();

  // ---------- apron ----------
  {const pts=[[XL,0.20],[CX-0.13,0.07],[CX-0.112,0.034],[mirror(CX-0.112),0.034],[mirror(CX-0.13),0.07],[LANE_X+0.004,0.20],[LANE_X+0.004,Y_MIN],[XL,Y_MIN]];
   const g=extrudeShape(shapeFrom(pts),0.008,0.0015,0);planarUV(g,XL,Y_MIN,LANE_X-XL,0.28);
   const ap=new THREE.Mesh(g,[new THREE.MeshPhysicalMaterial({map:ctex(paintApron()),roughness:0.4,clearcoat:0.9,clearcoatRoughness:0.15}),MAT.gold]);T.add(ap);ap.receiveShadow=true;ap.castShadow=true;
   const dp=new THREE.Mesh(new THREE.BoxGeometry(0.21,0.04,0.04),MAT.hole);dp.position.copy(P3(CX,0.048,-0.021));T.add(dp)}

  // ---------- serve lane plunger tip ----------
  {const tip=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,0.012,20),MAT.rubber);c.rotation.x=Math.PI/2;tip.add(c);
   const rod=new THREE.Mesh(new THREE.CylinderGeometry(0.0028,0.0028,0.1,10),MAT.chrome);rod.rotation.x=Math.PI/2;rod.position.z=0.056;tip.add(rod);
   const spr=[];for(let i=0;i<=80;i++){const a=i*0.9;spr.push(new THREE.Vector3(Math.cos(a)*0.0052,Math.sin(a)*0.0052,i/80*0.05))}
   const spring=new THREE.Mesh(tubeAlong(spr,0.0007,240),MAT.steel);spring.position.z=0.008;tip.add(spring);VIS.spring=spring;
   tip.position.copy(P3(LANE_X+0.0185,0.062,0.011));T.add(tip);shadowAll(tip);VIS.plungerTip=tip}

  // ---------- inserts ----------
  const glow=glowTex(128);
  for(const d of INSERTS){
    const tex=ctex(insertCanvas(d));const col=new THREE.Color(d.color);
    const m=new THREE.MeshStandardMaterial({map:tex,color:new THREE.Color(0.25,0.25,0.25),emissive:col,emissiveMap:tex,emissiveIntensity:0,normalMap:lensNormal(),roughness:0.12,metalness:0,transparent:true,opacity:0.92});
    const geo=new THREE.ShapeGeometry(insertShape(d),24);geo.rotateX(-Math.PI/2);
    geo.computeBoundingBox();const bb=geo.boundingBox,uv=geo.attributes.uv,p=geo.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-bb.min.x)/(bb.max.x-bb.min.x),1-(p.getZ(i)-bb.min.z)/(bb.max.z-bb.min.z));
    const mesh=new THREE.Mesh(geo,m);mesh.position.copy(P3(d.x,d.y,0.0006));mesh.rotation.y=d.ang;mesh.receiveShadow=true;T.add(mesh);
    const sz=(d.r||Math.max(d.w,d.h)/2)*4.2;
    const halo=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({map:glow,color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
    halo.rotation.x=-Math.PI/2;halo.position.copy(P3(d.x,d.y,0.0012));T.add(halo);
    VIS.inserts[d.id]={m,halo,v:0,target:0,blink:0,d};
  }
  progress(0.78);await yield_();
  return T;
}

// ---------- static batching: merge non-animated meshes that share a material ----------
function mergeStatic(group,dynamic){
  group.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(group.matrixWorld).invert();
  const buckets=new Map(),remove=[];
  group.traverse(o=>{
    if(!o.isMesh)return;let p=o;while(p&&p!==group){if(dynamic.has(p))return;p=p.parent}
    if(Array.isArray(o.material)||o.material.transparent||o.material.isShaderMaterial)return;
    const det=o.matrixWorld.determinant();if(det<0)return;
    let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
    if(!g.attributes.normal)g.computeVertexNormals();
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    g.clearGroups();g.morphAttributes={};
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    const key=o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow;
    if(!buckets.has(key))buckets.set(key,{mat:o.material,cs:o.castShadow,rs:o.receiveShadow,geos:[]});
    buckets.get(key).geos.push(g);remove.push(o);
  });
  let n=0;for(const b of buckets.values()){const mg=mergeGeometries(b.geos,false);if(!mg)continue;const m=new THREE.Mesh(mg,b.mat);m.castShadow=b.cs;m.receiveShadow=b.rs;group.add(m);n++}
  for(const o of remove)o.parent.remove(o);
  return {merged:remove.length,into:n};
}
