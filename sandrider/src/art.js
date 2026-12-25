// The painted pictures (made with Higgsfield, see tools/make-art.py): five surfaces, four skies and the skins of three models.
// The test card has them packed in pictures.js (window.ART): its frame has no origin of its own, so the browser won't hand picture files to the 3D scene there.
// Everything still works without them: a file that doesn't load leaves its plain stand-in and the look worked out in the shaders.
import * as T from 'three';
export const SURF=['sand','salt','rock','hide','hull'];
const img=n=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>no(new Error('picture '+n));i.src=(window.ART&&window.ART[n])||'art/'+n+'.webp'});
const dot=(...c)=>{const t=new T.DataTexture(new Uint8Array(c),1,1);t.needsUpdate=true;return t};
export function makeArt(U,{small,aniso}){
  const flat=new T.DataArrayTexture(new Uint8Array(SURF.length*4).fill(128),1,1,SURF.length);flat.needsUpdate=true;
  Object.assign(U,{tS:{value:flat},uArt:{value:0},tK0:{value:dot(0,0,0,255)},tK1:{value:dot(0,0,0,255)},uKm:{value:0},uKg:{value:new T.Vector2(1,1)},uSky:{value:0}});
  const skins={},skies=[],skin=k=>skins[k]||(skins[k]={value:dot(120,110,100,255)});
  const tex=(i,o={})=>{const t=new T.Texture(i);Object.assign(t,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,flipY:false,anisotropy:aniso,...o});t.needsUpdate=true;return t};
  // one texture with five layers: R brightness (128 = average), GB slope of the surface, A warmth
  const surfaces=async()=>{const n=small?512:1024,D=new Uint8Array(n*n*4*SURF.length),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});
    const pics=await Promise.all(SURF.map(img));pics.forEach((p,l)=>{x.drawImage(p,0,0,n,n);const d=x.getImageData(0,0,n,n).data,N=n*n,L=new Float32Array(N);let m=0,w=0;for(let i=0;i<N;i++){const r=d[i*4]/255,g=d[i*4+1]/255,b=d[i*4+2]/255;L[i]=r*r*.35+g*g*.5+b*b*.15;m+=L[i];w+=r/(b+.05)}m/=N;w/=N;
      const o=l*N*4,k=(n/1024)*[260,210,200,190,150][l]/Math.sqrt(m);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*n+i,e=(i+1)%n,a=(i+n-1)%n,s=(j+1)%n*n,t=(j+n-1)%n*n,z=o+q*4;D[z]=Math.min(255,L[q]/m*128);D[z+1]=Math.max(0,Math.min(255,128+(L[j*n+e]-L[j*n+a])*k));D[z+2]=Math.max(0,Math.min(255,128+(L[s+i]-L[t+i])*k));D[z+3]=Math.min(255,d[q*4]/(d[q*4+2]+13)/w*128)}});
    const t=new T.DataArrayTexture(D,n,n,SURF.length);Object.assign(t,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,anisotropy:aniso});t.needsUpdate=true;U.tS.value=t;U.uArt.value=1};
  const sky=async()=>{const p=await Promise.all([0,1,2,3].map(i=>img('sky'+i)));p.forEach((q,i)=>skies[i]=tex(q,{wrapS:T.MirroredRepeatWrapping,wrapT:T.ClampToEdgeWrapping}));U.uSky.value=1};
  const one=k=>img(k).then(i=>{skin(k).value=tex(i)});
  const quiet=p=>p.catch(e=>console.warn(e.message));
  const ready=Promise.race([Promise.all([surfaces(),sky(),...['runner','golem','harvester'].map(one)].map(quiet)),new Promise(r=>setTimeout(r,12000))]);
  return{skin,ready,setSky(i,j,t,a,b){if(!U.uSky.value)return;U.tK0.value=skies[i];U.tK1.value=skies[j];U.uKm.value=t;U.uKg.value.set(a,b)}}}
