(async()=>{const pb=window.__pb;const out={};const c=document.getElementById('c');
 pb.startGame();for(let i=0;i<30;i++)pb.tick(1/60);
 const shot=(n,a,b)=>{pb.camAt(a,b);pb.frame(1/60);pb.frame(1/60);out[n]=c.toDataURL('image/jpeg',0.88)};
 shot('apron',[0,-0.25,0.45,40],[0,0.12,0]);
 shot('mid',[0,0.05,0.55,40],[0,0.55,0]);
 shot('top',[0,0.40,0.45,45],[0,0.85,0.02]);
 shot('stage',[0,0.55,0.35,40],[0,1.15,0.15]);
 shot('right',[-0.25,0.45,0.35,40],[0.15,0.65,0]);
 return out})()
