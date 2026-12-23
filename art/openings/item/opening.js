// THE ITEM BREAKS OUT: something inside is alive. It forces the chest, bursts straight up, hangs, ignites, settles.
import{put,half}from'../assets.js';
export const duration=5,chest='puzzle';
export const beats={jolt1:.16,jolt2:.46,jolt3:.74,lock:.96,hush:1.46,burst:1.64,rise:1.96,hang:2.84,ignite:3.3,flare:3.82,settle:4.16,still:4.7};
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
 k.rim=over(A.im.item,(q,w,H)=>{q.fillStyle=i;q.fillRect(0,0,w,H)});k.cool=over(A.im.item,(q,w,H)=>{q.fillStyle=k.c.hot;q.fillRect(0,0,w,H)});
 const glow=m=>{const o=cv(128,128),q=o.getContext('2d'),l=q.createRadialGradient(64,64,0,64,64,64),[r,g,b]=rgb(m);for(const[s,a]of[[0,.85],[.18,.5],[.42,.2],[.7,.055],[1,0]])l.addColorStop(s,`rgba(${r},${g},${b},${a})`);q.fillStyle=l;q.fillRect(0,0,128,128);return o};
 k.gc=glow(c);k.gi=glow(i);
 k.gm=glow('#9db4f2');k.black=over(A.im.item,(q,w,H)=>{q.fillStyle=A.INK;q.fillRect(0,0,w,H)});k.black2=over(A.im.closed,(q,w,H)=>{q.fillStyle=A.INK;q.fillRect(0,0,w,H)});
 {const o=k.shadow=cv(64,64),q=o.getContext('2d'),l=q.createRadialGradient(32,32,2,32,32,32);l.addColorStop(0,'rgba(3,3,8,.95)');l.addColorStop(.6,'rgba(3,3,8,.6)');l.addColorStop(1,'rgba(3,3,8,0)');q.fillStyle=l;q.fillRect(0,0,64,64)}
 world(k,A);kept.set(A,k);return k}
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
function forced(g,t,A,K,o){const{im,chest:C}=A,I=im.closed,w=o.w,H=w*I.height/I.width,[u,v]=C.gem,X=f=>(f-u)*w,Y=f=>(f-v)*H,L=C.lid,n=L.length-1,heat=o.heat??0,sq=w/330,lift=(o.lid||0)*sq,R=w*.09,Lg=L.findIndex(p=>p[0]>u),seam=Lg<1?9:abs(v-mix(L[Lg-1][1],L[Lg][1],(u-L[Lg-1][0])/(L[Lg][0]-L[Lg-1][0])))*H,free=seam>R*1.25;
 g.save();g.translate(o.x,o.y);g.rotate(o.r||0);g.scale(o.sx||1,o.sy||1);
 if(heat>0){g.globalAlpha=min(1,heat*1.6);g.save();g.translate(X(.5),Y(.5));g.scale(.955,.95);g.drawImage(K.light,-w/2,-H/2,w,H);g.restore();g.globalAlpha=1;
  // threads of light always climbing inside; only the gaps show them
  const T=t,top=Y(max(...L.map(l=>l[1])))+R*.4;for(const[c,a,wd,z]of[[K.c.main,.9,3.4,0],[K.c.hot,.95,1.7,1],[K.c.core,1,1,2]])ink(g,c,a*min(1,heat*1.6),()=>{for(let k=0;k<84;k++){const q=k*3.9+z*17,x=X(L[0][0]+.03+h(q)*(L[n][0]-L[0][0]-.06)),p=fr(T*(1.4+1.6*h(q*2))+h(q*3)),low=h(q*4)>.55,y=low?mix(Y(C.foot-.08),top,p):top-p*(lift+R*.7),l=(low?.9:.45)*R*(.6+h(q*5));hair(g,x,y+l*.5,x+(h(q*6)-.5)*R*.3,y-l*.5,wd*sq**.7*(.4+h(q*7)))}})}
 for(let k=0;k<n;k++){const a=L[k],b=L[k+1],G=(o.gaps[k]||0)*sq,m=(a[0]+b[0])/2-.5,dx=cl(m*3,-1,1)*G,dy=G*.35;g.save();g.translate(dx,dy);g.beginPath();g.moveTo(X(k?a[0]:-.2),Y(a[1]));g.lineTo(X(a[0]),Y(a[1]));g.lineTo(X(b[0]),Y(b[1]));g.lineTo(X(k==n-1?1.2:b[0]),Y(b[1]));g.lineTo(X(k==n-1?1.2:b[0]),Y(1.2));g.lineTo(X(k?a[0]:-.2),Y(1.2));g.closePath();g.clip();g.drawImage(I,X(0),Y(0),w,H);if(im.glow&&heat>0)add(g,()=>{g.globalAlpha=min(1,heat*(.8+.5*sin(t*5+k*2)));g.drawImage(im.glow,X(0),Y(0),w,H);g.drawImage(im.glow,X(0),Y(0),w,H)});g.restore()}
 g.save();g.translate(0,-lift);g.rotate((o.tip||0));half(g,I,L,'lid',{x:0,y:0,w,p:C.gem});g.restore();
 if(free&&(o.dial||o.pop)){const s=1+(o.pop||0)*.1;if(heat>0){add(g,()=>orb(g,K.gc,0,0,R*2.1,R*2.1,heat));for(const[c,a,q0]of[[K.c.main,.9,.13],[K.c.core,.95,.055]])ink(g,c,a*min(1,heat*1.5),()=>{for(let j=0;j<34;j++){const u=j*2.7+q0*90,a0=h(u)*TAU+(o.dial||0)*1.3+t*(.6+1.6*h(u*5)),l=(.12+.4*h(u*2))*(.7+.3*sin(t*7+u)),q=R*s*(.985+q0*h(u*3)),w1=R*q0*(.15+.55*h(u*4)),am=a0+l/2;hair(g,cos(a0)*q,sin(a0)*q,cos(a0+l)*q,sin(a0+l)*q,w1,cos(am)*q*1.03/cos(l/2),sin(am)*q*1.03/cos(l/2))}})}
  g.save();g.beginPath();g.arc(0,0,R*s,0,TAU);g.clip();g.rotate(o.dial||0);g.scale(s,s);g.drawImage(I,X(0),Y(0),w,H);g.restore()}
 // light forced out through the seams: halo first, then white-hot threads
 if(heat>0){const S=[];for(let k=0;k<n;k++)for(let j=0;j<12;j++){const f=(j+h(j+k*9))/12;S.push([X(mix(L[k][0],L[k+1][0],f)),Y(mix(L[k][1],L[k+1][1],f))-lift*.5,-PI/2+(mix(L[k][0],L[k+1][0],f)-.5)*2.2,.6+(lift>2?.7:0)])}
  for(let k=1;k<n;k++)for(let j=0;j<7;j++)S.push([X(L[k][0]),Y(mix(L[k][1],C.foot,(j+h(j+k*5))/7)),L[k][0]<.5?PI-.1:.1,o.gaps[k]||o.gaps[k-1]?.8:.2]);
  if(o.pop&&free)for(let j=0;j<16;j++){const a=(j+h(j))/16*TAU;S.push([cos(a)*R,sin(a)*R,a,1])}
  add(g,()=>{for(const[c,a,wd,ln]of[[K.c.main,.13,8,60],[K.c.main,.6,1.9,46],[K.c.core,.9,.8,30]])ink(g,c,a*min(1,heat*1.3),()=>S.forEach(([x,y,an,p],j)=>{const l=ln*sq*p*heat*(.25+1.1*h(j*3.3))*(.55+.45*sin(t*(5+6*h(j*7))+j*2.4)),b=an+(h(j*1.9)-.5)*.5+.07*sin(t*4+j);hair(g,x-cos(b)*l*.12,y-sin(b)*l*.12,x+cos(b)*l,y+sin(b)*l,wd*sq*.7)}))})}
 g.restore()}
/* ---------- the item, always burning somewhere ---------- */
// flames in the item's own space (grip to tip is up). to: how much of the blade burns, 0 hilt to 1 tip
function fire(g,t,A,K,{w,to=1,n=54,front=false,size=1,seed=0}){const H=w*A.im.item.height/A.im.item.width,p=A.item,base=(p.grip[1]-.15-.5)*H,top=(p.tip[1]+.02-.5)*H,T=t,wd=f=>w*.2*(1-pow(f,3)*.9);
 for(const[c,a,s,z]of front?[[K.i.hot,.7,.5,3],[K.i.core,.9,.3,5]]:[[K.i.deep,.7,1.12,0],[K.i.main,.95,.95,1],[K.i.hot,.9,.62,2]])ink(g,c,a,()=>{for(let k=0;k<n;k++){const q=k*4.7+z*13+seed,ph=fr(T*(.9+.8*h(q))+h(q*1.9)),f=h(q*2.7)*.84+ph*.16;if(f>to)continue;const sd=k%2?1:-1,e=sin(PI*pow(ph,.55)),l=w*(.14+.62*h(q*3.7)**1.6)*s*size*e*(1-f*.25),x=sd*wd(f)*(front?h(q*5)*.8:.7+.3*ph),lean=sd*(front?.05:.02+.34*h(q*1.1)**2)+.12*sin(T*6+f*9),hk=sd*(.5+.6*h(q))*(.4+.6*sin(T*8+q));curl(g,x,mix(base,top,f),l,(l*.07+.5)*(front?.5:1),lean,hk);
  if(h(q*8)>.7&&ph>.45&&!front){const u=(ph-.45)*l*1.6;curl(g,x+lean*l*1.2+sd*u*.2,mix(base,top,f)-l-u,l*.22*(1-ph)*2,l*.03+.3,lean,hk)}}})}
