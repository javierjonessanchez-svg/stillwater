// Dresses the app for a season. Only Christmas so far: 1 December to Epiphany, 6 January. The scenes are drawn here; the lights, ornaments and settled snow are small pictures made with tools/xmas.
export const seasonOf=(d=new Date())=>{const m=d.getMonth()+1,n=d.getDate();return m===12||m===1&&n<=6?'christmas':''};
const calm=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};

/* Nothing here runs a drawing loop. Every movement is worked out once and handed to the browser as an animation of position,
   turn or fade, which the graphics chip plays at the screen's full rate even while the app is busy painting or scrolling. */
const rnd=(a=1,b=0)=>b+(a-b)*Math.random(),light=()=>!matchMedia('(prefers-color-scheme:dark)').matches;
const disc=(n,...s)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),q=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);s.forEach(([o,k])=>q.addColorStop(o,k));x.fillStyle=q;x.fillRect(0,0,n,n);return c};

/* ---------- falling snow ---------- */
let sn=null,host=null,wide=0;
function fall(){const W=host.clientWidth,H=host.clientHeight;wide=W;sn.replaceChildren();if(!W||!H)return;const n=Math.min(30,Math.round(W*H/10500));
  for(let i=0;i<n;i++){const z=Math.random()**1.8,e=document.createElement('i'),r=2.4+z*5.6,x=rnd(W),way=rnd(26,-26),sway=5+z*12,turns=rnd(2.4,1.1),p=rnd(6.283),a=z>.7?.45:.5+z*.5,N=20;e.style.cssText=`width:${r}px;height:${r}px`;sn.append(e);
    e.animate(Array.from({length:N+1},(_,k)=>{const u=k/N;return{transform:`translate3d(${(x+way*u+sway*Math.sin(p+u*turns*6.283)).toFixed(1)}px,${(-12+(H+16)*u).toFixed(1)}px,0)`,opacity:(a*Math.min(1,u*9,(1-u)*6)).toFixed(2)}}),{duration:(H+16)/(17+z*30)*1e3,iterations:Infinity,delay:-rnd(4e4)})}}
export function snow(el){ // give it an element to fall in, or nothing to stop
  if(calm.matches)el=null;if(el===host&&(!el||sn.isConnected))return;host=el;if(!el){sn?.remove();return}
  if(!sn){sn=document.createElement('div');sn.id='snow';sn.setAttribute('aria-hidden','true');addEventListener('resize',()=>{if(host&&sn.isConnected&&host.clientWidth!==wide)fall()});calm.addEventListener?.('change',()=>calm.matches&&snow(null))}
  el.append(sn);fall()}

/* ---------- the lights and the things that hang: soft 3D pieces from tools/xmas ---------- */
const art=typeof Image==='function'?new Image():{};let artOn=false;const wake=()=>{if(!art.src){art.onload=()=>{artOn=true;string()};art.src='img/xmas.webp'}};
export const lights=()=>{wake();return'<div class="lights" aria-hidden="true"><canvas></canvas><canvas></canvas><canvas></canvas><canvas></canvas></div>'};
const KIND={star:4,bauble:5,bell:6,cane:7,hat:8,holly:9};
export const bauble=k=>`<i class="bauble" aria-hidden="true"><i><i class="orn" style="--n:${KIND[k]}"></i></i></i>`;
export const holly=`<i class="holly orn" style="--n:${KIND.holly}" aria-hidden="true"></i>`;
export const cap='<i class="rime" aria-hidden="true"></i>';
const GLOW=['255,190,90','255,84,72','96,226,140','110,160,255'],LH=58;let ls=null,page=null;
function string(){ // drawn once: the cord with its bulbs unlit, then three sets of lit ones that fade in and out over it
  if(!artOn||!ls?.isConnected)return;const W=Math.min(704,innerWidth),K=Math.min(3,devicePixelRatio||1),day=light(),n=Math.max(3,Math.round(W/130)),w=W/n,g=[...ls.children].map(c=>{c.width=W*K;c.height=LH*K;const x=c.getContext('2d');x.scale(K,K);x.imageSmoothingQuality='high';return x}),halo=GLOW.map(c=>disc(96,[0,`rgba(${c},.6)`],[.25,`rgba(${c},.27)`],[.55,`rgba(${c},.07)`],[1,`rgba(${c},0)`]));let k=0;
  ls.style.width=W+'px';g[0].strokeStyle=day?'#2b5142':'#234638';g[0].lineWidth=1.5;g[0].lineCap='round';
  for(let i=0;i<n;i++){const sag=[10,14,9,12][i%4],x0=i*w;g[0].beginPath();g[0].moveTo(x0,2);g[0].quadraticCurveTo(x0+w/2,2+2*sag,x0+w,2);g[0].stroke();
    for(const u of[.14,.38,.62,.86]){const c=k%4,x=x0+w*u,y=2+4*sag*u*(1-u),r=(.5-u)*.4,put=(o,j)=>{o.save();o.translate(x,y-1.5);o.rotate(r);o.drawImage(art,j*60,0,60,120,-5,0,10,20);o.restore()};put(g[0],c);const o=g[1+k%3];o.globalAlpha=day?.45:.9;o.drawImage(halo[c],x-Math.sin(r)*12-19,y+12-19,38,38);o.globalAlpha=1;put(o,4+c);k++}}}
