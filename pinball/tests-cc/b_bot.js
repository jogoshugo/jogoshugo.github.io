(async()=>{const pb=window.__pb;const out={};const c=document.getElementById('c');
 pb.startGame();for(let i=0;i<30;i++)pb.tick(1/60);
 pb.camAt([0.0,0.62,0.30,36],[0,1.13,0.14]);
 const run=(n)=>{for(let i=0;i<n;i++)pb.frame(1/60)};
 run(20);out.bot_idle=c.toDataURL('image/jpeg',0.88);
 pb.setBotMode(pb.STG.anim||pb.STG.A,'swing');run(9);out.bot_sw1=c.toDataURL('image/jpeg',0.88);run(8);out.bot_sw2=c.toDataURL('image/jpeg',0.88);
 run(45);pb.setBotMode(pb.STG.anim||pb.STG.A,'cheer');run(30);out.bot_cheer=c.toDataURL('image/jpeg',0.88);
 run(100);pb.setBotMode(pb.STG.anim||pb.STG.A,'slump');run(40);out.bot_slump=c.toDataURL('image/jpeg',0.88);
 out.keys=Object.keys(pb.STG);
 return out})()
