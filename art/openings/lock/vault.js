// The vault: a drowned stone hall, painted once into layers and then only moved, lit and rippled.
// place(g,t,cam,o) paints everything behind the chest, front(g,t,cam,o) the dark stone close to the lens.
// To use a painted picture instead, return it from layer('back') and layer('floor').
const{sin,cos,PI,floor,min,max,abs,hypot}=Math,TAU=PI*2,hash=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)},mix=(a,b,f)=>a+(b-a)*f,cl=x=>x<0?0:x>1?1:x;
const LW=720,LH=1260,HX=360,HY=620; // layer size, and the vanishing point inside it
const tone=(v,a=1)=>`rgba(${Math.round(mix(5,158,v**1.15))},${Math.round(mix(8,186,v**1.06))},${Math.round(mix(17,206,v))},${a})`;
const L={};const page=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// one bay of the hall seen square on: half width, spring of the arch, floor
const bay=s=>({w:172*s,top:HY-150*s,foot:HY+212*s,r:172*s});
const opening=(g,s)=>{const b=bay(s);g.moveTo(HX-b.w,b.foot);g.lineTo(HX-b.w,b.top);g.arc(HX,b.top,b.r,PI,TAU);g.lineTo(HX+b.w,b.foot);g.closePath()};
const stroke=(g,x,y,X,Y,w,c)=>{const dx=X-x,dy=Y-y,d=hypot(dx,dy)||1,nx=-dy/d*w,ny=dx/d*w,k=.35+.3*hash(x+y);g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*k+nx,y+dy*k+ny,X,Y);g.quadraticCurveTo(x+dx*k-nx,y+dy*k-ny,x,y);g.fill()};
const wall=(g,s,lit,q)=>{const b=bay(s),fog=lit;g.save();g.beginPath();g.rect(-10,-10,LW+20,b.foot+10);opening(g,s);g.clip('evenodd');
 const d=g.createLinearGradient(0,b.top-b.r-200*s,0,b.foot);d.addColorStop(0,tone(fog*.16));d.addColorStop(.5,tone(fog*.7));d.addColorStop(1,tone(fog*.42));g.fillStyle=d;g.fillRect(0,0,LW,b.foot);
 // courses of stone: every block its own tone, chipped edges, a lit upper lip
 const ch=25*s;let bw=0;for(let y=b.foot-ch,r=0;y>-ch;y-=ch,r++)for(let x=HX-(8.5+hash(r*3.3+q))*58*s,k=0;x<LW+60&&k<26;x+=bw,k++){bw=(34+48*hash(r*7.7+k*1.3+q))*s;const h=hash(r*17.3+k*3.1+q),near=Math.exp(-abs(abs(x+29*s-HX)-b.w)/(70*s));g.fillStyle=tone(cl(fog*(.35+.5*h+near*.5)),.42);g.fillRect(x+.6,y+.6,bw-1.2,ch-1.2);stroke(g,x+2,y+1.2,x+bw-2,y+1+h,.5+.5*s,tone(cl(fog*1.7),.5*h));stroke(g,x+1,y+ch,x+bw,y+ch-.5,.5+.8*s,tone(0,.42*(.4+h)));stroke(g,x+h,y,x-h,y+ch,.6+.6*s,tone(0,.38*(.3+h)));
  for(let i=0;i<4;i++){const X=x+hash(h*91+i)*bw,Y=y+hash(h*37+i*3)*ch;stroke(g,X,Y,X+(hash(i+h*7)-.3)*20*s,Y+(hash(i*5+h)-.4)*7*s,.3+.6*s,tone(cl(fog*(i%2?1.45:.25)),.4))}}
 // wedge stones round the arch
 for(let k=0;k<21;k++){const a=PI+k/21*PI,e=PI/21,h=hash(k*5.7+q),R=b.r,O=b.r+(36+5*(k%2))*s;g.fillStyle=tone(cl(fog*(.75+.6*h)));g.beginPath();g.arc(HX,b.top,O,a+.008,a+e-.008);g.arc(HX,b.top,R,a+e-.008,a+.008,true);g.closePath();g.fill();stroke(g,HX+cos(a)*R,b.top+sin(a)*R,HX+cos(a)*O,b.top+sin(a)*O,1.1*s,tone(0,.8));
  for(let i=0;i<5;i++){const z=a+e*hash(h*51+i),r0=mix(R,O,hash(h*13+i)),z1=z+(hash(i*3+h)-.5)*.1;stroke(g,HX+cos(z)*r0,b.top+sin(z)*r0,HX+cos(z1)*(r0+7*s),b.top+sin(z1)*(r0+7*s),.8*s,tone(cl(fog*(i%2?1.8:.3)),.5))}}
 // capital and base of each pier
 for(const m of[-1,1])for(const[y,h,o]of[[b.top,13*s,9*s],[b.foot-15*s,15*s,8*s]]){g.fillStyle=tone(cl(fog*1.15));g.fillRect(HX+m*b.w-(m>0?o:62*s),y,62*s+o,h);stroke(g,HX+m*(b.w-o),y+1,HX+m*(b.w+62*s),y+1,1.2*s,tone(cl(fog*2.2),.8));stroke(g,HX+m*(b.w-o),y+h,HX+m*(b.w+62*s),y+h,2*s,tone(0,.8))}
 // broad washes: soot, damp, old lime
 for(let k=0;k<70;k++){const x=HX+(hash(k*4.3+q)-.5)*2*(b.w+230*s),y=hash(k*2.9+q)*b.foot,l=(30+90*hash(k*6.1))*s,v=hash(k*8.7);for(let i=0;i<4;i++)stroke(g,x-l*(.6+.4*hash(k+i)),y+i*7*s,x+l*hash(k*2+i),y+i*7*s+(hash(k+i*3)-.5)*26*s,(9+13*v)*s,tone(v<.62?0:cl(fog*1.6),.075))}
 // damp running down from the joints
 for(let k=0;k<34;k++){const x=HX+(hash(k*3.3+q)-.5)*2*(b.w+190*s),y=hash(k*7.1+q)*b.foot*.8;stroke(g,x,y,x+(hash(k)-.5)*5*s,y+(40+130*hash(k*2.7))*s,(1+3*hash(k*4))*s,tone(k%3?0:cl(fog*1.5),.22))}
 g.restore();
 // the lit thickness of the arch, on the side the light reaches
 g.save();g.lineJoin='round';for(const[o,w,a]of[[0,5*s,.55],[2.5*s,1.4*s,.9]]){g.strokeStyle=tone(cl(fog*2),a);g.lineWidth=w;g.beginPath();g.moveTo(HX+b.w-o,b.foot);g.lineTo(HX+b.w-o,b.top);g.arc(HX,b.top,b.r-o,0,-PI*.72,true);g.stroke()}g.strokeStyle=tone(0,.75);g.lineWidth=6*s;g.beginPath();g.moveTo(HX-b.w,b.foot);g.lineTo(HX-b.w,b.top);g.arc(HX,b.top,b.r,PI,PI*1.3);g.stroke();g.restore()};
