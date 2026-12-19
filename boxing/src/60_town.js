// ===================== THE TOWN: life simulation hub =====================
const PLACES=[
  {id:'home',name:'Home',x:20,w:170,col:'#8a6a50',roof:'#5a3a2a'},
  {id:'market',name:'Market',x:200,w:150,col:'#3a7a5a',roof:'#d1262e'},
  {id:'park',name:'Park',x:360,w:150,park:true},
  {id:'gym',name:"Sal's Gym",x:520,w:170,col:'#7a4a3a',roof:'#3a2a24'},
  {id:'arena',name:'Arena',x:700,w:180,col:'#3a3a6a',roof:'#d1262e'},
  {id:'alley',name:'Alley',x:886,w:70,col:'#2a2228',alley:true}];
function partSky(p){return[['#6ab0e8','#f8e0b0'],['#4a90d8','#c8e0f0'],['#2a2a5a','#f08a5a'],['#0a0c1c','#2a2a48']][p]}
function placeOpen(id){if(S.part>=3)return id==='home';if(id==='alley')return S.part===2;return true}
const TOWN={hud:true,t:0,hover:null,place:null,pt:0,
  enter(first){this.t=0;this.place=null;this.ceremony=null;startMusic('town');closePanel();if(first!=='quiet')checkStoryEvents();if(scene===TOWN)this.reopen()},
  reopen(){closePanel();updateHud();this.ceremony=null;if(this.place){this.place=null;startMusic('town')}
    const btns=PLACES.map(p=>`<button class="b small ${placeOpen(p.id)?'':'dark'}" data-a="go" data-v="${p.id}" ${placeOpen(p.id)?'':'disabled'}>${p.name}</button>`).join('');
    view.innerHTML=`<div style="position:absolute;left:0;right:0;bottom:6px;text-align:center">${btns}</div>`;
    panelActs={go:id=>this.go(id)};
    if(S.part>=3&&!dlg.open)toast(tl('🌙 It\'s night. Go home to sleep.','🌙 É noite. Vai para casa dormir.'))},
  go(id){if(!placeOpen(id))return;sfx('click');
    if(id==='home')setScene(HOME);else if(id==='gym')setScene(GYM);else if(id==='market')openMarket();else if(id==='park')openPark();else if(id==='arena')openArena();else if(id==='alley')openAlley()},
  pointerMove(x,y){this.hover=null;if(this.place){cv.style.cursor='default';return}for(const p of PLACES)if(x>p.x&&x<p.x+p.w&&y>150&&y<430)this.hover=p.id;cv.style.cursor=this.hover&&placeOpen(this.hover)?'pointer':'default'},
  pointerDown(x,y){if(this.place||dlg.open||view.querySelector('.panel'))return;for(const p of PLACES)if(x>p.x&&x<p.x+p.w&&y>150&&y<430)this.go(p.id)},
  leave(){cv.style.cursor='default'},
  update(dt){this.t+=dt;this.pt+=dt},
  draw(c){if(this.place)drawPlace(c,this.place,this.pt,S.part);else drawTown(c,this.t,S.part,this.hover)}};

