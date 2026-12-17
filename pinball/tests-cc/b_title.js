(async()=>{const pb=window.__pb;const out={};const c=document.getElementById('c');
 pb.frame(1/60);out.title=c.toDataURL('image/jpeg',0.85);
 pb.startGame();pb.setCam(0);for(let i=0;i<30;i++)pb.tick(1/60);pb.frame(1/60);pb.frame(1/60);out.player=c.toDataURL('image/jpeg',0.85);
 pb.setCam(2);pb.frame(1/60);pb.frame(1/60);out.high=c.toDataURL('image/jpeg',0.85);
 out.info=pb.info();out.pageShot=true;return out})()
