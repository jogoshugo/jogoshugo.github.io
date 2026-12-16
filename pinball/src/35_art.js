// ===================== INSERTS + PLAYFIELD ARTWORK =====================
const INSERTS=[];
function ins(id,shape,x,y,o){const d=Object.assign({id,shape,x,y,color:'#ffb347',label:'',r:0.01,w:0.03,h:0.04,ang:0},o);INSERTS.push(d);return d}
{
  const ENC='ENCORE';for(let i=0;i<6;i++){const a=(160-i*28)*Math.PI/180;ins('encore'+i,'circle',CX+Math.cos(a)*0.088,0.405+Math.sin(a)*0.088,{r:0.0115,color:'#ffb23f',label:ENC[i]})}
  [-0.036,0,0.036].forEach((dx,i)=>ins('string'+i,'rect',CX+dx,0.538,{w:0.022,h:0.009,color:'#ff3d2e'}));
  ins('ramp','arrow',0.133,0.500,{w:0.034,h:0.05,ang:0,color:'#ff3b2f'});
  ins('jackpot','circle',0.133,0.455,{r:0.0095,color:'#ffffff',label:'J'});
  ins('orbit','arrow',CX-0.229,0.430,{w:0.03,h:0.045,ang:0,color:'#39d4c8'});
  ins('scoop','arrow',0.196,0.405,{w:0.03,h:0.044,ang:-0.22,color:'#f6efdc'});
  ins('curtain','star',0.168,0.525,{r:0.016,color:'#ffd34d'});
  ['I','II','III'].forEach((l,i)=>ins('act'+i,'circle',CX+(i-1)*0.036,0.300,{r:0.0095,color:'#fff1cf',label:l}));
  ['2','3','4','5'].forEach((l,i)=>ins('mult'+i,'circle',CX+(i-1.5)*0.03,0.252,{r:0.0085,color:'#ff8a2a',label:l+'×'}));
  ins('shoot','oval',CX,0.094,{w:0.054,h:0.021,color:'#ff2a2a',label:'SHOOT AGAIN'});
  ['A','C','T'].forEach((l,i)=>ins('lane'+i,'circle',L.topLanes[i],0.875,{r:0.0085,color:'#ffb23f',label:l}));
  ins('save','circle',CX,0.140,{r:0.0075,color:'#7fe0ff',label:'✚'});
  L.standups.forEach((t,i)=>ins('mask'+i,'circle',t.cx+t.nx*0.021,t.cy+t.ny*0.021,{r:0.0062,color:'#39d4c8'}));
  for(let i=0;i<5;i++)ins('applause'+i,'circle',CX+(i-2)*0.019,0.629,{r:0.0062,color:'#ffd34d'});
}

