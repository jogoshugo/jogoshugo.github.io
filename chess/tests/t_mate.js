(async()=>{const errs=[];const oe=console.error;console.error=(...a)=>{errs.push(a.map(String).join(' '));oe(...a)};
 const E=pc.E;const bySan=s=>{const l=E.legal();return l.find(m=>E.san(m,l).replace(/[+#]/,'')===s)};
 pc.newGame({mode:'ai',human:-1,level:0,replay:[]});pc.GAME.mode='pvp';pc.GAME.turnBoard=false;await run(1.5);
 for(const s of ['f3','e5','g4']){const m=bySan(s);let d=false;pc.playMove(m).then(()=>d=true);let t=0;while(!d&&t<15){await run(0.1);t+=0.1}}
 let d=false;pc.playMove(bySan('Qh4')).then(()=>d=true);let t=0;const shots=[4.5,6.5,8];let si=0;while(!d&&t<30){await run(0.1);t+=0.1;if(si<shots.length&&t>=shots[si]){out['mate'+si]=snap();si++}}
 out.t=t;out.mateDone=d;out.end=document.getElementById('endCard').className;await new Promise(r=>setTimeout(r,1500));out.errs=errs;out.pageShot=true;
 // promotion
 pc.newGame({mode:'pvp',turnBoard:false});pc.E.load('8/P6k/8/8/8/8/6K1/8 w - - 0 1');pc.GAME.moves=[];
 return out})()
