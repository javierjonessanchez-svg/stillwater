// THE ITEM BREAKS OUT: something inside is alive. It forces the chest, bursts straight up, hangs, ignites, settles.
import{put,half}from'../assets.js';
export const duration=5,chest='puzzle';
export const beats={jolt1:.16,jolt2:.46,jolt3:.74,lock:.96,hush:1.46,burst:1.64,rise:2,hang:2.8,ignite:3.24,flare:3.74,settle:4.02,still:4.7};
const B=beats,{sin,cos,PI,floor,exp,abs,min,max,hypot,pow,round}=Math,TAU=PI*2;
const h=n=>{const s=sin(n*127.1+31.7)*43758.5453;return s-floor(s)},cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,f)=>a+(b-a)*f,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=x=>1-pow(1-cl(x),3),fr=x=>x-floor(x);
const D=(t,n=12)=>floor(t*n+1e-4); // number of the drawing being shown
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),tint=(a,b,f)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>round(mix(v,b[i],f)).toString(16).padStart(2,'0')).join('')};
/* ---------- pictures worked out once per chest and item (the same every time) ---------- */
const kept=new WeakMap,cv=(w,H)=>{if(typeof OffscreenCanvas!='undefined')return new OffscreenCanvas(w,H);const c=document.createElement('canvas');c.width=w;c.height=H;return c};
function kit(A){let k=kept.get(A);if(k)return k;
 const c=A.chest.main,i=A.item.main,P=A.PALE,pal=(m,d)=>({main:m,deep:d,dark:tint(d,A.INK,.55),hot:tint(m,P,.45),core:tint(m,P,.86)});
 k={c:pal(c,A.chest.deep),i:pal(i,A.item.deep),sky:['#0a0d1b','#131a33','#26305a']};
 const over=(im,f)=>{const o=cv(im.width,im.height),q=o.getContext('2d');q.drawImage(im,0,0);f(q,im.width,im.height);q.globalCompositeOperation='destination-in';q.drawImage(im,0,0);return o};
 k.sleep=over(A.im.item,(q,w,H)=>{q.globalCompositeOperation='saturation';q.fillStyle='rgba(120,120,130,.72)';q.fillRect(0,0,w,H*.66);q.globalCompositeOperation='multiply';q.fillStyle='#5d6796';q.fillRect(0,0,w,H*.66);q.fillStyle='#c4bed0';q.fillRect(0,H*.66,w,H)});
 k.light=over(A.im.closed,(q,w,H)=>{const l=q.createLinearGradient(0,0,0,H);l.addColorStop(0,k.c.dark);l.addColorStop(.5,k.c.deep);l.addColorStop(1,k.c.dark);q.fillStyle=l;q.fillRect(0,0,w,H);[[k.c.main,240,3],[k.c.hot,240,1.8],[k.c.core,170,1.1]].forEach(([c,n,t],z)=>{q.fillStyle=c;q.beginPath();for(let j=0;j<n;j++){const u=j*3.3+z*7,x=h(u)*w,y=h(u*2)*H*1.1,L=30+100*h(u*3),d=(x/w-.5)*50;hair(q,x,y,x+d+(h(u*5)-.5)*16,y-L,t*(.4+h(u*4)),x+(h(u*6)-.5)*18,y-L/2)}q.fill()})});
 k.shade=over(A.im.closed,(q,w,H)=>{q.fillStyle=A.INK;q.fillRect(0,0,w,H)});
 k.rim=over(A.im.item,(q,w,H)=>{q.fillStyle=i;q.fillRect(0,0,w,H)});k.cool=over(A.im.item,(q,w,H)=>{q.fillStyle=k.c.hot;q.fillRect(0,0,w,H)});
 const glow=m=>{const o=cv(128,128),q=o.getContext('2d'),l=q.createRadialGradient(64,64,0,64,64,64),[r,g,b]=rgb(m);for(const[s,a]of[[0,.85],[.18,.5],[.42,.2],[.7,.055],[1,0]])l.addColorStop(s,`rgba(${r},${g},${b},${a})`);q.fillStyle=l;q.fillRect(0,0,128,128);return o};
 k.gc=glow(c);k.gi=glow(i);
 k.cloud=[1,2,3].map(s=>bank(s,k.sky));kept.set(A,k);return k}
// A bank of night cloud: many small puffs, each modelled with fine torn strokes on its lit side
function bank(s,sky){const w=560,H=210,o=cv(w,H),g=o.getContext('2d');
 for(let k=0;k<74;k++){const f=k/74,x=40+h(k*1.7+s)*(w-80),e=1-abs(x/w-.5)*1.5,r=(13+30*h(k*2.9+s))*(.5+.6*e),y=mix(H-32-104*max(.1,e)*(.6+.4*h(k+s*3)),H-26,f),b=tint(sky[2],sky[1],f*.75+.2*h(k));
  g.fillStyle=b;g.beginPath();for(let j=0;j<=22;j++){const a=j/22*TAU,q=r*(.86+.2*h(j%22+k*7.1+s)+.07*sin(a*5+k));g[j?'lineTo':'moveTo'](x+cos(a)*q*1.3,y+sin(a)*q*.8)}g.fill();
  for(const[col,a,n,d]of[['#4d5b93',.5,9,1],['#8fa0cf',.34,5,1.04]]){g.fillStyle=col;g.globalAlpha=a*(1-f*.6);g.beginPath();for(let j=0;j<n;j++){const a0=-PI*(.18+.66*h(j*3.1+k+n)),l=.16+.4*h(j+k*2.2),q=r*(d-.34*h(j*5.3+k)**1.6);hair(g,x+cos(a0)*q*1.3,y+sin(a0)*q*.8,x+cos(a0+l)*q*1.3,y+sin(a0+l)*q*.8,.5+1.5*h(j*1.9+k),x+cos(a0+l/2)*q*1.4,y+sin(a0+l/2)*q*.87)}g.fill();g.globalAlpha=1}}
 g.globalCompositeOperation='destination-out';const l=g.createLinearGradient(0,H-70,0,H);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,'#000');g.fillStyle=l;g.fillRect(0,H-70,w,70);return o}
