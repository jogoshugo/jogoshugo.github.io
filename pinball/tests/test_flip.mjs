import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
for(const along of [0.3,0.5,0.7,0.9]){
 W.balls.length=0;W.events.length=0;const f=L.flL;f.pressed=false;f.ang=f.rest;f.omega=0;
 const c=Math.cos(f.ang),s=Math.sin(f.ang);const b=newBall(f.px+c*f.len*along - s*0.02, f.py+s*f.len*along+0.025);
 physAdvance(0.4); // settle onto flipper
 const sx=b.x,sy=b.y; f.pressed=true; let best=null;
 for(let t=0;t<1.5;t+=1/120){physAdvance(1/120); if(!best&&Math.hypot(b.vx,b.vy)>0.5&&b.y>sy+0.03) best=`v=(${b.vx.toFixed(2)},${b.vy.toFixed(2)}) |v|=${Math.hypot(b.vx,b.vy).toFixed(2)}`;}
 const evs={};for(const e of W.events)evs[e.type]=(evs[e.type]||0)+1;
 console.log(`along ${along} settled (${sx.toFixed(3)},${sy.toFixed(3)}) -> ${best} final (${b.x.toFixed(3)},${b.y.toFixed(3)}) ${b.state}`,JSON.stringify(evs));
 f.pressed=false;
}
