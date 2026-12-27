// ===================== ART: TEXTURES, MATERIALS, MARIONETTES =====================
const sqX=f=>f-3.5,sqZ=r=>3.5-r;
const sqPos=sq=>new THREE.Vector3(sqX(sq&7),0,sqZ(sq>>4));
const lathe=(pts,seg=32)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

function genGrain(w,h,light,dark,seed,ring=6){ // plain wood grain canvas
  const L=hexc(light),D=hexc(dark),c=mkCanvas(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;
  for(let y=0;y<h;y++){const v=y/h;for(let x=0;x<w;x++){const u=x/w;const warp=fbm(u*3,v*1,3,3,seed);
    const rg=fract(u*ring+warp*2.2+fbm(u*2,v*6,2,2,seed+5)*0.25);const late=Math.pow(sstep(0.55,0.98,rg),1.5)+Math.pow(1-rg,18)*0.5;
    const streak=fbm(u*60,v*3,60,3,seed+9);const t=clamp(late*0.55+streak*0.4-0.1,0,1);const i=(y*w+x)*4;
    d[i]=L[0]+(D[0]-L[0])*t;d[i+1]=L[1]+(D[1]-L[1])*t;d[i+2]=L[2]+(D[2]-L[2])*t;d[i+3]=255}}
  g.putImageData(im,0,0);return c}
function hexc(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}

// ---------- shared materials ----------
let MAT,GEO={};
function buildMaterials(){
  const grain=ctex(genGrain(256,256,'#ffffff','#cfc3b0',7,5),true,true);
  const std=(o)=>new THREE.MeshStandardMaterial(o);
  const side=w=>({
    body:std({color:w?0xf4e7cf:0x3a2028,map:grain,roughness:0.36}),
    body2:std({color:w?0xe4d2b0:0x281418,map:grain,roughness:0.4}),
    accent:std({color:w?0x1f7a74:0xa3182c,roughness:0.55}),
    trim:std({color:w?0xe0b75c:0xc9ccd6,metalness:0.85,roughness:0.28}),
    skin:std({color:w?0xf5d2a6:0xc08a5e,map:grain,roughness:0.5}),
    hair:std({color:w?0xf8f2e2:0x1a1214,roughness:0.7}),
    cape:std({color:w?0x1f7a74:0xa3182c,roughness:0.55,side:THREE.DoubleSide}),
  });
  MAT={w:side(true),b:side(false),
    dark:std({color:0x150a0a,roughness:0.9}),black:new THREE.MeshBasicMaterial({color:0x040202}),
    ivory:std({color:0xfff6e2,roughness:0.4}),
    iron:std({color:0x2c2c30,metalness:0.7,roughness:0.4}),brass:std({color:0xd6a84a,metalness:0.9,roughness:0.25}),
    wood:std({color:0xb07a46,map:grain,roughness:0.55}),rope:std({color:0xcaa874,roughness:0.9}),
    red:std({color:0xd02030,roughness:0.5}),cream:std({color:0xfff1d8,roughness:0.8}),pink:std({color:0xf7a1b8,roughness:0.6}),
    yellow:std({color:0xffd23a,roughness:0.45}),orange:std({color:0xff8a1a,roughness:0.5}),sack:std({color:0x9b7a4c,roughness:0.95}),
    green:std({color:0x3aa860,roughness:0.5}),blade:std({color:0xe9eef4,metalness:0.45,roughness:0.28}),steel:std({color:0xdfe4ea,metalness:0.9,roughness:0.2}),
    magic:new THREE.MeshBasicMaterial({color:0xb8f0ff,transparent:true,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false}),
    hole:new THREE.MeshBasicMaterial({color:0x000000}),
  };
}
