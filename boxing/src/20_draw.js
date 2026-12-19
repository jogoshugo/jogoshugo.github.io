// ===================== DRAWING: boxers, people, faces =====================
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function shade(hex,k){let n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;
  if(k<0){r*=1+k;g*=1+k;b*=1+k}else{r+=(255-r)*k;g+=(255-g)*k;b+=(255-b)*k}
  return'#'+[r,g,b].map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')}
// two-bone arm/leg: returns the elbow/knee point. bend = +1 or -1 picks the side
function ik(sx,sy,tx,ty,a,b,bend){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);const mx=a+b-0.01;if(d>mx){dx*=mx/d;dy*=mx/d;d=mx}
  d=Math.max(d,Math.abs(a-b)+0.01);const ang=Math.atan2(dy,dx),cosA=(a*a+d*d-b*b)/(2*a*d),A=Math.acos(clamp(cosA,-1,1));
  return{x:sx+Math.cos(ang+bend*A)*a,y:sy+Math.sin(ang+bend*A)*a,tx:sx+dx,ty:sy+dy}}
function limb(c,x1,y1,x2,y2,x3,y3,w1,w2,col){c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
  c.lineWidth=w1;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.lineWidth=w2;c.beginPath();c.moveTo(x2,y2);c.lineTo(x3,y3);c.stroke()}

// ---------- poses ----------
// gloves are given relative to the shoulder line, facing right (+x = towards the opponent)
const POSE_BASE={lean:0,bob:0,crouch:0,headX:0,headY:0,f:{x:36,y:-20},r:{x:22,y:-30},fElb:1,rElb:1,step:0,eyes:'open',mouth:'set'};
function mkPose(o){return Object.assign({},POSE_BASE,o,{f:Object.assign({},POSE_BASE.f,o&&o.f),r:Object.assign({},POSE_BASE.r,o&&o.r)})}
const POSES={
  guard:mkPose({}),
  block:mkPose({f:{x:30,y:-30},r:{x:26,y:-40},crouch:6,lean:.06,headY:4,eyes:'squint'}),
  jab:mkPose({f:{x:98,y:-14},lean:.08,step:6,mouth:'grit'}),
  cross:mkPose({r:{x:104,y:-12},f:{x:22,y:-34},lean:.2,step:10,mouth:'grit'}),
  hook:mkPose({f:{x:66,y:-22},fElb:-1,lean:.14,step:4,mouth:'grit'}),
  upper:mkPose({r:{x:70,y:-52},f:{x:26,y:-32},lean:.05,crouch:14,mouth:'grit'}),
  body:mkPose({f:{x:88,y:42},r:{x:24,y:-34},lean:.24,crouch:24,step:8,mouth:'grit'}),
  special:mkPose({r:{x:112,y:-18},f:{x:16,y:-28},lean:.28,step:16,mouth:'yell'}),
  windJab:mkPose({f:{x:20,y:-18},lean:-.04}),
  windCross:mkPose({r:{x:-6,y:-22},lean:-.1,mouth:'grit'}),
  windHook:mkPose({f:{x:6,y:-30},fElb:-1,lean:-.08,mouth:'grit'}),
  windUpper:mkPose({r:{x:6,y:30},crouch:22,lean:.02,mouth:'grit'}),
  windBody:mkPose({f:{x:10,y:16},crouch:16,mouth:'grit'}),
  windSpecial:mkPose({r:{x:-22,y:-18},lean:-.16,crouch:8,mouth:'yell'}),
  dodge:mkPose({crouch:34,lean:.3,headX:6,f:{x:30,y:-10},r:{x:20,y:-18}}),
  slip:mkPose({lean:-.32,headX:-8,f:{x:26,y:-24},r:{x:12,y:-34}}),
  down:mkPose({f:{x:44,y:30},r:{x:20,y:46},eyes:'shut',mouth:'ouch'}),
  hit:mkPose({lean:-.26,headX:-10,headY:-2,f:{x:40,y:-6},r:{x:26,y:-10},eyes:'shut',mouth:'ouch'}),
  hitBody:mkPose({lean:.28,crouch:20,f:{x:30,y:6},r:{x:22,y:8},eyes:'shut',mouth:'ouch'}),
  tired:mkPose({lean:.12,crouch:10,f:{x:40,y:4},r:{x:28,y:-4},mouth:'pant'}),
  win:mkPose({f:{x:66,y:-108},r:{x:-34,y:-108},lean:-.06,mouth:'smile',fElb:-1,rElb:-1}),
  stand:mkPose({f:{x:8,y:70},r:{x:-4,y:70},mouth:'smile'}),
  wave:mkPose({f:{x:30,y:-100},r:{x:-4,y:70},mouth:'smile',fElb:-1})};
