// ===================== INSERTS + PLAYFIELD ARTWORK (Centre Court) =====================
const FONT='"Barlow Condensed","Arial Narrow","Helvetica Neue",Arial,sans-serif';
// the four tournaments: court colour, surround colour, line colour, opponent kit
const TOURS=[
  {id:'hard',name:'HARD COURT OPEN',short:'HARD',court:'#2c6fb8',surround:'#1c4a86',kit:0x2f7fe0,lamp:'#4aa8ff'},
  {id:'clay',name:'CLAY COURT CUP',short:'CLAY',court:'#c8622b',surround:'#a34a1e',kit:0xe2742c,lamp:'#ff8a3a'},
  {id:'grass',name:'GRASS COURT CLASSIC',short:'GRASS',court:'#4d9a39',surround:'#3a7a2b',kit:0x3fae4c,lamp:'#62e06c'},
  {id:'night',name:'THE NIGHT FINAL',short:'FINAL',court:'#5a3fae',surround:'#161a36',kit:0x9b6cff,lamp:'#b98aff'}
];
// court geometry painted on the playfield (the net is at NET_Y)
const COURT={x0:-0.258,x1:0.222,sx0:-0.214,sx1:0.178,y0:0.212,y1:1.035,svc:0.205};
const INSERTS=[];
function ins(id,shape,x,y,o){const d=Object.assign({id,shape,x,y,color:'#ffe14a',label:'',r:0.01,w:0.03,h:0.04,ang:0},o);INSERTS.push(d);return d}
{
  // the six rally shots: one lamp in front of each
  ins('lob','arrow',L.rampX,0.478,{w:0.034,h:0.05,ang:0,color:'#ffe14a'});
  ins('jackpot','circle',L.rampX,0.432,{r:0.0095,color:'#ffffff',label:'J'});
  ins('back','arrow',-0.176,0.455,{w:0.032,h:0.048,ang:0.42,color:'#39d4c8'});
  ins('drop','arrow',0.118,0.488,{w:0.032,h:0.046,ang:-0.42,color:'#ff7a3a'});
  ins('smash','arrow',0.040,0.528,{w:0.030,h:0.040,ang:0,color:'#ff4a4a'});
  ins('volley','circle',0.045,0.722,{r:0.0125,color:'#b6ff3a',label:'V'});
  ins('cross','arrow',-0.128,0.752,{w:0.028,h:0.042,ang:1.25,color:'#ff5ad0'});
  L.drops.forEach((d,i)=>ins('ace'+i,'rect',d.x,d.y-0.027,{w:0.022,h:0.009,color:'#ff4a4a'}));
  L.standups.forEach((t,i)=>ins('cc'+i,'circle',t.cx+t.nx*0.022,t.cy+t.ny*0.022,{r:0.0062,color:'#ff5ad0'}));
  // the match score on the court: your points, the opponent's points, games and tournaments
  ['15','30','40','AD'].forEach((l,i)=>{const x=CX+(i-1.5)*0.034;ins('py'+i,'circle',x,0.462,{r:0.0105,color:'#c8ff3a',label:l});ins('po'+i,'circle',x,0.432,{r:0.0105,color:'#ff6a5a',label:l})});
  for(let i=0;i<3;i++){ins('gy'+i,'circle',CX-0.075+i*0.025,0.345,{r:0.0085,color:'#c8ff3a'});ins('go'+i,'circle',CX+0.025+i*0.025,0.345,{r:0.0085,color:'#ff6a5a'})}
  TOURS.forEach((t,i)=>ins('tour'+i,'circle',CX+(i-1.5)*0.036,0.300,{r:0.0095,color:t.lamp,label:'HCGF'[i]}));
  ['2','3','4','5'].forEach((l,i)=>ins('mult'+i,'circle',CX+(i-1.5)*0.03,0.256,{r:0.0085,color:'#ffb23f',label:l+'×'}));
  ins('shoot','oval',CX,0.094,{w:0.054,h:0.021,color:'#ff2a2a',label:'SHOOT AGAIN'});
  ins('save','circle',CX,0.140,{r:0.0075,color:'#7fe0ff',label:'LET'});
  ['S','E','T'].forEach((l,i)=>ins('lane'+i,'circle',L.topLanes[i],0.875,{r:0.0085,color:'#ffe14a',label:l}));
  ins('kick','circle',CX-0.243,0.325,{r:0.0075,color:'#39d4c8',label:'✓'});
  ins('hawk','star',0.096,0.520,{r:0.015,color:'#ffd34d'});
  for(let i=0;i<5;i++)ins('crowd'+i,'circle',0.120+i*0.006,0.660+i*0.019,{r:0.0058,color:'#ffd34d'});
  ins('alley','circle',0.214,0.775,{r:0.0075,color:'#b6ff3a'});
}

