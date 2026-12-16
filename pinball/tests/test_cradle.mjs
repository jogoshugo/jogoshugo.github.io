import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
// 1) cradle: flipper up, ball dropped on it, then flipper released
W.balls.length=0;const f=L.flL;f.pressed=true;physAdvance(0.2);
const b=newBall(f.px+0.05,f.py+0.06);
physAdvance(1.5);console.log('cradled at',b.x.toFixed(3),b.y.toFixed(3),'v',Math.hypot(b.vx,b.vy).toFixed(3),'still',b.still.toFixed(2));
physAdvance(2.0);console.log('after 3.5s held: ',b.x.toFixed(3),b.y.toFixed(3),'events',W.events.filter(e=>e.type==='unstick').length,'unsticks');
f.pressed=false;
for(let t=0;t<=1.5;t+=0.25){physAdvance(0.25);console.log(` released +${(t+0.25).toFixed(2)}s`,b.x.toFixed(3),b.y.toFixed(3),b.state)}
// 2) ball rolling along a straight wall: speed loss
W.balls.length=0;W.events.length=0;const c=newBall(-0.264,0.70);c.vy=2.0;c.vx=-0.05;
let t=0;while(t<0.1){physAdvance(1/120);t+=1/120}
console.log('wall slide: start 2.00 m/s up the left wall; after 0.1s',Math.hypot(c.vx,c.vy).toFixed(2),'m/s (gravity alone would give',(2-0.155).toFixed(2),')');
