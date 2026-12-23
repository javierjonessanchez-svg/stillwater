// The sea parts. Night water pulls in to a small chest, bursts, tears into two walls, and the item rises between them.
// Everything is a function of t. World units: camera at height 1, floor at 0, z goes away from us.
import{put,half,INK,PALE}from'../assets.js';
export const duration=5,chest='sea';
export const beats={still:0,tremble:.35,pull:.74,pillar:1.12,hush:1.36,ink:1.46,inkBack:1.56,inkClose:1.67,part:1.79,lid:2.88,itemInk:3.2,itemBack:3.3,itemClose:3.41,rise:3.52,settle:4.15};
const{sin,cos,PI,min,max,abs,floor,sqrt,atan2,exp}=Math,TAU=PI*2;
const hash=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)},fr=x=>x-floor(x),mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,seg=(t,a,b)=>cl((t-a)/(b-a)),out=x=>1-(1-x)**3,expo=x=>x>=1?1:1-2**(-9*x),smooth=x=>x*x*(3-2*x),back=x=>1+2.1*(x-1)**3+1.1*(x-1)**2;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,k)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>Math.round(mix(v,b[i],k)).toString(16).padStart(2,'0')).join('')},fade=(h,a)=>`rgba(${rgb(h)},${a})`;
// the sea is always a night sea; the chest only lends it its light
const tones=A=>{const m=A.chest.main,d=A.chest.deep,[r,,b]=rgb(m),k=r>b?.12:1;return{m,d,abyss:'#020612',dark:blend('#04142c',d,.1*k),body:blend('#0b3864',d,.32*k),mid:blend('#1b78a8',m,.36*k),light:blend('#a5e4f2',m,.28*k),foam:blend('#eefaf8',m,.1*k),warm:A.item.main}};

/* ---------- strokes ---------- */
const X=new Float32Array(24),Y=new Float32Array(24);
// one tapered hair through the first n points of X,Y, added to the current path
let left=0;const BATCH=48;const hair=(g,n,w,head=.25)=>{if(w<.12)return;if(++left>BATCH){g.fill();g.beginPath();left=1}for(let i=0;i<n;i++){const a=max(0,i-1),b=min(n-1,i+1),dx=X[b]-X[a],dy=Y[b]-Y[a],l=sqrt(dx*dx+dy*dy)||1,s=i/(n-1),h=w*(s<head?s/head:(1-s)/(1-head))**.75*.5;NX[i]=-dy/l*h;NY[i]=dx/l*h}g.moveTo(X[0],Y[0]);for(let i=1;i<n;i++)g.lineTo(X[i]+NX[i],Y[i]+NY[i]);for(let i=n-2;i>0;i--)g.lineTo(X[i]-NX[i],Y[i]-NY[i]);g.closePath()};
const NX=new Float32Array(24),NY=new Float32Array(24);
const soften=(n,k=2)=>{for(;k--;){let ax=X[0],ay=Y[0];for(let i=1;i<n-1;i++){const x=X[i],y=Y[i];X[i]=(ax+2*x+X[i+1])/4;Y[i]=(ay+2*y+Y[i+1])/4;ax=x;ay=y}}};
// a lock of hairs that leave one point together, wave, and curl at the end
const lock=(g,{x,y,a,l,w,curl=1,n=5,q=1,ph=0,spread=.16,drops=0,wave=.22,off=0})=>{for(let j=0;j<n;j++){const h=hash(q*3.1+j*7.7+off),L=l*(.55+.6*h),f=a+(h-.5)*spread*2,c=curl*(.6+.8*hash(q+j*2.3));let px=x+(hash(q+j*5.1)-.5)*w*3,py=y+(hash(q*2+j*3.7)-.5)*w*2;const N=9;for(let i=0;i<N;i++){const s=i/(N-1);X[i]=px;Y[i]=py;const d=f+c*s*s*2.2+wave*sin(s*5-ph+q+j*.5);px+=cos(d)*L/(N-1);py+=sin(d)*L/(N-1)}hair(g,N,w*(.35+.9*hash(q*1.3+j)));
  for(let k=0;k<drops;k++){const e=hash(q+j*9.1+k*4.3),r=min(2.4,w*(.12+.5*hash(k*3.3+j+q)**2)),u=px+(e-.5)*l*.35,v=py+(hash(k+j*2.2+q)-.5)*l*.35;dab(g,u,v,r*1.7,r,f+c*2)}}};
// a torn speck, longer than it is wide
const dab=(g,x,y,l,w,a)=>{const c=cos(a),s=sin(a);g.moveTo(x-c*l,y-s*l);g.quadraticCurveTo(x-s*w,y+c*w,x+c*l,y+s*l);g.quadraticCurveTo(x+s*w*.6,y-c*w*.6,x-c*l,y-s*l)};
const shade=(g,x,y,r,sy,a)=>{g.save();g.translate(x,y);g.scale(1,sy);const s=g.createRadialGradient(0,0,0,0,0,r);s.addColorStop(0,`rgba(1,4,10,${a})`);s.addColorStop(.6,`rgba(1,4,10,${a*.5})`);s.addColorStop(1,'rgba(1,4,10,0)');g.fillStyle=s;g.fillRect(-r,-r,r*2,r*2);g.restore()};
const ink=(g,c,a,f)=>{g.fillStyle=c;const o=g.globalAlpha;g.globalAlpha=o*a;g.beginPath();left=0;f();g.fill();g.globalAlpha=o};
const glow=(g,x,y,r,c,a,sy=1)=>{g.save();g.translate(x,y);g.scale(1,sy);const s=g.createRadialGradient(0,0,0,0,0,r);s.addColorStop(0,fade(c,a));s.addColorStop(.35,fade(c,a*.42));s.addColorStop(.7,fade(c,a*.1));s.addColorStop(1,fade(c,0));g.globalCompositeOperation='lighter';g.fillStyle=s;g.fillRect(-r,-r,r*2,r*2);g.restore()};
const fill=(g,W,H,...st)=>{const s=g.createLinearGradient(0,-60,0,H+60);for(const[o,c]of st)s.addColorStop(o,c);g.fillStyle=s;g.fillRect(-90,-90,W+180,H+180)};

/* ---------- the place: a night sea under moonlit cloud, painted once in layers, then only moved ---------- */
// Swap any layer for a painted picture later: each is a w x h canvas whose bottom edge sits on the horizon.
const LW=640,LH=470,Q=1.5;let layers;
const sheet=(w,h,f)=>{const c=typeof OffscreenCanvas==='undefined'?Object.assign(document.createElement('canvas'),{width:w*Q,height:h*Q}):new OffscreenCanvas(w*Q,h*Q),g=c.getContext('2d');g.scale(Q,Q);f(g);return{c,w,h}};
const bump=(x,q)=>.56*sin(x*.011+q)+.28*sin(x*.029+q*2.3)+.11*sin(x*.067+q*4.1)+.05*sin(x*.151+q*7);
// a bank of cloud: dark lumps, then hundreds of small soft dabs of light heaped on the side that faces the moon
const dots={},puff=(g,x,y,r,c,a,sy=.85)=>{const d=dots[c]??=sheet(32,32,h=>{const G=h.createRadialGradient(16,16,0,16,16,16);G.addColorStop(0,c);G.addColorStop(.55,fade(c,.8));G.addColorStop(.82,fade(c,.28));G.addColorStop(1,fade(c,0));h.fillStyle=G;h.fillRect(0,0,32,32)}).c;g.globalAlpha=min(1,a);g.drawImage(d,x-r*1.15,y-r*sy,r*2.3,r*2*sy);g.globalAlpha=1};
const cloudBank=(g,{q,base,rise,n,lit,dark,mid,pale,rim,sx=1})=>{const top=x=>base-rise*(.45+.62*bump(x*sx,q)),P=[];for(let k=0;k<n;k++){const x=hash(k*3.3+q)*(LW+80)-40,d=.05+.95*hash(k*1.7+q)**1.15,ty=top(x);P.push([x,mix(ty,base+16,d),d,(10+24*hash(k*5.1+q)**1.6)*(.5+.8*d)])}P.sort((a,b)=>a[1]-b[1]);
 for(const[x,y,d,r]of P){puff(g,x,y,r*1.15,blend(dark,mid,floor((.3+.6*(1-d))*10)/10),.85);const e=(1-d)**1.6*lit,m=5+r*.7|0;for(let i=0;i<m;i++){const f=-.75+(hash(i*3.1+x)+hash(i*1.7+y)-1)*1.5,o=r*(.25+.6*hash(i*5.3+y)),px=x+cos(f)*o,py=y+sin(f)*o*.85,h=hash(i*2.9+x),s=r*(.12+.3*h);puff(g,px,py,s*1.5,blend(mid,h>.72?rim:pale,floor(cl(e*(.35+.8*h))*10)/10),.16+.42*e)}
  if(d>.25)puff(g,x-r*.2,y+r*.55,r*.9,dark,.3)}
 // haze gathers at the foot of the bank
 g.globalCompositeOperation='source-atop';const G=g.createLinearGradient(0,base-rise*.45,0,base+20);G.addColorStop(0,'rgba(48,112,150,0)');G.addColorStop(1,'rgba(56,122,158,.75)');g.fillStyle=G;g.fillRect(0,0,LW,LH);g.globalCompositeOperation='source-over'};
