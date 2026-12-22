// What moves in a scene: water, fires, smoke, lights, boats, flocks, skaters. One canvas, over the card you're on, at about 30 frames a second.
// It stops when the card, the page or the phone is out of sight, and never runs for people who ask for less motion.
const calm=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
let cv=null,g=null,src=null,S=null,raf=0,last=0,t0=0,K=1,ice=null,on=true;
import {PLACES} from './places.js';
import {setMoving} from './scene.js';
const {sin,cos,PI,abs,min,max,random:rnd,round,floor}=Math,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),fade=(h,a)=>`rgba(${rgb(h).join()},${a})`,mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((n,i)=>round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('')};
const dots={};const dot=c=>dots[c]??=(()=>{const e=document.createElement('canvas');e.width=e.height=64;const x=e.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);for(const[o,a]of[[0,1],[.18,.55],[.42,.18],[.7,.05],[1,0]])q.addColorStop(o,fade(c,a));x.fillStyle=q;x.fillRect(0,0,64,64);return e})();
const glow=(x,y,r,c,a)=>{if(a<=0)return;g.globalAlpha=min(1,a);g.drawImage(dot(c),x-r,y-r,r*2,r*2);g.globalAlpha=1};
const wob=(t,p)=>.5+.5*sin(t*1.3+p)*sin(t*.71+p*2.3); // slow and never quite regular
const flick=(t,p)=>.78+.13*sin(t*9+p)+.09*sin(t*23+p*3); // a small flame
const pt=(...a)=>{g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const oval=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const line=(w,...a)=>{g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
const at=(x,y,k,f,flip=1)=>{g.save();g.translate(x,y);g.scale(k*flip,k);f();g.restore()};
const twice=(L,f,a=.2)=>{f();g.save();g.globalAlpha=a;g.translate(0,L*2);g.scale(1,-1);f(true);g.restore()}; // and its reflection

/* ---------- water ---------- */
function water(t){const{W,H,L}=S,D=(H-L)*.86,st=1.5,fz=S.ice?front(t):0;
  g.save();g.beginPath();g.rect(0,L+fz,W,H-L-fz);g.clip();
  for(let y=max(1,floor(fz/st)*st);y<D;y+=st){const u=y/D,a=(1+u*4.5)*(1-u*.35),dx=sin(y*.115-t*1.5)*a+sin(y*.047+t*.8)*a*.7,dy=sin(y*.09-t*1.1)*1.1;g.drawImage(src,0,max(L,L+y+dy)*S.k,src.width,st*S.k,dx,L+y,W,st+.6)}
  g.fillStyle=S.light;for(const p of S.glints){const c=(t*p.s+p.p)%1,u=p.u;g.globalAlpha=sin(c*PI)*p.a;const w=p.w*(.6+.4*sin(c*PI));oval(S.sunX+p.x*W*(.05+u*.3)+sin(t*.6+p.p*9)*4,L+2+u*D,w/2,.7+u*.7)}g.globalAlpha=1;g.restore()}
/* ---------- ice: creeps out from the shore, then there's skating on it ---------- */
const front=t=>S.ice?S.iceTo*(1-(1-min(1,max(0,(t-1.2)/7)))**2.2):0;
function makeIce(){const{W}=S,h=S.iceTo;ice=document.createElement('canvas');ice.width=W*K;ice.height=h*K;const x=ice.getContext('2d');x.scale(K,K);let q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(196,218,236,.42)');q.addColorStop(.45,'rgba(170,198,222,.2)');q.addColorStop(1,'rgba(160,190,216,.06)');x.fillStyle=q;x.fillRect(0,0,W,h);
  for(let i=0;i<26;i++){const y=h*rnd()**1.4,w=W*(.1+rnd()*.35);x.fillStyle=`rgba(255,255,255,${.03+rnd()*.07})`;x.beginPath();x.ellipse(rnd()*W,y,w/2,.8+y/h*2.2,0,0,7);x.fill()}
  x.strokeStyle='rgba(255,255,255,.34)';x.lineCap='round';for(let i=0;i<9;i++){let a=rnd()*W,b=h*rnd()*.7,d=rnd()*.6-.3;x.lineWidth=.5+rnd()*.6;x.beginPath();x.moveTo(a,b);for(let j=0;j<7;j++){a+=(rnd()*26+8)*(i%2?1:-1);b+=(rnd()-.45+d)*7;x.lineTo(a,b)}x.stroke()}
  S.edge=Array.from({length:15},()=>rnd())}
function frost(t){if(!S.ice)return;const f=front(t),{W,L}=S;if(f<=0)return;const p=f/S.iceTo;g.save();g.beginPath();g.moveTo(0,L);g.lineTo(W,L);const n=S.edge.length-1,e=i=>L+f*(1-.3*S.edge[i]*(1-p*.6));g.lineTo(W,e(n));for(let i=n-1;i>=0;i--)g.quadraticCurveTo((i+.6)*W/n,e(i)+f*.05,i*W/n,e(i));g.closePath();g.clip();g.drawImage(ice,0,L,W,S.iceTo);g.restore();
  if(p<.98){g.strokeStyle=`rgba(255,255,255,${.5*(1-p)})`;g.lineWidth=1.1;g.beginPath();for(let i=0;i<=n;i++)i?g.quadraticCurveTo((i-.4)*W/n,e(i)+f*.05,i*W/n,e(i)):g.moveTo(0,e(0));g.stroke()}
  for(const s of S.trails){const a=t-s.t;if(a>5)continue;g.strokeStyle=`rgba(255,255,255,${.5*(1-a/5)})`;line(.8,[s.x,s.y],[s.x2,s.y2])}if(S.trails.length>90)S.trails.splice(0,30)}
const COAT=['#c23b42','#2f7d6b','#3f63a8','#d49a3a','#8a4d8c'];
function skater(t,i){const{W,L}=S,q=i*2.1,ry=S.iceTo*(.13+.05*i),cy=L+S.iceTo*(.3+.17*i),rx=W*(.27-.03*i),w=.42-.05*i,a=t*w*(i%2?-1:1)+q,cx=W*(.44+.05*sin(i*4)),x=cx+cos(a)*rx,y=cy+sin(a)*ry,dir=-sin(a)*(i%2?-1:1)>0?1:-1,h=S.H*(.026+.012*(y-L)/S.iceTo)*(i===1?.78:1),st=sin(t*2.6+q);
  const o=S.sk[i];if(o&&t-o.t>.12){S.trails.push({t,x:o.x,y:o.y,x2:x,y2:y});S.sk[i]={t,x,y}}else if(!o)S.sk[i]={t,x,y};
  return{y,f(){g.fillStyle='rgba(20,40,70,.22)';oval(x,y+1,h*.24,h*.05);at(x,y,h/40,()=>{ // drawn 40 tall, facing right
    g.rotate(.13+.04*st);g.strokeStyle='#22304a';line(4.4,[0,-17],[3+4*st,-9],[4+5*st,-1]);line(4.4,[-1,-17],[-6-5*max(0,st),-10],[-11-8*max(0,st),-4-4*max(0,st)]);g.strokeStyle='#dfe9f2';line(1.3,[0+5*st,0],[9+5*st,0]);
    g.fillStyle=COAT[i%5];g.beginPath();g.moveTo(-5.500,-15);g.quadraticCurveTo(-6,-28,0,-30);g.quadraticCurveTo(6,-28,5.500,-15);g.closePath();g.fill();g.strokeStyle=COAT[i%5];line(3.6,[-1,-27],[-8,-22-3*st],[-13,-20-4*st]);line(3.6,[1,-27],[8,-22+3*st],[13,-23+4*st]);
    g.fillStyle='#e9bd98';oval(1,-34.500,4.300,4.600);const sc=COAT[(i+2)%5];g.fillStyle=sc;g.beginPath();g.arc(.6,-35.800,4.900,PI,0);g.fill();g.fillStyle='#fff';g.fillRect(-4.600,-36.600,10.400,1.900);oval(-.5,-41.500,1.900,1.900);
    g.strokeStyle=sc;line(2.600,[-3,-29.500],[-10,-28+1.500*sin(t*7+q)],[-17,-29+3*sin(t*6+q)])},dir)}}}

/* ---------- fire, smoke, lights ---------- */
function fire(t,x,y,h){const big=.72+.28*sin(t*.22)+.06*sin(t*3.1),k=h*big;glow(x,y-k*.5,h*3.4*(.92+.08*flick(t,1)),'#ff9a3c',.42*flick(t,2));glow(x,y-k*.4,h*1.3,'#ffd27a',.55*flick(t,5));
  g.strokeStyle='#2a1810';line(h*.13,[x-h*.42,y],[x+h*.3,y-h*.16]);line(h*.13,[x+h*.42,y],[x-h*.3,y-h*.16]);
  for(const[c,w,s,p]of[['#e8541f',.36,1,0],['#ff9130',.27,.8,2],['#ffd45e',.17,.56,4],['#fff3c4',.08,.3,6]]){g.fillStyle=c;g.globalAlpha=.88;g.beginPath();g.moveTo(x-h*w,y-h*.06);const top=y-k*s*(1+.14*sin(t*8+p)),sw=h*.12*sin(t*5.300+p);g.bezierCurveTo(x-h*w*1.250,y-k*s*.45,x-h*w*.25+sw*.5,y-k*s*.55,x+sw,top);g.bezierCurveTo(x+h*w*.35+sw*.4,y-k*s*.5,x+h*w*1.300,y-k*s*.42,x+h*w,y-h*.06);g.closePath();g.fill()}g.globalAlpha=1;
  for(let i=0;i<9;i++){const c=(t*(.32+i*.031)+i*.37)%1;g.globalAlpha=(1-c)*.95;g.fillStyle=i%3?'#ffb347':'#fff0b8';oval(x+sin(i*5+t*1.7)*h*.34*(c+.2),y-k*.6-c*h*2.6,h*.028,h*.028)}g.globalAlpha=1;smoke(t,x,y-k*1.1,h*.5,.16)}
function smoke(t,x,y,r,a){for(let i=0;i<8;i++){const c=(t*.085+i/8)%1,s=r*(.45+c*2.200);glow(x+c*c*r*4.500+sin(t*.7+i*2+c*3)*r*.4*c,y-c*r*8,s,'#dfe6ee',a*sin(min(1,c*4)*PI/2)*(1-c))}}
function treeLights(t){const C=['#ffd98a','#ff6a5c','#7fe0a2','#8cc8ff','#ffb84d'];for(const b of S.bulbs){ // each colour takes its turn, brighter and dimmer
    const turn=floor(t/2.6+b.i*.2),m=(t/2.6+b.i*.2)%1,c=C[(b.i+turn)%5],a=.35+.65*wob(t*2.2,b.i*1.9),e=min(1,m*4)*min(1,(1-m)*4);glow(b.x,b.y,b.h*.085,c,.95*a*e);g.globalAlpha=(.4+.6*a)*e;g.fillStyle=c;oval(b.x,b.y,b.h*.013,b.h*.013);g.fillStyle='#fff';oval(b.x,b.y,b.h*.005,b.h*.005);g.globalAlpha=1}
  for(const s of S.stars2){const a=.5+.5*sin(t*1.4);glow(s.x,s.y,s.r*(5+2*a),'#ffe6a8',.35+.35*a);g.strokeStyle=fade('#fff6d8',.25+.4*a);for(let i=0;i<4;i++){const r=s.r*(1.6+1.3*a),q=i*PI/4+t*.05;line(.8,[s.x-cos(q)*r,s.y-sin(q)*r],[s.x+cos(q)*r,s.y+sin(q)*r])}}}
function windows(t){S.lamps.forEach((w,i)=>{const slow=sin(t*.16+i*1.7)>-.82?1:.1;glow(w.x,w.y,w.r*(2.300+.35*flick(t,i)),i%3?'#ffc26a':'#ffd98f',.6*flick(t*.6,i*2)*slow);if(slow<1){g.fillStyle='rgba(14,16,30,.62)';g.fillRect(w.x-w.r*.42,w.y-w.r*.5,w.r*.84,w.r)}})}
function guideStar(t){const s=S.guide;if(!s)return;const a=.5+.5*sin(t*.9),r=S.H*(.05+.022*a);glow(s.x,s.y,S.H*(.11+.03*a),'#fff0c4',.3+.25*a);g.strokeStyle=fade('#fff8e0',.35+.4*a);for(const[q,k]of[[0,1],[PI/2,1.7],[PI/4,.45],[-PI/4,.45]])line(1.1,[s.x-cos(q)*r*k,s.y-sin(q)*r*k],[s.x+cos(q)*r*k,s.y+sin(q)*r*k])}
function twinkle(t){g.fillStyle='#fff';for(const s of S.stars)if(s.p<9){g.globalAlpha=max(0,sin(t*(.8+s.p*.12)+s.p*5))*.85;oval(s.x,s.y,s.r*1.250,s.r*1.250)}g.globalAlpha=1;const c=(t+S.pick%17)%19;if(c<.9&&S.mood==='night'){const x=S.W*(.15+(S.pick%50)/100)+c*S.W*.42,y=S.H*.07+c*S.H*.085;const q=g.createLinearGradient(x-54,y-24,x,y);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,`rgba(255,255,255,${.8*sin(c/.9*PI)})`);g.strokeStyle=q;line(1.300,[x-54,y-24],[x,y])}}

/* ---------- people and animals: drawn small, lit from the sun's side ---------- */
const robe=(c,rim)=>{g.fillStyle=c;g.beginPath();g.moveTo(-3.500,-31);g.quadraticCurveTo(-8,-20,-7.500,0);g.lineTo(7.500,0);g.quadraticCurveTo(7,-20,3.500,-31);g.closePath();g.fill();g.strokeStyle=rim;line(1,[4,-30],[7,-14],[7.300,-1])};
function person(t,x,y,h,c,{walk=0,staff=0,sit=0,flip=1,p=0,cloth='#e9dcc0'}={}){const st=walk?sin(t*4+p):0;at(x,y-(walk?abs(st)*h*.02:0),h/40,()=>{if(sit){g.fillStyle=c;g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(-10,-17,-2,-22);g.quadraticCurveTo(6,-20,13,-5);g.lineTo(13,0);g.closePath();g.fill();g.strokeStyle=c;line(3.200,[1,-17],[8,-13],[13,-14+sin(t*1.1+p)]);g.translate(1,9)}
    else{if(walk){g.strokeStyle=mix(c,'#000000',.4);line(2.600,[0,-8],[4*st,0]);line(2.600,[0,-8],[-4*st,0])}g.transform(1,0,st*.05,1,0,0);robe(c,fade(S.light,.4))}
    g.fillStyle=mix('#a9744e',S.near,.15);oval(1,-35,3.500,4);g.fillStyle=cloth;g.beginPath();g.moveTo(4.500,-37);g.quadraticCurveTo(3,-41.500,-1,-40.500);g.quadraticCurveTo(-5.500,-38,-5,-28);g.lineTo(-.5,-30);g.quadraticCurveTo(-2,-36,4.500,-37);g.fill();
    if(staff){g.strokeStyle=mix('#8a6238',S.light,.25);line(1.500,[10+st*1.500,0],[8,-36]);g.beginPath();g.arc(10.200,-37,2.300,PI,.4);g.stroke();g.strokeStyle=c;line(3,[2,-26],[8.500,-22])}},flip)}
function sheep(t,x,y,h,p,flip,c='#efe9dc'){const e=(sin(t*.33+p*2.100)+1)/2,d=e>.55?min(1,(e-.55)*6):0,st=d?0:sin(t*3+p)*1.200;at(x,y,h/20,()=>{g.strokeStyle='#3a322e';for(const q of[-6,-3,4,7])line(1.600,[q,-6],[q+st*(q%2?1:-1)*.6,0]);g.fillStyle=mix(c,S.near,.22);for(const[a,b,r]of[[-6,-10,5],[0,-12,6],[6,-10,5],[0,-8,6]])oval(a,b,r,r*.85);g.fillStyle=mix(c,S.light,.5);for(const[a,b,r]of[[-5,-12,3.500],[1,-14,4]])oval(a,b,r,r*.7);g.save();g.translate(10,-12+d*8);g.rotate(d*.7);g.fillStyle='#4a3f3a';oval(2,0,3.600,2.500,.3);oval(-.5,-1.500,2.200,1,-.6);g.restore()},flip)}
function deer(t,x,y,h,flip,p=0){const d=min(1,max(0,sin(t*.28+p)*2.500));at(x,y,h/40,()=>{const c=mix('#9a6a42',S.near,.12);g.strokeStyle=c;for(const q of[-10,-7,7,10])line(1.800,[q,-15],[q+(q>0?.6:-.6),0]);g.fillStyle=c;oval(0,-18,12.500,5.800,-.04);oval(-12.500,-20,2,1.400);g.fillStyle='#f1e6d3';oval(-13.600,-19.500,1.300,1.800);g.save();g.translate(10,-20);g.rotate(d*1.750);g.fillStyle=c;pt([-3,3],[-1.500,-4],[6.500,-14],[9.500,-12],[4,4]);g.translate(8.500,-14.500);g.rotate(-d*.75);oval(2.200,0,4.400,2.200,.35);oval(-2.200,-1.800,2.200,1,-.8);g.strokeStyle=mix(c,'#f3e3c4',.4);line(.9,[-.5,-2],[-2.500,-8],[-1,-12]);line(.9,[-2.300,-7],[-5.500,-10]);line(.9,[.6,-2],[1.500,-8],[4,-11.500]);g.restore()},flip);if(d>.95){const a=(t*.55)%1;g.strokeStyle=fade(S.light,.5*(1-a));g.lineWidth=.8;g.beginPath();g.ellipse(x+flip*h*.62,S.L+h*.06,h*.6*a+1,h*.11*a+.3,0,0,7);g.stroke()}}
function camel(t,x,y,h,p,rider){const s=sin(t*2.300+p),bob=abs(s)*.8;at(x,y,h/40,()=>{const c=mix('#b98855',S.near,.28);g.strokeStyle=c;for(const[q,k]of[[-9,1],[-6,-1],[7,-1],[10,1]])line(2.100,[q,-16],[q+s*k*2.200,-8],[q+s*k*3.600,0]);g.translate(0,-bob);g.fillStyle=c;oval(0,-19,13,5.600);g.beginPath();g.moveTo(-8,-21);g.quadraticCurveTo(-1,-34,7,-21);g.fill();g.beginPath();g.moveTo(9,-21);g.quadraticCurveTo(17,-15,18,-27);g.lineTo(17.500,-32);g.lineTo(21,-32);g.quadraticCurveTo(22,-13,10,-15);g.fill();oval(21,-33,4,2.100,.15);g.strokeStyle=c;line(1,[-13,-20],[-15,-13+s]);
    if(rider){g.fillStyle=['#7b3550','#2f5f73','#8a6a2a'][p%3];g.beginPath();g.moveTo(-7,-21);g.lineTo(6,-21);g.lineTo(5,-27);g.lineTo(-5,-27);g.fill();g.translate(0,-26);g.scale(.62,.62);robe(['#7b3550','#2f5f73','#8a6a2a'][p%3],fade(S.light,.5));g.fillStyle='#a9744e';oval(1,-35,3.500,4);g.fillStyle='#f0dfae';pt([-3.500,-38],[-4.500,-43],[-1.500,-40.500],[1,-44],[3,-40.500],[6,-43],[5,-38])}},1)}
function boat(t,x,y,h,flip=1){const r=sin(t*.9)*.035,b=sin(t*1.150)*h*.02;const f=ref=>at(x,y+b,h/60,()=>{g.rotate(r);g.fillStyle=mix(S.near,'#6b4226',.55);g.beginPath();g.moveTo(-30,-9);g.quadraticCurveTo(-24,2,-12,3);g.lineTo(14,3);g.quadraticCurveTo(26,2,33,-11);g.quadraticCurveTo(12,-4,-30,-9);g.fill();g.strokeStyle=fade(S.light,.4);line(.9,[-30,-9],[0,-5.500],[33,-11]);g.strokeStyle=mix(S.near,'#8a6238',.6);line(1.800,[2,-4],[2,-54]);
      const w=4*sin(t*.7);g.fillStyle=mix('#efe0c2',S.hor,.3);g.beginPath();g.moveTo(3.500,-52);g.quadraticCurveTo(24+w,-34,25+w*.6,-14);g.lineTo(3.500,-12);g.fill();g.fillStyle=mix('#d9c49d',S.hor,.4);g.beginPath();g.moveTo(.5,-50);g.quadraticCurveTo(-13+w*.5,-34,-15+w*.4,-13);g.lineTo(.5,-12);g.fill();
      if(!ref){g.translate(-20,-6);g.scale(.42,.42);robe('#5d3a34',fade(S.light,.4));g.fillStyle='#a9744e';oval(1,-35,3.500,4);g.fillStyle='#e9dcc0';oval(-1,-37,4.200,3)}},flip);twice(y,f,.16);if(S.dark){const lx=x+flip*h*.5,ly=y-h*.24+b;glow(lx,ly,h*.5*flick(t,3),'#ffbf66',.75);g.fillStyle='#ffe6ae';oval(lx,ly,1.500,2);for(let i=0;i<7;i++){g.globalAlpha=.4*(1-i/7);g.fillStyle='#ffcf87';oval(lx+sin(t*2+i*1.700)*3,y+4.600+i*5,5,.9)}g.globalAlpha=1}}
function birds(t){const{W,H}=S,n=S.pick%3+4,c=(t*.021+(S.pick%100)/100)%1.300,fl=S.pick%2?1:-1;for(let i=0;i<n;i++){const u=c-.15-abs(i-n/2)*.026,x=(fl>0?u:1-u)*W,y=H*(.17+(S.pick%7)*.012)+abs(i-n/2)*7+sin(t*.8+i)*2,f=sin(t*(S.white?6.500:4.600)+i*1.300),k=H*(S.white?.0125:.0085);g.strokeStyle=S.white?'rgba(255,255,255,.9)':fade(S.dark?S.light:S.near,.62);g.lineWidth=S.white?1.700:1.200;g.lineCap='round';g.beginPath();g.moveTo(x-k,y-f*k*.6);g.quadraticCurveTo(x-k*.35,y-k*.32*(1+f*.3),x,y);g.quadraticCurveTo(x+k*.35,y-k*.32*(1+f*.3),x+k,y-f*k*.6);g.stroke()}}
function palm(t,x,y,h,p){const s=sin(t*.6+p)*h*.035;g.strokeStyle=mix(S.near,'#6b4226',.35);g.lineWidth=h*.055;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+h*.12,y-h*.5,x+h*.08+s,y-h*.9);g.stroke();for(let i=0;i<8;i++){const a=-PI*(.02+i*.137),w=s*.8+sin(t*1.300+i+p)*h*.02,cx=x+h*.08+s,cy=y-h*.9;g.fillStyle=mix(S.near,'#3f6b3e',.35+.08*(i%3));g.beginPath();g.moveTo(cx,cy);const ex=cx+cos(a)*h*.44+w,ey=cy+sin(a)*h*.24+h*.12;g.quadraticCurveTo(cx+cos(a)*h*.28,cy+sin(a)*h*.34-h*.05,ex,ey);g.quadraticCurveTo(cx+cos(a)*h*.22,cy+sin(a)*h*.2+h*.03,cx,cy);g.fill()}}
const mist=t=>{for(let i=0;i<5;i++){const x=((t*(.006+i*.002)+i*.27)%1.500-.25)*S.W,y=S.L-S.H*(.012+.018*i);g.save();g.translate(x,y);g.scale(1,.11);glow(0,0,S.W*.42,'#ffffff',S.mood==='mist'?.3:.1);g.restore()}};
function rain(t){g.strokeStyle=fade(S.light,.2);g.lineWidth=.8;g.beginPath();for(let i=0;i<46;i++){const c=(t*(.75+(i%5)*.06)+i*.137)%1,x=((i*73.700)%100)/100*S.W*1.100-c*22,y=c*S.L*1.030;g.moveTo(x,y);g.lineTo(x-3,y+13)}g.stroke();for(let i=0;i<9;i++){const c=(t*.7+i*.21)%1,x=((i*37+floor(t*.7+i*.21)*53)%100)/100*S.W,y=S.L+10+((i*29)%60)/60*S.H*.14;g.strokeStyle=fade(S.light,.4*(1-c));g.beginPath();g.ellipse(x,y,2+c*15,.5+c*3.200,0,0,7);g.stroke()}}
function fireflies(t){for(let i=0;i<13;i++){const x=S.W*(.5+.46*sin(t*.05*(1+i%3*.4)+i*2.300)),y=S.L-S.H*(.02+.075*(.5+.5*sin(t*.11+i*1.700)))+3,a=max(0,sin(t*1.100+i*2.900));glow(x,y,7,'#e8ff9a',.75*a);g.globalAlpha=a;g.fillStyle='#fbffd8';oval(x,y,1,1);g.globalAlpha=1}}
const dust=t=>{for(let i=0;i<14;i++){const c=(t*(.03+i%4*.008)+i*.083)%1;g.globalAlpha=.4*sin(c*PI);g.fillStyle=S.light;oval(c*S.W*1.200-S.W*.1,S.L-S.H*(.004+.05*((i*37)%10)/10)+sin(t+i)*3,1,.8)}g.globalAlpha=1};
function flock(t,x0,n,h){const{L}=S,go=((t*1.600)%(S.W*1.700));for(let i=0;i<n;i++)twice(L,()=>sheep(t,x0-(i*h*1.150+(i%2)*h*.4)+min(go,S.W*.12),L-1-(i%3)*h*.13,h,i*1.700+S.pick%9,i%4===3?-1:1),.14);const mv=go<S.W*.12;twice(L,()=>person(t,x0+h*1.500+min(go,S.W*.12),L-1,h*2.250,mix('#7a4b3a',S.light,.14),{walk:mv,staff:1}),.14)}
function caravan(t,h){const{W,L}=S,sp=W*.02,x=(t*sp+W*.3+(S.pick%30)/100*W)%(W*1.700)-W*.1;for(let i=0;i<3;i++)twice(L,()=>camel(t,x-i*h*1.350,L-1,h,i,true),.13);twice(L,()=>person(t,x+h*1.050,L-1,h*.68,mix('#6b5a4a',S.light,.12),{walk:1,staff:1}),.13)}
function camp(t,x,h){const{L}=S,y=L-2;twice(L,()=>{person(t,x-h*1.250,y,h*1.500,mix('#7b3f38',S.light,.1),{sit:1,p:1});person(t,x+h*1.350,y,h*1.500,mix('#3f5f73',S.light,.1),{sit:1,flip:-1,p:4});if(S.pick%2)person(t,x+h*2.500,y,h*1.750,mix('#6b5a3a',S.light,.1),{staff:1,flip:-1})},.12);fire(t,x,y,h);for(let i=0;i<8;i++){g.globalAlpha=.4*(1-i/8)*flick(t,i);g.fillStyle='#ffb45c';const w=h*(1.200-i*.08);oval(x+sin(t*2.300+i*1.900)*4,L+4.700+i*4.500,w/2,1)}g.globalAlpha=1}

