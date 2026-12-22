import{speedLines as rays,needles,slash as cut,bolt}from'../../chest/chest.js';
// Stillwater "impact" kit: mature-anime items (SVG) and an item reveal with impact frames (canvas). No dependencies.
// item(id,{w,live,f,mono})  SVG string. ids: fireSword, stormSpear, crook
// reveal(host,{id,tier,calm,auto,onDone})  -> {ready,seek(ms),play(),stop(),duration,destroy()}
// Helpers, all (ctx,t,opts), t = 0..1, opts.w/h = picture size, x/y = centre, seed: speedLines, splash, slash, invertFrame, embers
// Flash safety (WCAG 2.3.1): at most ONE bright frame per reveal, everything else is held dark with line work; no full-screen red.

const INK='#0d0a18',n=v=>+(+v).toFixed(1),TAU=Math.PI*2;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,span=(t,a,b)=>cl((t-a)/(b-a));
const out3=t=>1-(1-t)**3,in3=t=>t*t*t,h1=(i,s=1)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};

/* ---------- SVG kit: "x,y x,y!" lists, ! = sharp corner ---------- */
const pts=s=>typeof s==='string'?s.trim().split(/\s+/).map(q=>{const c=q.endsWith('!'),[x,y]=q.replace('!','').split(',').map(Number);return{x,y,c}}):s;
const mir=(s,cx=180)=>{const p=pts(s);return[...p,...p.slice().reverse().map(q=>({x:2*cx-q.x,y:q.y,c:q.c}))]};
function line(P,z){const L=P.length,D=i=>{const a=P[(i-1+L)%L],b=P[(i+1)%L];if(P[i].c||(!z&&(i==0||i==L-1)))return[0,0];const l=Math.hypot(b.x-a.x,b.y-a.y)||1;return[(b.x-a.x)/l,(b.y-a.y)/l]};
 let s=`M${n(P[0].x)} ${n(P[0].y)}`;for(let i=0;i<(z?L:L-1);i++){const a=P[i],b=P[(i+1)%L],l=Math.hypot(b.x-a.x,b.y-a.y)*.36,p=D(i),q=D((i+1)%L);
  s+=!p[0]&&!p[1]&&!q[0]&&!q[1]?`L${n(b.x)} ${n(b.y)}`:`C${n(a.x+p[0]*l)} ${n(a.y+p[1]*l)} ${n(b.x-q[0]*l)} ${n(b.y-q[1]*l)} ${n(b.x)} ${n(b.y)}`}return s+(z?'Z':'')}
const D=s=>line(pts(s),1),F=(s,f)=>`<path d="${D(s)}" fill="${f}"/>`;
const wAt=(w,t)=>{const x=t*(w.length-1),i=Math.min(w.length-2,x|0);return lerp(w[i],w[i+1],x-i)};
// brush stroke: a line with changing width (one width per point, or a list spread along it)
function B(s,w,f){const P=pts(s),L=P.length-1,a=[],b=[];P.forEach((p,i)=>{const u=P[Math.max(0,i-1)],v=P[Math.min(L,i+1)],l=Math.hypot(v.x-u.x,v.y-u.y)||1,h=wAt(w,i/L)/2,x=-(v.y-u.y)/l*h,y=(v.x-u.x)/l*h,c=p.c||i==0||i==L;a.push({x:p.x+x,y:p.y+y,c});b.unshift({x:p.x-x,y:p.y-y,c})});return F([...a,...b],f)}
const Bs=(l,w,f)=>l.map(s=>B(s,w,f)).join('');
let U=0;
// inked form: heavy line on the shadow side, thin on the lit side, flat colour, then clipped cel planes
const form=(s,base,inner='',o=5)=>{const d=D(s),i='im'+(U++).toString(36);return`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${o}" stroke-linejoin="round" transform="translate(${n(o*.42)} ${n(o*.42)})"/><path d="${d}" fill="${base}" stroke="${INK}" stroke-width="${n(o*.35)}"/><clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${inner}</g>`};
const spark=(x,y,r,c='#fff')=>{const k=r*.13;return`<path d="M${x} ${y-r}L${n(x+k)} ${n(y-k)} ${n(x+r*.62)} ${y} ${n(x+k)} ${n(y+k)} ${x} ${y+r} ${n(x-k)} ${n(y+k)} ${n(x-r*.62)} ${y} ${n(x-k)} ${n(y-k)}Z" fill="${c}"/>`};
const frames=(fn)=>[0,1,2].map(f=>`<g class="im-f im-f${f}">${fn(f)}</g>`).join('');

