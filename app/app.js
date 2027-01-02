import {THEMES} from './themes.js';
import {arrive,up,COLOR,FOOT} from './arrive.js';
import {LINKS,LIBRARY} from './links.js';
import {sharing} from './share.js';
import * as rank from './rank.js';
import {PRAY} from './pray.js';
import {dayVerse} from './day.js';
import {passages} from './planread.js';
import * as dvo from './devotional.js';
import {sermons} from './sermons.js';
import {MUSIC,NOISE,tune,setTune,onControl} from './music.js';
import {moodOf,lookOf,toneOf,paintScene,setSeason} from './scene.js';
import * as land from './look/page.js';import {cozyLook} from './look/cozy.js';
import {planPage} from './planpage.js';import {startSky as startPainted,stopSky,skyOf,fitSky} from './look/sky.js';import {icon} from './look/icons.js';
import * as grow from './grow.js';
import {fold,roll,grew,glide} from './motion.js';
import * as mv from './moved.js';
import {live,pauseLive,resumeLive,setLive} from './live.js';
import * as deco from './season.js';
import {studies} from './studies.js';
import {NEEDS,AGES,SEXES,HELP,suggest,readFor,linksOf} from './needs.js';
import {social,enabled} from './social.js';
import {heroes} from './hero/hero.js';
import * as keep from './keep.js';
import {bible} from './read/bible.js';
import {range} from './read/chapter.js';
import {share,yearPlan,COLS,janFirst} from './yearplan.js';
import {add as grow1,plan as planCoins,cleanVir,cleanDue} from './hero/road.js';
import {cleanGot,cleanLoot,cleanAv} from './hero/game.js';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const feed=$('#feed'),water=$('#water'),wave=$('#water svg'),sheet=$('#sheet'),body=$('#body'),root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const cz=cozyLook({esc,body,night:()=>T3()});

/* free Bible versions: id, name, note */
const VERS=[['bsb','Berean Standard','Modern and clear, 2022'],['web','World English','Modern, close to the wording'],['kjv','King James','1611, the classic'],['asv','American Standard','1901, formal'],['ylt','Young’s Literal','1898, word for word'],['rv1909','Reina-Valera 1909','In Spanish. En español, clásica'],['vbl','Versión Biblia Libre','In Spanish. En español de hoy, 2025']];
/* three styles over one app (notes/two-styles.md): the same words and the same progress. styleOf() is the only place to ask which is on. S.art is empty until somebody has chosen */
const STYLES=[['cozy','Cozy','Drawn, with a character to dress'],['saga','Saga','Painted, with a story to follow'],['neutral','Neutral','Calm, just the Bible']],styleOf=()=>S.art||'saga',neutral=()=>styleOf()==='neutral',cozy=()=>styleOf()==='cozy';
/* the pictures behind a page. Cozy draws its own; the other two share look/page.js */
const pg={...land,backdrop:(el,o)=>cozy()?cz.backdrop(el,o):land.backdrop(el,o),start:async el=>cozy()?alive():land.start(el),keep:()=>cozy()?0:land.keep(dark())};
const spanish=(t=S.tr)=>/^(rv|vbl)/i.test(t);
/* ---------- saved state (this device only) ---------- */
const KEY='stillwater';
const DEFAULTS={name:'',goal:15,tr:'bsb',size:1,look:'colour',art:'',shade:'phone',keys:true,voice:true,mode:'foryou',theme:'Peace',pos:'JHN.1.1',tpos:0,saved:{},gone:{},notes:{},noteAt:{},hl:{},likes:{},mem:{},fy:null,v:2,at:0,plan:null,read:{},days:{},day:{},done:{},ser:{},sound:false,music:'hymns',noise:'stream',deco:true,motion:true,about:{age:'',sex:'',needs:[],set:false},st:{},prac:{},got:{},loot:{},av:{},rpg:'',lvl:0,rate:1,friends:{},week:5,pact:'',started:false};
const REF=/^[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}$/,isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),str=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=(v,hi,d=0)=>Number.isFinite(+v)?Math.max(0,Math.min(hi,+v)):d;
/* anything read back from storage, a backup or the account is checked before it is used */
export function clean(d){
  const o=structuredClone(DEFAULTS);if(!isObj(d))return o;
  for(const k in DEFAULTS)if(d[k]!==undefined&&d[k]!==null&&typeof d[k]===typeof DEFAULTS[k]&&!isObj(DEFAULTS[k]))o[k]=d[k];
  o.name=str(d.name,30);o.pact=str(d.pact,120);o.goal=num(d.goal,240,15)||15;o.week=Math.round(num(d.week,7,5))||5;o.size=Math.max(.8,num(d.size,1.5,1));o.tpos=Math.floor(num(d.tpos,1e5));o.at=num(d.at,Date.now()+864e5);
  if(!STYLES.some(v=>v[0]===o.art))o.art='';if(!VERS.some(v=>v[0]===o.tr))o.tr='bsb';o.rate=Math.floor(num(d.rate,3,1));if(!MUSIC.some(t=>t[0]===o.music))o.music='hymns';if(!NOISE.some(t=>t[0]===o.noise))o.noise='stream';if(!['foryou','order','theme','saved'].includes(o.mode)||d.v!==2)o.mode='foryou';o.v=2;{const st={};for(const k in isObj(d.st)?d.st:{}){const v=d.st[k];if(/^[A-Za-z0-9-]{1,30}$/.test(k)&&isObj(v))st[k]={d:Object.fromEntries(Object.entries(isObj(v.d)?v.d:{}).filter(([i,x])=>/^\d{1,3}$/.test(i)&&typeof x==='string').map(([i,x])=>[i,x.slice(0,10)])),a:Object.fromEntries(Object.entries(isObj(v.a)?v.a:{}).filter(([i,x])=>/^\d{1,3}$/.test(i)&&typeof x==='string').map(([i,x])=>[i,x.slice(0,2000)]))}}o.st=st}
  {const a=isObj(d.about)?d.about:{};o.about={age:AGES.some(x=>x[0]===a.age)?a.age:'',sex:SEXES.some(x=>x[0]===a.sex)?a.sex:'',needs:(Array.isArray(a.needs)?a.needs:[]).filter(k=>Object.hasOwn(NEEDS,k)).slice(0,24),set:!!a.set}}
  if(!Object.hasOwn(THEMES,o.theme)&&!(/^need:/.test(o.theme)&&Object.hasOwn(NEEDS,o.theme.slice(5))))o.theme='Peace';if(!REF.test(o.pos))o.pos='JHN.1.1';
  const map=(src,key,val)=>{const m={};if(isObj(src))for(const k of Object.keys(src))if(key.test(k)){const v=val(src[k]);if(v!==undefined)m[k]=v}return m},time=v=>num(v,1e14)||undefined,DAY=/^\d{4}-\d\d-\d\d$/;
  for(const k of['saved','gone','noteAt'])o[k]=map(d[k],REF,time);
  o.prac=map(d.prac,/^\d{1,2}$/,()=>1);o.got=cleanGot(d.got);o.loot=cleanLoot(d.loot);o.av=cleanAv(d.av);o.rpg=['on','off'].includes(d.rpg)?d.rpg:'';o.lvl=Math.floor(num(d.lvl,999));o.vir=cleanVir(d.vir);o.due=cleanDue(d.due);o.mem=keep.cleanMem(d.mem);
  o.notes=map(d.notes,REF,v=>str(v,20000)||undefined);o.hl=map(d.hl,REF,v=>Array.isArray(v)&&[0,1,2,3,4,5,6,7,8].includes(v[0])?[v[0],num(v[1],1e14)]:undefined);
  o.likes=map(d.likes,REF,v=>Array.isArray(v)?[v[0]?1:0,num(v[1],1e14)]:undefined);
  {const f=isObj(d.fy)?d.fy:{};o.fy={w:map(f.w,/^(topic|part|book|kind|author|len):[\w ]{1,24}$/,v=>Number.isFinite(v)?Math.max(-2,Math.min(2,v)):undefined),n:Math.floor(num(f.n,1e7)),seen:map(f.seen,/^([a-z]:)?[\w.]{2,18}$/,v=>num(v,1e6)||undefined),at:num(f.at,1e14)}}
  o.days=map(d.days,DAY,v=>num(v,86400)||undefined);o.done=map(d.done,DAY,()=>1);if(!isObj(d.done))for(const k in o.days)if(o.days[k]>=o.goal*60)o.done[k]=1;
  o.day=map(d.day,DAY,()=>1);o.read=map(d.read,/^[1-3A-Z]{3}$/,v=>map(v,/^\d{1,3}$/,()=>1));
  o.ser=map(d.ser,/^[a-z]{3,20}$/,v=>isObj(v)?{d:map(v.d,/^\d$/,()=>1),a:map(v.a,/^\d$/,t=>str(t,5000)||undefined),p:Math.floor(num(v.p,9)),s:Math.floor(num(v.s,1e4)),at:num(v.at,1e14)}:undefined);
  o.plan=isObj(d.plan)&&/^(gospels|john|psalms|letters|nt|year)$/.test(d.plan.id)?{id:d.plan.id,see:d.plan.see===true,done:map(d.plan.done,/^[1-3A-Z]{3}\d{1,3}$/,v=>str(v,10)||undefined)}:null;
  if(isObj(d.plan)&&d.plan.id==='nav'&&/^20\d\d-\d\d-\d\d$/.test(d.plan.start)&&!isNaN(Date.parse(d.plan.start))){const c=[0,1,2,3].filter(i=>Array.isArray(d.plan.cols)&&d.plan.cols.includes(i));o.plan={id:'nav',start:d.plan.start,cols:c.length?c:[0,1,2,3],see:d.plan.see===true,done:map(d.plan.done,/^[12]?\d?\d\.[0-3]$/,v=>str(v,10)||undefined)}}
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
const ES='Génesis,Éxodo,Levítico,Números,Deuteronomio,Josué,Jueces,Rut,1 Samuel,2 Samuel,1 Reyes,2 Reyes,1 Crónicas,2 Crónicas,Esdras,Nehemías,Ester,Job,Salmos,Proverbios,Eclesiastés,Cantares,Isaías,Jeremías,Lamentaciones,Ezequiel,Daniel,Oseas,Joel,Amós,Abdías,Jonás,Miqueas,Nahúm,Habacuc,Sofonías,Hageo,Zacarías,Malaquías,Mateo,Marcos,Lucas,Juan,Hechos,Romanos,1 Corintios,2 Corintios,Gálatas,Efesios,Filipenses,Colosenses,1 Tesalonicenses,2 Tesalonicenses,1 Timoteo,2 Timoteo,Tito,Filemón,Hebreos,Santiago,1 Pedro,2 Pedro,1 Juan,2 Juan,3 Juan,Judas,Apocalipsis'.split(',');
/* name follows the version being read, en is always English, one is for a single chapter (Psalm 23, Salmo 23) */
const B=Object.fromEntries(BOOKS.map((b,i)=>[b[0],{i,en:b[1],get name(){return spanish()?ES[i]:b[1]},get one(){return b[0]==='PSA'?spanish()?'Salmo':'Psalm':this.name},ch:b[2],total:b[2].reduce((a,c)=>a+c,0)}]));
let total=0;for(const b of BOOKS){B[b[0]].start=total;total+=B[b[0]].total}
const text=(b,tr=S.tr)=>get(`bible/${tr}/${b}.json`), keysOf=b=>get(`key/${b}.json`).catch(()=>({})), study=(b,c)=>get(`study/${b}/${c}.json`);
const parse=r=>{const[b,c,v]=r.split('.');return{b,c:+c,v:parseInt(v)||1}}, idOf=o=>`${o.b}.${o.c}.${o.v}`;
const human=r=>{const m=r.split('.');return `${B[m[0]]?.one||m[0]} ${m[1]}:${m[2]}`};
const valid=r=>{const m=/^([1-3A-Z]{3})\.(\d+)\.(\d+)$/.exec(r||'');return !!(m&&B[m[1]]&&B[m[1]].ch[m[2]-1]>=+m[3]&&+m[3]>0)};
const toGlobal=o=>{const k=B[o.b];let n=k.start+o.v-1;for(let i=0;i<o.c-1;i++)n+=k.ch[i];return n};
function fromGlobal(n){let lo=0;while(lo<65&&B[BOOKS[lo+1][0]].start<=n)lo++;const b=BOOKS[lo][0];n-=B[b].start;let c=0;while(n>=B[b].ch[c])n-=B[b].ch[c++];return{b,c:c+1,v:n+1}}

/* ---------- ink colour for each part of the Bible: [background, water] ---------- */
const INK=[[5,'#7A2E33','#571C24'],[17,'#6A481D','#4B3010'],[22,'#24407F','#152A5C'],[39,'#5A2C63','#3D1945'],[43,'#1F6650','#124536'],[44,'#1E6070','#11424F'],[65,'#2F5676','#1B3A56'],[66,'#7C2A4A','#581730']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), ink=b=>INK.find(x=>B[b].i<x[0]);
const dim=matchMedia('(prefers-color-scheme:dark)'),dark=()=>root.dataset.shade==='dark';
/* light or dark, the same choice in both styles: as the phone, or fixed. dark() is the only place to ask */
const shadeOf=()=>['light','dark'].includes(S.shade)?S.shade:dim.matches?'dark':'light';
function dressShade(){const v=shadeOf();if(root.dataset.shade===v)return;root.dataset.shade=v;dispatchEvent(new Event('shade'));if(win.length)paint();setTimeout(edge)}
const tone=b=>{const x=ink(b),k=S.look==='night'?.1:.15,f=S.look==='night'?14:20;return[1,2].map(i=>rgb(x[i]).map(n=>S.look==='night'||dark()?f+(n-f)*k*(i===2?1.5:1):n))}; // in the dark, charcoal with a hint of the book's colour
const mix=(a,b,t)=>'rgb('+a.map((n,i)=>Math.round(n+(b[i]-n)*t)).join()+')';

/* ---------- the feed: a small window of slides over an endless list ---------- */
let list=null,win=[],H=1,cur=null,busy=false,token=0;
function rng(seed){return()=>{seed=seed*16807%2147483647;return seed/2147483647}}
const needOf=t=>t?.startsWith('need:')?NEEDS[t.slice(5)]:null;
function themeList(t){const a=[...(needOf(t)?.refs||THEMES[t]||[])].filter(valid),r=rng([...dayKey()+t].reduce((n,c)=>(n*31+c.charCodeAt(0))%2147483646,7)+1);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* the verses each topic's short prayer sits on */
const PRAYREF={Peace:'PHP.4.6',Hope:'ROM.15.13',Strength:'ISA.40.31',Love:'1JN.4.19',Forgiveness:'1JN.1.9',Wisdom:'JAS.1.5',Prayer:'PSA.145.18',Grief:'PSA.34.18',Gratitude:'1TH.5.18','Words of Jesus':'JHN.15.5'};
/* the third and the eighth card of a sitting: a verse you liked or saved, to remember. Never more than two, and never a count of what is waiting. */
const lastRest=c=>c.findLastIndex(x=>x.kind==='rest');
function again(c){if(![2,7].includes(c.length-1-lastRest(c)))return;const kept={};for(const k of Object.keys(S.saved))if(valid(k))kept[k]=S.saved[k];for(const k of liked())kept[k]=Math.max(kept[k]||0,S.likes[k][1]);
  const k=keep.pick(S.mem,kept,today(),new Set(c.slice(-40).map(x=>x.ref)));if(!k)return;const b=deck.find(x=>x.key===k)||deck.find(x=>x.ref===k);
  return{ref:k,t:b?.t||'',topics:b?.topics||[],nd:b?.nd,key:'l:'+k,kind:'again',f:[],pop:0}}
/* now and then a verse shows the lines after it, fading, and leads into its chapter */
const onward=(c,b)=>b.kind==='verse'&&!b.nd&&(c.length-1-lastRest(c))%6===4&&B[parse(b.ref).b].ch[parse(b.ref).c-1]-parse(b.ref).v>=3?{...b,kind:'on'}:b;
/* the end of a sitting: after twelve cards, or as soon as today's minutes are done. It counts as shown when it is seen, not when it is queued. */
const RESTED='stillwater-rested',restDue=()=>met(dayKey())&&localStorage.getItem(RESTED)!==dayKey();
let sat=[]; // the cards seen in this sitting
function nearRest(x){if(S.mode!=='foryou'||!x.card)return;const l=fyList;
  if(x.card.kind==='rest'){if(met(dayKey()))localStorage.setItem(RESTED,dayKey());sat=[];return}
  if(!sat.includes(x))sat.push(x);if(x.card.kind==='again'&&!x.card.said&&!x.card.put){x.card.put=true;keep.later(S.mem,x.id,today());save(false)}
  ending();if(!l||x.n<1||!restDue()||l.cards.slice(x.n+1,x.n+3).some(c=>c.kind==='rest'))return;
  setTimeout(()=>{if(busy||cur!==x||S.mode!=='foryou'||!restDue())return;l.cards.length=Math.min(l.cards.length,x.n+2);build(x.n,true)},160)}
function rest(c){const l=lastRest(c);if(!(c.length-1-l>=keep.SITTING||restDue()&&c.length>1&&l<=(cur?.n??-1)))return;return{ref:'MRK.6.31',key:'r:rest'+c.length,kind:'rest',t:'And He said to them, “Come with Me privately to a solitary place, and let us rest for a while.”',topics:['Peace'],f:[],pop:0}}
/* just before it comes into view, the last card gets the verse of this sitting */
function ending(){const x=win.find(y=>y.n===cur?.n+1);if(x?.card?.kind!=='rest')return;const v=keep.take(sat.map(y=>({y,ref:y.id,t:y.t,kind:y.card.kind,had:y.card.said==='had',kept:!!(S.likes[y.id]?.[0]&&S.likes[y.id][1]>opened||S.saved[y.id]>opened)})))?.y;
  if(v){Object.assign(x,parse(v.id),{id:v.id,t:v.t,tr:v.tr});Object.assign(x.card,{ref:v.id,t:v.card.t||v.t,nd:v.card.nd})}
  x.el.dataset.id=x.id;x.inn.innerHTML=special(x.card,x);{const r=x.el.querySelector('.l-ref')||x.el.querySelector('.ref').firstChild;r.textContent=human(x.id)}wire(x,x.card);x.fits=null;fitCard(x)}
const opened=Date.now();
let mood=rank.newMood();
function makeList(){
  if(S.mode==='foryou')return fyList||={len:1e6,back:8,ahead:8,cards:[],at(i){while(this.cards.length<=i)this.cards.push(rest(this.cards)||again(this.cards)||onward(this.cards,rank.next(S.fy,deck,this.cards,today(),Math.random,mood)));return this.cards[i]}};
  if(S.mode==='theme'){const a=themeList(S.theme);return{len:a.length,at:i=>parse(a[i])}}
  if(S.mode==='saved'){const a=Object.keys(S.saved).filter(valid).sort((x,y)=>S.saved[y]-S.saved[x]);if(a.length)return{len:a.length,at:i=>parse(a[i])};S.mode='order'}
  return{len:total,at:fromGlobal}}
/* which colours and place card i gets, remembered so it looks the same when you scroll back */
function look(l,i){const m=l.looks||=[],need=S.mode==='theme'?[needOf(S.theme)?.topics[0]||S.theme]:[];
  for(let j=0;j<=i;j++){const c=l.cards?.[j],key=c?c.key:idOf(l.at(j));if(m[j]?.key===key)continue;m.length=j;const k=lookOf(c?c.ref+c.kind:key+'',c?c.topics:need,m);k.spot=pg.spotOf(key,k.mood,m.map(q=>q.spot));m.push({key,...k})}return{mood:m[i].mood,place:m[i].place,spot:m[i].spot}}
async function item(i){
  if(list.cards){const card=list.at(i),o=parse(card.ref);let t=card.t,tr='BSB';if(S.tr!=='bsb')try{const y=(await text(o.b,S.tr))[o.c-1][o.v-1];if(y){t=y;tr=S.tr.toUpperCase()}}catch{}
    if(!t)t=(await text(o.b,'bsb'))[o.c-1]?.[o.v-1]||'';const more=card.kind==='on'?(await text(o.b).catch(()=>[]))[o.c-1]?.slice(o.v):0;
    return{...o,more,n:i,id:card.ref,t,tr,card,...look(list,i)}}
  const o=list.at(i),d=await text(o.b);if(S.mode!=='order')Object.assign(o,look(list,i));return{...o,n:i,id:idOf(o),t:d[o.c-1]?.[o.v-1]||'',head:(spanish()||['kjv','web'].includes(S.tr))&&o.b==='PSA'&&o.v===1?(await get(S.tr==='vbl'?'psalm_titles_vbl.json':spanish()?'psalm_titles_es.json':'psalm_titles.json').catch(()=>({})))[o.c]:''}}
const SIZES=[[45,2.65],[90,2.25],[140,1.95],[200,1.7],[280,1.5],[380,1.32],[1e9,1.16]];
function slide(x){
  if(x.mood)return card(x);
  const el=document.createElement('article');el.className='v';el.dataset.id=x.id;
  const inn=document.createElement('div');inn.className='in';
  inn.innerHTML=`${x.head?`<span class="r" style="margin:0 0 1rem">${esc(x.head)}</span>`:''}<p class="t" style="--fs:${SIZES.find(s=>x.t.length<=s[0])[1]}rem"><span${S.hl[x.id]?.[0]?` class="hl${S.hl[x.id][0]}"`:''}>${esc(x.t)}</span></p><span class="r">${esc(human(x.id))}</span>`;
  el.append(inn);x.el=el;x.inn=inn;return el}
/* For You, themes and saved verses: one painted scene each */
const T3=()=>S.look==='night'||neutral()&&dark();
const facing=x=>!!x.card?.nd||S.mode==='theme'&&/^need:/.test(S.theme);
/* every page of the feed lies on a moving painting (look/page.js); the night look dims it */
function card(x){const c=x.card||{kind:'verse',topics:[]};return cozy()?drawn(x,c):['verse','quote','on'].includes(c.kind)?paged(x,c):other(x,c)}
/* a card in Cozy: a drawn scene, and the words in the middle of it */
function drawn(x,c){const q=c.kind==='quote',main=q?`“${c.q}”`:x.t,h=c.kind==='verse'&&S.hl[x.id]?.[0],n=x.more?.length>2?Math.max(1,Math.round(x.more.join(' ').split(' ').length/200)):0;
  const html=c.kind==='on'&&n?`<p class="t" style="--fs:${fs1(x.t,.86)}rem"><span>${esc(x.t)}</span></p><p class="more" aria-hidden="true">${esc(x.more.slice(0,3).join(' ').slice(0,230))}</p><button class="nx">Read on, ${n} minute${n===1?'':'s'}</button>`:special(c,x)??(c.w?wordOf(c.w):`<p class="t" style="--fs:${fs1(main,.96)}rem"><span${h?` class="hl${h}"`:''}>${esc(main)}</span></p>${q?`<p class="say">${esc(AUTHORS[c.a]?.[0]||'')}</p>`:''}`);
  const el=cz.card({id:x.id,kind:c.kind,mood:x.mood,html,ref:human(x.id),under:['verse','story','again','rest','on'].includes(c.kind)?'':x.t});el.querySelector('.ref').onclick=e=>{e.stopPropagation();react(x,'context');goTo(x.id,facing(x))};
  x.el=el;x.inn=el.querySelector('.in');x.paged=x.painted=x.keyed=false;wire(x,c);return el}
const wordOf=w=>`<p class="gk" lang="${w[0][0]==='H'?'he':'el'}">${esc(w[1])}</p><p class="say">${esc(w[2])}</p><p class="t" style="--fs:1.7rem">${esc(w[3])}</p><p class="def1">${esc(w[4].replace(/[;,:]\s*(abstractly|figuratively|literally|specially|by implication|concretely|generally|properly)\W*$/i,'').replace(/[\s.;,:]+$/,''))}.</p>`;
function paged(x,c){const el=document.createElement('article'),q=c.kind==='quote',k=!q&&S.keys&&c.q?[c.a,c.q]:null,n=x.more?.length>2?Math.max(1,Math.round(x.more.join(' ').split(' ').length/200)):0;el.className='v s k-'+c.kind;el.dataset.id=x.id;
  pg.fill(el,{place:x.spot,night:T3(),text:q?`“${c.q}”`:x.t,ref:q?AUTHORS[c.a]?.[0]||'':human(x.id),about:q?`On ${human(x.id)}`:k?`“${k[1]}” ${AUTHORS[k[0]]?.[0]||''}`:'',read:n?`Read on, ${n} minute${n===1?'':'s'}`:'Read the chapter'});
  if(S.motion)el.classList.add('l-wait');const h=S.hl[x.id]?.[0];if(h&&!q)el.querySelectorAll('.ink').forEach(e=>e.classList.add('hl'+h));
  el.querySelector('.l-read').onclick=e=>{e.stopPropagation();react(x,'context');goTo(x.id,facing(x))};const a=el.querySelector('.l-about');if(a&&k)a.onclick=e=>{e.stopPropagation();react(x,'study');openStudy('notes')};
  x.el=el;x.inn=el.querySelector('.in');x.paged=true;x.painted=false;x.keyed=true;return el}
function other(x,c){const el=document.createElement('article');el.className='v s k-'+c.kind;el.dataset.id=x.id;
  pg.fillOther(el,{place:x.spot,night:T3(),ref:human(x.id),about:['story','again','rest'].includes(c.kind)?'':x.t,read:c.kind==='rest'?'':'Read the chapter',
    html:special(c,x)??wordOf(c.w)});
  const r=el.querySelector('.l-read');if(r)r.onclick=e=>{e.stopPropagation();react(x,'context');goTo(x.id,facing(x))};
  x.el=el;x.inn=el.querySelector('.in');x.paged=true;x.painted=false;x.keyed=true;wire(x,c);return el}
const fs1=(t,k=1)=>SIZES.find(s=>t.length<=s[0])[1]*k;
/* cards that aren't a plain verse. Returns nothing for the kinds card() already draws. */
function special(c,x){
  if(c.kind==='story')return`<div class="tale" tabindex="0" aria-label="A story in ${c.beats.length+1} parts. Swipe sideways.">${[c.hook,...c.beats].map((b,i)=>`<div><p class="t" style="--fs:${i?1.42:fs1(b,.92)}rem">${esc(b)}</p>${i?'':`<button class="nx">Read the story</button>`}</div>`).join('')}</div><div class="pips" aria-hidden="true">${'<i></i>'.repeat(c.beats.length+1)}</div>`;
  if(c.kind==='quiz')return`<p class="t" style="--fs:${fs1(c.quiz.q,.86)}rem">${esc(c.quiz.q)}</p><div class="qz">${shuffle(c.quiz.o,c.key).map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><p class="qn" role="status"></p>`;
  if(c.kind==='plain')return`<p class="lead">In plain words</p><p class="t pl" style="--fs:1.36rem">${esc(c.plain)}</p>`;
  if(c.kind==='pray')return`<p class="lead">A short prayer</p><p class="t pl" style="--fs:1.5rem">${esc(c.pray)}</p><button class="nx am">Amen</button>`;
  if(c.kind==='need')return`<p class="lead">${esc(c.need.name)}</p><p class="t pl" style="--fs:1.3rem">${esc(c.need.word)}</p><button class="nx">Go deeper</button>`;
  if(c.kind==='sermon')return`<p class="lead">Charles Spurgeon preached on this</p><p class="t" style="--fs:1.9rem">${esc(c.sermon.h)}</p><p class="def1">${esc(c.sermon.s)}</p><button class="nx">Listen, about ${c.sermon.min} minutes</button>`;
  if(c.kind==='again')return`<p class="lead">Remember this?</p><p class="t" style="--fs:${fs1(x.t,.96)}rem" role="status"><span>${esc(c.said||c.open?x.t:keep.opening(x.t))}</span></p>${c.said?`<p class="def1">${c.line}</p>`:c.open?'<div class="two2"><button class="nx" data-h="1">Had it</button><button class="nx soft" data-h="0">Not yet</button></div>':'<button class="nx">Show the rest</button>'}`;
  if(c.kind==='rest'){const n=streak(),d=met(dayKey());return`<p class="lead">${d?`That’s today done.${n>1?` ${n} days in a row.`:''}`:'A good place to stop'}</p><p class="t" style="--fs:${fs1(x.t,.82)}rem"><span>${esc(x.t)}</span></p><button class="nx">Done</button><div class="two2"><button class="txt2" data-r="ch">Read the chapter</button><button class="txt2" data-r="on">A few more</button></div>`}}
const shuffle=(a,k)=>{const r=rng([...k].reduce((n,c)=>(n*31+c.charCodeAt(0))%2147483646,7)+1);return a.map(x=>[r(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])};
function wire(x,c){const on=(q,f)=>x.el.querySelectorAll(q).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b)});
  if(c.kind==='story'){const t=x.el.querySelector('.tale'),pp=[...x.el.querySelectorAll('.pips i')],go=()=>{const i=Math.round(t.scrollLeft/t.clientWidth)||0;pp.forEach((p,j)=>p.classList.toggle('on',j<=i));if(i===pp.length-1&&!c.done){c.done=true;her.earn('y:'+c.key.slice(2).toLowerCase(),t.lastElementChild);react(x,'finish')}};t.onscroll=go;go();
    for(const e of['touchstart','touchend'])t.addEventListener(e,e=>e.stopPropagation(),{passive:true});on('.nx',()=>t.scrollBy({left:t.clientWidth,behavior:calm.matches?'auto':'smooth'}));
    t.onclick=e=>{const r=t.getBoundingClientRect();if(t.scrollLeft>10){e.stopPropagation();t.scrollBy({left:(e.clientX<r.left+r.width*.3?-1:1)*t.clientWidth,behavior:calm.matches?'auto':'smooth'})}}}
  if(c.kind==='quiz')on('[data-o]',b=>{if(c.said)return;c.said=b.dataset.o;const ok=c.said===c.quiz.a;x.el.querySelectorAll('[data-o]').forEach(q=>{q.classList.toggle('yes',q.dataset.o===c.quiz.a);q.classList.toggle('no',q===b&&!ok);q.disabled=true});x.el.querySelector('.qn').textContent=(ok?'Yes. ':'Not quite. ')+c.quiz.n;x.el.classList.add('told');navigator.vibrate?.(ok?12:[8,60,8]);if(ok)her.earn('q:'+x.id,b);react(x,'answer')});
  if(c.kind==='pray')on('.nx',b=>{b.textContent='Amen ✓';b.disabled=true;navigator.vibrate?.(12);react(x,'finish');setTimeout(()=>cur===x&&step(1),700)});
  if(c.kind==='need')on('.nx',()=>{react(x,'study');openNeed(c.need.id)});
  if(c.kind==='on')on('.nx',()=>{react(x,'context');goTo(x.id)});
  if(c.kind==='sermon')on('.nx',()=>{react(x,'finish');srm.play(c.sermon.id,c.sermon.i)});
  if(c.kind==='again'){const draw=()=>{x.inn.innerHTML=special(c,x);x.fits=null;fitCard(x);wire(x,c)};if(!c.open)on('.nx',()=>{c.open=true;draw();x.inn.querySelector('.nx').focus({preventScroll:true})});
    else on('[data-h]',b=>{const had=b.dataset.h==='1',n=keep.answer(S.mem,x.id,had,today());c.said=had?'had':'not';c.line=`${had?'Good.':'That’s fine.'} It comes back ${keep.when(n)}.`;x.reacted=true;save(false);navigator.vibrate?.(12);draw()})}
  if(c.kind==='rest'){on('.nx',()=>openTab('home'));on('[data-r]',b=>b.dataset.r==='on'?step(1):goTo(x.id,facing(x)))}}
