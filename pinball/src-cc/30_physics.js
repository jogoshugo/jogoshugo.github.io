// ===================== PHYSICS + TABLE LAYOUT (Centre Court) =====================
// Units: metres. x across the table (left -), y up the table (drain = 0), h height above playfield.
const BALL_R=0.0135, CX=-0.018, XL=-0.28, XR=0.28, LANE_X=0.243, ARC_CY=0.80, ARC_R=0.28;
const Y_MIN=-0.08, Y_MAX=1.17;              // playfield sheet extents
const TILT=6.5*Math.PI/180;
const SLOPE_G=1.55;                          // along-table acceleration (rolling, slightly lively)
const VERT_G=9.81*Math.cos(TILT)*5/7;        // for ramp height energy
const MAXV=6.2;
const SUB=1/1200;

const W={segs:[],circles:[],flippers:[],sensors:[],balls:[],events:[],time:0};
const ev=(type,a,b,c)=>W.events.push({type,a,b,c});

function addSeg(ax,ay,bx,by,o={}){
  const s={ax,ay,bx,by,dx:bx-ax,dy:by-ay,r:o.r??0.003,e:o.e??0.42,fr:o.fr??0.04,kind:o.kind||'wall',active:true,oneWay:!!o.oneWay,tag:o.tag,kick:o.kick||0,mat:o.mat||'metal',vis:o.vis!==false};
  s.len2=s.dx*s.dx+s.dy*s.dy||1e-9;const L=Math.sqrt(s.len2);s.nx=-s.dy/L;s.ny=s.dx/L;if(o.flipN){s.nx*=-1;s.ny*=-1}
  W.segs.push(s);return s;
}
function addPoly(pts,o){const r=[];for(let i=0;i<pts.length-1;i++)r.push(addSeg(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],o));return r}
function addCircle(x,y,r,o={}){const c={x,y,r,e:o.e??0.5,kind:o.kind||'post',kick:o.kick||0,tag:o.tag,active:true,mat:o.mat||'rubber'};W.circles.push(c);return c}
function addSensor(o){o.inside=new Set();W.sensors.push(o);return o}
const mirror=x=>2*CX-x;

