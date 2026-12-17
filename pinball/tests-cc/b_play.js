(async()=>{const pb=window.__pb;const out={};const c=document.getElementById('c');
 pb.startGame();pb.setCam(0);
 let t=0,frames=0,maxBalls=0,log=[];const dt=1/60;const fl=pb.L.flL,fr=pb.L.flR,fu=pb.L.flU;let pulled=0;const G=pb.G;
 let last='';
 for(;t<(window.TMAX||240)&&G.mode==='play';t+=dt){
   const balls=pb.W.balls.filter(b=>b.state==='play');
   const inLane=balls.find(b=>b.x>0.243&&b.y<0.12&&Math.abs(b.vy)<0.05);
   if(inLane&&!pb.plunger.pulling){pb.plunger.pulling=true;pulled=t}
   if(pb.plunger.pulling&&t-pulled>0.3+Math.random()*0.7)pb.plungerRelease();
   let Lf=false,R=false,U=false;
   for(const b of balls){if(b.y<0.24&&b.y>0.13&&b.vy<0.3){if(b.x<-0.018)Lf=true;else R=true}
     if(b.x>0.12&&b.y>0.66&&b.y<0.76&&b.vy<0)U=true}
   const ph=(t%0.45)<0.14;fl.pressed=Lf&&ph;fr.pressed=R&&ph;fu.pressed=(R&&ph)||U;
   pb.tick(dt);maxBalls=Math.max(maxBalls,pb.W.balls.length);
   const key=[G.ball,G.pts.join('-'),G.games.join('-'),G.tour,G.rally,(G.lit||[]).join('+'),G.mb?'MB':''].join(' ');
   if(key!==last){last=key;if(log.length<140)log.push(t.toFixed(1)+' '+key+' '+G.score)}
   frames++;
   if(G.mode==='play'&&pb.W.balls.length===0){await new Promise(r=>setTimeout(r,2700))}
 }
 out.balls=pb.W.balls.map(b=>[b.state,b.x.toFixed(3),b.y.toFixed(3),b.vx.toFixed(2),b.vy.toFixed(2),b.h]);out.t=t;out.score=G.score;out.ball=G.ball;out.mode=G.mode;out.maxBalls=maxBalls;out.events=window.__evc;out.log=log;
 pb.frame(1/60);out.play=c.toDataURL('image/jpeg',0.85);
 return out})()