/* ---------- marks ---------- */
// one hair: thin, tapered at both ends, fattest a third of the way along. Added to the current path
function hair(g,x,y,X,Y,w,cx=(x+X)/2,cy=(y+Y)/2){const L=hypot(X-x,Y-y)||1,nx=-(Y-y)/L*w,ny=(X-x)/L*w;g.moveTo(x,y);g.quadraticCurveTo(cx+nx,cy+ny,X,Y);g.quadraticCurveTo(cx-nx,cy-ny,x,y)}
const ink=(g,c,a=1,f)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();f();g.fill();g.globalAlpha=1};
const add=(g,f)=>{g.save();g.globalCompositeOperation='lighter';f();g.restore()};
const orb=(g,s,x,y,rx,ry=rx,a=1)=>{if(a<=0)return;g.globalAlpha=min(1,a);g.drawImage(s,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1};
// torn brush strokes thrown out from a point: bundles of dry hairs with split, ragged ends. gap(angle) says how near they may start
function rush(g,{x,y,n,seed,far=820,w=1,gap,skip}){for(let k=0;k<n;k++){const a=h(k*3.7+seed)*TAU;if(skip&&skip(a))continue;const r0=gap(a)*(1+.5*h(k*2.3+seed)**2),big=h(k*5.9+seed)>.72,m=big?11:4,wd=big?.055:.016;
  for(let j=0;j<m;j++){const q=k*31+j+seed,b=a+(h(q)-.5)*wd,s=r0*(1+.35*h(q*1.3)),e=s+(far-s)*(.25+.75*h(q*2.1))*(big?1:.7),W=(big?1+4*h(q*3.3)**2:.5+1.3*h(q*1.7))*w,C=cos(b),S=sin(b),c=s+(e-s)*.7;if(skip&&skip(b))continue;hair(g,x+C*s,y+S*s,x+C*e,y+S*e,W,x+C*c,y+S*c)}}}
// a tongue of flame: slim S that leaves the edge, swings out and is pulled upright, sharp at the end
function curl(g,x,y,l,w,lean,hook){const X=x+lean*l,Y=y-l,b=hook*l*.3;g.moveTo(x-w*.4,y+w*2.4);g.bezierCurveTo(x-w+b,y-l*.22,X-w*1.1+b,Y+l*.42,X,Y);g.bezierCurveTo(X+w*.5+b*.9,Y+l*.46,x+w*1.3+b*.8,y-l*.2,x+w*.4,y+w*2.4);g.closePath()}
// a long thin wisp swimming upward
function wisp(g,x,y,l,w,ph,sway){const n=9,P=[];for(let k=0;k<=n;k++){const f=k/n;P.push([x+sin(f*4.6-ph)*sway*(.25+f),y-l*f,w*sin(PI*pow(f,.7))*(.6+.4*sin(f*17+ph*2))])}P.forEach((p,k)=>g[k?'lineTo':'moveTo'](p[0]-p[2],p[1]));for(let k=n;k>=0;k--)g.lineTo(P[k][0]+P[k][2],P[k][1]);g.closePath()}
const embers=(g,t,{x,y,w,H,n,c,seed=1,up=60,s=1})=>ink(g,c,.9,()=>{for(let k=0;k<n;k++){const q=k*7.3+seed,p=fr(t*(.3+.5*h(q))*up/60+h(q*1.7)),X=x+(h(q*2.3)-.5)*w+sin(t*2.4+q)*9*p,Y=y-p*H,r=(.5+1.3*h(q*3.1))*sin(p*PI)*s,d=sin(t*3+q)*1.4;hair(g,X,Y,X+d*r,Y-r*(3.5+3*h(q)),r*.9)}});
/* ---------- the chest, cut into its own faces so it can be forced apart ---------- */
// o: x,y,w,r,sx,sy place it by the gem. gaps[k]: how far face k has slid. lid: lift. dial: turn of the lock. heat: light inside
function forced(g,t,A,K,o){const{im,chest:C}=A,I=im.closed,w=o.w,H=w*I.height/I.width,[u,v]=C.gem,X=f=>(f-u)*w,Y=f=>(f-v)*H,L=C.lid,n=L.length-1,heat=o.heat??0,sq=w/330,lift=(o.lid||0)*sq,R=w*.09,d=D(t);
 g.save();g.translate(o.x,o.y);g.rotate(o.r||0);g.scale(o.sx||1,o.sy||1);
 if(heat>0){g.globalAlpha=min(1,heat*1.6);g.save();g.translate(X(.5),Y(.5));g.scale(.955,.95);g.drawImage(K.light,-w/2,-H/2,w,H);g.restore();g.globalAlpha=1;
  // threads of light always climbing inside; only the gaps show them
  const T=D(t,24)/24,top=Y(max(...L.map(l=>l[1])))+R*.4;for(const[c,a,wd,z]of[[K.c.main,.9,3.4,0],[K.c.hot,.95,1.7,1],[K.c.core,1,1,2]])ink(g,c,a*min(1,heat*1.6),()=>{for(let k=0;k<84;k++){const q=k*3.9+z*17,x=X(L[0][0]+.03+h(q)*(L[n][0]-L[0][0]-.06)),p=fr(T*(1.4+1.6*h(q*2))+h(q*3)),low=h(q*4)>.55,y=low?mix(Y(C.foot-.08),top,p):top-p*(lift+R*.7),l=(low?.9:.45)*R*(.6+h(q*5));hair(g,x,y+l*.5,x+(h(q*6)-.5)*R*.3,y-l*.5,wd*sq**.7*(.4+h(q*7)))}})}
 for(let k=0;k<n;k++){const a=L[k],b=L[k+1],G=(o.gaps[k]||0)*sq,m=(a[0]+b[0])/2-.5,dx=cl(m*3,-1,1)*G,dy=G*.35;g.save();g.translate(dx,dy);g.beginPath();g.moveTo(X(k?a[0]:-.2),Y(a[1]));g.lineTo(X(a[0]),Y(a[1]));g.lineTo(X(b[0]),Y(b[1]));g.lineTo(X(k==n-1?1.2:b[0]),Y(b[1]));g.lineTo(X(k==n-1?1.2:b[0]),Y(1.2));g.lineTo(X(k?a[0]:-.2),Y(1.2));g.closePath();g.clip();g.drawImage(I,X(0),Y(0),w,H);g.restore()}
 g.save();g.translate(0,-lift);g.rotate((o.tip||0));half(g,I,L,'lid',{x:0,y:0,w,p:C.gem});g.restore();
 if(o.dial||o.pop){const s=1+(o.pop||0)*.1;if(heat>0){add(g,()=>orb(g,K.gc,0,0,R*2.1,R*2.1,heat));for(const[c,a,q0]of[[K.c.main,.9,.13],[K.c.core,.95,.055]])ink(g,c,a*min(1,heat*1.5),()=>{for(let j=0;j<34;j++){const u=j*2.7+d*5.3+q0*90,a0=h(u)*TAU+(o.dial||0),l=.12+.4*h(u*2),q=R*s*(.985+q0*h(u*3)),w1=R*q0*(.15+.55*h(u*4)),am=a0+l/2;hair(g,cos(a0)*q,sin(a0)*q,cos(a0+l)*q,sin(a0+l)*q,w1,cos(am)*q*1.03/cos(l/2),sin(am)*q*1.03/cos(l/2))}})}
  g.save();g.beginPath();g.arc(0,0,R*s,0,TAU);g.clip();g.rotate(o.dial||0);g.scale(s,s);g.drawImage(I,X(0),Y(0),w,H);g.restore()}
 // light forced out through the seams: halo first, then white-hot threads
 if(heat>0){const S=[];for(let k=0;k<n;k++)for(let j=0;j<12;j++){const f=(j+h(j+k*9+d))/12;S.push([X(mix(L[k][0],L[k+1][0],f)),Y(mix(L[k][1],L[k+1][1],f))-lift*.5,-PI/2+(mix(L[k][0],L[k+1][0],f)-.5)*2.2,.6+(lift>2?.7:0)])}
  for(let k=1;k<n;k++)for(let j=0;j<7;j++)S.push([X(L[k][0]),Y(mix(L[k][1],C.foot,(j+h(j+k*5+d))/7)),L[k][0]<.5?PI-.1:.1,o.gaps[k]||o.gaps[k-1]?.8:.2]);
  if(o.pop)for(let j=0;j<16;j++){const a=(j+h(j+d))/16*TAU;S.push([cos(a)*R,sin(a)*R,a,1])}
  add(g,()=>{for(const[c,a,wd,ln]of[[K.c.main,.13,8,60],[K.c.main,.6,1.9,46],[K.c.core,.9,.8,30]])ink(g,c,a*min(1,heat*1.3),()=>S.forEach(([x,y,an,p],j)=>{const l=ln*sq*p*heat*(.35+1.1*h(j*3.3+d*1.7)),b=an+(h(j*1.9+d)-.5)*.5;hair(g,x-cos(b)*l*.12,y-sin(b)*l*.12,x+cos(b)*l,y+sin(b)*l,wd*sq*.7)}))})}
 g.restore()}
/* ---------- the item, always burning somewhere ---------- */
// flames in the item's own space (grip to tip is up). to: how much of the blade burns, 0 hilt to 1 tip
function fire(g,t,A,K,{w,to=1,n=54,front=false,size=1,seed=0}){const H=w*A.im.item.height/A.im.item.width,p=A.item,base=(p.grip[1]-.15-.5)*H,top=(p.tip[1]+.02-.5)*H,T=D(t,24)/24,wd=f=>w*.2*(1-pow(f,3)*.9);
 for(const[c,a,s,z]of front?[[K.i.hot,.7,.5,3],[K.i.core,.9,.3,5]]:[[K.i.deep,.7,1.12,0],[K.i.main,.95,.95,1],[K.i.hot,.9,.62,2]])ink(g,c,a,()=>{for(let k=0;k<n;k++){const q=k*4.7+z*13+seed,ph=fr(T*(.9+.8*h(q))+h(q*1.9)),f=h(q*2.7)*.84+ph*.16;if(f>to)continue;const sd=k%2?1:-1,e=sin(PI*pow(ph,.55)),l=w*(.14+.62*h(q*3.7)**1.6)*s*size*e*(1-f*.25),x=sd*wd(f)*(front?h(q*5)*.8:.7+.3*ph),lean=sd*(front?.05:.02+.34*h(q*1.1)**2)+.12*sin(T*6+f*9),hk=sd*(.5+.6*h(q))*(.4+.6*sin(T*8+q));curl(g,x,mix(base,top,f),l,(l*.07+.5)*(front?.5:1),lean,hk);
  if(h(q*8)>.7&&ph>.45&&!front){const u=(ph-.45)*l*1.6;curl(g,x+lean*l*1.2+sd*u*.2,mix(base,top,f)-l-u,l*.22*(1-ph)*2,l*.03+.3,lean,hk)}}})}
function item(g,t,A,K,{x,y,w,r=0,lit=1,flames=1,glow=1,p=[.5,.5],size=1}){const H=w*A.im.item.height/A.im.item.width,q=A.item,base=(q.grip[1]-.1)*H,yy=mix(base,-H*.03,lit);
 g.save();g.translate(x,y);g.rotate(r);g.translate((.5-p[0])*w,(.5-p[1])*H);
 if(lit>0&&glow)add(g,()=>{const c=(mix(base,yy,.5))-H/2,l=(base-yy)/2;orb(g,K.gi,0,c,w*1.55,l*1.35+w*.3,.5*glow);orb(g,K.gi,0,c,w*.7,l*1.15+w*.1,.45*glow)});
 if(lit>0&&flames)fire(g,t,A,K,{w,to:lit,size:size*flames});
 if(lit<1)g.drawImage(K.sleep,-w/2,-H/2,w,H);
 if(lit>0){g.save();if(lit<1){g.beginPath();g.moveTo(-w,H);const d=D(t,24);for(let k=0;k<=44;k++)g.lineTo(-w*.6+w*1.2*k/44,yy-H/2+((k%2?h(k+d*1.7):-h(k*1.3+d))-.3)*w*.15*h(floor(k/4)+d)-w*.12*sin(k/44*PI));g.lineTo(w,H);g.closePath();g.clip()}g.drawImage(A.im.item,-w/2,-H/2,w,H);g.restore()}
 if(lit>0&&flames)add(g,()=>{g.globalAlpha=.6;fire(g,t,A,K,{w,to:lit,front:true,n:16,size:size*flames})});
 g.restore();return H}
// the item rushing at us tip first: drawn in thin bands, small at the hilt, enormous at the tip
function loom(g,im,x0,y0,w0,x1,y1,w1){const n=70,E=f=>pow(f,1.45);for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,ya=mix(y0,y1,E(a)),yb=mix(y0,y1,E(b)),w=mix(w0,w1,E((a+b)/2)),x=mix(x0,x1,E((a+b)/2));g.drawImage(im,0,im.height*(1-b),im.width,im.height/n,x-w/2,yb-.4,w,ya-yb+.8)}}
/* ---------- places ---------- */
function fill(g,...s){const l=g.createLinearGradient(0,0,0,700);s.forEach((c,k)=>l.addColorStop(k/(s.length-1),c));g.fillStyle=l;g.fillRect(-60,-60,513,820)}
function room(g,t,A,K,{x,y,w,heat}){fill(g,'#070812','#10142a','#0b0c18');const foot=y+(A.chest.foot-A.chest.gem[1])*w*A.im.closed.height/A.im.closed.width;
 add(g,()=>{orb(g,K.gc,x,y-20,w*1.05,w*.95,.2+.4*heat);orb(g,K.gc,x,foot,w*.95,w*.2,.25+.55*heat)});
 // fine strokes of light lying on the floor
 ink(g,K.c.main,.12+.36*heat,()=>{for(let k=0;k<46;k++){const a=(h(k*2.1)-.5)*2,yy=foot+4+h(k*3.7)**1.5*110,l=(16+60*h(k))*(1+(yy-foot)/90),X=x+a*w*(.62+(yy-foot)/170)+sin(t*2+k)*3;hair(g,X-l,yy,X+l,yy,.35+.8*h(k*1.3)*heat+.2)}});
 orb(g,K.shadow||(K.shadow=(()=>{const o=cv(64,64),q=o.getContext('2d'),l=q.createRadialGradient(32,32,4,32,32,32);l.addColorStop(0,'rgba(3,3,8,.95)');l.addColorStop(.6,'rgba(3,3,8,.6)');l.addColorStop(1,'rgba(3,3,8,0)');q.fillStyle=l;q.fillRect(0,0,64,64);return o})()),x,foot-4,w*.62,w*.09)}
