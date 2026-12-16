import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync(process.argv[2]||'../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
for(const [name,sx,sy] of [['right flipper',0.02,0.19],['left flipper',-0.06,0.19]]){
 const ok=[],first={};
 for(let a=95;a<=135;a+=1){W.balls.length=0;W.events.length=0;const b=newBall(sx,sy);const r=a*Math.PI/180;b.vx=Math.cos(r)*3.2;b.vy=Math.sin(r)*3.2;
  let hit=null;for(let t=0;t<1.2;t+=1/240){physAdvance(1/240);const e=W.events.find(e=>['standup','wall','bumper','sling','drop'].includes(e.type));if(e&&!hit){hit=e.type+(e.type==='wall'?':'+e.c:'')+` @(${b.x.toFixed(2)},${b.y.toFixed(2)})`}W.events.length=0;if(hit)break}
  first[a]=hit;if(hit&&hit.startsWith('standup'))ok.push(a)}
 console.log(name,'angles that hit a mask first:',ok.join(',')||'none');
 console.log('  sample first contacts:',[100,105,110,115,120,125,130].map(a=>a+'°→'+first[a]).join(' | '));
}
