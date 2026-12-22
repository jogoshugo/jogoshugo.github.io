// shared light: low sun ahead-left, warm; cool sky fill; haze that glows toward the sun
export const COMMON=`
const vec3 SUN=normalize(vec3(-.6,.26,-.8));
const vec3 SUNC=vec3(1.0,.56,.24)*3.3;
const vec3 SKYC=vec3(.22,.31,.52);
uniform float uTime;uniform vec3 uCam;uniform float uHaze;
vec3 skyCol(vec3 d){
  float h=clamp(d.y,0.,1.);float s=max(dot(d,normalize(vec3(-.6,.09,-.8))),0.);
  vec3 c=mix(vec3(.62,.33,.19),vec3(.07,.13,.27),pow(h,.40));
  c+=vec3(1.,.55,.22)*(pow(s,7.)*.30+pow(s,60.)*.55);
  c+=vec3(1.,.82,.55)*smoothstep(.99925,.9996,s)*9.;
  return c;
}
vec3 haze(vec3 c,vec3 p){
  vec3 v=p-uCam;float d=length(v);v/=d;
  float f=1.-exp(-max(d-uHaze*.55,0.)*1.15/uHaze*exp(-p.y*.10));
  float s=max(dot(v,SUN),0.);
  vec3 h=mix(vec3(.17,.20,.29),vec3(.78,.42,.20),.18+.82*pow(s,3.));
  return mix(c,h,clamp(f,0.,1.)*.88);
}`;
export const terrainV=`
uniform sampler2D tH;varying vec2 vUv;varying vec3 vP;
void main(){vUv=uv;vec3 p=position;float h=texture2D(tH,uv).r;p.y=2.5*h*h;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const terrainF=COMMON+`
uniform sampler2D tC,tS,tA,tCo,tB,tI,tD,tL,tN,tO,tF;uniform float uSel,uHov,uZoom;varying vec2 vUv;varying vec3 vP;
vec3 wave(vec2 p,float k){float far=.35+.65*k;
  vec2 a=texture2D(tN,p*.11+uTime*vec2(.004,.0025)).rg,b=texture2D(tN,p*.31-uTime*vec2(.006,-.005)).gb,c=texture2D(tN,p*.83+uTime*vec2(.011,.009)).bg;
  vec2 n=(a-.5)*.5+(b-.5)*.8*far+(c-.5)*.7*k;return normalize(vec3(n.x*.17,1.,n.y*.17));}