const hills=(g,{q,h,c,haze,lit,bot=LH})=>{const y=x=>bot-h*(.42+.55*bump(x*1.5,q)+.05*sin(x*.31+q)+.03*sin(x*.83+q)),G=g.createLinearGradient(0,bot-h*1.1,0,bot);G.addColorStop(0,c);G.addColorStop(1,haze);g.fillStyle=G;g.beginPath();g.moveTo(-5,bot);for(let x=-5;x<=LW+5;x+=3)g.lineTo(x,y(x));g.lineTo(LW+5,bot);g.fill();ink(g,lit,.5,()=>{for(let k=0;k<150;k++){const x=hash(k*3.1+q)*LW,l=h*(.12+.4*hash(k*1.9)),sl=y(x+3)>y(x)?1:-.5;for(let i=0;i<5;i++){X[i]=x+sl*l*.8*i/4+sin(i*2+k);Y[i]=y(x)+1+l*i/4}hair(g,5,.35+1.1*hash(k*7),.3)}})};
const build=()=>layers||(layers={
 sky:sheet(LW,LH+40,g=>{const G=g.createLinearGradient(0,0,0,LH);G.addColorStop(0,'#030818');G.addColorStop(.4,'#07173a');G.addColorStop(.75,'#12386a');G.addColorStop(1,'#3b7c9e');g.fillStyle=G;g.fillRect(0,0,LW,LH+40);
  for(let k=0;k<44;k++){const u=k/44,x=mix(-20,LW+20,u),y=250-u*210+(hash(k)-.5)*90;glow(g,x,y,40+60*hash(k*3),'#4f7fc0',.05)}
  ink(g,'#e8f4ff',.9,()=>{for(let k=0;k<620;k++){const x=hash(k*3.3)*LW,band=hash(k*9)>.45,y=band?250-x/LW*210+(hash(k*5.9)+hash(k*2.9)-1)*95:hash(k*5.9)*LH*.85,r=.22+.95*hash(k*7.1)**7;dab(g,x,y,r,r,0)}})}),
 far:sheet(LW,LH,g=>cloudBank(g,{q:1.7,base:LH-34,rise:250,n:760,lit:1,dark:'#0b2146',mid:'#2b5a88',pale:'#8fbcd6',rim:'#e4f2f6'})),
 hill:sheet(LW,LH,g=>{hills(g,{q:4.4,h:78,c:'#1f4a75',haze:'#4384a5',lit:'#5f9dbd'});hills(g,{q:9.1,h:50,c:'#12335a',haze:'#2f6c90',lit:'#3f7fa4'});hills(g,{q:2.2,h:27,c:'#081f3f',haze:'#184a6c',lit:'#2c6488'})}),
 near:sheet(LW,LH,g=>{cloudBank(g,{q:5.2,base:150,rise:120,n:260,lit:.7,dark:'#050f26',mid:'#16365f',pale:'#6d9dbf',rim:'#cfe4ee',sx:.8});g.globalCompositeOperation='destination-out';const G=g.createLinearGradient(0,70,0,185);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,'#000');g.fillStyle=G;g.fillRect(0,70,LW,LH)})});
// cam: hor = horizon y, x = sideways camera, moon = where the moon stands, k = lens (1 = normal), lit = light thrown up by the chest
const place=(g,t,{hor,x=0,moon=[285,96],k=1,lit=0,cx=196},C)=>{const L=build(),lay=(s,par,drift,dy=0,h=1)=>g.drawImage(s.c,cx-s.w*k/2-x*par+drift,hor-LH*k*h+dy,s.w*k,s.h*k*h);{const h=max(LH*k,hor+90);g.drawImage(L.sky.c,cx-LW*k/2-x*.05,hor-h,LW*k,h+3)}const[mx,my]=moon;glow(g,mx,my,210*k,'#8fc4e8',.42);glow(g,mx,my,60*k,'#dff1ff',.5);g.fillStyle='#eef6f6';g.beginPath();g.arc(mx,my,15*k,0,TAU);g.fill();ink(g,'#c9dbe4',.45,()=>{for(let i=0;i<9;i++)dab(g,mx+(hash(i*3)-.5)*17*k,my+(hash(i*5)-.5)*16*k,(1+2*hash(i))*k,(1+2*hash(i*2))*k,0)});
 lay(L.far,.12,-9*t);lay(L.hill,.3,0,1);lay(L.near,.22,-20*t);if(lit)glow(g,cx,hor,330*k,C.m,.3*lit,.5)};
// the sea holds the sky upside down, broken by the ripples drawn over it
const mirror=(g,t,{hor,k=1,x=0,cx=196,moon=[285,96]},H,C)=>{const L=build();g.save();g.beginPath();g.rect(-90,hor,600,H);g.clip();const G=g.createLinearGradient(0,hor,0,H);G.addColorStop(0,'#2f7192');G.addColorStop(.12,'#123d66');G.addColorStop(.45,'#071c3c');G.addColorStop(1,'#030b1d');g.fillStyle=G;g.fillRect(-90,hor,600,H-hor+90);g.translate(0,hor);g.scale(1,-.8);g.globalAlpha=.5;for(const[s,p,d]of[[L.far,.12,-9*t],[L.hill,.3,0]])g.drawImage(s.c,cx-s.w*k/2-x*p+d,-LH*k,s.w*k,s.h*k);g.restore();
 for(const[c,a,w,q]of[['#a9d4e8',.6,1,1],['#f0fafa',.85,.6,2]])ink(g,c,a,()=>{for(let i=0;i<120;i++){const u=hash(i*3.9+q)**1.5,y=hor+2+u*(H-hor),z=.12+u,wv=.5+.5*sin(t*(2+2*hash(i))+i*2.3),l=(2+26*z*hash(i*6.7+q))*wv;dab(g,moon[0]+(hash(i*2.3+q)-.5)*(16+120*u)+4*z*sin(t*1.7+i),y,l,(.4+1.9*z*hash(i))*w*wv,0)}})};
// smooth hand-held shake: many slow waves, never a jump
const wob=(t,q)=>.5*sin(t*47+q*5)+.32*sin(t*83+q*11)+.2*sin(t*29+q*3);
// flat sea around the chest. pull 0..1 turns every ripple towards it, run is how far the water has already travelled
const sea=(g,t,{cx,hor,f,Z,C,pull,run,shake,n=520})=>{const pr=(x,z)=>[cx+f*x/z,hor+f/z],go=(col,al,q,m,wide)=>ink(g,col,al,()=>{for(let k=0;k<m;k++){const an=hash(k*2.17+q)*TAU,R0=9,r=.12+fr(hash(k*3.71+q)**.8-run*(.5+.6*hash(k*1.3)))*R0,sp=pull*.55/(r+.4),A=an+sp*1.3,x=cos(A)*r*1.1,z=Z+sin(A)*r;if(z<(pull>.3?.7:1.25)||z>16)continue;const l=(.1+.34*hash(k*5.3+q))*(1+pull*1.1)*min(1,.35+r*.5)*min(1,z*z/6+.12),ux=mix(1,-cos(A+sp),pull),uz=mix((hash(k)-.5)*.12,-sin(A+sp),pull);for(let i=0;i<6;i++){const s=i/5-.5,[a,b]=pr(x+ux*l*s*2,max(.62,z+uz*l*s*2+.015*sin(s*6+k)));X[i]=a;Y[i]=b+(.7*sin(t*2.2+k+s*4)+shake*1.5*sin(t*52+k*2.4+i*1.3))*2.2/z}hair(g,6,wide*(.3+hash(k*4.1+q)**2)*5/z,.5)}});
 go(C.abyss,.6,1,n*.5,2);go(C.body,.75,2,n*.8,1.5);go(C.mid,.5+.2*pull,3,n*.6,.8);go(C.light,.42+.4*pull,4,n*.7,.36);go(C.foam,.5*pull+.15,5,n*.25,.24)};
// the still picture's water is only half lit: a broken path of light runs from the chest to us
const path=(g,t,x,y,H,C,a,w=30)=>ink(g,C.light,a,()=>{for(let k=0;k<90;k++){const s=hash(k*3.9)**1.3,Y0=y+4+s*(H-y),ww=(w*.35+s*w*1.5)*(hash(k*2.3)-.5)*2,l=(5+22*s)*hash(k*6.7)*(.6+.4*sin(t*4+k));dab(g,x+ww+3*sin(t*2+k),Y0,l,.5+1.6*s*hash(k),0)}});