function skin(g,t,A,K,{x,y,w,heat}){const C=A.chest,H=w*A.im.closed.height/A.im.closed.width,L=C.lid,a=L[0],b=L[L.length-1],T=D(t,24)/24,X=f=>x+(f-C.gem[0])*w,Y=f=>y+(f-C.gem[1])*H;
 for(const[c,al,s,z]of[[K.c.deep,.5,1.5,0],[K.c.main,.6,.9,1],[K.c.hot,.75,.4,2]])ink(g,c,al*min(1,.35+heat),()=>{for(let k=0;k<44;k++){const q=k*3.7+z*19,p=fr(T*(.8+.7*h(q))+h(q*2)),e=sin(PI*p),u=h(q*3),sd=k%2?1:-1;let fx,fy;if(k%4<2){fx=sd<0?a[0]+.015:b[0]-.015;fy=mix(C.foot-.2,(sd<0?a:b)[1],u)-p*.1}else{fx=mix(a[0],b[0],u);fy=mix(a[1],b[1],u)-.12*sin(u*PI)-p*.05+.03}const l=w*(.05+.13*h(q*4)**1.5)*s*e*(.7+heat);curl(g,X(fx),Y(fy),l,l*.07+.4,(fx-.5)*.5+.12*sin(T*6+q),(fx>.5?1:-1)*(.5+.5*sin(T*7+q)))}})}
