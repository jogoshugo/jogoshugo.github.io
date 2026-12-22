import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
function part(g,rgb,k,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));
  const n=g.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([...rgb,k],i*4);
  g.setAttribute('col',new T.BufferAttribute(a,4));g.setAttribute('uv2x',new T.BufferAttribute(new Float32Array(n*2).fill(-1),2));return g}
const B=(x,y,z)=>new T.BoxGeometry(x,y,z),C=(a,b,h,s=10)=>new T.CylinderGeometry(a,b,h,s),Sp=(r)=>new T.SphereGeometry(r,10,7);
const wedge=(w,h,l,cut)=>{const g=B(w,h,l),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setZ(i,p.getZ(i)*(1-cut));p.setX(i,p.getX(i)*(1-cut*.45))}g.computeVertexNormals();return g};
const O=[1,1,1],dk=[.055,.06,.07],mt=[.22,.23,.24],st=[.36,.32,.27],wd=[.3,.2,.12],sk=[.62,.42,.30];
export function models(){
  const M={};
  M.flag=mergeGeometries([part(C(.012,.012,.9,6),mt,0,0,.45,0),part(B(.36,.20,.012),O,1,.19,.78,0)]);
  // foliage: leaf cards on a rounded or tapering crown, lit as if they were one soft volume
  const cards=(list,rgb)=>{const P=[],N=[],U=[],K=[];const v=new T.Vector3(),e=new T.Euler(),q=new T.Quaternion();for(const{o,s,ry,rx,c,h}of list){q.setFromEuler(e.set(rx,ry,0,'YXZ'));for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){v.set(a*s,b*s*(h||1),0).applyQuaternion(q).add(o);P.push(v.x,v.y,v.z);const n=v.clone().sub(c).normalize();n.y=n.y*.7+.25;n.normalize();N.push(n.x,n.y,n.z);U.push((a+1)/2,(b+1)/2);const t=.45+.55*Math.min(1,Math.max(0,v.y/1.2));K.push(rgb[0]*t,rgb[1]*t,rgb[2]*t,0)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('col',new T.Float32BufferAttribute(K,4));g.setAttribute('uv2x',new T.Float32BufferAttribute(U,2));return g};
  const V=(x,y,z)=>new T.Vector3(x,y,z),broad=[],fir=[];for(let i=0;i<13;i++){const u=(i+.5)/13,a=i*2.4,y=1-1.7*u,r=Math.sqrt(1-y*y)*.30;broad.push({o:V(Math.cos(a)*r,.74+y*.26,Math.sin(a)*r),s:.30,ry:a*1.7,rx:(i%3-1)*.5,c:V(0,.55,0)})}
  for(let k=0;k<4;k++)for(let i=0;i<3;i++){const a=i*1.047+k*.5,s=.40-k*.085;fir.push({o:V(0,.34+k*.27,0),s,h:.62,ry:a,rx:0,c:V(0,.1+k*.2,0)})}fir.push({o:V(0,.4,0),s:.4,ry:0,rx:1.57,c:V(0,0,0)});
  M.tree=mergeGeometries([part(C(.02,.05,.5,4),wd,0,0,.2,0),cards(fir,[.045,.080,.032])]);
  M.palm=mergeGeometries([part(C(.03,.06,.5,4),wd,0,0,.25,0),cards(broad,[.075,.108,.034])]);
  return M}
