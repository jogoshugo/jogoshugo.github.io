import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance,CX};`;
const {W,L,newBall,physAdvance,CX}=new Function('THREE',code)(THREE);
const fl=L.flL;const b=newBall(-0.221,0.33);b.vy=-0.5;
for(let t=0;t<1.2;t+=1/240){fl.pressed=t>0.45&&t<0.7;physAdvance(1/240);if(Math.round(t*240)%24===0)console.log(t.toFixed(2),b.x.toFixed(3),b.y.toFixed(3),b.vx.toFixed(2),b.vy.toFixed(2),b.state,'flip',fl.ang.toFixed(2))}
