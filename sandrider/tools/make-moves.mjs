// Fits recorded moves from Quaternius' "Universal Animation Library" 1 and 2 (free Standard sets, CC0, quaternius.com) to our runner's 13 bones.
// node tools/make-moves.mjs <library1.glb> <library2.glb>  -> src/moves.bin + src/moves.json      (add --sheet for a picture of every clip: /tmp/moves.svg)
import * as T from 'three';import fs from 'fs';
const [f1,f2]=process.argv.slice(2),sheet=process.argv.includes('--sheet');
class Glb{constructor(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12);this.g=JSON.parse(b.subarray(20,20+n));this.b=b.subarray(28+n);const N=this.g.nodes;this.par=N.map(()=>-1);N.forEach((x,i)=>(x.children||[]).forEach(c=>this.par[c]=i));this.id=Object.fromEntries(N.map((x,i)=>[x.name,i]))}
  acc(i){const a=this.g.accessors[i],v=this.g.bufferViews[a.bufferView],n=a.count*({SCALAR:1,VEC3:3,VEC4:4}[a.type]),o=this.b.byteOffset+(v.byteOffset||0)+(a.byteOffset||0);return new Float32Array(this.b.buffer.slice(o,o+n*4))}
  clip(name){const a=this.g.animations.find(x=>x.name===name);if(!a)throw name;const ch={};let d=0;for(const c of a.channels){const s=a.samplers[c.sampler],t=this.acc(s.input);d=Math.max(d,t[t.length-1]);(ch[c.target.node]??={})[c.target.path]={t,v:this.acc(s.output),mode:s.interpolation}}return{ch,d}}
  // world position and rotation of every node at time t
  pose(c,t){const N=this.g.nodes,W=[];const get=i=>{if(W[i])return W[i];const n=N[i],h=c?.ch[i]||{},s=(k,w,def)=>{const q=h[k];if(!q)return n[k]||def;let j=0;while(j<q.t.length-2&&t>=q.t[j+1])j++;if(q.t.length<2)return[...q.v.slice(0,w)];const u=q.mode==='STEP'?0:Math.min(1,Math.max(0,(t-q.t[j])/(q.t[j+1]-q.t[j]))),A=[...q.v.slice(j*w,j*w+w)],B=[...q.v.slice(j*w+w,j*w+2*w)];if(w===4)return new T.Quaternion(...A).slerp(new T.Quaternion(...B),u).toArray();return A.map((x,k)=>x+(B[k]-x)*u)};
      const m=new T.Matrix4().compose(new T.Vector3(...s('translation',3,[0,0,0])),new T.Quaternion(...s('rotation',4,[0,0,0,1])),new T.Vector3(...s('scale',3,[1,1,1])));const p=this.par[i];W[i]=p>=0?get(p).clone().multiply(m):m;return W[i]};N.forEach((_,i)=>get(i));return W}}
const A=new Glb(f1),B=new Glb(f2);
// our bone -> names in library 1 / library 2, and the joint its bone points to
const S=(l,r)=>[['thigh','thigh','shin','calf'],['shin','calf','foot','foot'],['foot','foot','toe','ball']].map(([a,b,c,d])=>[`DEF-${a}.${l}`,`${b}_${r}`,`DEF-${c}.${l}`,`${d}_${r}`]),R=(l,r)=>[['upper_arm','upperarm','forearm','lowerarm'],['forearm','lowerarm','hand','hand']].map(([a,b,c,d])=>[`DEF-${a}.${l}`,`${b}_${r}`,`DEF-${c}.${l}`,`${d}_${r}`]);
const MAP=[['DEF-hips','pelvis'],['DEF-spine.003','spine_03'],['DEF-head','Head'],...S('L','l'),...S('R','r'),...R('L','l'),...R('R','r')];
export const PAR=[-1,0,1,0,3,4,0,6,7,1,9,1,11];
const PIV=[[0,.95,0],[0,1.05,0],[0,1.50,.02],[.088,.92,0],[.10,.51,.03],[.11,.12,-.01],[-.088,.92,0],[-.10,.51,.03],[-.11,.12,-.01],[.185,1.435,0],[.235,1.17,-.03],[-.185,1.435,0],[-.235,1.17,-.03]];
const END={3:PIV[4],4:PIV[5],6:PIV[7],7:PIV[8],9:PIV[10],11:PIV[12],10:[.245,.93,.05],12:[-.245,.93,.05]};
const V=a=>new T.Vector3(...a),pos=m=>new T.Vector3().setFromMatrixPosition(m),rot=m=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(m));
const lib=(G,k)=>{const n=MAP.map(m=>G.id[m[k]]),e=MAP.map(m=>m[2]?G.id[m[2+k]]:-1);if(n.some(x=>x===undefined))throw MAP.filter((m,i)=>n[i]===undefined);const t=G.clip('A_TPose'),W=G.pose(t,0);
  // turn from our standing pose to theirs, so that each limb points the same way
  const fit=n.map((i,b)=>{if(!END[b])return new T.Quaternion();const ours=V(END[b]).sub(V(PIV[b])).normalize(),d=pos(W[e[b]]).sub(pos(W[i])).normalize();return new T.Quaternion().setFromUnitVectors(ours,d)});
  return{G,n,e,q0:n.map(i=>rot(W[i]).invert()),fit,h0:pos(W[n[0]]),leg:pos(W[n[3]]).y-pos(W[n[5]]).y}};