/* a push that dies away: sideways for things on a thread, up and down for the cord */
const going=new WeakMap();
function spring(el,at,amp,hz,fade,ms){const o=going.get(el);if(o?.playState==='running'&&o.currentTime<o.effect.getTiming().duration*.55)return;const N=Math.round(ms/28);
  going.set(el,el.animate(Array.from({length:N+1},(_,i)=>{const t=i/N*ms/1e3;return{transform:at(amp*Math.sin(t*hz*6.283)*Math.exp(-t*fade)*(1-i/N))}}),{duration:ms}))}
const turn=a=>`rotate(${a.toFixed(2)}deg)`,bob=a=>`scaleY(${(1+a).toFixed(4)})`;
export function hang(root){ // once a page with lights on it is up
  ls=root.querySelector('.lights');string();if(page===root)return;page=root;let y0=0,t0=0;
  root.addEventListener('scroll',()=>{const y=root.scrollTop,t=performance.now(),v=(y-y0)/Math.max(8,t-t0),fresh=t-t0<200;y0=y;t0=t;if(!ls?.isConnected||calm.matches||!fresh||Math.abs(v)<.25)return;const a=Math.max(-1,Math.min(1,v*.7));spring(ls,bob,-a*.12,1.7,2.4,1800);root.querySelectorAll('.bauble>i').forEach((o,i)=>spring(o,turn,a*(i%2?11:-11),.95-.05*i,1,3000))},{passive:true});
  addEventListener('resize',string);matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',string);
  root.addEventListener('click',e=>{if(calm.matches||!ls?.isConnected)return;if(e.clientY-root.getBoundingClientRect().top+root.scrollTop<LH&&!e.target.closest('button'))spring(ls,bob,.16,1.7,2.2,2000)});
  root.addEventListener('pointerdown',e=>{if(calm.matches)return;const o=e.target.closest('.pane')?.querySelector('.bauble>i');if(o)spring(o,turn,14,.95,1,3000);if(e.target.closest('.today')&&root.querySelector('.rime')){const r=root.querySelector('.rime').getBoundingClientRect();toss(e.clientX,r.top+r.height*.8,6,0)}},{passive:true})}

/* one small hat, on the tab you are on; it hops across when you change */
let hat=null,hatX=null;
export function dressTabs(on){const bar=document.querySelector('#tabbar');bar.querySelectorAll('.hat').forEach(x=>x.remove());hat=null;hatX=null;if(!on)return;wake();bar.insertAdjacentHTML('beforeend',`<i class="hat" aria-hidden="true"><i class="orn" style="--n:${KIND.hat}"></i></i>`);hat=bar.lastElementChild;hop();if(!bar.dataset.x){bar.dataset.x=1;addEventListener('resize',()=>{hatX=null;hop()})}}
export function hop(){const b=hat&&document.querySelector('#tabbar [aria-current]');if(!b?.offsetWidth)return;const x=b.offsetLeft+b.offsetWidth/2,from=hatX;if(x===from)return;hatX=x;hat.style.transform=`translate(${x}px,0)`;if(from===null||calm.matches)return;const N=16,lean=x>from?1:-1;
  hat.animate(Array.from({length:N+1},(_,i)=>{const u=i/N,e=u*u*(3-2*u);return{transform:`translate(${(from+(x-from)*e).toFixed(1)}px,${(-15*4*u*(1-u)).toFixed(1)}px) rotate(${(lean*12*Math.sin(u*6.283)*(1-u*.4)).toFixed(1)}deg)`}}),{duration:460})}

/* loose snow: a pinch of powder when you press today's card, and crystals when you love a verse */
let six='';
const crystal=()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,32);x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.lineWidth=3.6;x.beginPath();x.moveTo(0,0);x.lineTo(0,-28);x.stroke();x.lineWidth=2.8;x.beginPath();for(const[y,l]of[[-10,6],[-18,7]]){x.moveTo(-l,y-l*.75);x.lineTo(0,y);x.lineTo(l,y-l*.75)}x.stroke()}return`url(${c.toDataURL()})`};
function toss(x,y,dust,stars){if(calm.matches)return;const box=document.createElement('div');box.className='bits';box.setAttribute('aria-hidden','true');six||=crystal();let end=0;
  for(let i=0;i<dust+stars;i++){const s=i<stars,e=document.createElement('i'),r=s?rnd(17,10):rnd(5,2.5),a=stars?rnd(6.283):rnd(2.8,.35),v=stars?rnd(230,90):rnd(26,8),vx=Math.cos(a)*v,vy=stars?Math.sin(a)*v-50:rnd(14,2),ms=s?rnd(2300,1600):rnd(1500,900),N=18,spin=rnd(150,-150),p=rnd(360),d=stars?3.2:1.2,G=s?26:stars?40:70;end=Math.max(end,ms);
    e.style.cssText=`left:${x-r/2+(stars?0:rnd(34,-34))}px;top:${y-r/2}px;width:${r}px;height:${r}px${s?`;background:${six} 0/100%`:''}`;box.append(e);
    e.animate(Array.from({length:N+1},(_,k)=>{const u=k/N,t=u*ms/1e3,go=(1-Math.exp(-d*t))/d;return{transform:`translate3d(${(vx*go).toFixed(1)}px,${(vy*go+G*t*t/(1+t*.5)).toFixed(1)}px,0) rotate(${(p+spin*t).toFixed(0)}deg)`,opacity:(Math.min(1,(1-u)*2.2)*(s?.95:.85)).toFixed(2)}}),{duration:ms,fill:'forwards'})}
  document.body.append(box);setTimeout(()=>box.remove(),end+60)}
export const flurry=(x,y)=>toss(x,y,8,7);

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