/* ---------- chest helpers ---------- */
const box=(A,o)=>{const im=A.im.closed,h=o.w*im.height/im.width,p=o.p||[.5,.5];return{h,at:(a,b)=>[o.x+(a-p[0])*o.w,o.y+(b-p[1])*h]}};
// water and light that stream off the chest's outline, and light that runs along its lid
const aura=(g,t,A,o,C,k=1)=>{const b=box(A,o),u=o.w/300;glow(g,...b.at(.5,.5),o.w*.8,C.m,.3*k,.75);for(const[c,a,w,n,q]of[[C.mid,.4,7,50,1],[C.m,.5,2.6,56,2],[C.light,.85,1.1,56,3]])ink(g,c,a*k,()=>{for(let i=0;i<n;i++){const L=fr(hash(i*3.3+q)+t*(.9+.6*hash(i))),e=hash(i*1.7+q),side=i%3,x=side==2?.1+.8*e:side?.93-.04*e:.07+.04*e,y=side==2?.27+.08*hash(i):.9-.7*e;const[px,py]=b.at(x,y-L*.22);lock(g,{x:px,y:py,a:-PI/2+(x-.5)*.9,l:(30+60*hash(i*2.9))*u*(.4+L),w:w*u*sin(PI*L),curl:(x-.5)*2.2,n:3,q:i+q*31,ph:t*7,wave:.28,spread:.1})}})};
// if the chest has a picture of its own glowing cracks, let them breathe
const seams=(g,t,A,o,k)=>{if(!A.im.glow)return;g.save();g.globalCompositeOperation='lighter';put(g,A.im.glow,{...o,a:k*(.55+.45*sin(t*9))});put(g,A.im.glow,{...o,a:k*(.25+.25*sin(t*14+1))});g.restore()};
const runLight=(g,t,A,o,C,k=1)=>{const b=box(A,o),P=A.chest.lid.map(p=>b.at(...p)),n=P.length-1,u=o.w/300;g.save();g.globalCompositeOperation='lighter';for(const[c,a,w]of[[C.m,.3,11],[C.m,.55,4.5],[C.foam,.95,1.5]])ink(g,c,a*k,()=>{for(let j=0;j<7;j++){const s0=fr(hash(j*3.7)+t*(1.1+.5*hash(j)))*1.3-.3,l=.12+.2*hash(j*2.1);for(let i=0;i<9;i++){const s=cl(s0+l*i/8)*n,m=min(n-1,floor(s));X[i]=mix(P[m][0],P[m+1][0],s-m);Y[i]=mix(P[m][1],P[m+1][1],s-m)+(1.5+hash(j)*3)*u*sin(i*1.6+t*15+j)}hair(g,9,w*u,.7)}});const[x,y]=b.at(...A.chest.gem);glow(g,x,y,95*u*(1+.08*sin(t*31)),C.m,.85*k);glow(g,x,y,30*u,C.foam,.8*k);g.restore()};

/* ---------- walls of water ---------- */
// One shared current: every strand runs away from us along the wall and bends upwards as it goes, so the whole wall moves as one body.
// C colours, cx, vy (eye line), f, G half gap, Hw height, hot = item light, flow = how far the water has run
const fT=[0,1,2,3].map(()=>new Float32Array(193));
const walls=(g,t,v)=>{const{C,cx,vy,f,G,Hw,W,H,N=1,zn=1.6,zf=110,lx=cx,ly=vy,hot=0}=v,fl=v.flow??t,l0=Math.log(zn*.8),l1=Math.log(zf);
 const iz=min(1.05/zn,(W/2+75)/(f*max(.05,G)*.8)),top=(s,l)=>Hw*(.9+swell(s,l)*1.6),wx=(s,e,l)=>s*G*(1+.06*fold(s,l)*(1-e*.5)+.06*sin(e*5+l*2-fl)-.34*e*e*e-.12*(1-e)**6);
 const fold=(s,l)=>{const T=s<0?fT[0]:fT[1],u=(l+.6)*32,i=u<0?0:u>190?190:u|0;return T[i]+(T[i+1]-T[i])*(u-i)},swell=(s,l)=>{const T=s<0?fT[2]:fT[3],u=(l+.6)*32,i=u<0?0:u>190?190:u|0;return T[i]+(T[i+1]-T[i])*(u-i)};for(let i=0;i<192;i++){const l=i/32-.6;for(const s of[-1,1]){const k=s<0?0:1;fT[k][i]=.6*sin(l*7.3+s*2-fl*.5)+.4*sin(l*15.1+s-fl*.8);fT[k+2][i]=.045*sin(l*3.1-fl*2+s)+.03*sin(l*6.7-fl*3.1+s*2)}}
 let px=0,py=0;const P=(s,e,l)=>{const z=exp(l);px=cx+f*wx(s,e,l)/z;py=vy+f*(1-e*top(s,l))/z},zs=k=>-Math.log(mix(1/zn,1/zf,k));
 for(const s of[-1,1]){
  const gr=g.createRadialGradient(lx,ly,6,lx,ly,H*.8);gr.addColorStop(0,C.light);gr.addColorStop(.05,C.mid);gr.addColorStop(.2,C.body);gr.addColorStop(.55,C.dark);gr.addColorStop(1,C.abyss);g.fillStyle=gr;g.beginPath();const far=cx+s*(W+120);g.moveTo(far,H+100);for(let i=0;i<=18;i++){P(s,0,zs(i/18));g.lineTo(px,py)}for(let i=30;i>=0;i--){P(s,1,zs(i/30));g.lineTo(px,py)}g.lineTo(far,min(py,-100));g.closePath();g.fill();
  // the wall hangs in folds. Strands climb it from the ground, crowd onto the ridges and leave the hollows dark
  // n locks of m hairs. e0..e1: which part of the wall. w: width in world units. ridge: how strictly they keep to the ridges
  const dn=iz*zn/1.05,run=(c,a,q,n,m,w,e0,e1,len,ridge,gap=.03)=>ink(g,c,a,()=>{n*=.2+.8*dn;for(let k=0;k<n;k++){const T=fl*(.5+.3*hash(k*1.9+q))+hash(k*7.3+q),cy=floor(T),L=T-cy,h=k*3.17+q+cy*17+s*5;let b=-Math.log(mix(iz,.02,hash(h+.7)**.9));const rd=fold(s,b);if(ridge*rd<ridge*(hash(h+5)*1.5-.75))b+=.12*ridge;const e=mix(e0,e1,hash(h))+(L-.5)*.3,D=len*(.55+.9*hash(h+2)),li=sin(PI*L)**.6;for(let j=0;j<m;j++){const d=hash(h*3+j*4.4)-.5,D2=D*(.55+.8*hash(h+j)),st=e+(hash(h+j*7)-.5)*.16;for(let i=0;i<8;i++){const ee=cl(st+D2*i/7,-.02,.99);P(s,ee,b+d*gap*2*(1.3-ee*.6)+.26*ee+.035*sin(ee*7-fl*2.2+b*4)+.012*sin(ee*17-fl*4+k));X[i]=px;Y[i]=py}if((X[0]<-20&&X[7]<-20)||(X[0]>W+20&&X[7]>W+20)||(Y[0]<-20&&Y[7]<-20))continue;hair(g,8,min(34,w*(.3+1.2*hash(h+j*2.2)**2)*li*f*exp(-b-.15)),.5)}}});
  run(C.abyss,.6,1,34,3,.16,.0,.7,.5,-1,.06);run(C.body,.7,2,46,3,.13,0,.8,.45,1,.06);run(C.dark,.7,8,50,3,.04,0,.8,.45,-1);run(C.mid,.6,3,70,4,.04,0,.8,.4,1);run(C.light,.72,4,80,4,.013,0,.8,.36,1,.02);run(C.foam,.7,5,46,3,.01,0,.7,.25,1,.02);
  if(hot){g.save();g.globalCompositeOperation='lighter';run(C.warm,.6*hot,6,40,3,.018,.1,.8,.3,1);run('#ffd9a0',.5*hot,7,24,2,.009,.15,.8,.25,1);g.restore()}
  // foam torn off along the current
  ink(g,C.foam,.8,()=>{for(let k=0;k<90*N;k++){const T=fl*.5+hash(k*2.7),L=fr(T),h=k*3.9+floor(T)*13,l=-Math.log(mix(1/zn,.03,hash(h)))+L*.3,e=1.01-.28*hash(h+1)**2.4;P(s,e+swell(s,l+e)*.5,l);const x=px,y=py;P(s,e,l+.1);const r=f*exp(-l)*.03*(.2+1.6*hash(h+3)**3)*sin(PI*L);dab(g,x,y,r*2.6,r,atan2(py-y,px-x))}});
  // the lip: tongues of water climb the last of the wall, roll over the top and break into foam above the gap
  // each tongue is a bundle whose strands start apart on the wall and close together at the tip
  const nT=26,dl=3.3/nT,sh=fl*.42/dl,i0=floor(sh);for(const[c,a,n,w,q,dr]of[[C.dark,1,5,.5,0,0],[C.body,1,6,.3,1,0],[C.mid,.8,7,.075,2,0],[C.light,.8,9,.017,3,0],[C.foam,.95,6,.014,4,3]])ink(g,c,a,()=>{for(let k=nT;k>=0;k--){const id=k-i0,H0=hash(id*3.71+s*3),H1=hash(id*1.33+s*5),lc=1+(k+fr(sh)+H0*.9)*dl,z=exp(lc),R0=(.3+.95*H1*H1)*(1+.15*sin(fl*3+id)),F=1.5+1.1*hash(id*2.9+s),lead=.05+.3*hash(id*4.7),X0=wx(s,1,lc),Y0=top(s,lc);P(s,1,lc);if(px<-90||px>W+90||py<-110)continue;
   for(let j=0;j<n;j++){const h=hash(id*2.1+j*5.7+q*9),d=(j+h)/n-.5,rr=R0*(1-.45*abs(d)-.25*h*(q>1?1:.3)),fm=F*(.72+.4*hash(id+j*3.1+q)),st=(q<2?.55:.3)+.45*hash(id*5.1+j*2.7+q),s0=lc+d*dl*3.4-lead;
    for(let i=0;i<11;i++){const m=i/10,L=mix(s0,lc+d*dl*.9,m**.8);let x,y;if(m<.42){const e=mix(st,1,sin(m/.42*PI/2));x=wx(s,e,L);y=e*top(s,L)}else{const f0=(m-.42)/.58*fm,c1=1-.35*(m-.42);x=X0-s*rr*c1*(1-cos(f0));y=mix(top(s,L),Y0,m)+rr*c1*sin(f0)*.85}const zz=exp(L);X[i]=cx+f*x/zz;Y[i]=vy+f*(1-y)/zz}soften(11);hair(g,11,min(64,w*(.35+1.3*h*h)*f/z),q<2?.55:.7);
    for(let u=0;u<dr*2;u++){const T=fr(hash(id+u*3.3+j)+fl*.7),r=f/z*.026*(.15+1.5*hash(id*3+u+j)**3);dab(g,X[10]+(hash(id+u*7+j)-.6)*-s*f/z*.42,Y[10]+(hash(id*2+u+j)-.75+T*T*1.7)*f/z*.45,r*1.8,r*(1-T*.6),1.2+h)}}
    if(q==4)for(let u=0;u<30;u++){const m=(hash(u*3.3+id)*.55+.45)*10,i=min(9,floor(m)),r=f/z*.024*(.3+1.8*hash(u+id*2)**3);dab(g,X[i]+(hash(u*5+id)-.5)*f/z*.3,Y[i]+(hash(u*7+id)-.6)*f/z*.2,r*1.5,r*1.1,hash(u)*3)}}});
  // churn where the wall meets the ground
  for(const[c,a,q,w]of[[C.body,.8,3,.12],[C.mid,.6,1,.05],[C.foam,.8,2,.016]])ink(g,c,a,()=>{for(let k=0;k<54;k++){const T=t*1.3+hash(k*1.7+q),L=fr(T),l=-Math.log(mix(1/zn,.03,hash(k*4.1+q+floor(T)*7)));P(s,0,l);const r=f*exp(-l);lock(g,{x:px+s*r*.12-s*L*r*.25,y:py+r*.03,a:-PI/2-s*(.3+L),l:r*(.12+.34*hash(k+q))*sin(PI*(.15+.85*L)),w:w*r,curl:-s*2,n:3,q:k*1.3+q,ph:t*6,drops:q==2?2:0,spread:.3})}})
 }};