function flame(f,k,up){const side=s=>{const r=[];let y=s>0?664:694;for(let i=0;y>190;i++){const q=h1(i*3+f*17,s>0?2:5),z=h1(i,s>0?3:7),g=Math.min(1,(y-70)/430),big=i%2?1:.42,out=(18+big*62+q*16)*k*(.3+.7*g),rise=(70+big*88+q*24)*(.5+.5*k),e=16+22*g;
   r.push({x:180+s*(e+3*k),y},{x:180+s*(e+out*.74),y:y-rise*.26},{x:180+s*(e+out*.9),y:y-rise*.6},{x:180+s*(e+out*(1.02+.12*q)),y:y-rise*1.08,c:1},{x:180+s*(e+out*.5),y:y-rise*.74},{x:180+s*(e+out*.2),y:y-rise*.5});y-=46+big*44+z*14}return r};
 const q=h1(f,9)*14-7;return[...side(-1),{x:146,y:176},{x:142-q*.4,y:120-20*k,c:1},{x:158,y:132-20*k},{x:162,y:88-20*k},{x:184+q,y:66-62*k-up,c:1},{x:196,y:104-10*k},{x:206+q*.4,y:128-10*k},{x:222-q,y:110-24*k,c:1},{x:212,y:180},...side(1).reverse()]}

