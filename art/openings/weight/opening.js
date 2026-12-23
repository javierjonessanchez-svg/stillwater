// THE WEIGHT: it falls out of the sky, the ground breaks under it, time drags, then the box cannot hold what is inside
import{put,INK,PALE}from'../assets.js';
import{place,up,wall,DUSK,warm as paint}from'./place.js';
export const duration=5,chest='volcanic';
export const beats={sky:0,punch:.03,fall:.95,away:1.4,freeze:1.7,hit:1.78,reverse:1.88,wide:2,hold:2.14,crack:3,halt:3.2,branch:3.3,breath:3.5,burst:3.56,crop:3.65,item:3.76,still:4.55};
// paints the valley ahead of time (about a third of a second on a computer), so the first frame does not have to
export const warm=o=>{o={...o,A:dress(o.A)};paint(o);inkOf(o.A);outline(o.A,INK);outline(o.A,PALE)};

/* ---------- small tools ---------- */
const{sin,cos,PI,floor,min,max,abs,exp,hypot,sqrt}=Math,TAU=PI*2;
const h=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)},cl=x=>x<0?0:x>1?1:x,mix=(a,b,k)=>a+(b-a)*k;
const ease=x=>1-(1-cl(x))**3,into=x=>cl(x)**3,smooth=x=>(x=cl(x),x*x*(3-2*x)),fr=x=>x-floor(x);
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const tint=(a,b,k)=>{const p=rgb(a),q=rgb(b);return'#'+p.map((v,i)=>Math.round(mix(v,q[i],k)).toString(16).padStart(2,'0')).join('')};
const fade=(c,a)=>`rgba(${rgb(c)},${a})`;
// a soft light, no filter needed
const kept={},page=(w,q)=>typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,q):Object.assign(document.createElement('canvas'),{width:w,height:q});
const glow=(g,x,y,rx,ry,c,a)=>{if(a<=.004)return;const S=kept['glow'+c]??=(()=>{const o=page(128,128),q=o.getContext('2d'),d=q.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=16;i++){const f=i/16;d.addColorStop(f,fade(c,(1-f)**2.1))}q.fillStyle=d;q.fillRect(0,0,128,128);return o})(),o=g.globalAlpha;g.globalAlpha=o*min(1,a);g.drawImage(S,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=o};
// adds one torn dab to the path: it lies on the line at(f) between a and b, uneven on both sides
const dab=(g,at,a,b,w,q,n=6)=>{const P=[];for(let i=0;i<=n;i++)P.push(at(mix(a,b,i/n)));const side=(i,s)=>{const p=P[max(0,i-1)],e=P[min(n,i+1)],dx=e[0]-p[0],dy=e[1]-p[1],m=hypot(dx,dy)||1,k=w*sin((i/n)**.8*PI)*(.45+.9*h(q+i*3.7+s*17))*s;return[P[i][0]-dy/m*k,P[i][1]+dx/m*k]};g.moveTo(...P[0]);for(let i=1;i<n;i++)g.lineTo(...side(i,1));g.lineTo(...P[n]);for(let i=n-1;i>0;i--)g.lineTo(...side(i,-1));g.closePath()};
const fillWith=(g,c,a,f)=>{if(a<=.004)return;const o=g.globalAlpha;g.globalAlpha=o*min(1,a);g.fillStyle=c;g.beginPath();f();g.fill();g.globalAlpha=o};
// one curling thread, smooth on both sides, thick near its root
const lick=(g,at,a,b,w,q)=>{const n=7,P=[];for(let i=0;i<=n;i++)P.push(at(mix(a,b,i/n)));const V=[P[0]],B=[];for(let i=1;i<n;i++){const dx=P[i+1][0]-P[i-1][0],dy=P[i+1][1]-P[i-1][1],m=hypot(dx,dy)||1,k=w*sin((i/n)**.75*PI)*(.8+.4*h(q+i*3.7));V.push([P[i][0]-dy/m*k,P[i][1]+dx/m*k]);B.push([P[i][0]+dy/m*k,P[i][1]-dx/m*k])}V.push(P[n],...B.reverse());g.moveTo(...V[0]);for(let i=1;i<V.length;i++){const e=V[(i+1)%V.length];i===n||i===V.length-1?g.lineTo(...V[i]):g.quadraticCurveTo(V[i][0],V[i][1],(V[i][0]+e[0])/2,(V[i][1]+e[1])/2)}g.closePath()};
// flames made of bundles of threads that race along their own curling lines. from(k) gives [x,y,angle,length,width]
const flames=(g,t,{n,from,A,seed:q=1,speed:v=1.6,curl=.16,a=1,core=.55,pulls=2,deep=0})=>{const boil=0,L=[];
 for(let k=0;k<n;k++){const[x,y,an,l,w]=from(k),c=cos(an),s=sin(an),ph=h(k*2.3+q)*TAU,cu=curl*(.5+h(k*5.9+q));const at=m=>f=>{const o=sin(f*5.2-t*8+ph)*l*cu*f+sin(f*11-t*13+ph+m)*l*cu*.3*f+m*w*(.35+1.1*f);return[x+c*l*f-s*o,y+s*l*f+c*o]};
  for(let j=0;j<pulls;j++){const u=fr(t*v*(.7+.6*h(k+q))+h(k*3.1+j*7.7+q)+j/pulls)*1.35-.2,len=.22+.4*h(k*1.7+j+q),b=min(1.05,u+len);u<.96&&b>max(0,u)+.03&&L.push([at,max(0,u),b,w*(1.15-.8*max(0,u))*min(1,(.96-u)*4),k*7+j*3+boil,k])}}
 g.save();const tone=(c,o,m,w,f0,f1,keep)=>fillWith(g,c,o*a,()=>L.forEach(d=>{const e=(h(d[5]*3.3+m*7)-.5)*.3;h(d[5]*9.1+q+m)<keep&&lick(g,d[0](m),max(0,mix(d[1],d[2],f0+e*(f0>0))),mix(d[1],d[2],f1),d[3]*w,d[4]+m*5)}));
 const z=1-deep*.45;tone(A.chest.deep,.42,0,1.7,0,1.12,1);tone(tint(A.chest.main,A.chest.deep,deep*.75),.55,.15,.85,0,1,1);tone(A.chest.main,.95,-.75,.26*z,.15,1.05,.85*z);tone(A.chest.main,.95,.85,.24*z,.2,1.1,.85*z);tone(tint(A.chest.main,'#ffffff',.45),.9,.35,.2*z,.1,.8,.7*z);tone(tint(A.chest.main,'#ffffff',.85),1,-.1,.2*z,0,.6,core*(1-deep*.25));g.restore()};
const sparks=(g,t,{n,at,A,seed:q=1,a=1,w=1.3})=>{for(const[c,f,m]of[[A.chest.main,1,1],[tint(A.chest.main,'#ffffff',.75),.5,.5]])fillWith(g,c,a,()=>{for(let k=0;k<n*f;k++){const p=at(k,0),e=at(k,.035);if(p&&e){const dx=e[0]-p[0],dy=e[1]-p[1],l=hypot(dx,dy)||1;if(l>70)continue;const z=w*m*(.5+1.4*h(k*3.3+q))*(p[2]??1);g.moveTo(p[0],p[1]);g.lineTo(p[0]+dx*.5-dy/l*z,p[1]+dy*.5+dx/l*z);g.lineTo(p[0]+dx+dx/l*2,p[1]+dy+dy/l*2);g.lineTo(p[0]+dx*.5+dy/l*z,p[1]+dy*.5-dx/l*z)}}})};


/* ---------- the chest ---------- */
const spot=(img,o,[a,b])=>{const X=(a-o.p[0])*o.w*(o.sx||1),Y=(b-o.p[1])*o.w*img.height/img.width*(o.sy||1),c=cos(o.r||0),s=sin(o.r||0);return[o.x+X*c-Y*s,o.y+X*s+Y*c]};
// Puts the drawn chest (A.d3) where the older pictures were, with its own points. mid: middle, lead: the corner that strikes, ring: outline. low: the same from the ground
const dress=A=>kept['dress'+A.name]??=(()=>{const d=A.d3;if(d)return{...A,im:{...A.im,closed:d.open[0].img,glow:d.open[0].glow,closedInk:d.open[0].ink},chest:{...A.chest,gem:d.gem,lid:d.lidLine,foot:d.foot},mid:[.5,.63],lead:[.27,.89],size:.91,ring:[[.055,.5],[.13,.385],[.45,.37],[.8,.37],[.94,.46],[.92,.8],[.27,.89],[.09,.74]],low:{ink:d.low.shut.ink,lead:[.224,.748],size:.74},parts:{lid:d.lid,box:d.box}};
 const L=A.chest.lid,a=L[0],b=L[L.length-1],f=A.chest.foot;return{...A,mid:[.5,.5],lead:[.1,f-.14],size:1,ring:[[a[0],a[1]-.08],[.27,.12],[.6,.07],[b[0]-.04,b[1]-.12],[b[0]-.02,.7],[.68,f-.03],[.08,f-.16]],low:{ink:0,lead:[.1,f-.14],size:1},parts:0}})();
const edge=A=>A.ring;
const along=(E,u)=>{const n=E.length,i=floor(fr(u)*n),f=fr(u)*n-i,a=E[i],b=E[(i+1)%n];return[mix(a[0],b[0],f),mix(a[1],b[1],f)]};
// the picture lit from inside: its own bright parts added again, with a band of heat travelling through
const hotChest=(g,t,A,o,heat)=>{put(g,A.im.closed,o);const G=A.im.glow;g.save();g.globalCompositeOperation='lighter';put(g,A.im.closed,{...o,a:.05+.12*heat});if(G){put(g,G,{...o,a:min(1,.35+heat*(.5+.15*sin(t*6)))});
 const u=fr(t*.7)*1.9-.45,H=o.w*1.2;for(const d of[.22,.13,.06]){g.save();g.translate(o.x,o.y);g.rotate((o.r||0)+.6);g.beginPath();g.rect((u-.5-d)*o.w,-H,d*2*o.w,H*2);g.clip();g.rotate(-(o.r||0)-.6);g.translate(-o.x,-o.y);put(g,G,{...o,a:.3+.4*heat});g.restore()}}g.restore()};
