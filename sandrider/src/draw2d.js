// The flat 2D drawing: used for the score panel on every device, and for the whole picture on devices without WebGL 2.
import {ctx,H,GY,W,scale,dpr,METER_MAX,RIDE_T,WATER_MAX,clamp,rnd,lerp,TOUCH,fr,hsh,noise1,dune,rgb,mixC,PAL,palette,G,P,segs,ledges,ents,parts,segAt,groundY,baseAt,wormR,wyrmPt} from './game.js';
// ---- drawing ----
function drawWyrm(p){const B=G.boss;if(B.dead||B.hy>GY+60)return;const pts=[];for(let i=0;i<=44;i++)pts.push(wyrmPt(B,i/44));drawWorm(pts,30,p,true,B.flash>0?2:1)}
function drawBoss(p){const B=G.boss,fl=B.flash>0;if(['raider','golem','wraith'].includes(B.id)){drawBoss2(B,p);return}
  if(B.id==='wyrm'){if(B.st==='under'||B.st==='warn')drawRipple(B.rx,B.st==='warn'?1.5:1.1,p);return}
  if(B.id==='gunship'){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(B.x,baseAt(B.x)+1,40,4,0,0,7);ctx.fill();
    ctx.save();ctx.translate(B.x,B.y);ctx.fillStyle='rgba(255,150,60,.55)';ctx.beginPath();ctx.ellipse(52,2,10+Math.random()*5,5,0,0,7);ctx.fill();
    ctx.fillStyle=fl?'#6a707e':'#2e3038';ctx.beginPath();ctx.moveTo(-62,4);ctx.quadraticCurveTo(-42,-22,20,-18);ctx.lineTo(50,-8);ctx.lineTo(52,10);ctx.quadraticCurveTo(0,24,-62,4);ctx.fill();
    ctx.fillStyle=fl?'#fff':'#4a4e5a';ctx.fillRect(-4,-26,8,9);ctx.fillRect(-14,12,30,8);ctx.fillRect(24,-4,26,5);
    ctx.strokeStyle='rgba(210,210,220,.55)';ctx.lineWidth=2;const r=Math.abs(Math.sin(G.t*30))*70+10;ctx.beginPath();ctx.moveTo(-r,-27);ctx.lineTo(r,-27);ctx.stroke();
    ctx.fillStyle='rgba(255,150,70,.85)';ctx.beginPath();ctx.ellipse(-36,-6,11,4,-0.15,0,7);ctx.fill();
    ctx.fillStyle=`rgba(255,${50+50*Math.sin(G.t*12)|0},40,1)`;ctx.beginPath();ctx.arc(-54,2,3.5,0,7);ctx.fill();ctx.restore();return}
  // iron scarab (drawn facing left, flipped when it faces right)
  ctx.save();ctx.translate(B.x+(B.st==='tele'?(Math.random()-.5)*4:0),B.y-B.jy);ctx.scale(B.face<0?1:-1,1);
  ctx.strokeStyle='#1c140e';ctx.lineWidth=3.5;ctx.lineCap='round';
  for(let i=0;i<3;i++){const lx=-26+i*26,sw=Math.sin(G.t*(B.st==='charge'?28:6)+i*2)*(B.st==='charge'?9:2);ctx.beginPath();ctx.moveTo(lx,-14);ctx.lineTo(lx-8+sw,-6);ctx.lineTo(lx-4+sw,0);ctx.stroke()}
  ctx.fillStyle=fl?'#a8875a':'#5a4126';ctx.beginPath();ctx.ellipse(6,-20,46,30,0,Math.PI,0);ctx.closePath();ctx.fill();
  ctx.fillStyle=fl?'#fff':'#3a2a18';ctx.fillRect(-40,-20,92,8);
  ctx.strokeStyle='#2a1c10';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(6,-50);ctx.lineTo(6,-20);ctx.moveTo(-20,-44);ctx.lineTo(-14,-20);ctx.moveTo(30,-44);ctx.lineTo(26,-20);ctx.stroke();
  ctx.strokeStyle='rgba(220,180,110,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(6,-20,38,24,0,Math.PI*1.15,Math.PI*1.6);ctx.stroke();
  ctx.fillStyle=fl?'#fff':'#3a2a18';ctx.beginPath();ctx.ellipse(-44,-16,13,11,0,0,7);ctx.fill();
  ctx.fillStyle='#c9a06a';ctx.beginPath();ctx.moveTo(-50,-24);ctx.lineTo(-72,-40);ctx.lineTo(-56,-14);ctx.closePath();ctx.fill();
  ctx.fillStyle=B.st==='dizzy'?'#7fd8ff':'#ff4a2a';ctx.beginPath();ctx.arc(-50,-18,2.8,0,7);ctx.fill();ctx.restore();
  if(B.st==='dizzy'){ctx.fillStyle='#ffe08a';ctx.font='700 12px sans-serif';ctx.textAlign='center';for(let k=0;k<3;k++){const a=G.t*5+k*2.1;ctx.fillText('✦',B.x+Math.cos(a)*22,B.y-B.jy-62+Math.sin(a)*6)}}}
