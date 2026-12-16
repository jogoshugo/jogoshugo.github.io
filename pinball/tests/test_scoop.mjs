import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
let loops=0,trials=0;
for(let k=0;k<20;k++){W.balls.length=0;W.events.length=0;const b=newBall(L.scoop.x,L.scoop.y);b.state='scoop';b.scoopT=0.01;
  let back=false,t=0;for(;t<6;t+=1/120){physAdvance(1/120);if(W.events.some(e=>e.type==='scoop')){back=true;break}if(b.state==='drain'||b.state==='gone')break;}
  trials++;if(back)loops++;if(k<4)console.log('trial',k,back?'RETURNED to scoop at t='+t.toFixed(2):'no return','end',b.x.toFixed(3),b.y.toFixed(3),b.state)}
console.log(`returned to scoop untouched: ${loops}/${trials}`);
