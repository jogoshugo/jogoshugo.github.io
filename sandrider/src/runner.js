// The runner. Every frame: a recorded sprint gives the rough shape of the body, and the rest is worked out from what is really happening:
// feet are planted on the sand and stay there until they push off, a jump is a leap from the foot that is down and lands on the other one,
// arms, head and chest hang on springs and follow the body with a delay, and no two steps are the same.
import * as T from 'three';
import {Nomad,PAR as PAR0,P0,K_ as K,OLDRUN,sample} from './nomad.js';
import MJ from './moves.json';
const PI=Math.PI,S=Math.sin,C=Math.cos,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},bell=x=>x<=0||x>=1?0:S(PI*x),rnd=()=>Math.random()*2-1,ex=(dt,k)=>1-Math.exp(-dt*k);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
// 13 bones of the model + toes (13, 14) + upper chest (15), which carries head and arms
export const NB=16,UP=15,PAR=[-1,0,UP,0,3,4,0,6,7,UP,9,UP,11,5,8,1],ORDER=[0,1,15,2,3,4,5,13,6,7,8,14,9,10,11,12];
export const PIV=[[0,.95,0],[0,1.05,0],[0,1.50,.02],[.088,.92,0],[.10,.51,.03],[.11,.12,-.01],[-.088,.92,0],[-.10,.51,.03],[-.11,.12,-.01],[.185,1.435,0],[.235,1.17,-.03],[-.185,1.435,0],[-.235,1.17,-.03],[.118,.035,.10],[-.118,.035,.10],[0,1.27,-.01]].map(p=>p.map(v=>v*K));
const HEEL=i=>V((i?-1:1)*.11,.02,-.06).multiplyScalar(K),BALL=i=>V((i?-1:1)*.12,.02,.11).multiplyScalar(K),TIP=i=>V((i?-1:1)*.125,.02,.19).multiplyScalar(K);
const SOLE=[0,1].map(i=>[HEEL(i),BALL(i),TIP(i)].map(v=>v.sub(V(...PIV[i?8:5]))));
const LOW=[[0,[0,.84,-.10]],[4,[.10,.47,.05]],[7,[-.10,.47,.05]],[1,[0,1.2,-.22]],[10,[.245,.88,.05]],[12,[-.245,.88,.05]],[2,[0,1.7,-.12]]].map(([b,p])=>[b,V(...p).multiplyScalar(K)]);
// give the model toes and a waist: the same vertices, shared out between more bones
export function rebone(g){const g2=new T.BufferGeometry();for(const n in g.attributes)g2.setAttribute(n,g.attributes[n]);g2.setIndex(g.index);const an=g.attributes.an,pm=g.attributes.pm,A=new Uint8Array(an.array),n=an.count,s=rebone.s;
  for(let i=0;i<n;i++){const y=pm.getY(i)*s/K,z=pm.getZ(i)*s/K,o=i*4,a=A[o],b=A[o+1];
    if(a===1&&b===2)A[o]=UP;else if(a===2&&b===1)A[o+1]=UP;
    else if(a===1&&b===0&&y>1.13){A[o]=UP;A[o+1]=1;A[o+2]=Math.round(sm(1.13,1.38,y)*255)}
    else if((a===5||a===8)&&z>.06){A[o]=a===5?13:14;A[o+1]=a;A[o+2]=Math.round(sm(.06,.14,z)*255)}}
  g2.setAttribute('an',new T.BufferAttribute(A,4));return g2}
const DOWN=[.04,.22],X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1),ID=Q(),q1=Q(),q2=Q(),v1=V(),v2=V(),v3=V(),m1=new T.Matrix4(),e1=new T.Euler();
const FLOW={loco:.20,slide:.18,slideOut:.14,glide:.28,ride:.30,idle:.32,dead:.30};
// a turn that hangs on a spring: w is how fast it is turning
class Hang{constructor(){this.q=Q();this.w=V();this.on=false}
  to(t,dt,om,ze){if(!this.on){this.on=true;this.q.copy(t);this.w.set(0,0,0);return}const n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;for(let i=0;i<n;i++){q1.copy(this.q).invert().premultiply(t);if(q1.w<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);const s=Math.hypot(q1.x,q1.y,q1.z),a=2*Math.atan2(s,q1.w),k=s>1e-5?a/s:2;const f=om*om*h,c=1/(1+2*ze*om*h);this.w.set((this.w.x+q1.x*k*f)*c,(this.w.y+q1.y*k*f)*c,(this.w.z+q1.z*k*f)*c);const l=this.w.length();if(l>1e-6)this.q.premultiply(q2.setFromAxisAngle(v3.copy(this.w).divideScalar(l),l*h)).normalize()}}}