// wet ground: dark ridges running to the eye line, thin pools that hold the light
const ground=(g,t,{C,cx,vy,f,W,H,G,lit=1,hot=0})=>{const s=g.createLinearGradient(0,vy,0,H+40);s.addColorStop(0,C.mid);s.addColorStop(.1,C.body);s.addColorStop(.35,C.dark);s.addColorStop(1,C.abyss);g.fillStyle=s;g.fillRect(-90,vy,W+180,H-vy+90);
 for(const[c,a,q,n,w]of[[C.abyss,.7,1,90,2.6],[C.body,.8,2,90,1.6],[C.light,.4*lit,3,70,.7],...(hot?[[C.warm,.5*hot,4,60,.8]]:[])])ink(g,c,a,()=>{for(let k=0;k<n;k++){const z=1/mix(.05,.8,hash(k*3.7+q)),x=(hash(k*2.3+q)-.5)*2.4*G*(q>2?.62:1),l=.1+.5*hash(k*5.1);for(let i=0;i<6;i++){const m=i/5-.5;X[i]=cx+f*(x+l*m+.03*sin(k+m*9))/z;Y[i]=vy+f/z*(1+.05*sin(m*5+k))}hair(g,6,w*(.4+hash(k+q))*3/z*(q>2?.7+.3*sin(t*5+k):1),.5)}})};
// stones left standing on the sea bed: black, wet, lit on the side of the chest
const rocks=(g,t,{C,cx,vy,f,G,hot=0,W})=>{for(let k=0;k<22;k++){const z=1/mix(.055,.52,(k+.5)/22),sd=hash(k*3.7)>.5?1:-1,x=cx+sd*f*G*(.5+.42*hash(k*2.1))/z,y=vy+f/z,r=f/z*(.13+.3*hash(k*5.3)**2),h=r*(.5+.6*hash(k*1.9));if(x<-60||x>W+60)continue;shade(g,x,y,r*1.7,.22,.8);const p=[];for(let i=0;i<11;i++){const a=PI+PI*i/10;p.push([x+cos(a)*r*(.85+.3*hash(k*7+i)),y+sin(a)*h*(.62+.5*hash(k*9+i*1.3))])}ink(g,'#030b18',1,()=>{p.forEach((v,i)=>g[i?'lineTo':'moveTo'](v[0],v[1]));g.closePath()});
  for(const[c,a,w,n]of[[C.dark,1,.2,9],[C.body,.8,.07,9],[hot?C.warm:C.mid,.8,.022,8]])ink(g,c,a,()=>{for(let j=0;j<n;j++){const e=hash(j*3.1+k),i0=sd>0?mix(1,5,e):mix(9,5,e),i1=i0|0,v=p[i1],u=.15+.6*hash(j*5+k);for(let i=0;i<5;i++){const m=i/4;X[i]=mix(v[0],x-sd*r*.3,m*u)+sin(m*5+j)*r*.05;Y[i]=mix(v[1],y,m*(.35+u*.6)+.03)}hair(g,5,w*r*2,.3)}})}};
// spray hanging in the air: short streaks, all heading one way
const spray=(g,t,{W,H,C,n=90,up=1,dx=0,a=.7,s=1,x0=0,x1=W})=>ink(g,C.foam,a,()=>{for(let k=0;k<n;k++){const L=fr(hash(k*3.1)+t*(.35+.8*hash(k*1.9))*up),d=hash(k*7.7),x=mix(x0,x1,hash(k*5.3))+dx*L+10*sin(t*2+k),y=H*(1.05-1.15*L),r=(.5+2.2*d**4)*s;dab(g,x,y,r*(1.3+1.6*abs(up)),r*.6,PI/2+(dx?atan2(dx,900):.12*sin(k)))}});

/* ---------- ink ---------- */
// torn water in brush ink, thrown out from behind a box so the middle stays clear: tongues that split, break up and curl
const inkSea=(g,{x,y,rx,ry,q,color,a=1,n=90,l=300,w=9,curl=1})=>ink(g,color,a,()=>{const nc=Math.ceil(n/7);for(let k=0;k<n;k++){const c=k%nc,r=floor(k/nc),f=(c+.8*hash(c*3.3+q))/nc*TAU+(hash(k*1.7+q)-.5)*.17,C=cos(f),S=sin(f),L=l*(.3+.9*hash(c*4.4+q)**1.4)*(.5+.7*hash(k*2.9+q)),u=w*(.2+hash(k*6.1+q)**2.2*1.5)*(r?1:1.5),tw=(hash(c*5.7+q)-.5)*curl+(hash(k*9+q)-.5)*.3,o=1+.3*hash(k*2.1+q)**2;let m=r?.25*hash(k+q):0;
 const at=(s,e)=>{const d=tw*s*.8,R=L*s;return[x+C*rx*o+cos(f+d)*R-S*e,y+S*ry*o+sin(f+d)*R+C*e]};
 while(m<1){const ln=(r?.12+.4*hash(k*3+m*9+q):.55),e=(hash(k+m*7+q)-.5)*u*1.6;for(let i=0;i<7;i++){const z=at(m+ln*i/6,e+sin(i*1.7+k)*u*.1);X[i]=z[0];Y[i]=z[1]}hair(g,7,u*(1.25-m*.8),.18);m+=ln*(.75+.5*hash(k*7+m*3+q))}
 for(let j=0;j<4;j++){const s=.75+.6*hash(k*2+j+q),z=at(s,(hash(j*3+k+q)-.5)*u*5);dab(g,z[0],z[1],u*(.3+1.1*hash(j+k*5)),u*.25,f+tw*s*1.6)}}});

