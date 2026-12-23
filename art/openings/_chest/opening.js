// The new chest on its own: lava travels through its cracks, heat rises, it strains, opens, and settles.
import{put}from'../assets.js';
export const chest='volcanic',duration=5.4,beats={strain:2.0,hush:2.5,hit:2.75,release:3.2};
const{sin,cos,PI,floor,hypot,max,min,exp}=Math,h=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)},cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const mk=(w,H)=>{const c=document.createElement('canvas');c.width=w;c.height=H;return c};let B,F;
const tongue=(g,P,w,c)=>{const n=P.length-1,L=[],R=[];for(let i=0;i<=n;i++){const p=P[max(0,i-1)],q=P[min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1,k=w*min(1,.2+i/n*3)*(1-i/n)**.9*.5;L.push([P[i][0]-dy/d*k,P[i][1]+dx/d*k]);R.push([P[i][0]+dy/d*k,P[i][1]-dx/d*k])}g.fillStyle=c;g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.fill()};
// painted place: night sky, two ridges, broken ground
function place(W,H){const c=mk(W*2,H*2),g=c.getContext('2d');g.scale(2,2);const s=g.createLinearGradient(0,0,0,H*.66);s.addColorStop(0,'#0d1430');s.addColorStop(.6,'#27305c');s.addColorStop(1,'#6b3f55');g.fillStyle=s;g.fillRect(0,0,W,H);
 for(let i=0;i<7;i++){const y=H*(.10+.075*i),x=W*(h(i)*1.1-.1);g.fillStyle=i%2?'#343c6c':'#46406e';g.beginPath();g.moveTo(x-W*.5,y);for(let k=0;k<=12;k++)g.lineTo(x-W*.5+W*k/12,y-9*sin(PI*k/12)*(1+h(i*31+k)));for(let k=12;k>=0;k--)g.lineTo(x-W*.5+W*k/12,y+3*h(i*17+k));g.fill()}
 [['#33284a',.55,60,3],['#1f1b36',.62,46,9]].forEach(([c,y,a,q])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/22)g.lineTo(x,H*y-a*(.3+.7*h(q+floor(x/(W/8))))-8*h(x+q));g.lineTo(W,H);g.fill()});
 g.fillStyle='#17142a';g.fillRect(0,H*.63,W,H);for(let i=0;i<46;i++){const y=H*(.64+.36*h(i)**1.4),k=(y/H-.6)*3,x=W*h(i*3.3),w=30+120*k*h(i*5);g.fillStyle=i%3?'#211c39':'#100e20';g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.4,y-7*k-2);g.lineTo(x+w,y-3*k);g.lineTo(x+w*.8,y+6*k);g.fill()}return c}
const root=(g,P,w,c)=>{const n=P.length-1,L=[],R=[];for(let i=0;i<=n;i++){const p=P[max(0,i-1)],q=P[min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1,v=i/n,k=w*(1+.35*sin(PI*min(1,v*2.2)))*(1-v)**.85;L.push([P[i][0]-dy/d*k,P[i][1]+dx/d*k]);R.push([P[i][0]+dy/d*k,P[i][1]-dx/d*k])}g.fillStyle=c;g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.fill()};
const cv=(g,img,W,H,z,x,y,r=0)=>{const k=max(W/img.width,H/img.height)*z,w=img.width*k,hh=img.height*k;g.save();g.translate(W*x,H*y);g.rotate(r);g.drawImage(img,-w*x,-hh*y,w,hh);g.restore()};
// ---- impact frames: torn black and white ink, made by art/impact/impact.py. [picture, seconds, centre of force]
const BASE=new URL('../../impact/out/',import.meta.url).href,INKS={};await Promise.all(['1a','1b','2a','2b','3a','3b','4a','4b','5a','5b'].map(k=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{INKS[k]=i;ok()};i.onerror=()=>no(new Error('missing '+k));i.src=BASE+chest+'/'+k+'.webp'})));
const CUTS=[['1a',.05,.63,.47],['1b',.05,.63,.47],['2a',.05,.5,.45],['2b',.034,.5,.45],['3a',.05,.52,.66],['3b',.05,.52,.66],['4a',.066,.5,.8],['4b',.05,.5,.8],['4a',.05,.5,.8]],HIT=2.75,LEN=CUTS.reduce((a,c)=>a+c[1],0),OUT=HIT+LEN;
function hit(g,u,{W,H}){let i=0,a=0;while(i<CUTS.length-1&&u>=a+CUTS[i][1])a+=CUTS[i++][1];const[k,,x,y]=CUTS[i];let first=i;while(first>0&&CUTS[first-1][0][0]===k[0])first--;const since=u-CUTS.slice(0,first).reduce((b,c)=>b+c[1],0),kick=k[0]==='4'?.16*(1-exp(-since*9)):.22*(1-exp(-since*16));
 // each new drawing punches in, then keeps pushing; the frame itself is knocked off its axis and jolts
 const j=(h(i*7+1)-.5)*.05;cv(g,INKS[k],W,H,1.05+kick,x,y,j)}
