
/* ---------- each tier's own light show. Every particle is worked out from its birth and the clock, so skipping is free ---------- */
const GRAV=900;
const spray=(n,f)=>Array.from({length:n},(_,i)=>f(i,n));
const flying=(p,t)=>{const e=(1-exp(-p.k*t))/p.k;return[p.x+p.vx*e,p.y+p.vy*e+p.g*(t-e)/p.k]}; // thrown, slowed by air, falling at a steady pace
const spr=(g,s,x,y,r,a)=>{if(a<=.004||r<=.2)return;g.globalAlpha=a>1?1:a;g.drawImage(s,x-r,y-r,r*2,r*2)};
const oval=(g,x,y,rx,ry,w,c,a)=>{if(a<=.004||rx<=0)return;g.strokeStyle=c;for(const[k,o]of[[2.8,.13],[1.7,.2],[.9,.3],[.3,.95]]){g.globalAlpha=min(1,a*o);g.lineWidth=max(.8,w*k);g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.stroke()}}; // a ring of light: bright thread, soft edges

/* ---------- impact frames: as the lid flies the clock stops on a few rough ink drawings, then breaks.
   Built the way action anime builds a hit: a razor cut, one drawing in reversed tones, a burst of fine lines, forked lightning and
   broken rock, first drawings quick and later ones held, the camera shaking faster than the drawings change.
   Only one drawing is light, and it is a mid tone, so nothing strobes ---------- */
const MARKS=[[.1],[.07,.17],[.07,.16,.3],[.07,.16,.27,.46],[.07,.16,.28,.56]],INK='#05060b'; // when each held drawing ends
const HOLD=MARKS.map(m=>m[m.length-1]);
const hash=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)};
const inkOn=(g,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath()};
// hundreds of hairlines racing in from the edges, bunched the way a pen bunches them, with a few heavier wedges
export const speedLines=(g,{W,H,x,y,r=120,n=260,seed:q=1,color='#fff',a=1,w=1,heavy=.06})=>{const R=hypot(W,H);inkOn(g,color,a);for(let k=0;k<n;k++){const c=floor(k/9),f=(hash(c*7.7+q)+(hash(k*1.9+q)-.5)*.055)*TAU,big=hash(k*5.1+q)<heavy,r0=r*(.82+hash(k*3.3+q)**2*2.2)*(1+.25*hash(c+q)),d=(big?.006+.012*hash(k):.0007+.0022*hash(k*2.2)**2)*w,C=cos(f),Z=sin(f);g.moveTo(x+C*r0,y+Z*r0);g.lineTo(x+cos(f-d)*R,y+sin(f-d)*R);g.lineTo(x+cos(f+d)*R,y+sin(f+d)*R);g.closePath()}g.fill()};
// needles of light bursting from the middle
export const needles=(g,{x,y,r,n=120,seed:q=1,color='#fff',a=1,w=1,sy=.85})=>{inkOn(g,color,a);for(let k=0;k<n;k++){const f=(k+hash(k*1.3+q))/n*TAU,l=r*(.5+1.5*hash(k*2.7+q)**4),h=w*(.6+2.6*hash(k*4.1+q)**3),C=cos(f),Z=sin(f)*sy;g.moveTo(x-Z*h,y+C*h);g.lineTo(x+C*l,y+Z*l);g.lineTo(x+Z*h,y-C*h);g.closePath()}g.fill()};
// a razor cut: one hard thin core with loose dry-brush strands lying along it. It runs from q to p along its length
export const slash=(g,{x,y,len,ang,w,p=1,q=0,color='#fff',a=1,bend=.05,strands=16,seed:z=1})=>{if(p-q<.01)return;g.save();g.translate(x,y);g.rotate(ang);inkOn(g,color,a);const N=22,one=(o,h,f0,f1)=>{const at=(f,m)=>[(f-.5)*len,(sin(f*PI)-1)*len*bend+o*sin(f*PI)+m*h*sin(cl((f-f0)/(f1-f0))*PI)];for(let k=0;k<=N;k++)g[k?'lineTo':'moveTo'](...at(mix(f0,f1,k/N),-1));for(let k=N;k>=0;k--)g.lineTo(...at(mix(f0,f1,k/N),1));g.closePath()};
 one(0,w*.22,q,p);for(let k=0;k<strands;k++){const c=hash(k*3.7+z),l=.14+.42*hash(k*1.9+z),f0=max(q,c*(1-l)),f1=min(p,c*(1-l)+l);if(f1>f0)one((hash(k*6.1+z)-.5)*w*2.6,.25+w*.045*hash(k*2.3+z),f0,f1)}g.fill();g.restore()};
// forked lightning: hard angles, thinning to nothing
export const bolt=(g,{x,y,X,Y,w=3,seed:q=1,color='#fff',a=1,fork=2})=>{const n=9,L=hypot(X-x,Y-y)||1,nx=-(Y-y)/L,ny=(X-x)/L,P=[];for(let k=0;k<=n;k++){const f=k/n,o=k&&k<n?(hash(k*3.1+q)-.5)*L*.2*(k%2?1:-.8):0,e=k&&k<n?(hash(k*1.7+q)-.5)*.07:0;P.push([mix(x,X,f+e)+nx*o,mix(y,Y,f+e)+ny*o])}inkOn(g,color,a);P.forEach(([c,d],k)=>g[k?'lineTo':'moveTo'](c+nx*w*(1-k/n)*.5,d+ny*w*(1-k/n)*.5));for(let k=n;k>=0;k--)g.lineTo(P[k][0]-nx*w*(1-k/n)*.5,P[k][1]-ny*w*(1-k/n)*.5);g.fill();
 if(fork)for(const k of[3,5,7]){const[c,d]=P[k],t=Math.atan2(Y-y,X-x)+(hash(k+q)>.5?1:-1)*(.45+.5*hash(k*2+q)),l=L*(.16+.24*hash(k*5+q));bolt(g,{x:c,y:d,X:c+cos(t)*l,Y:d+sin(t)*l,w:w*.55,seed:q+k*13,color,a,fork:fork-1})}};
// dry-brush ink burst: strokes thrown from an off-centre point, broken into torn dabs, denser and longer on one side
export const brush=(g,{x,y,W,H,r=60,n=90,ang=0,seed:q=1,color='#fff',a=1,w=1})=>{const R=hypot(W,H);inkOn(g,color,a);for(let k=0;k<n;k++){const c=floor(k/5),f=hash(c*3.3+q)*TAU+(hash(k*1.7+q)-.5)*.2,side=.5+.5*cos(f-ang),far=R*(.12+.75*hash(k*2.3+q)*(.25+.75*side)),C=cos(f),Z=sin(f);let d=r*(.55+.9*hash(k*4.7+q));
 for(let j=0;d<far&&j<7;j++){const l=(14+110*hash(k*9.1+j*2.7+q)**2)*w*(.6+d/R*2.2),h=(.7+5.5*hash(k*6.3+j*5.1+q)**3)*w*(1+d/R*2.6),t=(hash(k+j*7.7+q)-.5)*h*2.4,e=d+l,m=d+l*(.3+.4*hash(k*2+j+q));g.moveTo(x+C*d-Z*t*.4,y+Z*d+C*t*.4);g.lineTo(x+C*m-Z*(h+t),y+Z*m+C*(h+t));g.lineTo(x+C*e-Z*t,y+Z*e+C*t);g.lineTo(x+C*(m-l*.12)+Z*(h*.7-t),y+Z*(m-l*.12)-C*(h*.7-t));g.closePath();d=e+(3+46*hash(k*5.9+j*3.1+q)**2)*w}}g.fill()};