function blendPose(a,b,t){const o={};for(const k in a){const va=a[k],vb=b[k];
  if(typeof va==='number')o[k]=lerp(va,vb,t);else if(va&&typeof va==='object')o[k]={x:lerp(va.x,vb.x,t),y:lerp(va.y,vb.y,t)};else o[k]=t<.5?va:vb}return o}

// ---------- the boxer (side view) ----------
// look: {skin,hairStyle,hairCol,trunks,trim,gloves,shoes,beard,build 0..1}
function drawBoxer(c,x,y,s,face,look,pose,o={}){
  const p=pose||POSES.guard,b=look.build||0,flash=o.flash||0;
  c.save();c.translate(x,y);
  if(o.downT!=null&&!o.noShadow){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(-face*90*s,2,100*s,10*s,0,0,7);c.fill()}
  if(o.downT!=null){const k=Math.min(1,o.downT*2.2);c.translate(-face*20*k,-16*k);c.rotate(-face*Math.PI/2*.94*k)}
  c.scale(face*s,s);
  const cr=p.crouch,hipY=-96+cr+p.bob,shY=-166+cr+p.bob+Math.abs(p.lean)*6,lean=p.lean;
  const hipX=0,shX=Math.sin(lean)*70,nTh=(-96+cr+p.bob)-shY,nA=lean*.9,neckX=hipX+Math.sin(nA)*nTh,neckY=(-96+cr+p.bob)-Math.cos(nA)*nTh;
  const hl=lean+clamp(p.headX,-12,12)/40,headX=neckX+Math.sin(hl)*26+2,headY=neckY-Math.cos(hl)*26+p.headY*.5;
  const skin=look.skin,skinD=shade(skin,-.22),tr=look.trunks,glove=look.gloves||'#d1262e';
  // shadow
  if(!o.noShadow&&o.downT==null){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,2,58,9,0,0,7);c.fill()}
  // legs (back then front)
  const legW=15+b*4,st=p.step;
  const legs=[{fx:-26-st*.4,col:shade(skin,-.1)},{fx:30+st,col:skin}];
  for(const L of legs){const hx=hipX+(L.fx>0?8:-8),kn=ik(hx,hipY+8,L.fx,-8,46,44,-1);L.hx=hx;L.kn=kn;
    limb(c,hx,hipY+8,kn.x,kn.y,L.fx,-10,legW+4,legW,L.col);
    // sock + shoe
    c.fillStyle='#f4f1ea';rr(c,L.fx-8,-22,16,12,3);c.fill();
    c.fillStyle=look.shoes||'#222';rr(c,L.fx-10,-12,30,13,6);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(L.fx-8,-3,26,2)}
  // shorts: one leg opening over each thigh (they follow the legs, not the torso)
  for(const L of legs){const k=.5,ex=L.hx+(L.kn.x-L.hx)*k,ey=hipY+8+(L.kn.y-hipY-8)*k;c.strokeStyle=L===legs[0]?shade(tr,-.15):tr;c.lineCap='butt';c.lineWidth=legW+14;
    c.beginPath();c.moveTo(L.hx,hipY+2);c.lineTo(ex,ey);c.stroke()}
  c.lineCap='round';
  // back arm (cross hand), drawn behind the body
  const rsx=shX-10,rsy=shY+6;const re=ik(rsx,rsy,shX+p.r.x,shY+p.r.y,40,38,p.rElb>0?1:-1);
  limb(c,rsx,rsy,re.x,re.y,re.tx,re.ty,15+b*6,13+b*4,skinD);
  drawGlove(c,re.tx,re.ty,15,shade(glove,-.15),p.r.x>80);
  // torso
  c.save();c.translate(hipX,hipY);c.rotate(lean*.9);
  const cw=27+b*8,ww=20+b*2,th=hipY-shY;
  c.fillStyle=skin;c.beginPath();c.moveTo(-ww,0);c.lineTo(-cw+2,-th+10);c.quadraticCurveTo(-cw+4,-th-6,0,-th-4);c.quadraticCurveTo(cw+2,-th-6,cw,-th+12);c.lineTo(ww+2,0);c.closePath();c.fill();
  // chest & abs shading
  c.strokeStyle=skinD;c.lineWidth=2;c.globalAlpha=.35+b*.4;c.beginPath();c.moveTo(4,-th+14);c.quadraticCurveTo(cw*.6,-th+28,cw-2,-th+18);c.stroke();
  if(b>.25){for(let i=0;i<3;i++){c.beginPath();c.moveTo(6,-th+36+i*11);c.lineTo(16,-th+36+i*11);c.stroke()}}
  c.globalAlpha=1;
  c.restore();
  // shorts body: sits on the hips, turns only half as much as the torso
  c.save();c.translate(hipX,hipY);c.rotate(lean*.45);
  c.fillStyle=tr;rr(c,-ww-5,-12,ww*2+11,30,7);c.fill();
  c.fillStyle=look.trim||'#fff';c.fillRect(-ww-5,-14,ww*2+11,7);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-1,4,2,14);
  if(o.belt)drawBeltBand(c,0,-8,ww*2+15);
  c.restore();
  // neck: always joins the head to the shoulders
  c.strokeStyle=skinD;c.lineCap='round';c.lineWidth=17+b*4;c.beginPath();c.moveTo(neckX,neckY+8);c.lineTo(headX-2,headY+12);c.stroke();
  c.strokeStyle=skin;c.lineWidth=13+b*4;c.beginPath();c.moveTo(neckX+1,neckY+8);c.lineTo(headX-1,headY+12);c.stroke();
  // head
  drawHead(c,headX,headY,look,p,o);
  // front arm (jab hand)
  const fsx=shX+8,fsy=shY+8;const fe=ik(fsx,fsy,shX+p.f.x,shY+p.f.y,40,38,p.fElb>0?1:-1);
  limb(c,fsx,fsy,fe.x,fe.y,fe.tx,fe.ty,16+b*7,14+b*5,skin);
  if(b>.4){c.fillStyle=shade(skin,.12);c.beginPath();c.ellipse((fsx+fe.x)/2,(fsy+fe.y)/2-2,6+b*3,4,Math.atan2(fe.y-fsy,fe.x-fsx),0,7);c.fill()}
  drawGlove(c,fe.tx,fe.ty,16,glove,p.f.x>80);
  if(flash>0){c.globalAlpha=flash*.45;c.fillStyle='#fff';c.beginPath();c.arc(headX,headY,26,0,7);c.fill();c.globalAlpha=1}
  c.restore()}
