// THE ITEM BREAKS OUT: something inside is alive. It forces the chest, bursts straight up, hangs, ignites, settles.
import{put,half,lidAt}from'../assets.js';
export const duration=5,chest='volcanic';
export const beats={jolt1:.16,jolt2:.4,jolt3:.72,lock:1,hush:1.44,burst:1.62,rise:1.94,roof:2.075,hang:2.72,ignite:3.18,flare:3.7,settle:4.04,still:4.6};
const B=beats,{sin,cos,PI,floor,exp,abs,min,max,hypot,pow,round}=Math,TAU=PI*2;
const h=n=>{const s=sin(n*127.1+31.7)*43758.5453;return s-floor(s)},cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,f)=>a+(b-a)*f,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=x=>1-pow(1-cl(x),3),fr=x=>x-floor(x);
const D=(t,n=12)=>floor(t*n+1e-4); // number of the drawing being shown
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),tint=(a,b,f)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>round(mix(v,b[i],f)).toString(16).padStart(2,'0')).join('')};
/* ---------- pictures worked out once per chest and item (the same every time) ---------- */
const kept=new WeakMap,cv=(w,H)=>{if(typeof OffscreenCanvas!='undefined')return new OffscreenCanvas(w,H);const c=document.createElement('canvas');c.width=w;c.height=H;return c};
function kit(A){let k=kept.get(A);if(k)return k;
 const P=A.PALE,pal=(m,d)=>({main:m,deep:d,dark:tint(d,A.INK,.55),hot:tint(m,'#ffe25a',.55),core:tint(m,P,.86)});
 k={c:pal(A.chest.main,A.chest.deep),i:pal(A.item.main,A.item.deep),sky:['#0a0d1b','#131a33','#26305a']};
 const glow=m=>{const o=cv(128,128),q=o.getContext('2d'),l=q.createRadialGradient(64,64,0,64,64,64),[r,g,b]=rgb(m);for(const[s,a]of[[0,.85],[.18,.5],[.42,.2],[.7,.055],[1,0]])l.addColorStop(s,`rgba(${r},${g},${b},${a})`);q.fillStyle=l;q.fillRect(0,0,128,128);return o};
 k.gc=glow(k.c.main);k.gi=glow(k.i.main);k.gm=glow('#9db4f2');world(k,A);kept.set(A,k);return k}
/* ---------- the sword, drawn: flat planes, hard edges. Units: 330 x 1190, tip at the top ---------- */
// M turns drawing units into screen units, so the same drawing can be laid flat or thrown into deep perspective
const flat=w=>(x,y)=>[x*w/330,(y-595)*w/330];
const deep=(x0,y0,s0,x1,y1,s1,E)=>(x,y)=>{const e=E(cl((1190-y)/1190,-.1,1.15)),s=mix(s0,s1,e);return[mix(x0,x1,e)+x*s,mix(y0,y1,e)]};
function shape(g,P,M){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}if(a<0)P=[...P].reverse();P.forEach((p,i)=>{const q=P[(i+1)%P.length],n=max(1,Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/55));for(let j=0;j<n;j++){const v=M(mix(p[0],q[0],j/n),mix(p[1],q[1],j/n));g[i||j?'lineTo':'moveTo'](v[0],v[1])}});g.closePath()}
const both=R=>[...R,...[...R].reverse().map(([x,y])=>[-x,y])];
const BLADE=both([[0,14],[13,52],[29,128],[32,300],[36,520],[43,772]]),HALF=[[0,14],[13,52],[29,128],[32,300],[36,520],[43,772],[0,772]],CORE=both([[0,70],[7,170],[9,480],[15,768]]),
 GUARD=[[0,734],[30,744],[62,752],[98,748],[128,728],[146,700],[166,712],[163,748],[146,776],[133,770],[120,788],[78,794],[40,790],[26,812],[0,834],[-26,812],[-40,790],[-80,796],[-124,790],[-150,768],[-168,740],[-164,704],[-147,700],[-129,729],[-98,748],[-62,752],[-30,744]],
 GTOP=[[-160,706],[-148,704],[-128,735],[-97,755],[-62,759],[-28,752],[0,742],[28,752],[62,759],[97,755],[128,734],[147,705],[158,714],[140,750],[104,770],[62,775],[24,768],[0,758],[-24,768],[-62,775],[-104,771],[-142,752]],
 BOSS=[[-17,752],[17,752],[25,776],[15,808],[0,818],[-15,808],[-25,776]],GLOW=[[-164,742],[-146,764],[-122,782],[-80,788],[-40,782],[-26,806],[0,828],[26,806],[40,782],[78,786],[116,780],[132,764],[146,770],[133,770],[120,788],[78,794],[40,790],[26,812],[0,834],[-26,812],[-40,790],[-80,796],[-124,790],[-150,768]],BOSSL=[[-10,759],[8,759],[4,782],[-6,800],[-17,776]],
 GRIP=[[-18,812],[18,812],[15,950],[17,1092],[-17,1092],[-15,950]],GRIPL=[[-12,816],[-3,816],[-3,1088],[-12,1088],[-10,950]],POM=[[-20,1084],[20,1084],[40,1108],[41,1140],[24,1170],[-24,1170],[-41,1140],[-40,1108]],POML=[[-16,1092],[4,1092],[-14,1118],[-14,1146],[-25,1160],[-34,1138],[-33,1111]];
const qd=(a,b,c,n)=>Array.from({length:n},(_,i)=>{const f=i/n,e=1-f;return[a[0]*e*e+2*b[0]*e*f+c[0]*f*f,a[1]*e*e+2*b[1]*e*f+c[1]*f*f]});
// the sheet of flame: body plus five or six licks a side that are born at the guard, climb, hook over and tear free at the tip
function flame(g,M,T,s,o={}){const n=o.n||5,F=floor(T),q=T-F,to=o.to??1,top=mix(790,-10,to),wob=y=>o.still?0:7*sin(y*.011+T*5)*(1-y/900);
 const R=[],L=[];for(let i=0;i<=12;i++){const y=mix(778,max(top,20),i/12),v=(12+(y<128?y*.23:29+(y-128)*.022)+4*s);R.push([v+wob(y),y]);L.push([-v+wob(y),y])}
 const tp=top<30?[wob(0)*2.5,20-88*s*(o.still?.35:1+.25*sin(T*7))]:[0,top];shape(g,[...R,tp,...L.reverse()],M);
 for(let i=0;i<n;i++)for(const sd of[-1,1]){const p=(i+q+(sd>0?.45:0))/n,id=(i-F)*2+(sd>0?1:0);if(p>=1)continue;const e=pow(sin(PI*pow(p,.8)),.7),y=mix(772,40,p);if(y<top)continue;const l=(190+150*h(id*3.1)**1.4)*e*(.45+.55*s)*(o.k||1),u=(46+80*h(id*1.7)**1.3)*e*s*(o.k||1),b=30*(1-p*p*.6),sw=o.still?0:12*sin(T*6+id*2)*e,Q=(x,y)=>[sd*x+wob(y),y];
  shape(g,[...qd(Q(b-14,y+l*.42),Q(b+u*1.25,y+l*.3),Q(b+u*.92,y-l*.16),7),...qd(Q(b+u*.92,y-l*.16),Q(b+u*.78,y-l*.42),Q(b+u*1.12+sw,y-l*.86),6),...qd(Q(b+u*1.12+sw,y-l*.86),Q(b+u*.3,y-l*.5),Q(b+u*.26,y-l*.2),6),...qd(Q(b+u*.26,y-l*.2),Q(b-2,y-l*.3),Q(b-14,y-l*.62),4)],M);
  if(!o.still&&o.bits!==0&&p>.42&&h(id*5.3)>.45&&s>.8){const d=(p-.42)*l*1.3,X=b+u*1.2,Y=y-l-d,z=l*.2*(1-p)*1.6;shape(g,[Q(X,Y+z),Q(X+z*.42,Y+z*.1),Q(X+z*.2+sw*.3,Y-z*1.3),Q(X-z*.2,Y-z*.1)],M)}}}