function drawShot(e,p){if(drawShot2(e,p))return true;
  if(e.k==='knife'){ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);if(e.fire){ctx.fillStyle='rgba(255,140,40,.45)';ctx.beginPath();ctx.ellipse(0,0,13,5,0,0,7);ctx.fill()}
    ctx.fillStyle='#dfe6ee';ctx.beginPath();ctx.moveTo(0,-1.8);ctx.lineTo(11,0);ctx.lineTo(0,1.8);ctx.fill();ctx.fillStyle='#5a3a20';ctx.fillRect(-6,-1.5,6,3);ctx.restore();return true}
  if(e.k==='bomb'){ctx.fillStyle='#22242a';ctx.beginPath();ctx.arc(e.x,e.y,5.5,0,7);ctx.fill();ctx.fillStyle=Math.sin(G.t*20)>0?'#ff3a2a':'#5a1010';ctx.beginPath();ctx.arc(e.x,e.y-4,2,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,60,30,.35)';ctx.beginPath();ctx.ellipse(e.x+e.vx*0.0,baseAt(e.x)+1,8,2,0,0,7);ctx.fill();return true}
  if(e.k==='fire'){const a=1-Math.max(0,e.l-2)/0.6;for(let i=0;i<4;i++){const h=10+Math.sin(G.t*18+i*1.7)*4;ctx.fillStyle=i%2?`rgba(255,200,70,${a})`:`rgba(255,110,30,${a})`;
      ctx.beginPath();ctx.moveTo(e.x-12+i*7,e.y);ctx.lineTo(e.x-9+i*7,e.y-h);ctx.lineTo(e.x-6+i*7,e.y);ctx.fill()}return true}
  if(e.k==='spike'){const a=Math.atan2(e.vy,e.vx);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);ctx.fillStyle='#e9dcc0';ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-6,-2.5);ctx.lineTo(-6,2.5);ctx.fill();ctx.restore();return true}
  if(e.k==='ball'){ctx.fillStyle=rgb(mixC(p.near,[90,60,40],0.4));ctx.beginPath();ctx.arc(e.x,e.y,5.5,0,7);ctx.fill();return true}
  if(e.k==='wave'){const y=baseAt(e.x);ctx.fillStyle=rgb(mixC(p.near,[255,255,255],0.15));ctx.beginPath();ctx.ellipse(e.x,y,10,14,0,Math.PI,0);ctx.fill();return true}
  if(e.k==='missile'){ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);ctx.fillStyle='#e6e6e6';ctx.fillRect(-9,-3,15,6);ctx.fillStyle='#d0281c';ctx.beginPath();ctx.moveTo(6,-3);ctx.lineTo(12,0);ctx.lineTo(6,3);ctx.fill();
    ctx.fillStyle='#8a8a8a';ctx.beginPath();ctx.moveTo(-9,-3);ctx.lineTo(-13,-7);ctx.lineTo(-5,-3);ctx.moveTo(-9,3);ctx.lineTo(-13,7);ctx.lineTo(-5,3);ctx.fill();
    ctx.fillStyle='rgba(255,200,90,.9)';ctx.beginPath();ctx.ellipse(-13,0,5+Math.random()*3,2.5,0,0,7);ctx.fill();ctx.restore();return true}
  if(e.k==='blades'){const y=e.y+Math.sin(G.t*3)*2;const g=ctx.createRadialGradient(e.x,y,0,e.x,y,18);g.addColorStop(0,'rgba(255,150,50,.6)');g.addColorStop(1,'rgba(255,150,50,0)');ctx.fillStyle=g;ctx.fillRect(e.x-18,y-18,36,36);
    for(const s of [-1,1]){ctx.save();ctx.translate(e.x,y);ctx.rotate(s*0.7);ctx.fillStyle='#e6eef5';ctx.beginPath();ctx.moveTo(-2,-10);ctx.lineTo(0,-13);ctx.lineTo(2,-10);ctx.lineTo(2,3);ctx.lineTo(-2,3);ctx.fill();ctx.fillStyle='#6b4a2a';ctx.fillRect(-2.5,3,5,7);ctx.restore()}return true}
  return false}
function drawBattleHUD(p){if(G.gm!=='battle')return;
  const x=14,y=82,w=70;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(x-2,y-2,w+4,10);const rd=G.bombCharge>=1;
  ctx.fillStyle=rd?`rgba(255,${120+80*Math.sin(G.t*10)|0},60,1)`:'#c43a20';ctx.fillRect(x,y,w*G.bombCharge,6);
  txt(rd?(TOUCH?'MEGA BOMB READY':'MEGA BOMB READY · Q'):'MEGA BOMB',x,y+19,9,rd?'#ffcf9a':'#d9bf92','left',1);
  if(P.blades>0){ctx.fillStyle='#ff9a3a';ctx.fillRect(x,y+26,w*Math.min(1,P.blades/9),3);txt('FLAMING KNIVES',x,y+40,9,'#ffb14a','left',1)}
  const B=G.boss;if(!B)return;const bw=Math.min(320,W*0.5),bx=W/2-bw/2,by=TOUCH?66:H-22;
  txt(B.def.name,W/2,by-8,11,'#ffb09a','center',3);ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(bx-2,by-2,bw+4,10);
  ctx.fillStyle=B.flash>0?'#fff':'#d8361e';ctx.fillRect(bx,by,bw*Math.max(0,B.hp/B.max),6)}