void main(){
  bool inside=vUv.x>0.&&vUv.x<1.&&vUv.y>0.&&vUv.y<1.;
  float coast=inside?(texture2D(tCo,vUv).r*255.-128.)/4.:-30.;           // px, + is land
  vec3 V=normalize(uCam-vP);float dist=length(uCam-vP);float near=clamp(1.6-dist/28.,0.,1.);
  vec3 n1=texture2D(tN,vP.xz*.37).rgb,n2=texture2D(tN,vP.xz*1.9).rgb;
  coast+=(n1.g-.5)*1.1*near;
  float land=smoothstep(-.35,.35,coast);
  float id=floor(texture2D(tI,vUv).r*255.+.5);vec4 own=texture2D(tO,vec2((id+.5)/64.,.5));
  float bd=texture2D(tB,vUv).r*255./8.;bd+=(n1.g-.5)*.9*near;
  // ---- land
  vec3 al=pow(texture2D(tC,vUv).rgb,vec3(1.75));
  al=mix(al,al*vec3(1.25,1.45,1.05)+vec3(.012,.02,.004),smoothstep(.28,.05,dot(al,vec3(.33))));
  al*=1.+((n1.r-.5)*.5+(n2.g-.5)*.55)*near+(n1.g-.5)*.22;
  float sun=texture2D(tS,vUv).r,ao=texture2D(tA,vUv).r;
  sun*=1.+((n2.r-.5)*.9+(n1.b-.5)*.8)*near;
  vec3 L=al*(SUNC*sun*1.30+SKYC*(.35+ao*.95));
  L+=vec3(1.,.62,.28)*pow(texture2D(tL,vUv).r,2.)*(1.-sun)*1.1;
  // ---- sea
  float deep=texture2D(tD,vUv).r;if(!inside)deep=1.;
  vec3 N=wave(vP.xz,near);float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
  vec3 body=mix(vec3(.030,.21,.235),vec3(.006,.040,.080),smoothstep(0.,.55,deep));
  vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=skyCol(R);sk=min(sk,vec3(2.2));
  vec3 H=normalize(V+SUN);float gl=pow(max(dot(N,H),0.),420.)*3.2+pow(max(dot(N,H),0.),70.)*.22;
  vec3 W=mix(body*.9,sk,clamp(fr,0.,.75))+SUNC*gl*.55;
  float sh=-coast;float fo=smoothstep(3.2,.2,sh)*(.35+.65*smoothstep(.35,.7,sin(sh*2.6+uTime*.9+n1.r*9.)*.5+.5*n1.g+.25));
  W+=vec3(.95,.82,.70)*fo*.30*(.35+.65*near);
  vec3 c=mix(W,L,land);
  // ---- borders and owners
  if(id>.5&&id<59.5){
    float px=max(fwidth(vP.x)*20.,.01);
    float line=1.-smoothstep(.55,1.1+px*.7,bd);float off=smoothstep(.5,1.7,bd);
    float glow=exp(-bd*.30);
    float lit=.45+sun*1.1;
    if(own.a>.5){
      c=mix(c,c*.72+own.rgb*lit*.16,land*.45);
      c=mix(c,own.rgb*(.75+lit*.75),land*glow*off*.60);
      float cl=(1.-smoothstep(.2,1.6+px,abs(coast-.7)));c=mix(c,own.rgb*1.7,cl*.65*land);
    }
    c=mix(c,vec3(1.,.80,.52)*(.35+sun*.7),line*land*.62);
    float s=(abs(id-uSel)<.5?1.:0.)+(abs(id-uHov)<.5?.45:0.);
    c+=vec3(1.,.86,.62)*s*land*(.035+.55*max(glow*.8,1.-smoothstep(0.,3.,coast))*off*(.75+.25*sin(uTime*3.)));
  }
  c*=mix(.42,1.,smoothstep(.1,.9,inside?texture2D(tF,vUv).r:.35));
  gl_FragColor=vec4(haze(c,vP),1.);
}`;
export const skyV=`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`;
export const skyF=COMMON+`uniform sampler2D tN;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);
  if(d.y>.005){vec2 q=d.xz/(d.y+.08);float a=texture2D(tN,q*.035+uTime*.0006).r*.6+texture2D(tN,q*vec2(.05,.16)).g*.4;a=smoothstep(.5,.85,a)*smoothstep(.01,.12,d.y);
    c=mix(c,vec3(.80,.42,.27)+pow(max(dot(d,SUN),0.),5.)*.7,a*.55);}
  gl_FragColor=vec4(mix(vec3(.70,.39,.22),c,smoothstep(-.01,.06,d.y)),1.);}`;
// clouds: stacked slices, thick where the map is still unexplored
export const cloudV=`varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const cloudF=COMMON+`uniform sampler2D tPf,tF;uniform float uK,uOp;varying vec3 vP;
float den(vec2 p,float cov){float a=texture2D(tPf,p*.026+uTime*vec2(.0010,.0004)).r*.72+texture2D(tPf,p*.083-uTime*vec2(.0012,.0006)).r*.28;return a-(1.-cov);}
void main(){
  vec2 uv=vec2(vP.x/160.+.5,.5-vP.z/82.);vec2 e=max(abs(uv-.5)-.5,0.);float far=smoothstep(0.,.5,length(e));
  float f=texture2D(tF,clamp(uv,.002,.998)).r;f=mix(f,.62,smoothstep(0.,.06,length(e)));
  float cov=mix(.98,.12,smoothstep(.0,.85,f));cov=mix(cov,.52,step(.0001,length(e))*smoothstep(0.,.1,length(e)));
  float d=den(vP.xz,cov)-uK*.46;if(d<.0)discard;
  float s=den(vP.xz+SUN.xz*.9,cov)-(uK+.16)*.46;float s2=den(vP.xz+SUN.xz*2.4,cov)-(uK+.42)*.46;
  float li=exp(-max(s,0.)*7.-max(s2,0.)*4.)*(.45+.55*uK)+.04;
  vec3 v=normalize(vP-uCam);float fw=pow(max(dot(v,SUN),0.),4.);
  vec3 c=mix(vec3(.13,.16,.27),vec3(1.22,.66,.34),li)+vec3(1.,.55,.25)*fw*exp(-d*9.)*.55;
  float a=smoothstep(0.,.09,d)*uOp*(1.-far)*smoothstep(1.5,7.,length(vP-uCam));
  gl_FragColor=vec4(haze(c,vP),a*.72);
}`;
// models: vertex colour, alpha channel 1 = painted in the owner's colour, 2 = lamp / window
export const modelV=`attribute vec4 col;attribute vec3 tint;varying vec3 vN,vP,vC,vL;varying float vK;
void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);vP=p.xyz;vL=position;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
vK=col.a;vC=col.a>.5&&col.a<1.5?tint*col.rgb:col.rgb;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const modelF=COMMON+`varying vec3 vN,vP,vC,vL;varying float vK;
void main(){vec3 n=normalize(vN);float d=max(dot(n,SUN),0.);vec3 V=normalize(uCam-vP);
  float rim=pow(1.-max(dot(n,V),0.),3.)*max(dot(-V,SUN),0.);
  float sp=pow(max(dot(n,normalize(V+SUN)),0.),36.);
  vec3 c=vC*(SUNC*d*1.25+SKYC*(.62+.45*n.y))+SUNC*(rim*.45+sp*.35);
  if(vK>1.5){vec3 g=vec3(1.,.66,.30);
    if(vK<2.5){vec2 q=vec2(vP.x+vP.z,vP.y)*vec2(17.,15.);vec2 w=fract(q);float r=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5);
      float on=step(.22,w.x)*step(w.x,.78)*step(.25,w.y)*step(w.y,.8)*step(.48,r)*step(abs(n.y),.5);c+=g*on*1.7;}
    else c=g*3.6*(.85+.15*sin(uTime*7.+vP.x*40.));}
  gl_FragColor=vec4(haze(c,vP),1.);}`;
export const shadV=`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`;
export const shadF=`uniform float uA;varying vec2 vU;void main(){float x=smoothstep(0.,.22,vU.x)*smoothstep(1.,.78,vU.x);float y=pow(1.-vU.y,.8);gl_FragColor=vec4(.015,.02,.05,x*y*uA);}`;