function item(g,t,A,K,{x,y,w,r=0,lit=1,flames=1,glow=1,p=[.5,.5],size=1}){const H=w*A.im.item.height/A.im.item.width,q=A.item,base=(q.grip[1]-.1)*H,yy=mix(base,-H*.03,lit);
 g.save();g.translate(x,y);g.rotate(r);g.translate((.5-p[0])*w,(.5-p[1])*H);
 if(lit>0&&glow)add(g,()=>{const c=(mix(base,yy,.5))-H/2,l=(base-yy)/2;orb(g,K.gi,0,c,w*1.55,l*1.35+w*.3,.5*glow);orb(g,K.gi,0,c,w*.7,l*1.15+w*.1,.45*glow)});
 if(lit>0&&flames)fire(g,t,A,K,{w,to:lit,size:size*flames});
 if(lit<1)g.drawImage(K.sleep,-w/2,-H/2,w,H);
 if(lit>0){g.save();if(lit<1){g.beginPath();g.moveTo(-w,H);for(let k=0;k<=44;k++)g.lineTo(-w*.6+w*1.2*k/44,yy-H/2+(sin(k*1.1+t*31)+sin(k*1.9-t*43)*.7)*w*.016-w*.12*sin(k/44*PI));g.lineTo(w,H);g.closePath();g.clip()}g.drawImage(A.im.item,-w/2,-H/2,w,H);g.restore()}
 if(lit>0&&flames)add(g,()=>{g.globalAlpha=.6;fire(g,t,A,K,{w,to:lit,front:true,n:16,size:size*flames})});
 g.restore();return H}
// the item rushing at us tip first: drawn in thin bands, small at the hilt, enormous at the tip
function loom(g,im,x0,y0,w0,x1,y1,w1,pw){const n=90,E=typeof pw=='function'?pw:f=>pow(f,pw);for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,ya=mix(y0,y1,E(a)),yb=mix(y0,y1,E(b)),w=mix(w0,w1,E((a+b)/2)),x=mix(x0,x1,E((a+b)/2));g.drawImage(im,0,im.height*(1-b),im.width,im.height/n,x-w/2,yb-.4,w,ya-yb+.8)}}
function skin(g,t,A,K,{x,y,w,heat}){const C=A.chest,H=w*A.im.closed.height/A.im.closed.width,L=C.lid,a=L[0],b=L[L.length-1],T=t,X=f=>x+(f-C.gem[0])*w,Y=f=>y+(f-C.gem[1])*H;
 for(const[c,al,s,z]of[[K.c.deep,.5,1.5,0],[K.c.main,.6,.9,1],[K.c.hot,.75,.4,2]])ink(g,c,al*min(1,.35+heat),()=>{for(let k=0;k<44;k++){const q=k*3.7+z*19,p=fr(T*(.8+.7*h(q))+h(q*2)),e=sin(PI*p),u=h(q*3),sd=k%2?1:-1;let fx,fy;if(k%4<2){fx=sd<0?a[0]+.015:b[0]-.015;fy=mix(C.foot-.2,(sd<0?a:b)[1],u)-p*.1}else{fx=mix(a[0],b[0],u);fy=mix(a[1],b[1],u)-.12*sin(u*PI)-p*.05+.03}const l=w*(.05+.13*h(q*4)**1.5)*s*e*(.7+heat);curl(g,X(fx),Y(fy),l,l*.07+.4,(fx-.5)*.5+.12*sin(T*6+q),(fx>.5?1:-1)*(.5+.5*sin(T*7+q)))}})}
function aura(g,t,K,{x,y,w,n=16,heat,seed=0}){add(g,()=>{for(const[c,a,s,z]of[[K.c.main,.1,9,0],[K.c.main,.4,2.2,1],[K.c.core,.6,.8,2]])ink(g,c,a*(.35+heat),()=>{for(let k=0;k<n;k++){const q=k*5.1+seed,p=fr(t*(.35+.35*h(q))+h(q*2.2)),X=x+(h(q*1.4)-.5)*w,l=w*(.2+.4*h(q*3))*sin(p*PI);wisp(g,X,y-p*w*.32+w*.12*abs(X-x)/w,l,s*w/330*(.5+h(q)),t*5+q,w*.035)}})})}
/* ---------- the place: painted once in layers, then moved by the camera ---------- */
const SC=1.5,paint=(x,y,w,H,f)=>{const o=cv(round(w*SC),round(H*SC)),q=o.getContext('2d');q.scale(SC,SC);q.translate(-x,-y);f(q);return{o,x,y,w,H}};
const lay=(g,s,dx=0,dy=0)=>g.drawImage(s.o,s.x+dx,s.y+dy,s.w,s.H);
const poly=(q,c,P,a=1)=>ink(q,c,a,()=>{P.forEach((p,k)=>q[k?'lineTo':'moveTo'](p[0],p[1]));q.closePath()});
// one worn stone: uneven outline, cool light on its upper edges, dry hatching, pits and now and then a crack
function stone(q,x,y,w,H,base,s,lt=1){const j=k=>(h(s*7.7+k)-.5)*4,c=[[x+2+j(1),y+1+j(2)],[x+w*.5,y+1+j(9)],[x+w-1+j(3),y+2+j(4)],[x+w-2+j(5),y+H-2+j(6)],[x+w*.4,y+H-1+j(10)],[x+1+j(7),y+H-2+j(8)]];poly(q,'#080a15',[[x-1,y-1],[x+w+1,y-1],[x+w+1,y+H+1],[x-1,y+H+1]]);poly(q,tint(base,'#0a0c18',.3*h(s*3.1)),c);
 const l=q.createLinearGradient(x,y,x+w*.3,y+H);l.addColorStop(0,'rgba(150,170,225,'+.16*lt+')');l.addColorStop(.5,'rgba(90,100,150,0)');l.addColorStop(1,'rgba(4,5,14,.5)');q.fillStyle=l;q.beginPath();c.forEach((p,k)=>q[k?'lineTo':'moveTo'](p[0],p[1]));q.fill();
 const n=round(w*H/170)+4;ink(q,'#9fb0dd',.17*lt,()=>{for(let k=0;k<n;k++){const u=s+k*1.9,X=x+3+h(u)*(w-10),Y=y+3+h(u*2.3)**1.7*(H-8),L=3+h(u*3)*w*.2;hair(q,X,Y,min(x+w-3,X+L),Y+(h(u*4)-.5)*3,.3+.8*h(u*5))}});
 ink(q,'#03040c',.4,()=>{for(let k=0;k<n;k++){const u=s+k*2.7+50,X=x+3+h(u)*(w-10),Y=y+4+pow(h(u*2.3),.6)*(H-8),L=3+h(u*3)*w*.22;hair(q,X,Y,min(x+w-2,X+L),Y+(h(u*4)-.5)*4,.4+1*h(u*5))}});
 ink(q,'#c2d0f5',.34*lt,()=>{hair(q,c[0][0]+1,c[0][1]+1,c[2][0]-w*.2*h(s),c[2][1]+1,.8);hair(q,c[0][0]+1,c[0][1]+1,c[5][0]+1,c[5][1]-H*.4,.7)});
 if(h(s*9.3)>.72)ink(q,'#04050d',.8,()=>{let X=x+w*(.25+.5*h(s*4)),Y=y+1;for(let k=0;k<4;k++){const X2=X+(h(s*5+k)-.5)*12,Y2=Y+H*.22;hair(q,X,Y,X2,Y2+2,1.3-k*.25);X=X2;Y=Y2}})}