function drawTown(c,t,part,hover){const sk=partSky(part);sky(c,sk[0],sk[1],430);
  if(part<3){c.fillStyle=part===2?'#ffb060':'#fff4c0';c.beginPath();c.arc(part===0?140:part===1?480:820,part===2?300:90,34,0,7);c.fill()}
  else{c.fillStyle='#fff';for(let i=0;i<40;i++){c.fillRect((i*137)%W,(i*71)%200,2,2)}c.fillStyle='#f4f1d0';c.beginPath();c.arc(800,80,24,0,7);c.fill()}
  // far skyline
  c.fillStyle=part>=2?'#2a2440':'#8aa0c0';for(let i=0;i<16;i++){const h=60+((i*53)%90);c.fillRect(i*62,330-h,54,h+20)}
  // sidewalk & road
  c.fillStyle='#9a948a';c.fillRect(0,420,W,26);c.fillStyle='#3a3a42';c.fillRect(0,446,W,94);c.fillStyle='#e8d870';for(let i=0;i<W;i+=80)c.fillRect(i+10,490,44,5);
  for(const p of PLACES){const on=hover===p.id&&placeOpen(p.id),dim=!placeOpen(p.id);c.save();if(dim)c.globalAlpha=.55;
    if(p.park){c.fillStyle='#4a9a4a';c.fillRect(p.x,380,p.w,42);for(let i=0;i<3;i++){const x=p.x+25+i*50;c.fillStyle='#5a3a20';c.fillRect(x-4,320,8,70);c.fillStyle=['#3a8a3a','#4aa04a','#2f7a3a'][i];c.beginPath();c.arc(x,310,30,0,7);c.fill()}
      c.fillStyle='#6a4a2a';c.fillRect(p.x+40,392,70,8);c.fillRect(p.x+46,400,5,14);c.fillRect(p.x+100,400,5,14)}
    else if(p.alley){c.fillStyle='#1a1418';c.fillRect(p.x,220,p.w,200);c.fillStyle='#120e12';c.fillRect(p.x+10,260,p.w-20,160);c.fillStyle=part===2?'#ffd56a':'#555';c.beginPath();c.arc(p.x+p.w/2,250,5,0,7);c.fill()}
    else{const top=p.id==='arena'?170:p.id==='gym'?200:230;c.fillStyle=p.col;c.fillRect(p.x,top,p.w,420-top);
      if(p.id==='home'){c.fillStyle=p.roof;c.beginPath();c.moveTo(p.x-10,top);c.lineTo(p.x+p.w/2,top-60);c.lineTo(p.x+p.w+10,top);c.fill();
        if(S&&S.family.bought.includes('house')){c.fillStyle='#e9d8b8';c.fillRect(p.x,top,p.w,420-top);c.fillStyle='#2a6ad0';c.beginPath();c.moveTo(p.x-10,top);c.lineTo(p.x+p.w/2,top-70);c.lineTo(p.x+p.w+10,top);c.fill()}}
      else if(p.id==='arena'){c.fillStyle=p.roof;c.beginPath();c.ellipse(p.x+p.w/2,top,p.w/2+6,34,0,Math.PI,0);c.fill()}
      else{c.fillStyle=p.roof;c.fillRect(p.x-6,top-10,p.w+12,14)}
      // windows
      c.fillStyle=part>=2?'#ffe08a':'#bcd8ea';for(let r=0;r<2;r++)for(let i=0;i<3;i++)c.fillRect(p.x+18+i*(p.w-36)/3,top+20+r*56,(p.w-36)/3-14,38);
      c.fillStyle='#2a1a12';c.fillRect(p.x+p.w/2-20,360,40,60);
      if(p.id==='market'){c.fillStyle='#f4f1ea';for(let i=0;i<p.w;i+=24){c.fillStyle=i%48?'#f4f1ea':'#d1262e';c.fillRect(p.x+i,top+130,24,18)}}}
    // sign
    const sy=p.park?268:p.alley?204:(p.id==='arena'?128:p.id==='gym'?172:p.id==='home'?150:202);
    c.font='900 17px Impact,"Arial Black",sans-serif';const tw=c.measureText(p.name).width+20;
    c.fillStyle=on?'#ffd56a':'rgba(20,16,28,.85)';rr(c,p.x+p.w/2-tw/2,sy-14,tw,28,8);c.fill();c.strokeStyle='#ffd56a';c.lineWidth=2;c.stroke();
    textC(c,p.name,p.x+p.w/2,sy+1,17,on?'#1d0f08':'#ffd56a','900','center',false);c.restore()}
  // the hero standing in the street
  if(S){const L=S.look;drawPerson(c,470+Math.sin(t*.5)*6,470,.8,1,{skin:L.skin,hairStyle:L.hairStyle,hairCol:L.hairCol,shirt:'#d1262e',pants:'#2a2a3a',beard:L.beard},{t,belt:isChamp()})}
  if(part===3){c.fillStyle='rgba(5,8,25,.35)';c.fillRect(0,0,W,H)}}

// ---------- time passes ----------
function spendTime(n=1){S.part=Math.min(3,S.part+n);saveGame();updateHud()}
function useEnergy(e){S.energy=clamp(S.energy-e,0,maxEnergy());updateHud()}
function earn(m){S.money+=m;if(m>0)sfx('coin');updateHud()}
function newDay(){S.day++;S.part=0;const hungry=S.food<25;S.energy=hungry?65:maxEnergy();S.food=Math.max(0,S.food-30);S.shakesToday=0;S.family.timeToday=false;S.flags.gymToday=0;
  const msgs=[];if(hungry)msgs.push(tl('😟 You went to bed hungry: only 65 energy today.','😟 Foste dormir com fome: só 65 de energia hoje.'));
  if(S.day>=S.family.nextBill){S.family.nextBill+=BILL_DAYS;
    if(S.money>=BILL){S.money-=BILL;S.family.bills++;msgs.push(tl(`🧾 You paid the family's weekly bills ($${BILL}). Mom smiles.`,`🧾 Pagaste as contas da semana da família ($${BILL}). A mãe sorri.`))}
    else msgs.push(tl(`🧾 You couldn't pay the weekly bills ($${BILL}). Mom looks worried...`,`🧾 Não conseguiste pagar as contas da semana ($${BILL}). A mãe parece preocupada...`))}
  saveGame();return msgs}