let painting=0;
function fitCard(x){if(!x?.mood||x.fits===x.el||!x.el?.isConnected)return;x.fits=x.el;if(!x.el.clientHeight){x.fits=null;return}if(!x.paged)return cz.fit(x);
  const z=x.card?.kind==='quiz'&&!x.card.said&&x.inn.querySelector('.qn');if(z){z.style.minHeight='';z.textContent='Not quite. '+x.card.quiz.n} // room for the answer is kept from the start, so nothing jumps
  pg.fit(x.el,$('#top').offsetHeight);if(z){z.style.minHeight=z.offsetHeight+'px';z.textContent=''}}
/* one scene moves at a time: the card you've stopped on, or today's card on Home */
/* the Verses page of the Bible: one painting for a whole chapter, and the verses slide over it */
const vbox=document.createElement('div');vbox.id='vbg';vbox.hidden=true;vbox.setAttribute('aria-hidden','true');feed.before(vbox);let vkey='';
function verseBack(){const on=!cozy()&&S.mode==='order'&&!rd.whole()&&cur&&!cur.mood,night=root.dataset.shade==='dark',key=on?`${cur.b}.${cur.c}.${night}`:'';if(key===vkey)return;vkey=key;const old=[...vbox.children],drop=l=>l.forEach(e=>{pg.stop(e);e.remove()});
  vbox.hidden=!on;if(!on)return drop(old);drop(old.slice(0,-1));const el=document.createElement('div'),last=old.slice(-1);vbox.append(el);pg.backdrop(el,{place:pg.spotOf(`${cur.b}.${cur.c}`,'',night?[]:['night','dusk']),night});pg.start(el);if(last.length)el.animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease-out'}).finished.then(()=>drop(last),()=>drop(last));edge()}
function alive(){verseBack();const day=!sheet.hidden&&stack.at(-1)?.[2]==='day';pg.hold(!sheet.hidden,day?$('.dbg'):sheet.hidden?null:body.querySelector('.dbg,.yp-pic>.look:last-child'));let c=null;if(sheet.hidden){const x=win[Math.max(0,Math.min(win.length-1,Math.round(feed.scrollTop/H)))];if(x?.painted)c=x.el.firstChild}else if(cozy())c=stack.at(-1)?.[2]==='home'?$('#today')?.firstChild:body.querySelector('.dbg>canvas,.yp-pic>.look:last-child>canvas,.yp-pic>.cz-bg:last-child>canvas');live(c)}
function paintNear(i){clearTimeout(painting);pg.sweep();win.forEach((x,j)=>{if(x.painted&&Math.abs(j-i)>(x.paged?1:4)){x.painted=false;x.paged?pg.stop(x.el):cz.clear(x.el.firstChild)}});
  fitCard(win[i]);
  const q=[i,i+1,i-1,...(cozy()?[i+2]:[])].map(j=>win[j]).filter(x=>x?.mood&&!x.painted);
  (function go(){const x=q.shift();if(!x)return;if(touching||performance.now()-scrolled<90){q.unshift(x);painting=setTimeout(go,60);return}
    if(x.el?.isConnected&&!x.paged){fitCard(x);cz.draw(x,feed.clientWidth,H);x.painted=true;if(x===cur){edge();if(!touching)alive()}}
    else if(x.el?.isConnected){fitCard(x);x.painted=true;pg.start(x.el).then(()=>{if(x===cur){edge();if(win.length>2)pg.keep()}})}painting=setTimeout(go,60)})()}

/* ---------- learning what helps ---------- */
let deck=null,fyList=null,fyAt=0,seenAt=0,away=0,left=0;
const today=()=>Math.floor(Date.parse(dayKey()+'T12:00Z')/864e5);
function react(x,kind,on=true){if(S.mode!=='foryou'||!x?.card)return;x.reacted=true;rank.learn(S.fy,x.card,on?rank.WORTH[kind]:0);rank.feel(mood,x.card,on?rank.WORTH[kind]:0);save(false);
  if(['like','save','share','less','finish','study'].includes(kind)&&fyList&&fyList.cards.length>x.n+2){fyList.cards.length=x.n+2;if(!busy)build(x.n,true)}} // what you just said shapes the very next cards
function leave(){const x=cur;if(!x?.card||!seenAt)return;const sec=(performance.now()-seenAt-away-(left?performance.now()-left:0))/1e3;seenAt=0;rank.saw(S.fy,x.card,today());if(!x.reacted&&sec>.25){const shown=x.card.plain||x.card.hook||x.card.quiz?.q||x.card.pray||x.t,d=x.card.kind==='rest'?0:rank.dwell(sec,shown);if(d){rank.learn(S.fy,x.card,d,.12);rank.feel(mood,x.card,d)}x.reacted=true;trim(x,d)}}
/* two quick skips in a row: stop queueing more of the same and choose again */
let skips=0;function trim(x,d){skips=d<=-.3?skips+1:0;if(skips>=2&&fyList&&fyList.cards.length>x.n+3){skips=0;fyList.cards.length=x.n+3;setTimeout(()=>{if(!busy&&cur&&S.mode==='foryou')build(cur.n,true)},160)}}
const pause=()=>left||=performance.now(),resume=()=>{if(left){away+=performance.now()-left;left=0}};
/* a small press and a ring that fades: it worked */
function pulse(b){if(calm.matches||!b?.offsetWidth)return;b.querySelector('.i').animate([{transform:'scale(1)'},{transform:'scale(.78)',offset:.22},{transform:'scale(1.2)',offset:.55},{transform:'scale(1)'}],{duration:380,easing:'ease-out'});const r=document.createElement('i');r.className='ring';b.append(r);r.animate([{transform:'scale(.55)',opacity:.7},{transform:'scale(1.25)',opacity:0}],{duration:460,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'}).finished.then(()=>r.remove(),()=>r.remove())}
function toggleLike(px,py){const x=cur,on=!S.likes[x.id]?.[0];S.likes[x.id]=[on?1:0,Date.now()];save();react(x,'like',on);if(x.card)ending();focus(x);if(on){navigator.vibrate?.(12);burst(px,py);pulse($('[data-act=like]'))}}
function burst(px=innerWidth/2,py=innerHeight*.4){if(calm.matches)return;const h=document.createElement('div');h.className='heart';if(dressed)deco.flurry(px,py);h.style.left=px+'px';h.style.top=py+'px';h.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20S3.5 15.2 3.5 9.2A4.7 4.7 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15.200 12 20 12 20Z"/></svg>';document.body.append(h);setTimeout(()=>h.remove(),900)}
/* short notes after every few verses: data/notes/BOOK.json, {chapter:[[last verse, writer, text, first verse]]}. No file or no note: nothing shows. NOTES: the books that have a file, so the others are not asked for */
const NOTES=new Set([]);
const noted=new Map,notesOf=b=>{if(!noted.has(b))noted.set(b,!NOTES.has(b)?Promise.resolve(null):get(`notes/${b}.json`).then(N=>{for(const c in N)N[c]=N[c].filter(n=>AUTHORS[n[1]]&&n[2]);return N},()=>null));return noted.get(b)};
const noteBy=n=>`${AUTHORS[n[1]][0]}, ${AUTHORS[n[1]][1].split(',')[0]}`;
function openNote(r,n,push=false){open(AUTHORS[n[1]][0],()=>{const f=n[3]||n[0];put(`<p class="lede">${esc(n[2])}</p><p class="mute">${esc(noteBy(n))}. On ${B[r.b].one} ${r.c}:${f}${f<n[0]?'–'+n[0]:''}</p><button class="btn main wide" id="nmore">Read more</button>`);bind('#nmore',()=>studyAt({b:r.b,c:r.c,v:f},true))},push)}
async function studyAt(r,push){const id=idOf(r);let t;try{t=await verse(id)}catch{return toast('That verse isn’t on this phone yet.')}openStudy('notes',{...r,id,t,n:toGlobal(r)},push)}
async function addKey(x){
  if(x.mood){if(x.keyed||!S.keys)return;x.keyed=true;const c=x.card;if(c&&c.kind!=='verse')return;const k=c?(c.q&&[c.a,c.q]):(await keysOf(x.b))[x.c]?.[x.v];if(!k||!x.el)return;
    const b=document.createElement('button');b.className='k';b.innerHTML=`<span>${esc(k[1])}</span><b>${esc(AUTHORS[k[0]]?.[0]||'')}</b>`;b.onclick=e=>{e.stopPropagation();react(x,'study');openStudy('notes')};x.el.querySelector('.cap').append(b);return}
  if(!S.keys||x.keyed)return;x.keyed=true;const N=await notesOf(x.b);if(N){const n=N[x.c]?.find(n=>n[0]===x.v);if(!n||!x.el)return;const b=document.createElement('button');b.className='k kn';b.innerHTML=`<span class="kn-t">${esc(n[2])}</span><b>${esc(noteBy(n))}</b><u>Read more</u><i>A note by ${esc(AUTHORS[n[1]][0])}</i>`;b.onclick=e=>{e.stopPropagation();b.classList.contains('kn-s')?openNote(x,n):openStudy('notes')};x.inn.append(b);return fit(x)}
  const k=(await keysOf(x.b))[x.c]?.[x.v];
  if(k&&x.el){const b=document.createElement('button');b.className='k';b.innerHTML=`${esc(k[1])}<b>${esc(AUTHORS[k[0]]?.[0]||'')}</b>`;b.onclick=e=>{e.stopPropagation();openStudy('notes')};x.inn.append(b)}
  (x.mood?fitCard:fit)(x)}
function fit(x){ // shrink rather than clip
  if(!x.el?.isConnected)return;const cs=getComputedStyle(x.el),room=H-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),k=x.inn.querySelector('.k');
  k?.classList.remove('kn-s');if(k&&x.inn.offsetHeight>room)k.classList.contains('kn')?k.classList.add('kn-s'):k.remove();
  const p=x.inn.querySelector('.t');let f=parseFloat(p.style.getPropertyValue('--fs'));while(x.inn.offsetHeight>room&&f>.8){f-=.06;p.style.setProperty('--fs',f+'rem')}}
let touching=false,scrolled=0;const nap=ms=>new Promise(r=>setTimeout(r,ms));
for(const e of['touchstart','touchend','touchcancel'])feed.addEventListener(e,x=>touching=x.touches.length>0,{passive:true});
async function build(at,keep=false){
  const t=++token;let late=false;busy=true;
  try{
    const ids=[],here=list;for(let i=Math.max(0,at-(here.back||18));i<=Math.min(here.len-1,at+(here.ahead||26));i++)ids.push(i);
    const old=new Map(win.map(x=>[x.n,x]));
    const got=await Promise.allSettled(ids.map(i=>keep&&old.has(i)&&(!here.cards||old.get(i).card===here.at(i))?old.get(i):keep||i===at?item(i):Promise.race([item(i),nap(250).then(()=>{late=true;throw 0})])));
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
    win.forEach(x=>{if(!x.fitted){x.fitted=true;(x.mood?fitCard:fit)(x)}});
    settle(true);paint();if(late&&!keep&&(lo>0||hi<ids.length-1))setTimeout(()=>t===token&&build(cur.n,true));return true;
  }catch(e){if(t===token){if(!keep)toast('That part isn’t saved on this phone yet. Connect to the internet once to load it.',3600);return false}}
  finally{if(t===token)busy=false}}
function paint(){
  if(!win.length)return;const p=Math.max(0,Math.min(win.length-1,feed.scrollTop/H)),i=Math.floor(p),f=p-i,a=win[i],b=win[Math.min(i+1,win.length-1)];
  if(a.mood){if(a.paged||calm.matches)return;for(const[x,d]of[[a,-f],[b,1-f]])if(!x.paged&&(x!==a||a!==b)){x.inn.style.opacity=Math.max(0,1-Math.abs(d)*1.5);x.inn.style.transform=d?`translateY(${d*46}px)`:'';for(const c of x.el.children)if(c.tagName==='CANVAS')c.style.transform=d?`translateY(${d*-22}%) scale(1.02)`:''}return}
  const [a1,a2]=tone(a.b),[b1,b2]=tone(b.b),bg=mix(a1,b1,f);
  root.style.setProperty('--bg',bg);root.style.setProperty('--deep',mix(a2,b2,f));
  const level=x=>S.mode==='order'?x.v/B[x.b].ch[x.c-1]:Math.min(1,secsToday()/goalSecs()),lv=level(a)+(level(b)-level(a))*f;
  water.style.transform=`translateY(${(1-lv*.94)*100}%)`;
  if(calm.matches)return;
  wave.style.transform=`translateX(${-((a.n+f)*140%600)-300}px)`;
  for(const[x,d]of[[a,-f],[b,1-f]])if(x.inn&&(x!==a||a!==b)){x.inn.style.opacity=Math.max(0,1-Math.abs(d)*1.35);x.inn.style.transform=d?`translateY(${d*-70}px) scale(${1-Math.abs(d)*.04})`:''}
}
let used=false;for(const e of['pointerdown','keydown'])addEventListener(e,()=>{used=true},{once:true,capture:true});
let raf=0,idle=0;setLive(S.motion);pg.motion(S.motion);pg.swipeEdge(feed);
feed.addEventListener('scroll',()=>{pauseLive();if(hint&&touching){hint=false;$('#toast').classList.remove('on')}if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(feed.clientHeight!==H)return;/* turning the phone */paint();const x=win[Math.max(0,Math.min(win.length-1,Math.round(feed.scrollTop/H)))];if(x&&x!==cur)focus(x)});scrolled=performance.now();clearTimeout(idle);idle=setTimeout(()=>settle(),110)},{passive:true});
let rested='',hue='';
function focus(x){ // the verse on screen right now: buttons act on this one
  if(cur!==x){leave();seenAt=performance.now();away=0;if(left)left=seenAt}cur=x;if(x.paged)x.el.classList.add('l-land');document.body.classList.toggle('l-ink',!!x.paged&&!T3()&&!pg.lightTop(x.spot));if(S.mode==='foryou')fyAt=x.n;
  $('#whereText').textContent=S.mode==='order'?human(x.id).split(':')[0]:S.mode==='foryou'?'For You':S.mode==='theme'?needOf(S.theme)?.name||S.theme:'Saved verses';
  {const l=!!S.likes[x.id]?.[0],b=$('[data-act=like]');b.setAttribute('aria-pressed',l);b.lastElementChild.textContent=l?'Liked':'Like'}
  const on=!!S.saved[x.id],b=$('[data-act=save]');b.setAttribute('aria-pressed',on);b.lastElementChild.textContent=on?'Saved':'Save'}
/* A verse counts for the growth tree once it has been on screen long enough to read. Each verse counts once, and the list of them never leaves this phone.
   Nothing counts while a private need is open, and prayer cards and cards for a private need never count. */
let counted=null,topicsAt=null,tallyT=0;
const topicMap=()=>topicsAt??=get('pool.json').then(p=>{const m=new Map,add=(r,t)=>m.set(r,[...(m.get(r)||[]),t]);for(const v of p.v)for(const i of v[3])add(v[0],p.t[i]);for(const t in THEMES)for(const r of THEMES[t])add(r,t);return m}).catch(e=>{topicsAt=null;throw e});
function tally(x){clearTimeout(tallyT);if(!x?.id||S.rpg==='off'||x.card&&(['pray','need','rest'].includes(x.card.kind)||x.card.nd)||S.mode==='theme'&&needOf(S.theme))return;
  tallyT=setTimeout(async()=>{try{const m=await topicMap();if(cur?.id!==x.id||document.hidden||!sheet.hidden)return;counted??=new Set(JSON.parse(localStorage.getItem('stillwater-counted')||'[]'));if(counted.has(x.id)||!grow1(S,x.id,m.get(x.id)||[]))return;
    counted.add(x.id);localStorage.setItem('stillwater-counted',JSON.stringify([...counted]));planCoins(S,her.today());save()}catch{}},Math.max(2500,Math.min(8000,(x.t||'').split(' ').length*170)))}
function settle(first){
  if(!win.length)return;const i=Math.max(0,Math.min(win.length-1,Math.round(feed.scrollTop/H))),x=win[i],moved=rested!==x.n+x.id;rested=x.n+x.id;focus(x);if(moved||first){tally(x);nearRest(x)}
  win.slice(Math.max(0,i-1),i+3).forEach(addKey);
  if(moved||first){
    const last=B[x.b].ch[x.c-1];hue=x.mood?toneOf(x.mood)[0]:mix(tone(x.b)[0],[0,0,0],0);edge();
    if(x.mood)root.style.setProperty('--bg',toneOf(x.mood)[1]);
    if(S.mode==='order'){if(quiet);else{S.pos=x.id;if(x.v>=last&&!first){(S.read[x.b]??={})[x.c]=1;her.earn('c:'+dayKey(),{left:innerWidth/2,width:0,top:innerHeight*.7});planRead(x.b,x.c)}if(!first)yp.read(x)}}else S.tpos=x.n;
    save(!first&&S.mode!=='foryou');if(!x.mood)study(x.b,x.c).catch(()=>{});if(playing&&!first)speak()}
  if(S.mode==='order')her.near(x);else her.near();if(x.mood)paintNear(i);alive();resumeLive();
  const near=list.cards?3:9,far=list.cards?5:13;
  if(!busy&&!first&&((i<near&&win[0].n>0)||(i>win.length-far&&win.at(-1).n<list.len-1)))build(x.n,true)}
const step=d=>feed.scrollBy({top:d*H,behavior:calm.matches?'auto':'smooth'});
let asked=0;async function openFeed(mode,at,theme=S.theme,q=false){ // only switch once the new verses have loaded
  const was=[S.mode,S.theme,list],me=++asked;leave();cur=null;
  if(mode==='foryou'&&!deck)try{const[p,feedX,meaning,sr]=await Promise.all([get('pool.json'),...['feed.json','meaning.json','sermons.json'].map(f=>get(f).catch(()=>null))]);await Promise.all((sr||[]).map(async q=>{q.t=await verse(q.ref,'bsb').catch(()=>'')}));
    const by=new Map(p.v.map(x=>[x[0],x]));deck=rank.cards(p,{feed:feedX,meaning,sermons:sr?.filter(q=>q.t),needs:await Promise.all(S.about.needs.map(async id=>({id,...NEEDS[id],v:await Promise.all(NEEDS[id].refs.map(async q=>[q,await verse(q,'bsb').catch(()=>'')]))}))),pray:Object.keys(THEMES).filter(t=>PRAY[t]).map(t=>{const v=by.get(PRAYREF[t]);return v&&[t,v[0],v[1],PRAY[t].honest]}).filter(Boolean)});S.fy||=rank.fresh()}catch{toast('For You needs the internet once. Opening your Bible instead.',3600);mode='order'}
  if(me!==asked)return; // something else was opened while this was loading
  S.mode=mode;S.theme=theme;quiet=q;list=makeList();stop();document.body.classList.toggle('fy',mode!=='order'&&S.mode!=='order');
  if(S.mode==='order'&&!valid(S.pos))S.pos='JHN.1.1';
  const ok=await build(S.mode==='order'?toGlobal(parse(typeof at==='string'?at:S.pos)):Math.min(+at||0,list.len-1));
  if(me!==asked)return;
  if(ok===false&&was[2]){[S.mode,S.theme,list]=was;save(false)}document.body.classList.toggle('fy',S.mode!=='order');if(S.mode!=='order')rd.hide();else if(cur)rd.open({b:cur.b,c:cur.c,v:cur.v},quiet);tabs();sound();return ok}
/* quiet: opened from something private, so it isn't kept as the place friends see. It ends when the Bible is opened any other way */
let quiet=false;function goTo(id,q=false){closeSheet();openFeed('order',id,S.theme,q)}
new ResizeObserver(()=>{const h=feed.clientHeight;if(!h||h===H)return;H=h;if(win.length&&cur){win.forEach(x=>{x.fitted=false;x.keyed=false;x.el=null});const n=cur.n;win=[];build(n)}}).observe(feed);

/* ---------- whole chapters and speed reading (read/bible.js) ---------- */
const lastV=(b,c)=>B[b].ch[c-1];
/* a whole chapter read by scrolling or at speed: the same records as scrolling to its last verse, and its verses count for the growth tree */
async function readChapter(r){(S.read[r.b]??={})[r.c]=1;her.earn('c:'+dayKey());planRead(r.b,r.c);save();
  for(let v=1;v<=lastV(r.b,r.c);v++)yp.read({b:r.b,c:r.c,v,id:idOf({...r,v})});
  grewBy(r,1,lastV(r.b,r.c))}
/* the verses a to z of a chapter count for the growth tree, each one once */
async function grewBy(r,a,z){if(S.rpg==='off')return;try{const m=await topicMap();counted??=new Set(JSON.parse(localStorage.getItem('stillwater-counted')||'[]'));let n=0;for(let v=a;v<=z;v++){const id=idOf({...r,v});if(!counted.has(id)&&grow1(S,id,m.get(id)||[])){counted.add(id);n++}}if(n){localStorage.setItem('stillwater-counted',JSON.stringify([...counted]));planCoins(S,her.today());save()}}catch{}}
/* the head of a chapter: its name on the moving sky. It scrolls away with the page, so nothing is painted under what you read. One head serves every chapter, so turning the page doesn't start the picture again */
const skyHead=document.createElement('header');skyHead.className='hm-top rd-head';skyHead.innerHTML='<div class="hm-bg"></div><div class="rd-in"><h1><button type="button" aria-label="Choose what to read"><span></span></button></h1></div>';skyHead.querySelector('button').onclick=()=>openWhere();
/* the picture at the top of a page: Saga's painted sky, or Neutral's soft light */
const skyPic=n=>styleOf()!=='saga'?'':`<img src="look/${n}.webp" alt="" draggable="false">`,calmAt=k=>k==='home'?pg.calmDay():k==='friends'?'n-warm':'n-plain',calmTop=k=>`rgb(${pg.calmTop(calmAt(k),dark())})`;
function startSky(top){if(!neutral())return startPainted(top);stopSky();const bg=top.querySelector('.hm-bg'),sky=calmAt(sheet.dataset.kind),now=sky+dark();if(bg.dataset.night===now)return Promise.resolve();bg.dataset.night=now;bg.className='hm-bg';bg.replaceChildren();pg.calmSky(bg,sky,dark());return Promise.resolve()}
const dressSky=()=>{const bg=skyHead.querySelector('.hm-bg');bg.className='hm-bg';bg.removeAttribute('style');delete bg.dataset.night;bg.innerHTML=skyPic('sky')};
const skyBack=()=>{if(skyHead.isConnected&&skyOf()!==skyHead)startSky(skyHead).catch(e=>console.error(e));else fitSky()};
new IntersectionObserver(e=>{document.body.classList.toggle('rd-sky',e.at(-1).isIntersecting);edge()},{rootMargin:'-100px 0px 0px 0px'}).observe(skyHead);
const rd=bible({head:n=>{if(cozy())return null;const s=skyHead.querySelector('span');const b=document.createElement('b'),cut=n.lastIndexOf(' ')+1;b.textContent=n.slice(cut);s.replaceChildren(n.slice(0,cut),b);skyHead.classList.toggle('rd-long',n.length>13);s.parentNode.setAttribute('aria-label',n+', choose what to read');requestAnimationFrame(skyBack);return skyHead},books:BOOKS.map(([k])=>({id:k,n:B[k].ch.length})),load:b=>text(b),heading:(b,c)=>`${B[b].one} ${c}`,size:()=>S.size,verses:lastV,busy:()=>!sheet.hidden||!$('#welcome').hidden,here:()=>parse(S.pos),
  place(r,q,first){verseBack();touched=Date.now();$('#whereText').textContent=`${B[r.b].one} ${r.c}`;if(!q){S.pos=idOf(r);save(!first)}},done:readChapter,edge:d=>toast(d>0?'This is the end of the Bible.':'This is the very beginning.'),
  toVerses:r=>openFeed('order',r?idOf(r):undefined,S.theme,quiet),
  marks:(b,c,v)=>S.hl[`${b}.${c}.${v}`]?.[0]||0,mark:(l,n)=>{for(const r of l)setHl(idOf(r),n);navigator.vibrate?.(8)},
  copy:l=>copy(`${l.map(r=>r.text).join(' ')}\n${B[l[0].b].one} ${l[0].c}:${range(l.map(r=>r.v))} (${S.tr.toUpperCase()})`),
  study:(r,push)=>studyAt(r,push),notes:async(b,c)=>S.keys?(await notesOf(b))?.[c]:null,note:openNote,notesOn:v=>{if(v!==undefined){S.keys=v;save()}return S.keys}});

/* ---------- time, goal ---------- */
let touched=Date.now(),ticks=0;['pointerdown','scroll','keydown'].forEach(e=>addEventListener(e,()=>touched=Date.now(),{capture:true,passive:true}));
function ring(){const p=Math.min(100,secsToday()/goalSecs()*100),g=$('#goalArc');if(g)g.style.strokeDasharray=`${met(dayKey())?100:p} 100`}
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
  if(S.voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(cur.t);u.lang=spanish(cur.tr)?'es-US':'en-US';u.rate=.92;u.onend=()=>{clearTimeout(timer);timer=setTimeout(go,650)};timer=setTimeout(go,9000+cur.t.length*130);/* in case the phone never says it finished */u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)){clearTimeout(timer);timer=setTimeout(go,2500+cur.t.length*60)}};window._u=u;speechSynthesis.speak(u)}
  else timer=setTimeout(go,2500+cur.t.length*60)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save(false);stop()}else if(sheet.hidden)resume()});