function jar(q,x,y,w,H,c,s){const P=[],pr=v=>w*(v<.1?.24:v<.18?.17:.5*pow(sin(PI*cl((v-.1)/.98)),.62)*(.8+.25*(1-v)));for(let k=0;k<=14;k++)P.push([x-pr(k/14),y-H+H*k/14]);for(let k=14;k>=0;k--)P.push([x+pr(k/14),y-H+H*k/14]);poly(q,c,P);const l=q.createLinearGradient(x-w/2,0,x+w/2,0);l.addColorStop(0,'rgba(5,6,16,.7)');l.addColorStop(.62,'rgba(150,170,225,.22)');l.addColorStop(1,'rgba(5,6,16,.5)');q.fillStyle=l;q.beginPath();P.forEach((p,k)=>q[k?'lineTo':'moveTo'](p[0],p[1]));q.fill();ink(q,'#b9c7ee',.4,()=>{for(let k=0;k<9;k++){const v=.2+.7*h(s+k),r=pr(v);hair(q,x+r*.1,y-H+H*v,x+r*.85,y-H+H*v-1,.5)}hair(q,x-w*.22,y-H+1,x+w*.22,y-H+1,.8)})}
function room(A,K){const W1='#343a59',W2='#262a45',arch=(cx,r,sp,x)=>sp-Math.sqrt(max(0,r*r-(x-cx)*(x-cx)))*1.12;
 return paint(-110,-370,620,1210,q=>{q.fillStyle='#0b0d1a';q.fillRect(-110,-370,620,1210);let s=1;
  for(let y=-150;y<480;){const H=36+16*h(y);for(let x=-130+60*h(y*3);x<520;){const w=48+58*h(x*1.3+y);stone(q,x,y,w,H,tint(W1,W2,cl((y+150)/620+.2*h(s))),s++,.55+.6*cl(1-hypot(x-330,y-60)/430));x+=w}y+=H}
  // the niche behind the box, with its ring of cut stones and a deep inner wall
  const cx=196,sp=250,R=138;q.save();q.beginPath();q.moveTo(cx-R,490);q.lineTo(cx-R,sp);q.ellipse(cx,sp,R,R*1.12,0,PI,TAU);q.lineTo(cx+R,490);q.closePath();q.clip();q.fillStyle='#0a0b18';q.fillRect(0,0,400,500);for(let y=90;y<480;y+=30)for(let x=40+20*h(y);x<350;){const w=34+30*h(x+y*2);stone(q,x,y,w,30,'#1b1e35',s++,.35);x+=w}
  const l=q.createLinearGradient(cx-R,0,cx+R,0);l.addColorStop(0,'rgba(3,4,12,.92)');l.addColorStop(.3,'rgba(3,4,12,.35)');l.addColorStop(.75,'rgba(3,4,12,.1)');l.addColorStop(1,'rgba(3,4,12,.6)');q.fillStyle=l;q.fillRect(0,0,400,500);
  // a shelf of clay jars and rolled scrolls in the niche
  for(const[y,x0,x1]of[[232,70,322]]){for(let k=0;k<9;k++){const x=x0+12+k*28;h(k*3)>.35?jar(q,x,y,17+9*h(k),26+22*h(k*2),tint('#4a3a3c','#2b2b42',h(k*5)),k):[0,1,2].forEach(m=>{poly(q,'#5b5560',[[x-9,y-4-m*6],[x+11,y-6-m*6],[x+11,y-1-m*6],[x-9,y+1-m*6]]);ink(q,'#aab2d4',.4,()=>hair(q,x-8,y-3-m*6,x+10,y-5-m*6,.7))})}poly(q,'#2c2530',[[x0-20,y],[x1+20,y],[x1+20,y+9],[x0-20,y+9]]);ink(q,'#8d9ac6',.45,()=>{hair(q,x0-10,y+1,x1+10,y+1,.9);for(let k=0;k<16;k++){const X=x0+h(k)*250;hair(q,X,y+4+h(k*2)*4,X+30,y+4+h(k*3)*4,.4)}})}q.restore();
  for(let k=0;k<17;k++){const a0=PI+k/17*PI,a1=PI+(k+1)/17*PI,p=(a,r)=>[cx+cos(a)*r,sp+sin(a)*r*1.12],P=[p(a0+.012,R-2),p(a1-.012,R-2),p(a1-.012,R+27+3*h(k)),p(a0+.012,R+27+3*h(k*2))];poly(q,'#070813',[p(a0,R-4),p(a1,R-4),p(a1,R+31),p(a0,R+31)]);poly(q,tint('#4b5478','#2f3553',.3+.5*h(k*7)-(k>8?.25:0)),P);ink(q,'#c2d0f5',.3,()=>{hair(q,...P[3],...P[2],1);for(let m=0;m<7;m++){const a=mix(a0,a1,.15+.7*h(m+k*3)),r=R+3+18*h(m*2+k);hair(q,...p(a,r),...p(a+.02,r+8),.5)}});ink(q,'#04050d',.5,()=>{for(let m=0;m<7;m++){const a=mix(a0,a1,.1+.8*h(m*5+k*3)),r=R+16*h(m*4+k);hair(q,...p(a,r),...p(a-.03,r+9),.8)}})}
  for(const sd of[-1,1])for(let y=sp;y<480;y+=38)stone(q,sd<0?cx-R-29:cx+R-1,y,30,38,'#434b6e',s++,sd>0?1:.6);
  // tall window: the moon is outside
  {const x=330,y=-40,w=46,H=120;q.save();q.beginPath();q.moveTo(x-w/2-9,y+H+8);q.lineTo(x-w/2-9,y);q.arc(x,y,w/2+9,PI,TAU);q.lineTo(x+w/2+9,y+H+8);q.closePath();q.fillStyle='#525c84';q.fill();q.beginPath();q.moveTo(x-w/2,y+H);q.lineTo(x-w/2,y);q.arc(x,y,w/2,PI,TAU);q.lineTo(x+w/2,y+H);q.closePath();const l=q.createLinearGradient(x-20,y-20,x+20,y+H);l.addColorStop(0,'#7f95cf');l.addColorStop(1,'#c3d0ee');q.fillStyle=l;q.fill();ink(q,'#0a0c18',1,()=>{for(const X of[-12,0,12]){q.rect(x+X-1.6,y-28,3.2,H+28)}for(const Y of[10,50,90])q.rect(x-w/2,y+Y,w,3)});ink(q,'#eaf0ff',.6,()=>{hair(q,x-w/2-6,y+H+7,x+w/2+8,y+H+7,1.4);hair(q,x+w/2+7,y,x+w/2+7,y+H,1)});q.restore()}
  // round pillars either side and the ribs that spring from them
  for(const[x,w]of[[-34,74],[352,74]]){for(let y=70;y<500;y+=52)stone(q,x,y,w,52,'#454d74',s++,1);const l=q.createLinearGradient(x,0,x+w,0);l.addColorStop(0,'rgba(3,4,12,.85)');l.addColorStop(.35,'rgba(3,4,12,.15)');l.addColorStop(.62,'rgba(170,190,240,.12)');l.addColorStop(1,'rgba(3,4,12,.75)');q.fillStyle=l;q.fillRect(x,70,w,432);stone(q,x-10,44,w+20,28,'#59638d',s++,1.2);stone(q,x-5,490,w+10,22,'#434b6e',s++,1)}
  for(const[x0,x1]of[[2,196],[390,196],[2,-190],[390,580]])for(let k=0;k<12;k++){const f=k/12,e=(k+1)/12,p=(f,o)=>[mix(x0,x1,1-cos(f*PI/2)),44-(230+o)*sin(f*PI/2)],a=p(f,0),b=p(e,0),c=p(e,26),d=p(f,26);d[0]+=x1>x0?-13*(1-f):13*(1-f);c[0]+=x1>x0?-13*(1-e):13*(1-e);poly(q,'#070813',[a,b,c,d]);poly(q,tint('#4d5680','#262b48',f*.7+.2*h(k)),[[a[0],a[1]-1.5],b,c,[d[0],d[1]-1.5]]);ink(q,'#b9c7ee',.35,()=>hair(q,...d,...c,1.1))}
  // timbers of the roof above the vault
  for(let k=0;k<4;k++){const y=-222-k*34;poly(q,'#080914',[[-110,y-17],[510,y-13],[510,y+8],[-110,y+6]]);poly(q,tint('#4a3d46','#241f30',k/4),[[-110,y-15],[510,y-11],[510,y+4],[-110,y+2]]);ink(q,'#a9a3bd',.28,()=>{for(let m=0;m<40;m++){const x=-110+h(m+k*9)*600;hair(q,x,y-12+14*h(m*3+k),x+30+60*h(m*2),y-11+14*h(m*3+k),.6)}})}
  // flagstones, larger towards us
  const Yr=[482,497,517,544,582,632,700,780,860];for(let r=0;r<8;r++)for(let k=-9;k<10;k++){const vx=x=>(X,y)=>196+(X-196)*(y-270)/(600-270),f=vx(),o=r%2*.5,X0=196+(k+o)*76,X1=X0+76,a=f(X0,Yr[r]),b=f(X1,Yr[r]),c=f(X1,Yr[r+1]),d=f(X0,Yr[r+1]);if(b<-110||a>510)continue;const u=r*31+k;poly(q,'#070813',[[a,Yr[r]],[b,Yr[r]],[c,Yr[r+1]],[d,Yr[r+1]]]);poly(q,tint('#3a4163','#1c2038',h(u)*.7+.05*r),[[a+1.5,Yr[r]+1],[b-1.5,Yr[r]+1],[c-1.5,Yr[r+1]-1.5],[d+1.5,Yr[r+1]-1.5]]);
   ink(q,'#a9b9e4',.22,()=>{for(let m=0;m<9;m++){const y=mix(Yr[r]+2,Yr[r+1]-3,h(m+u)),x=mix(a+4,b-16,h(m*2+u));hair(q,x,y,x+10+22*h(m*3+u),y+.6,.4+.5*r/6)}hair(q,a+2,Yr[r]+1.6,b-4,Yr[r]+1.6,.7+.07*r)})}
  // stores along the wall
  jar(q,44,520,46,78,'#4d3b3d',3);jar(q,12,532,40,60,'#3e3344',5);jar(q,78,528,24,34,'#54464a',8);
  for(const[x,y,w,H]of[[332,478,70,52],[346,440,50,40]]){poly(q,'#080914',[[x-2,y-2],[x+w+2,y-2],[x+w+2,y+H+2],[x-2,y+H+2]]);for(let k=0;k<4;k++)poly(q,tint('#51424a','#2d2636',h(k+x)),[[x,y+k*H/4],[x+w,y+k*H/4],[x+w,y+(k+1)*H/4-1.5],[x,y+(k+1)*H/4-1.5]]);poly(q,'#5f5058',[[x,y],[x+7,y],[x+7,y+H],[x,y+H]]);poly(q,'#5f5058',[[x+w-7,y],[x+w,y],[x+w,y+H],[x+w-7,y+H]]);ink(q,'#b9b6d2',.4,()=>{hair(q,x,y+1,x+w,y+1,1);for(let k=0;k<14;k++)hair(q,x+8+h(k)*20,y+h(k*2)*H,x+w-10-h(k*3)*20,y+h(k*2)*H,.45)})}
  // dark gathers in the corners and low down
  const v=q.createRadialGradient(210,330,150,210,330,560);v.addColorStop(0,'rgba(5,6,16,0)');v.addColorStop(.6,'rgba(5,6,16,.42)');v.addColorStop(1,'rgba(5,6,16,.86)');q.fillStyle=v;q.fillRect(-110,-370,620,1210)})}
