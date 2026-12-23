// Dresses the app for a season. Only Christmas so far: 1 December to Epiphany, 6 January. The scenes and the snow are drawn here; the lights, ornaments and settled snow are small pictures made with tools/xmas.
export const seasonOf=(d=new Date())=>{const m=d.getMonth()+1,n=d.getDate();return m===12||m===1&&n<=6?'christmas':''};
const calm=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};

const rnd=(a=1,b=0)=>b+(a-b)*Math.random(),light=()=>!matchMedia('(prefers-color-scheme:dark)').matches;
const disc=(n,...s)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),q=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);s.forEach(([o,k])=>q.addColorStop(o,k));x.fillStyle=q;x.fillRect(0,0,n,n);return c};

/* ---------- falling snow: one small canvas, stopped whenever nobody can see it ---------- */
let cv=null,g=null,host=null,flakes=[],raf=0,last=0,W=0,H=0,K=1,pull=0,dots=null,hand=null;
// far flakes are small and crisp, near ones large and out of focus, the way a camera sees them
const born=any=>{const z=Math.random()**1.7;return{x:Math.random()*W,y:any?Math.random()*H:-10,z,k:z>.72?2:z>.3?1:0,r:1.2+z*4.2,v:20+z*46,a:z>.72?.34:.42+z*.55,p:Math.random()*7,s:.5+Math.random()*.9,q:3+z*8,dx:0,dy:0}};
function size(){if(!host)return;W=host.clientWidth;H=host.clientHeight;K=Math.min(1.5,devicePixelRatio||1);cv.width=W*K;cv.height=H*K;flakes=Array.from({length:Math.min(78,Math.round(W*H/5000))},()=>born(true))}
function draw(t){raf=requestAnimationFrame(draw);const busy=Math.abs(pull)>.4||hand&&t-hand.t<900;if(!busy&&t-last<30)return;const dt=Math.min(.08,(t-last)/1e3);last=t; // about 30 a second is plenty for snow, and kind to the battery; smoother while you touch it
  const T=t/1e3,gust=9*Math.sin(T*.16)+6*Math.sin(T*.41+1);pull*=Math.pow(.86,dt*33);g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,W,H);const slow=Math.pow(.2,dt);
  for(const f of flakes){const air=gust+7*Math.sin(f.y*.011+T*.5+f.x*.006); // the breeze differs from place to place
    if(hand&&t-hand.t<260){const x=f.x-hand.x,y=f.y-hand.y,d=x*x+y*y;if(d<8100){const k=(1-d/8100)*(.5+f.z);f.dx+=hand.vx*k*.5+x*k*.8;f.dy+=hand.vy*k*.35+y*k*.5}}
    f.dx*=slow;f.dy*=slow;const vy=f.v*dt-pull*(.22+f.z*.75)+f.dy*dt;f.y+=vy;f.x+=(air*(.35+f.z)+Math.sin(T*f.s*2+f.p)*f.q+f.dx)*dt;
    if(f.y>H+10)Object.assign(f,born());else if(f.y<-60)f.y=H+4;if(f.x<-10)f.x=W+8;else if(f.x>W+10)f.x=-8;
    const long=Math.min(3,1+Math.max(0,Math.abs(vy)-f.v*dt-2)*.16);g.globalAlpha=f.a/Math.sqrt(long)*Math.min(1,Math.max(0,(H-f.y)/(H*.16)));g.drawImage(dots[f.k],f.x-f.r,f.y-f.r*long,f.r*2,f.r*2*long)}}
const go=()=>{cancelAnimationFrame(raf);raf=0;if(host&&!document.hidden&&!calm.matches){last=performance.now();raf=requestAnimationFrame(draw)}};
export function snow(el){ // give it an element to fall in, or nothing to stop
  if(calm.matches)el=null;if(el===host&&(!el||cv.isConnected))return;host=el;if(!el){cancelAnimationFrame(raf);raf=0;cv?.remove();return}
  if(!cv){cv=document.createElement('canvas');cv.id='snow';cv.setAttribute('aria-hidden','true');g=cv.getContext('2d');dots=[[.5,.95],[.3,.7],[.55,.5]].map(([o,m])=>disc(32,[0,'#fff'],[o,`rgba(255,255,255,${m})`],[1,'rgba(255,255,255,0)']));addEventListener('resize',()=>{size()});document.addEventListener('visibilitychange',go);calm.addEventListener?.('change',()=>calm.matches&&snow(null));
    addEventListener('pointermove',e=>{if(!cv.isConnected)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,t=performance.now(),h=hand&&t-hand.t<120?hand:{x,y,vx:0,vy:0,t:t-16},d=Math.max(8,t-h.t)/1e3;hand={x,y,vx:Math.max(-900,Math.min(900,(x-h.x)/d)),vy:Math.max(-900,Math.min(900,(y-h.y)/d)),t}},{passive:true})}
  el.append(cv);size();go()}
