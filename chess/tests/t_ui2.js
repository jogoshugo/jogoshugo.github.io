(async()=>{pc.newGame({mode:'ai',human:1,level:1});await run(5);await new Promise(r=>setTimeout(r,1200));pc.render();out.pageShot=true;return out})()
