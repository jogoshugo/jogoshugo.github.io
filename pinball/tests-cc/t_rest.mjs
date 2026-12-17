import {P} from './phys.mjs';const {W,L,physAdvance,newBall}=P;
// slow balls dropped down the right alley: none may come to rest
let rest=0,spots={};for(let k=0;k<60;k++){W.balls.length=0;const b=newBall(0.205+0.028*(k%7)/6,0.80+0.002*(k%5));b.vy=-0.02*(k%9);let still=0;
  for(let t=0;t<8;t+=1/240){physAdvance(1/240);W.events.length=0;if(b.state!=='play')break;if(Math.hypot(b.vx,b.vy)<0.01)still+=1/240;else still=0;if(still>1.5){rest++;const key=b.x.toFixed(2)+','+b.y.toFixed(2);spots[key]=(spots[key]||0)+1;break}}}
console.log('rest',rest,JSON.stringify(spots));
