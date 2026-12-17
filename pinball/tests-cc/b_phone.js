(async()=>{const pb=window.__pb;const out={};
 pb.startGame();for(let i=0;i<90;i++)pb.tick(1/60);
 document.getElementById('start').style.transition='none';
 pb.setCam(innerWidth>innerHeight?1:0);document.getElementById('dmd').style.transition='none';for(let i=0;i<4;i++)pb.frame(1/20);out.pageShot=true;out.touch=document.body.className;out.b=pb.W.balls.map(b=>[b.state,b.x.toFixed(2),b.y.toFixed(2)]);out.cam=[pb.camera.position.toArray().map(v=>+v.toFixed(2)),pb.camera.fov];return out})()
