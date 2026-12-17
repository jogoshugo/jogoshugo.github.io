(async()=>{const pb=window.__pb;const out={log:[]};const c=document.getElementById('c');const G=pb.G;
 pb.startGame();pb.setCam(0);for(let i=0;i<60;i++)pb.tick(1/60);
 const sim=s=>{for(let i=0;i<s*60;i++)pb.tick(1/60)};
 const park=()=>{for(const b of pb.W.balls){if(b.state==='play'&&!(b.x>0.243&&b.y<0.3)){b.x=-0.112;b.y=0.195;b.vx=b.vy=0}}pb.L.flL.pressed=true};
 for(let ti=1;ti<=3;ti++){const t0=G.tour;let seq=[];
   for(let g=0;g<14&&G.tour===t0;g++){pb.pointTo(0,'TEST');seq.push(G.pts.join('-')+'/'+G.games.join('-'));park();sim(0.2)}
   out.log.push(seq.join(' '),['tour',G.tour,'lap',G.lap,'mb',G.mbActive,'score',G.score]);
   sim(6);out.log.push(['mb balls',pb.W.balls.length]);
   for(let i=0;i<6;i++)pb.frame(1/20);out['tour'+ti]=c.toDataURL('image/jpeg',0.85);
   // end the multiball: let two balls drain
   G.saveT=0;let n=0;for(const b of pb.W.balls){if(n++<pb.W.balls.length-1){b.x=0;b.y=0.06;b.vx=0;b.vy=-1}}park();sim(2);
   out.log.push(['post mb',G.mbActive,'balls',pb.W.balls.length,'rally',G.rally,'ball',G.ball,'mode',G.mode]);
 }
 out.final=[G.tour,G.lap,G.ball,G.mode,G.score];
 return out})()