export const drift=d=>{pull=Math.max(-26,Math.min(26,pull+d*.12))}; // scrolling carries the snow along a little

/* ---------- the lights and the things that hang: soft 3D pieces from tools/xmas, each swinging on its own weight ---------- */
const art=typeof Image==='function'?new Image():{};let artOn=false;const wake=()=>{if(!art.src){art.onload=()=>{artOn=true;hum()};art.src='img/xmas.webp'}};
export const lights=()=>{wake();return'<canvas class="lights" aria-hidden="true"></canvas>'};
const KIND={star:4,bauble:5,bell:6,cane:7,hat:8,holly:9};
export const bauble=k=>`<i class="bauble" aria-hidden="true"><i class="orn" style="--n:${KIND[k]}"></i></i>`;
export const holly=`<i class="holly orn" style="--n:${KIND.holly}" aria-hidden="true"></i>`;
export const cap=(n,flip)=>`<i class="rime${flip?' flip':''}" style="--cap:url(img/cap${n}.webp)" aria-hidden="true"></i>`;
const GLOW=['255,190,90','255,84,72','96,226,140','110,160,255'];
let lc=null,lg=null,LW=0,LK=1,bulbs=[],spans=[],orns=[],lraf=0,llast=0,stir=0,halos=null,small=null,page=null,top0=0,tuck=false,clear=0;const LH=88;
function cord(){LW=Math.min(704,innerWidth);LK=Math.min(2,devicePixelRatio||1);small=null;clear=lc.offsetTop;lc.width=LW*LK;lc.height=LH*LK;lc.style.width=LW+'px';lg=lc.getContext('2d');const n=Math.max(3,Math.round(LW/132)),s=LW/n;let k=0;
  spans=Array.from({length:n},(_,i)=>({x:i*s,w:s,sag:[15,20,13,18][i%4],b:0,v:0}));bulbs=[];spans.forEach((q,i)=>{for(const u of[.14,.38,.62,.86])bulbs.push({q,u,c:k++%4,a:rnd(.1,-.1),v:0,p:rnd(60),s:rnd(.9,.45),hot:0})})}
function hum(){cancelAnimationFrame(lraf);lraf=0;if(!lc?.isConnected||document.hidden)return;llast=performance.now();if(calm.matches){lit(0);return}lraf=requestAnimationFrame(sway)}
function sway(t){if(!lc.isConnected){lraf=0;orns=[];return}lraf=requestAnimationFrame(sway);if(t-llast<(tuck?90:stir<.08?46:15))return;const dt=Math.min(.05,(t-llast)/1e3);llast=t;stir*=Math.pow(.25,dt);const T=t/1e3;
  for(const q of spans){q.v+=(-120*q.b-5*q.v)*dt;q.b+=q.v*dt}
  for(const b of bulbs){b.v+=(-46*b.a-1.7*b.v+.9*Math.sin(T*.9+b.p)+b.q.v*.05*(b.u-.5))*dt;b.a+=b.v*dt;b.hot*=Math.pow(.3,dt)}
  for(const o of orns){o.v+=(-30*o.a-1.15*o.v+.55*Math.sin(T*.8+o.p))*dt;o.a=Math.max(-.7,Math.min(.7,o.a+o.v*dt));o.el.style.transform=`rotate(${(o.a*57.3).toFixed(2)}deg)`}
  lit(T)}