function drawBoss2(B,p){const fl=B.flash>0;
  if(B.id==='raider'){ctx.save();ctx.translate(B.x,B.y);const flash=B.st==='tele'&&Math.floor(B.stT*10)%2;
    ctx.fillStyle='#1d1a18';ctx.beginPath();ctx.roundRect?ctx.roundRect(-60,-18,120,18,9):ctx.rect(-60,-18,120,18);ctx.fill();
    ctx.fillStyle='#4a4440';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(-46+i*23,-9,6,0,7);ctx.fill()}
    ctx.strokeStyle='#2a2522';ctx.lineWidth=1.5;const sp=(G.t*12)%1;for(let i=0;i<5;i++){const a=sp*6.28;ctx.beginPath();ctx.moveTo(-46+i*23,-9);ctx.lineTo(-46+i*23+Math.cos(a)*5,-9+Math.sin(a)*5);ctx.stroke()}
    ctx.fillStyle=fl?'#a89a86':(flash?'#8a3a20':'#6b4a35');ctx.beginPath();ctx.moveTo(-58,-18);ctx.lineTo(-48,-44);ctx.lineTo(40,-44);ctx.lineTo(56,-18);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c9a06a';ctx.beginPath();ctx.moveTo(56,-18);ctx.lineTo(70,-12);ctx.lineTo(56,-28);ctx.moveTo(56,-28);ctx.lineTo(72,-30);ctx.lineTo(52,-38);ctx.fill();
    ctx.fillStyle=fl?'#a89a86':'#5a3e2c';ctx.beginPath();ctx.ellipse(0,-46,20,10,0,Math.PI,0);ctx.fill();
    ctx.strokeStyle='#2a1c14';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(10,-50);ctx.lineTo(42,-64);ctx.stroke();
    ctx.fillStyle='#ffb040';ctx.fillRect(-30,-38,8,4);ctx.fillRect(-14,-38,8,4);
    ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-40,-30);ctx.lineTo(40,-30);ctx.stroke();ctx.restore();return}
  if(B.id==='golem'){ctx.save();ctx.translate(B.x,B.y);ctx.scale(B.face<0?1:-1,1);const c=fl?'#b8a890':'#6a5a4c',d='#4a3e34',glow=B.st==='tired'?1:0.45+0.25*Math.sin(G.t*4);
    ctx.fillStyle=d;ctx.fillRect(-24,-34,16,34);ctx.fillRect(6,-34,16,34);
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-32,-34);ctx.lineTo(-36,-82);ctx.lineTo(-14,-96);ctx.lineTo(18,-94);ctx.lineTo(34,-78);ctx.lineTo(30,-34);ctx.closePath();ctx.fill();
    ctx.fillStyle=d;ctx.beginPath();ctx.moveTo(-14,-96);ctx.lineTo(-10,-114);ctx.lineTo(12,-114);ctx.lineTo(16,-96);ctx.fill();
    ctx.fillStyle=`rgba(255,160,50,${glow})`;ctx.fillRect(-6,-108,4,4);ctx.fillRect(4,-108,4,4);
    const arm=B.st==='boulder'?-0.9:(B.st==='rocks'?-2.2:0.2);ctx.save();ctx.translate(-34,-80);ctx.rotate(arm);ctx.fillStyle=c;ctx.fillRect(-9,0,16,40);ctx.fillStyle=d;ctx.fillRect(-11,36,20,14);ctx.restore();
    ctx.save();ctx.translate(30,-78);ctx.rotate(-arm*0.4);ctx.fillStyle=c;ctx.fillRect(-7,0,16,40);ctx.fillStyle=d;ctx.fillRect(-9,36,20,14);ctx.restore();
    const g=ctx.createRadialGradient(0,-64,0,0,-64,22*glow+6);g.addColorStop(0,`rgba(255,220,120,${glow})`);g.addColorStop(1,'rgba(255,140,30,0)');ctx.fillStyle=g;ctx.fillRect(-30,-94,60,60);
    ctx.fillStyle=`rgba(255,170,60,${0.6+glow*0.4})`;ctx.beginPath();ctx.moveTo(0,-76);ctx.lineTo(7,-64);ctx.lineTo(0,-52);ctx.lineTo(-7,-64);ctx.fill();
    ctx.strokeStyle=`rgba(255,150,50,${glow*0.7})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-20,-50);ctx.lineTo(-8,-60);ctx.moveTo(20,-44);ctx.lineTo(8,-58);ctx.moveTo(-26,-74);ctx.lineTo(-10,-70);ctx.stroke();ctx.restore();
    if(B.st==='tired'){ctx.fillStyle='#ffe08a';ctx.font='700 12px sans-serif';ctx.textAlign='center';for(let k=0;k<3;k++){const a=G.t*5+k*2.1;ctx.fillText('✦',B.x+Math.cos(a)*22,B.y-122+Math.sin(a)*6)}}return}
  if(B.id==='wraith'){const a=B.alpha==null?1:B.alpha;if(a<=0.02)return;const y=B.y+B.bob;ctx.save();ctx.globalAlpha=a;
    const g=ctx.createLinearGradient(0,y-34,0,y+40);g.addColorStop(0,fl?'rgba(255,255,255,.95)':rgb(mixC(p.near,[255,240,210],0.25),0.95));g.addColorStop(1,rgb(p.near,0));
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(B.x,y-36);ctx.quadraticCurveTo(B.x+20,y-30,B.x+22,y);ctx.quadraticCurveTo(B.x+26+Math.sin(G.t*6)*6,y+26,B.x+10,y+42);
    ctx.lineTo(B.x-10,y+42);ctx.quadraticCurveTo(B.x-26+Math.sin(G.t*6+1)*6,y+26,B.x-22,y);ctx.quadraticCurveTo(B.x-20,y-30,B.x,y-36);ctx.fill();
    ctx.fillStyle='rgba(30,15,10,.85)';ctx.beginPath();ctx.ellipse(B.x,y-18,10,12,0,0,7);ctx.fill();
    ctx.fillStyle='#7fe8ff';ctx.beginPath();ctx.arc(B.x-4,y-20,2.2,0,7);ctx.arc(B.x+4,y-20,2.2,0,7);ctx.fill();
    ctx.strokeStyle=rgb(mixC(p.near,[255,255,255],0.3),0.6);ctx.lineWidth=1.5;for(let k=0;k<3;k++){const r=28+k*7,s=G.t*(2+k);ctx.beginPath();ctx.ellipse(B.x,y+4,r,r*0.3,0,s,s+2.2);ctx.stroke()}
    ctx.restore()}}
function drawShot2(e,p){
  if(e.k==='boulder'){ctx.save();ctx.translate(e.x,e.y-e.r);ctx.rotate(e.rot);ctx.fillStyle=rgb(p.rock);ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,r=e.r*(0.85+0.15*Math.sin(i*2.3));i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(r,0)}ctx.fill();
    ctx.fillStyle=rgb(p.rockHi);ctx.fillRect(-4,-6,6,4);ctx.restore();return true}
  if(e.k==='drop'){const gy=baseAt(e.x);if(e.l<e.warn){const k=e.l/e.warn;ctx.fillStyle=`rgba(0,0,0,${0.15+0.3*k})`;ctx.beginPath();ctx.ellipse(e.x,gy+1,6+10*k,2.5+1.5*k,0,0,7);ctx.fill();
      ctx.fillStyle=`rgba(255,80,40,${0.5+0.5*Math.sin(G.t*14)})`;ctx.font='700 11px sans-serif';ctx.textAlign='center';ctx.fillText('!',e.x,gy-8);return true}
    ctx.fillStyle=rgb(p.rock);ctx.beginPath();ctx.moveTo(e.x-9,e.y-14);ctx.lineTo(e.x+8,e.y-16);ctx.lineTo(e.x+10,e.y-2);ctx.lineTo(e.x-7,e.y);ctx.fill();return true}
  if(e.k==='orb'){const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,11);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(0.5,'rgba(230,170,90,.8)');g.addColorStop(1,'rgba(200,130,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,11,0,7);ctx.fill();return true}
  if(e.k==='devil'){const gy=baseAt(e.x);ctx.strokeStyle=rgb(mixC(p.near,[90,60,40],0.25),0.8);ctx.lineWidth=2;for(let i=0;i<7;i++){const yy=gy-i*6,r=4+i*2.2,s=G.t*14+i;ctx.beginPath();ctx.ellipse(e.x+Math.sin(G.t*9+i)*2,yy,r,2.2,0,s,s+4);ctx.stroke()}
    if(Math.random()<0.4)parts.push({x:e.x+rnd(-8,8),y:gy-rnd(0,30),vx:rnd(-60,60),vy:-rnd(20,60),l:0,ml:.4,c:p.near,s:2,g:0});return true}
  return false}

// ===================== DRAWING =====================
const SPICE_IMG=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');
  const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,210,120,.95)');g.addColorStop(.35,'rgba(255,140,30,.55)');g.addColorStop(1,'rgba(255,100,0,0)');
  x.fillStyle=g;x.fillRect(0,0,32,32);x.fillStyle='#ffe6a8';x.beginPath();x.moveTo(16,8);x.lineTo(21,16);x.lineTo(16,24);x.lineTo(11,16);x.closePath();x.fill();
  x.fillStyle='#ff9a2a';x.beginPath();x.moveTo(16,10);x.lineTo(19,16);x.lineTo(16,22);x.closePath();x.fill();return c})();
const STARS=Array.from({length:110},()=>[Math.random(),Math.random()*0.7,Math.random()*1.2+0.3,Math.random()*6]);
function draw(){const S=scale*dpr;ctx.setTransform(S,0,0,S,0,0);const p=PAL||palette();
  // sky
  const sg=ctx.createLinearGradient(0,0,0,GY);sg.addColorStop(0,rgb(p.sky0));sg.addColorStop(1,rgb(p.sky1));ctx.fillStyle=sg;ctx.fillRect(0,0,W,H);
  if(p.night>0.05){for(const s of STARS){ctx.fillStyle=`rgba(255,255,240,${p.night*(0.5+0.5*Math.sin(G.t*2+s[3]))*0.9})`;ctx.fillRect(s[0]*W,s[1]*H,s[2],s[2])}}
  const sx=W*0.72;
  if(p.night<0.9){const a=1-p.night;const gg=ctx.createRadialGradient(sx,p.sunY,0,sx,p.sunY,120);gg.addColorStop(0,rgb(p.sun,0.55*a));gg.addColorStop(1,rgb(p.sun,0));
    ctx.fillStyle=gg;ctx.fillRect(sx-120,p.sunY-120,240,240);ctx.fillStyle=rgb(p.sun,a);ctx.beginPath();ctx.arc(sx,p.sunY,22,0,7);ctx.fill()}
  if(p.night>0.1){const a=p.night;ctx.fillStyle=`rgba(235,235,250,${a})`;ctx.beginPath();ctx.arc(W*0.78,70,20,0,7);ctx.fill();
    ctx.fillStyle=`rgba(4,6,15,${a*0.25})`;ctx.beginPath();ctx.arc(W*0.78-6,66,5,0,7);ctx.arc(W*0.78+7,76,3.5,0,7);ctx.fill();
    ctx.fillStyle=`rgba(190,210,240,${a})`;ctx.beginPath();ctx.arc(W*0.62,46,8,0,7);ctx.fill();
    const mg=ctx.createRadialGradient(W*0.78,70,0,W*0.78,70,90);mg.addColorStop(0,`rgba(200,210,255,${a*0.25})`);mg.addColorStop(1,'rgba(200,210,255,0)');ctx.fillStyle=mg;ctx.fillRect(W*0.78-90,-20,180,180)}
  const cy=G.camY;
  // far mountains / mesas
  ctx.fillStyle=rgb(p.far);ctx.beginPath();ctx.moveTo(0,H);const fo=G.camX*0.08;
  for(let x=0;x<=W+8;x+=8){const n=noise1((x+fo)/90)*0.65+noise1((x+fo)/31)*0.35;const sm=n*70,me=clamp((noise1((x+fo)/140)-0.42)*6,0,1)*60+noise1((x+fo)/23)*6;
    ctx.lineTo(x,226-cy*0.1-lerp(sm,me,p.mesa))}ctx.lineTo(W,H);ctx.fill();
  // distant worm crossing the far dunes
  if(G.farWorm){const f=G.farWorm;ctx.fillStyle=rgb(mixC(p.far,[0,0,0],0.35));
    for(let k=34;k>=0;k--){const u=f.u-k*0.03;const x=f.sx+u*f.span-((G.camX*0.2)%1);const y=250-cy*0.2+12-44*Math.sin(clamp(u,-0.3,1.3)*Math.PI);ctx.beginPath();ctx.arc(x,y,7-k*0.08,0,7);ctx.fill()}}
  // middle dunes
  ctx.fillStyle=rgb(p.mid);ctx.beginPath();ctx.moveTo(0,H);const mo=G.camX*0.3;
  for(let x=0;x<=W+8;x+=8){ctx.lineTo(x,258-cy*0.3-noise1((x+mo)/120)*34-noise1((x+mo)/40)*8)}ctx.lineTo(W,H);ctx.fill();
  const hz=ctx.createLinearGradient(0,170,0,280);hz.addColorStop(0,rgb(p.haze,0));hz.addColorStop(1,rgb(p.haze,0.35));ctx.fillStyle=hz;ctx.fillRect(0,170,W,H);
  // ===== world =====
  ctx.save();const shx=(Math.random()-.5)*G.shake,shy=(Math.random()-.5)*G.shake;ctx.translate(-Math.round(G.camX)+shx,-cy+shy);
  drawWorms(p);
  drawGround(p);
  if(G.ws)drawRipple(G.ws.x,1.3,p);
  if(G.drum)drawDrum(p);
  if(G.boss)drawBoss(p);
  for(const l of ledges)drawLedge(l,p);
  for(const e of ents)drawEnt(e,p);
  if(!P.gone&&P.state!=='dead'||(P.state==='dead'&&!P.gone))drawHero(p);
  for(const b of G.blasts){if(b.t<0)continue;const k=b.t/b.dur,r=b.r*(0.3+0.7*Math.sqrt(k));const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,r);g.addColorStop(0,`rgba(255,250,220,${1-k})`);g.addColorStop(0.4,`rgba(255,170,60,${0.9*(1-k)})`);g.addColorStop(1,'rgba(200,60,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,r,0,7);ctx.fill()}
  for(const q of parts){const a=1-q.l/q.ml;if(q.glow){ctx.fillStyle=`rgba(255,${150+q.c[1]*0.3|0},60,${a})`}else ctx.fillStyle=rgb(q.c,a);ctx.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s)}
  ctx.restore();
  // sandstorm
  if(G.storm>0.01){ctx.fillStyle=rgb(p.haze,0.45*G.storm);ctx.fillRect(0,0,W,H);ctx.strokeStyle=rgb(mixC(p.near,[255,255,255],0.2),0.5*G.storm);ctx.lineWidth=1;ctx.beginPath();
    for(let i=0;i<70;i++){const y=hsh(i)*H,x=W-fr(hsh(i+50)+G.t*(1.2+hsh(i+9)))*(W+80);ctx.moveTo(x,y);ctx.lineTo(x+30+hsh(i+3)*40,y+3)}ctx.stroke()}
  // vignette
  const vg=ctx.createRadialGradient(W/2,H*0.55,H*0.35,W/2,H*0.55,W*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.45)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(G.flash>0){ctx.fillStyle=`rgba(255,250,235,${Math.min(1,G.flash)})`;ctx.fillRect(0,0,W,H)}
  if(G.hitFlash>0){ctx.fillStyle=`rgba(200,40,20,${G.hitFlash*0.6})`;ctx.fillRect(0,0,W,H)}
  if(G.mode==='title')drawTitle(p);else drawHUD(p)}
function drawGround(p){const x0=Math.floor(G.camX-20),x1=x0+W+40,bot=H+80;
  // chasms first (dark depth), then sand everywhere else
  for(const s of segs)if(s.t==='gap'&&s.x1>x0&&s.x0<x1){const g=ctx.createLinearGradient(0,GY-10,0,GY+90);g.addColorStop(0,rgb(mixC(p.deep,[0,0,0],0.55)));g.addColorStop(1,'#000');ctx.fillStyle=g;ctx.fillRect(s.x0,GY-20,s.x1-s.x0,bot)}
  const gr=ctx.createLinearGradient(0,GY-20,0,H);gr.addColorStop(0,rgb(p.near));gr.addColorStop(0.35,rgb(mixC(p.near,p.deep,0.6)));gr.addColorStop(1,rgb(p.deep));
  let run=null;const runs=[];
  for(let x=x0;x<=x1;x+=5){const s=segAt(x),gap=s&&s.t==='gap';if(gap){if(run){runs.push(run);run=null}continue}if(!run)run=[];run.push(x)}
  if(run)runs.push(run);
  for(const r of runs){
    // make chasm edges crisp
    const a=r[0],b=r[r.length-1];const sa=segs.find(s=>s.t==='gap'&&Math.abs(s.x1-a)<6),sb=segs.find(s=>s.t==='gap'&&Math.abs(s.x0-b)<6);
    const xa=sa?sa.x1:a,xb=sb?sb.x0-0.01:b;
    ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(xa,bot);ctx.lineTo(xa,dune(xa));for(const x of r)ctx.lineTo(x,dune(x));ctx.lineTo(xb,dune(xb));ctx.lineTo(xb,bot);ctx.closePath();ctx.fill();
    ctx.strokeStyle=rgb(mixC(p.near,[255,250,235],0.35),0.8);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(xa,dune(xa));for(const x of r)ctx.lineTo(x,dune(x));ctx.stroke()}
  // sand ripples
  ctx.strokeStyle=rgb(p.deep,0.25);ctx.lineWidth=1;ctx.beginPath();
  for(let i=Math.floor(x0/37);i<x1/37;i++){const x=i*37+hsh(i)*20;if(segAt(x))continue;const y=dune(x)+6+hsh(i+7)*22;ctx.moveTo(x,y);ctx.quadraticCurveTo(x+8,y-2,x+16+hsh(i+3)*10,y)}ctx.stroke();
  // rock outcrops
  for(const s of segs)if(s.t==='rock'&&s.x1>x0&&s.x0<x1){ctx.fillStyle=rgb(p.rock);ctx.beginPath();ctx.moveTo(s.x0-4,dune(s.x0)+3);
    for(let x=s.x0;x<=s.x1;x+=6)ctx.lineTo(x,groundY(x));ctx.lineTo(s.x1,groundY(s.x1-1));
    ctx.lineTo(s.x1+6,s.top+16);ctx.lineTo(s.x1+3,dune(s.x1)+4);
    for(let x=s.x1;x>=s.x0;x-=12)ctx.lineTo(x,dune(x)+Math.min(26,(x-s.x0)*0.3,(s.x1-x)*0.3+4)+hsh(x)*4);ctx.closePath();ctx.fill();
    if(s.ws&&G.ws&&!G.ws.checked&&s.x0>P.x){ctx.fillStyle=`rgba(255,200,120,${0.5+0.5*Math.sin(G.t*8)})`;ctx.font='700 11px Trebuchet MS,sans-serif';ctx.textAlign='center';ctx.fillText('▲ JUMP!',s.x0+10,s.top-14)}
    ctx.strokeStyle=rgb(p.rockHi);ctx.lineWidth=2;ctx.beginPath();for(let x=s.x0+(s.ramp>40?20:0);x<=s.x1;x+=6)ctx.lineTo(x,groundY(x));ctx.stroke();
    ctx.strokeStyle=rgb(mixC(p.rock,[0,0,0],0.35));ctx.lineWidth=1;ctx.beginPath();
    for(let x=s.x0+s.ramp;x<s.x1-10;x+=26){const y=s.top+8+hsh(x)*20;ctx.moveTo(x,y);ctx.lineTo(x+12+hsh(x+1)*14,y+4)}ctx.stroke()}}
function drawLedge(l,p){ctx.fillStyle=rgb(p.rock);ctx.beginPath();ctx.moveTo(l.x0-4,l.y);ctx.lineTo(l.x1+4,l.y);ctx.lineTo(l.x1-6,l.y+14);ctx.lineTo((l.x0+l.x1)/2+10,l.y+30);ctx.lineTo((l.x0+l.x1)/2-12,l.y+24);ctx.lineTo(l.x0+4,l.y+12);ctx.closePath();ctx.fill();
  ctx.strokeStyle=rgb(p.rockHi);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(l.x0-3,l.y);ctx.lineTo(l.x1+3,l.y);ctx.stroke()}
function drawRipple(x,str,p){const y=baseAt(x);const g=ctx.createRadialGradient(x,y,0,x,y,70*str);g.addColorStop(0,rgb(mixC(p.near,[255,255,255],0.15),0.9));g.addColorStop(1,rgb(p.near,0));
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,80*str,12*str,0,Math.PI,0);ctx.fill();
  ctx.strokeStyle=rgb(p.deep,0.5);ctx.lineWidth=1.5;for(let i=1;i<=3;i++){ctx.beginPath();ctx.ellipse(x-i*26,y,24+i*6,5,0,Math.PI,0);ctx.stroke()}}
function drawDrum(p){const D=G.drum,y=baseAt(D.x);
  for(const r of D.rings||[]){ctx.strokeStyle=`rgba(255,220,160,${1-r/1.2})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(D.x,y,10+r*120,3+r*14,0,0,7);ctx.stroke()}
  ctx.strokeStyle='#4a3020';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(D.x,y+3);ctx.lineTo(D.x,y-24);ctx.stroke();
  const k=D.rings&&D.rings.length?Math.max(0,1-D.rings[D.rings.length-1]*5):0;
  ctx.fillStyle='#6e4a2c';ctx.fillRect(D.x-6,y-30+k*3,12,7);ctx.fillStyle='#c9a06a';ctx.fillRect(D.x-6,y-30+k*3,12,2);
  if(D.t>0.9)drawRipple(P.x-280+(D.t-0.9)*260,1.4,p)}