function drawGlove(c,x,y,r,col,ext){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r*(ext?1.15:1),r,0,0,7);c.fill();
  c.fillStyle=shade(col,.35);c.beginPath();c.ellipse(x-r*.25,y-r*.35,r*.45,r*.28,-.4,0,7);c.fill();
  c.fillStyle='#f4f1ea';rr(c,x-r*1.05,y-r*.55,r*.45,r*1.1,3);c.fill()}
function drawHead(c,x,y,look,p,o={}){const skin=look.skin,skinD=shade(skin,-.22);const R=21;
  // neck
  c.fillStyle=skinD;c.fillRect(x-9,y+10,16,18);
  const hc=look.hairCol||'#2a1a10',hs=look.hairStyle||0;
  // long hair behind the head
  if(hs===4){c.fillStyle=hc;c.beginPath();c.ellipse(x-12,y+10,13,24,.3,0,7);c.fill()}
  c.fillStyle=skin;c.beginPath();c.ellipse(x,y,R,R+2,0,0,7);c.fill();
  // jaw & nose (facing right)
  c.beginPath();c.moveTo(x+8,y+14);c.quadraticCurveTo(x+16,y+20,x+6,y+22);c.lineTo(x-6,y+20);c.fill();
  c.beginPath();c.moveTo(x+R-3,y-4);c.lineTo(x+R+6,y+5);c.lineTo(x+R-2,y+8);c.fill();
  // ear
  c.fillStyle=skinD;c.beginPath();c.ellipse(x-6,y+2,5,7,0,0,7);c.fill();
  // eye & brow
  const ex=x+11,ey=y-2;
  if(p.eyes==='shut'){c.strokeStyle='#1a1010';c.lineWidth=2.5;c.beginPath();c.moveTo(ex-5,ey-2);c.lineTo(ex+3,ey+1);c.lineTo(ex-5,ey+3);c.stroke()}
  else{c.fillStyle='#fff';c.beginPath();c.ellipse(ex,ey,5,p.eyes==='squint'?2.5:4.5,0,0,7);c.fill();c.fillStyle='#1a1010';c.beginPath();c.arc(ex+2,ey,2.4,0,7);c.fill()}
  c.strokeStyle=shade(hc,-.1);c.lineWidth=3.5;c.lineCap='round';c.beginPath();
  if(p.mouth==='grit'||p.mouth==='yell'||o.angry){c.moveTo(ex-6,ey-9);c.lineTo(ex+6,ey-5)}else{c.moveTo(ex-6,ey-8);c.quadraticCurveTo(ex,ey-11,ex+6,ey-8)}c.stroke();
  // mouth
  const mx=x+13,my=y+12;c.strokeStyle='#5a1a1a';c.lineWidth=2.5;c.beginPath();
  switch(p.mouth){case'smile':c.arc(mx-2,my-3,6,.3,1.6);c.stroke();break;
    case'grit':c.fillStyle='#fff';c.fillRect(mx-7,my-2,9,4);c.strokeRect(mx-7,my-2,9,4);break;
    case'yell':c.fillStyle='#5a1a1a';c.beginPath();c.ellipse(mx-2,my,5,6,0,0,7);c.fill();break;
    case'ouch':c.fillStyle='#5a1a1a';c.beginPath();c.ellipse(mx-1,my+1,4,3,0,0,7);c.fill();break;
    case'pant':c.fillStyle='#5a1a1a';c.beginPath();c.ellipse(mx-2,my,4,4+Math.sin(Date.now()/90)*1.5,0,0,7);c.fill();break;
    default:c.moveTo(mx-7,my);c.lineTo(mx+1,my);c.stroke()}
  if(look.beard){c.fillStyle=hc;c.globalAlpha=.85;c.beginPath();c.moveTo(x-6,y+6);c.quadraticCurveTo(x+2,y+28,x+16,y+16);c.lineTo(x+18,y+12);c.quadraticCurveTo(x+4,y+18,x-2,y+4);c.fill();c.globalAlpha=1}
  // hair
  c.fillStyle=hc;
  switch(hs){
    case 0:c.beginPath();c.ellipse(x-2,y-11,R+1,13,-.15,Math.PI*.95,Math.PI*2.05);c.fill();c.beginPath();c.ellipse(x-12,y-2,11,14,0,0,7);c.fill();break; // short
    case 1:c.globalAlpha=.75;c.beginPath();c.ellipse(x-1,y-8,R+.5,15,0,Math.PI,Math.PI*2);c.fill();c.fillRect(x-R,y-9,13,12);c.globalAlpha=1;break; // buzz
    case 2:for(let i=0;i<8;i++){const a=Math.PI*(.75+i*.15);c.beginPath();c.arc(x-4+Math.cos(a)*R*.85,y-4+Math.sin(a)*R*.9,9,0,7);c.fill()}break; // curly
    case 3:c.beginPath();c.ellipse(x-3,y-20,6,15,-.2,0,7);c.fill();c.globalAlpha=.4;c.beginPath();c.ellipse(x-1,y-8,R,13,0,Math.PI,Math.PI*2);c.fill();c.globalAlpha=1;break; // mohawk
    case 4:c.beginPath();c.ellipse(x-2,y-10,R+2,14,-.1,Math.PI*.9,Math.PI*2.05);c.fill();c.beginPath();c.ellipse(x-14,y+4,10,18,.1,0,7);c.fill();break; // long
    case 5:break; // bald
    case 6:c.beginPath();c.ellipse(x-2,y-10,R+2,14,-.1,Math.PI*.9,Math.PI*2.05);c.fill();c.beginPath();c.arc(x-22,y-6,10,0,7);c.fill();break; // bun
  }
  if(hs===5){c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(x+2,y-14,8,4,-.3,0,7);c.fill()}
  if(o.sweat){c.fillStyle='#bfe6ff';c.beginPath();c.ellipse(x-14,y-10,2.5,4,0,0,7);c.fill()}
  if(o.bruise){c.fillStyle='rgba(120,40,120,.45)';c.beginPath();c.ellipse(ex,ey+2,6,5,0,0,7);c.fill()}}

