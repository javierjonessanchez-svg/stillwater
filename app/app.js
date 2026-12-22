import {THEMES} from './themes.js';
import {LINKS,LIBRARY} from './links.js';
import {social,enabled} from './social.js';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const feed=$('#feed'),water=$('#water'),wave=$('#water svg'),sheet=$('#sheet'),body=$('#body'),root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- saved state (this device only) ---------- */
const KEY='stillwater';
const DEFAULTS={name:'',goal:15,tr:'bsb',size:1,look:'colour',keys:true,voice:true,mode:'order',theme:'Peace',pos:'JHN.1.1',tpos:0,saved:{},gone:{},notes:{},noteAt:{},hl:{},at:0,plan:null,read:{},days:{},done:{},friends:{},week:5,pact:'',started:false};
const REF=/^[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}$/,isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),str=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=(v,hi,d=0)=>Number.isFinite(+v)?Math.max(0,Math.min(hi,+v)):d;
/* anything read back from storage, a backup or the account is checked before it is used */
export function clean(d){
  const o=structuredClone(DEFAULTS);if(!isObj(d))return o;
  for(const k in DEFAULTS)if(d[k]!==undefined&&d[k]!==null&&typeof d[k]===typeof DEFAULTS[k]&&!isObj(DEFAULTS[k]))o[k]=d[k];
  o.name=str(d.name,30);o.pact=str(d.pact,120);o.goal=num(d.goal,240,15)||15;o.week=Math.round(num(d.week,7,5))||5;o.size=Math.max(.8,num(d.size,1.5,1));o.tpos=Math.floor(num(d.tpos,1e5));o.at=num(d.at,Date.now()+864e5);
  if(!['bsb','kjv'].includes(o.tr))o.tr='bsb';if(!['order','theme','saved'].includes(o.mode))o.mode='order';if(!Object.hasOwn(THEMES,o.theme))o.theme='Peace';if(!REF.test(o.pos))o.pos='JHN.1.1';
  const map=(src,key,val)=>{const m={};if(isObj(src))for(const k of Object.keys(src))if(key.test(k)){const v=val(src[k]);if(v!==undefined)m[k]=v}return m},time=v=>num(v,1e14)||undefined,DAY=/^\d{4}-\d\d-\d\d$/;
  for(const k of['saved','gone','noteAt'])o[k]=map(d[k],REF,time);
  o.notes=map(d.notes,REF,v=>str(v,20000)||undefined);o.hl=map(d.hl,REF,v=>Array.isArray(v)&&[0,1,2,3,4].includes(v[0])?[v[0],num(v[1],1e14)]:undefined);
  o.days=map(d.days,DAY,v=>num(v,86400)||undefined);o.done=map(d.done,DAY,()=>1);if(!isObj(d.done))for(const k in o.days)if(o.days[k]>=o.goal*60)o.done[k]=1;
  o.read=map(d.read,/^[1-3A-Z]{3}$/,v=>map(v,/^\d{1,3}$/,()=>1));
  o.plan=isObj(d.plan)&&/^(gospels|john|psalms|letters|nt|year)$/.test(d.plan.id)?{id:d.plan.id,done:map(d.plan.done,/^[1-3A-Z]{3}\d{1,3}$/,v=>str(v,10)||undefined)}:null;
  o.friends={};if(isObj(d.friends))for(const k of Object.keys(d.friends).slice(0,100)){const f=d.friends[k];if(isObj(f)&&DAY.test(f.d)&&k!=='__proto__')o.friends[k.slice(0,30)]={d:f.d,m:Math.floor(num(f.m,1440)),g:Math.floor(num(f.g,1440)),w:Math.floor(num(f.w,7)),t:Math.floor(num(f.t,7,5))||5,p:str(f.p,120),r:REF.test(f.r)?f.r:'JHN.1.1',q:str(f.q,280)}}
  if(typeof d.owner==='string')o.owner=d.owner;return o}
const stored=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
const S=clean(stored());
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){const d=stored();if(d)Object.assign(S,clean(d),{pos:S.pos,mode:S.mode,theme:S.theme,tpos:S.tpos})}});
let warned=false;
/* save() marks a change the reader made; save(false) just writes to the phone */
let cloud=null;
const save=(mine=true)=>{if(mine){S.at=Date.now();cloud?.soon()}try{localStorage.setItem(KEY,JSON.stringify(S))}catch{if(!warned){warned=true;toast('This phone is out of storage, so changes may not be kept.')}}};
const pad=n=>String(n).padStart(2,'0'), dayKey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const secsToday=()=>S.days[dayKey()]||0, goalSecs=()=>S.goal*60;
const met=k=>!!S.done[k];
/* a weekly target rather than a streak: one missed day never wipes anything out */
function weekDays(){const d=new Date();d.setHours(12);let n=0;do{if(met(dayKey(d)))n++;d.setDate(d.getDate()-1)}while(d.getDay()!==0);return n}
/* days in a row; today only counts once it's finished, and an unfinished today doesn't break it */
function streak(){const d=new Date();d.setHours(12);let n=0;if(!met(dayKey(d)))d.setDate(d.getDate()-1);while(met(dayKey(d))){n++;d.setDate(d.getDate()-1)}return n}
const allDays=()=>Object.keys(S.done).length, days=n=>`${n} ${n===1?'day':'days'}`;

/* ---------- data ---------- */
const cache=new Map();
function get(path){
  if(!cache.has(path)){const p=fetch('data/'+path).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});p.catch(()=>cache.delete(path));cache.set(path,p);
    if(cache.size>90)cache.delete(cache.keys().next().value)}
  return cache.get(path)}
const BOOKS=await get('books.json');
const B=Object.fromEntries(BOOKS.map((b,i)=>[b[0],{i,name:b[1],ch:b[2],total:b[2].reduce((a,c)=>a+c,0)}]));
let total=0;for(const b of BOOKS){B[b[0]].start=total;total+=B[b[0]].total}
const text=(b,tr=S.tr)=>get(`bible/${tr}/${b}.json`), keysOf=b=>get(`key/${b}.json`).catch(()=>({})), study=(b,c)=>get(`study/${b}/${c}.json`);
const parse=r=>{const[b,c,v]=r.split('.');return{b,c:+c,v:parseInt(v)||1}}, idOf=o=>`${o.b}.${o.c}.${o.v}`;
const human=r=>{const m=r.split('.');return `${m[0]==='PSA'?'Psalm':B[m[0]]?.name||m[0]} ${m[1]}:${m[2]}`};
const valid=r=>{const m=/^([1-3A-Z]{3})\.(\d+)\.(\d+)$/.exec(r||'');return !!(m&&B[m[1]]&&B[m[1]].ch[m[2]-1]>=+m[3]&&+m[3]>0)};
const toGlobal=o=>{const k=B[o.b];let n=k.start+o.v-1;for(let i=0;i<o.c-1;i++)n+=k.ch[i];return n};
function fromGlobal(n){let lo=0;while(lo<65&&B[BOOKS[lo+1][0]].start<=n)lo++;const b=BOOKS[lo][0];n-=B[b].start;let c=0;while(n>=B[b].ch[c])n-=B[b].ch[c++];return{b,c:c+1,v:n+1}}

/* ---------- ink colour for each part of the Bible: [background, water] ---------- */
const INK=[[5,'#7A2E33','#571C24'],[17,'#6A481D','#4B3010'],[22,'#24407F','#152A5C'],[39,'#5A2C63','#3D1945'],[43,'#1F6650','#124536'],[44,'#1E6070','#11424F'],[65,'#2F5676','#1B3A56'],[66,'#7C2A4A','#581730']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), ink=b=>INK.find(x=>B[b].i<x[0]);
const tone=b=>{const x=ink(b),k=S.look==='night'?.34:1;return[rgb(x[1]).map(n=>n*k),rgb(x[2]).map(n=>n*k)]};
const mix=(a,b,t)=>'rgb('+a.map((n,i)=>Math.round(n+(b[i]-n)*t)).join()+')';

