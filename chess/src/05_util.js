// ===================== UTILITIES =====================
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const fract=x=>x-Math.floor(x);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const RNG=mulberry32(20261214);
const rr=(a,b)=>a+(b-a)*RNG();
const TAU=Math.PI*2;

// integer hash -> [0,1)
function h2(x,y,s){let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
// periodic value noise (period p cells)
function vnoise(x,y,p,s){
  const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi;
  const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const x0=((xi%p)+p)%p,y0=((yi%p)+p)%p,x1=(x0+1)%p,y1=(y0+1)%p;
  const a=h2(x0,y0,s),b=h2(x1,y0,s),c=h2(x0,y1,s),d=h2(x1,y1,s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,p,oct,s,gain){oct=oct||5;s=s||0;gain=gain||0.5;let a=0.5,sum=0,n=0;for(let o=0;o<oct;o++){sum+=a*vnoise(x,y,p,s+o*31);n+=a;x*=2;y*=2;p*=2;a*=gain}return sum/n}

function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function ctex(c,srgb=true,rep=false){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.needsUpdate=true;return t}
// height Float32Array -> tangent-space normal map canvas
function normalCanvas(hf,w,h,strength,wrap=true){
  const c=mkCanvas(w,h),ctx=c.getContext('2d'),img=ctx.createImageData(w,h),d=img.data;
  const H=(x,y)=>{if(wrap){x=(x+w)%w;y=(y+h)%h}else{x=clamp(x,0,w-1);y=clamp(y,0,h-1)}return hf[y*w+x]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const dx=(H(x+1,y)-H(x-1,y))*strength,dy=(H(x,y+1)-H(x,y-1))*strength;
    let nx=-dx,ny=dy,nz=1;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
    const i=(y*w+x)*4;d[i]=(nx*.5+.5)*255;d[i+1]=(ny*.5+.5)*255;d[i+2]=(nz*.5+.5)*255;d[i+3]=255;
  }
  ctx.putImageData(img,0,0);return c;
}
function grayCanvas(f,w,h){const c=mkCanvas(w,h),ctx=c.getContext('2d'),img=ctx.createImageData(w,h),d=img.data;for(let i=0;i<w*h;i++){const v=clamp(f[i],0,1)*255;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255}ctx.putImageData(img,0,0);return c}

// phys (x across, y up-table, h above playfield) -> table-local 3D
const P3=(x,y,h=0)=>new THREE.Vector3(x,h,-y);
const yield_=()=>new Promise(r=>setTimeout(r,0));