function lit(T){if(!artOn)return;halos??=GLOW.map(c=>disc(48,[0,`rgba(${c},.62)`],[.22,`rgba(${c},.3)`],[.5,`rgba(${c},.09)`],[1,`rgba(${c},0)`]));small??=Array.from({length:8},(_,i)=>{const c=document.createElement('canvas');c.width=15*LK;c.height=30*LK;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(art,i*60,0,60,120,0,0,c.width,c.height);return c});lg.setTransform(LK,0,0,LK,0,0);lg.clearRect(0,0,LW,LH);const day=light(),at=(q,u)=>[q.x+q.w*u,3+4*(q.sag+q.b)*u*(1-u)];
  lg.lineCap='round';for(const[c,w,o]of[[day?'#24483a':'#1c3b30',2.4,0],['rgba(255,255,255,.16)',.8,-.5]]){lg.strokeStyle=c;lg.lineWidth=w;lg.beginPath();for(const q of spans){lg.moveTo(q.x,3+o);lg.quadraticCurveTo(q.x+q.w/2,3+o+2*(q.sag+q.b),q.x+q.w,3+o)}lg.stroke()}
  for(const b of bulbs){const[x,y]=at(b.q,b.u),pulse=.5+.5*Math.sin(T*b.s+b.p),dip=Math.max(0,Math.sin(T*b.s*.37+b.p*2)-.86)*5,f=Math.min(1,Math.max(.12,.62+.34*pulse-dip)+b.hot),h=30+b.hot*26,rot=(.5-b.u)*.42+b.a,cx=x-Math.sin(rot)*18,cy=y+Math.cos(rot)*18;b.x=cx;b.y=cy;
    lg.globalAlpha=f*(day?.5:.95);lg.drawImage(halos[b.c],cx-h,cy-h,h*2,h*2);lg.save();lg.translate(x,y-2);lg.rotate(rot);lg.globalAlpha=1;if(f<.97)lg.drawImage(small[b.c],-7.5,0,15,30);lg.globalAlpha=f;lg.drawImage(small[4+b.c],-7.5,0,15,30);lg.restore()}
  lg.globalAlpha=1}
const kick=(o,v)=>{o.v+=v;stir=1};
const shake=(c,k=.5)=>c?.animate([{transform:`scale(var(--f),1)`},{transform:`scale(var(--f),${k})`,offset:.04},{transform:`scale(var(--f),${k})`,offset:.3},{transform:`scale(var(--f),1)`}],{duration:7000,easing:'ease-in-out'});
export function hang(root){ // once a page with lights on it is up
  lc=root.querySelector('canvas.lights');if(!lc)return;orns=[...root.querySelectorAll('.bauble')].map((el,i)=>({el,a:rnd(.16,-.16),v:0,p:i*1.7,d:i%2?1:-1}));cord();top0=root.scrollTop;tuck=false;stir=1;hum();if(page===root)return;page=root;
  root.addEventListener('scroll',()=>{if(!lc.isConnected)return;const y=root.scrollTop,d=Math.max(-60,Math.min(60,y-top0));top0=y;tuck=y>140;lc.style.transform=`translateY(${-Math.min(40+clear,Math.max(0,y)*(clear?.8:.45)).toFixed(1)}px)`;if(calm.matches)return;stir=1;for(const q of spans)q.v-=d*1.5;bulbs.forEach((b,i)=>b.v+=d*.02*(i%2?1:-1)*(.6+b.s*.6));for(const o of orns)o.v+=d*.011*o.d;
    if(Math.abs(d)>22&&Math.random()<.3){const c=[...root.querySelectorAll('.rime')],e=c[Math.floor(rnd(c.length))];if(e)powder(e.getBoundingClientRect(),4)}},{passive:true});
  addEventListener('resize',()=>{if(lc.isConnected){cord();hum()}});document.addEventListener('visibilitychange',hum);
  const touch=(e,k)=>{if(!lc.isConnected||calm.matches)return;const r=lc.getBoundingClientRect();if(e.clientY-r.top>LH+10)return;for(const b of bulbs){const x=b.x+r.left-e.clientX,y=b.y+r.top-e.clientY,d=Math.hypot(x,y);if(d<(k?30:20)){const f=1-d/40;kick(b,k?(x<0?6:-6)*f:Math.max(-5,Math.min(5,-(e.movementX||0)*.5))*f);if(k)b.hot=1;b.q.v+=k?60*f:0}}};
  addEventListener('pointerdown',e=>{touch(e,1);const c=e.target.closest?.('.today,.pane');if(!c||!lc.isConnected||calm.matches)return;knock(c,e);const o=orns.find(o=>c.contains(o.el));if(o)kick(o,(e.clientX>innerWidth/2?1:-1)*3.4)},{passive:true});addEventListener('pointermove',e=>touch(e,0),{passive:true})}
