// node tests/shots.cjs <d|p|l> <step,step> : opens the built game, runs the steps with the clock stopped and saves pictures to /tmp/emp_*.png
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),dir=__dirname+'/..';
const srv=http.createServer((q,r)=>{const f=dir+(q.url==='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':'text/html'});r.end(fs.readFileSync(f))}).listen(0);
const steps={
 title:()=>{},
 start:()=>{__g.set.humans=1;__g.set.rivals=3;__g.start(7);document.querySelector('.cmds [data-c]')?.click();T(1)},cmd:()=>{__g.set.humans=1;__g.set.rivals=3;__g.start(7);T(1)},
 air:()=>{const G=__g.G,p=G.P[0];p.tech.army=1;p.gold=300;p.oil=9;G.round=30;p.cool=0;const s=window.S0='fra';G.T[s].o=0;Object.assign(G.T[s].b,{airfield:2,market:1,factory:1});Object.assign(G.T[s],{f:3,fd:0,u:{i:4,a:0,t:1}});for(const n of['deu','ibe'])Object.assign(G.T[n],{o:1,f:1,u:{i:5,a:0,t:1}});G.T.deu.b.walls=1;G.T.deu.b.flak=2;G.T.fra.b.flak=1;__g.show();__g.view.goTo(s,6,true);document.querySelector('#toast').classList.remove('on');T(3)},aclose:()=>{const l=__e.SITE[S0].lot[2];__e.V.gx=l.x;__e.V.gz=l.z;__e.V.gd=3.6;T(6)},gun:()=>{const l=__e.SITE.fra.lot[3];__e.V.gx=l.x;__e.V.gz=l.z;__e.V.gd=2.6;T(6)},bld:()=>{const e=document.querySelector('#panel');e.scrollTop=9999},apan:()=>{__g.select(S0);T(1)},fly:()=>{__g.openFly('fra','deu');T(.3)},raid:()=>{__g.R.owned(__g.G,0);__g.select(null);__g.stage({kind:'raid',p:0,a:'fra',b:'deu',n:4,was:1,gone:1,shot:1,hit:{i:2,a:0,t:0}});T(+(1.9))},raid2:()=>T(1.1),pow:()=>{T(9);__g.commander()},mis:()=>{__g.missions()},
 sel:()=>{__g.select(__g.G.P[0].cap);T(1)},
 near:()=>{__g.view.goTo(__g.G.P[0].cap,9,true);T(.1)},
 far:()=>{__g.select(null);__g.view.goTo(__g.G.P[0].cap,34,true);T(.1)},
 order:()=>{const g=__g,a=g.G.P[0].cap,b=[...g.R.LAND[a]].find(b=>g.G.T[b].u.i>0)||[...g.R.LAND[a]][0];g.openOrder(a,b);T(.5)},
 send:()=>{__g.send();T(4)},more:()=>{T(5)},rest:()=>{T(20)},
 tech:()=>{document.querySelector('#tech').click()},menu:()=>{document.querySelector('#menu').click()},how:()=>{document.querySelector('#menu').click();document.querySelector('#m2').click()},
 empty:()=>{const G=__g.G;G.T[G.P[0].cap].u={i:1,a:0,t:0};const b=[...__g.R.LAND[G.P[0].cap]][0];__g.openOrder(G.P[0].cap,b);document.querySelector('[data-do=all]').click();T(.2)},
 barr:()=>{document.querySelector('#panel [data-k=barracks],#panel [data-b=barracks]').click();T(.2)},
 free:()=>{const G=__g.G;__g.select(__g.R.IDS.find(i=>G.P[0].known.includes(i)&&G.T[i].site));T(.2)},
 port:()=>{const G=__g.G,R=__g.R,p=G.P[0];G.round=30;p.gold=400;const s=R.IDS.find(i=>['ita','ibe','gbr','jpn','bra'].includes(i)&&G.T[i].o!==0);G.T[s].o=0;Object.assign(G.T[s].b,{port:2,market:1});Object.assign(G.T[s],{w:2,u:{i:7,a:0,t:2}});window.S0=s;__g.show();__g.view.goTo(s,8,true);T(6)},close:()=>{const h=__e.SITE[S0].har;__e.V.gx=h.x;__e.V.gz=h.z;__e.V.gd=4.6;document.querySelector('#toast').classList.remove('on');T(6)},psel:()=>{__g.select(S0);T(1)},
 sea:()=>{const G=__g.G,R=__g.R,b=[...R.SEA[S0]].find(n=>R.bySea(S0,n)&&G.T[n].o!==0);G.T[b].o=1;G.T[b].w=2;G.T[b].u={i:3,a:0,t:0};G.P[0].known.push(b);__g.show();window.S1=b;__g.openOrder(S0,b);T(.3)},
 fight:()=>{const g=__g,ev={kind:'sunk',p:0,a:S0,b:S1,u:{i:4,a:0,t:0,w:2},was:1,gone:1,left:1,sunk:{i:2,a:0,t:0}};g.select(null);g.stage(ev);T(2.7)},
 dip:()=>{const G=__g.G,p=G.P[0];G.round=30;p.met=[1,2,3];p.gold=90;G.P.forEach((q,i)=>i&&(G.mood[i]={0:[0,30,-20,-60][i]}));__g.D.signTruce(G,1,0,0);__g.D.signTruce(G,1,2,0);__g.show();__g.talk()},war:()=>{__g.G.P[0].gold=300;document.querySelectorAll('[data-k=war]')[0].click()},prop:()=>{__g.D.offer(__g.G,2,0,15);__g.proposal()},
 rich:()=>{const G=__g.G;const p=G.P[0];p.gold=400;p.oil=9;p.tech={army:2,eco:1,know:0};p.branch='army';const T0=G.T[p.cap];T0.b={market:2,lab:1,barracks:1,factory:1,walls:2};T0.u={i:5,a:1,t:2};__g.show();__g.select(p.cap);T(.3)},
 all:()=>{const G=__g.G;G.P[0].known=[...__g.R.IDS];G.P[0].tech.know=3;__g.select(null);__g.show();__g.view.goTo('ita',60,true);T(.2)},
 mine:()=>{const G=__g.G,s=__g.R.IDS.find(i=>G.T[i].site==='mine');__g.view.goTo(s,7,true);T(.1)},dish:()=>{const G=__g.G,s=__g.R.IDS.find(i=>G.T[i].site==='lab');__g.view.goTo(s,7,true);T(.1)},
 mount:()=>{__g.view.goTo('irn',8,true);T(.1)},
 won:()=>{const G=__g.G;__g.R.IDS.forEach((id,i)=>{if(i<30)G.T[id].o=0});G.over={p:0,how:'domination'};__g.next()},
 dusk:()=>{__g.G.round=6;__g.show({instant:true})},lost:()=>{__g.G.over={p:1,how:'domination'};__g.next()},
 two:()=>{__g.set.humans=2;__g.set.rivals=1;__g.start(9)},
 pt:()=>{localStorage.setItem('erLang','pt')}};
