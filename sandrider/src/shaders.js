// All shaders. World space: x along the run (0 = left edge of the camera), y up (0 = sand level), z toward the viewer; the game is played at z = 0.
export const PERIOD=16384,NM=6,NG=5,NL=8,NR=4;
export const COMMON=`
uniform vec3 uCam,uSun,uSunC,uZen,uHor,uGlow,uAmb,uBnc,uSand,uRock;uniform float uTime,uOx,uFog,uNight,uStorm;uniform sampler2D tN;uniform highp sampler2DArray tS;uniform float uArt;
uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];
vec4 tn(vec2 w,float n){return texture2D(tN,w*(n/${PERIOD}.));}
// a painted surface: x brightness (1 = average), yz slope, w warmth
vec4 sf(float l,vec2 u){vec4 t=texture(tS,vec3(u,l));return vec4(t.x*2.,(t.yz-.502)*2.,t.w*2.);}
vec3 hz(vec3 d){vec2 h=normalize(d.xz+vec2(1e-5)),s=normalize(uSun.xz);float a=max(dot(h,s),0.);return mix(uHor,uGlow,pow(a,5.)*.85*exp(-max(d.y,0.)*3.));}
vec3 skyCol(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSun),0.);vec3 c=mix(hz(d),uZen,1.-exp(-h*5.4));c+=uGlow*(pow(s,12.)*.20+pow(s,90.)*.55)*(1.-uNight*.8);return c;}
vec3 haze(vec3 c,vec3 p){vec3 v=p-uCam;float d=length(v);v/=d;float dn=uFog*(1.+uStorm*7.);float f=1.-exp(-max(d-mix(700.,580.,uStorm),0.)*dn*exp(-max(p.y,0.)*.0011));float s=max(dot(v,uSun),0.);
  vec3 h=hz(vec3(v.x,max(v.y,0.),v.z))*mix(1.,.80,uStorm)+uGlow*pow(s,8.)*.25*(1.-uNight);return mix(c,h,clamp(f,0.,1.)*.985);}
vec3 lights(vec3 p,vec3 N){vec3 s=vec3(0.);for(int i=0;i<${NL};i++){vec4 l=uLP[i];if(l.w<=0.)continue;vec3 d=l.xyz-p;float q=max(1.-dot(d,d)/(l.w*l.w),0.);s+=uLC[i]*q*q*(.25+.75*max(dot(N,normalize(d)),0.));}return s;}
vec3 lit(vec3 al,vec3 N,float ro,float me,float ao,vec3 p,float sh){
  vec3 V=normalize(uCam-p),H=normalize(V+uSun);float nl=max(dot(N,uSun),0.),nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
  float A=ro*ro,A2=A*A,D=A2/(3.14159*pow(nh*nh*(A2-1.)+1.,2.)),k=(ro+1.)*(ro+1.)/8.,G=nl/(nl*(1.-k)+k)/(nv*(1.-k)+k);
  vec3 F0=mix(vec3(.04),al,me),F=F0+(1.-F0)*pow(1.-vh,5.),dif=al*(1.-me);
  vec3 am=mix(uBnc,uAmb,smoothstep(-.8,.8,N.y))*ao*1.45+uGlow*max(dot(N,normalize(vec3(uSun.x,.05,uSun.z))),0.)*.16*ao;
  vec3 R=reflect(-V,N),env=R.y>0.?min(skyCol(R),vec3(2.5)):mix(uHor*.6,uBnc,min(-R.y*3.,1.));env=mix(env,am,ro);vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
  float rim=pow(1.-nv,3.)*max(dot(-V,normalize(vec3(uSun.x,.25,uSun.z))),0.);
  return dif*(uSunC*nl*sh+am+lights(p,N))+uSunC*min(D*G*.25,2.)*F*nl*sh+env*Fe*ao*(1.-ro*.4)+uSunC*rim*.10*ao*(dif+.06);}
`;
export const SHAD=`uniform highp sampler2D tSh;uniform mat4 uShM;uniform float uShOn;uniform vec2 uShPx;
float shadow(vec3 p,float bias){if(uShOn<.01)return 1.;vec3 c=(uShM*vec4(p,1.)).xyz;vec2 e=abs(c.xy*2.-1.);float edge=smoothstep(1.,.9,max(e.x,e.y));if(edge<=0.||c.z>1.)return 1.;
  float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
  for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),t=float(i)*2.39996;vec2 o=R*vec2(cos(t),sin(t))*sqrt(f)*uShPx*2.2;s+=step(c.z-bias,texture2D(tSh,c.xy+o).r);}
  return mix(1.,s/float(TAPS),edge*uShOn);}
`;
export const GAPS=`uniform vec4 uGap[${NG}];
vec2 gapE(vec4 g,float z){float w=min(abs(z)*.22,17.),t=smoothstep(-470.,-230.,z);vec2 q=vec2(z*3.+g.z*900.,g.z*400.);float a=(tn(q,24.).r-.5)*2.6+(tn(q,110.).g-.5)*.7,b=(tn(q+333.,24.).r-.5)*2.6+(tn(q+333.,110.).g-.5)*.7;float c=(g.x+g.y)*.5;return vec2(mix(c,g.x,t)+a*w,mix(c,g.y,t)+b*w);}
`;
export const GROUND=`uniform sampler2D tF;uniform float uAmp;uniform vec4 uLane;uniform vec4 uMound[${NM}];
float laneH(float x){return -(7.*sin(uLane.x+x*.0061)+4.*sin(uLane.y+x*.017)+2.*sin(uLane.z+x*.041));}
float laneD(float x){return -(7.*.0061*cos(uLane.x+x*.0061)+4.*.017*cos(uLane.y+x*.017)+2.*.041*cos(uLane.z+x*.041));}
float env(float z){return uAmp*smoothstep(70.,1000.,-z)*(.45+.55*smoothstep(800.,3200.,-z));}
float mounds(float x,float z){float h=0.;for(int i=0;i<${NM};i++){vec4 m=uMound[i];if(m.z<=0.)continue;float d=x-m.x;float w=d<0.&&m.w>0.?m.y*m.w:m.y;h+=m.z*exp(-(d*d)/(w*w)-(z*z)/(m.y*m.y*1.1));}return h;}
`;
export const terrainV=COMMON+GROUND+`
attribute float aZ,aD;uniform vec4 uGrid;varying vec3 vP;varying float vE;
void main(){float z=aZ,dep=uCam.z-z,half_=dep*uGrid.x+90.,dx=2.*half_/uGrid.z,x=uCam.x+dep*uGrid.y+position.x*half_;x-=mod(x+uOx,dx)-0.;
  float e=env(z);vec4 f=textureLod(tF,vec2(x+uOx,z)/${PERIOD}.,max(log2(dx/16.),0.));
  float h=laneH(x)*(1.-smoothstep(200.,900.,-z))+(f.r-38.)*e-max(z-24.,0.)*.055-max(z-60.,0.)*.10+mounds(x,z)-smoothstep(5500.,9000.,-z)*120.;vE=e;vP=vec3(x,h,z);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const terrainF=COMMON+SHAD+GAPS+GROUND+`uniform float uSalt;uniform vec4 uRing[${NR}];varying vec3 vP;varying float vE;