// ---------- other people (standing, side or front) ----------
// look: {skin,hairStyle,hairCol,shirt,pants,kid,old,beard,glasses,dress,cap,apron}
// the world title belt: a gold band with a big plate in the middle
function drawBeltBand(c,cx,cy,w){c.fillStyle='#b8860b';rr(c,cx-w/2,cy-7,w,14,4);c.fill();c.fillStyle='#f0c030';rr(c,cx-w/2,cy-6,w,9,3);c.fill();
  c.fillStyle='#ffd56a';c.beginPath();c.ellipse(cx,cy,15,12,0,0,7);c.fill();c.strokeStyle='#b8860b';c.lineWidth=2;c.stroke();c.fillStyle='#d1262e';c.beginPath();c.arc(cx,cy,4.5,0,7);c.fill()}
// a trophy cup
function drawCup(c,x,y,s,col='#ffd56a'){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#6a4a2a';c.fillRect(-14,-10,28,10);c.fillStyle=col;c.fillRect(-4,-24,8,14);
  c.beginPath();c.moveTo(-16,-50);c.lineTo(16,-50);c.quadraticCurveTo(16,-24,0,-24);c.quadraticCurveTo(-16,-24,-16,-50);c.fill();
  c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(-17,-42,6,Math.PI*.5,Math.PI*1.5);c.stroke();c.beginPath();c.arc(17,-42,6,-Math.PI*.5,Math.PI*.5);c.stroke();
  c.fillStyle='rgba(255,255,255,.45)';c.fillRect(-10,-47,4,16);c.restore()}