/* ---------- the item's own fire ---------- */
const bladeFire=(g,t,{x,y,h,r,w,c,k=1,front})=>{const col=front?[[ '#fff1cf',.75,1.1,3]]:[[c.deep,.8,9,1],[c.main,.5,5,2],['#ffcf7a',.45,1.5,3]];g.save();g.translate(x,y);g.rotate(r);if(!front)g.globalCompositeOperation='lighter';for(const[co,a,ww,q]of col)ink(g,co,a*k,()=>{const n=front?14:34;for(let i=0;i<n;i++){const L=fr(hash(i*2.9+q)+t*(.55+.5*hash(i*1.3))),s=i%2?1:-1,py=h*(.12-L*.62),sx=front?(hash(i*5)-.5)*w*.22:s*w*(.1+.13*hash(i*3.3));lock(g,{x:sx,y:py,a:-PI/2+s*(front?.05:.22),l:h*(.07+.13*hash(i*4.1+q)),w:ww*h/520*sin(PI*L),curl:-s*.25,n:front?1:3,spread:.07,q:i+q*17,ph:t*9,wave:.45})}});g.restore()};
const sword=(g,t,A,o)=>put(g,A.im.item,{...o,p:[.5,.5]});

/* ---------- shots ---------- */
const wide=(g,t,W,H,A,C,pil)=>{ // chest tiny on black water; later the same place with a pillar standing on it
 const hor=300,cx=W/2+6,y=hor+96,f=330,Z=f/96,rush=seg(t,beats.pull-.16,beats.pull)**3,push=1+.07*smooth(cl(t/.8))+(pil>0?.09+.05*pil:.9*rush),sh=pil>0?1:out(seg(t,.4,.8)),pull=pil>0?1:smooth(seg(t,.42,.95)),q=floor(t*24),j=pil>0?6*(1-pil*.5):sh*1.2;
 g.translate(cx,y);g.scale(push,push);g.translate(-cx+wob(t,1)*j*.7,-y+wob(t,2)*j*.7);
 const cam={hor,x:10*t,lit:pil>0?.55:.35+.4*sh,cx};place(g,t,cam,C);mirror(g,t,cam,H,C);glow(g,cx,hor+4,250,C.m,.16+.08*sh,.28);
 const run=pil>0?.5+t*.35:.5*max(0,t-.42)**2;sea(g,t,{cx,hor,f,Z,C,pull,run,shake:sh});
 glow(g,cx,y+6,120+60*sh,C.m,.42+.25*sh+.05*sin(t*9),.42);path(g,t,cx,y,H,C,.55*(1-pull*.75));
 const w=66,o={x:cx,y:y+1.4*sin(t*2.6),w,p:[.5,.86],r:.035*sin(t*2.1)+sh*.018*wob(t,3)};
 if(pil>0){const k=expo(pil),h=k*(y+150),h0=h;glow(g,cx,y-60,190,C.m,.28,2.3);
  const wd=u=>27+52*u**1.6+46*exp(-u*11)+8*sin(u*12-t*24)+5*sin(u*21-t*33),bx=u=>7*sin(u*7-t*13)*u;
  for(const[c,a,ww,n,qq,sp]of[[C.body,.95,20,60,2,.9],[C.dark,.7,6,40,2.5,.9],[C.mid,.8,6,100,3,.95],[C.light,.85,2.4,190,4,.95],[C.foam,.95,1.3,150,5,1.12]])ink(g,c,a,()=>{for(let i=0;i<n;i++){const T=t*2.6+hash(i*1.9+qq),h=hash(i*3.1+qq+floor(T)*7)-.5,e=h*2*(.55+.45*abs(h)*2),s0=fr(T)*.95-.1,ln=.09+.22*hash(i*2.3),fly=qq>3&&hash(i*8.3+qq)>.6?1:0;for(let m=0;m<9;m++){const v=m/8,u=cl(s0+ln*v,0,1.02);X[m]=cx+bx(u)+e*wd(u)*(sp+fly*v*v*2)+1.5*sin(u*12+i-t*14);Y[m]=y+6-h0*u+fly*v*v*34}soften(9);hair(g,9,ww*(.25+.9*hash(i+qq)),.4);if(qq>4)for(let d=0;d<7;d++){const u=cl(s0+ln*hash(d+i)),sd=hash(i+d*3)>.5?1:-1;dab(g,cx+bx(u)+sd*wd(u)*(.8+2*hash(i*2+d)**2.5),y-h0*u,1+3.5*hash(i*4+d)**3,.5+1.2*hash(i*4+d)**3,PI/2+sd*.4)}}});
  for(const[c,a,ww,n,dr]of[[C.mid,.9,4,30,0],[C.light,.9,2,40,1],[C.foam,.9,1,40,3]])ink(g,c,a,()=>{for(let i=0;i<n;i++){const f0=hash(i*2.3+ww)*2-1,L=.5+.5*sin(t*(6+5*hash(i))+i*2.4);lock(g,{x:cx+f0*(30+34*k),y:y+8+12*(1-abs(f0)),a:-PI/2+f0*1.15,l:(26+80*L)*k,w:ww,curl:f0*1.7,n:3,q:i+ww,ph:t*9,drops:dr});if(i<16)lock(g,{x:cx+f0*40,y:y-h*(.93+.07*hash(i)),a:-PI/2+f0*1.6,l:50+70*L,w:ww*1.3,curl:f0*2,n:3,q:i+9,ph:t*7,drops:dr})}});spray(g,t*2.2,{W,H:y,C,n:90,x0:cx-120,x1:cx+120,a:.8});put(g,A.im.closed,{...o,y:y-6,w:w*1.05});glow(g,cx,y-24,46,C.foam,.55)}
 else{g.save();g.globalAlpha=.34;put(g,A.im.closed,{...o,sy:-.8,p:[.5,.84]});g.restore();aura(g,t,A,o,C,.35+.5*sh);put(g,A.im.closed,o);const b=box(A,o);glow(g,...b.at(...A.chest.gem),17+20*sh,C.m,.9);
  ink(g,C.dark,.95,()=>{for(let k=0;k<16;k++)dab(g,cx+(hash(k*3)-.5)*70,y+1+3*hash(k)+sin(t*3+k),16,2.2,0)});ink(g,C.light,.8,()=>{for(let k=0;k<20;k++)dab(g,cx+(hash(k*5.3)-.5)*78,y+3*hash(k*2)+sin(t*3+k),3+7*hash(k*7),.6,0);
   if(sh>0)for(let k=0;k<90;k++){const r=hash(k*3.3)*150+20,f0=hash(k*2.1)*TAU,L=fr(hash(k)+t*3.2),x=cx+cos(f0)*r,yy=y+sin(f0)*r*.34;dab(g,x,yy-L*(1-L)*46*sh*hash(k*4)*(1+sin(f0)*.5),.8+3*hash(k*8)*sh,.6*sh,PI/2)}})}};

const close=(g,t,W,H,A,C)=>{ // at the waterline: the sea rushes into the lock
 const k=seg(t,beats.pull,beats.pillar),q=floor(t*24),cx=W/2,y=478,j=2+7*k*k;g.translate(cx,400);g.rotate(-.075+.02*k);const zo=1.02+.2*k*k-.32*(1-seg(k,0,.35))**3;g.scale(zo,zo);g.translate(-cx+wob(t,1)*j*.7,-400+wob(t,2)*j*.7);
 const cam={hor:372,x:-40+60*k,k:1.25,lit:.25,cx,moon:[318,120]};place(g,t,cam,C);mirror(g,t,cam,H,C);
 const o={x:cx,y:y-10*k+2*sin(t*17),w:318,p:[.52,.92],r:.02*sin(t*13)*(.4+k)},b=box(A,o),[gx,gy]=b.at(...A.chest.gem);glow(g,cx,360,300,C.m,.12);
 sea(g,t,{cx,hor:372,f:330,Z:3,C,pull:1,run:t*.55,shake:1,n:420});
 // the sea stands up behind the chest and leans in
 const surge=(q0,n,front,al)=>{for(const[c,a,w,qq,nn]of[[C.body,.8,6,2,5],[C.mid,.85,2.6,3,5],[C.foam,.9,1.1,4,3]])ink(g,c,a*al,()=>{for(let i=0;i<n;i++){const s=i%2?1:-1,L=fr(hash(i*3.3+q0)+t*1.5),e=hash(i*2.1+q0),x=cx+s*(300-L*130),yy=(front?590+120*e:520-190*e)-L*70*(front?.8:.5);lock(g,{x,y:yy,a:s>0?PI+.25+(front?.1:.35*e):-.25-(front?.1:.35*e),l:(110+150*e)*sin(PI*L)*(.7+.5*k),w:w*(.6+.6*e),curl:s*(front?.55:.8)*(.5+e),n:nn,q:i+q0+qq*.01,ph:t*8,drops:qq>3?2:0,off:qq})}})};
 surge(3,20,0,1);aura(g,t,A,o,C,.9);put(g,A.im.closed,o);seams(g,t,A,o,.6+.4*k);runLight(g,t,A,o,C,.45+.35*k);surge(40,20,1,1);
 ink(g,C.foam,.85,()=>{for(let i=0;i<70;i++){const L=fr(hash(i*3.7)+t*1.7),f0=hash(i*1.9)*TAU,r=330*(1-L)**1.4+95,x=gx+cos(f0)*r,yy=gy+sin(f0)*r*.9;dab(g,x,yy,3+13*L*hash(i),.5+1.3*hash(i*4)**2,f0+.5)}});spray(g,t,{W,H,C,n:40,up:1.3,a:.6})};

