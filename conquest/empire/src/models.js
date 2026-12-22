import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
function part(g,rgb,k,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));
  const n=g.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([...rgb,k],i*4);
  g.setAttribute('col',new T.BufferAttribute(a,4));return g}
const B=(x,y,z)=>new T.BoxGeometry(x,y,z),C=(a,b,h,s=10)=>new T.CylinderGeometry(a,b,h,s),Sp=(r)=>new T.SphereGeometry(r,10,7);
const wedge=(w,h,l,cut)=>{const g=B(w,h,l),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setZ(i,p.getZ(i)*(1-cut));p.setX(i,p.getX(i)*(1-cut*.45))}g.computeVertexNormals();return g};
const O=[1,1,1],dk=[.055,.06,.07],mt=[.22,.23,.24],st=[.36,.32,.27],wd=[.3,.2,.12],sk=[.62,.42,.30];
export function models(){
  const M={};
  { const p=[part(wedge(.30,.10,.62,.16),O,1,0,.14,0),part(B(.36,.035,.60),[.7,.7,.7],1,0,.185,0),part(wedge(.24,.11,.30,.24),O,1,0,.255,-.02),part(B(.10,.03,.10),mt,0,-.04,.325,-.04),
      part(C(.017,.02,.42,8),mt,0,0,.26,.32,Math.PI/2),part(C(.027,.027,.07,8),dk,0,0,.26,.52,Math.PI/2),part(C(.004,.004,.24,4),dk,0,.08,.42,-.14)];
    for(const s of[-1,1]){p.push(part(wedge(.085,.13,.66,.14),dk,0,s*.18,.075,0));for(let i=0;i<5;i++)p.push(part(C(.045,.045,.02,10),mt,0,s*.226,.06,-.23+i*.115,0,0,Math.PI/2))}
    M.tank=mergeGeometries(p)}
  { const p=[];for(const[x,z]of[[0,.12],[-.15,-.06],[.15,-.06]])p.push(part(B(.035,.10,.04),dk,0,x-.025,.05,z+.015),part(B(.035,.10,.04),dk,0,x+.025,.05,z-.015),part(wedge(.10,.12,.065,.12),O,1,x,.155,z),part(B(.075,.085,.035),mt,0,x,.165,z-.05),
      part(Sp(.03),sk,0,x,.24,z),part(new T.SphereGeometry(.039,10,5,0,6.3,0,1.6),[.8,.8,.8],1,x,.245,z),part(B(.014,.02,.17),dk,0,x+.03,.165,z+.07));
    M.infantry=mergeGeometries(p)}
  { const p=[part(C(.022,.03,.52,8),mt,0,0,.25,.20,Math.PI/2-.42),part(B(.07,.06,.22),O,1,0,.15,-.05,-.42),part(B(.26,.13,.015),O,1,0,.17,.05,-.2),part(B(.025,.02,.42),mt,0,-.07,.05,-.25,.12,.2),part(B(.025,.02,.42),mt,0,.07,.05,-.25,.12,-.2)];
    for(const s of[-1,1])p.push(part(C(.095,.095,.035,14),dk,0,s*.14,.095,0,0,0,Math.PI/2),part(C(.045,.045,.045,10),mt,0,s*.14,.095,0,0,0,Math.PI/2));
    M.artillery=mergeGeometries(p)}
  M.house=mergeGeometries([part(B(1,1,1),[.40,.34,.28],2,0,.5,0),part(B(1.04,.04,1.04),[.40,.30,.24],0,0,1.0,0)]);
  M.roofed=mergeGeometries([part(B(1,.7,1),[.46,.39,.31],2,0,.35,0),part(new T.ConeGeometry(.80,.42,4),[.52,.20,.12],0,0,.91,0,0,Math.PI/4)]);
  { const p=[];const n=10,R=1;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,m=(a+b)/2;p.push(part(C(.075,.085,.36,8),st,0,Math.cos(a)*R,.18,Math.sin(a)*R),part(C(.095,.075,.06,8),[.28,.24,.20],0,Math.cos(a)*R,.38,Math.sin(a)*R));
      if(i!==2)p.push(part(B(2*R*Math.sin(Math.PI/n),.24,.07),st,0,Math.cos(m)*R*.95,.12,Math.sin(m)*R*.95,0,Math.PI/2-m));}
    M.wall=mergeGeometries(p)}
  M.derrick=mergeGeometries([...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>part(C(.010,.014,.62,5),mt,0,x*.055,.30,z*.055,-z*.16,0,x*.16)),...[.14,.28,.42].map(y=>part(B(.16-y*.2,.012,.16-y*.2),mt,0,0,y,0)),part(B(.07,.05,.07),O,1,0,.60,0),part(C(.05,.05,.12,10),st,0,.18,.06,.04),part(C(.05,.05,.12,10),st,0,.18,.06,-.08),part(C(.010,.010,.34,5),mt,0,-.2,.17,0),part(Sp(.028),[1,.6,.2],3,-.2,.36,0)]);
  M.factory=mergeGeometries([part(B(.46,.18,.30),[.42,.36,.32],2,0,.09,0),...[-.15,0,.15].map(x=>part(wedge(.15,.08,.30,.2),O,1,x,.21,0)),part(C(.028,.036,.44,8),[.50,.28,.20],0,.17,.22,-.20),part(C(.028,.036,.36,8),[.50,.28,.20],0,.06,.18,-.20)]);
  M.flag=mergeGeometries([part(C(.012,.012,.9,6),mt,0,0,.45,0),part(B(.36,.20,.012),O,1,.19,.78,0)]);
  M.tree=mergeGeometries([part(new T.ConeGeometry(.5,.8,6),[.11,.19,.06],0,0,.55,0),part(new T.ConeGeometry(.36,.65,6),[.14,.23,.07],0,0,.95,0)]);
  M.palm=mergeGeometries([part(C(.05,.08,.6,5),wd,0,0,.3,0),part(new T.SphereGeometry(.5,7,5),[.16,.25,.07],0,0,.75,0)]);
  return M}
