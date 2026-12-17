(async()=>{const errs=[];const oe=console.error;console.error=(...a)=>{errs.push(a.map(String).join(' '));oe(...a)};
 const E=pc.E;const bySan=s=>{const l=E.legal();return l.find(m=>E.san(m,l).replace(/[+#]/,'')===s)};
 pc.newGame({mode:'pvp',turnBoard:true});await run(1.5);
 for(const s of ['f3','e5','g4']){const m=bySan(s);let d=false;pc.playMove(m).then(()=>d=true);let t=0;while(!d&&t<15){await run(0.1);t+=0.1}}
 await run(0.6);out.black_view=snap();
 let d=false;pc.playMove(bySan('Qh4')).then(()=>d=true);let t=0;const shots=[3.2,5];let si=0;while(!d&&t<30){await run(0.1);t+=0.1;if(si<shots.length&&t>=shots[si]){out['mate'+si]=snap();si++}}
 out.mateDone=d;out.status=document.getElementById('status').textContent;out.end=document.getElementById('endCard').className;
 // undo, then a game against the computer with castling and captures
 pc.undo();await run(0.5);out.afterUndo=E.fen();
 pc.newGame({mode:'ai',human:1,level:3});await run(1);
 const seq=['e4','Nf3','Bc4','O-O','d3','Nc3','Bg5','Qd2','Rae1','h3'];let played=[];
 for(const s of seq){let m=bySan(s);if(!m){const l=E.legal();m=l[Math.floor(Math.random()*l.length)]}played.push(E.san(m,E.legal()));let d=false;pc.playMove(m).then(()=>d=true);let t=0;while(!d&&t<20){await run(0.1);t+=0.1}
   // wait for the computer
   t=0;while((pc.GAME.busy||E.side()!==1)&&!pc.GAME.over&&t<30){await run(0.1);t+=0.1}if(pc.GAME.over)break}
 out.moves=pc.GAME.sans.join(' ');out.played=played.join(' ');out.ai=snap();out.errs=errs;out.pageShot=true;return out})()
