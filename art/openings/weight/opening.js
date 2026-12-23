// THE WEIGHT: it falls out of the sky, the ground breaks under it, time drags, then the box cannot hold what is inside
import{put,INK,PALE}from'../assets.js';
import{place,up,wall,DUSK,warm as paint}from'./place.js';
export const duration=5,chest='volcanic';
export const beats={sky:0,punch:.28,fall:.95,away:1.4,freeze:1.7,hit:1.78,reverse:1.88,wide:2,hold:2.14,hot:3.04,breath:3.29,burst:3.36,crop:3.44,item:3.54,still:4.4};
// paints the valley ahead of time (about a third of a second on a computer), so the first frame does not have to
export const warm=o=>{paint(o);inkOf(o.A);outline(o.A,INK);outline(o.A,PALE)};

/* ---------- small tools ---------- */
const{sin,cos,PI,floor,min,max,abs,exp,hypot}=Math,TAU=PI*2;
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
// a jagged line pushed sideways by the same amount whichever end you start from
const jag=(a,b,amp,n=3)=>{const flip=a[0]*7.1+a[1]>b[0]*7.1+b[1],[p,q]=flip?[b,a]:[a,b],s=p[0]*91+p[1]*57+q[0]*33+q[1]*71,l=hypot(q[0]-p[0],q[1]-p[1]),o=[];for(let i=1;i<n;i++){const f=i/n+(h(s+i)-.5)*.8/n,e=(h(s+i*5.3)-.5)*2*amp*l;o.push([mix(p[0],q[0],f)-(q[1]-p[1])/(l||1)*e,mix(p[1],q[1],f)+(q[0]-p[0])/(l||1)*e])}return flip?o.reverse():o};

/* ---------- the chest ---------- */
const spot=(img,o,[a,b])=>{const X=(a-o.p[0])*o.w*(o.sx||1),Y=(b-o.p[1])*o.w*img.height/img.width*(o.sy||1),c=cos(o.r||0),s=sin(o.r||0);return[o.x+X*c-Y*s,o.y+X*s+Y*c]};
const edge=A=>{const L=A.chest.lid,a=L[0],b=L[L.length-1],f=A.chest.foot;return[[a[0],a[1]-.08],[.27,.12],[.6,.07],[b[0]-.04,b[1]-.12],[b[0]-.02,.7],[.68,f-.03],[.08,f-.16]]};
const within=(E,p)=>{let c=0;E.forEach((a,i)=>{const b=E[(i+1)%E.length];if(a[1]>p[1]!==b[1]>p[1]&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c^=1});return c},pull=(E,p)=>{for(let i=0;i<14&&!within(E,p);i++)p=[mix(p[0],.5,.08),mix(p[1],.55,.08)];return p}; // keeps a point inside the chest
const along=(E,u)=>{const n=E.length,i=floor(fr(u)*n),f=fr(u)*n-i,a=E[i],b=E[(i+1)%n];return[mix(a[0],b[0],f),mix(a[1],b[1],f)]};
// the picture lit from inside: its own bright parts added again, with a band of heat travelling through
const hotChest=(g,t,A,o,heat)=>{put(g,A.im.closed,o);const G=A.im.glow;g.save();g.globalCompositeOperation='lighter';put(g,A.im.closed,{...o,a:.22+.36*heat});if(G){put(g,G,{...o,a:min(1,.35+heat*(.5+.15*sin(t*6)))});
 const u=fr(t*.7)*1.9-.45,H=o.w*1.2;for(const d of[.22,.13,.06]){g.save();g.translate(o.x,o.y);g.rotate((o.r||0)+.6);g.beginPath();g.rect((u-.5-d)*o.w,-H,d*2*o.w,H*2);g.clip();g.rotate(-(o.r||0)-.6);g.translate(-o.x,-o.y);put(g,G,{...o,a:.3+.4*heat});g.restore()}}g.restore()};
// ink pictures kept once: a three-tone version for chests that have none, and flat shapes for a clean outline
const inkOf=A=>A.im.closedInk||(kept[A.name]??=(()=>{const i=A.im.closed,c=page(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height),p=d.data,T=[INK,A.chest.main,PALE].map(rgb);for(let k=0;k<p.length;k+=4){const l=p[k]*.3+p[k+1]*.59+p[k+2]*.11,c=T[l<74?0:l<138?1:2];p[k]=c[0];p[k+1]=c[1];p[k+2]=c[2]}g.putImageData(d,0,0);return c})());
const outline=(A,c)=>kept[A.name+c]??=(()=>{const i=A.im.closed,o=page(i.width,i.height),g=o.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,i.width,i.height);return o})();
// the ink picture with its rim, put together once for each drawing. list: [colour, thickness at the size it is shown, only on the side the force came from]
const rimmed=(g,A,o,key,list)=>{const i=A.im.closed,P=40,R=kept[A.name+key]??=(()=>{const c=page(i.width+P*2,i.height+P*2),q=c.getContext('2d'),z=i.width/o.w;for(const[col,d,rim]of list){const S=outline(A,col);for(let k=0;k<14;k++){const f=rim?-1.02-o.r+(k/13-.5)*2.5:k/14*TAU;q.drawImage(S,P+cos(f)*d*z*(1+.35*sin(k*2.1)),P+sin(f)*d*z*(1+.35*sin(k*1.7)))}}q.drawImage(inkOf(A),P,P,i.width,i.height);return c})(),h0=i.height;put(g,R,{...o,w:o.w*(i.width+P*2)/i.width,p:[(o.p[0]*i.width+P)/(i.width+P*2),(o.p[1]*h0+P)/(h0+P*2)]})};
const chestFire=(g,t,A,o,{n=46,dir=-PI/2,spread=.5,len=.5,w=.03,seed=3,a=1,speed=1.5,from=0,to=1,core,deep=0})=>flames(g,t,{A,n,seed,a,speed,core,deep,from:k=>{const e=along(edge(A),mix(from,to,(k+h(k+seed))/n)),p=spot(A.im.closed,o,[mix(e[0],.5,.12),mix(e[1],.5,.12)]);return[p[0],p[1],dir+(h(k*4.7+seed)-.5)*spread,o.w*len*(.4+.9*h(k*2.9+seed)),o.w*w*(.4+h(k*6.1+seed))]}});
// the picture cut into uneven pieces once, by nearest point, with jagged shared edges
const PIECES=(()=>{const S=[],nx=5,ny=4;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)S.push([(i+.5+(h(i*3.1+j*7.7)-.5)*.95)/nx,(j+.5+(h(i*5.3+j*2.9+4)-.5)*.95)/ny]);
 return S.map((c,k)=>{let P=[[-.06,-.06],[1.06,-.06],[1.06,1.06],[-.06,1.06]];S.forEach((d,m)=>{if(m===k)return;const nx=d[0]-c[0],ny=d[1]-c[1],mid=(d[0]**2-c[0]**2+d[1]**2-c[1]**2)/2,v=p=>p[0]*nx+p[1]*ny-mid,o=[];P.forEach((p,i)=>{const e=P[(i+1)%P.length],a=v(p),b=v(e);if(a<=0)o.push(p);if(a*b<0){const f=a/(a-b);o.push([mix(p[0],e[0],f),mix(p[1],e[1],f)])}});P=o});
  const rd=p=>[+p[0].toFixed(5),+p[1].toFixed(5)],Q=[];P=P.map(rd);P.forEach((p,i)=>{const e=P[(i+1)%P.length];Q.push(p,...jag(p,e,.085,7))});const m=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);return{c:m,v:Q,k}})})();
