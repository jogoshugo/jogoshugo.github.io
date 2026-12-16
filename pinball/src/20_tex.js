// ===================== PROCEDURAL TEXTURES =====================
function vn2(x,y,px,py,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const x0=((xi%px)+px)%px,y0=((yi%py)+py)%py,x1=(x0+1)%px,y1=(y0+1)%py;
  const a=h2(x0,y0,s),b=h2(x1,y0,s),c=h2(x0,y1,s),d=h2(x1,y1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fb2(x,y,px,py,oct,s){let a=.5,t=0,n=0;for(let o=0;o<oct;o++){t+=a*vn2(x,y,px,py,s+o*13);n+=a;x*=2;y*=2;px*=2;py*=2;a*=.5}return t/n}
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];

// Wood: grain runs along v. Returns canvases {col,hgt(Float32),rough}
function genWood(w,h,o){
  const L=hex(o.light),D=hex(o.dark),seed=o.seed||1,ringF=o.ring||7,c=mkCanvas(w,h),ctx=c.getContext('2d'),img=ctx.createImageData(w,h),d=img.data;
  const hf=new Float32Array(w*h),rf=new Float32Array(w*h);
  for(let y=0;y<h;y++){const v=y/h;for(let x=0;x<w;x++){const u=x/w;
    const warp=fb2(u*3,v*1,3,1,3,seed);
    const ring=fract(u*ringF+warp*2.4+fb2(u*2,v*6,2,6,2,seed+5)*0.25);
    const late=Math.pow(sstep(0.55,0.98,ring),1.5)+Math.pow(1-ring,18)*0.6;
    const streak=fb2(u*90,v*3,90,3,3,seed+9);
    const pore=h2(x,y>>1,seed)<0.06?1:0;
    let t=clamp(late*0.62+streak*0.42-0.12+pore*0.18,0,1);
    const i=(y*w+x)*4;
    d[i]=L[0]+(D[0]-L[0])*t;d[i+1]=L[1]+(D[1]-L[1])*t;d[i+2]=L[2]+(D[2]-L[2])*t;d[i+3]=255;
    hf[y*w+x]=-late*0.6-pore*0.5+streak*0.25;rf[y*w+x]=0.38+late*0.22+pore*0.25;
  }}
  ctx.putImageData(img,0,0);return {col:c,hf,rf,w,h};
}
function woodMaterialSet(o,size=512){
  const g=genWood(size,size,o);
  const map=ctex(g.col,true,true),normalMap=ctex(normalCanvas(g.hf,size,size,o.bump||3),false,true),roughnessMap=ctex(grayCanvas(g.rf,size,size),false,true);
  return {map,normalMap,roughnessMap,raw:g};
}

// Velvet pile: fine fbm + vertical seams
function genVelvet(size){const c=mkCanvas(size,size),ctx=c.getContext('2d'),img=ctx.createImageData(size,size),d=img.data,hf=new Float32Array(size*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const n=fb2(x/size*64,y/size*64,64,64,3,77),n2=fb2(x/size*6,y/size*3,6,3,3,78);const v=0.75+0.25*n*n2*1.6;const i=(y*size+x)*4;
    d[i]=v*255;d[i+1]=v*255;d[i+2]=v*255;d[i+3]=255;hf[y*size+x]=n*0.6+n2*0.4}
  ctx.putImageData(img,0,0);return {col:c,hf}}

// Brushed metal roughness/normal tile
function genBrushed(size){const hf=new Float32Array(size*size),rf=new Float32Array(size*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const n=fb2(x/size*2,y/size*220,2,220,3,31);hf[y*size+x]=n;rf[y*size+x]=0.18+n*0.2}
  return {n:ctex(normalCanvas(hf,size,size,0.6),false,true),r:ctex(grayCanvas(rf,size,size),false,true)}}

// Cracked paint (porcelain/lacquer). base colour gradient fn(u,v)->[r,g,b]
function genCracked(w,h,colorFn,o={}){const c=mkCanvas(w,h),ctx=c.getContext('2d'),img=ctx.createImageData(w,h),d=img.data,hf=new Float32Array(w*h);
  const seed=o.seed||3;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h;
    // voronoi-ish craquelure from warped cells
    const wx=u*o.cells+fb2(u*4,v*4,4,4,3,seed)*1.3,wy=v*o.cells*0.6+fb2(u*4+3,v*4,4,4,3,seed+1)*1.3;
    const cx=Math.floor(wx),cy=Math.floor(wy);let m1=9,m2=9;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const px=cx+i+h2(cx+i,cy+j,seed),py=cy+j+h2(cx+i,cy+j,seed+7);const dd=(wx-px)**2+(wy-py)**2;if(dd<m1){m2=m1;m1=dd}else if(dd<m2)m2=dd}
    const edge=Math.sqrt(m2)-Math.sqrt(m1);const crack=1-sstep(0.0,o.width||0.06,edge);
    const grime=fb2(u*8,v*8,8,8,4,seed+3);
    const col=colorFn(u,v,grime);const k=1-crack*0.75-grime*0.18;const i=(y*w+x)*4;
    d[i]=col[0]*k;d[i+1]=col[1]*k;d[i+2]=col[2]*k;d[i+3]=255;hf[y*w+x]=-crack*1.0+grime*0.2}
  ctx.putImageData(img,0,0);return {col:c,hf}}

// radial glow sprite
function glowTex(size=128,inner='rgba(255,255,255,1)'){const c=mkCanvas(size,size),x=c.getContext('2d');const g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,inner);g.addColorStop(0.25,'rgba(255,255,255,0.45)');g.addColorStop(0.6,'rgba(255,255,255,0.08)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,size,size);return ctex(c,true)}
function blobTex(size=128){const c=mkCanvas(size,size),x=c.getContext('2d');const g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,'rgba(0,0,0,0.85)');g.addColorStop(0.5,'rgba(0,0,0,0.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,size,size);return ctex(c,false)}

// ---------- shared drawing helpers ----------
function goldGrad(ctx,x0,y0,x1,y1){const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#7a5418');g.addColorStop(0.35,'#f6dc8c');g.addColorStop(0.5,'#c79a3e');g.addColorStop(0.7,'#fff0b8');g.addColorStop(1,'#8a6020');return g}
function scroll(ctx,x,y,s,flip,rot=0){ // acanthus-like scroll curl
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(flip?-s:s,s);ctx.beginPath();
  ctx.moveTo(0,0);ctx.bezierCurveTo(10,-14,34,-16,40,-2);ctx.bezierCurveTo(44,8,34,16,26,10);ctx.bezierCurveTo(20,5,24,-2,30,0);
  ctx.moveTo(0,0);ctx.bezierCurveTo(-8,10,-26,14,-36,8);ctx.bezierCurveTo(-44,2,-40,-10,-32,-8);ctx.bezierCurveTo(-26,-6,-28,0,-33,1);
  ctx.moveTo(4,-4);ctx.bezierCurveTo(10,-26,0,-38,-8,-34);
  ctx.restore();ctx.stroke();
}
function starPath(ctx,x,y,r1,r2,n=5,rot=-Math.PI/2){ctx.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath()}
function arrowPath(ctx,x,y,w,h,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.beginPath();
  ctx.moveTo(0,-h/2);ctx.lineTo(w/2,-h/2+w*0.55);ctx.lineTo(w*0.2,-h/2+w*0.55);ctx.lineTo(w*0.2,h/2);ctx.lineTo(-w*0.2,h/2);ctx.lineTo(-w*0.2,-h/2+w*0.55);ctx.lineTo(-w/2,-h/2+w*0.55);ctx.closePath();ctx.restore()}
