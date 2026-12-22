// Living chests: light runs along each chest's own cracks and seams while its element streams round it.
// alive(g,t,A,o): o is the same as for put(). Depends only on t. power 0..1.6 turns everything up (use it while charging).
import{put,half}from'./assets.js';import{SHAPES}from'./shapes.js';
const{sin,cos,PI,floor,hypot,max,min}=Math,TAU=PI*2,hash=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)},PALE='#fffaf0';
// a strand: tapered both ends, drawn as one thin shape
const strand=(g,P,w,c,a,tongue)=>{const n=P.length-1;if(n<2||a<.01)return;const L=[],R=[];for(let i=0;i<=n;i++){const p=P[max(0,i-1)],q=P[min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1,h=(tongue?w*min(1,.35+i/n*2.4)*(1-i/n)**.85:w*sin(PI*i/n)**.8)*.5;L.push([P[i][0]-dy/d*h,P[i][1]+dx/d*h]);R.push([P[i][0]+dy/d*h,P[i][1]-dx/d*h])}g.globalAlpha=min(1,a);g.fillStyle=c;g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.fill()};
const lit=(g,P,w,c,a,core=PALE)=>{strand(g,P,w*5,c,a*.1);strand(g,P,w*2.3,c,a*.34);strand(g,P,w,core,a)};
// style of each chest. rise: things climbing off the top. ring: streams going round. motes: what drifts
const ST={
 traveller:{motes:['sand',80],rise:null},
 jar:{rise:['smoke',34,.5,.3],from:[.22,.78],curl:1.9,motes:['ember',26]},
 silver:{ring:[5,1.05,2.3,1,'#d9f3ff'],motes:['drop',34],rise:['smoke',12,.3,.4]},
 puzzle:{rise:['step',26,.42,.34],motes:['ember',30]},
 volcanic:{rise:['fire',120,.34,1.15],motes:['ember',60]},
 sea:{ring:[7,.85,2.6,1.25,'#dffffa'],motes:['drop',54]},
 crystal:{ring:[3,.45,1.5,.6,'#eee6ff'],motes:['star',54],rise:['smoke',18,.42,.3],glow:.38},
 winter:{motes:['snow',90]}};
const cv={};const pad=(w,h)=>{const k=w+'x'+h;if(!cv[k]){cv[k]=document.createElement('canvas');cv[k].width=w;cv[k].height=h}return cv[k]};
export function alive(g,t,A,o){const s=ST[A.name]||ST.silver,sh=SHAPES[A.name]||SHAPES.silver,im=A.im.closed,c=A.chest.main,w=o.w,h=w*im.height/im.width,p=o.p||[.5,.5],pw=o.power??1,u=w/330,X=f=>(f-p[0])*w,Y=f=>(f-p[1])*h,cx=X(.5),cy=Y(.56);
 g.save();g.globalAlpha*=o.a??1;const base=g.globalAlpha;g.translate(o.x,o.y+sin(t*1.5)*2.4*u);g.rotate((o.r||0)+sin(t*.9)*.004);g.scale(o.sx??1,o.sy??1);const op=g.globalCompositeOperation,on=(f,mode='lighter')=>{g.save();g.globalCompositeOperation=mode;f();g.restore()};
 // breath of light behind
 on(()=>{const R=w*(.72+.04*sin(t*2.1)),q=g.createRadialGradient(cx,cy,0,cx,cy,R);q.addColorStop(0,c+'66');q.addColorStop(.5,c+'22');q.addColorStop(1,c+'00');g.globalAlpha=base*(.55+.18*sin(t*2.1))*min(1.4,pw);g.fillStyle=q;g.fillRect(cx-R,cy-R,R*2,R*2)});
 // streams round the chest, half behind and half in front
 const ring=front=>{if(!s.ring)return;const[n,sp,span,wd,core]=s.ring;for(let j=0;j<n;j++){const R=w*(.55+.1*hash(j+3)),tilt=(hash(j*3+1)-.5)*w*.34,lift=(hash(j*5+2)-.5)*h*.62,a0=t*sp*(j%2?1:.78)+j*TAU/n;
  for(let k=0;k<5;k++){const off=(k-2)*3.1*u*wd,lag=hash(j*7+k)*.5,al=[.35,.6,1,.6,.35][k]*(.72+.28*sin(t*3+j+k));let P=[];const flush=()=>{if(P.length>4)lit(g,P,(k===2?2.3:1.1)*u*wd,c,al*base*pw,core);P=[]};
   for(let i=0;i<=30;i++){const v=i/30,a=a0-lag-v*span,z=sin(a);if((z>=0)===front){const fl=1+.05*sin(a*5+t*2.4+j);P.push([cx+cos(a)*(R+off)*fl,cy+lift+z*R*.27+cos(a)*tilt+off*.8*sin(a*2+k)+sin(a*4+t*2+j)*5*u*wd])}else flush()}flush()}}};
 // strands climbing off the outline
 const rise=front=>{if(!s.rise)return;const[kind,n,len,sp]=s.rise,T=sh.top;for(let i=0;i<n;i++){if((i%3===0)!==front)continue;const q=t*sp*(.75+.5*hash(i*2.3))+hash(i*7.7),cyc=floor(q),f=q-cyc,sd=i*13+cyc*5.3,fr=s.from||[0,1],T0=T[floor((fr[0]+(fr[1]-fr[0])*hash(sd))*(T.length-1))],x0=X(T0[0]),y0=Y(T0[1])+(front?h*.08:4*u),L=h*len*(.5+.8*hash(sd+1)),dir=(T0[0]-.5)*.5,P=[],a=sin(PI*f)**.7;
  for(let k=0;k<=18;k++){const v=k/18,up=L*(v*(.35+.9*f)+f*f*.75);let x=x0+dir*up*.7,y=y0-up;if(kind==='step'){const st=floor(up/(17*u)),z=up/(17*u)-st;x+=((hash(sd+st)-.5)*(1-min(1,z*4))+(hash(sd+st+1)-.5)*min(1,z*4)-(hash(sd)-.5))*24*u}else{const amp=(kind==='fire'?10:15*(s.curl||1))*u*v**(s.curl||.8)*(s.curl?.4+f:1);if(s.curl)x+=(T0[0]-.5)*L*1.1*v**1.6;x+=sin(up*.035/u-t*(kind==='fire'?8:3)+sd)*amp+sin(up*.09/u-t*5+sd*2)*amp*.35}P.push([x,y])}
  const wd=kind==='fire'?(7+19*hash(sd+4)**1.6)*(1-f*.55):kind==='step'?1.7:(1.3+(s.curl?5.5:2.6)*hash(sd+4)**2);if(kind==='fire'){g.globalCompositeOperation='source-over';strand(g,P,wd*1.5*u,'#8f1d06',a*.55*base,1);strand(g,P.slice(0,16),wd*u,c,a*.85*base,1);strand(g,P.slice(0,12),wd*.55*u,'#ffc24a',a*.95*base,1);strand(g,P.slice(0,8),wd*.26*u,'#fff3cf',a*base,1);g.globalCompositeOperation='lighter'}else if(s.curl){strand(g,P,wd*6*u,c,a*.1*base*pw);strand(g,P,wd*2.6*u,c,a*.3*base*pw);strand(g,P,wd*.5*u,'#ffdf9a',a*.55*base*pw)}else lit(g,P,wd*u,c,a*.75*base*pw)}};
 on(()=>{ring(false);rise(false)});
 // the chest
 g.globalCompositeOperation=op;g.globalAlpha=base;if(A.name==='crystal'){const f=sin(t*1.3)*5*u;half(g,im,A.chest.lid,'box',{x:0,y:0,w,p});half(g,im,A.chest.lid,'lid',{x:0,y:-3*u+f,w,p,r:sin(t*.8)*.012})}else put(g,im,{x:0,y:0,w,p});
 // its own light: bands of brightness running through the cracks
 if(A.im.glow&&sh.src.length){const G=A.im.glow,q=pad(G.width,G.height),z=q.getContext('2d');z.globalCompositeOperation='source-over';z.clearRect(0,0,q.width,q.height);z.drawImage(G,0,0);z.globalCompositeOperation='destination-in';const m=z.createLinearGradient(0,q.height,q.width*.35,0);for(let i=0;i<=14;i++){const v=i/14,b=(.5+.5*sin(v*9-t*4.2))**2.2;m.addColorStop(v,`rgba(0,0,0,${(.18+.82*b).toFixed(3)})`)}z.fillStyle=m;z.fillRect(0,0,q.width,q.height);
  on(()=>{for(const[dx,dy,a]of[[0,0,1],[0,0,.6],[1.6,0,.4],[-1.6,0,.4],[0,1.6,.4],[0,-1.6,.4],[3.4,2,.18],[-3.4,-2,.18],[-3,3,.18],[3,-3,.18]]){g.globalAlpha=min(1,base*a*pw*(s.glow??1));g.drawImage(q,X(0)+dx*u,Y(0)+dy*u,w,h)}
   for(let i=0;i<sh.src.length;i++){const f=(t*(.5+.6*hash(i))+hash(i*3))%1,[a,b]=sh.src[i],r=(4+10*hash(i*5))*u,P=[];if(hash(i*9+floor(t*.5+hash(i)))>.55)continue;for(let k=0;k<=6;k++){const v=k/6;P.push([X(a)+sin(v*4+t*4+i)*2.5*u*v,Y(b)-f*26*u-v*r])}strand(g,P,2.2*u*(1-f),c,.55*sin(PI*f)*base*pw)}})}
 on(()=>{ring(true);rise(true);
 // drifting matter
 const[kind,n]=s.motes;for(let i=0;i<n;i++){const q=t*(.16+.22*hash(i*1.9))*(kind==='sand'?1.5:1)+hash(i*4.1),f=q%1,sd=i+floor(q)*31,z=.4+hash(sd+2)*.9,a=sin(PI*f)*.9;let x,y,l=0,an=0;
  if(kind==='snow'){x=cx+(hash(sd)-.5)*w*1.35+sin(f*7+i)*12*u;y=cy-h*.75+f*h*1.4;g.globalAlpha=a*base;g.fillStyle='#fff';g.beginPath();g.arc(x,y,z*1.7*u,0,TAU);g.fill();continue}
  if(kind==='sand'){x=cx-w*.75+f*w*1.5;y=cy+(hash(sd)-.5)*h*1.05+sin(f*6+i)*9*u;l=(8+22*hash(sd+1))*u;an=.05*sin(i)}
  else if(kind==='drop'){const b=hash(sd)*TAU+f*2.6;x=cx+cos(b)*w*(.48+.17*z);y=cy+(hash(sd+3)-.5)*h*.85+sin(b)*h*.16-sin(PI*f)*22*u*z;l=(2+7*hash(sd+1)**2)*u;an=b+PI/2}
  else{x=cx+(hash(sd)-.5)*w*.95+sin(f*6+i*2)*13*u;y=cy+h*.3-f*h*(.7+.6*z);l=(kind==='star'?2:3+9*hash(sd+1)**2)*u;an=-PI/2+sin(f*9+i)*.5}
  const C=cos(an),S=sin(an),wd=(kind==='sand'?.55:1.1)*z*u;if(kind==='star'){a>0&&strand(g,[[x-6*z*u,y],[x-2*u,y],[x+2*u,y],[x+6*z*u,y]],1.3*u,PALE,a*(.4+.6*sin(t*6+i)**2)*base);strand(g,[[x,y-6*z*u],[x,y-2*u],[x,y+2*u],[x,y+6*z*u]],1.3*u,c,a*base);continue}
  const P=[[x-C*l,y-S*l],[x-C*l*.3,y-S*l*.3],[x+C*l*.4,y+S*l*.4],[x+C*l,y+S*l]];strand(g,P,wd*4.5,c,a*.3*base*pw);strand(g,P,wd*1.6,i%3?c:PALE,a*base*pw)}});
 g.restore()}
