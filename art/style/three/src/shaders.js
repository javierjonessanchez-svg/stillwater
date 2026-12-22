/* Cel shading. Every part moves through ONE idle field that depends only on where a point is, so body, armour, cloth and hair can never slide apart. */
const IDLE=`
uniform float blinkW;
vec3 idle(vec3 p,float cloth,vec3 n){
  float br=sin(time*1.45)*.5+.5;
  p.z+=br*.006*exp(-pow((p.y-1.34)/.13,2.))*smoothstep(-.05,.1,p.z);p.y+=br*.0035*smoothstep(1.,1.4,p.y);
  p.x+=sin(time*.72)*.0075*smoothstep(.85,1.8,p.y);
  float w=sin(p.y*5.+p.x*3.-time*1.7)*.6+sin(p.y*9.-p.x*5.-time*2.6)*.4;
  p+=(n*.018+vec3(.010,0.,.004))*w*cloth*cloth;return p;}
`;
export const VERT=`
attribute vec4 mask;varying vec4 vM;varying vec3 vN,vW,vL;varying vec2 vU;varying vec4 vS;uniform mat4 shadowM;uniform float time;
#ifdef LINE
attribute vec3 nO;uniform float lw,aspect;
#endif
${IDLE}
void main(){vM=mask;vU=uv;vec3 p=position;float cl=0.;
#ifdef CLOTH
cl=mask.b;
#endif
p=idle(p,cl,normal);vL=p;vec4 w=modelMatrix*vec4(p,1.);vN=mat3(modelMatrix)*normal;
#ifdef LINE
vec3 o=normalize(mat3(modelMatrix)*nO);w.xyz+=o*lw*mask.a;
#endif
vW=w.xyz;vS=shadowM*vec4(w.xyz+normalize(vN)*.007,1.);
gl_Position=projectionMatrix*viewMatrix*w;
#ifdef PULL
gl_Position.z-=PULL*gl_Position.w;
#endif
}`;
export const DEPTHF=`void main(){gl_FragColor=vec4(1.);}`;
export const LINEF=`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);}`;
export const FRAG=`
varying vec4 vM;varying vec3 vN,vW,vL;varying vec2 vU;varying vec4 vS;
uniform sampler2D map,mapB,rock;uniform highp sampler2D shadowMap;uniform float shadowPx,glow,tile,time,fireOn,blinkW,hem;uniform vec3 keyDir,eye,col,shd,col2,edge,fire;
#define S(a,b,x) smoothstep(a,b,x)
float shadow(){vec3 p=vS.xyz*.5+.5;if(p.z>1.||p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 1.;float r=0.;vec2 q=p.xy/shadowPx-.5,f=fract(q),b=(floor(q)+.5)*shadowPx;
 for(int i=-1;i<3;i++)for(int j=-1;j<3;j++){float w=(i<0?1.-f.x:i>1?f.x:1.)*(j<0?1.-f.y:j>1?f.y:1.);r+=w*step(p.z-.0022,texture2D(shadowMap,b+vec2(float(i),float(j))*shadowPx).r);}return S(.38,.62,r/9.);}
float cut(float e,float x){float w=max(fwidth(x),.0005)*.9;return smoothstep(e-w,e+w,x);}
float soft(float e,float x,float s){float w=max(fwidth(x)*.9,s);return smoothstep(e-w,e+w,x);}
void main(){
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(eye-vW),L=normalize(keyDir),R=normalize(vec3(.80,.32,-.50));
 vec4 rk=texture2D(rock,vU*tile);float ao=vM.r,nv=max(dot(N,V),0.),nl=dot(N,L),sd=shadow();
 vec3 alb=col,sha=shd,em=vec3(0.);float thr=.06,add=0.,rimK=.55,rimW=.42,sf=.02;vec3 rimC=vec3(.52,.80,.95);
#ifdef FACE
 vec4 tx=blinkW>.5?texture2D(mapB,vec2(vU.x,-vU.y)/.266+.5):texture2D(map,vec2(vU.x,-vU.y)/.266+.5);
 if(vU.y<-.131||abs(vU.x)>.131)tx.a=0.;if(tx.a>.0)tx.rgb=tx.rgb;
 vec3 pa=tx.rgb;float light=max(pa.r,max(pa.g,pa.b));
 alb=mix(col,pa,tx.a);sha=mix(shd,pa*mix(vec3(.62,.50,.56),vec3(.80,.72,.80),S(.6,.95,light)),tx.a);thr=.10;sf=.03;rimK=.4;rimW=.5;
 sd=mix(sd,1.,S(.045,.015,vU.y)*S(-.125,-.10,vU.y));
#endif
#ifdef SKIN
 thr=.08;sf=.03;rimK=.4;rimW=.5;
#endif
#ifdef HAIR
 float hx=abs(vU.x-.5)*2.;alb=mix(col,col2,S(.45,1.,vU.y)*.55);sha=mix(shd,col,S(.5,1.,vU.y)*.25);
 vec3 H=normalize(L*.55+V+vec3(0.,.55,0.));float b=dot(N,H)-hx*.10+sin(vU.x*19.+vM.g*40.)*.012;float ban=cut(.905,b)*(1.-cut(.985,b)*.0)*S(.02,.10,vU.y);
 alb=mix(alb,edge,ban*.85);sha=mix(sha,mix(shd,edge,.35),ban*.5);thr=.0;rimK=.5;rimW=.5;
#endif
#ifdef SUIT
 alb*=.97+.06*rk.a;sha*=.97+.06*rk.a;
#endif
#ifdef LINEN
 float e=vM.g;thr=.03+(rk.b-.5)*.10;rimK=.28;alb=mix(alb,col2,cut(.60,rk.b)*.0);
 #ifdef HEM
 float zz=abs(fract(vU.x*hem)-.5)*2.;float ln=cut(.30,e)*(1.-cut(.40,e))+cut(.88,e)*(1.-cut(.96,e));float dm=cut(.0,.62-zz-abs(e-.64)*3.6);float bd=max(ln,dm);alb=mix(alb,edge,bd);sha=mix(sha,edge*vec3(.62,.55,.62),bd);
 #endif
#endif
#ifdef WEAVE
 float z=abs(fract(vU.x*hem)-.5)*2.;float pt=cut(.5,fract(vU.y*2.+z*.5));alb=mix(col,col2,pt);sha=alb*vec3(.60,.50,.58);
#endif
#ifdef LEATHER
 float g1=rk.b;alb=mix(col,col2,cut(.6,g1+vM.g*.5)*.55);sha=shd;
#endif
#ifdef WOOD
 float g1=texture2D(rock,vec2(vU.x*2.,vU.y*.35)).b;alb=mix(col,col2,cut(.56,g1));sha=mix(shd,shd*.75,cut(.56,g1));rimW=.6;
#endif
#ifdef METAL
 vec3 rf=reflect(-V,N);float bnd=rf.y*1.6+rf.x*-.7;alb=mix(col,col2,cut(.62,bnd)*(1.-cut(1.15,bnd)));alb=mix(alb,vec3(1.,.97,.86),cut(.93,dot(rf,L)));sha=mix(shd,col*.7,cut(-.9,bnd)*(1.-cut(-.45,bnd)));thr=-.05;rimK=.9;
#endif
#ifdef BASALT
 float ed=vM.g;vec3 rf=reflect(-V,N);float fc=rk.r;alb=mix(col,col2,cut(.55,fc)*.55);float dk=(1.-cut(.035,rk.g));alb=mix(alb,shd,dk*.8);
 float sp=dot(rf,L)+(fc-.5)*.10;alb=mix(alb,edge,cut(.80,sp)*.8);alb=mix(alb,vec3(.68,.73,.84),cut(.958,sp));sha=mix(shd,shd*1.35,cut(.6,fc));
 float bev=cut(.62,ed);alb=mix(alb,vec3(.78,.52,.24),bev);alb=mix(alb,vec3(1.,.86,.52),bev*cut(.55,sp+.1));sha=mix(sha,vec3(.40,.20,.14),bev);
 float hv=clamp(vM.b*1.15-.12+(rk.b-.5)*.55,0.,1.);float w=.30*hv*hv;float g=rk.g;float on=S(.16,.30,hv)*(1.-bev);float pulse=.5+.5*sin(time*1.3+vL.y*6.+vL.x*3.);
 float c0=(1.-cut(w*1.9+.03,g))*on,c1=(1.-cut(w*1.0,g))*on,c2=(1.-cut(w*.45*(.7+.5*pulse),g))*on;
 thr=.10;rimK=.75;rimW=.5;
 em=vec3(.55,.08,.03)*c0*(1.-c1)*.9+vec3(1.55,.42,.06)*c1*(1.-c2)+vec3(1.9,1.35,.42)*c2;add=max(c1,c0*.55);em*=glow;
#endif
#ifdef EMIT
 float rg=vM.g+.10*sin(time*6.+vL.y*26.);em=mix(vec3(1.10,1.02,.78),mix(vec3(1.12,.74,.22),vec3(1.05,.40,.06),cut(.82,rg)),cut(.30,rg));add=1.;
#endif
#ifdef CAPE
 float e=vM.g;if(!gl_FrontFacing){alb=edge;sha=edge*vec3(.62,.5,.6);}thr=.04+(rk.b-.5)*.12;rimK=.25;
 float n2=texture2D(rock,vU*1.1).b;float bn=e+(n2-.5)*.42;float b1=cut(.70,bn),b2=cut(.80,bn),b3=cut(.86,bn);
 float fl=.85+.15*sin(time*2.+vU.x*9.);em=(vec3(1.05,.26,.05)*b1*(1.-b2)+vec3(1.7,.95,.22)*b2*(1.-b3)*fl)+vec3(.09,.05,.06)*b3;add=max(b1,b3);
#endif
 float lw_=nl+(ao-1.)*.8;float lit=soft(thr,lw_,sf)*sd;
 vec3 c=mix(sha,alb,lit);
 float deep=(1.-soft(.34,ao,.05));c=mix(c,sha*vec3(.62,.56,.68),deep*.75);
 float rm=cut(rimW,(1.-nv)*S(-.1,.45,dot(N,R)));c=mix(c,max(c,mix(alb,rimC,.62)),rm*rimK*(1.-deep));
 vec3 fd=fire-vW;float fd_=length(fd),fk=dot(N,fd/fd_)*S(.62,.10,fd_)*ao;
#ifndef FACE
 float f1=cut(.16,fk),f2=cut(.42,fk);c=mix(c,c*vec3(1.25,.85,.62)+vec3(.30,.10,.02),f1*.55*fireOn);c=mix(c,vec3(1.,.56,.20),f2*.45*fireOn);
#endif
 c=mix(c,em,add);gl_FragColor=vec4(c,1.);
}`;
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
export const FIREV=`uniform vec3 A,B,eye;uniform float wid,time;varying vec2 q;varying vec2 up;${IDLE}
void main(){vec3 a=(modelMatrix*vec4(idle(A,0.,vec3(0.)),1.)).xyz,b=(modelMatrix*vec4(idle(B,0.,vec3(0.)),1.)).xyz;vec3 d=b-a;float L=length(d);d/=L;vec3 s=normalize(cross(d,eye-a));q=vec2(position.x*wid,position.y*L);
up=vec2(dot(vec3(0,1,0),s),dot(vec3(0,1,0),d));vec3 p=a+d*q.y+s*q.x+normalize(eye-a)*position.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
/* cel fire: one noise field, three flat colours, hard moving edges, torn-off tongues */
export const FIREF=`varying vec2 q;varying vec2 up;uniform float time,LEN,hw,seed;${NOISE}
float cut(float e,float x){float w=max(fwidth(x),.0005)*.8;return smoothstep(e-w,e+w,x);}
void main(){vec2 u=normalize(up+vec2(0.,.15));float t=floor(time*15.)/15.+seed;vec2 f=vec2(dot(q,vec2(u.y,-u.x)),dot(q,u));
 float bend=(ns(vec2(f.y*5.-t*2.2,t*.6))-.5)*.10;f.x+=bend*smoothstep(-.05,.5,q.y);
 float n=ns(vec2(f.x*30.,f.y*6.5-t*3.4)),m=ns(vec2(f.x*62.+5.,f.y*15.-t*6.)),l=ns(vec2(f.x*13.-9.,f.y*3.2-t*1.9));
 vec2 o=q-u*.030;float y=clamp(o.y,0.,LEN),k=y/LEN;vec2 e=o-vec2(0.,y);float d=length(e*vec2(1.,o.y>LEN?.36:1.))-hw*mix(1.05,.55,k);
 float r=.022+.150*l*l*(.35+1.*n);float v=1.-d/r-(1.-m)*.26-(1.-n)*.22;v*=smoothstep(-.07,.03,q.y)*(1.-smoothstep(.14,.19,abs(q.x)))*(1.-smoothstep(LEN+.07,LEN+.19,q.y));
 float a=cut(.10,v),b=cut(.38,v),c=cut(.66,v);
 vec3 col=mix(mix(vec3(.78,.11,.05),vec3(1.06,.36,.05),b),vec3(1.12,.66,.12),c);float al=a*mix(.80,.92,b);gl_FragColor=vec4(col*al,al);}`;
export const EMBV=`attribute vec4 sd;uniform float time,pxh;uniform vec3 fire;varying float v,hot,rt;
void main(){float life=fract(sd.x+time*(.07+.09*sd.y));vec3 p;
 if(sd.y>.5){p=vec3((sd.z-.5)*1.3,.02+life*1.9,(sd.w-.5)*.9);p.x+=sin(life*9.+sd.x*20.)*.07;}else{p=fire+vec3((sd.z-.5)*.3+life*.16*sin(sd.w*20.),(sd.w-.45)*.8+life*.75,(sd.x-.5)*.2);p.x+=sin(life*11.+sd.x*30.)*.05;}
 v=smoothstep(0.,.08,life)*smoothstep(1.,.55,life);hot=sd.z;rt=sd.w*6.+time*(sd.x-.5)*4.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=max(2.,pxh*(.007+.016*sd.x*sd.x*sd.x)*v);}`;
export const EMBF=`varying float v,hot,rt;void main(){vec2 p=gl_PointCoord-.5;float c=cos(rt),s=sin(rt);p=mat2(c,-s,s,c)*p;float d=abs(p.x)*1.7+abs(p.y);if(d>.46)discard;vec3 k=d<.22?vec3(1.7,1.2,.45):mix(vec3(1.3,.30,.05),vec3(1.4,.62,.10),hot);gl_FragColor=vec4(k,1.);}`;
export const PV=`precision highp float;attribute vec3 position;varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position,1.);}`;
export const BRIGHT=`precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 px;
vec3 g(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(3.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(1.01,1.35,l);}
void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}`;
export const BLUR=`precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 d;
void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`;
/* colours are authored as seen on screen; only what is brighter than white glows */
export const FINAL=`precision highp float;varying vec2 u;uniform sampler2D t,b1,b2,b3;uniform vec3 bg;uniform float bgA;
void main(){vec4 c=texture2D(t,u);vec3 b=(texture2D(b1,u).rgb*.20+texture2D(b2,u).rgb*.24+texture2D(b3,u).rgb*.20);
 float a=clamp(c.a,0.,1.);vec3 h=min(c.rgb,vec3(1.));h=1.-(1.-h)*(1.-clamp(b,0.,1.));float A=max(a,max(h.r,max(h.g,h.b))*(a<1.?1.:0.));A=max(a,A);A*=smoothstep(.015,.06,A);h=min(h*smoothstep(.015,.06,A),vec3(A));
 vec3 bk=bg*(1.18-.55*length(u-vec2(.42,.62)));gl_FragColor=vec4(h+bk*(1.-A)*bgA,mix(A,1.,bgA));}`;