/* ---------- save, share ---------- */
function toggleSave(x,y){const on=!S.saved[cur.id];react(cur,'save',on);if(on)S.saved[cur.id]=Date.now();else{delete S.saved[cur.id];S.gone[cur.id]=Date.now()}save();if(cur.card)ending();$('[data-act=save]').setAttribute('aria-pressed',on);$('[data-act=save] span').textContent=on?'Saved':'Save';
  if(on){navigator.vibrate?.(12);pulse($('[data-act=save]'));if(x&&!calm.matches)for(let i=0;i<2;i++){const r=document.createElement('i');r.className='ripple';r.style.left=x+'px';r.style.top=y+'px';document.body.append(r);setTimeout(()=>r.remove(),1100)}}}
let tap={t:0};
feed.addEventListener('click',e=>{const n=Date.now();if(n-tap.t<320&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<40){if(cur.mood){if(!S.likes[cur.id]?.[0])toggleLike(e.clientX,e.clientY);else burst(e.clientX,e.clientY)}else if(!S.saved[cur.id])toggleSave(e.clientX,e.clientY);tap={t:0};getSelection()?.removeAllRanges()}else tap={t:n,x:e.clientX,y:e.clientY}});
let sw=null;feed.addEventListener('touchstart',e=>sw=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null,{passive:true});
feed.addEventListener('touchend',e=>{if(!sw)return;const dx=e.changedTouches[0].clientX-sw.x,dy=e.changedTouches[0].clientY-sw.y;if(dx<-70&&!e.target.closest('.tale')&&Math.abs(dy)<45&&!String(getSelection())){react(cur,'study');openStudy('notes')};sw=null},{passive:true});
async function shareImage(x=cur){
  const url=linkTo(x.id,x.tr),copied=Promise.resolve(navigator.clipboard?.writeText(url)).then(()=>!!navigator.clipboard,()=>false); // asked for while the tap still counts
  const quote=x.card?.kind==='quote',words=quote?`“${x.card.q}”`:x.t,line=quote?`${AUTHORS[x.card.a][0]}, on ${human(x.id)}`:`${x.ref||human(x.id)}  ${x.tr||S.tr.toUpperCase()}`,c=cozy()?await cz.poster({id:x.id+(x.card?.kind||''),mood:x.mood||moodOf(x.id),place:x.place},words,line):await pg.poster(x.spot||pg.spotOf(x.id,moodOf(x.id)),words,line);
  const blob=await new Promise(r=>c.toBlob(r,'image/png')),file=new File([blob],bare(human(x.id)).replace(/\W+/g,'-')+'.png',{type:'image/png'});
  /* picture and link in one go. Some apps keep only the picture, so the link waits on the clipboard too */
  const both={files:[file],text:`${quote?line:`${x.ref||human(x.id)} (${(x.tr||S.tr).toUpperCase()})`}\n${url}`};
  if(navigator.canShare?.({files:[file]})){try{await navigator.share(navigator.canShare(both)?both:{files:[file]});if(await copied)toast('If the link didn’t go with the picture, paste it. It’s copied.',5000)}catch{}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);toast(await copied?'Picture downloaded, and the link is copied':'Picture downloaded')}
async function shareText(t){if(navigator.share)return navigator.share({text:t}).catch(()=>{});await copy(t)}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied')}catch{toast('Couldn’t copy. Press and hold the verse to select it.')}}

