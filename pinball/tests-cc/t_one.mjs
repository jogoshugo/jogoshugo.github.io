import {P} from './phys.mjs';const {W,L,physAdvance,newBall,BALL_R}=P;
// trace one flipper shot: node t_one.mjs R 0.56 0.6 [seconds]
const f={L:L.flL,R:L.flR,U:L.flU}[process.argv[2]],s=+process.argv[3],v=+process.argv[4],T=+process.argv[5]||0.6;
const c=Math.cos(f.rest),sn=Math.sin(f.rest);const r=f.r0+(f.r1-f.r0)*s;let nx=-sn,ny=c;if(ny<0){nx=-nx;ny=-ny}
const b=newBall(f.px+c*f.len*s+nx*(r+BALL_R+0.0005),f.py+sn*f.len*s+ny*(r+BALL_R+0.0005));b.vx=c*v;b.vy=sn*v;f.pressed=true;
for(let t=0;t<T;t+=1/480){physAdvance(1/480);const e=W.events.map(e=>e.type+(typeof e.c==='string'?e.c:'')).join(',');W.events.length=0;if(Math.round(t*480)%12===0||e)console.log(t.toFixed(3),b.state,b.x.toFixed(3),b.y.toFixed(3),b.vx.toFixed(2),b.vy.toFixed(2),e)}