// ---------- story events that trigger in town ----------
function hereReopen(){if(scene&&scene.reopen&&!dlg.open)scene.reopen()}
function checkStoryEvents(){if(dlg.open)return;
  if(S.flags.intro&&!S.flags.meet&&S.day>=3&&scene===TOWN){S.flags.meet=true;saveGame();
    say([{who:'none',text:'On your way through the park, a book falls at your feet. Two people come running...'},
      {who:'lena',text:"Oh, sorry! That's mine. Hey... aren't you the one who trains at Sal's gym?"},
      {who:'leo',text:"Ha! I told you it was. We saw you jogging every morning."},
      {who:'none',text:'Lena and Leo study at the school nearby. You could get to know one of them better...',choices:[
        {t:'Talk more with Lena',f:()=>{S.partner='lena';S.rel.lena=10;saveGame();say([{who:'lena',text:"I'm Lena. Come by the park sometime, {name}. I'd like that."}],hereReopen)}},
        {t:'Talk more with Leo',f:()=>{S.partner='leo';S.rel.leo=10;saveGame();say([{who:'leo',text:"I'm Leo. Come find me at the park sometime, {name}!"}],hereReopen)}},
        {t:'Just be friends with both',f:()=>{S.partner=null;S.flags.single=true;saveGame();say([{who:'lena',text:'Good luck with the boxing, {name}!'}],hereReopen)}}]}]);return}
  if(S.toursWon.includes('world')&&!S.ended&&familyPct()>=100){ending();return}
  if(S.toursWon.includes('world')&&!S.flags.worldFamilyHint&&familyPct()<100){S.flags.worldFamilyHint=true;saveGame();
    say([{who:'sal',text:'World Champion. I always knew it, kid.'},{who:'sal',text:"But you didn't start this for a belt. Go finish what you started: help your family all the way. Then your story is complete."},{who:'none',text:tl("🏠 Tip: at Home you can pay the family's bills weeks ahead.",'🏠 Dica: em Casa podes pagar as contas da família com semanas de avanço.')}])}}

// ---------- HOME ----------
const HOME={hud:true,t:0,
  enter(){this.t=0;this.party=0;this.night=0;startMusic('home');this.reopen()},
  reopen(){updateHud();const F=S.family,eat=S.groceries>0&&S.food<100,ft=!F.timeToday&&S.part<3;
    const goals=FAMILY_GOALS.map(g=>{const own=F.bought.includes(g.id);return`<div class="card ${own?'done':S.money<g.cost?'off':''}" data-a="${own?'':'buy'}" data-v="${g.id}"><b>${own?'✅ ':''}${g.name}</b>${own?g.say:`<span class="${S.money>=g.cost?'c':'r'}">$${g.cost}</span> · ${tl('Family','Família')} +${g.pct}%`}</div>`}).join('');
    const extra=S.legend?LEGEND_BUYS.map(g=>{const own=S.flags['lb_'+g.id];const lock=g.couple&&!S.couple;return`<div class="card ${own?'done':(S.money<g.cost||lock)?'off':''}" data-a="${own||lock?'':'lbuy'}" data-v="${g.id}"><b>${own?'✅ ':''}${g.name}</b>${lock?tl('Only when you are a couple','Só quando estiverem a namorar'):own?g.say:`<span class="${S.money>=g.cost?'c':'r'}">$${g.cost}</span>`}</div>`}).join(''):'';
    panel(`<h2>${tl('Home','Casa')}</h2><p class="sub">${tl('Family helped','Família ajudada')}: <b>${familyPct()}%</b> ${bar(familyPct(),100,'g')} · ${tl('Meals in the cupboard','Refeições no armário')}: <b>${S.groceries}</b> · ${tl(`Bills ($${BILL}) due on day ${F.nextBill}`,`Contas ($${BILL}) a pagar no dia ${F.nextBill}`)}</p>
      <button class="b" data-a="eat" ${eat?'':'disabled'}>🍲 ${tl('Eat a meal','Comer uma refeição')}</button>
      <button class="b" data-a="time" ${ft?'':'disabled'}>👨‍👩‍👧‍👦 ${tl('Family time','Tempo em família')}</button>
      ${F.bills<10?`<button class="b" data-a="bill" ${S.money>=BILL?'':'disabled'}>🧾 ${tl(`Pay next week's bills now ($${BILL})`,`Pagar já as contas da próxima semana ($${BILL})`)}</button>`:''}
      <button class="b red" data-a="sleep">😴 ${tl('Sleep','Dormir')}${S.part<3?tl(' (end the day)',' (acabar o dia)'):''}</button>
      <h3>${tl('Help the family','Ajudar a família')}</h3><div class="grid">${goals}</div>
      <p class="sub">${tl('Also counts','Também conta')}: ${tl('family time','tempo em família')} (${Math.min(10,F.time)}/10) ${tl('and weeks of bills paid','e semanas de contas pagas')} (${Math.min(10,F.bills)}/10).</p>
      ${S.legend?`<h3>${tl('Champion life','Vida de campeão')}</h3><div class="grid">${extra}</div>`:''}
      <div class="foot"><button class="b dark" data-a="out">⬅ ${tl('Go out','Sair')}</button></div>`,
    {eat:()=>{S.groceries--;const f=S.family.bought.includes('fridge')?55:40;S.food=Math.min(100,S.food+f);S.energy=Math.min(maxEnergy(),S.energy+5);sfx('good');toast(tl(`🍲 Yum! Food +${f}`,`🍲 Que bom! Comida +${f}`));saveGame();this.reopen()},
     time:()=>familyTime(),bill:()=>payBillAhead(),sleep:()=>this.sleep(),out:()=>setScene(TOWN),buy:id=>buyGoal(id),lbuy:id=>legendBuy(id)});},
  sleep(){if(this.night)return;closePanel();this.night=1;const msgs=newDay();setTimeout(()=>{this.night=0;if(!S||scene!==HOME)return;msgs.forEach(m=>toast(m));toast(`☀️ ${tl('Day','Dia')} ${S.day}`);sfx('up');updateHud();setScene(TOWN)},1100)},
  update(dt){this.t+=dt},
  draw(c){drawHome(c,this.t,S,S.part>=2);const P=PEOPLE;drawPerson(c,700,470,1,-1,P.mom.look,{t:this.t});drawPerson(c,330,440,1,1,P.bia.look,{t:this.t,ph:1});drawPerson(c,410,440,1,1,P.tito.look,{t:this.t,ph:2});
    if(this.party||isChamp()&&!this.night)drawPerson(c,560,470,1.05,1,heroLook(),{t:this.t,belt:true,wave:!!this.party,mouth:'smile'});
    if(this.party)confetti(c,this.t);
    if(this.night){c.fillStyle='rgba(0,0,10,.85)';c.fillRect(0,0,W,H);textC(c,'Zzz...',480,270,60,'#fff')}}};