function drawEnt(e,p){if(drawShot(e,p))return;
  if(e.k==='spice'){const b=Math.sin(G.t*3+e.ph)*2;ctx.drawImage(SPICE_IMG,e.x-12,e.y-12+b,24,24);return}
  if(e.k==='flask'){const b=Math.sin(G.t*3)*2,y=e.y+b;const g=ctx.createRadialGradient(e.x,y,0,e.x,y,18);g.addColorStop(0,'rgba(140,210,255,.55)');g.addColorStop(1,'rgba(140,210,255,0)');ctx.fillStyle=g;ctx.fillRect(e.x-18,y-18,36,36);
    ctx.fillStyle='#3d6f8f';ctx.beginPath();ctx.ellipse(e.x,y+2,8,9,0,0,7);ctx.fill();ctx.fillStyle='#8fd0ff';ctx.beginPath();ctx.ellipse(e.x-2,y,3,5,0,0,7);ctx.fill();
    ctx.fillStyle='#6b4a2a';ctx.fillRect(e.x-2.5,y-11,5,5);ctx.strokeStyle='#6b4a2a';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(e.x,y-2,11,-2.6,-0.5);ctx.stroke();return}
  if(e.k==='shield'){const b=Math.sin(G.t*3)*2,y=e.y+b;ctx.strokeStyle='rgba(160,230,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,y,10,0,7);ctx.stroke();
    ctx.strokeStyle='rgba(255,220,140,.9)';ctx.beginPath();ctx.ellipse(e.x,y,13,4,G.t*2,0,7);ctx.stroke();ctx.fillStyle='rgba(160,230,255,.3)';ctx.beginPath();ctx.arc(e.x,y,10,0,7);ctx.fill();return}
  if(e.k==='rock'){ctx.save();ctx.translate(e.x,e.y+2);ctx.fillStyle=rgb(p.rock);ctx.beginPath();e.vs.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();ctx.fill();
    ctx.fillStyle=rgb(p.rockHi);ctx.beginPath();ctx.moveTo(e.vs[2][0],e.vs[2][1]);ctx.lineTo(e.vs[3][0],e.vs[3][1]);ctx.lineTo(e.vs[4][0],e.vs[4][1]);ctx.lineTo(0,-e.r*0.4);ctx.closePath();ctx.fill();ctx.restore();return}
  if(e.k==='arch'){const top=-200+G.camY;ctx.fillStyle=rgb(mixC(p.rock,[0,0,0],0.15));ctx.beginPath();ctx.moveTo(e.x-14,top);
    for(let i=0;i<=8;i++){const x=e.x-14+i*(e.w+28)/8;const y=lerp(e.y-40,e.y,Math.sin(i/8*Math.PI))+(i%2?3:-2)+(i===0||i===8?-30:0);ctx.lineTo(x,y)}ctx.lineTo(e.x+e.w+14,top);ctx.closePath();ctx.fill();
    ctx.strokeStyle=rgb(p.rockHi,0.7);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(e.x+4,e.y-6);ctx.lineTo(e.x+e.w-4,e.y-6);ctx.stroke();
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(e.x+e.w/2,baseAt(e.x+e.w/2)+1,e.w*0.6,3,0,0,7);ctx.fill();
    if(e.x-P.x>40&&G.mode==='play'){ctx.fillStyle=`rgba(255,200,120,${0.5+0.5*Math.sin(G.t*8)})`;ctx.font='700 10px Trebuchet MS,sans-serif';ctx.textAlign='center';ctx.fillText('▼ SLIDE',e.x+e.w/2,e.y+12)}return}
  if(e.k==='drone'){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='#3a3d46';ctx.beginPath();ctx.ellipse(0,0,12,5.5,0,0,7);ctx.fill();ctx.fillStyle='#5b606c';ctx.fillRect(-9,-4,18,2);
    ctx.fillStyle=`rgba(255,${60+60*Math.sin(G.t*10)|0},40,1)`;ctx.beginPath();ctx.arc(-8,0,2.2,0,7);ctx.fill();
    ctx.strokeStyle='rgba(200,200,210,.6)';ctx.lineWidth=1;const r=Math.abs(Math.sin(G.t*40))*9+3;ctx.beginPath();ctx.moveTo(-r,-8);ctx.lineTo(r,-8);ctx.moveTo(-1,-5);ctx.lineTo(-1,-8);ctx.stroke();ctx.restore();return}
  if(e.k==='bolt'){const g=ctx.createLinearGradient(e.x-10,0,e.x+14,0);g.addColorStop(0,'rgba(255,230,140,1)');g.addColorStop(1,'rgba(255,60,20,0)');ctx.fillStyle=g;ctx.fillRect(e.x-10,e.y-2,24,4);return}
  if(e.k==='eel'){if(e.st===0){if(e.x-P.x<W){const a=0.5+0.5*Math.sin(G.t*9);ctx.strokeStyle=rgb(p.deep,0.6*a);ctx.lineWidth=1.5;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(e.x,e.y+1,6+i*6,1.5+i,0,Math.PI,0);ctx.stroke()}}return}
    if(e.hgt<1)return;ctx.fillStyle=rgb(mixC(p.rock,p.near,0.4));for(let i=0;i<10;i++){const t=i/9,y=e.y-e.hgt*t,x=e.x+Math.sin(t*3+G.t*6)*3;ctx.beginPath();ctx.arc(x,y,7-t*2.5,0,7);ctx.fill()}
    const hy=e.y-e.hgt;ctx.fillStyle='#2a0f0a';ctx.beginPath();ctx.ellipse(e.x-3,hy,3,4,0,0,7);ctx.fill();return}}
