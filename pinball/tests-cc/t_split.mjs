import {P} from './phys.mjs';const {W,L,physAdvance,newBall}=P;
// balls falling from the bumper area, no flipping: which flipper do they reach?
let r={};const N=300;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let k=0;k<N;k++){W.balls.length=0;W.events.length=0;for(const f of W.flippers)f.pressed=false;
  const b=newBall(-0.10+0.26*rnd(),0.735+0.02*rnd());b.vx=(rnd()-0.5)*0.6;b.vy=-0.1-0.4*rnd();let res=null;
  for(let t=0;t<12&&!res;t+=1/240){physAdvance(1/240);for(const e of W.events){
    if(e.type==='flipHit'&&e.a.y<0.3)res=e.a.x<P.CX?'L':'R';else if(e.type==='outlane')res=e.a?'outR':'outL';else if(e.type==='inlane')res=e.a?'R':'L';else if(e.type==='scoop')res='chair(L)';else if(e.type==='drain')res='drain'}W.events.length=0}
  res=res||'none';r[res]=(r[res]||0)+1}
console.log(JSON.stringify(r));