/* ---------- the feed: a small window of slides over an endless list ---------- */
let list=null,win=[],H=1,cur=null,busy=false,token=0;
function rng(seed){return()=>{seed=seed*16807%2147483647;return seed/2147483647}}
function themeList(t){const a=[...(THEMES[t]||[])].filter(valid),r=rng([...dayKey()+t].reduce((n,c)=>(n*31+c.charCodeAt(0))%2147483646,7)+1);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeList(){
  if(S.mode==='theme'){const a=themeList(S.theme);return{len:a.length,at:i=>parse(a[i])}}
  if(S.mode==='saved'){const a=Object.keys(S.saved).filter(valid).sort((x,y)=>S.saved[y]-S.saved[x]);if(a.length)return{len:a.length,at:i=>parse(a[i])};S.mode='order'}
  return{len:total,at:fromGlobal}}
async function item(i){const o=list.at(i),d=await text(o.b);return{...o,n:i,id:idOf(o),t:d[o.c-1]?.[o.v-1]||'',head:S.tr==='kjv'&&o.b==='PSA'&&o.v===1?(await get('psalm_titles.json').catch(()=>({})))[o.c]:''}}
const SIZES=[[45,2.65],[90,2.25],[140,1.95],[200,1.7],[280,1.5],[380,1.32],[1e9,1.16]];
function slide(x){
  const el=document.createElement('article');el.className='v';el.dataset.id=x.id;
  const inn=document.createElement('div');inn.className='in';
  inn.innerHTML=`${x.head?`<span class="r" style="margin:0 0 1rem">${esc(x.head)}</span>`:''}<p class="t" style="--fs:${SIZES.find(s=>x.t.length<=s[0])[1]}rem"><span${S.hl[x.id]?.[0]?` class="hl${S.hl[x.id][0]}"`:''}>${esc(x.t)}</span></p><span class="r">${esc(human(x.id))}</span>`;
  el.append(inn);x.el=el;x.inn=inn;return el}
async function addKey(x){
  if(!S.keys||x.keyed)return;x.keyed=true;const k=(await keysOf(x.b))[x.c]?.[x.v];
  if(k&&x.el){const b=document.createElement('button');b.className='k';b.innerHTML=`${esc(k[1])}<b>${esc(AUTHORS[k[0]]?.[0]||'')}</b>`;b.onclick=e=>{e.stopPropagation();openStudy('notes')};x.inn.append(b)}
  fit(x)}
function fit(x){ // shrink rather than clip
  if(!x.el?.isConnected)return;const cs=getComputedStyle(x.el),room=H-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),k=x.inn.querySelector('.k');
  if(k&&x.inn.offsetHeight>room)k.remove();
  const p=x.inn.querySelector('.t');let f=parseFloat(p.style.getPropertyValue('--fs'));while(x.inn.offsetHeight>room&&f>.8){f-=.06;p.style.setProperty('--fs',f+'rem')}}
let touching=false,scrolled=0;const nap=ms=>new Promise(r=>setTimeout(r,ms));
for(const e of['touchstart','touchend','touchcancel'])feed.addEventListener(e,x=>touching=x.touches.length>0,{passive:true});
async function build(at,keep=false){
  const t=++token;let late=false;busy=true;
  try{
    const ids=[];for(let i=Math.max(0,at-18);i<=Math.min(list.len-1,at+26);i++)ids.push(i);
    const old=new Map(win.map(x=>[x.n,x]));
    const got=await Promise.allSettled(ids.map(i=>keep&&old.has(i)?old.get(i):keep||i===at?item(i):Promise.race([item(i),nap(250).then(()=>{late=true;throw 0})])));
    if(t!==token)return;
    // a book that isn't on this phone yet leaves a gap at the edge instead of blocking what is
    let lo=ids.indexOf(at),hi=lo;if(got[lo]?.status!=='fulfilled')throw Error('missing');
    while(lo>0&&got[lo-1].status==='fulfilled')lo--;while(hi<got.length-1&&got[hi+1].status==='fulfilled')hi++;
    const next=got.slice(lo,hi+1).map(g=>g.value).filter(x=>x.t);if(!next.length)throw Error('empty');
    if(keep){ // never swap slides under a moving finger
      while(touching||performance.now()-scrolled<110){await nap(50);if(t!==token)return}
      const now=win[Math.max(0,Math.min(win.length-1,Math.round(feed.scrollTop/H)))];if(now){focus(now);at=now.n}
      if(!next.some(x=>x.n===at)){busy=false;return build(at,true)}}
    let idx=next.findIndex(x=>x.n>=at);if(idx<0)idx=next.length-1;
    next.forEach(x=>x.el||slide(x));
    feed.style.scrollSnapType='none';feed.replaceChildren(...next.map(x=>x.el));win=next;
    feed.scrollTop=idx*H;feed.style.scrollSnapType='';
    win.forEach(x=>{if(!x.fitted){x.fitted=true;fit(x)}});
    settle(true);paint();if(late&&!keep&&(lo>0||hi<ids.length-1))setTimeout(()=>t===token&&build(cur.n,true));return true;
  }catch(e){if(t===token){if(!keep)toast('That part isn’t saved on this phone yet. Connect to the internet once to load it.',3600);return false}}
  finally{if(t===token)busy=false}}
function paint(){
  if(!win.length)return;const p=Math.max(0,Math.min(win.length-1,feed.scrollTop/H)),i=Math.floor(p),f=p-i,a=win[i],b=win[Math.min(i+1,win.length-1)];
  const [a1,a2]=tone(a.b),[b1,b2]=tone(b.b),bg=mix(a1,b1,f);
  root.style.setProperty('--bg',bg);root.style.setProperty('--deep',mix(a2,b2,f));
  const level=x=>S.mode==='order'?x.v/B[x.b].ch[x.c-1]:Math.min(1,secsToday()/goalSecs()),lv=level(a)+(level(b)-level(a))*f;
  water.style.transform=`translateY(${(1-lv*.94)*100}%)`;
  if(calm.matches)return;
  wave.style.transform=`translateX(${-((a.n+f)*140%600)-300}px)`;
  for(const[x,d]of[[a,-f],[b,1-f]])if(x.inn&&(x!==a||a!==b)){x.inn.style.opacity=Math.max(0,1-Math.abs(d)*1.35);x.inn.style.transform=d?`translateY(${d*-70}px) scale(${1-Math.abs(d)*.04})`:''}
}
let raf=0,idle=0;
feed.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(feed.clientHeight!==H)return;/* turning the phone */paint();const x=win[Math.max(0,Math.min(win.length-1,Math.round(feed.scrollTop/H)))];if(x&&x!==cur)focus(x)});scrolled=performance.now();clearTimeout(idle);idle=setTimeout(()=>settle(),110)},{passive:true});
let rested='';
function focus(x){ // the verse on screen right now: buttons act on this one
  cur=x;$('#whereText').textContent=S.mode==='order'?human(x.id).split(':')[0]:S.mode==='theme'?S.theme:'Saved verses';
  const on=!!S.saved[x.id],b=$('[data-act=save]');b.setAttribute('aria-pressed',on);b.lastElementChild.textContent=on?'Saved':'Save'}
function settle(first){
  if(!win.length)return;const i=Math.max(0,Math.min(win.length-1,Math.round(feed.scrollTop/H))),x=win[i],moved=rested!==x.n+x.id;rested=x.n+x.id;focus(x);
  win.slice(Math.max(0,i-1),i+3).forEach(addKey);
  if(moved||first){
    const last=B[x.b].ch[x.c-1];document.querySelector('meta[name=theme-color]').content=mix(tone(x.b)[0],[0,0,0],0);
    if(S.mode==='order'){S.pos=x.id;if(x.v>=last&&!first){(S.read[x.b]??={})[x.c]=1;planRead(x.b,x.c)}}else S.tpos=x.n;
    save(!first);study(x.b,x.c).catch(()=>{});if(playing&&!first)speak()}
  if(!busy&&!first&&((i<9&&win[0].n>0)||(i>win.length-13&&win.at(-1).n<list.len-1)))build(x.n,true)}