function aura(g,t,K,{x,y,w,n=16,heat,seed=0}){add(g,()=>{for(const[c,a,s,z]of[[K.c.main,.1,9,0],[K.c.main,.4,2.2,1],[K.c.core,.6,.8,2]])ink(g,c,a*(.35+heat),()=>{for(let k=0;k<n;k++){const q=k*5.1+seed,p=fr(t*(.35+.35*h(q))+h(q*2.2)),X=x+(h(q*1.4)-.5)*w,l=w*(.2+.4*h(q*3))*sin(p*PI);wisp(g,X,y-p*w*.32+w*.12*abs(X-x)/w,l,s*w/330*(.5+h(q)),t*5+q,w*.035)}})})}
/* ---------- shots ---------- */
// where the gem goes so the whole chest sits centred on x,y
const seat=(A,x,y,w)=>[x+(A.chest.gem[0]-.5)*w,y+(A.chest.gem[1]-.55)*w*A.im.closed.height/A.im.closed.width];
const kick=(t,a,k=9)=>t<a?0:exp(-(t-a)*k)*cos((t-a)*38);
const hit=(t,a,k=9)=>t<a?0:exp(-(t-a)*k);
function wake(g,t,A,K){const j=[B.jolt1,B.jolt2,B.jolt3],J=j.reduce((s,a,k)=>s+kick(t,a)*(.6+.3*k),0),Q=j.reduce((s,a,k)=>s+hit(t,a,7)*(.5+.25*k),0),n=A.chest.lid.length-1,heat=.1+.16*sm(.1,.3,t)+.2*sm(.45,.6,t)+.2*sm(.7,.85,t)+.25*Q,z=1+.1*t,w=322,[x0,y]=seat(A,196,384,w),x=x0+J*5,top=384-.42*w*A.im.closed.height/A.im.closed.width;
 g.save();g.translate(196,400);g.scale(z,z);g.rotate(-.035+.02*t);g.translate(-196,-400);
 const up=max(0,J)*16;room(g,t,A,K,{x:196,y,w,heat});skin(g,t,A,K,{x,y:y-up,w,heat});aura(g,t,K,{x:196,y:top+34-up,w:w*.86,heat});
 forced(g,t,A,K,{x,y:y-up,w,r:J*.045,sx:1+.045*Q-.02*J,sy:1-.02*Q+.05*max(0,J),gaps:Array.from({length:n},(_,k)=>10*out((t-j[(k+1)%2])/.12)*(1+.4*Q)),lid:9*out((t-B.jolt3)/.1)+9*max(0,J),tip:-.02*out((t-B.jolt3)/.1)+.02*J,heat});
 // grit shaken loose at each jolt
 ink(g,K.c.hot,.9,()=>j.forEach((a,m)=>{const e=t-a;if(e<0||e>.5)return;for(let k=0;k<26;k++){const q=k*3.3+m*50,b=-PI*h(q),v=(120+260*h(q*2))*(1-exp(-e*5))/5*3,X=x+(h(q*4)-.5)*w*.8+cos(b)*v*.6,Y=y+20+sin(b)*v+380*e*e;hair(g,X,Y,X-cos(b)*7,Y-sin(b)*7+e*20,1.1*(1-e*2))}}));
 embers(g,t,{x:196,y:560,w:360,H:420,n:26,c:K.c.main,s:.9});g.restore()}