// the same room as the chest lights it: only edges and faces turned to the box, in its own colour
const roomLit=(A,K)=>paint(-110,-100,620,900,q=>{const cx=196,sp=250,R=138,m=K.c.main,p=(a,r)=>[cx+cos(a)*r,sp+sin(a)*r*1.12];
 const gl=q.createRadialGradient(196,430,20,196,430,330);const[r,g,b]=rgb(m);gl.addColorStop(0,`rgba(${r},${g},${b},.5)`);gl.addColorStop(.5,`rgba(${r},${g},${b},.13)`);gl.addColorStop(1,`rgba(${r},${g},${b},0)`);q.fillStyle=gl;q.fillRect(-110,-100,620,900);
 ink(q,K.c.main,.5,()=>{for(let k=0;k<17;k++){const a0=PI+k/17*PI,a1=a0+PI/17;hair(q,...p(a0+.02,R-2),...p(a1-.02,R-2),2.2);for(let j=0;j<8;j++){const a=mix(a0,a1,h(j+k*3)),r=R+20*h(j*2+k)**2;hair(q,...p(a,r),...p(a+.05,r+1),.8)}}for(let k=0;k<120;k++){const y=250+h(k)*230,sd=k%2?1:-1,l=16*h(k*3)**2;hair(q,cx+sd*R,y,cx+sd*(R+l+3),y,.9)}
  for(let k=0;k<150;k++){const a=-PI*h(k*1.7),r=140+170*h(k*2.3),x=196+cos(a)*r,y=430+sin(a)*r;hair(q,x,y,x+6+14*h(k*4),y,.8*(1-r/340)+.2)}});
 ink(q,K.c.hot,.42,()=>{for(let k=0;k<170;k++){const y=492+h(k*1.3)**1.3*250,x=196+(h(k*2.1)-.5)*(330+(y-480)*1.2),l=(8+30*h(k*3))*(1+(y-490)/160);hair(q,x-l,y,x+l,y,(.4+1.1*h(k*4))*(1-(y-490)/330))}hair(q,31,440,55,470,1.6);hair(q,336,480,336,528,1.6);hair(q,348,442,348,478,1.4);hair(q,38,120,38,470,1.6);hair(q,354,120,354,440,1.6)})});
// worn block the box stands on. Its top centre is 0,0; unit is the chest's width/330
const block=()=>paint(-215,-26,430,190,q=>{stone(q,-196,4,150,66,'#59628a',901,1);stone(q,-46,4,132,66,'#4f5880',902,1);stone(q,86,4,110,66,'#495277',903,1);stone(q,-206,70,206,76,'#465076',904,.8);stone(q,0,70,206,76,'#3f486c',905,.8);
 poly(q,'#0a0c18',[[-201,6],[-172,-22],[176,-22],[201,6]]);poly(q,'#5d6791',[[-198,4],[-168,-20],[172,-20],[198,4]]);ink(q,'#0a0c18',.45,()=>{for(let k=0;k<60;k++){const x=-180+h(k)*330,y=-18+h(k*2)*20;hair(q,x,y,x+10+30*h(k*3),y,.4+h(k*4))}});ink(q,'#d3def8',.5,()=>{for(let k=0;k<50;k++){const x=-190+h(k*5)*350;hair(q,x,3+h(k*3)*2,x+8+34*h(k*7),3+h(k*2)*2,1.1);const y=-18+h(k*6)*20;hair(q,x,y,x+20*h(k),y,.5)}});
 // chipped corner and long cracks
 ink(q,'#070813',.9,()=>{let x=52,y=-18;for(let k=0;k<7;k++){const X=x+(h(k*3)-.35)*17,Y=y+18;hair(q,x,y,X,Y+3,1.9-k*.2);x=X;y=Y}hair(q,-198,12,-184,2,4);hair(q,196,30,186,46,4)});
 const l=q.createLinearGradient(0,0,0,150);l.addColorStop(0,'rgba(5,6,16,0)');l.addColorStop(1,'rgba(5,6,16,.8)');q.fillStyle=l;q.fillRect(-208,20,416,130)});
// outside: tiles of the roof, torn open, and the sleeping town
const torn=(cx,cy,R,s,z=1)=>Array.from({length:150},(_,k)=>{const a=k/150*TAU,r=(R+16*sin(a*3+s)+22*(h(floor(k/6)+s)-.4)+9*h(floor(k/2)+s*3)+3*h(k))*z;return[cx+cos(a)*r*1.05,cy+sin(a)*r*.9]});
const roof=(A,K)=>paint(-230,-640,860,300,q=>{{const o=torn(196,-470,140,3);poly(q,'#0a0b16',o);q.save();q.beginPath();o.forEach((p,k)=>q[k?'lineTo':'moveTo'](p[0],p[1]));q.clip();const[a,b,c]=rgb(K.c.main),l=q.createRadialGradient(196,-450,0,196,-460,150);l.addColorStop(0,`rgba(${a},${b},${c},.95)`);l.addColorStop(.55,`rgba(${a},${b},${c},.4)`);l.addColorStop(1,`rgba(${a},${b},${c},.05)`);q.fillStyle=l;q.fillRect(30,-640,340,300);for(let k=0;k<7;k++){const x=66+k*42,y=-470+60*(h(k)-.5),e=(k%2?-1:1);poly(q,'#120f1b',[[x,e*170-470],[x+11,e*170-470],[x+10,y],[x+6,y+e*16],[x+4,y-e*3],[x+1,y+e*9]])}q.restore()}
 for(let r=0;r<9;r++){const y=-600+r*29,o=70+r*30;for(let k=-14;k<24;k++){const x=k*30+r%2*15;if(x<196-o-160||x>196+o+160)continue;if(hypot((x+15-196)/1.05,(y+16+472)/.88)<96+30*h(k*5+r*3))continue;poly(q,'#070813',[[x,y],[x+30,y],[x+30,y+34],[x,y+34]]);poly(q,tint('#4c5680','#232846',h(k*3+r*7)*.8),[[x+1,y],[x+28,y+1],[x+28,y+24],[x+15,y+31],[x+1,y+25]]);ink(q,'#c5d3f7',.4,()=>{hair(q,x+2,y+24,x+15,y+30,1.2);for(let m=0;m<4;m++)hair(q,x+4+20*h(m+k),y+3,x+4+20*h(m+k),y+20*h(m*3+r),.5)})}}
 ink(q,K.c.main,.75,()=>torn(196,-470,118,3).forEach(([x,y],k)=>{if(h(k*3)<.45)return;const a=Math.atan2(y+470,x-196);hair(q,x,y,x+cos(a)*(6+22*h(k*2)),y+sin(a)*(5+18*h(k*2)),.6+1.1*h(k))}))});
const town=()=>paint(-160,0,720,420,q=>{for(let L=0;L<4;L++){const b=tint('#46568f','#131831',L/3),y0=40+L*62;poly(q,b,[[-160,420],...Array.from({length:37},(_,k)=>[-160+k*20,y0+26*sin(k*.5+L*2)+18*sin(k*1.3+L)]),[560,420]]);if(L)for(let k=0;k<30;k++){const x=-150+h(k+L*40)*690,w=12+20*h(k*2+L)*(.5+L*.4),H=8+16*h(k*3+L)*(.5+L*.4),y=y0+34+40*h(k*4+L)+26*sin((x+160)/40+L*2)*.6;poly(q,tint(b,'#0a0d1c',.45),[[x,y-H],[x+w,y-H],[x+w,y+8],[x,y+8]]);poly(q,tint(b,'#9fb2e6',.42),[[x+w*.62,y-H],[x+w,y-H],[x+w,y+8],[x+w*.62,y+8]]);ink(q,'#dbe5ff',.5,()=>hair(q,x,y-H,x+w,y-H,.8));if(h(k*9+L)>.72)ink(q,'#ffc983',.9,()=>q.rect(x+w*.25,y-H*.6,2,3))}}});
// a tower of moonlit cloud: one soft dark mass, then every lobe is lit only on its moon side, so the forms melt into each other below
const cloud=(s,flat)=>paint(0,0,640,340,q=>{const L=[],T=flat?10:7,edge=(x,y,r,k,z=1)=>{q.beginPath();for(let j=0;j<=44;j++){const n=j%44,u=n/44*TAU,b=r*z*(.9+.07*sin(u*4+k*2)+.05*sin(u*9+k*5)+.07*h(n+k*3.1+s));q[j?'lineTo':'moveTo'](x+cos(u)*b*1.18,y+sin(u)*b*.86)}q.fill()};
 for(let m=0;m<T;m++){const x=85+470*(m+.6*h(m+s))/T,e=1-pow(abs(x-320)/300,2),R=flat?44+22*h(m*2+s):40+52*e*(.6+.6*h(m*2+s)),y=252-R*.7-(flat?0:105*e*h(m*5+s)**.8);L.push([x,y,R]);for(let i=0;i<24;i++){const u=PI*(-1.1+1.2*h(i*3.3+m*7+s)),f=.55+.6*h(i*1.7+m);L.push([x+cos(u)*R*1.25*f,y+sin(u)*R*.95*f,R*(.14+.34*h(i*2.9+m+s)**1.5)])}for(let i=0;i<7;i++)L.push([x+(h(i*4+m+s)-.5)*R*2.6,y+R*(.35+.6*h(i*5+m)),R*(.3+.3*h(i*6+m))])}
 L.sort((a,b)=>(a[1]+a[2]*.4)-(b[1]+b[2]*.4));q.fillStyle='#2b3a72';L.forEach(([x,y,r],k)=>edge(x,y,r,k));
 L.forEach(([x,y,r],k)=>{const lt=cl(1.02-(y/300)*.95+.25*(x/640)),l0=q.createRadialGradient(x,y,r*.2,x,y,r*1.15);l0.addColorStop(0,'rgba(38,52,106,.6)');l0.addColorStop(1,'rgba(38,52,106,0)');q.fillStyle=l0;edge(x-r*.1,y+r*.25,r,k,1.05);
  const l=q.createRadialGradient(x+r*.75,y-r*.75,0,x+r*.35,y-r*.35,r*1.5),c=rgb(tint('#4a60a4','#a3b5e6',lt)),A=.2+.62*lt;for(const[p,a]of[[0,1],[.35,.72],[.62,.25],[.85,0]])l.addColorStop(p,`rgba(${c},${A*a})`);q.fillStyle=l;edge(x,y,r,k);
  if(k%2)ink(q,'#d5e0ff',.08+.34*lt*lt,()=>{for(let j=0;j<6;j++){const u=.1-1.3*h(j*3+k+s),z=r*(.96-.35*h(j*5+k)**2),w=.12+.32*h(j+k*2);hair(q,x+cos(u)*z*1.18,y+sin(u)*z*.86,x+cos(u-w)*z*1.18,y+sin(u-w)*z*.86,.3+1.2*h(j*7+k),x+cos(u-w/2)*z*1.24,y+sin(u-w/2)*z*.92)}})});
 // shredded wisps blown off the sides
 for(const[c,a]of[['#4a60a8',.5],['#a9bcec',.4]])ink(q,c,a,()=>{for(let j=0;j<12;j++){const x=40+h(j*3+s)*540,y=150+100*h(j*5+s),l=30+90*h(j*2);hair(q,x,y,x+l,y-6+12*h(j),1.5+3*h(j*7),x+l*.5,y-8*h(j*4))}});
 q.globalCompositeOperation='destination-out';const l=q.createLinearGradient(0,190,0,300);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,'#000');q.fillStyle=l;q.fillRect(0,190,640,160);for(let j=0;j<22;j++){const x=h(j+s)*640,y=235+60*h(j*2),r=30+45*h(j*3),b=q.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,'rgba(0,0,0,.55)');b.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=b;q.fillRect(x-r,y-r,r*2,r*2)}});
