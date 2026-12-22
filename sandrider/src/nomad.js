// The runner: poses worked out from what the game says (running, jumping, gliding, sliding, riding), blended together, plus a cloak and scarf that move like cloth.
import * as T from 'three';
const S=Math.sin,C=Math.cos,PI=Math.PI,K=22.5,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const PAR=[-1,0,1,0,3,4,0,6,7,1,9,1,11],PIV=[[0,.95,0],[0,1.05,0],[0,1.50,.02],[.088,.92,0],[.10,.51,.03],[.11,.12,-.01],[-.088,.92,0],[-.10,.51,.03],[-.11,.12,-.01],[.185,1.435,0],[.235,1.17,-.03],[-.185,1.435,0],[-.235,1.17,-.03]].map(p=>p.map(v=>v*K));
const FEET=[[5,[.11,.02,-.05]],[5,[.125,.02,.18]],[8,[-.11,.02,-.05]],[8,[-.125,.02,.18]],[0,[0,.84,-.10]],[4,[.10,.47,.05]],[7,[-.10,.47,.05]],[1,[0,1.2,-.22]],[10,[.245,.88,.05]],[12,[-.245,.88,.05]]].map(([b,p])=>[b,new T.Vector3(...p).multiplyScalar(K)]);
// bone order: hips chest head | L thigh shin foot | R thigh shin foot | L arm forearm | R arm forearm.  x<0 swings a limb forward.
const Z=()=>Array.from({length:13},()=>[0,0,0]);
// The run: each ankle follows a sprinter's path (metres from the hip joint, height above the ground, foot tilt with toes down positive), and hip and knee angles are solved from it.
// While a foot is on the ground it moves back exactly as fast as the ground does, so it never slides.
const SWING=[[0,-.50,.30,1.0],[.13,-.66,.50,1.3],[.30,-.47,.71,1.15],[.48,-.05,.66,.65],[.66,.38,.56,.2],[.82,.57,.38,-.12],[.93,.45,.22,-.16],[1,.30,.13,-.06]],TH=.411,SH=.392,STEP=.80;
const spline=(k,u,c)=>{let i=0;while(i<k.length-2&&u>k[i+1][0])i++;const a=k[i],b=k[i+1],p=k[i-1]||a,n=k[i+2]||b,h=b[0]-a[0],t=(u-a[0])/h,m0=(b[c]-p[c])/(b[0]-p[0])*h,m1=(n[c]-a[c])/(n[0]-a[0])*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[c]+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[c]+(t3-t2)*m1};
const hipH=(p,f)=>.875-.035*C(4*PI*(p-f/2));
const leg=(p,f,H,tilt)=>{p-=Math.floor(p);let x,y,r;if(p<f){const s=p/f,e=clamp((s-.4)/.6,0,1);x=.30-STEP*s;y=.13-.01*S(PI*Math.min(1,s*2))+.17*e*e;r=-.06*(1-s)+1.0*e*e}else{const u=(p-f)/(1-f);x=spline(SWING,u,1);y=spline(SWING,u,2);r=spline(SWING,u,3)}
  const dy=H-y,L=clamp(Math.hypot(x,dy),.2,TH+SH-.004),k=PI-Math.acos((TH*TH+SH*SH-L*L)/(2*TH*SH)),th=Math.atan2(x,dy)+Math.acos((TH*TH+L*L-SH*SH)/(2*TH*L)),h=-(th-.073),w=-(th-k+.102);return[h-tilt,w-h,r-w]};