function isChamp(){return!!(S&&S.toursWon&&S.toursWon.includes('world'))}
function confetti(c,t){const cols=['#ffd56a','#d1262e','#2a8ad0','#3fa65a','#e05aa0','#fff'];for(let i=0;i<70;i++){const x=(i*137+Math.sin(t+i)*30)%W,y=((i*53)+t*(60+i%5*14))%H;
  c.fillStyle=cols[i%cols.length];c.save();c.translate(x,y);c.rotate(t*3+i);c.fillRect(-4,-2,8,4);c.restore()}}
function drawPerson(c,x,y,s,face,look,o={}){c.save();c.translate(x,y);c.scale(face*s,s);
  const kid=look.kid?0.68:1,skin=look.skin,t=o.t||0,bob=Math.sin(t*2+(o.ph||0))*1.5;
  c.scale(kid,kid);
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,2,30,6,0,0,7);c.fill();
  // legs
  const legCol=look.shorts?skin:(look.pants||'#3a3f5a');
  if(o.run!=null){// side view running legs with knees: thigh swings, shin folds back
    for(const k of[-1,1]){const a=Math.sin(o.run)*.65*k,fold=.25+Math.max(0,Math.cos(o.run)*k)*1.3,kx=Math.sin(a)*40,ky=-80+Math.cos(a)*40,fx=kx+Math.sin(a-fold)*38,fy=ky+Math.cos(a-fold)*38;
      const col=k<0?shade(legCol,-.15):legCol;limb(c,0,-80,kx,ky,fx,fy,14,12,col);
      if(look.shorts){c.strokeStyle=k<0?shade(look.pants,-.15):look.pants;c.lineWidth=24;c.lineCap='butt';c.beginPath();c.moveTo(0,-88);c.lineTo(kx*.6,-80+(ky+80)*.6);c.stroke();c.lineCap='round'}
      c.save();c.translate(fx,fy);c.rotate(a-fold);c.fillStyle=look.shoes||'#2a2020';rr(c,-6,-4,20,9,4);c.fill();c.restore()}
    if(look.shorts){c.fillStyle=look.pants;rr(c,-17,-92,35,24,6);c.fill()}}
  else{c.fillStyle=legCol;if(look.dress){c.fillStyle=skin;c.fillRect(-12,-48,9,46);c.fillRect(4,-48,9,46)}else{rr(c,-14,-80,12,78,4);c.fill();rr(c,2,-80,12,78,4);c.fill()}
  if(look.shorts){c.fillStyle=look.pants;rr(c,-17,-86,35,40,5);c.fill()}
  c.fillStyle=look.shoes||'#2a2020';rr(c,-16,-8,18,9,4);c.fill();rr(c,0,-8,20,9,4);c.fill()}
  // body
  c.fillStyle=look.shirt||'#c65';const bw=look.old?24:22;
  if(look.dress){c.beginPath();c.moveTo(-bw,-140+bob);c.lineTo(bw,-140+bob);c.lineTo(bw+12,-44);c.lineTo(-bw-12,-44);c.closePath();c.fill()}
  else{rr(c,-bw,-142+bob,bw*2,70,10);c.fill()}
  if(look.apron){c.fillStyle=look.apron;rr(c,-14,-118+bob,30,60,4);c.fill()}
  if(look.belly){c.fillStyle=look.shirt;c.beginPath();c.ellipse(8,-100+bob,22,26,0,0,7);c.fill()}
  if(o.belt)drawBeltBand(c,0,-76+bob,bw*2+6);
  // arms
  c.strokeStyle=look.shirt||'#c65';c.lineWidth=11;c.lineCap='round';
  const wave=o.wave?Math.sin(t*9)*.5:0;
  if(o.run!=null){const sw=Math.sin(o.run)*24;c.beginPath();c.moveTo(-bw+8,-132+bob);c.lineTo(-bw+8-sw,-100+bob);c.lineTo(-bw+20-sw,-112+bob);c.stroke();c.beginPath();c.moveTo(bw-8,-132+bob);c.lineTo(bw-8+sw,-100+bob);c.lineTo(bw+4+sw,-112+bob);c.stroke()}
  else{c.beginPath();c.moveTo(-bw+4,-132+bob);c.lineTo(-bw-2,-92+bob);c.stroke();
  if(o.wave){c.beginPath();c.moveTo(bw-4,-132+bob);c.lineTo(bw+22,-156+bob+wave*10);c.stroke();c.fillStyle=skin;c.beginPath();c.arc(bw+24,-162+bob+wave*10,7,0,7);c.fill()}
  else{c.beginPath();c.moveTo(bw-4,-132+bob);c.lineTo(bw+2,-92+bob);c.stroke();c.fillStyle=skin;c.beginPath();c.arc(bw+2,-88+bob,6,0,7);c.fill()}
  c.fillStyle=skin;c.beginPath();c.arc(-bw-2,-88+bob,6,0,7);c.fill()}
  // head
  drawHead(c,4,-166+bob,{skin,hairStyle:look.hairStyle,hairCol:look.hairCol,beard:look.beard},{eyes:o.eyes||'open',mouth:o.mouth||'smile',headX:0,headY:0});
  if(look.old){c.strokeStyle='rgba(60,30,20,.35)';c.lineWidth=1.5;c.beginPath();c.moveTo(18,-172+bob);c.lineTo(24,-170+bob);c.moveTo(17,-163+bob);c.lineTo(23,-162+bob);c.stroke()}
  if(look.glasses){c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.arc(16,-168+bob,6,0,7);c.stroke();c.beginPath();c.moveTo(10,-168+bob);c.lineTo(-2,-170+bob);c.stroke()}
  if(look.cap){c.fillStyle=look.cap;c.beginPath();c.ellipse(2,-182+bob,22,12,0,Math.PI,0);c.fill();c.fillRect(10,-184+bob,22,5)}
  if(look.towel){c.fillStyle=look.towel;c.beginPath();c.moveTo(-20,-144+bob);c.quadraticCurveTo(4,-126+bob,22,-146+bob);c.lineTo(22,-136+bob);c.quadraticCurveTo(4,-116+bob,-20,-134+bob);c.fill()}
  if(look.whistle){c.strokeStyle='#ddd';c.lineWidth=1.5;c.beginPath();c.moveTo(-4,-146+bob);c.lineTo(10,-118+bob);c.lineTo(18,-146+bob);c.stroke();c.fillStyle='#ccc';c.fillRect(7,-120+bob,7,5)}
  c.restore()}