const step=d=>feed.scrollBy({top:d*H,behavior:calm.matches?'auto':'smooth'});
async function openFeed(mode,at,theme=S.theme){ // only switch once the new verses have loaded
  const was=[S.mode,S.theme,list];S.mode=mode;S.theme=theme;list=makeList();stop();
  if(S.mode==='order'&&!valid(S.pos))S.pos='JHN.1.1';
  const ok=await build(S.mode==='order'?toGlobal(parse(typeof at==='string'?at:S.pos)):Math.min(+at||0,list.len-1));
  if(ok===false&&was[2]){[S.mode,S.theme,list]=was;save(false)}return ok}
function goTo(id){closeSheet();openFeed('order',id)}
new ResizeObserver(()=>{const h=feed.clientHeight;if(!h||h===H)return;H=h;if(win.length&&cur){win.forEach(x=>{x.fitted=false;x.keyed=false;x.el=null});const n=cur.n;win=[];build(n)}}).observe(feed);

/* ---------- time, goal ---------- */
let touched=Date.now(),ticks=0;['pointerdown','scroll','keydown'].forEach(e=>addEventListener(e,()=>touched=Date.now(),{capture:true,passive:true}));
function ring(){const p=Math.min(100,secsToday()/goalSecs()*100);$('#goalArc').style.strokeDasharray=`${p} 100`;$('#goalText').textContent=p>=100?'✓':Math.max(0,Math.ceil((goalSecs()-secsToday())/60))}
setInterval(()=>{if(document.hidden||!S.started||(!playing&&Date.now()-touched>9e4))return;
  const k=dayKey(),was=S.days[k]||0;S.days[k]=was+1;
  if(!S.done[k]&&was+1>=goalSecs()){S.done[k]=1;ring();toast(`${S.name?S.name+', that’s':'That’s'} your ${S.goal} minutes for today. ${streak()>1?`${streak()} days in a row.`:`${weekDays()} of ${days(S.week)} this week.`} Stay, or go and rest.`,6000)}
  if(++ticks%5===0){save(false);if(ticks%60===0)cloud?.soon();ring()}},1000);
addEventListener('pagehide',()=>save(false));

/* ---------- listen / hands-free ---------- */
let playing=false,timer=0,lock=null;
async function play(){playing=true;$('[data-act=play]').setAttribute('aria-pressed',true);$('[data-act=play] span').textContent='Pause';speak();try{const l=await navigator.wakeLock?.request('screen');if(playing&&!lock)lock=l;else l?.release()}catch{}}
function stop(){playing=false;clearTimeout(timer);window.speechSynthesis?.cancel();lock?.release?.().catch(()=>{});lock=null;$('[data-act=play]').setAttribute('aria-pressed',false);$('[data-act=play] span').textContent='Listen'}
function speak(){
  clearTimeout(timer);if(!playing||!cur)return;const id=cur.id,go=()=>{if(playing&&cur.id===id){if(cur.n>=list.len-1)stop();else step(1)}};
  if(S.voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(cur.t);u.lang='en-US';u.rate=.92;u.onend=()=>{clearTimeout(timer);timer=setTimeout(go,650)};timer=setTimeout(go,9000+cur.t.length*130);/* in case the phone never says it finished */u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)){clearTimeout(timer);timer=setTimeout(go,2500+cur.t.length*60)}};window._u=u;speechSynthesis.speak(u)}
  else timer=setTimeout(go,2500+cur.t.length*60)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save(false);stop()}});

/* ---------- save, share ---------- */
function toggleSave(x,y){const on=!S.saved[cur.id];if(on)S.saved[cur.id]=Date.now();else{delete S.saved[cur.id];S.gone[cur.id]=Date.now()}save();$('[data-act=save]').setAttribute('aria-pressed',on);$('[data-act=save] span').textContent=on?'Saved':'Save';
  if(on){navigator.vibrate?.(12);if(x&&!calm.matches)for(let i=0;i<2;i++){const r=document.createElement('i');r.className='ripple';r.style.left=x+'px';r.style.top=y+'px';document.body.append(r);setTimeout(()=>r.remove(),1100)}}}
let tap={t:0};
feed.addEventListener('click',e=>{const n=Date.now();if(n-tap.t<320&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<40){if(!S.saved[cur.id])toggleSave(e.clientX,e.clientY);tap={t:0};getSelection()?.removeAllRanges()}else tap={t:n,x:e.clientX,y:e.clientY}});
let sw=null;feed.addEventListener('touchstart',e=>sw=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null,{passive:true});
feed.addEventListener('touchend',e=>{if(!sw)return;const dx=e.changedTouches[0].clientX-sw.x,dy=e.changedTouches[0].clientY-sw.y;if(dx<-70&&Math.abs(dy)<45&&!String(getSelection()))openStudy('notes');sw=null},{passive:true});
async function shareImage(){
  const x=cur,W=1080,Hh=1350,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d'),q=ink(x.b);
  await document.fonts.load('80px Alegreya');g.fillStyle=q[1];g.fillRect(0,0,W,Hh);
  g.fillStyle=q[2];g.beginPath();g.moveTo(0,1010);for(let i=0;i<=W;i+=10)g.lineTo(i,1010+Math.sin(i/W*Math.PI*4)*16);g.lineTo(W,Hh);g.lineTo(0,Hh);g.fill();
  let fs=104,lines;do{fs-=3;g.font=`${fs}px Alegreya`;lines=[''];for(const w of x.t.split(' ')){const t=(lines.at(-1)+' '+w).trim();if(g.measureText(t).width>W-200)lines.push(w);else lines[lines.length-1]=t}}while(lines.length*fs*1.24>980&&fs>24);
  g.fillStyle='#FBF7EC';const top=(Hh-lines.length*fs*1.24)/2-30;lines.forEach((l,i)=>g.fillText(l,100,top+fs+i*fs*1.24));
  g.font='500 42px "Alegreya Sans"';g.fillText(`${human(x.id)}  ${S.tr.toUpperCase()}`,100,Hh-90);
  const blob=await new Promise(r=>c.toBlob(r,'image/png')),file=new File([blob],human(x.id).replace(/\W+/g,'-')+'.png',{type:'image/png'});
  if(navigator.canShare?.({files:[file]}))return navigator.share({files:[file]}).catch(()=>{});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);toast('Image downloaded')}
async function shareText(t){if(navigator.share)return navigator.share({text:t}).catch(()=>{});await copy(t)}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied')}catch{toast('Couldn’t copy. Press and hold the verse to select it.')}}

/* ---------- sheet ---------- */
let tt;function toast(m,ms=2600){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
let opener=null,stack=[];
function open(title,render,push=false){$('#toast').classList.remove('on');
  if(sheet.hidden){opener=document.activeElement;stack=[];history.pushState({sheet:1},'')}
  if(!push)stack=[];stack.push([title,render]);show();if(!sheet.contains(document.activeElement))$('#close').focus({preventScroll:true})}
let viewNo=0;const guard=()=>{const n=viewNo;return()=>n===viewNo&&!sheet.hidden};
function show(){viewNo++;const[t,r]=stack.at(-1);sheet.hidden=$('#scrim').hidden=false;$('#sheetTitle').textContent=t;$('#back').hidden=stack.length<2;$('#tabs').hidden=true;body.scrollTop=0;body.replaceChildren();r()}
function hideSheet(){sheet.hidden=$('#scrim').hidden=true;sheet.style.transform='';stack=[];opener?.focus?.({preventScroll:true})}
function closeSheet(){if(sheet.hidden)return;hideSheet();if(history.state?.sheet)history.back()}
addEventListener('popstate',()=>{if(!sheet.hidden)hideSheet()});
$('#close').onclick=$('#scrim').onclick=closeSheet;$('#back').onclick=()=>{stack.pop();show()};
let dr=null;for(const h of[$('#grab'),$('.sheetHead')]){h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dr={y:e.clientY,d:0};h.setPointerCapture(e.pointerId);sheet.style.transition='none'});
  h.addEventListener('pointermove',e=>{if(dr){dr.d=Math.max(0,e.clientY-dr.y);sheet.style.transform=`translateY(${dr.d}px)`}});
  for(const n of['pointerup','pointercancel'])h.addEventListener(n,()=>{if(!dr)return;sheet.style.transition='';dr.d>90?closeSheet():sheet.style.transform='';dr=null})}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
