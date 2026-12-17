(async()=>{const pb=window.__pb;const out={};const c=document.getElementById('c');const G=pb.G;
 pb.startGame();pb.setCam(0);for(let i=0;i<90;i++)pb.tick(1/60);
 for(let i=0;i<3;i++)pb.frame(1/20);out.n_day=c.toDataURL('image/jpeg',0.85);
 G.tour=3;pb.paintSurface(3);pb.stageTour(3);pb.refreshLamps();pb.STG.night=1;for(let i=0;i<3;i++)pb.frame(1/20);out.n_night=c.toDataURL('image/jpeg',0.85);
 G.wildT=10;G.flash=1;pb.STG.cheer=1.5;for(let i=0;i<3;i++)pb.frame(1/20);out.n_wild=c.toDataURL('image/jpeg',0.85);
 return out})()