function lock(g,t,A,K){const e=t-B.lock,q=[.02,.17,.32],T=q.reduce((s,a)=>s+(e<a?0:1-exp(-(e-a)*26)*cos((e-a)*30)),0),Q=q.reduce((s,a)=>s+hit(e,a,11),0),J=q.reduce((s,a)=>s+kick(e,a,11),0),heat=.55+.35*Q+.5*e,n=A.chest.lid.length-1;
 fill(g,'#070812','#0b0d1b');const w=mix(760,900,e/.5);g.save();g.translate(196+J*5,340+J*7);g.rotate(.09-.05*e);
 forced(g,t,A,K,{x:0,y:0,w,gaps:Array.from({length:n},(_,k)=>6+7*T/3),lid:8+5*T,dial:T*PI/4,pop:.4+T*.4+Q*.5,heat});
 add(g,()=>{orb(g,K.gc,0,0,260+60*Q,260+60*Q,.35+.25*Q)});aura(g,t,K,{x:0,y:-20,w:520,n:9,heat:heat*.8,seed:9});g.restore();
 // sharp grit racing past the lens
 ink(g,K.c.hot,.8,()=>{for(let k=0;k<30;k++){const p=fr(e*(1.3+h(k))+h(k*2.2)),a=h(k*3.1)*TAU,r=80+p*420;hair(g,196+cos(a)*r,340+sin(a)*r,196+cos(a)*(r+10+30*p),340+sin(a)*(r+10+30*p),.4+1.3*p)}});}
function hush(g,t,A,K){const e=(t-B.hush)/(B.burst-B.hush),w=mix(262,250,e),[x,y]=seat(A,196,492,w);room(g,t,A,K,{x:196,y,w,heat:.05+.2*(1-e)});skin(g,t,A,K,{x,y,w,heat:.3*(1-e)});
 // everything is pulled into the box: threads run inward
 add(g,()=>ink(g,K.c.main,.6,()=>{for(let k=0;k<90;k++){const a=-PI*h(k*1.3),p=fr(h(k*2.7)+e*.9),r=mix(330,50,p*p),l=(14+40*h(k))*(.4+p);hair(g,196+cos(a)*r,480+sin(a)*r,196+cos(a)*(r+l),480+sin(a)*(r+l),.3+.9*p)}}));
 forced(g,t,A,K,{x,y:y+e*4,w,sx:1+.05*e,sy:1-.09*e,gaps:[3,3,3,3].map(v=>v*(1-e*.7)),lid:5*(1-e),heat:.4,dial:0});aura(g,t,K,{x:196,y:430,w:190,n:6,heat:.2*(1-e)})}