sheet.addEventListener('keydown',e=>{if(e.key==='Tab'){const f=[...sheet.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>x.offsetParent);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}});
const H_=(h)=>{const t=document.createElement('template');t.innerHTML=h;return t.content}, put=h=>body.replaceChildren(H_(h));
const fail=()=>put('<p>This isn’t saved on your phone yet. Connect to the internet and open it once, or use More, then Settings, to save everything for offline.</p>');
const bind=(sel,fn)=>body.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b));

/* ---------- study ---------- */
const AUTHORS={spurgeon:['Charles Spurgeon','1834–1892, London preacher. The Treasury of David'],henry:['Matthew Henry','1662–1714, Welsh pastor. Concise Commentary'],meyer:['F. B. Meyer','1847–1929, London pastor. Through the Bible Day by Day'],wesley:['John Wesley','1703–1791, founder of Methodism. Notes on the Bible'],calvin:['John Calvin','1509–1564, Geneva reformer. Commentaries'],jfb:['Jamieson, Fausset & Brown','1871, three Scottish and English ministers. Critical commentary']};
/* Modern teachers are copyrighted, so we link to their own free pages instead of copying. */
const TABS=[['notes','Comments'],['words','Greek and Hebrew'],['links','Related verses'],['compare','Compare'],['note','My note']];
const HL=['None','Gold','Rose','Sky','Leaf'];
function setHl(id,n){S.hl[id]=[n,Date.now()];save();win.forEach(x=>{if(x.id===id&&x.inn)x.inn.querySelector('.t span').className=n?'hl'+n:''})}
function openStudy(tab){stop();const x=cur;open(human(x.id),()=>renderStudy(x,tab,t=>tab=t),false)}
function renderStudy(x,tab,setTab){
  viewNo++;const here=guard();
  const T=$('#tabs');T.hidden=false;const L=TABS.map(t=>t[0]==='words'?['words',B[x.b].i<39?'Hebrew':'Greek']:t);
  T.innerHTML=L.map(t=>`<button role="tab" data-t="${t[0]}" aria-selected="${t[0]===tab}">${t[1]}</button>`).join('');
  T.querySelectorAll('button').forEach(b=>b.onclick=()=>{setTab(b.dataset.t);body.scrollTop=0;renderStudy(x,b.dataset.t,setTab)});
  T.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  ({notes:tNotes,words:tWords,links:tLinks,compare:tCompare,note:tNote})[tab](x,here).catch(()=>here()&&fail())}
const paras=t=>t.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('');
async function tNotes(x,here){
  const d=(await study(x.b,x.c)).c||{};if(!here())return;let h=`<p class="quote">${esc(x.t)}</p><div class="hls" role="group" aria-label="Highlight this verse">${HL.map((c,i)=>`<button data-h="${i}" class="d${i}" aria-label="${c}" aria-pressed="${(S.hl[x.id]?.[0]||0)===i}"></button>`).join('')}</div>`,n=0;
  const found=Object.keys(AUTHORS).map(a=>[a,(d[a]||[]).filter(k=>k[0]&&k[0]<=x.v&&k[1]>=x.v)]).filter(f=>f[1].length);
  const span=f=>f[1].at(-1)[1]-f[1].at(-1)[0];found.sort((p,q)=>(span(p)>2)-(span(q)>2)); // notes on this verse before notes on long passages
  for(const[a,hit]of found){n++;
    const r=hit.at(-1),span=r[1]>r[0]?` On verses ${r[0]}–${r[1]}.`:'';
    h+=`<h3>${esc(AUTHORS[a][0])}</h3><p class="mute who">${esc(AUTHORS[a][1])}.${span}</p><div class="long ${r[2].length>700?'cut':''}">${hit.map(k=>paras(k[2])).join('')}</div>${r[2].length>700?'<button class="link more">Read all of it</button>':''}`}
  if(!n)h+='<p>None of the six authors wrote on this verse by itself. Try the verses around it, or Related verses.</p>';
  const intro=Object.keys(AUTHORS).filter(a=>(d[a]||[]).some(k=>k[0]===0));
  if(intro.length)h+=`<h3>About this chapter</h3>`+intro.map(a=>`<button class="row intro" data-a="${a}">${esc(AUTHORS[a][0])}</button>`).join('');
  if(LINKS.length)h+=`<h3>Teachers today</h3><p class="mute who">These open each ministry’s own free website.</p>`+LINKS.map(l=>`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener noreferrer" href="${esc(l.url({book:B[x.b].name,code:x.b,c:x.c,v:x.v}))}"><b>${esc(l.name)}</b><span class="mute">${esc(l.what)}</span></a>`).join('');
  put(h);bind('[data-h]',b=>{setHl(x.id,+b.dataset.h);body.querySelectorAll('[data-h]').forEach(q=>q.setAttribute('aria-pressed',q===b));navigator.vibrate?.(8)});bind('.more',b=>{b.previousElementSibling.classList.remove('cut');b.remove()});
  bind('.intro',b=>open(human(x.id).split(':')[0],()=>put(`<h3>${esc(AUTHORS[b.dataset.a][0])}</h3><div class="long">${d[b.dataset.a].filter(k=>k[0]===0).map(k=>paras(k[2])).join('')}</div>`),true))}
async function tWords(x,here){
  const sd=await study(x.b,x.c),w=sd.o?.[x.v]||[],he=B[x.b].i<39;if(!here())return;
  put(`<p class="quote">${esc(x.t)}</p>${w.length?`<p class="mute">The original words in order${he?', right to left':''}. Tap one to study it.</p><div class="words ${he?'he':''}">${w.map((k,i)=>`<button class="w" data-i="${i}" aria-expanded="false"><b lang="${he?'he':'el'}">${esc(k[0])}</b><span class="mute">${esc(k[1])}</span><span>${esc(k[2])}</span></button>`).join('')}</div>`:'<p>There is no original-language text for this verse in the edition used here.</p>'}`);
  bind('.w',async b=>{const was=b.getAttribute('aria-expanded')==='true';body.querySelectorAll('.w').forEach(q=>q.setAttribute('aria-expanded',false));body.querySelector('.def')?.remove();if(was)return;b.setAttribute('aria-expanded',true);
    const k=w[b.dataset.i],n=k[3],d=n&&(await get(`lex/${n[0]}${Math.floor(n.slice(1)/250)}.json`).catch(()=>null))?.[n];
    if(b.getAttribute('aria-expanded')!=='true')return;
    let end=b;while(end.nextElementSibling&&end.nextElementSibling.offsetTop===b.offsetTop)end=end.nextElementSibling;
    end.after(H_(`<div class="def">${d?`<div class="big">${esc(d[0])}</div><b>${esc(d[1])}</b>, “${esc(d[2])}”<p>${esc(d[3])}</p>`:''}<p class="mute">In this verse: ${esc(sd.g[k[4]])}.${n?` Strong’s ${esc(n)}.`:''}</p>${d?.[5]?.length?`<p>Used ${d[4].toLocaleString('en')} ${d[4]===1?'time':'times'}${d[4]>1?', including:':'.'}</p><div class="chips">${d[5].filter(r=>r!==x.id).slice(0,10).map(r=>`<button data-r="${r}">${esc(human(r))}</button>`).join('')}</div>`:''}</div>`));
    bind('.def [data-r]',q=>peek(q.dataset.r))})}
