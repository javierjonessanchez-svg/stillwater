// The new chest on its own: lava travels through its cracks, heat rises, it strains, opens, and settles.
import{put}from'../assets.js';
export const chest='volcanic',duration=6.4,beats={strain:2.0,hit:2.75,release:3.23};
const{sin,cos,PI,floor,hypot,max,min,exp}=Math,h=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)},cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const mk=(w,H)=>{const c=document.createElement('canvas');c.width=w;c.height=H;return c};let B,F;
const tongue=(g,P,w,c)=>{const n=P.length-1,L=[],R=[];for(let i=0;i<=n;i++){const p=P[max(0,i-1)],q=P[min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1,k=w*min(1,.2+i/n*3)*(1-i/n)**.9*.5;L.push([P[i][0]-dy/d*k,P[i][1]+dx/d*k]);R.push([P[i][0]+dy/d*k,P[i][1]-dx/d*k])}g.fillStyle=c;g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.fill()};
// painted place: night sky, two ridges, broken ground
function place(W,H){const c=mk(W*2,H*2),g=c.getContext('2d');g.scale(2,2);const s=g.createLinearGradient(0,0,0,H*.66);s.addColorStop(0,'#0d1430');s.addColorStop(.6,'#27305c');s.addColorStop(1,'#6b3f55');g.fillStyle=s;g.fillRect(0,0,W,H);
 for(let i=0;i<7;i++){const y=H*(.10+.075*i),x=W*(h(i)*1.1-.1);g.fillStyle=i%2?'#343c6c':'#46406e';g.beginPath();g.moveTo(x-W*.5,y);for(let k=0;k<=12;k++)g.lineTo(x-W*.5+W*k/12,y-9*sin(PI*k/12)*(1+h(i*31+k)));for(let k=12;k>=0;k--)g.lineTo(x-W*.5+W*k/12,y+3*h(i*17+k));g.fill()}
 [['#33284a',.55,60,3],['#1f1b36',.62,46,9]].forEach(([c,y,a,q])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/22)g.lineTo(x,H*y-a*(.3+.7*h(q+floor(x/(W/8))))-8*h(x+q));g.lineTo(W,H);g.fill()});
 g.fillStyle='#17142a';g.fillRect(0,H*.63,W,H);for(let i=0;i<46;i++){const y=H*(.64+.36*h(i)**1.4),k=(y/H-.6)*3,x=W*h(i*3.3),w=30+120*k*h(i*5);g.fillStyle=i%3?'#211c39':'#100e20';g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.4,y-7*k-2);g.lineTo(x+w,y-3*k);g.lineTo(x+w*.8,y+6*k);g.fill()}return c}