const haze=(g,x,y,r,v,a)=>{const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,tone(v,a));d.addColorStop(.5,tone(v,a*.4));d.addColorStop(1,tone(v,0));g.fillStyle=d;g.fillRect(0,0,LW,LH)};
const ground=g=>{const d=g.createLinearGradient(0,HY,0,LH);d.addColorStop(0,tone(.42));d.addColorStop(.2,tone(.2));d.addColorStop(.6,tone(.1));d.addColorStop(1,tone(.04));g.fillStyle=d;g.fillRect(0,HY+20,LW,LH);
 const Z=[];for(let z=.16;z<4;z*=1.19)Z.push(z);const X=(u,z)=>HX+u*96*z*1.15,Y=z=>HY+212*z;
 for(let r=0;r<Z.length-1;r++)for(let u=-12;u<12;u++){const z=Z[r],y=Z[r+1],o=(r%2)*.5,a=X(u+o,z),b=X(u+1+o,z);if(b<-90||a>LW+90)continue;const A=X(u+o,y),B=X(u+1+o,y),h=hash(r*13.1+u*5.3),v=cl(mix(.36,.1,cl(z/1.7))*(.6+.75*h)+.12*Math.exp(-(((u+o)/2.4)**2)));g.fillStyle=tone(v,.85);g.beginPath();g.moveTo(a,Y(z));g.lineTo(b,Y(z));g.lineTo(B,Y(y));g.lineTo(A,Y(y));g.fill();
  stroke(g,a,Y(z),b,Y(z)+h,.5+z*.9,tone(0,.75));stroke(g,a,Y(z),A,Y(y),.5+z*.9,tone(0,.7));stroke(g,a+3*z,Y(z)+1.6*z,b-6*z,Y(z)+1.4*z,.3+.5*z,tone(cl(v*2.4),.55*h));
  // water lying on the slabs
  for(let i=0;i<4;i++){const f=hash(h*77+i*3),k=hash(h*31+i),yy=mix(Y(z),Y(y),k),xx=mix(a,b,f),l=(8+44*hash(h*19+i))*z;stroke(g,xx-l,yy,xx+l,yy+.5,(.5+1.2*hash(i+h*5))*z,tone(cl(v*(i%2?2.1:.3)),.34))}}};