const verse=async(id,tr)=>{const o=parse(id);return(await text(o.b,tr))[o.c-1][o.v-1]};
async function peek(id){let i=id.replace(/-\d+$/,'');open(human(i),async()=>{const here=guard();let t;try{t=await verse(i)}catch{return here()&&fail()}if(!here())return;put(`<p class="quote">${esc(t)}</p><button class="btn main" id="go">Read from here</button>`);$('#go').onclick=()=>goTo(i)},true)}
async function tLinks(x,here){const r=((await study(x.b,x.c)).x?.[x.v]||[]);const t=await Promise.all(r.map(async i=>{const s=i.replace(/-\d+$/,''),e=+(i.split('-')[1]||0),o=parse(s),d=(await text(o.b))[o.c-1];return[s,human(s)+(e?'–'+e:''),d.slice(o.v-1,Math.min(e||o.v,o.v+3)).join(' ')]}));if(!here())return;
  put(t.length?t.map(a=>`<button class="row" data-r="${a[0]}"><b>${esc(a[1])}</b><span class="tx">${esc(a[2])}</span></button>`).join(''):'<p>No related verses are listed for this one.</p>');bind('.row',b=>goTo(b.dataset.r))}
async function tCompare(x,here){const[a,b]=await Promise.all([verse(x.id,'bsb'),verse(x.id,'kjv')]);if(!here())return;const no='This translation leaves the verse out of the main text.';put(`<h3>Berean Standard Bible</h3><p class="long">${esc(a||no)}</p><h3>King James Version</h3><p class="long">${esc(b||no)}</p>`)}
async function tNote(x){put(`<label for="nt" class="mute">${cloud?.signedIn()?'Private, and backed up to your account.':'Only you can see this. It stays on this phone.'}</label><p><textarea id="nt" class="field" placeholder="What stands out to you?">${esc(S.notes[x.id]||'')}</textarea></p>`);$('#nt').oninput=e=>{e.target.value.trim()?S.notes[x.id]=e.target.value:delete S.notes[x.id];S.noteAt[x.id]=Date.now();save()}}

/* ---------- choose a passage ---------- */
function openWhere(){open('Read',()=>{
  const done=b=>Object.keys(S.read[b]||{}).length/B[b].ch.length;
  const bk=l=>`<div class="books">${l.map(b=>`<button data-b="${b[0]}"><i style="--c:${ink(b[0])[1]};--p:${Math.round(done(b[0])*100)}%"></i>${esc(b[1])}</button>`).join('')}</div>`;
  put(`<div id="tdv"></div><button class="row" id="pln"><b>${S.plan?esc(PLANS[S.plan.id][0]):'Reading plans'}</b><span class="mute">${S.plan?planLine():'Choose one if you’d like a route'}</span></button><h3>By theme</h3><div class="chips">${Object.keys(THEMES).map(t=>`<button data-th="${t}" aria-pressed="${S.mode==='theme'&&S.theme===t}">${t}</button>`).join('')}${Object.keys(S.saved).length?`<button id="sv" aria-pressed="${S.mode==='saved'}">Saved verses</button>`:''}</div>
  <h3>In order</h3><button class="row" id="cont"><b>Continue at ${esc(human(S.pos))}</b></button><h3>Old Testament</h3>${bk(BOOKS.slice(0,39))}<h3>New Testament</h3>${bk(BOOKS.slice(39))}`);
  bind('#pln',()=>openPlans(true));daily().then(d=>{const e=$('#tdv');if(!e)return;e.innerHTML=`<button class="row"><b>Verse of the day, ${esc(d[2])}</b><span class="tx">${esc(d[1])}</span></button>`;e.firstChild.onclick=()=>goTo(d[0])}).catch(()=>{});
  bind('[data-th]',b=>{closeSheet();openFeed('theme',0,b.dataset.th)});bind('#cont',()=>goTo(S.pos));bind('#sv',()=>{closeSheet();openFeed('saved')});
  bind('[data-b]',b=>{const k=b.dataset.b;open(B[k].name,()=>{put(`<p class="mute">Filled chapters are ones you’ve finished.</p><div class="grid">${B[k].ch.map((_,i)=>`<button class="${S.read[k]?.[i+1]?'done':''}" data-c="${i+1}">${i+1}</button>`).join('')}</div>`);bind('[data-c]',c=>goTo(`${k}.${c.dataset.c}.1`))},true)})})}

/* ---------- verse of the day, plans, widget ---------- */
async function daily(){const l=await get('daily.json'),n=new Date();return l[Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)%l.length]}
const span=(a,b)=>BOOKS.slice(B[a].i,B[b].i+1).map(x=>x[0]);
const PLANS={gospels:['The Gospels in 30 days',()=>span('MAT','JHN'),30],john:['John in 7 days',()=>['JHN'],7],psalms:['Psalms and Proverbs in 60 days',()=>['PSA','PRO'],60],letters:['The letters in 40 days',()=>span('ROM','JUD'),40],nt:['New Testament in 90 days',()=>span('MAT','REV'),90],year:['The whole Bible in a year',()=>span('GEN','REV'),365]};
/* a plan is just "the next chapters you haven't read", so there is never a backlog to feel bad about */
function planState(){const p=PLANS[S.plan.id],ch=p[1]().flatMap(b=>B[b].ch.map((_,i)=>[b,i+1])),d=S.plan.done||{},k=dayKey(),left=ch.filter(([b,c])=>!d[b+c]||d[b+c]===k),per=Math.ceil(ch.length/p[2]);return{all:ch.length,read:ch.filter(([b,c])=>d[b+c]).length,today:left.slice(0,per),k}}
const planLine=()=>{const p=planState(),n=p.today.filter(([b,c])=>!S.plan.done[b+c]);return p.read===p.all?'Finished':n.length?`Next: ${n[0][0]==='PSA'?'Psalm':B[n[0][0]].name} ${n[0][1]}`:'Done for today'};
function planRead(b,c){if(S.plan&&!S.plan.done[b+c]&&PLANS[S.plan.id][1]().includes(b)){S.plan.done[b+c]=dayKey();const p=planState();if(p.read===p.all)toast(`You finished ${PLANS[S.plan.id][0]}.`,5000);else if(p.today.every(([x,y])=>S.plan.done[x+y]))toast('That’s today’s reading from your plan done.',4000)}}
function openPlans(push){open('Reading plans',()=>{let h='';
  if(S.plan){const p=planState();h=`<h3>${esc(PLANS[S.plan.id][0])}</h3><progress max="${p.all}" value="${p.read}" aria-label="Plan progress"></progress><p class="mute">${p.read} of ${p.all} chapters</p>${p.today.map(([b,c])=>`<button class="row" data-go="${b}.${c}.1"><b>${b==='PSA'?'Psalm':esc(B[b].name)} ${c}</b><span class="mute">${S.plan.done[b+c]?'Read today':'For today'}</span></button>`).join('')}<button class="link" id="px">Stop this plan</button><h3>Other plans</h3>`}
  put(h+'<p class="mute">A chapter counts when you reach its last verse. Miss a day and it simply waits for you.</p>'+Object.entries(PLANS).filter(([k])=>k!==S.plan?.id).map(([k,p])=>`<button class="row" data-pl="${k}"><b>${p[0]}</b><span class="mute">About ${Math.ceil(p[1]().reduce((n,b)=>n+B[b].ch.length,0)/p[2])} ${Math.ceil(p[1]().reduce((n,b)=>n+B[b].ch.length,0)/p[2])===1?'chapter':'chapters'} a day</span></button>`).join(''));
  bind('[data-go]',b=>goTo(b.dataset.go));bind('#px',()=>{if(confirm('Stop this plan? Its progress will be cleared.')){S.plan=null;save();show()}});
  bind('[data-pl]',b=>{if(S.plan&&!confirm('Switch plans? Progress on the current one will be cleared.'))return;S.plan={id:b.dataset.pl,done:{}};save();show()})},push)}