// The picture as one flat shape, so a clean line can be drawn round it. Made once per picture.
const flats=new Map(),flat=(im,c)=>{const k=im.src+c;if(!flats.has(k))flats.set(k,sheet(im.width/Q,im.height/Q,g=>{g.drawImage(im,0,0,im.width/Q,im.height/Q);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,im.width,im.height)}).c);return flats.get(k)};
const outlined=(g,im,o,c,w)=>{const f=flat(im,c);for(let i=0;i<18;i++){const a=i/18*TAU;put(g,f,{...o,x:o.x+cos(a)*w,y:o.y+sin(a)*w})}put(g,im,o)};
// A single great wave in brush ink: thick at the root, thin at the tip, cut by dry streaks that follow it, with torn fingers along its inside edge.
// a0..a1: the sweep in radians, R: inner radius, th: how far the root bulges outwards, dir of travel is a0 -> a1
const crescent=(g,{x,y,R,a0,a1,th,q,color,cut,sy=1,fing=26,stre=60})=>{const ro=(s,f)=>R*(1.24-.36*s+.025*sin(s*9+q)+th*(1-f)*(1-min(1,s))**.8*smooth(min(1,s*2.1))*(1+.06*sin(s*17+q*2))),pt=(s,f)=>{const a=mix(a0,a1,s),r=ro(s,f);return[x+cos(a)*r,y+sin(a)*r*sy]},sg=a1>a0?1:-1;
 ink(g,color,1,()=>{for(let i=0;i<=40;i++){const p=pt(i/40,0);g[i?'lineTo':'moveTo'](p[0],p[1])}for(let i=40;i>=0;i--){const p=pt(i/40,1);g.lineTo(p[0],p[1])}g.closePath()});
 // torn fingers and hair thrown off the inside and past the tip
 ink(g,color,1,()=>{for(let k=0;k<fing;k++){const s=.3+.72*(k+hash(k+q))/fing,p=pt(min(1,s),1),a=mix(a0,a1,min(1,s)),big=hash(k*3.3+q)**2;lock(g,{x:p[0],y:p[1],a:a+sg*PI/2+sg*.35*(1-s),l:R*(.14+.34*big+.16*s),w:2+R*.05*big,curl:sg*(.5+.8*hash(k*5+q)),n:4,q:k+q,drops:3,spread:.12,wave:.12})}
  for(let k=0;k<fing*2;k++){const s0=hash(k*2.3+q)*.8,f=-.03-.25*hash(k*4.1+q)**2;for(let i=0;i<9;i++){const p=pt(s0+.3*i/8,f*(1+.5*i/8));X[i]=p[0];Y[i]=p[1]}hair(g,9,.6+7*hash(k*7+q)**3,.3)}});
 // dry brush
 ink(g,cut,1,()=>{for(let k=0;k<stre;k++){const s0=hash(k*2.9+q)*.85,f=.04+.92*hash(k*5.3+q)**.8,ln=.08+.32*hash(k*3.7+q);for(let i=0;i<9;i++){const p=pt(min(1,s0+ln*i/8),f+.012*sin(i+k));X[i]=p[0];Y[i]=p[1]}hair(g,9,.5+5.5*hash(k*6.1+q)**3,.4)}})};
// force running one way through the frame: long torn strokes, thick ones few, hair-thin ones many, none over the middle
const drive=(g,{x,y,a,q,color,n=60,l=420,w=14,spread=.5,from=90})=>ink(g,color,1,()=>{for(let k=0;k<n;k++){const e=(hash(k*2.7+q)+hash(k*4.3+q)-1),f=a+e*spread,r0=from*(1+.9*hash(k*3.1+q)),L=l*(.25+hash(k*1.9+q)),b=(hash(k*8.3+q)-.5)*.35;for(let i=0;i<9;i++){const u=i/8,d=f+b*u*u;X[i]=x+cos(f)*r0+cos(d)*L*u;Y[i]=y+sin(f)*r0+sin(d)*L*u}hair(g,9,.5+w*hash(k*6.7+q)**4,.16);for(let j=0;j<2;j++){const u=1+.4*hash(k+j);dab(g,x+cos(f)*(r0+L*u)+(hash(k*3+j)-.5)*20,y+sin(f)*(r0+L*u),2+w*.6*hash(k*2+j)**2,.6+w*.12*hash(k*2+j),f)}}});
const inkOf=A=>A.im.closedInk||A.im.closed;
const impact=(g,t,W,H,A,C)=>{ // contact, reversed, then right in on the lock
 const n=t<beats.inkBack?0:t<beats.inkClose?1:2,B=[beats.ink,beats.inkBack,beats.inkClose,beats.part],k=seg(t,B[n],B[n+1]),q=floor(t*12)*7+1,im=inkOf(A),cx=W/2,sh=(1-k)*6;const col=[blend(C.d,C.m,.24),INK,blend(C.d,INK,.35)][n];g.fillStyle=col;g.fillRect(0,0,W,H);
 if(n<2){const f=n?-1:1,y=n?372:396,z=1.1-.1*out(k);g.translate(cx+wob(t,1)*sh,y+wob(t,2)*sh);g.rotate(n?.13:-.2);g.scale(z,z);g.translate(-cx,-y);const main=n?C.m:INK,o={x:cx+(n?6:-4),y,w:n?410:372,p:[.5,.52]};
  if(!n){crescent(g,{x:cx-10,y:y+10,R:212,a0:2.0,a1:-2.6,th:1.5,q,color:INK,cut:col,stre:110});drive(g,{x:cx,y,a:2.75,q,color:INK,n:70,l:250,w:15,spread:.55,from:200});drive(g,{x:cx,y,a:2.7,q:q+4,color:blend(C.m,PALE,.5),n:40,l:260,w:6,spread:.5,from:190})}
  else{crescent(g,{x:cx+10,y:y+6,R:236,a0:.9,a1:5.7,th:1.5,q,color:C.d,cut:INK});crescent(g,{x:cx+10,y:y+6,R:226,a0:1.1,a1:5.5,th:.42,q:q+2,color:C.m,cut:INK,stre:150});crescent(g,{x:cx+10,y:y+6,R:218,a0:1.5,a1:5.3,th:.12,q:q+3,color:PALE,cut:INK,fing:18,stre:40});drive(g,{x:cx,y,a:.4,q,color:C.m,n:60,l:250,w:12,spread:.5,from:205});drive(g,{x:cx,y,a:.4,q:q+2,color:PALE,n:44,l:240,w:4,spread:.5,from:200})}
  outlined(g,im,o,n?INK:col,n?9:7);if(n)outlined(g,im,o,PALE,1.6);burst(g,...box(A,o).at(...A.chest.gem),q,34)}
 else{const y=372,z=1+.09*k;g.translate(cx+wob(t,1)*sh,y+wob(t,2)*sh);g.rotate(-.34);g.scale(z,z);g.translate(-cx,-y);const o={x:cx-18,y:y+20,w:840,p:A.chest.gem};put(g,im,o);sink(g,o.x,o.y,70,250);
  // everything away from the lock falls into black
  crescent(g,{x:cx,y:y+30,R:250,a0:2.6,a1:-1.2,th:1.6,q,color:INK,cut:C.d,stre:70,fing:34});crescent(g,{x:cx,y:y+30,R:270,a0:-.5,a1:-3.6,th:1.3,q:q+5,color:INK,cut:C.d,stre:50,fing:26});burst(g,cx-18,y+20,q,95)}};