function drawWorms(p){if(G.boss&&G.boss.id==='wyrm')drawWyrm(p);
  for(const f of G.fx){const pts=[];for(let k=0;k<70;k++){const u=f.u-k*0.016;pts.push({x:f.x0+u*f.span,y:GY+30-(f.h+30)*Math.sin(clamp(u,-0.4,1.4)*Math.PI)})}drawWorm(pts,f.rh,p,f.mouth)}
  const R=G.ride;if(R&&R.trail.length>2)drawWorm(R.trail.slice(0,80),34,p,true)}
function drawWorm(pts,rh,p,mouth,pale){const n=pts.length;const skin=pale===2?[255,255,255]:pale?[218,210,200]:mixC([150,120,96],p.near,0.25),dark=mixC(skin,[30,20,15],0.45),light=mixC(skin,[255,240,210],0.25);
  for(let i=n-1;i>=0;i--){const q=pts[i],r=wormR(i,n,rh);ctx.fillStyle=rgb(dark);ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.fill();
    ctx.fillStyle=rgb(i%3===0?skin:light);ctx.beginPath();ctx.arc(q.x,q.y-r*0.18,r*0.8,0,7);ctx.fill()}
  // ring creases
  ctx.strokeStyle=rgb(dark);ctx.lineWidth=1.6;ctx.beginPath();
  for(let i=3;i<n-1;i+=3){const a=pts[i-1],b=pts[i+1],q=pts[i];const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,r=wormR(i,n,rh)*0.95;ctx.moveTo(q.x+nx*r,q.y+ny*r);ctx.lineTo(q.x-nx*r,q.y-ny*r)}ctx.stroke();
  if(!mouth)return;const h=pts[0],h1=pts[2]||pts[1];const dx=h.x-h1.x,dy=h.y-h1.y,ang=Math.atan2(dy,dx);
  ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  // three lips around the open maw, then rows of crystal teeth
  ctx.fillStyle=rgb(dark);for(const s of [-1,0,1]){ctx.beginPath();ctx.ellipse(rh*0.55,s*rh*0.75,rh*0.45,rh*0.32,s*0.7,0,7);ctx.fill()}
  ctx.fillStyle='#1a0806';ctx.beginPath();ctx.ellipse(rh*0.42,0,rh*0.3,rh*0.85,0,0,7);ctx.fill();
  ctx.fillStyle='#e9dcc0';for(let k=0;k<16;k++){const a=k/16*6.283,ex=rh*0.42+Math.cos(a)*rh*0.28,ey=Math.sin(a)*rh*0.8;ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-Math.cos(a)*5,ey-Math.sin(a)*7);ctx.lineTo(ex+Math.sin(a)*2,ey-Math.cos(a)*2);ctx.fill()}
  ctx.fillStyle='rgba(255,140,40,.35)';ctx.beginPath();ctx.ellipse(rh*0.42,0,rh*0.14,rh*0.4,0,0,7);ctx.fill();ctx.restore()}
