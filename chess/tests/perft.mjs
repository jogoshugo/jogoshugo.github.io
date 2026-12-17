import fs from 'fs';
const src=fs.readFileSync(new URL('../src/10_engine.js',import.meta.url),'utf8');
const E=new Function(src+';return engineFactory()')();
const cases=[['',[20,400,8902,197281]],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',[48,2039,97862]],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',[14,191,2812,43238]],['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',[6,264,9467]],['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',[44,1486,62379]]];
for(const [f,exp] of cases){E.load(f);exp.forEach((n,i)=>{const got=E.perft(i+1);console.log(got===n?'ok ':'BAD',i+1,got,n)})}
E.load();let t=Date.now();console.log(E.think({time:2000}),Date.now()-t);
E.load('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');console.log('mate in 1:',E.sqName(E.mFrom(E.think({depth:3}).move)),E.sqName(E.mTo(E.think({depth:3}).move)));
E.load();console.log(E.legal().map(m=>E.san(m,E.legal())).join(' '));