// volley racket (upper flipper) and the cross-court target bank it aims at
const UPF={x:0.226,y:0.690,len:0.066,rest:Math.PI+1.05,up:Math.PI+0.05};
const SERVE_GATE_A=112;
const UPBANK=[[-0.211,0.735],[-0.181,0.855]];
// ---------- the table: Centre Court ----------
// The court runs up the table: your baseline at the flippers, the net across the middle (y = NET_Y),
// the opponent's half above it and the opponent on the stand beyond the top arc.
const NET_Y=0.605;
const L={}; // named layout info for the visual builder
(function buildLayout(){
  // outer cabinet walls and top arc
  L.outerLeft=addSeg(XL,0.20,XL,ARC_CY,{r:0.004,e:0.38,mat:'cab'});
  L.outerRight=addSeg(XR,0.0,XR,ARC_CY,{r:0.004,e:0.38,mat:'cab'});
  const arc=[];for(let i=0;i<=48;i++){const a=Math.PI*i/48;arc.push([ARC_R*Math.cos(a),ARC_CY+ARC_R*Math.sin(a)])}
  L.arc=arc;addPoly(arc,{r:0.003,e:0.35,mat:'steel'});
  // shooter lane (the serve)
  L.laneWall=addSeg(LANE_X,0.0,LANE_X,0.79,{r:0.004,e:0.35,mat:'lane'});
  L.gate=addSeg(LANE_X+0.001,0.792,XR-0.001,0.826,{r:0.002,e:0.2,oneWay:true,mat:'gate'});
  L.plunger=addSeg(LANE_X+0.004,0.062,XR-0.004,0.062,{r:0.004,e:0.05,mat:'none',vis:false});
  // service gate on the top arc: stops the serve (travelling right-to-left) above the top lanes; a backhand coming the other way passes
  {const a=SERVE_GATE_A*Math.PI/180;L.serveGate=addSeg(ARC_R*Math.cos(a),ARC_CY+ARC_R*Math.sin(a),(ARC_R-0.046)*Math.cos(a),ARC_CY+(ARC_R-0.046)*Math.sin(a),{r:0.002,e:0.12,oneWay:true,mat:'gate'})}
  // bottom funnels (under the apron edges)
  L.funnelL=[[XL,0.20],[CX-0.13,0.07]];L.funnelR=[[LANE_X,0.20],[mirror(CX-0.13),0.07]];
  addPoly(L.funnelL,{r:0.004,e:0.3,mat:'none'});addPoly(L.funnelR,{r:0.004,e:0.3,mat:'none'});
  // inlane guides
  const gl=[[CX-0.222,0.335],[CX-0.222,0.226],[CX-0.101,0.1765]];
  const OUT_DX=0.0020,DEF_DX=0.024; // right outlane: guide post moved outwards and a rail on the lane wall that steers balls to the inlane
  L.guideL=gl;L.guideR=gl.map((p,i)=>[mirror(p[0])+(i<2?OUT_DX:0),p[1]]);
  L.outDeflect=[[LANE_X-0.004,0.470],[LANE_X-0.004-DEF_DX,0.392]];if(DEF_DX>0)addPoly(L.outDeflect,{r:0.003,e:0.3,mat:'rail'});
  addPoly(gl,{r:0.0025,e:0.35,mat:'rail'});addPoly(L.guideR,{r:0.0025,e:0.35,mat:'rail'});
  addCircle(CX-0.222,0.335,0.0045,{e:0.08});addCircle(mirror(CX-0.222)+OUT_DX,0.335,0.0045,{e:0.2});
  // slingshots: A top, B bottom-outer, C bottom-inner ; kicking face A->C
  const sl={A:[CX-0.180,0.352],B:[CX-0.180,0.252],C:[CX-0.118,0.222]};
  const sr={A:[mirror(sl.A[0]),sl.A[1]],B:[mirror(sl.B[0]),sl.B[1]],C:[mirror(sl.C[0]),sl.C[1]]};
  L.slings=[sl,sr];
  const postR=0.0065;
  for(const [i,s] of [sl,sr].entries()){
    const side=i===0?'L':'R';
    {const k=addSeg(s.A[0],s.A[1],s.C[0],s.C[1],{r:postR,e:0.6,kind:'sling',kick:1.55,tag:side,mat:'none'});
     const sg=Math.sign(CX-(s.A[0]+s.C[0])/2)*Math.sign(k.nx)||1;k.knx=k.nx*sg;k.kny=k.ny*sg}
    addSeg(s.A[0],s.A[1],s.B[0],s.B[1],{r:postR,e:0.55,mat:'none'});
    addSeg(s.B[0],s.B[1],s.C[0],s.C[1],{r:postR,e:0.55,mat:'none'});
  }
  // ---- left tramline: the backhand down the line. A wide mouth (the right flipper's natural shot) narrows into the lane ----
  L.lineWall=[[-0.125,0.520],[CX-0.200,0.660]];
  addPoly(L.lineWall,{r:0.0035,e:0.3,mat:'wood'});
  // one-way return gate: balls coming back down the tramline are fed to the left inlane; upward shots pass
  L.orbitGate=addSeg(XL+0.002,0.468,-0.231,0.405,{r:0.0018,e:0.25,oneWay:true,mat:'gate'});
  L.inRail=[[CX-0.180,0.352],[CX-0.180,0.445]];addPoly(L.inRail,{r:0.0025,e:0.04,mat:'rail'});addCircle(CX-0.180,0.445,0.0045,{e:0.4,mat:'pin'});   // keeps a returning ball over the inlane
  // topspin spinner across the tramline
  L.spinner={x:(XL+CX-0.196)/2,y:0.760,w:CX-0.196-XL-0.008};
  addSensor({rect:[XL+0.002,0.754,CX-0.200,0.766],on:b=>ev('spinner',b,Math.abs(b.vy))});
  // ---- lob ramp entrance in the middle of the net, with a flared mouth: an early flip from the left flipper ----
  L.rampX=-0.071;
  L.rampL=[[-0.114,0.520],[-0.094,0.572],[-0.094,0.640]];L.rampR=[[-0.030,0.520],[-0.048,0.572],[-0.048,0.640]];
  addPoly(L.rampL,{r:0.003,e:0.2,mat:'plastic'});addPoly(L.rampR,{r:0.003,e:0.2,mat:'plastic'});
  L.rampBack=addSeg(-0.094,0.643,-0.048,0.643,{r:0.003,e:0.25,mat:'none',oneWay:true,flipN:true}); // stops weak shots from below only
  addSeg(-0.125,0.520,-0.114,0.520,{r:0.0035,e:0.4,mat:'none'});      // closes the block between the tramline mouth and the ramp
  // ---- A-C-E drop targets in the net, right of centre ----
  L.drops=[0.004,0.040,0.076].map((x,i)=>{const s=addSeg(x-0.0135,NET_Y-0.005,x+0.0135,NET_Y-0.005,{r:0.004,e:0.25,kind:'drop',tag:i,mat:'none'});s.x=x;s.y=NET_Y-0.005;s.down=0;return s});
  addCircle(0.102,NET_Y-0.005,0.005,{e:0.5,mat:'pin'});
  // ---- umpire's chair (scoop) at the right end of the net: the left flipper's natural shot. A padded backstop stops fast balls ----
  L.scoop={x:0.146,y:0.560,ang:238,v:1.25,r:0.024,hoodR:0.033,hoodA0:-10,hoodA1:155};
  {const h=[];for(let i=0;i<=12;i++){const a=(L.scoop.hoodA0+(L.scoop.hoodA1-L.scoop.hoodA0)*i/12)*Math.PI/180;h.push([L.scoop.x+Math.cos(a)*L.scoop.hoodR,L.scoop.y+Math.sin(a)*L.scoop.hoodR])}
   L.hood=h;addPoly(h,{r:0.0025,e:0.08,fr:0.3,mat:'rubber'})}
  // one-way roofs behind the net: a ball dropping from above rolls off, left into the tramline or right over the chair
  L.roofL=[[0.045,0.725],[CX-0.196,0.672]];L.roofR=[[0.045,0.725],[0.176,0.582]];
  addSeg(L.roofL[1][0],L.roofL[1][1],L.roofL[0][0],L.roofL[0][1],{r:0.002,e:0.3,oneWay:true,mat:'none'});
  addSeg(L.roofR[0][0],L.roofR[0][1],L.roofR[1][0],L.roofR[1][1],{r:0.002,e:0.3,oneWay:true,mat:'none'});
  // ---- right alley: balls from the top come down here onto the volley racket (upper flipper) ----
  L.rightGuide=[[0.186,0.765],[0.198,0.840]];
  addPoly(L.rightGuide,{r:0.0035,e:0.4,mat:'rail'});addCircle(0.186,0.765,0.006,{e:0.6});
  // a short rail above the racket's pivot so a slow ball rolls onto the racket instead of sitting on the pivot
  L.upDeflect=[[LANE_X-0.005,0.778],[0.230,0.702]];addPoly(L.upDeflect,{r:0.003,e:0.3,mat:'rail'});
  // ---- top lanes (S-E-T) ----
  L.topGuides=[-0.09,-0.03,0.03,0.09].map(x=>{addSeg(x,0.905,x,0.965,{r:0.003,e:0.4,mat:'rail'});addCircle(x,0.905,0.0045,{e:0.5,mat:'pin'});return x});
  L.topLanes=[-0.06,0,0.06];
  // ---- volley bumpers across the opponent's half ----
  L.bumpers=[[-0.045,0.845],[0.045,0.800],[0.118,0.845]].map(([x,y],i)=>addCircle(x,y,0.026,{e:0.5,kind:'bumper',kick:1.35,tag:i,mat:'none'}));
  // ---- cross-court targets: a three-target bank high on the left, facing the volley racket ----
  {const F0=UPBANK[0],F1=UPBANK[1];const dx=F1[0]-F0[0],dy=F1[1]-F0[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,nx=uy,ny=-ux;
   L.island=[[CX-0.196,F0[1]-0.012],F0,F1,[F1[0]-0.012,F1[1]+0.022],[CX-0.196,F1[1]+0.030]];
   for(let k=0;k<L.island.length;k++){const a=L.island[k],b=L.island[(k+1)%L.island.length];addSeg(a[0],a[1],b[0],b[1],{r:0.003,e:0.4,mat:'none'})}
   addCircle(F0[0],F0[1],0.005,{e:0.45,kind:'standup',tag:0});addCircle(F1[0],F1[1],0.005,{e:0.45,kind:'standup',tag:2});
   L.standups=[0.18,0.5,0.82].map((t,i)=>{const cx=F0[0]+dx*t+nx*0.004,cy=F0[1]+dy*t+ny*0.004,hw=0.0185;
     const sg=addSeg(cx-ux*hw,cy-uy*hw,cx+ux*hw,cy+uy*hw,{r:0.004,e:0.3,kind:'standup',tag:i,mat:'none'});sg.cx=cx;sg.cy=cy;sg.nx=nx;sg.ny=ny;sg.ang=Math.atan2(uy,ux);return sg});
  }
  // ---- flippers: two at the baseline and the volley racket high on the right ----
  L.flL=makeFlipper(CX-0.098,0.162,-1);L.flR=makeFlipper(mirror(CX-0.098),0.162,1);
  L.flU=makeFlipper(UPF.x,UPF.y,1,{len:UPF.len,rest:UPF.rest,up:UPF.up,r0:0.0105,r1:0.0052,upper:true});
  // ---- sensors ----
  L.topLanes.forEach((x,i)=>addSensor({rect:[x-0.02,0.915,x+0.02,0.955],on:b=>ev('lane',i,b)}));
  addSensor({rect:[CX-0.262,0.62,CX-0.205,0.68],on:b=>{ if(b.vy>0.2) ev('orbit',b); }});
  addSensor({rect:[CX-0.262,0.25,CX-0.232,0.30],on:b=>ev('outlane',0,b)});
  addSensor({rect:[mirror(CX-0.232),0.25,mirror(CX-0.262),0.30],on:b=>ev('outlane',1,b)});
  addSensor({rect:[CX-0.222,0.25,CX-0.192,0.30],on:b=>ev('inlane',0,b)});
  addSensor({rect:[mirror(CX-0.192),0.25,mirror(CX-0.222),0.30],on:b=>ev('inlane',1,b)});
  addSensor({rect:[-0.090,0.600,-0.052,0.640],on:b=>rampEntry(b)});
  addSensor({rect:[0.190,0.72,LANE_X-0.006,0.76],on:b=>{ if(b.vy<0) ev('alley',b); }});
  addSensor({rect:[LANE_X+0.004,0.10,XR,0.70],on:b=>{},off:b=>{ if(b.vy>0&&b.y>0.6) ev('launched',b); }});
})();

function makeFlipper(px,py,side,o={}){
  const f={px,py,side,len:o.len??0.083,r0:o.r0??0.0118,r1:o.r1??0.0058,rest:o.rest??(side<0?-0.52:Math.PI+0.52),up:o.up??(side<0?0.47:Math.PI-0.47),pressed:false,omega:0,enabled:true,upper:!!o.upper};
  f.ang=f.rest;W.flippers.push(f);return f;
}

// ---------- ramp path (x,y,h) ----------
const RAMP_PTS=[[-0.071,0.625,0.000],[-0.073,0.700,0.012],[-0.105,0.800,0.028],[-0.128,0.900,0.042],[-0.095,0.985,0.051],[0.000,1.030,0.053],[0.122,0.997,0.052],[0.186,0.925,0.049],[0.219,0.820,0.043],[0.223,0.690,0.035],[0.215,0.560,0.024],[0.204,0.470,0.014],[0.194,0.400,0.006],[mirror(CX-0.203),0.345,0.000]];
const RAMP=(function(){
  const c=new THREE.CatmullRomCurve3(RAMP_PTS.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'centripetal');
  const N=400,pts=c.getSpacedPoints(N),s=[0];for(let i=1;i<=N;i++)s.push(s[i-1]+pts[i].distanceTo(pts[i-1]));
  return {curve:c,pts,s,len:s[N],N};
})();
function rampAt(dist){const r=RAMP;const t=clamp(dist/r.len,0,1)*r.N;const i=Math.min(Math.floor(t),r.N-1),f=t-i;return r.pts[i].clone().lerp(r.pts[i+1],f)}
function rampEntry(b){
  if(b.state!=='play')return;
  if(b.vy>0.85){b.state='ramp';b.rs=0.0;b.rv=Math.hypot(b.vx,b.vy)*0.92;b.rE=0.5*b.rv*b.rv;b.rdir=1;ev('rampStart',b)}
  else{b.vy=-Math.abs(b.vy)*0.4}
}
function stepRamp(b,dt){
  // energy along path: 0.5v^2 + SLOPE_G*y + VERT_G*h = const (with small loss)
  const p0=RAMP.pts[0];
  const p=rampAt(b.rs);
  b.rE-=0.03*dt*b.rE; // rolling loss on the wire
  const pe=SLOPE_G*(p.y-p0.y)+VERT_G*p.z;
  const v2=2*(b.rE-pe);
  let v=v2>0?Math.sqrt(v2):0;
  if(v<0.05&&b.rdir>0){b.rdir=-1;ev('rampFail',b)}
  v=Math.max(v,b.rdir<0?0.3:0.05);
  b.rs+=v*dt*b.rdir;
  if(b.rdir<0&&b.rs<=0){ // rolled back out of the entrance
    b.state='play';b.x=L.rampX;b.y=0.600;b.vx=0;b.vy=-Math.max(0.3,v);b.h=0;return;
  }
  if(b.rs>=RAMP.len){const a=rampAt(RAMP.len-0.01),e=rampAt(RAMP.len);let dx=e.x-a.x,dy=e.y-a.y;const l=Math.hypot(dx,dy)||1;
    b.state='play';b.x=e.x;b.y=e.y;b.h=0;b.vx=dx/l*v;b.vy=dy/l*v;ev('rampDone',b);return;}
  const q=rampAt(b.rs);const pv=b.x,pw=b.y;b.x=q.x;b.y=q.y;b.h=q.z;b.vx=(b.x-pv)/dt;b.vy=(b.y-pw)/dt;
}

// ---------- balls ----------
let BALL_ID=0;
function newBall(x,y){const b={id:BALL_ID++,x,y,px:x,py:y,ph:0,vx:0,vy:0,h:0,onFlip:0,state:'play',inside:new Set(),q:new THREE.Quaternion(),still:0,scoopT:0,scoopCool:0};W.balls.push(b);return b}
const plunger={pull:0,pulling:false,tipY:0.062,fire:0,fireV:0,release:0};
function serveBall(){const b=newBall(LANE_X+0.0185,0.062+BALL_R+0.004);return b}

// ---------- collision primitives ----------
function colSeg(b,s){
  const t0=((b.x-s.ax)*s.dx+(b.y-s.ay)*s.dy)/s.len2;const t=t0<0?0:t0>1?1:t0;
  const px=s.ax+s.dx*t,py=s.ay+s.dy*t;let ex=b.x-px,ey=b.y-py;const d2=ex*ex+ey*ey,rr=BALL_R+s.r;
  if(d2>=rr*rr)return;
  if(s.oneWay&&((b.x-s.ax)*s.nx+(b.y-s.ay)*s.ny)<0)return;
  const d=Math.sqrt(d2)||1e-6,nx=ex/d,ny=ey/d;b.x=px+nx*rr;b.y=py+ny*rr;
  const vn=b.vx*nx+b.vy*ny;if(vn>=0)return;
  let e=-vn<0.06?0:s.e;
  let out=-vn*e;
  if(s.kind==='sling'&&-vn>0.12&&t0>0.08&&t0<0.92&&nx*s.knx+ny*s.kny>0.8){out=Math.max(out,s.kick);ev('sling',s.tag,b)}
  else if(s.kind==='sling'){if(-vn>0.18)ev('wall',b,-vn,'rubber')}
  else if(s.kind==='drop'){ev('drop',s.tag,b,-vn)}
  else if(s.kind==='standup'){if(-vn>0.03)ev('standup',s.tag,b,-vn)}
  else if(-vn>0.18)ev('wall',b,-vn,s.mat);
  const jn=-vn+out;b.vx+=jn*nx;b.vy+=jn*ny;
  coulomb(b,nx,ny,0,0,jn,s.fr);
}
// Coulomb friction: tangential change limited to mu x normal impulse (a resting ball gets ~none)
function coulomb(b,nx,ny,svx,svy,jn,mu){const tx=-ny,ty=nx,vt=(b.vx-svx)*tx+(b.vy-svy)*ty;const d=Math.sign(vt)*Math.min(Math.abs(vt),mu*jn);b.vx-=tx*d;b.vy-=ty*d}
function colCircle(b,c){
  const ex=b.x-c.x,ey=b.y-c.y,d2=ex*ex+ey*ey,rr=BALL_R+c.r;if(d2>=rr*rr)return;
  const d=Math.sqrt(d2)||1e-6,nx=ex/d,ny=ey/d;b.x=c.x+nx*rr;b.y=c.y+ny*rr;
  const vn=b.vx*nx+b.vy*ny;if(vn>=0)return;
  let out=-vn*(-vn<0.06?0:c.e);
  if(c.kind==='bumper'){out=Math.max(out+0.25,c.kick);ev('bumper',c.tag,b)}
  else if(c.kind==='standup'){if(-vn>0.03)ev('standup',c.tag,b,-vn)}
  else if(-vn>0.18)ev('wall',b,-vn,c.mat);
  const jn=-vn+out;b.vx+=jn*nx;b.vy+=jn*ny;coulomb(b,nx,ny,0,0,jn,0.06);
}
function colFlipper(b,f){
  const c=Math.cos(f.ang),s=Math.sin(f.ang),dx=c*f.len,dy=s*f.len;
  let t=((b.x-f.px)*dx+(b.y-f.py)*dy)/(f.len*f.len);t=t<0?0:t>1?1:t;
  const qx=f.px+dx*t,qy=f.py+dy*t,r=f.r0+(f.r1-f.r0)*t;
  const ex=b.x-qx,ey=b.y-qy,d2=ex*ex+ey*ey,rr=BALL_R+r;if(d2>=rr*rr)return;
  const d=Math.sqrt(d2)||1e-6,nx=ex/d,ny=ey/d;b.x=qx+nx*rr;b.y=qy+ny*rr;
  const ax=qx+nx*r-f.px,ay=qy+ny*r-f.py; // contact point rel. pivot
  const svx=-f.omega*ay,svy=f.omega*ax;
  const rvx=b.vx-svx,rvy=b.vy-svy,vn=rvx*nx+rvy*ny;if(vn>=0)return;
  const e=-vn>0.35?0.55:(-vn>0.08?0.2:0);
  const jn=-(1+e)*vn;b.vx+=jn*nx;b.vy+=jn*ny;
  coulomb(b,nx,ny,svx,svy,jn,0.18);
  b.onFlip=0.25;
  if(-vn>0.25)ev('flipHit',b,-vn);
}
function colBalls(a,b){
  const ex=b.x-a.x,ey=b.y-a.y,d2=ex*ex+ey*ey,rr=2*BALL_R;if(d2>=rr*rr||d2<1e-12)return;
  const d=Math.sqrt(d2),nx=ex/d,ny=ey/d,pen=(rr-d)/2;a.x-=nx*pen;a.y-=ny*pen;b.x+=nx*pen;b.y+=ny*pen;
  const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv>=0)return;
  const j=-(1+0.9)*rv/2;a.vx-=j*nx;a.vy-=j*ny;b.vx+=j*nx;b.vy+=j*ny;if(-rv>0.15)ev('clack',a,-rv);
}
function inSensor(b,s){if(s.rect){const r=s.rect;return b.x>r[0]&&b.x<r[2]&&b.y>r[1]&&b.y<r[3]}const dx=b.x-s.cx,dy=b.y-s.cy;return dx*dx+dy*dy<s.r*s.r}

