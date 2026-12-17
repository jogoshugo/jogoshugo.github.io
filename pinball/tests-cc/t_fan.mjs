import {P} from './phys.mjs';const {W,L,physAdvance,newBall,BALL_R}=P;
// ball rolling along the bat at speed v, flipped when it is at fraction s of the bat: exit angle, speed and first target
const KEY=['lane','bumper','orbit','alley','standup','drop','rampStart','scoop','spinner','sling','outlane','drain'];
const which=process.argv[2]||'L';const f={L:L.flL,R:L.flR,U:L.flU}[which];
for(const v of (which==='U'?[0.3,0.7]:[0.25,0.6])){console.log(which,'roll speed',v);
 for(let s=0.2;s<=1.0;s+=0.04){W.balls.length=0;W.events.length=0;f.pressed=false;f.ang=f.rest;for(let t=0;t<0.1;t+=1/240)physAdvance(1/240);
  const c=Math.cos(f.rest),sn=Math.sin(f.rest);const r=f.r0+(f.r1-f.r0)*s;let nx=-sn,ny=c;if(ny<0){nx=-nx;ny=-ny}
  const b=newBall(f.px+c*f.len*s+nx*(r+BALL_R+0.0005),f.py+sn*f.len*s+ny*(r+BALL_R+0.0005));b.vx=c*v;b.vy=sn*v;
  f.pressed=true;let seq=[],ang=null,sp=0;
  for(let t=0;t<3;t+=1/240){if(t>0.2)f.pressed=false;physAdvance(1/240);if(ang===null&&t>0.06){ang=Math.atan2(b.vy,b.vx)*180/Math.PI;sp=Math.hypot(b.vx,b.vy)}
    for(const e of W.events){if(KEY.includes(e.type)){const n=e.type+(e.type==='lane'||e.type==='drop'||e.type==='standup'?e.a:'');if(seq[seq.length-1]!==n)seq.push(n)}}W.events.length=0;if(seq.length>=2||b.state==='drain')break}
  console.log('  s',s.toFixed(2),'ang',ang.toFixed(0).padStart(5),'v',sp.toFixed(2),seq.join('>'))}}