// small per-insert texture (lens + label). Emissive map uses same texture so labels stay dark.
function insertCanvas(d){
  const S=128,c=mkCanvas(S,S),x=c.getContext('2d');const col=hex(d.color);
  const g=x.createRadialGradient(S*0.45,S*0.4,2,S/2,S/2,S*0.55);
  g.addColorStop(0,`rgb(${Math.min(255,col[0]+60)},${Math.min(255,col[1]+60)},${Math.min(255,col[2]+60)})`);g.addColorStop(0.6,d.color);g.addColorStop(1,`rgb(${col[0]*0.45|0},${col[1]*0.45|0},${col[2]*0.45|0})`);
  x.fillStyle=g;x.fillRect(0,0,S,S);
  // faceted lens texture
  x.globalAlpha=0.18;x.strokeStyle='#fff';for(let i=0;i<9;i++){x.beginPath();x.arc(S/2,S/2,6+i*7,0,TAU);x.stroke()}x.globalAlpha=1;
  if(d.label){x.fillStyle='#1b0a06';const fs=d.label.length>3?20:d.label.length>1?54:76;x.font=`700 ${fs}px Cinzel, serif`;x.textAlign='center';x.textBaseline='middle';
    if(d.shape==='oval'){x.save();x.scale(1,2.2);x.fillText(d.label,S/2,S/2/2.2+1);x.restore()}else x.fillText(d.label,S/2,S/2+4)}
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

// ---------- the big painted playfield ----------
async function paintPlayfield(Wpx,progress){
  const Hpx=Math.round(Wpx*(Y_MAX-Y_MIN)/(XR-XL));const S=Wpx/(XR-XL);
  const X=x=>(x-XL)*S, Y=y=>(Y_MAX-y)*S;
  const c=mkCanvas(Wpx,Hpx),g=c.getContext('2d');
  // --- planks ---
  const wood=genWood(256,1024,{light:'#6b4129',dark:'#24120a',seed:11,ring:5});await yield_();progress&&progress(0.05);
  const plankW=0.062*S;const nP=Math.ceil(Wpx/plankW)+1;
  const hc=mkCanvas(Wpx>>1,Hpx>>1),hg=hc.getContext('2d');hg.fillStyle='#808080';hg.fillRect(0,0,hc.width,hc.height);
  for(let i=0;i<nP;i++){
    const x0=i*plankW;const tone=0.75+RNG()*0.35;let yy=-RNG()*Hpx*0.6;
    while(yy<Hpx){const len=Hpx*(0.35+RNG()*0.5);
      g.save();g.beginPath();g.rect(x0,yy,plankW,len);g.clip();
      g.translate(x0-RNG()*plankW*0.3,yy-RNG()*100);g.scale(plankW*1.3/256,Math.max(len,600)/1024);
      g.filter=`brightness(${tone})`;g.drawImage(wood.col,0,0);g.drawImage(wood.col,0,1024);g.filter='none';g.restore();
      // seams
      g.fillStyle='rgba(5,2,1,0.85)';g.fillRect(x0-1.5,yy,3,len);g.fillRect(x0,yy-1.5,plankW,3);
      hg.fillStyle='#3a3a3a';hg.fillRect((x0>>1)-1,yy>>1,2,len>>1);hg.fillRect(x0>>1,(yy>>1)-1,plankW>>1,2);
      // nails
      for(const ny of [yy+10,yy+len-10])for(const nx of [x0+plankW*0.2,x0+plankW*0.8]){g.fillStyle='#120a06';g.beginPath();g.arc(nx,ny,3.2,0,TAU);g.fill();g.fillStyle='#5a4a3a';g.beginPath();g.arc(nx-0.6,ny-0.6,1.6,0,TAU);g.fill()}
      yy+=len;
    }
  }
  await yield_();progress&&progress(0.15);
  // stain + varnish tone
  g.fillStyle='rgba(40,8,6,0.35)';g.globalCompositeOperation='multiply';g.fillRect(0,0,Wpx,Hpx);g.globalCompositeOperation='source-over';
  // scuffs & ball wear around flippers
  g.save();g.globalCompositeOperation='screen';for(let i=0;i<260;i++){const x=X(CX+rr(-0.2,0.2)),y=Y(rr(0.12,0.75));g.strokeStyle=`rgba(255,220,180,${rr(0.01,0.035)})`;g.lineWidth=rr(1,4);g.beginPath();g.arc(x,y,rr(30,400),rr(0,TAU),rr(0,TAU));g.stroke()}g.restore();
  // --- dark edges vignette + warm light pools (painted) ---
  {let gr=g.createRadialGradient(X(CX),Y(0.42),0.02*S,X(CX),Y(0.42),0.34*S);gr.addColorStop(0,'rgba(255,190,110,0.36)');gr.addColorStop(0.55,'rgba(255,150,70,0.12)');gr.addColorStop(1,'rgba(255,150,70,0)');g.fillStyle=gr;g.fillRect(0,0,Wpx,Hpx);
   gr=g.createRadialGradient(X(CX),Y(0.98),0,X(CX),Y(0.98),0.3*S);gr.addColorStop(0,'rgba(140,170,255,0.16)');gr.addColorStop(1,'rgba(140,170,255,0)');g.fillStyle=gr;g.fillRect(0,0,Wpx,Hpx);
   gr=g.createLinearGradient(0,0,Wpx,0);gr.addColorStop(0,'rgba(0,0,0,0.6)');gr.addColorStop(0.12,'rgba(0,0,0,0)');gr.addColorStop(0.88,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,0.6)');g.fillStyle=gr;g.fillRect(0,0,Wpx,Hpx)}
  // --- painted velvet drapes down both sides ---
  for(const side of [-1,1]){
    const x0=side<0?X(XL):X(LANE_X),wpx=0.075*S;const top=Y(1.17),bot=Y(side<0?0.52:0.62);
    g.save();g.beginPath();
    if(side<0){g.moveTo(x0,top);g.lineTo(x0+wpx,top);g.bezierCurveTo(x0+wpx*0.7,(top+bot)/2,x0+wpx*0.9,bot-40,x0+wpx*0.25,bot);g.quadraticCurveTo(x0+4,bot+30,x0,bot+60)}
    else{g.moveTo(x0,top);g.lineTo(x0-wpx,top);g.bezierCurveTo(x0-wpx*0.7,(top+bot)/2,x0-wpx*0.9,bot-40,x0-wpx*0.25,bot);g.quadraticCurveTo(x0-4,bot+30,x0,bot+60)}
    g.closePath();g.clip();
    const lg=g.createLinearGradient(x0-wpx,0,x0+wpx,0);for(let k=0;k<=14;k++){const t=k/14;const f=0.5+0.5*Math.sin(t*Math.PI*7);lg.addColorStop(t,`rgb(${70+f*95|0},${6+f*10|0},${12+f*12|0})`)}
    g.fillStyle=lg;g.fillRect(x0-wpx,top,wpx*2,bot-top+80);
    const sh=g.createLinearGradient(0,top,0,bot);sh.addColorStop(0,'rgba(0,0,0,0.5)');sh.addColorStop(0.4,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,0.55)');g.fillStyle=sh;g.fillRect(x0-wpx,top,wpx*2,bot-top+80);
    g.restore();
    // gold tie-back rope
    g.strokeStyle=goldGrad(g,x0,0,x0+side*-wpx,0);g.lineWidth=0.004*S;g.beginPath();const ty=Y(side<0?0.66:0.76);g.moveTo(x0,ty);g.quadraticCurveTo(x0-side*wpx*0.6,ty+30,x0-side*wpx*1.05,ty-10);g.stroke();
    g.fillStyle=goldGrad(g,x0-side*wpx,ty,x0-side*wpx,ty+60);g.beginPath();g.ellipse(x0-side*wpx*1.05,ty+22,10,26,0,0,TAU);g.fill();
  }
  await yield_();progress&&progress(0.25);
  // --- baked contact shadows under hardware ---
  const shadow=(x,y,r,a=0.6)=>{const gr=g.createRadialGradient(X(x),Y(y),0,X(x),Y(y),r*S);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(0.55,`rgba(0,0,0,${a*0.5})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(X(x),Y(y),r*S,0,TAU);g.fill()};
  for(const b of L.bumpers)shadow(b.x,b.y-0.004,0.05,0.75);
  for(const c of W.circles)if(c.kind!=='bumper')shadow(c.x,c.y,c.r+0.012,0.5);
  for(const s of L.slings)shadow((s.A[0]+s.B[0]+s.C[0])/3,(s.A[1]+s.B[1]+s.C[1])/3,0.07,0.55);
  shadow(L.scoop.x,L.scoop.y,0.04,0.7);shadow(CX,0.565,0.07,0.45);
  // line shadows: drawn on one quarter-size layer, blurred once, then laid over the playfield (much faster than blurring each line at full size)
  const shC=document.createElement('canvas');shC.width=Math.ceil(g.canvas.width/4);shC.height=Math.ceil(g.canvas.height/4);
  const sg=shC.getContext('2d');sg.setTransform(0.25,0,0,0.25,0,0);
  const lineShadow=(pts,wd)=>{sg.strokeStyle='rgba(0,0,0,0.45)';sg.lineWidth=wd*S;sg.lineCap='round';sg.lineJoin='round';sg.beginPath();pts.forEach((p,i)=>i?sg.lineTo(X(p[0]),Y(p[1])):sg.moveTo(X(p[0]),Y(p[1])));sg.stroke()};
  lineShadow(L.guideL,0.012);lineShadow(L.guideR,0.012);lineShadow(L.orbitWall,0.016);lineShadow(L.rampL,0.012);lineShadow(L.rampR,0.012);lineShadow(L.arc,0.02);lineShadow([[LANE_X,0],[LANE_X,0.79]],0.016);
  // ramp shadow (cast from the raised wireform)
  {const pts=RAMP.pts.filter((p,i)=>i%8==0).map(p=>[p.x+p.z*0.25,p.y-p.z*0.6]);sg.globalAlpha=0.5;lineShadow(pts,0.03);sg.globalAlpha=1}
  {const bl=document.createElement('canvas');bl.width=shC.width;bl.height=shC.height;const bg=bl.getContext('2d');bg.filter=`blur(${Math.max(0.5,0.004*S/4)}px)`;bg.drawImage(shC,0,0);
   g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(bl,0,0,g.canvas.width,g.canvas.height);g.restore()}
  await yield_();progress&&progress(0.3);
  // --- gold leaf filigree ---
  g.lineCap='round';g.lineJoin='round';
  const gline=(pts,wd)=>{g.strokeStyle=goldGrad(g,X(pts[0][0]),Y(pts[0][1]),X(pts[pts.length-1][0]),Y(pts[pts.length-1][1]));g.lineWidth=wd*S;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));g.stroke()};
  // spotlight ring
  g.save();g.strokeStyle=goldGrad(g,X(CX-0.12),0,X(CX+0.12),0);g.lineWidth=0.0022*S;g.beginPath();g.arc(X(CX),Y(0.405),0.112*S,0,TAU);g.stroke();g.lineWidth=0.001*S;g.beginPath();g.arc(X(CX),Y(0.405),0.118*S,0,TAU);g.stroke();
  // decorative ticks like a clock face / stage turntable
  for(let i=0;i<48;i++){const a=i/48*TAU;const r0=0.118*S,r1=(i%4?0.123:0.13)*S;g.beginPath();g.moveTo(X(CX)+Math.cos(a)*r0,Y(0.405)+Math.sin(a)*r0);g.lineTo(X(CX)+Math.cos(a)*r1,Y(0.405)+Math.sin(a)*r1);g.stroke()}
  g.restore();
  // marionette control cross emblem at the spotlight centre, with strings rising up-table
  {const cx=X(CX),cy=Y(0.405);g.save();g.translate(cx,cy);g.rotate(-0.12);
   g.fillStyle='rgba(15,6,4,0.65)';g.beginPath();g.ellipse(0,6,0.06*S,0.03*S,0,0,TAU);g.fill();
   g.fillStyle=goldGrad(g,-0.05*S,0,0.05*S,0);g.strokeStyle='#3a2208';g.lineWidth=3;
   g.beginPath();g.roundRect(-0.052*S,-0.006*S,0.104*S,0.012*S,8);g.fill();g.stroke();
   g.beginPath();g.roundRect(-0.006*S,-0.036*S,0.012*S,0.072*S,8);g.fill();g.stroke();
   for(const [px,py] of [[-0.048,0],[0.048,0],[0,-0.032],[0,0.032]]){g.beginPath();g.arc(px*S,py*S,0.006*S,0,TAU);g.fill();g.stroke()}
   g.restore();
   g.strokeStyle='rgba(240,225,190,0.35)';g.lineWidth=1.6;
   for(const [dx,ty] of [[-0.05,0.53],[0.05,0.53],[0,0.56],[-0.02,0.53],[0.02,0.53]]){g.beginPath();g.moveTo(cx+dx*S,cy);g.lineTo(cx+dx*S*0.6,Y(ty));g.stroke()}
  }
  // scrollwork flourishes
  g.strokeStyle=goldGrad(g,0,Y(0.5),0,Y(0.3));g.lineWidth=0.0018*S;
  scroll(g,X(CX-0.14),Y(0.47),0.0014*S,false,-0.4);scroll(g,X(CX+0.14),Y(0.47),0.0014*S,true,0.4);
  scroll(g,X(CX-0.12),Y(0.23),0.0012*S,false,0.5);scroll(g,X(CX+0.12),Y(0.23),0.0012*S,true,-0.5);
  scroll(g,X(CX),Y(0.64),0.0013*S,false,0);scroll(g,X(CX),Y(0.64),0.0013*S,true,0);
  // lane outline gilding
  gline([[CX-0.214,0.47],[CX-0.214,0.79]],0.0012);gline([[LANE_X-0.008,0.02],[LANE_X-0.008,0.77]],0.0010);
  gline(L.arc.slice(4,45).map(([x,y])=>[x*0.955,ARC_CY+(y-ARC_CY)*0.955]),0.0012);
  // --- shooter lane ---
  g.fillStyle='#0b0605';g.fillRect(X(LANE_X)+2,Y(0.80),X(XR)-X(LANE_X)-4,Y(0)-Y(0.80));
  g.save();g.translate(X(LANE_X+0.0185),Y(0.45));g.rotate(-Math.PI/2);g.font=`400 ${0.014*S}px "IM Fell English SC", serif`;g.fillStyle='#b8923f';g.textAlign='center';g.textBaseline='middle';g.fillText('— THE  PLAY  BEGINS —',0,0);g.restore();
  // --- insert lenses (dark when unlit, the 3D lamp sits on top) ---
  for(const d of INSERTS){g.save();g.translate(X(d.x),Y(d.y));g.rotate(-d.ang);
    g.fillStyle='#050202';g.strokeStyle=goldGrad(g,-20,-20,20,20);g.lineWidth=0.0016*S;const k=S*1.12;
    g.beginPath();if(d.shape==='circle')g.arc(0,0,d.r*k,0,TAU);else if(d.shape==='oval')g.ellipse(0,0,d.w/2*k,d.h/2*k,0,0,TAU);else if(d.shape==='rect')g.rect(-d.w/2*k,-d.h/2*k,d.w*k,d.h*k);else if(d.shape==='star')starPath(g,0,0,d.r*k,d.r*0.45*k);else if(d.shape==='arrow')arrowPath(g,0,0,d.w*k,d.h*k,0);
    g.fill();g.stroke();g.restore()}
  await yield_();progress&&progress(0.35);
  // --- lettering ---
  const label=(t,x,y,size,ang=0,col='#e8c878')=>{g.save();g.translate(X(x),Y(y));g.rotate(ang);g.font=`400 ${size*S}px "IM Fell English SC", serif`;g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='rgba(0,0,0,0.75)';g.fillText(t,2,3);g.fillStyle=col;g.fillText(t,0,0);g.restore()};
  label('cut the strings',CX,0.518,0.0105);
  label('encore',CX,0.352,0.012,0,'#ffd28a');
  label('act',CX-0.074,0.300,0.0085,0);
  label('bonus',CX-0.075,0.252,0.0075,0);
  label('wire walk',0.133,0.537,0.0085,0);
  label("prompter's box",0.205,0.392,0.0072,-1.1);
  label('stage door',CX-0.230,0.392,0.0068,-1.57);
  label('curtain call',0.168,0.548,0.0068,0,'#ffe9a8');
  label('return',CX-0.245,0.300,0.006,-1.57,'#a88a52');label('return',mirror(CX-0.245),0.300,0.006,1.57,'#a88a52');
  label('applause',CX,0.648,0.0072);label('light all three',-0.090,0.738,0.0050,-0.35,'#c9a24f');label('two faces',-0.168,0.655,0.0050,-0.23,'#8fd8cf');
  // signature-style title at the bottom
  label('The Puppet Theatre',CX,0.123,0.0095,0,'#c9a24f');
  await yield_();progress&&progress(0.42);
  // --- final: varnish sheen noise + subtle dirt ---
  {const n=mkCanvas(256,256),nx=n.getContext('2d'),im=nx.createImageData(256,256);for(let i=0;i<256*256;i++){const v=h2(i&255,i>>8,5)*40;im.data[i*4]=v;im.data[i*4+1]=v*0.8;im.data[i*4+2]=v*0.6;im.data[i*4+3]=22}nx.putImageData(im,0,0);g.fillStyle=g.createPattern(n,'repeat');g.fillRect(0,0,Wpx,Hpx)}
  // height map for normals (half res): seams + grain + lens rims
  const hd=hg.getImageData(0,0,hc.width,hc.height).data,hw=hc.width,hh=hc.height,hf=new Float32Array(hw*hh);
  const wc=mkCanvas(hw,hh),wx=wc.getContext('2d');wx.drawImage(c,0,0,hw,hh);const wd=wx.getImageData(0,0,hw,hh).data;
  for(let i=0;i<hw*hh;i++)hf[i]=hd[i*4]/255*1.0+(wd[i*4]/255)*0.18;
  await yield_();progress&&progress(0.5);
  return {col:c,normal:normalCanvas(hf,hw,hh,2.2,false)};
}

// ---------- apron, backdrop, plastics, misc canvases ----------
function paintApron(){
  const w=1024,h=420,c=mkCanvas(w,h),g=c.getContext('2d');
  const lg=g.createLinearGradient(0,0,0,h);lg.addColorStop(0,'#3d0a10');lg.addColorStop(1,'#1a0306');g.fillStyle=lg;g.fillRect(0,0,w,h);
  g.globalAlpha=0.25;for(let i=0;i<4000;i++){g.fillStyle=RNG()<0.5?'#000':'#5a1a1a';g.fillRect(RNG()*w,RNG()*h,1,1)}g.globalAlpha=1;
  g.strokeStyle=goldGrad(g,0,0,w,0);g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);g.lineWidth=2;g.strokeRect(22,22,w-44,h-44);
  const card=(x,y,cw,ch,title,lines)=>{g.fillStyle='#efe2c4';g.fillRect(x,y,cw,ch);g.strokeStyle='#6b4a1c';g.lineWidth=3;g.strokeRect(x+6,y+6,cw-12,ch-12);
    g.fillStyle='#2a1208';g.font='400 30px "IM Fell English SC", serif';g.textAlign='center';g.fillText(title,x+cw/2,y+44);
    g.font='500 17px Cinzel, serif';lines.forEach((l,i)=>g.fillText(l,x+cw/2,y+80+i*25))};
  card(40,170,300,220,'Programme',['Cut all three strings','then visit the Prompter','for a Curtain Call','and 15 s of ball save']);
  card(w-340,170,300,220,'House Rules',['Six wire walks spell ENCORE','Light all 3 bumpers','to raise their value','Fill APPLAUSE: super ×5']);
  g.fillStyle=goldGrad(g,300,0,720,0);g.font='400 64px "IM Fell English SC", serif';g.textAlign='center';g.fillText('The Puppet Theatre',w/2,110);
  g.font='500 20px Cinzel, serif';g.fillStyle='#d9b768';g.fillText('nightly performances · no refunds',w/2,146);
  return c;
}
function paintBackdrop(){
  const w=1024,h=768,c=mkCanvas(w,h),g=c.getContext('2d');
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#070a1e');sky.addColorStop(0.55,'#1a2346');sky.addColorStop(1,'#3a2a3a');g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<220;i++){g.fillStyle=`rgba(255,250,230,${rr(0.2,0.9)})`;const s=rr(0.6,2.2);g.fillRect(RNG()*w,RNG()*h*0.6,s,s)}
  // moon (painted, with a sly crescent face)
  const mx=w*0.72,my=h*0.24,mr=92;let gr=g.createRadialGradient(mx,my,mr*0.6,mx,my,mr*2.6);gr.addColorStop(0,'rgba(255,240,200,0.35)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#f3e6bd';g.beginPath();g.arc(mx,my,mr,0,TAU);g.fill();g.fillStyle='#1a2346';g.beginPath();g.arc(mx-38,my-18,mr*0.92,0,TAU);g.fill();
  g.fillStyle='rgba(150,120,80,0.5)';g.beginPath();g.arc(mx+52,my-8,7,0,TAU);g.fill();
  // painted clouds
  for(let i=0;i<14;i++){g.fillStyle=`rgba(120,130,170,${rr(0.05,0.14)})`;g.beginPath();g.ellipse(rr(0,w),rr(h*0.1,h*0.45),rr(80,220),rr(14,34),0,0,TAU);g.fill()}
  // crooked rooftops silhouette
  g.fillStyle='#0b0710';g.beginPath();g.moveTo(0,h);let x=0;while(x<w){const bw=rr(60,140),bh=rr(150,330),lean=rr(-18,18);g.lineTo(x,h-bh*0.7);g.lineTo(x+bw*0.5+lean,h-bh);g.lineTo(x+bw,h-bh*0.7);
    if(RNG()<0.5){g.lineTo(x+bw*0.75,h-bh*0.78);g.lineTo(x+bw*0.75,h-bh*0.95);g.lineTo(x+bw*0.85,h-bh*0.95);g.lineTo(x+bw*0.85,h-bh*0.74)}x+=bw}
  g.lineTo(w,h);g.closePath();g.fill();
  for(let i=0;i<16;i++){g.fillStyle=`rgba(255,${180+RNG()*50|0},90,${rr(0.5,0.9)})`;g.fillRect(rr(20,w-20),rr(h-240,h-60),rr(6,10),rr(9,14))}
  // canvas texture + aged cracks
  g.globalAlpha=0.08;for(let y=0;y<h;y+=3){g.fillStyle=y%6?'#000':'#fff';g.fillRect(0,y,w,1)}g.globalAlpha=1;
  const vg=g.createRadialGradient(w/2,h/2,h*0.3,w/2,h/2,h*0.9);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.7)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  return c;
}
function paintPlastic(kind){ // slingshot / top plastics with alpha
  const w=512,h=512,c=mkCanvas(w,h),g=c.getContext('2d');
  g.clearRect(0,0,w,h);
  // crimson lacquer with gilded border; painted drapery + tassels
  const lg=g.createLinearGradient(0,0,w,h);lg.addColorStop(0,'#7c0f1a');lg.addColorStop(0.5,'#a8182a');lg.addColorStop(1,'#4a0610');g.fillStyle=lg;g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){const x=i*w/8;const fg=g.createLinearGradient(x-30,0,x+30,0);fg.addColorStop(0,'rgba(0,0,0,0)');fg.addColorStop(0.5,'rgba(0,0,0,0.35)');fg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fg;g.fillRect(x-30,0,60,h)}
  g.strokeStyle=goldGrad(g,0,0,w,h);g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);g.lineWidth=4;g.strokeRect(30,30,w-60,h-60);
  g.lineWidth=5;scroll(g,w*0.5,h*0.55,3.2,false);scroll(g,w*0.5,h*0.55,3.2,true);
  if(kind==='mask'){ // simple domino-mask emblem
    g.fillStyle=goldGrad(g,w*0.3,0,w*0.7,0);g.beginPath();g.ellipse(w*0.5,h*0.3,95,40,0,0,TAU);g.fill();g.fillStyle='#3a0508';g.beginPath();g.ellipse(w*0.42,h*0.3,24,14,-0.2,0,TAU);g.ellipse(w*0.58,h*0.3,24,14,0.2,0,TAU);g.fill()}
  return c;
}
function paintCap(){ // pop bumper cap top
  const s=256,c=mkCanvas(s,s),g=c.getContext('2d');const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'#fff6dc');gr.addColorStop(0.7,'#e6c27a');gr.addColorStop(1,'#a87a2a');g.fillStyle=gr;g.fillRect(0,0,s,s);
  g.strokeStyle='#5a1208';g.lineWidth=6;g.beginPath();g.arc(s/2,s/2,s*0.42,0,TAU);g.stroke();
  g.fillStyle='#7a1010';starPath(g,s/2,s/2,s*0.3,s*0.13,5);g.fill();g.fillStyle='#ffe9b0';g.beginPath();g.arc(s/2,s/2,s*0.07,0,TAU);g.fill();return c}
function paintTargetFace(i){
  const s=128,c=mkCanvas(s,s),g=c.getContext('2d');g.fillStyle='#f0e4c8';g.fillRect(0,0,s,s);
  g.fillStyle='#7a1414';g.fillRect(0,0,s,16);g.fillRect(0,s-16,s,16);
  // thread spool
  g.fillStyle='#5b3a1c';g.fillRect(40,30,48,10);g.fillRect(40,88,48,10);g.fillStyle='#b01e2a';g.fillRect(46,40,36,48);g.strokeStyle='#ffd0c0';g.lineWidth=1.5;for(let y=44;y<88;y+=5){g.beginPath();g.moveTo(46,y);g.lineTo(82,y+2);g.stroke()}
  g.strokeStyle='#2a1208';g.lineWidth=2;g.beginPath();g.moveTo(82,60);g.quadraticCurveTo(110,50,120,8);g.stroke();
  g.fillStyle='#2a1208';g.font='700 18px Cinzel';g.textAlign='center';g.fillText(['I','II','III'][i],s/2,s-22);return c}
function paintProscenium(){
  const w=1024,h=512,c=mkCanvas(w,h),g=c.getContext('2d');
  const lg=g.createLinearGradient(0,0,0,h);lg.addColorStop(0,'#4a0a12');lg.addColorStop(1,'#240407');g.fillStyle=lg;g.fillRect(0,0,w,h);
  g.globalAlpha=0.2;for(let i=0;i<6000;i++){g.fillStyle=RNG()<0.5?'#000':'#8a2a2a';g.fillRect(RNG()*w,RNG()*h,2,1)}g.globalAlpha=1;
  g.strokeStyle=goldGrad(g,0,0,w,0);g.lineWidth=5;for(let i=0;i<14;i++){scroll(g,40+i*72,h*0.5,1.5,i%2===1,0)}
  g.lineWidth=10;g.strokeRect(6,6,w-12,h-12);
  return c;
}

function paintMask(tragic){
  const s=128,c=mkCanvas(s,s),g=c.getContext('2d');g.fillStyle='#14302e';g.fillRect(0,0,s,s);g.strokeStyle='#d8b25a';g.lineWidth=6;g.strokeRect(3,3,s-6,s-6);
  // ivory theatre mask (generic stage motif)
  g.fillStyle='#efe4c8';g.beginPath();g.moveTo(24,30);g.quadraticCurveTo(64,14,104,30);g.quadraticCurveTo(110,82,64,112);g.quadraticCurveTo(18,82,24,30);g.fill();
  g.fillStyle='#14302e';const brow=tragic?-1:1;
  for(const x of [46,82]){g.save();g.translate(x,52);g.rotate((x<64?-1:1)*0.25*brow);g.beginPath();g.ellipse(0,0,12,tragic?6:8,0,0,TAU);g.fill();g.restore()}
  g.lineWidth=7;g.strokeStyle='#14302e';g.beginPath();if(tragic){g.arc(64,98,18,Math.PI*1.15,Math.PI*1.85)}else{g.arc(64,74,20,Math.PI*0.15,Math.PI*0.85)}g.stroke();
  return c}
function paintSpinner(){const w=256,h=128,c=mkCanvas(w,h),g=c.getContext('2d');g.fillStyle='#7c0f1a';g.fillRect(0,0,w,h);g.strokeStyle=goldGrad(g,0,0,w,0);g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
  g.fillStyle=goldGrad(g,0,20,0,110);starPath(g,w/2,h/2,40,17,5);g.fill();for(const x of [40,w-40]){g.beginPath();g.arc(x,h/2,9,0,TAU);g.fill()}return c}