const near=()=>paint(-120,-200,640,1040,q=>{ // things close to the lens, dark, with a thread of moon on them
 for(let k=0;k<23;k++){const y=-200+k*21,x=2+3*sin(k*.7);q.lineWidth=4;q.strokeStyle='#05060d';q.beginPath();q.ellipse(x,y,k%2?2.5:7,13,.08,0,TAU);q.stroke();ink(q,'#8c9dcf',.7,()=>hair(q,x+(k%2?3:8),y-9,x+(k%2?3:8),y+7,.9))}
 jar(q,412,800,150,190,'#0d0e1b',2);jar(q,-26,830,130,150,'#0b0c18',4)});
function world(K,A){K.room=room(A,K);K.lit=roomLit(A,K);K.block=block();K.near=near();K.roof=roof(A,K);K.town=town();K.cl=[cloud(1),cloud(5),cloud(9,1),cloud(14,1)];
 K.moon=paint(-60,-60,120,120,q=>{const l=q.createRadialGradient(8,-8,4,0,0,42);l.addColorStop(0,'#f4f6ff');l.addColorStop(1,'#bccbf0');q.fillStyle=l;q.beginPath();q.arc(0,0,40,0,TAU);q.fill();ink(q,'#8ea2d6',.2,()=>{for(let k=0;k<34;k++){const a=h(k)*TAU,r=30*h(k*2),x=cos(a)*r-6,y=sin(a)*r-4;hair(q,x,y,x+5+8*h(k*3),y+(h(k*4)-.5)*5,2+3*h(k*5))}})})}
/* cam: x,y look-at point, z zoom, r roll. heat: how hard the chest lights the room. hole: roof broken. mid(): what stands in the middle distance.
   Swap this one function (or its layers) to use a painted picture instead. */
const CLOUDS=[[-900,.34,1,60,.9],[-1000,.62,0,330,1.1],[-1130,.5,2,120,1],[-1260,.8,1,-30,1.2],[-1390,.7,0,420,1.2],[-1560,.45,3,230,1.1],[-1640,.95,2,-40,1.3],[-1780,.85,1,440,1.25],[-1980,.6,0,10,1.1],[-2130,.9,3,400,1.3],[-1250,1.35,0,-235,1.15],[-1500,1.5,1,655,1.2],[-1880,1.4,3,-255,1.2],[-2020,1.5,2,670,1.2]];
export function place(g,t,A,K,cam,mid,front=1){const{x:cx=196,y:cy=350,z=1,r=0,heat=0,warm=0,hole=0,haze=0}=cam,at=(p,f)=>{g.save();const s=1+(z-1)*min(1.15,.25+p*.75);g.translate(196,350);g.rotate(r*(.6+.4*p));g.scale(s,s);g.translate(-196-(cx-196)*p,-350-(cy-350)*p);f();g.restore()},up=350-cy;
 if(up>330){const l=g.createLinearGradient(0,-40,0,740);[['#080c22',0],['#142151',.42],['#3a4f94',.86],['#4a5f9f',1]].forEach(([c,s])=>l.addColorStop(s,c));g.fillStyle=l;g.fillRect(-80,-80,560,860);
  ink(g,'#dfe8ff',.8,()=>{for(let k=0;k<70;k++){const x=h(k*1.3)*420-14,y=h(k*2.7)*470+up*.012,R=(.3+.75*h(k*4)**3)*(.65+.35*sin(t*4+k));hair(g,x-R*1.5,y,x+R*1.5,y,R)}});
  at(.05,()=>{add(g,()=>orb(g,K.gm,318,30-.05*2050+0,190,190,.55));lay(g,K.moon,318,30-.05*2050)});
  at(.16,()=>{for(let k=0;k<4;k++){const s=K.cl[k%4],w=430+90*h(k);g.globalAlpha=.55;g.drawImage(s.o,(h(k*5)*330-190)+t*2.5*(k%2?1:-1),-345+95*k+0,w,w*.53);g.globalAlpha=1}});
  if(up<2100)at(.3,()=>lay(g,K.town,0,60))}
 if(up<1080){at(1,()=>{lay(g,K.room);if(heat>0)add(g,()=>{g.globalAlpha=min(1,heat);lay(g,K.lit);g.globalAlpha=1});
   if(hole){poly(g,'#05060e',torn(196,-262,122,8));poly(g,tint('#1d2b60',tint(K.c.deep,'#0a0b16',.35),sm(180,420,up)),torn(200,-268,108,8));add(g,()=>orb(g,K.gc,200,-250,135,110,.9*sm(150,420,up)));ink(g,K.c.main,.8,()=>torn(196,-262,122,8).forEach(([x,y],k)=>{if(h(k*3)<.4)return;const a=Math.atan2(y+262,x-196);hair(g,x,y,x+cos(a)*(5+26*h(k*2)),y+sin(a)*(5+20*h(k*2)),.5+1.2*h(k))}))}});
  if(up<330)shaft(g,t,at)}
 if(hole&&up<1500&&up>250)at(1,()=>lay(g,K.roof));
 const bank=(a,b)=>CLOUDS.forEach(([wy,p,s,x,sz],k)=>{if(p<a||p>=b)return;const w=560*sz;at(p,()=>{const y=350+(wy-350)*p+0,sy=y-(350+(cy-350)*p);if(sy<-900||sy>900)return;g.drawImage(K.cl[s].o,x-w/2+sin(t*.4+k)*8+(k%2?1:-1)*t*5*p,y-w*.26,w,w*.53)})});
 if(up>420)bank(0,1);
 if(up>1500)at(.42,()=>{const y=350+(-2300-350)*.42;for(let k=0;k<5;k++){const f=k/4,s=K.cl[2+k%2],w=520+170*f,X=196+(h(k*3.7+2)-.5)*230+(k%2?1:-1)*t*(3+5*f),Y=y+205+f*150;g.drawImage(s.o,X-w/2,Y-w*.26,w,w*.53);if(warm&&k<4)add(g,()=>orb(g,K.gi,196,Y-26,250-20*k,64,warm*.42))}});
 if(haze>0){g.globalAlpha=haze;g.fillStyle='#1c2856';g.fillRect(-80,-80,560,860);g.globalAlpha=1}
 if(mid)mid(at);if(front){if(up>420)bank(1,9);if(up<500)at(1.35,()=>lay(g,K.near))}}
// moonlight falling from the window, with dust turning in it
function shaft(g,t,at){at(1,()=>add(g,()=>{const l=g.createLinearGradient(330,20,120,560);l.addColorStop(0,'rgba(150,175,240,.34)');l.addColorStop(.6,'rgba(110,140,215,.13)');l.addColorStop(1,'rgba(90,120,200,0)');g.fillStyle=l;for(let k=0;k<4;k++){const a=.5+.22*sin(t*.7+k*2),x=309+k*12;g.globalAlpha=a;g.beginPath();g.moveTo(x,-40);g.lineTo(x+9,-40);g.lineTo(x-150+26*k+34,600);g.lineTo(x-190+26*k,600);g.closePath();g.fill()}g.globalAlpha=1;
 ink(g,'#cddaff',.75,()=>{for(let k=0;k<54;k++){const q=k*3.7,f=fr(h(q)+t*(.02+.03*h(q*2))),y=-20+f*560,x=mix(330,140,f)+(h(q*3)-.5)*(40+90*f)+sin(t*.8+k)*7,R=(.35+.9*h(q*4)**2)*(.5+.5*sin(t*1.7+k*2));hair(g,x-R*1.7,y,x+R*1.7,y+R*.5,abs(R))}})}))}
