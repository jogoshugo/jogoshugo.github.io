// ===================== PLACES: a background (and music) for each place in town =====================
const PLACE_MUSIC={market:'market',park:'park',alley:'alley',arena:'arena'};
function enterPlace(id){if(TOWN.place!==id)TOWN.pt=0;TOWN.place=id;startMusic(PLACE_MUSIC[id]||'town')}
function reopenPlace(){const f={market:openMarket,park:openPark,alley:openAlley,arena:openArena}[TOWN.place];if(f)f();else TOWN.reopen()}
function heroLook(){const L=S.look;return{skin:L.skin,hairStyle:L.hairStyle,hairCol:L.hairCol,shirt:'#d1262e',pants:'#2a2a3a',beard:L.beard}}
function partTint(c,part){if(part===2){c.fillStyle='rgba(255,120,40,.12)';c.fillRect(0,0,W,H)}else if(part>=3){c.fillStyle='rgba(5,8,30,.45)';c.fillRect(0,0,W,H)}}
function drawPlace(c,id,t,part){
  if(id==='market')drawMarketBg(c,t,part);else if(id==='park')drawParkBg(c,t,part);else if(id==='alley')drawAlleyPlace(c,t);else if(id==='arena')drawArenaPlace(c,t)}

// ---- the supermarket where Nico works ----
function drawMarketBg(c,t,part){
  c.fillStyle='#f2ead8';c.fillRect(0,0,W,400);
  // ceiling lights
  c.fillStyle='#d8d0bc';c.fillRect(0,0,W,26);for(let i=0;i<5;i++){c.fillStyle='#fffbe8';rr(c,60+i*190,22,120,10,5);c.fill()}
  // sign
  c.fillStyle='#d1262e';rr(c,330,44,300,54,12);c.fill();c.fillStyle='#fff';rr(c,338,50,284,42,9);c.fill();
  textC(c,tl('SUPERMARKET','SUPERMERCADO'),480,72,30,'#d1262e','900','center',false);
  // shelves with products
  const prod=['#d1262e','#2a8ad0','#f0a430','#3fa65a','#e05aa0','#8a5ad0','#f4e04a','#ff7a3a'];
  for(let s=0;s<3;s++){const x=40+s*300,w=260;
    c.fillStyle='#8a5a3a';c.fillRect(x,120,w,280);c.fillStyle='#6a4028';c.fillRect(x+w-6,120,6,280);
    for(let r=0;r<4;r++){const y=130+r*68;c.fillStyle='#c8c0b0';c.fillRect(x+6,y+54,w-12,8);
      for(let i=0;i<9;i++){const k=(s*31+r*7+i*5)%prod.length,h=26+((i*13+r*5+s)%4)*6,bw=22;c.fillStyle=prod[k];
        if((i+r+s)%3===0){c.beginPath();c.arc(x+18+i*27,y+54-12,12,0,7);c.fill()}else{rr(c,x+8+i*27,y+54-h,bw,h,4);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x+12+i*27,y+54-h+8,bw-8,5)}}}}
  // tiled floor
  for(let y=400;y<H;y+=28)for(let x=0;x<W;x+=56){c.fillStyle=((x/56+(y-400)/28)%2)?'#e8e0d0':'#c8bca8';c.fillRect(x,y,56,28)}
  // fruit stand
  c.fillStyle='#6a4a2a';c.fillRect(70,410,220,60);c.fillStyle='#8a6a40';c.fillRect(64,400,232,14);
  [['#d1262e',0],['#f0a430',1],['#3fa65a',2],['#f4e04a',3]].forEach(([col,j])=>{c.fillStyle=col;for(let i=0;i<5;i++){c.beginPath();c.arc(88+j*54+(i%3)*12,396-Math.floor(i/3)*10,8,0,7);c.fill()}});
  // checkout with Nico
  drawPerson(c,740,380,1,-1,PEOPLE.nico.look,{t,mouth:'smile',wave:Math.sin(t*1.3)>.6});
  c.fillStyle='#3a3a48';c.fillRect(640,380,240,90);c.fillStyle='#5a5a6a';c.fillRect(632,372,256,14);c.fillStyle='#222';rr(c,820,336,50,36,6);c.fill();c.fillStyle='#8fe36a';c.fillRect(828,344,34,14);
  // a shopping cart
  c.strokeStyle='#9aa0a8';c.lineWidth=4;c.strokeRect(470,450,80,40);c.beginPath();c.moveTo(550,450);c.lineTo(566,432);c.stroke();c.fillStyle='#333';c.beginPath();c.arc(482,500,7,0,7);c.arc(540,500,7,0,7);c.fill();
  drawPerson(c,380,500,1,1,heroLook(),{belt:isChamp(),t});
  partTint(c,part===3?2:0)}

