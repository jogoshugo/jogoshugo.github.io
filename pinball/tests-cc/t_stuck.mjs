import {P} from './phys.mjs';const {W,L,physAdvance,newBall}=P;
// drop balls everywhere with random speeds and no flipping: nothing may come to rest on the table
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const stuck={},long=[];let ramps=0,scoops=0,n=0;
for(let k=0;k<500;k++){W.balls.length=0;W.events.length=0;const x=-0.26+rnd()*0.49,y=0.36+rnd()*0.68;
  if(Math.hypot(x,y-0.8)>0.26&&y>0.8)continue;const b=newBall(x,y);b.vx=(rnd()-0.5)*4;b.vy=(rnd()-0.5)*4;n++;let done=false;
  for(let t=0;t<14;t+=1/120){physAdvance(1/120);for(const e of W.events){if(e.type==='unstick'){const key=b.x.toFixed(2)+','+b.y.toFixed(2);stuck[key]=(stuck[key]||0)+1}if(e.type==='rampDone')ramps++;if(e.type==='scoop')scoops++}W.events.length=0;if(b.state==='drain'||b.state==='gone'){done=true;break}}
  if(!done)long.push(`${x.toFixed(2)},${y.toFixed(2)} -> ${b.state} ${b.x.toFixed(3)},${b.y.toFixed(3)}`)}
console.log('balls',n,'ramps',ramps,'scoops',scoops,'unstick spots',JSON.stringify(stuck));console.log('not drained in 14 s:',long.length,long.slice(0,12).join(' | '));