// lightning with a white heart and a coloured glow
const arc=(g,o,glow)=>{bolt(g,{...o,w:o.w*6,color:glow,a:.13*(o.a??1),fork:1});bolt(g,{...o,w:o.w*2.7,color:glow,a:.42*(o.a??1),fork:1});bolt(g,o)};
// broken rock: hard-edged pieces, one lit face, one in shade, thrown towards you
const shards=(g,{x,y,s,n,u,lit,dark,line,seed:q=1,a=1})=>{for(let k=0;k<n;k++){const f=-PI/2+(hash(k*2.1+q)-.5)*PI*1.75,z=hash(k*3.9+q),v=(110+330*z)*u,e=(1-exp(-2.4*s))/2.4*3.1,X=x+cos(f)*(46*u+v*e*.42),Y=y+sin(f)*(34*u+v*e*.42)+130*u*s*s,r=(2+9*z*z*z+2*hash(k))*u*(1+s*z*1.4),t=hash(k*7)*TAU+s*(hash(k*9)-.5)*13,m=4+k%3,V=[];for(let i=0;i<m;i++){const h=t+(i+(hash(k*11+i)-.5)*.7)/m*TAU,R=r*(.55+.7*hash(k*5+i*3));V.push([X+cos(h)*R,Y+sin(h)*R*.8])}
  g.globalAlpha=a;g.fillStyle=dark;g.beginPath();V.forEach((c,i)=>g[i?'lineTo':'moveTo'](...c));g.closePath();g.fill();g.fillStyle=lit;g.beginPath();g.moveTo(...V[0]);g.lineTo(...V[1]);g.lineTo(X+r*.12,Y-r*.05);g.closePath();g.fill();if(r>4*u){g.strokeStyle=line;g.lineWidth=.8;g.beginPath();V.forEach((c,i)=>g[i?'lineTo':'moveTo'](...c));g.closePath();g.stroke()}}};
// a broken ring of pen strokes, seen almost edge on
const shock=(g,{x,y,r,seed:q=1,color,a,w=1,sy=.3})=>{g.strokeStyle=color;for(let k=0;k<46;k++){const f=hash(k*1.7+q)*TAU,l=.05+.4*hash(k*2.9+q)**2,o=1+(hash(k*4.3+q)-.5)*.13;g.globalAlpha=a*(.35+.65*hash(k+q));g.lineWidth=w*(.4+1.5*hash(k*3.1+q)**3);g.beginPath();g.ellipse(x,y,r*o,r*o*sy,0,f,f+l);g.stroke()}};
const shake=(s,i,u)=>{const e=s-HOLD[i];if(s<=0||e>.5||i<1)return[0,0];const k=floor(s*60),m=(e<0?.35+.65*exp(-((s*7)%1)*3):exp(-e*8))*(1.6+1.5*i)*u;return[(hash(k*1.3)-.5)*2*m,(hash(k*2.9+5)-.5)*2*m]};
// s: seconds since the clock stopped. b lies behind the chest, g in front. Returns a filter that redraws the chest as ink with a hard rim of light
function impact(b,g,s,i,cs,T){
 const N=HOLD[i],{W,H}=T,x=T.mx,y=T.my+16*T.u,u=T.u,e=s-N,L=hypot(W,H)*1.2,hi=blend(cs[0],'#ffffff',.72);
 if(s<=0||e>.6)return'';
 const cuts=i>2?[[-.62,0],[-.5,30*u]]:i>1?[[-.62,0]]:[],arcs=[0,0,3,5,7][i],stone={x,y:y+30*u,u,lit:hi,dark:blend(cs[2],INK,.72),line:cs[0],n:[5,10,20,30,40][i]};
 const zap=(c,q,w,a)=>{for(let k=0;k<arcs;k++){const f=(k+.3+hash(k*3+q)*.6)/arcs*TAU,r=(135+30*i+60*hash(k+q))*u;arc(c,{x:x+cos(f)*58*u,y:y+sin(f)*36*u,X:x+cos(f)*r,Y:y+sin(f)*r,w:w*u,seed:q+k*17,color:k%3===2?hi:'#fff',a},i>3?'#39c6ff':cs[0])}};
 if(e<0){const M=MARKS[i],nth=M.findIndex(m=>s<m),t0=nth?M[nth-1]:0,boil=floor((s-t0)*(i>3?7:12)),q=nth*7+boil*3+2,still=min(nth,2)*7+2,pop=1+.09*exp(-(s-t0)*26);
  if(i>1&&nth===0){ // the cut: near-black, one razor line, nothing else
   inkOn(b,INK,.96);b.fillRect(0,0,W,H);speedLines(b,{W,H,x,y,r:190*u,n:70,seed:3,color:cs[0],a:.35,heavy:0});slash(g,{x,y,len:L,ang:-.62,w:13*u,strands:7,p:.2+.8*out3(s/M[0])});return`brightness(.12) drop-shadow(-1px -1px 0 ${cs[0]})`}
  if(i>1&&nth===1){ // tones reversed: black ink on a mid tone
   inkOn(b,i>3?'#17649c':blend(blend(cs[0],cs[2],.42),INK,i>2?.2:.12),1);b.fillRect(0,0,W,H);brush(b,{W,H,x:x-26*u,y:y+8*u,r:70*u,n:150+30*i,ang:-.5,seed:still,color:INK,a:1,w:1.25*u});brush(b,{W,H,x:x-26*u,y:y+8*u,r:84*u,n:26,ang:2.6,seed:still+5,color:hi,a:.9,w:.8*u});shock(b,{x,y:y+44*u,r:132*u,seed:still,color:INK,a:1,w:1.8*u});
   for(let k=0;k<arcs;k++){const f=(k+hash(k*5))/arcs*TAU;bolt(b,{x:x+cos(f)*50*u,y:y+sin(f)*32*u,X:x+cos(f)*230*u,Y:y+sin(f)*230*u,w:5*u,seed:q+k*29,color:INK})}shards(g,{...stone,s:.03,dark:INK,line:INK});for(const[an,dy]of cuts)slash(g,{x,y:y+dy,len:L,ang:an,w:19*u,color:INK,strands:26,seed:still});return'brightness(0)'}
  inkOn(b,INK,[.35,.7,.95,.98,.98][i]);b.fillRect(0,0,W,H); // the burst: black field, fine light lines
  spr(b,K0(cs[2]),x,y,(150+34*i)*u,.6);speedLines(b,{W,H,x,y,r:(112+18*i)*u*pop,n:[70,150,280,380,340][i],seed:still,color:cs[0],a:[.4,.6,.8,.85,.62][i]});if(i>1)speedLines(b,{W,H,x,y,r:(150+20*i)*u*pop,n:i>3?90:150,seed:still+40,color:'#fff',a:i>3?.6:.8,w:.8,heavy:.03});
  if(i>1){brush(b,{W,H,x:x-18*u,y,r:92*u*pop,n:40+14*i,ang:-.5,seed:still+3,color:i>3?'#39c6ff':cs[0],a:i>3?.7:.9,w:1.15*u});brush(b,{W,H,x:x-18*u,y,r:88*u*pop,n:24+6*i,ang:-.5,seed:still+11,color:'#fff',a:.9,w:.7*u})}needles(b,{x,y,r:(86+15*i)*u*pop,n:70+22*i,seed:still,color:cs[0],w:(1.1+.2*i)*u});needles(b,{x,y,r:(64+12*i)*u*pop,n:60+18*i,seed:still+9,color:'#fff',w:(1+.2*i)*u});
  if(i)shock(b,{x,y:y+44*u,r:(100+16*i)*u*(1+.2*(s-t0)),seed:still,color:hi,a:.9,w:1.5*u});zap(b,q,4.4,1);if(nth>2)zap(g,q+90,2.6,.95);
  shards(g,{...stone,s:.05+(s-t0)*.22});for(const[an,dy]of nth>2||i===2?cuts:cuts.slice(0,1)){slash(g,{x,y:y+dy,len:L,ang:an,w:26*u,color:INK,strands:0});slash(g,{x,y:y+dy,len:L,ang:an,w:17*u,strands:24,seed:still})}
  return i>1?`contrast(1.55) saturate(.7) brightness(.72) drop-shadow(-1px -1px 0 ${hi})`:''}
 const o=out3(cl(e/.36)),z=1-o,l=1-cl(e/.6); // the clock runs again: the drawing tears apart and flies outwards
 if(z>.01){inkOn(b,INK,[.2,.45,.7,.8,.82][i]*z*z);b.fillRect(0,0,W,H);speedLines(b,{W,H,x,y,r:(130+26*i)*u*(1+o*2),n:[50,110,200,260,300][i],seed:60,color:cs[1],a:(.45+.1*i)*z,w:.9});if(i)shock(b,{x,y:y+44*u,r:(116+24*i)*u*(1+o*1.5),seed:4,color:hi,a:z,w:1.6*u});for(const[an,dy]of cuts)slash(g,{x,y:y+dy,len:L,ang:an,w:14*u*z,q:o*.97,color:'#fff',strands:14,seed:5})}
 if(i>1&&l>.25&&floor(e*24)%3<2)zap(b,floor(e*12)*31+7,3*l,.9*l);shards(g,{...stone,s:.09+e*1.5,a:l});return''}