function knock(el,e){const c=el.querySelector('.rime');if(!c||calm.matches)return;const r=c.getBoundingClientRect(),x=Math.max(r.left+30,Math.min(r.right-30,e.clientX));shake(c,.62);powder({left:x-46,width:92,top:r.top,height:r.height},13)}

/* the tab bar: snow resting on it, and one hat that hops to the tab you are on */
let hat=null,hatX=null;
export function dressTabs(on){const bar=document.querySelector('#tabbar');bar.querySelectorAll('.rime,.hat').forEach(x=>x.remove());hat=null;hatX=null;if(!on)return;wake();bar.insertAdjacentHTML('beforeend',cap(1)+`<i class="hat" aria-hidden="true"><i class="orn" style="--n:${KIND.hat}"></i></i>`);hat=bar.lastElementChild;hop();
  if(!bar.dataset.x){bar.dataset.x=1;bar.addEventListener('pointerdown',e=>e.target.closest('button')&&knock(bar,e),{passive:true});addEventListener('resize',()=>{hatX=null;hop()})}}
export function hop(){const b=hat&&document.querySelector('#tabbar [aria-current]');if(!b?.offsetWidth)return;const x=b.offsetLeft+b.offsetWidth/2,from=hatX;if(x===from)return;hatX=x;hat.style.transform=`translate(${x}px,0)`;if(from===null||calm.matches)return;const up=22+Math.min(20,Math.abs(x-from)*.08),lean=x>from?1:-1,at=(u,y,r,sx=1,sy=1)=>({transform:`translate(${from+(x-from)*u}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`});
  hat.animate([{...at(0,0,0),easing:'ease-out'},{...at(0,3,0,1.15,.8),offset:.12,easing:'cubic-bezier(.2,.6,.4,1)'},{...at(.5,-up,lean*16,.95,1.08),offset:.48,easing:'cubic-bezier(.6,0,.8,.4)'},{...at(1,2,0,1.18,.78),offset:.76,easing:'ease-out'},{...at(1,-3,lean*-5,.97,1.05),offset:.88,easing:'ease-in-out'},at(1,0,0)],{duration:620})}

/* ---------- loose snow: powder knocked off things, and crystals when you love a verse ---------- */
let fc=null,fg=null,bits=[],fraf=0,flast=0,puffs=null,star6=null;
const crystal=()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,32);x.strokeStyle='#fff';x.lineCap='round';x.shadowColor='rgba(120,170,220,.7)';x.shadowBlur=4;for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.lineWidth=3.6;x.beginPath();x.moveTo(0,0);x.lineTo(0,-26);x.stroke();x.lineWidth=2.8;x.beginPath();for(const[y,l]of[[-10,6],[-18,7]]){x.moveTo(-l,y-l*.75);x.lineTo(0,y);x.lineTo(l,y-l*.75)}x.stroke()}return c};
function toss(l){if(calm.matches)return;if(!fc){fc=document.createElement('canvas');fc.id='fleck';fc.setAttribute('aria-hidden','true');fg=fc.getContext('2d');puffs=[disc(32,[0,'#fff'],[.45,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']),disc(32,[0,'rgba(196,212,229,.95)'],[.4,'rgba(200,215,231,.75)'],[1,'rgba(200,215,231,0)'])];star6=crystal()}
  if(!fc.isConnected){const k=Math.min(2,devicePixelRatio||1);fc.width=innerWidth*k;fc.height=innerHeight*k;fg.setTransform(k,0,0,k,0,0);document.body.append(fc)}bits.push(...l);if(bits.length>160)bits.splice(0,bits.length-160);if(!fraf){flast=performance.now();fraf=requestAnimationFrame(fly)}}
function fly(t){const dt=Math.min(.04,(t-flast)/1e3);flast=t;fg.clearRect(0,0,innerWidth,innerHeight);const dust=puffs[document.body.classList.contains('paged')&&light()?1:0];
  bits=bits.filter(b=>(b.t+=dt)<b.life);for(const b of bits){const drag=Math.pow(b.drag,dt);b.vx=b.vx*drag+Math.sin(t/300+b.p)*b.w*dt;b.vy=b.vy*drag+b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const u=b.t/b.life;fg.globalAlpha=b.a*Math.min(1,b.t*14)*Math.min(1,(1-u)*2.6);if(b.six){fg.save();fg.translate(b.x,b.y);fg.rotate(b.p+b.t*b.spin);fg.scale(.35+.65*Math.abs(Math.cos(b.t*2.1+b.p)),1);fg.drawImage(star6,-b.r,-b.r,b.r*2,b.r*2);fg.restore()}else fg.drawImage(dust,b.x-b.r,b.y-b.r,b.r*2,b.r*2)}
  if(bits.length)fraf=requestAnimationFrame(fly);else{fraf=0;fc.remove()}}
const powder=(r,n)=>toss(Array.from({length:n},()=>({x:rnd(r.left+r.width,r.left),y:r.top+r.height*rnd(.9,.5),vx:rnd(46,-46),vy:rnd(10,-60),g:rnd(420,230),drag:.12,w:60,r:rnd(4.2,1.3),a:rnd(.95,.6),life:rnd(1.5,.8),t:0,p:rnd(6)})));
export function flurry(x,y){toss(Array.from({length:30},(_,i)=>{const a=rnd(6.283),six=i<9,v=rnd(six?330:420,120);return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,g:six?95:130,drag:six?.05:.035,w:six?120:70,r:six?rnd(11,6):rnd(4,1.4),a:six?1:.9,life:rnd(2.4,1.3),t:0,p:rnd(6),spin:rnd(2.4,-2.4),six}}))}

/* ---------- painted into the scenes, before the water is drawn, so all of it is reflected ---------- */
const lin=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,c])=>q.addColorStop(o,c));return q};
const halo=(g,x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);for(const[o,k]of[[0,1],[.2,.52],[.45,.17],[.72,.04]])q.addColorStop(o,c+Math.round(a*k*255).toString(16).padStart(2,'0'));q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
export function snowRidge(g,W,ridge,t,tint,R){ // snow lying along the top of a hill, thinner on the steep parts
  const deep=x=>{const s=Math.abs(ridge(x+3)-ridge(x-3));return Math.max(1.2,(5+t*9)*(1-Math.min(.75,s*.16))*(1+.45*Math.sin(x*.05+t*9)+.25*Math.sin(x*.13+2)))};
  g.beginPath();g.moveTo(0,ridge(0));for(let x=0;x<=W+2;x+=2)g.lineTo(x,ridge(x)-.4);for(let x=W+2;x>=0;x-=2)g.lineTo(x,ridge(x)+deep(x));g.closePath();g.fillStyle=tint;g.globalAlpha=.42+.38*t;g.fill();g.globalAlpha=1}