const P0={
 idle(q,t){const b=S(t*1.4);q[0]=[.02,.35,0];q[1]=[.03+.02*b,-.12,0];q[2]=[-.06,-.18+.1*S(t*.5),0];q[3]=[-.14,0,.10];q[4]=[.16,0,0];q[5]=[-.02,0,-.06];q[6]=[.10,0,-.12];q[7]=[.08,0,0];q[8]=[-.16,0,.08];q[9]=[.10,0,.16];q[10]=[-.35,0,0];q[11]=[.05,0,-.16];q[12]=[-.30,0,0]},
 run(q,t,p,f){const H=hipH(p,f),tl=.13,L=leg(p,f,H,tl),R=leg(p+.5,f,H,tl),w=C(2*PI*(p-.84)),b=C(4*PI*(p-f/2));q[0]=[tl,-.13*w,.035*S(2*PI*(p-f/2))];q[1]=[.09+.03*b,.34*w,-.03*S(2*PI*(p-f/2))];q[2]=[-.13-.03*b,-.21*w,0];q[3]=[L[0],.10*w,0];q[4]=[L[1],0,0];q[5]=[L[2],0,0];q[6]=[R[0],.10*w,0];q[7]=[R[1],0,0];q[8]=[R[2],0,0];
  const arm=(u,s)=>[[.02+.78*u-(u<0?.12*u*u:0),-.22*s*Math.max(0,-u),(.17-.05*u)*s],[-1.72-.42*Math.max(0,-u)+.38*Math.max(0,u)*(1-.5*u),0,0]];[q[9],q[10]]=arm(w,1);[q[11],q[12]]=arm(-w,-1)},
 up(q){q[0]=[.10,0,0];q[1]=[-.02,.12,0];q[2]=[-.22,0,0];q[3]=[-1.15,0,.05];q[4]=[1.35,0,0];q[5]=[.25,0,0];q[6]=[.42,0,-.05];q[7]=[.65,0,0];q[8]=[.45,0,0];q[9]=[.7,0,.5];q[10]=[-1.0,0,0];q[11]=[-2.1,0,-.35];q[12]=[-.7,0,0]},
 down(q,t){const w=.12*S(t*13);q[0]=[.14,0,0];q[1]=[.10,0,0];q[2]=[-.05,0,0];q[3]=[-.75+w,0,.10];q[4]=[.75,0,0];q[5]=[-.1,0,0];q[6]=[-.05-w,0,-.10];q[7]=[.9,0,0];q[8]=[.2,0,0];q[9]=[-.7,0,1.15+w];q[10]=[-.5,0,0];q[11]=[-.4,0,-1.2+w];q[12]=[-.6,0,0]},
 glide(q,t){const w=.05*S(t*7);q[0]=[.62,0,w];q[1]=[.12,0,-w];q[2]=[-.62,0,0];q[3]=[.02,0,.10];q[4]=[.55+w,0,0];q[5]=[.55,0,0];q[6]=[.22,0,-.10];q[7]=[.40-w,0,0];q[8]=[.55,0,0];q[9]=[-2.35,0,.62];q[10]=[-.22,0,0];q[11]=[-2.35,0,-.62];q[12]=[-.22,0,0]},
 slide(q,t){const w=.03*S(t*30);q[0]=[-1.12+w,.12,0];q[1]=[.38,-.1,0];q[2]=[.62,0,0];q[3]=[-.36,0,.10];q[4]=[.12,0,0];q[5]=[-.15,0,0];q[6]=[-1.05,0,-.15];q[7]=[1.75,0,0];q[8]=[-.2,0,0];q[9]=[.95,0,.65];q[10]=[-.35,0,0];q[11]=[-1.0,0,-.3];q[12]=[-.9,0,0]},
 ride(q,t,a,v){const b=S(t*5)*.05;q[0]=[-.10+b-v*.2,-.62,0];q[1]=[.22-b*2+v*.25,.30,0];q[2]=[-.10,.32,0];q[3]=[-.62+b,.2,.42];q[4]=[.85-b,0,0];q[5]=[-.25,0,-.38];q[6]=[-.10+b,-.2,-.42];q[7]=[.80-b,0,0];q[8]=[-.62,0,.38];q[9]=[-1.35+b,0,-.05];q[10]=[-.32,0,0];q[11]=[-1.25-b,0,.05];q[12]=[-.42,0,0]},
 dead(q,t){const w=.10*S(t*6);q[0]=[.10,0,0];q[1]=[.42+w,0,0];q[2]=[.40,0,0];q[3]=[-.35,0,.12];q[4]=[1.95,0,0];q[5]=[.9,0,0];q[6]=[-.25,0,-.12];q[7]=[1.85,0,0];q[8]=[.9,0,0];q[9]=[-.6,0,.2];q[10]=[-.5,0,0];q[11]=[-.5,0,-.2];q[12]=[-.6,0,0]}};