let kGlow;const K0=c=>(kGlow??=kitOf()).glow(c);

function show(id,T,K){ // T holds the clock marks and places; returns {back,front} painters
 const cs=TIERS[id].colors,i=IDS.indexOf(id),u=T.u,B=T.B,Lx=T.land;
 // motes that keep rising slowly for as long as the card is open
 const motes=spray([16,14,16,18,12][i],k=>({x:rnd()*2-1,s:.05+rnd()*.07,p:rnd(),r:1.6+rnd()*2.6,c:cs[k%4],w:rnd()*9}));
 const drift=(g,t)=>{const on=seg(t,Lx-.5,1);if(on)for(const m of motes){const c=(t*m.s+m.p)%1;spr(g,K.mote(m.c),T.ix+m.x*T.I*.86+sin(t*.8+m.w)*9,T.iy+T.I*.72-c*T.I*1.5,m.r*1.6,on*sin(c*PI)*.8)}};
 // soft light behind the item
 const halo=(g,t)=>{const a=io(seg(t,Lx-.55,.7)),b=1+.04*sin(t*1.7);spr(g,K.glow(cs[0]),T.ix,T.iy,T.I*(.86+.13*i)*b*(.6+.4*a),a*(.5+.06*i));spr(g,K.glow(cs[1]),T.ix,T.iy,T.I*(.5+.05*i)*b,a*(.42+.05*i))};
 return{
 common(){
  const puffs=spray(11,k=>({a:PI+PI*(k+.5)/11+rnd()*.12,d:.7+rnd()*.45,r:15+rnd()*13})),dust=spray(26,()=>({x:(rnd()-.5)*110*u,y:0,vx:(rnd()-.5)*300,vy:-120-rnd()*330,k:2.6+rnd()*1.4,g:-26,r:1.6+rnd()*2.8,l:1.1+rnd()*1.1,w:rnd()*9}));
  return{back:halo,front(g,t){const s=t-B;if(s>0&&s<2.4){const p=out3(seg(s,0,.75));for(const f of puffs)spr(g,K.glow('#FFF6E2'),T.mx+cos(f.a)*92*u*f.d*p,T.my+sin(f.a)*62*u*f.d*p-10*p,f.r*u*(.8+1.6*p),(1-seg(s,.1,.65))*.75);
    for(const d of dust){const[x,y]=flying(d,s);spr(g,K.mote(cs[0]),T.mx+x+sin(s*3+d.w)*4,T.my+y,d.r*1.7,sin(PI*seg(s,0,d.l)**.6)*.9)}}drift(g,t)}}},
 rare(){
  const drops=spray(34,()=>{const q=-PI/2+(rnd()-.5)*1.5,v=310+rnd()*330;return{x:(rnd()-.5)*90*u,vx:cos(q)*v,vy:sin(q)*v,r:2.4+rnd()*3.4,b:rnd()*.16,z:rnd()}});
  for(const d of drops){d.h=79*u+(d.z-.35)*34*u;d.end=(-d.vy+sqrt(d.vy*d.vy+2*GRAV*d.h))/GRAV;d.fx=d.x+d.vx*d.end}
  const pool=(g,t)=>{for(let k=0;k<5;k++){const s=t-B-k*.17,p=seg(s,0,1.7);if(p<=0||p>=1)continue;const rx=mix(60,250+k*14,out3(p))*u;oval(g,T.cx,T.fy,rx,rx*.27,mix(7,1,p)*u,cs[k%2?1:0],(1-p)**1.3*.85)}
   const on=seg(t,Lx,1);if(on)for(let k=0;k<3;k++){const c=(t*.3+k/3)%1,rx=mix(70,190,c)*u*T.q/.85;oval(g,T.cx,T.fy,rx,rx*.27,1.8*(1-c*.5),cs[k%2?1:0],on*sin(c*PI)*.55)}};
  // a ring of water standing round the item
  const hoop=(g,t)=>{const s=t-Lx+.35;if(s<=0)return;const r0=T.I*.66*spring(s,1.3,.42);for(const[w,c,a,ph]of[[9,cs[0],.22,0],[3.4,cs[0],.9,0],[1.3,cs[1],.95,.5]]){g.globalAlpha=a*min(1,s*3);g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let k=0;k<=72;k++){const q=k/72*TAU,r=r0+sin(q*5+t*2.1+ph)*T.I*.017*(1+3*exp(-s*2.2))+sin(q*3-t*1.4)*T.I*.014;g[k?'lineTo':'moveTo'](T.ix+cos(q)*r,T.iy+sin(q)*r)}g.closePath();g.stroke()}
   for(let k=0;k<3;k++){const q=t*.55+k*TAU/3;spr(g,K.mote(cs[1]),T.ix+cos(q)*r0,T.iy+sin(q)*r0,7,min(1,s*2))}};
  return{back(g,t){pool(g,t);halo(g,t);hoop(g,t)},front(g,t){const s0=t-B;if(s0>0&&s0<3)for(const d of drops){const s=s0-d.b;if(s<0)continue;if(s<d.end){const vy=d.vy+GRAV*s,l=1+min(.7,hypot(d.vx,vy)/900);g.save();g.translate(T.mx+d.x+d.vx*s,T.my+d.vy*s+GRAV*s*s/2);g.rotate(Math.atan2(vy,d.vx));g.globalAlpha=min(1,s*9);g.fillStyle=cs[0];g.beginPath();g.ellipse(0,0,d.r*l*1.25,d.r*1.1,0,0,TAU);g.fill();g.fillStyle='#fff';g.globalAlpha*=.85;g.beginPath();g.ellipse(d.r*.3,-d.r*.3,d.r*.42,d.r*.3,0,0,TAU);g.fill();g.restore()}
     else{const p=seg(s,d.end,.6),rx=mix(3,24,out3(p))*u;oval(g,T.mx+d.fx,T.my+d.h,rx,rx*.3,1.8,cs[1],(1-p)*.8)}}drift(g,t)}}},
 epic(){
  const RB=[[cs[0],cs[1],0],[cs[3],'#FFE3F5',TAU/3],['#7C6BFF','#DCD9FF',TAU*2/3]],N=46,sparks=spray(44,k=>({a:rnd()*TAU,h:rnd(),r:3+rnd()*6,b:rnd()*.7,l:.5+rnd()*.8,c:cs[k%4],o:.4+rnd()*.7}));
  // a ribbon winds up out of the chest, passes behind the item and in front of it, then stays, circling
  const ribbon=(g,t,[c,hi,ph],front)=>{const s=t-B;if(s<=0)return;const rise=io(seg(s,0,1.15)),stay=io(seg(s,.75,1)),turn=ph+s*mix(3.6,1.5,stay)*1.1,pts=[];
   for(let k=0;k<=N;k++){const f=k/N,h=rise*1.06-(1-f)*mix(.95,.62,stay);if(h<0)continue;const a=turn-(1-f)*TAU*mix(1.25,.92,stay),yT=mix(T.my,T.iy-T.I*.5,h),yS=T.iy+sin(a+ph*2)*T.I*.2+(f-.5)*T.I*.26*cos(ph+1),r=mix((42+58*sin(min(1,h)*PI*.8))*u*1.05,T.I*.78,stay),z=sin(a);pts.push([mix(mix(T.mx,T.ix,cl(h)),T.ix,stay)+cos(a)*r,mix(yT+z*10*u,yS+z*T.I*.1,stay),z,sin(f*PI)**.8*(1+.5*z)*T.I*.02])}
   for(let k=0;k<pts.length-1;){const side=pts[k][2]>=0;let e=k;while(e<pts.length-1&&(pts[e+1][2]>=0)===side)e++;const m=min(e+1,pts.length-1);if(side===front&&m>k){const run=pts.slice(k,m+1),poly=(q,col,al)=>{g.globalAlpha=al;g.fillStyle=col;g.beginPath();run.forEach(([x,y,,w],n)=>g[n?'lineTo':'moveTo'](x,y-w*q));for(let n=run.length;n--;)g.lineTo(run[n][0],run[n][1]+run[n][3]*q);g.fill()},d=front?1:.55;poly(2.1,c,.16*d);poly(1,c,.85*d);poly(.42,hi,.8*d)}k=m}};
  return{back(g,t){halo(g,t);for(const r of RB)ribbon(g,t,r,false)},front(g,t){for(const r of RB)ribbon(g,t,r,true);const s=t-B;for(const p of sparks){const l=(s-p.b)/p.l;if(l<=0)continue;const c=l%1,again=l>1;if(again&&t<Lx)continue;const r=(again?T.I*(.55+.3*p.o):70*u*p.o*(.5+l)),a=p.a+s*(again?.5:2.4);spr(g,K.star(p.c),(again?T.ix:T.mx)+cos(a)*r,again?T.iy+sin(a)*r*.9:mix(T.my,T.iy-T.I*.5,p.h*l+.1),p.r*(1.2+(1-c)*.8),sin(c*PI)*(again?.75:1))}drift(g,t)}}},
 legendary(){
  const conf=spray(86,k=>{const a=-PI/2+(rnd()-.5)*1.45,v=(700+rnd()*900)*T.H/852;return{x:(rnd()-.5)*80*u,y:0,vx:cos(a)*v*1.05,vy:sin(a)*v*1.35,k:1.9+rnd()*.9,g:105+rnd()*70,r:4+rnd()*4.5,sp:3+rnd()*6,sw:rnd()*9,b:rnd()*.1,rot:rnd()*6,s:k%3,c:['#FFD24A','#FFF0B0','#F59B1C','#FFE07A','#FF9A5C'][k%5]}}),glints=spray(18,()=>({a:rnd()*TAU,d:.45+rnd()*.5,p:rnd(),s:.35+rnd()*.3,r:7+rnd()*9}));
  for(const p of conf)p.c2=blend(p.c,'#B4560A',.35);
  return{back(g,t){const s=t-B;for(const[b,m]of[[0,1],[.12,.78]]){const p=seg(s,b,.9),r=mix(20,300,out5(p))*u*m;if(p>0&&p<1)oval(g,T.mx,T.my-20*u*p,r,r,mix(16,1,p)*u,cs[b?1:0],(1-p)**1.4*.75)}halo(g,t)},
   front(g,t){const s0=t-B,D=T.kf;if(s0>0)for(const p of conf){const s=s0-p.b;if(s<=0||s>5.6)continue;const[x,y]=flying(p,s),X=T.mx+x+sin(s*1.7+p.sw)*16*min(1,s),Y=T.my+y;if(Y>T.H+20)continue;const f=cos(s*p.sp+p.sw),a=p.rot+sin(s*1.3+p.sw)*1.1,ca=cos(a),sa=sin(a),fy=abs(f)<.16?.16:f;g.setTransform(ca*D,sa*D,-sa*fy*D,ca*fy*D,X*D,Y*D);g.globalAlpha=min(1,s*12)*(1-seg(s,4.2,1.4));g.fillStyle=f>0?p.c:p.c2;g.beginPath();const w=p.r*(p.s?1.5:.8),h=p.r*(p.s===1?.45:.2);g.moveTo(-w,0);g.lineTo(-w*.1,-h);g.lineTo(w,-h*.2);g.lineTo(w*.2,h);g.closePath();g.fill()}
    g.setTransform(D,0,0,D,0,0);const on=seg(t,Lx-.2,.6);if(on)for(const p of glints){const c=(t*p.s+p.p)%1;spr(g,K.star(cs[0]),T.ix+cos(p.a)*T.I*p.d,T.iy+sin(p.a)*T.I*p.d,p.r*sin(c*PI)*1.4,on*sin(c*PI))}drift(g,t)}}},
 ultra(){
  const PEARL=['#C8FFF2','#FFFFFF','#C3CCFF','#FFDDF0','#FFF3D6'],F=B+.35,Z=T.bloom,stars=spray(96,k=>{const a=rnd()*TAU,far=.55+rnd()*.6;return{x:T.W/2+cos(a)*T.W*far*.9,y:T.H*.42+sin(a)*T.H*far*.62,a,b:F+rnd()*.35,e:Z-.16+rnd()*.14,r:5+rnd()**2*11,c:PEARL[k%5],sw:.5+rnd()*.9}}),orb=spray(20,k=>({a:k/20*TAU,r:.62+rnd()*.3,s:.18+rnd()*.2,z:4+rnd()*6,c:PEARL[k%5],w:rnd()*9}));
  const at=(p,e)=>{const q=e*p.sw*1.5,x=(p.x-T.sx)*(1-e),y=(p.y-T.sy)*(1-e);return[T.sx+x*cos(q)-y*sin(q),T.sy+x*sin(q)+y*cos(q)]};
  return{back(g,t){const z=t-Z,c=cl((t-F)/(Z-F));
    if(z>-.02){for(let k=0;k<4;k++){const p=seg(z,k*.09,1.25);if(p>0&&p<1){const r=mix(12,300+k*50,out5(p))*u;oval(g,T.ix,T.iy,r,r,mix(20,1.5,p)*u,PEARL[[0,3,2,4][k]],(1-p)**1.5*.7)}}
     const a=out3(seg(z,0,.5)),b=1+.035*sin(t*1.5);[[-.28,-.16,0],[.3,-.08,3],[0,.3,2]].forEach(([dx,dy,k],n)=>{const q=t*.35+n*2.1;spr(g,K.glow(PEARL[k]),T.ix+(dx+.07*cos(q))*T.I,T.iy+(dy+.07*sin(q))*T.I,T.I*1.16*b,a*.42)});spr(g,K.glow('#FFFFFF'),T.ix,T.iy,T.I*(.75+1.5*exp(-max(0,z)*3.2)),a*.55+.45*exp(-max(0,z)*2.6))}
    else if(c>0)spr(g,K.glow(PEARL[2]),T.sx,T.sy,T.I*(.25+.75*c*c),.75*c)},
   front(g,t){const z=t-Z,s=t-B;if(z<.1)for(const p of stars){const f=seg(t,p.b,p.e-p.b),born=seg(t,B-.5+p.sw*.4,.5);if(f>=1||born<=0)continue;const e=f*f*f,[x,y]=at(p,e);
      if(f>.15){const[X,Y]=at(p,max(0,e-.07));g.globalAlpha=.4*f;g.strokeStyle=p.c;g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(X,Y);g.lineTo(x,y);g.stroke()}
      spr(g,K.star(p.c),x,y,p.r*(1+.5*sin(f*PI))*(1-.45*e),born*(f?1:.6+.4*sin(t*5+p.a*7)))}
    if(s>.05&&z<.25){const a=min(1,s*4)*(1-seg(z,0,.25)),r=T.I*(.2+.3*seg(t,F,Z-F)**2);spr(g,K.glow('#FFFFFF'),T.sx,T.sy,r*1.7,a);spr(g,K.star('#C3CCFF'),T.sx,T.sy,r*1.25*(1+.08*sin(t*9)),a)}
    if(z>0){const o=out5(seg(z,0,1.1));for(const p of orb){const a=p.a+t*p.s,r=T.I*p.r*o*(1+.04*sin(t+p.w)),tw=.55+.45*sin(t*1.8+p.w);spr(g,K.star(p.c),T.ix+cos(a)*r,T.iy+sin(a)*r*.96,p.z*(1+tw*.6),tw*(.4+.6*o))}drift(g,t)}}}}
 }[id]()}