const FAMILY_TALK=[
  [{who:'tito',text:"{name}! Show me how to punch! Like this? Pow! Pow!"},{who:'hero',text:'Keep your thumb outside your fist, little champ. There you go!'}],
  [{who:'bia',text:'I got a gold star at school today! Teacher said I read the best in class.'},{who:'hero',text:"That's my sister! I'm so proud of you, Bia."}],
  [{who:'mom',text:'Sit down, {name}. I made your favourite soup.'},{who:'hero',text:"Thanks, Mom. One day you won't have to work so hard. I promise."}],
  [{who:'none',text:'You play hide and seek with Bia and Tito until everyone is laughing too hard to hide.'}],
  [{who:'bia',text:"When you're champion, will you still play with us?"},{who:'hero',text:'Every single day. Champions keep their promises.'}],
  [{who:'mom',text:'Your father would be so proud of you. He had that same stubborn heart.'}],
  [{who:'tito',text:'I told everyone at school my brother is going to be the best boxer in the world!'}],
  [{who:'none',text:'You help Mom fold the laundry while the kids tell you everything about their day.'}]];
function familyTime(){if(S.family.timeToday||S.part>=3)return;S.family.time++;S.family.timeToday=true;spendTime(1);sfx('heart');const k=(S.family.time-1)%FAMILY_TALK.length;
  say(FAMILY_TALK[k].concat([{who:'none',text:tl(`❤️ Family time ${Math.min(10,S.family.time)}/10. Your heart feels stronger.`,`❤️ Tempo em família ${Math.min(10,S.family.time)}/10. O teu coração fica mais forte.`)}]),()=>{saveGame();checkStoryEvents();if(!dlg.open)HOME.reopen()})}
// paying ahead covers the next week: the due day moves one week later
function payBillAhead(){const F=S.family;if(F.bills>=10||S.money<BILL)return;S.money-=BILL;F.bills++;F.nextBill+=BILL_DAYS;sfx('coin');saveGame();updateHud();
  say([{who:'mom',text:tl("You paid next week's bills already? Thank you, {name}. One less worry for me.",'Já pagaste as contas da próxima semana? Obrigada, {name}. É menos uma preocupação para mim.')},
    {who:'none',text:`🧾 ${tl('Weeks of bills paid','Semanas de contas pagas')}: ${Math.min(10,F.bills)}/10 · ${tl('Family helped','Família ajudada')}: ${familyPct()}%`}],()=>{checkStoryEvents();if(!dlg.open)HOME.reopen()})}
function buyGoal(id){const g=FAMILY_GOALS.find(x=>x.id===id);if(S.family.bought.includes(id)||S.money<g.cost)return;
  S.money-=g.cost;S.family.bought.push(id);sfx('fanfare');saveGame();
  say([{who:'mom',text:id==='house'?tl("{name}... a whole new house? I... I don't know what to say. Come here, let me hug you!",'{name}... uma casa nova? Eu... nem sei o que dizer. Anda cá, deixa-me abraçar-te!'):`${tl('Oh','Ai')}, {name}! ${g.say}`},
    {who:'none',text:`🏠 ${tl('Family helped','Família ajudada')}: ${familyPct()}%`}],()=>{checkStoryEvents();if(!dlg.open)HOME.reopen()})}