/* ---------- shots ---------- */
const E3=(a,b,t)=>{const x=cl((t-a)/(b-a));return x<.5?4*x*x*x:1-pow(2-2*x,3)/2},gmix=(a,b,f)=>a*pow(b/a,f);
const seat=(A,x,y,w)=>[x+(A.chest.gem[0]-.5)*w,y+(A.chest.gem[1]-.55)*w*A.im.closed.height/A.im.closed.width];
const kick=(t,a,k=9)=>t<a?0:exp(-(t-a)*k)*sin((t-a)*34+.25),hit=(t,a,k=9)=>t<a?0:exp(-(t-a)*k)*sm(0,.035,t-a);
// one unbroken camera move: it stirs, we are pulled into the lock, thrown back out, then silence
function vault(g,t,A,K){const w=min(322,300*A.im.closed.width/A.im.closed.height),H=w*A.im.closed.height/A.im.closed.width,[gx,gy]=seat(A,196,500-.4*H,w),foot=gy+(A.chest.foot-A.chest.gem[1])*H,j=[B.jolt1,B.jolt2,B.jolt3],q=[.1,.24,.38].map(a=>B.lock+a),n=A.chest.lid.length-1;
 const J=j.reduce((s,a,k)=>s+kick(t,a)*(.6+.3*k),0)+q.reduce((s,a)=>s+kick(t,a,13)*.32,0),Q=j.reduce((s,a,k)=>s+hit(t,a,7)*(.5+.25*k),0)+q.reduce((s,a)=>s+hit(t,a,10)*.4,0),T=q.reduce((s,a)=>s+(t<a?0:1-exp(-(t-a)*24)*cos((t-a)*26)),0);
 const inn=E3(.9,1.1,t),back=E3(B.hush-.09,B.hush+.08,t),z=gmix(gmix(1+.07*t,2.45+.5*(t-1),inn),.86-.05*sm(B.hush,B.burst,t),back),c=inn*(1-back),quiet=sm(B.hush,B.hush+.1,t),heat=(.12+.14*sm(.1,.35,t)+.2*sm(.45,.62,t)+.25*sm(.72,.9,t)+.22*Q+.2*c)*(1-.72*quiet);
 const cam={x:mix(196,gx,c)+J*3,y:mix(mix(352,322,back),gy+4,c)+J*4,z,r:mix(-.03+.025*t,.07,c)*(1-back),heat:heat*1.35},sq=sm(B.hush+.04,B.burst,t);
 place(g,t,A,K,cam,at=>at(1,()=>{const u=w/330,up=max(0,J)*15*(1-c*.7);
  g.save();g.translate(196,foot-5);g.scale(u,u);lay(g,K.block);add(g,()=>orb(g,K.gc,0,-4,215,26,.75*heat));orb(g,K.shadow,0,-5,180-up,17,.95-up*.02);
  // light spilling over the worn edge
  add(g,()=>ink(g,K.c.hot,min(1,heat*.9),()=>{for(let k=0;k<30;k++){const x=-185+h(k*3)*340;hair(g,x,4,x+12+40*h(k),4,1.3*(.6+.4*sin(t*5+k)))}}));g.restore();
  const x=gx+J*4,y=gy-up,open=max(quiet*.0,1-.62*sq);skin(g,t,A,K,{x,y,w,heat:heat*(1-.6*quiet)});aura(g,t,K,{x:196,y:gy-A.chest.gem[1]*H+34-up,w:w*.84,heat:heat*(1-.8*quiet)});
  const G=Array.from({length:n},(_,k)=>(10*(1-exp(-max(0,t-j[(k+1)%2])*16))*(1+.35*Q)+3*c*T/3)*open);
  forced(g,t,A,K,{x,y,w,r:J*.045,sx:1+.045*Q-.02*J+.05*sq,sy:1-.02*Q+.05*max(0,J)-.07*sq,gaps:G,lid:(9*(1-exp(-max(0,t-B.jolt3)*18))+8*max(0,J)+4*c)*open,tip:-.02*sm(B.jolt3,.9,t)*(1-quiet)+.02*J,dial:T*PI/4,pop:c*(.3+.3*Q),heat:max(heat,.3*sm(.1,.2,t))});
  if(c>0)add(g,()=>orb(g,K.gc,x,y,w*.3,w*.3,c*(.4+.2*Q)));
  // grit jumps off the stone and the box at each jolt and falls back
  ink(g,'#b9b2b8',.85,()=>[...j,...q].forEach((a,m)=>{const e=t-a;if(e<0||e>.55)return;for(let k=0;k<20;k++){const s=k*3.3+m*50,X=196+(h(s*4)-.5)*w*1.05+(h(s)-.5)*150*e,v=70+190*h(s*2),Y=foot-6-v*e+520*e*e,R=(.5+1.3*h(s*5))*(1-e*1.7);hair(g,X,Y,X+(h(s)-.5)*4,Y-3-abs(v-1040*e)*.035,R)}}));
  // the hush: threads of light are drawn in from the whole room, gathering speed
  if(quiet)add(g,()=>{for(const[col,a,s]of[[K.c.main,.16,4.5],[K.c.main,.8,1.1],[K.c.core,.7,.5]])ink(g,col,a*quiet*(1-.9*sm(B.burst-.05,B.burst,t)),()=>{for(let k=0;k<34;k++){const u=k*1.37,a0=-PI*(1.08*h(u)-.04),f=cl(h(u*2)*.7+(t-B.hush)*4.2-.35),P=[];for(let m=0;m<=6;m++){const v=cl(f-m*.045),r=mix(330,14,v*v),b=a0+.75*(1-v)*(k%2?1:-1);P.push([196+cos(b)*r,gy+sin(b)*r])}if(f>0&&f<1)ribbon(g,P,s*.5*(.4+h(u*3)))}})});
  embers(g,t,{x:196,y:foot+10,w:340,H:360,n:22,c:K.c.main,s:.9})}))}
// add a tapered ribbon through points to the current path
function ribbon(g,P,w,rough=0,s=0){const n=P.length-1,A=[],C=[];for(let i=0;i<=n;i++){const p=P[max(0,i-1)],q=P[min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1,v=w*pow(sin(PI*(i+.15)/(n+.3)),.8)*(1-rough*h(i*3.1+s));A.push([P[i][0]-dy/d*v,P[i][1]+dx/d*v]);C.push([P[i][0]+dy/d*v,P[i][1]-dx/d*v])}A.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(C[i][0],C[i][1]);g.closePath()}
/* ---------- ink ---------- */
// a loaded brush: solid where it lands, splitting into dry hairs as it runs out
function dry(g,x,y,a,L,W,s,bend=0){const n=max(2,min(15,round(W/2.6)+2)),C=cos(a),S=sin(a),nx=-S,ny=C;for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*W*.9,e=1-pow(abs(o)/W*2,2)*.35,l=L*(.38+.62*h(s+i*2.7))*e,b=L*.05*h(s+i),bw=bend*l,q=o*(1+.35*h(s+i*5)),X0=x+C*b+nx*o*.55,Y0=y+S*b+ny*o*.55,X1=x+C*l+nx*(q+bw),Y1=y+S*l+ny*(q+bw);hair(g,X0,Y0,X1,Y1,W/n*1.5+.35,x+C*l*.4+nx*o,y+S*l*.4+ny*o)}}
const drops=(g,x,y,a,s,n,R,sz)=>{for(let k=0;k<n;k++){const b=a+(h(s+k*1.9)-.5)*1.7,r=R*(.15+h(s+k*2.3)**1.4),X=x+cos(b)*r,Y=y+sin(b)*r,l=sz*(.6+5*h(s+k*3.1)**3);hair(g,X-cos(b)*l,Y-sin(b)*l,X+cos(b)*l*.6,Y+sin(b)*l*.6,sz*(.2+.7*h(s+k*4.7)**2))}};
const INKBOX=A=>A.im.closedInk||A.im.closed;
// first hit. We lie on the floor beside the box: the sword comes up past us, tiny at the grip and vast at the blade
function burst(g,t,A,K){const e=t-B.burst,cut=e<.105?0:e<.21?1:2,d=D(e,12),C=A.chest,neg=cut>0,F=neg?A.INK:tint(K.c.deep,K.c.main,.5),O=neg?tint(K.c.deep,A.INK,cut==2?.5:.3):A.INK,shake=9*exp(-e*9)*sin(e*95),Z=[1,1.06,1.34][cut]+e*.25,bx=[104,100,30][cut],by=[590,596,760][cut],rot=[.31,.31,.4][cut];
 g.fillStyle=O;g.fillRect(-60,-60,520,820);g.save();g.translate(bx+shake,by-shake*.7);g.scale(Z,Z);g.rotate(rot);
 // the wedge of clear space the blow opens: torn brush edges, wide open in the middle
 const sp=.5;poly(g,F,[[-30,20],[-Math.tan(sp)*900-30,-900],[Math.tan(sp*.92)*900+30,-900],[34,20]]);
 for(const[col,out0,n,s0]of[[F,1,15,1],[O,0,17,7]])ink(g,col,1,()=>{for(let k=0;k<n;k++){const u=k*5.3+s0+d*13,sd=k%2?1:-1,r=30+520*h(u)**1.5,a=-PI/2+sd*(sp+(out0?-.05:.05)+(h(u*2)-.5)*.1),W=(k<5?20+42*h(u*3):2+13*h(u*3)**2)*(.45+r/420);dry(g,cos(a)*r+sd*8,sin(a)*r,a+sd*(out0?.13:-.1)*h(u*4),140+340*h(u*5),W,u,sd*(out0?.05:-.04))}});
 // fine work packed round the point of contact, nothing in the calm parts
 ink(g,neg?K.c.main:A.INK,1,()=>{for(let k=0;k<54;k++){const u=k*2.9+d*31,sd=k%2?1:-1,a=-PI/2+sd*(.34+1.15*h(u)**1.3),r=46+26*h(u*2);dry(g,cos(a)*r,sin(a)*r,a,22+130*h(u*3)**2.2,1+8*h(u*4)**3,u,sd*.06)}drops(g,0,-30,-PI/2-.75,d*7,26,330,3);drops(g,0,-30,-PI/2+.75,d*7+90,26,330,3)});
 if(neg)ink(g,A.PALE,1,()=>{for(let k=0;k<26;k++){const u=k*4.1+d*17,sd=k%2?1:-1,a=-PI/2+sd*(.42+.8*h(u));dry(g,cos(a)*52,sin(a)*52,a,30+190*h(u*3)**2,.8+4*h(u*4)**3,u,sd*.05)}for(let k=0;k<12;k++){const u=k*7.7+d*3,sd=k%2?1:-1,r=170+330*h(u),a=-PI/2+sd*(sp+.02);dry(g,cos(a)*r,sin(a)*r,a,120+240*h(u*2),1.5+5*h(u*3)**2,u)}});
 // sword: outline first, then the inked picture
 const L=690,w0=46,w1=470,o=neg?K.rim:K.black;for(const[a,b]of[[-1,0],[1,0],[0,-1]])loom(g,o,a*1.5,14+b,w0,a*6,-L+b*7,w1,1.9);loom(g,A.im.itemInk,0,14,w0,0,-L,w1,1.9);
 // box, small
 const bw=138,mid=C.lid.reduce((q,l)=>q+l[1],0)/C.lid.length;g.save();g.rotate(-rot*.8);if(neg)for(const q of[-1.6,1.6])half(g,K.light,C.lid,'box',{x:q,y:10+q,w:bw,p:[.5,mid]});half(g,INKBOX(A),C.lid,'box',{x:0,y:10,w:bw,p:[.5,mid]});ink(g,neg?A.PALE:A.INK,1,()=>{for(let k=0;k<20;k++){const u=k*3.1+d*7,sd=k%2?1:-1,x=sd*(16+44*h(u));dry(g,x,14,-PI/2+sd*.5*h(u*2)+.2,18+60*h(u*3)**2,1+4*h(u*4),u)}});g.restore();g.restore();
 // lid: thrown right past the lens
 const lx=[316,322,338][cut]+e*90,ly=[566,548,520][cut]-e*150,lw=[330,350,430][cut],lr=-.5-e*2.1;for(const q of[-1,1])half(g,neg?K.light:K.black2,C.lid,'lid',{x:lx+q*3,y:ly+q*2.5,w:lw,p:[.5,mid*.55],r:lr});half(g,INKBOX(A),C.lid,'lid',{x:lx,y:ly,w:lw,p:[.5,mid*.55],r:lr})}