const W=10,HH=13,CL=W*HH,SN=14,SW=3;
export class Nomad{
  constructor(){this.q=Z();this.g=Z();this.M=Array.from({length:13},()=>new T.Matrix4());this.root=new T.Matrix4();this.pose='idle';this.thr=0;this.yaw=0;this.t=0;this.set=0;this.ph=0;this.rb=0;this.foot=0;
    // cloak: W points across, HH down; scarf: two ribbons
    this.p=new Float32Array((CL+SN*SW)*3);this.o=new Float32Array(this.p.length);const n=CL+SN*SW,col=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[];
    for(let j=0;j<HH;j++)for(let i=0;i<W;i++){const k=j*W+i;const e=(i===0||i===W-1||j===HH-1)?1.25:1;col.set([.46*e,.355*e,.265*e],k*3);uv.set([i/(W-1),j/(HH-1)],k*2);if(i<W-1&&j<HH-1)ix.push(k,k+W,k+1,k+1,k+W,k+W+1)}
    for(let j=0;j<SN;j++)for(let i=0;i<SW;i++){const k=CL+j*SW+i;col.set([.15,.36,.72],k*3);uv.set([i*.2,j/(SN-1)],k*2);if(i<SW-1&&j<SN-1)ix.push(k,k+SW,k+1,k+1,k+SW,k+SW+1)}
    const g=this.geo=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('aC',new T.BufferAttribute(col,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);this.ix=ix;this.fresh=true}
  // s: {pose,anim,v (rise/fall or strain -1..1),face,lean,vx,vy (speed through the air, y up),time}; feet end up at the origin of `root`
  step(dt,s,x,y){this.t+=dt;const g=this.g;for(const r of g)r[0]=r[1]=r[2]=0;this.foot=0;let f=.2;if(s.pose==='run'){if(this.was!=='run'){if(this.was!=='idle')this.ph=this.ph%1<.5?0:.5;this.rb=0}
    const sp=Math.max(60,s.speed||235),hz=clamp(1.95+(sp-235)*.0028,1.25,2.6);f=clamp(STEP*K*hz/sp,.14,.42);const o=this.ph;this.ph+=dt*hz;if(Math.floor(o*2)!==Math.floor(this.ph*2))this.foot=1;this.rb=Math.min(1,this.rb+dt*5)}this.was=s.pose;
    P0[s.pose](g,this.t,this.ph,s.pose==='run'?f:s.v||0);const k=1-Math.exp(-dt*(s.pose==='run'?20+this.rb*this.rb*400:s.pose==='slide'?20:13));
    for(let i=0;i<13;i++)for(let j=0;j<3;j++)this.q[i][j]+=(g[i][j]-this.q[i][j])*k;
    const q=this.q;this.thr=Math.max(0,this.thr-dt*4.2);let th=null;if(this.thr>0){const u=1-this.thr;th=u<.35?[-2.5,-1.5]:[lerp(-2.5,-.7,clamp((u-.35)/.25,0,1)),lerp(-1.5,-.05,clamp((u-.35)/.2,0,1))]}
    const M=this.M,A=_a,B=_b;for(let b=0;b<13;b++){let r=q[b];if(th&&b===11)r=[th[0],0,-.25];if(th&&b===12)r=[th[1],0,0];const p=PIV[b];A.makeRotationFromEuler(_e.set(r[0],r[1],r[2],'YXZ'));A.setPosition(...p);B.makeTranslation(-p[0],-p[1],-p[2]);A.multiply(B);if(PAR[b]<0)M[b].copy(A);else M[b].multiplyMatrices(M[PAR[b]],A)}
    let lo=99;for(const[b,p]of FEET){_v.copy(p).applyMatrix4(M[b]);if(_v.y<lo)lo=_v.y}
    const goal=s.pose==='up'||s.pose==='down'||s.pose==='glide'?Math.max(lo-2,-3):lo;if(s.pose==='run'){const r=Math.min(lo,(.92-hipH(this.ph,f))*K);this.set+=(r-this.set)*Math.max(this.rb,1-Math.exp(-dt*25));this.set=Math.min(this.set,lo)}else this.set+=(goal-this.set)*(1-Math.exp(-dt*25));
    const ty=s.face<0?-PI/2:PI/2;this.yaw+=(ty-this.yaw)*(1-Math.exp(-dt*14));this.root.makeRotationFromEuler(_e.set(0,this.yaw+(s.turn||0),s.lean||0,'ZYX'));_a.makeTranslation(0,-this.set,0);this.root.multiply(_a);
    this.cloth(dt,s)}
  at(b,x,y,z,o){return o.set(x*K,y*K,z*K).applyMatrix4(this.M[b]).applyMatrix4(this.root)}
  cloth(dt,s){const p=this.p,o=this.o,gl=s.pose==='glide',f=s.face<0?-1:1,L=1.02*K;
    const wx=-(s.vx||0)*1.0-18*f+S(this.t*2.3)*16,wy=-(s.vy||0)*.9+S(this.t*5.1)*14,n=2,h=Math.min(dt,.034)/n;
    const body=[[0,[0,1.0,-.02],.21],[1,[0,1.25,-.07],.225],[1,[0,1.42,-.03],.20],[2,[0,1.66,-.01],.185],[3,[.09,.72,.02],.125],[6,[-.09,.72,.02],.125],[4,[.10,.35,.0],.09],[7,[-.10,.35,.0],.09]].map(([b,c,r])=>{const v=this.at(b,...c,_v);return[v.x,v.y,v.z,r*K]});
    const pin=[];for(let i=0;i<W;i++){const u=i/(W-1)*2-1,a=u*1.45;const v=this.at(1,S(a)*.215,1.475-.055*Math.abs(u),-.035-C(a)*.125,_v);pin.push([i,v.x,v.y,v.z])}
    if(gl){for(const[i,b,sg]of[[0,12,-1],[W-1,10,1]]){for(const[j,w]of[[HH-1,1]]){const v=this.at(b,sg*.245,.90,.07,_v);pin.push([j*W+i,v.x,v.y,v.z,w])}}}
    for(let j=0;j<SW;j++){const v=this.at(1,-.02+(j-1)*.05,1.53+(j-1)*.03,-.115,_v);pin.push([CL+j,v.x,v.y,v.z])}
    if(this.fresh){this.fresh=false;for(let j=0;j<HH;j++)for(let i=0;i<W;i++){const a=pin[i],k=(j*W+i)*3;p[k]=a[1]-j*1.2*f;p[k+1]=a[2]-j*1.4;p[k+2]=a[3]}for(let j=0;j<SN;j++)for(let i=0;i<SW;i++){const a=pin[pin.length-SW+i],k=(CL+j*SW+i)*3;p[k]=a[1]-j*1.6*f;p[k+1]=a[2];p[k+2]=a[3]}o.set(p)}
    const ew=.044*K*1.15,ed=L/(HH-1),N=p.length/3;
    for(let it=0;it<n;it++){
      for(let i=0;i<N;i++){const k=i*3,sc=i>=CL,row=sc?((i-CL)/SW|0)/(SN-1):((i/W)|0)/(HH-1);const tu=S(this.t*9+p[k]*.21+p[k+2]*.33+i*.05)*.35+S(this.t*17+p[k+1]*.4)*.2;const dr=(sc?4.2:3.0)*(.35+.65*row);
        const vx=(p[k]-o[k])/h,vy=(p[k+1]-o[k+1])/h,vz=(p[k+2]-o[k+2])/h;const ax=(wx*(1+tu*.55)-vx)*dr,ay=-330+(wy+tu*70+Math.abs(wx)*(sc?.22:.10)-vy)*dr*(gl?1.7:1),az=(tu*75*(sc?1.2:1)-vz)*dr;
        const nx=p[k]+(p[k]-o[k])*.985+ax*h*h,ny=p[k+1]+(p[k+1]-o[k+1])*.985+ay*h*h,nz=p[k+2]+(p[k+2]-o[k+2])*.985+az*h*h;o[k]=p[k];o[k+1]=p[k+1];o[k+2]=p[k+2];p[k]=nx;p[k+1]=ny;p[k+2]=nz}
      for(let r=0;r<5;r++){
        const link=(a,b,d)=>{a*=3;b*=3;const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],l=Math.hypot(x,y,z)||1e-3,m=(l-d)/l*.5;p[a]+=x*m;p[a+1]+=y*m;p[a+2]+=z*m;p[b]-=x*m;p[b+1]-=y*m;p[b+2]-=z*m};
        for(let j=0;j<HH;j++)for(let i=0;i<W;i++){const c=j*W+i,w=ew*(1+j*.085);if(i<W-1)link(c,c+1,w);if(j<HH-1)link(c,c+W,ed);if(i<W-1&&j<HH-1){const d=Math.hypot(w,ed);link(c,c+W+1,d);link(c+1,c+W,d)}}
        for(let j=0;j<SN;j++)for(let i=0;i<SW;i++){const c=CL+j*SW+i;if(i<SW-1)link(c,c+1,1.25);if(j<SN-1)link(c,c+SW,1.75);if(i<SW-1&&j<SN-1)link(c,c+SW+1,2.15)}
        for(const[i,x,y,z]of pin){p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z}}
      for(let i=W;i<N;i++){const k=i*3;for(const b of body){const x=p[k]-b[0],y=p[k+1]-b[1],z=p[k+2]-b[2],l=Math.hypot(x,y,z);if(l<b[3]&&l>.01){const m=b[3]/l;p[k]=b[0]+x*m;p[k+1]=b[1]+y*m;p[k+2]=b[2]+z*m}}if(p[k+1]<.6&&s.ground)p[k+1]=.6}}
    for(let i=0;i<p.length;i++)if(!(Math.abs(p[i])<400)){this.fresh=true;break}
    const P=this.geo.attributes.position,Q=this.geo.attributes.normal,a=P.array,q=Q.array;a.set(p);q.fill(0);const ix=this.ix;
    for(let i=0;i<ix.length;i+=3){const A=ix[i]*3,B=ix[i+1]*3,D=ix[i+2]*3,x1=a[B]-a[A],y1=a[B+1]-a[A+1],z1=a[B+2]-a[A+2],x2=a[D]-a[A],y2=a[D+1]-a[A+1],z2=a[D+2]-a[A+2],nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;for(const k of[A,B,D]){q[k]+=nx;q[k+1]+=ny;q[k+2]+=nz}}
    P.needsUpdate=Q.needsUpdate=true}}
const _a=new T.Matrix4(),_b=new T.Matrix4(),_e=new T.Euler(),_v=new T.Vector3();
