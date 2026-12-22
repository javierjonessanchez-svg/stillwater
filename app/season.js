// Dresses the app for a season. Only Christmas so far: 1 December to Epiphany, 6 January. Everything is drawn here, nothing is downloaded.
export const seasonOf=(d=new Date())=>{const m=d.getMonth()+1,n=d.getDate();return m===12||m===1&&n<=6?'christmas':''};
const calm=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};

/* ---------- falling snow: one small canvas, stopped whenever nobody can see it ---------- */
let cv=null,g=null,host=null,flakes=[],raf=0,last=0,W=0,H=0,K=1,wind=0,pull=0,dot=null;
const sprite=()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.85)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);return c};
const born=any=>{const z=Math.random()**1.6;return{x:Math.random()*W,y:any?Math.random()*H:-8,z,r:1.1+z*2.9,v:16+z*34,a:.3+z*.5,p:Math.random()*7,s:.4+Math.random()*.7}};
function size(){if(!host)return;W=host.clientWidth;H=host.clientHeight;K=Math.min(1.5,devicePixelRatio||1);cv.width=W*K;cv.height=H*K;const n=Math.min(70,Math.round(W*H/5600));flakes=Array.from({length:n},()=>born(true))}
function draw(t){raf=requestAnimationFrame(draw);if(t-last<30)return;const dt=Math.min(.08,(t-last)/1e3);last=t; // about 30 a second is plenty for snow, and kind to the battery
  wind=Math.sin(t/7e3)*9;pull*=.88;g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,W,H);
  for(const f of flakes){f.y+=f.v*dt-pull*(.25+f.z*.6);f.x+=(wind*(.4+f.z)+Math.sin(t/1e3*f.s+f.p)*7)*dt;if(f.y>H+8)Object.assign(f,born());else if(f.y<-60)f.y=H+4;if(f.x<-8)f.x=W+6;else if(f.x>W+8)f.x=-6;
    g.globalAlpha=f.a*Math.min(1,Math.max(0,(H-f.y)/(H*.16)));g.drawImage(dot,f.x-f.r,f.y-f.r,f.r*2,f.r*2)}}
const go=()=>{cancelAnimationFrame(raf);raf=0;if(host&&!document.hidden&&!calm.matches){last=performance.now();raf=requestAnimationFrame(draw)}};
export function snow(el){ // give it an element to fall in, or nothing to stop
  if(calm.matches)el=null;if(el===host&&(!el||cv.isConnected))return;host=el;if(!el){cancelAnimationFrame(raf);raf=0;cv?.remove();return}
  if(!cv){cv=document.createElement('canvas');cv.id='snow';cv.setAttribute('aria-hidden','true');g=cv.getContext('2d');dot=sprite();addEventListener('resize',()=>{size()});document.addEventListener('visibilitychange',go);calm.addEventListener?.('change',()=>calm.matches&&snow(null))}
  el.append(cv);size();go()}
export const drift=d=>{pull=Math.max(-26,Math.min(26,pull+d*.12))}; // scrolling carries the snow along a little

/* ---------- a string of lights ---------- */
export function lights(w=390){const n=Math.max(3,Math.round(w/118)),s=w/n,col=['#ffd27a','#ff6b5e','#7fd6a0','#ffd27a','#8fc4ff'];let d='M0 5',b='',k=0;
  for(let i=0;i<n;i++){const x=i*s,sag=15+(i%2)*4;d+=` Q${(x+s/2).toFixed(1)} ${5+sag*2} ${(x+s).toFixed(1)} 5`;for(const u of[.17,.39,.61,.83]){const y=5+4*sag*u*(1-u),px=x+s*u,c=col[k%5];b+=`<g class="b${k++%3}" transform="translate(${px.toFixed(1)} ${y.toFixed(1)}) rotate(${((u-.5)*-26).toFixed(0)})"><circle cy="8" r="9.500" fill="${c}" opacity=".2"/><path d="M-1.700 0h3.400v3h-3.400Z" fill="#3b4a44"/><path d="M0 3c2.500 0 3.500 2 3.500 4.200C3.500 10 1.600 12.500 0 13.500-1.600 12.500-3.500 10-3.500 7.200-3.500 5-2.500 3 0 3Z" fill="${c}"/><path d="M-1.300 5.500c-.6.9-.7 2-.4 3.200" stroke="#fff" stroke-opacity=".75" fill="none" stroke-linecap="round"/></g>`}}
  return`<svg class="lights" viewBox="0 0 ${w} 48" width="${w}" height="48" aria-hidden="true"><path d="${d}" fill="none" stroke="#3b4a44" stroke-width="1.300"/>${b}</svg>`}