function drawHero(p){const x=P.x,y=P.y;if(P.inv>0&&P.state!=='ride'&&Math.floor(P.inv*12)%2)ctx.globalAlpha=0.45;
  ctx.save();ctx.translate(x,y);ctx.scale(1.2*(P.face<0?-1:1),1.2);const a=P.anim;
  const cloak='#4f3a2c',cloakHi='#6e5340',skin='#c89a72',scarf='#8a5a30',boots='#2a1d15';
  const slide=P.slide>0&&P.ground&&P.state==='run',ride=P.state==='ride',air=!P.ground&&!ride;
  if(slide){ctx.rotate(-0.9);ctx.translate(-4,2)}
  // legs
  ctx.strokeStyle=boots;ctx.lineWidth=3.2;ctx.lineCap='round';
  const leg=(ph,back)=>{let th,sh;if(ride){th=back?0.9:1.3;sh=-1.9}else if(air){th=back?-0.5:0.8;sh=back?0.9:-0.3}else if(slide){th=1.3;sh=0.1}else{th=Math.sin(ph)*0.85;sh=Math.max(0,-Math.sin(ph+0.9))*1.3+0.15}
    const kx=Math.sin(th)*8,ky=-14+Math.cos(th)*8,fx=kx+Math.sin(th-sh)*8,fy=ky+Math.cos(th-sh)*8;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);ctx.stroke()};
  ctx.globalAlpha*=1;leg(a+Math.PI,true);
  // scarf trailing behind
  const wv=Math.sin(G.t*14)*2.5,len=ride?26:(air?20:16);ctx.strokeStyle=scarf;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-1,-26);ctx.quadraticCurveTo(-len*0.5,-27+wv,-len,-23-wv);ctx.stroke();
  // cloak / glide wings
  if(P.gliding){ctx.fillStyle='rgba(110,83,64,.92)';ctx.beginPath();ctx.moveTo(-3,-27);ctx.lineTo(-26,-17+Math.sin(G.t*20));ctx.lineTo(-10,-14);ctx.lineTo(2,-16);ctx.lineTo(16,-13);ctx.lineTo(4,-27);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(60,40,30,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(-18,-16);ctx.moveTo(0,-26);ctx.lineTo(10,-14);ctx.stroke()}
  const fl=Math.sin(a*2)*2;ctx.fillStyle=cloak;ctx.beginPath();ctx.moveTo(-4,-28);ctx.lineTo(5,-28);ctx.lineTo(6,-12);ctx.lineTo(-9-fl-(air?4:0),-10);ctx.closePath();ctx.fill();
  ctx.fillStyle=cloakHi;ctx.fillRect(-3,-27,6,2);
  leg(a,false);
  // arm
  ctx.strokeStyle=cloak;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(1,-25);
  if(ride){ctx.lineTo(9,-18);ctx.lineTo(14,-14)}else if(air&&!P.gliding){ctx.lineTo(7,-31);ctx.lineTo(10,-35)}else{const s=Math.sin(a+Math.PI)*0.9;ctx.lineTo(1+Math.sin(s)*7,-25+Math.cos(s)*7);ctx.lineTo(3+Math.sin(s+0.8)*11,-25+Math.cos(s+0.8)*10)}ctx.stroke();
  if(ride){ctx.strokeStyle='#c9a06a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(14,-14);ctx.lineTo(24,-4);ctx.stroke()}
  // hooded head
  ctx.fillStyle=cloak;ctx.beginPath();ctx.arc(1,-31,6,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-5,-31);ctx.lineTo(-8,-36);ctx.lineTo(-2,-35);ctx.fill();
  ctx.fillStyle='#1c120c';ctx.beginPath();ctx.ellipse(3.6,-30.5,3,4,0,0,7);ctx.fill();
  ctx.fillStyle=skin;ctx.fillRect(3.2,-29,2.6,3);
  ctx.fillStyle='#7fd8ff';ctx.fillRect(4.6,-31.6,1.6,1.3);
  ctx.fillStyle=scarf;ctx.fillRect(-2,-27,7,2.6);
  ctx.restore();ctx.globalAlpha=1;
  if(P.shield){const g=ctx.createRadialGradient(x,y-17,8,x,y-17,24);g.addColorStop(0,'rgba(150,220,255,0)');g.addColorStop(1,'rgba(150,220,255,.45)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y-17,24,0,7);ctx.fill()}
  if(P.gliding||(!P.ground&&P.glide<1&&P.state==='run')){ctx.strokeStyle='rgba(255,230,170,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-17,28,-Math.PI/2,-Math.PI/2+6.283*Math.max(0,P.glide));ctx.stroke()}}
function txt(s,x,y,size,col,align='left',sp=0){ctx.font=`700 ${size}px "Trebuchet MS","Segoe UI",sans-serif`;ctx.textAlign=align;if('letterSpacing' in ctx)ctx.letterSpacing=sp+'px';
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillText(s,x+1,y+2);ctx.fillStyle=col;ctx.fillText(s,x,y);if('letterSpacing' in ctx)ctx.letterSpacing='0px'}
function drop(x,y,full){ctx.beginPath();ctx.moveTo(x,y-8);ctx.bezierCurveTo(x+6,y-1,x+6,y+5,x,y+5);ctx.bezierCurveTo(x-6,y+5,x-6,y-1,x,y-8);
  if(full){ctx.fillStyle='#5fb8ff';ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x-2.5,y,1.5,2.5)}else{ctx.strokeStyle='rgba(160,200,230,.7)';ctx.lineWidth=1.3;ctx.stroke()}}
let PROJ=(x,y)=>[x-G.camX,y-G.camY],in3d=false;function setProject(f){PROJ=f;in3d=true}
// "jump", "slide" and "!" signs over the 3D picture
function drawHints(){if(!in3d||G.mode!=='play')return;const a=0.55+0.45*Math.sin(G.t*8);
  for(const e of ents)if(e.k==='arch'&&e.x-P.x>40&&e.x-P.x<W){const q=PROJ(e.x+e.w/2,e.y+9);txt('▼ SLIDE',q[0],q[1],10,`rgba(255,220,150,${a})`,'center')}
    else if(e.k==='drop'&&e.l<e.warn){const q=PROJ(e.x,baseAt(e.x)-10);txt('!',q[0],q[1],13,`rgba(255,120,70,${a})`,'center')}
  for(const s of segs)if(s.ws&&G.ws&&!G.ws.checked&&s.x0>P.x){const q=PROJ(s.x0+10,s.top-14);txt('▲ JUMP!',q[0],q[1],12,`rgba(255,220,150,${a})`,'center')}
  if(P.gliding||(!P.ground&&P.glide<1&&P.state==='run')){const q=PROJ(P.x,P.y-17);ctx.strokeStyle='rgba(255,230,170,.75)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(q[0],q[1],33,-Math.PI/2,-Math.PI/2+6.283*Math.max(0,P.glide));ctx.stroke()}}
function drawHUD(p){drawHints();drawBattleHUD(p);
  txt(String(G.score),14,30,22,'#f8e6c2','left',1);txt(Math.floor(G.dist)+' m',14,46,11,'#d9bf92','left',2);
  for(let i=0;i<WATER_MAX;i++)drop(20+i*17,66,i<P.water);
  if(P.shield){ctx.strokeStyle='rgba(160,230,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(20+WATER_MAX*17+6,64,6,0,7);ctx.stroke()}
  // spice meter / ride timer
  const bw=Math.min(220,W*0.36),bx=W/2-bw/2,by=14;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(bx-2,by-2,bw+4,12);
  if(G.ride&&!G.ride.free){const f=clamp(1-G.ride.t/RIDE_T,0,1);ctx.fillStyle='#e0603a';ctx.fillRect(bx,by,bw*f,8);txt('RIDING  ·  HOLD TO RISE',W/2,by+24,10,'#ffcf9a','center',2)}
  else{const f=G.meter/METER_MAX;const g=ctx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'#c4621c');g.addColorStop(1,'#ffc04a');ctx.fillStyle=g;ctx.fillRect(bx,by,bw*f,8);
    if(f>=1&&!G.drum){const a=0.6+0.4*Math.sin(G.t*8);txt(TOUCH?'SPICE FULL · TAP CALL THE WORM':'SPICE FULL · PRESS E TO CALL THE WORM',W/2,by+24,10,`rgba(255,190,90,${a})`,'center',2)}
    else txt('SPICE  '+G.meter+' / '+METER_MAX,W/2,by+24,10,'#e8c890','center',2)}
  if(G.ws&&!G.ws.checked){const a=0.5+0.5*Math.sin(G.t*12);txt('◀ WORMSIGN',22,H-24,13,`rgba(255,120,80,${a})`,'left',3)}
  if(G.msg){const m=G.msg,a=Math.min(1,m.t*5,(m.dur-m.t)*3);ctx.globalAlpha=clamp(a,0,1);txt(m.text,W/2,H*0.3,Math.min(24,W/26),m.col,'center',4);ctx.globalAlpha=1}
  if(G.combo>=5&&G.comboT>0){const q=PROJ(P.x+16,P.y-46);txt('x'+G.combo,q[0],q[1],12,'#ffcf6a','center')}}
function drawTitle(p){const a=Math.min(1,G.t/1.5);ctx.globalAlpha=a;
  txt('SANDRIDER',W/2,H*0.33,Math.min(54,W/10),'#f6d9a0','center',Math.min(16,W/50));
  txt('RIDE THE GREAT WORM OF THE DEEP DESERT',W/2,H*0.33+28,Math.min(13,W/48),'#d9a868','center',4);
  if(!TOUCH)txt('SPACE jump · hold to glide · ↓ slide · E call the worm',W/2,H*0.33+50,11,'rgba(240,220,190,.7)','center',1);
  if(G.best)txt('BEST  '+G.best,W/2,H*0.33+70,12,'#ffb14a','center',3);ctx.globalAlpha=1}

export {setProject,draw as draw2d,drawHUD,drawTitle,txt};