/* a phone that can't keep up gets a slightly softer picture instead of a slower one. Judged on the middle one of 40 gaps, so a single hiccup doesn't count */
let best=2,gaps=[],prev=0;
function pace(now){const d=now-prev;prev=now;if(d>250)return;gaps.push(d);if(gaps.length<40)return;const mid=gaps.sort((a,b)=>a-b)[20];gaps=[];const to=mid>40&&best<2?1.25:mid>28?min(best,1.5):best; // one step at a time. Battery saver holds a phone at 33, and 1.5 is still sharp there
  if(to<best){best=to;if(K>best){K=best;cv.width=S.W*K;cv.height=S.H*K;if(S.ice)makeIce()}}}
function draw(now){raf=requestAnimationFrame(draw);pace(now);if(now-last<30)return;last=now;const t=max(0,now-t0)/1e3,{W,H,L,mood}=S,h=H*.024;g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,W,H);
  if(S.place){PLACES[S.place].move(g,W,H,t,S.data);return}
  water(t);if(S.stars.length)twinkle(t);if(S.guide)guideStar(t);
  if(mood==='storm'){if(!S.deck)rain(t);return}
  if(mood==='mist'||mood==='dawn'||mood==='forest')mist(t);
  if(!S.dark||S.white)birds(t);windows(t);treeLights(t);for(const c of S.chimneys)smoke(t,c.x,c.y,c.r,.5);
  if(S.deck){if(S.guide){caravan(t,h*1.250);return}frost(t);
    if(S.ice){const f=min(1,max(0,(t-5.500)/2));if(f>0){g.globalAlpha=1;const a=[0,1,2].slice(0,2+S.pick%2).map(i=>skater(t,i)).sort((a,b)=>a.y-b.y);g.save();g.beginPath();g.rect(0,L-H*.04,W*(f<1?f*1.050:1.100),H);g.clip();a.forEach(s=>s.f());g.restore()}}
    else if(S.pick%4<2)camp(t,S.free*W,h*.95);if(S.deer)twice(L,()=>deer(t,S.free*W*.55+W*.2,L-2,h*1.500,S.pick%2?1:-1),.12);return}
  if(mood==='sea'||mood==='rose'||mood==='gold'&&S.pick%2)boat(t,W*(.2+.5*((S.pick%10)/10))+(t*1.500)%(W*.5),L+H*.03,H*.062,1);
  if(mood==='gold'&&!(S.pick%2)||mood==='dawn')flock(t,W*(.42+(S.pick%20)/100),4+S.pick%3,h*.62);
  if(mood==='forest'){twice(L,()=>deer(t,W*.36,L-1,h*1.550,1),.14);if(S.pick%2)twice(L,()=>deer(t,W*.36+h*3.600,L-1,h*1.200,-1,2),.14);fireflies(t)}
  if(mood==='night')camp(t,W*(.32+(S.pick%30)/100),h*.95);
  if(mood==='mist')boat(t,W*.36,L+H*.024,H*.05,-1);
  if(mood==='desert'){palm(t,W*.1,L,H*.075,1);palm(t,W*.17,L,H*.055,3);dust(t);caravan(t,h*1.250)}}