const root=(g,P,w,c)=>{const n=P.length-1,L=[],R=[];for(let i=0;i<=n;i++){const p=P[max(0,i-1)],q=P[min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1,v=i/n,k=w*(1+.35*sin(PI*min(1,v*2.2)))*(1-v)**.85;L.push([P[i][0]-dy/d*k,P[i][1]+dx/d*k]);R.push([P[i][0]+dy/d*k,P[i][1]-dx/d*k])}g.fillStyle=c;g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.fill()};
// ---- impact frames
const INK='#05060e',PALE='#f7f1e2',HOT='#ff6b14',RED='#8e1c10';
// a brush wedge thrown out from a point: thin at the source, wide and torn at the far end
const wedge=(g,x,y,a,r0,r1,w,c,s)=>{const ux=cos(a),uy=sin(a),P=(d,o)=>[x+ux*d-uy*o,y+uy*d+ux*o];g.fillStyle=c;g.beginPath();g.moveTo(...P(r0,0));const n=9;for(let i=1;i<=n;i++){const v=i/n;g.lineTo(...P(r0+(r1-r0)*v,-w*v**1.35*(1+.22*(h(s+i)-.5))))}for(let i=0;i<=7;i++)g.lineTo(...P(r1*(1+(i%2?.10:-.16)*h(s+i*3)),-w+2*w*i/7));for(let i=n;i>=1;i--){const v=i/n;g.lineTo(...P(r0+(r1-r0)*v,w*v**1.35*(1+.22*(h(s+i+40)-.5))))}g.closePath();g.fill()};
// force has a direction: a few heavy masses leaning one way, hair lines gathered beside them, empty space elsewhere
const force=(g,x,y,dir,spread,n,R,c,s,k=1)=>{for(let i=0;i<n;i++){const q=h(s+i*1.7),a=dir+(q*2-1)*spread*(.35+.65*h(s+i)),big=i<n*.35;wedge(g,x,y,a,R*(.10+.25*h(s+i*5)),R*(.75+.5*h(s+i*3)),(big?R*.10*(.6+h(s+i*2)):R*.012*(.4+h(s+i*4)))*k,c,s+i*9)}};
const slab=(g,x,y,z,r,s,c,e)=>{g.save();g.translate(x,y);g.rotate(r);const P=[];for(let i=0;i<7;i++){const a=i/7*6.283+h(s+i)*.5;P.push([cos(a)*z*(.7+.5*h(s+i*2)),sin(a)*z*(.45+.4*h(s+i*3))])}g.fillStyle=c;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.fill();g.fillStyle=e;g.beginPath();g.moveTo(...P[4]);g.lineTo(...P[5]);g.lineTo(P[5][0]*.62,P[5][1]*.5);g.lineTo(P[4][0]*.7,P[4][1]*.6);g.fill();g.restore()};
const inkfire=(g,x,y,half,tall,n,s,cols)=>cols.forEach(([c,k,ws])=>{for(let j=0;j<n;j++){const u=j/(n-1)*2-1,len=tall*k*(1-.55*u*u)*(.65+.5*h(j+s)),P=[];for(let q=0;q<=14;q++){const v=q/14;P.push([x+u*half+u*half*.9*v*v+sin(v*5+j*1.7+s)*tall*.05*v*(1+v),y-v*len])}root(g,P,half/n*ws,c)}});
// the front wall of an open chest, drawn again over whatever rises out of it
const front=(g,img,o,E)=>{const h=o.w*img.height/img.width,X=a=>(a-o.p[0])*o.w,Y=b=>(b-o.p[1])*h;g.save();g.translate(o.x,o.y);g.rotate(o.r||0);g.beginPath();g.moveTo(X(-.1),Y(1.1));for(const[a,b]of E)g.lineTo(X(a),Y(b));g.lineTo(X(1.1),Y(1.1));g.clip();g.drawImage(img,X(0),Y(0),o.w,h);g.restore()};
const RIM=[[-.1,.575],[.19,.633],[.545,.585],[.555,.525],[.655,.525],[.665,.57],[1.1,.55]],LOWRIM=[[-.1,.45],[.17,.45],[.535,.468],[.545,.435],[.66,.435],[.67,.475],[1.1,.485]];
// the chest splitting from the lock: jagged tapered cracks that fork, uneven in length, each with a black edge
const shards=(g,x,y,r0,r1,s)=>{const arm=(px,py,a,L,w,q,d)=>{const P=[[px,py]];let A=a;const n=7;for(let i=1;i<=n;i++){A=a+(i%2?1:-1)*(.35+.45*h(q+i*3));px+=cos(A)*L/n;py+=sin(A)*L/n;P.push([px,py]);if(d&&i==3+(q%2|0))arm(px,py,a+(h(q)>.5?.75:-.75),L*.5,w*.55,q+5,0)}for(const[c,k,m]of[[INK,2.1,1.5],[PALE,1,0]]){g.fillStyle=c;g.beginPath();P.forEach((p,i)=>{const v=(w*k)*(1-i/n)**.8+m*(i<n);g[i?'lineTo':'moveTo'](p[0]-v*sin(a),p[1]+v*cos(a))});for(let i=n;i>=0;i--){const v=(w*k)*(1-i/n)**.8+m*(i<n);g.lineTo(P[i][0]+v*sin(a),P[i][1]-v*cos(a))}g.fill()}};
 [[-1.95,1.25],[-.75,1],[.25,.75],[1.75,.62],[2.75,.95]].forEach(([a,k],i)=>arm(x+cos(a)*r0*.7,y+sin(a)*r0*.7,a+.15*(h(i)-.5),r1*k*1.25,r0*.20*k,i*7+2,1))};
function hit(g,u,{W,H,A}){const D=A.d3,s=floor(u*24)*13+3,img=D.open[0].img,R=H*.95;g.save();
 if(u<.11){ // 1 contact: from the ground, the chest looms, light bites out of the lock
  const z=1+.5*u;g.fillStyle=RED;g.fillRect(0,0,W,H);const x=W*.52,y=H*.50;force(g,x,y,-1.25,1.0,13,R,INK,s);force(g,x,y,-2.0,.7,9,R,HOT,s+70,.55);g.fillStyle=INK;g.beginPath();g.moveTo(0,H);g.lineTo(0,H*.70);for(let i=0;i<=10;i++)g.lineTo(W*i/10,H*(.70-.05*i/10)+8*h(i+s));g.lineTo(W,H);g.fill();
  put(g,D.low.shut.ink,{x:W*.46,y:H*.76,w:W*1.52*z,p:[.5,.735],r:-.10});{const w=W*1.52*z,dx=.106*w,dy=-.25*w*1.02,lx=W*.46+dx*cos(.1)+dy*sin(.1),ly=H*.76-dx*sin(.1)+dy*cos(.1);shards(g,lx,ly,w*.045,w*(.10+1.3*u),s)}
  [[.08,.86,46,.4],[.93,.78,34,1.2],[.80,.93,62,2.2]].forEach(([a,b,q,o],i)=>slab(g,W*a,H*b-90*u,q,o+u*3,i*7+2,INK,HOT))}
 else if(u<.19){ // 2 reversed, inside the lock: black everywhere, only the ember and the seam
  const v=u-.11;g.fillStyle=INK;g.fillRect(0,0,W,H);const x=W*.5,y=H*.47;put(g,D.open[0].ink,{x,y,w:W*(3.0+3*v),p:D.gem,r:.13});force(g,x,y,.13,.16,6,R*.8,PALE,s,.5);force(g,x,y,PI+.13,.14,5,R*.8,HOT,s+31,.7);force(g,x,y,-1.2,.5,7,R*.7,INK,s+50,.9);shards(g,x,y,W*.135,W*(.22+3.2*v),s+4)}
 else if(u<.28){ // 3 the lid is thrown: strong diagonal, lid huge at the lens
  const v=u-.19;g.fillStyle=HOT;g.fillRect(0,0,W,H);const x=W*.40,y=H*.72;force(g,x,y,-1.05,.62,14,R*1.15,INK,s,1.15);force(g,x,y,-1.0,.30,6,R*1.1,PALE,s+17,.6);g.fillStyle=INK;g.beginPath();g.moveTo(0,H);g.lineTo(0,H*.88);g.lineTo(W*.5,H*.86);g.lineTo(W,H*.93);g.lineTo(W,H);g.fill();
  {const o={x:W*.40,y:H*.93,w:W*1.0,p:[.5,D.foot],r:-.09};put(g,D.box.ink,o);inkfire(g,W*.42,H*.785,W*.29,H*.42,7,s*.01,[[INK,1.12,2.4],[HOT,1,1.9],[PALE,.8,1.25]]);front(g,D.box.ink,o,RIM)}
  put(g,D.lid.ink,{x:W*(.62+.5*v),y:H*(.25-.6*v),w:W*(1.55+2.2*v),p:[.5,.52],r:.62+1.2*v});slab(g,W*.10,H*(.42-v),44,1+v*4,5,INK,PALE);slab(g,W*.90,H*(.70-v),30,2+v*6,9,INK,PALE)}
 else{ // 4 eruption: the open chest far below, one ink flame fills the picture
  const v=u-.28;g.fillStyle=RED;g.fillRect(0,0,W,H);const x=W*.52,y=H*.70;force(g,x,y,-1.57,1.25,15,R*1.1,INK,s,1.2);g.fillStyle=INK;g.beginPath();g.moveTo(0,H);g.lineTo(0,H*.83);g.lineTo(W*.4,H*.80);g.lineTo(W,H*.85);g.lineTo(W,H);g.fill();
  const o={x:W*.5,y:H*.90,w:W*(1.16-.3*v),p:[.5,.89],r:.03};put(g,D.low.open.ink,o);inkfire(g,W*.51,H*.775,W*.29,H*(.70+.5*v),8,floor(u*24)*.7,[[INK,1.10,2.7],[HOT,1,2.2],[PALE,.80,1.5]]);
  front(g,D.low.open.ink,o,LOWRIM);for(let i=0;i<6;i++)slab(g,W*h(i*3+1),H*(.2+.55*h(i*5))-H*v*(.5+h(i)),12+30*h(i*7),i+v*5,i*11,INK,i%2?HOT:PALE)}
 g.restore()}
// the ink lets go: torn pieces are thrown up and out, uncovering the colour
function tear(g,v,{W,H}){if(v>=1)return;const e=1-(1-v)**2.2;for(let i=0;i<6;i++){const a=-1.57+[-1.15,-.62,-.2,.28,.7,1.2][i],w=[.17,.09,.20,.07,.15,.11][i]*W*(1-e);wedge(g,W*.52,H*.62,a,H*(.12+1.0*e),H*(.8+.6*e),w,i%3==1?RED:INK,i*13)}for(let i=0;i<8;i++){const a=-1.57+(h(i*3)*2-1)*1.3,d=H*(.15+.75*e)*(.5+.6*h(i));slab(g,W*.52+cos(a)*d*.8,H*.62+sin(a)*d+H*.35*v*v,(10+22*h(i*5))*(1-.6*v),i+v*5,i*11,INK,HOT)}}
export function draw(g,t,o0){const{W,H,A}=o0;if(t>=2.75&&t<3.23)return hit(g,t-2.75,o0);scene(g,t<2.75?t:t-.36,o0,t);if(t>=3.23)tear(g,(t-3.23)/.42,o0)}
function scene(g,t,{W,H,A}){B??=place(W,H);const D=A.d3,w=W*1.02,img=D.open[0].img,ih=w*img.height/img.width,x=W/2,fy=H*.70;
 const st=ss(2.0,2.5,t)*(1-ss(2.52,2.6,t)),op=cl((t-2.75)/.3),e=1-(1-op)**3,after=max(0,t-3.05),deg=62*e-9*(t>3.05?exp(-after*7)*sin(after*17):0),i=D.deg.reduce((b,d,k)=>Math.abs(d-deg)<Math.abs(D.deg[b]-deg)?k:b,0),heat=.55+.25*sin(t*2.1)+.6*st-.62*ss(2.52,2.66,t)*(1-ss(2.74,2.76,t))+.9*ss(2.75,2.95,t)*(1-.45*ss(3.3,4.6,t));
 const jolt=st*(1.5+2.5*st),jx=jolt*sin(t*61),sq=1-.035*st+.05*(t>2.75?exp(-(t-2.75)*8)*cos((t-2.75)*22):0),push=1+.05*ss(0,2.6,t)-.03*ss(2.75,3.1,t);
 g.save();g.translate(W/2,H*.58);g.scale(push,push);g.translate(-W/2,-H*.58);g.drawImage(B,-6*sin(t*.3)-8,0,W+16,H);
 // light on the ground and behind
 const gl=g.createRadialGradient(x,fy-ih*.35,10,x,fy-ih*.35,W*.75);gl.addColorStop(0,`rgba(255,110,30,${.34*heat})`);gl.addColorStop(.5,`rgba(220,60,20,${.13*heat})`);gl.addColorStop(1,'rgba(200,40,10,0)');g.fillStyle=gl;g.fillRect(-20,0,W+40,H);
 g.fillStyle='rgba(6,5,14,.75)';g.beginPath();g.ellipse(x+4,fy-ih*.115,w*.46,ih*.075,-.06,0,7);g.fill();
 // fire: one body made of rooted tongues that overlap, in three flat layers; every tongue bends on the same rising current
 const fire=(cx,by,half,tall,n,seed,cols,tilt=0)=>{cols.forEach(([c,k,ws],L)=>{for(let j=0;j<n;j++){const u=n>1?j/(n-1)*2-1:0,mid=1-.62*u*u,f=.72+.20*sin(t*(3.1+h(j+seed))+j*2.3+seed)+.12*sin(t*7.3+j*4.1),len=tall*k*mid*f,x0=cx+u*half*(1-.10*L),y0=by+tilt*u+4*L,P=[];for(let q=0;q<=16;q++){const v=q/16,hh=v*len;P.push([x0-u*half*.34*v*v+(sin(hh*.022-t*5.2+j*1.3+seed)*.5+sin(hh*.011-t*3.1+seed)*.8)*tall*.075*v*(1+v),y0-hh])}root(g,P,half/n*ws*(1.25-.25*Math.abs(u)),c)}});
  // small licks that break off the tips and die quickly
  for(let k=0;k<4;k++){const ph=(t*.9+k/4+h(seed+k))%1,u=h(k+seed+floor(t*.9+k/4+h(seed+k)))*1.2-.6,y=by-tall*(.62+.5*ph),P=[],z=tall*.17*(1-ph);for(let q=0;q<=8;q++)P.push([cx+u*half*(.8-.3*ph)+sin(q*.5-t*5+k)*z*.22*(q/8),y-q/8*z]);if(ph>.05)tongue(g,P,z*.36,cols[0][0])}};
 const lick=ss(0,.6,t)*(.75+.8*st)*(1-ss(2.52,2.64,t));if(lick>.02)fire(x+w*.04,fy-ih*.52,w*.30,ih*.19*lick,9,3,[['#8f1f14',1.25,1.5],['#e2500f',.95,1.15],['#ffa02e',.55,.8]],-ih*.02);
 const o={x:x+jx,y:fy,w,p:[.5,D.foot],sx:1/sq,sy:sq},pic=D.open[i];put(g,pic.img,o);
 // lava: one bright wave after another runs from the lock outward through the cracks
 F??=mk(pic.glow.width,pic.glow.height);const f=F.getContext('2d'),fw=F.width,fh=F.height;f.globalCompositeOperation='source-over';f.clearRect(0,0,fw,fh);f.drawImage(pic.glow,0,0,fw,fh);f.globalCompositeOperation='source-in';const cx=D.gem[0]*fw,cy=D.gem[1]*fh,q=(t*.55)%1,r=f.createRadialGradient(cx,cy,0,cx,cy,fw*.62);for(let k=0;k<=12;k++){const d=k/12,v=(.5+.5*cos((d*1.6-q)*2*PI))**3;r.addColorStop(d,`rgba(255,${200+55*v|0},${90+140*v|0},${cl(.10+.9*v*heat)})`)}f.fillStyle=r;f.fillRect(0,0,fw,fh);
 g.save();g.globalCompositeOperation='lighter';put(g,F,o);g.restore();
 // light and fire pouring out once it is open, in front of the lid but behind the front wall
 const out=t<2.78?0:(1-exp(-(t-2.78)*9))*(1+.55*exp(-(t-2.78)*3.2));if(out>0){fire(x+w*.03,fy-ih*.365,w*.29,ih*.66*out,8,11,[['#8f1f14',1.18,1.75],['#e2500f',1,1.4],['#ff9a22',.74,1.05],['#ffe08a',.42,.7]],-ih*.015);
  g.save();g.beginPath();const X=a=>x+(a-.5)*w,Y=b=>fy+(b-D.foot)*ih;g.moveTo(X(0),Y(.575));g.lineTo(X(.19),Y(.633));g.lineTo(X(.545),Y(.585));g.lineTo(X(.555),Y(.525));g.lineTo(X(.655),Y(.525));g.lineTo(X(.665),Y(.57));g.lineTo(X(1),Y(.55));g.lineTo(X(1),Y(1));g.lineTo(X(0),Y(1));g.clip();put(g,D.box.img,o);g.globalCompositeOperation='lighter';put(g,F,{...o,a:.8});g.restore()}
 // embers drift with the same current
 for(let k=0;k<60;k++){const ph=(t*(.12+.16*h(k))+h(k*9))%1,ex=W*h(k*2.7)+22*sin(ph*7+k),ey=fy-H*.62*ph+10,a=sin(PI*ph)*(.4+.6*heat),z=1+2.2*h(k*4);g.globalAlpha=cl(a);g.fillStyle=k%3?'#ff8a2a':'#ffd27a';g.beginPath();g.ellipse(ex,ey,z*.55,z*1.5,sin(t*2+k)*.6,0,7);g.fill()}g.globalAlpha=1;g.restore()}
