import {P} from './phys.mjs';const {W,L,physAdvance,newBall}=P;
const run=(mk,keys,T=8)=>{const res={};for(let k=0;k<40;k++){W.balls.length=0;W.events.length=0;for(const f of W.flippers){f.pressed=false}const b=mk(k);let seq=[];
  for(let t=0;t<T;t+=1/240){physAdvance(1/240);for(const e of W.events)if(keys.includes(e.type)&&seq[seq.length-1]!==e.type)seq.push(e.type);W.events.length=0;if(seq.length>=3||b.state==='drain')break}
  const key=seq.join('>')||('none@'+b.x.toFixed(2)+','+b.y.toFixed(2));res[key]=(res[key]||0)+1}return JSON.stringify(res)};
// 1) lob ramp: enter at a range of speeds
console.log('ramp :',run(k=>{const b=newBall(L.rampX+(k%5-2)*0.004,0.59);b.vy=1.2+0.08*k;return b},['rampStart','rampFail','rampDone','inlane','outlane','flipHit','sling']));
// 2) umpire's chair kick-out
console.log('chair:',run(k=>{const b=newBall(L.scoop.x-0.01+(k%5)*0.004,L.scoop.y-0.02);b.vx=0.3;b.vy=0.8+0.02*k;return b},['scoop','scoopKick','flipHit','sling','outlane','inlane','drain']));
// 3) right alley -> volley racket (no flip): where does the ball go?
console.log('alley:',run(k=>{const b=newBall(0.200+0.03*(k%6)/5,0.80);b.vy=-0.2-0.03*k;return b},['alley','scoop','sling','inlane','outlane','flipHit','drain']));
// 4) top lanes -> ?
console.log('lanes:',run(k=>{const b=newBall(L.topLanes[k%3],0.96);b.vy=-0.2-0.02*k;return b},['lane','bumper','alley','orbit','scoop','standup','rampStart','spinner','drop','inlane','outlane'],10));