void main(){vec2 w=vec2(vP.x+uOx,vP.z);float dist=length(uCam-vP),rim=99.;
  for(int i=0;i<${NG};i++){vec4 g=uGap[i];if(g.w<=0.||vP.z<-470.)continue;vec2 e=gapE(g,vP.z);if(e.y-e.x>1.5){if(vP.x>e.x&&vP.x<e.y)discard;rim=min(rim,max(e.x-vP.x,vP.x-e.y));}}
  vec4 f=texture2D(tF,w/${PERIOD}.);vec4 a=tn(w,24.),b=tn(w,128.),c=tn(w,640.);
  float near=clamp(1.5-dist/1500.,0.,1.),nr=clamp(1.6-dist/800.,0.,1.);
  vec2 gr=f.gb*vE;gr.x+=laneD(vP.x)*(1.-smoothstep(200.,900.,-vP.z));
  for(int i=0;i<${NM};i++){vec4 m=uMound[i];if(m.z<=0.)continue;float d=vP.x-m.x,wd=d<0.&&m.w>0.?m.y*m.w:m.y,h=m.z*exp(-(d*d)/(wd*wd)-(vP.z*vP.z)/(m.y*m.y*1.1));gr+=-2.*h*vec2(d/(wd*wd),vP.z/(m.y*m.y*1.1));gr+=(b.rg-.5)*h*.14+(c.gb-.5)*h*.10;}
  // wind ripples: they bend with the slope and fade with distance
  float K=6.28318*2050./${PERIOD}.,ph=w.x*K+vP.z*.33+(a.r-.5)*30.+(b.g-.5)*5.;float rp=(1.-uSalt)*smoothstep(.30,.62,a.b+.18)*(1.-smoothstep(.0,.5,abs(gr.x)));float s=sin(ph+.6*sin(ph))*(1.-uArt*.85);
  vec2 rd=normalize(vec2(K,.33));gr+=rd*s*.17*rp*nr;
  vec4 sa=sf(0.,(w+vec2(0.,(a.r-.5)*40.))*228./${PERIOD}.),sb=sf(0.,vec2(w.x*.92+w.y*.39,w.y*.92-w.x*.39)*57./${PERIOD}.+.37),sc=sf(1.,w*82./${PERIOD}.);float an=clamp(1.7-dist/900.,0.,1.),ab=clamp(1.5-dist/2600.,0.,1.);
  vec2 pg=(sa.yz*an*.62*(.35+.65*rp)+sb.yz*ab*.30)*(1.-uSalt)+sc.yz*ab*.55*uSalt;gr-=pg*uArt;
  float ph2=w.x*6.28318*300./${PERIOD}.+vP.z*.045+(a.g-.5)*26.;gr+=vec2(.9,.4)*sin(ph2)*.055*(1.-uSalt)*near;
  gr+=(c.rg-.5)*.16*nr+(b.rb-.5)*.12*near;
  float crack=0.;if(uSalt>.01&&uArt<.5){float v=tn(w,34.).a,v2=tn(w+77.,96.).a;crack=smoothstep(.13,.02,v)*near;float r2=smoothstep(.09,.0,v2)*nr*.4;gr+=(tn(w+vec2(3.,0.),34.).a-tn(w-vec2(3.,0.),34.).a)*vec2(.9,.0)*uSalt*near+(tn(w+vec2(0.,3.),34.).a-tn(w-vec2(0.,3.),34.).a)*vec2(0.,.9)*uSalt*near;crack=max(crack,r2)*uSalt;}
  float ring=0.;for(int i=0;i<${NR};i++){vec4 q=uRing[i];if(q.w<=0.)continue;vec2 d=vP.xz-q.xy;float l=length(d),t=(l-q.z)/9.;float g=exp(-t*t)*q.w;gr+=normalize(d+1e-4)*t*g*.9;ring+=g;}
  vec3 N=normalize(vec3(-gr.x,1.,-gr.y));
  float te=uSun.y/length(uSun.xz);float sun=smoothstep(-.035,.045,te-f.a*vE)*mix(1.,.35,uStorm);sun*=shadow(vP+N*1.2,.0012);
  vec3 al=uSand*(.86+.34*(a.g-.5)+.30*(b.r-.5)+.34*(c.r-.5)*nr);al*=mix(vec3(1.),vec3(1.10,1.0,.90),smoothstep(.4,.7,a.r));
  al=mix(al,uSand*vec3(1.06,1.05,1.05)*(.85+.3*c.g),uSalt*.6);al*=1.-crack*.42;{float k=mix(1.,sa.x,an*.55*(.4+.6*rp))*mix(1.,sb.x,ab*.45),q=mix(1.,sc.x,ab*.95);al*=mix(1.,mix(k,q*q,uSalt),uArt);al*=mix(vec3(1.),vec3(1.07,1.,.90),clamp((sc.w-1.)*2.,-.3,1.)*uSalt*uArt);}al*=1.+s*.10*rp*nr;
  float gl=step(.9965,fract(sin(dot(floor(w*1.7),vec2(12.9898,78.233)))*43758.5453))*nr*(1.-uSalt*.4);
  rim=clamp(1.-rim/11.,0.,1.);al=mix(al,uRock*1.25*(.6+.8*b.g),rim*.75);
  vec3 V=normalize(uCam-vP);float nl=max(dot(N,uSun),0.);
  float bs=pow(max(dot(-V,normalize(vec3(uSun.x,uSun.y*.6,uSun.z))),0.),3.),gz=pow(1.-max(dot(N,V),0.),4.);
  vec3 L=al*(uSunC*(nl*sun)*1.0+uAmb*(.72+.28*N.y)+uGlow*.10*max(-gr.x*uSun.x-gr.y*uSun.z+.2,0.)+lights(vP,N));
  L+=uSunC*al*bs*gz*sun*.55;L+=uSunC*gl*sun*bs*.9*al;
  if(uSalt>.01){vec3 H=normalize(V+uSun);L+=uSunC*pow(max(dot(N,H),0.),60.)*.10*sun*uSalt+skyCol(reflect(-V,N))*gz*.35*uSalt;}
  // sand blown over the ground in thin sheets
  vec2 wv=vec2(w.x+uTime*330.,vP.z+uTime*22.);float st=texture2D(tN,wv*vec2(10.,42.)/${PERIOD}.).r*texture2D(tN,wv*vec2(22.,130.)/${PERIOD}.+.37).g;st=smoothstep(mix(.27,.16,uStorm),.46,st)*smoothstep(3600.,300.,dist);
  L=mix(L,uSand*(uSunC*.34*(.4+sun*.6)+uAmb)+uGlow*bs*.12,st*(.34+uStorm*.4)*(1.-uSalt*.55));
  gl_FragColor=vec4(haze(L,vP),1.);}`;
// walls of a chasm: position = (side 0/1, along z 0..1, down 0..1)
export const chasmV=COMMON+GAPS+GROUND+`uniform vec4 uG;varying vec3 vP;varying vec2 vS;
void main(){float z=mix(250.,-470.,position.y),d=position.z*position.z*430.;vec2 e=gapE(uG,z);float x=mix(e.x,e.y,position.x),sg=position.x<.5?1.:-1.;vec2 q=vec2(z*2.+uG.z*700.+position.x*400.,d*2.4);
  x+=sg*((tn(q,40.).r-.42)*min(d*.35,46.)+(tn(q,150.).g-.5)*min(d*.3,13.));x=sg>0.?min(x,(e.x+e.y)*.5-.5):max(x,(e.x+e.y)*.5+.5);
  float h=laneH(x)-max(z-24.,0.)*.055-max(z-60.,0.)*.10+(tF_dummy());vP=vec3(x,h-d+1.,z);vS=vec2(e.y-e.x,sg);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`.replace('+(tF_dummy())','+(textureLod(tF,vec2(x+uOx,z)/'+PERIOD+'.,0.).r-38.)*env(z)');
export const ROCKF=`vec3 rockAl(vec3 p,vec3 n,float s,out float bump){vec3 k=pow(abs(n),vec3(4.));k/=k.x+k.y+k.z;vec2 u=vec2(p.x+uOx,p.y),v=vec2(p.z,p.y),t=vec2(p.x+uOx,p.z);
  float a=tn(u,60.*s).r*k.z+tn(v,60.*s).r*k.x+tn(t,60.*s).r*k.y,b=tn(u,260.*s).g*k.z+tn(v,260.*s).g*k.x+tn(t,260.*s).g*k.y,c=tn(u,900.*s).r*k.z+tn(v,900.*s).r*k.x+tn(t,900.*s).r*k.y;
  float st=texture2D(tN,vec2(.31,(p.y+(a-.5)*26./s)*s*.0085)).r,s2=texture2D(tN,vec2(.77,(p.y+(b-.5)*7./s)*s*.047)).g;
  vec2 pu=vec2(1.,-1.)*(s/112.),pf=vec2(1.,-1.)*(s/640.);vec4 ra=sf(2.,u*pu)*k.z+sf(2.,v*pu)*k.x+sf(2.,t*pu*.8)*k.y,rb=sf(2.,u*pf+.3)*k.z+sf(2.,v*pf+.3)*k.x+sf(2.,t*pf)*k.y;
  float side=1.-abs(n.y);vec3 al=uRock*(.62+.55*a+.35*(c-.5)+side*(st-.5)*1.5+side*(s2-.5)*.55);al*=mix(vec3(1.),vec3(1.22,1.02,.80),smoothstep(.52,.68,st)*side);bump=(b*.6+c*.4)+s2*side*.6;
  {vec3 pa=uRock*(.70+.45*(a-.5)+side*(st-.5)*.9)*ra.x*ra.x*mix(1.,rb.x,.75)*1.12;pa*=mix(vec3(1.),vec3(1.20,1.02,.82),clamp((ra.w-1.)*2.5,-.5,1.));al=mix(al,pa,uArt);float fine=clamp(1.4-length(fwidth(p))*1.1,0.,1.)*(1.-k.y*.8);bump=mix(bump,bump*.6+(ra.x*.26+rb.x*.36)*fine,uArt);}
  {float cr=(smoothstep(.10,.0,abs(b-.5))*.5+smoothstep(.36,.12,c))*(1.-uArt*.75);al*=1.-.45*cr*side;bump-=cr*.35;}al=mix(al,uSand*.92,smoothstep(.60,.88,n.y+(b-.5)*.45)*.80);return max(al,vec3(.004));}
vec3 bumpN(vec3 N,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);if(abs(dt)<1e-9)return N;vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2),n=abs(dt)*N-g;return dot(n,n)>1e-16?normalize(mix(N,normalize(n),.75)):N;}
`;
export const chasmF=COMMON+SHAD+ROCKF+`uniform vec4 uG;varying vec3 vP;varying vec2 vS;
void main(){vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,uCam-vP)<0.)N=-N;float bp;vec3 al=rockAl(vP,N,1.,bp);N=bumpN(N,vP,bp*5.);float dn=clamp(-vP.y,0.,500.);
  float te=uSun.y/max(abs(uSun.x),.2),lim=(uG.y-vP.x)*te;float sun=vS.y>0.?smoothstep(lim+14.,lim-4.,dn-4.):.15*smoothstep(20.,0.,dn);
  float ao=exp(-dn/62.);vec3 c=al*(uSunC*max(dot(N,uSun),0.)*sun*shadow(vP+N,.0012)+(uAmb*1.1+uBnc*.5)*(.05+ao)+lights(vP,N));gl_FragColor=vec4(haze(c*exp(-dn/210.),vP),1.);}`;
// models: packed positions, up to 13 bones or instances
const MOVE=`attribute vec4 pm,nm,ca,an;uniform float uS;
#ifdef BONES
#ifndef NB
#define NB 13
#endif
uniform mat4 uB[NB];
#endif
vec3 mvP,mvN;void mv(){mvP=pm.xyz*uS;mvN=nm.xyz;
#ifdef SWAY
  if(abs(pm.w-10.)<.5){float k=clamp((16.-mvP.y)/60.,0.,1.);mvP.x+=(sin(uTm*5.+mvP.y*.13+mvP.z*.09)*5.-10.*k)*k;mvP.z+=sin(uTm*4.1+mvP.y*.11+mvP.x*.12)*4.*k;}
#endif
#ifdef BONES
  mat4 a=uB[int(an.x+.5)];float w=an.z/255.;if(w<.99)a=a*w+uB[int(an.y+.5)]*(1.-w);mvP=(a*vec4(mvP,1.)).xyz;mvN=mat3(a)*mvN;
#endif
}
`;
const IM=`
#ifdef USE_INSTANCING
mat4 mo(){return modelMatrix*instanceMatrix;}
#else
mat4 mo(){return modelMatrix;}
#endif
`;
export const modelV=`uniform float uTm;attribute vec2 tx;varying vec2 vT;varying vec3 vN,vP,vO,vC,vNo;varying float vA,vM;`+MOVE+IM+`void main(){mv();mat4 m=mo();vec4 p=m*vec4(mvP,1.);vP=p.xyz;vO=pm.xyz*uS;vNo=nm.xyz;mat3 q=mat3(m);vN=q*(mvN/vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2])));vC=ca.rgb*ca.rgb;vT=tx;vA=ca.a;vM=pm.w;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const depthV=`uniform float uTm;varying vec3 vO;`+MOVE+IM+`void main(){mv();vO=pm.xyz*uS;gl_Position=projectionMatrix*viewMatrix*mo()*vec4(mvP,1.);}`;
export const depthF=`uniform float uFade;varying vec3 vO;void main(){if(uFade<.5)discard;gl_FragColor=vec4(1.);}`;
// shadow of a far thing: the model pressed flat on the sand along the sunlight; drawn with 'darkest wins', so overlaps don't add up
export const flatV=`uniform vec3 uSun;varying vec3 vP;`+MOVE+IM+`void main(){mv();vec4 p=mo()*vec4(mvP,1.);float g=(mo()*vec4(0.,0.,0.,1.)).y;float q=(p.y-g)/uSun.y;p.xyz-=uSun*420.*(1.-exp(-q/420.));p.y=g+3.;vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;gl_Position.z-=.012*gl_Position.w;}`;
export const flatF=COMMON+`varying vec3 vP;void main(){vec2 w=vec2(vP.x+uOx,vP.z);vec3 c=uSand*uAmb*1.25*(.72+.34*tn(w,9.).r+.26*tn(w*vec2(1.,2.6),34.).g);gl_FragColor=vec4(haze(mix(c,uSand*(uSunC*.3+uAmb),uStorm*.7),vP)*mix(.84,1.,uStorm),1.);}`;
export const modelF=COMMON+SHAD+ROCKF+`uniform float uFlash,uFade,uHeat,uRk;uniform sampler2D tA;varying vec2 vT;varying vec3 vN,vP,vO,vC,vNo;varying float vA,vM;
vec4 trs(float l,vec3 p,vec3 w){return sf(l,vec2(p.z,-p.y))*w.x+sf(l,p.xz)*w.y+sf(l,vec2(p.x,-p.y))*w.z;}
vec4 tri(vec3 p,vec3 w){return texture2D(tN,p.zy)*w.x+texture2D(tN,p.xz)*w.y+texture2D(tN,p.xy)*w.z;}
void main(){float M=floor(vM+.5);vec3 w=pow(abs(vNo),vec3(4.));w/=w.x+w.y+w.z;vec3 N=normalize(vN);
  if(uFade<.995){float q=tri(vO*.021,w).r*.7+tri(vO*.07,w).g*.3;if(q>mix(.22,.80,uFade))discard;}
#ifdef ROBE
  {float q=tri(vO*.030+vec3(0.,uTime*.10,0.),w).r;if(M>9.5&&M<10.5&&vO.y<4.&&q>mix(.30,.95,clamp((vO.y+50.)/54.,0.,1.)))discard;}
#endif
  if(!gl_FrontFacing)N=-N;
  vec3 al=vC,em=vec3(0.);float ro=.8,me=0.,ao=vA*vA*.35+vA*.65,bp=0.,bk=0.;vec4 a=tri(vO*.012+.3,w),b=tri(vO*.05,w),c=tri(vO*.21,w);vec3 dust=uSand*.75;
  if(M<.5){float wv=sin(vO.x*11.+vO.z*11.)*sin(vO.y*13.);al*=.72+.5*b.r+.12*wv*clamp(1.4-length(uCam-vP)/420.,0.,1.);al=mix(al,dust,smoothstep(12.,0.,vO.y)*.35*b.g);ro=.92;bp=c.g;bk=.35;}
  else if(M<1.5){float ch=smoothstep(.56,.70,b.b*.55+c.r*.45)*smoothstep(.55,.95,vA);al*=.70+.65*b.g;al=mix(al,vec3(.20,.19,.18),ch*.55);al=mix(al,vec3(.13,.055,.02),smoothstep(.52,.72,a.g)*.45);al=mix(al,dust,(smoothstep(.45,.95,vNo.y)*.45+smoothstep(14.,-4.,vO.y)*.3)*b.r);ro=mix(.52,.85,b.r);me=.25+.5*ch;bp=c.r;bk=.10;if(uArt>.5){vec4 h=trs(4.,vO*.0213,w);al*=mix(1.,h.x*h.x,.85);al=mix(al,vec3(.21,.085,.032)*(.5+.5*h.x),smoothstep(1.22,1.75,h.w)*.75);ro=clamp(ro+(h.x-1.)*-.25,.25,.95);bp=h.x;bk=.55;}}
  else if(M<2.5){al*=.65+.8*b.g;al=mix(al,vec3(.15,.065,.03),smoothstep(.50,.72,b.r)*.5);ro=.32+.4*b.r;me=.85;if(uArt>.5){vec4 h=trs(4.,vO*.0213,w);al*=mix(1.,h.x*h.x,.85);al=mix(al,vec3(.21,.085,.032)*(.5+.5*h.x),smoothstep(1.22,1.75,h.w)*.75);ro=clamp(ro+(h.x-1.)*-.25,.25,.95);bp=h.x;bk=.55;}}
  else if(M<3.5){al=mix(al,dust,.10+.35*b.r*smoothstep(.2,.9,vA));ro=.85;}
  else if(M<4.5){al*=.8+.4*b.r;ro=.45;}
  else if(M<5.5){vec3 gn=normalize(vN);if(uRk>.5){al=rockAl(vO*uRk,normalize(vNo),1.,bp)*vC;al=mix(al,uSand*.9,smoothstep(.55,.9,gn.y+(b.g-.5)*.5)*.55);}else al=rockAl(vP,gn,1.,bp);bk=uRk>.5?2.5:5.;ro=.93;
    if(uHeat>0.){float k=smoothstep(.035,.0,abs(a.r-.5)*.5+abs(b.g-.5)*.12);em+=vec3(1.,.36,.07)*k*uHeat*2.6*smoothstep(6.,50.,vO.y);}}
  else if(M<6.5){ro=.08;me=.1;em=al*.22;}
  else if(M<7.5){al*=.60+.9*b.g;al=mix(al,al*vec3(1.6,1.35,1.0),smoothstep(.5,.75,a.b));al=mix(al,dust,smoothstep(.35,.95,vNo.y)*.42*b.r);ro=.34+.35*b.r;me=.45;bp=c.g*.6+b.r;bk=.35;}
  else if(M<8.5){em=al*(2.0+.8*sin(uTime*5.+vO.y*.2));al*=.4;ro=.25;}
  else if(M<9.5){al*=.65+.7*tri(vec3(vO.x*.2,vO.y*.03,vO.z*.2),w).g;ro=.62;bp=c.r;bk=.15;}
  else if(M<10.5){al=mix(uSand,al,.45)*(.55+.8*tri(vec3(vO.x*.06,vO.y*.012,vO.z*.06),w).r);ro=.95;bp=c.g;bk=.4;}
  else if(M<12.5){al*=.75+.45*b.r;ro=.5;}
  else{vec3 t=texture2D(tA,vT).rgb;al=t*t*(.55+.45*t)*uRk;float lu=dot(t,vec3(.35,.5,.15));al*=vC;ro=.86;bp=lu;bk=1.3;ao=mix(1.,ao,.6);
#ifdef MAGMA
    float g=smoothstep(.30,.62,t.r-t.b)*smoothstep(.62,.9,t.r);em=pow(t,vec3(2.2))*g*(1.1+3.4*uHeat);al*=1.-.7*g;bk=2.6;
#endif
#ifdef GOGGLES
    al=pow(t,vec3(1.55))*.74*uRk*vC;{float k=smoothstep(.03,.16,t.r-t.b);al*=mix(vec3(.80,.78,.80),vec3(1.12,.80,.50),k);}bk=.35;ao=mix(1.,ao,.75);em=vec3(.10,.75,1.)*smoothstep(.22,.42,t.b-t.r)*1.1;
#endif
#ifdef LAMPS
    float g=smoothstep(.28,.45,t.r-t.b)*smoothstep(.72,.92,t.r);em=vec3(1.,.55,.20)*g*(.9+3.2*uNight);bk=2.;
#endif
  }
#ifdef GEM
  if(M>11.5){vec3 V=normalize(uCam-vP),r=refract(-V,N,.66);float nv=clamp(dot(N,V),0.,1.),fr=.05+.95*pow(1.-nv,5.);float sh=mix(shadow(vP+uSun*6.,.0012),1.,.35)*mix(1.,.45,uStorm);
    vec4 k=tri(vO*.045+r*.16,w),k2=tri(vO*.16+r*.42+.4,w);float vein=smoothstep(.10,.0,abs(k.r-.5)),cl=smoothstep(.45,.75,k2.g);
    vec3 gc=vC*vec3(.86,1.30,1.4);float fc=.5+.5*sin(dot(vNo,vec3(9.1,13.7,7.3)));float deep=mix(2.1,.35,fc*.65+nv*.35)*(1.1-.5*k.b)+(1.-smoothstep(-5.,7.,vO.y))*.9;vec3 ab=exp(-deep*(1.05-gc)*vec3(.55,1.7,3.2));
    vec3 beyond=mix(uSand*(uSunC*.30+uAmb),hz(normalize(vec3(r.x,max(r.y,.02),r.z))),smoothstep(-.25,.25,r.y));vec3 L=beyond*ab*1.15;
    L+=uSunC*sh*ab*gc*(.05+(.25+.8*fc)*pow(clamp(dot(r,uSun)*.5+.5,0.,1.),4.)+.22*vein);L=mix(L,gc*(uSunC*sh*max(dot(N,uSun),0.)*.34+uAmb*.8+uSunC*.05),.10+.28*cl);
    vec3 R=reflect(-V,N);L+=hz(normalize(vec3(R.x,abs(R.y)+.02,R.z)))*fr*.9+uSunC*sh*(pow(max(dot(R,uSun),0.),260.)*9.+pow(max(dot(R,uSun),0.),24.)*.35);
    L+=gc*vec3(1.,.42,.10)*(.02+.40*uNight+.12*vein+.08*fc);gl_FragColor=vec4(haze(min(L*.80,vec3(9.)),vP),1.);return;}
#endif
  if(bk>0.)N=bumpN(N,vP,bp*bk);
  float sh=dot(N,uSun)>0.?shadow(vP+normalize(vN)*.9,.0010):0.;sh*=mix(1.,.4,uStorm);
  vec3 L=lit(al,N,ro,me,ao,vP,sh)+em;L=mix(L,vec3(2.6,2.3,1.9),uFlash);gl_FragColor=vec4(haze(min(L,vec3(9.)),vP),1.);}`;