export function draw(g,t,o){const{W,H}=o;if(t>=HIT&&t<OUT)return hit(g,t-HIT,o);
 if(t<HIT)return scene(g,t,o,1+.12*ss(0,2.5,t)+.05*ss(2.5,2.72,t),0,0,0);
 // after the hit: time almost stops for a moment, the ink hangs over the colour, the camera shakes and drifts back
 const v=t-OUT,slow=v<.16?v*.18:.0288+(v-.16),k=exp(-v*5.5),sh=k*W*.030;scene(g,3.02+slow,o,1+.34*exp(-v*2.6),sh*sin(v*71)+sh*.5*sin(v*113+1),sh*.9*cos(v*83),.022*k*sin(v*59));
 // the ink flame stays solid black over the colour, then is torn away upward: no fading
 if(v<.27){const e=max(0,(v-.05)/.22),up=e**1.7;g.save();g.globalCompositeOperation='multiply';g.translate(W*.5,H*(.50-1.0*up));g.scale(1.06+.25*up,1.06+.7*up);g.translate(-W*.5,-H*.50);g.drawImage(INKS[floor(v*24)%2?'5a':'5b'],0,0,W,H);g.restore();
  // below the torn edge the page is already colour; a few last strokes leave with it
  g.save();for(let k=0;k<9;k++){const q=h(k*3+2),px=W*(.5+(q-.5)*1.3),py=H*(.62-1.0*up-.10*h(k)),L=H*(.10+.22*h(k*7))*(1-.5*up),P=[];for(let n=0;n<=8;n++)P.push([px+(q-.5)*W*.35*n/8,py-L*n/8]);if(e>.02)tongue(g,P,W*(.012+.03*h(k*5)),'#05060e')}g.restore()}
 dust(g,v,o)}