export const holly='<svg class="holly" viewBox="0 0 34 26" aria-hidden="true"><path d="M17 15C13 16 11 20 6 19c0-2-1-3-3-4 2-1 2-3 1-5 3 1 4 0 6-2 1 2 5 2 7 7Z" fill="#2f7d55"/><path d="M17 15c4 1 6 5 11 4 0-2 1-3 3-4-2-1-2-3-1-5-3 1-4 0-6-2-1 2-5 2-7 7Z" fill="#256b47"/><path d="M5 14c4-1 8 0 12 1m12-1c-4-1-8 0-12 1" stroke="#a9dcbd" stroke-opacity=".6" fill="none"/><circle cx="14.500" cy="16.500" r="3.200" fill="#d63d40"/><circle cx="19.700" cy="16.800" r="3.200" fill="#c22f36"/><circle cx="17.200" cy="20.600" r="3.200" fill="#e04a48"/><path d="M13.500 15.500h.01M18.700 15.800h.01M16.200 19.600h.01" stroke="#fff" stroke-width="1.300" stroke-linecap="round"/></svg>';
export const bauble=c=>`<svg class="bauble" viewBox="0 0 24 54" aria-hidden="true"><path d="M12 0v27" stroke="currentColor" stroke-opacity=".35"/><path d="M9.500 27h5v4h-5Z" fill="#d9ab4b"/><circle cx="12" cy="40" r="10" fill="${c}"/><path d="M2.400 37.500c6 3 13 3 19.200 0v4.500c-6 3-13 3-19.200 0Z" fill="#fff" opacity=".28"/><path d="M6 36c1-2.300 2.500-3.500 4.500-4" stroke="#fff" stroke-width="1.700" stroke-opacity=".8" fill="none" stroke-linecap="round"/></svg>`;
const EXTRA={home:'<path class="fx sn" d="M2.800 11.200 12 3l9.200 8.200c.4 1.500-1.300 1.700-2 .7-.6 1-2 .8-2.300-.4-.8.900-2 .5-2.200-.6L12 8.500l-2.700 2.400c-.2 1.100-1.400 1.500-2.200.6-.3 1.200-1.700 1.400-2.300.4-.7 1-2.400.8-2-.7Z"/>',foryou:'<path class="fx gd" d="M12 3.500l2.300 5.900 6.200.4-4.800 4 1.600 6.100L12 16.500l-5.300 3.400 1.600-6.100-4.800-4 6.200-.4Z"/>',bible:'<path class="fx rd" d="M14.500 2.500h2.600v8.200l-1.300-1.300-1.300 1.300Z"/>',friends:'<path class="fx rd" d="M5 6.300C5.500 3 8 1.500 11.500 2.300c-.2 1 .8 2.500 1.500 4Z"/><path class="fx sn" d="M4.500 5.700h9v2h-9Z"/><circle class="fx sn" cx="11.900" cy="2.200" r="1.500"/>'};
export function dressTabs(on){document.querySelectorAll('#tabbar [data-tab]').forEach(b=>{const s=b.querySelector('svg');s.querySelectorAll('.fx').forEach(x=>x.remove());if(on)s.insertAdjacentHTML('beforeend',EXTRA[b.dataset.tab]||'')})}
export function flurry(x,y){for(let i=0;i<9;i++){const e=document.createElement('i'),a=i/9*6.283+Math.random()*.5,r=50+Math.random()*55;e.className='fleck';e.style.cssText=`left:${x}px;top:${y}px;--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r+18).toFixed(0)}px;--s:${(.5+Math.random()*.7).toFixed(2)}`;document.body.append(e);setTimeout(()=>e.remove(),950)}}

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