// the worm: a tube along uP (x,y,z,radius); position = (0..1 along, cos, sin)
const TUBE=`uniform vec4 uP[48];uniform float uRing;varying vec3 vRad,vT;varying vec3 vK;
vec4 pt(float f){f=clamp(f,0.,46.999);int i=int(f);float t=f-float(i);vec4 a=uP[i<1?0:i-1],b=uP[i],c=uP[i+1],d=uP[i+2>47?47:i+2];return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
vec3 tube(){float f=position.x*47.;vec4 p=pt(f);vec3 T=normalize(pt(f+.35).xyz-pt(f-.35).xyz+vec3(1e-4,0.,0.));vec3 A=normalize(cross(vec3(0.,0.,1.),T)),B=cross(T,A);vec3 R=A*position.y+B*position.z;
  float ph=f*uRing,fr=fract(ph);float bl=.93+.10*sqrt(clamp(sin(fr*3.14159),0.,1.))*(1.-.35*fr);vRad=R;vT=T;vK=vec3(ph,atan(position.z,position.y),position.x);return p.xyz+R*p.w*bl;}
`;
export const wormV=`varying vec3 vP;`+TUBE+`void main(){vP=tube();gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const wormDV=TUBE+`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(tube(),1.);}`;
export const plainF=`void main(){gl_FragColor=vec4(1.);}`;
export const WSKIN=`uniform vec3 uSkin;uniform float uFlash;`;
export const wormF=COMMON+SHAD+WSKIN+`varying vec3 vP,vRad,vT,vK;
void main(){float fr=fract(vK.x),id=floor(vK.x);vec2 q=vec2(vK.x*.19,vK.y*.31831*.75);vec4 a=texture2D(tN,q),b=texture2D(tN,q*vec2(3.,4.)),c=texture2D(tN,q*vec2(9.,13.));
  float cr=smoothstep(.13,.0,fr)+smoothstep(.90,1.,fr);float pl=abs(fract(vK.y*2.2282+.5*mod(id,2.)+(a.r-.5)*.25)-.5);float seam=smoothstep(.055,.0,pl);
  vec4 hd=sf(3.,vec2(vK.y*.4774648,vK.x*.25));vec3 N=normalize(vRad+vT*(cos(fr*3.14159)*.42)*(1.-cr*.3)+vT*(c.r-.5)*.5*(1.-uArt*.6)+cross(vT,vRad)*((c.g-.5)*.55*(1.-uArt*.6)+(b.r-.5)*.35)-(vT*hd.z-cross(vT,vRad)*hd.y)*.75*uArt);
  vec3 al=uSkin*(.55+.75*b.g+.4*(c.b-.5));al*=mix(1.,.3+.75*hd.x*hd.x,uArt);seam*=1.-uArt*.8;al=mix(al,uSkin*vec3(1.35,1.2,1.0),smoothstep(.5,.72,a.g)*.5);float ao=(1.-.72*cr)*(1.-.45*seam);al*=mix(1.,.55,max(cr,seam*.7));
  al=mix(al,uSand*.85,smoothstep(.25,.9,N.y+(b.b-.5)*.8)*.55);float belly=smoothstep(.1,-.8,vRad.y);al=mix(al,uSkin*vec3(1.1,.85,.70),belly*.4);
  float sh=dot(N,uSun)>0.?shadow(vP+vRad*2.,.0014):0.;vec3 L=lit(al,N,.62+.25*b.r,0.,ao,vP,sh*mix(1.,.4,uStorm));L=mix(L,vec3(2.6,2.3,1.9),uFlash);gl_FragColor=vec4(haze(L,vP),1.);}`;
export const mawF=COMMON+SHAD+WSKIN+`varying vec3 vN,vP,vO,vC,vNo;varying float vA,vM;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec2 q=vec2(vO.x*.35,atan(vO.z,vO.y)*.24);vec4 b=texture2D(tN,q*3.),c=texture2D(tN,q*vec2(7.,11.));vec4 hd=sf(3.,vec2(q.y*6.,-vO.x*.62));vec3 al;float ro=.7,ao=vA*vA;float in_=smoothstep(.95,.70,length(vO.yz)+max(vO.x,0.)*.42);
  if(vM<4.5){al=vC*(.5+b.g);ro=.35;ao*=smoothstep(-1.25,.1,vO.x);}
  else if(vM>10.5){al=vC*(.8+.4*c.r);ro=.3;ao=mix(ao,1.,.3)*smoothstep(-1.1,.1,vO.x);}
  else{al=uSkin*(.55+.8*b.g)*mix(1.,.3+.7*hd.x*hd.x,uArt);al=mix(al,vec3(.26,.075,.05)*(.5+b.r),in_*.85);al=mix(al,uSand*.85,smoothstep(.3,.9,N.y)*.45*(1.-in_));ro=mix(.75,.4,in_);N=normalize(N+(c.rgb-.5)*.5);}
  float sh=dot(N,uSun)>0.?shadow(vP+normalize(vN)*1.2,.0014):0.;vec3 L=lit(al,N,ro,0.,ao,vP,sh);L+=al*uGlow*.25*in_;L=mix(L,vec3(2.6,2.3,1.9),uFlash);gl_FragColor=vec4(haze(L,vP),1.);}`;
export const clothV=`attribute vec3 aC;varying vec3 vN,vP,vC;varying vec2 vU;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vN=normal;vC=aC;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const clothF=COMMON+SHAD+`uniform float uFade;varying vec3 vN,vP,vC;varying vec2 vU;void main(){vec4 b=texture2D(tN,vU*.7),c=texture2D(tN,vU*vec2(2.6,3.3));if(uFade<.995&&fract(dot(floor(gl_FragCoord.xy),vec2(.7548,.5698)))>uFade)discard;{float e=texture2D(tN,vec2(vU.x*.55,.3)).r*.62+texture2D(tN,vec2(vU.x*1.9,.7+vU.y*.08)).g*.38,q=vU.y+.34*(e-.38);if(q>.93||(vU.y>.62&&c.r>1.12-.36*smoothstep(.6,1.,vU.y)))discard;float s=min(vU.x,1.-vU.x);if(s<.035*vU.y*smoothstep(.35,.7,b.g))discard;}
  vec3 N=normalize(vN);{vec3 T=normalize(dFdx(vP)*dFdy(vU.y)-dFdy(vP)*dFdx(vU.y)+1e-5);float f=vU.x*34.+3.*sin(vU.y*4.+vU.x*7.)+3.*b.r;N=normalize(N+T*sign(dFdx(vU.x)*dFdy(vU.y)-dFdy(vU.x)*dFdx(vU.y))*cos(f)*.42*(1.-.45*vU.y));}if(!gl_FrontFacing)N=-N;vec3 al=vC*vC*(.65+.7*b.r+.25*(c.g-.5));al=mix(al,uSand*.7,vU.y*vU.y*.35*b.g);float sh=shadow(vP+N*.8,.0010);float bl=max(dot(-N,uSun),0.);vec3 L=lit(al,N,.9,0.,.9,vP,sh)+al*uSunC*bl*.38*shadow(vP-N*.8,.001);gl_FragColor=vec4(haze(L,vP),1.);}`;