(async()=>{const which=process.argv[2]||'d';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const o=which==='d'?{viewport:{width:1280,height:720}}:{viewport:which==='p'?{width:390,height:844}:{width:844,height:390},isMobile:true,hasTouch:true};const pg=await b.newPage(o);
pg.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall/.test(m.text())&&console.log(m.text().slice(0,600)));pg.on('pageerror',e=>console.log('PAGE ERROR',e.stack.slice(0,500)));
await pg.addInitScript(l=>{window.__stop=true;if(l)localStorage.setItem('erLang',l);let t=50;window.T=s=>{for(let i=0;i<s/.05;i++){t+=.05;__e.sim(t,.05);__e.units(t)}};window.D=()=>{__e.draw(t,.001);__e.draw(t+.002,.001)}},process.env.LG||'');
await pg.addInitScript(()=>localStorage.setItem('empireIntro','1'));await pg.goto('http://localhost:'+srv.address().port);await pg.waitForFunction(()=>window.__ready,null,{timeout:40000});await pg.waitForFunction(()=>window.__art,null,{timeout:40000});await pg.evaluate(()=>{__e.ART.uArt.value=__e.ART.uSky.value=1;__e.draw(50,.001)});await pg.addStyleTag({content:'*{transition:none!important;animation:none!important}'});await pg.evaluate(()=>{__e.V.intro=0});
let n=0;for(const s of(process.argv[3]||'title').split(',')){const quiet=s.endsWith('!'),k=s.replace('!','');await pg.evaluate(steps[k]);await pg.waitForTimeout(60);if(quiet)continue;await pg.evaluate(()=>D());await pg.waitForTimeout(80);await pg.screenshot({path:`/tmp/emp_${which}_${n++}_${k}.jpg`,quality:85,type:'jpeg'});console.log(which,k)}
await b.close();srv.close()})();