let LV=null;
function fir(g,x,y,h,R,dressed){ // a proper tree: seven tiers of drooping branches, snow on each
  const w=h*.31,n=7;g.fillStyle='#2a1c17';g.fillRect(x-h*.022,y-h*.1,h*.044,h*.11);if(dressed)halo(g,x,y-h*.45,h*.85,'#ffcf87',.3);
  const tier=i=>{const u=i/n,top=y-h+h*.83*u*.96,bot=top+h*(.17+.05*u),r=w*(.2+.8*((i+1)/n));return[top,bot,r]};
  for(let i=n-1;i>=0;i--){const[top,bot,r]=tier(i),k=5+i*2;g.beginPath();g.moveTo(x,top);g.quadraticCurveTo(x+r*.35,top+(bot-top)*.62,x+r,bot);for(let j=1;j<=k;j++){const a=x+r-2*r*j/k;g.quadraticCurveTo(a+r/k,bot+h*.022*(1-Math.abs(j/k-.5)),a,bot-(j<k?h*.012:0))}g.quadraticCurveTo(x-r*.35,top+(bot-top)*.62,x,top);
    g.fillStyle=lin(g,x-r,0,x+r,0,[0,'#1d4a38'],[.45,'#2c6a4c'],[1,'#123326']);g.fill();
    g.save();g.clip();g.fillStyle='rgba(236,244,250,.8)';for(const s of[-1,1]){g.beginPath();g.moveTo(x,top);g.quadraticCurveTo(x+s*r*.35,top+(bot-top)*.62,x+s*r*1.03,bot);g.quadraticCurveTo(x+s*r*.62,bot-(bot-top)*.2,x+s*r*.3,top+(bot-top)*.66);g.closePath();g.globalAlpha=s<0?.62:.4;g.fill()}g.restore();g.globalAlpha=1}
  if(!dressed)return;const C=['#ffdf9a','#ff7466','#ffdf9a','#9fd0ff','#ffc35c'];let k=0;
  for(let i=0;i<n;i++){const[top,bot,r]=tier(i),m=2+Math.round(i*.9);for(let j=0;j<m;j++){const u=m===1?.5:j/(m-1),px=x+(u-.5)*2*r*.8+(R()-.5)*r*.12,py=top+(bot-top)*(.76+.16*Math.sin(u*3.14)),c=C[k++%5];LV.bulbs.push({x:px,y:py,h,i:k});halo(g,px,py,h*.05,c,.3);g.fillStyle=c;g.beginPath();g.arc(px,py,h*.0105,0,7);g.fill();g.fillStyle='#fff';g.globalAlpha=.8;g.beginPath();g.arc(px,py,h*.0045,0,7);g.fill();g.globalAlpha=1}}
  LV.stars2.push({x,y:y-h*1.01,r:h*.05});star(g,x,y-h*1.01,h*.05,h*.3)}