export const skyV=`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`;
export const skyF=COMMON+`uniform float uCl,uRidge,uKm,uSky;uniform vec2 uKg;uniform sampler2D tK0,tK1;varying vec3 vD;
vec3 pic(vec3 t){t=t*t*(.3+.7*t);return t/(1.06-.78*max(t.r,max(t.g,t.b)));}
float ridge(float x,float k){return texture2D(tN,vec2(x*.5,k)).r*.6+texture2D(tN,vec2(x*1.7,k+.21)).g*.28+texture2D(tN,vec2(x*6.1,k+.43)).r*.12;}
void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);float s=max(dot(d,uSun),0.);
  if(uSky>.5&&d.y>-.02){vec2 q=vec2((atan(d.x,-d.z)-.15)/2.0+.5+uTime*.0006,1.-asin(clamp(d.y,0.,1.))/.86);vec3 k=mix(pic(texture2D(tK0,q).rgb)*uKg.x,pic(texture2D(tK1,q).rgb)*uKg.y,uKm);k+=uGlow*(pow(s,12.)*.16+pow(s,90.)*.5)*(1.-uNight*.8);c=mix(c,k,smoothstep(.0,.17,d.y)*.94);}
  if(uNight>.02&&uSky<.5){vec2 q=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)))*92.;vec2 i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),h2=fract(h*91.7);vec2 o=vec2(h2,fract(h*57.3))-.5;float r=length(f-o*.7);
    float mw=smoothstep(.28,.0,abs(d.y-.42-d.x*.35))*(.4+texture2D(tN,q*.006).r);c+=uNight*(vec3(.9,.93,1.)*smoothstep(.10,.0,r)*step(.80-mw*.25,h)*(.3+1.8*h2*h2)*(.75+.25*sin(uTime*3.+h*90.))+vec3(.16,.17,.26)*mw*mw*.38*smoothstep(.02,.3,d.y));}
  float rad=mix(.99935,.9985,uNight),disc=smoothstep(rad,rad+mix(.00025,.0002,uNight),s);
  if(uNight<.5)c+=uSunC*disc*7.*(1.-uNight);else{vec3 u=normalize(cross(uSun,vec3(0.,1.,0.))),v=cross(u,uSun);vec2 m=vec2(dot(d,u),dot(d,v))*9.;c=mix(c,vec3(1.5,1.55,1.7)*(.45+.9*texture2D(tN,m*.5+.2).r),disc*uNight);c+=vec3(.30,.38,.6)*pow(s,350.)*.8*uNight;}
  if(d.y>.004&&uSky<.5){vec2 q=d.xz/(d.y+.07)*.11+uTime*vec2(.0008,.0003);float a=texture2D(tN,q*vec2(.55,1.5)).r*.58+texture2D(tN,q*vec2(1.6,4.6)+.3).g*.27+texture2D(tN,q*vec2(5.,14.)).r*.15;float t=smoothstep(.62-uCl*.16,.86-uCl*.10,a)*smoothstep(.01,.12,d.y)*uCl;
    vec3 k=mix(uHor*.95+uAmb*.25,uGlow*1.15,pow(s,3.)*.8+.10)*(1.-uNight*.4);c=mix(c,k,t*.62);}
  // far mountain chains, drawn straight into the sky
  float az=atan(d.x,-d.z)*.8;for(int i=0;i<2;i++){float k=float(i),h=(ridge(az+k*.37+uOx/${PERIOD}.*(.0+1.),.13+k*.4)-.30)*(.085-.03*k)*uRidge;float e=smoothstep(h+.0012,h-.0012,d.y);vec3 v=mix(hz(d),uRock*(uAmb*.9)+uZen*.12,.34+.20*k);c=mix(c,v+uGlow*pow(s,7.)*.16*(1.-uNight),e*step(.0005,h));}
  if(uStorm>0.)c=mix(c,hz(vec3(d.x,0.,d.z))*.80,uStorm*exp(-max(d.y,0.)*1.6)*.96);
  gl_FragColor=vec4(c,1.);}`;