const line=(g,c,P,M,w,f0=.15)=>ink(g,c,1,()=>{const N=22,A=[];for(let i=0;i<=N;i++){const f=i/N*(P.length-1),k=min(P.length-2,floor(f)),v=M(mix(P[k][0],P[k+1][0],f-k),mix(P[k][1],P[k+1][1],f-k));A.push(v)}const L=[],R=[];A.forEach((p,i)=>{const a=A[max(0,i-1)],b=A[min(N,i+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1,e=M(1,mix(P[0][1],P.at(-1)[1],i/N)),z=M(0,mix(P[0][1],P.at(-1)[1],i/N)),W=w*hypot(e[0]-z[0],e[1]-z[1])*pow(sin(PI*(i+.2)/(N+.4)),.6)*.5;L.push([p[0]-(b[1]-a[1])/d*W,p[1]+(b[0]-a[0])/d*W]);R.push([p[0]+(b[1]-a[1])/d*W,p[1]-(b[0]-a[0])/d*W])});[...L,...R.reverse()].forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath()});
const EDGE=[[45,768],[38,520],[34,300],[31,128],[14,50],[1,16]],RIDGE=[[0,768],[0,60]];
// handle: bronze pulled to a dull olive with a narrow pale edge; black in ink frames
function hilt(g,A,M,c,ow){const o=(col,P)=>ink(g,col,1,()=>P.forEach(p=>shape(g,p,M)));if(ow){g.strokeStyle=c.line||A.INK;g.lineWidth=ow;g.lineJoin='round';g.beginPath();[GUARD,GRIP,POM].forEach(p=>shape(g,p,M));g.stroke()}
 o(c.grip,[GRIP]);if(c.gripL)o(c.gripL,[GRIPL]);if(c.wrap)for(let k=0;k<8;k++)line(g,c.wrap,[[-17,838+k*32],[17,822+k*32]],M,5);o(c.base,[GUARD,POM]);if(c.lit){o('#30271a',[GLOW]);o(c.lit,[GTOP,POML]);o(c.boss,[BOSS]);o(c.bossL,[BOSSL]);line(g,c.edge,[[-156,707],[-128,735],[-97,753],[-62,757],[-28,750]],M,5);line(g,c.edge,[[28,750],[62,757],[97,753],[128,733],[147,706]],M,5);line(g,A.INK,[[-108,766],[-72,790]],M,4);line(g,A.INK,[[78,766],[112,780]],M,4);line(g,A.INK,[[-24,776],[-14,812]],M,4);line(g,A.INK,[[24,776],[14,812]],M,4)}else if(c.edge){line(g,c.edge,[[34,798],[74,804],[122,790],[158,752],[163,724]],M,5);line(g,c.edge,[[41,1112],[42,1140],[25,1170]],M,5)}}
const BRONZE={base:'#54452c',lit:'#8d7443',boss:'#6b5834',bossL:'#a98d55',edge:'#d9c08a',grip:'#2a2230',gripL:'#4d3f4c',wrap:'#120e18'};
// mode: sleep (dark iron), lit, black (first hit), burn (second hit)
function sword(g,t,A,K,M,mode,o={}){const T=o.T??t*2.1,s=o.size||1,ow=o.ow??2.2,out=(c,W,f)=>{g.strokeStyle=c;g.lineWidth=W;g.lineJoin='round';g.beginPath();f();g.stroke()},fl=(c,s,q={})=>ink(g,c,1,()=>flame(g,M,T,s,{...o,...q}));
 if(mode=='sleep'){const N={still:1,k:.62,n:5};out(A.INK,ow*1.5,()=>flame(g,M,.4,.8,N));ink(g,'#1a1c2f',1,()=>flame(g,M,.4,.8,N));ink(g,'#2b3049',1,()=>shape(g,BLADE,M));ink(g,'#454d73',1,()=>shape(g,HALF,M));line(g,A.INK,RIDGE,M,5);line(g,mix2(K.i.main,K.i.deep,.5+.4*sin(t*5)),[[0,766],[2,560],[-1,380],[0,170]],M,3.5);line(g,'#c3d0f4',EDGE,M,5);for(const[y,l]of[[640,60],[470,44],[270,52]])line(g,'#1a1c2f',[[34,y],[12,y-l]],M,4);hilt(g,A,M,BRONZE,ow);return}
 if(mode=='lit'){fl(K.i.deep,1.22*s);fl(K.i.main,.92*s);fl(K.i.hot,.5*s,{k:.8*(o.k||1)});ink(g,tint(K.i.hot,A.PALE,.45),1,()=>shape(g,BLADE,M));ink(g,A.PALE,1,()=>shape(g,CORE.map(([x,y])=>[x*1.7,y]),M));for(const[x,y,l]of[[30,690,120],[-29,560,130],[25,410,110],[-24,270,90]])line(g,K.i.main,[[x,y],[x*.72,y-l*.5],[x*.8,y-l]],M,4.5);if(o.hilt!==0)hilt(g,A,M,BRONZE,ow);return}
 if(mode=='black'){const N={still:1,n:5,k:.85},a=()=>flame(g,M,.4,1,N);if(o.halo)out(o.halo,o.hw||16,()=>{a();[GUARD,GRIP,POM].forEach(p=>shape(g,p,M))});ink(g,A.INK,1,a);hilt(g,A,M,{base:A.INK,grip:A.INK,edge:o.hot},0);ink(g,o.edge,1,()=>shape(g,[[47,768],[38,520],[34,300],[30,128],[0,12],[21,128],[25,300],[29,520],[31,768]],M));line(g,o.hot,EDGE,M,6);line(g,o.edge,[[-8,740],[-5,520],[-2,330]],M,3);return}
 // burn: white core kept for this moment
 out(A.INK,ow*2.4,()=>flame(g,M,T,1.2,o));if(o.halo)out(o.halo,ow*.7,()=>flame(g,M,T,1.34,o));ink(g,A.INK,1,()=>flame(g,M,T,1.2,o));fl(K.i.main,.86);fl(K.i.hot,.42,{k:.8});ink(g,A.PALE,1,()=>shape(g,BLADE,M));for(const[x,y,l]of[[34,700,170],[-33,600,150],[27,430,130],[-25,300,110]])line(g,A.INK,[[x,y],[x*.6,y-l*.5],[x*.72,y-l]],M,5);hilt(g,A,M,{base:A.INK,grip:A.INK,edge:K.i.hot,line:o.halo||A.INK},o.halo?ow*1.3:0)}
const mix2=(a,b,f)=>tint(a,b,cl(f));
/* ---------- the chest ---------- */
// w is the width of the whole picture frame; x,y is where the gem sits. lift strains the lid, deg swings it. heat makes the cracks run
const GEM=A=>A.d3?A.d3.gem:A.chest.gem,FR=A=>A.d3?A.d3.open[0].img:A.im.closed,FOOT=A=>A.d3?A.d3.foot:A.chest.foot;
function chestPic(g,t,A,K,{x,y,w,r=0,sx=1,sy=1,lift=0,deg=0,heat=0}){const p=GEM(A),H=w*FR(A).height/FR(A).width;g.save();g.translate(x,y+(FOOT(A)-p[1])*H);g.rotate(r);g.scale(sx,sy);g.translate(0,-(FOOT(A)-p[1])*H);const o={x:0,y:0,w,p},hot=im=>im&&heat>0&&add(g,()=>{for(const a of[heat*(.75+.35*sin(t*5)),heat-.6])if(a>0)put(g,im,{...o,a:min(1,a)})});
 if(!A.d3){half(g,A.im.closed,A.chest.lid,'box',o);half(g,A.im.closed,A.chest.lid,'lid',{...o,y:-lift-deg*w*.004});hot(A.im.glow)}
 else if(deg>.5){lidAt(g,A,deg,'img',o);add(g,()=>lidAt(g,A,deg,'glow',{...o,a:min(1,heat)}))}
 else if(lift>.3){put(g,A.d3.box.img,o);hot(A.d3.box.glow);put(g,A.d3.lid.img,{...o,y:-lift,r:-lift*.0016});add(g,()=>put(g,A.d3.lid.glow,{...o,y:-lift,r:-lift*.0016,a:min(1,heat)}))}
 else{put(g,A.d3.open[0].img,o);hot(A.d3.open[0].glow)}g.restore()}
/* ---------- marks ---------- */
// one hair: thin, tapered at both ends, fattest a third of the way along. Added to the current path
function hair(g,x,y,X,Y,w,cx=(x+X)/2,cy=(y+Y)/2){const L=hypot(X-x,Y-y)||1,nx=-(Y-y)/L*w,ny=(X-x)/L*w;g.moveTo(x,y);g.quadraticCurveTo(cx+nx,cy+ny,X,Y);g.quadraticCurveTo(cx-nx,cy-ny,x,y)}
const ink=(g,c,a=1,f)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();f();g.fill();g.globalAlpha=1};
const add=(g,f)=>{g.save();g.globalCompositeOperation='lighter';f();g.restore()};
const orb=(g,s,x,y,rx,ry=rx,a=1)=>{if(a<=0)return;g.globalAlpha=min(1,a);g.drawImage(s,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1};
// a tongue of flame: slim S that leaves the edge, swings out and is pulled upright, sharp at the end
function curl(g,x,y,l,w,lean,hook){const X=x+lean*l,Y=y-l,b=hook*l*.3;g.moveTo(x-w*.4,y+w*2.4);g.bezierCurveTo(x-w+b,y-l*.22,X-w*1.1+b,Y+l*.42,X,Y);g.bezierCurveTo(X+w*.5+b*.9,Y+l*.46,x+w*1.3+b*.8,y-l*.2,x+w*.4,y+w*2.4);g.closePath()}
// a long thin wisp swimming upward
function wisp(g,x,y,l,w,ph,sway){const n=9,P=[];for(let k=0;k<=n;k++){const f=k/n;P.push([x+sin(f*4.6-ph)*sway*(.25+f),y-l*f,w*sin(PI*pow(f,.7))*(.6+.4*sin(f*17+ph*2))])}P.forEach((p,k)=>g[k?'lineTo':'moveTo'](p[0]-p[2],p[1]));for(let k=n;k>=0;k--)g.lineTo(P[k][0]+P[k][2],P[k][1]);g.closePath()}
const embers=(g,t,{x,y,w,H,n,c,seed=1,up=60,s=1})=>ink(g,c,.9,()=>{for(let k=0;k<n;k++){const q=k*7.3+seed,p=fr(t*(.3+.5*h(q))*up/60+h(q*1.7)),X=x+(h(q*2.3)-.5)*w+sin(t*2.4+q)*9*p,Y=y-p*H,r=(.5+1.3*h(q*3.1))*sin(p*PI)*s,d=sin(t*3+q)*1.4;hair(g,X,Y,X+d*r,Y-r*(3.5+3*h(q)),r*.9)}});
// add a tapered ribbon through points to the current path
function ribbon(g,P,w,rough=0,s=0){const n=P.length-1,A=[],C=[];for(let i=0;i<=n;i++){const p=P[max(0,i-1)],q=P[min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1,v=w*pow(sin(PI*(i+.15)/(n+.3)),.8)*(1-rough*h(i*3.1+s));A.push([P[i][0]-dy/d*v,P[i][1]+dx/d*v]);C.push([P[i][0]+dy/d*v,P[i][1]-dx/d*v])}A.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(C[i][0],C[i][1]);g.closePath()}
// a loaded brush: solid where it lands, splitting into dry hairs as it runs out
function dry(g,x,y,a,L,W,s,bend=0){const n=max(2,min(15,round(W/2.6)+2)),C=cos(a),S=sin(a),nx=-S,ny=C;for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*W*.9,e=1-pow(abs(o)/W*2,2)*.35,l=L*(.38+.62*h(s+i*2.7))*e,b=L*.05*h(s+i),bw=bend*l,q=o*(1+.35*h(s+i*5)),X0=x+C*b+nx*o*.55,Y0=y+S*b+ny*o*.55,X1=x+C*l+nx*(q+bw),Y1=y+S*l+ny*(q+bw);hair(g,X0,Y0,X1,Y1,W/n*1.5+.35,x+C*l*.4+nx*o,y+S*l*.4+ny*o)}}
const drops=(g,x,y,a,s,n,R,sz)=>{for(let k=0;k<n;k++){const b=a+(h(s+k*1.9)-.5)*1.7,r=R*(.15+h(s+k*2.3)**1.4),X=x+cos(b)*r,Y=y+sin(b)*r,l=sz*(.6+5*h(s+k*3.1)**3);hair(g,X-cos(b)*l,Y-sin(b)*l,X+cos(b)*l*.6,Y+sin(b)*l*.6,sz*(.2+.7*h(s+k*4.7)**2))}};
/* ---------- the place: painted once in layers, then moved by the camera ---------- */
const SC=1.5,paint=(x,y,w,H,f)=>{const o=cv(round(w*SC),round(H*SC)),q=o.getContext('2d');q.scale(SC,SC);q.translate(-x,-y);f(q);return{o,x,y,w,H}};
const lay=(g,s,dx=0,dy=0)=>g.drawImage(s.o,s.x+dx,s.y+dy,s.w,s.H);
const poly=(q,c,P,a=1)=>ink(q,c,a,()=>{P.forEach((p,k)=>q[k?'lineTo':'moveTo'](p[0],p[1]));q.closePath()});
// one worn stone, three planes: body, hard shadow along its lower right, one chipped light edge. A few carry a crack
function stone(q,x,y,w,H,base,s,lt=1){const j=k=>(h(s*7.7+k)-.5)*3,c=[[x+2+j(1),y+1.5],[x+w-1.5,y+2+j(4)*.4],[x+w-2+j(5)*.4,y+H-1.5],[x+1.5,y+H-2+j(8)*.4]],b=tint(base,'#0a0c18',floor(h(s*3.1)*3)*.11);poly(q,'#080a15',[[x-1,y-1],[x+w+1,y-1],[x+w+1,y+H+1],[x-1,y+H+1]]);poly(q,b,c);
 const d=H*.2,e=min(w*.12,9);poly(q,tint(b,'#070914',.42),[c[2],c[3],[x+w*.3,y+H-d*.8],[x+w-e*1.2,y+H-d-2],[x+w-e,y+H*(.2+.3*h(s))],c[1]]);
 poly(q,tint(b,'#b9c8f2',.3*lt),[c[0],[x+w*(.45+.35*h(s*2)),y+2],[x+w*(.35+.3*h(s*2)),y+5],[x+6,y+5.5],[x+5,y+H*(.35+.3*h(s*5))],[x+2,y+H*.72]]);
 if(h(s*9.3)>.8)ink(q,'#05060f',1,()=>{let X=x+w*(.35+.4*h(s*4)),Y=y+1;for(let k=0;k<3;k++){const X2=X+(h(s*5+k)-.5)*14,Y2=Y+H*.24;hair(q,X,Y,X2,Y2+2,1.6-k*.4);X=X2;Y=Y2}})}
function jar(q,x,y,w,H,c,s){const P=[],pr=v=>w*(v<.1?.24:v<.18?.17:.5*pow(sin(PI*cl((v-.1)/.98)),.62)*(.8+.25*(1-v))),side=(a,b,col)=>{const R=[];for(let k=1;k<=14;k++)R.push([x+pr(k/14)*a,y-H+H*k/14]);for(let k=14;k>=1;k--)R.push([x+pr(k/14)*b,y-H+H*k/14]);poly(q,col,R)};for(let k=0;k<=14;k++)P.push([x-pr(k/14),y-H+H*k/14]);for(let k=14;k>=0;k--)P.push([x+pr(k/14),y-H+H*k/14]);poly(q,c,P);side(-1,-.35,tint(c,'#070914',.5));side(.45,.72,tint(c,'#b9c8f2',.28));ink(q,'#070914',.8,()=>hair(q,x-pr(.36),y-H*.64,x+pr(.36),y-H*.64,1))}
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
  for(const[x,w]of[[-34,74],[352,74]]){for(let y=70;y<500;y+=52)stone(q,x,y,w,52,'#454d74',s++,1);for(const[a0,a1,cc]of[[0,.24,'rgba(5,6,16,.72)'],[.24,.4,'rgba(5,6,16,.3)'],[.66,.76,'rgba(170,190,240,.16)'],[.86,1,'rgba(5,6,16,.55)']]){q.fillStyle=cc;q.fillRect(x+w*a0,70,w*(a1-a0),432)}stone(q,x-10,44,w+20,28,'#59638d',s++,1.2);stone(q,x-5,490,w+10,22,'#434b6e',s++,1)}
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
const town=()=>paint(-160,0,720,420,q=>{for(let L=0;L<4;L++){const b=tint('#46568f','#131831',L/3),y0=40+L*62;poly(q,b,[[-160,420],...Array.from({length:37},(_,k)=>[-160+k*20,y0+26*sin(k*.5+L*2)+18*sin(k*1.3+L)]),[560,420]]);if(L)for(let k=0;k<30;k++){const x=-150+h(k+L*40)*690,w=12+20*h(k*2+L)*(.5+L*.4),H=8+16*h(k*3+L)*(.5+L*.4),y=y0+34+40*h(k*4+L)+26*sin((x+160)/40+L*2)*.6;poly(q,tint(b,'#0a0d1c',.45),[[x,y-H],[x+w,y-H],[x+w,y+8],[x,y+8]]);poly(q,tint(b,'#9fb2e6',.42),[[x+w*.62,y-H],[x+w,y-H],[x+w,y+8],[x+w*.62,y+8]]);ink(q,'#dbe5ff',.5,()=>hair(q,x,y-H,x+w,y-H,.8));if(h(k*9+L)>.72)ink(q,'#ffc983',.9,()=>q.rect(x+w*.25,y-H*.6,2,3))}}});

// moonlit cloud in four hard tones: each lobe is a flat shape with a hard lit cap on the moon side
const cloud=(s,fl)=>paint(0,0,640,340,q=>{const L=[],T=fl?9:6,blob=(x,y,r,k)=>{for(let j=0;j<=30;j++){const n=j%30,u=n/30*TAU,b=r*(.93+.07*sin(u*4+k*2)+.05*h(n+k*3.1+s));q[j?'lineTo':'moveTo'](x+cos(u)*b*1.2,y+sin(u)*b*.86)}q.closePath()};
 for(let m=0;m<T;m++){const x=80+480*(m+.6*h(m+s))/T,e=1-pow(abs(x-320)/300,2),R=fl?46+22*h(m*2+s):44+50*e*(.6+.6*h(m*2+s)),y=250-R*.7-(fl?0:100*e*h(m*5+s)**.8);L.push([x,y,R]);for(let i=0;i<9;i++){const u=PI*(-1.08+1.16*(i+.6*h(i*3.3+m*7+s))/9),f=.78+.25*h(i*1.7+m);L.push([x+cos(u)*R*1.2*f,y+sin(u)*R*.92*f,R*(.24+.3*h(i*2.9+m+s))])}for(let i=0;i<4;i++)L.push([x+(h(i*4+m+s)-.5)*R*2.4,y+R*(.45+.5*h(i*5+m)),R*(.36+.26*h(i*6+m))])}
 L.sort((a,b)=>(a[1]+a[2]*.5)-(b[1]+b[2]*.5));const Q=['#182145','#232f5c','#33427a','#4f639f','#8296cd'];L.forEach(([x,y,r],k)=>{const v=y+r<215?1:0,lt=cl(1.1-y/270+.2*(x/640)),z=lt>.62?1:lt>.36?.5:0;ink(q,Q[v+(z>.6?1:0)],1,()=>blob(x,y,r,k));q.save();q.beginPath();blob(x,y,r,k);q.clip();ink(q,Q[min(3,v+1+(z>.6?1:0))],1,()=>blob(x+r*.3,y-r*.34,r*.92,k+7));if(z>.4)ink(q,Q[min(4,v+2+(z>.6?1:0))],1,()=>blob(x+r*.55,y-r*.62,r*.8,k+3));q.restore()});
 q.globalCompositeOperation='destination-out';const l=q.createLinearGradient(0,205,0,300);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,'#000');q.fillStyle=l;q.fillRect(0,205,640,140)});
// worn block the box stands on: top centre is 0,0, unit is the chest picture's width/372
const block=()=>paint(-225,-80,450,240,q=>{stone(q,-204,8,150,62,'#59628a',901,1);stone(q,-54,8,140,62,'#4f5880',902,1);stone(q,86,8,118,62,'#495277',903,1);stone(q,-214,70,214,76,'#465076',904,.8);stone(q,0,70,214,76,'#3f486c',905,.8);
 poly(q,'#0a0c18',[[-209,10],[-164,-68],[172,-68],[209,10]]);poly(q,'#59638d',[[-205,8],[-161,-66],[169,-66],[205,8]]);poly(q,'#454e76',[[-60,8],[-20,-66],[169,-66],[205,8]]);poly(q,'#aebce8',[[-205,8],[205,8],[202,3],[-20,4],[-60,2],[-202,3]]);
 ink(q,'#070813',1,()=>{hair(q,-60,8,-24,-60,1.6);let x=120,y=-30;for(let k=0;k<5;k++){const X=x+(h(k*3)-.3)*20,Y=y+20;hair(q,x,y,X,Y+3,2-k*.3);x=X;y=Y}})});
// the roof from outside: one slope of clay tiles under a ridge, whole until the sword comes through
const RH=[196,-392]; // where it breaks
const roof=hole=>paint(-140,-640,680,560,q=>{const row=[-592,-566,-536,-501,-460,-412,-356,-290,-214,-126,-60];poly(q,'#0a0c18',[[-140,-596],[540,-596],[540,-80],[-140,-80]]);
 for(let r=row.length-2;r>=0;r--){const y=row[r],H=row[r+1]-y,w=30+r*8.5,n=Math.ceil(400/w);for(let k=-n;k<=n;k++){const x=196+(k+(r%2?.5:0))*w,b=tint(['#3c456f','#333b61','#2a3154'][floor(h(k*3+r*7)*3)],'#141831',r*.045);if(x>560||x<-180)continue;if(hole&&hypot((x+w/2-RH[0])/1.25,y+H/2-RH[1])<74+22*h(k*5+r*3))continue;
   poly(q,'#080a15',[[x,y],[x+w,y],[x+w,y+H+4],[x+w*.74,y+H+11],[x+w*.26,y+H+11],[x,y+H+4]]);poly(q,b,[[x+1.5,y],[x+w-1.5,y],[x+w-1.5,y+H+1],[x+w*.72,y+H+8],[x+w*.28,y+H+8],[x+1.5,y+H+1]]);poly(q,tint(b,'#0a0c18',.45),[[x+w*.7,y],[x+w-1.5,y],[x+w-1.5,y+H+1],[x+w*.72,y+H+8]]);poly(q,tint(b,'#b9c8f2',.26),[[x+w*.16,y+H*.45],[x+w*.27,y+H*.4],[x+w*.29,y+H+4],[x+w*.18,y+H+1]])}}
 for(let k=0;k<12;k++){const x=-150+k*60;poly(q,'#080a15',[[x,-606],[x+59,-606],[x+59,-582],[x,-582]]);poly(q,'#4c578a',[[x+2,-604],[x+57,-604],[x+57,-586],[x+2,-586]]);poly(q,'#8c9dcf',[[x+2,-604],[x+57,-604],[x+50,-600],[x+4,-600]])}});

const near=()=>paint(-120,-200,640,1040,q=>{ // things close to the lens, dark, with a thread of moon on them
 for(let k=0;k<23;k++){const y=-200+k*21,x=2+3*sin(k*.7);q.lineWidth=4;q.strokeStyle='#05060d';q.beginPath();q.ellipse(x,y,k%2?2.5:7,13,.08,0,TAU);q.stroke();ink(q,'#8c9dcf',.7,()=>hair(q,x+(k%2?3:8),y-9,x+(k%2?3:8),y+7,.9))}
 jar(q,412,800,150,190,'#0d0e1b',2);jar(q,-26,830,130,150,'#0b0c18',4)});
function world(K,A){K.room=room(A,K);K.lit=roomLit(A,K);K.block=block();K.near=near();K.roof=roof(0);K.torn=roof(1);K.town=town();K.cl=[cloud(1),cloud(5),cloud(9,1),cloud(14,1)];
 K.moon=paint(-60,-60,120,120,q=>{ink(q,'#dfe6fb',1,()=>q.arc(0,0,38,0,TAU));q.save();q.beginPath();q.arc(0,0,38,0,TAU);q.clip();ink(q,'#b9c7ee',1,()=>{q.arc(0,0,38,0,TAU);q.moveTo(46,-9);q.arc(9,-9,37,0,TAU,true)});for(const[x,y,r]of[[-12,-10,8],[8,6,5],[-4,14,6],[14,-14,4]])ink(q,'#c6d2f3',1,()=>q.ellipse(x,y,r*1.3,r,.3,0,TAU));q.restore()})}
/* cam: x,y look-at point, z zoom, r roll. heat: how hard the chest lights the room. where: in, dark, out. broken: roof has its hole.
   mid(): what stands in the middle distance. Swap this one function (or its layers) to use a painted picture instead. */
const CLOUDS=[[-900,.34,1,60,.9],[-1130,.5,2,120,1],[-1390,.7,0,420,1.2],[-1560,.45,3,230,1.1],[-1640,.95,2,-40,1.3],[-1780,.85,1,440,1.25],[-1980,.6,0,10,1.1],[-2130,.9,3,400,1.3],[-1400,1.35,0,-235,1.15],[-1700,1.5,1,655,1.2],[-1980,1.4,3,-255,1.2]];
export function place(g,t,A,K,cam,mid){const{x:cx=196,y:cy=350,z=1,r=0,heat=0,warm=0,where='in',broken=0,haze=0}=cam,at=(p,f)=>{g.save();const s=1+(z-1)*min(1.15,.25+p*.75);g.translate(196,350);g.rotate(r*(.6+.4*p));g.scale(s,s);g.translate(-196-(cx-196)*p,-350-(cy-350)*p);f();g.restore()},up=350-cy;
 if(where=='dark'){g.fillStyle='#04050b';g.fillRect(-80,-80,560,860);for(let k=0;k<4;k++){const y=fr(k/4+up*.0013)*1000-150;poly(g,'#0d0e1a',[[-60,y],[460,y+26],[460,y+66],[-60,y+44]]);ink(g,K.c.deep,.8,()=>hair(g,40,y+48,360,y+63,2.4))}mid&&mid(at);return}
 if(where=='in'){g.fillStyle='#070813';g.fillRect(-80,-80,560,860);at(1,()=>{lay(g,K.room);if(heat>0)add(g,()=>{g.globalAlpha=min(1,heat);lay(g,K.lit);g.globalAlpha=1})});if(up<330)shaft(g,t,at);mid&&mid(at);if(up<500)at(1.35,()=>lay(g,K.near));return}
 const l=g.createLinearGradient(0,-40,0,740);[['#080c22',0],['#142151',.42],['#2f4180',.86],['#4a5f9f',1]].forEach(([c,s])=>l.addColorStop(s,c));g.fillStyle=l;g.fillRect(-80,-80,560,860);
 ink(g,'#dfe8ff',.8,()=>{for(let k=0;k<54;k++){const x=h(k*1.3)*420-14,y=h(k*2.7)*470+up*.012,R=(.4+.8*h(k*4)**3)*(.65+.35*sin(t*4+k));hair(g,x-R*1.6,y,x+R*1.6,y,R)}});
 at(.05,()=>{add(g,()=>orb(g,K.gm,328,-72,150,150,.4));lay(g,K.moon,328,-72)});
 at(.16,()=>{for(let k=0;k<4;k++){const s=K.cl[k%4],w=430+90*h(k);g.globalAlpha=.55;g.drawImage(s.o,(h(k*5)*330-190)+t*2.5*(k%2?1:-1),-345+95*k,w,w*.53);g.globalAlpha=1}});
 if(up<2100)at(.3,()=>lay(g,K.town,0,-60));
 const bank=(a,b)=>CLOUDS.forEach(([wy,p,s,x,sz],k)=>{if(p<a||p>=b)return;const w=560*sz;at(p,()=>{const y=350+(wy-350)*p,sy=y-(350+(cy-350)*p);if(sy<-900||sy>900)return;g.drawImage(K.cl[s].o,x-w/2+sin(t*.4+k)*8+(k%2?1:-1)*t*5*p,y-w*.26,w,w*.53)})});
 bank(0,.6);if(up<1500)at(1,()=>lay(g,broken?K.torn:K.roof));bank(.6,1);
 if(up>1500)at(.42,()=>{const y=350-2650*.42;for(let k=0;k<5;k++){const f=k/4,s=K.cl[2+k%2],w=520+170*f,X=196+(h(k*3.7+2)-.5)*230+(k%2?1:-1)*t*(3+5*f),Y=y+205+f*150;g.drawImage(s.o,X-w/2,Y-w*.26,w,w*.53);if(warm&&k<4)add(g,()=>orb(g,K.gi,196,Y-26,230-20*k,54,warm*.34))}});
 if(haze>0){g.globalAlpha=haze;g.fillStyle='#1c2856';g.fillRect(-80,-80,560,860);g.globalAlpha=1}
 mid&&mid(at);bank(1,9)}
// moonlight falling from the window in three flat bars, with a little dust turning in it
function shaft(g,t,at){at(1,()=>add(g,()=>{const l=g.createLinearGradient(330,20,120,560);l.addColorStop(0,'rgba(120,145,215,.3)');l.addColorStop(.7,'rgba(90,115,190,.12)');l.addColorStop(1,'rgba(90,120,200,0)');g.fillStyle=l;for(let k=0;k<3;k++){const x=309+k*15;g.globalAlpha=.6+.15*sin(t*.7+k*2);g.beginPath();g.moveTo(x,-40);g.lineTo(x+11,-40);g.lineTo(x-150+30*k+34,600);g.lineTo(x-190+30*k,600);g.closePath();g.fill()}g.globalAlpha=1;
 ink(g,'#cddaff',.75,()=>{for(let k=0;k<30;k++){const q=k*3.7,f=fr(h(q)+t*(.02+.03*h(q*2))),y=-20+f*560,x=mix(330,140,f)+(h(q*3)-.5)*(40+90*f)+sin(t*.8+k)*7,R=(.4+.9*h(q*4)**2)*(.5+.5*sin(t*1.7+k*2));hair(g,x-R*1.7,y,x+R*1.7,y+R*.5,abs(R))}})}))}
/* ---------- shapes of energy: flat torn sheets with hard edges ---------- */
// a ragged sheet running along the y axis from 0 to -L, W wide where it is fullest; its edges break into hooked points
function tear(g,L,W,s,n=5,t=0){const side=sd=>{let P=[[sd*W*.05,0]],a=P[0];for(let k=0;k<n;k++){const f=(k+.7+.5*(h(s+k*3+sd)-.5))/n,b=W*(.1+.34*sin(PI*min(1,f*.62+.08))),y=-L*f*.74,big=.35+.9*h(s+k*5+sd*2),tip=[sd*(b+W*.26*big*(1-.5*f)+W*.03*sin(t*9+k)),y-L*(.07+.17*big)],back=[sd*b*(.78-.3*f),y-L*.02];P.push(...qd(a,k?[sd*(b+W*.1*big),y+L*.09]:[sd*b*.75,y*.55],tip,7),...qd(tip,[sd*b*.95,y-L*.05],back,5));a=back}P.push(a);return P};
 const R=side(1),Q=side(-1),T=[],m=3;let a=R.at(-1);for(let k=0;k<m;k++){const x=W*(.13-.13*k)+W*.05*sin(t*7+k),tip=[x+W*.07*(h(s+k*9)-.3),-L*(k==1?1.12:.86+.16*h(s+k*13))],b=k<m-1?[W*(.07-.13*k),-L*(.7+.05*k)]:Q.at(-1);T.push(...qd(a,[mix(a[0],tip[0],.35)+W*.05,mix(a[1],tip[1],.6)],tip,6),...qd(tip,[x-W*.02,mix(tip[1],b[1],.45)],b,6));a=b}
 P5(g,[...R,...T,...Q.reverse()])}
const P5=(g,P)=>{P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath()};
const turned=(g,x,y,r,f)=>{g.save();g.translate(x,y);g.rotate(r);f();g.restore()};
/* ---------- shots ---------- */
const E3=(a,b,t)=>{const x=cl((t-a)/(b-a));return x<.5?4*x*x*x:1-pow(2-2*x,3)/2},gmix=(a,b,f)=>a*pow(b/a,f);
const HOP=[[B.jolt1,4,.1],[B.jolt2,8,.14],[B.jolt3,16,.19]],hop=t=>HOP.reduce((s,[a,H,d])=>{const e=(t-a)/d;return s+(e>0&&e<1?4*e*(1-e)*H:0)},0),land=t=>HOP.reduce((s,[a,H,d])=>{const e=t-a-d;return s+(e>0?exp(-e*13)*cos(e*40)*H/16:0)},0);
const W3=372; // width of the chest's picture frame in the room
const seat=A=>{const w=A.d3?W3:322,H=w*FR(A).height/FR(A).width,p=GEM(A);return{w,H,x:196+(p[0]-(A.d3?.515:.5))*w,y:508-(FOOT(A)-p[1])*H}};
// one unbroken camera move: it stirs, stronger each time; we are pulled to the lock; thrown back out; silence
function vault(g,t,A,K){const{w,H,x:gx,y:gy}=seat(A),T=[.06,.2,.36].map(a=>B.lock+a),up=hop(t),Q=land(t),push=T.reduce((s,a)=>{const e=t-a;return s+(e>0?exp(-e*11)*sin(e*30+.3):0)},0),rise=T.reduce((s,a,k)=>s+sm(0,.05,t-a)*(k+1)/6,0);
 const inn=E3(.94,1.12,t),back=E3(B.hush-.08,B.hush+.08,t),c=inn*(1-back),quiet=sm(B.hush,B.hush+.1,t),z=gmix(gmix(1+.06*t,2.05+.35*(t-1),inn),.86-.04*sm(B.hush,B.burst,t),back),heat=cl(.15+.2*sm(.14,.3,t)+.2*sm(.4,.6,t)+.25*sm(.7,.95,t)+.25*rise+.2*abs(Q))*(1-.85*quiet),sq=sm(B.hush+.03,B.burst,t);
 place(g,t,A,K,{x:mix(196,gx-16,c),y:mix(mix(352,322,back),gy-18,c)-Q*5+push*3*c,z,r:mix(-.03+.025*t,.07,c)*(1-back),heat:heat*.95},at=>at(1,()=>{const foot=508,lift=(3*sm(B.jolt3,B.jolt3+.1,t)+9*rise+3*max(0,push)*c)*(1-sq*.9)*(1-quiet*.6);
  turned(g,196,foot-6,0,()=>lay(g,K.block));poly(g,'#0b0c18',[[62-up*.4,foot-52],[112,foot-2+up*.1],[180,foot],[348+up*.3,foot-30],[352,foot-50],[200,foot-62]],.8);
  if(heat>.2)ink(g,K.c.main,min(1,heat)*.8,()=>{hair(g,-4,foot+3,250,foot+4,2.4);hair(g,268,foot+4,398,foot+3,1.8)});
  licks(g,t,A,K,{x:gx,y:gy-up,w,H,heat:heat*(1-quiet)});
  chestPic(g,t,A,K,{x:gx,y:gy-up,w,r:(up*.0022-Q*.012)*(1-c*.5),sx:1+.03*Q+.05*sq,sy:1-.05*Q-.07*sq,lift,heat});
  if(lift>1&&quiet<1)leaks(g,t,A,K,{x:gx,y:gy-up,w,H,a:cl(lift/9)*(1-quiet)});
  // chips of stone jump at each landing, more each time
  ink(g,'#8f9cc6',1,()=>HOP.forEach(([a,hh,d],m)=>{const e=t-a-d;if(e<0||e>.45)return;for(let k=0;k<5+m*5;k++){const s=k*3.3+m*50,X=196+(h(s*4)-.5)*w*.9+(h(s)-.5)*160*e,v=(60+130*h(s*2))*(1+m*.4),Y=foot-4-v*e+560*e*e,R=(1+2.2*h(s*5))*(1-e*2),q=s+e*9;P5(g,[[X+cos(q)*R,Y+sin(q)*R*.7],[X+cos(q+1.9)*R*.8,Y+sin(q+1.9)*R*.7],[X+cos(q+3.6)*R*1.4,Y+sin(q+3.6)*R*.7]])}}));
  // the hush: light is drawn in from the whole room, gathering speed
  if(quiet)add(g,()=>{for(const[col,a,s]of[[K.c.deep,.8,2.4],[K.c.hot,.9,.8]])ink(g,col,a*quiet*(1-.9*sm(B.burst-.05,B.burst,t)),()=>{for(let k=0;k<24;k++){const u=k*1.37,a0=-PI*(1.08*h(u)-.04),f=cl(h(u*2)*.7+(t-B.hush)*4.2-.35),P=[];for(let m=0;m<=7;m++){const v=cl(f-m*.05),r=mix(330,14,v*v),b=a0+.75*(1-v)*(k%2?1:-1);P.push([200+cos(b)*r,gy-30+sin(b)*r])}if(f>0&&f<1)ribbon(g,P,s*(.4+h(u*3)))}})});
  embers(g,t,{x:196,y:foot-20,w:300,H:330,n:14,c:K.c.main,s:1})}))}
// flat licks of heat behind the lid and shoulders of the box
function licks(g,t,A,K,{x,y,w,H,heat}){if(heat<=0)return;const p=GEM(A),L=A.d3?[[.09,.44],[.17,.375],[.34,.37],[.52,.375],[.7,.36],[.87,.39],[.93,.5]]:A.chest.lid;for(const[c,s,z]of[[K.c.deep,1.35,0],[K.c.main,.95,1],[K.c.hot,.5,2]])ink(g,c,cl(.3+heat),()=>{for(let k=0;k<17;k++){const ph=t*(.8+.35*h(k*3))+h(k*2.2),f=fr(ph),id=k+floor(ph)*13,u=h(id*1.7)*(L.length-1.01),i=floor(u),a=mix(L[i][0],L[i+1][0],u-i),b=mix(L[i][1],L[i+1][1],u-i),e=sin(PI*pow(f,.7)),l=w*(.045+.1*h(id*2.9)**1.3)*e*s*(.35+heat);curl(g,x+(a-p[0])*w,y+(b-p[1])*H+8-f*10,l,l*.17+.5,(a-.5)*.25+.12*sin(t*5+k),(k%2?1:-1)*(.35+.4*sin(t*6+k)))}})}
// three flat blades of light from the gap under the lid; each hangs on its own seam and swings a little as the lid strains
function leaks(g,t,A,K,{x,y,w,H,a}){const p=GEM(A),S=A.d3?[[.385,.58,.43,.575,-1.92,1],[.83,.546,.865,.542,-.9,.7],[.115,.54,.135,.56,-2.6,.5]]:[[.3,A.chest.lid[1][1],.45,A.chest.lid[1][1],-1.9,1],[.75,A.chest.lid[1][1],.85,A.chest.lid[1][1],-1,.7]];S.forEach(([x0,y0,x1,y1,an,l],k)=>{const f=.8+.2*sin(t*(7+k*2)+k*2),L=w*.46*l*a*f,b=an+.05*sin(t*3+k),X=u=>x+(mix(x0,x1,u)-p[0])*w,Y=u=>y+(mix(y0,y1,u)-p[1])*H,C=cos(b),Z=sin(b);for(const[c,al,u0,u1,m]of[[K.c.main,.5,0,1,1],[K.c.hot,.8,.22,.8,.7],[A.PALE,.95,.42,.62,.42]]){g.globalAlpha=al*a;g.fillStyle=c;g.beginPath();P5(g,[[X(u0),Y(u0)],[X(u0)+C*L*m-Z*L*.05*m,Y(u0)+Z*L*m+C*L*.05*m],[X(.5)+C*L*m*.86,Y(.5)+Z*L*m*.86],[X(u1)+C*L*m*1.08+Z*L*.04*m,Y(u1)+Z*L*m*1.08],[X(u1),Y(u1)]]);g.fill()}g.globalAlpha=1})}
/* ---------- ink ---------- */
// first hit. We lie on the floor beside the box: a black sword comes up past us against the light, with one hot line on its edge
function burst(g,t,A,K){const e=t-B.burst,cut=e<.105?0:e<.21?1:2,d=D12(e),shake=9*exp(-e*9)*sin(e*95),Z=[1,1.05,1.7][cut]+e*.25,bx=[112,108,66][cut],by=[566,572,742][cut],rot=[.31,.31,.24][cut],LT=[tint(K.c.deep,K.c.main,.75),tint(K.c.deep,A.INK,.2),tint(K.c.deep,K.c.main,.12)][cut],F=cut==1?A.INK:LT,O=cut==1?LT:A.INK;
 g.fillStyle=O;g.fillRect(-60,-60,520,820);turned(g,bx+shake,by-shake*.7,rot,()=>{g.scale(Z,Z);
 // the wedge the blow opens: torn brush edges, wide open in the middle
 const sp=.5;poly(g,F,[[-30,20],[-Math.tan(sp)*900-30,-900],[Math.tan(sp*.92)*900+30,-900],[34,20]]);
 for(const[col,o0,n,s0]of[[F,1,13,1],[O,0,15,7]])ink(g,col,1,()=>{for(let k=0;k<n;k++){const u=k*5.3+s0+d*13,sd=k%2?1:-1,r=30+520*h(u)**1.5,a=-PI/2+sd*(sp+(o0?-.05:.05)+(h(u*2)-.5)*.1),W=(k<5?20+42*h(u*3):2+13*h(u*3)**2)*(.45+r/420);dry(g,cos(a)*r+sd*8,sin(a)*r,a+sd*(o0?.13:-.1)*h(u*4),140+340*h(u*5),W,u,sd*(o0?.05:-.04))}});
 // light behind the blade in the reversed drawing: two torn sheets, so the black sword still cuts out
 if(cut==1){ink(g,K.c.main,1,()=>{turned(g,0,-10,-.03,()=>{});tear(g,760,330,d+3,6)});}
 ink(g,cut==1?K.c.hot:A.INK,1,()=>{for(let k=0;k<20;k++){const u=k*2.9+d*31,sd=k%3?1:-1,a=-PI/2+sd*(.42+1*h(u)**1.3),r=60+22*h(u*2);dry(g,cos(a)*r,sin(a)*r,a,22+150*h(u*3)**2.2,1.4+11*h(u*4)**3,u,sd*.06)}});
 });
 const co=cos(rot),si=sin(rot),R=(x,y)=>[bx+shake+(x*co-y*si)*Z,by-shake*.7+(x*si+y*co)*Z],M0=deep(0,30,.13,0,-700,1.5,f=>pow(max(0,f),1.8)),M=(x,y)=>R(...M0(x,y));
 // the box, small, lid flung back; the sword stands inside it behind the front wall
 const bw=235*Z,p=[.42,.5],o={x:bx+shake,y:by-shake*.7+8,w:bw,p};if(A.d3){put(g,A.d3.low.open.ink,o)}
 sword(g,t,A,K,M,'black',{edge:K.c.main,hot:A.PALE,halo:cut==1?null:0});
 if(A.d3){const H=bw,X=f=>o.x+(f-p[0])*bw,Y=f=>o.y+(f-p[1])*H;g.save();g.beginPath();P5(g,[[X(0),Y(.52)],[X(.14),Y(.5)],[X(.25),Y(.463)],[X(.5),Y(.472)],[X(.53),Y(.44)],[X(.64),Y(.44)],[X(.66),Y(.49)],[X(1),Y(.5)],[X(1),Y(1)],[X(0),Y(1)]]);g.clip();put(g,A.d3.low.open.ink,o);g.restore()}
 else{const mid=A.chest.lid.reduce((q,l)=>q+l[1],0)/A.chest.lid.length;half(g,A.im.closedInk||A.im.closed,A.chest.lid,'box',{x:o.x,y:o.y,w:bw*.7,p:[.5,mid]})}}
const D12=t=>floor(t*12+1e-4);
// second hit. The force has run up the blade and leaves by the tip in one huge plume along the sword's own line
function flare(g,t,A,K){const e=t-B.flare,cut=e<.105?0:e<.21?1:2,d=D12(e),shake=8*exp(-e*9)*sin(e*95),bg=[tint(K.i.deep,A.INK,.1),A.INK,tint(K.i.deep,A.INK,.25)][cut],z=1+e*.22;
 g.fillStyle=bg;g.fillRect(-60,-60,520,820);const rot=[-.4,-.4,-.75][cut],tx=[158,154,-150][cut]+shake,ty=[300,306,-60][cut]+shake*.6;
 const I=cut==1?tint(K.i.deep,A.INK,.1):A.INK;
 if(cut<2)turned(g,tx,ty,rot,()=>{g.scale(z,z);
  // black weight low on the calm side, torn along the same line
  ink(g,cut?tint(K.i.deep,A.INK,.35):A.INK,1,()=>{for(let k=0;k<8;k++){const u=k*4.9+d*11+3;dry(g,-190-40*k,620,-PI/2+.05+.08*h(u),330+60*k+200*h(u*2),54+30*h(u*3),u,.04)}});
  ink(g,I,1,()=>turned(g,0,130,0,()=>tear(g,640,330,d*7+2,6)));
  // two small breaks beside it
  ink(g,I,1,()=>{turned(g,62,92,.5,()=>tear(g,176,58,d*5+1,3));turned(g,-52,120,-.42,()=>tear(g,112,38,d*5+6,3))});
  ink(g,I,1,()=>{for(let k=0;k<9;k++){const u=k*3.7+d*9;dry(g,(h(u)-.5)*150,-250-120*h(u*2),-PI/2+(h(u*3)-.5)*.5,90+170*h(u*4),1.5+7*h(u*5)**2,u)}});
 });
 else turned(g,196,420,rot,()=>{ink(g,A.INK,1,()=>{for(let k=0;k<7;k++){const u=k*4.9+d*11+3;dry(g,-250-34*k,520,-PI/2+.06*h(u),520+220*h(u*2),50+34*h(u*3),u,.03);if(k<5)dry(g,250+40*k,-560,PI/2,420+260*h(u*4),44+30*h(u*5),u,-.03)}})});
 // sword: hilt vast beside us, tip far off; the third drawing crops to guard and lower blade
 if(cut<2){const M0=deep(0,690,1.32,0,0,.42,f=>1-pow(1-cl(f),1.6)),co=cos(rot)*z,si=sin(rot)*z;sword(g,t,A,K,(x,y)=>{const[a,b]=M0(x,y);return[tx+a*co-b*si,ty+a*si+b*co]},'burn',{T:7.3+d*.4,ow:4.5,bits:0,halo:cut?K.i.main:null});turned(g,tx,ty,rot,()=>{g.scale(z,z);ink(g,K.i.main,1,()=>turned(g,2,74,.01,()=>tear(g,470,190,d*7+9,5)));ink(g,A.PALE,1,()=>turned(g,0,110,0,()=>tear(g,370,92,d*7+4,4)))})}
 else{const co=cos(rot)*z*1.5,si=sin(rot)*z*1.5;sword(g,t,A,K,(x,y)=>{const b=y-690;return[214+shake+x*co-b*si,430+shake+x*si+b*co]},'burn',{T:7.3+d*.4,ow:6,bits:0})}}
// the ink lets go: five ragged scraps of very different width tear off along the line of force
function letgo(g,A,c,f,a,s){if(f>=1)return;const p=pow(f,.7);[[-250,150,.9],[-165,46,1.3],[185,90,1],[250,210,.75],[150,22,1.5]].forEach(([o,W,v],k)=>turned(g,196+cos(a+PI/2)*o,350+sin(a+PI/2)*o,a+PI/2,()=>{ink(g,k%2?A.INK:A.INK,1,()=>turned(g,0,560-p*1500*v,0,()=>tear(g,620*(1-.3*p),W*pow(1-f,1.2)+1,s+k*3,5)));if(k%2)ink(g,c,1,()=>turned(g,W*.4,520-p*1500*v,0,()=>tear(g,360,W*.22*(1-f)+.5,s+k*5,4)))}))}
/* ---------- the climb, the hang and the ignition are one move ---------- */
const OUT=B.roof-B.rise,FREE=B.roof+.13;
const lift=t=>{const u=t-B.rise;if(u<OUT)return 760*pow(cl(u/OUT),1.25);const v=u-OUT,x=cl((v-.06)/.9);return 890+260*min(v,.06)+1744*(1-pow(1-pow(x,1.12),2.5))+22*max(0,v-.5)};
const spin=t=>{const x=cl((t-FREE)/(B.ignite+.04-FREE));return 1-pow(1-pow(x,1.12),2.9)};
function pose(t,A){const u=t-B.rise,v=t-B.roof,ar=1190/330,P=E3(B.ignite-.2,B.ignite+.12,t),f=cl((t-B.ignite)/(B.flare-B.ignite)),y0=v<0?mix(600,372,out(u/OUT)):mix(790,300,out(v/.24))+9*sin((t-B.hang)*3.2)*sm(2.5,2.9,t),x0=196+14*sin((t-2.3)*2.1)*sm(2.3,2.7,t),w0=v<0?128:mix(132,97,out(v/.5)),r0=.1-2*TAU+(2*TAU-.5)*spin(t),w=gmix(w0,330,P),r=mix(r0,-.32,P),Y=(.5-mix(.62,.19,pow(f,1.3)))*w*ar;return{x:mix(x0,196-sin(r)*Y,P),y:mix(y0,350+cos(r)*Y,P),w,r,P,f,H:w*ar}}
function climb(g,t,A,K){const u=t-B.rise,v=t-B.roof,q=pose(t,A),up=lift(t),where=v<-.035?'in':v<0?'dark':'out',broken=v>.03,sp=cl((lift(t+.01)-lift(t-.01))/.02/900),j=v>0?7*exp(-v*11)*sin(v*90):0;
 place(g,t,A,K,{x:196+j,y:350-up+j,z:1+.5*q.P,r:.05*exp(-u*2.6)-.02,heat:.9,where,broken,haze:.4*sm(.1,.28,v)*(1-sm(.45,1,v))},at=>{
  if(where=='in')at(1,()=>{const s=seat(A);lay(g,K.block,196,502);chestPic(g,t,A,K,{...s,deg:62,heat:.9})});
  const hy=RH[1]+up,hx=RH[0];
  // light standing in the hole: one flat torn sheet, joined to the break
  if(broken&&hy<900){const f=cl((v-.03)/.12),L=(120+430*out(f))*(1-.6*sm(.2,.5,v));poly(g,A.INK,hole(hx,hy,88));poly(g,K.c.deep,hole(hx,hy+7,72));poly(g,K.c.main,hole(hx,hy+15,52));for(const[c,m,s]of[[K.c.deep,1,2],[K.c.main,.72,5],[K.c.hot,.42,8]])ink(g,c,1,()=>turned(g,hx,hy+24,.02*sin(t*9),()=>tear(g,L*m,(k=>k*m)(118*(1-.5*sm(.15,.5,v))),s,5,t)))}
  if(v>=0&&v<.05)strike(g,t,K,A,hx,hy,v);
  if(t>FREE&&t<B.ignite-.2)smear(g,t,A,K,q);
  const p=t<B.ignite?0:.03+.97*pow(q.f,1.45),M=flat(q.w);
  g.save();if(where=='in'){const s=seat(A);g.beginPath();g.rect(-80,-900,560,900+s.y+(.7-GEM(A)[1])*s.H+up);g.clip()}else if(v>=0&&v<.17){g.beginPath();g.rect(-80,-900,560,900+hy+22);g.clip()}
  if(!(v>=0&&v<.02))turned(g,q.x,q.y,q.r,()=>{const base=.69*q.H,yy=mix(base,-q.H*.03,p)-q.H/2;
   if(p){add(g,()=>{const c=(base-q.H/2+yy)/2,l=(base-q.H/2-yy)/2;orb(g,K.gi,0,c,q.w*1.3,l*1.3+q.w*.3,.5)})}
   if(p<1)sword(g,t,A,K,M,'sleep',{ow:2+q.P*1.5});
   if(p){g.save();g.beginPath();g.moveTo(-q.w,q.H);for(let k=0;k<=44;k++)g.lineTo(-q.w*.7+q.w*1.4*k/44,yy+(sin(k*1.1+t*31)+sin(k*1.9-t*43)*.7)*q.w*.02-q.w*.12*sin(k/44*PI));g.lineTo(q.w,q.H);g.closePath();g.clip();sword(g,t,A,K,M,'lit',{ow:3.5,hilt:0,T:t*3});g.restore();hilt(g,A,M,BRONZE,3.5)}});
  g.restore();
  // it comes up out of the box: the front wall and its lock stand before the blade
  if(where=='in'&&A.d3)at(1,()=>{const s=seat(A),X=f=>s.x+(f-GEM(A)[0])*s.w,Y=f=>s.y+(f-GEM(A)[1])*s.H,o={x:s.x,y:s.y,w:s.w,p:GEM(A)};g.beginPath();P5(g,[[0,.5],[.085,.535],[.19,.612],[.55,.585],[.557,.535],[.665,.525],[.675,.57],[.93,.545],[1,.5],[1,1],[0,1]].map(([a,b])=>[X(a),Y(b)]));g.clip();put(g,A.d3.box.img,o);add(g,()=>put(g,A.d3.box.glow,{...o,a:.9}))});
  if(broken&&v<.8)shards(g,K,A,v-.03,hx,hy-0*up,up);
  if(p)front(g,t,A,K,q,p);else{const s=sm(B.ignite-.2,B.ignite,t),b=.17*q.H;if(s)add(g,()=>orb(g,K.gi,q.x-sin(q.r)*b,q.y+cos(q.r)*b,q.w*.7*s,q.w*.5*s,s))}
 });
 if(q.P>0)embers(g,t*1.7,{x:196,y:720,w:420,H:720,n:22,c:K.i.hot,up:80*q.P,s:1.3*q.P})}
const hole=(x,y,R)=>Array.from({length:18},(_,k)=>{const a=k/18*TAU,r=R*(.78+.4*h(k*3.3+1));return[x+cos(a)*r*1.18,y+sin(a)*r*.86]});
// the blow under the tiles: cracks run out from one point, tiles stand up along them
function strike(g,t,K,A,x,y,v){const f=cl(v/.035);for(const[c,w]of[[A.INK,7],[K.c.hot,3.2]])ink(g,c,1,()=>{for(let k=0;k<7;k++){let a=k/7*TAU+.5*h(k),X=x,Y=y;for(let m=0;m<4;m++){const l=(20+26*h(k*3+m))*f,b=a+(h(k*5+m)-.5)*1.1,X2=X+cos(b)*l*1.3,Y2=Y+sin(b)*l*.8;hair(g,X,Y,X2,Y2,w*(1-m*.22));X=X2;Y=Y2}}})}
// tiles and splintered rafters thrown up out of the break. They spread, hang and drop behind
function shards(g,K,A,e,hx,hy,up){if(e<0)return;for(let k=0;k<30;k++){const s=k*6.3+2,a=-PI/2+(h(s)-.5)*2.5,z=.7+1.1*h(s*2),vv=(520+760*h(s*3))*z,X=hx+cos(a)*(30+vv*(1-exp(-e*3.2))/3.2),Y=hy+sin(a)*(22+vv*(1-exp(-e*3.2))/2.2)+520*e*e*z,r=s+e*(4+9*h(s*4))*(k%2?1:-1),S=(8+9*h(s*5))*z*(1-.4*sm(.4,.8,e)),pl=k%4==0;if(Y>860||Y<-80)continue;turned(g,X,Y,r,()=>{const P=pl?[[-S*2.6,-S*.2],[S*1.6,-S*.32],[S*2.9,-S*.02],[S*1.7,S*.3],[-S*2.2,S*.22],[-S*3,S*.05]]:[[-S*.8,-S],[S*.8,-S],[S*.8,S*.7],[S*.35,S],[-S*.4,S],[-S*.8,S*.7]],b=pl?'#3a2c36':'#3c456f';ink(g,A.INK,1,()=>P5(g,P.map(([x,y])=>[x*1.12,y*1.14])));poly(g,b,P);poly(g,tint(b,'#0a0c18',.5),pl?[P[5],P[4],P[3],[0,S*.05]]:[[S*.3,-S],[S*.8,-S],[S*.8,S*.7],[S*.35,S]]);if(sin(r)>-.3)poly(g,K.c.main,pl?[P[3],P[4],[-S*2,S*.08],[S*1.5,S*.16]]:[[-S*.8,S*.7],[-S*.4,S],[S*.35,S],[S*.3,S*.72],[-S*.4,S*.7]])})}}
// one torn sheet of flame behind each end, laid along the arc it has just travelled and gone within sixty degrees
function smear(g,t,A,K,q){const om=abs(pose(t+.004,A).r-pose(t-.004,A).r)/.008,arc=min(1.15,om*.06)*sm(FREE,FREE+.05,t);if(arc<.12)return;const T=arc/max(om,1),N=16,back=[];for(let i=0;i<=N;i++){const s=max(B.roof+.1,t-i/N*T),p=pose(s,A);back.push([p.x,p.y+(lift(t)-lift(s))*.03,p.r,p.H])}
 const pt=(i,rad)=>{const k=min(N-1,floor(i)),f=i-k,[x,y,r,H]=back[k].map((v,j)=>mix(v,back[k+1][j],f));return[x+sin(r)*rad*H,y-cos(r)*rad*H]},a=cl(arc*1.4);
 for(const[r1,r0,s]of[[.5,.12,1],[-.49,-.3,2]]){for(const[c,m,e]of[[K.i.deep,1,1],[K.i.main,.74,.7],[K.i.hot,.36,.42]])ink(g,c,a,()=>{const P=[],Q=[],n=22;for(let i=0;i<=n;i++){const f=i/n;P.push(pt(f*N*e,r1-(r1-r0)*(1-m)*.12))}
   // inner edge: eats outward toward the tail in hooked bites
   for(let i=n;i>=0;i--){const f=i/n,b=fr(f*4+s*.3),bite=(b<.7?b/.7:1-(b-.7)/.3)*.2*(1-f);Q.push(pt(f*N*e*(1-.12*(i%2)*f),mix(r0+(r1-r0)*(1-m),r1,cl(pow(f,.75)+bite))))}P5(g,[...P,...Q])});
  ink(g,A.INK,a*.75,()=>{for(let k=0;k<4;k++){const rad=mix(r1,r0,.12+.2*k),P=[];for(let i=0;i<=9;i++)P.push(pt(N*(.03+i/9*(.62-.13*k)),mix(rad,r1,pow(i/9,1.4)*.5)));ribbon(g,P,1.5-.2*k)}})}}
function front(g,t,A,K,q,p){const{w,H}=q,base=(A.item.grip[1]-.1)*H,yy=mix(base,-H*.03,p)-H/2;g.save();g.translate(q.x,q.y);g.rotate(q.r);add(g,()=>{orb(g,K.gi,0,yy,190,130,.75);orb(g,K.gi,0,yy+20,80,70,.8)});const nar=1-.8*p*p*p;
 for(const[col,s,z]of[[K.i.main,1.25,0],[K.i.hot,.85,1],[K.i.core,.5,2]])ink(g,col,.92,()=>{for(let k=0;k<50;k++){const b=k*2.9+z*50,ph=fr(t*(3+2*h(b))+h(b*3)),u=(h(b*2+floor(t*(3+2*h(b))+h(b*3)))-.5)*2,e=sin(PI*pow(ph,.6));curl(g,u*w*.21*nar,yy+36-28*abs(u)-ph*26,(24+110*h(b*4)**1.6*(1-abs(u)*.4))*(z==2?.6:1)*s*e*(.45+.55*sm(0,.3,p)),(.7+1.9*h(b*5)**2)*s,u*.3+.12*sin(t*9+b),(h(b*6)-.5)*1.6)}});g.restore()}

function settle(g,t,A,K){const e=t-B.settle,q=1-exp(-e*5.5),b=sin(t*2.4),x=200,y=306+2.5*b*sm(.3,1,e)+20*(1-q),w=mix(208,141,q),r=mix(-.56,-.38,q)+.01*sin(t*2),H=w*1190/330,M=flat(w);
 place(g,t,A,K,{x:196,y:350-lift(t)-60*(1-q),z:1.16-.13*q,r:-.03*(1-q),where:'out',warm:.75+.08*b+.25*(1-q)},()=>{
 turned(g,x,y,r,()=>{add(g,()=>{orb(g,K.gi,0,-H*.12,w*1.5,H*.56,.42+.05*b);orb(g,K.gi,0,-H*.1,w*.7,H*.42,.3)});
  // four broad torn sheets of heat climb behind the blade, one after another
  for(let k=0;k<5;k++){const ph=t*.55+k/5,f=fr(ph),id=k+floor(ph)*5,sd=k%2?1:-1;ink(g,k%2?K.i.main:K.i.deep,.3*sin(PI*f),()=>turned(g,sd*w*(.2+.24*h(id)),H*(.16-.42*f),sd*.1+.05*sin(t*3+k),()=>tear(g,H*(.2+.2*h(id*3)),w*(.2+.16*h(id*2)),id,4,t)))}
  sword(g,t,A,K,M,'lit',{ow:2.6,size:1+.45*(1-q)});
  // fire creeps over one arm of the guard and breaks its line
  for(const[c,s]of[[K.i.deep,1.25],[K.i.main,.9],[K.i.hot,.45]])ink(g,c,1,()=>{for(let k=0;k<4;k++){const f=k/4,l=w*(.2+.13*sin(t*5+k*1.9)+.1*h(k))*s;curl(g,w*(.17+.27*f),(752-595+14*sin(f*3)-22*f)*w/330+5,l,l*.2,.12*sin(t*4+k)-.05,.8*sin(t*6+k*2))}})});
 embers(g,t,{x:x-20,y:560,w:260,H:540,n:24,c:K.i.hot,s:1.3});embers(g,t,{x:196,y:640,w:420,H:560,n:12,c:K.i.main,s:1.7,seed:60})});letgo(g,A,K.i.main,e/.16,-PI/2-.4,5)}
function rise(g,t,A,K){climb(g,t,A,K);letgo(g,A,K.c.main,(t-B.rise)/.14,-PI/2+.33,2)}
const shots=[[B.settle,settle],[B.flare,flare],[B.rise,rise],[B.burst,burst],[-1,vault]];
/* Call once before playing: paints the place, so the first frame is not late. */
export const prepare=A=>{kit(A)};
export function draw(g,t,{W,H,A}){const K=kit(A),s=max(W/393,H/700);t=cl(t,0,duration);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.translate(W/2,H/2);g.scale(s,s);g.translate(-196.5,-350);shots.find(([a])=>t>=a-1e-6)[1](g,t,A,K);g.restore()}
