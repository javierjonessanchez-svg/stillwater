// One verse laid out on a moving painting: a For You card. app.js decides which verse and what the buttons do; this file only builds, fits and starts the picture.
import {splitVerse} from './words.js';import {startScene,frame} from './land.js';import {startSea} from './sea.js';import {clock,still,pic,rail} from './base.js';
import {CALM,known as isCalm,tone,calmOf,calmDay,calmSky,wake,files} from './calm.js';import {spotOf as spot} from './spots.js';
/* Neutral has its own quiet backgrounds (calm.js); everything else about a page is the same. app.js says which style is on */
let calm=false;export const calmly=v=>{calm=v};export const spotOf=(id,mood,before)=>calm?calmOf(id,before):spot(id,mood,before);
export const calmTop=(p,night)=>tone(p,night).sky;export const calmPic=(p,night)=>new URL(tone(p,night).pic,import.meta.url).href;export {calmSky,calmDay};export {swipeEdge} from './soft.js';
// key: the largest size of the big words. low: the largest size of the rest. top: where the big words begin, in hundredths of the height.
// light: cream words above, below. sky, mid, land: the painting's own colours, for the strip behind the clock and until the picture has loaded
const LAY={shore:{key:4.6,low:1.72,top:8.6,light:[0,0],sky:[214,216,187],mid:[158,191,195],land:[217,178,147]},mountain:{key:4.1,low:1.72,top:8.6,light:[0,0],sky:[61,154,228],mid:[138,193,222],land:[124,140,90]},
 olive:{key:4.1,low:1.42,top:8.6,light:[0,0],sky:[145,222,209],mid:[150,185,171],land:[202,157,77]},desert:{key:3.95,low:1.72,top:25,light:[0,0],sky:[135,208,230],mid:[199,210,208],land:[188,106,113]},
 night:{key:3.7,low:1.72,top:11,light:[1,1],sky:[104,99,190],mid:[80,130,188],land:[126,122,171]},rain:{key:4.4,low:1.72,top:29,light:[0,0],sky:[101,135,202],mid:[154,164,199],land:[35,102,116]},
 lake:{key:3.15,low:1.72,top:35,light:[0,0],sky:[110,197,211],mid:[174,173,156],land:[59,151,191]},road:{key:4.4,low:1.72,top:20,light:[0,0],sky:[136,182,222],mid:[150,188,179],land:[98,147,101]},
 cloud:{key:4.2,low:1.72,top:9,light:[0,0],sky:[162,162,169],mid:[217,176,159],land:[122,76,87]},dusk:{key:3.8,low:1.72,top:21,light:[0,1],sky:[175,172,178],mid:[205,129,113],land:[13,42,62]}};
for(const p of CALM){const t=tone(p);LAY[p]={key:3.6,low:1.6,top:14,...t,light:[+t.light,+t.light]}}
const live=new Map(),tag=(n,c,t)=>{const e=document.createElement(n);if(c)e.className=c;if(t!==undefined)e.textContent=t;return e};
export const lightTop=place=>!!LAY[place].light[0];
// every word its own box, so they can arrive one by one. A stop after the big words stands in front of the cloud, so the cloud can never change what the verse says
function put(box,words,from=0){words.split(' ').forEach((w,k,a)=>{if(k)box.append(' ');const e=tag('span','l-w',w);e.style.setProperty('--i',k+from);const stop=k===a.length-1&&/^(.*?[\p{L}\p{N}])([^\p{L}\p{N}]+)$/u.exec(w);
  if(stop){e.textContent=stop[1];const p=tag('span','l-w l-pt',stop[2]),n=tag('span','l-nb');p.style.setProperty('--i',k+from);n.append(e,p);box.append(n)}else box.append(e)})}
/* the painting of a page, and the two places for its words: say above, info below */
function base(el,place,night){if(calm&&!isCalm(place))place=calmOf(place,night?[]:['night']);const quiet=isCalm(place),L=quiet?tone(place,night):LAY[place],words=quiet?[L.light,L.light]:[night||L.light[0],night||L.light[1]],bg=tag('div','l-bg'),img=tag('img'),say=tag('div','in l-say'),info=tag('div','cap l-info'),dim=c=>night&&!quiet?c.map(n=>Math.round(n*.42)):c;
 el.classList.add('look','l-'+place);el.classList.toggle('l-light',!!words[0]);el.classList.toggle('l-lightlow',!!words[1]);el.classList.toggle('l-dim',!!night&&!quiet);el.dataset.place=place;el.style.setProperty('--sky',`rgb(${dim(L.sky)})`);el.style.setProperty('--land',`rgb(${dim(L.land)})`);el.style.background=`linear-gradient(rgb(${dim(L.sky)}),rgb(${dim(L.mid)}) 55%,rgb(${dim(L.land)}))`;
 if(quiet){calmSky(bg,place,night,true);el.append(bg,say,info);return{say,info}}
 img.alt='';img.draggable=false;img.decoding='async';img.loading='lazy';img.src=new URL((place==='shore'?'paint':place)+'.webp',import.meta.url).href;img.onerror=()=>img.remove();bg.append(img);bg.edge=dim(L.sky);bg.foot=dim(L.land);el.append(bg,say,info);return{say,info}}