// small per-insert texture (lens + label). The emissive map uses the same texture so labels stay dark.
function insertCanvas(d){
  const S=128,c=mkCanvas(S,S),x=c.getContext('2d');const col=hex(d.color);
  const g=x.createRadialGradient(S*0.45,S*0.4,2,S/2,S/2,S*0.55);
  g.addColorStop(0,`rgb(${Math.min(255,col[0]+60)},${Math.min(255,col[1]+60)},${Math.min(255,col[2]+60)})`);g.addColorStop(0.6,d.color);g.addColorStop(1,`rgb(${col[0]*0.45|0},${col[1]*0.45|0},${col[2]*0.45|0})`);
  x.fillStyle=g;x.fillRect(0,0,S,S);
  x.globalAlpha=0.18;x.strokeStyle='#fff';for(let i=0;i<9;i++){x.beginPath();x.arc(S/2,S/2,6+i*7,0,TAU);x.stroke()}x.globalAlpha=1;
  if(d.label){x.fillStyle='#10140a';const fs=d.label.length>3?21:d.label.length>2?46:d.label.length>1?58:80;x.font=`800 ${fs}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';
    if(d.shape==='oval'){x.save();x.scale(1,2.2);x.fillText(d.label,S/2,S/2/2.2+1);x.restore()}else x.fillText(d.label,S/2,S/2+5)}
  return c;
}
function insertShape(d){
  const s=new THREE.Shape();
  if(d.shape==='circle'){s.absarc(0,0,d.r,0,TAU,false)}
  else if(d.shape==='oval'){s.absellipse(0,0,d.w/2,d.h/2,0,TAU,false)}
  else if(d.shape==='rect'){s.moveTo(-d.w/2,-d.h/2);s.lineTo(d.w/2,-d.h/2);s.lineTo(d.w/2,d.h/2);s.lineTo(-d.w/2,d.h/2);s.closePath()}
  else if(d.shape==='star'){for(let i=0;i<10;i++){const r=i%2?d.r*0.45:d.r,a=Math.PI/2+i*Math.PI/5;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}s.closePath()}
  else if(d.shape==='arrow'){const w=d.w,h=d.h,p=[[0,h/2],[w/2,h/2-w*0.55],[w*0.2,h/2-w*0.55],[w*0.2,-h/2],[-w*0.2,-h/2],[-w*0.2,h/2-w*0.55],[-w/2,h/2-w*0.55]];s.moveTo(...p[0]);for(let i=1;i<p.length;i++)s.lineTo(...p[i]);s.closePath()}
  return s;
}

// ---------- the painted court ----------
// The court is painted in two layers: the surface (repainted in a new colour for each tournament) and a fixed layer on
// top (lines of shadow, lamp lenses and lettering) that is drawn once.
const PF={c:null,g:null,over:null,S:1,W:0,H:0,tex:null,tour:-1};
function pfXY(){const S=PF.S;return [x=>(x-XL)*S,y=>(Y_MAX-y)*S]}
function paintSurface(ti){
  const t=TOURS[ti],g=PF.g,S=PF.S,Wpx=PF.W,Hpx=PF.H;const [X,Y]=pfXY();
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.fillStyle=t.surround;g.fillRect(0,0,Wpx,Hpx);
  // the court itself
  g.fillStyle=t.court;g.fillRect(X(COURT.x0),Y(COURT.y1),X(COURT.x1)-X(COURT.x0),Y(COURT.y0)-Y(COURT.y1));
  if(t.id==='grass'){ // mown stripes, and worn patches at the baselines
    const n=12,h=(Y(COURT.y0)-Y(COURT.y1))/n;for(let i=0;i<n;i+=2){g.fillStyle='rgba(255,255,220,0.09)';g.fillRect(X(COURT.x0)-0.03*S,Y(COURT.y1)+i*h,X(COURT.x1)-X(COURT.x0)+0.06*S,h)}
    for(const y of [COURT.y0+0.03,COURT.y1-0.03]){const gr=g.createRadialGradient(X(CX),Y(y),0,X(CX),Y(y),0.11*S);gr.addColorStop(0,'rgba(190,160,90,0.5)');gr.addColorStop(1,'rgba(190,160,90,0)');g.fillStyle=gr;g.fillRect(X(CX-0.14),Y(y+0.07),0.28*S,0.14*S)}}
  if(t.id==='clay'){ // brushed swirls and slide marks
    g.save();g.lineCap='round';for(let i=0;i<70;i++){const x=X(rr(COURT.x0,COURT.x1)),y=Y(rr(COURT.y0,COURT.y1));g.strokeStyle=`rgba(255,215,170,${rr(0.03,0.09)})`;g.lineWidth=rr(4,16);g.beginPath();g.arc(x,y,rr(40,260),rr(0,TAU),rr(0,TAU));g.stroke()}g.restore()}
  if(t.id==='night'){const gr=g.createRadialGradient(X(CX),Y(0.6),0.05*S,X(CX),Y(0.6),0.62*S);gr.addColorStop(0,'rgba(150,120,255,0.22)');gr.addColorStop(1,'rgba(0,0,20,0.35)');g.fillStyle=gr;g.fillRect(0,0,Wpx,Hpx)}
  // fine surface grain
  g.fillStyle=PF.grain;g.globalAlpha=t.id==='hard'||t.id==='night'?0.5:0.85;g.fillRect(0,0,Wpx,Hpx);g.globalAlpha=1;
  // soft light across the middle, darker towards the cabinet sides
  {let gr=g.createRadialGradient(X(CX),Y(0.50),0.05*S,X(CX),Y(0.50),0.55*S);gr.addColorStop(0,'rgba(255,255,255,0.10)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,Wpx,Hpx);
   gr=g.createLinearGradient(0,0,Wpx,0);gr.addColorStop(0,'rgba(0,0,0,0.35)');gr.addColorStop(0.1,'rgba(0,0,0,0)');gr.addColorStop(0.9,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,0.35)');g.fillStyle=gr;g.fillRect(0,0,Wpx,Hpx)}
  // court lines
  g.strokeStyle='rgba(255,255,255,0.94)';g.lineWidth=0.0046*S;g.lineCap='butt';g.lineJoin='miter';
  const line=(x0,y0,x1,y1)=>{g.beginPath();g.moveTo(X(x0),Y(y0));g.lineTo(X(x1),Y(y1));g.stroke()};
  g.strokeRect(X(COURT.x0),Y(COURT.y1),X(COURT.x1)-X(COURT.x0),Y(COURT.y0)-Y(COURT.y1));
  line(COURT.sx0,COURT.y0,COURT.sx0,COURT.y1);line(COURT.sx1,COURT.y0,COURT.sx1,COURT.y1);
  line(COURT.sx0,NET_Y-COURT.svc,COURT.sx1,NET_Y-COURT.svc);line(COURT.sx0,NET_Y+COURT.svc,COURT.sx1,NET_Y+COURT.svc);
  line(CX,NET_Y-COURT.svc,CX,NET_Y+COURT.svc);line(CX,COURT.y0,CX,COURT.y0+0.014);line(CX,COURT.y1,CX,COURT.y1-0.014);
  // the shadow of the net across the court
  {const gr=g.createLinearGradient(0,Y(NET_Y+0.012),0,Y(NET_Y-0.03));gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(0.35,'rgba(0,0,0,0.28)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(X(XL),Y(NET_Y+0.012),X(LANE_X)-X(XL),Y(NET_Y-0.03)-Y(NET_Y+0.012))}
  // serve lane on the right
  g.fillStyle='#0d1512';g.fillRect(X(LANE_X)+2,Y(0.80),X(XR)-X(LANE_X)-4,Y(0)-Y(0.80));
  g.save();g.translate(X(LANE_X+0.0185),Y(0.45));g.rotate(-Math.PI/2);g.font=`800 ${0.017*S}px ${FONT}`;g.fillStyle=t.lamp;g.textAlign='center';g.textBaseline='middle';g.fillText('S E R V E   ·   S E R V E   ·   S E R V E',0,0);g.restore();
  // fixed layer
  g.drawImage(PF.over,0,0);
  PF.tour=ti;if(PF.tex)PF.tex.needsUpdate=true;
}
async function paintPlayfield(Wpx,progress){
  const Hpx=Math.round(Wpx*(Y_MAX-Y_MIN)/(XR-XL));const S=Wpx/(XR-XL);
  PF.W=Wpx;PF.H=Hpx;PF.S=S;PF.c=mkCanvas(Wpx,Hpx);PF.g=PF.c.getContext('2d');const [X,Y]=pfXY();
  // grain tile
  {const n=mkCanvas(256,256),nx=n.getContext('2d'),im=nx.createImageData(256,256);for(let i=0;i<256*256;i++){const v=h2(i&255,i>>8,5);const k=v<0.5?0:255;im.data[i*4]=k;im.data[i*4+1]=k;im.data[i*4+2]=k;im.data[i*4+3]=Math.abs(v-0.5)*34}nx.putImageData(im,0,0);PF.grain=PF.g.createPattern(n,'repeat')}
  await yield_();progress&&progress(0.1);
  // ---- fixed layer ----
  const oc=mkCanvas(Wpx,Hpx),g=oc.getContext('2d');PF.over=oc;
  // baked contact shadows under hardware
  const shadow=(x,y,r,a=0.6)=>{const gr=g.createRadialGradient(X(x),Y(y),0,X(x),Y(y),r*S);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(0.55,`rgba(0,0,0,${a*0.5})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(X(x),Y(y),r*S,0,TAU);g.fill()};
  for(const b of L.bumpers)shadow(b.x,b.y-0.004,0.05,0.6);
  for(const c of W.circles)if(c.kind!=='bumper')shadow(c.x,c.y,c.r+0.012,0.4);
  for(const s of L.slings)shadow((s.A[0]+s.B[0]+s.C[0])/3,(s.A[1]+s.B[1]+s.C[1])/3,0.07,0.45);
  shadow(L.scoop.x,L.scoop.y,0.05,0.6);shadow(0.04,NET_Y-0.005,0.07,0.35);shadow(UPF.x-0.02,UPF.y-0.03,0.05,0.4);
  // line shadows on a quarter-size layer, blurred once
  const shC=mkCanvas(Math.ceil(Wpx/4),Math.ceil(Hpx/4));const sg=shC.getContext('2d');sg.setTransform(0.25,0,0,0.25,0,0);
  const lineShadow=(pts,wd)=>{sg.strokeStyle='rgba(0,0,0,0.4)';sg.lineWidth=wd*S;sg.lineCap='round';sg.lineJoin='round';sg.beginPath();pts.forEach((p,i)=>i?sg.lineTo(X(p[0]),Y(p[1])):sg.moveTo(X(p[0]),Y(p[1])));sg.stroke()};
  lineShadow(L.guideL,0.012);lineShadow(L.guideR,0.012);lineShadow(L.lineWall,0.016);lineShadow(L.rampL,0.012);lineShadow(L.rampR,0.012);lineShadow(L.arc,0.02);lineShadow([[LANE_X,0],[LANE_X,0.79]],0.016);
  lineShadow(L.island.concat([L.island[0]]),0.02);lineShadow(L.hood,0.014);lineShadow(L.rightGuide,0.012);lineShadow(L.inRail,0.01);
  {const pts=RAMP.pts.filter((p,i)=>i%8==0).map(p=>[p.x+p.z*0.25,p.y-p.z*0.6]);sg.globalAlpha=0.5;lineShadow(pts,0.03);sg.globalAlpha=1}
  {const bl=mkCanvas(shC.width,shC.height);const bg=bl.getContext('2d');bg.filter=`blur(${Math.max(0.5,0.004*S/4)}px)`;bg.drawImage(shC,0,0);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(bl,0,0,Wpx,Hpx)}
  await yield_();progress&&progress(0.3);
  // score panel behind the match lamps
  {g.fillStyle='rgba(8,18,14,0.55)';g.beginPath();g.roundRect(X(CX-0.122),Y(0.482),0.214*S,0.070*S,0.008*S);g.fill();
   g.beginPath();g.roundRect(X(CX-0.098),Y(0.362),0.196*S,0.034*S,0.008*S);g.fill();g.beginPath();g.roundRect(X(CX-0.074),Y(0.3165),0.148*S,0.033*S,0.008*S);g.fill()}
  // lamp lenses (dark when unlit; the 3D lamp sits on top)
  for(const d of INSERTS){g.save();g.translate(X(d.x),Y(d.y));g.rotate(-d.ang);
    g.fillStyle='#070a08';g.strokeStyle='rgba(255,255,255,0.85)';g.lineWidth=0.0014*S;const k=S*1.12;
    g.beginPath();if(d.shape==='circle')g.arc(0,0,d.r*k,0,TAU);else if(d.shape==='oval')g.ellipse(0,0,d.w/2*k,d.h/2*k,0,0,TAU);else if(d.shape==='rect')g.rect(-d.w/2*k,-d.h/2*k,d.w*k,d.h*k);else if(d.shape==='star')starPath(g,0,0,d.r*k,d.r*0.45*k);else if(d.shape==='arrow')arrowPath(g,0,0,d.w*k,d.h*k,0);
    g.fill();g.stroke();g.restore()}
  await yield_();progress&&progress(0.4);
  // lettering
  const label=(t,x,y,size,ang=0,col='#ffffff',wt=800)=>{g.save();g.translate(X(x),Y(y));g.rotate(ang);g.font=`${wt} ${size*S}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='rgba(0,0,0,0.55)';g.fillText(t,2,3);g.fillStyle=col;g.fillText(t,0,0);g.restore()};
  label('LOB',L.rampX,0.5155,0.013,0,'#ffe14a');
  label('BACKHAND',-0.2,0.497,0.0105,-0.42,'#7fece2');
  label('DROP SHOT',0.094,0.455,0.0105,0.42,'#ffa477');
  label('SMASH',0.040,0.500,0.0105,0,'#ff8a8a');
  label('A · C · E',0.040,0.5585,0.008,0,'#ffffff');
  label('VOLLEY',0.045,0.700,0.010,0,'#d6ff8a');
  label('CROSS-COURT',-0.120,0.722,0.009,-1.25+Math.PI/2,'#ff9be2');
  label('TOPSPIN',CX-0.247,0.60,0.0085,-Math.PI/2,'#7fece2');
  label('HAWK-EYE',0.096,0.540,0.0062,0,'#ffe9a8');
  label('YOU',CX-0.097,0.462,0.0095,0,'#c8ff3a');label('BOT',CX-0.097,0.432,0.0095,0,'#ff8a7c');
  label('GAMES',CX,0.345,0.0085,0,'#ffffff');
  label('TOUR',CX-0.088,0.300,0.0075,0,'#ffffff');label('BONUS',CX-0.079,0.256,0.0075,0,'#ffd28a');
  label('CHALLENGE',CX-0.262,0.262,0.0062,-Math.PI/2,'#7fece2');label('OUT',mirror(CX-0.248),0.292,0.0075,Math.PI/2,'#ff8a8a');
  label('CROWD',0.150,0.662,0.0065,-1.26,'#ffe9a8');
  label('VOLLEY RACKET',0.214,0.60,0.0062,Math.PI/2,'#d6ff8a');
  await yield_();progress&&progress(0.5);
  paintSurface(0);
  // flat normal map with a fine grain (the court is smooth)
  const hw=256,hf=new Float32Array(hw*hw);for(let i=0;i<hw*hw;i++)hf[i]=h2(i%hw,(i/hw)|0,9)*0.5+h2((i%hw)>>1,((i/hw)|0)>>1,11)*0.5;
  return {col:PF.c,normal:normalCanvas(hf,hw,hw,0.9,true)};
}

// ---------- apron, plastics, misc canvases ----------
function paintApron(){
  // the canvas maps to the sheet x XL..LANE_X, y Y_MIN..Y_MIN+0.28; only the two corners and the strip under the drain show
  const w=1024,h=548,c=mkCanvas(w,h),g=c.getContext('2d');
  const lg=g.createLinearGradient(0,0,0,h);lg.addColorStop(0,'#0f5a3a');lg.addColorStop(1,'#063322');g.fillStyle=lg;g.fillRect(0,0,w,h);
  g.globalAlpha=0.2;for(let i=0;i<4000;i++){g.fillStyle=RNG()<0.5?'#000':'#2a8a5a';g.fillRect(RNG()*w,RNG()*h,1,1)}g.globalAlpha=1;
  const card=(x,y,cw,ch,title,lines)=>{g.fillStyle='#f4f7ee';g.beginPath();g.roundRect(x,y,cw,ch,10);g.fill();g.fillStyle='#0c3a26';g.beginPath();g.roundRect(x,y,cw,42,[10,10,0,0]);g.fill();
    g.fillStyle='#e6ff5a';g.font=`800 28px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(title,x+cw/2,y+23);
    g.fillStyle='#10201a';g.font=`600 20px ${FONT}`;lines.forEach((l,i)=>g.fillText(l,x+cw/2,y+66+i*26))};
  card(16,338,276,160,'HOW TO WIN',['Hit a flashing shot before','the shot clock runs out.','3 games win the match.']);
  card(738,338,276,160,'YOUR SHOTS',['Left: lob, drop shot','Right: smash, backhand','Top racket: cross-court']);
  g.fillStyle='#ffffff';g.font=`800 60px ${FONT}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText('CENTRE COURT',w/2,420);
  g.font=`600 22px ${FONT}`;g.fillStyle='#e6ff5a';g.fillText('GAME  ·  SET  ·  MATCH',w/2,456);
  return c;
}
function paintPlastic(){ // slingshot plastics: racket strings on green
  const w=512,h=512,c=mkCanvas(w,h),g=c.getContext('2d');
  const lg=g.createLinearGradient(0,0,w,h);lg.addColorStop(0,'#0f6a43');lg.addColorStop(1,'#084229');g.fillStyle=lg;g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(255,255,255,0.55)';g.lineWidth=4;for(let i=-8;i<16;i++){g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40+h,h);g.stroke();g.beginPath();g.moveTo(i*40+h,0);g.lineTo(i*40,h);g.stroke()}
  g.strokeStyle='#ffffff';g.lineWidth=20;g.strokeRect(10,10,w-20,h-20);
  g.fillStyle='#d8f23a';g.beginPath();g.arc(w*0.5,h*0.36,70,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.arc(w*0.5-88,h*0.36,80,-0.7,0.7);g.stroke();g.beginPath();g.arc(w*0.5+88,h*0.36,80,Math.PI-0.7,Math.PI+0.7);g.stroke();
  return c;
}
// tennis ball felt with its seam, as a texture that wraps a sphere
function paintBall(size=512){
  const w=size,h=size/2,c=mkCanvas(w,h),g=c.getContext('2d');g.fillStyle='#d2ee2e';g.fillRect(0,0,w,h);
  const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<w*h;i++){const n=(h2(i%w,(i/w)|0,3)-0.5)*26;d[i*4]+=n;d[i*4+1]+=n;d[i*4+2]+=n*0.4}g.putImageData(im,0,0);
  g.strokeStyle='#f6f8ee';g.lineWidth=h*0.075;g.lineCap='round';g.lineJoin='round';
  for(const off of [-w,0,w]){g.beginPath();for(let i=0;i<=200;i++){const u=i/200;const x=u*w+off,y=h/2+Math.sin(u*TAU*2)*h*0.27;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  return c;
}
function paintCap(){ // volley bumper cap: a tennis ball seen from above
  const s=256,c=mkCanvas(s,s),g=c.getContext('2d');const gr=g.createRadialGradient(s*0.42,s*0.4,0,s/2,s/2,s/2);gr.addColorStop(0,'#f2ff7a');gr.addColorStop(0.7,'#d2ee2e');gr.addColorStop(1,'#9fba18');g.fillStyle=gr;g.fillRect(0,0,s,s);
  g.strokeStyle='#ffffff';g.lineWidth=13;g.beginPath();g.arc(s/2-s*0.52,s/2,s*0.46,-0.85,0.85);g.stroke();g.beginPath();g.arc(s/2+s*0.52,s/2,s*0.46,Math.PI-0.85,Math.PI+0.85);g.stroke();return c}
function paintTargetFace(i){ // the A, C and E net targets
  const s=128,c=mkCanvas(s,s),g=c.getContext('2d');g.fillStyle='#f4f7ee';g.fillRect(0,0,s,s);
  g.fillStyle='#c22a2a';g.fillRect(0,0,s,18);g.fillRect(0,s-18,s,18);
  g.fillStyle='#10201a';g.font=`800 84px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('ACE'[i],s/2,s/2+6);return c}
