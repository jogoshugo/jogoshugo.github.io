// ===================== PROPS FOR THE FINISHERS =====================
// Built along +y from the grip; hold() turns them to point along the arm.
function grp(...ms){const g=new THREE.Group();for(const m of ms)g.add(m);return g}
function M_(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;return m}
const PROPS={
  sword:()=>grp(M_(new THREE.BoxGeometry(0.035,0.26,0.012),MAT.steel,0,0.17),M_(new THREE.BoxGeometry(0.09,0.02,0.03),MAT.brass,0,0.035),M_(new THREE.CylinderGeometry(0.014,0.014,0.06,8),MAT.wood,0,0)),
  scissors:(s=1)=>{const g=new THREE.Group();for(const k of [-1,1]){const b=new THREE.Group();b.add(M_(new THREE.BoxGeometry(0.03*s,0.32*s,0.01*s),MAT.steel,0,0.16*s),M_(new THREE.TorusGeometry(0.05*s,0.014*s,6,16),MAT.red,0,-0.05*s));b.rotation.z=k*0.35;b.userData.k=k;g.add(b)}g.userData.blades=g.children.slice();return g},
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
  tornado:()=>{const m=new THREE.MeshBasicMaterial({color:0xd8e8ff,transparent:true,opacity:0.45,side:THREE.DoubleSide,depthWrite:false});const g=new THREE.Group();for(let i=0;i<3;i++){const c=M_(new THREE.CylinderGeometry(0.45-i*0.08,0.06,1.6,24,6,true),m,0,0.8);c.rotation.y=i;g.add(c)}return g},
  coin:()=>M_(new THREE.CylinderGeometry(0.06,0.06,0.015,16),MAT.brass),
  fan:()=>{const g=new THREE.Group();const f=M_(new THREE.CircleGeometry(0.22,16,0,Math.PI),MAT.pink,0,0.04);f.material=MAT.pink.clone();f.material.side=THREE.DoubleSide;g.add(f,M_(new THREE.CylinderGeometry(0.012,0.012,0.1,6),MAT.wood,0,0));return g},
  trumpet:(M)=>grp(M_(new THREE.CylinderGeometry(0.015,0.015,0.36,8),M.trim,0,0.18),M_(new THREE.ConeGeometry(0.08,0.14,16,1,true),M.trim,0,0.38,0,Math.PI)),
  flag:()=>{const g=new THREE.Group();g.add(M_(new THREE.CylinderGeometry(0.012,0.012,0.7,6),MAT.ivory,0,0.35));const f=M_(new THREE.PlaneGeometry(0.25,0.16),MAT.red,0.125,0.6);f.material=MAT.red.clone();f.material.side=THREE.DoubleSide;g.add(f);return g},
  hole:()=>{const m=new THREE.Mesh(G('holeG',()=>new THREE.CircleGeometry(0.4,32).rotateX(-Math.PI/2)),MAT.hole);return m},
  hook:()=>{const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push(t<0.7?V3(0,t/0.7*3.2,0):V3(Math.sin((t-0.7)/0.3*Math.PI)*0.35,3.2+Math.sin((t-0.7)/0.3*Math.PI*0.5)*0.4-((t-0.7)/0.3)*0.1,0))}
    return M_(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,0.05,8),MAT.brass)},
  cape:(M)=>{const m=M_(new THREE.PlaneGeometry(0.5,0.4,8,4),MAT.red,0,-0.2);m.material=MAT.red.clone();m.material.side=THREE.DoubleSide;return m},
  scepter:(M)=>grp(M_(new THREE.CylinderGeometry(0.016,0.016,0.4,8),M.trim,0,0.18),M_(new THREE.SphereGeometry(0.045,12,8),M.accent,0,0.4)),
  splat:()=>{const m=M_(new THREE.SphereGeometry(0.11,14,10,0,TAU,0,Math.PI*0.5),MAT.cream);m.scale.set(1,0.5,1);return m},
};
function hold(P,obj,side='R',rx=Math.PI){obj.rotation.x=rx;(side==='R'?P.handR:P.handL).add(obj);P.props.push(obj);obj.traverse(m=>{if(m.isMesh)m.castShadow=true});return obj}
function fwd(P){const y=P.root.rotation.y;return V3(Math.sin(y),0,Math.cos(y))}
function ahead(P,d,y=0){return P.root.position.clone().addScaledVector(fwd(P),d).add(V3(0,y,0))}