// ink pictures kept once: a three-tone version for chests that have none, and flat shapes for a clean outline
const inkOf=A=>A.im.closedInk||(kept[A.name]??=(()=>{const i=A.im.closed,c=page(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height),p=d.data,T=[INK,A.chest.main,PALE].map(rgb);for(let k=0;k<p.length;k+=4){const l=p[k]*.3+p[k+1]*.59+p[k+2]*.11,c=T[l<74?0:l<138?1:2];p[k]=c[0];p[k+1]=c[1];p[k+2]=c[2]}g.putImageData(d,0,0);return c})());
const outline=(A,c)=>kept[A.name+c]??=(()=>{const i=A.im.closed,o=page(i.width,i.height),g=o.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,i.width,i.height);return o})();
// the ink picture with its rim, put together once for each drawing. list: [colour, thickness at the size it is shown, only on the side the force came from]
const rimmed=(g,A,o,key,list)=>{const i=A.im.closed,P=40,R=kept[A.name+key]??=(()=>{const c=page(i.width+P*2,i.height+P*2),q=c.getContext('2d'),z=i.width/o.w;for(const[col,d,rim]of list){const S=outline(A,col);for(let k=0;k<14;k++){const f=rim?-1.02-o.r+(k/13-.5)*2.5:k/14*TAU;q.drawImage(S,P+cos(f)*d*z*(1+.35*sin(k*2.1)),P+sin(f)*d*z*(1+.35*sin(k*1.7)))}}q.drawImage(inkOf(A),P,P,i.width,i.height);return c})(),h0=i.height;put(g,R,{...o,w:o.w*(i.width+P*2)/i.width,p:[(o.p[0]*i.width+P)/(i.width+P*2),(o.p[1]*h0+P)/(h0+P*2)]})};
const chestFire=(g,t,A,o,{n=46,dir=-PI/2,spread=.5,len=.5,w=.03,seed=3,a=1,speed=1.5,from=0,to=1,core,deep=0})=>flames(g,t,{A,n,seed,a,speed,core,deep,from:k=>{const e=along(edge(A),mix(from,to,(k+h(k+seed))/n)),p=spot(A.im.closed,o,[mix(e[0],A.mid[0],.12),mix(e[1],A.mid[1],.12)]);return[p[0],p[1],dir+(h(k*4.7+seed)-.5)*spread,o.w*len*(.4+.9*h(k*2.9+seed)),o.w*w*(.4+h(k*6.1+seed))]}});
/* ---------- stone, dust, ground ---------- */
const rock=(g,x,y,r,rot,q,{lit,mid,dark,from=PI/2,a=1})=>{const m=8+floor(h(q)*4),V=[],fl=.5+.4*h(q*3.1),big=r>7;for(let i=0;i<m;i++){const f=(i+(h(q+i*3.3)-.5)*.85)/m*TAU,R=r*(.66+.5*h(q*2+i*7.1)),X=cos(f)*R,Y=sin(f)*R*fl;V.push([x+X*cos(rot)-Y*sin(rot),y+X*sin(rot)+Y*cos(rot)])}
 const c=[x+(h(q+1)-.5)*r*.5,y+(h(q+2)-.5)*r*.4],poly=(P,s,o)=>{g.globalAlpha=o;g.fillStyle=s;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fill()};poly(V,dark,a);
 const E=V.map((p,i)=>{const e=V[(i+1)%m];return[p,e,cos(Math.atan2((p[1]+e[1])/2-y,(p[0]+e[0])/2-x)-from)]});for(const[p,e,k]of E)if(k<.1)poly([p,e,c],mid,a*(.35+.6*h(p[0]*.01+q)));
 if(!big){for(const[p,e,k]of E)if(k>.6)poly([p,e,[mix(e[0],c[0],.5),mix(e[1],c[1],.5)]],lit,a);return void(g.globalAlpha=1)}
 // one broken ridge splits it into a face that takes the light and a face that does not; the scratches all run one way
 const nl=E.map((e,i)=>[e[2],i]).sort((a,b)=>b[0]-a[0])[0][1],i0=(nl+m-2)%m,A=[];for(let i=0;i<=4;i++)A.push(V[(i0+i)%m]);const p0=A[0],p1=A[4],nr=6,ridge=[];for(let i=1;i<nr;i++){const f=i/nr;ridge.push([mix(mix(p1[0],p0[0],f),c[0],sin(f*PI)*.55)+(h(q+i*7)-.5)*r*.2,mix(mix(p1[1],p0[1],f),c[1],sin(f*PI)*.55)+(h(q+i*9)-.5)*r*.2])}
 const face=[...A,...ridge],mm=face.reduce((s,p)=>[s[0]+p[0]/face.length,s[1]+p[1]/face.length],[0,0]);poly(face,mid,a);poly(face,lit,a*.34);
 fillWith(g,INK,a,()=>{for(const i of[1,3]){const b=ridge[i],e=V[(i0+5+i)%m];dab(g,f=>[mix(b[0],e[0],f*.7),mix(b[1],e[1],f*.7)],0,1,r*.035,i,3)}});
 g.strokeStyle=lit;g.lineWidth=max(.6,r*.022);g.globalAlpha=a*.9;g.beginPath();A.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.stroke();g.globalAlpha=1};
// cracks running out from the hit over ground seen at a slant
const cracks=(g,{x,y,R,r0=.12,sy=.32,n=21,grow=1,w=5,seed:q=1})=>{const line=(P,w,z=0)=>{const m=P.length-1,o=(i,s)=>{const a=P[max(0,i-1)],b=P[min(m,i+1)],dx=b[0]-a[0],dy=(b[1]-a[1])*sy,d=hypot(dx,dy)||1,k=s*w*(z?sin(i/m*PI):(1-i/m))*(.45+.9*h(i*3.1+P[0][0]+s));return[x+P[i][0]-dy/d*k,y+P[i][1]*sy+dx/d*k*.7]};g.moveTo(...o(0,1));for(let i=1;i<=m;i++)g.lineTo(...o(i,1));for(let i=m;i>=0;i--)g.lineTo(...o(i,-1));g.closePath()};
 for(let k=0;k<n;k++){const F=(k+(h(k*2.1+q)-.5)*.9)/n*TAU,l=R*(.3+.8*h(k*3.7+q)**1.3)*grow,st=9,P=[];let f=F,d=R*r0;for(let i=0;i<=st;i++){P.push([d*cos(f),d*sin(f)]);d+=l/st*(.4+1.2*h(k*3+i*7+q));f=F+(h(k*7+i*3.3+q)-.5)*.3+(i%2?.05:-.05)}line(P,w*(.4+.8*h(k*8+q)));
  for(const i of[2,4,6])if(h(k*5+i*2.7+q)>.3){let D=F+(h(k+i)>.5?.9:-.9),B=[P[i]];for(let j=0;j<4;j++){const b=B[j],e=l*(.04+.08*h(k+i+j*4));D+=(h(k*2+i+j*4)-.5)*1.1;B.push([b[0]+cos(D)*e,b[1]+sin(D)*e])}line(B,w*.4*(1-i/9))}}
 for(let j=0;j<16;j++){const F=h(j*3.7+q)*TAU,d=R*(r0+.08+.5*h(j*5.1+q)*grow),L=.2+.5*h(j*2.3+q),P=[];for(let i=0;i<=6;i++){const f=F+L*i/6,e=d*(1+(h(j*7+i*3)-.5)*.16);P.push([cos(f)*e,sin(f)*e])}line(P,w*.32,1)}};
