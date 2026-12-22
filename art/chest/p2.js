export const CSS=`.cx-chest{display:block;overflow:visible}
.cx-chest .cx-bob{transform-origin:100px 160px;animation:cxb 3s ease-in-out infinite}.cx-chest .cx-lit{animation:cxl 3s ease-in-out infinite}
@keyframes cxb{0%,60%,100%{transform:none}10%{transform:scale(1.03,.96)}24%{transform:translateY(-7px) scale(.985,1.025) rotate(-1.2deg)}38%{transform:scale(1.03,.965)}48%{transform:scale(.995,1.01)}}
@keyframes cxl{0%,60%,100%{opacity:.35}26%{opacity:1}}
.cx-host{position:fixed;inset:0;z-index:60;overflow:hidden;color:#FBF7EC;font-family:ui-rounded,'SF Pro Rounded',var(--sans,system-ui,sans-serif);cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:opacity .2s ease-out;outline:none}
.cx-host *{box-sizing:border-box}
.cx-a{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}.cx-f{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.cx-l{position:absolute;inset:0;transform-origin:0 0}.cx-a>svg,.cx-l>svg{display:block;width:100%;height:auto;overflow:visible}
.cx-scrim{background:radial-gradient(120% 78% at 50% 42%,rgba(9,16,30,.66),rgba(8,14,27,.84) 62%,rgba(6,11,22,.94))}
@media (prefers-color-scheme:light){.cx-scrim{background:radial-gradient(120% 78% at 50% 42%,rgba(14,26,46,.8),rgba(11,21,40,.89) 62%,rgba(8,15,30,.94))}}
.cx-item svg{display:block;width:100%;height:100%;overflow:visible}.cx-col canvas,.cx-door canvas{display:block;width:100%;height:100%}
.cx-open{position:absolute;left:0;top:0;appearance:none;background:none;border:0;padding:0;color:inherit;font-family:inherit;font-weight:700;font-size:1.1875rem;line-height:1.2;cursor:pointer;border-radius:36px;display:flex;align-items:flex-end;justify-content:center}
.cx-open span{padding:.7rem 1.2rem;text-shadow:0 1px 10px rgba(4,8,18,.6)}
.cx-host button:focus{outline:none}.cx-host button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.cx-txt{position:absolute;left:0;right:0;bottom:0;text-align:center;padding:0 max(24px,env(safe-area-inset-right)) max(20px,calc(env(safe-area-inset-bottom) + 10px)) max(24px,env(safe-area-inset-left));display:flex;flex-direction:column;align-items:center;visibility:hidden}
.cx-txt>*{margin:0;max-width:22rem}
.cx-tier{display:flex;flex-direction:column;align-items:center;gap:.4rem;font-weight:800;font-size:1.1875rem;line-height:1.2}
.cx-pips{display:flex;gap:5px}.cx-pips svg{width:14px;height:14px;display:block}
.cx-name{font-weight:800;font-size:clamp(1.5rem,7.4vw,1.95rem);line-height:1.12;letter-spacing:-.015em;padding-top:.3rem;text-wrap:balance}
.cx-line{font-size:1.0625rem;line-height:1.4;color:rgba(251,247,236,.88);padding-top:.45rem;text-wrap:balance}
.cx-txt .cx-go{appearance:none;border:0;margin-top:1.35rem;width:100%;max-width:20rem;min-height:54px;border-radius:27px;background:#FBF7EC;color:#134C3B;font-family:inherit;font-weight:800;font-size:1.125rem;cursor:pointer;box-shadow:0 6px 22px rgba(4,8,18,.35),inset 0 -3px 0 rgba(19,76,59,.12)}
.cx-go:active{scale:.97}
.cx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.cx-wide .cx-txt{left:50%;top:0;justify-content:center;padding:12px max(24px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) 12px}
@media (max-height:600px){.cx-txt .cx-go{margin-top:.9rem;min-height:50px}.cx-line{font-size:1rem}.cx-name{font-size:1.5rem}}
@media (prefers-reduced-motion:reduce){.cx-chest *{animation:none!important}}`;

/* ---------- maths ---------- */
const {sin,cos,PI,min,max,abs,exp,random:rnd,floor,sqrt,hypot}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,d)=>cl((t-a)/d);
const out3=p=>1-(1-p)**3,out5=p=>1-(1-p)**5,io=p=>p<.5?4*p*p*p:1-(2-2*p)**3/2;
const spring=(t,f,z)=>{if(t<=0)return 0;const w=TAU*f,d=w*sqrt(1-z*z);return 1-exp(-z*w*t)*(cos(d*t)+z*w/d*sin(d*t))}; // 0 to 1, over the top and back
const ring=(t,f,k)=>t<=0?0:exp(-k*t)*sin(TAU*f*t); // a wobble that dies away
const bell=(t,a,b,c,d)=>io(seg(t,a,b))*(1-io(seg(t,c,d))); // fades in from a for b, out from c for d
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgba=(h,a)=>`rgba(${hex(h).join()},${a})`;
const blend=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(mix(v,b[i],t)).toString(16).padStart(2,'0')).join('')};