function star(g,x,y,r,glow){halo(g,x,y,glow,'#ffe6a8',.65);g.fillStyle='#fff3cf';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
function guide(g,x,y,H){ // the star over Bethlehem: four long rays
  halo(g,x,y,H*.13,'#fff0c4',.5);halo(g,x,y,H*.03,'#ffffff',.9);g.fillStyle='rgba(255,248,224,.92)';for(const[a,l,w]of[[0,.05,1.5],[Math.PI/2,.085,1.7],[Math.PI,.05,1.5],[-Math.PI/2,.05,1.7],[.785,.022,1],[2.356,.022,1],[-.785,.022,1],[-2.356,.022,1]]){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-w);g.lineTo(H*l,0);g.lineTo(0,w);g.fill();g.restore()}g.fillStyle='#fff';g.beginPath();g.arc(x,y,H*.0045,0,7);g.fill()}
const soft=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.arcTo(x,y,x+r,y,r);g.closePath();g.fill()}; // round shoulders, flat foot
function town(g,x,y,H,R,dark,L){ // little domed houses with a few lamps lit, on a hill of their own
  const u=H*.018,hs=[];let p=x-u*5.5;for(let i=0;i<7;i++){const w=u*(1.2+R()*1.1),h=u*(1+R()*1.5+(i===3?.9:0));hs.push([p,w,h]);p+=w*.92}
  {const a=hs[0][0],b=p,m=L-y;g.fillStyle=dark;if(m>1){g.beginPath();g.moveTo(a-u*2-m*2.6,L+2);g.bezierCurveTo(a-u*2-m,L,a-u*2.2,y-u*.1,a+u*.6,y-u*.12);g.lineTo(b-u*.6,y-u*.12);g.bezierCurveTo(b+u*2.2,y-u*.1,b+u*2+m,L,b+u*2+m*2.6,L+2);g.fill()}}
  halo(g,x,y-u,H*.12,'#ffc777',.22);for(const[a,w,h]of hs){g.fillStyle=dark;soft(g,a,y-h,w,h+2,u*.3);if(R()<.35){g.beginPath();g.arc(a+w/2,y-h,w*.3,Math.PI,0);g.fill()}}
  hs.forEach(([a,w,h],i)=>{if(i%3===2)return;const px=a+w*(.35+R()*.3),py=y-h*.58,z=u*.24;LV.lamps.push({x:px,y:py+z*.5,r:u*.5});halo(g,px,py,u*1.3,'#ffc26a',.6);g.fillStyle='#ffe0a0';g.beginPath();g.arc(px,py,z*.75,Math.PI,0);g.lineTo(px+z*.75,py+z*1.5);g.lineTo(px-z*.75,py+z*1.5);g.fill()})}