// one piece, its middle at x,y. flat: how far it has turned away
const piece=(g,img,P,{x,y,w,r=0,sx=1,sy=1,hot=0,A,thick=0,ang=0,a=1})=>{const H=w*img.height/img.width,V=P.v.map(([p,q])=>[(p-P.c[0])*w,(q-P.c[1])*H]),path=()=>{g.beginPath();V.forEach((c,i)=>g[i?'lineTo':'moveTo'](...c));g.closePath()};
 g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(r);g.scale(sx,sy);path();g.clip();g.drawImage(img,-P.c[0]*w,-P.c[1]*H,w,H);if(hot){g.globalCompositeOperation='lighter';g.globalAlpha=a*hot;g.drawImage(img,-P.c[0]*w,-P.c[1]*H,w,H)}g.restore()};

/* ---------- stone, dust, ground ---------- */
const rock=(g,x,y,r,rot,q,{lit,mid,dark,from=PI/2,a=1})=>{const m=8+floor(h(q)*4),V=[],fl=.5+.4*h(q*3.1),big=r>7;for(let i=0;i<m;i++){const f=(i+(h(q+i*3.3)-.5)*.85)/m*TAU,R=r*(.66+.5*h(q*2+i*7.1)),X=cos(f)*R,Y=sin(f)*R*fl;V.push([x+X*cos(rot)-Y*sin(rot),y+X*sin(rot)+Y*cos(rot)])}
 const c=[x+(h(q+1)-.5)*r*.5,y+(h(q+2)-.5)*r*.4],poly=(P,s,o)=>{g.globalAlpha=o;g.fillStyle=s;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fill()};poly(V,dark,a);
 const E=V.map((p,i)=>{const e=V[(i+1)%m];return[p,e,cos(Math.atan2((p[1]+e[1])/2-y,(p[0]+e[0])/2-x)-from)]});for(const[p,e,k]of E)if(k<.1)poly([p,e,c],mid,a*(.35+.6*h(p[0]*.01+q)));
 if(!big){for(const[p,e,k]of E)if(k>.6)poly([p,e,[mix(e[0],c[0],.5),mix(e[1],c[1],.5)]],lit,a);return void(g.globalAlpha=1)}
 // one broken ridge splits it into a face that takes the light and a face that does not; the scratches all run one way
 const nl=E.map((e,i)=>[e[2],i]).sort((a,b)=>b[0]-a[0])[0][1],i0=(nl+m-2)%m,A=[];for(let i=0;i<=4;i++)A.push(V[(i0+i)%m]);const p0=A[0],p1=A[4],nr=6,ridge=[];for(let i=1;i<nr;i++){const f=i/nr;ridge.push([mix(mix(p1[0],p0[0],f),c[0],sin(f*PI)*.55)+(h(q+i*7)-.5)*r*.2,mix(mix(p1[1],p0[1],f),c[1],sin(f*PI)*.55)+(h(q+i*9)-.5)*r*.2])}
 const face=[...A,...ridge],mm=face.reduce((s,p)=>[s[0]+p[0]/face.length,s[1]+p[1]/face.length],[0,0]);poly(face,mid,a);poly(face,lit,a*.34);
 const dx=c[0]-mm[0],dy=c[1]-mm[1],dl=hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl;fillWith(g,lit,a*.8,()=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const u=(j+h(q+i*3+j))/4,b=[mix(A[i][0],A[i+1][0],u),mix(A[i][1],A[i+1][1],u)],l=r*(.08+.3*h(q+i*5+j*3)**2);dab(g,f=>[b[0]+ux*l*f+uy*f*r*.05,b[1]+uy*l*f-ux*f*r*.05],0,1,r*.022*(.4+h(j+q)),j,3)}});
 fillWith(g,INK,a*.7,()=>ridge.forEach((b,i)=>{for(let j=0;j<3;j++){const l=r*(.1+.42*h(q+i*5+j*3)**1.5),o=(j-1)*r*.07;dab(g,f=>[b[0]-uy*o+ux*l*f,b[1]+ux*o+uy*l*f],0,1,r*.025*(.4+h(j+q+i)),j,3)}}));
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
const debris=(g,t,A,{W,x,y,s,n,z0,z1,seed:q=1,out=0,heat=.5})=>{for(let k=0;k<n;k++){const z=mix(z0,z1,(k+h(k+q))/n),sd=h(k*2.3+q)*2-1,side=z>.5?(k%2?1:-1)*(.62+.38*abs(sd)):sd,up=.25+.75*h(k*3.7+q),e=(1-exp(-5.5*s))*.9+s*.05,X=x+side*W*(.3+.5*z)*(e*(.75+.3*z)+.12)+side*out*W*(1.2+z*2),Y=y-up*(300+140*z)*e+90*z*z+s*s*7*(1-z)-out*(up-.55)*620*(1+z),r=(2+8*h(k*5.9+q)**2+30*z**3*(.35+1.1*h(k*3.3+q)))*(1+out*2.5*z);
 const c=A.chest,haze=max(0,.5-z)*.7,st=tint('#6e5257',DUSK.mid,haze),lit=tint(st,c.main,.35+.45*heat*(1-z*.35));if(X<-90||X>W+90)continue;
 if(z>.72)for(const o of[1.16,1.08])rock(g,X,Y,r*o,k+s*(h(k*9)-.5)*1.1,k*13+q,{lit:INK,mid:INK,dark:INK,a:.28});
 rock(g,X,Y,r,k+s*(h(k*9+q)-.5)*1.1+out*3*side,k*13+q,{lit,mid:tint(st,INK,.35),dark:z>.72?tint(st,INK,.72):tint(st,INK,.5),from:Math.atan2(y-90-Y,x-X)})}};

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
const path=(t,W,H)=>{const b=beats;if(t<b.fall){const f=into((t-b.punch+.06)/(b.fall-b.punch+.06));return{x:mix(W*.6,W*.47,f),y:mix(H*.27,H*.59,f),w:22+346*f,p:[.5,.5],r:-.85+1.25*f,f}}
 const s=t-b.fall,q=max(0,t-b.away+.1)/(b.freeze-b.away+.1),z=1+22*q**2.6,k=1-1/z,w0=368+64*ease(s/.5);return{x:mix(W*.47+sin(s*9)*5,W*.5,k),y:mix(H*.59-14*sin(cl(s/.45)*PI),H*.665,k),w:w0/z,p:[.5,.5],r:.4-.16*s+.7*k,f:1,z,k}};
