import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync(process.argv[2]||'../src/10_util.js','utf8')+fs.readFileSync(process.argv[3]||'../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
// realistic feed: ball rolls down the right inlane onto the right flipper; flip after a varying delay
let hits=0,N=0;
for(const fl of [L.flR,L.flL]){
 for(let d=0;d<60;d++){W.balls.length=0;W.events.length=0;fl.pressed=false;fl.ang=fl.rest;fl.omega=0;
  const inl=fl===L.flR?[0.167,0.33]:[-0.222,0.33];const b=newBall(inl[0],inl[1]);b.vy=-0.4-((d*7)%5)*0.1;
  const delay=0.55+d*0.018;let t=0,hit=false;
  for(;t<2.5;t+=1/240){fl.pressed=t>delay&&t<delay+0.25;physAdvance(1/240);if(W.events.some(e=>e.type==='standup')){hit=true;break}W.events.length=0;if(b.state!=='play')break}
  N++;if(hit)hits++}}
console.log(`flipper shots that hit a mask: ${hits}/${N} (${(100*hits/N).toFixed(0)}%)`);