function paintCross(i){ // cross-court standup targets
  const s=128,c=mkCanvas(s,s),g=c.getContext('2d');g.fillStyle='#2a1030';g.fillRect(0,0,s,s);g.strokeStyle='#ff5ad0';g.lineWidth=8;g.strokeRect(4,4,s-8,s-8);
  g.strokeStyle='#ffffff';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(100,96);g.lineTo(30,34);g.stroke();g.beginPath();g.moveTo(30,34);g.lineTo(60,38);g.moveTo(30,34);g.lineTo(34,64);g.stroke();
  g.fillStyle='#d8f23a';g.beginPath();g.arc(98,94,13,0,TAU);g.fill();return c}
function paintSpinner(){const w=256,h=128,c=mkCanvas(w,h),g=c.getContext('2d');g.fillStyle='#0f6a43';g.fillRect(0,0,w,h);g.strokeStyle='#ffffff';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
  g.fillStyle='#ffffff';g.font=`800 56px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('TOPSPIN',w/2,h/2+4);return c}
function paintNet(){ // mesh with a white tape along the top (alpha)
  const w=1024,h=64,c=mkCanvas(w,h),g=c.getContext('2d');g.clearRect(0,0,w,h);
  g.strokeStyle='rgba(20,24,22,0.9)';g.lineWidth=1.6;for(let x=0;x<=w;x+=8){g.beginPath();g.moveTo(x,10);g.lineTo(x,h);g.stroke()}for(let y=14;y<h;y+=8){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  g.fillStyle='#ffffff';g.fillRect(0,0,w,13);g.fillStyle='rgba(0,0,0,0.12)';g.fillRect(0,11,w,2);
  g.fillStyle='#ffffff';g.fillRect(w/2-7,0,14,h); // centre strap
  return c;
}
// the stand behind the far baseline: rows of spectators
function paintCrowd(){
  const w=1024,h=512,c=mkCanvas(w,h),g=c.getContext('2d');
  const lg=g.createLinearGradient(0,0,0,h);lg.addColorStop(0,'#0c2a1e');lg.addColorStop(1,'#134a33');g.fillStyle=lg;g.fillRect(0,0,w,h);
  const cols=['#f4f4f4','#ffd34d','#ff6a5a','#4aa8ff','#c8ff3a','#ff9be2','#ffffff','#f0c8a0','#e8e8e8','#9be0ff'];
  for(let row=0;row<13;row++){const y=70+row*33,n=34+row;g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(0,y+14,w,6);
    for(let i=0;i<n;i++){const x=(i+0.5+(row%2)*0.5)/n*w+rr(-4,4);const skin=['#f2d2b0','#d9a877','#a8744a','#7a4e2e','#f6e0c8'][Math.floor(RNG()*5)];
      g.fillStyle=cols[Math.floor(RNG()*cols.length)];g.beginPath();g.roundRect(x-9,y,18,20,5);g.fill();
      g.fillStyle=skin;g.beginPath();g.arc(x,y-6,7,0,TAU);g.fill();
      if(RNG()<0.25){g.fillStyle='#fff';g.fillRect(x-8,y-13,16,4)}}}
  // front wall of the stand
  g.fillStyle='#0c3a26';g.fillRect(0,h-58,w,58);g.fillStyle='#ffffff';g.font=`800 34px ${FONT}`;g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<3;i++)g.fillText(['GAME','SET','MATCH'][i],w*(0.2+i*0.3),h-28);
  g.fillStyle='#d8f23a';for(const x of [0.35,0.65]){g.beginPath();g.arc(w*x,h-28,10,0,TAU);g.fill()}
  return c;
}