// ---------- MARKET: shop and a part-time job ----------
function openMarket(){enterPlace('market');const pay=workPay();
  const items=SHOP.map(it=>{const own=it.gear&&(S.gear[it.gear]||0)>=it.lvl,lock=it.need&&!S.gear.gloves,cant=S.money<it.cost||own||lock||(it.id==='shake'&&S.shakesToday>=2);
    return`<div class="card ${own?'done':cant?'off':''}" data-a="${cant?'':'buy'}" data-v="${it.id}"><b>${own?'✅ ':''}${it.name}</b>${it.desc}<br><span class="${S.money>=it.cost?'c':'r'}">$${it.cost}</span>${it.id==='groceries'?` · ${tl('you have','tens')} ${S.groceries}`:''}</div>`}).join('');
  panel(`<h2>${tl('Market','Mercado')}</h2><p class="sub">${tl('Nico works here. You have','O Nico trabalha aqui. Tens')} <b>$${S.money}</b>.</p>
    <button class="b" data-a="work" ${S.part<3&&S.energy>=20?'':'disabled'}>💼 ${tl('Work a shift with Nico','Trabalhar um turno com o Nico')} (+$${pay}, −20 ${tl('energy','energia')})</button>
    <div class="grid">${items}</div><div class="foot"><button class="b dark" data-a="out">⬅ ${tl('Back to the street','Voltar à rua')}</button></div>`,
  {out:()=>TOWN.reopen(),work:()=>workShift(),buy:id=>{const it=SHOP.find(x=>x.id===id);if(S.money<it.cost)return;S.money-=it.cost;sfx('coin');
    if(id==='groceries')S.groceries+=3;else if(id==='shake'){S.shakesToday++;S.energy=Math.min(maxEnergy(),S.energy+25);toast(tl('⚡ +25 energy','⚡ +25 energia'))}
    else if(id==='flowers'){S.flowers=(S.flowers||0)+1;toast(tl('💐 Give them at the park','💐 Oferece-as no parque'))}
    else if(id==='toy'){S.family.time++;toast(tl('🧸 The kids love it! Family time +1','🧸 Os miúdos adoram! Tempo em família +1'))}
    else if(it.gear){S.gear[it.gear]=it.lvl;if(it.col&&it.gear==='gloves')S.look.gloves=it.col;if(it.gear==='shoes')S.look.shoes=it.col;toast(`✨ ${it.name}!`)}
    saveGame();openMarket()}})}
function workPay(){return 18+(S.rel.nico>=30?6:0)+(S.rel.nico>=60?8:0)+(S.legend?20:0)}
const WORK_TALK=[
  "Stack those boxes like you're stacking wins, champ!",'The boss says you work as hard as two people. Raise coming soon!',
  "My mom says hi. She's got your fight poster on her fridge!","Lift with the legs, not the back! Ha, listen to me, giving advice to an athlete.",
  "When you're famous, don't forget the little guys, ok?","Did you see the new girl at the bakery? Never mind. Focus, Nico, focus!"];
function workShift(){if(S.part>=3||S.energy<20)return;useEnergy(20);earn(workPay());S.workShifts++;S.rel.nico=Math.min(100,S.rel.nico+3);spendTime(1);const before=S.rel.nico;
  say([{who:'nico',text:WORK_TALK[S.workShifts%WORK_TALK.length]},{who:'none',text:tl(`💰 You earned $${workPay()}. Friendship with Nico +3.`,`💰 Ganhaste $${workPay()}. Amizade com o Nico +3.`)}],()=>{friendEvents();if(!dlg.open)TOWN.reopen()})}

