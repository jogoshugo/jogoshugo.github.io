import {P} from './phys.mjs';const {W,L,physAdvance,newBall,CX}=P;
// roll a ball down each inlane and flip at a range of moments: which shot does each timing make?
const KEY=['lane','bumper','orbit','alley','standup','drop','rampStart','scoop','spinner','sling','outlane','drain'];
for(const side of [-1,1]){const f=side<0?L.flL:L.flR;console.log(side<0?'LEFT flipper':'RIGHT flipper');const hist={};
  for(let d=0.95;d<1.32;d+=0.004){W.balls.length=0;W.events.length=0;f.pressed=false;for(let t=0;t<0.3;t+=1/240)physAdvance(1/240);
    const b=newBall(side<0?CX-0.207:-0.036-(CX-0.207),0.30);let first='none',tf=-1,hit=false,seq=[];
    for(let t=0;t<4;t+=1/240){if(t>=d&&tf<0){f.pressed=true;tf=t}if(tf>=0&&t>tf+0.25)f.pressed=false;physAdvance(1/240);
      for(const e of W.events){if(e.type==='flipHit')hit=true;if(tf>=0&&KEY.includes(e.type)){const n=e.type+(e.type==='lane'||e.type==='drop'||e.type==='standup'?e.a:'');if(seq[seq.length-1]!==n)seq.push(n)}}W.events.length=0;if(seq.length>=2||b.state==='drain')break}
    const k=seq.join('>')||'none';hist[k]=(hist[k]||[]);hist[k].push(d.toFixed(3))}
  for(const k in hist)console.log('  ',k.padEnd(28),hist[k].length,hist[k][0],'..',hist[k][hist[k].length-1])}
