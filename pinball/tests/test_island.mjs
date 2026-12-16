import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
let stuck=0,hits=0,N=400;const where={};
const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
const solid=(x,y)=>inPoly(x,y,L.island)||W.circles.some(c=>Math.hypot(x-c.x,y-c.y)<c.r+0.016)||W.segs.some(sg=>{let t=((x-sg.ax)*sg.dx+(y-sg.ay)*sg.dy)/sg.len2;t=Math.max(0,Math.min(1,t));return Math.hypot(x-sg.ax-sg.dx*t,y-sg.ay-sg.dy*t)<sg.r+0.016});
for(let k=0;k<N;k++){W.balls.length=0;W.events.length=0;
  let px,py;do{px=-0.22+Math.random()*0.42;py=0.45+Math.random()*0.5}while(solid(px,py));const b=newBall(px,py);const a=Math.random()*Math.PI*2,v=Math.random()*3;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;
  let slow=0;for(let t=0;t<6;t+=1/120){physAdvance(1/120);if(W.events.some(e=>e.type==='standup'))hits++;W.events=W.events.filter(e=>e.type==='unstick'&&(stuck++,where[b.x.toFixed(2)+','+b.y.toFixed(2)]=1));if(b.state!=='play')break}
}
console.log(`random balls across the upper playfield: ${N}, standup hit events ${hits}, watchdog 'stuck' kicks ${stuck}`,Object.keys(where).length+' stuck spots: '+Object.keys(where).slice(0,12).join(' '));