/* ---------- how each kind comes undone. v: seconds since it began; up: how far the lid has lifted; returns css for each tie ---------- */
const UNTIE=.5; // begins this long before the lid flies
const about=(x,y,s)=>`translate(${x}px,${y}px) ${s} translate(${-x}px,${-y}px)`;
const undo={
 traveller:{ru:(v,u)=>{const e=io(seg(v,.1,.34));return[about(100*u,20*u,`scale(${1-.12*e},${1-e})`),e>.99?0:1]},
  rd:(v,u)=>{const f=max(0,v-.12),k=.09*ring(v+.02,3.2,5);return[`translate(${f*14*u}px,${(-26*f+330*f*f)*u}px) `+about(100*u,100*u,`rotate(${f*46}deg) scale(${1+k},${1-k})`),1-seg(v,.36,.2)]}},
 silver:Object.fromEntries([46,100,154].map((x,k)=>['c'+k,(v,u)=>[about(x*u,98*u,`scale(1,${cos(min(PI*.86,PI*.78*spring(v-.04-k*.11,2.6,.42)))})`),1]])),
 royal:{gem:(v,u)=>{const e=io(seg(v,0,.34));return[about(100*u,104*u,`scale(${.9+.1*e+.1*ring(v-.1,2,4)})`),e]}},
 christmas:{band:(v,u)=>{const e=io(seg(v,.24,.24));return[about(100*u,160*u,`scale(1,${1-e})`),e>.99?0:1]},lband:(v,u,up)=>{const e=io(seg(v,.2,.24));return[`translateY(${-up*u}px) `+about(100*u,88*u,`scale(${1-e},1)`),e>.99?0:1]},
  bowL:(v,u,up)=>{const e=io(seg(v,.02,.3));return[`translateY(${-up*u}px) `+about(98*u,50*u,`rotate(${-58*e}deg) scale(${1-.86*e},${1-.35*e})`),1-seg(v,.24,.1)]},
  bowR:(v,u,up)=>{const e=io(seg(v,.06,.3));return[`translateY(${-up*u}px) `+about(102*u,50*u,`rotate(${58*e}deg) scale(${1-.86*e},${1-.35*e})`),1-seg(v,.28,.1)]},
  tails:(v,u,up)=>{const e=seg(v,.02,.4);return[`translateY(${(-up+120*e*e)*u}px) `+about(100*u,50*u,`scale(${1+.35*sin(e*PI)},${1+.5*e})`),1-seg(v,.26,.16)]},
  knot:(v,u,up)=>{const e=io(seg(v,.16,.2));return[`translateY(${-up*u}px) `+about(100*u,49*u,`scale(${1+.25*ring(v,3,4)-e})`),1]}}};