// ---- the park: trees, pond, ducks, bench, basketball hoop ----
function drawParkBg(c,t,part){const sk=partSky(part);sky(c,sk[0],sk[1],360);
  if(part<3){c.fillStyle=part===2?'#ffb060':'#fff4c0';c.beginPath();c.arc(part===2?820:760,part===2?250:80,36,0,7);c.fill()}
  // clouds
  if(part<2){c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<3;i++){const x=((i*330+t*8)%(W+200))-100,y=60+i*30;c.beginPath();c.arc(x,y,22,0,7);c.arc(x+26,y-10,28,0,7);c.arc(x+56,y,22,0,7);c.fill()}}
  // hills and grass
  c.fillStyle='#5aa84a';c.beginPath();c.ellipse(220,380,360,90,0,Math.PI,0);c.ellipse(760,390,380,100,0,Math.PI,0);c.fill();
  c.fillStyle='#6ab85a';c.fillRect(0,360,W,H-360);
  // path
  c.fillStyle='#d8c49a';c.beginPath();c.moveTo(0,470);c.quadraticCurveTo(480,420,W,470);c.lineTo(W,510);c.quadraticCurveTo(480,460,0,510);c.fill();
  // trees
  [[60,1.1],[180,.9],[560,1],[880,1.15]].forEach(([x,s],i)=>{c.fillStyle='#6a4626';c.fillRect(x-8*s,250,16*s,130);
    c.fillStyle=['#3a8a3a','#4aa04a','#2f7a3a','#3f943f'][i];const sw=Math.sin(t*.8+i)*3;c.beginPath();c.arc(x+sw,230,52*s,0,7);c.arc(x-34*s+sw,262,36*s,0,7);c.arc(x+36*s+sw,260,38*s,0,7);c.fill()});
  // pond with ducks
  c.fillStyle='#4a9ad8';c.beginPath();c.ellipse(370,405,120,26,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(370,405,40+i*28+(t*10%28),6+i*5,0,0,Math.PI);c.stroke()}
  for(let i=0;i<2;i++){const x=320+i*80+Math.sin(t*.6+i*2)*24,y=400+i*6;c.fillStyle='#f4f1ea';c.beginPath();c.ellipse(x,y,12,7,0,0,7);c.fill();c.beginPath();c.arc(x+9,y-8,6,0,7);c.fill();c.fillStyle='#f0a430';c.fillRect(x+14,y-9,6,3)}
  // basketball hoop
  c.fillStyle='#777';c.fillRect(722,250,8,150);c.fillStyle='#f4f1ea';c.fillRect(696,240,60,40);c.strokeStyle='#d1262e';c.lineWidth=3;c.strokeRect(712,256,28,20);c.strokeStyle='#ff7a3a';c.beginPath();c.ellipse(726,284,14,4,0,0,7);c.stroke();
  // bench
  c.fillStyle='#8a5a2a';c.fillRect(500,420,140,10);c.fillRect(500,396,140,8);c.fillStyle='#333';c.fillRect(508,430,6,22);c.fillRect(626,430,6,22);
  // people
  if(S.flags.meet){if(S.partner){drawPerson(c,560,440,.95,-1,PEOPLE[S.partner].look,{t,mouth:'smile',wave:Math.sin(t*1.1)>.7})}
    else{drawPerson(c,530,440,.9,1,PEOPLE.lena.look,{t,mouth:'smile'});drawPerson(c,600,440,.9,-1,PEOPLE.leo.look,{t,mouth:'smile',ph:1})}}
  if(part<3)drawPerson(c,790,470,1,-1,Object.assign({},PEOPLE.nico.look,{apron:null}),{t,mouth:'smile',ph:2});
  drawPerson(c,170,500,1,1,heroLook(),{belt:isChamp(),t});
  partTint(c,part)}