/* ---------- soft light, painted once and reused ---------- */
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f?.(c.getContext('2d'),w,h);return c};
const fill=(g,q,stops,w,h)=>{for(const[o,c]of stops)q.addColorStop(o,c);g.fillStyle=q;g.fillRect(0,0,w,h)};
const EASE=[[0,1],[.12,.72],[.26,.42],[.42,.2],[.6,.075],[.8,.018],[1,0]];
const kitOf=()=>{const m={},get=(k,f)=>m[k]??=f();return{
 glow:c=>get('g'+c,()=>cv(96,96,g=>fill(g,g.createRadialGradient(48,48,0,48,48,48),EASE.map(([o,a])=>[o,rgba(c,a)]),96,96))),
 mote:c=>get('m'+c,()=>cv(32,32,g=>fill(g,g.createRadialGradient(16,16,0,16,16,16),[[0,1],[.3,1],[.42,.5],[.7,.14],[1,0]].map(([o,a])=>[o,rgba(a>.9?blend(c,'#ffffff',.55):c,a)]),32,32))),
 star:c=>get('s'+c,()=>cv(64,64,g=>{fill(g,g.createRadialGradient(32,32,0,32,32,30),[[0,rgba(c,.55)],[.4,rgba(c,.12)],[1,rgba(c,0)]],64,64);g.fillStyle='#fff';g.beginPath();g.moveTo(32,2);for(const[x,y]of[[44,32],[32,62],[20,32],[32,2]])g.quadraticCurveTo(32+(x-32||(y>32?-12:12))*.12,32+(y-32||(x>32?30:-30))*.06,x,y);g.fill()}))}};
// the column of light: narrow at the chest, wide and gone at the top, soft at both sides
const column=cs=>cv(160,240,(g,w,h)=>{const n=60;for(let i=0;i<n;i++){const y=i/n,half=mix(.5,.36,y**.8)*w,q=g.createLinearGradient(w/2-half,0,w/2+half,0),a=(y**1.5)*.95,c=blend(cs[0],cs[1],y*.75);for(const[o,k]of[[0,0],[.14,.1],[.32,.45],[.5,1],[.68,.45],[.86,.1],[1,0]])q.addColorStop(o,rgba(c,k*a));g.fillStyle=q;g.fillRect(0,y*h,w,h/n)}});
// one leaf of the royal chest's doors of light, hinged on its left
const door=cs=>cv(92,240,(g,w,h)=>{const arch=(x,y,W,H)=>{g.beginPath();g.moveTo(x,y+H);g.lineTo(x,y+H*.3);g.quadraticCurveTo(x+W*.12,y+H*.04,x+W,y);g.lineTo(x+W,y+H);g.closePath()};
 const l=(a,b)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,rgba(cs[1],a));q.addColorStop(1,rgba(cs[0],b));return q};arch(3,3,w-5,h-5);g.fillStyle=l(.5,.72);g.fill();g.strokeStyle=rgba(cs[1],.95);g.lineWidth=4;g.stroke();
 arch(16,22,w-30,h*.45);g.fillStyle=l(.55,.3);g.fill();g.lineWidth=2.5;g.stroke();g.beginPath();g.rect(16,h*.62,w-30,h*.27);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(w-9,h*.56,4,0,7);g.fill()});
const sunburst=(a,b,n)=>cv(480,480,g=>{g.translate(240,240);for(let i=0;i<n;i++){const w=PI/n*(i%2?.36:.6),r=i%2?186:238,q=g.createRadialGradient(0,0,20,0,0,r);for(const[o,c,k]of[[0,b,.8],[.3,a,.46],[.7,a,.14],[1,a,0]])q.addColorStop(o,rgba(c,k));g.fillStyle=q;for(const[k,o]of[[1.35,.35],[1,.5],[.6,.7]]){g.globalAlpha=o;g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-w*k,w*k);g.fill()}g.rotate(TAU/n)}});
const nightSky=(W,H)=>cv(W/1.5|0,H/1.5|0,(g,w,h)=>{fill(g,g.createLinearGradient(0,0,0,h),[[0,'#070B26'],[.4,'#131A4A'],[.7,'#27295F'],[1,'#0B0E2A']],w,h);
 for(let i=0;i<190;i++){g.fillStyle=rgba(['#ffffff','#cfe4ff','#ffe9f6','#d8fff4'][i%4],.25+rnd()*.65);g.beginPath();g.arc(rnd()*w,rnd()**1.25*h,.35+rnd()**4*1.15,0,7);g.fill()}});