function burst(g,t,A,K){const e=t-B.burst,d=D(e),neg=d>=1,C=A.chest,j=[0,7,-5,3,-2][d]||0,z=1+.05*e;fill(g,...(neg?[A.INK,A.INK]:[K.c.deep,tint(K.c.deep,K.c.main,.25)]));
 g.save();g.translate(196,350);g.scale(z+(d==0?.0:.05),z+(d==0?0:.05));g.rotate(j*.003);g.translate(-196+j,-350-j*.8);
 const x=200,y=588,tx=188,wT=d?330:290,skip=a=>{const q=((a+PI/2+PI)%TAU+TAU)%TAU-PI;return abs(q)<.17||(sin(a)>.1&&h(a*91)>.35)};
 const o=s=>({x,y,n:s,seed:d*17+3,gap:()=>70,skip});
 if(neg){ink(g,K.c.main,.95,()=>rush(g,{...o(150),w:1.6}));ink(g,A.PALE,1,()=>rush(g,{...o(120),seed:d*17+40,w:.9}))}else{ink(g,A.INK,1,()=>rush(g,{...o(230),w:1.7}));ink(g,K.c.hot,.8,()=>rush(g,{...o(34),seed:99,w:.6}))}
 // dark breath round the blade keeps it clean
 ink(g,neg?A.INK:tint(K.c.deep,K.c.main,.25),1,()=>{for(let s=-1;s<=1;s+=2)for(let k=0;k<26;k++){const f=k/26,yy=mix(y-60,-60,f),q=mix(20,wT*.33,f);hair(g,x+s*q*.2,yy+80,x+s*q*(1.05+.35*h(k+d*9)),yy-60,q*.42)}});
 // the lid is thrown clear, the box stays small below
 const w=172,mid=C.lid.reduce((q,l)=>q+l[1],0)/C.lid.length,hh=w*A.im.closed.height/A.im.closed.width;half(g,A.im.closedInk,C.lid,'lid',{x:x+112+e*30,y:y-185-e*110,w:w*.92,p:[.5,mid*.6],r:.26+e*.7});
 half(g,A.im.closedInk,C.lid,'box',{x,y:y+16,w,p:[.5,mid]});
 if(neg)for(const q of[-1.6,1.6])loom(g,K.rim,x+q,y+26+q*.6,46,tx+q*1.4,-14,wT);
 loom(g,A.im.itemInk,x,y+26,46,tx,-14,wT);
 // the near rim of the box in front of the hilt, and light boiling out of it
 const m=(C.lid[1][1]-mid)*hh+y+16;ink(g,neg?A.PALE:A.INK,1,()=>{for(let k=0;k<70;k++){const s=(h(k*1.9+d)-.5)*2,X=x+s*w*.36,l=10+46*h(k*2.3+d)**2;if(abs(s)<.26)continue;hair(g,X,m+5,X+s*l*1.1,m-l,1+2*h(k))}});
 g.restore()}
