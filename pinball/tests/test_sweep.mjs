import * as THREE from 'three';import fs from 'fs';
const code=fs.readFileSync('../src/10_util.js','utf8')+fs.readFileSync('../src/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance};`;
const {W,L,newBall,physAdvance}=new Function('THREE',code)(THREE);
const res=[];
for(const ang of [200,205,210,215,220,225,230,235])for(const sp of [0.9,1.1,1.3,1.5,1.7]){
  let back=0,flip=0,outl=0;const N=6;
  for(let k=0;k<N;k++){W.balls.length=0;W.events.length=0;const a=(ang+(k-2.5)*1.2)*Math.PI/180;
    const b=newBall(L.scoop.x-0.02,L.scoop.y-0.012);b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.scoopCool=0.6;
    let hitFl=false;for(let t=0;t<6;t+=1/120){physAdvance(1/120);const evs=W.events.map(e=>e.type);W.events.length=0;
      if(evs.includes('scoop')){back++;break}
      // ball arriving at the left flipper zone slowly = good feed
      if(!hitFl&&b.x<-0.03&&b.x>-0.12&&b.y<0.23&&b.y>0.12){hitFl=true;flip++;break}
      if(evs.includes('outlane')){outl++;break}
      if(b.state!=='play')break;}
  }
  res.push({ang,sp,back,flip,outl});
}
res.sort((a,b)=>(b.flip-b.back*2-b.outl)-(a.flip-a.back*2-a.outl));console.log(res.slice(0,10).map(r=>JSON.stringify(r)).join('\n'));
