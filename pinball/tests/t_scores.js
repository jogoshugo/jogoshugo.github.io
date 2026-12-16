(async()=>{const pb=window.__pb;const out={};const wait=ms=>new Promise(r=>setTimeout(r,ms));
 await wait(300);out.modeAtStart=pb.SC.mode;
 for(let i=1;i<=12;i++){out['q'+i]=pb.qualifies(i*1000);if(pb.qualifies(i*1000))await pb.saveScore('Player'+i,i*1000)}
 out.n=pb.SC.list.length;out.top=pb.SC.list[0];out.last=pb.SC.list[9];out.lastId=pb.SC.lastId;
 out.rowsInDb=window.__sbRows.length;out.note=document.getElementById('boardNote').textContent;out.rows=document.querySelectorAll('#boardRows tr').length;
 out.calls=window.__sbCalls.length;out.keyOk=window.__sbCalls.every(c=>c[2]==='sb_publishable_test');
 out.me=document.querySelector('#boardRows tr.me td:nth-child(2)')?.textContent;
 return out})()
