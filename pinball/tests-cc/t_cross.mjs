import {P} from './phys.mjs';const {W,L,physAdvance,newBall,BALL_R}=P;
// x where each flipper shot crosses a given height (to line targets up with the shot fan)
const which=process.argv[2]||'R',Y=+process.argv[3]||0.54;const f={L:L.flL,R:L.flR,U:L.flU}[which];
for(const v of [0.25,0.6]){let out=[];
 for(let s=0.2;s<=1.0;s+=0.04){W.balls.length=0;W.events.length=0;f.pressed=false;f.ang=f.rest;for(let t=0;t<0.1;t+=1/240)physAdvance(1/240);
  const c=Math.cos(f.rest),sn=Math.sin(f.rest);const r=f.r0+(f.r1-f.r0)*s;let nx=-sn,ny=c;if(ny<0){nx=-nx;ny=-ny}
  const b=newBall(f.px+c*f.len*s+nx*(r+BALL_R+0.0005),f.py+sn*f.len*s+ny*(r+BALL_R+0.0005));b.vx=c*v;b.vy=sn*v;f.pressed=true;let x=null;
  for(let t=0;t<1;t+=1/1200){physAdvance(1/1200);W.events.length=0;if(which==='U'?b.x<Y:b.y>Y){x=which==='U'?b.y:b.x;break}}
  out.push(s.toFixed(2)+':'+(x===null?'--':x.toFixed(3)))}
 console.log(which,'v',v,out.join(' '))}