// ---- the back alley: tonight's street opponent is waiting ----
function drawAlleyPlace(c,t){drawAlley(c,t);
  const o=STREET[Math.min(STREET.length-1,Math.floor(S.streetWins/2))];
  for(let i=0;i<4;i++)drawPerson(c,[90,150,810,870][i],470,.8,i<2?1:-1,{skin:SKINS[(i+2)%SKINS.length],hairStyle:i,hairCol:'#222',shirt:['#444','#553','#335','#533'][i],pants:'#222'},{t,ph:i,mouth:'grit'});
  drawBoxer(c,650,480,.95,-1,OPP[o].look,POSES.guard,{t});
  drawPerson(c,300,490,1,1,heroLook(),{belt:isChamp(),t,mouth:'set'})}

// ---- the arena: crowd, spotlights and the ring ----
function drawArenaPlace(c,t){const cer=TOWN.ceremony&&TOURS.find(x=>x.id===TOWN.ceremony),nt=cer||nextTour(),tier=nt?nt.arena:4;
  const tops=[['#1a1a24','#3a2a30'],['#101830','#2a3050'],['#200a14','#4a1a2a'],['#0a0a20','#1a2a50'],['#140c00','#3a2a10']][tier];sky(c,tops[0],tops[1]);
  for(let r=0;r<4;r++)for(let i=0;i<22;i++){const x=i*46+(r%2)*23-10,y=250+r*40+Math.sin(t*3+i*1.7+r)*2;c.fillStyle=['#5a4a6a','#4a5a7a','#7a4a4a','#3a4a3a','#6a6a4a'][(i*3+r)%5];c.beginPath();c.arc(x,y,13,0,7);c.fill();c.fillRect(x-15,y+9,30,36)}
  for(let i=0;i<4;i++){const x=120+i*240;const g=c.createLinearGradient(x,0,480,400);g.addColorStop(0,'rgba(255,250,220,.16)');g.addColorStop(1,'rgba(255,250,220,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-15,0);c.lineTo(x+15,0);c.lineTo(640,420);c.lineTo(320,420);c.fill()}
  // banners
  c.fillStyle='#d1262e';rr(c,300,40,360,70,10);c.fill();c.fillStyle='#ffd56a';c.fillRect(300,40,360,6);c.fillRect(300,104,360,6);
  textC(c,(nt?nt.name:tl('Title defense','Defesa do título')).toUpperCase(),480,76,26,'#fff');
  [[90,'#2a5fd0'],[870,'#f0a430']].forEach(([x,col])=>{c.fillStyle=col;c.fillRect(x-40,40,80,150);c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(x-40,190);c.lineTo(x,170);c.lineTo(x+40,190);c.fill();textC(c,'★',x,100,40,'#fff','900','center',false)});
  drawRing(c,t,tier);
  // the announcer with a microphone
  if(cer){// the trophy ceremony: the champion in the middle of the ring
    drawPerson(c,620,430,1,-1,PEOPLE.ann.look,{t,mouth:'smile'});drawPerson(c,300,440,1,1,PEOPLE.sal.look,{t,mouth:'smile',wave:true});
    drawBoxer(c,450,440,1.05,1,S.look,POSES.win,{belt:cer.id==='world'});if(cer.id!=='world')drawCup(c,540,440,1.3);
    confetti(c,t);return}
  drawPerson(c,480,430,1,1,PEOPLE.ann.look,{t,mouth:Math.sin(t*6)>0?'pant':'smile'});c.fillStyle='#222';c.fillRect(500,380,4,18);c.beginPath();c.arc(502,378,6,0,7);c.fill();
  drawPerson(c,190,520,1.05,1,heroLook(),{belt:isChamp(),t})}