export const fxV=`attribute vec4 pa,pb,pc;attribute vec3 pd;varying vec2 vU;varying vec4 vC,vK;varying vec3 vP;
void main(){vU=uv*2.-1.;vC=pb;vK=pc;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 p;
  if(pc.w>0.){vec3 s=normalize(cross(pd,cameraPosition-pa.xyz));p=pa.xyz+pd*vU.x*pc.w+s*vU.y*pa.w;}else{float c=cos(pc.x),s=sin(pc.x);vec2 q=vec2(vU.x*c-vU.y*s,vU.x*s+vU.y*c)*pa.w;p=pa.xyz+r*q.x+u*q.y;}
  vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const fxF=COMMON+`varying vec2 vU;varying vec4 vC,vK;varying vec3 vP;
void main(){float d=length(vU);if(d>1.)discard;float n=texture2D(tN,vU*.16+vK.y).r*.62+texture2D(tN,vU*.47+vK.y*1.7).g*.38;
  if(vK.z<.5){float a=smoothstep(1.,.15,d+(.52-n)*1.5)*vC.a;float c=cos(vK.x),s=sin(vK.x);vec2 q=vK.w>0.?vU:vec2(vU.x*c-vU.y*s,vU.x*s+vU.y*c);float l=clamp(.5+(q.x*sign(uSun.x)*.45+q.y*.5)*.8+(n-.5)*.9,0.,1.);
    vec3 V=normalize(vP-uCam);float fw=pow(max(dot(V,uSun),0.),6.);vec3 k=vC.rgb*(uAmb*1.05+uSunC*(l*.42+fw*(1.-a)*.55)+lights(vP,vec3(0.,1.,0.))*.7);gl_FragColor=vec4(haze(k,vP)*a,a);}
  else if(vK.z<1.5){float a=pow(max(1.-d,0.),1.7)*vC.a*(.65+.7*n);gl_FragColor=vec4(vC.rgb*a,0.);}
  else if(vK.z<2.5){float a=smoothstep(1.,.75,d)*vC.a;gl_FragColor=vec4(vC.rgb*(uAmb+uSunC*.4)*a,a);}
  else{float a=(smoothstep(1.,.93,d)*smoothstep(.80,.90,d)+pow(d,5.)*.35*step(d,.95))*vC.a;gl_FragColor=vec4(vC.rgb*a,a*.1);}}`;
export const ptV=`varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const noiseLib=`float hh(vec2 p,float n){p=mod(p,n);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 u,float n){u*=n;vec2 i=floor(u),f=fract(u);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hh(i,n),hh(i+vec2(1.,0.),n),f.x),mix(hh(i+vec2(0.,1.),n),hh(i+vec2(1.,1.),n),f.x),f.y);}`;
export const fieldF=`varying vec2 vU;`+noiseLib+`
float pr(float f){f=fract(f);return f<.68?pow(f/.68,1.25):pow(1.-(f-.68)/.32,1.15);}
void main(){vec2 u=vU;float w1=vn(u,5.)*1.5+vn(u,13.)*.55+vn(u,31.)*.13,w2=vn(u,17.)*1.7+vn(u,41.)*.45;
  float a=.30+.95*vn(u+.31,7.),h=pr(u.x*13.+u.y*4.+w1)*185.*a+pr(u.x*41.-u.y*11.+w2)*44.*(.25+vn(u+.7,11.))+vn(u+.13,4.)*95.;gl_FragColor=vec4(h,0.,0.,1.);}`;