// ---------- PARK: friends and love ----------
const DATES=[{id:'walk',name:'Walk in the park',cost:0,rel:5},{id:'ice',name:'Ice cream',cost:6,rel:8},{id:'movie',name:'Go to the movies',cost:15,rel:12},{id:'dinner',name:'Dinner out',cost:25,rel:16}];
function openPark(){enterPlace('park');const p=S.partner,P=p&&PEOPLE[p],busy=S.part>=3;
  panel(`<h2>${tl('The Park','O Parque')}</h2><p class="sub">${tl('A quiet place with trees, a pond and a basketball court.','Um sítio calmo com árvores, um lago e um campo de basquete.')}</p>
    <button class="b" data-a="nico" ${busy?'disabled':''}>🧢 ${tl('Hang out with Nico','Estar com o Nico')}</button>
    <button class="b" data-a="run" ${busy||S.energy<15?'disabled':''}>🏃 ${tl(`${['Morning','Afternoon','Evening','Night'][S.part]} run (Stamina +, −15 energy)`,'Corrida (Resistência +, −15 energia)')}</button>
    ${p?`<h3>${P.name} ❤️ ${bar(S.rel[p],100,'p')}</h3><div class="grid">${DATES.map(d=>`<div class="card ${S.money<d.cost||busy?'off':''}" data-a="${S.money<d.cost||busy?'':'date'}" data-v="${d.id}"><b>${d.name}</b>${d.cost?`$${d.cost}`:tl('Free','Grátis')} · ${tl('Love','Amor')} +${d.rel}</div>`).join('')}
      ${S.flowers?`<div class="card" data-a="flowers"><b>💐 ${tl('Give flowers','Oferecer flores')}</b>${tl('Love','Amor')} +10</div>`:''}</div>`:S.flags.meet?`<p class="sub">${tl('Lena and Leo wave at you from a bench.','A Lena e o Leo acenam-te de um banco.')}</p><button class="b small dark" data-a="rechoose">${tl('Talk to Lena or Leo','Falar com a Lena ou o Leo')}</button>`:''}
    <div class="foot"><button class="b dark" data-a="out">⬅ ${tl('Back to the street','Voltar à rua')}</button></div>`,
  {out:()=>TOWN.reopen(),nico:()=>hangNico(),date:id=>goDate(id),run:()=>parkRun(),
   flowers:()=>{S.flowers--;S.rel[S.partner]=Math.min(100,S.rel[S.partner]+10);sfx('heart');say([{who:S.partner,text:'Flowers? For me? {name}, you are so sweet!'}],()=>{loveEvents();if(!dlg.open)openPark()})},
   rechoose:()=>{say([{who:'none',text:'Who do you want to get to know better?',choices:[{t:'Lena',f:()=>{S.partner='lena';saveGame();openPark()}},{t:'Leo',f:()=>{S.partner='leo';saveGame();openPark()}},{t:'Nobody for now',f:()=>openPark()}]}])}})}
const NICO_TALK=[
  [{who:'nico',text:'One-on-one basketball? Loser buys the sodas!'},{who:'none',text:'You win by two points. Nico demands a rematch next time.'}],
  [{who:'nico',text:"Remember when we were kids and we built that go-kart out of a shopping cart?"},{who:'hero',text:'And it lost a wheel on the first hill! Best day ever.'}],
  [{who:'nico',text:"Honestly, {name}? I'm proud of you. You're doing this for your family. That's real."}],
  [{who:'nico',text:"I'm saving money to open my own little shop one day. Fruit, sandwiches, the best coffee in town."},{who:'hero',text:"You'll do it. And I'll be your first customer."}],
  [{who:'none',text:'You and Nico feed the ducks and talk about nothing at all. It is perfect.'}]];
function hangNico(){if(S.part>=3)return;S.rel.nico=Math.min(100,S.rel.nico+8);spendTime(1);S.energy=Math.min(maxEnergy(),S.energy+5);sfx('heart');
  const k=Math.floor(S.rel.nico/8)%NICO_TALK.length;say(NICO_TALK[k].concat([{who:'none',text:'🧢 Friendship with Nico +8. A good friend gives you heart.'}]),()=>{friendEvents();if(!dlg.open)TOWN.reopen()})}
function parkRun(){if(S.part>=3||S.energy<15)return;useEnergy(15);spendTime(1);const g=trainGain('stamina',.55);toast(`🏃 ${STAT_NAMES.stamina} +${g.toFixed(1)}`);saveGame();TOWN.reopen()}
const DATE_TALK={walk:'You walk around the pond and talk about your dreams.',ice:'Two scoops each. Somehow you end up with ice cream on your nose.',movie:'A silly comedy. You both laugh so hard people turn around.',dinner:'A little restaurant with candles. You talk until they close.'};
function goDate(id){const d=DATES.find(x=>x.id===id),p=S.partner;if(!d||!p||S.part>=3||S.money<d.cost)return;S.money-=d.cost;S.rel[p]=Math.min(100,S.rel[p]+d.rel);S.dates++;spendTime(1);sfx('heart');
  say([{who:'none',text:DATE_TALK[id]},{who:p,text:pick(["I really like spending time with you, {name}.","You're not like the other fighters. You're kind.","Next time, I pick the place!","Promise you'll be careful in the ring, ok?"])},{who:'none',text:`❤️ ${tl('Love','Amor')} +${d.rel}`}],()=>{loveEvents();if(!dlg.open)TOWN.reopen()})}
function loveEvents(){const p=S.partner;if(!p)return;
  if(!S.couple&&S.rel[p]>=50){S.couple=true;saveGame();sfx('fanfare');
    say([{who:p,text:"{name}... can I tell you something? I think about you all the time."},{who:'hero',text:"Me too. Do you... want to be together?"},{who:p,text:"Yes! A thousand times yes!"},{who:'none',text:'❤️ You are now a couple! Love gives you +10 max energy every day and more heart in the ring.'}]);return}
  if(S.couple&&S.rel[p]>=100&&!S.flags.love100){S.flags.love100=true;saveGame();say([{who:p,text:"Whatever happens in the ring, win or lose, I'll be right there in the front row."}])}}