const run=()=>{cancelAnimationFrame(raf);raf=0;if(S&&on&&!document.hidden&&!calm.matches&&cv.isConnected){last=0;prev=0;raf=requestAnimationFrame(draw)}};
/* give it a painted scene to bring to life, or nothing to stop */
export function live(canvas){if(!canvas?.scene||calm.matches||!on){if(src){src=S=null;cancelAnimationFrame(raf);raf=0;cv?.remove()}return}
  if(canvas===src&&S===canvas.scene&&cv.isConnected){if(!raf)run();return}
  if(!cv){cv=document.createElement('canvas');cv.className='live';cv.setAttribute('aria-hidden','true');g=cv.getContext('2d');document.addEventListener('visibilitychange',run);calm.addEventListener?.('change',()=>calm.matches&&live(null))}
  src=canvas;S=canvas.scene;const{W,H}=S;K=min(best,devicePixelRatio||1);cv.width=W*K;cv.height=H*K;cv.style.transform=canvas.style.transform;canvas.after(cv);t0=performance.now();
  if(!S.place)S.glints??=Array.from({length:mood0(S)?34:14},()=>({x:rnd()-.5,u:rnd()**1.500,p:rnd(),s:.08+rnd()*.17,w:W*(.015+rnd()*.05),a:.2+rnd()*.45}));S.trails=[];S.sk=[];S.white=S.mood==='rose'||S.mood==='mist'&&S.pick%2;if(S.ice)makeIce();cv.style.animation='none';void cv.offsetWidth;cv.style.animation='';run()}
const mood0=s=>s.mood!=='storm';
export const pauseLive=()=>{cancelAnimationFrame(raf);raf=0};export const resumeLive=run;
export const setLive=v=>{on=v;setMoving(v);if(!v)live(null)};
export const running=()=>!!raf;