/* ---------- sound: small warm synth voices, only ever started by a tap ---------- */
let ac=null,bus=null,hiss=null,busy=0;
function audio(){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
 try{if(!ac){ac=new A();const S=ac.sampleRate,c=ac.createDynamicsCompressor(),v=ac.createConvolver(),n=S*1.8|0,b=ac.createBuffer(2,n,S),w=ac.createGain();
   bus=ac.createGain();bus.gain.value=.5;c.threshold.value=-14;c.ratio.value=5;bus.connect(c);c.connect(ac.destination);
   for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){y+=.28*((rnd()*2-1)-y);d[i]=y*(1-i/n)**3}}v.buffer=b;w.gain.value=.55;bus.connect(w);w.connect(v);v.connect(c);
   hiss=ac.createBuffer(1,S*.5|0,S);const h=hiss.getChannelData(0);for(let i=0;i<h.length;i++)h[i]=rnd()*2-1}
  ac.resume?.();return ac}catch{return ac=null}}
const env=(at,a,d,v)=>{const g=ac.createGain(),t=ac.currentTime+at;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(bus);return g};
// one note: f Hz, starts in `at` s, rises over a, rings for d, may slide `to`
function note(f,{at=0,a=.005,d=.4,v=.12,type='sine',to=0,lp=0,pan=0}={}){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator();let e=o;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+min(d,.16));
 if(lp){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;e.connect(q);e=q}if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;e.connect(p);e=p}e.connect(env(at,a,d,v));o.start(t);o.stop(t+a+d+.05)}
function rustle(at,d,v,f){if(!ac)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=hiss;q.type='bandpass';q.frequency.value=f;q.Q.value=.8;s.connect(q);q.connect(env(at,d*.4,d*.6,v));s.start(ac.currentTime+at,0,d+.05)}
const hz=m=>440*2**((m-69)/12);
const pluck=(m,v=.13,at=0,pan=0)=>{note(hz(m),{d:.55,v,at,pan});note(hz(m)*4,{d:.09,v:v*.22,at,pan});note(hz(m)*2,{d:.22,v:v*.25,at,pan})}; // a felt mallet on wood
const SCALE=[60,62,64,67,69,72,74,76,79,81,84,86,88,91];
const CHORD={common:[[60,64,67],1.1],rare:[[57,64,67,72,76],1.6],epic:[[53,60,64,67,72,79],2.1],legendary:[[48,55,60,64,67,72,76,79],2.7],ultra:[[41,53,60,64,67,71,76,79,84],3.8]};
const sfx={
 tap(){note(190,{to:120,d:.12,v:.22});pluck(60,.1)},
 beat(l,k){pluck(SCALE[l*2+k%2],.11+.012*l);note(110,{to:80,d:.1,v:.16})},
 untie:{traveller(){rustle(0,.3,.1,700);rustle(.22,.16,.07,450)},silver(){[79,83,86].forEach((m,k)=>{note(hz(m),{at:.04+k*.11,d:.18,v:.08});note(1900+k*200,{at:.04+k*.11,d:.03,v:.05,type:'triangle'})})},royal(){note(hz(48),{a:.3,d:.5,v:.12});note(hz(60),{a:.3,d:.5,v:.07});note(hz(79),{at:.2,a:.1,d:.6,v:.05})},christmas(){rustle(0,.34,.09,2600);[88,91,88,93].forEach((m,k)=>note(hz(m),{at:.05+k*.09,d:.25,v:.035}))}},
 creak(){for(let i=0;i<5;i++)note(150+i*26,{at:i*.026,d:.03,v:.035,type:'sawtooth',lp:900})},
 pop(){note(170,{to:520,d:.15,v:.32});note(85,{to:60,d:.24,v:.3})},
 shimmer(i){const n=7+i*3;for(let k=0;k<n;k++)note(hz(SCALE[min(13,floor(k*(6+i*1.8)/n))]+12),{at:.05+k*(.055-.004*i)+rnd()*.012,d:.5+i*.08,v:.035+.004*i,pan:(k%2?1:-1)*.4*k/n})},
 chord(id){const[c,d]=CHORD[id];c.forEach((m,k)=>{note(hz(m),{at:k*.022,a:.03,d,v:.36/c.length});note(hz(m)*1.004,{at:k*.022,a:.09,d:d*.9,v:.2/c.length,type:'triangle',lp:1600});if(m>66)note(hz(m+12),{at:.06+k*.05,d:d*.5,v:.028,pan:k%2?.5:-.5})})},
 land(){note(300,{to:210,d:.1,v:.1});pluck(79,.06)}};
