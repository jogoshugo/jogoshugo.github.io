import * as THREE from 'three';
import fs from 'fs';
globalThis.THREE=THREE;
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`
;return {W,L,serveBall,physAdvance,plunger,plungerRelease,RAMP,BALL_R};`;
const M=new Function('THREE',code)(THREE);
const {W,L,serveBall,physAdvance,plunger,plungerRelease}=M;
function run(pull,secs,label,flip){
  W.balls.length=0;W.events.length=0;const b=serveBall();
  physAdvance(0.5); plunger.pulling=true; let t=0;
  while(plunger.pull<pull){physAdvance(1/120);}
  plungerRelease();
  const trace=[];let maxy=0;
  for(t=0;t<secs;t+=1/120){
    if(flip){const fl=(b.y<0.25&&b.y>0.12&&b.vy<0);L.flL.pressed=fl&&b.x<-0.02;L.flR.pressed=fl&&b.x>=-0.02;}
    physAdvance(1/120); if(b.state==='gone'||b.state==='drain'){trace.push(`t=${t.toFixed(2)} DRAIN`);break;}
    maxy=Math.max(maxy,b.y);
    if(Math.round(t*120)%30===0)trace.push(`t=${t.toFixed(2)} (${b.x.toFixed(3)},${b.y.toFixed(3)}) v=(${b.vx.toFixed(2)},${b.vy.toFixed(2)}) ${b.state}`);
  }
  const evs={};for(const e of W.events)evs[e.type]=(evs[e.type]||0)+1;
  console.log('==',label,'pull',pull,'maxy',maxy.toFixed(3),JSON.stringify(evs));console.log(trace.slice(0,14).join('\n'));
}
run(1.0,6,'full');run(0.25,6,'soft');run(0.6,30,'mid+autoflip',true);
