import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
for(const fl of [L.flR,L.flL]){const angs=[];
 for(let d=0;d<60;d++){W.balls.length=0;W.events.length=0;fl.pressed=false;fl.ang=fl.rest;fl.omega=0;
  const inl=fl===L.flR?[0.167,0.33]:[-0.222,0.33];const b=newBall(inl[0],inl[1]);b.vy=-0.4-((d*7)%5)*0.1;const delay=0.55+d*0.018;let ang=null;
  for(let t=0;t<2;t+=1/240){fl.pressed=t>delay&&t<delay+0.25;physAdvance(1/240);if(fl.pressed&&b.vy>0.8&&ang===null){/*after leaving flipper*/}
    if(ang===null&&b.y>0.30&&b.vy>0){ang=Math.round(Math.atan2(b.vy,b.vx)*180/Math.PI)}if(b.state!=='play')break}
  angs.push(ang)}
 const h={};for(const a of angs){const k=a===null?'none':Math.floor(a/5)*5;h[k]=(h[k]||0)+1}
 console.log(fl===L.flR?'right':'left',JSON.stringify(h))}