/* the verse's place, a short line, and the button to the chapter */
function foot(info,o){info.append(tag('h2','l-ref',o.ref));if(o.about)info.append(tag('p','l-about',o.about));if(o.read){const b=tag('button','l-read');b.append(tag('b','',o.read));b.insertAdjacentHTML('beforeend','<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>');info.append(b)}}
/* fills an empty card. o: place, text, ref, about (a short line, may be empty), read (the words on the button), night (dimmed) */
export function fill(el,o){const{say,info}=base(el,o.place,o.night),{key,rest}=splitVerse(o.text,56),p=tag('p','l-t'),ink=tag('span','ink'),k=tag('span','l-key');el.classList.toggle('l-long',!rest&&key.length>90);
 put(k,key);ink.append(k);p.append(ink);say.append(p);if(rest){const l=tag('p','l-low'),i=tag('span','ink',rest);l.append(i);info.append(l)}foot(info,o);return el}
/* every other kind of page (quiz, story, prayer...): its own content on the same paintings, with more haze behind it. o.html is made and escaped by app.js */
export function fillOther(el,o){const{say,info}=base(el,o.place,o.night);el.classList.add('l-other');say.innerHTML=o.html;foot(info,o);return el}
/* only the painting, for the Verses page of the Bible: it stays while the verses slide over it. el must already be on the page */
export function backdrop(el,o){base(el,o.place,o.night);el.classList.add('l-back');el.classList.toggle('l-bare',!!o.bare);lay(el);return el}
/* the still painting again in its place, once el has a size */
export const settle=lay;
/* the words of such a page, as large as fits above the buttons. It uses the whole width, or stays left of the buttons, whichever gives larger words */
function fitOther(el,head){const q=c=>el.querySelector(c),say=q('.l-say'),info=q('.l-info'),about=q('.l-about'),H=el.clientHeight,b=rail(el),words=[...el.querySelectorAll('.l-say .t')],cut=()=>words.some(t=>t.scrollWidth>t.clientWidth+1),set=k=>el.style.setProperty('--k',k.toFixed(2));
 const best=narrow=>{el.classList.toggle('l-narrow',narrow);const end=(narrow?info.offsetTop:Math.min(info.offsetTop,b.y))-H*.02;for(let k=1.1;k>.38;k-=.05){set(k);if(say.offsetHeight<=end-head&&!cut())return[k,end]}return[0,end]};
 let pick;for(const hide of[false,true]){if(about)about.hidden=hide;const a=best(false),c=best(true);pick=a[0]>=c[0]&&a[0]?[false,...a]:[true,...c];if(pick[1]>=.85||!about)break}
 const more=q('.more');if(!pick[1]&&more)more.hidden=true;el.classList.toggle('l-narrow',pick[0]);set(pick[1]||.4);el.style.setProperty('--top',(head+Math.max(0,pick[2]-head-say.offsetHeight)*.3).toFixed(1)+'px');lay(el);live.get(el)?.size?.()}
/* sizes: as large as the verse allows. The big words give way a little first, then the rest, then the place on the page, then the short line */
export function fit(el,head=0){const q=c=>el.querySelector(c),L=LAY[el.dataset.place],k=q('.l-key'),say=q('.l-say'),info=q('.l-info'),H=el.clientHeight;if(!H)return;if(!k)return fitOther(el,head);const n=k.textContent.length;el.classList.remove('l-narrow');
 let big=Math.min(L.key,n<=22?9:n<=34?3.9:n<=60?3.1:n<=100?2.5:n<=170?2.05:1.75),low=L.low,top=Math.max(head,L.top/100*H);const line=q('.l-low'),about=q('.l-about');if(about)about.hidden=false;
 const set=()=>{el.style.setProperty('--key',big.toFixed(2));el.style.setProperty('--low',low.toFixed(2));el.style.setProperty('--top',top.toFixed(1)+'px')},
  wide=()=>k.scrollWidth>say.clientWidth+1,tall=()=>say.offsetTop+say.offsetHeight+H*.03>info.offsetTop,down=(v,to,by)=>Math.max(to,v-by);
 set();while(wide()&&big>1.2){big-=.1;set()}
 const steps=[()=>line&&low>1.4&&(low=down(low,1.4,.08)),()=>big>2.6&&(big=down(big,2.6,.12)),()=>top>head&&(top=down(top,head,H*.03)),()=>line&&low>1.16&&(low=down(low,1.16,.06)),()=>about&&!about.hidden&&(about.hidden=true),()=>big>1.3&&(big=down(big,1.3,.08)),()=>line&&low>.9&&(low=down(low,.9,.05)),()=>big>.8&&(big=down(big,.8,.05))];
 const shrink=()=>{for(const s of steps)while(tall()&&s())set()}; // a step gives nothing back when it has no more to give
 shrink();
 // big words never lie behind the buttons: first the page moves up, then the lines get shorter
 const b=rail(el),hit=()=>{const o=el.getBoundingClientRect();return[...k.querySelectorAll('.l-w')].some(e=>{const w=e.getBoundingClientRect();return w.right-o.left>b.x+2&&w.bottom-o.top>b.y+2})};
 while(hit()&&top>head){top=down(top,head,H*.03);set()}if(hit()){el.classList.add('l-narrow');while(wide()&&big>.8){big-=.1;set()}shrink()}
 lay(el)}