// everything away from the point of contact sinks into black
const sink=(g,x,y,r0,r1)=>{const G=g.createRadialGradient(x,y,r0,x,y,r1);G.addColorStop(0,'rgba(5,6,11,0)');G.addColorStop(.6,'rgba(5,6,11,.72)');G.addColorStop(1,'rgba(5,6,11,.97)');g.fillStyle=G;g.fillRect(x-900,y-900,1800,1800)};
// the point of contact: a knot of hair-fine lines, uneven, thrown mostly upwards
const burst=(g,x,y,q,r)=>ink(g,PALE,1,()=>{for(let i=0;i<54;i++){const f=-1.2+(hash(i*3.1+q)+hash(i*5.7+q)-1)*3,l=r*(.3+1.3*hash(i*3+q)**3)*(.6+.6*cos(f+1.2));for(let j=0;j<4;j++){X[j]=x+cos(f)*l*(.1+.9*j/3);Y[j]=y+sin(f)*l*(.1+.9*j/3)}hair(g,4,.6+r*.035*hash(i*7+q)**2,.2)}});
// the last black of the hit is torn in two and dragged off both ways, along the line of force
const tear=(g,s,W,H,c,rot,edge)=>{const k=cl(s/.34);if(k>=1)return;g.save();g.translate(W/2,H/2);g.rotate(rot);const go=k**1.5*560+34*sin(min(1,k*3)*PI/2)-34,D=560;for(const sd of[-1,1]){const ex=y=>sd*(go*(1+.18*sin(y*.006+sd))+(26*sin(y*.013+sd*2)+15*sin(y*.041+s*5)+9*sin(y*.097+sd)+5*sin(y*.23))*min(1,k*2.5));ink(g,c,1,()=>{g.moveTo(sd*900,-D);for(let y=-D;y<=D;y+=9)g.lineTo(ex(y),y);g.lineTo(sd*900,D);g.closePath()});
  for(const[cc,n,w,q]of[[c,130,11,1],[edge,46,1.6,2]])ink(g,cc,1,()=>{for(let i=0;i<n;i++){const y=(hash(i*3.1+q)-.5)*2*D,l=(40+150*hash(i*1.9+q)**2)*min(1,k*3+.1),x0=ex(y)+sd*10,dr=l*(hash(i*7)>.3?-1:.8);for(let j=0;j<9;j++){const u=j/8;X[j]=x0-sd*l*.34*sin(u*1.9);Y[j]=y+dr*u+3*sin(u*5+i)}hair(g,9,w*(.2+hash(i*5+q)**2),.1)}})}g.restore()};

const parting=(g,t,W,H,A,C)=>{ // from the sea bed: one mountain of water torn in two
 const s=t-beats.part,o=expo(seg(s,.05,.75)),cr=seg(s,0,1.09),q=floor(t*24),j=11*exp(-s*4)+1.1,vy=mix(520,498,cr),cx=W/2,f=mix(300,345,smooth(cr)),G=.04+2.35*o+.12*s,Hw=mix(9.5,8.2,o),z=mix(5.4,4.3,smooth(cr)),cy=vy+f/z,cw=1.35*f/z;
 g.translate(cx,vy);g.rotate(.03*(1-cr));g.translate(-cx+wob(t,1)*j*.7,-vy+wob(t,2)*j*.7);
 place(g,t,{hor:vy+4,x:30*s,k:1.12,lit:1,cx,moon:[cx+16,mix(196,150,cr)]},C);
 const v={C,cx,vy,f,G,Hw,W,H,lx:cx,ly:cy-20,flow:t*1.5+1.6*(1-exp(-s*3))};ground(g,t,v);glow(g,cx,vy,230,C.m,.75*(1-.45*cr),1.7);
 walls(g,t,v);
 // while the gap is still narrow the torn faces are towards us
 const ed=f*G/1.7;if(ed<W*.62)for(const[c,a,w,n,qq,dr]of[[C.dark,.9,15,60,1,0],[C.body,.9,9,80,2,0],[C.mid,.75,3.6,80,3,0],[C.light,.8,2.4,60,4,1],[C.foam,.85,1.2,40,5,3]])ink(g,c,a*cl(2.2-ed/W*3.2),()=>{for(let i=0;i<n*1.6;i++){const sd=i%2?1:-1,T=t*1.9+hash(i*2.9+qq),h=i*3.7+qq+floor(T)*5,e=hash(h),y0=H*(1.15-.9*fr(T))-60*hash(h+1),l=170+330*hash(i*5.1),x0=cx+sd*(ed+e*(W*.75-ed*.4));for(let m=0;m<9;m++){const u=m/8;X[m]=x0+sd*(10+70*o)*u*u*(.4+e)+5*sin(u*4+e*9-t*9);Y[m]=y0-l*u}hair(g,9,w*(.3+hash(h+2)),.5);if(dr)for(let d=0;d<dr*2;d++)dab(g,X[8]+(hash(h+d)-.4)*sd*50,Y[8]+(hash(h+d*3)-.5)*90,1+4*hash(h+d*5)**3,.6+1.3*hash(h+d*5)**3,PI/2+sd*.5)}});
 glow(g,cx,vy,80,C.m,.7,.9);rocks(g,t,v);const c={x:cx,y:cy+2*sin(t*2),w:cw,p:[.5,A.chest.foot]};glow(g,cx,cy,cw*1.9,C.m,.5,.3);shade(g,cx,cy-1,cw*.75,.2,.95);aura(g,t,A,c,C,.9);put(g,A.im.closed,c);seams(g,t,A,c,.8);runLight(g,t,A,c,C,.75);
 spray(g,t*1.2,{W,H,C,n:130,up:.9,a:.75,s:1.1});g.save();g.translate(cx,0);for(const sd of[-1,1]){g.save();g.scale(sd,1);spray(g,s*1.6+sd,{W,H,C,n:50,dx:150,x0:20,x1:150,a:.8*exp(-s*1.5),s:1.7});g.restore()}g.restore()};

const open=(g,t,W,H,A,C)=>{ // the lid goes
 const s=t-beats.lid,k=seg(s,0,.35),e=out(k),q=floor(t*24),j=9*exp(-s*7)+3*k,cx=W/2,y=560,W0=A.item;g.translate(cx,y);g.rotate(.06);g.scale(1+.09*e,1+.09*e);g.translate(-cx+wob(t,1)*j*.7,-y+wob(t,2)*j*.7);
 const v={C,cx,vy:430,f:430,G:3.1,Hw:7.5,W,H,ly:400,hot:.8*e,flow:t*1.5+1.6};place(g,t,{hor:436,x:40,k:1.35,lit:.25,cx,moon:[cx+52,120]},C);ground(g,t,{...v,hot:e});walls(g,t,v);g.fillStyle=fade(C.abyss,.34);g.fillRect(-90,-90,W+180,H+180);rocks(g,t,v);
 shade(g,cx,y-4,230,.17,.95);const o={x:cx,y,w:330,p:[.5,A.chest.foot]},b=box(A,o),P=A.chest.lid.map(p=>b.at(...p)),l=P[0],r=P[P.length-1],mx=(l[0]+r[0])/2,my=(l[1]+r[1])/2;
 glow(g,mx,my-40,300,W0.main,.3*e,1.2);aura(g,t,A,o,C,.5);
 g.save();g.globalCompositeOperation='lighter';const cg=g.createLinearGradient(0,my,0,my-470*e-20);cg.addColorStop(0,fade(W0.main,.5));cg.addColorStop(.35,fade(W0.main,.3));cg.addColorStop(1,fade(W0.main,0));g.fillStyle=cg;for(const m of[.4,.55,.7,.85,1,1.15]){g.globalAlpha=.12;g.beginPath();g.moveTo(mx-128*m,my+4);g.quadraticCurveTo(mx-70*m,my-200,mx-150*m,my-520);g.lineTo(mx+150*m,my-520);g.quadraticCurveTo(mx+70*m,my-200,mx+128*m,my+4);g.fill()}g.globalAlpha=1;g.restore();
 // inside of the box: far rim, dark lining, light welling up
 g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]+(i?i==P.length-1?-6:0:6),p[1]+3));g.lineTo(r[0]-26,r[1]-b.h*.12);g.lineTo(l[0]+50,l[1]-b.h*.13);g.closePath();const gr=g.createLinearGradient(0,my-b.h*.12,0,my+b.h*.08);gr.addColorStop(0,'#0a0508');gr.addColorStop(.5,W0.deep);gr.addColorStop(1,'#ffd48a');g.fillStyle=gr;g.fill();
 // light and fire pour up out of it, the tip already inside
 const col=(cc,a,w,n,qq,wd)=>ink(g,cc,a*min(1,e*1.6),()=>{for(let i=0;i<n;i++){const f0=hash(i*3.1+qq)*2-1,L=fr(hash(i*1.7+qq)+t*2.4);for(let m=0;m<9;m++){const u=L*.8+(.2+.25*hash(i))*m/8;X[m]=mx+f0*wd*(1-.45*u+.9*u*u)+3*sin(u*5-t*11+i);Y[m]=my+4-u*(120+430*e)}hair(g,9,w*(.3+hash(i*5+qq)),.35)}});
 g.save();g.globalCompositeOperation='lighter';col(W0.main,.55,4.5,80,2,122);g.restore();
 const sw={x:mx+4,y:my+230-250*k*k,w:112,r:.02};g.save();g.beginPath();g.rect(-90,-200,W+180,my+206);g.clip();put(g,A.im.item,{...sw,p:[.5,.5]});g.restore();col('#ffcf7a',.75,1.8,80,3,114);col('#fff1cf',.9,.9,80,4,104);
 half(g,A.im.closed,A.chest.lid,'box',o);g.save();g.globalCompositeOperation='lighter';for(const[c2,a,w]of[[W0.main,.5,9],['#ffcf7a',.8,3.4],['#fff6de',.9,1.4]])ink(g,c2,a,()=>{for(let i=0;i<22;i++){const u=hash(i*3.3)*(P.length-1),m=min(P.length-2,floor(u)),x=mix(P[m][0],P[m+1][0],u-m),yy=mix(P[m][1],P[m+1][1],u-m);lock(g,{x,y:yy+1,a:(hash(i)>.5?-.15:PI+.15)+.2*sin(t*8+i),l:30+22*sin(t*(9+6*hash(i))+i*3),w:w*.5,curl:.3,n:2,q:i,ph:t*12})}});g.restore();
 half(g,A.im.closed,A.chest.lid,'lid',{x:o.x+20*e+30*k,y:o.y-14*e-430*k**1.35,w:330*(1+.35*k),p:o.p,r:-.1*e-1*k*k});
 // seawater flung off the lid and the box
 for(const[c2,a,w,dr]of[[C.mid,.8,2,0],[C.foam,.9,1.1,4]])ink(g,c2,a*(1-k*.4),()=>{for(let i=0;i<26;i++){const f0=hash(i*2.9)*2-1;lock(g,{x:mx+f0*(120+110*e),y:my-150*e*hash(i*3)-10,a:-PI/2+f0*1.3,l:(30+90*hash(i*4))*e,w,curl:f0*1.6,n:3,q:i,ph:t*8,drops:dr})}});embers(g,t,W,H,60,1.6,.9);spray(g,t,{W,H,C,n:40,up:1.4})};