function sky(g,t,o){const{W,H,A}=o,C=A.chest,b=beats,hx=W*.6,hy=H*.27,pu=ease((t-b.punch)/.6),c=path(t,W,H),fall=c.f;g.translate(...jolt(t,.6+4*fall));skyBack(g,t,o,pu,fall**1.5);
 if(t<b.punch){const u=t/b.punch;flames(g,t,{A,n:26,seed:5,speed:2.4,curl:.12,from:i=>{const f=i/26*TAU;return[hx+cos(f)*4,hy+sin(f)*4,f,26+50*u*h(i),1.5+3*u]}});glow(g,hx,hy,34,34,tint(C.main,'#ffffff',.7),.9)}
 if(t>b.punch-.08){const{x,y,w}=c,an=Math.atan2(hy-60-y,hx+20-x),far=max(.7,hypot(hx-x,hy-60-y)/w*1.25+.35),ds=cl((t-b.fall+.25)/.25);
  glow(g,x,y,w*1.35,w*1.35,C.main,.75);column(g,t,A,c,ds);
  flames(g,t,{A,n:70,seed:31,speed:2.1,curl:.07,core:.5,deep:ds,from:i=>{const e=along(edge(A),(i+h(i))/70),p=spot(A.im.closed,c,[mix(e[0],.5,.1),mix(e[1],.5,.1)]),aim=Math.atan2(hy-40-p[1],hx+20-p[0]);return[p[0],p[1],mix(aim,UP,ds)+(h(i*3)-.5)*.32,w*mix(far*(.45+.75*h(i*2.9)),.6+1.1*h(i*2.9),ds),w*(.014+.045*h(i*6.1)**1.3)]}});
  hotChest(g,t,A,c,.7);bow(g,t,A,c,cl((w-60)/200));
  sparks(g,t,{A,n:46,w:1.6,at:(i,dt)=>{const u=fr((t-dt)*(1.3+h(i))+h(i*3)),f=h(i*7)*TAU,r=w*(.4+2.2*u*u);return u<.05?null:[x+cos(f)*r,y+sin(f)*r,sin(u*PI)]}})}}