function openWidget(){open('Home screen widgets',()=>{const inn=cloud?.signedIn();put(`<p>There are two. <b>Streak</b> shows your days in a row and the verse of the day. <b>Group</b> shows who has finished today.${inn?'':cloud?' Sign in first to see your streak and your group.':' The streak and group need accounts, which aren’t set up in this app yet. The verse works now.'}</p>
  ${cloud&&!inn?'<button class="btn" id="wi">Sign in</button>':''}<h3>iPhone</h3><p>They run in Scriptable, a free app from the App Store.</p><ol><li>Install <a class="link" target="_blank" rel="noopener" href="https://apps.apple.com/app/id1405459188">Scriptable</a>.</li><li>Copy a widget below.</li><li>In Scriptable, tap +, paste, name it, then tap Done.</li><li>Hold your home screen, tap Edit, Add Widget, and choose Scriptable.</li><li>Hold the new widget, tap Edit Widget, and set Script to the name you gave it.</li></ol><div class="chips"><button data-w="streak">${inn?'Copy streak widget':'Copy verse widget'}</button>${inn?'<button data-w="group">Copy group widget</button>':''}</div>
  <p class="mute">Both work on the Lock Screen too. In more than one group? Type the group’s name as the widget’s Parameter. iPhone decides how often widgets update, usually every 15 to 60 minutes. Tapping one opens Safari, not the installed app.</p>
  <h3>Android</h3><div id="wa"></div>${inn?'<h3>Keep it private</h3><p class="mute">A copied widget can read your streak, and the names and daily check marks in your groups, without a password. Don’t share it.</p><button class="link" id="wx">Turn off all my widgets</button>':''}`);
  let code='';fetch('widget/stillwater.js').then(r=>r.text()).then(t=>code=t).catch(()=>{});
  bind('#wi',()=>cloud.account());bind('#wx',async()=>{if(!confirm('Every widget you’ve copied will stop showing your streak and groups. Continue?'))return;try{await cloud.clearWidgets();toast('All your widgets are off')}catch(e){toast(e.message)}});
  bind('[data-w]',async b=>{if(!code)return toast('Connect to the internet, then try again.');
    const text=(async()=>{const k=inn?await cloud.widgetKey():null;return code.replace('__HOME__',home()).replace('__KIND__',b.dataset.w).replace('__API__',k?.api||'').replace('__PUBLIC__',k?.pub||'').replace('__KEY__',k?.key||'')})();
    // iPhone only allows copying during the tap, so hand it a promise
    try{if(window.ClipboardItem)await navigator.clipboard.write([new ClipboardItem({'text/plain':text.then(t=>new Blob([t],{type:'text/plain'}))})]);else await navigator.clipboard.writeText(await text);toast('Copied. Now paste it into Scriptable.')}
    catch{try{const t=await text;copy(t)}catch(e){toast(e.message||'That didn’t copy. Try again.')}}});
  androidWidget($('#wa'))},true)}
function androidWidget(e){e.innerHTML='<p>Hold the Stillwater icon for shortcuts to today’s verse, search and friends.</p>'}

/* ---------- search ---------- */
function findRef(q){const m=/^\s*((?:[1-3]\s*)?[a-z][a-z ]*?)\.?\s*(\d+)?(?:\s*[:. ]\s*(\d+))?\s*$/i.exec(q);if(!m)return;const n=m[1].toLowerCase().replace(/\s+/g,'');if(n.length<2)return;const b=BOOKS.find(b=>b[0].toLowerCase()===n)||BOOKS.find(b=>b[1].toLowerCase().replace(/\s+/g,'').startsWith(n));if(!b)return;const r=`${b[0]}.${m[2]||1}.${m[3]||1}`;return valid(r)?r:undefined}
const plain=t=>t.toLowerCase().replace(/[‘’ʼ]/g,"'").replace(/[“”]/g,'"');
function openSearch(){open('Search',()=>{
  put('<input class="field" id="q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Search the Bible" placeholder="A word, a phrase, or John 3:16"><div id="res" aria-live="polite"></div>');
  const q=$('#q');q.focus();let t,run=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(go,280)};
  async function go(){const s=q.value.trim(),me=++run,res=$('#res');if(!res)return;if(s.length<2)return res.replaceChildren();
    const ref=findRef(s);let h=ref?`<button class="row" data-r="${ref}"><b>Go to ${esc(human(ref))}</b></button>`:'';
    const words=plain(s).split(/\s+/),phrase=plain(s),hits=[];let missing=0;
    if(s.length>2)await Promise.all(BOOKS.map(async([b],bi)=>{try{(await fetch(`data/bible/${S.tr}/${b}.json`).then(r=>r.json())).forEach((c,i)=>c.forEach((t,j)=>{const l=plain(t);if(words.every(w=>l.includes(w)))hits.push([l.includes(phrase)?0:1,bi,i,j,b,t])}))}catch{missing++}}));
    if(me!==run||!$('#res'))return;hits.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]);
    const rx=new RegExp('('+words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['‘’ʼ]").replace(/"/g,'["“”]')).join('|')+')','gi');
    if(s.length>2)h+=`<p class="mute">${hits.length?`${hits.length.toLocaleString('en')} ${hits.length===1?'verse':'verses'}${hits.length>100?', showing the first 100':''}`:ref?'':'No verses match. Try fewer words, or a different spelling.'}${missing?` ${missing} books aren’t saved offline yet.`:''}</p>`;
    h+=hits.slice(0,100).map(x=>{const r=`${x[4]}.${x[2]+1}.${x[3]+1}`;return`<button class="row" data-r="${r}"><b>${esc(human(r))}</b><span class="tx">${x[5].split(rx).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join('')}</span></button>`}).join('');
    res.replaceChildren(H_(h));bind('#res [data-r]',b=>goTo(b.dataset.r))}})}

/* ---------- friends: no server, just messages you send each other ---------- */
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
function readCheckin(str){const m=/hi=([\w-]+)/.exec(str);if(!m)return false;try{const o=dec(m[1]);if(typeof o.n!=='string'||!o.n.trim()||!/^\d{4}-\d\d-\d\d$/.test(o.d))return false;
  const n=o.n.trim().slice(0,30),old=S.friends[n];if(old&&old.d>o.d)return n;S.friends[n]={d:o.d,m:Math.min(1440,+o.m||0),g:Math.min(1440,+o.g||0),w:Math.min(7,+o.w||0),t:Math.min(7,+o.t||5),p:String(o.p||'').slice(0,120),r:valid(o.r)?o.r:'JHN.1.1',q:String(o.q||'').slice(0,280)};save();return n}catch{return false}}
