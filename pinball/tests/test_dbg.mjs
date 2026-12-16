import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance,physStep,colFlipper,SUB};`;
const M=new Function('THREE',code)(THREE);const {W,L,newBall,physAdvance}=M;
W.balls.length=0;const f=L.flL;f.pressed=true;physAdvance(0.2);
const b=newBall(f.px+0.05,f.py+0.06);
for(let i=0;i<24;i++){if(i===12)f.pressed=false;physAdvance(0.05);
  // distance to flipper axis
  const c=Math.cos(f.ang),s=Math.sin(f.ang);let t=((b.x-f.px)*c+(b.y-f.py)*s)/f.len;
  const near=[];for(const sg of W.segs){let tt=((b.x-sg.ax)*sg.dx+(b.y-sg.ay)*sg.dy)/sg.len2;tt=Math.max(0,Math.min(1,tt));const d=Math.hypot(b.x-(sg.ax+sg.dx*tt),b.y-(sg.ay+sg.dy*tt));if(d<0.0135+sg.r+0.002)near.push(`seg(${sg.ax.toFixed(3)},${sg.ay.toFixed(3)})-(${sg.bx.toFixed(3)},${sg.by.toFixed(3)}) ${sg.mat} active=${sg.active}`)}
  for(const ci of W.circles){const d=Math.hypot(b.x-ci.x,b.y-ci.y);if(d<0.0135+ci.r+0.002)near.push('circle '+ci.x.toFixed(3)+','+ci.y.toFixed(3))}
  console.log(`t=${((i+1)*0.05).toFixed(2)} pos(${b.x.toFixed(4)},${b.y.toFixed(4)}) v(${b.vx.toFixed(3)},${b.vy.toFixed(3)}) along=${t.toFixed(2)} ang=${f.ang.toFixed(2)}`,near.join(' | '))}