// the shock runs out along the ground: flat tapered streaks that thin and vanish
function dust(g,v,{W,H}){if(v>.75)return;const e=1-exp(-v*5);for(const sd of[-1,1])for(let i=0;i<9;i++){const y=H*(.70+.17*h(i*5+sd)),d=W*(.16+.55*e*(.6+.6*h(i*3+sd))),L=W*(.10+.34*h(i*7+sd))*(1-v/.75),P=[];for(let q=0;q<=8;q++)P.push([W/2+sd*(d+L*q/8),y+(y-H*.70)*.30*q/8-W*.012*sin(PI*q/8)]);tongue(g,P,W*(.010+.020*h(i*9+sd))*(1-v/.75),i%3?'#7a3a46':'#c9643a')}}
function scene(g,t,{W,H,A},push,camX,camY,rot){B??=place(W,H);const D=A.d3,w=W*1.02,img=D.open[0].img,ih=w*img.height/img.width,x=W/2,fy=H*.70;
 const st=ss(2.0,2.5,t)*(1-ss(2.52,2.6,t)),op=cl((t-2.75)/.3),e=1-(1-op)**3,after=max(0,t-3.05),deg=62*e-9*(t>3.05?exp(-after*7)*sin(after*17):0),i=D.deg.reduce((b,d,k)=>Math.abs(d-deg)<Math.abs(D.deg[b]-deg)?k:b,0),heat=.55+.25*sin(t*2.1)+.6*st-.62*ss(2.52,2.66,t)*(1-ss(2.74,2.76,t))+.9*ss(2.75,2.95,t)*(1-.45*ss(3.3,4.6,t));
 const jolt=st*(1.5+2.5*st),jx=jolt*sin(t*61),sq=1-.035*st+.05*(t>2.75?exp(-(t-2.75)*8)*cos((t-2.75)*22):0);
 g.save();g.translate(W/2+camX,H*.58+camY);g.rotate(rot);g.scale(push,push);g.translate(-W/2,-H*.58);g.drawImage(B,-6*sin(t*.3)-W*.06,-H*.05,W*1.12,H*1.1);
 // light on the ground and behind
 const gl=g.createRadialGradient(x,fy-ih*.35,10,x,fy-ih*.35,W*.75);gl.addColorStop(0,`rgba(255,110,30,${.34*heat})`);gl.addColorStop(.5,`rgba(220,60,20,${.13*heat})`);gl.addColorStop(1,'rgba(200,40,10,0)');g.fillStyle=gl;g.fillRect(-20,0,W+40,H);
 g.fillStyle='rgba(6,5,14,.75)';g.beginPath();g.ellipse(x+4,fy-ih*.115,w*.46,ih*.075,-.06,0,7);g.fill();
 // fire: one body made of rooted tongues that overlap, in three flat layers; every tongue bends on the same rising current
 const fire=(cx,by,half,tall,n,seed,cols,tilt=0)=>{cols.forEach(([c,k,ws],L)=>{for(let j=0;j<n;j++){const u=n>1?j/(n-1)*2-1:0,mid=1-.62*u*u,f=.72+.20*sin(t*(3.1+h(j+seed))+j*2.3+seed)+.12*sin(t*7.3+j*4.1),len=tall*k*mid*f,x0=cx+u*half*(1-.10*L),y0=by+tilt*u+4*L,P=[];for(let q=0;q<=16;q++){const v=q/16,hh=v*len;P.push([x0-u*half*.34*v*v+(sin(hh*.022-t*5.2+j*1.3+seed)*.5+sin(hh*.011-t*3.1+seed)*.8)*tall*.075*v*(1+v),y0-hh])}root(g,P,half/n*ws*(1.25-.25*Math.abs(u)),c)}});
  // small licks that break off the tips and die quickly
  for(let k=0;k<4;k++){const ph=(t*.9+k/4+h(seed+k))%1,u=h(k+seed+floor(t*.9+k/4+h(seed+k)))*1.2-.6,y=by-tall*(.62+.5*ph),P=[],z=tall*.17*(1-ph);for(let q=0;q<=8;q++)P.push([cx+u*half*(.8-.3*ph)+sin(q*.5-t*5+k)*z*.22*(q/8),y-q/8*z]);if(ph>.05)tongue(g,P,z*.36,cols[0][0])}};
 const lick=ss(0,.6,t)*(.75+.8*st)*(1-ss(2.52,2.64,t));if(lick>.02)[[-.30,.47,.8,0],[-.13,.535,.55,1],[-.02,.53,1.15,2],[.13,.545,.7,3],[.21,.55,1,4],[.36,.50,.6,5]].forEach(([u,yy,z,k])=>{const life=(t*(.75+.2*h(k))+h(k*3))%1,z2=z*lick*(.55+.6*sin(PI*life));[['#8f1f14',1.25,1.35],['#e2500f',1,1],['#ffa02e',.62,.62]].forEach(([c,a,b])=>{const L=ih*.20*z2*a,P=[];for(let q=0;q<=14;q++){const v=q/14;P.push([x+u*w+L*.38*v*v+sin(v*4.4-t*7+k*2)*L*.13*v,fy-ih*(yy-.06)-v*L])}root(g,P,w*.021*b*(.6+.5*z),c)});if(life>.62){const e=(life-.62)/.38,L=ih*.055*z*(1-e),P=[];for(let q=0;q<=7;q++)P.push([x+u*w+ih*.07*z+sin(q*.6-t*6+k)*2,fy-ih*(yy+.17*z2+.10*e)-q/7*L]);tongue(g,P,L*.5,'#e2500f')}});
 const o={x:x+jx,y:fy,w,p:[.5,D.foot],sx:1/sq,sy:sq},pic=D.open[i];put(g,pic.img,o);
 // lava: one bright wave after another runs from the lock outward through the cracks
 F??=mk(pic.glow.width,pic.glow.height);const f=F.getContext('2d'),fw=F.width,fh=F.height;f.globalCompositeOperation='source-over';f.clearRect(0,0,fw,fh);f.drawImage(pic.glow,0,0,fw,fh);f.globalCompositeOperation='source-in';const cx=D.gem[0]*fw,cy=D.gem[1]*fh,q=(t*.55)%1,r=f.createRadialGradient(cx,cy,0,cx,cy,fw*.62);for(let k=0;k<=12;k++){const d=k/12,v=(.5+.5*cos((d*1.6-q)*2*PI))**3;r.addColorStop(d,`rgba(255,${200+55*v|0},${90+140*v|0},${cl(.10+.9*v*heat)})`)}f.fillStyle=r;f.fillRect(0,0,fw,fh);
 g.save();g.globalCompositeOperation='lighter';put(g,F,o);g.restore();
 // light and fire pouring out once it is open, in front of the lid but behind the front wall
 const out=t<2.78?0:(1-exp(-(t-2.78)*9))*(1+.55*exp(-(t-2.78)*3.2));if(out>0){fire(x+w*.03,fy-ih*.365,w*.29,ih*.66*out,8,11,[['#8f1f14',1.18,1.75],['#e2500f',1,1.4],['#ff9a22',.74,1.05],['#ffe08a',.42,.7]],-ih*.015);
  g.save();g.beginPath();const X=a=>x+(a-.5)*w,Y=b=>fy+(b-D.foot)*ih;g.moveTo(X(0),Y(.575));g.lineTo(X(.19),Y(.633));g.lineTo(X(.545),Y(.585));g.lineTo(X(.555),Y(.525));g.lineTo(X(.655),Y(.525));g.lineTo(X(.665),Y(.57));g.lineTo(X(1),Y(.55));g.lineTo(X(1),Y(1));g.lineTo(X(0),Y(1));g.clip();put(g,D.box.img,o);g.globalCompositeOperation='lighter';put(g,F,{...o,a:.8});g.restore()}
 // embers drift with the same current
 for(let k=0;k<60;k++){const ph=(t*(.12+.16*h(k))+h(k*9))%1,ex=W*h(k*2.7)+22*sin(ph*7+k),ey=fy-H*.62*ph+10,a=sin(PI*ph)*(.4+.6*heat),z=1+2.2*h(k*4);g.globalAlpha=cl(a);g.fillStyle=k%3?'#ff8a2a':'#ffd27a';g.beginPath();g.ellipse(ex,ey,z*.55,z*1.5,sin(t*2+k)*.6,0,7);g.fill()}g.globalAlpha=1;g.restore()}
