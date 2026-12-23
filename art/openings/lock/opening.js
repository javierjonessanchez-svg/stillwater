// THE LOCK. Near silence: one light runs the seam, the lock clicks three times, each closer, a held breath,
// then the camera is thrown back as the chest bursts at us, light pours out like water and the item turns to face us.
import{put,half}from'../assets.js';
import{needles}from'../../chest/chest.js';
import{alive}from'../alive.js';
import{place as vault,front,ready}from'./vault.js';
export{ready};
export const duration=5,chest='silver';
export const beats={seam:.62,click1:1.28,click2:1.52,click3:1.76,breath:2,burst:2.42,crop:2.52,wide:2.62,pour:2.9,rise:3.1,faces:4.42};
const B=beats,{sin,cos,PI,floor,min,max,exp,hypot}=Math,TAU=PI*2;
const cl=x=>x<0?0:x>1?1:x,mix=(a,b,f)=>a+(b-a)*f,seg=(t,a,b)=>cl((t-a)/(b-a)),out3=f=>1-(1-f)**3,io=f=>f*f*(3-2*f);
const hash=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),ink=(c,a)=>{const[r,g,b]=rgb(c);return`rgba(${r},${g},${b},${a})`},blend=(a,b,f)=>{const p=rgb(a),q=rgb(b);return'#'+p.map((v,i)=>Math.round(mix(v,q[i],f)).toString(16).padStart(2,'0')).join('')};

