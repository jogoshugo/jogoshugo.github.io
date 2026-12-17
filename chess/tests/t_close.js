(async()=>{
 pc.newGame({mode:'pvp',turnBoard:false});await run(2);
 const C=pc.CAM;C.pos.set(-1.2,1.6,5.2);C.look.set(-0.5,0.5,2.6);C.k=50;await run(0.5);out.whiteClose=snap();
 C.pos.set(1,1.8,-0.8);C.look.set(0.3,0.5,-3);await run(0.5);out.blackClose=snap();
 return out})()