const L=[lib(A,0),lib(B,1)];
const CLIPS=JSON.parse(fs.readFileSync(new URL('moves-list.json',import.meta.url)));
const out={},buf=[];let off=0;const svg=[];let row=0;
for(const[name,[li,src,t0,t1,loop]]of Object.entries(CLIPS)){const{G,n,q0,fit,h0,leg}=L[li],c=G.clip(src),a=t0||0,z=t1||c.d,k=Math.round((z-a)*30)+1,D=new Int16Array(k*(13*4+4)),K=.80/leg;let j=0;
  for(let f=0;f<k;f++){const W=G.pose(c,a+(z-a)*f/(k-1)),w=n.map((i,b)=>rot(W[i]).multiply(q0[b]).multiply(fit[b]));
    for(let b=0;b<13;b++){const q=PAR[b]<0?w[b].clone():w[PAR[b]].clone().invert().multiply(w[b]);if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);for(const v of q.toArray())D[j++]=Math.round(v*32767)}
    const h=pos(W[n[0]]).sub(h0).multiplyScalar(K);D[j++]=Math.round(h.x*8192);D[j++]=Math.round(h.y*8192);D[j++]=Math.round(h.z*8192);D[j++]=0;
    if(sheet&&f%Math.max(1,Math.round(k/14))===0){const P=i=>pos(W[i]),X=p=>(70+p.z*45+(f/Math.max(1,Math.round(k/14)))*105).toFixed(1),Y=p=>(row*120+110-p.y*50).toFixed(1),ln=(i,q,s)=>{const u=P(i),v=P(q);svg.push(`<path d="M${X(u)} ${Y(u)}L${X(v)} ${Y(v)}" stroke="${s}" stroke-width="3"/>`)};for(const[p,q,s]of[[0,1,'#333'],[1,2,'#333'],[0,3,'#c33'],[3,4,'#c33'],[4,5,'#c33'],[0,6,'#36c'],[6,7,'#36c'],[7,8,'#36c'],[1,9,'#e80'],[9,10,'#e80'],[1,11,'#0a8'],[11,12,'#0a8']])ln(n[p],n[q],s);for(const[p,s]of[[5,'#c33'],[8,'#36c'],[10,'#e80'],[12,'#0a8']])ln(n[p],L[li].e[p],s)}}
  if(sheet){svg.push(`<text x="4" y="${row*120+14}" font-size="13">${name} (${src}) ${(z-a).toFixed(2)}s</text>`);row++}
  const u=Buffer.from(D.buffer);buf.push(u);out[name]={o:off/2,n:k,d:+(z-a).toFixed(4),loop:!!loop};off+=u.length}
fs.writeFileSync(new URL('../src/moves.bin',import.meta.url),Buffer.concat(buf));fs.writeFileSync(new URL('../src/moves.json',import.meta.url),JSON.stringify(out));console.log(Object.keys(out).length,'moves',off,'bytes');
if(sheet)fs.writeFileSync('/tmp/moves.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${row*120+10}"><rect width="100%" height="100%" fill="#fff"/>${svg.join('')}</svg>`);
