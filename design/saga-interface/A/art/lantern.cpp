// The Lantern: small raymarched places lit by one carried light. lantern <scene> <w> <h> <aa> out.ppm
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
#include <thread>
#include <atomic>
using namespace std; typedef float F;
struct V{F x,y,z; V(F a=0):x(a),y(a),z(a){} V(F a,F b,F c):x(a),y(b),z(c){}};
V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
V operator*(V a,F s){return V(a.x*s,a.y*s,a.z*s);} V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} F len(V a){return sqrtf(dot(a,a));} V nrm(V a){return a*(1/max(1e-9f,len(a)));}
F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;} F mix(F a,F b,F t){return a+(b-a)*t;} V mix(V a,V b,F t){return a+(b-a)*t;}
F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);} F smin(F a,F b,F k){F h=cl(.5f+.5f*(b-a)/k);return mix(b,a,h)-k*h*(1-h);}
F hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
F noise(V p){F fx=floorf(p.x),fy=floorf(p.y),fz=floorf(p.z);int i=fx,j=fy,k=fz;F u=p.x-fx,v=p.y-fy,w=p.z-fz;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 return mix(mix(mix(hs(i,j,k),hs(i+1,j,k),u),mix(hs(i,j+1,k),hs(i+1,j+1,k),u),v),mix(mix(hs(i,j,k+1),hs(i+1,j,k+1),u),mix(hs(i,j+1,k+1),hs(i+1,j+1,k+1),u),v),w);}
F fbm(V p,int o){F s=0,a=.5,n=0;while(o--){s+=a*noise(p);n+=a;a*=.5;p=V(p.x*2.03f+7.1f,p.y*2.01f+3.3f,p.z*2.05f+1.7f);}return s/n;}
int SC;bool DAY=false; F FOC=800,HOR=400,CAMY=2.2; V LP; F LI=1,LK=3; 
enum{ROCK,WATER,CLOAK,IRON,FLAME,WOOD,STONE,GRASS,WOOL,GOLD,SKIN};
struct H{F d;int m;}; H U(H a,H b){return a.d<b.d?a:b;}
F caps(V p,V a,V b,F r0,F r1){V pa=p-a,ba=b-a;F h=cl(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mix(r0,r1,h);}
F ell(V p,V r){F k0=len(V(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(V(p.x/r.x/r.x,p.y/r.y/r.y,p.z/r.z/r.z));return k0*(k0-1)/max(k1,1e-5f);}
F cyl(V p,F r,F h){F a=hypotf(p.x,p.z)-r,b=fabsf(p.y)-h;return min(max(a,b),0.f)+hypotf(max(a,0.f),max(b,0.f));}
H lantern(V p,F s){p=p*(1/s);H h{1e9,IRON}; // body half height .5 radius .3, flame at 0
 F r=hypotf(p.x,p.z); h.d=cyl(p-V(0,-.5,0),.36,.05); 
 F cap=max(p.y-.86f,max(.46f-p.y,(r-.40f+(p.y-.46f)*.72f)*.8f)); h.d=min(h.d,cap);
 h.d=min(h.d,cyl(p-V(0,.44,0),.37,.035));
 F a=atan2f(p.z,p.x)+.5f;F n=2*M_PI/6;a=a-n*floorf(a/n+.5f);V q(r*cosf(a),p.y,r*sinf(a));
 F bow=.29f+.07f*cosf(p.y*3.0f);h.d=min(h.d,max(hypotf(q.x-bow,q.z)-.022f,fabsf(p.y)-.5f)*.9f);
 F ty=p.y-1.0f;h.d=min(h.d,hypotf(hypotf(p.x,ty)-.15f,p.z)-.025f);
 h.d=min(h.d,cyl(p-V(0,-.4,0),.13,.08));
 V f=p-V(0,-.02,0);F fr=.15f*sqrtf(cl((f.y+.3f)/.18f))*cl((.36f-f.y)/.55f)*1.25f;H fl{max(r-fr,max(f.y-.36f,-.3f-f.y))*.6f,FLAME};
 h=U(h,fl);h.d*=s;return h;}
H figure(V p,F side){ // cloaked traveller seen from behind, lantern on a staff
 H h; F y=p.y;F a=atan2f(p.z,p.x);F t=cl(y/1.42f);F R=mix(.40f,.17f,powf(t,.8f))+.018f*sinf(a*11+y*1.5f)*(1-t);
 F r=hypotf(p.x*(1-.12f*t),p.z*1.25f);F b=max((r-R)*.72f,max(-y,y-1.36f));
 b=smin(b,ell(p-V(0,1.36,0),V(.23,.20,.17)),.16);b=smin(b,ell(p-V(0,1.62,.02),V(.125,.17,.15)),.13);
 b=smin(b,caps(p,V(.18*side,1.33,0),V(.42*side,1.12,.12),.085,.06),.06);h={b,CLOAK};
 h=U(h,{caps(p,V(.50*side,0,.12),V(.42*side,2.12,.14),.021,.018),WOOD});
 h=U(h,{caps(p,V(.42*side,2.12,.14),V(.68*side,2.2,.14),.018,.014),WOOD});
 return h;}
V FP; V ST[8];int NS=0;F SW[8];
F slab(V p,F w,F seed){F m=-9;for(int i=0;i<8;i++){F a=i*.785f+hs(i,seed,3)*.6f;F q=(p.x*cosf(a)+p.z/.8f*sinf(a))-w*(.80f+.22f*hs(i,seed,7));m=-smin(-m,-q,.035f);}
 F y=max(p.y-.07f-.022f*fbm(p*6+V(seed*3),3)+.05f*p.x*(hs(seed,1,1)-.5f),-.3f-p.y);return -smin(-(m+(fbm(p*5,3)-.5f)*.06f+max(0.f,p.y)*.5f),-y,.03f);}
F slabOld(V p,F w,F seed){F n=fbm(V(p.x*2.2f+seed*9,seed*3,p.z*2.2f),3)-.5f;F r=len(V(p.x/w,p.z/(w*.8f),0))+n*.5f;F e=ell(V(p.x,p.y,p.z)*1,V(w,.20,w*.78f))+n*.12f*w;
 F top=p.y-.055f-.02f*fbm(p*7,2);return -smin(-e,-top,.05f);}
F door(V p){F cx=-.20,hw=.66,sp=2.55;F x=p.x-cx;F d;if(p.y<sp)d=fabsf(x)-hw;else d=hypotf(x,(p.y-sp)*.86f)-hw;return d;}
F pathx(F z){return 2.7f*sinf((z-12)*.40f+.75f);}
F ground(F x,F z,bool&onp){F s=.45f*(z-12);if(z>31)s=.45f*19+(z-31)*-.35f; F st=1.25f;F q=z/st,f=q-floorf(q);F hs_=.45f*((floorf(q)+ss(.0f,.22f,f))*st-12); if(z>31)hs_=s;
 F dx=fabsf(x-pathx(z));F edge=1.05f+.35f*(fbm(V(x*1.3f,0,z*1.3f),2)-.5f)*2;F w=ss(edge+.45f,edge,dx);onp=w>.6f;
 F r=s-.15f+(fbm(V(x*.35f,3,z*.35f),4)-.5f)*2.0f+ss(1.5f,9,dx)*1.6f+ (fbm(V(x*1.6f,8,z*1.6f),3)-.5f)*.55f;
 return mix(r,hs_+.03f*noise(V(x*6,1,z*6)),w);}
H map(V p){H h{1e9,ROCK};
 if(SC==1||SC==6){
  F n=fbm(p*.9f,3)-.5f;
  // the point he stands on, running off to the right
  F j=ell(p-V(FP.x+2.0f,-.22,FP.z+.8f),V(4.1,.62,2.1))+n*.75f; F jt=p.y-.24f-.09f*n; j=-smin(-j,-jt,.1);
  j=smin(j,ell(p-V(FP.x+4.2f,.2,FP.z+3),V(2.4,1.7,2))+n*1.1f,.4);
  h.d=j*.75f;
  if(p.x<-1)h.d=min(h.d,(ell(p-V(-4.4,-.2,14),V(2.6,.75,1.7))+n*1.0f)*.7f);
  h.d=min(h.d,(ell(p-V(-2.0,-.18,4.9),V(.95,.42,.8))+n*.55f)*.7f);
  h.d=min(h.d,(ell(p-V(1.75,-.2,4.6),V(.7,.42,.6))+n*.5f)*.7f);
  // two huge headlands
  F N=fbm(V(p.x*.085f,p.y*.05f,p.z*.085f),5)-.5f;F N2=fabsf(fbm(V(p.x*.35f,p.y*.13f,p.z*.35f),3)-.5f);
  F r=len(V((p.x-31)/1.0f,(p.z-52)/1.5f,0))-19+p.y*.20f; r=max(r,p.y-40+N*20);r+=N*13-N2*4;
  F l=len(V((p.x+44),(p.z-92)/1.4f,0))-27+p.y*.22f; l=max(l,p.y-21+N*24);l+=N*16-N2*5;
  h.d=min(h.d,min(r,l)*.55f);
  for(int i=0;i<NS;i++){V q=p-ST[i];F b=len(q)-SW[i]*1.5f;h=U(h,{b>.6f?b:slab(q,SW[i],i+1)*.7f,STONE});}
  V q=p-FP;F b=len(q-V(0,1.1,0))-1.6f;h=U(h,b>.7f?H{b,CLOAK}:figure(q,-1)); 
  V ql=p-LP;b=len(ql)-.5f;h=U(h,b>.4f?H{b,IRON}:lantern(ql,.26));
 }else if(SC==2){
  F dn=door(p);F wall=max(max(-dn,p.z-3.95f),3.25f-p.z);
  // big dressed blocks
  F row=floorf(p.y/.46f),fy=p.y/.46f-row;F bx=(p.x+hs(row,3,1)*.7f)/.72f,fx=bx-floorf(bx);F g=min(min(fy,1-fy)*.46f,min(fx,1-fx)*.72f);
  wall+=.022f*ss(.02f,.0f,g)+(fbm(p*3.2f,4)-.5f)*.05f+(hs(floorf(bx),row,5)-.5f)*.028f;
  F rim=max(max(fabsf(dn-.05f)-.055f,p.z-3.35f),3.17f-p.z);wall=smin(wall,rim+(fbm(p*9,3)-.5f)*.03f,.02);
  h.d=wall*.75f;
  // steps down, then the land
  F fl=0;if(p.z>7.5f){F k=(p.z-7.5f)/.45f;fl=-(floorf(k)+ss(0,.12f,k-floorf(k)))*.17f;}
  F land=p.y-fl-.03f*fbm(p*4,3);h=U(h,{max(max(land,p.z-14),fabsf(p.x+.2f)-2.2f-(fbm(p*1.5f,3)-.5f)*1.5f)*.6f,STONE});
  F hill=-4.6f+(fbm(V(p.x*.07f,2,p.z*.07f),5)-.5f)*11+ss(20,90,p.z)*4;h=U(h,{(p.y-hill)*.5f,GRASS});
  V ql=p-LP;F b=len(ql)-.75f;h=U(h,b>.4f?H{b,IRON}:lantern(ql,.215));
  h=U(h,{caps(p,V(LP.x+.02f,LP.y+.30f,3.3),V(LP.x,LP.y+.255f,LP.z),.016,.012),IRON});
 }else if(SC==3){
  bool o;F g=ground(p.x,p.z,o);h={(p.y-g)*(p.z<34&&p.y-g<1?.3f:.5f),o?STONE:GRASS};
  for(int i=0;i<5;i++){V c=ST[i];V q=p-c;F b=len(q)-1.4f;if(b>.5f){h=U(h,{b,ROCK});continue;}F n=(fbm(q*3+V(i*5),2)-.5f)*.12f;
   F d=min(min(ell(q-V(0,.16,0),V(.42,.2,.36)),ell(q-V(.04,.45,0),V(.29,.15,.26))),min(ell(q-V(-.03,.68,0),V(.19,.11,.18)),ell(q-V(.02,.86,0),V(.11,.08,.1))));h=U(h,{(d+n)*.7f,ROCK});}
  V q=p-FP;F b=len(q-V(0,1.1,0))-1.6f;h=U(h,b>.7f?H{b,CLOAK}:figure(q,-1));
  V ql=p-LP;b=len(ql)-.5f;h=U(h,b>.4f?H{b,IRON}:lantern(ql,.26));
 }else if(SC==5){
  F g=.72f+(fbm(V(p.x*.8f,1,p.z*.8f),4)-.5f)*.30f+ss(6,20,p.z)*-1.2f;
  F blades=(p.z<9)?.05f*noise(V(p.x*48+3*noise(V(p.x*3,p.z*3,1)),p.z*20,3))*noise(V(p.x*2,p.z*2,9)):0;h={(p.y-g-blades)*.55f,GRASS};
  F n=fbm(p*1.1f,5)-.5f;F r=ell(p-V(1.75,1.0,4.9),V(1.0,2.6,1.1))+n*1.1f;h=U(h,{r*.6f,ROCK});
  h=U(h,{(ell(p-V(-.22,.70,3.3),V(.42,.17,.3))+(fbm(p*3,3)-.5f)*.16f)*.7f,ROCK});
  V a(-.25,.80,3.2),t(.22,2.10,3.2);V w=V(.014f*sinf(p.y*6),0,.0);F tw=.0012f*sinf(p.y*46);
  F s=caps(p+w,a,t,.027,.024)+tw+(noise(p*14)-.5f)*.007f; V d=nrm(t-a);V pr(d.y,-d.x,0);F R=.165;V c=t+pr*R+w*-1; V q=p-c;F u=dot(q,pr),v=dot(q,d);
  F an=atan2f(v,-u);if(an<-1.6f)an+=2*M_PI;an=cl(an,0,3.7f);V e=c+pr*(-R*cosf(an))+d*(R*sinf(an));s=smin(s,len(p-e)-mix(.027f,.017f,an/3.7f)-(noise(p*14)-.5f)*.01f,.012);
  h=U(h,{s*.8f,WOOD});
  // wrapped cord on the grip
  V m=a+(t-a)*.60f;F al=dot(p-m,d);V ax=m+d*al+w*-1;h=U(h,{max(len(p-ax)-.036f-.005f*fabsf(sinf(al*110)),fabsf(al)-.10f)*.7f,SKIN});
  V ql=p-LP;F b=len(ql)-.8f;h=U(h,b>.4f?H{b,IRON}:lantern(ql,.20));
  for(int i=0;i<3;i++){V c=ST[i];V k=p-c;F b2=len(k)-1.3f;if(b2>.4f){h=U(h,{b2,WOOL});continue;}
   F wo=(fbm(k*11,3)-.5f)*.10f;F bd=ell(k-V(0,.33,0),V(.52,.33,.32))+wo;h=U(h,{bd*.7f,WOOL});F sx=1;
   F hd=caps(k,V(.46*sx,.56,-.08),V(.68*sx,.42,-.20),.105,.065);h=U(h,{hd,SKIN});h=U(h,{caps(k,V(.40*sx,.60,-.08),V(.36*sx,.52,-.22),.035,.025),SKIN});}
 }else if(SC==8){h=figure(p-FP,1);V ql=p-LP;h=U(h,lantern(ql,.30));}
 return h;}
V lcol(1.0,.53,.19);
V sky(V d,V o){F e=d.y;F az=d.x/d.z;V top,hor,sunc;F sx;
 if(DAY){top=V(.86,.69,.49);hor=V(1.12,.93,.66);}else{top=V(.017,.0138,.0115);hor=V(.105,.081,.064);}
 V c=mix(hor,top,powf(cl(e*1.9f),.62f));
 F cl_=fbm(V(az*2.2f,e*8.5f,1.3f+SC),6);F cb=fbm(V(az*1.1f+4,e*4.f,7+SC),4);F k=ss(.42f,.75f,cl_)*ss(.0f,.12f,e);
 if(DAY)c=c+V(.42,.36,.27)*(k*.8f)-V(.16,.16,.14)*(ss(.5f,.75f,cb)*.5f);else c=c*(.66f+.8f*cb)+V(.045,.036,.028)*k*(1-cl(e*1.2f));
 F dx=(SC==1||SC==6)?-.05f:SC==3?-.02f:SC==2?-.09f:-.18f;V sd=nrm(V(dx,DAY?.09f:SC==3?.075f:.03f,1));F s=max(0.f,dot(d,sd));
 if(DAY)c=c+V(1.0,.78,.42)*(powf(s,40)*.45f)+V(1.2,1.0,.7)*(powf(s,900)*1.5f);else c=c+V(.62,.38,.21)*(powf(s,26)*(SC==3?.55f:.42f))*(.6f+.7f*cl_)+V(.55,.38,.24)*powf(s,170)*.5f;
 // far ranges, one behind another, feet in mist
 for(int l=3;l>=0;l--){F f=1.8f+l*1.5f;F r=fbm(V(az*f+l*17+SC*3.1f,l*3,.5),6);F rg=1-fabsf(2*fbm(V(az*f*1.7f+l*9+SC*5,1,l),5)-1);
  F ht=(.02f+.055f*l)*(.35f+1.5f*r)*(SC==3?.62f:1.f)+.030f*l*(rg-.55f)*1.6f;if(SC==3&&l==3)ht+=.17f*ss(.27f,.0f,fabsf(az-.06f+.05f*(r-.5f)))*(.7f+.6f*rg);
  F in=ss(-.0012f,.0012f,ht-e);if(in>0){F t=1-expf(-max(0.f,e)/(.055f+.02f*l));F tx=fbm(V(az*34+e*22,e*30-az*9,l),4);V mc=DAY?mix(V(1.02,.89,.69),V(.66,.52,.38),(1-l*.23f)*t):mix(hor*1.1f,V(.013,.0105,.0088),(.95f-l*.17f)*t);
   mc=mc*(.90f+.2f*tx);if(!DAY)mc=mc+V(.02,.015,.010)*ss(.5f,.8f,tx)*t*.5f;c=mix(c,mc,in);}}
 return c;}
bool march(V o,V d,F mx,F&t,int&m){t=.02;for(int i=0;i<260;i++){H h=map(o+d*t);if(h.d<.0009f*max(1.f,t*.7f)){m=h.m;return true;}t+=h.d;if(t>mx)return false;}m=map(o+d*t).m;return t<mx;}
F shadow(V p,V l,F mx,F k){F r=1,t=.05;for(int i=0;i<70&&t<mx;i++){H h=map(p+l*t);if(h.m==FLAME||h.m==IRON){t+=max(h.d,.05f);continue;}if(h.d<.0008f)return 0;r=min(r,k*h.d/t);t+=cl(h.d,.015f,3);}return cl(r);}
V nor(V p,F e){F d=map(p).d;return nrm(V(map(p+V(e,0,0)).d-d,map(p+V(0,e,0)).d-d,map(p+V(0,0,e)).d-d));}
F inscat(V o,V d,F t){V q=o-LP;F b=dot(d,q),c=dot(q,q);F s=1/sqrtf(max(1e-3f,c-b*b+.004f));return s*(atanf((t+b)*s)-atanf(b*s));}
F FOG=.018,GLOW=.05;
V shade(V o,V d,F t,int m){V p=o+d*t;F e=max(.0015f,t*.0012f);V n=nor(p,e);V al;F gl=0,rough=1;
 F tx=fbm(p*5,4),ty=fbm(V(p.x*1.3f,p.y*4,p.z*1.3f),4);
 switch(m){case ROCK:al=mix(V(.13,.105,.085),V(.42,.35,.28),ss(.25,.8,ty*.6f+tx*.4f));break;case STONE:al=mix(V(.20,.165,.135),V(.46,.385,.305),ss(.2,.8,tx));break;
 case CLOAK:al=V(.30,.155,.085)*(.7f+.5f*tx);break;case IRON:al=V(.06,.045,.035);gl=.8;break;case WOOD:al=mix(V(.20,.11,.055),V(.52,.33,.18),fbm(V(p.x*30,p.y*5,p.z*30),3));gl=.25;break;
 case GRASS:al=mix(V(.09,.075,.044),V(.21,.175,.098),ss(.3,.75,tx));if(SC==2)al=V(.10,.085,.065);break;case WOOL:al=V(.72,.64,.53)*(.55f+.7f*tx);break;case SKIN:al=V(.16,.09,.055);break;default:al=V(.5);}
 if(DAY&&m!=CLOAK&&m!=IRON)al=al*1.35f;if(DAY&&m==ROCK)al=mix(al,V(.40,.37,.17)*(.6f+.7f*tx),ss(.55f,.9f,n.y)*ss(.35f,.6f,fbm(p*.8f,3)));
 if(m==FLAME){F y=(p.y-LP.y);return mix(V(3.2,1.9,.75),V(2.4,1.0,.25),cl(y*3+.4f));}
 // fine relief
 if(m==ROCK||m==STONE||m==GRASS){F s=m==GRASS?16:SC==2||SC==5?22:9;F a=(m==STONE?.35f:m==GRASS&&SC==5?.28f:.6f);F b0=fbm(p*s,3);F q=.35f/s;V g(fbm((p+V(q,0,0))*s,3)-b0,fbm((p+V(0,q,0))*s,3)-b0,fbm((p+V(0,0,q))*s,3)-b0);F fa=cl(26/t);n=nrm(n-g*(a*3.0f*fa));}
 F ao=1;{F s=0,w=1;for(int i=1;i<=4;i++){F h=.06f*i*i*(SC==1||SC==3||SC==6?1.6f:.8f);s+=w*max(0.f,h-map(p+n*h).d)/h;w*=.6f;}ao=cl(1-s*.48f);}
 V L=LP-p;F ld=len(L);L=L*(1/ld);F at=LI/(1+powf(ld/LK,2.0f));F nl=cl(dot(n,L)*.82f+.18f);if(m==WOOL||m==CLOAK)nl=cl(dot(n,L)*.6f+.4f);
 F sh=(at>.004f&&nl>0)?shadow(p+n*.01f,L,ld-.12f,14):0;V c=al*lcol*(at*nl*(.10f+.90f*sh));
 V hv=nrm(L-d);c=c+lcol*(at*sh*gl*powf(max(0.f,dot(n,hv)),30)*.9f);
 V am=DAY?V(.62,.53,.42):V(.052,.041,.033);c=c+al*am*(ao*(.55f+.45f*n.y));
 V sd=DAY?nrm(V(-.30,.42,.55)):nrm(V(-.15,.55,.8));F sn=cl(dot(n,sd));V sc=DAY?V(1.55,1.18,.76):V(.125,.095,.072);
 F ssh=sn>0?(DAY?shadow(p+n*.02f,sd,40,9):ao):0;c=c+al*sc*(sn*ssh);
 F rim=powf(cl(1+dot(n,d)),3)*cl(n.y*.6f+.5f)*ao;c=c+(DAY?V(.5,.4,.27):V(.075,.056,.041))*rim*(SC==5?.5f:.75f);
 return c;}
V fogc(V c,V o,V d,F t,bool s){V fc=DAY?V(1.08,.91,.66):V(.102,.079,.062);F y=o.y+d.y*t;F dn=FOG*(.55f+.9f*fbm(V(o.x+d.x*t*.5f,y*1.5f,o.z+d.z*t*.5f)*.13f,3));
 if(!s){F hf=SC==2?1.f:mix(1.f,.45f,cl(y/22));F f=1-expf(-t*dn*hf);c=mix(c,fc,cl(f));}
 F g=inscat(o,d,t);F nz=.55f+.9f*fbm(V(d.x*3.2f+2,d.y*6.5f,SC*2),4);c=c+lcol*V(1,1.06,1.15)*(g*GLOW*nz);return c;}
V trace(V o,V d,int depth){F t;int m;bool w=(SC==1||SC==6);F tw=1e9;if(w&&d.y<0)tw=-o.y/d.y;F mx=w?160:SC==3?110:SC==2?150:60;bool hit=march(o,d,min(mx,tw+.01f),t,m);
 if(w&&tw<1e8&&(!hit||t>tw)){if(depth>0)return V(0);V p=o+d*tw;F f=1/(1+tw*.035f);F a=.05f*f;auto wv=[&](F x,F z){return fbm(V(x*1.1f,z*3.1f,1),4)+.35f*noise(V(x*2.2f,z*13,4));};F b=wv(p.x,p.z);
  V n=nrm(V((wv(p.x+.05f,p.z)-b)*-a*9,1,(wv(p.x,p.z+.05f)-b)*-a*13));V r=d-n*(2*dot(d,n));r.y=fabsf(r.y)+.002f;r=nrm(r);
  V c=trace(p+V(0,.005,0),r,1);F fr=.16f+.84f*powf(1-cl(-dot(d,n)),4);V deep=DAY?V(.60,.52,.41):V(.012,.0095,.008);c=mix(deep,c,cl(fr*(DAY?.85f:1.f)));return fogc(c,o,d,tw,false);}
 if(SC==8)return hit?shade(o,d,t,m):V(-1);
 if(hit)return fogc(shade(o,d,t,m),o,d,t,false);return fogc(sky(d,o),o,d,mx,true);}
F tone(F x){x=max(0.f,x);x=x*(2.2f*x+.05f)/(x*(2.0f*x+.62f)+.10f);return x;}
int main(int c,char**v){SC=atoi(v[1]);int W=atoi(v[2]),Hh=atoi(v[3]),AA=atoi(v[4]);F s=390.f/W;
 auto un=[&](F px,F py,F y0){F z=(CAMY-y0)*FOC/(py-HOR);return V((px-195)*z/FOC,y0,z);};
 if(SC==6)DAY=true;
 if(SC==1||SC==6){CAMY=2.2;HOR=400;FP=un(305,568,.22);LP=FP+V(-.70,2.2-.31,.14);LI=DAY?.8:3.4;LK=DAY?1.2:3.4;F X[4]={66,152,238,324},Y[4]={668,640,672,646};for(int i=0;i<4;i++){ST[i]=un(X[i],Y[i],.10);SW[i]=.47f*ST[i].z/7.f*.98f;}NS=4;GLOW=DAY?.02:.11;FOG=DAY?.010:.0075;}
 if(SC==2){CAMY=1.7;HOR=470;LP=V(.455,2.52,2.86);LI=1.5;LK=1.05;GLOW=.040;FOG=.012;}
 if(SC==3){CAMY=9;HOR=330;FOC=700;F z=15.3;bool o;FP=V(pathx(z)-.1f,ground(pathx(z)-.1f,z,o)+.02f,z);LP=FP+V(-.70,2.2-.31,.14);LI=4.2;LK=3.6;GLOW=.10;FOG=.0085;
  F Z[5]={16.8,18.7,20.9,23.6,26.8};for(int i=0;i<5;i++){F sg=i<2?-1:1;F x=pathx(Z[i])+sg*1.6f;ST[i]=V(x,ground(x,Z[i],o)+.02f,Z[i]);F sy=HOR+(CAMY-ST[i].y-.4f)*FOC/Z[i];fprintf(stderr,"way %d at %.0f %.0f path %.0f\n",i,195+x*FOC/Z[i],sy,195+pathx(Z[i])*FOC/Z[i]);}}
 if(SC==5){CAMY=1.2;HOR=430;LP=V(.555,1.80,3.2);LI=2.3;LK=1.35;GLOW=.05;FOG=.026;ST[0]=V(-1.0,.76,6.6);ST[1]=V(.42,.74,9.4);ST[2]=V(-1.55,.70,11.5);}
 if(SC==8){CAMY=1.2;HOR=422;FOC=1000;FP=V(-.38,0,3.2);LP=FP+V(.70,2.2-.31-.05,.14);LI=2.6;LK=1.1;}
 vector<V> im(W*Hh);atomic<int> row{0};vector<thread> th;for(int k=0;k<(int)thread::hardware_concurrency();k++)th.emplace_back([&]{int y;while((y=row++)<Hh)for(int x=0;x<W;x++){V a(0);for(int j=0;j<AA;j++){F jx=AA==1?.5f:.25f+.5f*(j&1),jy=AA==1?.5f:(AA==2?.25f+.5f*j:.25f+.5f*(j>>1));V d=nrm(V(((x+jx)*s-195)/FOC,(HOR-(y+jy)*s)/FOC,1));V q=trace(V(0,CAMY,0),d,0);a=a+V(min(q.x,4.f),min(q.y,4.f),min(q.z,4.f));}im[y*W+x]=a*(1.f/AA);}});for(auto&t:th)t.join();
 FILE*f=fopen(v[5],"wb");fprintf(f,"P6\n%d %d\n255\n",W,Hh);for(auto&p:im){unsigned char b[3];if(p.x<0){b[0]=255;b[1]=0;b[2]=255;}else{F e=1/2.2f;F k=DAY?.92f:1.55f;auto g=[&](F x){x=DAY?(x*k>.7f?.7f+.3f*(1-expf(-(x*k-.7f)/.3f)):x*k):1-expf(-x*k);return (unsigned char)(255*powf(cl(x),e));};b[0]=g(p.x);b[1]=g(p.y);b[2]=g(p.z);}fwrite(b,1,3,f);}fclose(f);}
