// The painted pictures (made with Higgsfield, see tools/make-art.py): seven surfaces and two skies, loaded after the game is on screen.
// Everything still works without them: a file that doesn't load leaves the look worked out in the shaders.
import * as T from 'three';
const SURF=['grass','rock','sand','snow','roof','wall','armour'],SLOPE=[230,260,250,300,150,190,170];
const dot=(...c)=>{const t=new T.DataTexture(new Uint8Array(c),1,1);t.needsUpdate=true;return t};
const none=new T.DataArrayTexture(new Uint8Array(SURF.length*4).fill(128),1,1,SURF.length);none.needsUpdate=true;
// shared by every material that wants them; uArt and uSky fade in once the pictures are there
export const ART={tG:{value:none},uArt:{value:0},tK0:{value:dot(0,0,0,255)},tK1:{value:dot(0,0,0,255)},uSky:{value:0}};
const img=n=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>no(new Error('picture '+n));i.src=PIC[n]});
let PIC={};
// the pictures come inside a script: some hosts show the game in a locked frame, where a picture file counts as foreign and may not become a texture
const fetchPics=()=>new Promise((ok,no)=>{const e=document.createElement('script');e.src='art/pictures.js';e.onload=()=>{PIC=window.EMPIRE_PICTURES;ok()};e.onerror=()=>no(new Error('art/pictures.js'));document.head.append(e)});
const rest=()=>new Promise(r=>setTimeout(r,16));let goal=[0,0];
export async function loadArt(small){const quiet=p=>p.catch(e=>console.warn(e.message));try{await fetchPics()}catch(e){console.warn(e.message);window.__art=true;return}
  const sky=async()=>{const p=await Promise.all([img('sky0'),img('sky1')]);p.forEach((q,i)=>{const t=new T.Texture(q);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;ART[i?'tK1':'tK0'].value=t});goal[1]=1};
  // one texture with seven layers: R brightness (128 = average), GB slope of the surface, A warmth
  const surfaces=async()=>{const n=small?512:1024,N=n*n,D=new Uint8Array(N*4*SURF.length),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),pics=await Promise.all(SURF.map(img));
    for(let l=0;l<SURF.length;l++){await rest();x.drawImage(pics[l],0,0,n,n);const d=x.getImageData(0,0,n,n).data,Y=new Float32Array(N);let m=0,w=0;for(let i=0;i<N;i++){const r=d[i*4]/255,g=d[i*4+1]/255,b=d[i*4+2]/255;Y[i]=r*r*.35+g*g*.5+b*b*.15;m+=Y[i];w+=r/(b+.05)}m/=N;w/=N;await rest();
      const o=l*N*4,k=(n/1024)*SLOPE[l]/Math.sqrt(m);for(let j=0;j<n;j++){const s=(j+1)%n*n,t=(j+n-1)%n*n;for(let i=0;i<n;i++){const q=j*n+i,z=o+q*4,gx=128+(Y[j*n+(i+1)%n]-Y[j*n+(i+n-1)%n])*k,gy=128+(Y[s+i]-Y[t+i])*k;D[z]=Math.min(255,Y[q]/m*128);D[z+1]=gx<0?0:gx>255?255:gx;D[z+2]=gy<0?0:gy>255?255:gy;D[z+3]=Math.min(255,d[q*4]/(d[q*4+2]+13)/w*128)}}}
    const t=new T.DataArrayTexture(D,n,n,SURF.length);Object.assign(t,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,anisotropy:small?4:8});t.needsUpdate=true;await rest();ART.tG.value=t;goal[0]=1};
  await Promise.all([surfaces(),sky()].map(quiet));window.__art=true}
export const artStep=dt=>{const k=1-Math.exp(-dt*2.5);[ART.uArt,ART.uSky].forEach((u,i)=>u.value+=(goal[i]-u.value)*k)};