// broken plates pushed up round the crater, back ones or front ones
const plates=(g,A,{x,y,R,up,front,seed:q=5,heat=1})=>{const n=front?11:13,stone=tint(DUSK.shade,'#a07c76',.5),lit=tint(tint(stone,A.chest.main,.55+.4*heat),'#ffffff',.18*heat),S=[];
 for(let k=0;k<n;k++){const mid=(k+.5+(h(k*3.3+q)-.5)*.7)/n,half=(.35+.55*h(k*5.7+q))/n;S.push([(front?1:-1)*mix(.02,.98,mid)*PI,half*PI,k])}
 S.sort((a,b)=>front?sin(a[0])-sin(b[0]):sin(a[0])-sin(b[0]));
 for(const[f,hf,k]of S){const r0=R*(.8+.22*h(k*2.9+q)),r1=r0+R*(.28+.5*h(k*4.3+q)),T=R*(front?.07+.17*h(k*7.1+q)**1.5:.12+.55*h(k*7.1+q)**1.6)*up,sy=.3,at=(a,r,z)=>[x+cos(a)*r+cos(a)*z*.5,y+sin(a)*r*sy-z],m=5,top=[],low=[],foot=[];
  for(let i=0;i<=m;i++){const a=f-hf+2*hf*i/m,j=h(k*9+i*3.7+q);top.push(at(a,r0*(1+.1*(j-.5)),T*(.55+.75*j*sin((i+.7)/(m+1.4)*PI))));low.push(at(a,r1*(1+.22*(h(k*4+i*2.1)-.5)),0));foot.push(at(a,r0*.97,-3))}
  const poly=(P,c,o=1)=>{g.globalAlpha=o;g.fillStyle=c;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fill();g.globalAlpha=1},grad=(y0,y1,a,b)=>{const d=g.createLinearGradient(0,y0,0,y1);d.addColorStop(0,a);d.addColorStop(1,b);return d};
  if(front){poly([...top,...low.slice().reverse().map(p=>[p[0]+2,p[1]+6])],INK,.7);poly([...top,...low.slice().reverse()],grad(y+r0*sy*sin(f)-T,y+r1*sy*sin(f),tint(stone,INK,.12),tint(DUSK.shade,INK,.25)))}
  else{poly([...top.map(p=>[p[0]+cos(f)*5,p[1]-3]),...foot.slice().reverse()],tint(DUSK.shade,INK,.45));poly([...top,...foot.slice().reverse()],grad(y+r0*sy*sin(f)-T,y,tint(stone,A.chest.main,.1),tint(stone,A.chest.main,.3+.5*heat)))}
  const E=front?low:foot;fillWith(g,INK,.8,()=>{for(let i=0;i<9;i++){const u=(i+h(k*3+i))/9*m,a=floor(u),b=u-a,p=[mix(top[a][0],top[min(m,a+1)][0],b),mix(top[a][1],top[min(m,a+1)][1],b)],e=[mix(E[a][0],E[min(m,a+1)][0],b),mix(E[a][1],E[min(m,a+1)][1],b)],s=.1+.5*h(k+i*4),l=.2+.6*h(k*2+i*5);dab(g,z=>{const v=min(1,s+l*z);return[mix(p[0],e[0],v)+sin(z*9+i)*1.2,mix(p[1],e[1],v)]},0,1,.5+1.4*h(i*3+k),i,4)}});
  fillWith(g,lit,.5+.5*heat,()=>{for(let i=0;i<8;i++){const u=(i+h(k*5+i))/8*m,a=floor(u),b=u-a,p=[mix(top[a][0],top[min(m,a+1)][0],b),mix(top[a][1],top[min(m,a+1)][1],b)],e=E[min(m,a+(b>.5?1:0))],l=(front?.22:.5)*h(k*2+i*7);dab(g,z=>[mix(p[0],e[0],l*z),mix(p[1],e[1],l*z)],-.05,1,.6+.9*h(i+k),i,3)}});
  g.strokeStyle=lit;g.lineWidth=1.1;g.globalAlpha=.45+.5*heat;g.beginPath();top.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.stroke();g.globalAlpha=1}};
// low dust torn into strokes, rolling outwards
const dust=(g,t,{x,y,R,sy=.26,n=60,c,a=1,seed:q=1,lift=.3,w=9})=>{const b=0;fillWith(g,c,a,()=>{for(let k=0;k<n;k++){const m=floor(k/4),f=h(m*1.7+q)*TAU+(h(k*4.3)-.5)*.16,r=R*(.72+.5*h(m*3.9+q)+.07*h(k)),X=x+cos(f)*r,Y=y+sin(f)*r*sy-R*lift*(h(m*7.3+q)**2+.08*h(k*3)),l=R*(.1+.25*h(k*2.2+q)),s=cos(f)>0?1:-1;dab(g,u=>[X+s*l*u,Y-sin(u*3+t*2+k)*l*.2*u-l*.12*u*u],0,1,w*(.3+h(k*5.7+q)),k*3+b)}})};
const land=(g,t,A,{W,H,x,y,crack=0,heat=0,trail=0,pulse=0,cam})=>{const C=A.chest,hz=H*.56;place(g,t,cam,{W,H,A,heat:heat+pulse});
 if(trail>0){glow(g,x+30,hz*.3,120,hz*.75,C.main,.4*trail);flames(g,t,{A,n:22,seed:41,a:trail,speed:.5,curl:.05,core:.3,from:k=>[x+(h(k*3)-.5)*70,y-90-h(k)*80,-PI/2+.09+(h(k*7)-.5)*.1,hz*(.7+.8*h(k*2)),5+9*h(k*4)]})}
 g.save();g.globalCompositeOperation='lighter';glow(g,x,y,W*.8,W*.28,C.main,.12+.3*heat+pulse*.5);g.restore();
 if(crack>0){const o={x,y,R:W*.92,grow:crack,seed:8};fillWith(g,INK,.95,()=>cracks(g,{...o,w:10}));if(heat>0){const p=.8+.2*sin(t*6);fillWith(g,C.deep,.9*heat,()=>cracks(g,{...o,w:6.5,grow:crack*.86}));fillWith(g,C.main,heat*p,()=>cracks(g,{...o,w:4,grow:crack*.72}));fillWith(g,tint(C.main,'#ffffff',.7),heat*p,()=>cracks(g,{...o,w:1.7,grow:crack*.5}))}}};
const shade=(g,W,H,a)=>{const d=g.createLinearGradient(0,H*.72,0,H);d.addColorStop(0,fade(INK,0));d.addColorStop(1,fade(INK,a));g.fillStyle=d;g.fillRect(-140,H*.72,W+280,H*.28+160)};
const reach=(g,t,A,{x,y,W,grow,heat})=>{const C=A.chest,o={x,y,R:W*.62,r0:.76,sy:.4,n:25,grow,seed:22},p=.72+.28*sin(t*9);g.save();g.beginPath();g.rect(-120,y+18,W+240,400);g.clip();fillWith(g,INK,1,()=>cracks(g,{...o,w:8}));fillWith(g,C.deep,min(1,.2+heat*.7)*.8,()=>cracks(g,{...o,w:3.4,grow:grow*.9}));fillWith(g,C.main,min(1,.1+heat)*p,()=>cracks(g,{...o,w:1.7,grow:grow*.75}));g.restore()};
const jolt=(t,m)=>[(sin(t*97)+.6*sin(t*151+1))*m*.55,(sin(t*113+2)+.6*sin(t*139))*m*.55];
// stones thrown up fast, then all but stopped. s: seconds since the hit in their own slow time. depth z: 0 far, 1 at your face
const debris=(g,t,A,{W,x,y,s,n,z0,z1,seed:q=1,out=0,heat=.5})=>{for(let k=0;k<n;k++){const z=mix(z0,z1,(k+h(k+q))/n),sd=h(k*2.3+q)*2-1,side=z>.5?(k%2?1:-1)*(.62+.38*abs(sd)):sd,up=.25+.75*h(k*3.7+q),v=4.5+6*h(k*4.4+q),rise=1-exp(-v*s),hang=.18+.42*h(k*6.6+q),fallen=900*max(0,s-hang)**2*(.7+.6*h(k)),low=y+4+z*z*170+(1-z)*26*(h(k*8.2)-.3),X=x+side*W*(.3+.5*z)*(rise*(.75+.3*z)+.12+.1*min(s,hang))+side*out*W*(1.2+z*2),Y0=y-up*(300+140*z)*rise+90*z*z+fallen-out*(up-.55)*620*(1+z),Y=min(Y0,low),rest=Y0>low,r=(2+8*h(k*5.9+q)**2+30*z**3*(.35+1.1*h(k*3.3+q)))*(1+out*2.5*z),turn=min(s,rest?hang+sqrt(max(0,low-y+up*300)/900):9);
 const c=A.chest,haze=max(0,.5-z)*.7,st=tint('#6e5257',DUSK.mid,haze),lit=tint(st,c.main,.35+.45*heat*(1-z*.35));if(X<-90||X>W+90||Y<-90)continue;
 rock(g,X,Y,r,k+turn*(h(k*9+q)-.5)*5+out*3*side,k*13+q,{lit,mid:tint(st,INK,.35),dark:z>.72?tint(st,INK,.72):tint(st,INK,.5),from:Math.atan2(y-90-Y,x-X)})}};

/* ---------- shots ---------- */
// from the canyon floor: the clouds tear open and it comes straight at you
const skyBack=(g,t,{W,H,A},pu,rush)=>{const C=A.chest,b=beats,hx=W*.6,hy=H*.27,big=1+rush*.9;
 const d=g.createRadialGradient(hx,hy,8,hx,hy,H*.8);d.addColorStop(0,tint(DUSK.edge,C.main,.45+.2*pu));d.addColorStop(.13,tint(DUSK.low,C.main,.3));d.addColorStop(.36,DUSK.mid);d.addColorStop(.7,DUSK.high);d.addColorStop(1,DUSK.top);g.fillStyle=d;g.fillRect(-60,-60,W+120,H+120);
 const R=(8+195*pu)*big;
 // high thin cloud, then the ring it tears: dark bodies, dusty mids, lit lips
 [[DUSK.shade,.5,1.1,320,0],[tint(DUSK.mid,'#a99bc0',.35),.7,.75,460,30],[tint(DUSK.edge,C.main,.25),.8,.8,220,60],[tint(C.main,PALE,.55),.85,.4,100,90]].forEach(([c,a,w,n,q],L)=>fillWith(g,c,a,()=>{for(let i=0;i<n;i++){const m=floor(i/5),f=h(m*1.9+q)*TAU+(h(i*2.3)-.5)*.3+t*.16*(1+L*.3),z=cl(h(m*3.3+q)+(h(i*4.1)-.5)*.09),r=R*(.92+.1*L*(L<3?0:.2))+(L===3?16:L===2?90:430)*z**1.25*(1+pu*.35)*big,l=(.16+.5*h(i*5.1+q))*(L===3?.8:1);dab(g,u=>{const F=f+l*(u-.5),rr=r*(1+.13*(u-.5))+sin(u*7+i+t*2)*r*.018;return[hx+cos(F)*rr,hy+sin(F)*rr*1.12]},0,1,w*(.8+r*.0125*(.2+h(i*7+q)**2*1.6)),i*3)}}));
 fillWith(g,tint(C.deep,C.main,.6),.4*pu,()=>{for(let i=0;i<120;i++){const f=h(floor(i/4)*3.7)*TAU+(h(i*2.1)-.5)*.12,u=fr(h(i*5.3)+t*1.5),d=R*(.16+.9*u),l=R*(.08+.3*h(i*3)),c=cos(f),e=sin(f)*1.12;dab(g,z=>[hx+c*(d+l*z),hy+e*(d+l*z)],0,1,(.4+1.6*h(i*7)**2)*(1+pu)*sin(u*PI),i,4)}});
 glow(g,hx,hy,90+260*pu,90+260*pu,C.main,(.5+.3*sin(cl(t/b.punch)*PI*.5))*(1-.3*pu));
 up(g,t,{z:1.03+.05*t+rush*1.15,r:.02*sin(t*1.4)+rush*.1},{W,H,A,heat:.15+.75*pu+.3*rush})};