function cabin(g,x,y,h,R){ // logs, a snowy roof, a lit window each side of the door
  const w=h*1.45,wall=h*.5;halo(g,x,y-h*.3,h*1.5,'#ffbf6e',.3);g.fillStyle='#4b2f22';soft(g,x-w*.42,y-wall,w*.84,wall,h*.03);g.fillStyle='rgba(0,0,0,.24)';for(let i=1;i<6;i++)g.fillRect(x-w*.42,y-wall*i/6,w*.84,h*.012);g.fillStyle='rgba(255,220,170,.12)';for(let i=0;i<6;i++)g.fillRect(x-w*.42,y-wall*(i+.75)/6,w*.84,h*.012);
  const cx=x+w*.24;g.fillStyle='#5b4038';soft(g,cx-h*.065,y-h*1.02,h*.13,h*.42,h*.03);g.fillStyle='#eef5fb';soft(g,cx-h*.09,y-h*1.07,h*.18,h*.07,h*.035);
  g.fillStyle='#3a2219';g.beginPath();g.moveTo(x-w*.42,y-wall);g.lineTo(x,y-h*.93);g.lineTo(x+w*.42,y-wall);g.fill();
  g.fillStyle=lin(g,0,y-h,0,y-wall,[0,'#ffffff'],[1,'#c9d9e8']);g.beginPath();g.moveTo(x-w*.53,y-wall+h*.05);g.lineTo(x,y-h*1.02);g.lineTo(x+w*.53,y-wall+h*.05);g.quadraticCurveTo(x+w*.5,y-wall+h*.1,x+w*.44,y-wall+h*.02);g.lineTo(x,y-h*.86);g.lineTo(x-w*.44,y-wall+h*.02);g.quadraticCurveTo(x-w*.5,y-wall+h*.1,x-w*.53,y-wall+h*.05);g.fill();
  g.fillStyle='#2a1710';g.beginPath();g.moveTo(x-h*.09,y);g.lineTo(x-h*.09,y-h*.26);g.arc(x,y-h*.26,h*.09,Math.PI,0);g.lineTo(x+h*.09,y);g.fill();g.strokeStyle='#3f7d57';g.lineWidth=h*.03;g.beginPath();g.arc(x,y-h*.23,h*.04,0,7);g.stroke();
  for(const d of[-1,1]){const a=x+d*w*.27,b=y-wall*.52,z=h*.095;halo(g,a,b,h*.4,'#ffc76f',.6);g.fillStyle='#ffdf9b';soft(g,a-z,b-z,z*2,z*2,z*.5);g.fillStyle='#4b2f22';g.fillRect(a-h*.008,b-z,h*.016,z*2);g.fillRect(a-z,b-h*.008,z*2,h*.016);g.fillStyle='#eef5fb';soft(g,a-z*1.2,b+z,z*2.400,h*.032,h*.016);LV.lamps.push({x:a,y:b,r:h*.17})}
  LV.chimneys.push({x:cx,y:y-h*1.07,r:h*.13})}
export function dressScene(g,W,H,L,mood,pick,sunX,near,ground,live={bulbs:[],stars2:[],lamps:[],chimneys:[]}){LV=live;
  let s=pick;const R=()=>(s=s*16807%2147483647)/2147483647;R();R();const side=sunX>W/2?.3:.62,x=W*(side+(R()-.5)*.1);
  if(mood==='storm')return; // the grief scenes keep the snow and leave out the lights
  if(mood==='desert'||(mood==='night'||mood==='dawn')&&pick%3===0){const gy=H*(.105+R()*.02);live.guide={x,y:gy};guide(g,x,gy,H);town(g,x,Math.min(L,ground(x)+H*.012),H,R,near,L);return}
  // a low snowy bank for the trees to stand on
  const bank=(a,w,h)=>{g.fillStyle=lin(g,0,L-h,0,L+1,[0,'#e9f1f8'],[1,'#8fa3b5']);g.beginPath();g.moveTo(a-w,L+1);g.bezierCurveTo(a-w*.6,L-h*.35,a-w*.35,L-h,a,L-h);g.bezierCurveTo(a+w*.4,L-h,a+w*.55,L-h*.3,a+w,L+1);g.fill()};
  if(pick%5<3||mood==='gold'){const y=L-H*.004,h=H*(.135+R()*.03);bank(x+W*.03,W*.31,H*.013);for(const[d,k]of[[-.105,.52],[.12,.44],[.19,.3]])if(R()<.8)fir(g,x+W*d,y,h*k,R,false);fir(g,x,y,h,R,true)}
  else{bank(x,W*.3,H*.011);for(let i=0,n=3+Math.round(R()*2);i<n;i++)fir(g,x+W*(i-n/2+.5)*.085+(R()-.5)*8,L-H*.003,H*(.045+R()*.05),R,false)}
  // across the water from the trees: a cabin, and on some cards the lake freezes over
  live.free=x>W/2?.24:.74;live.ice=pick%2===0;live.iceTo=(H-L)*.5;if(pick%4!==1){const a=W*live.free;bank(a,W*.24,H*.01);cabin(g,a,L-H*.007,H*(.05+R()*.012),R);if(!live.ice)live.free=live.free<.5?live.free+.27:live.free-.27}else live.deer=!live.ice}
