import {P} from './phys.mjs';const {W,L,physAdvance,newBall}=P;
// balls coming back down the tramline (and kicked up it from the outlane): do they reach the left inlane?
const res={};for(let k=0;k<60;k++){W.balls.length=0;W.events.length=0;const b=newBall(-0.264+0.03*(k%10)/9,0.80);b.vy=-0.3-1.5*Math.floor(k/10)/5;let seq=[];
  for(let t=0;t<6;t+=1/240){physAdvance(1/240);for(const e of W.events)if(['inlane','outlane','sling','drain','flipHit'].includes(e.type)&&seq[seq.length-1]!==e.type)seq.push(e.type);W.events.length=0;if(seq.length>=2||b.state!=='play')break}
  const key=seq.join('>');res[key]=(res[key]||0)+1}
console.log('down the lane:',JSON.stringify(res));
const r2={};for(let k=0;k<40;k++){W.balls.length=0;W.events.length=0;const b=newBall(-0.270+0.018*(k%8)/7,0.27);b.vy=3.0+0.1*Math.floor(k/8);let seq=[];
  for(let t=0;t<6;t+=1/240){physAdvance(1/240);for(const e of W.events)if(['orbit','spinner','lane','bumper','alley','inlane','outlane','standup'].includes(e.type)&&seq[seq.length-1]!==e.type)seq.push(e.type);W.events.length=0;if(seq.length>=3||b.state!=='play')break}
  const key=seq.join('>');r2[key]=(r2[key]||0)+1}
console.log('kickback:',JSON.stringify(r2));