/* ---------- the opening ---------- */
const pip=(c,on)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5C13.5 8.5 15.5 10.5 22.5 12C15.5 13.5 13.5 15.5 12 22.5C10.5 15.5 8.5 13.5 1.5 12C8.5 10.5 10.5 8.5 12 1.5Z" fill="${on?c:'#fff'}" stroke="${on?c:'#fff'}" stroke-width="2.4" stroke-linejoin="round" opacity="${on?1:.22}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* Fills `host`, plays, and resolves when the person has tapped Continue. Everything it made is gone by then. */
export function openChest(host,{kind='traveller',tier='common',art:itemArt='',name='',line='',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,sound=false}={}){
 if(!TIERS[tier])tier='common';if(!KINDS[kind])kind='traveller';
 return new Promise(done=>{
 const D=document,id=tier,i=IDS.indexOf(id),info=TIERS[id],cs=info.colors,K=kitOf(),C=art(kind),parcel=kind==='christmas',back=D.activeElement,had=host.getAttribute('style');
 const own=(k,s)=>svg(C.defs+s,'','aria-hidden="true"').replaceAll(C.p,C.p+k),lay=k=>`<div class="cx-l" data-k="${k}">${own(k,C[k])}</div>`;
 host.classList.add('cx-host');host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label',KINDS[kind].name);
 host.innerHTML=`<style>${CSS}</style><div class="cx-f cx-scrim"></div><div class="cx-f" data-k="wash"></div><canvas class="cx-f" data-k="b"></canvas><div class="cx-a" data-k="shade">${own('q',C.shadow)}</div><div class="cx-a" data-k="cb">${['dome','inner','rim','mouth'].sort((a,b)=>parcel?(a==='rim'?-1:b==='rim'?1:a==='mouth'?-1:b==='mouth'?1:0):0).map(lay).join('')}</div><div class="cx-a cx-col" data-k="col"></div><div class="cx-a cx-item" data-k="item">${itemArt}</div><div class="cx-a" data-k="cf">${lay('body')}${C.ties.map(([k,s])=>`<div class="cx-l" data-k="${k}">${own(k,s)}</div>`).join('')}</div><canvas class="cx-f" data-k="f"></canvas><div class="cx-txt"><div class="cx-tier" style="color:${info.color}"><div class="cx-pips">${IDS.map((_,k)=>pip(info.color,k<=i)).join('')}</div><div>${info.name}</div></div><div class="cx-name">${esc(name)}</div><p class="cx-line">${esc(line)}</p><button class="cx-go" type="button">Continue</button></div><button class="cx-open" type="button" aria-label="${KINDS[kind].name}. Tap to open"><span>Tap to open</span></button><div class="cx-sr" aria-live="polite"></div>`;
 const E={};host.querySelectorAll('[data-k]').forEach(e=>E[e.dataset.k]=e);const $=s=>host.querySelector(s),txt=$('.cx-txt'),go=$('.cx-go'),open=$('.cx-open'),live=$('.cx-sr'),parts=[...txt.children],pips=[...host.querySelectorAll('.cx-pips svg')];
 const gb=E.b.getContext('2d'),gf=E.f.getContext('2d'),moving=['cb','cf','item','col','shade','inner','dome','rim',...C.ties.map(x=>x[0])];
 const add=(k,e,after)=>{e.dataset.k=k;after.after(e);E[k]=e};
 if(i===4){const n=D.createElement('div'),a=cv(72,96);n.className=a.className='cx-f';add('night',n,E.wash);add('aur',a,n);E.ga=a.getContext('2d')}
 if(i===3)for(const[k,n]of[['ray1',38],['ray2',23]]){const c=sunburst(cs[0],cs[1],n);c.className='cx-a';add(k,c,E.wash);moving.push(k)}
 E.col.append(column(cs));
 if(kind==='royal')for(const k of['doorL','doorR']){const e=D.createElement('div');e.className='cx-a cx-door';e.append(door(cs));add(k,e,E.col);moving.push(k)}
 E.wash.style.background=`radial-gradient(90% 60% at 50% 45%,${rgba(cs[0],.55)},${rgba(cs[2],.28)} 55%,${rgba(cs[2],0)})`;
 for(const k of moving)E[k].style.willChange='transform,opacity';
 const flakes=parcel?spray(22,()=>({x:rnd(),p:rnd(),s:.05+rnd()*.06,r:2+rnd()*3.2,w:rnd()*9})):0;

 /* clock marks, in seconds after the tap */
 const T={},A=1.2+.45*i,BEAT=.45,beats=i+2,RISE=[.85,.95,1.08,1.25,1][i];
 T.B=A;T.bloom=A+1.45;T.go=i===4?T.bloom:A+.09+(kind==='royal'?.14:0);T.land=T.go+RISE*(i===4?.75:.92);T.say=T.land+(i===4?.12:-.06);T.end=T.say+.75;
 let W,H,fx=null,mode='drop',t=0,last=0,raf=0,over=false,h=0,flt='',cue=0,skipped=false,shown=false,when=0;
 function layout(){
  W=host.clientWidth||innerWidth;H=host.clientHeight||innerHeight;const wide=W>H&&H<560;host.classList.toggle('cx-wide',wide);
  const pr=D.createElement('div');pr.style.cssText='position:absolute;height:env(safe-area-inset-top,0px)';host.append(pr);const sat=pr.offsetHeight;pr.remove();
  const top=wide?14:max(18,H*.035)+sat,floorY=wide?H-22:txt.offsetTop+parts[0].offsetTop-(H<620?12:26),Sx=wide?W*.27:W/2,Ah=floorY-top,tl=TALL[kind];T.W=W;T.H=H;
  const w0=min(W*(wide?.34:.6),H*.42,300);T.w0=w0;T.u=w0/200;T.hx=Sx;T.hy=wide?H*.68:H*.6; // where it stands before the tap
  T.I=cl(Ah*.44,96,min(W*(wide?.3:.56),wide?190:236));T.q=min(w0*.9,(Ah-T.I*.84)/tl*200,W*.54)/w0;const tall=tl*T.u*T.q,slack=max(0,Ah-tall-T.I*.86)*(wide?.5:.42);
  T.cx=T.ix=T.mx=T.sx=Sx;T.fy=floorY-slack*.55-4;T.iy=T.sy=T.fy-tall-T.I*.36;T.my=T.hy-79*T.u;T.kf=min(2,devicePixelRatio||1);T.kb=min(1.5,T.kf);
  E.f.width=W*T.kf;E.f.height=H*T.kf;E.b.width=W*T.kb;E.b.height=H*T.kb;
  for(const k of['cb','cf','shade']){E[k].style.width=w0+'px';E[k].style.height=w0*.9+'px'}
  E.item.style.width=E.item.style.height=T.I+'px';E.col.style.width=w0+'px';E.col.style.height='240px';
  if(E.ray1)for(const k of['ray1','ray2'])E[k].style.width=E[k].style.height=(E[k].z=T.I*(k==='ray1'?3.5:2.7))+'px';
  if(E.doorL)for(const k of['doorL','doorR']){E[k].style.width=70*T.u+'px';E[k].style.height=190*T.u+'px'}
  if(E.night){const n=nightSky(W,H);n.className='cx-f';E.night.replaceChildren(n)}
  const ow=max(w0+24,200);open.style.width=ow+'px';open.style.height=w0*.8+84+'px';open.style.transform=`translate(${Sx-ow/2}px,${T.hy-w0*.8-18}px)`;
  fx=show(id,T,K)}

 const css=(e,tr,o)=>{e.style.transform=tr;if(o!=null)e.style.opacity=o};
 /* where the chest is and how it's squashed, at clock t */
 function chestAt(){
  let y=0,r=0,s=0,th=0,q=1,X=T.hx,Y=T.hy;const hopIn=c=>{if(c<0)return;s+=c<.24?-.045*sin(c/.24*PI):c<.62?.03*sin((c-.24)/.38*PI):-.035*exp(-8*(c-.62))*cos((c-.62)*22);if(c>.24&&c<.62){const v=sin((c-.24)/.38*PI);y-=9*T.u*v;r=-1.4*v;th=5*v}};
  if(mode==='drop'){const f=.42,a=t-f;
   if(a<0){const p=t/f;y=-H*.75*(1-p*p);s=.1*p}else{s=-.2*exp(-7.5*a)*cos(a*17);if(a>.13&&a<.43)y=-26*T.u*sin(PI*(a-.13)/.3);if(a>.43)s+=-.09*exp(-9*(a-.43))*cos((a-.43)*20);hopIn(a<1.1?-1:(a-1.1)%2.8)}}
  else if(t<A){const b=min(beats-1,floor((t-.03)/BEAT)),bt=t-.03-b*BEAT,amp=.55+.45*(b+1)/beats+i*.05;
    if(b>=0){const v=bt<.25?sin(bt/.25*PI):0;y=-(9+4.5*b)*T.u*v*amp;s=bt<.25?.05*v:-.085*amp*exp(-9*(bt-.25))*cos((bt-.25)*24);r=(b%2?1:-1)*(2.2+.8*b)*amp*exp(-3.2*bt)*sin(bt*TAU*3.6);th=2.5+1.1*b+(4+1.2*b)*exp(-4*bt)*(.6+.4*sin(bt*30))}
    const k=io(seg(t,A-.26,.24));s=mix(s,-.17,k);th=mix(th,.8,k);y*=1-k;r*=1-k}
  else{const a=t-A,m=io(seg(a,.12,.75));s=-.17+.178*spring(a,2.5,.26);y=-14*T.u*(1+.35*i)*sin(PI*seg(a,.02,.3));if(a>.32)s-=.05*exp(-8*(a-.32))*cos((a-.32)*22);th=76*(kind==='royal'?spring(a,1.7,.38):kind==='silver'?spring(a,1.85,.34):spring(a,2.05,.3));
    X=mix(T.hx,T.cx,m);Y=mix(T.hy,T.fy,m);q=mix(1,T.q,m);if(i>2)y+=3*ring(a,7,6);s+=.006*sin(a*2.2)*seg(a,1.4,.6)}
  const sy=q*(1+s);T.mx=X;T.my=Y+y-79*T.u*sy;const[qx,qy]=calm?[0,0]:shake(h,i,T.u),z=h&&h<HOLD[i]&&!calm?1.05:1;T.mx+=qx;T.my+=qy;return{x:X+qx,y:Y+y+qy,r,sx:q*(1-s*.62)*z,sy:sy*z,th,air:-y,q,Y}}
 function paint(){
  const u=T.u,p=chestAt(),foot=` translate(${-100*u}px,${-160*u}px)`,tr=`translate(${p.x}px,${p.y}px) rotate(${p.r}deg) scale(${p.sx},${p.sy})`+foot,sh=1-min(.55,max(0,p.air)/(H*.5));
  css(E.cb,tr);css(E.cf,tr);css(E.shade,`translate(${p.x}px,${p.Y}px) scale(${sh*(parcel?p.q:p.sx)},${p.q*sh})`+foot,.35+.65*sh**2);
  const opened=mode==='go'?t-A:-1,on=opened>0,a=p.th*PI/180,up=54*sin(a)-6*(1-cos(a));let lift=up;
  if(parcel){ // the lid pops off, tumbles over the back and comes to rest leaning on the box
   lift=on?0:up;if(on){const f=seg(opened,0,.6),r=71*io(f)+6*ring(opened-.6,2.6,5);css(E.rim,`translate(${84*f*u}px,${(24*f-118*sin(PI*f**.85)-9*abs(ring(opened-.6,1.7,5)))*u}px) `+about(100*u,72*u,`rotate(${r}deg)`))}else css(E.rim,`translateY(${-up*u}px)`);
   const e=on?spring(opened,1.9,.34):0;css(E.inner,about(100*u,84*u,`scale(${.7+.3*e},${e})`),e>.02?1:0)}
  else{ // the lid swings on its hinge: the front edge rises, the outside flattens, the inside comes into view
   const n=1-.055*sin(a),x=100*u*(1-n),inn=max(0,(up-1)/58);css(E.rim,`translate(${x}px,${-up*u}px) scale(${n},1)`);css(E.dome,`translate(${x}px,${(78-up)*u}px) scale(${n},${max(0,cos(a))}) translateY(${-78*u}px)`);css(E.inner,`translateY(${72*u}px) scaleY(${inn}) translateY(${-70*u}px)`,inn>.02?1:0)}
  const v=mode==='go'?t-A+UNTIE:-1;for(const[k]of C.ties)css(E[k],...undo[kind][k](v,u,lift));
  // light out of the mouth
  const colA=on?bell(opened,0,.16,.75+.12*i,1.1)*(.8+.05*i)+.2*seg(opened,1,1):0,ch=mix(.25,1,out5(seg(opened,0,.42)))*(T.my-(i>1?-H*.05:T.iy-T.I*(.3+.35*i)))/240,cw=p.q*(.72+.16*i)*(1+.03*sin(t*5));
  css(E.col,`translate(${T.mx-T.w0/2*cw}px,${T.my+4*u-240*ch}px) scale(${cw},${ch})`,colA);
  if(E.doorL){const e=spring(opened,2.1,.5),w=io(seg(opened,.2,.62))*112,o=on?min(1,opened*9)*(1-io(seg(opened,.62,.4))):0,z=p.q;for(const[k,d]of[['doorL',-1],['doorR',1]])css(E[k],`perspective(700px) translate(${T.mx+d*70*u*z}px,${T.my+8*u}px) scale(${-d*z},${z*e}) rotateY(${-w}deg) translateY(${-190*u}px)`,o)}
  // the item
  let ia=0,ix=T.ix,iy=T.iy,is=1,ry=0,rz=0;const g=t-T.go;
  if(mode==='go'&&g>0){
   if(i===4){is=mix(.2,1,spring(g,1.15,.34));ry=360*out3(seg(g,0,.95));ia=seg(g,.02,.16);iy-=10*ring(g,1.1,2.6)}
   else{const pp=seg(g,0,RISE),d=i%2?1:-1;iy=mix(T.my+10*u,T.iy,spring(g/RISE*.9,1.02,.5));ix=T.mx+d*sin(pp*PI)*T.I*.2;is=mix(.22,1,spring(g,.95/RISE,.55));ry=360*io(seg(g,.08,RISE*.92));rz=d*9*sin(pp*PI);ia=seg(g,0,.07)}
   const idle=seg(t,T.land,1);iy+=sin((t-T.land)*1.9)*T.I*.022*idle;rz+=sin((t-T.land)*1.3)*1.2*idle}
  css(E.item,`translate(${ix}px,${iy}px) perspective(900px) rotateY(${ry%360}deg) rotate(${rz}deg) scale(${is}) translate(${-T.I/2}px,${-T.I/2}px)`,ia);
  if(i===4&&on){const e=out3(seg(opened,.06,.62));T.sx=T.ix-sin(e*PI)*T.I*.18;T.sy=mix(T.my,T.iy,e)}
  // the whole scene's light
  E.wash.style.opacity=on?[.12,.3,.5,.62,.3][i]*bell(opened,0,.3,.9,1.4)+[.1,.26,.4,.46,.2][i]*seg(opened,.6,1):0;
  if(E.night){const n=mode==='go'?.7*io(seg(t,.03+4*BEAT,.6))+.3*io(seg(opened,0,.4)):0;E.night.style.opacity=E.aur.style.opacity=n;if(n)aurora()}
  if(E.ray1){const e=on?spring(t-T.land+.45,1,.5)*.8+.2*out3(seg(opened,0,.4)):0,o1=on?out3(seg(t,T.land-.55,.5)):0;for(const[k,d,o]of[['ray1',9,.8],['ray2',-13,.6]])css(E[k],`translate(${T.ix}px,${T.iy}px) rotate(${t*d}deg) scale(${max(.01,e)}) translate(${-E[k].z/2}px,${-E[k].z/2}px)`,o1*o)}
  for(const[c,k]of[[gb,T.kb],[gf,T.kf]]){c.setTransform(k,0,0,k,0,0);c.globalAlpha=1;c.clearRect(0,0,W,H)}
  if(flakes)for(const f of flakes){const c=(t*f.s+f.p+(mode==='go'?.13:0))%1;spr(gb,K.mote('#ffffff'),(f.x+.03*sin(t*.7+f.w))*W,c*H*1.06-H*.03,f.r*1.7,.75*min(1,c*8)*(1-seg(c,.78,.2)))}
  if(!calm)seam(p,on,opened);
  if(kind==='royal'&&v>0&&!calm){const o=io(seg(v,0,.34))*(1-.75*seg(opened,0,.5)),r=(46+22*seg(v,.1,.4))*u*p.q;spr(gf,K.glow('#FF9CC6'),p.x,p.y-56*u*p.sy,r,o*.85)}
  if(on){fx.back(gb,t);fx.front(gf,t)}
  if(h&&!calm){const n=impact(gb,gf,h,i,cs,T);if(n!==flt)E.cb.style.filter=E.cf.style.filter=flt=n}
  words()}
 /* light in the crack of the lid. Its colour climbs one tier a beat and stops at the real one, never past it */
 const lvl=b=>min(i,max(0,b));
 function seam(p,on,op){
  const u=T.u;let L=0,lv=0,pv=0,m=1;
  if(mode==='drop')L=.12+.5*seg(p.th,0,5);else if(!on){const x=(t-.03)/BEAT,b=min(beats-1,max(0,floor(x)));lv=lvl(b);pv=lvl(b-1);m=io(seg(x-b,0,.35));L=(.42+.4*b/(beats-1)+.18*exp(-3*(x-b)*BEAT))*(1-.45*io(seg(t,A-.26,.22)))}else{L=1-seg(op,0,.4);lv=pv=i}
  if(L<=.01)return;const mk=f=>{for(const[l,a]of pv===lv?[[lv,1]]:[[pv,1-m],[lv,m]])if(a>.01)f(TIERS[IDS[l]].colors,a,l)};
  mk((c,a,l)=>{const g=gb,r=(118+16*l)*u*(.8+.3*L);g.globalAlpha=a*L*.85;g.drawImage(K.glow(c[0]),p.x-r*1.15,T.my-r,r*2.3,r*2);
   // fingers of light fanning up from behind the lid
   g.save();g.translate(p.x,T.my+4*u);for(let n=0;n<21;n++){const v=hash(n*3.3+l);const h=(74+62*v+13*l+12*sin(t*2.1+n*1.7))*u*(.5+.7*L)+24*u,z=g.createLinearGradient(0,-40*u,0,-h);z.addColorStop(0,rgba(c[0],.55));z.addColorStop(1,rgba(c[0],0));g.save();g.rotate((n-10+v*.9)*.115+.03*sin(t*1.7+n*2));g.fillStyle=z;g.globalAlpha=a*L*.75;g.beginPath();const m=(.7+5*v*v)*u;g.moveTo(-m*.5,0);g.lineTo(-m,-h);g.lineTo(m,-h);g.lineTo(m*.5,0);g.fill();g.restore()}g.restore()});
  const g=gf,gap=max(1.2,54*sin(p.th*PI/180)),y=(parcel?88:86)-gap/2;g.save();g.translate(p.x,p.y);g.rotate(p.r*PI/180);g.scale(p.sx*u,p.sy*u);g.translate(-100,-160);
  mk((c,a)=>{const line=(x0,x1,h,o,q)=>{const z=g.createLinearGradient(x0,0,x1,0),hi=blend(c[0],'#ffffff',q);for(const[k,b]of[[0,0],[.08,.7],[.3,1],[.44,.62],[.56,.62],[.7,1],[.92,.7],[1,0]])z.addColorStop(k,rgba(hi,b));g.fillStyle=z;g.globalAlpha=o;g.beginPath();g.moveTo(x0,y);g.quadraticCurveTo(100,y-h*2,x1,y);g.quadraticCurveTo(100,y+h*2,x0,y);g.fill()};
   const ry=11+gap*1.5;g.globalAlpha=a*L*.8;g.drawImage(K.glow(c[0]),2,y-ry,196,ry*2);const th=min(gap,13);line(18,182,th*.8,a*min(1,L*.8),.1);line(21,179,th*.52,a*min(1,L*1.1),.5);line(25,175,th*.2,a*min(1,L*1.3),.92)});
  g.restore()}
 const AUR=i===4&&[['#6FF0CF','#7FB6FF',.3,.34,1.1,0],['#9FE3FF','#C79BFF',.42,.3,.8,2.4],['#FFC2E6','#9C8BFF',.24,.26,1.4,4.4]].map(([a,b,...r])=>[cv(1,64,g=>fill(g,g.createLinearGradient(0,0,0,64),[[0,rgba(b,0)],[.35,rgba(b,.35)],[.78,rgba(a,.8)],[.92,rgba(a,.5)],[1,rgba(a,0)]],1,64)),...r]);
 function aurora(){const g=E.ga;g.clearRect(0,0,72,96);for(const[s,y,h,f,p]of AUR)for(let x=0;x<72;x++){const v=x/72,w=sin(v*4.2*f+t*.42+p)*.5+sin(v*9.5*f-t*.3+p*2)*.24,hh=96*h*(.72+.28*sin(v*13*f+t*.8+p));g.globalAlpha=.32+.28*sin(v*7*f-t*.55+p)*sin(v*23+t*.9);g.drawImage(s,x,96*y+w*11-hh+14,1,hh)}}
 const ENTER=[[0,1.9,.42,.7],[.09,1.7,.6,.94],[.17,0,0,1],[.25,1.9,.5,.92]];
 function words(){const s=t-T.say;if(!shown)open.style.opacity=mode==='drop'?seg(t,.75,.3):1-seg(t,0,.14);
  if(mode==='drop'||s<=0)return;if(!shown)reveal();if(s>3)return;
  parts.forEach((e,k)=>{const[d,f,z,s0]=ENTER[k],v=s-d;css(e,`translateY(${12*(1-out3(seg(v,0,.35)))}px)`+(f?` scale(${mix(s0,1,spring(v,f,z))})`:''),seg(v,0,.2))});
  pips.forEach((e,k)=>{if(k<=i)css(e,`scale(${max(0,spring(s-.06-k*.07,2.2,.38))})`)})}
 function reveal(){shown=true;when=performance.now();txt.style.visibility='visible';open.remove();host.style.cursor='default';go.focus({preventScroll:true});live.textContent=`${info.name}. ${name}. ${line}`}

 /* sounds, each played once as the clock passes it */
 const cues=[];if(sound&&!calm){for(let b=0;b<beats;b++)cues.push([.03+b*BEAT,()=>sfx.beat(lvl(b),b)]);cues.push([A-UNTIE,sfx.untie[kind]],[A-.12,parcel?()=>{}:sfx.creak],[A,()=>{sfx.pop();sfx.shimmer(i)}],[T.land-(i===4?.6:.3),()=>sfx.chord(id),1],[T.land,sfx.land]);cues.sort((a,b)=>a[0]-b[0])}
 const run=n=>{raf=requestAnimationFrame(run);const d=last?min(.05,(n-last)/1e3):0;last=n;if(mode==='go'&&h<HOLD[i]&&t+d>=A){t=A;h+=d}else{t+=d;if(h)h+=d}if(mode==='go')while(cue<cues.length&&t>=cues[cue][0])cues[cue++][1]();paint()};
 const vis=()=>{cancelAnimationFrame(raf);raf=last=0;if(over)return;if(D.hidden)sound&&ac?.suspend?.();else{if(sound&&mode==='go')ac?.resume?.();if(!calm)raf=requestAnimationFrame(run)}};
 function tap(){
  if(mode==='drop'){if(sound&&audio()&&!calm)sfx.tap();mode='go';t=0;
   if(calm){t=T.end+3;paint();for(const e of parts)css(e,'none',1);for(const e of pips)css(e,'none');for(const k in E)if(E[k].animate&&!E[k].classList.contains('cx-l'))E[k].animate([{opacity:0},{opacity:getComputedStyle(E[k]).opacity}],{duration:200,easing:'ease-out'});txt.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'});if(sound&&ac)sfx.chord(id)}
   return}
  if(!shown&&!skipped){skipped=true; // jump to the item arriving: the burst of light covers the cut
   const to=i===4?T.bloom:A+.16;if(t<to){h=i===4?9:HOLD[i];if(sound&&ac){while(cue<cues.length&&cues[cue][0]<=to&&!cues[cue][2])cue++;sfx.pop();sfx.shimmer(i)}t=to}}}
 function finish(){if(over||performance.now()-when<350)return;over=true;host.style.opacity=0;setTimeout(()=>{cancelAnimationFrame(raf);D.removeEventListener('keydown',key,true);D.removeEventListener('visibilitychange',vis);removeEventListener('resize',size);host.removeEventListener('click',click);
  for(const c of host.querySelectorAll('canvas'))c.width=c.height=0;host.replaceChildren();host.classList.remove('cx-host','cx-wide');for(const a of['role','aria-modal','aria-label'])host.removeAttribute(a);had==null?host.removeAttribute('style'):host.setAttribute('style',had);
  busy--;if(ac)setTimeout(()=>busy||ac.suspend(),2500);back?.focus?.({preventScroll:true});done()},200)}
 const click=e=>{e.stopPropagation();e.target.closest('.cx-go')?finish():tap()};
 const key=e=>{if(over)return;const k=e.key;if(k==='Tab')(shown?go:open).focus();else if(k==='Escape'){if(shown)finish();else{if(mode==='drop')tap();tap()}}else if(k==='Enter'||k===' '){if(!e.repeat)shown?finish():tap()}else return;e.preventDefault();e.stopPropagation()};
 const size=()=>{layout();if(calm)paint()};
 busy++;host.style.opacity=0;layout();if(calm)t=1.2;paint();void host.offsetWidth;host.style.opacity=1;open.focus({preventScroll:true});
 host.addEventListener('click',click);D.addEventListener('keydown',key,true);D.addEventListener('visibilitychange',vis);addEventListener('resize',size);vis()})}
