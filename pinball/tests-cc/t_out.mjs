import {P} from './phys.mjs';const {W,L,physAdvance,newBall}=P;
// balls roaming the right half of the court, no flipping: how many leave by the right outlane?
let r={};let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let k=0;k<400;k++){W.balls.length=0;W.events.length=0;for(const f of W.flippers)f.pressed=false;
  const b=newBall(0.02+0.2*rnd(),0.40+0.12*rnd());b.vx=(rnd()-0.3)*1.6;b.vy=(rnd()-0.6)*1.6;let res=null;
  for(let t=0;t<10&&!res;t+=1/240){physAdvance(1/240);for(const e of W.events){
    if(e.type==='flipHit'&&e.a.y<0.3)res=e.a.x<P.CX?'L':'R';else if(e.type==='outlane')res=e.a?'outR':'outL';else if(e.type==='inlane')res=e.a?'R':'L';else if(e.type==='drain')res='drain'}W.events.length=0}
  res=res||'none';r[res]=(r[res]||0)+1}
console.log(JSON.stringify(r));