// second hit. The power reaches the tip: hilt vast beside us, everything happens at the far point
function flare(g,t,A,K){const e=t-B.flare,cut=e<.105?0:e<.21?1:2,d=D(e,12),neg=cut>0,F=neg?A.INK:tint(K.i.deep,K.i.main,.35),I=neg?(cut==2?tint(K.i.main,K.i.deep,.6):K.i.main):A.INK,shake=8*exp(-e*9)*sin(e*95),Z=[1,1.05,1.3][cut]+e*.2,tx=[128,126,150][cut],ty=[176,178,250][cut],rot=[-.36,-.36,-.3][cut];
 g.fillStyle=F;g.fillRect(-60,-60,520,820);g.save();g.translate(tx+shake,ty+shake*.6);g.scale(Z,Z);g.rotate(rot);
 // black weight in the corners, torn toward the light
 ink(g,neg?tint(K.i.deep,A.INK,.35):A.INK,1,()=>{for(let k=0;k<13;k++){const u=k*4.9+d*11+3;dry(g,-178-34*k,760,-PI/2+.05+.1*h(u),430+45*k+230*h(u*2),50+30*h(u*3),u,.05)}for(let k=0;k<16;k++){const u=k*3.1+d*7,l=0;dry(g,l?165+60*h(u):-140-70*h(u),l?-300:640,l?PI/2-.06:-PI/2+.08,200+430*h(u*2),1+7*h(u*3)**2,u,.04)}});
 // flame drawn with the brush: a plume past the tip, two heavy arms that curl back outside the blade
 const plume=(n,s0,wm,lm)=>{for(let k=0;k<n;k++){const u=k*3.7+d*23+s0,g3=k%5,sd=k%2?1:-1,a=-PI/2+(g3<3?.12+(h(u)-.5)*.75*(g3+.4)/1.6:g3<4?.95+.5*h(u):-.85-.75*h(u)),r=16+34*h(u*2);dry(g,cos(a)*r,sin(a)*r-6,a,(60+(g3<3?420:240)*h(u*3)**1.4)*lm,(1.5+(k%11?26:62)*h(u*4)**2.2)*wm,u,g3<3?.1*(h(u*6)-.3):g3<4?.3:-.34)}};
 ink(g,I,1,()=>{plume(46,0,1,1);drops(g,0,-20,-PI/2,d*9,40,420,3.4)});ink(g,cut==1?A.PALE:cut?K.i.hot:K.i.core,1,()=>plume(cut==1?24:9,60,.4,.7));
 const L=720,w0=430,w1=112,E=f=>1-pow(1-f,1.7),o=neg?K.rim:K.black;for(const[a,b]of[[-1,0],[1,0],[0,-1]])loom(g,o,a*6,L,w0,a*2.2,b*4-4,w1,E);loom(g,A.im.itemInk,0,L,w0,0,-4,w1,E);g.restore()}
// the ink lets go: heavy strokes tear off along the line of force and thin to nothing
function letgo(g,A,c,f,a,s){if(f>=1)return;const C=cos(a),S=sin(a),p=out(f);for(const[col,n,m]of[[c,16,.5],[A.INK,34,1]])ink(g,col,1,()=>{for(let k=0;k<n;k++){const u=k*4.3+s+m*9,o0=(h(u)-.5)*700,o=o0+(o0<0?-125:125),l=(260+420*h(u*2))*(1-.35*p),q=-520+760*h(u*3)+p*(900+500*h(u*4)),X=196-S*o+C*q,Y=350+C*o+S*q;dry(g,X,Y,a,l,(m*54*h(u*5)**1.4+4)*pow(1-f,1.7),u,.05*(h(u*6)-.5))}})}
/* ---------- the climb, the hang and the ignition are one move ---------- */
const spin=t=>{const x=cl((t-B.rise)/(B.hang+.12-B.rise));return 1-pow(1-pow(x,1.35),2.3)};
function pose(t,A){const u=t-B.rise,ar=A.im.item.height/A.im.item.width,P=E3(B.hang+.33,B.ignite+.1,t),f=cl((t-B.ignite)/(B.flare-B.ignite)),y0=292+430*exp(-u*7.5)+5*sin((t-B.hang)*3)*sm(2.6,3,t),w0=mix(128,106,out(u/.7)),r0=mix(.31-2*TAU,-.24,spin(t))+.1*sm(B.hang,B.ignite,t),w=gmix(w0,330,P),r=mix(r0,-.2,P),Y=(.5-mix(.62,.19,pow(f,1.3)))*w*ar;return{x:mix(196,196-sin(r)*Y,P),y:mix(y0,350+cos(r)*Y,P),w,r,P,f,H:w*ar}}
const lift=t=>{const x=cl((t-B.rise)/1.12);return 2650*(1-pow(1-x,2.3))+26*max(0,t-B.rise-.6)};
function climb(g,t,A,K){const u=t-B.rise,q=pose(t,A),up=lift(t),v=(lift(t+.01)-lift(t-.01))/.02,sp=cl(v/2600),fast=cl(v/900);
 const cam={x:196+10*sin(u*5)*(1-cl(u)),y:350-up,z:1+.55*q.P,r:.09*exp(-u*2.6)-.02,heat:1,hole:1,haze:.55*sm(.08,.25,u)*(1-sm(.55,1.15,u))};
 place(g,t,A,K,cam,at=>{const vx=196,vy=700+min(up,2000)*.05;
  // glow of the broken roof, sinking under the clouds
  add(g,()=>{orb(g,K.gc,vx,max(vy-40,740-up*.02),330-160*cl(u/1.2),190-110*cl(u/1.2),.75*(1-.55*cl(u/1.1)))});
  if(up<1500)at(1,()=>{const w=250;half(g,A.im.closed,A.chest.lid,'box',{x:196,y:500,w,p:[.5,.8]})});
  // stone, tile and timber thrown up with it; they tumble, slow and drop behind
  if(u<.8)for(let k=0;k<20;k++){const s=k*6.3+2,sd=k%2?1:-1,z=.6+1.5*h(s),e=u-.02-.13*h(s*2);if(e<0)continue;const X=196+sd*(44+60*h(s*3)+e*(190+420*h(s*4))*z),Y=640-e*2300*(.55+.5*h(s*5))+e*e*2900,a=s+e*(5+9*h(s*6))*sd,R=(7+15*h(s*7))*z,pl=h(s*8)>.62;g.save();g.translate(X,Y);g.rotate(a);const P=pl?[[-R*3,-R*.28],[R*2.7,-R*.34],[R*3.1,R*.1],[R*2.4,R*.3],[-R*2.8,R*.3],[-R*3.3,0]]:[[-1.15,-.4],[-.35,-.62],[1.05,-.5],[1.25,.12],[.35,.62],[-.9,.42]].map(([a,b],m)=>[R*a*(.75+.6*h(s+m)),R*b*(.7+.8*h(s*2+m))]);poly(g,pl?'#2a2130':'#2b3150',P);ink(g,K.c.main,.85,()=>{hair(g,...P[4],...P[3],R*.12);hair(g,...P[5],...P[4],R*.13)});ink(g,'#aebce8',.6,()=>{hair(g,...P[0],...P[1],R*.1);for(let m=0;m<5;m++)hair(g,(h(m+s)-.7)*R*(pl?2:.8),(h(m*2+s)-.6)*R*.5,(h(m+s)-.1)*R*(pl?2:.8),(h(m*2+s)-.55)*R*.5,R*.035)});g.restore()}
  currents(g,t,K,{vx,vy,u,a:sm(.12,.7,fast)*(1-q.P),v:up});
  if(q.P<1)smear(g,t,A,K,q,cl(fast*1.5)*sm(.05,.16,u)*(1-q.P));
  const p=t<B.ignite?0:.03+.97*pow(q.f,1.45);
  if(p)sweep(g,t,K,q);
  // sleeping blade: moon on one edge, the last warmth of the box on the other
  const gl=.5+.2*sin(t*9);g.save();g.translate(q.x,q.y);g.rotate(q.r);if(q.P<1){g.globalAlpha=gl*(1-.5*q.P);for(const[a,b]of[[-1.3,.4],[1.3,-.4]])g.drawImage(K.cool,-q.w/2+a,-q.H/2+b,q.w,q.H);g.globalAlpha=1}g.restore();
  item(g,t,A,K,{...q,lit:p,size:.9,glow:.8});
  if(p)front(g,t,A,K,q,p);else{const s=sm(B.ignite-.26,B.ignite,t),b=(A.item.grip[1]-.13-.5)*q.H;if(s)add(g,()=>orb(g,K.gi,q.x-sin(q.r)*b,q.y+cos(q.r)*b,q.w*.8*s,q.w*.6*s,s))}
 });
 if(q.P>0)embers(g,t*1.7,{x:196,y:720,w:420,H:720,n:30,c:K.i.hot,up:80*q.P,s:1.2*q.P})}