// the still painting lies exactly where the moving one will appear
function lay(el){const i=el.querySelector('.l-bg img');if(!i)return;const p=el.dataset.place;if(p==='shore'||isCalm(p))return;const f=frame(el,p);i.style.cssText=`inset:auto;left:${-f.ox}px;top:${-f.oy}px;width:${704*f.s}px;height:${1536*f.s}px;max-width:none`}
/* pictures: at most three pages move, the one on screen and its neighbours */
export async function start(el){if(isCalm(el.dataset.place))return wake(el);if(live.has(el))return;const me={};live.set(el,me);try{await document.fonts.load('650 40px "Alegreya Var"');const s=await(el.dataset.place==='shore'?startSea(el):startScene(el,el.dataset.place));if(live.get(el)!==me||!el.isConnected){s?.stop();if(live.get(el)===me)live.delete(el);return}live.set(el,s||me)}catch(e){if(live.get(el)===me)live.delete(el)}}
export function stop(el){const s=live.get(el);live.delete(el);s?.stop?.()}
export function sweep(){for(const el of[...live.keys()])if(!el.isConnected)stop(el)}
export function hold(v,only=null){const now=clock.only!==only;clock.only=only;if(only&&now)live.get(only)?.wake?.();if(clock.hold===v)return;clock.hold=v;if(!v)for(const s of live.values()){s.size?.();s.wake?.()}}
export function motion(on){still.off=!on;document.documentElement.classList.toggle('still',!on);if(on)for(const s of live.values())s.wake?.()}
export const again=el=>live.get(el)?.size?.();
// the paintings are fetched one by one once the first page stands, so the feed works without a connection later
let fetched=false;export async function keep(night){if(fetched||navigator.connection?.saveData)return;fetched=true;const quiet=ms=>new Promise(r=>setTimeout(()=>(globalThis.requestIdleCallback||setTimeout)(r,{timeout:2000}),ms));await quiet(6000);for(const p of calm?['']:Object.keys(LAY).filter(p=>!isCalm(p)))for(const f of calm?files(night):p==='shore'?['paint.webp','sand.webp','masks.webp','bank.webp']:[p+'.webp',p+'-a.webp',p+'-b.webp'])try{await(await fetch(new URL(f,import.meta.url),{priority:'low'})).blob();await quiet(150)}catch{fetched=false;return}}
/* the picture for Share: the same painting with the words on it */
export async function poster(place,words,ref,W=1080,H=1350){const c=tag('canvas'),g=c.getContext('2d'),L=LAY[place],quiet=isCalm(place),i=await pic(quiet?L.pic:(place==='shore'?'paint':place)+'.webp');c.width=W;c.height=H;await document.fonts.load('650 80px "Alegreya Var"');
 const s=Math.max(W/i.width,H/i.height);g.drawImage(i,(W-i.width*s)/2,(H-i.height*s)*.3,i.width*s,i.height*s);
 const light=!!L.light[0],veil=light?'34,26,84':'255,246,226',z=g.createLinearGradient(0,0,0,H);for(const[p,a]of[[0,.34],[.45,.5],[.8,.42],[1,.4]])z.addColorStop(p,`rgba(${veil},${quiet?0:a})`);g.fillStyle=z;g.fillRect(0,0,W,H);
 let fs=118,l;do{fs-=3;g.font=`650 ${fs}px "Alegreya Var", Alegreya, serif`;l=[''];for(const w of words.split(' ')){const t=(l.at(-1)+' '+w).trim();if(g.measureText(t).width>W-190)l.push(w);else l[l.length-1]=t}}while(l.length*fs*1.16>900&&fs>24);
 g.fillStyle=quiet?light?'#fffcf7':'#24292e':light?'#fff7e6':'#3a1133';g.textAlign='center';const y=Math.max(90,(1120-l.length*fs*1.16)/2);l.forEach((t,k)=>g.fillText(t,W/2,y+fs+k*fs*1.16));g.font='700 46px "Alegreya Var", Alegreya, serif';g.fillText(ref,W/2,H-90);return c}
