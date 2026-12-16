(async()=>{const pb=window.__pb;await new Promise(r=>setTimeout(r,1500));const out={mode:pb.SC.mode,note:document.getElementById('boardNote').textContent};
 await pb.saveScore('Hugo',5000);out.after=pb.SC.list.map(e=>e.name+':'+e.score);out.note2=document.getElementById('boardNote').textContent;return out})()