/* ---------- sheet ---------- */
let tt;let hint=false;function toast(m,ms=2600,h=false,undo=null){hint=h;const t=$('#toast');t.textContent=m;t.classList.toggle('undo',!!undo);if(undo){const b=document.createElement('button');b.textContent=undo.label||'Undo';b.onclick=()=>{t.classList.remove('on','undo');undo()};t.append(b)}t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on','undo'),ms)}
let opener=null,stack=[],page=null;
/* Neutral's soft moves between pages (motion.js). The other styles have their own */
const soft=(way,f)=>neutral()?glide(sheet,way,f):f();
function open(title,render,push=false,kind=''){const go=()=>openNow(title,render,push,kind);sheet.hidden?soft(0,go):push?soft(1,go):go()}
function openNow(title,render,push,kind){$('#toast').classList.remove('on','undo');
  if(sheet.hidden){opener=document.activeElement;stack=[];pause();rd.pause();if(!history.state?.sheet)history.pushState({sheet:1},'');sheet.classList.toggle('page',!!page);sheet.dataset.tab=page||'';page=null}
  if(!push)stack=[];stack.push([title,render,kind]);show();if(stack.length>1&&kind!=='day')slideIn(1);if(!sheet.contains(document.activeElement))$('#sheetTitle').focus({preventScroll:true});tabs()}
/* the strip behind the clock takes the colour of whatever is at the top of the screen (see scene.js) */
const skyTop=()=>neutral()?calmTop():'#6fc3c9';
function edge(){const m=(a,b,t)=>a.map((n,i)=>Math.round(n+(b[i]-n)*t)),w=$('#welcome'),day=!sheet.hidden&&sheet.dataset.kind==='day',col=c=>`rgb(${c})`,num=s=>s?.[0]==='#'?rgb(s):s?.match(/\d+/g)?.map(Number),css=n=>getComputedStyle(root).getPropertyValue(n).trim();let v,f;
  if(up()){v=neutral()?dark()?'#26292b':'#faf8f4':COLOR;f=neutral()?v:FOOT}
  else if(!w.hidden){const c=cozy()&&w.firstChild;const k=w.querySelector('.pk')&&css('--l-page');v=k||(c?col(c.edge||[29,35,80]):skyTop());f=k||(c?col(c.foot||[29,35,80]):css('--l-page'))}
  else if(day){const c=body.querySelector('.dbg')?.firstChild,o=+body.querySelector('.dim')?.style.opacity||0,p=cozy()?[6,10,14]:num(css('--l-page')),on=x=>col(x?m(x,p,o):p);v=on(c?.edge);f=on(c?.foot)}
  else if(!sheet.hidden&&sheet.classList.contains('page')){v=f=css('--paper');if(painted()){v=painted();f=css('--l-bar')}} // the top of its sky, and its page
  else if(sheet.hidden&&cur&&!cur.mood&&!vbox.hidden){const g=vbox.lastChild.firstChild,p=num(css('--l-page'));v=col(m(g.edge,p,.5));f=css('--l-bar')}
  else if(sheet.hidden&&cur&&!cur.mood&&!cozy()){f=css('--l-page');v=document.body.classList.contains('rd-sky')?skyTop():f} // one verse at a time, in the Bible
  else{const c=cur?.mood&&cur.el?.firstChild?.edge||num(hue);if(!c)return;v=col(sheet.hidden?c:m(c,[0,0,0],.45));
    const b=cur?.mood&&cur.el?.firstChild?.foot,n=b&&cur.el.querySelector('.cap')&&num(cur.el.style.getPropertyValue('--near'));f=sheet.hidden?b?col(n?m(b,n,.64):b):css('--deep'):getComputedStyle(sheet).backgroundColor}
  if(v+f===edge.was)return;edge.was=v+f;root.style.setProperty('--edge',v);root.style.setProperty('--foot',f);document.querySelector('meta[name=theme-color]').content=v}
dim.addEventListener?.('change',()=>reshade());dressShade();
/* light or dark changed: Neutral's backgrounds have one of each */
const reshade=()=>{const was=root.dataset.shade;dressShade();if(neutral()&&was!==root.dataset.shade&&cur)refresh()};
const slideIn=d=>{if(!calm.matches&&!neutral())for(const e of[body,$('#sheetTitle')])e.animate?.([{transform:`translateX(${d*42}px)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})};
/* the tab bar. The dark shape under the current tab slides to the next one; after a resize it is simply put in place */
const tpill=$('.tpill');function slidePill(go){const b=$('#tabbar [aria-current]');if(!b?.offsetWidth)return;tpill.classList.toggle('go',go===true&&!!tpill.style.width);tpill.style.width=b.offsetWidth+'px';tpill.style.transform=`translateX(${b.offsetLeft}px)`}
new ResizeObserver(()=>slidePill()).observe($('[data-tab=home]'));
document.addEventListener('touchstart',()=>{},{passive:true}); // iPhones only show a press when something listens for touches
function tabs(){queueMicrotask(deco.hop);const on=!sheet.hidden&&sheet.dataset.tab||(S.mode==='order'?'bible':'foryou');document.querySelectorAll('#tabbar button').forEach(b=>b.dataset.tab===on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));slidePill(true);const pg=!sheet.hidden&&sheet.classList.contains('page');document.body.classList.toggle('paged',pg);document.body.classList.toggle('sheeted',!sheet.hidden);edge()}
const tabOf=()=>!sheet.hidden&&sheet.dataset.tab||(S.mode==='order'?'bible':'foryou');
function openTab(t){const k=['home','foryou','journey','bible','friends'],now=tabOf();if(t===now&&(sheet.hidden||stack.length<2))return goTab(t);soft(t===now?-1:Math.sign(k.indexOf(t)-k.indexOf(now)),()=>goTab(t))}
function goTab(t){if(t==='journey'&&neutral())t='home';const at=!sheet.hidden&&sheet.dataset.tab;if(at===t)return stack.length>1?(stack.length=1,show(),slideIn(-1)):body.scrollTo({top:0,behavior:'smooth'});
  if(t==='foryou'||t==='bible'){const want=t==='bible'?'order':'foryou';if(at||!sheet.hidden){closeSheet();if(S.mode===want&&!(quiet&&t==='bible'))return}
    if(S.mode===want&&!(quiet&&t==='bible'))return t==='bible'?openWhere():step(1);return openFeed(want,want==='foryou'?fyAt:undefined)}
  if(!sheet.hidden)hideSheet();stop();page=t;({home:openHome,friends:()=>friends(),journey:()=>open('Journey',()=>{put('<div id="hpg"></div>');her.page($('#hpg'))},false,'journey')})[t]();page=null}
$('#tabbar').onclick=e=>{const b=e.target.closest('button');if(b)openTab(b.dataset.tab)};
let srm=null,viewNo=0;const guard=()=>{const n=viewNo;return()=>n===viewNo&&!sheet.hidden};
function show(){rd.take();srm?.quiet();$('#ver')?.remove();viewNo++;const[t,r,kind]=stack.at(-1);sheet.dataset.kind=kind;document.body.classList.toggle('inday',kind==='day'||kind==='pread');body.onscroll=null;sheet.hidden=$('#scrim').hidden=false;$('#sheetTitle').textContent=t;$('#back').hidden=stack.length<2;$('#tabs').hidden=true;body.scrollTop=0;sheet.classList.remove('low');if(page||skyOf()!==skyHead)stopSky();body.replaceChildren();pg.sweep();live(null);r();sound()}
function hideSheet(){soft(-1,hideNow)}
function hideNow(){rd.take();const d=body.querySelector('.dbg');if(d)pg.stop(d);body.querySelectorAll('.yp-pic>.look').forEach(pg.stop);if(skyOf()!==skyHead)stopSky();skyBack();srm?.quiet();$('#ver')?.remove();resume();sheet.dataset.kind='';document.body.classList.remove('inday');sheet.hidden=$('#scrim').hidden=true;tabs();sheet.style.transform='';stack=[];sound();alive();opener?.focus?.({preventScroll:true})}
function closeSheet(){if(sheet.hidden)return;hideSheet();if(history.state?.sheet)history.back()}
addEventListener('popstate',()=>{if(sheet.hidden)return;if(grow.turn())return history.pushState({sheet:1},'');if(stack.length>1){history.pushState({sheet:1},'');$('#back').click()}else hideSheet()});
$('#close').onclick=$('#scrim').onclick=closeSheet;$('#back').onclick=()=>soft(-1,back);function back(){const day=stack.at(-1)?.[2]==='day'&&stack.at(-2)?.[2]==='home',land=day&&!calm.matches&&!neutral()&&!grow.tired()?grow.hold(body):null,put=stack.at(-1)?.[2]==='pread'?under:null;stack.pop();show();if(put)putBack(put);if(day)body.scrollTop=homeY;land?land(()=>$('#today'),()=>$('#tr')?.textContent).finally(()=>pg.sweep()):slideIn(-1)}let homeY=0;
/* the passages of a plan or a devotional, read without leaving it (planread.js). under: where the page below was */
let under=null;const putBack=u=>{const here=guard();let n=0;const go=()=>{if(!here())return;const d=$('.days');if(u.d?d&&d.scrollHeight>=u.d+d.clientHeight-2:body.scrollHeight>=u.y+body.clientHeight-2){if(u.d){d.style.scrollSnapType='none';d.scrollTop=u.d;d.style.scrollSnapType=''}else body.scrollTop=u.y}else if(n++<90)requestAnimationFrame(go)};go()};
function readOn(d,key){stop();under={y:body.scrollTop,d:$('.days')?.scrollTop||0};passages({open,put,esc,B,body,pg,rd,alive,text:b=>text(b),leave:()=>$('#back').click(),look:id=>({...dayLook(id),...(neutral()?{place:'n-plain'}:{}),lo:.3,hi:.7}),
  counted(p){if(p.full){(S.read[p.b]??={})[p.c]=1;her.earn('c:'+dayKey())}save();grewBy(p,p.from,p.to)}},d,key)}
/* one whole chapter, from a devotional or a study, and then back to it */
const readOne=(b,c,back)=>readOn({title:'',label:'The whole chapter',back,items:()=>[{key:b+c,name:`${B[b].one} ${c}`,part:[b,c,1,c,lastV(b,c)],done:false}],tick:null,more:()=>null},b+c);
let dr=null;for(const h of[$('#grab'),$('.sheetHead')]){h.addEventListener('pointerdown',e=>{if(e.target.closest('button')||sheet.classList.contains('page'))return;dr={y:e.clientY,d:0};h.setPointerCapture(e.pointerId);sheet.style.transition='none'});
  h.addEventListener('pointermove',e=>{if(dr){const d=e.clientY-dr.y;dr.d=d<0?-34*(1-Math.exp(d/110)):d;sheet.style.transform=`translateY(${dr.d}px)`}});
  for(const n of['pointerup','pointercancel'])h.addEventListener(n,()=>{if(!dr)return;const d=dr.d;dr=null;sheet.style.transition=d<0?'transform .42s cubic-bezier(.3,1.5,.5,1)':'';if(d<=90){sheet.style.transform='';return}if(calm.matches)return closeSheet();const v=viewNo;sheet.style.transition='transform .2s ease-out';sheet.style.transform='translateY(100%)';$('#scrim').animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});setTimeout(()=>{sheet.style.transition='';$('#scrim').getAnimations().forEach(a=>a.cancel());if(v===viewNo)closeSheet();else sheet.style.transform=''},200)})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!grow.turn())closeSheet()});
sheet.addEventListener('keydown',e=>{if(e.key==='Tab'){const f=[...sheet.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>x.offsetParent);if(!f.length||sheet.classList.contains('page'))return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}});
const H_=(h)=>{const t=document.createElement('template');t.innerHTML=h;return t.content}, put=h=>body.replaceChildren(H_(h));
const bind0=(q,f)=>{$(q).onclick=f};
const fail=()=>put('<p>This isn’t saved on your phone yet. Connect to the internet and open it once, or use More, then Settings, to save everything for offline.</p>');
const bind=(sel,fn)=>body.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b));

/* ---------- study ---------- */
const AUTHORS={spurgeon:['Charles Spurgeon','1834–1892, London preacher. The Treasury of David'],henry:['Matthew Henry','1662–1714, Welsh pastor. Concise Commentary'],meyer:['F. B. Meyer','1847–1929, London pastor. Through the Bible Day by Day'],wesley:['John Wesley','1703–1791, founder of Methodism. Notes on the Bible'],calvin:['John Calvin','1509–1564, Geneva reformer. Commentaries'],jfb:['Jamieson, Fausset & Brown','1871, three Scottish and English ministers. Critical commentary']};
/* Modern teachers are copyrighted, so we link to their own free pages instead of copying. */
const TABS=[['notes','Comments'],['words','Greek and Hebrew'],['links','Related verses'],['compare','Compare'],['note','My note']];
const HL=['None','Gold','Rose','Sky','Leaf'];
function setHl(id,n){S.hl[id]=[n,Date.now()];save();if(!sheet.hidden)rd.repaint();win.forEach(x=>{if(x.id!==id||!x.inn)return;if(x.paged){if(x.card?.kind!=='quote')x.el.querySelectorAll('.ink').forEach(e=>e.className='ink'+(n?' hl'+n:''))}else x.inn.querySelector('.t span').className=n?'hl'+n:''})}
function openStudy(tab,x=cur,push=false){stop();open(human(x.id),()=>renderStudy(x,tab,t=>tab=t),push)}
function renderStudy(x,tab,setTab){
  viewNo++;const here=guard();
  const T=$('#tabs');T.hidden=false;const L=TABS.map(t=>t[0]==='words'?['words',B[x.b].i<39?'Hebrew':'Greek']:t);
  T.innerHTML=L.map(t=>`<button role="tab" data-t="${t[0]}" aria-selected="${t[0]===tab}">${t[1]}</button>`).join('');
  T.querySelectorAll('button').forEach(b=>b.onclick=()=>{setTab(b.dataset.t);body.scrollTop=0;renderStudy(x,b.dataset.t,setTab)});
  T.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  ({notes:tNotes,words:tWords,links:tLinks,compare:tCompare,note:tNote})[tab](x,here).catch(()=>here()&&fail())}
const paras=t=>t.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('');
async function tNotes(x,here){
  const[st,all]=await Promise.all([study(x.b,x.c),get('meaning.json').catch(()=>({}))]),d=st.c||{},m=all[x.id];if(!here())return;let h=`<p class="quote">${esc(x.t)}</p><div class="hls" role="group" aria-label="Highlight this verse">${HL.map((c,i)=>`<button data-h="${i}" class="d${i}" aria-label="${c}" aria-pressed="${(S.hl[x.id]?.[0]||0)===i}"></button>`).join('')}</div>${m?`<h3>In plain words</h3><p>${esc(m[0])}</p>`:''}`,n=0;
  const found=Object.keys(AUTHORS).map(a=>[a,(d[a]||[]).filter(k=>k[0]&&k[0]<=x.v&&k[1]>=x.v)]).filter(f=>f[1].length);
  const span=f=>f[1].at(-1)[1]-f[1].at(-1)[0];found.sort((p,q)=>(span(p)>2)-(span(q)>2)); // notes on this verse before notes on long passages
  for(const[a,hit]of found){n++;
    const r=hit.at(-1),span=r[1]>r[0]?` On verses ${r[0]}–${r[1]}.`:'';
    h+=`<h3>${esc(AUTHORS[a][0])}</h3><p class="mute who">${esc(AUTHORS[a][1])}.${span}</p><div class="long ${r[2].length>700?'cut':''}">${hit.map(k=>paras(k[2])).join('')}</div>${r[2].length>700?'<button class="link more">Read all of it</button>':''}`}
  if(!n)h+='<p>None of the six authors wrote on this verse by itself. Try the verses around it, or Related verses.</p>';
  const intro=Object.keys(AUTHORS).filter(a=>(d[a]||[]).some(k=>k[0]===0));
  if(intro.length)h+=`<h3>About this chapter</h3>`+intro.map(a=>`<button class="row intro" data-a="${a}">${esc(AUTHORS[a][0])}</button>`).join('');
  if(LINKS.length)h+=`<h3>Teachers today</h3><p class="mute who">These open each ministry’s own free website.</p>`+LINKS.map(l=>`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener noreferrer" href="${esc(l.url({book:B[x.b].en,code:x.b,c:x.c,v:x.v}))}"><b>${esc(l.name)}</b><span class="mute">${esc(l.what)}</span></a>`).join('');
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
async function tCompare(x,here){const T=await Promise.all(VERS.map(v=>verse(x.id,v[0]).catch(()=>null)));if(!here())return;const p=encodeURIComponent(`${B[x.b].en} ${x.c}:${x.v}`);
  put(VERS.map((v,i)=>`<h3>${v[1]}</h3><p class="long">${T[i]===null?'Not saved on this phone yet.':esc(T[i]||'This translation leaves the verse out of the main text.')}</p>`).join('')+`<h3>Read it in a newer version</h3><p class="mute">These are copyrighted, so they open on Bible Gateway.</p><div class="chips">${['NIV','ESV','NLT','NKJV','CSB','NASB'].map(v=>`<a target="_blank" rel="noopener noreferrer" href="https://www.biblegateway.com/passage/?search=${p}&version=${v}">${v}</a>`).join('')}</div>`)}
async function tNote(x){put(`<label for="nt" class="mute">${cloud?.signedIn()?'Private, and backed up to your account.':'Only you can see this. It stays on this phone.'}</label><p><textarea id="nt" class="field" placeholder="What stands out to you?">${esc(S.notes[x.id]||'')}</textarea></p>`);$('#nt').oninput=e=>{e.target.value.trim()?S.notes[x.id]=e.target.value:delete S.notes[x.id];S.noteAt[x.id]=Date.now();save()}}

/* ---------- choose a passage ---------- */
const PART=[['Law',0,5],['History',5,17],['Poetry and wisdom',17,22],['Prophets',22,39],['Gospels and Acts',39,44],['Letters',44,65],['Revelation',65,66]];
let testament=null;
function openWhere(){const here=S.mode==='order'&&cur?cur.b:parse(S.pos).b;testament=B[here].i<39?0:1;open('Go to a passage',()=>{
  const cell=([k,name])=>{const n=Object.keys(S.read[k]||{}).length/B[k].ch.length;return`<button data-b="${k}" ${k===here?'aria-current="true"':''}>${esc(name)}${n?`<i style="width:${Math.max(6,Math.round(n*100))}%"></i>`:''}</button>`};
  put(`<button class="field srch" id="find"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></svg>Search, or type John 3:16</button>
  <div class="duo" role="group" aria-label="Testament"><button data-tm="0" aria-pressed="${!testament}">Old Testament</button><button data-tm="1" aria-pressed="${!!testament}">New Testament</button></div>
  ${PART.slice(testament?4:0,testament?7:4).map(([n,a,b])=>`${n==='Revelation'?'':`<h3>${n}</h3>`}<div class="bk">${BOOKS.slice(a,b).map(([k])=>cell([k,B[k].name])).join('')}</div>`).join('')}`);$('.sheetHead').insertBefore(H_(`<button id="ver" aria-label="Bible version, ${VERS.find(v=>v[0]===S.tr)[1]}">${S.tr.toUpperCase()}</button>`),$('#close'));bind0('#ver',openVersions);
  bind('#find',()=>openSearch(true));bind('[data-tm]',b=>{testament=+b.dataset.tm;show()});bind('[data-b]',b=>openChapters(b.dataset.b))})}
function openVersions(){open('Bible version',()=>{put(VERS.map(v=>`<button class="row" data-vr="${v[0]}" ${v[0]===S.tr?'aria-current="true"':''}><b>${v[1]}${v[0]===S.tr?' ✓':''}</b><span class="mute">${v[2]}</span></button>`).join('')+'<p class="mute">All of these are free to read and share. Versión Biblia Libre is © 2025 Jonathan Gallagher (CC BY-SA 4.0). For the NIV, ESV or NLT, tap Study, then Compare.</p>');
  bind('[data-vr]',async b=>{try{await text(cur?.b||'JHN',b.dataset.vr)}catch{return toast('That version isn’t saved on this phone yet. Connect to the internet once.')}S.tr=b.dataset.vr;save();refresh();$('#back').click()})},true)}
const oneName=k=>B[k].one;
function openChapters(k){if(B[k].ch.length===1)return openVerses(k,1);open(B[k].name,()=>{put(`<p class="mute">Choose a ${k==='PSA'?'psalm':'chapter'}${S.read[k]?'. The filled ones you’ve finished.':''}</p><div class="grid">${B[k].ch.map((_,i)=>`<button class="${S.read[k]?.[i+1]?'done':''}" data-c="${i+1}">${i+1}</button>`).join('')}</div>`);bind('[data-c]',c=>openVerses(k,+c.dataset.c))},true)}
function openVerses(k,c){open(`${oneName(k)} ${c}`,()=>{put(`<button class="btn main wide" id="rd">Read from the beginning</button><p class="mute">Or start at a verse</p><div class="grid">${Array.from({length:B[k].ch[c-1]},(_,i)=>`<button data-v="${i+1}">${i+1}</button>`).join('')}</div>`);bind('#rd',()=>goTo(`${k}.${c}.1`));bind('[data-v]',v=>goTo(`${k}.${c}.${v.dataset.v}`))},true)}

/* ---------- sermons and music ---------- */
/* decorations for the time of year: on by themselves, off in Settings */
let dressed=null;const festive=()=>S.deco&&styleOf()==='cozy'?deco.seasonOf():'';
function dress(){const s=festive(),k=stack.at(-1)?.[2];if(s!==dressed){dressed=s;document.body.classList.toggle('xmas',s==='christmas');setSeason(s);deco.dressTabs(!!s);win.forEach(x=>{if(x.painted&&!x.paged)x.painted=false})}
  deco.snow(s?(sheet.hidden?document.body:k==='home'?$('#today'):null):null)}
/* one switch for sound: music in For You, the devotional and sermons, something quieter behind the Bible */
const nameOf=k=>[...MUSIC,...NOISE].find(t=>t[0]===k)[1];
function sound(){dress();const k=stack.at(-1)?.[2]||'',inBible=S.mode==='order'&&(sheet.hidden||!['day','serm'].includes(k));document.querySelectorAll('[data-snd]').forEach(b=>b.setAttribute('aria-pressed',S.sound));return setTune(S.sound?(inBible?S.noise:S.music):'')}
const music={on:()=>S.sound,toggle(){S.sound=!S.sound;save();sound().then(ok=>{if(!ok)toast('The sound needs internet the first time.');else if(S.sound)toast(`${nameOf(tune())}. You can change it in Settings.`)})}};
$('#snd').onclick=()=>music.toggle();onControl(v=>{S.sound=v;save();sound()});
let wl=null;const lockOn=async on=>{if(!on){wl?.release?.().catch(()=>{});wl=null;return}try{wl=await navigator.wakeLock?.request('screen')}catch{}};
srm=sermons({earn:k=>her.earn(k),S,save,open,show,put,bind,esc,human,goTo:r=>goTo(r),get,guard,toast,fail,music,$,pop:()=>stack.pop(),lock:lockOn,touch:()=>{touched=Date.now()},pic(id,t,near){if(neutral())return'';if(cozy())return`<span class="pic">${cz.pic(id,moodOf(id,[t]))}</span>`;const p=pg.spotOf(id,moodOf(id,[t]),near);near.push(p);return`<span class="pic"><img src="look/t-${p}.webp" alt="" loading="lazy"></span>`}});

/* ---------- home ---------- */
const thumb=(c,id,mood,place)=>cz.show(c,96,120,id,mood,T3(),2.4,place);
/* the pages with a moving sky at the top */
const SKIES={home:'#6fc3c9',journey:'#5fc9ea',friends:'#61b8cf'},painted=()=>{const k=sheet.dataset.kind;return!cozy()&&SKIES[k]&&(neutral()?k==='home'?dark()?'#26292b':'#faf8f4':calmTop(k):SKIES[k])};
let still=0;body.addEventListener('scroll',()=>{const c=cozy()&&sheet.dataset.kind==='home';if(!painted()&&!c)return;sheet.classList.toggle('low',body.scrollTop>(c?6:$('.hm-top').offsetHeight));pauseLive();clearTimeout(still);still=setTimeout(()=>{if((painted()||cozy())&&!sheet.hidden)resumeLive()},140)},{passive:true});
const topicOf=id=>Object.keys(THEMES).find(t=>THEMES[t].includes(id))||'Prayer';
function theme(t){closeSheet();openFeed('theme',0,t)}
// Home: today's chapter from a reading plan, or a way in to the plans. The year plan has its own card (yp.card)
const planHome=()=>{if(S.plan?.id==='nav')return'';if(!S.plan)return`<button class="plan" id="gp"><span class="mute">Plans and studies</span><b>${neutral()?'Choose a plan':'A few minutes a day'}</b><span>On what you’re facing, or through the Bible</span></button>`;
  const p=planState(),n=p.today.filter(([b,c])=>!S.plan.done[b+c]).length;return`<button class="plan" id="gp"><span class="mute">${esc(planName())}</span><b>${esc(planLine())}</b><span>${n?`${n} ${n===1?'chapter':'chapters'} left for today`:`${p.read} of ${p.all} chapters read`}</span></button>`};
// a topic with one of the ten paintings behind it
const SPOT={Peace:'lake',Hope:'mountain',Strength:'rain',Love:'dusk',Forgiveness:'shore',Wisdom:'olive',Prayer:'night',Grief:'cloud',Gratitude:'road','Words of Jesus':'desert','For You':'road','Saved verses':'shore'};
const topicCard=(t,label=t)=>cozy()?cz.tile(t,label):neutral()?`<button class="hm-b n-w" data-th="${esc(t)}">${esc(label)}</button>`:`<button class="hm-b" data-th="${esc(t)}"><i><img src="look/t-${SPOT[t]||pg.spotOf(t)}.webp" alt="" loading="lazy"></i><span>${esc(label)}</span></button>`;
const lampOf=n=>`<button id="lamp" class="hm-b ${met(dayKey())?'lit':''}" aria-label="${n} ${n===1?'day':'days'} in a row${met(dayKey())?', today is done':', today isn’t done yet'}">${icon('flame')}<span><b>${n}</b>${neutral()?'':n===1?' day':' days'}</span></button>`;
/* Neutral's Home: the day's verse on the day's photograph, one card. The card opens the devotional; like, share and more stand beside that button, not inside it */
const bigOf=n=>n<60?2.5:n<100?2.15:n<150?1.9:n<220?1.66:n<300?1.45:1.3,verseCard=()=>`<section class="vd"><div class="hm-bg"></div><button id="today" class="hm-v" disabled><span class="vl">Verse of the day</span><b id="tr"></b><span class="tv"></span><span class="vh">Open the devotional</span></button><div class="vd-b"><button id="vlike" aria-label="Like" aria-pressed="false"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3.500 15.200 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15.200 12 20 12 20Z"/></svg></button><button id="vshare" aria-label="Share"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v7h14v-7"/></svg></button><button id="vmore" aria-label="More for this verse"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/></svg></button></div></section>`;
/* the passage of the day as something to share: its words are always one of these two versions */
const todays=(v,place=pg.calmDay())=>({id:v[0],ref:v[2],t:v[1],tr:spanish()?'RV1909':'BSB',mood:moodOf(v[0],[v[3]]),place,spot:place});
function dayButtons(v){const x=todays(v),l=$('#vlike'),said=()=>l.setAttribute('aria-pressed',!!S.likes[x.id]?.[0]);said();
  l.onclick=()=>{const on=!S.likes[x.id]?.[0],r=l.getBoundingClientRect();S.likes[x.id]=[on?1:0,Date.now()];save();said();if(cur?.id===x.id)focus(cur);if(on){navigator.vibrate?.(12);burst(r.left+r.width/2,r.top+10);pulse(l)}};
  $('#vshare').onclick=()=>shareImage(x);
  $('#vmore').onclick=()=>open(x.ref,()=>{put(menu([['context','Read it in its chapter',''],['notes','Study this verse',''],['copy','Words with the link','']]));bind('[data-m]',b=>({context:()=>goTo(x.id),notes:()=>studyAt(parse(x.id),true),copy:()=>shareText(`${x.t}\n${x.ref} (${x.tr})\n${linkTo(x.id,x.tr)}`)})[b.dataset.m]())},true)}
/* a small photograph at the right of each card under it, never the one of today */
const SIDE={gb:'n-meadow',gp:'n-hills',ypc:'n-hills',hsm:'n-mist',gx:'n-fog'},sidePics=()=>{if(neutral())for(const b of body.querySelectorAll('.hm .plan:not(:has(img))')){const p=b.dataset.st?'n-sheep':SIDE[b.id];if(p)b.insertAdjacentHTML('beforeend',`<img src="${pg.calmPic(p===pg.calmDay()?'n-slope':p,dark())}" alt="" loading="lazy" decoding="async" draggable="false">`)}};
const FACE='<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8.500" r="3.700"/><path d="M5 19.500c.7-3.700 3.300-5.300 7-5.300s6.300 1.600 7 5.300"/></svg>';
function openHome(){open('',()=>{const h=new Date().getHours(),n=streak(),done=!!S.day?.[dayKey()],at=parse(S.pos),hello=h<5||h>=18?'Good evening':h<12?'Good morning':'Good afternoon',first=S.name?esc(S.name.split(' ')[0]):'';
  dress();put(cozy()?cz.home({hello:hello+(first&&', '+first),days:n,lit:met(dayKey()),label:`${n} ${n===1?'day':'days'} in a row${met(dayKey())?', today is done':', today isn’t done yet'}`,letter:S.name?esc([...S.name][0].toUpperCase()):FACE,done,pos:esc(human(S.pos)),part:Math.round(at.c/B[at.b].ch.length*100),plan:planHome(),set:S.about.set,moved:mv.OLD?mv.card:'',ask:S.about.needs.length?'For what you’re facing':'What do you need today?',topics:[...S.about.needs.map(k=>['need:'+k,NEEDS[k].name]),...Object.keys(THEMES).map(t=>[t])]},dressed?deco:null):`<div class="hm${neutral()?' hm-day':''}"><div class="hm-top">${neutral()?'':`<div class="hm-bg">${skyPic('sky')}</div>`}<div class="hm-in hm-head"><h1 tabindex="-1">${hello}${first&&(neutral()?', ':',<br>')+first}</h1><div class="hm-side">${lampOf(n)}<button id="me" class="hm-b" aria-label="You, your saved verses and settings"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16.500"/><circle id="goalArc" cx="18" cy="18" r="16.500" pathLength="100"/></svg><span>${S.name?esc([...S.name][0].toUpperCase()):FACE}</span></button></div></div></div>
  <div class="hm-sheet"><div class="hm-in">${neutral()?verseCard():''}${mv.OLD?mv.card:''}${neutral()?'':`<section id="hdv"><h2 class="hm-h"></h2><h3 class="tt" hidden></h3><p class="tv"></p><p class="hm-ref" id="tr"></p><p class="dbeg" hidden></p><button id="today" class="hm-b hm-gold" disabled>${done?'':icon('play')}<b>${done?'Done ✓':'Start'}</b></button></section>
  <h2 class="hm-h">Explore</h2><div class="hm-tiles"><button class="hm-b" id="hsm">${icon('headphones')}<b>Sermons</b></button><button class="hm-b" id="gx">${icon('chat-circle-text')}<b>Share your faith</b></button></div>
  <h2 class="hm-h">Keep going</h2>`}<button class="plan" id="gb"><span class="mute">Bible</span><b>Continue at ${esc(human(S.pos))}</b><i class="mtr" style="--p:${Math.round(at.c/B[at.b].ch.length*100)}%"></i></button>${planHome()}<div id="hyp"></div><div id="hst"></div>${neutral()?'<button class="plan" id="hsm"><span class="mute">Listen</span><b>Sermons</b></button><button class="plan" id="gx"><span class="mute">With a friend</span><b>Share your faith</b></button>':''}
  ${S.about.set?'':'<button class="plan" id="gab"><span class="mute">Choose your age and what you’re facing</span><b>Make it yours</b></button>'}<h2 class="hm-h">${S.about.needs.length?'For what you’re facing':'What do you need today?'}</h2><div class="hm-topics">${S.about.needs.map(k=>topicCard('need:'+k,NEEDS[k].name)).join('')}${Object.keys(THEMES).map(t=>topicCard(t)).join('')}</div></div></div></div>`);
  if(cozy()){if(dressed)deco.hang(body)}else startSky($(neutral()?'.vd':'.hm-top')).catch(e=>console.error(e));sidePics();{const w=grew(n);if(w!==null)roll($('#lamp b'),w,n,350)}ring();her.home();const here=guard();bind('#me',()=>openMore());bind('#lamp',()=>openMore());bind('#gmv',()=>mv.page({S,day:dayKey(),open,put,bind,toast,signedIn:cloud?.signedIn()}));bind('#gf',()=>openTab('foryou'));bind('#gb',()=>openTab('bible'));bind('#gp',()=>openPlans(true));bind('#hsm',()=>srm.list());bind('#gx',()=>shr.main());stu.current().then(c=>{if(!here()||!c.length)return;$('#hst').innerHTML=c.slice(0,2).map(({s,n})=>`<button class="plan" data-st="${s.id}"><span class="mute">${esc(s.t)}</span><b>Day ${n+1}: ${esc(s.d[n][0])}</b><span>${esc(stu.ref(s.d[n]))}</span></button>`).join('');bind('[data-st]',b=>stu.study(b.dataset.st));sidePics()}).catch(()=>{});yp.card().then(h=>{if(!here()||!h)return;$('#hyp').innerHTML=h;sidePics();bind('#ypc',()=>yp.page())}).catch(()=>{});bind('#gab',openAbout);bind('[data-th]',b=>needOf(b.dataset.th)?openNeed(b.dataset.th.slice(5)):theme(b.dataset.th));
  daily().then(async v=>{const dev=await devOf(v[0]);if(!here())return;const b=$('#today');$('.tv').textContent=v[1];
    if(cozy()){$('.tv').style.fontSize=SIZES.find(s=>v[1].length<=s[0])[1]*.8+'rem';$('#tr').textContent=v[2];if(v[4])$('.today .lab').textContent=v[4];cz.show(b.firstChild,b.clientWidth,b.clientHeight,v[0],moodOf(v[0],[v[3]]),T3());alive();b.disabled=false;b.onclick=()=>openDay(v,b);return}
    if(neutral()){$('.tv').style.setProperty('--vs',bigOf(v[1].length));$('#tr').textContent=`${v[2]} ${todays(v).tr}`;if(v[4])$('.vl').textContent+=', '+v[4];if(spanish())for(const e of[$('.tv'),$('#tr')])e.lang='es';dayButtons(v);b.disabled=false;b.onclick=()=>openDay(v,b);return}
    $('.tv').style.setProperty('--vs',v[1].length<90?1.75:v[1].length<170?1.5:v[1].length<280?1.36:1.2);$('#tr').textContent=v[2];$('#hdv h2').textContent=v[4]||'Today’s devotional';if(dev){const es=spanish()?'es':'en',t=$('.tt'),p=$('.dbeg');t.textContent=dev.t;p.textContent=dvo.begins(dev.p[0]);for(const e of[t,p]){e.hidden=false;e.lang=es}$('.tv').classList.add('sm');if(!done){b.classList.add('say');b.querySelector('b').outerHTML='<b>Start today’s devotional</b>'}}b.disabled=false;b.onclick=()=>openDay(v,b)}).catch(()=>{if(here())$('#hdv,.vd').remove()})},false,'home')}

/* the daily devotional: one idea per screen, scrolled like the feed */
const dpars=p=>p.map(x=>`<p class="dq">${esc(x)}</p>`).join('');
/* today's written devotional, or nothing: the screen then falls back to the shorter pages it had before */
const devOf=id=>Promise.race([get(spanish()?'devotionals_es.json':'devotionals.json').then(d=>d[id]),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
const dayLook=(id,topic)=>{if(cozy())return{id,mood:moodOf(id,[topic]),lo:0,hi:.66};const night=root.dataset.shade==='dark';return{place:pg.spotOf(id,moodOf(id,[topic]),night?[]:['night','dusk']),night,bare:true,lo:neutral()?0:night?.12:.2,hi:night?.68:.84}};
async function openDay(v,from){if(grow.landing()){await grow.landing();if(!from?.isConnected||sheet.hidden||sheet.dataset.kind!=='home')return}if(grow.busy())return;const id=v[0],o=parse(id),topic=v[3],P=PRAY[topic],n=Math.floor(Date.parse(dayKey())/864e5),end=+(/–(\d+)$/.exec(v[2])?.[1]||o.v),many=end>o.v,es=spanish(),dev=await devOf(id),W=dvo.words(es&&dev),T=dev&&dvo.tailor(dev,S.about,n);if(from&&!from.isConnected)return;
  const A={...dayLook(id,topic),...(neutral()?{place:pg.calmDay()}:{})},pass=()=>shareImage(todays(v,A.place)),first=`<p class="dv" style="--fs:${SIZES.find(s=>v[1].length<=s[0])[1]}rem;--vs:${bigOf(v[1].length)}">${esc(v[1])}</p><p class="dr">${esc(v[2])}</p><button class="hm-b dsh" type="button"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v7h14v-7"/></svg><b>${es&&dev?'Compartir':'Share'}</b></button>`,page=()=>open('',async()=>{const here=guard(),x={...o,id,t:v[1]};
    const sec=(h,c='')=>`<section class="dp ${c}"><div>${h}</div></section>`;
    put(`<div class="dbg" aria-hidden="true"></div><div class="dim" style="opacity:${A.lo}"></div><p class="dat" aria-hidden="true"></p><button id="dm" data-snd aria-label="Background sound" aria-pressed="${S.sound}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/></svg></button><button id="dx" aria-label="Close the devotional"><svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="days" tabindex="0"${es&&dev?' lang="es"':''}>`+
      sec(first,'first')+
      sec(`<h2>${many?W.arounds:W.around}</h2><p class="ctx" id="ctx"></p><button class="dl" id="dc">${W.whole}</button>`)+
      (T?dvo.halves(dev.p).map((p,i)=>sec((i?'':`<h2>${esc(T.title)}</h2>`)+dpars(p),'dt')).join('')+(es?'':sec(`<h2>${W.voice}</h2><div id="mean"></div>`))+
        sec(`<h2>${W.you}</h2>${dpars([T.live,T.also].filter(Boolean))}${S.about.age?'':`<button class="dl" id="dw">${W.fit}</button>`}`,'dt')+(T.need?sec(`<h2>${W.facing}</h2>${dpars([T.need])}`,'dt'):''):sec(`<h2>What it means</h2><div id="mean"><div class="sk"></div></div>`))+
      sec(`<h2>${W.think}</h2><p class="dq">${esc(T?T.ask:P.think[n%P.think.length])}</p><textarea id="dn" aria-label="${W.answer}" placeholder="${W.write}">${esc(S.notes[id]||'')}</textarea>`)+
      sec(`<div class="breath" aria-hidden="true"></div><h2>${W.still}</h2><p class="dq">${W.breathe[0]+W.breathe[many?2:1]+W.breathe[3]}</p><p class="again">${esc(v[1])}</p>`,'mid')+
      (T?sec(`<h2>${W.pray}</h2><p class="dq">${esc(T.pray)}</p><button class="hm-b hm-gold amen" id="amen"><b>${W.amen||'Amen'}</b></button>`):sec(`<h2>Give thanks</h2><p class="dq">${esc(P.thanks)}</p>`)+sec(`<h2>Be honest</h2><p class="dq">${esc(P.honest)}</p>`)+
      sec(`<h2>Ask</h2><p class="dq">${esc(P.ask)}</p><button class="hm-b hm-gold amen" id="amen"><b>Amen</b></button>`))+'</div>');
    /* one part on each screen, with a small '2 of 9' beside the buttons */
    const D=$('.days'),at=$('.dat'),drop=q=>{const e=$(q)?.closest('section');if(e&&here()){e.remove();mark()}};dvo.fitPages(D);
    pg.backdrop($('.dbg'),A);alive();pg.start($('.dbg'));
    // while the page moves fast the words are away, and they come back as the next page arrives, well before it stops, or where the finger rests: lines rushing past would flicker, and sooner than `near` they do (measured)
    const near=neutral()||cozy()?.14:.09;let y0=0,t0=0,rest=0;const fade=()=>{const y=D.scrollTop,H=D.clientHeight,t=performance.now(),go=y-y0,v=Math.abs(go)/Math.max(1,t-t0);y0=y;t0=t;clearTimeout(rest);rest=setTimeout(()=>D.querySelectorAll('.dpoff').forEach(e=>e.classList.remove('dpoff')),140);
      for(const e of D.children){const a=e.offsetTop-y;if(Math.max(0,a,H-a-e.offsetHeight)<=(a*go>0?H*near:2))e.classList.remove('dpoff');else if(v>.25)e.classList.add('dpoff')}};
    const dim=$('.dim'),mark=()=>{const p=D.scrollTop/D.clientHeight;dim.style.opacity=(A.lo+(A.hi-A.lo)*Math.min(1,p*1.4)).toFixed(3);edge();fade();const n=Math.round(p);at.textContent=n?`${n+1} ${es&&dev?'de':'of'} ${D.children.length}`:''};D.onscroll=mark;mark();
    $('.days .dsh').onclick=pass;$('#dx').onclick=()=>$('#back').click();$('#dm').onclick=()=>music.toggle();$('#dc').onclick=()=>readOne(o.b,o.c,'Back to the devotional');bind('#dw',openAbout);
    $('#dn').oninput=e=>{e.target.value.trim()?S.notes[id]=e.target.value:delete S.notes[id];S.noteAt[id]=Date.now();save()};
    $('#amen').onclick=()=>{const k=dayKey();(S.day??={})[k]=1;S.done[k]=1;her.earn('d:'+k);save();navigator.vibrate?.(12);const s=streak();
      body.querySelectorAll(':scope>:not(.dbg,.dim)').forEach(e=>e.remove());dim.style.opacity=((A.lo+A.hi)/2).toFixed(3);body.append(H_(`<div class="fin"${es&&dev?' lang="es"':''}><span class="dmk" aria-hidden="true"><svg viewBox="0 0 52 52"><path d="m13 27 9 9 17-19"/></svg></span><h2>${W.done}</h2><p class="dq">${s===1?W.one:`<span id="fn">${s}</span> ${W.row}`}${cloud?.signedIn()?W.group:''}</p><button class="hm-b hm-gold amen" id="fh"><b>${W.home}</b></button><button class="dl" id="fs">${many?W.shares:W.share}</button></div>`));
      edge();if(s>1){const w=grew(s);if(w!==null)roll($('#fn'),w,s,650)}$('#fh').onclick=()=>$('#back').click();$('#fs').onclick=pass};
    text(o.b).then(d=>{if(!here()||!$('#ctx'))return;const c=d[o.c-1];let a=Math.max(0,o.v-3),z=Math.min(c.length,end+2);const room=(innerHeight<700?400:560)/Math.max(1,S.size||1)**1.5,size=()=>c.slice(a,z).join(' ').length;while(size()>room&&(a<o.v-1||z>end)){if(z-end>o.v-1-a)z--;else if(a<o.v-1)a++;else z--}$('#ctx').innerHTML=c.slice(a,z).map((t,i)=>t?`<span class="${a+i>=o.v-1&&a+i<end?'hit':''}"><sup>${a+i+1}</sup>${esc(t)} </span>`:'').join('')}).catch(()=>drop('#ctx'));
    get('meaning.json').then(all=>{const e=$('#mean'),m=all[id];if(!here()||!e)return;if(!m||T&&!m[2])throw 0;e.innerHTML=`${T?'':`<p class="dq">${esc(m[0])}</p>`}${m[2]?`<p class="dm">“${esc(m[2])}”</p><p class="da">${esc(AUTHORS[m[1]]?.[0]||'')}</p>`:''}<button class="dl" id="ds">${W.deep||'Study it deeper'}</button>`;$('#ds').onclick=()=>openStudy('notes',x,true)}).catch(()=>drop('#mean'))
  },true,'day');
  homeY=body.scrollTop;if(!from||calm.matches||neutral())return page();if(grow.tired()){page();sheet.animate([{opacity:0},{opacity:1}],{duration:220});return}
  const here=guard(),c=document.createElement('div');pauseLive();
  const done=await grow.expand(from,c,`<div class="dim" style="opacity:${A.lo}"></div><section class="dp first"><div>${first}</div></section>`,()=>pg.backdrop(c,A));if(!done)return alive();if(here()){page();await Promise.race([$('.dbg img')?.decode().catch(()=>{}),new Promise(r=>setTimeout(r,400))])}else alive();done()}

/* ---------- verse of the day, plans, widget ---------- */
async function daily(){return dayVerse(await get(spanish()?'daily_es.json':'daily.json'),new Date())}
const span=(a,b)=>BOOKS.slice(B[a].i,B[b].i+1).map(x=>x[0]);
const PLANS={gospels:['The Gospels in 30 days',()=>span('MAT','JHN'),30],john:['John in 7 days',()=>['JHN'],7],psalms:['Psalms and Proverbs in 60 days',()=>['PSA','PRO'],60],letters:['The letters in 40 days',()=>span('ROM','JUD'),40],nt:['New Testament in 90 days',()=>span('MAT','REV'),90],year:['The whole Bible in a year',()=>span('GEN','REV'),365]};
const NAV='The whole Bible in a year, by The Navigators',planName=()=>S.plan.id==='nav'?NAV:PLANS[S.plan.id][0];
/* what friends may see of a plan: its name, how far, and the day. Never which readings are missing */
function planCard(){const p=S.plan;if(!p?.see)return null;if(p.id!=='nav'){const s=planState();return{plan:p.id,done:s.read,total:s.all,day:null}}const l=yp.next();return{plan:'nav',done:l.read,total:l.all,day:l.next<300?l.next:null}}
const planTitle=id=>id==='nav'?NAV:PLANS[id]?.[0],whoSee=on=>`<div class="chips" role="group" aria-label="Who can see this plan"><button data-see="0" aria-pressed="${!on}">Only me</button><button data-see="1" aria-pressed="${on}">Visible to friends</button></div><p class="mute" id="seet">${seeText(on)}</p>`;
const seeText=on=>on?'People in your groups can open your profile and see this plan’s name, how far you are and your day. Never which readings you missed.':'Nobody else sees this plan or your progress.';
/* pick says yes or no at once; the friends' side is put right behind it, and taken back if that fails */
function wireWho(pick){const set=on=>{body.querySelectorAll('[data-see]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.see==='1')===on));$('#seet').textContent=seeText(on)};
  bind('[data-see]',async b=>{const on=b.dataset.see==='1';if(on&&!cloud?.signedIn())return toast('Friends need an account first. Open Friends to make one, then come back here.',4500);set(on);if(pick)return pick(on);const p=S.plan;if(!!p.see===on)return;p.see=on;save();
    const why=await cloud?.sharePlan();if(why&&on&&S.plan===p){p.see=false;save();if($('#seet'))set(false);toast(why,5000)}else if(why)toast('You’re offline. Friends stop seeing it as soon as you’re connected.',5000)})}
function stopPlan(back=false){if(!confirm('Stop this plan? Its progress will be cleared.'))return;S.plan=null;save();cloud?.sharePlan();if(back)stack.pop();show()}
function startPlan(id){const nav=id==='nav',today=dayKey(),jan=janFirst(today),m=+today.slice(5,7);let start=m===12||m<3?jan:today,cols=[0,1,2,3],see=false;
  open('Start a plan',()=>{const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
    put(`<h2 class="big1">${esc(planTitle(id))}</h2><p>${nav?'Four short readings a day, two from each Testament. Every month has 25 days of reading, so the last days are free to catch up or rest.':'A few chapters a day. Miss a day and it waits for you.'}</p>
    ${nav?`<h3>When do you start?</h3><div class="chips" role="group" aria-label="When do you start?">${[...new Set([jan,today])].map(d=>`<button data-sd="${d}" aria-pressed="${d===start}">${d===today?'Today':day(d)}</button>`).join('')}</div>
    <h3>What will you read?</h3><div class="chips" role="group" aria-label="What will you read?">${COLS.map((c,i)=>`<button data-co="${i}" aria-pressed="${cols.includes(i)}">${c}</button>`).join('')}</div><p class="mute">All four is the whole Bible. If that’s too much this year, leave some for next year.</p>`:''}
    <h3>Who can see it?</h3>${whoSee(see)}<div class="gap"></div><button class="btn main wide" id="ps1">Start</button>`);
    wireWho(on=>see=on);const press=(q,f)=>body.querySelectorAll(q).forEach(b=>b.setAttribute('aria-pressed',f(b)));
    bind('[data-sd]',b=>{start=b.dataset.sd;press('[data-sd]',q=>q===b)});
    bind('[data-co]',b=>{const i=+b.dataset.co;if(cols.includes(i)){if(cols.length===1)return toast('Keep at least one.');cols=cols.filter(c=>c!==i)}else cols=[...cols,i].sort();press('[data-co]',q=>cols.includes(+q.dataset.co))});
    bind('#ps1',async b=>{if(S.plan&&!confirm('Switch plans? Progress on the current one will be cleared.'))return;b.disabled=true;if(nav)try{await yp.load()}catch{b.disabled=false;return toast('This needs the internet once.')}
      S.plan=nav?{id,start,cols,see,done:{}}:{id,see,done:{}};save();stack.pop();if(nav)yp.page();else chapterPlan();const p=S.plan,why=await cloud?.sharePlan();if(why&&see&&S.plan===p){p.see=false;save();if($('#seet'))show();toast(why,5000)}})},true)}
/* a plan is just "the next chapters you haven't read", so there is never a backlog to feel bad about */
let allSt=false;
const perDay=t=>Math.round(t[1]().reduce((n,b)=>n+B[b].ch.length,0)/t[2]);
function planState(){const t=PLANS[S.plan.id],ch=t[1]().flatMap(b=>B[b].ch.map((_,i)=>[b,i+1])),d=S.plan.done||{},k=dayKey(),open=([b,c])=>!d[b+c]||d[b+c]===k;let today=[];for(let n=0;n<t[2]&&!today.length;n++)today=ch.slice(...share(ch.length,t[2],n)).filter(open);return{all:ch.length,read:ch.filter(([b,c])=>d[b+c]).length,today,k}}
/* the same page as the year plan, for the plans without dates: day 4 is simply the fourth handful of chapters */
function chapterPlan(push=true){const id=S.plan.id,t=PLANS[id],ch=t[1]().flatMap(b=>B[b].ch.map((_,i)=>[b,i+1])),per=perDay(t),n=t[2],PAINT=['road','mountain','lake','olive','shore','cloud','dusk','desert'],nm=(b,c)=>`${b==='PSA'?'Psalm':B[b].one}${B[b].ch.length===1?'':' '+c}`;
  const of=k=>ch.slice(...share(ch.length,n,k)),d=()=>S.plan.done,full=k=>of(k).every(([b,c])=>d()[b+c]);
  planPage(ypx,{push,title:t[0].replace(/ in \d+ days$/,''),by:`${n} days, about ${per} ${per===1?'chapter':'chapters'} a day`,ready:async()=>{},on:()=>S.plan?.id===id,
    make(){const next=Array.from({length:n},(_,k)=>k).find(k=>!full(k))??-1,read=ch.filter(([b,c])=>d()[b+c]).length;return{days:Array.from({length:n},(_,k)=>({n:k+1,sub:nm(...of(k)[0]),long:'',rest:false,now:false,paint:PAINT[Math.floor(k*PAINT.length/n)]})),total:n,first:next<0?n-1:next,done:full,
      readings:k=>of(k).map(([b,c])=>({key:b+c,part:[b,c,1,c,lastV(b,c)],name:nm(b,c),about:'',done:!!d()[b+c]})),behind:0,oldest:-1,next,read,all:ch.length,say:()=>next<0?'You read it all. Thank God for what He showed you.':''}},
    tick(key){const was=planState().today.every(([b,c])=>d()[b+c]);if(d()[key])delete d()[key];else{d()[key]=dayKey();if(!was&&planState().today.every(([b,c])=>d()[b+c]))her.earn('p:'+dayKey())}save()},
    foot:'',licence:'<p class="mute src">A chapter counts when you reach its last verse. Miss a day and it simply waits for you.</p>',wire(){}})}
const planLine=()=>{const p=planState(),n=p.today.filter(([b,c])=>!S.plan.done[b+c]);return p.read===p.all?'Finished':n.length?`Next: ${n[0][0]==='PSA'?'Psalm':B[n[0][0]].name} ${n[0][1]}`:'Done for today'};
function planRead(b,c){if(S.plan&&S.plan.id!=='nav'&&!S.plan.done[b+c]&&PLANS[S.plan.id][1]().includes(b)){S.plan.done[b+c]=dayKey();const p=planState();if(p.read===p.all)toast(`You finished ${PLANS[S.plan.id][0]}.`,5000);else if(p.today.every(([x,y])=>S.plan.done[x+y]))her.earn('p:'+dayKey()),toast('That’s today’s reading from your plan done.',4000)}}
function openPlans(push){open('Plans and studies',async()=>{const here=guard(),L=await stu.list().catch(()=>[]);if(!here())return;const ks=[...new Set([...S.about.needs,...suggest(S.about)])].map(k=>L.find(s=>s.id===k)).filter(Boolean);let h='';
  if(S.plan?.id==='nav'){h=await yp.card().catch(()=>'');if(!here())return;h=`<h3>Your plan</h3>${h}<h3>Other plans</h3>`}
  else if(S.plan){const p=planState();h=`<h3>Your plan</h3><button class="plan" id="ypq"><span class="mute">${esc(PLANS[S.plan.id][0])}</span><b>${esc(planLine())}</b><i class="mtr" style="--p:${Math.round(p.read/p.all*100)}%"></i></button><h3>Other plans</h3>`}
  put(`<h3>Studies for what you’re facing</h3>${ks.slice(0,allSt?99:4).map(s=>`<button class="row" data-st="${s.id}"><b>${esc(s.t)}</b><span class="mute">${esc(s.s)}</span></button>`).join('')}${allSt||ks.length<5?'':'<button class="row" id="as"><b>See all studies</b></button>'}`+(h||'<h3>Read through the Bible</h3>')+'<p class="mute">A chapter counts when you reach its last verse. Miss a day and it simply waits for you.</p>'+(S.plan?.id==='nav'?'':`<button class="row" data-pl="nav"><b>${NAV}</b><span class="mute">Four short readings a day, 25 days a month</span></button>`)+Object.entries(PLANS).filter(([k])=>k!==S.plan?.id).map(([k,p])=>`<button class="row" data-pl="${k}"><b>${p[0]}</b><span class="mute">About ${perDay(p)} ${perDay(p)===1?'chapter':'chapters'} a day</span></button>`).join(''));
  bind('[data-st]',b=>stu.study(b.dataset.st));bind('#as',()=>{const y=body.scrollTop;allSt=true;show()});bind('[data-go]',b=>goTo(b.dataset.go));bind('#ypq',()=>chapterPlan());bind('#ypc',()=>yp.page());
  bind('[data-pl]',b=>startPlan(b.dataset.pl))},push)}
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
const bare=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function findRef(q){q=bare(q).replace(/^\s*san\s+/i,'');const m=/^\s*((?:[1-3]\s*)?[a-z][a-z ]*?)\.?\s*(\d+)?(?:\s*[:. ]\s*(\d+))?\s*$/i.exec(q);if(!m)return;const n=m[1].toLowerCase().replace(/\s+/g,'');if(n.length<2)return;const by=f=>BOOKS.find((b,i)=>bare(f(b,i)).toLowerCase().replace(/\s+/g,'').startsWith(n)),es=()=>by((b,i)=>ES[i]),b=spanish()&&es()||BOOKS.find(b=>b[0].toLowerCase()===n)||by(b=>b[1])||es();if(!b)return;const r=`${b[0]}.${m[2]||1}.${m[3]||1}`;return valid(r)?r:undefined}
const plain=t=>(spanish()?bare(t):t).toLowerCase().replace(/[‘’ʼ]/g,"'").replace(/[“”]/g,'"');
function openSearch(push=false){open('Search',()=>{
  put('<input class="field" id="q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Search the Bible" placeholder="A word, a phrase, or John 3:16"><div id="res" aria-live="polite"></div>');
  const q=$('#q');q.focus();let t,run=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(go,280)};
  async function go(){const s=q.value.trim(),me=++run,res=$('#res');if(!res)return;if(s.length<2)return res.replaceChildren();
    const ref=findRef(s);let h=ref?`<button class="row" data-r="${ref}"><b>Go to ${esc(human(ref))}</b></button>`:'';
    const loose=w=>spanish()?w.replace(/[aeioun]/g,c=>({a:'[aá]',e:'[eéê]',i:'[ií]',o:'[oóô]',u:'[uúü]',n:'[nñ]'})[c]):w,words=plain(s).split(/\s+/),phrase=plain(s),hits=[];let missing=0;
    if(s.length>2)await Promise.all(BOOKS.map(async([b],bi)=>{try{(await fetch(`data/bible/${S.tr}/${b}.json`).then(r=>r.json())).forEach((c,i)=>c.forEach((t,j)=>{const l=plain(t);if(words.every(w=>l.includes(w)))hits.push([l.includes(phrase)?0:1,bi,i,j,b,t])}))}catch{missing++}}));
    if(me!==run||!$('#res'))return;hits.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]);
    const rx=new RegExp('('+words.map(w=>loose(w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).replace(/'/g,"['‘’ʼ]").replace(/"/g,'["“”]')).join('|')+')','gi');
    if(s.length>2)h+=`<p class="mute">${hits.length?`${hits.length.toLocaleString('en')} ${hits.length===1?'verse':'verses'}${hits.length>100?', showing the first 100':''}`:ref?'':'No verses match. Try fewer words, or a different spelling.'}${missing?` ${missing} books aren’t saved offline yet.`:''}</p>`;
    h+=hits.slice(0,100).map(x=>{const r=`${x[4]}.${x[2]+1}.${x[3]+1}`;return`<button class="row" data-r="${r}"><b>${esc(human(r))}</b><span class="tx">${x[5].split(rx).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join('')}</span></button>`}).join('');
    res.replaceChildren(H_(h));bind('#res [data-r]',b=>goTo(b.dataset.r))}},push)}

/* ---------- friends: no server, just messages you send each other ---------- */
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
function readCheckin(str){const m=/hi=([\w-]+)/.exec(str);if(!m)return false;try{const o=dec(m[1]);if(typeof o.n!=='string'||!o.n.trim()||!/^\d{4}-\d\d-\d\d$/.test(o.d))return false;
  const n=o.n.trim().slice(0,30),old=S.friends[n];if(old&&old.d>o.d)return n;S.friends[n]={d:o.d,m:Math.min(1440,+o.m||0),g:Math.min(1440,+o.g||0),w:Math.min(7,+o.w||0),t:Math.min(7,+o.t||5),p:String(o.p||'').slice(0,120),r:valid(o.r)?o.r:'JHN.1.1',q:String(o.q||'').slice(0,280)};save();return n}catch{return false}}
const home=()=>mv.OLD?mv.NEW:location.origin+location.pathname; // links people share always lead to the new address
/* the daily verses have a page of their own (v/), so that a chat shows their picture. It is in English, so Spanish readers share the plain link */
let pictured=new Set;get('../v/list.json').then(l=>pictured=new Set(l)).catch(()=>{});/* the picture pages are in the Berean Standard; every other version goes with the verse after an @ */
const linkTo=(id,tr=S.tr)=>{tr=String(tr||S.tr).toLowerCase();return home()+(tr==='bsb'&&pictured.has(id)?'v/'+id:`#${id}@${tr}`)};
const friends=push=>cloud?cloud.groups(push):openFriends(push);
/* the Friends tab: its words on the moving sky, the rest on the page below. Called again with new words, it keeps the sky that is already moving */
function frPage(h,p,inn,side=''){let f=$('#body .frp');if(!f){put(cozy()?'<div class="hm frp"><div class="fhi fl"><h1 tabindex="-1"></h1><p></p><div class="hm-side"></div></div><div class="hm-sheet"><div class="hm-in"></div></div></div>':'<div class="hm frp"><div class="hm-top" data-sky="rise"><div class="hm-bg">'+skyPic('rise')+'</div><div class="hm-in hm-head"><div class="fl"><h1 tabindex="-1"></h1><p></p></div><div class="hm-side"></div></div></div><div class="hm-sheet"><div class="hm-in"></div></div></div>');f=$('#body .frp')}
  f.querySelector('h1').innerHTML=h;f.querySelector('.fl p').innerHTML=p||'&nbsp;';f.querySelector('.hm-side').innerHTML=side;f.querySelector('.hm-sheet .hm-in').innerHTML=inn;f.querySelectorAll('h3').forEach(e=>e.classList.add('hm-h'));
  const top=f.querySelector('.hm-top');if(!top)return;skyOf()===top?fitSky():startSky(top).catch(e=>console.error(e))}
/* after joining, starting or leaving a group: to the Friends tab, wherever you were */
const toFriends=()=>!sheet.hidden&&sheet.dataset.tab==='friends'?friends():openTab('friends');
function openFriends(push=false){const root=!cloud;open(cloud?'Check-ins':'Friends',()=>{
  const f=Object.entries(S.friends).sort((a,b)=>b[1].d.localeCompare(a[1].d)),n=weekDays(),ago=d=>{const k=Math.round((new Date(dayKey()+'T12:00')-new Date(d+'T12:00'))/864e5);return k<=0?'today':k===1?'yesterday':`${k} days ago`};
  const lay=h=>root?frPage('Friends','Read together, by message',h):put(h);lay(`<p>Send your group a check-in. When a friend sends theirs, tap the link or paste it here. Nothing goes through a server.</p>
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
  $('#pc').oninput=e=>{if(!e.target.value.includes('hi='))return;const k=readCheckin(e.target.value);if(k){show();toast(`${k}’s check-in added`)}else toast('That check-in is incomplete. Copy the whole message and paste again.')}},push,root?'friends':'')}

/* ---------- more, settings, credits ---------- */
const ME='<circle cx="12" cy="8.500" r="3.700"/><path d="M5 19.500c.7-3.700 3.300-5.300 7-5.300s6.300 1.600 7 5.300"/>',ICON={profile:'<path d="m12 3.500 2 2.200 3-.3.300 3 2.200 2-1.600 2.500.8 2.900-2.900.8-1.300 2.700-2.500-1.600-2.500 1.600-1.300-2.700-2.900-.8.800-2.900-1.600-2.500 2.200-2 .3-3 3 .3Z"/>',about:ME,about2:ME,account:'<path d="M12 3 5 6v5c0 4.500 2.800 8 7 10 4.200-2 7-5.500 7-10V6Z"/>',saved:'<path d="M6.500 4h11v16L12 15.800 6.500 20Z"/>',likes:'<path d="M12 20S3.500 15.200 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15.200 12 20 12 20Z"/>',plans:'<path d="M5 5h14v15H5ZM5 9.500h14M9 3v4M15 3v4"/>',taste:'<path d="M4 18V9M10 18V5M16 18v-6M22 18H2"/>',widget:'<path d="M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h16v7H4Z"/>',books:'<path d="M5 4h4v16H5ZM9 4h4v16H9ZM14.500 5l3.800-1 3 15-3.800 1Z"/>',settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4"/>',credits:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>',notes:'<path d="m5 19 1-4L16.500 4.500l3 3L9 18Zm9.500-12.500 3 3"/>',context:'<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13.500c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500Zm0 0V20"/>',up:'<path d="M12 19V5m0 0-6 6m6-6 6 6"/>',less:'<circle cx="12" cy="12" r="8.500"/><path d="m6 18 12-12"/>',listen:'<path d="M8 5v14l11-7Z"/>',image:'<path d="M4 5h16v14H4ZM4 16l5-5 4 4 3-3 4 4M15.500 9h.01"/>',copy:'<path d="M8 8h11v12H8ZM5 16V4h11"/>'};
const menu=l=>l.map(([a,b,c])=>`<button class="row ico" data-m="${a}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[a]}</svg><span><b>${b}</b>${c?`<span class="mute">${c}</span>`:''}</span></button>`).join('');
const liked=()=>Object.keys(S.likes).filter(k=>S.likes[k][0]&&valid(k)).sort((a,b)=>S.likes[b][1]-S.likes[a][1]);
function openMore(){open('You',()=>{
  const d=new Date(),wk='SMTWTFS'.split('').map((l,i)=>{const k=dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay()+i,12));return`<li class="${met(k)?'on':''}${i===d.getDay()?' now':''}" aria-label="${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][i]}${met(k)?', finished':''}">${l}</li>`}).join(''),n=streak(),m=Math.floor(secsToday()/60);
  put((`<div class="pool hero" style="--p:${Math.min(100,Math.round(m/S.goal*100))}%"><p class="big">${n}</p><p>${n===1?'day':'days'} in a row</p><ul class="week">${wk}</ul><p>${met(dayKey())?'Today’s reading is done':`${m} of ${S.goal} minutes today`}</p></div>`)+
  menu([...(S.rpg==='off'||neutral()?[]:[['profile','Your profile','Badges, banner and frame']]),['about','About you',S.about.needs.length?S.about.needs.map(k=>NEEDS[k].name).slice(0,2).join(', '):'Make it fit your age and what you’re facing'],['saved','Saved',`${new Set([...liked(),...Object.keys(S.saved),...Object.keys(S.hl).filter(k=>S.hl[k][0]),...Object.keys(S.notes)]).size} verses you liked, saved, highlighted or wrote on`],['plans','Plans and studies',S.plan?esc(planName()):'A few minutes a day, on what you’re facing'],['books','Books and devotionals','']])+'<h3></h3>'+
  menu([...(cloud?[['account','Account',cloud.signedIn()?'':'Back up and read with friends']]:[]),['widget','Home screen widgets',''],['settings','Settings','']]));
  bind('[data-m]',b=>({profile:()=>her.profile(),about:openAbout,account:()=>cloud.account(),books:openBooks,saved:openSaved,plans:()=>openPlans(true),widget:openWidget,settings:()=>openSettings(true)})[b.dataset.m]())},true)}
const label=k=>{const[a,b]=k.split(':');return a==='book'?B[b]?.name:a==='author'?AUTHORS[b]?.[0]:a==='kind'?{verse:'Verses',quote:'Comments',word:'Greek and Hebrew words',plain:'Plain-English explanations',story:'Stories',quiz:'Quizzes',pray:'Short prayers',sermon:'Sermons',need:'What you’re going through'}[b]:a==='len'?({short:'Short',medium:'Medium-length',long:'Longer'}[b]+' verses'):b};
/* one season of life: a few words, a question, a prayer, verses, and where to go deeper */
function openNeed(id){const n=NEEDS[id];open(n.name,async()=>{const here=guard(),[L,W]=await Promise.all([get('sermons.json').catch(()=>[]),get('share.json').then(d=>d.w[id]||[]).catch(()=>[])]);if(!here())return;const sm=L.find(q=>q.id===n.sermon),h=HELP[n.help];
  put(`<p class="lede">${esc(n.word)}</p><button class="btn main" id="nd">${S.st[id]?'Carry on with the study':'Start the five-day study'}</button> <button class="btn" id="nv">Just the verses</button>
  <h3>Think about it</h3><p>${esc(n.ask)}</p><h3>Pray</h3><p class="serif">${esc(n.pray)}</p>
  <h3>Go deeper</h3>${sm?`<button class="row ico" id="ns"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-1a8 8 0 0 1 16 0v1M4 14h2.500v5.500H5a1 1 0 0 1-1-1Zm16 0h-2.500v5.500H19a1 1 0 0 0 1-1Z"/></svg><span><b>${esc(sm.title)}</b><span class="mute">Charles Spurgeon, in the app. ${esc(sm.line)}</span></span></button>`:''}${W.map(([w,t,v])=>linkRow([w,t+'. A video on YouTube','https://www.youtube.com/watch?v='+v])).join('')}${linksOf(n,S.about).map(linkRow).join('')}
  ${h?`<div class="help"><b>${esc(h[0])}</b><p>${esc(h[1])}</p></div>`:''}`);
  bind('#nd',()=>stu.study(id));bind('#nv',()=>theme('need:'+id));bind('#ns',()=>srm.play(n.sermon,0))},true)}
const linkRow=([who,what,url])=>`<a class="row ico x" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/></svg><span><b>${esc(who)}</b><span class="mute">${esc(what)}</span></span></a>`;
/* who you are and what you're facing. Used on this phone to choose what comes first, and nowhere else. */
const aboutChips=(a,all)=>({age:AGES.map(([k,l])=>`<button type="button" data-age="${k}" aria-pressed="${a.age===k}">${l}</button>`).join(''),sex:SEXES.map(([k,l])=>`<button type="button" data-sex="${k}" aria-pressed="${a.sex===k&&(!!k||!!a.set)}">${l}</button>`).join(''),
  needs:(()=>{const o=suggest(a),first=all?o:[...new Set([...a.needs.filter(k=>o.includes(k)),...o.slice(0,9)])];return first.map(k=>`<button type="button" data-need="${k}" aria-pressed="${a.needs.includes(k)}">${esc(NEEDS[k].name)}</button>`).join('')+(first.length<o.length?`<button type="button" class="moren">More</button>`:'')})()});
function bindAbout(el,a,redraw,done){el.querySelectorAll('[data-age]').forEach(b=>b.onclick=()=>{a.age=a.age===b.dataset.age?'':b.dataset.age;if(a.age==='t')a.needs=a.needs.filter(k=>!NEEDS[k].adult);if(a.age==='e'&&S.size===1){S.size=1.14;root.style.setProperty('--size',S.size)}redraw(false);done?.()});
  el.querySelectorAll('[data-sex]').forEach(b=>b.onclick=()=>{a.sex=b.dataset.sex;a.set=true;redraw(false);done?.()});
  el.querySelectorAll('[data-need]').forEach(b=>b.onclick=()=>{const k=b.dataset.need,i=a.needs.indexOf(k);i<0?a.needs.push(k):a.needs.splice(i,1);b.setAttribute('aria-pressed',i<0);done?.()});const m=el.querySelector('.moren');if(m)m.onclick=()=>redraw(true)}
function aboutChanged(){S.about.set=true;deck=null;fyList=null;save()}
function openAbout(){let all=false;open('About you',()=>{const a=S.about,c=aboutChips(a,all),bk=readFor(a);
  put(`<p>This decides what comes first in For You and on Home. It stays on this phone. It isn’t in your account, and friends never see it.</p><h3>Age</h3><div class="chips">${c.age}</div><h3>I’m a</h3><div class="chips">${c.sex}</div><h3>What are you facing?</h3><div class="chips">${c.needs}</div>
  ${a.needs.length?`<h3>For you</h3>${a.needs.map(k=>`<button class="row" data-nd="${k}"><b>${esc(NEEDS[k].name)}</b></button>`).join('')}`:''}${bk.length?`<h3>A good book to start with</h3>${bk.map(linkRow).join('')}`:''}
  ${a.age||a.sex||a.needs.length?'<button class="link" id="ab0">Clear all of this</button>':''}`);
  bindAbout(body,a,x=>{all=x;show()},()=>{const t=body.scrollTop;aboutChanged();show();body.scrollTop=t});bind('[data-nd]',b=>openNeed(b.dataset.nd));bind('#ab0',()=>{S.about={age:'',sex:'',needs:[],set:true};aboutChanged();show()})},true)}
function openTaste(){open('Your For You feed',()=>{S.fy||=rank.fresh();const w=Object.entries(S.fy.w).filter(([k])=>label(k)&&!/^(len|kind:verse)/.test(k)).sort((a,b)=>b[1]-a[1]),up=w.filter(x=>x[1]>.08).slice(0,8),dn=w.filter(x=>x[1]<-.08).slice(-6).reverse(),chip=l=>`<div class="chips">${l.map(([k])=>`<button data-k="${k}">${esc(label(k))}</button>`).join('')}</div>`;
  put(`<p>It learns from what you like, save, share, study, and how long you stay. One card in five is something different on purpose, because a good feed shouldn’t only show you what you already enjoy.</p>
  <h3>Showing more of</h3>${up.length?chip(up):'<p class="mute">Nothing yet. Keep scrolling.</p>'}<h3>Showing less of</h3>${dn.length?chip(dn):'<p class="mute">Nothing yet.</p>'}${w.length?'<p class="mute">Tap one to forget it.</p>':''}
  <h3>Add a topic</h3><div class="chips">${[...new Set([...Object.keys(THEMES),'Faith','Creation','Justice','Salvation','Joy','Courage','Humility','Holy Spirit'])].filter(t=>!(S.fy.w['topic:'+t]>.08)).map(t=>`<button data-add="${t}">${t}</button>`).join('')}</div>
  <p class="mute">This stays on your phone. It isn’t in your account, and friends never see it.</p><button class="link" id="fr">Start over</button>`);
  const redo=()=>{S.fy.at=Date.now();save();if(fyList)fyList.cards.length=Math.min(fyList.cards.length,fyAt+1);if(S.mode==='foryou'&&cur)build(cur.n,true);show()};
  bind('[data-k]',b=>{delete S.fy.w[b.dataset.k];redo()});bind('[data-add]',b=>{S.fy.w['topic:'+b.dataset.add]=.8;redo()});bind('#fr',()=>{if(confirm('Forget everything For You has learned?')){S.fy=rank.fresh();redo()}})},true)}
function openCard(){stop();const x=cur,c=S.mode==='foryou'&&x.card;open(human(x.id),()=>{
  put((c?`<p class="mute">${esc(rank.why(S.fy,c))}</p>`:'')+menu([['context','Read it in its chapter',''],['listen','Listen',''],...(c?[['less','Less like this','']]:[])]));
  bind('[data-m]',b=>({context:()=>{react(x,'context');goTo(x.id,facing(x))},listen:()=>{react(x,'listen');closeSheet();play()},less:()=>{react(x,'less');closeSheet();toast('You’ll see less like this');setTimeout(()=>step(1),350)}})[b.dataset.m]())})}
function openShare(){stop();const x=cur;open('Share',()=>{put(menu([['image','Picture with the link',''],['copy','Words with the link','']]));bind('[data-m]',b=>{react(x,'share');b.dataset.m==='image'?shareImage():shareText(x.card?.kind==='quote'?`“${x.card.q}”\n${AUTHORS[x.card.a][0]}, on ${human(x.id)}\n${linkTo(x.id)}`:`${x.t}\n${human(x.id)} (${x.tr||S.tr.toUpperCase()})\n${linkTo(x.id)}`)})})}
function openTopics(){open('What to scroll',()=>{put(`<div class="gal">${topicCard('For You')}${Object.keys(THEMES).map(t=>topicCard(t)).join('')}${Object.keys(S.saved).length?topicCard('Saved verses'):''}</div>`);
  bind('[data-th]',b=>{const t=b.dataset.th;if(t==='For You'){closeSheet();if(S.mode!=='foryou')openFeed('foryou',fyAt)}else if(t==='Saved verses'){closeSheet();openFeed('saved')}else theme(t)})})}
function openBooks(){open('Books and devotionals',()=>put('<p class="mute">Each one opens on the publisher’s or library’s own website, so you need internet.</p>'+LIBRARY.map(([h,l])=>`<h3>${h}</h3>`+l.map(([t,a,u])=>`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener noreferrer" href="${u}"><b>${t}</b><span class="mute">${a}</span></a>`).join('')).join('')),true)}
function openSaved(){open('Saved',async()=>{const here=guard();const ids=[...new Set([...liked(),...Object.keys(S.notes),...Object.keys(S.saved),...Object.keys(S.hl).filter(k=>S.hl[k][0])])].filter(valid).sort((a,b)=>toGlobal(parse(a))-toGlobal(parse(b)));
  if(!ids.length)return put('<p>Double-tap a verse to keep it. You’ll find it here, with your highlights and notes.</p>');const t=await Promise.all(ids.map(i=>verse(i).catch(()=>'')));if(!here())return;
  put(ids.map((i,k)=>`<div class="kept"><button class="row" data-r="${i}"><b>${esc(human(i))}</b><span class="tx"><span class="${S.hl[i]?.[0]?'hs'+S.hl[i][0]:''}">${esc(t[k])}</span></span>${S.notes[i]?`<span style="display:block;margin-top:.4rem">My note: ${esc(S.notes[i])}</span>`:''}</button><button class="rmv" data-x="${i}" aria-label="Remove ${esc(human(i))}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button></div>`).join(''));bind('.row',b=>goTo(b.dataset.r));
  bind('.rmv',async b=>{if(!b.isConnected)return;const i=b.dataset.x,back=forget(i),again=()=>{back();if(here())show()};fold(b.closest('.kept')).then(()=>{if(here()&&!body.querySelector('.kept'))show()});toast(S.noteAt[i]&&back.note?'Removed, with your note':'Removed',6000,false,again)})},true)}
/* take a verse out of Saved: the save, the like, the highlight and the note. Gives back a way to undo it */
function forget(i){const t=()=>Date.now(),o={s:S.saved[i],l:S.likes[i]?.[0],h:S.hl[i]?.[0],n:S.notes[i]};if(o.s){delete S.saved[i];S.gone[i]=t()}if(o.l)S.likes[i]=[0,t()];if(o.n){delete S.notes[i];S.noteAt[i]=t()}if(o.h)setHl(i,0);save();if(cur?.id===i)focus(cur);
  const back=()=>{if(o.s)S.saved[i]=t()+1;if(o.l)S.likes[i]=[1,t()+1];if(o.n&&!S.notes[i]){S.notes[i]=o.n;S.noteAt[i]=t()+1}if(o.h)setHl(i,o.h);save();if(cur?.id===i)focus(cur)};back.note=!!o.n;return back}
function refresh(){win.forEach(x=>x.el&&pg.stop(x.el));win.forEach(x=>{x.el=null;x.keyed=false;x.fitted=false});const n=cur.n;win=[];build(n);rd.again();ring()}
/* each style has its own css files, switched on and off whole. index.html says in data-for whose they are */
function dressStyle(){const s=styleOf();dressShade();root.dataset.style=s;for(const l of document.querySelectorAll('link[data-for]'))l.media=l.dataset.for.split(' ').includes(s)?'all':'not all';pg.calmly(s==='neutral');cz.tabs(s==='cozy');edge.was='';edge()}
/* another style, at once: everything on the screen is drawn again, and nothing anybody has read, earned or written is touched */
function restyle(){live(null);stopSky();vkey='';vbox.replaceChildren();dressStyle();dressSky();her.nudge();cloud?.shareCard();if(fyList)fyList.looks=null;list&&(list.looks=null);slidePill();if(cur)refresh()}
/* the three styles as real pictures of Home, for Settings and for the first choice */
const styleCards=(on=styleOf())=>STYLES.map(([k,t,d])=>`<button class="vibe" type="button" data-vibe="${k}" aria-pressed="${on===k}"><img src="look/pick-${k}.webp" width="360" height="640" alt=""><b>${t}</b><small>${d}</small></button>`).join('');
const vibes=()=>`<h3 id="vbt">Style</h3><div class="vibes" role="group" aria-labelledby="vbt">${styleCards()}</div><h3 id="sht">Light or dark</h3><div class="duo" role="group" aria-labelledby="sht">${[['phone','As my phone'],['light','Light'],['dark','Dark']].map(([k,t])=>`<button data-shade-is="${k}" aria-pressed="${(['light','dark'].includes(S.shade)?S.shade:'phone')===k}">${t}</button>`).join('')}</div><p class="mute">Every style has the same Bible, studies and progress. Change whenever you like.</p>`;
function openSettings(push){open('Settings',()=>{
  const sel=(k,l,o)=>`<label class="set"><span>${l}</span><select data-k="${k}">${o.map(([v,t])=>`<option value="${v}" ${String(S[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
  put(vibes()+`<h3>Reading</h3><label class="set"><span>Your name</span><input class="field" style="max-width:58%" id="nm" maxlength="30" value="${esc(S.name)}"></label>`+
  sel('goal','Daily goal',[5,10,15,20,30,45,60].map(n=>[n,n+' minutes']))+sel('tr','Bible version',VERS.map(v=>[v[0],v[1]]))+sel('size','Text size',[[.88,'Small'],[1,'Medium'],[1.14,'Large'],[1.3,'Extra large']])+(deco.seasonOf()&&styleOf()==='cozy'?sel('deco','Christmas decorations',[[true,'On'],[false,'Off']]):'')+sel('look','Verse background',[['colour','Colour'],['night','Night']])+sel('motion','Moving backgrounds',[[true,'On'],[false,'Off']])+sel('keys','Comment under the verse',[[true,'Show'],[false,'Hide']])+sel('sound','Background sound',[[true,'On'],[false,'Off']])+sel('music','Sound in For You and devotionals',MUSIC)+sel('noise','Sound in the Bible',NOISE)+(neutral()?'':sel('rpg',styleOf()==='cozy'?'Journey: character, story and chests':'Journey: levels and story',[['on','On'],['off','Off']]))+sel('voice','Listen button',[[true,'Reads aloud'],[false,'Scrolls silently']])+
  '<h3>More</h3>'+menu([['about2','About you','Your age and what you’re facing'],['taste','Your For You feed','See and change what it has learned'],['credits','Where the texts come from','']])+`<h3>Offline</h3><p class="mute">Pages you open are kept automatically. This saves the whole Bible and all commentary, about ${window.SIZE||'119 MB'}. Use wifi.</p><button class="btn main" id="dl">Save everything for offline</button><p id="dlp" role="status"></p>
  <h3>Backup</h3><p class="mute">Your notes and progress live only on this phone. Save a copy now and then.</p><div class="chips"><button id="ex">Save a backup</button><button id="im">Restore a backup</button></div><input type="file" id="fi" accept=".json,application/json" hidden>`);
  bind('[data-vibe]',b=>{S.art=b.dataset.vibe;save();restyle();body.querySelectorAll('[data-vibe]').forEach(e=>e.setAttribute('aria-pressed',e===b))});
  bind('[data-shade-is]',b=>{S.shade=b.dataset.shadeIs;save();reshade();body.querySelectorAll('[data-shade-is]').forEach(e=>e.setAttribute('aria-pressed',e===b))});
  bind('[data-m]',b=>({about2:openAbout,taste:openTaste,credits:openCredits})[b.dataset.m]());$('#nm').onchange=e=>{S.name=e.target.value.trim();save()};
  body.querySelectorAll('select').forEach(s=>s.onchange=async()=>{const v=s.value;if(s.dataset.k==='tr')try{await text(cur.b,v)}catch{s.value=S.tr;return toast('That translation isn’t saved on this phone yet. Connect to the internet once.')}S[s.dataset.k]=v==='true'?true:v==='false'?false:isNaN(v)?v:+v;save();root.style.setProperty('--size',S.size);if(['sound','music','noise'].includes(s.dataset.k))return sound();if(s.dataset.k==='rpg'){cloud?.shareCard();if(v==='on'&&!S.got.hello)S.rpg='';save();return her.nudge()}if(s.dataset.k==='motion'){pg.motion(S.motion);return setLive(S.motion)}if(s.dataset.k==='deco'){dress();if(S.mode!=='order'&&cur)build(cur.n);return}refresh()});
  bind('#dl',download);bind('#ex',()=>mv.saveBackup(S,dayKey()));bind('#im',()=>$('#fi').click());
  $('#fi').onchange=e=>restore(e.target.files[0])},push)}
async function restore(f){if(!f)return;try{const d=JSON.parse(await f.text());if(!isObj(d)||!isObj(d.saved)||!valid(d.pos))throw 0;const own=S.owner;Object.assign(S,clean(d));S.started=true;if(own)S.owner=own;else delete S.owner;mv.keepPrayers(d);save();location.reload()}catch{toast('That file isn’t a Stillwater backup.')}}
const pack=async r=>{if(typeof CompressionStream==='undefined'||!r.body||!/json/.test(r.headers.get('content-type')||''))return r;return new Response(await new Response(r.body.pipeThrough(new CompressionStream('gzip'))).arrayBuffer(),{headers:{'content-type':'application/json','x-pack':'gzip'}})};
let dling=false;
async function download(){if(dling)return;const say=t=>{const e=$('#dlp');if(e)e.innerHTML=t};if(!('caches'in window))return say('Offline saving needs the https:// address of the app.');dling=true;
  try{const c=await caches.open('data-4'),l=await get('files.json'),q=[...l];let n=0,bad=0;navigator.storage?.persist?.();
    await Promise.all(Array.from({length:8},async()=>{while(q.length){const f=q.pop();try{const had=await c.match(f);if(!had||/\.json$/.test(f)&&!had.headers.get('x-pack')){const r=await fetch(f,{headers:{'x-keep':'1'}});if(!r.ok)throw 0;await c.put(f,await pack(r))}}catch{bad++}n++;if(n%20===0||n===l.length)say(`<progress max="${l.length}" value="${n}"></progress> ${Math.round(n/l.length*100)}%`)}}));
    say(bad?`${bad} files didn’t save. Check your connection and free space, then tap again to finish.`:'Everything is saved. The app now works without internet.')}catch{say('Couldn’t start. Check your connection and try again.')}dling=false}
function openCredits(){open('Where the texts come from',()=>put(`<p>Almost everything in this app is public domain or openly licensed. The exceptions are short excerpts from today’s teachers, used the way their owners allow. Nothing here is sold.</p>
<h3>Today’s teachers</h3><p>Excerpts from Ligonier Ministries’ devotionals are under 250 words each, unaltered, and used under their <a class="link" href="https://www.ligonier.org/copyright-policy" target="_blank" rel="noopener">copyright policy</a>. John Piper’s are from ebooks that Desiring God lets anyone share free and unaltered. Each one names its source. Videos aren’t copied. They open on the teachers’ own YouTube channels.</p>
<h3>Share your faith</h3><p>What Cliffe and Stuart Knechtle say is summarised from their Give Me An Answer videos, in our words and with AI help. It isn’t quoted, and they haven’t checked it. The arguments for and against are quoted from public domain books at <a class="link" href="https://www.gutenberg.org" target="_blank" rel="noopener">Project Gutenberg</a>. The steps, the practice conversations and the “Where to press it” notes were written for this app.</p>
<h3>Bible</h3><p>Berean Standard Bible, public domain. King James Version (Crown rights apply to printing in the United Kingdom), World English Bible, American Standard Version, Young’s Literal Translation and the Spanish Reina-Valera 1909, all public domain.</p><p>Versión Biblia Libre, copyright © 2025 Jonathan Gallagher, from <a class="link" href="http://www.freebibleversion.org" target="_blank" rel="noopener noreferrer">freebibleversion.org</a>, shared under the <a class="link" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0 licence</a>. The words are unchanged. Its footnotes and headings are left out here; the author hasn’t endorsed this app.</p>
<h3>Sermons</h3><p>Charles Spurgeon, public domain. Digital edition by lyteword (CC0). The summaries and questions were written for this app with AI help, and so were the short “What it means” notes, the questions and the prayers in the daily devotional.</p>
<h3>Music and sounds</h3><p>The hymns are public domain scores from the Open Hymnal Project, played with the Fluid piano sounds (MIT licence). The other music, the stream, the rain and the white noise were made for this app.</p>
<h3>Photographs</h3><p>The photographs in the Neutral look are by Colin Maynard, Tim Marshall, Atle Mo, Anthony Delanoix, Pär Pärsson, Dapo Oni, Jonas Nilsson Lee, Jenna Beekhuis, Joshua Sortino, Stephy Miehle, Greg Rakozy and Nathan Anderson. All are free of rights (CC0), from <a class="link" href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>. Their colours were softened for this app.</p>
<h3>Commentary</h3><p>Spurgeon, Henry, Calvin, Meyer, Wesley, and Jamieson, Fausset & Brown are all public domain. Digital editions by lyteword (CC0), The Pillar Commentary Data (MIT) and the CrossWire Bible Society.</p>
<h3>Greek and Hebrew</h3><p>Tagged texts and lexicons from <a class="link" href="https://www.stepbible.org" target="_blank" rel="noopener">STEPBible.org</a>, based on work at Tyndale House, Cambridge, licensed CC BY 4.0. <a class="link" href="https://STEPBible.github.io/STEPBible-Data" target="_blank" rel="noopener">Source data</a>. Changed for this app: accents and separators removed, glosses joined, grammar codes put into plain English, verses renumbered to match the King James. Definitions are mostly from Strong’s dictionaries (1890), public domain.</p>
<h3>Related verses</h3><p>From <a class="link" href="https://www.openbible.info/labs/cross-references/" target="_blank" rel="noopener">OpenBible.info</a>, CC BY 4.0. Shortened to the top 12.</p>
<h3>Typefaces</h3><p>Alegreya, Alegreya Sans, Noto Serif Hebrew and Mona Sans, SIL Open Font License.</p>
<h3>Please note</h3><p>The older authors wrote in the language and views of their time, and they sometimes disagree with one another.</p>`),true)}

/* ---------- controls ---------- */
$('#where').onclick=()=>S.mode==='order'?openWhere():openTopics();
$('#bar').onclick=e=>{const b=e.target.closest('button');if(!b||!cur)return;({like:()=>{const r=b.getBoundingClientRect();toggleLike(r.left+r.width/2,r.top+10)},study:()=>{react(cur,'study');openStudy('notes')},save:()=>toggleSave(),share:openShare,play:()=>playing?stop():play(),card:openCard})[b.dataset.act]()};
addEventListener('keydown',e=>{if(rd.on()&&e.key!=='/')return;if(!sheet.hidden||!$('#welcome').hidden||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const onBtn=e.target.tagName==='BUTTON';
  if(['ArrowDown','j','PageDown'].includes(e.key)||(e.key===' '&&!onBtn)){e.preventDefault();step(1)}else if(['ArrowUp','k','PageUp'].includes(e.key)){e.preventDefault();step(-1)}else if(e.key==='s')toggleSave();else if(e.key==='/'){e.preventDefault();openSearch()}else if(e.key==='Enter'&&!onBtn)openStudy('notes')});

/* ---------- start ---------- */
function hash(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}if(!h)return;history.replaceState(null,'',location.pathname);if(h.startsWith('hi=')){const n=readCheckin(h);return n?{friend:n}:null}if(h==='character')return null;if(/^join=[A-Za-z0-9]{6,20}$/.test(h))return{join:h.slice(5)};if(['today','search','friends'].includes(h))return{go:h};const[r,tr]=h.split('@');return valid(r)?{ref:r,...(VERS.some(v=>v[0]===tr)&&{tr})}:null}
/* three short screens: you, what you're facing, and how long. Every one of them can be skipped. */
/* which of the three, asked once: at the first opening, and once after the update that brought them. Passing over it is an answer too */
function pickStyle(then){const w=$('#welcome');w.hidden=false;w.innerHTML=`<div class="pk"><h1 tabindex="-1">Which look do you like?</h1><p>The Bible, your plans and everything you’ve saved are the same in all three. Change it whenever you like in Settings.</p><div class="vibes">${styleCards('')}</div><button class="link" type="button" data-vibe="saga">Skip for now</button></div>`;edge();
  w.querySelectorAll('[data-vibe]').forEach(b=>b.onclick=()=>{S.art=b.dataset.vibe;save();w.hidden=true;w.replaceChildren();restyle();then()})}
function welcome(then){const w=$('#welcome'),a=S.about;w.hidden=false;w.innerHTML=cozy()?'<canvas aria-hidden="true"></canvas><div class="cz-w"><h1 tabindex="-1">Stillwater</h1><form></form></div>':'<div class="hm"><div class="hm-top"><div class="hm-bg">'+skyPic('sky')+'</div><div class="hm-in hm-head"><h1 tabindex="-1">Stillwater</h1><div class="hm-side"></div></div></div><div class="hm-sheet"><form class="hm-in"></form></div></div>';if(cozy())cz.show(w.firstChild,innerWidth,innerHeight,'welcome','dawn');else startSky(w.querySelector('.hm-top')).catch(e=>console.error(e));edge();const f=w.querySelector('form'),h1=w.querySelector('h1');f.onsubmit=e=>e.preventDefault();let step=0,all=false;
  const go=p=>{S.started=true;S.fy||=rank.fresh();if(a.age||a.sex||a.needs.length)a.set=true;for(const k of a.needs)for(const t of NEEDS[k].topics)S.fy.w['topic:'+t]=Math.max(.45,S.fy.w['topic:'+t]||0);deck=null;const fy=p==='home';if(!fy)S.pos=p;save();w.hidden=true;stopSky();w.replaceChildren();edge();navigator.storage?.persist?.();then(fy?'home':'order');if(!fy&&sheet.hidden)toast(rd.whole()?'Scroll to read, tap a verse to colour or study it':'Swipe up for more, left to study',3500,true)};
  (function draw(turn=true){const c=aboutChips(a,all),y=w.scrollTop,dots=`<div class="steps" role="img" aria-label="Step ${step+1} of 3">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>`;
    h1.textContent=['Stillwater','What are you facing?','How long each day?'][step];f.innerHTML=[()=>`<p>Scripture worth stopping for. Tell it a little about you, and it’ll bring you what fits.</p><fieldset><label for="wn">Your first name (optional)</label><input class="field" id="wn" maxlength="30" autocomplete="given-name" value="${esc(S.name)}"></fieldset><fieldset><legend>Age</legend><div class="chips">${c.age}</div></fieldset><fieldset><legend>I’m a</legend><div class="chips">${c.sex}</div></fieldset>${dots}<button class="btn main" type="button" data-n>Next</button><button class="link" type="button" data-p="JHN.1.1">Skip, and read the Gospel of John</button><button class="link" type="button" data-f>Restore a backup</button><input type="file" accept=".json,application/json" hidden>`,
      ()=>`<p>Choose as many as you like, or none. This stays on your phone.</p><fieldset><legend class="vh">What you’re facing</legend><div class="chips">${c.needs}</div></fieldset>${dots}<button class="btn main" type="button" data-n>Next</button><button class="link" type="button" data-b>Back</button>`,
      ()=>`<p>Start small. You can change it whenever you like.</p><fieldset><legend class="vh">Minutes a day</legend><div class="chips big">${[5,10,15,30].map(n=>`<button type="button" data-g="${n}" aria-pressed="${n===S.goal}">${n} minutes</button>`).join('')}</div></fieldset>${dots}<button class="btn main" type="button" data-p="home">Begin</button><button class="link" type="button" data-b>Back</button>`][step]();
    if(turn){w.scrollTop=0;f.classList.remove('in');void f.offsetWidth;f.classList.add('in');if(step)h1.focus({preventScroll:true})}else w.scrollTop=y;
    const nm=$('#wn');if(nm){nm.oninput=()=>S.name=nm.value.trim();const fi=f.querySelector('[type=file]');f.querySelector('[data-f]').onclick=()=>fi.click();fi.onchange=()=>restore(fi.files[0])}
    bindAbout(f,a,x=>{all=x;draw(false)});f.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S.goal=+b.dataset.g;draw(false)});
    f.querySelector('[data-n]')&&(f.querySelector('[data-n]').onclick=()=>{step++;all=false;draw()});f.querySelector('[data-b]')&&(f.querySelector('[data-b]').onclick=()=>{step--;draw()});f.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>go(b.dataset.p))})()}
/* a shared verse opens in the version it was shared in, with one tap back to the reader's own */
async function arriveAt({ref,tr}){const mine=S.tr;if(tr&&tr!==mine)try{await text(ref.slice(0,3),tr);S.tr=tr;save();if(cur)refresh()}catch{tr=''}
  openFeed('order',ref);if(tr&&tr!==mine)toast(`Shared in ${VERS.find(v=>v[0]===tr)[1]}`,8000,false,Object.assign(()=>{S.tr=mine;save();refresh();openFeed('order',ref)},{label:'Use mine'}))}
function begin(h,mode){startCloud();list=null;const start=!h&&mode!=='order';if(mode==='home')mode='foryou';if(h?.ref)arriveAt(h);else openFeed(mode||S.mode,(mode||S.mode)==='foryou'?fyAt:(mode||S.mode)!=='order'?S.tpos:undefined);if(h?.friend){cloud?openFriends():openTab('friends');toast(`${h.friend}’s check-in added`)}if(h?.go==='today')daily().then(d=>goTo(d[0]));if(h?.go==='search')openSearch();if(h?.go==='friends')openTab('friends');if(h?.join){if(cloud)cloud.join(h.join);else toast('Groups aren’t set up in this app yet.')};if(start)openTab('home')}
let sermonParts={};get('sermons.json').then(L=>{sermonParts=Object.fromEntries(L.map(s=>[s.id,s.parts.length]))}).catch(()=>{});
const her=heroes({style:styleOf,skyPic,pic:(id,mood,place)=>cz.pic(id,mood,place),sky:()=>startSky($('.hm-top')).catch(e=>console.error(e)),lamp:()=>lampOf(streak()),you:()=>openMore(),plans:()=>openPlans(true),plan:()=>S.plan?'Your plan':'',S,save,open,show,put,bind,esc,goTo:r=>goTo(r),guard,toast,calm,human,fail,day:()=>dayKey(),pop:()=>stack.pop(),page:()=>{stack.length=1;show()},text:b=>text(b),thumb:(c,id,m,p)=>thumb(c,id,m,p),wide:(c,id,m,p)=>{const w=c.clientWidth||340;paintScene(c,w,Math.round(w*1.25),id,m,T3(),2.4,p);c.classList.add('on')},chaptersOf:Object.fromEntries(BOOKS.map(b=>[b[0],B[b[0]].ch.length])),parts:()=>sermonParts,
  paint(c,id,mood,place){paintScene(c,c.clientWidth,c.clientHeight,id,mood,T3(),undefined,place);c.classList.add('on');live(c)},still:c=>cur===c&&S.mode==='order'&&sheet.hidden&&!playing,shared:()=>cloud?.shareCard()});
const stu=studies({readOne,fail,AUTHORS,S,save,open,show,put,bind,toast,esc,get,text,B,guard,dayKey,goTo,$,linkRow,pop:()=>stack.pop(),finishDay(last,g){const k=dayKey();if(!S.done[k]){S.done[k]=1;ring()}her.earn('p:'+k);if(last)her.earn(g?'a:group':'a:whole')}}); // the game only hears that a day was done, never which study
const ypx={readOn,S,save,open,show,put,bind,esc,get,goTo:r=>goTo(r),guard,toast,fail,B,dayKey,who:whoSee,wireWho,stop:()=>stopPlan(true),earn:k=>her.earn(k),top:()=>{body.scrollTop=0},body,pg,night:()=>root.dataset.shade==='dark'},yp=yearPlan(ypx);if(yp.on())yp.load().catch(()=>{});
const shr=sharing({earn:k=>her.earn(k),S,save,open,put,bind,esc,get,goTo:r=>goTo(r),guard,stu,linkRow,$,pop:()=>stack.pop()});
function startCloud(){if(cloud||!enabled)return;let first=true;
  cloud=social({frPage,toFriends,her,S,stu,save,open,show,put,bind,toast,esc,human,valid,dayKey,secsToday,weekDays,days,goTo,shareText,home,$,planCard,planTitle,planReady:()=>yp.on()?yp.load():0,checkins:openFriends,close:closeSheet,pop:()=>stack.pop(),guard,clean,current:()=>rd.on()?S.pos:cur?.id||S.pos,
    wipe(){fyList=null;fyAt=0;deck=null;try{localStorage.removeItem('stillwater-prayers');localStorage.removeItem('stillwater-counted')}catch{}counted=null;Object.assign(S,{vir:{},due:{},got:{},loot:{},av:cleanAv({}),rpg:'',lvl:0,st:{},prac:{},about:{age:'',sex:'',needs:[]},likes:{},fy:rank.fresh(),name:'',saved:{},gone:{},notes:{},noteAt:{},hl:{},plan:null,read:{},days:{},day:{},done:{},friends:{},pact:'',at:0});delete S.owner;save(false);ring()},
    refresh(old){root.style.setProperty('--size',S.size);dressStyle();ring();if(old.art!==S.art)restyle();const moved=first&&(old.pos!==S.pos||old.mode!==S.mode||old.theme!==S.theme);first=false;
      if(moved&&S.mode!=='foryou'&&sheet.hidden&&!playing)openFeed(S.mode,S.mode==='order'?undefined:S.tpos);else if(['tr','size','look','keys'].some(k=>old[k]!==S[k])&&cur)refresh()}})}
root.style.setProperty('--size',S.size);H=feed.clientHeight||innerHeight;dressStyle();dressSky();her.nudge();
/* someone new at the old address goes straight to the new one, invitation and all */
const toNew=mv.OLD&&!S.started&&navigator.onLine&&!globalThis.STILLWATER_TEST;if(toNew)location.replace(mv.NEW+location.hash);
const h0=toNew?null:hash();if(!toNew){const go=()=>S.started?begin(h0):welcome(m=>begin(h0,m));S.art?go():pickStyle(go)}
arrive(dayKey(),()=>!$('#welcome').hidden||(sheet.hidden?!!cur?.painted||!!cur&&!cur.mood:!!(body.firstChild&&(!$('#today')||$('#tr')?.textContent))),edge);
addEventListener('hashchange',()=>{const h=hash();if(h&&S.started){closeSheet();begin(h)}});
if('serviceWorker'in navigator){const had=navigator.serviceWorker.controller,t0=Date.now();let ready=false,asked=t0,left=0;navigator.serviceWorker.register('sw.js').catch(()=>{});
  // a new version is ready: use it straight away if nobody has started reading yet, otherwise when they come back
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;if(!h0&&Date.now()-t0<12000&&!used&&$('#welcome').hidden)location.reload();else ready=true});
  // a phone wakes the app where it was left and never starts it again, so look for a new version on coming back. It only changes over on Home or For You, never while someone reads or writes
  document.addEventListener('visibilitychange',()=>{const now=Date.now();if(document.hidden){left=now;return}if(ready){if(now-left>5000&&$('#welcome').hidden&&(sheet.hidden||stack.length<2)&&/^(home|foryou)$/.test(tabOf())&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))location.reload();return}
    if(now-asked>3e5){asked=now;navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{})}})}
