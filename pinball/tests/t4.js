// Autoplay check: sh pinball/tests/runshot.sh pinball/tests/t4.js
(async()=>{const pb=window.__pb;const out={};const c=document.getElementById('c');
 // headless autoplay: start a game, launch, flip when ball approaches flippers, run 150 s of sim
 pb.startGame();pb.setCam(0);
 const errs=[];const evc={};const origH=pb.handleEvents;
 let t=0,frames=0,maxBalls=0,scoreLog=[];const dt=1/60;
 const fl=pb.L.flL,fr=pb.L.flR;
 let pulled=false;
 const t0=performance.now();let simMs=0;
 for(;t<60&&pb.G.mode==='play';t+=dt){
   const balls=pb.W.balls.filter(b=>b.state==='play');
   // plunger
   const inLane=balls.find(b=>b.x>0.243&&b.y<0.12&&Math.abs(b.vy)<0.05);
   if(inLane&&!pb.plunger.pulling){pb.plunger.pulling=true;pulled=t}
   if(pb.plunger.pulling&&t-pulled>0.5+Math.random()*0.5)pb.plungerRelease();
   let L=false,R=false;
   for(const b of balls){if(b.y<0.24&&b.y>0.13&&b.vy<0.3){if(b.x<-0.018)L=true;else R=true}}
   fl.pressed=L;fr.pressed=R;
   const a=performance.now();pb.tick(dt);simMs+=performance.now()-a;
   maxBalls=Math.max(maxBalls,pb.W.balls.length);
   if(frames%1800===0)scoreLog.push([Math.round(t),pb.G.score,pb.W.balls.map(b=>`${b.state} ${b.x.toFixed(3)},${b.y.toFixed(3)} v ${b.vx.toFixed(2)},${b.vy.toFixed(2)}`).join('|')]);
   frames++;
   // emulate timers that use setTimeout: wait in real time occasionally
   if(pb.G.mode==='play'&&pb.W.balls.length===0){await new Promise(r=>setTimeout(r,2700));}
 }
 out.t=t;out.frames=frames;out.simMsPerFrame=simMs/frames;out.score=pb.G.score;out.ball=pb.G.ball;out.mode=pb.G.mode;out.act=pb.G.act;out.encore=pb.G.encore;out.maxBalls=maxBalls;out.scoreLog=scoreLog;
 out.events=window.__evc;out.drops=pb.G.dropsDown;
 pb.frame(1/60);out.game=c.toDataURL('image/jpeg',0.85);out.pageShot=true;
 return out})()