// ---------- main step ----------
function physStep(dt){
  W.time+=dt;
  for(const f of W.flippers){
    const target=(f.pressed&&f.enabled)?f.up:f.rest,sp=(f.pressed&&f.enabled)?40:22,d=target-f.ang;
    const st=Math.sign(d)*Math.min(Math.abs(d),sp*dt);f.ang+=st;f.omega=st/dt;
  }
  // plunger
  const pl=L.plunger;
  if(plunger.pulling){plunger.pull=Math.min(1,plunger.pull+dt*1.1)}
  let tip=0.062-0.048*plunger.pull;
  if(plunger.fire>0){plunger.fire-=dt;tip=0.062;}
  plunger.tipY=tip;pl.ay=pl.by=tip;
  for(const b of W.balls){
    if(b.state==='ramp'){stepRamp(b,dt);continue}
    if(b.state==='scoop'){b.scoopT-=dt;const k=Math.min(1,dt*12);b.x+=(L.scoop.x-b.x)*k;b.y+=(L.scoop.y-b.y)*k;b.h+=(-0.009-b.h)*k;b.vx=b.vy=0;
      if(b.scoopT<=0){b.state='play';b.h=0;{const a0=L.scoop.ang*Math.PI/180;b.x=L.scoop.x+Math.cos(a0)*0.022;b.y=L.scoop.y+Math.sin(a0)*0.022}{const a=(L.scoop.ang+rr(-3,3))*Math.PI/180,v=L.scoop.v+rr(-0.06,0.06);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v}b.scoopCool=2.5;ev('scoopKick',b)}continue}
    if(b.state==='drain'){b.h-=dt*0.25;b.y-=dt*0.2;if(b.h<-0.03){b.state='gone';ev('drained',b)}continue}
    if(b.state!=='play')continue;
    b.vy-=SLOPE_G*dt;
    const sp=Math.hypot(b.vx,b.vy);if(sp>MAXV){b.vx*=MAXV/sp;b.vy*=MAXV/sp}
    const dmp=1-0.06*dt;b.vx*=dmp;b.vy*=dmp;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const s of W.segs){if(s.active)colSeg(b,s)}
    for(const c of W.circles){if(c.active)colCircle(b,c)}
    for(const f of W.flippers)colFlipper(b,f);
    // plunger launch: ball sitting on the tip when it springs back
    if(plunger.release>0&&b.x>LANE_X&&b.y<0.12){b.vy=plunger.release;b.y=Math.max(b.y,0.062+BALL_R+0.002);ev('launch',plunger.release)}
    // scoop capture
    {const dx=b.x-L.scoop.x,dy=b.y-L.scoop.y;if(dx*dx+dy*dy<L.scoop.r*L.scoop.r&&Math.hypot(b.vx,b.vy)<1.6&&b.scoopCool<=0){b.state='scoop';b.scoopT=1.4;ev('scoop',b)}}
    if(b.scoopCool>0)b.scoopCool-=dt;
    // drain
    if(b.y<0.058&&Math.abs(b.x-CX)<0.12&&b.x<LANE_X){b.state='drain';ev('drain',b)}
    if(b.y<-0.05||b.x<XL-0.02||b.x>XR+0.02||b.y>1.12){b.state='drain';ev('drain',b)}
    // sensors
    for(const s of W.sensors){const inn=inSensor(b,s);if(inn&&!s.inside.has(b.id)){s.inside.add(b.id);s.on&&s.on(b)}else if(!inn&&s.inside.has(b.id)){s.inside.delete(b.id);s.off&&s.off(b)}}
  }
  plunger.release=0;
  const bs=W.balls;for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++)if(bs[i].state==='play'&&bs[j].state==='play')colBalls(bs[i],bs[j]);
}
let ACC=0;
function physAdvance(dt){
  ACC+=dt;let n=0;
  while(ACC>=SUB&&n<120){for(const b of W.balls){b.px=b.x;b.py=b.y;b.ph=b.h}physStep(SUB);ACC-=SUB;n++}
  if(n>=120)ACC=0;
  W.alpha=ACC/SUB;
  // rolling orientation + stuck watchdog
  for(const b of W.balls){
    const sp=Math.hypot(b.vx,b.vy);
    if(sp>1e-4){const ax=new THREE.Vector3(-b.vy/sp,0,-b.vx/sp);// axis in table-local (x,h,-y)
      const ang=sp*dt/BALL_R;b.q.premultiply(new THREE.Quaternion().setFromAxisAngle(ax,ang))}
    if(b.onFlip>0)b.onFlip-=dt;
    if(b.state==='play'&&sp<0.02&&!(b.onFlip>0)&&!(b.x>LANE_X&&b.y<0.12)){b.still+=dt;if(b.still>5){b.vx+=rr(-0.4,0.4);b.vy+=0.6;b.still=0;ev('unstick',b)}}else b.still=0;
  }
  W.balls=W.balls.filter(b=>b.state!=='gone');
}
function plungerRelease(){
  if(plunger.pull>0.02){const v=1.25+3.6*plunger.pull;plunger.release=v;plunger.fire=0.06;ev('plungerFire',plunger.pull)}
  plunger.pulling=false;plunger.pullShown=plunger.pull;plunger.pull=0;
}
function nudge(dx,dy){for(const b of W.balls)if(b.state==='play'){b.vx+=dx;b.vy+=dy}}