// one unbroken fall: at you, beside you, past you and down to the valley floor
const path=(t,W,H,A)=>{const b=beats;if(t<b.fall){const f=into((t-b.punch+.06)/(b.fall-b.punch+.06));return{x:mix(W*.6,W*.47,f),y:mix(H*.27,H*.59,f),w:(26+346*f)/A.size,p:A.mid,r:-1.1+.72*f,f}}
 const s=t-b.fall,q=max(0,t-b.away+.1)/(b.freeze-b.away+.1),z=1+22*q**2.6,k=1-1/z,w0=(372+50*ease(s/.5))/A.size;return{x:mix(W*.47+sin(s*9)*5,W*.5,k),y:mix(H*.59-14*sin(cl(s/.45)*PI),H*.665,k),w:w0/z,p:A.mid,r:-.38+.12*s-.4*k,f:1,z,k}};
function sky(g,t,o){const{W,H,A}=o,C=A.chest,b=beats,hx=W*.6,hy=H*.27,pu=ease((t-b.punch)/.6),c=path(t,W,H,A),fall=c.f;g.translate(...jolt(t,.6+4*fall));skyBack(g,t,o,pu,fall**1.5);
 if(t<b.punch){const u=t/b.punch;flames(g,t,{A,n:26,seed:5,speed:2.4,curl:.12,from:i=>{const f=i/26*TAU;return[hx+cos(f)*4,hy+sin(f)*4,f,26+50*u*h(i),1.5+3*u]}});glow(g,hx,hy,34,34,tint(C.main,'#ffffff',.7),.9)}
 if(t>b.punch-.08){const{x,y,w}=c,an=Math.atan2(hy-60-y,hx+20-x),far=max(.7,hypot(hx-x,hy-60-y)/w*1.25+.35),ds=cl((t-b.fall+.25)/.25);
  glow(g,x,y,w*1.1,w*1.1,C.main,.55);column(g,t,A,c,ds);
  flames(g,t,{A,n:70,seed:31,speed:2.1,curl:.07,core:.5,deep:ds,from:i=>{const e=along(edge(A),(i+h(i))/70),p=spot(A.im.closed,c,[mix(e[0],A.mid[0],.1),mix(e[1],A.mid[1],.1)]),aim=Math.atan2(hy-40-p[1],hx+20-p[0]);return[p[0],p[1],mix(aim,UP,ds)+(h(i*3)-.5)*.32,w*mix(far*(.45+.75*h(i*2.9)),.6+1.1*h(i*2.9),ds),w*(.014+.045*h(i*6.1)**1.3)]}});
  hotChest(g,t,A,c,.7);bow(g,t,A,c,cl((w-60)/200));
  sparks(g,t,{A,n:46,w:1.6,at:(i,dt)=>{const u=fr((t-dt)*(1.3+h(i))+h(i*3)),f=h(i*7)*TAU,r=w*(.4+2.2*u*u);return u<.05?null:[x+cos(f)*r,y+sin(f)*r,sin(u*PI)]}})}}
const UP=-PI/2+.3;
// a steady torn column behind it, so the bright threads can move without the whole screen flickering
const column=(g,t,A,c,a)=>fillWith(g,A.chest.deep,.8*a,()=>{for(let i=0;i<46;i++){const e=along(edge(A),h(i*3.7)*.6),p=spot(A.im.closed,c,e),L=c.w*1.6;dab(g,f=>[p[0]+cos(UP)*f*L+sin(f*5+i-t*5)*.022*c.w*f,p[1]+.07*c.w+sin(UP)*f*L],0,1.15,c.w*(.022+.05*h(i*5.3)),i,7)}});
// air burning on the leading corner, wrapping back over the sides
const bow=(g,t,A,o,a)=>a>.02&&flames(g,t,{A,n:54,seed:51,speed:2.6,curl:.1,core:.7,a,from:i=>{const side=i%2?1:-1,q=h(i*3.7),f=A.chest.foot,p=spot(A.im.closed,o,side>0?[mix(A.lead[0],.96,q),mix(A.lead[1]+.03,.74,q)]:[mix(A.lead[0],.03,q),mix(A.lead[1]+.03,.6,q)]);return[p[0],p[1]+6,UP+side*mix(1.15,.2,q),o.w*(.16+.4*h(i*2.1)),o.w*(.012+.022*h(i*5))]}});
function fall(g,t0,o){const{W,H,A}=o,C=A.chest,b=beats,fz=cl((t0-b.freeze)/(b.hit-b.freeze)),t=t0<b.freeze?t0:b.freeze+(t0-b.freeze)*.12,s=t-b.fall,k=smooth(s/(b.freeze-b.fall)),c=path(t,W,H,A),tilt=300*(1-k)**1.5,x=W*.5,y=H*.7;
 g.save();g.translate(...jolt(t,4*(1-k)));g.translate(x,y);g.rotate(-.13*(1-k));const z=1.22-.2*k;g.scale(z,z);g.translate(-x,-y);g.save();g.translate(0,tilt);const cam={z,x,y,px:0,py:(1-k)*40},near=1/(1+c.z*.25),heat=.2+.5*(1-1/(1+c.k*3))+.2*k;place(g,t,cam,{W,H,A,heat});
 g.save();g.globalCompositeOperation='lighter';glow(g,x,y,W*(.25+.4*k),W*(.08+.12*k),C.main,.55*c.k);g.restore();
 // grit begins to lift off the ground before anything has touched it
 if(k>.5)for(let i=0;i<40;i++){const q=(k-.5)*2,z=h(i*5.3),X=x+(h(i*3.1)-.5)*W*(.5+z),Y=mix(H*.6,H*.97,z),l=q*q*(8+34*h(i*7))*(.4+z);rock(g,X,Y-l,1.2+5*z*h(i*9+1)+z*1.6,i+q*h(i)*2,i*7,{lit:tint('#8d6a66',C.main,.3+.5*q),mid:'#3a2b3a',dark:'#1c1728',from:-PI/2})}
 g.restore();
 // cliff walls and torn air rushing past
 const out=ease((s-.16)/.42);if(out<1){const v=s*2600;wall(g,v,{x:-70-W*.55*out,w:W*.34,H,blur:120});wall(g,v*1.25+300,{x:W+76+W*.6*out,w:W*.3,H,flip:1,blur:150})}
 const air=1-smooth((s-.3)/.35);[[tint(DUSK.mid,'#a99bc0',.3),.5,54,1.5,5],[DUSK.shade,.4,34,2.4,7],[tint(DUSK.edge,C.main,.4),.55,44,3,2.2]].forEach(([c,a,n,v,w],L)=>fillWith(g,c,a*air,()=>{for(let i=0;i<n;i++){const u=fr(h(i*3.3+L)+s*v*(.8+.4*h(i))),X=h(floor(i/3)*5.7+L*3)*(W+260)-130+(h(i*2.9)-.5)*34,Y=H*1.45-u*H*2.1,l=120+240*h(i+L);dab(g,f=>[X+f*l*.3+sin(f*6+i)*4,Y-f*l],0,1,w*(.2+h(i*2+L)),i*3)}}));
 g.restore();
 if(s<.2){g.save();g.globalAlpha=1-s/.2;skyBack(g,t,o,ease((t-b.punch)/.6),1+s*1.6);g.restore()}
 // the chest, then its trail stretching back to where it passed you
 const d=c.k,back=Math.atan2(-60-c.y,W*.66-c.x),dir=mix(UP,back,d),w=c.w;glow(g,c.x,c.y,w*1.2+60*d,w*1.2+60*d,C.main,.75);
 column(g,t,A,c,1-d);if(d>.02)fillWith(g,C.deep,.4*cl(d*3)*(1-fz*.4),()=>{for(let i=0;i<26;i++){const o=(h(i*3.7)-.5),L=hypot(c.x-W*.66,c.y+60)*(.5+.7*h(i*2.1));dab(g,f=>[c.x+o*w*.8+cos(back)*L*f+o*f*90+sin(f*6-t*5+i)*7*f,c.y+sin(back)*L*f],0,1,w*.05+2+7*h(i*5),i,7)}});
 flames(g,t,{A,n:70,seed:31,speed:2.1,curl:.07*(1-d*.6),core:.5,deep:1-d,from:i=>{const e=along(edge(A),(i+h(i))/70),p=spot(A.im.closed,c,[mix(e[0],A.mid[0],.1),mix(e[1],A.mid[1],.1)]);return[p[0],p[1],dir+(h(i*3)-.5)*mix(.32,.1,d),mix(w*(.6+1.1*h(i*2.9)),hypot(c.x-W*.66,c.y+60)*(.25+.8*h(i*2.9)),d),max(w*(.014+.045*h(i*6.1)**1.3),d*(1+3.6*h(i*6.1)))]}});
 hotChest(g,t,A,c,.7);bow(g,t,A,c,1);
 if(d>.3){g.save();g.globalCompositeOperation='lighter';glow(g,c.x,c.y,26+40*d,26+40*d,tint(C.main,'#ffffff',.4),.7*d);g.restore()}
 sparks(g,t,{A,n:50,w:1.7,at:(i,dt)=>{const T=t-dt,u=fr(T*(2.2+h(i))+h(i*3)),X=h(i*7)*W*1.3-40;return[X+u*140,H*1.1-u*H*1.3+sin(T*9+i)*6,sin(u*PI)*(1-d)]}});
 g.save();g.translate(0,tilt*1.3);place(g,t,{z:1,x,y},{W,H,A,heat,front:1});g.restore();
 if(fz>0){g.globalAlpha=.3*smooth(fz*1.6);g.fillStyle=INK;g.fillRect(0,0,W,H);g.globalAlpha=1}}

