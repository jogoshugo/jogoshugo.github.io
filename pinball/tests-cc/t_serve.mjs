import {P} from './phys.mjs';const {W,L,physAdvance,plunger,plungerRelease,serveBall}=P;
// where does a serve end up for each plunger pull?
for(let pull=0.3;pull<=1.001;pull+=0.05){const out={};
  for(let k=0;k<8;k++){W.balls.length=0;W.events.length=0;const b=serveBall();for(let t=0;t<0.5;t+=1/120)physAdvance(1/120);
    plunger.pull=pull+k*0.004;plungerRelease();let first='none';
    for(let t=0;t<5;t+=1/120){physAdvance(1/120);for(const e of W.events){if(first==='none'&&['lane','bumper','orbit','alley','standup','drop','rampStart'].includes(e.type))first=e.type+(e.type==='lane'?e.a:'')}W.events.length=0;if(first!=='none')break}
    if(first==='none')first=`none(${b.x.toFixed(2)},${b.y.toFixed(2)})`;out[first]=(out[first]||0)+1}
  console.log(pull.toFixed(2),JSON.stringify(out))}