// currents of energy poured up from the hole: each is a bundle of split hairs winding round the path, near ones thicker and faster
function currents(g,t,K,{vx,vy,u,a,v}){if(a<=.01)return;const n=11,V=[];for(let k=0;k<n;k++){const s=k*6.1,z=.35+1.25*h(s),sd=k%2?1:-1,f0=h(s*2)+v*.00062*(.7+.6*z),f=fr(f0),c=floor(f0),q=s+c*3.7,len=.28+.34*h(q*3);V.push({s:q,z,sd,f:f*(1+len),len})}V.sort((a,b)=>a.z-b.z);
 const at=(o,x,off)=>{const y=vy-880*pow(x,1.25),wide=(26+o.z*175*pow(x,1.05))*(.75+.5*h(o.s*4)),wind=sin(x*(3.2+2.2*h(o.s*5))+o.s-t*.9);return[vx+o.sd*wide*(1.02+.6*wind)+off*(.25+x)*(1+.5*sin(x*9+off+o.s)),y+off*.35]};
 for(const[col,al,wd,m0]of[[K.c.deep,.5,2.6,0],[K.c.main,.8,.9,1],[K.c.core,.75,.38,2]])ink(g,col,al*a,()=>V.forEach((o,k)=>{for(let m=0;m<5;m++){const b=o.s+m*2.3+m0*11,off=(h(b)-.5)*30*o.z,hd=o.f-.16*h(b*2),tl=hd-o.len*(.35+.65*h(b*3)),x0=max(0,tl),x1=min(1.15,hd);if(x1-x0<.03)continue;const P=[];for(let i=0;i<=11;i++)P.push(at(o,mix(x0,x1,i/11),off));ribbon(g,P,wd*o.z*(.3+1.3*h(b*4)**2),.55,b)}}))}
// smear: threads pulled off the real edge of the blade along the way it has really just come, in uneven clumps
function smear(g,t,A,K,q,a){if(a<=.01)return;const om=abs(pose(t+.004,A).r-pose(t-.004,A).r)/.008,T=min(.011,2.3/13/max(1,om)),back=[];for(let i=0;i<=13;i++){const s=t-i*T,p=pose(max(B.rise,s),A);back.push([p.x,p.y+(lift(t)-lift(max(B.rise,s)))*.03,p.r,p.H,p.w])}
 const pt=(i,rad,side)=>{const k=min(12,floor(i)),f=i-k,[x,y,r,H,w]=back[k].map((v,j)=>mix(v,back[k+1][j],f)),c=cos(r),s=sin(r),X=side*w,Y=-rad*H;return[x+X*c-Y*s,y+X*s+Y*c]};
 for(const[col,al,wd,z,n]of[[K.i.deep,.75,3.6,0,60],[K.i.main,.85,1.7,1,74],[K.i.hot,.85,.7,2,44]])ink(g,col,al*a,()=>{for(let k=0;k<n;k++){const s=k*3.3+z*41,cl0=[.46,.4,.27,.16,-.4,-.46][floor(h(s)*5.99)],rad=cl(cl0+(h(s*2)-.5)*(cl0>.1&&cl0<.45?.1:.05),-.49,.485),tip=rad>-.1,flick=.55+.45*sin(t*13+s*3),len=(tip?1:.6)*(2+10*h(s*3)**1.5)*flick,st=.12+h(s*5)*1.1*(h(s*6)>.5?1:.2),P=[];for(let i=0;i<=11;i++){const f=st+len*i/11;if(f>13)break;P.push(pt(f,rad*(1-.022*i*h(s*7)),-.13*(1-abs(rad))*(1-i/11)+(h(s*8)-.5)*.06))}if(P.length>4)ribbon(g,P,wd*(.35+1.5*h(s*4)**2)*(tip?1:.7),.5,s)}})}
// heat torn upward on both sides while the fire climbs
function sweep(g,t,K,q){g.save();g.translate(196,350);g.rotate(q.r);add(g,()=>{for(const[col,a,s,z]of[[K.i.deep,.35,6,0],[K.i.main,.55,1.7,1],[K.i.hot,.6,.6,2]])ink(g,col,a*(.2+q.f),()=>{for(let k=0;k<22;k++){const u=k*4.3+z*20,sd=k%2?1:-1,ph=fr(t*(1.3+.6*h(u*5))+h(u)),X=sd*(q.w*.27+130*h(u*2)**1.5),P=[];for(let i=0;i<=10;i++){const y=470-ph*1050-i*(12+22*h(u*3));P.push([X+sd*18*sin(y*.012+u)+sd*i*1.6,y])}ribbon(g,P,s*(.4+h(u*4)),.5,u)}})});g.restore()}
function front(g,t,A,K,q,p){const{w,H}=q,base=(A.item.grip[1]-.1)*H,yy=mix(base,-H*.03,p)-H/2;g.save();g.translate(q.x,q.y);g.rotate(q.r);add(g,()=>{orb(g,K.gi,0,yy,190,130,.75);orb(g,K.gi,0,yy+20,80,70,.8)});const nar=1-.8*p*p*p;
 for(const[col,s,z]of[[K.i.main,1.25,0],[K.i.hot,.85,1],[K.i.core,.5,2]])ink(g,col,.92,()=>{for(let k=0;k<50;k++){const b=k*2.9+z*50,ph=fr(t*(3+2*h(b))+h(b*3)),u=(h(b*2+floor(t*(3+2*h(b))+h(b*3)))-.5)*2,e=sin(PI*pow(ph,.6));curl(g,u*w*.21*nar,yy+36-28*abs(u)-ph*26,(24+110*h(b*4)**1.6*(1-abs(u)*.4))*(z==2?.6:1)*s*e*(.45+.55*sm(0,.3,p)),(.7+1.9*h(b*5)**2)*s,u*.3+.12*sin(t*9+b),(h(b*6)-.5)*1.6)}});g.restore()}
function settle(g,t,A,K){const e=t-B.settle,q=1-exp(-e*5.5),b=sin(t*2.4),x=200,y=306+2.5*b*sm(.3,1,e)+20*(1-q),w=mix(212,146,q),r=mix(-.36,-.2,q)+.008*sin(t*2),H=w*A.im.item.height/A.im.item.width;
 place(g,t,A,K,{x:196,y:350-lift(t)-60*(1-q),z:1.16-.13*q,r:-.03*(1-q),warm:.75+.08*b+.25*(1-q)},()=>{
 g.save();g.translate(x,y);g.rotate(r);add(g,()=>{for(const[c,a,s,z]of[[K.i.deep,.34,6,0],[K.i.main,.5,2.1,1],[K.i.hot,.6,.7,2]])ink(g,c,a,()=>{for(let k=0;k<20;k++){const u=k*4.9+z*17,sd=k%2?1:-1,p=fr(t*(.5+.35*h(u))+h(u*2)),X=sd*w*(.24+.42*h(u*3)),L=H*(.14+.24*h(u*4))*sin(p*PI),P=[];for(let i=0;i<=11;i++){const v=i/11,Y=H*.2-p*H*.6-L*v;P.push([X*(1-p*.3)+sd*w*.07*sin(Y*.028+t*3+u)*(.4+v),Y])}ribbon(g,P,s*(.4+h(u)),.5,u)}})});g.restore();
 item(g,t,A,K,{x,y,w,r,lit:1,size:1.1+.5*(1-q)});
 embers(g,t,{x:x-20,y:560,w:260,H:540,n:34,c:K.i.hot,s:1.1});embers(g,t,{x:196,y:640,w:420,H:560,n:16,c:K.i.main,s:1.5,seed:60})},0);letgo(g,A,K.i.main,e/.26,-PI/2-.36,5)}
function rise(g,t,A,K){climb(g,t,A,K);letgo(g,A,K.c.main,(t-B.rise)/.24,-PI/2+.33,2)}
const shots=[[B.settle,settle],[B.flare,flare],[B.rise,rise],[B.burst,burst],[-1,vault]];
/* Call once before playing: paints the place and the tinted copies, so the first frame is not late. */
export const prepare=A=>{kit(A)};
export function draw(g,t,{W,H,A}){const K=kit(A),s=max(W/393,H/700);t=cl(t,0,duration);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.translate(W/2,H/2);g.scale(s,s);g.translate(-196.5,-350);shots.find(([a])=>t>=a-1e-6)[1](g,t,A,K);g.restore()}