const embers=(g,t,W,H,n,up,a)=>{for(const[c,q,w]of[['#ff8a2a',1,1],['#ffe0a0',2,.6]])ink(g,c,a,()=>{for(let k=0;k<n/2;k++){const L=fr(hash(k*3.7+q)+t*.4*up*(.5+hash(k))),x=W*(.12+.76*hash(k*2.9+q))+16*sin(L*7+k),y=H*(.95-L*1.05),r=(.5+1.9*hash(k*6.1+q)**3)*w*sin(PI*L);dab(g,x,y,r*2.4,r,-PI/2+.7*sin(L*9+k))}})};

const itemHit=(g,t,W,H,A,C)=>{ // the same three beats for the item: struck, reversed, close along the blade
 const n=t<beats.itemBack?0:t<beats.itemClose?1:2,B=[beats.itemInk,beats.itemBack,beats.itemClose,beats.rise],k=seg(t,B[n],B[n+1]),q=floor(t*12)*5+2,I=A.item,im=A.im.itemInk,cx=W/2,y=H/2,sh=(1-k)*6,col=[blend(I.deep,I.main,.5),INK,INK][n];g.fillStyle=col;g.fillRect(0,0,W,H);
 const z=n==2?1+.08*k:1.1-.1*out(k),r=[.36,-.3,.62][n];g.translate(cx+wob(t,1)*sh,y+wob(t,2)*sh);g.rotate(r);g.scale(z,z);g.translate(-cx,-y);
 const o=n==2?{x:cx+6,y:y+70,w:370,p:[.5,.5]}:{x:cx,y:y-4,w:n?214:196,p:[.5,.5]};
 // water below, fire above: two curls that chase each other round the blade
 if(n==0){crescent(g,{x:cx,y:y+40,R:165,a0:2.9,a1:-1.6,th:2.2,q,color:INK,cut:col,sy:1.5,stre:120});drive(g,{x:cx+30,y:y-60,a:-.95,q,color:I.main,n:70,l:320,w:13,spread:.55,from:120});drive(g,{x:cx+30,y:y-60,a:-.95,q:q+3,color:PALE,n:36,l:280,w:4,spread:.5,from:120})}
 if(n==1){crescent(g,{x:cx,y:y+60,R:175,a0:-.3,a1:3.6,th:1.9,q,color:C.d,cut:INK,sy:1.35});crescent(g,{x:cx,y:y+60,R:168,a0:0,a1:3.5,th:.5,q:q+1,color:C.m,cut:INK,sy:1.35});crescent(g,{x:cx,y:y-40,sy:1.4,R:172,a0:2.9,a1:6.6,th:1.9,q:q+2,color:I.deep,cut:INK});crescent(g,{x:cx,y:y-40,sy:1.4,R:165,a0:3.1,a1:6.5,th:.55,q:q+3,color:I.main,cut:INK,stre:140});crescent(g,{x:cx,y:y-40,sy:1.4,R:160,a0:3.4,a1:6.4,th:.14,q:q+4,color:PALE,cut:INK,stre:30,fing:16})}
 if(n==2){drive(g,{x:cx,y:y+300,a:-PI/2,q,color:I.deep,n:70,l:900,w:40,spread:.62,from:60});drive(g,{x:cx,y:y+300,a:-PI/2,q:q+1,color:I.main,n:90,l:800,w:12,spread:.55,from:60});drive(g,{x:cx,y:y+300,a:-PI/2,q:q+2,color:PALE,n:40,l:700,w:4,spread:.5,from:80})}
 outlined(g,im,o,INK,n==2?11:8);if(n==2){g.save();g.translate(cx,y+110);g.scale(1,1.5);sink(g,0,0,120,330);g.restore()}if(n==1)outlined(g,im,o,PALE,1.3)};

const rise=(g,t,W,H,A,C)=>{ // the item climbs between the walls and its light moves over them
 const s=t-beats.rise,k=seg(s,0,.62),up=back(k),q=floor(t*24),j=5*exp(-s*5),cx=W/2,vy=mix(560,530,out(seg(s,0,1.5))),f=mix(370,335,out(seg(s,0,1.5))),I=A.item,calm=smooth(seg(t,beats.settle-.2,beats.settle+.5));
 const h=500,y=mix(640,287,up)+3.5*sin(s*2.1)*calm,r=mix(-.05,.2,up)+.008*sin(s*1.7),sx=cx+4*up;
 g.save();g.translate(wob(t,1)*j*.7,wob(t,2)*j*.7);place(g,t,{hor:vy+4,x:45+10*s,k:1.12,lit:.5,cx,moon:[cx-62,92]},C);
 const v={C,cx,vy,f,G:2.45+.05*s,Hw:8.4,W,H,lx:cx,ly:mix(vy,vy-60,k),hot:1,flow:t*1.5+1.6-.5*seg(t,4,5)**2*.3};ground(g,t,v);glow(g,cx,vy-10,220,C.m,.45,1.3);glow(g,sx,y,330,I.main,.5,1.2);walls(g,t,v);
 glow(g,sx,y-40,250,I.main,.42+.05*sin(t*6)+.1*exp(-s*4),1.35);glow(g,cx,vy+50,210,I.main,.5,.2);glow(g,cx,vy-6,95,C.m,.6,.8);rocks(g,t,v);
 // quiet dark for the name
 const d=g.createLinearGradient(0,540,0,H);d.addColorStop(0,fade(C.abyss,0));d.addColorStop(.35,fade(C.abyss,.6));d.addColorStop(1,fade('#01040a',.92));g.fillStyle=d;g.fillRect(-20,540,W+40,H);
 // sea water it brought up with it, falling away
 const wk=1-seg(s,.35,1.3);if(wk>0)for(const[c,a,w]of[[C.light,.8,2.2],['#ffcf7a',.8,1.2]])ink(g,c,a*wk,()=>{for(let i=0;i<70;i++){const T=.15+s*1.1,vx=(hash(i*3.1+w)-.5)*330,v0=520+420*hash(i*1.7+w),x=cx+vx*T,yy=vy+70-v0*T+640*T*T;dab(g,x,yy,(3+13*hash(i*5+w))*(.4+abs(1-1.4*T)),w*(.4+hash(i*2)),atan2(-v0+1280*T,vx))}});
 const o={x:sx,y,w:h*330/1190,r};g.save();g.globalCompositeOperation='lighter';put(g,A.im.item,{...o,w:o.w*1.035,p:[.5,.5],a:.22+.06*sin(t*13)});g.restore();
 bladeFire(g,t,{x:sx,y,h,r,w:o.w,c:I,k:1});sword(g,t,A,o);bladeFire(g,t,{x:sx,y,h,r,w:o.w,c:I,k:.7,front:1});
 embers(g,t,W,H*.85,70,1-.3*calm,.9);spray(g,t*.7,{W,H:H*.8,C,n:70,up:.7,a:.5});g.restore()};

export function draw(g,t,{W,H,A}){t=cl(t,0,duration);build();const C=tones(A),b=beats;g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.fillStyle='#01040a';g.fillRect(0,0,W,H);g.scale(W/393,H/700);const w=393,h=700;
 if(t<b.pull)wide(g,t,w,h,A,C,0);else if(t<b.pillar)close(g,t,w,h,A,C);else if(t<b.ink)wide(g,t<b.hush?t:b.hush+(t-b.hush)*.12,w,h,A,C,seg(t,b.pillar,b.hush)+.001);else if(t<b.part)impact(g,t,w,h,A,C);else if(t<b.lid){g.save();parting(g,t,w,h,A,C);g.restore();tear(g,t-b.part,w,h,INK,.1,C.m)}else if(t<b.itemInk)open(g,t,w,h,A,C);else if(t<b.rise)itemHit(g,t,w,h,A,C);else{rise(g,t,w,h,A,C);tear(g,t-b.rise,w,h,INK,.5,A.item.main)}g.restore()}