function friendEvents(){if(S.rel.nico>=30&&!S.flags.nico30){S.flags.nico30=true;saveGame();say([{who:'nico',text:"Great news! I told the boss how hard you work. You get a raise: +$6 per shift!"}]);return}
  if(S.rel.nico>=60&&!S.flags.nico60){S.flags.nico60=true;saveGame();say([{who:'nico',text:"Another raise for my best worker! +$8 more. And I'll be in your corner at every big fight, cheering like crazy!"}]);return}
  if(S.rel.nico>=100&&!S.flags.nico100){S.flags.nico100=true;saveGame();say([{who:'nico',text:"Brothers forever, {name}. Whatever you need, I'm there."},{who:'none',text:'🧢 Nico is your best friend for life!'}])}}

// ---------- ALLEY: street fights for cash ----------
function openAlley(){enterPlace('alley');const o=STREET[Math.min(STREET.length-1,Math.floor(S.streetWins/2))];const O=OPP[o];const prize=20+OPP[o].lvl*8;
  panel(`<h2>${tl('The Back Alley','O Beco')}</h2><p class="sub">${tl('Street fights for cash. No rules, no referee... well, almost.','Lutas de rua a dinheiro. Sem regras, sem árbitro... bem, quase.')}</p>
    <p>${tl('Tonight','Esta noite')}: <b>${O.name}</b> "${O.nick}" — ${STYLE_INFO[O.style]}<br>${tl('Prize','Prémio')}: <b>$${prize}</b> · ${tl('Needs 30 energy','Precisa de 30 de energia')}</p>
    ${S.toursWon.length?`<p class="sub">${tl("Coach Sal won't like it if he hears you still fight in the streets...",'O treinador Sal não vai gostar se souber que ainda lutas na rua...')}</p>`:''}
    <button class="b red" data-a="fight" ${S.energy>=30?'':'disabled'}>🥊 ${tl('Fight!','Lutar!')}</button><button class="b dark" data-a="out">⬅ ${tl('Leave','Sair')}</button>`,
  {out:()=>TOWN.reopen(),fight:()=>startFight({opp:o,kind:'street',prize,rounds:2,arena:-1})})}

// ---------- ARENA: tournaments and exhibitions ----------
function nextTour(){return TOURS.find(t=>!S.toursWon.includes(t.id))}
function openArena(){enterPlace('arena');const nt=nextTour(),cur=S.tour,ov=overall();
  const cards=TOURS.map(t=>{const won=S.toursWon.includes(t.id),isNext=nt&&nt.id===t.id;
    return`<div class="card ${won?'done':isNext&&ov>=t.req?'':'off'}"><b>${won?'🏆 ':''}${t.name}</b>${ARENAS[t.arena]}<br>${tl('Needs overall','Precisa de geral')} ${t.req} · ${tl('Rank after','Ranking depois')}: #${t.rank}<br>${tl('Prizes','Prémios')} $${t.prize.join(' / $')}</div>`}).join('');
  let main='';
  if(cur){const t=TOURS.find(x=>x.id===cur.id),o=OPP[t.fights[cur.idx]];
    main=`<h3>${t.name} — ${roundName(cur.idx)}</h3><p>${tl('Opponent','Adversário')}: <b>${o.name}</b> "${o.nick}" · ${STYLE_INFO[o.style]}</p>
      <button class="b red" data-a="tfight" ${S.part<=2&&S.energy>=30&&S.flags.tourDay!==S.day?'':'disabled'}>🥊 ${tl('Fight now','Lutar agora')}</button><p class="sub">${tl('Needs 30 energy. One fight per day.','Precisa de 30 de energia. Uma luta por dia.')}</p>`}
  else if(nt){main=`<button class="b red" data-a="enter" ${ov>=nt.req&&S.money>=nt.fee?'':'disabled'}>📝 ${tl('Enter the','Inscrever '+ptA(nt,'no'))} ${nt.name}${nt.fee?` ($${nt.fee})`:''}</button>${ov<nt.req?`<p class="sub">${tl(`Coach Sal: "Not yet, kid. Get your overall to ${nt.req} first." (now ${ov})`,`Treinador Sal: "Ainda não, miúdo. Primeiro chega a ${nt.req} de geral." (agora ${ov})`)}</p>`:''}`}
  if(S.legend)main+=`<h3>👑 ${tl('Title defense','Defesa do título')} #${S.defenses+1}</h3><button class="b red" data-a="defend" ${S.part<=2&&S.energy>=30?'':'disabled'}>🥊 ${tl('Defend the belt','Defender o cinturão')} ($${1500+S.defenses*250})</button>`;
  panel(`<h2>${tl('The Arena','A Arena')}</h2><p class="sub">${tl('Your rank','O teu ranking')}: <b>${rankText(S.rank)}</b> · ${tl('Overall','Geral')} ${ov}</p>${main}
    <div class="grid">${cards}</div>
    <button class="b" data-a="exh" ${S.part<=2&&S.energy>=30?'':'disabled'}>🎟️ ${S.rank===1?tl('Exhibition fight (small prize)','Luta de exibição (prémio pequeno)'):tl('Exhibition fight (small prize, rank up)','Luta de exibição (prémio pequeno, sobe no ranking)')}</button>
    <div class="foot"><button class="b dark" data-a="out">⬅ ${tl('Back to the street','Voltar à rua')}</button></div>`,
  {out:()=>TOWN.reopen(),enter:()=>enterTour(),tfight:()=>tourFight(),exh:()=>exhibition(),defend:()=>titleDefense()})}
