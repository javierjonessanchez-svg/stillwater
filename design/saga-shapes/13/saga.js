// Saga look 13, The Quiet Master: today's picture tints the app, the title stands behind its hills, and corners curve the way a hand draws them
import {paintScene,toneOf} from './scene.js';
import {live} from './live.js';
import {STORY} from './hero/road.js';
const root=document.documentElement,body=document.querySelector('#body'),sheet=document.querySelector('#sheet'),{min,max,round}=Math,on=()=>root.dataset.style==='saga',$=(s,e=body)=>e.querySelector(s);

/* ---------- the colour of the day: hue from the picture, lightness fixed here so words always read ---------- */
const KIN={rose:['rose','dawn','desert'],forest:['forest','sea','dawn'],dawn:['dawn','rose','desert'],desert:['desert','dawn','rose']},DAYS=Object.keys(KIN),now=new Date(),nth=round(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5),mood=DAYS[nth%4],tone=toneOf(mood);
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,hueOf=h=>{const[r,g,b]=[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16))),l=Math.cbrt(.4122*r+.5363*g+.0514*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return Math.atan2(.026*l+.7827*m-.8087*s,1.978*l-2.4286*m+.4506*s)};
const lch=(L,C,h)=>{const a=C*Math.cos(h),b=C*Math.sin(h),l=(L+.3963*a+.2158*b)**3,m=(L-.1056*a-.0639*b)**3,s=(L-.0895*a-1.2915*b)**3;return'#'+[4.0767*l-3.3077*m+.231*s,-1.2685*l+2.6098*m-.3413*s,-.0042*l-.7034*m+1.7076*s].map(v=>{v=max(0,min(1,v));return round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0')}).join('')};
const a0=hueOf(tone[0]),a1=hueOf(tone[1]),deep=Math.atan2(Math.sin(a0)+Math.sin(a1),Math.cos(a0)+Math.cos(a1)),warm=hueOf(tone[2]),sun=hueOf(tone[3]);// no blue or brown days
const set=o=>Object.entries(o).map(([k,[L,C,h]])=>`--${k}:${lch(L,C,h)}`).join(';'),st=document.createElement('style');
st.textContent=`html[data-style=saga][data-shade=dark]{${set({paper:[.25,.085,deep],card:[.335,.105,deep],fill:[.42,.115,deep],line:[.45,.1,deep],text:[.97,.012,sun],mute:[.82,.035,warm],accent:[.86,.105,warm],btn:[.92,.075,sun],on:[.25,.06,deep],lift:[.41,.12,deep],shade:[.13,.04,deep]})}}
html[data-style=saga][data-shade=light]{${set({paper:[.925,.045,warm],card:[.985,.01,sun],fill:[.88,.045,warm],line:[.86,.04,warm],text:[.25,.06,deep],mute:[.45,.06,deep],accent:[.5,.17,deep],btn:[.35,.095,deep],on:[.985,.01,sun],lift:[1,0,0],shade:[.42,.09,deep]})}}
html[data-style=saga]{--sun:${lch(.93,.08,sun)};--dusk:${lch(.25,.085,deep)};--near:${tone[5]}}`;document.head.append(st);

/* ---------- continuous corners: the curve starts early and tightens, and a hair of light follows it exactly ---------- */
const curve=(w,h,r,o=0)=>{const e=min(r*1.5,w/2,h/2),c=e*.19,x=w-o,y=h-o,f=n=>+n.toFixed(2);return`M${f(e)} ${o}H${f(w-e)}C${f(w-c)} ${o} ${f(x)} ${f(c)} ${f(x)} ${f(e)}V${f(h-e)}C${f(x)} ${f(h-c)} ${f(w-c)} ${f(y)} ${f(w-e)} ${f(y)}H${f(e)}C${f(c)} ${f(y)} ${o} ${f(h-c)} ${o} ${f(h-e)}V${f(e)}C${o} ${f(c)} ${f(c)} ${o} ${f(e)} ${o}Z`};
const SOFT='.pane,.jdoor,.slab,.mis,.topic,.go,.btn,.cst,#tabbar,.tpill,#bar button,.jev,.nx';
const ro=new ResizeObserver(l=>{for(const{target:e}of l){const w=e.offsetWidth,h=e.offsetHeight,r=parseFloat(getComputedStyle(e).borderTopLeftRadius)||0;if(!w||!on())continue;e.style.setProperty('--sq',`path('${curve(w,h,r)}')`);e.style.setProperty('--rim',`path(evenodd,'${curve(w,h,r)}${curve(w,h,r,1)}')`)}}),seen=new WeakSet;
const soften=()=>document.querySelectorAll(SOFT).forEach(e=>{if(!seen.has(e)){seen.add(e);ro.observe(e)}});

/* ---------- depth: while the scene is painted, everything from the first hill to the water is also painted on a second sheet.
   That sheet is the exact shape of the land, trees and houses, and lies over the title ---------- */
const PAINT=/^(fill|stroke|fillRect|strokeRect|drawImage|fillText)$/,PROPS=['fillStyle','strokeStyle','globalAlpha','lineWidth','lineCap','lineJoin','globalCompositeOperation'];
function layered(c,W,H,k,paint){const g=c.getContext('2d'),t=document.createElement('canvas');t.width=W*k;t.height=round(H*k);const m=t.getContext('2d'),P=CanvasRenderingContext2D.prototype,done=[];let state=0,start=0;
  for(const n of Object.getOwnPropertyNames(P)){const d=Object.getOwnPropertyDescriptor(P,n);if(typeof d.value!=='function'||/^(get|create|is|measure|put)/.test(n))continue;done.push(n);g[n]=(...a)=>{const out=d.value.apply(g,a);if(state===2)return out;
    if(n==='lineTo'&&start&&a[0]===0&&!state)state=1;start=n==='moveTo'&&a[0]===0;
    if(PAINT.test(n)){if(state&&n==='fillRect'&&a[0]===0&&a[2]>=W&&a[1]>H*.4){state=2;return out}if(!state||(n==='fillRect'&&a[2]>=W*.95))return out;for(const p of PROPS)m[p]=g[p]}
    m[n](...a);return out}}
  try{paint()}finally{for(const n of done)delete g[n]}
  const L=c.scene.L,f=document.createElement('canvas'),z=f.getContext('2d');f.width=c.width;f.height=round(L*k);f.className='fg';f.setAttribute('aria-hidden','true');z.drawImage(t,0,0);z.globalCompositeOperation='source-in';z.drawImage(c,0,0);
  const s=document.createElement('canvas');s.width=W;s.height=round(L);const q=s.getContext('2d',{willReadFrequently:true});q.drawImage(f,0,0,W,s.height);const d=q.getImageData(0,0,W,s.height).data,top=[];for(let x=0;x<W;x++){let y=s.height-3;while(y>0&&d[(y*W+x)*4+3]>150)y--;top.push(y)}z.clearRect(0,0,f.width,max(0,min(...top)-12)*k);return{f,top}}

function hero(b){b.dataset.set=1;const c=b.firstElementChild,lab=$('.lab',b),tv=$('.tv',b),W=b.clientWidth,k=2,words=lab.textContent.split(' ');
  // the title is as wide as the picture allows
  lab.style.fontSize='100px';const r=document.createRange(),node=lab.firstChild;let at=0,wide=1;for(const w of words){r.setStart(node,at);r.setEnd(node,at+w.length);wide=max(wide,r.getBoundingClientRect().width);at+=w.length+1}lab.style.fontSize=min(92,100*(W-40)/wide)+'px';
  tv.style.fontSize=parseFloat(tv.style.fontSize)*1.12+'rem';
  const want=tv.offsetTop-26,h=round(want/.645),{f,top}=layered(c,W,h,k,()=>paintScene(c,W,h,'day'+nth,mood,false,k,'')),L=c.scene.L,off=want-L;b.style.setProperty('--ch',h+'px');b.style.setProperty('--cy',off+'px');
  f.style.cssText=`width:${W}px;height:${f.height/k}px;top:${off}px`;c.after(f);
  // set the last line down into the hills until just its foot is hidden and the word still reads
  const px=parseFloat(lab.style.fontSize),lw=lab.offsetWidth;let base=L;for(;base>L*.4;base--){let hid=0,worst=0,n=0;for(let x=22;x<min(W-20,20+lw);x++){const o=max(0,base-top[x]);hid+=o;worst=max(worst,min(o,px));n++}if(hid/n<px*.045&&worst<px*.12)break}
  const y=base+off-lab.offsetHeight+px*.05;lab.style.top=max(84,y)+'px';if(y<84)f.remove();live(c)} // no room to stand behind the hills: stand in front

const HOME={gf:['kites',0],gb:['scrolls',2],gs:['olives',1],gx:['well',2]},jobs=[];
let ready=0,busy=0;const run=()=>{if(busy)return;busy=1;(function go(){const j=jobs.shift();if(!j)return busy=0;if(j[0].isConnected){const[c,id,m,p]=j,b=c.parentElement;paintScene(c,b.clientWidth,max(b.clientHeight,b.clientWidth*1.25),id,m,false,2.4,p);c.classList.add('on')}setTimeout(go,30)})()};
function dress(){if(!on())return;const t=$('#today');
  if(t&&ready&&!t.dataset.set&&$('#tr')?.textContent&&t.firstElementChild.classList.contains('on')){hero(t);for(const id in HOME){const c=$(`#${id} .pic canvas`);if(c)jobs.push([c,'pic'+id,KIN[mood][HOME[id][1]],HOME[id][0]])}setTimeout(run,60)}
  const lv=$('.stage~.lvl');if(lv){const s=document.createElement('div');s.className='slab';lv.before(s);let n=lv;while(n&&!n.matches('.jgrid,h3')){const x=n.nextElementSibling;s.append(n);n=x}
    const ic=$('[data-j=chests] .i')?.cloneNode(true);if(ic)$('.cst')?.append(ic);
    for(const[j,pic]of[['tree',['garden','forest']],['story',(STORY.find(x=>x.name===$('[data-j=story] span')?.textContent)||STORY[0]).pic]]){const d=$(`.jgrid [data-j=${j}]`);if(!d)continue;const p=document.createElement('span'),c=document.createElement('canvas');p.className='pic';p.setAttribute('aria-hidden','true');p.append(c);d.append(p);d.classList.add('seen');jobs.push([c,'door'+j,pic[1],pic[0]])}run()}
  soften()}
let due=0;new MutationObserver(()=>{if(!due){due=1;requestAnimationFrame(()=>{due=0;dress()})}}).observe(body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
new MutationObserver(soften).observe(document.querySelector('#feed'),{childList:true});
body.addEventListener('scroll',()=>sheet.classList.toggle('gone1',body.scrollTop>30),{passive:true});(async()=>{for(const f of['800 40px Mona','20px Alegreya'])for(let i=0;i<40&&!(await document.fonts.load(f).catch(()=>[1])).length;i++)await new Promise(r=>setTimeout(r,50));ready=1;dress()})();
