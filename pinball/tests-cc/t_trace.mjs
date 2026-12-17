import {P} from './phys.mjs';const {W,L,physAdvance,plunger,plungerRelease,serveBall}=P;
const pull=+process.argv[2]||0.6;W.balls.length=0;const b=serveBall();for(let t=0;t<0.5;t+=1/120)physAdvance(1/120);
plunger.pull=pull;plungerRelease();let n=0;
for(let t=0;t<4;t+=1/120){physAdvance(1/120);const ev=W.events.map(e=>e.type+(e.a!==undefined&&typeof e.a!=='object'?e.a:'')).filter(x=>!x.startsWith('wall'));W.events.length=0;
  if(n++%6===0||ev.length)console.log(t.toFixed(2),b.state,b.x.toFixed(3),b.y.toFixed(3),'v',b.vx.toFixed(2),b.vy.toFixed(2),ev.join(','));if(b.state!=='play'&&b.state!=='ramp')break}