const ART={
fireSword(){
 const blade=mir('180,44! 158,112 145,220 150,420 156,570 146,684!'),dark=mir('180,104! 166,168 160,214! 163,246! 157,300 161,392! 165,424! 162,520 167,560! 163,612 158,690!');
 return frames(f=>{const a=D(flame(f,1,0));
   return`<path d="${a}" fill="#3a0a14" stroke="#3a0a14" stroke-width="9" stroke-linejoin="round" transform="translate(3 3)"/><path d="${a}" fill="#d63a17"/>`+F(flame(f,.66,-8),'#ff7d1f')+F(flame(f,.34,-14),'#ffc845')+
   [0,1,2,3,4].map(i=>{const x=180+(i%2?1:-1)*(74+h1(i+f*5,4)*46),y=180+i*96-h1(i+f*7,6)*70,r=9+h1(i+f,8)*13;return F(`${n(x)},${n(y-r*1.9)}! ${n(x+r*.55)},${n(y)} ${n(x-r*.2)},${n(y+r)}! ${n(x-r*.45)},${n(y)}`,i%3?'#ff7d1f':'#ffc845')}).join('')})
 +form(blade,'#fff0b8',B('206,150 214,300 206,480 210,680',[2,10,8,14],'#ffb02e'),4)
 +F(dark,'#1b1122')+F('180,104! 166,168 160,214! 163,246! 157,300 161,392! 165,424! 162,520 167,560! 163,612 158,690! 180,690! 180,104!','#43283a')
 +B('172,190 169,300 172,380',[0,5,0],'#8a5560')
 // molten vein
 +B('181,150! 184,232! 176,300! 185,372! 177,446! 184,520! 178,600! 181,690!',[2,9,8,11,10,12,13,16],'#ff6a1a')+B('181,170! 184,232! 177,300! 184,372! 178,446! 183,520! 179,600! 181,690!',[0,4,3,6,5,6,7,9],'#fff0b8')
 +Bs(['184,232! 196,218! 198,196!','176,300! 165,284! 163,262!','185,372! 197,352! 199,330!','177,446! 165,434! 162,408!','184,520! 196,500! 198,474!','178,600! 167,584! 165,560!'],[7,4,0],'#ff9a2e')
 +F('150,196 146,250 149,340 152,262','#ffffff')
 // grip
 +form(mir('166,742! 163,800 167,880!'),'#3b2233',F('184,740! 200,740! 200,890! 182,890!','#1d1022')+[0,1,2,3,4].map(i=>B(`158,${772+i*25} 180,${760+i*25} 202,${750+i*25}`,[5,7,5],i%2?'#c98a2c':'#e8b04a')).join(''),6)
 // guard: swept basalt horns
 +form(mir('180,664! 150,672 108,656 66,604! 62,664 92,716 140,734 158,758! 180,768!'),'#33222f',
   F('180,700! 150,706 104,696 66,640! 60,600! 120,650 180,656!','#5b3d4c')+F('180,720! 214,712 262,690 300,628! 330,700 260,770 180,790!','#160d1b')+B('84,652 112,680 146,690',[0,5,0],'#c79aa0')
   +Bs(['110,704! 120,690! 112,676! 126,664!','252,706! 242,690! 251,676! 240,662!','146,728! 152,712! 144,700!','216,730! 208,714! 217,700!'],[1,7,5,0],'#ff7d1f')+Bs(['112,700! 119,690! 113,678!','250,702! 243,690! 250,678!'],[0,3,0],'#fff0b8'),7)
 +form('180,672! 202,710! 180,752! 158,710!','#ff7d1f',F('180,672! 158,710! 180,716!','#ffd873')+F('180,752! 202,710! 180,716!','#b3260f')+F('172,694! 180,684! 178,706!','#ffffff'),5)
 // pommel
 +form(mir('180,874! 160,884! 150,912! 166,944! 180,956!'),'#33222f',F('180,874! 160,884! 150,912! 180,914!','#6b4957')+F('180,914! 212,912! 194,944! 180,956!','#160d1b')+F(mir('180,896! 170,914! 180,932!'),'#ff7d1f')+F('180,896! 170,914! 180,914!','#ffe08a'),6)
 +spark(149,216,34)+spark(176,694,20)},

stormSpear(){
 const bolt=(f,a,c)=>{let y=[150,392,640][a]+h1(f,a)*30,s=(a+f)%2?1:-1,x=180+s*[62,16,14][a];const P=[[x,y]];for(let i=0;i<6;i++){const q=h1(i+a*9,f*5+3),big=i%2;s=-s;x+=s*(big?14+q*20:26+q*34);y+=big?10+q*16:34+q*34;P.push([x,y])}
  const o=P.map(p=>n(p[0])+','+n(p[1])+'!').join(' '),m=P[3],k=`${n(m[0])},${n(m[1])}! ${n(m[0]-s*34)},${n(m[1]+22)}! ${n(m[0]-s*30)},${n(m[1]+40)}! ${n(m[0]-s*62)},${n(m[1]+74)}!`;return c?B(o,[0,5,4,3,0],'#ffffff')+B(k,[3,2,0],'#ffffff'):B(o,[3,14,12,9,0],'#1b9fc4')+B(k,[9,7,0],'#1b9fc4')};
 const head=mir('180,20! 158,92 134,176 128,232 146,284! 160,268 162,300 154,352!');
 return B('176,366 128,392 104,452 122,520 92,584 104,640',[16,24,22,24,16,0],INK)+B('176,366 128,392 104,452 122,520 92,584 104,628',[10,17,16,17,10,0],'#1c6f8e')+B('150,380 122,402 100,450 116,508',[0,6,7,0],'#58c4d6')
 +B('184,366 214,404 216,470 238,520',[14,19,15,0],INK)+B('184,366 213,404 215,466 234,508',[8,12,9,0],'#124a68')
 +form('171,340! 189,340! 188,960! 172,960!','#2b3358',F('181,330! 200,330! 200,970! 181,970!','#141a36')+B('175,400 175,640 176,930',[0,4,0],'#8797d8'),6)
 +[430,690,700,900].map((y,i)=>form(`166,${y}! 194,${y}! 194,${y+(i==1?8:16)}! 166,${y+(i==1?8:16)}!`,'#e0a53c',F(`182,${y-5}! 200,${y-5}! 200,${y+30}! 182,${y+30}!`,'#99601f')+F(`169,${y}! 173,${y}! 173,${y+20}! 169,${y+20}!`,'#fff0b8'),4)).join('')
 +form(mir('169,948! 164,962! 180,994!'),'#e0a53c',F('180,940! 200,940! 180,1000!','#99601f'),5)
 +form(head,'#2f9fc0',F('180,20! 158,92 134,176 128,232 146,284! 164,262 180,240!','#9beef2')+F('180,20! 158,92 134,176 128,232 152,196 168,120!','#e9ffff')+F('180,20! 202,92 226,176 232,232 216,284! 200,240 196,150!','#175a86')+F('180,240! 196,262 214,284! 206,360! 180,360!','#0f3a62'),7)
 +B('180,64! 180,150! 180,238!',[0,5,0],INK)+Bs(['178,120! 160,160! 172,168! 152,214!'],[0,7,5,0],'#ffffff')+B('182,130! 200,168! 190,176! 208,222!',[0,6,5,0],'#9beef2')
 +form(mir('180,288! 152,300! 156,326! 150,350! 164,384! 180,392!'),'#e0a53c',F('180,280! 220,300! 200,384! 180,396!','#99601f')+F('158,302! 170,298! 166,330! 170,372! 160,352! 162,326!','#fff0b8')+F(mir('180,318! 171,338! 180,358!'),'#12304f')+F('180,318! 171,338! 180,340!','#9beef2'),6)
 +frames(f=>[0,1,2].filter(a=>a!=(f+2)%3||a==0).map(a=>bolt(f,a,0)+bolt(f,a,1)).join(''))
 +spark(140,196,40)+spark(162,322,18)},

crook(){
 const c='172,968 177,800 170,640 177,470 175,300 176,196 198,112 248,72 300,92 318,146 296,192 262,190';
 return B(c.replace('172,968','173,972'),[31,33,32,32,32,31,31,29,27,25,22,18],INK)+B(c,[23,25,24,25,24,23,23,21,19,17,14,10],'#a8713f')
 +B('178,968 183,800 176,640 183,470 181,300 182,200 203,118 248,79 292,96 308,146 292,184',[10,11,10,11,10,10,10,9,8,7,3],'#6a4029')
 +B('165,940 169,800 163,650 169,470 167,300 168,196 190,107 246,65 290,74',[0,5,3,6,4,5,6,5,0],'#e0ae72')
 +Bs(['176,900 180,830 176,770','171,740 168,660 172,600','178,290 177,230 184,180','206,118 226,94 256,84'],[0,3,0],'#4a2a1d')
 +F('170,712 176,700 182,712 176,728','#4a2a1d')
 // leather grip
 +form('160,404! 191,398! 189,560! 158,556!','#7d3b2c',F('180,390! 200,390! 200,570! 178,570!','#4c1f20')+[0,1,2,3,4,5].map(i=>B(`154,${436+i*24} 174,${424+i*24} 196,${414+i*24}`,[4,4,3],INK)).join('')+[0,1,2,3,4,5].map(i=>B(`160,${424+i*24} 166,${420+i*24} 173,${416+i*24}`,[0,4,0],'#c77a58')).join(''),5)
 +B('190,548 212,570 208,612 222,640',[9,8,7,0],INK)+B('190,548 210,570 206,608 217,628',[5,4,3,0],'#7d3b2c')
 // bronze
 +[[330,48],[574,16]].map(([y,h])=>form(`155,${y}! 197,${y-4}! 195,${y+h}! 157,${y+h+3}!`,'#c8863a',F(`180,${y-8}! 204,${y-8}! 204,${y+h+9}! 178,${y+h+9}!`,'#7c4622')+F(`161,${y-2}! 168,${y-3}! 168,${y+h+4}! 162,${y+h+4}!`,'#ffe2a0')+(h>20?B(`152,${y+15} 176,${y+13} 200,${y+10}`,[3,3,3],INK)+B(`152,${y+35} 176,${y+33} 200,${y+30}`,[3,3,3],INK):''),5)).join('')
 +form('157,900! 189,900! 184,962! 173,990! 163,962!','#c8863a',F('176,890! 200,890! 190,1000! 173,1000!','#7c4622')+F('162,900! 168,900! 170,950! 166,950!','#ffe2a0'),5)
 +form('286,180! 270,177 250,182 246,196 262,206 284,206!','#c8863a',F('290,196! 262,196 240,196 250,214! 290,214!','#7c4622')+F('278,182! 262,181 254,187 264,188!','#ffe2a0'),5)
 +spark(165,350,20,'#fffbe8')}
};
export const ITEMS={fireSword:{name:'Sword of Living Fire',tier:'ultra',col:['#ff7d1f','#ffd873','#5a1a12']},stormSpear:{name:'Spear of the Storm',tier:'epic',col:['#35d6e6','#e9ffff','#0e3f5e']},crook:{name:"Shepherd's Crook",tier:'common',col:['#c8863a','#ffe2a0','#4d3220'],r:.24,s:.56}};