/* ---------- ink. Each hit is a short run of drawings: contact, the same reversed and close, then wide and deep ---------- */
// a loaded brush dragged in one direction: solid at the start, splitting into bristles
const brushed=(g,x,y,an,len,w,q)=>{const c=cos(an),s=sin(an),n=max(3,floor(w/2.6));dab(g,u=>[x+c*len*.62*u,y+s*len*.62*u],0,1,w*.36,q,9);for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*w,e=1-abs(i/(n-1)-.5)*.7;let d=len*.12*h(q+i*3);const far=len*e*(.55+.6*h(q+i*1.7));for(let j=0;d<far&&j<4;j++){const l=min(far-d,len*(.18+.4*h(q+i*2.3+j*5))),D=d,b=(h(q+i)-.5)*w*.16;l>4&&dab(g,u=>[x+c*(D+l*u)-s*(o+b*u),y+s*(D+l*u)+c*(o+b*u)],0,1,(.5+w*.05*h(q+i*7+j)),q+i+j,5);d+=l+len*(.01+.07*h(q+i*4+j)**2)}}};
// bundles of strokes along the force. [angle, spread, heavy strokes, hairs, reach]
const thrown=(g,x,y,B,q,b,r0=0,W=1)=>{for(const[an,sp,big,hair,L]of B){for(let i=0;i<big;i++){const f=an+(h(q+i*3.1)-.5)*sp,r=r0*(.8+.4*h(q+i));brushed(g,x+cos(f)*r+(h(i*7+q)-.5)*r0*.7,y+sin(f)*r+(h(i*9+q)-.5)*r0*.5,f,L*(.45+.75*h(q+i*5.3)),W*(5+34*h(q+i*2.7)**2),q+i*11+b*.37)}for(let i=0;i<hair;i++){const f=an+(h(q+floor(i/5)*2.1)-.5)*sp*1.25+(h(i*3+q)-.5)*.05,r=r0*(.7+.9*h(q+i*1.3)),l=L*(.12+.8*h(q+i*4.1)**1.7),X=x+cos(f)*r+(h(i*5+q)-.5)*r0*.8,Y=y+sin(f)*r;dab(g,u=>[X+cos(f)*l*u,Y+sin(f)*l*u],0,1,W*(.35+1.7*h(q+i*6)**3),i+q+b*3,4)}}};
// splits in the ground that open as they come towards you
const chasms=(g,x,y,W,H,w,q,n=11,hot=0)=>{const N=13;for(let k=0;k<n;k++){const E=W*(-.8+2.6*h(k*5.3+q)*.35+2.6*.65*(k+h(k*3+q)*.8)/n),big=.35+1.1*h(k*8.7+q)**1.6,P=[];for(let i=0;i<=N;i++){const v=(i/N)**1.7;P.push([mix(x,E,v)+(h(k*7+i*3.3+q)*2-1)*(5+78*v),mix(y,H+60,v)+(h(k*5+i*2.1+q)-.5)*30*v,v])}
  const half=(i,s)=>{const[a,b,v]=P[i],m=w*big*v**.8*(.2+1.3*h(k*3.7+i*2.3*s+q));return[a+s*m,b+s*m*.35*(h(k+i*4.1)-.5)]},run=(a,b)=>{g.moveTo(P[a][0],P[a][1]);for(let i=a+1;i<b;i++)g.lineTo(...half(i,1));g.lineTo(P[b][0],P[b][1]);for(let i=b-1;i>a;i--)g.lineTo(...half(i,-1));g.closePath()};
  if(!hot)run(0,N);else for(let a=0;a<N;){const b=min(N,a+2+floor(4*h(k*9+a+q)));h(k*4+a*3+q)<hot&&run(a,b);a=b}
  // splinters running off sideways, forked
  for(let i=3;i<N-1;i++){if(h(k*11+i+q)<(hot?.72:.4))continue;let[a,b,v]=P[i],s=h(k+i*3+q)>.5?1:-1,X=a,Y=b,m=w*.3*v*big;const L=[[a,b]];for(let j=0;j<4;j++){X+=s*W*(.03+.09*h(k+i*2+j))*v;Y+=(h(k*2+i+j*3)-.35)*34*v;L.push([X,Y])}g.moveTo(...L[0]);L.forEach(([a,b],j)=>g.lineTo(a,b-m*(1-j/4)));for(let j=4;j>=0;j--)g.lineTo(L[j][0],L[j][1]+m*(1-j/4)*.7);g.closePath()}}};
const stones=(g,x,y,n,q,s,tone,B)=>{for(let i=0;i<n;i++){const an=B[0]+(h(i*3.3+q)-.5)*B[1],v=(90+360*h(i*5.1+q))*(.8+s*1.6);rock(g,x+cos(an)*v,y+sin(an)*v,2.5+20*h(i*7.7+q)**4+3*h(i),i+s*3,i*11+q,{...tone,from:Math.atan2(-sin(an),-cos(an))})}};
const INKTONE={hi:c=>tint(c,'#ffffff',.82)};
// the ground where it strikes: thrown up in lips on both sides, higher on the right, and split. k: size
const struck=(g,x,y,W,H,k,q)=>{g.moveTo(-160,y+16);const N=26;for(let i=0;i<=N;i++){const X=-160+i/N*(W+320),d=(X-x)/W,lip=d>0?92*exp(-(((d-.2)/.1)**2)):58*exp(-(((d+.17)/.08)**2));g.lineTo(X,y+14-k*(lip*(.55+.75*h(i*3.1+q)))-9*h(i*5.7+q))}g.lineTo(W+160,H+220);g.lineTo(-160,H+220);g.closePath()};
// lines leaving the hit low and lopsided: two thirds to the right, none steeper than 35 degrees. few, long, tapered
const spray=(g,x,y,L,w,n,q,b)=>{for(let i=0;i<n;i++){const R=i%3<2,u=h(i*3.7+q),a=R?-(.05+.52*u):PI+.06+.46*u,l=L*(R?1:.62)*(.3+.75*h(i*5.3+q)),d=10+26*h(i*2.1+q),ww=w*(.25+1.6*h(i*7.7+q)**3);dab(g,f=>[x+cos(a)*(d+l*f),y+sin(a)*(d+l*f)+f*f*l*.09],0,1,ww,i+q+b*3,4)}};
// a plate of ground. P: corners as [x,y] from its middle; three flat tones, one broken edge
const slab=(g,x,y,k,rot,q,{top,side,edge:E})=>{const c=cos(rot),s=sin(rot),at=([a,b])=>[x+(a*c-b*s)*k,y+(a*s+b*c)*k],F=[[-.3,.7],[-.42,.28],[-.3,.02],[-.38,-.3],[-.2,-.42],[-.16,-.78],[.02,-.62],[.12,-1.02],[.24,-.66],[.2,-.4],[.36,-.22],[.26,.16],[.34,.5],[.06,.6]].map((p,i)=>[p[0]+(h(q+i)-.5)*.12,p[1]+(h(q+i*2.3)-.5)*.12]),D=F.map(p=>[p[0]+.13,p[1]+.05]),fill=(P,col)=>{g.fillStyle=col;g.beginPath();P.map(at).forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fill()};fill(D,side);for(let i=6;i<12;i++)fill([F[i],F[i+1],D[i+1],D[i]],side);fill(F,top);fillWith(g,E,1,()=>{for(let i=3;i<10;i++){const a=at(F[i]),b=at(F[i+1]);dab(g,u=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],-.05,1.05,k*.013,i,3)}for(const[i,j,u]of[[7,13,.6],[10,2,.5]]){const a=at(F[i]),b=at(F[j]);dab(g,f=>[mix(a[0],b[0],f*u)+sin(f*9)*k*.02,mix(a[1],b[1],f*u)],0,1,k*.012,j,4)}})};
// the chest for a hit: struck corner sunk in the ground at x,y. w: how wide the chest itself is
const strike=(g,A,{x,y,w,r,sink=.07},key,list)=>{const L=A.low,img=L.ink||inkOf(A),o={x:x-6,y:y+w*.62*sink,w:w/L.size,p:L.lead,r};rimmed(g,L.ink?{...A,name:A.name+'low',im:{...A.im,closed:L.ink,closedInk:L.ink}}:A,o,key,list);return o};
function inkHit(g,t,{W,H,A}){const C=A.chest,s=t-beats.hit,b=floor(s*12+.01),bg=tint(C.deep,INK,.12),hi=INKTONE.hi(C.main),x=W*.2,y=H*.75,k=1+.3*s;g.fillStyle=bg;g.fillRect(-W,-H,W*3,H*3);g.translate(...jolt(t,5));g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
 const F=-1.05;fillWith(g,INK,1,()=>thrown(g,x+190,y-190,[[F,.34,12,40,620],[F-.5,.2,3,16,330]],3,b,56,2.2));fillWith(g,C.main,1,()=>thrown(g,x+200,y-190,[[F,.28,3,24,540]],27,b,50,1));
 strike(g,A,{x,y,w:462,r:-.3},'hit',[[INK,7]]);
 fillWith(g,C.main,1,()=>spray(g,x,y+4,330,7,34,5,b));fillWith(g,INK,1,()=>struck(g,x,y,W,H,1,b));fillWith(g,bg,1,()=>chasms(g,x,y+20,W,H,16,5,8));
 fillWith(g,hi,1,()=>spray(g,x+4,y+2,210,3.4,20,41,b));slab(g,x+150+s*130,y+4-s*240,104,.5+s*1.6,3,{top:INK,side:tint(C.deep,INK,.55),edge:C.main});stones(g,x,y,12,3,s,{lit:INK,mid:INK,dark:INK},[-.22,.4])}