export const field2F=`varying vec2 vU;uniform sampler2D tH;uniform vec2 uAz;uniform float uN;
float H(vec2 u){return texture2D(tH,u).r;}
void main(){float e=1./uN,s=${PERIOD}./uN*2.;float h=H(vU);vec2 g=vec2(H(vU+vec2(e,0.))-H(vU-vec2(e,0.)),H(vU+vec2(0.,e))-H(vU-vec2(0.,e)))/s;float m=0.,d=18.;for(int i=0;i<26;i++){m=max(m,(H(vU+uAz*d/${PERIOD}.)-h)/d);d*=1.17;}gl_FragColor=vec4(h,g,m);}`;
export const brightF=`varying vec2 vU;uniform sampler2D tA;uniform vec2 uPx;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2)*2.-1.,float(i/2)*2.-1.);c+=min(texture2D(tA,vU+o*uPx).rgb,vec3(6.));}c*=.25;float l=dot(c,vec3(.3,.5,.2));gl_FragColor=vec4(c*smoothstep(.75,1.9,l),1.);}`;
export const blurF=`varying vec2 vU;uniform sampler2D tA;uniform vec2 uPx;void main(){vec4 c=texture2D(tA,vU)*.204;c+=(texture2D(tA,vU+uPx*1.407)+texture2D(tA,vU-uPx*1.407))*.304;c+=(texture2D(tA,vU+uPx*3.294)+texture2D(tA,vU-uPx*3.294))*.094;gl_FragColor=c;}`;
export const raysF=`varying vec2 vU;uniform sampler2D tA;uniform vec2 uS2;uniform float uT;void main(){vec2 d=(uS2-vU)/20.;vec3 c=vec3(0.);vec2 p=vU;for(int i=0;i<20;i++){c+=texture2D(tA,clamp(p,.002,.998)).rgb*(1.-float(i)/26.);p+=d;}gl_FragColor=vec4(c/13.,1.);}`;
export const finalF=`uniform sampler2D tZ,tD5;uniform float uAo,uDof;uniform float uF;float coc(float z){float k=z/uF;return max(smoothstep(4.5,15.,k)*(z>12000.?.30:.62),smoothstep(.74,.30,k));}varying vec2 vU;uniform sampler2D tA,tB1,tB2,tR,tN;uniform float uExp,uT,uFl,uHit,uSt,uRay,uBloom;uniform vec3 uDust;
vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;v=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
void main(){vec3 c=texture2D(tA,vU).rgb;if(uAo>0.){vec2 z=texture2D(tZ,vU).rg;if(uDof>0.){vec4 b=texture2D(tD5,vU);c=mix(c,b.rgb/max(b.a,1e-4),coc(z.g)*smoothstep(.0,.02,b.a));}float l=dot(c,vec3(.3,.55,.15));c*=mix(vec3(1.),mix(vec3(z.r)*vec3(1.,.985,.97)+vec3(0.,.015,.03)*(1.-z.r),vec3(1.),smoothstep(1.,4.,l)*.6),uAo);}if(uBloom>0.)c+=(texture2D(tB1,vU).rgb*.34+texture2D(tB2,vU).rgb*.42)*uBloom+texture2D(tR,vU).rgb*uRay;
  if(uSt>.01){vec2 q=vec2(vU.x*1.4+uT*1.5,vU.y*2.2-uT*.10+sin(vU.x*5.+uT)*.03);float s=texture2D(tN,q*.55).r*.6+texture2D(tN,q*vec2(1.1,2.6)+.3).g*.4;c=mix(c,uDust,smoothstep(.30,.78,s)*uSt*.34);}
  vec2 e=vU-.5;c*=1.-dot(e,e)*.62;c=aces(c*uExp*1.25);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.20);{float l=dot(c,vec3(.3,.55,.15));c*=mix(vec3(.965,.995,1.05),vec3(1.025,1.,.965),smoothstep(.05,.75,l));}
  c=mix(c,vec3(1.,.97,.90),clamp(uFl,0.,1.));c=mix(c,vec3(.72,.12,.06),uHit*.5*smoothstep(.05,.45,dot(e,e)*1.6+.05));
  {vec3 q=fract(vec3(gl_FragCoord.xyx)*.1031+fract(uT)*3.7);q+=dot(q,q.yzx+33.33);c+=(fract((q.x+q.y)*q.z)-.5)*.014;}gl_FragColor=vec4(c,1.);}`;