const lum=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);return .3*r+.59*g+.11*b};
export const CSS='.im-f1,.im-f2{visibility:hidden}.im-live .im-f{animation:im-s .54s steps(1) infinite}.im-live .im-f1{animation-delay:-.36s}.im-live .im-f2{animation-delay:-.18s}@keyframes im-s{0%{visibility:visible}33.3%,to{visibility:hidden}}@media(prefers-reduced-motion:reduce){.im-live .im-f{animation:none}}';
/* mono=[dark,mid,light]: redraws the item in three flat tones, for impact frames. mono=[c] = flat silhouette */
export function item(id,{w=160,live=false,f=0,mono}={}){
 let s=(ART[id]||ART.crook)();
 if(!live)s=s.replace(/<g class="im-f im-f(\d)">([\s\S]*?)<\/g>/g,(m,k,b)=>+k==f?b:'');
 if(mono)s=s.replace(/#[0-9a-f]{6}/g,h=>{if(mono.length<2)return mono[0];const l=lum(h);return l<.3?mono[0]:l<.62?mono[1]:mono[2]});
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 1010" width="${w}" height="${Math.round(w*1010/360)}" class="${live?'im-live':''}" role="img" aria-label="${(ITEMS[id]||ITEMS.crook).name}">${live?`<style>${CSS}</style>`:''}${s}</svg>`}

/* ---------- impact drawing helpers: (ctx, t 0..1, opts) ---------- */
const box=(c,o)=>({w:c.canvas.width,h:c.canvas.height,seed:1,color:'#fff',...o,x:o.x??(o.w??c.canvas.width)/2,y:o.y??(o.h??c.canvas.height)/2});
/* focus lines: ink wedges in uneven clumps around a jagged clear centre. in:true = they rush inward (anticipation) */
export function speedLines(c,t,o={}){o=box(c,o);const{x,y,w,h,seed}=o,N=o.count||150,R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))*1.05,r0=(o.inner??.32)*Math.min(w,h),el=o.stretch??1.45;c.save();c.fillStyle=o.color;c.beginPath();
 let a=h1(seed,3)*6;for(let i=0;i<N;i++){const clump=h1(i>>3,seed+2);a+=TAU/N*(clump>.55?.42:1.5);const q=h1(i,seed),z=h1(i,seed+7),wd=(o.weight??1)*(.003+.017*q*q*q+(clump>.8?.006:0));
  const near=r0*(1+z*z*1.5+(o.in?(1-t)*2.6*z:t*.9*q)),ca=Math.cos(a),sa=Math.sin(a),e=1/Math.hypot(ca,sa/el);
  c.moveTo(x+ca*near*e,y+sa*near*e);c.lineTo(x+Math.cos(a-wd)*R,y+Math.sin(a-wd)*R);c.lineTo(x+Math.cos(a+wd)*R,y+Math.sin(a+wd)*R);c.closePath()}
 c.globalAlpha*=o.alpha??1;c.fill();c.restore()}