const home=()=>location.origin+location.pathname;
const friends=push=>cloud?cloud.groups(push):openFriends(push);
function openFriends(push=false){open(cloud?'Check-ins':'Friends',()=>{
  const f=Object.entries(S.friends).sort((a,b)=>b[1].d.localeCompare(a[1].d)),n=weekDays(),ago=d=>{const k=Math.round((new Date(dayKey()+'T12:00')-new Date(d+'T12:00'))/864e5);return k<=0?'today':k===1?'yesterday':`${k} days ago`};
  put(`<p>Send your group a check-in. When a friend sends theirs, tap the link or paste it here. Nothing goes through a server.</p>
  ${S.name?'':'<p><label for="fn">Your name</label><input id="fn" class="field" maxlength="30" autocomplete="given-name"></p>'}
  <p><label for="pq">Prayer request or thought (optional)</label><input id="pq" class="field" maxlength="280"></p>
  <button class="btn main" id="send">Send my check-in</button>
  <p class="mute">Today: ${Math.floor(secsToday()/60)} of ${S.goal} minutes. This week: ${n} of ${days(S.week)}. Streak: ${days(streak())}. All time: ${days(allDays())}.</p>
  <h3>Our pact</h3><label class="set"><span>Days a week we aim for</span><select id="wk">${[1,2,3,4,5,6,7].map(k=>`<option ${k===S.week?'selected':''}>${k}</option>`).join('')}</select></label>
  <p><label for="pt">What happens if one of us misses it</label><input id="pt" class="field" maxlength="120" placeholder="Buys the coffee" value="${esc(S.pact)}"></p>
  <h3>Your group</h3>${f.length?f.map(([k,v])=>`<div class="row"><b>${esc(k)}</b><span>${v.m>=v.g?'Finished':'Read'} ${v.m} of ${v.g} minutes ${ago(v.d)}. ${v.w} of ${days(v.t)} that week.</span>${v.p?`<span class="mute" style="display:block">Pact: ${esc(v.p)}</span>`:''}${v.q?`<p class="tx">“${esc(v.q)}”</p>`:''}<div class="chips"><button data-r="${esc(v.r)}">Read ${esc(human(v.r))} with them</button><button data-n="${esc(k)}">${v.d===dayKey()?'Encourage':'Nudge'}</button><button data-x="${esc(k)}">Remove</button>${v.p&&(v.p!==S.pact||v.t!==S.week)?`<button data-pact="${esc(k)}">Join their pact</button>`:''}</div></div>`).join(''):'<p>No one yet. Send a check-in to start.</p>'}
  <p><label for="pc">Paste a friend’s check-in</label><input id="pc" class="field" autocomplete="off"></p>`);
  bind('#send',()=>{const i=$('#fn');if(i){if(!i.value.trim()){i.focus();return toast('Add your name so friends know who it’s from.')}S.name=i.value.trim();save()}
    const m=Math.floor(secsToday()/60),o={n:S.name,d:dayKey(),m,g:S.goal,w:weekDays(),t:S.week,p:S.pact,r:S.pos,q:$('#pq').value.trim()};shareText(`${S.name}: ${m} of ${S.goal} minutes in the Bible today, ${o.w} of ${days(o.t)} this week. I’m at ${human(S.pos)}.${o.q?`\n${o.q}`:''}\n${home()}#hi=${enc(o)}`)});
  bind('[data-r]',b=>goTo(b.dataset.r));bind('[data-n]',b=>shareText(`${b.dataset.n}, ${b.textContent==='Nudge'?'have you had a chance to read today? I’m at':'well done today! I’m at'} ${human(S.pos)}.\n${home()}#${S.pos}`));
  bind('[data-x]',b=>{delete S.friends[b.dataset.x];save();show()});
  $('#wk').onchange=e=>{S.week=+e.target.value;save();const q=$('#pq').value;show();$('#pq').value=q};$('#pt').onchange=e=>{S.pact=e.target.value.trim();save()};
  bind('[data-pact]',b=>{const v=S.friends[b.dataset.pact];S.pact=v.p;S.week=v.t;save();show();toast('You’re on the same pact now')});
  $('#pc').oninput=e=>{if(!e.target.value.includes('hi='))return;const k=readCheckin(e.target.value);if(k){show();toast(`${k}’s check-in added`)}else toast('That check-in is incomplete. Copy the whole message and paste again.')}},push)}

/* ---------- more, settings, credits ---------- */
function openMore(){open('More',()=>{put([...(cloud?['account|Account|'+(cloud.signedIn()?'Sync, privacy, export':'Back up and read with friends')]:[]),'friends|Friends|'+(cloud?'Groups, messages and prayer':'Check in with each other'),'books|Books and devotionals|Free from Piper, Sproul, Tozer, Moody and others','plans|Reading plans|'+(S.plan?PLANS[S.plan.id][0]:'The Gospels, Psalms, the whole Bible'),'saved|Saved, highlights and notes|'+Object.keys(S.saved).length+' saved, '+Object.keys(S.hl).filter(k=>S.hl[k][0]).length+' highlighted, '+Object.keys(S.notes).length+' with notes','widget|Home screen widgets|Streak, verse of the day, and your group','image|Share this verse as an image|','copy|Copy this verse|','settings|Settings|Goal, translation, text size, offline','credits|Where the texts come from|'].map(r=>{const[a,b,c]=r.split('|');return`<button class="row" data-m="${a}"><b>${b}</b><span class="mute">${c}</span></button>`}).join(''));
  bind('[data-m]',b=>({account:()=>cloud.account(),friends:()=>friends(true),books:openBooks,saved:openSaved,plans:()=>openPlans(true),widget:openWidget,image:()=>{shareImage()},copy:()=>copy(`${cur.t}\n${human(cur.id)} (${S.tr.toUpperCase()})`),settings:()=>openSettings(true),credits:openCredits})[b.dataset.m]())})}
function openBooks(){open('Books and devotionals',()=>put('<p class="mute">Each one opens on the publisher’s or library’s own website, so you need internet.</p>'+LIBRARY.map(([h,l])=>`<h3>${h}</h3>`+l.map(([t,a,u])=>`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener noreferrer" href="${u}"><b>${t}</b><span class="mute">${a}</span></a>`).join('')).join('')),true)}
function openSaved(){open('Saved, highlights and notes',async()=>{const here=guard();const ids=[...new Set([...Object.keys(S.notes),...Object.keys(S.saved),...Object.keys(S.hl).filter(k=>S.hl[k][0])])].filter(valid).sort((a,b)=>toGlobal(parse(a))-toGlobal(parse(b)));
  if(!ids.length)return put('<p>Double-tap a verse to save it, or highlight it from Study. It will be kept here.</p>');const t=await Promise.all(ids.map(i=>verse(i).catch(()=>'')));if(!here())return;
  put(ids.map((i,k)=>`<button class="row" data-r="${i}"><b>${esc(human(i))}</b><span class="tx"><span class="${S.hl[i]?.[0]?'hs'+S.hl[i][0]:''}">${esc(t[k])}</span></span>${S.notes[i]?`<span style="display:block;margin-top:.4rem">My note: ${esc(S.notes[i])}</span>`:''}</button>`).join(''));bind('.row',b=>goTo(b.dataset.r))},true)}
function refresh(){win.forEach(x=>{x.el=null;x.keyed=false;x.fitted=false});const n=cur.n;win=[];build(n);ring()}
function openSettings(push){open('Settings',()=>{
  const sel=(k,l,o)=>`<label class="set"><span>${l}</span><select data-k="${k}">${o.map(([v,t])=>`<option value="${v}" ${String(S[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
  put(`<label class="set"><span>Your name</span><input class="field" style="max-width:58%" id="nm" maxlength="30" value="${esc(S.name)}"></label>`+
  sel('goal','Daily goal',[5,10,15,20,30,45,60].map(n=>[n,n+' minutes']))+sel('tr','Translation',[['bsb','Berean Standard'],['kjv','King James']])+sel('size','Text size',[[.88,'Small'],[1,'Medium'],[1.14,'Large'],[1.3,'Extra large']])+sel('look','Background',[['colour','Colour'],['night','Night']])+sel('keys','Comment under the verse',[[true,'Show'],[false,'Hide']])+sel('voice','Listen button',[[true,'Reads aloud'],[false,'Scrolls silently']])+
  `<h3>Offline</h3><p class="mute">Pages you open are kept automatically. This saves the whole Bible and all commentary, about ${window.SIZE||'100 MB'}. Use wifi.</p><button class="btn main" id="dl">Save everything for offline</button><p id="dlp" role="status"></p>
  <h3>Backup</h3><p class="mute">Your notes and progress live only on this phone. Save a copy now and then.</p><div class="chips"><button id="ex">Save a backup</button><button id="im">Restore a backup</button></div><input type="file" id="fi" accept=".json,application/json" hidden>`);
  $('#nm').onchange=e=>{S.name=e.target.value.trim();save()};
  body.querySelectorAll('select').forEach(s=>s.onchange=async()=>{const v=s.value;if(s.dataset.k==='tr')try{await text(cur.b,v)}catch{s.value=S.tr;return toast('That translation isn’t saved on this phone yet. Connect to the internet once.')}S[s.dataset.k]=v==='true'?true:v==='false'?false:isNaN(v)?v:+v;save();root.style.setProperty('--size',S.size);refresh()});
  bind('#dl',download);bind('#ex',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`stillwater-${dayKey()}.json`;a.click()});bind('#im',()=>$('#fi').click());
  $('#fi').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!isObj(d)||!isObj(d.saved)||!valid(d.pos))throw 0;const own=S.owner;Object.assign(S,clean(d));S.started=true;if(own)S.owner=own;else delete S.owner;save();location.reload()}catch{toast('That file isn’t a Stillwater backup.')}}},push)}