const quats=n=>Array.from({length:n},Q);
export class Runner extends Nomad{
  constructor(){super();this.up=UP;this.M=Array.from({length:NB},()=>new T.Matrix4());this.L=quats(NB);this.Rw=quats(NB);this.Ps=Array.from({length:NB},()=>V());this.offs=quats(NB);this.last=quats(NB);this.tmp=quats(NB);
    this.h2=V();this.hs=V();this.p=this.p;this.cyc=0;this.d=.23;this.lock=[0,1].map(()=>({on:0,w:0,z:0,x:0}));this.hang={};for(const b of[UP,2,9,10,11,12])this.hang[b]=new Hang();
    this.n=[0,0,0,0,0,0];this.nt=[0,0,0,0,0,0];this.aw=0;this.airT=0;this.loose=0;this.trip=0;this.py=0;this.low=0;this.sl=0;this.glT=4;this.gl=0;this.roll=0;this.strike=0;this.fv=0;
    // how high the hips stand over the sole in the middle of a step
    sample('sprint',.13*MJ.sprint.d,this.L,this.h2);this.fk(this.L,this.h2);let lo=1e9;for(const o of SOLE[0]){v1.copy(o).applyQuaternion(this.Rw[5]).add(this.Ps[5]);lo=Math.min(lo,v1.y)}this.mid=this.h2.y;this.base=-lo-.6}
  // put the bones together: turns of the joints + drift of the hips -> turn and place of every bone
  fk(L,h){const R=this.Rw,P=this.Ps;L[UP].copy(q1.copy(ID).slerp(L[1],.55));const l1=q2.copy(ID).slerp(L[1],.45).clone();for(const b of ORDER){const p=PAR[b],c=PIV[b],l=b===1?l1:b>12&&b<15?ID:L[b];if(p<0){R[b].copy(l);P[b].set(c[0]+h.x,c[1]+h.y,c[2]+h.z)}else{const q=PIV[p];R[b].multiplyQuaternions(R[p],l);P[b].set(c[0]-q[0],c[1]-q[1],c[2]-q[2]).applyQuaternion(R[p]).add(P[p])}}}
  turn(b,ax,a){this.L[b].premultiply(q1.setFromAxisAngle(ax,a))}
  more(b,k){const q=this.L[b];q1.copy(ID).slerp(q,Math.min(1,Math.abs(k)));if(k>1)q1.multiply(q2.copy(ID).slerp(q,k-1));q.copy(q1)}
  // s: {pose,speed,face,lean,vx,vy,v,ground,slope,gnd(dx) height of the sand dx units ahead,tl seconds until he lands,hurt,turn}
  step(dt,s,x,y){if(OLDRUN){this.up=0;return this.stepOld(dt,s)}
    this.t+=dt;this.foot=0;const L=this.L,h=this.h2,f=s.face<0?-1:1,P=this.Ps,R=this.Rw,gnd=s.gnd||(()=>0);
    let mv={run:'loco',up:'loco',down:'loco',slide:'slide',glide:s.tl<.16?'loco':'glide',ride:'ride',idle:'idle',dead:'dead'}[s.pose];const air=s.pose==='up'||s.pose==='down'||s.pose==='glide',was=this.mv;
    if(mv==='loco'&&!air&&(was==='slide'||was==='slideOut'&&this.mt*1.7<MJ.slideOut.d))mv='slideOut';
    if(this.fresh2){this.fresh2=false;this.flow=1;for(const b in this.hang)this.hang[b].on=false;this.mv=undefined}
    if(mv!==was){this.mv=mv;this.mt=0;if(was){this.flow=0;this.span=FLOW[mv]}else this.flow=1}
    this.mt+=dt;
    // ---- the landing: how hard, and what it does to knees and back
    if(air){this.fv=Math.max(0,-(s.vy||0));if(!this.inAir){this.inAir=true;this.airT=0;this.T=Math.max(.2,s.tl||.5);const u=this.cyc%.5,n=Math.floor(this.cyc*2)/2;this.c0=this.cyc;this.pd=n+Math.max(u,this.d);this.c1=n+.5+(this.T>.52&&mv==='loco'&&Math.random()<.55?.5:0);if(s.pose==='up'){this.dv-=1.6;this.pv-=1.2}}this.airT+=dt}
    else if(this.inAir){this.inAir=false;if(mv!=='ride'){const k=clamp(this.fv*.0062,.5,4.4);this.dv+=k;this.pv+=k*.8;this.foot=2;this.fv0=this.fv;{const c=Math.round(this.cyc*2)/2+.004;if(Math.abs(c-this.cyc)>.03&&this.mv==='loco'&&mv==='loco'){this.flow=0;this.span=.13}this.cyc=c}for(const l of this.lock)l.on=0;this.hang[9].w.x+=k*1.6;this.hang[11].w.x+=k*1.4;this.hang[2].w.x+=k*1.5;this.stiff=.0}}
    // ---- the step: longer at speed, shorter uphill and after a stumble; a foot is down for as long as it takes to pass under the body
    const sp=Math.max(60,s.speed||235),v=sp/K,N=this.n;for(let i=0;i<6;i++)N[i]+=(this.nt[i]-N[i])*ex(dt,7);this.sl+=((s.slope||0)-this.sl)*ex(dt,9);
    const hz=clamp(2.45+(sp-235)*.0030+Math.max(0,this.sl)*.5+this.trip*.5+N[0]*.07,1.5,3.15);this.d+=(clamp(.84*hz/v,.11,.30)-this.d)*ex(dt,10);
    if(mv==='loco'||mv==='slideOut'){
      if(air){const tl=Math.max(0,s.tl??.3);if(this.airT<.075){this.cyc=Math.max(this.cyc,lerp(this.c0,this.pd,this.airT/.075));this.cA=this.cyc;this.T=this.airT+Math.max(tl,.05)}
        else{const x=clamp((this.airT-.075)/Math.max(.05,this.airT+tl-.075),0,1),e=x+.115*S(2*PI*x);this.cyc=Math.max(this.cyc,lerp(this.cA,this.c1-.012,e));this.ax=x}}
      else{const o=this.cyc;this.cyc+=dt*hz;if(Math.floor(o*2)!==Math.floor(this.cyc*2)){this.foot=1;this.strike=1;this.dv+=.30+.12*rnd();this.nt=this.nt.map(rnd)}
        if(this.cyc>1e4)this.cyc-=1e4}
      const p=this.cyc%1,u=p%.5,half=p>=.5?.5:0,e=w=>{w=(w+.5)%.5;return(w<this.d?lerp(DOWN[0],DOWN[1],w/this.d):lerp(DOWN[1],.54,(w-this.d)/(.5-this.d)))-w},c=half+u+(e(u-.045)+2*e(u-.02)+3*e(u)+2*e(u+.02)+e(u+.045))/9;sample('sprint',c*MJ.sprint.d,L,h);h.y=(h.y-this.mid)*.72+this.mid}
    if(mv==='slide'){const t=this.mt*1.7;if(t<MJ.slideIn.d)sample('slideIn',t,L,h);else sample('slide',t-MJ.slideIn.d,L,h)}
    else if(mv==='slideOut'){const w=sm(.35,1,this.mt*1.7/MJ.slideOut.d),A=this.tmp;for(let b=0;b<13;b++)A[b].copy(L[b]);v1.copy(h);sample('slideOut',this.mt*1.7,L,h);for(let b=0;b<13;b++)L[b].slerp(A[b],w);h.lerp(v1,w)}
    else if(mv==='idle')sample('idle',this.t,L,h);
    else if(mv!=='loco'){const g=this.g;for(const r of g)r[0]=r[1]=r[2]=0;P0[mv](g,this.t,0,s.v||0);for(let i=0;i<13;i++)L[i].setFromEuler(e1.set(g[i][0],g[i][1],g[i][2],'YXZ'));h.set(0,0,0)}
    // ---- running: every step a little different, back and hips answer the slope and the speed
    const run=mv==='loco'&&!air?1:0;this.run=(this.run||0)+(run-(this.run||0))*ex(dt,10);const rw=mv==='loco'?this.run:0,hot=clamp((sp-235)/235,0,1);
    if(mv==='loco'){this.more(9,1.16+N[1]*.16);this.more(11,1.10+N[2]*.16);this.more(3,1.07+N[3]*.05);this.more(6,1.07+N[4]*.05);
      this.turn(0,X1,rw*(-.02+.05*hot+.32*this.sl+N[5]*.02));this.turn(1,Y1,rw*(.05*N[1]));this.turn(1,Z1,rw*.03*N[2]);this.turn(0,Z1,rw*.035*S(2*PI*(this.cyc-.12)));this.turn(2,X1,rw*(-.16*this.sl-.03*hot));this.turn(2,Z1,rw*-.03*S(2*PI*(this.cyc-.12)))}
    // in the air: back arches on the way up, knees come up at the top, body folds forward for the landing; arms open for balance
    const aw=mv==='loco'&&air?1:0;this.aw+=(aw-this.aw)*ex(dt,air?9:12);if(this.aw>.01&&mv!=='slide'){const a=this.aw,X=this.ax||0,tuck=bell(clamp(X*1.15,0,1))*clamp((this.T-.25)*2.2,0,1),big=clamp((this.airT-.75)*2,0,1),wm=this.t*10.5;
      this.turn(0,X1,a*(-.13*(1-sm(0,.5,X))+.16*sm(.45,.9,X)));this.turn(1,X1,a*(-.10*(1-sm(.1,.5,X))+.20*tuck));for(const b of[3,6]){this.turn(b,X1,-.34*tuck*a);this.L[b+1].multiply(q1.setFromAxisAngle(X1,.42*tuck*a))}
      for(const[b,o]of[[9,1],[11,-1]]){this.turn(b,Z1,o*a*(.42+.30*tuck));this.turn(b,X1,a*(-.35*(1-X)*(o<0?1:.4)+.25*X));if(big)this.L[b].multiply(q1.setFromEuler(e1.set(big*.7*S(wm+o),0,big*.45*C(wm+o*1.3))));this.L[b+1].multiply(q1.setFromAxisAngle(X1,.30*a))}
      this.turn(2,X1,a*(.10+.16*sm(.4,.9,X)))}
    // now and then a look over the shoulder, at once if something is behind him
    this.glT-=dt;if(this.glT<0){this.glT=5+Math.random()*7;if(run)this.gl=1}if(this.gl>0){this.gl-=dt*.95;const w=sm(0,.22,1-this.gl)*sm(0,.3,this.gl);this.turn(2,Y1,-1.05*w);this.turn(1,Y1,-.24*w)}
    // knife: chest and right arm follow the recorded throw
    if(this.thr){this.thr=0;this.ts=.05;this.tw=.01}this.ts+=dt*1.25;const D=MJ.throw.d;this.tw=this.ts<D?Math.min(1,this.tw+dt*14):Math.max(0,this.tw-dt*4.5);
    if(this.tw>0){const A=this.tmp;sample('throw',Math.min(this.ts,D),A,v1);const w=this.tw*this.tw*(3-2*this.tw);for(const b of[9,10,11,12])L[b].slerp(A[b],b<11?w*.5:w);L[1].slerp(A[1],w*.6)}
    // flow from the last pose of one move into the next
    if(this.flow===0&&was){for(let i=0;i<13;i++)this.offs[i].copy(this.last[i]).multiply(q1.copy(L[i]).invert());this.ho.copy(this.hs).sub(h)}
    this.flow=Math.min(1,this.flow+dt/(this.span||.2));if(this.flow<1){const e=this.flow,w=1-e*e*e*(e*(e*6-15)+10);for(let i=0;i<13;i++)L[i].premultiply(q1.copy(ID).slerp(this.offs[i],w));h.addScaledVector(this.ho,w)}
    for(let i=0;i<13;i++)this.last[i].copy(L[i]);this.hs.copy(h);
    // ---- a blow: he trips, folds, the arms go loose, and he catches himself
    if(s.hurt&&!this.hurt){this.trip=1;this.loose=1;this.pv+=6;this.dv+=2.4;for(const b of[9,10,11,12,2]){this.hang[b].w.add(v1.set(6+5*rnd(),5*rnd(),8*rnd()))}}this.hurt=s.hurt;this.trip=Math.max(0,this.trip-dt/.75);this.loose=Math.max(0,this.loose-dt/.7);
    if(this.trip>0&&mv==='loco'){const w=bell(1-this.trip)*.9;this.turn(0,X1,.34*w);this.turn(1,X1,.22*w);this.turn(1,Y1,.35*w*S(this.t*9))}
    const vx=(s.vx||0)*f;if(this.was===undefined)this.sv=vx;this.was=f;this.sv+=(vx-this.sv)*ex(dt,5);const push=clamp((vx-this.sv)*.0016,-.34,.34);
    {const n=Math.max(1,Math.ceil(dt/.006)),k=dt/n;for(let i=0;i<n;i++){this.dv+=(-this.dip*190-this.dv*17)*k;this.dip+=this.dv*k;this.pv+=((push-this.pit)*110-this.pv*12)*k;this.pit+=this.pv*k}}
    this.dip=clamp(this.dip,-.05,.34);const dip=air||mv==='ride'?Math.min(0,this.dip):mv==='slide'?this.dip*.15:this.dip;
    if(mv!=='ride'&&mv!=='dead'){this.turn(1,X1,this.pit*.8+dip*.9);this.turn(0,X1,dip*.5);this.turn(2,X1,-this.pit*.4-dip*.7);this.turn(9,Z1,dip*1.8);this.turn(11,Z1,-dip*1.8)}
    // ---- bones, then the loose parts hang behind
    this.fk(L,h);
    if(mv!=='ride'){const lo=this.loose,arm=this.tw>.2?70:lerp(mv==='loco'?36:26,11,lo),ze=lerp(.62,.32,lo);
      const sway=(b,om,z)=>{const g=this.hang[b],t=R[b];g.to(t,dt,om,z);t.copy(g.q);for(const c of ORDER){if(PAR[c]!==b)continue;const l=c===UP?this.L[UP]:L[c];R[c].multiplyQuaternions(R[b],l);const q=PIV[b],k=PIV[c];P[c].set(k[0]-q[0],k[1]-q[1],k[2]-q[2]).applyQuaternion(R[b]).add(P[b])}};
      sway(UP,lerp(46,20,lo),.7);
      // shoulders slide forward and up with the arm
      for(const b of[9,11]){v1.set(0,-1,0).applyQuaternion(R[b]);P[b].z+=v1.z*.030*K;P[b].y+=clamp(v1.y+.75,0,1.4)*.030*K}
      sway(2,lerp(30,14,lo),.6);sway(9,arm,ze);sway(11,arm,ze);sway(10,arm*1.05,ze*.9);sway(12,arm*1.05,ze*.9)}
    else for(const b in this.hang)this.hang[b].on=false;
    // ---- feet on the sand
    const legs=mv==='loco'||mv==='idle',fe=[];let drop=0,all=1e9;
    const dy=this.base-.4-dip*K-Math.abs(this.sl)*1.6;
    if(mv==='loco'){for(const b of ORDER)P[b].y+=dy;if(!this.up0)this.set+=dy;this.up0=dy}else{if(this.up0)this.set-=this.up0;this.up0=0}
    for(let i=0;i<2;i++){const b=i?8:5,l=this.lock[i],a=P[b],pt=SOLE[i],p=((this.cyc+i*.5)%1+1)%1;
      const g0=gnd(a.z*f),far=g0===null||g0===undefined;let st=mv==='loco'?(air?(this.airT<.10&&p<this.d+.02):p<this.d):mv==='idle';if(far)st=false;
      if(st&&!l.on){l.on=1;l.z=a.z;l.x=a.x}else if(!st)l.on=0;if(l.on&&mv==='loco')l.z-=sp*dt;l.w+=((l.on?1:0)-l.w)*ex(dt,l.on?32:34);if(!legs)l.w=0;
      const g=far?-1e3:clamp(g0,-60,16);
      // lowest point of the shoe as it is turned now (toes bend, so they only count while the foot is up)
      let lo=1e9;for(let k=0;k<3;k++){v1.copy(pt[k]).applyQuaternion(R[b]);const yy=v1.y+(k===2?l.w*2.2:0);lo=Math.min(lo,yy)}fe.push({b,l,g,lo,a:a.clone()})}
    if(legs)for(const F of fe){const w=F.l.w,t=F.t=F.a.clone();if(mv==='loco'&&F.l.on)t.z=lerp(t.z,F.l.z,w);const gy=w>.02||F.g>-999?(gnd(t.z*f)??F.g):F.g,want=clamp(gy,-60,16)-F.lo-.35;if(F.g>-999)t.y=w>0?Math.max(lerp(t.y,want,w),want):Math.max(t.y,want+.4);
      // hips come down when the leg is too short to reach
      if(F.l.on){const H=P[F.b-2],len=(.411+.392)*K*.992,dx=t.z-H.z,ddx=t.x-H.x,r=len*len-dx*dx-ddx*ddx,top=t.y+Math.sqrt(Math.max(r,20));if(H.y>top&&!air)drop=Math.max(drop,Math.min(5,H.y-top));if(air&&H.y>top+.2)F.l.on=0}}
    this.low+=(drop-this.low)*ex(dt,drop>this.low?34:16);if(legs&&this.low>.01)for(const b of ORDER)P[b].y-=this.low;
    if(legs)for(const F of fe){const b=F.b-2;this.tq=R;this.pos=P;if(F.t.distanceToSquared(P[F.b])>.0004){this.reach(b,F.t);
        // the foot follows the slope while it stands, and gives when the leg is stretched
        }const al=Math.atan(this.sl)*F.l.w;if(Math.abs(al)>.003)R[F.b].premultiply(q1.setFromAxisAngle(X1,-al))}
    // toes: flat on the sand while the heel rises, trailing when the foot swings
    for(let i=0;i<2;i++){const b=i?8:5,t=13+i,l=this.lock[i];q2.setFromAxisAngle(X1,-Math.atan(this.sl));v1.set(0,0,1).applyQuaternion(R[b]);const pitch=Math.asin(clamp(-v1.y,-1,1));q1.setFromAxisAngle(X1,-clamp(pitch+Math.atan(this.sl),0,1.15)*l.w+.10*(1-l.w));R[t].copy(R[b]).multiply(q1);const q=PIV[b],k=PIV[t];P[t].set(k[0]-q[0],k[1]-q[1],k[2]-q[2]).applyQuaternion(R[b]).add(P[b])}
    this.skin();
    // other moves rest on their lowest point
    if(!legs||mv==='idle'){let lo=1e9;for(const[b,p]of LOW){v1.copy(p).applyMatrix4(this.M[b]);lo=Math.min(lo,v1.y)}for(let i=0;i<2;i++)for(const o of SOLE[i]){v1.copy(o).applyQuaternion(R[i?8:5]).add(P[i?8:5]);lo=Math.min(lo,v1.y)}const goal=air?Math.max(lo-2,-3):lo;this.set=this.setOn?this.set+(goal-this.set)*ex(dt,mv==='slideOut'?90:25):goal;if(!air)this.set=Math.min(this.set,lo);this.setOn=true}
    else{this.set+=(0-this.set)*ex(dt,22);this.setOn=true}
    const ty=f<0?-PI/2:PI/2,oy=this.yaw;this.yaw+=(ty-this.yaw)*ex(dt,12);this.roll+=(clamp((this.yaw-oy)/Math.max(dt,.004)*.03,-.3,.3)-this.roll)*ex(dt,8);
    this.root.makeRotationFromEuler(e1.set(0,this.yaw+(s.turn||0),(s.lean||0),'ZYX'));this.root.multiply(m1.makeTranslation(0,-this.set,0));if(Math.abs(this.roll)>.004)this.root.multiply(m1.makeRotationZ(this.roll*.5));
    this.wind(dt,s,gnd)}
  skin(){for(let b=0;b<NB;b++){const c=PIV[b];this.M[b].makeRotationFromQuaternion(this.Rw[b]).setPosition(this.Ps[b]);this.M[b].multiply(m1.makeTranslation(-c[0],-c[1],-c[2]))}}
  wind(dt,s,gnd){const F=s.floor=[];for(let i=0;i<13;i++){const g=gnd(-48+i*8);F.push(g===null||g===undefined||g>20?-1e3:g)}this.cloth(dt,s)}
  // the body is in the hands of the physics (physics.js): put[b] = {p,q} in the picture, seen from the runner's place
  limp(dt,s,put,gnd){for(const b of ORDER){const o=put[b];if(o){this.Rw[b].copy(o.q);this.Ps[b].copy(o.p)}else{const p=PAR[b],q=PIV[p],k=PIV[b];this.Rw[b].copy(this.Rw[p]).multiply(q1.setFromAxisAngle(X1,b===5||b===8?.35:0));this.Ps[b].set(k[0]-q[0],k[1]-q[1],k[2]-q[2]).applyQuaternion(this.Rw[p]).add(this.Ps[p])}}
    this.skin();this.root.identity();this.fresh2=true;this.wind(dt,s,gnd)}
}