const PAINT={
 back(){const c=page(LW,LH),g=c.getContext('2d');g.fillStyle=tone(.5);g.fillRect(0,0,LW,LH);haze(g,HX,HY+30,200,.9,.7);ground(g);haze(g,HX,HY+34,90,.95,.85);[.2,.3,.44,.66].forEach((s,i)=>{wall(g,s,[.6,.44,.31,.2][i],i*40+3);haze(g,HX,HY+20,[150,210,300,380][i],.75,[.4,.3,.2,.12][i])});
  // the hall repeated in the wet floor
  g.save();g.globalAlpha=.34;g.beginPath();g.rect(0,HY+142,LW,LH);g.clip();g.translate(0,2*(HY+141));g.scale(1,-1);g.drawImage(c,0,0);g.restore();
  // the far light lying along the water, and the dark closing in at the edges
  for(let k=0;k<190;k++){const f=hash(k*1.9)**1.3,y=HY+60+f*420,l=(5+34*hash(k*4.7))*(.4+f*1.5),x=HX+(hash(k*3.1)-.5)*(50+190*f);stroke(g,x-l,y,x+l,y+.6,.4+1.9*f*hash(k*7),tone(.9,.34*(1-f)+.05))}
  const d=g.createRadialGradient(HX,HY+40,130,HX,HY+40,560);d.addColorStop(0,'rgba(2,4,10,0)');d.addColorStop(.55,'rgba(2,4,10,.42)');d.addColorStop(1,'rgba(2,4,10,.82)');g.fillStyle=d;g.fillRect(0,0,LW,LH);return c},
 floor(){const c=page(LW,LH),g=c.getContext('2d');ground(g);
  for(let k=0;k<17;k++){const z=.75+1.9*hash(k*2.7),y=HY+212*z,x=HX+(hash(k*5.9)-.5)*520*z,l=(40+90*hash(k*3.7))*z;for(let i=0;i<9;i++){const o=(i-4)*2.6*z,w=l*Math.sqrt(1-(o/(13*z))**2);stroke(g,x-w*(.7+.3*hash(k+i)),y+o,x+w*(.7+.3*hash(k*3+i)),y+o,2.3*z,tone(.3+.16*hash(i+k),.16))}stroke(g,x-l*.8,y-11*z,x+l*.7,y-11*z,.8*z,tone(.9,.22))}
  const e=g.createLinearGradient(0,HY+200,0,HY+480);e.addColorStop(0,'rgba(2,4,10,0)');e.addColorStop(1,'rgba(2,4,10,.6)');g.fillStyle=e;g.fillRect(0,HY+200,LW,LH);g.globalCompositeOperation='destination-in';const d=g.createLinearGradient(0,HY+128,0,HY+215);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(0,0,0,.93)');g.fillStyle=d;g.fillRect(0,0,LW,LH);g.globalCompositeOperation='source-over';return c},
 pier(){const c=page(LW,LH),g=c.getContext('2d');wall(g,1.2,.09,211);return c}};
export const layer=k=>L[k]??=PAINT[k]();
// out of focus: the same picture made tiny and stretched back
const soft=k=>L[k+'~']??=(()=>{const c=page(45,79),m=page(180,315);m.getContext('2d').drawImage(layer(k),0,0,180,315);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m,0,0,45,79);const s=page(360,630),z=s.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(c,0,0,360,630);return s})();
export const ready=()=>{for(const k of['back','floor','pier'])layer(k),soft(k)};
// cam: x,y where the vanishing point sits on screen, z zoom (1 = the wide shot), blur 0..1
const lay=(g,k,cam,p,a=1)=>{const z=1+(cam.z-1)*p,x=mix(cam.W/2,cam.x,p*1.2),y=cam.hy+(cam.y-cam.hy)*p,b=cl(cam.blur*1.6);const at=im=>g.drawImage(im,x-HX*z,y-HY*z,LW*z,LH*z);g.globalAlpha=a;if(b<1)at(layer(k));if(b>0){g.globalAlpha=a*b;at(soft(k))}g.globalAlpha=1};
const shaft=(g,t,cam,c,a)=>{const{W,H}=cam;g.save();g.globalCompositeOperation='lighter';const z=1+(cam.z-1)*.35,ox=mix(W/2,cam.x,.6)-W/2,oy=(cam.y-cam.hy)*.6;g.translate(W/2+ox,cam.hy+oy);g.scale(z,z);const d=g.createLinearGradient(-60,-330,20,330);d.addColorStop(0,`rgba(170,205,230,${.3*a})`);d.addColorStop(.6,`rgba(130,175,210,${.13*a})`);d.addColorStop(1,'rgba(110,160,200,0)');g.fillStyle=d;for(let k=0;k<16;k++){const s=sin(t*.45+k*2.1),x0=-190+k*7,x1=-75+k*15+s*8,w=16+30*hash(k*3.1);g.globalAlpha=.13+.1*sin(t*.7+k*1.7);g.beginPath();g.moveTo(x0-60,-700);g.lineTo(x0-60+w*.6,-700);g.lineTo(x1+w*2,330);g.lineTo(x1-w,330);g.fill()}
 // dust turning over in it
 g.fillStyle='#cfe4f2';for(let k=0;k<46;k++){const f=((hash(k*2.3)+t*(.012+.02*hash(k)))%1),y=-300+600*f,x=-95+(hash(k*5.7)-.35)*(60+190*f)+sin(t*.8+k)*9,r=.4+1.1*hash(k*3.3)**2;g.globalAlpha=a*(.15+.6*(.5+.5*sin(t*1.6+k*2.7))**2);g.beginPath();g.ellipse(x,y,r,r*(.6+.4*sin(t*2+k)),k,0,TAU);g.fill()}g.restore()};
export function place(g,t,cam,{light=[]}={}){const{W,H}=cam;g.save();g.fillStyle=tone(.05);g.fillRect(0,0,W,H);lay(g,'back',cam,.42);lay(g,'floor',cam,1);shaft(g,t,cam,null,cam.shaft??1);
 // what the energy lights up: the stone itself answers, not a fog in front of it
 for(const[x,y,r,c,a,m]of light){if(a<.01)continue;const d=g.createRadialGradient(x,y,0,x,y,r);const h=v=>c+Math.round(cl(v)*255).toString(16).padStart(2,'0');d.addColorStop(0,h(a));d.addColorStop(.4,h(a*.4));d.addColorStop(1,h(0));g.globalCompositeOperation=m||'color-dodge';g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)}g.restore()}
export function front(g,t,cam,a=1){if(a<.01)return;g.save();lay(g,'pier',{...cam,blur:max(cam.blur,.75)},1.5,a);g.restore()}