const UP=-PI/2+.3;
// a steady torn column behind it, so the bright threads can move without the whole screen flickering
const column=(g,t,A,c,a)=>fillWith(g,A.chest.deep,.8*a,()=>{for(let i=0;i<46;i++){const e=along(edge(A),h(i*3.7)*.6),p=spot(A.im.closed,c,e),L=c.w*1.6;dab(g,f=>[p[0]+cos(UP)*f*L+sin(f*5+i-t*5)*.022*c.w*f,p[1]+.07*c.w+sin(UP)*f*L],0,1.15,c.w*(.022+.05*h(i*5.3)),i,7)}});
// air burning on the leading corner, wrapping back over the sides
const bow=(g,t,A,o,a)=>a>.02&&flames(g,t,{A,n:54,seed:51,speed:2.6,curl:.1,core:.7,a,from:i=>{const side=i%2?1:-1,q=h(i*3.7),f=A.chest.foot,p=spot(A.im.closed,o,side>0?[mix(.7,1.02,q),mix(f+.06,.55,q)]:[mix(.7,-.02,q),mix(f+.06,.72,q)]);return[p[0],p[1]+6,UP+side*mix(1.15,.2,q),o.w*(.16+.4*h(i*2.1)),o.w*(.012+.022*h(i*5))]}});
function fall(g,t0,o){const{W,H,A}=o,C=A.chest,b=beats,fz=cl((t0-b.freeze)/(b.hit-b.freeze)),t=t0<b.freeze?t0:b.freeze+(t0-b.freeze)*.12,s=t-b.fall,k=smooth(s/(b.freeze-b.fall)),c=path(t,W,H),tilt=300*(1-k)**1.5,x=W*.5,y=H*.7;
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
 flames(g,t,{A,n:70,seed:31,speed:2.1,curl:.07*(1-d*.6),core:.5,deep:1-d,from:i=>{const e=along(edge(A),(i+h(i))/70),p=spot(A.im.closed,c,[mix(e[0],.5,.1),mix(e[1],.5,.1)]);return[p[0],p[1],dir+(h(i*3)-.5)*mix(.32,.1,d),mix(w*(.6+1.1*h(i*2.9)),hypot(c.x-W*.66,c.y+60)*(.25+.8*h(i*2.9)),d),max(w*(.014+.045*h(i*6.1)**1.3),d*(1+3.6*h(i*6.1)))]}});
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
const footY=(A,w,sy=1)=>(A.chest.foot-.5)*w*A.im.closed.height/A.im.closed.width*sy;
const stones=(g,x,y,n,q,s,tone,B)=>{for(let i=0;i<n;i++){const an=B[0]+(h(i*3.3+q)-.5)*B[1],v=(90+360*h(i*5.1+q))*(.8+s*1.6);rock(g,x+cos(an)*v,y+sin(an)*v,2.5+20*h(i*7.7+q)**4+3*h(i),i+s*3,i*11+q,{...tone,from:Math.atan2(-sin(an),-cos(an))})}};
function inkHit(g,t,{W,H,A}){const C=A.chest,s=t-beats.hit,b=floor(s*12+.01),mid=tint(C.main,C.deep,.55),hi=tint(C.main,'#ffffff',.82),x=W*.36,y=H*.745,k=1+.35*s;g.fillStyle=mid;g.fillRect(0,0,W,H);g.translate(...jolt(t,5));g.translate(x,y);g.scale(k,k);g.rotate(-.1);g.translate(-x,-y);
 const o={x:W*.53,y:y-footY(A,486,.92)-6,w:486,p:[.5,.5],r:.3,sx:1.05,sy:.92},F=-1.02;
 fillWith(g,INK,1,()=>thrown(g,o.x+30,o.y-20,[[F,.5,13,90,620],[F-.55,.3,3,30,380]],3,b,120,1.7));fillWith(g,hi,.95,()=>thrown(g,o.x+30,o.y-20,[[F,.5,1,34,520]],27,b,150,.7));
 // the ground, black, struck down where it lands
 fillWith(g,INK,1,()=>{g.moveTo(-120,y-46);for(let i=0;i<=30;i++){const u=i/30,X=-120+u*(W+260),d=abs(X-x)/W;g.lineTo(X,y+20-46*min(1,d*1.3)-26*h(i*3.1)*cl(d*3))}g.lineTo(W+140,H+160);g.lineTo(-120,H+160)});
 fillWith(g,mid,1,()=>chasms(g,x,y+16,W,H,17,5));fillWith(g,INK,1,()=>chasms(g,x+3,y+18,W,H,9,5,11,.7));
 rimmed(g,A,o,'hit',[[INK,9],[PALE,4,1],[INK,1.5]]);
 // stone splashing low and wide, everything gathered at the point of contact
 fillWith(g,INK,1,()=>thrown(g,x,y+10,[[PI+.34,.5,8,70,330],[-.3,.36,6,60,360]],41,b,16,.8));fillWith(g,hi,1,()=>thrown(g,x,y+6,[[PI+.3,.6,0,46,230],[-.26,.45,0,40,250]],57,b,8,.8));stones(g,x,y,24,3,s,{lit:mid,mid:INK,dark:INK},[-PI/2-.2,2.7])}
function inkClose(g,t,{W,H,A}){const C=A.chest,s=t-beats.reverse,b=floor(s*12+.01),hi=tint(C.main,'#ffffff',.85),x=W*.3,y=H*.74,k=1.07-.6*s;g.fillStyle=INK;g.fillRect(0,0,W,H);g.translate(...jolt(t,4));g.translate(x,y);g.scale(k,k);g.rotate(-.1);g.translate(-x,-y);
 const w=640,o={x:W*.63,y:y-footY(A,w,1)+6,w,p:[.5,.5],r:.3},F=-1.02;
 fillWith(g,C.deep,1,()=>thrown(g,W*.75,H*.2,[[F,.5,9,40,560]],3,b,90,2));fillWith(g,C.main,1,()=>thrown(g,W*.7,H*.24,[[F,.5,5,80,560]],13,b,90,1));
 rimmed(g,A,o,'close',[[C.main,11,1],[INK,5],[hi,3,1]]);
 fillWith(g,INK,1,()=>{g.moveTo(-120,y+4);for(let i=0;i<=30;i++){const X=-120+i/30*(W+260);g.lineTo(X,y+14-22*h(i*3.1)*cl(abs(X-x)/W*2.4))}g.lineTo(W+140,H+160);g.lineTo(-120,H+160)});
 fillWith(g,C.main,1,()=>chasms(g,x,y+14,W,H,15,5));fillWith(g,hi,1,()=>chasms(g,x,y+14,W,H,6,5,11,.6));
 fillWith(g,C.main,1,()=>thrown(g,x,y+8,[[PI+.42,.6,7,60,300],[-.34,.4,6,60,380]],41,b,14,.8));fillWith(g,hi,1,()=>thrown(g,x,y+6,[[PI+.4,.8,3,70,210],[-.34,.6,3,60,260],[-PI/2,1.4,0,40,110]],57,b,6,.6));stones(g,x,y,26,9,s+.08,{lit:hi,mid:C.deep,dark:INK},[-PI/2-.2,2.7])}
function inkWide(g,t,{W,H,A}){const C=A.chest,s=t-beats.wide,b=floor(s*12+.01),hi=tint(C.main,'#ffffff',.85),x=W*.47,y=H*.545,k=1+.5*s;g.fillStyle=INK;g.fillRect(-W,-H,W*3,H*3);g.save();g.translate(...jolt(t,3));g.translate(x,y);g.scale(k,k);g.rotate(-.07);g.translate(-x,-y);
 const o={x:W*.52,y:y-footY(A,318)+6,w:318,p:[.5,.5],r:.13},F=-1.12;
 fillWith(g,C.deep,1,()=>thrown(g,o.x+20,o.y,[[F,.75,14,60,520]],3,b,90,1.7));fillWith(g,C.main,1,()=>thrown(g,o.x+20,o.y,[[F,.7,8,110,480]],13,b,100,.9));fillWith(g,hi,1,()=>thrown(g,o.x+20,o.y,[[F,.6,0,46,420]],23,b,120,.8));
 const gy=X=>y-10-(X<x?.03:.05)*abs(X-x);fillWith(g,tint(C.deep,INK,.45),1,()=>{g.moveTo(-160,gy(-160));for(let i=0;i<=34;i++){const X=-160+i/34*(W+340);g.lineTo(X,gy(X)-11*h(i*3.1))}g.lineTo(W+180,H+200);g.lineTo(-160,H+200)});
 // short marks that follow the slope of the ground
 fillWith(g,INK,.85,()=>{for(let i=0;i<130;i++){const v=h(i*2.7)**.7,f=h(i*4.1)*1.6-.8,X=x+f*W*(.2+v*1.3),Y=y+(H-y+40)*v,l=(14+70*h(i*3))*v+4;dab(g,u=>[X+(X-x)*.16*u*v+(h(i)-.5)*l*u,Y+l*.35*u],0,1,.5+3*v*h(i*5),i+b,4)}});
 fillWith(g,INK,1,()=>chasms(g,x,y+2,W,H,52,31,10));fillWith(g,C.main,1,()=>chasms(g,x,y+2,W,H,14,31,10,.62));fillWith(g,hi,1,()=>chasms(g,x,y+2,W,H,5,31,10,.4));
 rimmed(g,A,o,'wide',[[C.main,8,1],[INK,3.4],[hi,2.2,1]]);
 fillWith(g,INK,1,()=>thrown(g,x,y+16,[[PI+.25,.4,8,30,190],[-.22,.4,8,30,200]],41,b,30,.8));fillWith(g,hi,1,()=>thrown(g,x,y+10,[[PI+.3,.6,0,60,190],[-.28,.6,0,60,210]],57,b,30,.7));
 for(const[X,Y,r,q]of[[-6,H*.8,74,3],[W+14,H*.71,58,17],[W*.8,H*.95,40,29],[W*.16,H*.46,17,41],[W*.9,H*.4,22,53]])rock(g,X+(X-x)*s*1.6,Y+(Y-y)*s*1.2,r,q+s*2,q,{lit:hi,mid:C.deep,dark:INK,from:Math.atan2(y-Y,x-X)});g.restore()}
// the drawing rips away in strips along the force and shows what is under it. e 0..1
const tear=(g,e,{W,H},an,paintIt)=>{if(e>=1)return;g.save();g.beginPath();const c=cos(an),s=sin(an),N=64,D=hypot(W,H);for(let k=0;k<N;k++){const d=cl(1-(e*1.5-h(k*3.7)*.5)),off=((k+(h(k*7.3)-.5)*1.6)/(N-1)-.5)*D*1.1,go=(1-d)**1.3*D*(.35+.6*h(k)),wd=D/N*(1.5+2.6*h(k*5.1)**2)*d**1.3,Q=D*(.5+2.3*d);if(d<=.02)continue;dab(g,u=>[W/2-s*off+c*((u-.5)*Q+go+(h(k*2.9)-.5)*D*.5*(1-d)),H/2+c*off+s*((u-.5)*Q+go+(h(k*2.9)-.5)*D*.5*(1-d))],0,1,wd,k*5,10)}g.clip();g.translate(c*e*e*90,s*e*e*90);paintIt();g.restore()};

// the long hold, and the box giving way
function hold(g,t,{W,H,A}){const C=A.chest,b=beats,s=t-b.hold,k=s/(b.hot-b.hold),heat=.3+.7*smooth((t-b.hold-.25)/(b.burst-b.hold-.3)),close=t>=b.hot,sq=(t-b.hot)/(b.burst-b.hot),br=cl((t-b.breath)/(b.burst-b.breath)),x=W*.5,y=H*.7,cam={z:1,x,y:y-60,px:-10*sin(s*.9),py:0},J=jolt(t,close?1.6*into(sq):6*exp(-s*5)+.7+2*heat**4);
 g.translate(...J);let z=mix(.8,1.12,smooth(k*.95)*.75+.25*k);g.save();
 if(close){const G=spot(A.im.closed,pose(W,H,A,s),C.gem);z=2.05+.28*into(sq);g.translate(W*.5,H*.47);g.rotate(-.1+.03*sq);g.scale(z,z);g.translate(-G[0],-G[1]-10);cam.x=G[0];cam.y=G[1]+10}else{g.translate(x,y-60);g.scale(z,z);g.translate(-x,60-y)}cam.z=z;
 const o=pose(W,H,A,s),cr=mix(.72,1,ease(s/.5));
 land(g,t,A,{W,H,x,y,cam,crack:cr,heat,trail:max(0,1-s*.75)});
 const front=ease(s/.75);if(front<1)for(const[c,a,q]of[['#8d6a68',.6,5],[tint(DUSK.edge,C.main,.35),.5,45]])dust(g,t,{x,y:y+10,R:W*(.3+1.5*front),n:120,c,a:a*(1-front)**.7,seed:q,w:4+7*front,lift:.08+.2*front});for(const[c,a,q,l]of[['#59424f',.7,3,.5],[tint('#9a7672',C.main,.2),.42,33,.42],[tint(C.main,PALE,.3),.35,63,.3]])dust(g,t,{x,y:y+6,R:W*(.32+.5*ease(s/1.1)),n:110,c,a:a*(1-.65*k),seed:q,w:5,lift:l*(.4+.6*ease(s/.6))});
 debris(g,t,A,{W,x,y,s:s+.12,n:30,z0:0,z1:.45,seed:3,heat});
 plates(g,A,{x,y:y-4,R:W*.42,up:ease((s+.12)/.25),front:0,heat});
 glow(g,o.x,o.y,o.w*(.9+.25*heat),o.w*.85,C.main,.35+.45*heat);
 chestFire(g,t,A,o,{n:close?30:44,from:-.02,to:.62,len:.3+.42*heat,w:.02+.012*heat,spread:.7,seed:71,speed:close?.95:.75+.6*heat,a:close?.7:.9,deep:close?1:.35});
 shell(g,t,A,o,smooth((t-b.hot+.3)/(b.burst-b.hot+.3)),heat);
 chestFire(g,t,A,o,{n:16,from:.55,to:1.05,len:.2+.25*heat,w:.012+.008*heat,spread:.6,seed:83,speed:.8+heat,a:.8});
 plates(g,A,{x,y:y+6,R:W*.42,up:ease((s+.12)/.25),front:1,heat,seed:9});reach(g,t,A,{x,y:y+8,W,grow:cr,heat});
 dust(g,t,{x,y:y+34,R:W*(.4+.35*ease(s/.9)),n:120,c:'#5f4850',a:.6*(1-.7*k),seed:19,w:5.5,lift:.2});
 sparks(g,t,{A,n:44,at:(i,dt)=>{const T=(t-dt)*(.35+.5*heat),u=fr(T*(.5+h(i))+h(i*3)),X=x+(h(i*7)-.5)*W*.85;return[X+sin(u*7+i)*16,y+10-u*330]}});
 if(!close){debris(g,t,A,{W,x,y,s:s+.12,n:13,z0:.5,z1:.98,seed:29,heat});place(g,t,cam,{W,H,A,heat,front:1});shade(g,W,H,.3)}g.restore();if(br>0){g.globalAlpha=.16*smooth(br*1.5);g.fillStyle=INK;g.fillRect(-20,-20,W+40,H+40);g.globalAlpha=1;const p=[W*.5,H*.47];glow(g,...p,150*(1-br)+30,150*(1-br)+30,tint(C.main,'#ffffff',.5),.8)}}
const pose=(W,H,A,s)=>({x:W*.5,y:H*.7+14-abs(sin(cl(s/.3)*PI))*5*(1-cl(s/.3)),w:286,p:[.5,A.chest.foot],r:-.13+.02*exp(-s*6)*sin(s*40),sy:1-.1*exp(-s*9)});
// the box in its pieces, pushed apart by v (0 whole, 1 just before it goes), light behind them
function shell(g,t,A,o,v,heat){if(v<=.01)return hotChest(g,t,A,o,heat*.8);const img=A.im.closed,G=A.chest.gem;put(g,img,o);g.save();g.globalCompositeOperation='lighter';put(g,inkOf(A),{...o,a:1});put(g,inkOf(A),{...o,a:.8*v});put(g,img,{...o,a:1});g.restore(); for(const P of PIECES){const d=hypot(P.c[0]-G[0],P.c[1]-G[1]),m=smooth(v*2.1-d*1.3)*(.55+.45*v),c=spot(img,o,[P.c[0]+(P.c[0]-G[0])*.075*m,P.c[1]+(P.c[1]-G[1])*.075*m]),j=m*1.1;piece(g,img,P,{x:c[0]+sin(t*61+P.k*2.1)*j*.6,y:c[1]+sin(t*53+P.k*3.7)*j*.6,w:o.w*(1-.018*m),r:(o.r||0)+(h(P.k*3)-.5)*.07*m,sy:o.sy,hot:.1+.2*heat})}
 const p=spot(img,o,G);g.save();g.globalCompositeOperation='lighter';glow(g,...p,o.w*.5*v,o.w*.5*v,A.chest.main,.42*v);g.restore();
 flames(g,t,{A,n:26,seed:131,speed:2.2,curl:.12,core:.9,a:cl(v*1.4),from:k=>{const P=PIECES[floor(h(k*3.3)*PIECES.length)],e=P.v[floor(h(k*5.1)*P.v.length)],c=spot(img,o,[mix(G[0],e[0],.8),mix(G[1],e[1],.8)]),a=Math.atan2(c[1]-p[1],c[0]-p[0]);return[c[0],c[1],a,o.w*(.08+.24*h(k*2.9))*v,o.w*.009*(.5+h(k))]}})}

// it goes: two drawings, then they rip upwards and the pieces come past you with the item standing there
const flying=(A,o,P,e,z0=1)=>{const img=A.im.closed,c=spot(img,o,P.c),z=h(P.k*3.7+1),a=Math.atan2(c[1]-(o.y-110),c[0]-o.x)+(h(P.k*9)-.5)*.5,m=1+e*(.4+7*z**3),d=e*(170+430*z);return{P,x:c[0]+cos(a)*d,y:c[1]+sin(a)*d*1.05-20*e,w:o.w*z0*m,r:o.r+(h(P.k*5)-.5)*e*3.2,sx:cos(e*(h(P.k*2)-.3)*2.4),sy:cos(e*(h(P.k*8)-.5)*2.2),z,a}};
const pieces=(g,A,o,list,W,H,{ink=0,hot=0,streak=0,cx,cy})=>{const C=A.chest,img=ink?inkOf(A):A.im.closed,hi=tint(C.main,'#ffffff',.8),rim=edge(A).map(e=>[.5+(e[0]-.5)*.93,.5+(e[1]-.5)*.93]);for(const p of list.sort((a,b)=>a.z-b.z)){if(p.x<-p.w*.3||p.x>W+p.w*.3||p.y<-p.w*.3||p.y>H+p.w*.3)continue;const k=p.P.k,th=min(26,p.w*.009*(1+p.z)),a=Math.atan2(p.y-cy,p.x-cx);
  if(streak>.02)for(const[c,n,w]of[[C.deep,12,1.1],[C.main,12,.5],[hi,4,.3]])fillWith(g,c,.9*streak,()=>{for(let i=0;i<n;i++){const O=(h(i*1.7+k+n*w)-.5)*min(p.w,700)*.17,l=min(hypot(p.x-cx,p.y-cy)-105,min(p.w,700)*(.05+.4*h(i*3+k+w)**1.6));if(l<8)continue;dab(g,u=>[p.x-cos(a)*l*u-sin(a)*O,p.y-sin(a)*l*u+cos(a)*O],0,1,min(p.w,700)*.0065*w*(.3+h(i)),i+k)}});
  const V=p.P.v.map(v=>pull(rim,v)),q=p.w*img.height/img.width,c=cos(p.r),n=sin(p.r);for(const[c0,D]of[[ink?(ink>1?INK:hi):tint(INK,C.deep,.22),1],[ink?INK:C.main,ink?.5:.22]])fillWith(g,c0,1,()=>V.forEach((v,i)=>{const X=(v[0]-p.P.c[0])*p.w*p.sx,Y=(v[1]-p.P.c[1])*q*p.sy;g[i?'lineTo':'moveTo'](p.x-cos(a)*th*D+X*c-Y*n,p.y-sin(a)*th*D+X*n+Y*c)}));
  piece(g,img,p.P,{x:p.x,y:p.y,w:p.w,r:p.r,sx:p.sx,sy:p.sy,hot})}};
function inkBreak(g,t,{W,H,A}){const C=A.chest,s=t-beats.burst,b=floor(s*12+.01),hi=tint(C.main,'#ffffff',.85),o={...pose(W,H,A,9),x:W*.5,y:H*.72,w:430,r:-.2},cx=W*.47,cy=o.y-150;g.fillStyle=tint(C.deep,INK,.4);g.fillRect(0,0,W,H);g.translate(...jolt(t,4));
 const B=[[-1.95,.5,1],[-1.05,.34,1],[-.1,.24,.7],[2.75,.3,.75]];fillWith(g,INK,1,()=>thrown(g,cx,cy,[[-1.5,.3,8,30,640],[-.55,.34,7,30,560],[3.5,.4,7,30,560],[1.6,1.1,9,30,420]],53,b,70,2.6));fillWith(g,C.deep,1,()=>thrown(g,cx,cy,B.map(([a,p,l])=>[a,p,6,20,620*l]),3,b,60,2));fillWith(g,C.main,1,()=>thrown(g,cx,cy,B.map(([a,p,l])=>[a,p*.9,4,40,580*l]),13,b,50,1.3));fillWith(g,hi,1,()=>thrown(g,cx,cy,B.map(([a,p,l])=>[a,p*.7,2,22,470*l]),23,b,40,1));
 pieces(g,A,o,PIECES.map(P=>flying(A,o,P,.07+.5*s)),W,H,{ink:1,cx,cy})}
function inkItem(g,t,{W,H,A}){const C=A.chest,s=t-beats.crop,b=floor(s*12+.01),hi=tint(C.main,'#ffffff',.85),bg=tint(C.deep,INK,.72),k=1+.5*s,x=W*.4,y=H*.86,F=-PI/2+.24;g.fillStyle=bg;g.fillRect(-W,-H,W*3,H*3);g.save();g.translate(...jolt(t,3));g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
 fillWith(g,INK,1,()=>thrown(g,x+40,H*.5,[[F-.5,.45,9,40,640],[F+.62,.42,8,40,640],[F+PI-.4,.7,4,30,360]],3,b,90,2.4));fillWith(g,C.main,1,()=>thrown(g,x+40,H*.5,[[F-.14,.32,5,80,640],[F+.9,.2,1,26,420],[F-.95,.2,1,26,420]],13,b,70,1));fillWith(g,hi,1,()=>thrown(g,x,y-10,[[F-.9,.5,0,40,250],[F+.9,.5,0,40,250]],33,b,14,.9));
 const I={x,y,w:262,p:A.item.tip,r:PI+.24};put(g,A.im.itemInk,{...I,w:270,y:y+4});put(g,A.im.itemInk,I);fillWith(g,INK,1,()=>{g.moveTo(-90,y-4);for(let i=0;i<=24;i++)g.lineTo(-90+i/24*(W+180),y-4+14*sin(i*.6)-20*h(i*3.1));g.lineTo(W+90,H+200);g.lineTo(-90,H+200)});fillWith(g,C.main,1,()=>chasms(g,x,y+4,W,H*1.12,16,31,9));fillWith(g,hi,1,()=>chasms(g,x,y+4,W,H*1.12,5,31,9,.5));
 const o={...pose(W,H,A,9),w:300};pieces(g,A,o,PIECES.filter(P=>h(P.k*3.7+1)>.3).map(P=>flying(A,o,P,.55+.9*s,1.15)),W,H,{ink:2,cx:x,cy:H*.5});g.restore()}
function release(g,t,{W,H,A}){const C=A.chest,b=beats,x=W*.5,y=H*.7,o=pose(W,H,A,9),q=t-b.item,set=smooth(q/(b.still-b.item));
 g.save();g.translate(...jolt(t,7*exp(-q*4.5)));const zz=1.18-.14*ease(q/.95);g.translate(x,y-60);g.scale(zz,zz);g.translate(-x,60-y);const heat=mix(.62,.5,set),cam={z:zz,x,y:y-60,px:8*sin(q*.8)*set,py:0};land(g,t,A,{W,H,x,y,cam,crack:1,heat});
 glow(g,x,y-150,300,340,C.main,mix(.36,.26,set));debris(g,t,A,{W,x,y,s:1.1+q*.4,n:26,z0:0,z1:.42,seed:3,heat,out:q*.22*(1-set)+.08*set});
 dust(g,t,{x,y,R:W*(.35+.5*ease(q/.8)),n:130,c:tint('#9a7672',C.main,.25),a:.5*(1-.6*set),seed:5,w:4.5});
 const front=ease(q/.7);if(front<1)dust(g,t,{x,y:y+10,R:W*(.3+1.4*front),n:110,c:tint(DUSK.edge,C.main,.35),a:.5*(1-front)**.7,seed:45,w:4+6*front,lift:.08+.2*front});
 plates(g,A,{x,y:y-4,R:W*.42,up:1,front:0,heat});item(g,t,A,{x:x-14,y:y+12,q,set,W});plates(g,A,{x,y:y+6,R:W*.42,up:1,front:1,heat,seed:9});reach(g,t,A,{x,y:y+8,W,grow:1,heat:heat*.8});
 dust(g,t,{x,y:y+30,R:W*(.35+.4*ease(q/.8)),n:90,c:'#6d5258',a:.45*(1-.5*set),seed:19,w:5,lift:.07});
 sparks(g,t,{A,n:54,at:(i,dt)=>{const T=t-dt,u=fr(T*(.22+.3*h(i))+h(i*3)),X=x+(i%2?1:-1)*(.16+.36*h(i*7))*W*(.8+.4*u);return[X+sin(T*1.7+i)*14+u*18,y+16-u*(250+250*h(i*5)),sin(u*PI)**.5]},a:.95});
 if(q<.9)pieces(g,A,o,PIECES.map(P=>flying(A,o,P,.3+1.45*q+q*q*5)),W,H,{hot:.45*cl(1-q*1.4),streak:cl(1-q*1.7),cx:o.x,cy:o.y-110});
 debris(g,t,A,{W,x,y,s:1.1+q*.3,n:11,z0:.55,z1:1,seed:29,heat:1,out:q*1.5+q*q*2});place(g,t,cam,{W,H,A,heat,front:1});g.restore();shade(g,W,H,mix(.3,.62,set))}
// the item standing in the crater, point down
function item(g,t,A,{x,y,q,set,W}){const I=A.im.item,C=A.item,w=128,Hh=w*I.height/I.width,r=PI+.24+.05*exp(-q*5)*sin(q*34)+sin(t*1.7)*.004,o={x,y,w,p:C.tip,r},len=(C.grip[1]-C.tip[1])*.84,F={chest:C},at=(f,s)=>spot(I,o,[.5+s,C.tip[1]+len*f]);
 glow(g,...at(.45,0),150,230,C.main,.55);
 const wind=-PI/2+.32+.1*sin(t*1.3);flames(g,t,{A:F,n:40,seed:91,speed:.85,curl:.14,core:.4,a:.85,from:k=>{const f=(k+h(k))/40,p=at(f,(k%2?.17:-.17)*(.5+.5*h(k*3)));return[p[0],p[1],wind+(h(k*5)-.5)*.55,(38+92*h(k*2.9))*(1.2-.4*f),2+4.6*h(k*6.1)]}});
 put(g,I,o);g.save();g.globalCompositeOperation='lighter';put(g,I,{...o,a:mix(.7,.12,set)+.08*sin(t*7)});
 const u=1.3-fr(t*.6)*1.6;for(const[d,a]of[[.13,.18],[.07,.24],[.03,.3]]){g.save();g.beginPath();const P=[at(u-d,-.6),at(u-d,.6),at(u+d,.6),at(u+d,-.6)];P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.clip();put(g,I,{...o,a});g.restore()}g.restore();
 // licks that cross the blade's own edge, and light where it bites the ground
 flames(g,t,{A:F,n:14,seed:117,speed:.95,curl:.2,core:.8,a:.9,from:k=>{const f=.04+.9*(k+h(k))/14,p=at(f,k%2?.2:-.2);return[p[0],p[1],wind+(k%2?-.35:.45),46+60*h(k*2.9),1.6+2.2*h(k*6)]}});glow(g,x,y-6,70,34,tint(C.main,'#ffffff',.55),.75)}

const inked=(g,f,t,o)=>{g.save();f(g,t,o);g.restore()};
export function draw(g,t,o){const b=beats,{W,H}=o;g.save();if(t<b.fall)sky(g,t,o);else if(t<b.hit)fall(g,t,o);else if(t<b.reverse)inkHit(g,t,o);else if(t<b.wide)inkClose(g,t,o);else if(t<b.hold)inkWide(g,t,o);
 else if(t<b.burst){hold(g,t,o);tear(g,.12+(t-b.hold)/.22,o,-1.12,()=>inkWide(g,b.hold-.001+(t-b.hold)*.3,o))}
 else if(t<b.crop)inkBreak(g,t,o);else if(t<b.item)inkItem(g,t,o);else{release(g,t,o);tear(g,.12+(t-b.item)/.22,o,-PI/2+.24,()=>inkItem(g,b.item-.001+(t-b.item)*.3,o))}g.restore()}