// torn clouds of energy dragged into streaks by speed
function torrent(g,t,K,{v,c,a,n,w,seed,l=1}){ink(g,c,a,()=>{for(let k=0;k<n;k++){const q=k*9.1+seed,P=(h(q)*1100+v*t)%1100-220,x0=196+(h(q*2.1)-.5)*460;if(abs(x0-196)<70&&h(q*7)>.3)continue;for(let j=0;j<9;j++){const z=q+j*1.7,x=x0+(h(z)-.5)*46*w,y=P+(h(z*2)-.5)*150,L=(60+190*h(z*3))*l;hair(g,x,y,x+(x-196)*.06,y+L,(1+6*h(z*4)**2)*w,x+(x-196)*.02,y+L*.25)}}})}
function rise(g,t,A,K){const e=t-B.rise,T=B.hang-B.rise,f=e/T,d=D(e,24),slow=1-.72*sm(.55,1,f),trav=e*(1-.35*f);fill(g,'#0b1024','#18214a','#2a2f62');
 const sway=sin(e*9)*6*(1-f);g.save();g.translate(196,350);g.rotate(.16*(1-f)-.05);g.translate(-196+sway,-350);
 // the chest drops away beneath, still pouring light up after it
 const far=exp(-e*5.5),cw=190*far+14,cy=mix(790,560,far)-30*far;add(g,()=>{orb(g,K.gc,196,cy+20,300,240,.7*(1-f*.8));orb(g,K.gi,196,320,210,330,.3)});
 torrent(g,trav,K,{v:800,c:K.sky[0],a:.8,n:30,w:1.3,seed:5});torrent(g,trav,K,{v:1100,c:K.c.dark,a:.9,n:44,w:1.25,seed:21});torrent(g,trav,K,{v:1400,c:K.c.deep,a:.85,n:30,w:1.05,seed:44});torrent(g,trav,K,{v:1400,c:K.c.main,a:.75,n:17,w:.7,seed:44});torrent(g,trav,K,{v:1900,c:K.c.core,a:.7,n:9,w:.35,seed:71});torrent(g,trav,K,{v:1250,c:'#4b5fa8',a:.6,n:14,w:.8,seed:63});
 if(e<.4)half(g,A.im.closed,A.chest.lid,'box',{x:196,y:cy,w:cw*1.3,p:A.chest.gem,a:1-sm(.25,.4,e)});
 add(g,()=>{for(const[c,a,s]of[[K.c.main,.12,9],[K.c.main,.55,2],[K.c.core,.7,.8]])ink(g,c,a*(1-f*.7),()=>{for(let k=0;k<20;k++){const q=k*3.1,p=fr(e*2.1+h(q)),X=196+(h(q*2)-.5)*150*(1+p);wisp(g,X,820-p*180,(150+230*h(q*4))*(1-f*.5),s*(.5+h(q)),e*13+q,9)}})});
 // spin: strands of the drawn smear hug the path of blade and pommel, behind the item
 const turn=2*TAU,ang=u=>-.25-turn*pow(1-pow(cl(u),1.35),1.6),r=ang(d/24/T),R=ang((d-2.6)/24/T),w=mix(132,104,out(f)),H=w*A.im.item.height/A.im.item.width,x=196,y=mix(560,296,out(f*2.6))+8*sin(e*30)*(1-f),da=min(2.3,r-R);
 if(da>.05)for(const[c,a,s,z]of[[K.i.deep,.8,1.5,0],[K.i.main,.85,1,1],[K.i.hot,.85,.5,2]])ink(g,c,a*cl(da*1.6),()=>{for(let k=0;k<30;k++){const q=k*2.9+z*31+floor(d/2)*7,tip=h(q)<.8,rad=H*(tip?.07+.42*pow(h(q*1.7),.75):.24+.24*h(q*1.7)),b=r+(tip?0:PI)-PI/2,spread=(tip?1:.45)*da*(.25+.75*h(q*2.3)**1.5);for(let m=0;m<5;m++){const v=q+m*3.1,ra=rad+(h(v)-.5)*15,s0=b-.03-spread*(m?.55*h(v*2):0),s1=s0-spread*(.35+.5*h(v*3)),mm=(s0+s1)/2,rr=ra/cos((s0-s1)/2),out1=1+.05*h(v*5);hair(g,x+cos(s0)*ra,y+sin(s0)*ra,x+cos(s1)*ra*out1,y+sin(s1)*ra*out1,min(spread*ra*.07,s*(m?.5+1.6*h(v*4):4+5*h(v*4))),x+cos(mm+.1*spread)*rr,y+sin(mm+.1*spread)*rr)}}});
 item(g,t,A,K,{x,y,w,r,lit:0});
 // embers still clinging to the sleeping blade
 g.save();g.translate(x,y);g.rotate(r);add(g,()=>{g.globalAlpha=.16+.1*sin(t*31);g.drawImage(A.im.item,-w/2,-H/2,w,H)});g.restore();
g.restore()}
function heights(g,t,A,K,{warm=0,y=520,s=1}){fill(g,'#060919','#111a3d','#2b3568');ink(g,'#aebbe6',.7,()=>{for(let k=0;k<46;k++){const x=h(k*1.3)*393,Y=h(k*2.7)*440,r=(.3+.6*h(k*4))*(.7+.3*sin(t*5+k));hair(g,x-r*1.6,Y,x+r*1.6,Y,r)}});
 for(let k=0;k<7;k++){const f=k/6,W=mix(430,820,f)*s,x=196+(h(k*3.3)-.5)*260+(t-3)*(6+22*f)*(k%2?1:-1),Y=y+f*170*s;g.globalAlpha=1;g.drawImage(K.cloud[k%3],x-W/2,Y-W*.2,W,W*.375);if(k==2)add(g,()=>orb(g,warm?K.gi:K.gc,196,Y+16,270,90,.28+warm*.5))}
 if(warm)add(g,()=>orb(g,K.gi,196,y+40,320,150,warm*.35))}
function hang(g,t,A,K){const e=t-B.hang,f=e/(B.ignite-B.hang);g.save();g.translate(196,350);g.scale(1+.05*f,1+.05*f);g.translate(-196,-350+10*f);heights(g,t,A,K,{y:470});
 const w=104,x=196,y=290-22*out(e*5)+5*f,r=-.25+.33*f;add(g,()=>orb(g,K.gc,x,y,190,260,.5));g.save();g.translate(x,y);g.rotate(r);{const H=w*A.im.item.height/A.im.item.width;g.globalAlpha=.55+.2*sin(t*9);for(const q of[-1.3,1.3])g.drawImage(K.cool,-w/2+q,-H/2-.6,w,H)}g.restore();item(g,t,A,K,{x,y,w,r,lit:0});
 // the last of the climb drifts up past it and lets go
 add(g,()=>ink(g,K.c.main,.6*(1-f*.6),()=>{for(let k=0;k<13;k++){const q=k*3.7;wisp(g,x+(h(q)-.5)*90,480-70*out(e*4)-40*h(q)-f*30,(50+130*h(q*2))*(1-f*.6),.5+1.1*h(q*3),t*4+q,7)}}));
 embers(g,t,{x,y:470,w:200,H:330,n:22,c:K.c.main,s:.9,up:40});
 // first spark at the hilt
 const s=sm(.55,1,f);if(s)add(g,()=>orb(g,K.gi,x+sin(r)*-14,y+cos(r)*14,60*s,60*s,s));g.restore()}
