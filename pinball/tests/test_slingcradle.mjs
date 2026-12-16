// Trapping test: balls fall toward the held-up flippers from the inlanes and from mid-table.
// Counts slingshot kicks and how many balls end up resting on a flipper.
import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance,CX};`;
const {W,L,newBall,physAdvance,CX}=new Function('THREE',code)(THREE);
let seed=7;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
const res={};
for(const kind of ['inlaneL','inlaneR','middle']){
  let kicks=0,cradled=0,drained=0,N=60;
  for(let i=0;i<N;i++){
    W.balls.length=0;W.events.length=0;L.flL.pressed=true;L.flR.pressed=true;physAdvance(0.2);W.events.length=0;
    let b;
    if(kind==='inlaneL')b=newBall(CX-0.205+rnd()*0.01,0.30+rnd()*0.03);
    else if(kind==='inlaneR')b=newBall(CX+0.205-rnd()*0.01,0.30+rnd()*0.03);
    else b=newBall(CX-0.08+rnd()*0.16,0.30+rnd()*0.08);
    b.vx=(rnd()-0.5)*(kind==='middle'?0.8:0.1);b.vy=-(0.3+rnd()*(kind==='middle'?1.2:0.4));
    let k=0;for(let t=0;t<4;t+=0.05){physAdvance(0.05);k+=W.events.filter(e=>e.type==='sling').length;W.events.length=0;if(b.state!=='play')break}
    kicks+=k;
    if(b.state!=='play'||b.y<0.1)drained++;else if(Math.hypot(b.vx,b.vy)<0.05&&b.y<0.25)cradled++;
  }
  res[kind]={N,kicks,cradled,drained};
}
console.log(JSON.stringify(res));