let dling=false;
async function download(){if(dling)return;const say=t=>{const e=$('#dlp');if(e)e.innerHTML=t};if(!('caches'in window))return say('Offline saving needs the https:// address of the app.');dling=true;
  try{const c=await caches.open('data-2'),l=await get('files.json'),q=[...l];let n=0,bad=0;navigator.storage?.persist?.();
    await Promise.all(Array.from({length:8},async()=>{while(q.length){const f=q.pop();try{if(!await c.match(f)){const r=await fetch(f);if(!r.ok)throw 0;await c.put(f,r)}}catch{bad++}n++;if(n%20===0||n===l.length)say(`<progress max="${l.length}" value="${n}"></progress> ${Math.round(n/l.length*100)}%`)}}));
    say(bad?`${bad} files didn’t save. Check your connection and free space, then tap again to finish.`:'Everything is saved. The app now works without internet.')}catch{say('Couldn’t start. Check your connection and try again.')}dling=false}
function openCredits(){open('Where the texts come from',()=>put(`<p>Everything in this app is public domain or openly licensed. Nothing here is sold.</p>
<h3>Bible</h3><p>Berean Standard Bible, public domain. King James Version, public domain (Crown rights apply to printing in the United Kingdom).</p>
<h3>Commentary</h3><p>Spurgeon, Henry, Calvin, Meyer, Wesley, and Jamieson, Fausset & Brown are all public domain. Digital editions by lyteword (CC0), The Pillar Commentary Data (MIT) and the CrossWire Bible Society.</p>
<h3>Greek and Hebrew</h3><p>Tagged texts and lexicons from <a class="link" href="https://www.stepbible.org" target="_blank" rel="noopener">STEPBible.org</a>, based on work at Tyndale House, Cambridge, licensed CC BY 4.0. <a class="link" href="https://STEPBible.github.io/STEPBible-Data" target="_blank" rel="noopener">Source data</a>. Changed for this app: accents and separators removed, glosses joined, grammar codes put into plain English, verses renumbered to match the King James. Definitions are mostly from Strong’s dictionaries (1890), public domain.</p>
<h3>Related verses</h3><p>From <a class="link" href="https://www.openbible.info/labs/cross-references/" target="_blank" rel="noopener">OpenBible.info</a>, CC BY 4.0. Shortened to the top 12.</p>
<h3>Typefaces</h3><p>Alegreya, Alegreya Sans and Noto Serif Hebrew, SIL Open Font License.</p>
<h3>Please note</h3><p>The older authors wrote in the language and views of their time, and they sometimes disagree with one another.</p>`),true)}

/* ---------- controls ---------- */
$('#where').onclick=openWhere;$('#btnSearch').onclick=openSearch;$('#goal').onclick=()=>friends();
$('#bar').onclick=e=>{const b=e.target.closest('button');if(!b||!cur)return;({study:()=>openStudy('notes'),save:()=>{const r=b.getBoundingClientRect();toggleSave(r.left+r.width/2,r.top+22)},share:()=>shareText(`${cur.t}\n${human(cur.id)} (${S.tr.toUpperCase()})\n${home()}#${cur.id}`),play:()=>playing?stop():play(),more:openMore})[b.dataset.act]()};
addEventListener('keydown',e=>{if(!sheet.hidden||!$('#welcome').hidden||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const onBtn=e.target.tagName==='BUTTON';
  if(['ArrowDown','j','PageDown'].includes(e.key)||(e.key===' '&&!onBtn)){e.preventDefault();step(1)}else if(['ArrowUp','k','PageUp'].includes(e.key)){e.preventDefault();step(-1)}else if(e.key==='s')toggleSave();else if(e.key==='/'){e.preventDefault();openSearch()}else if(e.key==='Enter'&&!onBtn)openStudy('notes')});

/* ---------- start ---------- */
function hash(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}if(!h)return;history.replaceState(null,'',home());if(h.startsWith('hi=')){const n=readCheckin(h);return n?{friend:n}:null}if(/^join=[A-Za-z0-9]{6,20}$/.test(h))return{join:h.slice(5)};if(['today','search','friends'].includes(h))return{go:h};return valid(h)?{ref:h}:null}
function welcome(then){const w=$('#welcome');w.hidden=false;w.innerHTML=`<form><h1>Read slowly.</h1><p>One verse at a time, with classic commentary and the Greek and Hebrew behind it.</p>
<fieldset><label for="wn">Your name (optional)</label><input class="field" id="wn" maxlength="30" autocomplete="given-name"></fieldset>
<fieldset><legend>Minutes a day</legend><div class="chips" id="wg">${[5,10,15,30].map(n=>`<button type="button" data-g="${n}" aria-pressed="${n===S.goal}">${n}</button>`).join('')}</div></fieldset>
<fieldset><legend>Start with</legend><button class="btn" data-p="JHN.1.1">The Gospel of John</button><button class="btn" data-p="PSA.1.1">Psalms</button><button class="btn" data-p="GEN.1.1">The beginning</button><button class="btn" data-p="theme">Verses about peace</button></fieldset></form>`;
  w.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S.goal=+b.dataset.g;w.querySelectorAll('[data-g]').forEach(q=>q.setAttribute('aria-pressed',q===b))});
  w.querySelector('form').onsubmit=e=>e.preventDefault();
  w.querySelectorAll('[data-p]').forEach(b=>{b.type='button';b.onclick=()=>{S.name=$('#wn').value.trim();S.started=true;const p=b.dataset.p;if(p!=='theme')S.pos=p;save();w.hidden=true;navigator.storage?.persist?.();then(p==='theme'?'theme':'order');toast('Swipe up for the next verse. Swipe left to study it.',4500)}})}
function begin(h,mode){startCloud();list=null;ring();if(h?.ref)openFeed('order',h.ref);else openFeed(mode||S.mode,(mode||S.mode)!=='order'?S.tpos:undefined);if(h?.friend){openFriends();toast(`${h.friend}’s check-in added`)}if(h?.go==='today')daily().then(d=>goTo(d[0]));if(h?.go==='search')openSearch();if(h?.go==='friends')friends();if(h?.join){if(cloud)cloud.join(h.join);else toast('Groups aren’t set up in this app yet.')}}
function startCloud(){if(cloud||!enabled)return;let first=true;
  cloud=social({S,save,open,show,put,bind,toast,esc,human,valid,dayKey,secsToday,weekDays,days,goTo,shareText,home,$,checkins:openFriends,close:closeSheet,pop:()=>stack.pop(),guard,clean,current:()=>cur?.id||S.pos,
    wipe(){Object.assign(S,{name:'',saved:{},gone:{},notes:{},noteAt:{},hl:{},plan:null,read:{},days:{},done:{},friends:{},pact:'',at:0});delete S.owner;save(false);ring()},
    refresh(old){root.style.setProperty('--size',S.size);ring();const moved=first&&(old.pos!==S.pos||old.mode!==S.mode||old.theme!==S.theme);first=false;
      if(moved&&sheet.hidden&&!playing)openFeed(S.mode,S.mode==='order'?undefined:S.tpos);else if(['tr','size','look','keys'].some(k=>old[k]!==S[k])&&cur)refresh()}})}
root.style.setProperty('--size',S.size);H=feed.clientHeight||innerHeight;
const h0=hash();S.started?begin(h0):welcome(m=>begin(h0,m));
addEventListener('hashchange',()=>{const h=hash();if(h&&S.started){closeSheet();begin(h)}});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