/* ink burst: a spiked blot with hollow curves between spikes, flying drops and tails */
export function splash(c,t,o={}){o=box(c,o);const{x,y,seed}=o,R=(o.r??.42)*Math.min(o.w,o.h)*(.35+.65*out3(cl(t*1.6))),thin=1-in3(t),N=o.spikes??17;c.save();c.translate(x,y);c.rotate(o.rot||0);c.fillStyle=o.color;c.beginPath();
 let p=[];for(let i=0;i<N;i++){const a=(i+h1(i,seed)*.75)/N*TAU,l=h1(i,seed+1);p.push([a,R*(.42+l*l*.95),R*(.2+.1*h1(i,seed+4))*thin])}
 p.forEach(([a,l,v],i)=>{const q=p[(i+1)%N],b=q[0]+(i==N-1?TAU:0),m=(a+b)/2;if(!i)c.moveTo(Math.cos(a)*l,Math.sin(a)*l);c.quadraticCurveTo(Math.cos(a+.07)*v*1.15,Math.sin(a+.07)*v*1.15,Math.cos(m)*v,Math.sin(m)*v);c.quadraticCurveTo(Math.cos(b-.07)*v*1.15,Math.sin(b-.07)*v*1.15,Math.cos(b)*q[1],Math.sin(b)*q[1])});c.fill();
 for(let i=0;i<(o.drops??34);i++){const a=h1(i,seed+11)*TAU,q=h1(i,seed+12),d=R*(.7+q*.95)*(.6+.55*out3(t)),s=R*(.008+.045*h1(i,seed+13)**3)*(1-t*.8),k=1+3.5*h1(i,seed+14);c.save();c.rotate(a);c.translate(d,0);c.beginPath();c.moveTo(-s*k*2,0);c.quadraticCurveTo(0,-s*1.2,s,-s*.6);c.arc(s*.6,0,s,-1,1);c.quadraticCurveTo(0,s*1.2,-s*k*2,0);c.fill();c.restore()}
 c.restore()}