function inkClose(g,t,{W,H,A}){const C=A.chest,s=t-beats.reverse,b=floor(s*12+.01),hi=INKTONE.hi(C.main),x=W*.16,y=H*.78,k=1.06-.5*s;g.fillStyle=INK;g.fillRect(-W,-H,W*3,H*3);g.translate(...jolt(t,4));g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
 const F=-1.05;fillWith(g,C.deep,1,()=>thrown(g,x+270,y-270,[[F,.4,9,24,560]],3,b,60,2.4));
 strike(g,A,{x,y,w:640,r:-.36},'close',[[C.main,7,1],[INK,4]]);
 fillWith(g,C.main,1,()=>spray(g,x,y+4,380,10,34,5,b));fillWith(g,INK,1,()=>struck(g,x,y,W,H,1.1,b));fillWith(g,C.main,1,()=>chasms(g,x,y+20,W,H,15,5,8));fillWith(g,hi,1,()=>chasms(g,x,y+20,W,H,6,5,8,.55));
 fillWith(g,hi,1,()=>spray(g,x+4,y+2,250,5,26,41,b));slab(g,x+214+s*110,y-14-s*260,136,.72+s*1.5,3,{top:INK,side:C.deep,edge:hi});stones(g,x,y,14,9,s+.08,{lit:C.main,mid:INK,dark:INK},[-.22,.4])}
function inkWide(g,t,{W,H,A}){const C=A.chest,s=t-beats.wide,b=floor(s*12+.01),hi=INKTONE.hi(C.main),x=W*.22,y=H*.58,k=1+.4*s;g.fillStyle=INK;g.fillRect(-W,-H,W*3,H*3);g.save();g.translate(...jolt(t,3));g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
 const F=-1.05;fillWith(g,C.deep,1,()=>thrown(g,x+140,y-120,[[F,.42,11,30,560]],3,b,46,2.1));fillWith(g,C.main,1,()=>thrown(g,x+140,y-120,[[F,.32,5,30,520]],13,b,40,1.1));
 const land=tint(C.deep,INK,.5);strike(g,A,{x,y,w:336,r:-.24},'wide',[[C.main,5,1],[INK,3]]);
 fillWith(g,C.main,1,()=>spray(g,x,y+4,300,7,30,5,b));fillWith(g,land,1,()=>struck(g,x,y,W,H,.8,b));
 fillWith(g,INK,1,()=>chasms(g,x,y+16,W,H,56,31,9));fillWith(g,C.main,1,()=>chasms(g,x,y+16,W,H,14,31,9,.55));
 fillWith(g,hi,1,()=>spray(g,x+4,y+2,190,3,18,41,b));slab(g,x+190+s*110,y-16-s*260,92,.95+s*1.5,3,{top:INK,side:C.deep,edge:C.main});slab(g,W*.9+s*60,H*.93+s*60,190,-.5-s*.5,9,{top:INK,side:tint(INK,C.deep,.5),edge:C.main});g.restore()}
// the drawing tears from the ground upwards in five ragged shapes of very different width. e 0..1
const TEARS=[[-.12,.3,1],[.18,.1,1.7],[.28,.42,.78],[.7,.07,2.1],[.77,.36,1.25]]; // left edge, width, speed
const tear=(g,e,{W,H},paintIt)=>{if(e>=1)return;g.save();g.beginPath();TEARS.forEach(([l,w,v],k)=>{const up=cl(e*v+.06)**1.25,base=H*1.12*(1-up*1.25),thin=1-.55*up,m=l+w/2,N=17,side=(sd,i)=>{const u=i/N,y=mix(-60,base,u),lean=(1-y/H)*W*.32*up;return[W*(m+sd*w*.5*max(.1,thin+(h(k*7+i*3.3+sd)-.5)*(i%2?1.5:.7)*up*(.4+u)))+lean+(e<=0?sd*3:0),y]};if(base<H*.24)return;g.moveTo(...side(-1,0));for(let i=1;i<=N;i++)g.lineTo(...side(-1,i));for(let i=1;i<8;i++){const a=side(-1,N),b=side(1,N);g.lineTo(mix(a[0],b[0],i/8),base+(i%2?70:-min(95,base*.4))*(.3+h(k*3+i*5.1))*up*1.6)}for(let i=N;i>=0;i--)g.lineTo(...side(1,i));g.closePath()});g.clip();g.translate(W*.1*e*e,-H*.14*e*e);paintIt();g.restore()};
// its largest scrap goes on as a black slab turning over, out of the top of the picture
const scrap=(g,s,A,{W,H})=>{const u=s/.5;if(u<=0||u>=1)return;slab(g,mix(W*.84,W*1.12,u),H*.46-H*.62*ease(u*.7)+H*.1*u*u,mix(104,84,u),1.2+u*4,3,{top:INK,side:tint(A.chest.deep,INK,.45),edge:A.chest.main})};

// where it lies: tipped onto the corner that struck, thrown over a little too far and back
const pose=(W,H,A,s)=>{const f=s*27;return{x:W*.5,y:H*.7+15+6*exp(-s*11)*cos(f),w:290/A.size,p:[.5,A.chest.foot],r:-.125-.13*exp(-s*8.5)*cos(f),sy:1-.09*exp(-s*13)*cos(f)}};
// The split, as points on the picture. The first runs from the lock down the front; the others wait for it, then follow the lid and climb it
const split=A=>{const G=A.chest.gem,f=A.chest.foot,L=A.chest.lid,a=L[0],b=L[L.length-1],top=A.ring[2][1],m=L[1];return[
 [G,[G[0]+.022,mix(G[1],f,.24)],[G[0]-.03,mix(G[1],f,.4)],[G[0]+.012,mix(G[1],f,.63)],[G[0]-.035,mix(G[1],f,.8)],[G[0]-.012,f-.055]],
 [G,[mix(G[0],m[0],.24),mix(G[1],m[1],.2)-.035],[mix(G[0],m[0],.5),mix(G[1],m[1],.5)-.018],[mix(G[0],m[0],.75),mix(G[1],m[1],.7)-.032],[m[0]+.02,m[1]-.02],[a[0]+.02,a[1]-.01]],
 [G,[mix(G[0],b[0],.3),mix(G[1],b[1],.4)-.03],[mix(G[0],b[0],.62),mix(G[1],b[1],.62)-.012],[b[0]-.01,b[1]-.015]],
 [[mix(G[0],m[0],.24),mix(G[1],m[1],.2)-.035],[mix(G[0],m[0],.18),mix(G[1],top,.45)],[mix(G[0],m[0],.36),mix(G[1],top,.7)],[mix(G[0],m[0],.3),top+.02]],
 [[G[0]-.03,mix(G[1],f,.4)],[G[0]-.12,mix(G[1],f,.52)],[G[0]-.16,mix(G[1],f,.45)],[G[0]-.25,mix(G[1],f,.62)]]]};
