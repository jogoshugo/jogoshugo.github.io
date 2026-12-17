(async()=>{const pc=window.__pc;const out={};
 const snap=()=>{pc.render();return document.getElementById('c').toDataURL('image/jpeg',0.8)};
 out.title=snap();
 pc.newGame({mode:'pvp',turnBoard:false});
 // let the camera settle by stepping frames
 for(let i=0;i<90;i++)pc.frame(performance.now()+i*33);
 await new Promise(r=>setTimeout(r,300));
 for(let i=0;i<60;i++)pc.frame(performance.now()+3000+i*33);
 out.board=snap();out.pageShot=true;out.pieces=pc.PIECES().length;
 return out})()