/* ---------- light ---------- */
const glow=(g,x,y,r,c,a,mode='lighter')=>{if(a<.01)return;const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,ink(c,a));d.addColorStop(.3,ink(c,a*.45));d.addColorStop(.65,ink(c,a*.1));d.addColorStop(1,ink(c,0));g.save();g.globalCompositeOperation=mode;g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
// darkness everywhere but round one point
const dark=(g,W,H,x,y,r,a,c)=>{const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,ink(c,0));d.addColorStop(.35,ink(c,a*.35));d.addColorStop(1,ink(c,a));g.fillStyle=d;g.fillRect(0,0,W,H)};
// a hair of light along a line of points: thin at both ends. Adds to the open path
const hair=(g,P,w)=>{const n=P.length-1,L=[],R=[];for(let k=0;k<=n;k++){const a=P[max(0,k-1)],b=P[min(n,k+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,h=w*sin(PI*(.04+.92*k/n)),X=-(b[1]-a[1])/l*h,Y=(b[0]-a[0])/l*h;L.push([P[k][0]+X,P[k][1]+Y]);R.push([P[k][0]-X,P[k][1]-Y])}L.forEach((p,k)=>g[k?'lineTo':'moveTo'](p[0],p[1]));for(let k=n;k>=0;k--)g.lineTo(R[k][0],R[k][1]);g.closePath()};
// one tongue of flame along a line of points: full near its root, drawn out to nothing. Adds to the open path
const tongue=(g,P,w)=>{const n=P.length-1,L=[],R=[];for(let k=0;k<=n;k++){const a=P[max(0,k-1)],b=P[min(n,k+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,f=k/n,h=w*1.25*sin(PI*min(1,f*1.7)/2)*(1-f)**.9,X=-(b[1]-a[1])/l*h,Y=(b[0]-a[0])/l*h;L.push([P[k][0]+X,P[k][1]+Y]);R.push([P[k][0]-X,P[k][1]-Y])}g.moveTo(L[0][0],L[0][1]);for(const p of L)g.lineTo(p[0],p[1]);for(let k=n;k>=0;k--)g.lineTo(R[k][0],R[k][1]);g.closePath()};
// many tongues at once: [points, width]. A soft coloured body, then a thin hot heart in each
const fire=(g,T,c,core,a,u=1)=>{g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';g.beginPath();for(const[P,w]of T)tongue(g,P,w);g.fillStyle=g.strokeStyle=c;g.globalAlpha=a*.06;g.lineWidth=7*u;g.stroke();g.globalAlpha=a*.42;g.fill();g.beginPath();for(const[P,w]of T)tongue(g,P.slice(0,-2),w*.36);g.fillStyle=core;g.globalAlpha=a*.85;g.fill();g.restore()};
// paints the open path as energy: saturated halo, white heart
const lit=(g,c,core,a,w=1)=>{g.save();g.lineJoin='round';g.globalCompositeOperation='lighter';g.strokeStyle=c;g.globalAlpha=a*.1;g.lineWidth=11*w;g.stroke();g.globalAlpha=a*.3;g.lineWidth=3.4*w;g.stroke();g.globalCompositeOperation='source-over';g.globalAlpha=a;g.fillStyle=core;g.fill();g.restore()};

/* ---------- the chest in space: the gem sits on x,y ---------- */
const place=(A,x,y,w,r=0)=>{const G=A.chest.gem,h=w*A.im.closed.height/A.im.closed.width,c=cos(r),s=sin(r);return{o:{x,y,w,p:G,r},w,h,P:(a,b)=>{const X=(a-G[0])*w,Y=(b-G[1])*h;return[x+X*c-Y*s,y+X*s+Y*c]}}};
const centred=(A,cx,cy,w,r=0)=>{const G=A.chest.gem,h=w*A.im.closed.height/A.im.closed.width,X=(G[0]-.5)*w,Y=(G[1]-.5)*h;return place(A,cx+X*cos(r)-Y*sin(r),cy+X*sin(r)+Y*cos(r),w,r)};
// a loose lid: the middle of its lower edge sits on x,y
const mid2=(S,C)=>S.P((C.lid[0][0]+C.lid[C.lid.length-1][0])/2,(C.lid[0][1]+C.lid[C.lid.length-1][1])/2);
const lidAt=(A,x,y,w,r)=>{const L=A.chest.lid,n=L.length-1,[a,b]=place(A,0,0,w,r).P((L[0][0]+L[n][0])/2,(L[0][1]+L[n][1])/2);return place(A,x-a,y-b,w,r)};
const along=(L,f)=>{const n=L.length-1,k=min(n-1,floor(f*n)),q=f*n-k;return[mix(L[k][0],L[k+1][0],q),mix(L[k][1],L[k+1][1],q)]};
// the seam: along the lid line to above the heart, then into it
const seamOf=C=>{const L=C.lid,G=C.gem,out=[L[0]];for(let k=1;k<L.length;k++){if(L[k][0]<G[0]-.03)out.push(L[k]);else{const a=L[k-1],b=L[k],f=(G[0]-a[0])/(b[0]-a[0]);out.push([G[0],mix(a[1],b[1],f)]);break}}out.push(G);const D=[0];for(let k=1;k<out.length;k++)D.push(D[k-1]+hypot(out[k][0]-out[k-1][0],(out[k][1]-out[k-1][1])*.75));
 return f=>{const d=cl(f)*D[D.length-1];let k=1;while(k<out.length-1&&D[k]<d)k++;const q=(d-D[k-1])/((D[k]-D[k-1])||1);return[mix(out[k-1][0],out[k][0],q),mix(out[k-1][1],out[k][1],q)]}};
// the mouth of the open box: the lid line and its mirror at the back
const mouth=C=>{const L=C.lid,a=L[0],b=L[L.length-1];return{front:L,back:L.slice(1,-1).map(p=>[a[0]+b[0]-p[0],a[1]+b[1]-p[1]])}};
// flame that peels off the outline and streams upward. Neighbours share one wind, so it moves like cloth and not like worms
const aura=(g,t,S,c,core,a,n=70,q=1,u=1)=>{const T=[];for(let k=0;k<n;k++){const cyc=t*(.7+.6*hash(k*1.3+q))+hash(k*2.9+q),life=cyc%1,e=hash(floor(k/3)*4.7+q+floor(cyc)*1.3)+(hash(k*8.3)-.5)*.05,top=e>.16&&e<.84,f=top?(e-.16)/.68:0,b=top?[mix(.06,.94,f),mix(.24,.13,sin(f*PI))]:[e<.5?.05:.95,mix(.3,.9,hash(k*6.7+floor(cyc)))],[x,y]=S.P(...b),out=top?(f-.5)*1.1:e<.5?-1:1,l=S.w*(.05+.17*hash(k*3.3+q)**1.6)*(.4+life*.9)*u,P=[];
  let X=x,Y=y+S.w*.035-life*S.w*.05;for(let j=0;j<=9;j++){P.push([X,Y]);const h=j/9,d=-PI/2+out*.75*(1-h)*(top?.8:1.15)+.55*h*sin(Y*7/S.w-t*5.5+X*5/S.w);X+=cos(d)*l/9;Y+=sin(d)*l/9}T.push([P,S.w*.011*(.35+hash(k*5.9))*sin(PI*life)])}fire(g,T,c,core,a,S.w/400)};
// dust hanging in the air. pull>0 draws it in to a point
const dust=(g,t,W,H,n,c,a,q,pull=0,x=0,y=0)=>{g.save();g.globalCompositeOperation='lighter';g.fillStyle=c;for(let k=0;k<n;k++){const z=hash(k*1.7+q);let X=((hash(k*3.1+q)+t*.02*(z-.5))%1+1)%1*W+sin(t*.9+k)*6,Y=(((hash(k*5.3+q)-t*(.02+.05*z))%1)+1)%1*H;const e=pull*(.35+.65*hash(k*8.8));X=mix(X,x,e);Y=mix(Y,y,e);g.globalAlpha=a*(.25+.75*z)*(.6+.4*sin(t*3+k*2));const r=.5+1.3*z*z;g.beginPath();g.ellipse(X,Y,r*(1+pull*5),r,Math.atan2(y-Y,x-X)*(pull?1:0),0,TAU);g.fill()}g.restore()};
// the ground: wet stone, broken streaks of reflected light
const floor_=(g,t,x,y,w,c,a,q=3)=>{g.save();g.globalCompositeOperation='lighter';g.fillStyle=c;for(let k=0;k<54;k++){const d=hash(k*2.3+q)**1.6,Y=y+d*w*.42,l=w*(.03+.2*hash(k*4.1+q))*(1-d*.4),X=x+(hash(k*3.7+q)-.5)*w*(1.05+d*.5)+sin(t*1.3+k)*w*.008;g.globalAlpha=a*(1-d)*(.3+.7*(.5+.5*sin(t*3+k*2.1)));g.beginPath();g.moveTo(X-l,Y);g.quadraticCurveTo(X,Y-.9-d,X+l,Y+.3);g.quadraticCurveTo(X,Y+.8+d,X-l,Y);g.fill()}g.restore()};

/* ---------- the travelling light ---------- */
const comet=(g,t,S,path,f,A,u)=>{const c=A.chest.main;
 g.beginPath();for(let k=0;k<4;k++){const P=[];for(let j=0;j<=22;j++){const s=f*j/22,[X,Y]=S.P(...path(s));P.push([X+sin(j*1.9+k*2.4-t*11)*.7*u,Y+(sin(j*1.3+k*4-t*14)+sin(j*2.9+k-t*9))*.75*u])}hair(g,P,(k?.35:.8)*u)}lit(g,c,blend(c,'#ffffff',.55),.7,u*.6);
 g.beginPath();for(let k=0;k<11;k++){const l=(.05+.2*hash(k*3.7))*min(1,f*4),P=[],o=(hash(k*6.1)-.5)*15*u;for(let j=0;j<=10;j++){const s=j/10,[X,Y]=S.P(...path(max(0,f-l*(1-s))));P.push([X,Y+o*(1-s)*sin(s*3+t*9+k)-o*(1-s)**2*.6])}hair(g,P,(.5+1.1*hash(k*2.2))*u)}lit(g,c,'#ffffff',1,u)};

/* ---------- the heart of the lock: three tumblers of engraved ticks around a burning eye ---------- */
const TURN=[[2.1,-1.3,.8],[0,-1.3,.8],[0,0,.8],[0,0,0]];
const heart=(g,t,x,y,R,n,s,A,dim=1)=>{const c=A.chest.main,hi=blend(c,'#ffffff',.72),snap=1-exp(-s*34)*cos(s*70);
 g.save();g.translate(x,y);
 // tumblers: each click one of them drops into line
 [1,1.42,1.9].forEach((m,i)=>{const a0=TURN[n-1][i],a1=TURN[n][i],r=R*m,turn=mix(a0,a1,snap)-PI/2,N=[56,74,96][i],on=i<n,fresh=i===n-1;g.beginPath();for(let k=0;k<N;k++){const f=k/N*TAU;if(f<.13||f>TAU-.13)continue;const long=k%6===0?.2:k%2?.055:.1,z=f+turn,j=(hash(k*2.3+i*9)-.5)*.01*r,w=.0032*(k%6?1:1.7),r0=r+j,r1=r+j+R*long;g.moveTo(cos(z-w)*r0,sin(z-w)*r0);g.lineTo(cos(z)*r1,sin(z)*r1);g.lineTo(cos(z+w)*r0,sin(z+w)*r0);g.closePath()}
  for(let k=0;k<26;k++){const f=.16+hash(k*3.9+i*5)*(TAU-.5),l=.03+.2*hash(k*1.7+i)**2,rr=r+(hash(k*4.3+i)-.5)*R*.05,P=[];for(let j=0;j<=5;j++){const z=f+l*j/5+turn;P.push([cos(z)*rr,sin(z)*rr])}hair(g,P,R*.005*(.5+hash(k)))}
  lit(g,c,on?hi:c,dim*(on?.8:.34)*(fresh?.7+.6*exp(-s*9):1),R/130)});
 // the eye: fibres of light, a slit that narrows with every click
 const open=[0,.5,.34,.2][n]*(1+.5*exp(-s*12));g.beginPath();for(let k=0;k<120;k++){const f=(k+hash(k*1.3))/120*TAU,l=R*(.42+.4*hash(k*2.7+0)+.1*sin(t*7+k*1.9)),r0=R*.09,X=cos(f)*open,Y=sin(f),w=.0045+.008*hash(k*4.4)**2;g.moveTo(X*r0*3,Y*r0*3);g.quadraticCurveTo(cos(f+w*3)*l*.6,sin(f+w*3)*l*.6,cos(f)*l,sin(f)*l);g.quadraticCurveTo(cos(f-w*3)*l*.6,sin(f-w*3)*l*.6,X*r0*3,Y*r0*3)}lit(g,c,ink(hi,.55),dim*.75,R/150);
 for(const[r,q,col,a]of[[.3+.02*sin(t*9),4,c,.8],[.21+.02*sin(t*13+1),9,'#ffffff',.95],[.13+.01*sin(t*17+2),15,'#ffffff',1]])needles(g,{x:0,y:0,r:R*r*(.8+open),n:64,seed:q,color:col,a:a*dim,w:R*.012,sy:1.12});
 g.restore()};
const bars=(g,W,H,y,h,t)=>{g.fillStyle='#020308';for(const s of[-1,1]){const e=y+s*h/2;g.beginPath();g.moveTo(-9,s<0?-9:H+9);g.lineTo(-9,e);for(let k=0;k<=60;k++)g.lineTo(k/60*W+(k%2)*2,e+(hash(k*1.9+s)-.5)*(k%5?2.2:6)*(1+.25*sin(t*6+k)));g.lineTo(W+9,e);g.lineTo(W+9,s<0?-9:H+9);g.fill()}};

/* ---------- ink ---------- */
// torn dry-brush strokes thrown out of the mouth, each split into bristles
const torn=(g,x,y,R,n,q,c,a,w=1,r0=80,ang=-PI/2,wide=PI,b=0)=>{g.fillStyle=c;g.globalAlpha=a;g.beginPath();for(let k=0;k<n;k++){const f=ang+(hash(k*3.3+q)-.5)*2*wide+(hash(k*1.9+b)-.5)*.022,d0=r0*(.8+.9*hash(k*2.1+q))*(1+.16*hash(k*6.1+b)),L=R*(.2+.8*hash(k*4.9+q)**1.5)*(1+.3*(hash(k*2.2+b)-.5)),C=cos(f),Z=sin(f);for(let j=0;j<5;j++){const o=(j-2)*(1.1+2.2*hash(k+j+q))*w,s=d0+L*.45*hash(k*1.1+j*3.7+q),e=s+L*(.25+.6*hash(k*2.7+j*1.9+q)),h=(.35+1.7*hash(k*5.3+j+q)**2)*w,P=[];for(let i=0;i<=5;i++){const v=mix(s,e,i/5),sp=o*(1+v/R*2.4)+(hash(i+j*5+k*3+q)-.5)*1.6*w;P.push([x+C*v-Z*sp,y+Z*v+C*sp])}hair(g,P,h*(.8+s/R*1.3))}}g.fill();g.globalAlpha=1};
const shape=(g,S,C)=>{const M=mouth(C);g.beginPath();[...M.front,...M.back].forEach((p,k)=>g[k?'lineTo':'moveTo'](...S.P(...p)));g.closePath()};
// a flat copy of a picture in one colour, kept, for outlines
const flat=new Map,sil=(im,c)=>{const k=im.src+c;if(!flat.has(k)){const q=document.createElement('canvas');q.width=im.width;q.height=im.height;const z=q.getContext('2d');z.drawImage(im,0,0);z.globalCompositeOperation='source-in';z.fillStyle=c;z.fillRect(0,0,q.width,q.height);flat.set(k,q)}return flat.get(k)};
// a part of the chest in ink with a clear outline round it: black, then a light edge outside
const cutout=(g,A,part,S,px,rim)=>{const im=A.im.closedInk||A.im.closed,L=A.chest.lid,at=(i,dx,dy)=>{const o={...S.o,x:S.o.x+dx,y:S.o.y+dy};part?half(g,i,L,part,o):put(g,i,o)};for(const[c,r]of[[rim,px*2.1],[A.INK,px]])for(let k=0;k<8;k++)at(sil(A.im.closed,c),cos(k*PI/4)*r,sin(k*PI/4)*r);at(im,0,0)};
// everything beyond a line, its near edge torn into bristles that lie along the force
const mass=(g,x,y,ang,c,q,b,deep=150)=>{const C=cos(ang),Z=sin(ang),at=(u,d)=>[x-Z*u+C*d,y+C*u+Z*d];g.fillStyle=c;g.beginPath();g.moveTo(...at(-1100,1500));const edge=u=>sin(u*.011+q)*26+sin(u*.037+q*2)*11;for(let k=0;k<=150;k++){const u=(k/150-.5)*1500;g.lineTo(...at(u,edge(u)+(hash(k*5+q+b)-.5)*7))}g.lineTo(...at(1100,1500));g.closePath();
 // bristles in clumps, from hair to loaded brush
 for(let k=0;k<260;k++){const cl_=floor(k/7),u=(hash(cl_*3.7+q)-.5)*1300+(hash(k*2.3+q)-.5)*46,l=deep*(.15+1.5*hash(cl_*1.9+q)**2)*(.25+.75*hash(k*4.1+q))*(1+.12*hash(k+b)),e=edge(u),w=.5+4.2*hash(k*6.7+q)**4,P=[];for(let i=0;i<=6;i++){const v=i/6;P.push(at(u+v*v*18*(hash(cl_+q)-.5)+(hash(k*9+i+b)-.5)*1.5,e+30-(l+30)*v))}tongue(g,P,w)}g.fill()};
// brush sweeps in one direction of force: a few loaded strokes, many hairs, all bending the same way. go pushes them on along it
const sweep=(g,x,y,R,n,q,c,ang,wide,{w=1,r0=30,bend=.3,b=0,go=0,thin=1}={})=>{g.fillStyle=c;g.beginPath();for(let k=0;k<n;k++){const v=hash(k*3.3+q)*2-1,f0=ang+v*abs(v)**.6*wide,load=hash(k*7.1+q)<.13,d0=r0*(1+1.6*hash(k*2.1+q))+go*R*(.7+.8*hash(k*4.4)),L=R*(.18+.82*hash(k*4.9+q)**1.7)*(load?1.1:1),m=load?9:2;for(let j=0;j<m;j++){const o=(j-(m-1)/2)*(load?2.1:3.2)*w,a=d0+L*.3*hash(k*1.1+j*3.7+q)*(1+.12*hash(j+b)),e=a+L*(.35+.65*hash(k*2.7+j*1.9+q)),h=(load?1.2+1.5*hash(j+k+q):.35+.9*hash(k*5.3+j+q)**2)*w*thin,P=[];for(let i=0;i<=7;i++){const r=mix(a,e,i/7),f=f0+bend*r/R*(v+.35),sp=o*(.5+r/R*1.7)+(hash(i+j*5+k*3+b)-.5)*1.1*w;P.push([x+cos(f)*r-sin(f)*sp,y+sin(f)*r+cos(f)*sp])}hair(g,P,h*(.7+a/R*1.5))}}g.fill()};
// ink pooled at the edges: the light belongs to the point of contact, and nothing strobes
const pool=(g,W,H,x,y,r0,r,a,c)=>{const d=g.createRadialGradient(x,y,r0,x,y,r),m=blend('#ffffff',c,a);d.addColorStop(0,'#ffffff');d.addColorStop(.45,blend('#ffffff',c,a*.42));d.addColorStop(1,m);g.save();g.globalCompositeOperation='multiply';g.fillStyle=d;g.fillRect(0,0,W,H);g.restore()};
const {abs}=Math,FORCE=-PI/2+.52;
const inkShot=(g,s,W,H,A)=>{const C=A.chest,b=floor(s*12)*13,hi=blend(C.main,A.PALE,.72),mid=blend(C.deep,C.main,.22),shk=exp(-s*6)*6,X=W/2+sin(s*95)*shk,Y=H*.52+sin(s*121+1)*shk;
 if(s<B.crop-B.burst){ // contact. Black on colour: the force comes up through the lock
  const S=centred(A,X,Y,mix(800,850,s*10),-.36),[x,y]=S.P(...C.gem);g.fillStyle=mid;g.fillRect(0,0,W,H);mass(g,W*.8,H*.8,.9,A.INK,3,b,220);sweep(g,x,y,820,60,5,A.INK,FORCE,.7,{w:1.9,r0:90,b});sweep(g,x,y,700,26,8,A.INK,FORCE+PI,.5,{w:1.2,r0:150,b});cutout(g,A,'',S,3.4,hi);pool(g,W,H,x,y,60,390,.95,C.deep);
  needles(g,{x,y,r:92,n:130,seed:b+2,color:A.INK,w:1.3,sy:1});needles(g,{x,y,r:56,n:150,seed:b+5,color:A.PALE,w:.8,sy:1});sweep(g,x,y,250,16,31,A.INK,FORCE,2.6,{w:.7,r0:26,b,bend:.8});return}
 if(s<B.wide-B.burst){ // reversed, and far too close: the seam lets go
  const S=place(A,X-20,Y+40+(s-.1)*120,1620,-.3),l=place(A,X+30,Y-70-(s-.1)*300,1700,-.4),[x,y]=[X,Y+30];g.fillStyle=A.INK;g.fillRect(0,0,W,H);half(g,A.im.closedInk||A.im.closed,C.lid,'box',S.o);g.globalAlpha=.3;g.fillStyle=A.INK;g.fillRect(0,0,W,H);g.globalAlpha=1;sweep(g,x-60,y+20,620,60,12,C.main,FORCE,1.5,{w:1.9,r0:10,b});sweep(g,x-60,y+20,520,46,17,A.PALE,FORCE,1.3,{w:1.5,r0:4,b});half(g,A.im.closedInk||A.im.closed,C.lid,'lid',l.o);pool(g,W,H,x,y,60,340,1,blend(C.deep,A.INK,.2));needles(g,{x,y,r:80,n:170,seed:b,color:A.PALE,w:1.2,sy:.6});return}
 // thrown back: the whole chest under us, everything leaving along one diagonal
 const q=s-(B.wide-B.burst),e=out3(cl(q/.28)),z=mix(596,548,e),S=centred(A,X,Y+56,z,mix(-.13,-.1,e)),op=mix(.29,.38,e),[mx,my]=mid2(S,C);
 g.fillStyle=A.INK;g.fillRect(0,0,W,H);
 // one clear wedge of colour, torn at its far side, with the calm black left alone
 const R=900,e0=FORCE-.62,e1=FORCE+.5;g.save();g.beginPath();g.moveTo(mx-z*.2,my+20);for(let k=0;k<=26;k++){const f=k/26;g.lineTo(mx-z*.2+cos(e0-.05*hash(k+3))*R*f+(hash(k*3.1)-.5)*22*f,my+20+sin(e0)*R*f)}g.lineTo(mx+cos(e1)*R,my+sin(e1)*R);for(let k=26;k>=0;k--){const f=k/26;g.lineTo(mx+z*.24+cos(e1)*R*f,my+10+sin(e1)*R*f+(hash(k*2.7)-.5)*30*f)}g.closePath();g.fillStyle=mid;g.fill();g.restore();
 sweep(g,mx,my,900,50,2,A.INK,FORCE,.75,{w:1.9,r0:60,b});sweep(g,mx,my,900,56,9,C.main,FORCE,.8,{w:1.5,r0:50,b:b+3});sweep(g,mx,my,820,40,14,hi,FORCE,.55,{w:1.2,r0:40,b:b+5});sweep(g,mx,my+z*.25,520,22,23,mid,PI-.45,.5,{w:1,r0:z*.42,b});sweep(g,mx,my+z*.3,480,18,27,mid,.55,.4,{w:1,r0:z*.42,b});
 cutout(g,A,'box',S,2.4,hi);shape(g,S,C);g.save();g.fillStyle=A.INK;g.fill();g.clip();sweep(g,mx,my+z*.04,z*.7,70,4,C.main,-PI/2,PI,{w:1.4,r0:8,b,bend:.1});needles(g,{x:mx,y:my+z*.03,r:z*.2,n:170,seed:b,color:A.PALE,w:1.1,sy:.55});g.restore();
 sweep(g,mx,my+8,z*.95,34,19,A.PALE,FORCE,.8,{w:1.25,r0:12,b});sweep(g,mx,my+8,z*.8,24,37,A.INK,FORCE,1,{w:1,r0:30,b:b+1});
 cutout(g,A,'lid',lidAt(A,mx+op*z*.2,my-op*z*.8,z*(1+op*1.4),S.o.r-op*.85),2.8,hi);pool(g,W,H,mx,my,60,310,1,blend(C.deep,A.INK,.25))};
// the ink leaves the way the force went, and the place is there behind it
const tearAway=(g,f,W,H,A,mx,my)=>{const e=f*f*(1.6-.6*f),C=cos(FORCE),Z=sin(FORCE),d=mix(-210,1000,e);mass(g,mx+C*d,my+Z*d,FORCE,A.INK,6,0,330);sweep(g,mx,my,800,60,9,A.chest.main,FORCE,.8,{w:1.4,r0:50,b:3,go:e*1.5,thin:1-f});sweep(g,mx,my,760,44,2,A.INK,FORCE,.9,{w:1.8,r0:30,b:1,go:e*1.3,thin:1-f*.8})};

/* ---------- light poured like water ---------- */
const pour=(g,s,t,S,A,a)=>{const C=A.chest,M=mouth(C),c=C.main,hi=blend(c,'#ffffff',.78),w=S.w,q=s*2.5,foot=S.P(.5,C.foot)[1],mid=S.P((C.lid[0][0]+C.lid[C.lid.length-1][0])/2,.5)[0];
 // where a drop is: 0 inside, .22 over the lip, .6 at the ground, 1 out past us. No corners: it falls, then swings out along the floor
 const line=(u,z)=>{const p=along(M.front,u),[x1,y1]=S.P(...p),x0=mix(x1,mid,.3),y0=y1-w*(.09+.06*z),yf=foot-w*(.05-.05*sin(u*PI))+w*.05*z,o=(x1-mid)/w;return d=>{if(d<.22){const f=d/.22;return[mix(x0,x1,f),mix(y0,y1,f)-sin(f*PI)*w*.045]}const f=(d-.22)/.78,fall=min(1,f/.48),go=max(0,(f-.3)/.7);return[x1+o*w*(.1*fall+1.5*go**1.7)+sin(go*7+u*9-t*4)*w*.022*go,mix(y1,yf,fall**1.8)+w*.75*go**1.9]}};
 const front=u=>cl(q*(.78+.13*sin(u*17)+.12*sin(u*41+1)+.1*hash(floor(u*60))));
 // the body of the water: broad soft streaks over a thin film, each with its own torn end
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=c;for(let k=0;k<54;k++){const u=cl((k+.5+(hash(k*3.7)-.5)*1.6)/54),L=line(u,.15+.3*hash(k)),e=front(u)*(.86+.14*hash(k*5.7)),P=[];for(let j=0;j<=12;j++)P.push(L(mix(.13,e,j/12)));g.globalAlpha=a*(.06+.085*hash(k*1.9)+.035*sin(t*6+k*1.3));g.beginPath();hair(g,P,w*(.012+.022*hash(k*2.9))*(1+q*.12));g.fill()}
 // slow folds of brightness inside it
 for(let k=0;k<14;k++){const u=(hash(k*3.1)+t*.02*(k%2?1:-1)+1)%1,L=line(u,.2),e=front(u),P=[];for(let j=0;j<=12;j++)P.push(L(mix(.12,e,j/12)));g.beginPath();hair(g,P,w*(.012+.03*hash(k*2.2)));g.globalAlpha=a*(.12+.1*sin(t*5+k*2.1));g.fillStyle=c;g.fill()}g.restore();
 // fine threads racing down
 g.beginPath();for(let k=0;k<150;k++){const u=cl(hash(floor(k/3)*1.73)+(hash(k*9.1)-.5)*.045),L=line(u,hash(k*2.2)),head=(t*(1.1+.8*hash(k*2.9))+hash(k*5.1))%1.3,e=front(u),d1=min(head,e),d0=max(0,head-.08-.2*hash(k*7.7)**2);if(d1-d0<.02)continue;const P=[];for(let j=0;j<=8;j++)P.push(L(mix(d0,d1,j/8)));hair(g,P,(.25+1.15*hash(k*4.3)**3)*(d1>.6?1.6*d1:1))}lit(g,c,hi,a,.6);
 // foam where it strikes the ground
 if(q*.8>.55){g.save();g.fillStyle=hi;g.beginPath();for(let k=0;k<70;k++){const u=hash(k*2.7),l=(t*2.1+hash(k*3.1))%1,[x,y]=line(u,.5)(.6),v=w*(.05+.13*hash(k*4.9)**2),X=x+(hash(k*6.1)-.5)*w*.22*l,Y=y-v*4*l*(1-l),r=(.35+1.1*hash(k*1.3)**3)*(1-l*.7);g.moveTo(X+r,Y);g.ellipse(X,Y,r*.7,r*1.8,(u-.5)*l,0,TAU)}g.globalAlpha=a;g.fill();g.restore()}};

/* ---------- the item ---------- */
const itemAt=(g,t,A,{x,y,w,r,turn,heat,a=1,cold})=>{const I=A.item,im=A.im.item,h=w*im.height/im.width,c=cos(turn),sx=Math.sign(c||1)*max(.05,Math.abs(c)),ax=I.grip[0]*w-w/2,top=(I.tip[1]-.5)*h,base=(I.grip[1]-.16-.5)*h,hi=blend(I.main,'#ffe9b0',.6),col=blend(cold,I.main,heat);
 g.save();g.translate(x,y);g.rotate(r);g.globalAlpha=a;
 // breath of light behind it
 for(let k=0;k<4;k++)glow(g,ax,mix(base,top,k/3.4),w*(.95+.06*sin(t*3+k)),col,.2+.12*heat);
 const lick=(n,q,out,al,W,Z=1,hot=1)=>{const T=[];for(let k=0;k<n;k++){const cyc=t*(1+.8*hash(k*1.9+q))+hash(k*3.7+q),life=cyc%1,e=floor(cyc),u=hash(k*5.3+q+e*3.1)*.8,sd=hash(k*2.3+e+q)<.5?-1:1,wd=w*.21*(1-u*.8),l=h*(.05+.085*hash(k*4.1+q))*(.5+life*.8)*Z,P=[];let X=ax+sd*wd*out,Y=mix(base,top,u*.95)-life*h*.05;for(let j=0;j<=9;j++){P.push([X*Math.abs(sx),Y]);const f=j/9,d=-PI/2+sd*out*(1-u*.9)*(.8*(1-f)**1.2-.45*f)+.45*f*sin(Y*22/h-t*9+k*.7);X+=cos(d)*l/9;Y+=sin(d)*l/9}T.push([P,w*.085*W*(.35+hash(k*6.7))*sin(PI*life)])}fire(g,T,col,hot?blend(col,hi,.9):I.deep,al,w/130)};
 lick(46,71,1.15,.3*heat,1.35,1.9,0);lick(90,1,1.05,.95*mix(.5,1,heat),.42,1.25);
 g.save();g.scale(sx,1);g.drawImage(im,-w/2,-h/2,w,h);
 // the painted flame moves: thin slices of the picture slide over it like heat
 g.globalCompositeOperation='lighter';g.globalAlpha=a*.34*heat;const cut=.6,N=30,sh=im.height*cut/N;for(let k=0;k<N;k++){const f=k/N,o=sin(f*21+t*9)*w*.028+sin(f*43+t*13)*w*.014;g.drawImage(im,0,k*sh,im.width,sh+1,-w/2+o,-h/2+k*h*cut/N-h*.004,w,h*cut/N+.6)}g.restore();
 // before it takes fire it is still wet with the chest's light
 if(heat<1){g.save();g.scale(sx,1);g.beginPath();for(let k=0;k<26;k++){const P=[],u=(hash(k*2.9)+t*(.4+.4*hash(k)))%1,X=ax+(hash(k*4.7)-.5)*w*.42;for(let j=0;j<=6;j++){const s=j/6;P.push([X*(1+.2*sin(s*3+k))+sin(s*4+t*4+k)*w*.02,mix(top+h*.06,h*.45,u)+s*h*.12])}hair(g,P,w*.012*(.4+hash(k*3)))}g.restore();lit(g,cold,'#eaf6ff',(1-heat)*.9,w/130)}
 lick(30,40,.6,.7*heat,.24,1.1);
 g.restore();
 return{h}};
const embers=(g,t,x,y,w,h,c,a,n=34)=>{g.save();g.globalCompositeOperation='lighter';g.fillStyle=c;for(let k=0;k<n;k++){const cyc=t*(.22+.3*hash(k*1.7))+hash(k*3.3),l=cyc%1,X=x+(hash(k*5.1+floor(cyc))-.5)*w*2.3+sin(t*2+k)*9*l,Y=y+h*.35-l*h*.95,r=(.5+1.5*hash(k*2.1)**2)*(1-l*.6);g.globalAlpha=a*sin(PI*l);g.beginPath();g.ellipse(X,Y,r*.7,r*1.9,sin(t*3+k)*.6,0,TAU);g.fill()}g.restore()};

/* ---------- shots ---------- */
// the camera in the vault that belongs to a chest drawn at S
const camOf=(S,C,W,H,o={})=>{const z=S.w/372,[cx]=S.P(.5,.5),fy=S.P(.5,C.foot)[1];return{W,H,x:cx-34*z,y:fy-246*z,hy:250,z,blur:cl((z-1.15)/1.1),...o}};
// the chest upside down in the water on the floor, in slices that slide
const mirrored=(g,t,A,S,a)=>{const im=A.im.closed,h=S.h,y0=S.o.y+(A.chest.foot-A.chest.gem[1])*h-h*.03,N=15,x=S.o.x-S.w*A.chest.gem[0];g.save();for(let k=0;k<N;k++){const f=k/N,sy=im.height*(A.chest.foot-(f+1/N)*.62);if(sy<0)break;g.globalAlpha=a*(1-f)**1.3;g.save();g.translate(x+sin(t*2.2+k*1.1)*S.w*.006*(1+f*2),y0+f*h*.5);g.scale(1,-1);g.drawImage(im,0,sy,im.width,im.height*.62/N,0,-h*.5/N-.5,S.w,h*.5/N+1);g.restore()}g.restore()};
// the living chest, held exactly where S says
const chestAt=(g,t,A,S,power)=>{const u=S.w/330;alive(g,t,A,{...S.o,y:S.o.y-sin(t*1.5)*2.4*u,r:S.o.r-sin(t*.9)*.004,power})};
const LENS={w:[1000,1150,1720,2600],r:[0,0,-.05,.07],R:[.1,.086,.071,.067],bar:[800,800,400,250]};
export function draw(g,t,{W,H,A}){const C=A.chest,c=C.main,path=seamOf(C),BLACK='#020308';
 const[cr,cg,cb]=rgb(c).map(v=>(v/255)**2.2),soft=min(1,(.42/(.2126*cr+.7152*cg+.0722*cb))**2);
 if(t<B.click1){ // 1. the vault, asleep. A light wakes at the chest's corner and runs; the camera leans in and follows it all the way into the lock
  const go=io(seg(t,.3,1.2)),w=352*(LENS.w[0]/352)**go,f=io(seg(t,.1,1.24)),v=path(f),S0=centred(A,W/2,H*.6,w),[lx,ly]=S0.P(...v),k=io(seg(t,.3,1.02)),S=place(A,S0.o.x+(W/2-lx)*k,S0.o.y+(H*.48-ly)*k,w),[x,y]=S.P(...v),cam=camOf(S,C,W,H),on=io(seg(t,.03,.2));
  vault(g,t,cam,{light:[[x,y,240*(w/352)**.4,c,.4*on*soft]]});mirrored(g,t,A,S,.4*(1-go));aura(g,t,S,c,blend(c,'#ffffff',.4),.75*(1-go*.8),80,1,1.1);
  chestAt(g,t,A,S,.42*(1-go)+.1);dark(g,W,H,x,y,mix(520,440,go),mix(.62,.86,go),BLACK);
  glow(g,x,y,mix(150,250,go),c,.55*on*soft,'color-dodge');glow(g,x,y,mix(60,110,go),c,.55*on);if(on)comet(g,t,S,path,max(.012,f),A,mix(.8,2,go));
  front(g,t,{...cam,x:W/2-24-60*go},1-go);dust(g,t,W,H,34,c,.55,2);return}
 if(t<B.burst){ // 2 to 4. click, click, click: each a snap closer, into a narrower strip. Then nobody breathes
  const n=t<B.click2?1:t<B.click3?2:3,s=t-[0,B.click1,B.click2,B.click3][n],e=1-exp(-s*30)*cos(s*24),L=k=>mix(LENS[k][n-1],LENS[k][n],e),br=io(seg(t,B.breath,B.burst-.06)),w=L('w')*(1+.05*s)*(1-.05*br),j=exp(-s*14)*[0,3,5,7][n],x=W/2+sin(s*88)*j,y=H*.48+sin(s*113+1)*j,S=place(A,x,y,w,L('r')),R=w*L('R'),dim=1-.86*br;
  vault(g,t,camOf(S,C,W,H,{blur:1}),{light:[[x,y,420,c,.3*dim*soft]]});put(g,A.im.closed,S.o);dark(g,W,H,x,y,mix([0,440,400,370][n],170,br),mix(.84,.99,br),BLACK);glow(g,x,y,R*2.6,c,(.34+.34*exp(-s*9))*soft*dim,'color-dodge');glow(g,x,y,R*1.2,c,.3*dim);
  heart(g,t,x,y,R*(1-.12*br),n,s,A,dim);dust(g,t,W,H,46,c,.8,2,br*.9,x,y);
  if(br>0){glow(g,x,y,60,c,.9*br);g.beginPath();for(let k=0;k<9;k++){const f=hash(k*3.1)*TAU+t,l=5+9*(.5+.5*sin(t*9+k*2));hair(g,[[x-cos(f)*l,y-sin(f)*l*1.6],[x,y],[x+cos(f)*l,y+sin(f)*l*1.6]],.8)}lit(g,c,'#ffffff',br,1)}
  if(n>1)bars(g,W,H,y,L('bar')*(1-.1*br),t);return}
 if(t<B.pour){inkShot(g,t-B.burst,W,H,A);return} // 5 to 7. contact, reversed, thrown back
 // 8. the light pours; the item climbs out of it. 9. the camera climbs too
 const p=t-B.pour,rise=t-B.rise,up=io(seg(t,3.42,4.3)),k=exp(-p*6),back=out3(cl(p/.7)),w=mix(546,366,back)*(1+.12*up),S=centred(A,W/2+sin(p*60)*3*k,mix(H*.6,H*.67,back)+sin(p*77)*3*k+up*H*.62,w,-.1*(1-back)),M=mouth(C),[mx,my]=mid2(S,C),heat=io(seg(t,3.75,B.faces)),I=A.item,cam=camOf(S,C,W,H);cam.blur=max(cam.blur*0,up*.75);cam.shaft=1+.4*up;
 vault(g,t,cam,{light:[[mx,my+20,470,c,.62*soft*(1-.4*up)],[W/2,H*.36,430,I.deep,.55*heat,'lighter']]});
 mirrored(g,t,A,S,.35*(1-up));if(p<.5)tearAway(g,p/.5,W,H,A,mx,my); // behind the chest, which is already itself again
 aura(g,t,S,c,blend(c,'#ffffff',.5),.8*(1-up),54,6,1.3);
 // light standing up out of the mouth
 g.beginPath();for(let i=0;i<120;i++){const u=hash(floor(i/4)*2.3)+(hash(i*7.1)-.5)*.06,v=(t*(1.1+1.2*hash(i*1.1))+hash(i*3.9))%1,a=S.P(mix(.16,.84,u),.24),l=w*(.12+.5*hash(i*4.1)**2)*(.6+k*1.4),dx=(u-.5)*1.15,z=v*w*(.5+.5*k),P=[];for(let j=0;j<=6;j++){const q=z+l*j/6;P.push([a[0]+dx*q+dx*q*q/w*.35+sin(q*9/w-t*3+u*6)*w*.012,a[1]+10-q])}hair(g,P,(.25+1.1*hash(i*5.7)**3)*sin(PI*v))}lit(g,c,blend(c,'#ffffff',.7),.9*(1-.78*up),.7);
 const sp=out3(cl(p/.8)),fy=S.P(.5,C.foot)[1];glow(g,W/2,fy,w*.75*sp,c,.3*sp);floor_(g,t,W/2,fy-16,w*(.7+.9*sp),blend(c,'#ffffff',.35),.75*sp,5);half(g,A.im.closed,C.lid,'box',S.o);
 // inside the box
 shape(g,S,C);g.save();g.fillStyle=blend(C.deep,BLACK,.72);g.fill();g.clip();glow(g,mx,my+w*.05,w*.42,c,.95);g.beginPath();for(let i=0;i<70;i++){const u=hash(i*2.7),v=(t*(.9+hash(i))+hash(i*4.4))%1,z=S.P(mix(.1,.9,u),.24),dx=(z[0]-mx),P=[];for(let j=0;j<=5;j++){const q=v*.9+j*.05;P.push([mx+dx*q,my+w*.05+(z[1]-my-w*.05)*q+sin(q*9+i-t*6)*w*.012+(hash(i*9)-.5)*w*.22*q])}hair(g,P,(.4+1.4*hash(i*3.1)**2)*sin(PI*v))}lit(g,c,'#ffffff',.9,.8);glow(g,mx,my+w*.05,w*.2,'#ffffff',.8);g.restore();
 const y0=my+w*.2,rf=1-(1-cl(rise/1.4))**3,iw=mix(88,146,io(seg(t,B.rise,4.36))),ih=iw*A.im.item.height/A.im.item.width,s1=cl((t-B.rise-.05)/(B.faces-B.rise-.05)),turn=-2.25*(1-io(s1))+.12*sin((t-B.faces)*4)*exp(-(t-B.faces)*4)*(t>B.faces),iy=mix(y0+ih*.42,H*.425,rf)+sin((t-B.faces)*1.6)*3*heat,ix=W/2+mix(mx-W/2,2,rf);
 if(rise>0){g.save();if(rf<.93){g.beginPath();g.moveTo(-50,-900);M.front.forEach((q,i)=>{const[a,b]=S.P(...q);if(!i)g.lineTo(-50,b);g.lineTo(a,b);if(i===M.front.length-1)g.lineTo(W+50,b)});g.lineTo(W+50,-900);g.clip()}itemAt(g,t,A,{x:ix,y:iy,w:iw,r:mix(0,.17,io(seg(t,3.5,4.6)))+.012*sin(t*1.3)*heat,turn,heat,cold:c});g.restore()}
 pour(g,p,t,S,A,1-.3*up);if(up<.9)glow(g,mx,my+w*.06,w*.5,c,.5*(1-up));
 embers(g,t,W/2,H*.45,iw,ih,I.main,heat*.95);dust(g,t,W,H,30,c,.6*(1-.5*heat),4);
 // the lid goes past the lens while the ink tears off after it
 if(p<.34){const f=p/.34,l=lidAt(A,mx+42+f*150,my-170-f*f*700,w*(1.55+f*2.4),-.42-f*.55);half(g,A.im.closed,C.lid,'lid',l.o);g.globalAlpha=.5;half(g,sil(A.im.closed,'#04060d'),C.lid,'lid',l.o);g.globalAlpha=1}
}