function enterTour(){const t=nextTour();if(!t||S.tour||overall()<t.req||S.money<t.fee)return;S.money-=t.fee;S.tour={id:t.id,idx:0};saveGame();sfx('bell');
  const lines=[{who:'ann',text:tl(`Welcome to the ${t.name}! Three fights stand between you and the trophy.`,`Bem-vindos ${ptA(t,'ao')} ${t.name}! Três lutas separam-te do troféu.`)}];
  if(t.id==='regional')lines.push({who:'dante',text:"So you're Sal's new pet? Diamond Gym fighters eat alley rats like you for breakfast."},{who:'sal',text:"Ignore him, kid. Let your fists do the talking."});
  if(t.id==='world')lines.push({who:'kane',text:"Twelve years undefeated. Enjoy the view from the bottom, little one."},{who:'sal',text:"Every giant falls, {name}. Every single one."});
  say(lines,()=>openArena())}
function tourFight(){if(S.flags.tourDay===S.day)return;S.flags.tourDay=S.day;const t=TOURS.find(x=>x.id===S.tour.id);startFight({opp:t.fights[S.tour.idx],kind:'tour',tour:t.id,idx:S.tour.idx,prize:t.prize[S.tour.idx],rounds:S.tour.idx===2?t.rounds:3,arena:t.arena})}
function exhibition(){const ov=overall();let best='tony',bd=99;for(const k in OPP){const d=Math.abs(OPP[k].lvl*4-ov+2);if(d<bd&&!OPP[k].champ){bd=d;best=k}}
  startFight({opp:best,kind:'exh',prize:15+OPP[best].lvl*6,rounds:2,arena:Math.min(4,Math.floor(OPP[best].lvl/4))})}
function titleDefense(){const pool=['akande','dante3','bruno','hector','wall','kenji','snake'];const o=pool[S.defenses%pool.length];
  startFight({opp:o,kind:'defense',prize:1500+S.defenses*250,rounds:5,arena:4,boost:2+Math.min(S.defenses,6)})}

// ---------- the end of the story & champion life ----------
const LEGEND_BUYS=[
  {id:'trip',name:'Family trip to the sea',cost:600,say:'Bia and Tito see the sea for the first time!'},
  {id:'car',name:'A car for Mom',cost:900,say:'No more buses at 5 in the morning for Mom.'},
  {id:'shop',name:"Help Nico open his shop",cost:1200,say:"Nico's Corner Café opens. Best coffee in town!"},
  {id:'club',name:'A free boxing club for kids',cost:2000,say:"Sal teaches the neighbourhood kids. 'Heart first, then technique.'"},
  {id:'wedding',name:'A wedding party',cost:1500,couple:true,say:'Everyone dances until sunrise.'}];
function legendBuy(id){const g=LEGEND_BUYS.find(x=>x.id===id);if(S.flags['lb_'+id]||S.money<g.cost)return;S.money-=g.cost;S.flags['lb_'+id]=true;sfx('fanfare');saveGame();
  say([{who:id==='shop'?'nico':id==='club'?'sal':id==='wedding'?S.partner:'mom',text:g.say}],()=>HOME.reopen())}
function ending(){S.ended=true;S.legend=true;saveGame();if(scene!==HOME)setScene(HOME);closePanel();HOME.party=1;startMusic('champ');sfx('fanfare');
  say([{who:'none',text:'One year ago you were fighting in an alley for a few coins.'},
    {who:'mom',text:'Look at us now. A real home. The kids in a good school. And my son, the champion of the world.'},
    {who:'bia',text:"You kept your promise, {name}!"},{who:'tito',text:"When I grow up I'm going to be just like you!"},
    {who:'sal',text:"Thirty years I waited for a fighter like you, kid. Heart first. Then technique. You had both."},
    S.partner&&S.couple?{who:S.partner,text:"I told you I'd be in the front row. Always."}:null,
    {who:'nico',text:"Best friend of the World Champion! I'm putting that on my business cards."},
    {who:'none',text:'🏆 THE END... of the beginning! You are the #1 fighter in the world and your family is safe and happy.'},
    {who:'none',text:'👑 Champion mode unlocked: defend your belt at the Arena and enjoy new things at home. You can also create a new fighter from the menu: this champion stays saved.'}],()=>{HOME.party=0;HOME.reopen()})}
