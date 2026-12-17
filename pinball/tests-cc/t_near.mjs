import {P} from './phys.mjs';const {W,L,physAdvance,newBall}=P;
const [x,y]=[+process.argv[2],+process.argv[3]];
for(const s of W.segs||[]){const d=Math.min(Math.hypot(s.x1-x,s.y1-y),Math.hypot(s.x2-x,s.y2-y));if(d<0.05)console.log('seg',s.x1.toFixed(3),s.y1.toFixed(3),s.x2.toFixed(3),s.y2.toFixed(3),s.r,s.oneWay?'oneway':'')}
for(const c of W.circles||[]){if(Math.hypot(c.x-x,c.y-y)<0.05)console.log('circ',c.x.toFixed(3),c.y.toFixed(3),c.r)}
W.balls.length=0;const b=newBall(0.2225,0.80);b.vy=-0.16;let n=0;for(let t=0;t<6;t+=1/240){physAdvance(1/240);if(n++%60==0)console.log(t.toFixed(2),b.x.toFixed(4),b.y.toFixed(4),b.vx.toFixed(3),b.vy.toFixed(3))}