// ---- soft contact shadows: how much of the sky each point can see, worked out from the depth of the picture. r = light that is left, g = distance
export const aoF=`varying vec2 vU;uniform sampler2D tD;uniform mat4 uPI;uniform vec2 uPx;uniform float uPr,uFogA;
vec3 at(vec2 u){vec4 p=uPI*vec4(u*2.-1.,texture2D(tD,u).r*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=at(vU);float z=-p.z;if(z>7000.){gl_FragColor=vec4(1.,z,0.,1.);return;}
  vec3 l=p-at(vU-vec2(uPx.x,0.)),r=at(vU+vec2(uPx.x,0.))-p,d=p-at(vU-vec2(0.,uPx.y)),t=at(vU+vec2(0.,uPx.y))-p;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(t.z)?d:t));
  float R=clamp(z*.026,7.,70.),s=0.,a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;vec2 k=R*uPr/z*vec2(uPx.x/uPx.y,1.)*.5;
  for(int i=0;i<AON;i++){float f=(float(i)+.6)/float(AON),h=a+float(i)*2.39996;vec3 v=at(vU+vec2(cos(h),sin(h))*k*f)-p;float q=dot(v,v);s+=max(0.,dot(v,n)-.035*R*.4-z*.0006)*max(0.,1.-q/(R*R*1.6))/(q+R*R*.012);}
  float o=1.-min(1.,s*R*.62/float(AON));gl_FragColor=vec4(mix(o,1.,1.-exp(-z*uFogA)),z,0.,1.);}`;
export const aoB=`varying vec2 vU;uniform sampler2D tA;uniform vec2 uPx;void main(){vec4 c=texture2D(tA,vU);float s=c.r,w=1.;for(int i=1;i<4;i++)for(int k=-1;k<2;k+=2){vec4 q=texture2D(tA,vU+uPx*float(i*k));float g=max(0.,1.-abs(q.g-c.g)/(c.g*.02+3.));s+=q.r*g;w+=g;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`;
// ---- depth of field: what is out of focus, gathered small, each point weighted by how blurred it is (so sharp things don't bleed)
const COC=`uniform float uF;float coc(float z){float k=z/uF;return max(smoothstep(4.5,15.,k)*(z>12000.?.30:.62),smoothstep(.74,.30,k));}`;
export const dofF=`varying vec2 vU;uniform sampler2D tA,tZ;uniform vec2 uPx;`+COC+`void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++){vec2 u=vU+uPx*(vec2(i&1,i>>1)*2.-1.);float w=coc(texture2D(tZ,u).g)+.002;s+=vec4(min(texture2D(tA,u).rgb,vec3(6.)),1.)*w;}gl_FragColor=s*.25;}`;