/* slash: a razor crescent that sweeps on, then thins from the tail. Dry-brush gaps streak the inner side */
export function slash(c,t,o={}){o=box(c,o);const{x,y,seed}=o,r=(o.r??.62)*Math.min(o.w,o.h),A=o.from??-2.5,L=(o.sweep??3.1),hd=out3(cl(t*2.2)),tl=in3(cl(t*1.25-.25)),a0=A+L*tl,a1=A+L*hd,W=(o.width??.26)*r*(1-t*.55),S=48;if(a1-a0<.02)return;
 const arc=(k,g,z)=>{c.beginPath();for(let i=0;i<=S;i++){const u=i/S,a=lerp(a0,a1,u),q=r+W*.12*Math.sin(u*3.14);c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}for(let i=S;i>=0;i--){const u=i/S,a=lerp(a0,a1,u),q=r-W*k*Math.pow(Math.sin(Math.PI*Math.pow(u,1.7)),.8)*g;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fillStyle=z;c.fill()};
 c.save();c.translate(x,y);c.rotate(o.rot??-.5);c.scale(1,o.squash??.55);if(o.edge)arc(1.25,1,o.edge);arc(.85,1,o.color);if(o.core)arc(.34,1,o.core);
 c.strokeStyle=o.gap||INK;c.lineCap='round';for(let i=0;i<(o.streaks??9);i++){const u=h1(i,seed+3)*.55,q=r-W*(.3+.62*h1(i,seed+5)),s=lerp(a0,a1,u),e=lerp(a0,a1,u+.12+h1(i,seed+6)*.26);c.lineWidth=W*(.012+.03*h1(i,seed+8));c.beginPath();c.arc(0,0,q,s,e);c.stroke()}
 c.restore()}
/* impact frame: flat ground, focus lines, blot and the item in three hard tones. light:true = dark-on-pale (use once at most) */
export function invertFrame(c,t,o={}){o=box(c,o);const bg=o.bg||(o.light?'#efe6d2':'#05060d'),fg=o.fg||(o.light?'#0a0812':'#f4efe2');c.save();c.fillStyle=bg;c.fillRect(0,0,o.w,o.h);
 speedLines(c,t,{...o,color:fg,weight:o.weight??1.5,inner:o.inner??.42});
 if(o.accent)splash(c,.35+t*.4,{...o,color:o.accent,r:o.blot??.6});if(o.draw)o.draw(c,t);c.restore()}
/* angular sparks. ms = clock, not 0..1 */
export function embers(c,ms,o={}){o=box(c,o);const N=o.count||26,C=o.colors||['#ff7d1f','#ffd873'];c.save();for(let i=0;i<N;i++){const q=h1(i,o.seed),v=.00011+.00013*h1(i,o.seed+1),p=(q+ms*v)%1,x=o.x+(h1(i,o.seed+2)-.5)*o.w*(.5+p*.7)+Math.sin(ms*.0012+i*2)*o.w*.025,y=o.h*(1.02-p*1.05),s=o.w*(.003+.009*h1(i,o.seed+3)**2)*(1-p*.6);c.globalAlpha=(o.alpha??1)*Math.min(1,p*6,(1-p)*2.2);c.fillStyle=C[i%C.length];c.save();c.translate(x,y);c.rotate(Math.sin(ms*.002+i)*.8);c.beginPath();c.moveTo(0,-s*2.4);c.lineTo(s*.8,0);c.lineTo(0,s*1.5);c.lineTo(-s*.7,0);c.fill();c.restore()}c.restore()}

/* ---------- reveal ---------- */
const LV={common:1,uncommon:1,rare:2,epic:3,legendary:3,ultra:4};
// beats per level, ms: a anticipation, z hit-stop, f impact frames [kind,length], s settle
const PLAN={1:{a:380,z:50,f:[['small',130]],s:520},2:{a:480,z:70,f:[['cut',130],['ink',130]],s:680},3:{a:560,z:90,f:[['cut',140],['ink',140],['smear',150]],s:780},4:{a:640,z:110,f:[['pale',130],['cut',170],['ink',220],['smear',190]],s:900}};
export function reveal(host,{id='fireSword',tier,calm=false,auto=true,onDone}={}){
 const it=ITEMS[id]||ITEMS.crook,lv=LV[tier||it.tier]||1,pl=PLAN[lv],[ac,hi,dp]=it.col,R0=it.r??.42,mid='#'+[1,3,5].map(i=>Math.round(parseInt(ac.slice(i,i+2),16)*.72).toString(16).padStart(2,'0')).join(''),imp=pl.f.reduce((s,f)=>s+f[1],0),T1=pl.a,T2=T1+pl.z,T3=T2+imp,T4=T3+pl.s;
 calm=calm||(auto&&typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches);
 const el=document.createElement('div');el.style.cssText='position:absolute;inset:0;overflow:hidden;background:#060912';
 el.innerHTML=`<style>${CSS}</style><canvas></canvas><div style="position:absolute;left:0;top:0;transform-origin:50% 50%;will-change:transform">${item(id,{w:360,live:true}).replace('im-live','').replace(/<style>.*?<\/style>/,'')}</div><canvas></canvas>`;
 if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(el);
 const[bk,fx]=el.querySelectorAll('canvas'),art=el.querySelector('div'),b=bk.getContext('2d'),c=fx.getContext('2d'),fr=[...art.querySelectorAll('.im-f')];let W,H,u,raf=0,t0=0;
 for(const v of[bk,fx])v.style.cssText='position:absolute;inset:0;width:100%;height:100%';
 const size=()=>{W=host.clientWidth||393;H=host.clientHeight||852;u=Math.min(W/393,H/760);const d=Math.min(2,window.devicePixelRatio||1);for(const v of[bk,fx])if(v.width!=W*d){v.width=W*d;v.height=H*d;v.getContext('2d').setTransform(d,0,0,d,0,0)}};
 const im={},load=(k,m)=>new Promise(r=>{const i=new Image;i.onload=i.onerror=()=>{im[k]=i;r()};i.src='data:image/svg+xml,'+encodeURIComponent(item(id,{w:540,mono:m}))});
 const ready=calm?Promise.resolve():Promise.all([load('neg',['#f4efe2',ac,'#05060d']),load('pos',['#0a0812',ac,'#efe6d2']),load('sil',[ac]),load('hot',[hi]),load('dk',['#04050b'])]);
 const put=(g,k,p)=>{if(!im[k])return;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(p.s*(p.sx||1),p.s*(p.sy||1));g.drawImage(im[k],-180,-505,360,1010);g.restore()};
 const ink=(g,f)=>{g.save();f(g);g.restore()},Q=o=>({W,H,x:W/2,y:H*.47,...o}),zap=(g,q,n,r0,r1,w,col)=>ink(g,g=>{for(let i=0;i<n;i++){const a=(i+h1(i,q))/n*TAU;bolt(g,{x:W/2+Math.cos(a)*r0,y:H*.47+Math.sin(a)*r0,X:W/2+Math.cos(a)*r1,Y:H*.47+Math.sin(a)*r1,w,seed:q+i*17,color:col})}});
 const S0=it.s??.6,G=(g,o)=>({w:W,h:H,x:W/2,y:H*.47,seed:lv*7,...o});
 const hero=t=>({x:W/2,y:H*.47+Math.sin(t*.0016)*4*u,r:R0+Math.sin(t*.0011)*.012,s:S0*u});
 function ground(k,t){
  b.fillStyle='#070a15';b.fillRect(0,0,W,H);if(k<=0)return;const x=W/2,y=H*.47,m=Math.min(W,H);b.save();b.globalAlpha=k*(.45+.12*lv);const gr=b.createRadialGradient(x,y,0,x,y,m*(.5+.09*lv));gr.addColorStop(0,dp);gr.addColorStop(.45,dp+'88');gr.addColorStop(1,dp+'00');b.fillStyle=gr;b.fillRect(0,0,W,H);b.restore();
  if(lv>1)ink(b,g=>{g.translate(x,y);g.rotate(t*.00005);g.translate(-x,-y);rays(g,Q({r:m*.46,n:60+30*lv,seed:5,color:ac,a:.3*k,w:.8,heavy:.02}))})}
 // smear: two torn brush fans along the item's path
 function sweep(P,a,L,R){for(const m of[0,Math.PI]){const e=a-Math.PI/2+m,o=m?.92:1;for(let j=0;j<130;j++){const edge=h1(j,8+m)**.45,g=R*o*(.34+.66*edge),l=L*(.35+.75*h1(j,9+m)*edge),w=R*(.0012+.009*h1(j,4)**3)*(edge>.93?2:1);
  c.fillStyle=edge>.86?'#f4efe2':h1(j,12)>.6?hi:ac;c.beginPath();for(let i=0;i<=26;i++){const q=e-i/26*l;c.lineTo(P.x+Math.cos(q)*(g+w*(1-i/26)),P.y+Math.sin(q)*(g+w*(1-i/26)))}for(let i=26;i>=0;i--){const q=e-i/26*l;c.lineTo(P.x+Math.cos(q)*(g-w*(1-i/26)),P.y+Math.sin(q)*(g-w*(1-i/26)))}c.fill()}}}
 function seek(t){size();c.clearRect(0,0,W,H);let show=1,p=hero(t),f=(t/180|0)%3;
  if(calm){t=1e4;p=hero(0);f=0}
  if(t<T1){ // anticipation
   const k=t/T1,e=in3(k);b.fillStyle='#070a15';b.fillRect(0,0,W,H);
   if(lv>1)ink(b,g=>rays(g,Q({r:W*lerp(.95,.36,e),n:90+lv*50,seed:3,color:ac,a:.25+.35*k,w:.8,heavy:.02})));
   ink(b,g=>needles(g,Q({r:W*(.08+.2*k),n:70,seed:3,color:ac,a:.3+.4*k,w:.8*u})));
   const q={...p,s:S0*u*lerp(.8,.7,e),r:R0-.5*e-.1,sx:1-.25*e};show=0;c.globalAlpha=.25+.75*k;put(c,'sil',{...q,x:q.x-3*u,y:q.y-2*u});c.globalAlpha=e;put(c,'hot',{...q,x:q.x-1.6*u,y:q.y-u});c.globalAlpha=1;put(c,'dk',q);
   c.save();c.translate(W/2,H*.47);for(let i=0;i<6+lv*8;i++){const z=(k*1.6+h1(i,5))%1,a=h1(i,6)*TAU,d=(1-z)*W*.75,l=W*.05*(1-z)+3;c.save();c.rotate(a);c.fillStyle=i%3?ac:hi;c.globalAlpha=Math.min(1,z*3)*k;c.beginPath();c.moveTo(d,0);c.lineTo(d+l,-1.6*u*(1-z)-.4);c.lineTo(d+l,1.6*u*(1-z)+.4);c.fill();c.restore()}c.restore();
  }else if(t<T2){ // hit-stop: black, one razor line
   b.fillStyle='#04050b';b.fillRect(0,0,W,H);show=0;const k=(t-T1)/pl.z;c.save();c.translate(W/2,H*.47);c.rotate(-1.12);const L=(lv>1?H*.75:W*.4)*(.5+.5*out3(k)),q=(1+lv*.8)*u;c.fillStyle=hi;c.beginPath();c.moveTo(-L,0);c.quadraticCurveTo(0,-q,L,0);c.quadraticCurveTo(0,q,-L,0);c.fill();c.restore();
  }else if(t<T3){show=0;let q=t-T2,i=0;while(q>=pl.f[i][1])q-=pl.f[i++][1];const[kind,len]=pl.f[i],k=q/len,st=0,sx=k<.3?3*u:0,sy=k<.3?-2*u:0;
   const P={x:W/2+sx,y:H*.47+sy,r:R0,s:S0*u};
   if(kind=='small'){ground(.5,t);ink(c,g=>{rays(g,Q({r:W*.5,n:90,seed:4,color:hi,a:.4,w:.7,heavy:.02}));needles(g,Q({r:W*.24,n:80,seed:6,color:ac,a:.8,w:.9*u}))});put(c,'neg',{...P,s:S0*u*1.06})}
   if(kind=='cut'){ink(b,g=>{g.fillStyle='#04050b';g.fillRect(0,0,W,H);rays(g,Q({r:W*.42,n:300,seed:4,color:ac,a:.75,w:.9}));rays(g,Q({r:W*.6,n:90,seed:8,color:'#f4efe2',a:.6,w:.7,heavy:.02}))});const L=Math.hypot(W,H)*1.25;ink(c,g=>{cut(g,Q({x:W/2+sx,y:H*.47+sy,len:L,ang:-1.12,w:46*u,color:ac,strands:34,seed:4,bend:.07}));cut(g,Q({x:W/2+sx,y:H*.47+sy,len:L,ang:-1.12,w:24*u,color:'#f4efe2',strands:24,seed:9,bend:.07}));needles(g,Q({r:W*.3,n:110,seed:9,color:hi,w:1.1*u}))});zap(c,3,lv+2,W*.1,W*.62,3.4*u,'#f4efe2')}
   if(kind=='pale'){ink(b,g=>{g.fillStyle=mid;g.fillRect(0,0,W,H);rays(g,Q({r:W*.3,n:560,seed:12,color:'#05060b',a:.95,w:1.5,heavy:.12}))});zap(b,41,6,W*.12,W*.75,5*u,'#05060b');put(c,'pos',{...P,x:W*.4+sx,y:H*.72+sy,s:S0*u*2.05,r:.5});ink(c,g=>needles(g,Q({x:W*.62,y:H*.33,r:W*.2,n:90,seed:5,color:'#f4efe2',w:1.1*u})))};
   if(kind=='ink'){ink(b,g=>{g.fillStyle='#04050b';g.fillRect(0,0,W,H);rays(g,Q({r:W*.4,n:lv>3?380:300,seed:21,color:ac,a:.8,w:1}));rays(g,Q({r:W*.56,n:90,seed:27,color:'#f4efe2',a:.6,w:.7,heavy:.03}));needles(g,Q({r:W*(.3+.05*lv),n:170,seed:22,color:ac,w:1.7*u,sy:1.25}));needles(g,Q({r:W*(.2+.04*lv),n:120,seed:25,color:hi,w:1.2*u,sy:1.25}))});zap(b,51+(q/110|0)*13,lv+3,W*.12,W*.72,3.6*u,'#f4efe2');put(c,'neg',{...P,s:S0*u*(1.24-.06*k)})};
   if(kind=='smear'){b.fillStyle='#05060d';b.fillRect(0,0,W,H);c.fillStyle='#05060d';c.fillRect(0,0,W,H);ink(c,g=>rays(g,Q({r:W*.42,n:300,seed:31,color:ac,a:.5,w:.9})));const a=lerp(-2.3,R0,out3(cl((k<.4?.1:.7)+.3)));sweep(P,a,(k<.4?1.2:1.6),470*S0*u);put(c,'neg',{...P,r:a})}
  }else{const k=span(t,T3,T4),s=t-T3,d=Math.exp(-s/150)*(1-k);ground(cl(k*2.2),t);
   if(!calm)p={...p,r:p.r+Math.sin(s*.021)*.16*d*(lv>1?1:.5),s:p.s*(1+.2*d*Math.cos(s*.018))};
   if(k<1){const a=1-out3(k);b.globalAlpha=a;ink(b,g=>rays(g,Q({r:W*(.4+k*.9),n:240,seed:21,color:ac,a:.7*a,w:.9})));b.globalAlpha=1;if(k<.6){c.globalAlpha=1;if(lv>1&&(s/42|0)%3<2)zap(c,71+(s/84|0)*13,lv+1,W*.16,W*(.5+k),2.6*u*(1-k),hi)}
    if(k<.8)for(const q of[0,2.4,4.4])slash(b,.3+k*.55,G(b,{color:hi,r:.34+.62*out3(k),width:.035*(1-k),rot:.42,squash:1.25,from:q,sweep:1.3,streaks:2,gap:'#070a15'}))}
   embers(b,t,G(b,{count:6+lv*6,colors:[ac,hi],alpha:k,seed:2}));if(lv>1)embers(c,t+5e3,G(c,{count:lv*4,colors:[hi,ac],alpha:k,seed:8}))}
  art.style.visibility=show?'visible':'hidden';art.style.transform=`translate(${n(p.x-180)}px,${n(p.y-505)}px) rotate(${p.r.toFixed(4)}rad) scale(${p.s.toFixed(4)})`;fr.forEach((g,i)=>g.style.visibility=show&&i==f?'visible':'hidden')}
 const stop=()=>{cancelAnimationFrame(raf);raf=0},play=()=>{stop();if(calm){seek(0);onDone&&onDone();return}let done=0;t0=performance.now();const go=q=>{const t=Math.max(0,q-t0);seek(t);if(!done&&t>T4){done=1;onDone&&onDone()}raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)};
 if(auto)ready.then(play);else if(calm)seek(0);
 return{el,ready,seek,play,stop,duration:T4,beats:{anticipation:0,hitStop:T1,impact:T2,settle:T3,hero:T4},destroy(){stop();el.remove()}}}