function ignite(g,t,A,K){const e=t-B.ignite,f=cl(e/(B.flare-B.ignite)),p=.03+.97*pow(f,1.5),w=340,H=w*A.im.item.height/A.im.item.width,r=.2;fill(g,'#070a1a','#141c40','#2b2447');
 const c=mix(.62,.12,pow(f,1.35));g.save();g.translate(196+sin(t*70)*2*f,350+cos(t*83)*2*f);g.rotate(r);const Y=(.5-c)*H;
 // torn aura streaming up both sides
 add(g,()=>{for(const[col,a,s]of[[K.i.deep,.35,8],[K.i.main,.5,2.4]])ink(g,col,a*(.25+f),()=>{for(let k=0;k<30;k++){const q=k*4.3+s,sd=k%2?1:-1,ph=fr(t*2.2+h(q));wisp(g,sd*(w*.24+130*h(q*2)**1.5),520-ph*900,170+200*h(q*3),s*(.4+h(q)),t*8+q,12)}})});
 item(g,t,A,K,{x:0,y:Y,w,lit:p,size:.9,glow:.8});
 // the burning front itself
 const base=(A.item.grip[1]-.1)*H,yy=mix(base,-H*.03,p)-H/2+Y;add(g,()=>{orb(g,K.gi,0,yy,190,130,.8);orb(g,K.gi,0,yy+20,80,70,.8)});const d=D(t,24);for(const[col,s]of[[K.i.main,1.25],[K.i.hot,.85],[K.i.core,.5]])ink(g,col,.9,()=>{for(let k=0;k<56;k++){const q=k+d*3.1+s*50,u=(h(q)-.5)*2;curl(g,u*w*.21*(1-.8*p*p*p),yy+30-26*abs(u)+30*h(q*3),(20+110*h(q*2)**1.6*(1-abs(u)*.4))*s,(.7+1.9*h(q*4)**2)*s,u*.3,(h(q*5)-.5)*1.6)}});
 g.restore();embers(g,t*2,{x:196,y:700,w:420,H:700,n:34,c:K.i.hot,up:90,s:1.3})}
function flare(g,t,A,K){const e=t-B.flare,d=D(e),neg=d>=1,j=[0,-6,4,-2][d]||0,w=d?232:216,H=w*A.im.item.height/A.im.item.width,r=-.16;fill(g,...(neg?[A.INK,A.INK]:[tint(K.i.deep,K.i.main,.35),tint(K.i.deep,K.i.main,.6)]));
 g.save();g.translate(196+j,360-j);g.rotate(r);
 // flame drawn in brush: strokes leave the edges of the blade, sweep out and are pulled up. None may cross it
 const lay=(n,s,z,wd)=>{for(let k=0;k<n;k++){const q=k*5.3+d*41+z,sd=k%2?1:-1,f=h(q*1.7),y=mix(H*.66,-H*.5,f),x0=sd*w*(.27-.16*f*f)*(1+.5*h(q*2)),L=(120+380*h(q*3)**1.4)*s,a=mix(.15,1.15,f*.8+.3*h(q*4)),m=h(q*6)>.7?9:3;for(let i=0;i<m;i++){const b=q+i*.7,X=x0+sd*cos(a)*L*(.6+.5*h(b)),Y=y-sin(a)*L*(.6+.5*h(b*2))-40*h(b);hair(g,x0+sd*6*h(b*3),y+(h(b*5)-.5)*30,X,Y,wd*(.4+1.6*h(b*4)**2),x0+sd*cos(a)*L*.55,y-sin(a)*L*.22+(h(b)-.5)*16)}}};
 if(neg){ink(g,K.i.main,.95,()=>lay(150,1.1,0,3.4));ink(g,A.PALE,1,()=>lay(80,.7,9,1.7))}else{ink(g,A.INK,1,()=>lay(190,1.15,0,4));ink(g,K.i.core,.7,()=>lay(24,.8,9,1.2))}
 if(neg)for(const q of[-1.8,1.8])g.drawImage(K.rim,-w/2+q,-H/2+q*.6,w,H);g.drawImage(A.im.itemInk,-w/2,-H/2,w,H);g.restore()}
function settle(g,t,A,K){const e=t-B.settle,q=out(e/.6),b=sin(t*2.6),x=198,y=304+b*2.5*q,w=mix(200,148,q),r=mix(-.16,.2,q)+.008*sin(t*2);g.save();g.translate(196,350);g.scale(1.12-.12*q,1.12-.12*q);g.translate(-196,-350);heights(g,t,A,K,{warm:.75+.1*b+.25*(1-q),y:560});g.restore();
 // aura: thin torn curtains of heat climbing around it
 g.save();g.translate(x,y);g.rotate(r);const H=w*A.im.item.height/A.im.item.width;add(g,()=>{for(const[c,a,s,z]of[[K.i.deep,.3,6.5,0],[K.i.main,.45,2.6,1],[K.i.hot,.6,.8,2]])ink(g,c,a,()=>{for(let k=0;k<20;k++){const u=k*4.9+z*17,sd=k%2?1:-1,p=fr(t*(.55+.4*h(u))+h(u*2)),X=sd*w*(.3+.42*h(u*3));wisp(g,X*(1-p*.25),H*.22-p*H*.62,H*(.16+.26*h(u*4))*sin(p*PI),s*(.4+h(u)),t*5+u,9)}})});g.restore();
 item(g,t,A,K,{x,y,w,r,lit:1,size:1.15+.6*(1-q)});
 embers(g,t,{x:x+20,y:560,w:260,H:540,n:36,c:K.i.hot,s:1.1});embers(g,t,{x:196,y:640,w:420,H:560,n:18,c:K.i.main,s:1.5,seed:60})}
const shots=[[B.settle,settle],[B.flare,flare],[B.ignite,ignite],[B.hang,hang],[B.rise,rise],[B.burst,burst],[B.hush,hush],[B.lock,lock],[-1,wake]];
export function draw(g,t,{W,H,A}){const K=kit(A),s=max(W/393,H/700);t=cl(t,0,duration);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.translate(W/2,H/2);g.scale(s,s);g.translate(-196.5,-350);shots.find(([a])=>t>=a-1e-6)[1](g,t,A,K);g.restore()}