// one crack, run as far as k. Widest where it began, a wedge at the head; lit lip above, black below, light between
const fissure=(g,A,o,P,k,w)=>{if(k<=.02)return;const Q=P.map(p=>spot(A.im.closed,o,p)),l=[0];for(let i=1;i<Q.length;i++)l.push(l[i-1]+hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const L=l[l.length-1]*min(1,k),R=[Q[0]];for(let i=1;i<Q.length;i++){if(l[i]<L){const a=Q[i-1],b=Q[i];R.push(...[.3+.4*h(i*4.1+P.length)].map(f=>{const e=(h(i*3.7+P.length*1.3)-.5)*.42;return[mix(a[0],b[0],f)+(b[1]-a[1])*e,mix(a[1],b[1],f)-(b[0]-a[0])*e]}),b)}else{const f=(L-l[i-1])/(l[i]-l[i-1]);R.push([mix(Q[i-1][0],Q[i][0],f),mix(Q[i-1][1],Q[i][1],f)]);break}}
 const n=R.length-1,shape=(dx,dy,m)=>()=>{const S=(i,d)=>{const a=R[max(0,i-1)],b=R[min(n,i+1)],q=hypot(b[0]-a[0],b[1]-a[1])||1,z=w*m*.5*(1-i/n)**.7*(.75+.5*h(i*7+P.length));return[R[i][0]+dx-(b[1]-a[1])/q*z*d,R[i][1]+dy+(b[0]-a[0])/q*z*d]};g.moveTo(...S(0,1));for(let i=1;i<=n;i++)g.lineTo(...S(i,1));for(let i=n;i>=0;i--)g.lineTo(...S(i,-1));g.closePath()};
 fillWith(g,INK,1,shape(w*.22,w*.3,1.7));fillWith(g,A.chest.main,1,shape(-w*.16,-w*.2,1.35));fillWith(g,tint(A.chest.main,'#fff0b0',.8),1,shape(0,0,.8))};
// all of it at time t. Returns how open it is, 0..1
const splitting=(g,t,A,o)=>{const b=beats,S=split(A),run=cl((t-b.crack)/(b.halt-b.crack)),k=1-(1-run)**1.6,br=ease((t-b.branch)/(b.breath-b.branch-.03));if(run<=0)return 0;const G=spot(A.im.closed,o,A.chest.gem);
 g.save();g.globalCompositeOperation='lighter';glow(g,...G,o.w*(.1+.22*br),o.w*(.1+.22*br),A.chest.main,.3+.3*br);g.restore();
 S.slice(1).forEach((P,i)=>fissure(g,A,o,P,cl(br*1.35-i*.1),o.w*.013*(.4+.6*br)*(i>1?.7:1)));fissure(g,A,o,S[0],k,o.w*(.004+.007*k+.007*br));return k*.4+br*.6};
// the hold: it lies there with its weight, the camera creeps in, one crack runs, stops, branches
function hold(g,t0,{W,H,A}){const C=A.chest,b=beats,t=min(t0,b.breath),s=t-b.hold,k=s/(b.breath-b.hold),open=cl((t-b.crack)/(b.breath-b.crack)),heat=.3+.5*open,x=W*.5,y=H*.7,o=pose(W,H,A,s),G=spot(A.im.closed,pose(W,H,A,9),[mix(C.gem[0],A.mid[0],.75),mix(C.gem[1],A.mid[1],.3)]),m=smooth((t-b.crack+.42)/(b.breath-b.crack+.42)),z=mix(.84+.08*ease(s/.8),1.55,m),fx=mix(x,G[0],m),fy=mix(y-60,G[1]-6,m),cam={z,x:fx,y:fy,px:-10*sin(s*.9)*(1-m),py:0},cr=mix(.72,1,ease(s/.5)),puff=1-.65*cl(s/.9);
 g.translate(...jolt(t,6*exp(-s*6)+(t>b.crack&&t<b.halt||t>b.branch?1.1:.12)));g.save();g.translate(mix(x,W*.5,m),mix(y-60,H*.5,m));g.scale(z,z);g.translate(-fx,-fy);
 land(g,t,A,{W,H,x,y,cam,crack:cr,heat,trail:max(0,1-s*1.1)});
 // the wave of dust rolling out along the ground
 const front=ease(s/.85);if(front<1)for(const[c,a,q]of[['#8d6a68',.7,5],[tint(DUSK.edge,C.main,.35),.5,45]])dust(g,t,{x,y:y+10,R:W*(.3+1.5*front),n:120,c,a:a*(1-front)**.7,seed:q,w:4+8*front,lift:.08+.2*front});
 for(const[c,a,q,l]of[['#59424f',.7,3,.5],[tint('#9a7672',C.main,.2),.42,33,.42],[tint(C.main,PALE,.3),.3,63,.3]])dust(g,t,{x,y:y+6,R:W*(.32+.5*ease(s/1.1)),n:100,c,a:a*puff,seed:q,w:5,lift:l*(.4+.6*ease(s/.6))*(1-.5*cl(s))});
 debris(g,t,A,{W,x,y,s:s+.06,n:30,z0:0,z1:.45,seed:3,heat});
 plates(g,A,{x,y:y-4,R:W*.42,up:ease((s+.12)/.25),front:0,heat});
 const M=spot(A.im.closed,o,A.mid);glow(g,...M,o.w*.8,o.w*.7,C.main,.25+.2*heat);
 chestFire(g,t,A,o,{n:40,from:-.02,to:.58,len:.3+.25*heat,w:.016+.008*heat,spread:.7,seed:71,speed:.75+.6*heat,a:.9,deep:.35});
 hotChest(g,t,A,o,heat*.8);splitting(g,t,A,o);
 chestFire(g,t,A,o,{n:12,from:.6,to:1,len:.16+.14*heat,w:.009,spread:.6,seed:83,speed:.8+heat,a:.8});
 plates(g,A,{x,y:y+6,R:W*.42,up:ease((s+.12)/.25),front:1,heat,seed:9});reach(g,t,A,{x,y:y+8,W,grow:cr,heat});
 dust(g,t,{x,y:y+34,R:W*(.4+.35*ease(s/.9)),n:110,c:'#5f4850',a:.6*(1-.7*min(1,k*1.4)),seed:19,w:5.5,lift:.2});
 sparks(g,t,{A,n:44,at:(i,dt)=>{const T=(t-dt)*(.35+.5*heat),u=fr(T*(.5+h(i))+h(i*3)),X=x+(h(i*7)-.5)*W*.85;return[X+sin(u*7+i)*16,y+10-u*330,sin(u*PI)**.5]}});
 debris(g,t,A,{W,x,y,s:s+.04,n:12,z0:.5,z1:.98,seed:29,heat});place(g,t,cam,{W,H,A,heat,front:1});g.restore();shade(g,W,H,.3)}

// The break: three big pieces from one centre. The lid goes up and left; the box parts at the first crack, one half left, the other straight past you
const cutLine=A=>{const S=split(A)[0];return[[S[0][0]+.01,-.1],...S,[S[S.length-1][0],1.1]]};
const chunk=(g,A,kind,{x,y,w,r,sx=1,ink=0,black=0})=>{const C=A.chest,P=A.parts,src=P?(kind==='lid'?P.lid:P.box):0,img=src?(ink?src.ink:src.img):ink?inkOf(A):A.im.closed,H=w*img.height/img.width,L=cutLine(A),c=kind==='lid'?[.5,mix(A.ring[2][1],C.gem[1],.5)]:kind==='left'?[.32,mix(C.gem[1],C.foot,.45)]:[.8,mix(C.gem[1],C.foot,.4)],U=([a,b])=>[(a-c[0])*w,(b-c[1])*H];
 g.save();g.translate(x,y);g.rotate(r);g.scale(sx,1);g.beginPath();if(kind==='lid'){if(!src){g.moveTo(...U([-.1,-.1]));C.lid.forEach((p,i)=>{i||g.lineTo(...U([-.1,p[1]]));g.lineTo(...U(p))});g.lineTo(...U([1.1,C.lid[C.lid.length-1][1]]));g.lineTo(...U([1.1,-.1]));g.clip()}}else{L.forEach((p,i)=>g[i?'lineTo':'moveTo'](...U(p)));const e=kind==='left'?-.1:1.1;g.lineTo(...U([e,1.1]));g.lineTo(...U([e,-.1]));g.closePath();g.clip();if(!src){g.beginPath();g.moveTo(...U([-.1,1.1]));C.lid.forEach((p,i)=>{i||g.lineTo(...U([-.1,p[1]]));g.lineTo(...U(p))});g.lineTo(...U([1.1,C.lid[C.lid.length-1][1]]));g.lineTo(...U([1.1,1.1]));g.clip()}}
 const pic=black?(A.parts?flat(A,'box',P.box.img):outline(A,INK)):img;g.drawImage(pic,U([0,0])[0],U([0,0])[1],w,H);
 // the broken face: a dark thickness and one hot line along the cut
 if(kind!=='lid'&&!black){const d=kind==='left'?-1:1,E=L.slice(1,-1).map(U);for(const[col,k]of[[INK,.045],[C.main,kind==='left'?.011:.003]]){g.fillStyle=col;g.beginPath();E.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));E.slice().reverse().forEach((p,i)=>g.lineTo(p[0]+d*w*k*(.6+.8*h(i*3)),p[1]));g.closePath();g.fill()}}g.restore()};
const flat=(A,n,i)=>kept[A.name+n+'flat']??=(()=>{const c=page(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle=INK;g.fillRect(0,0,i.width,i.height);return c})();
// where the three are, e after leaving. All directions point away from the lock
const three=(g,A,o,e,opt)=>{const G=spot(A.im.closed,o,A.chest.gem),at=(a,d)=>[G[0]+cos(a)*d,G[1]+sin(a)*d],w=o.w;let p=at(-2.05,w*(.24+1.15*e));chunk(g,A,'lid',{x:p[0],y:p[1],w:w*(1+.25*e),r:o.r-.1-1.5*e,...opt});p=at(2.75,w*(.32+1.1*e));chunk(g,A,'left',{x:p[0],y:p[1],w:w*(1+.5*e),r:o.r-.06-1.1*e,...opt});p=at(.32,w*(.3+1.25*e));return()=>chunk(g,A,'right',{x:p[0],y:p[1]+w*.8*e*e,w:w*(1.12+3.4*e),r:o.r+.12+.9*e,...opt,black:1})};
// the item in ink: flat planes only. L long, standing on x,y
const inkSword=(g,A,{x,y,L,r},b=0)=>{const C=A.item,hi='#fff1cf',mid=C.main,at=(u,v)=>[u*L,-v*L],fill=(c,P)=>{g.fillStyle=c;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...at(...p)));g.closePath();g.fill()},line=(c,w,P)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='miter';g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...at(...p)));g.stroke()};g.save();g.translate(x,y);g.rotate(r);
 // tongues of flame lying back along the blade, black first, then colour
 const T=[[1,.09,.17],[-1,.15,.26],[1,.24,.12],[1,.31,.3],[-1,.36,.13],[-1,.46,.24],[1,.52,.15]];for(const[c,m]of[[INK,.012],[mid,0]]){g.fillStyle=c;for(const[d,v,l]of T){const k=l*(1+.12*sin(b*2+v*20));g.beginPath();g.moveTo(...at(d*.02,v-.05-m));const c=sin(b*1.7+v*9)*.012;g.bezierCurveTo(...at(d*(.075+l*.12+m),v+k*.1-m),...at(d*(.05+l*.14+m+c),v+k*.55),...at(d*(.06+l*.28+c),v+k+m*2));g.bezierCurveTo(...at(d*(.05+l*.07-c-m*.4),v+k*.72+m),...at(d*(.05+l*.05-m*.3),v+k*.42+m),...at(d*.02,v+.1+m));g.closePath();g.fill()}}
 const E=[[0,0],[.043,.09],[.05,.2],[.047,.42],[.055,.665]],M=E.map(p=>[-p[0],p[1]]);fill(INK,[[0,-.025],...E.slice(1).map(p=>[p[0]+.012,p[1]]),...M.slice(1).reverse().map(p=>[p[0]-.012,p[1]])]);fill(mid,[...E,[0,.665]]);fill(hi,[...M,[0,.665]]);fill(hi,[[0,.06],[.012,.12],[.014,.66],[0,.66]]);line(INK,L*.0035,[[.014,.13],[.014,.66]]);
 // guard, grip, pommel
 const Q=[[0,.655],[.05,.668],[.1,.655],[.142,.625],[.15,.655],[.125,.705],[.06,.715],[.03,.735]],N=Q.map(p=>[-p[0],p[1]]).reverse(),big=q=>q.map(p=>[p[0]*1.07,p[1]+(p[1]>.68?.01:-.01)]);fill(INK,[...big(Q),...big(N)]);fill(mid,[...Q,[0,.735]]);fill(hi,[...N,[0,.735]].map(p=>[p[0]*.96,p[1]+.004]));fill(INK,[[-.022,.67],[0,.65],[.022,.67],[.022,.71],[0,.732],[-.022,.71]]);fill(mid,[[-.012,.678],[0,.664],[.012,.678],[.012,.704],[0,.718],[-.012,.704]]);
 fill(INK,[[-.027,.73],[.027,.73],[.024,.93],[-.024,.93]]);for(let i=0;i<7;i++){const v=.742+i*.026;fill(i%2?mid:hi,[[-.017,v],[.004,v+.005],[.004,v+.02],[-.017,v+.014]]);fill(mid,[[.007,v+.006],[.017,v+.009],[.017,v+.022],[.007,v+.02]])}
 fill(INK,[[-.03,.925],[.03,.925],[.046,.96],[.028,.998],[-.028,.998],[-.046,.96]]);fill(hi,[[-.022,.935],[0,.935],[0,.988],[-.022,.988],[-.034,.96]]);fill(mid,[[.004,.935],[.022,.935],[.034,.96],[.022,.988],[.004,.988]]);g.restore()};