// ---------- portraits for the dialog box ----------
function drawPortrait(canvas,who){const c=canvas.getContext('2d'),w=canvas.width;c.clearRect(0,0,w,w);
  const P=PEOPLE[who];const g=c.createLinearGradient(0,0,0,w);g.addColorStop(0,P&&P.bg||'#3b3550');g.addColorStop(1,'#1a1626');c.fillStyle=g;c.fillRect(0,0,w,w);
  c.save();c.translate(w*.46,w*.98);c.scale(w/104,w/104);
  if(who==='hero'||!P){const L=S?S.look:defaultLook();
    c.save();c.translate(0,0);c.fillStyle=L.skin;c.fillRect(-22,-40,44,40);c.fillStyle=shade(L.skin,-.22);c.fillRect(-8,-50,14,14);
    drawHead(c,0,-66,L,{eyes:'open',mouth:'smile',headX:0,headY:0});c.restore()}
  else{c.fillStyle=P.look.shirt||'#666';rr(c,-24,-42,48,46,10);c.fill();if(P.look.towel){c.fillStyle=P.look.towel;c.fillRect(-24,-42,48,9)}
    drawHead(c,0,-64,P.look,{eyes:'open',mouth:P.mouth||'smile',headX:0,headY:0});
    if(P.look.glasses){c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.arc(12,-66,6,0,7);c.stroke()}
    if(P.look.cap){c.fillStyle=P.look.cap;c.beginPath();c.ellipse(-2,-80,22,12,0,Math.PI,0);c.fill();c.fillRect(6,-82,22,5)}}
  c.restore()}

// ---------- small helpers for scenes ----------
function sky(c,top,bot,h=H){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,h)}
function textC(c,s,x,y,size,col='#fff',font='900',align='center',stroke=true){c.font=`${font} ${size}px Impact,"Arial Black",sans-serif`;c.textAlign=align;c.textBaseline='middle';
  if(stroke){c.lineWidth=Math.max(3,size/7);c.strokeStyle='rgba(0,0,0,.75)';c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
function textP(c,s,x,y,size,col='#fff',align='left',weight='700'){c.font=`${weight} ${size}px "Trebuchet MS","Segoe UI",sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)}
const BG_CACHE={};
function cached(key,draw){let b=BG_CACHE[key];if(!b){b=document.createElement('canvas');b.width=W;b.height=H;draw(b.getContext('2d'));BG_CACHE[key]=b}return b}
function brickWall(c,x,y,w,h,col,line){c.fillStyle=col;c.fillRect(x,y,w,h);c.strokeStyle=line;c.lineWidth=2;
  for(let r=0;r*22<h;r++){const yy=y+r*22;c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy);c.stroke();for(let i=(r%2)*24;i<w;i+=48){c.beginPath();c.moveTo(x+i,yy);c.lineTo(x+i,yy+22);c.stroke()}}}
