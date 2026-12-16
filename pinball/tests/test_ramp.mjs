import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance,RAMP,rampAt};`;
const {W,L,newBall,physAdvance,RAMP,rampAt}=new Function('THREE',code)(THREE);
console.log('ramp len',RAMP.len.toFixed(3));
for(const v of [1.2,1.6,2.0,2.5]){W.balls.length=0;W.events.length=0;const b=newBall(0.133,0.58);b.vy=v;let t=0,maxs=0;
 for(;t<4;t+=1/120){physAdvance(1/120);if(b.state==='ramp')maxs=Math.max(maxs,b.rs);if(W.events.some(e=>e.type==='rampDone'))break;}
 console.log('v',v,'maxs',maxs.toFixed(3),W.events.map(e=>e.type).join(','),'t',t.toFixed(2),`end (${b.x.toFixed(3)},${b.y.toFixed(3)}) v=(${b.vx.toFixed(2)},${b.vy.toFixed(2)})`);}