const LEAN=PI+.38;
function inkBreak(g,t,{W,H,A}){const C=A.chest,s=t-beats.burst,b=floor(s*12+.01),hi=INKTONE.hi(C.main),o={...pose(W,H,A,9),x:W*.5,y:H*.77,w:420/A.size},G=spot(A.im.closed,o,C.gem);g.fillStyle=tint(C.deep,INK,.35);g.fillRect(-20,-20,W+40,H+40);g.translate(...jolt(t,4));
 fillWith(g,INK,1,()=>thrown(g,G[0],G[1],[[-1.2,.5,9,16,620],[-2.6,.3,6,12,460],[-.2,.25,5,12,420],[2.7,.3,5,10,360]],53,b,70,2.4));fillWith(g,C.main,1,()=>thrown(g,G[0],G[1],[[-1.2,.34,5,26,560],[-2.7,.16,2,10,380],[-.3,.14,2,10,380]],13,b,40,1.2));
 inkSword(g,A,{x:G[0]-70,y:G[1]+190,L:600,r:.38},b);const near=three(g,A,o,.07+1.1*s,{ink:1});near()}
function inkItem(g,t,{W,H,A}){const C=A.chest,s=t-beats.crop,b=floor(s*12+.01),hi=INKTONE.hi(C.main),x=W*.31,y=H*.86,k=1+.35*s,F=-PI/2+.38;g.fillStyle=tint(C.deep,INK,.45);g.fillRect(-W,-H,W*3,H*3);g.save();g.translate(...jolt(t,3));g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
 fillWith(g,INK,1,()=>thrown(g,W*.45,H*.55,[[F-.62,.34,8,20,560],[F+.72,.3,6,16,460]],3,b,110,2.5));fillWith(g,C.main,1,()=>thrown(g,W*.45,H*.52,[[F-.4,.12,2,16,520],[F+.42,.12,1,14,460]],13,b,120,1));
 inkSword(g,A,{x,y:y+16,L:640,r:.38},b);fillWith(g,C.main,1,()=>spray(g,x,y+4,250,5,20,5,b));fillWith(g,INK,1,()=>struck(g,x,y,W,H,.6,b));fillWith(g,C.main,1,()=>chasms(g,x,y+16,W,H*1.08,14,31,7));fillWith(g,hi,1,()=>spray(g,x+3,y+2,150,2.6,14,41,b));
 const o={...pose(W,H,A,9),w:300/A.size},near=three(g,A,o,.42+1.3*s,{ink:1});near();g.restore()}
function release(g,t,{W,H,A}){const C=A.chest,b=beats,x=W*.5,y=H*.7,o=pose(W,H,A,9),q=t-b.item,set=smooth(q/(b.still-b.item));
 g.save();g.translate(...jolt(t,7*exp(-q*4.5)));const zz=1.18-.14*ease(q/.95);g.translate(x,y-60);g.scale(zz,zz);g.translate(-x,60-y);const heat=mix(.62,.5,set),cam={z:zz,x,y:y-60,px:8*sin(q*.8)*set,py:0};land(g,t,A,{W,H,x,y,cam,crack:1,heat});
 glow(g,x,y-150,280,320,C.main,mix(.36,.26,set));debris(g,t,A,{W,x,y,s:q+.12,n:26,z0:0,z1:.42,seed:3,heat});
 dust(g,t,{x,y,R:W*(.35+.5*ease(q/.8)),n:130,c:tint('#9a7672',C.main,.25),a:.5*(1-.6*set),seed:5,w:4.5});
 const front=ease(q/.7);if(front<1)dust(g,t,{x,y:y+10,R:W*(.3+1.4*front),n:110,c:tint(DUSK.edge,C.main,.35),a:.5*(1-front)**.7,seed:45,w:4+6*front,lift:.08+.2*front});
 plates(g,A,{x,y:y-4,R:W*.42,up:1,front:0,heat});item(g,t,A,{x:x-46,y:y+12,q,set,W});plates(g,A,{x,y:y+6,R:W*.42,up:1,front:1,heat,seed:9});reach(g,t,A,{x,y:y+8,W,grow:1,heat:heat*.8});
 dust(g,t,{x,y:y+44,R:W*(.35+.4*ease(q/.8)),n:90,c:'#6d5258',a:.45*(1-.5*set),seed:19,w:5,lift:0});
 sparks(g,t,{A,n:54,at:(i,dt)=>{const T=t-dt,u=fr(T*(.22+.3*h(i))+h(i*3)),X=x+(i%2?1:-1)*(.16+.36*h(i*7))*W*(.8+.4*u);return[X+sin(T*1.7+i)*14+u*18,y+16-u*(250+250*h(i*5)),sin(u*PI)**.5]},a:.95});
 if(q<.7){const near=three(g,A,o,.5+1.5*q+1.6*q*q,{});near()}
 debris(g,t,A,{W,x,y,s:q+.1,n:10,z0:.55,z1:.95,seed:29,heat:.7,out:q*.25});place(g,t,cam,{W,H,A,heat,front:1});g.restore();shade(g,W,H,mix(.3,.62,set))}
// the item standing in the crater, point down
function item(g,t,A,{x,y,q,set,W}){const I=A.im.item,C=A.item,w=138,Hh=w*I.height/I.width,r=LEAN+.05*exp(-q*5)*sin(q*34)+sin(t*1.7)*.004,o={x,y,w,p:C.tip,r},len=(C.grip[1]-C.tip[1])*.84,F={chest:C},at=(f,s)=>spot(I,o,[.5+s,C.tip[1]+len*f]);
 glow(g,...at(.45,0),150,230,C.main,.55);
 const wind=-PI/2+.32+.1*sin(t*1.3);flames(g,t,{A:F,n:40,seed:91,speed:.85,curl:.14,core:.4,a:.85,from:k=>{const f=(k+h(k))/40,p=at(f,(k%2?.17:-.17)*(.5+.5*h(k*3)));return[p[0],p[1],wind+(h(k*5)-.5)*.55,(38+92*h(k*2.9))*(1.2-.4*f),2+4.6*h(k*6.1)]}});
 put(g,I,o);g.save();g.globalCompositeOperation='lighter';put(g,I,{...o,a:mix(.7,.12,set)+.08*sin(t*7)});
 const u=1.3-fr(t*.6)*1.6;for(const[d,a]of[[.13,.18],[.07,.24],[.03,.3]]){g.save();g.beginPath();const P=[at(u-d,-.6),at(u-d,.6),at(u+d,.6),at(u+d,-.6)];P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.clip();put(g,I,{...o,a});g.restore()}g.restore();
 // licks that cross the blade's own edge, and light where it bites the ground
 flames(g,t,{A:F,n:14,seed:117,speed:.95,curl:.2,core:.8,a:.9,from:k=>{const f=.04+.9*(k+h(k))/14,p=at(f,k%2?.2:-.2);return[p[0],p[1],wind+(k%2?-.35:.45),46+60*h(k*2.9),1.6+2.2*h(k*6)]}});glow(g,x,y-6,70,34,tint(C.main,'#ffffff',.55),.75)}

export function draw(g,t,o){const b=beats;o={...o,A:dress(o.A)};g.save();const ink=(f,T=t)=>{g.save();f(g,T,o);g.restore()};if(t<b.fall)sky(g,t,o);else if(t<b.hit)fall(g,t,o);else if(t<b.reverse)ink(inkHit);else if(t<b.wide)ink(inkClose);else if(t<b.hold)ink(inkWide);
 else if(t<b.burst){const s=t-b.hold;ink(hold);tear(g,s/.133,o,()=>ink(inkWide,b.hold-.001+s*.3));scrap(g,s-.05,o.A,o)}
 else if(t<b.crop)ink(inkBreak);else if(t<b.item)ink(inkItem);else{const s=t-b.item;ink(release);tear(g,s/.133,o,()=>ink(inkItem,b.item-.001+s*.3))}g.restore()}
