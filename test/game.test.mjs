import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from '../app/hero/game.js';import {ITEMS} from '../app/hero/items.js';import {pack,merge} from '../app/sync.js';import {NEEDS} from '../app/needs.js';
const fresh=(o={})=>({got:{},loot:{},done:{},day:{},ser:{},prac:{},av:G.cleanAv({}),...o}),seq=(...a)=>()=>a.length>1?a.shift():a[0];
const day=i=>new Date(Date.UTC(2026,0,1+i,12)).toISOString().slice(0,10);
test('the first sitting reaches level 2, and points never count twice across two phones',()=>{
  const a=fresh({got:{hello:1,['d:'+day(0)]:1}});assert.equal(G.xp(a),45);assert.equal(G.level(a),2);assert.equal(G.level(fresh()),1);
  const m=merge(pack({...a,name:'x'}),pack({...a,name:'y'}));assert.equal(G.xp(m),45);for(let L=1;L<60;L++)assert.equal(G.levelAt(G.need(L)),L)});
test('nothing earned can name what someone is facing, and practice conversations stay on the phone',()=>{
  for(const id of Object.keys(NEEDS))for(const p of['p:','s:','a:','t:','m:','need:','study:'])if(p!=='m:'&&p!=='t:')assert(!G.KEY.test(p+id),p+id);
  const s=JSON.stringify(pack({got:{'k:0':1,hello:1},loot:{},av:G.cleanAv({})}));assert(!s.includes('k:0'));assert(s.includes('hello'))});
test('each kind of chest is earned once, by the thing it says',()=>{
  const S=fresh({done:{[day(10)]:1,[day(11)]:1}});assert.deepEqual(G.chests(S),['d:'+day(10),'d:'+day(11)]);S.loot.lamb='d:'+day(10);assert.deepEqual(G.chests(S),['d:'+day(11)]);
  assert.deepEqual(G.chests(fresh({done:{'2026-12-22':1}})),['n:2026-12-22','d:2026-12-22']);assert.deepEqual(G.chests(fresh({done:{'2027-01-07':1}})),['d:2027-01-07']);
  const L=fresh();for(let i=0;i<14;i++)L.got['d:'+day(i)]=1;assert.equal(G.level(L),5);const q=G.chests(L);assert(q.includes('l:4')&&q.includes('r:l5')&&!q.includes('l:5'));
  assert(G.chests(fresh({read:{JHN:Object.fromEntries(Array.from({length:21},(_,i)=>[i+1,1]))}}),{JHN:21}).includes('r:bJHN'));
  for(const k of['d:x','n:x','w:x','l:3','r:whole'])assert(G.CHESTS[G.kindOf(k)])});
test('three missions a week, finished by doing them that week, give one silver chest',()=>{
  const m=G.monday(G.dayNo('2026-12-22'));assert.equal(new Date(m*864e5+432e5).getUTCDay(),1);for(let w=0;w<60;w++)for(const x of G.missions(fresh(),m+w*7))assert(x.text&&x.of>0&&!x.done);
  for(let w=0;w<30;w++){const S=fresh(),at=m+w*7;for(let i=0;i<7;i++){const k=new Date((at+i)*864e5+432e5).toISOString().slice(0,10);S.done[k]=1;for(const p of'dpc')S.got[p+':'+k]=1}for(const[k,n]of[['q:JHN.1.1',at],['q:JHN.1.2',at+1],['m:prodigal.1',at],['y:hagar',at],['t:axe',at]])S.got[k]=n;
    assert(G.missions(S,at).every(x=>x.done));assert(G.missions(S,at+7).every(x=>!x.have));assert.equal(G.chests(S).filter(k=>k[0]==='w').length,1)}});
test('draws match the odds shown, never repeat, and keep their promises',()=>{
  const many=Array.from({length:5},(_,t)=>Array.from({length:50},(_,i)=>[{id:`x${t}${i}`,src:'chest',slot:'head',tier:G.TIERS[t]},{id:`c${t}${i}`,src:'chest',slot:'head',tier:G.TIERS[t],season:'christmas'}])).flat(2);
  let r=7;const rnd=()=>(r=r*48271%2147483647)/2147483647;
  for(const kind in G.CHESTS){const n={},S=fresh({loot:{lamb:'l:3'}});for(let i=0;i<20000;i++){const x=G.draw(S,many,kind,rnd);n[x.tier]=(n[x.tier]||0)+1;assert.equal(!!x.season,kind==='christmas')}
    G.TIERS.forEach((t,i)=>assert(Math.abs((n[t]||0)/200-G.CHESTS[kind].odds[i])<1.5,kind+t));assert.equal(G.CHESTS[kind].odds.reduce((a,b)=>a+b),100)}
  assert.notEqual(G.draw(fresh(),many,'traveller',()=>0).tier,'common');
  const P=fresh(),seen=new Set(),all=many.filter(m=>!m.season);for(let i=0;i<250;i++){const it=G.draw(P,many,'traveller',rnd);assert(!seen.has(it.id));seen.add(it.id);if((i+1)%10===0)assert(G.TIERS.indexOf(it.tier)>1||!all.some(m=>G.TIERS.indexOf(m.tier)>1&&!seen.has(m.id)));P.loot[it.id]='d:'+day(i)}assert.equal(G.draw(P,many,'traveller',rnd),null)});
test('the whole armour is a gift on the first day',()=>{const S=fresh({got:{hello:1}}),o=G.owned(S,ITEMS).map(i=>i.id);for(const k of['helmet','breastplate','belt','boots','shield','sword'])assert(o.includes(k),k);assert(!o.includes('crown'))});
test('every item is complete, and every verse it names exists and says something',()=>{const ids=new Set();for(const i of ITEMS){assert(!ids.has(i.id));ids.add(i.id);assert(G.SLOTS.includes(i.slot)&&G.TIERS.includes(i.tier)&&i.line&&i.name,i.id);if(i.ref){const[b,c,v]=i.ref.split('.');assert(JSON.parse(readFileSync(new URL(`../app/data/bible/bsb/${b}.json`,import.meta.url)))[c-1]?.[v-1],i.id)}}
  for(const[id,ref]of G.RIDDLES){assert.equal(ITEMS.find(i=>i.id===id)?.src,'riddle',id);assert.equal(G.hiddenAt(fresh(),ref),id);assert.equal(G.hiddenAt(fresh({got:{['t:'+id]:1}}),ref),'')}
  const used=new Set(Object.values(NEEDS).flatMap(n=>JSON.stringify(n).match(/[1-3A-Z]{3}\.\d+\.\d+/g)||[]));for(const r of G.RIDDLES)assert(!used.has(r[1]),r[1])});
test('a friend’s card shows only what our lists know, and says nothing about how it was earned',()=>{
  const S=fresh({got:{hello:1,['d:'+day(0)]:1},loot:{crown:'d:'+day(0)},done:{[day(0)]:1}});S.av.wear={head:'crown',body:'breastplate',hand:'lion'};S.av.look={skin:'amber'};
  const c=G.card(S,ITEMS),t=JSON.stringify(c);assert(t.length<1000);assert(!/2026|xp|str|d:/.test(t));assert.deepEqual(c.w,{head:'crown',body:'breastplate'});
  const bad=G.readCard({v:1,l:1e9,t:'<img>',g:'__proto__',b:'x',k:{skin:'<script>'},w:{head:'"><b>',body:'crown'},i:['nope',{},'crown']},ITEMS);assert.deepEqual([bad.level,bad.title,bad.tag,bad.banner,bad.look,bad.wear,bad.items.length],[1,'Gleaner','','mist',{},{},1].map((x,i)=>i?x:bad.level));assert.equal(G.readCard('x',ITEMS),null)});
test('two phones keep both prizes and the newest outfit; people already here keep what they did',()=>{
  const a={...fresh(),at:1,loot:{lamb:'d:'+day(1)},av:{...G.cleanAv({}),at:5,wear:{head:'hood'}}},b={...fresh(),at:9,loot:{sling:'d:'+day(1),lamb:'d:'+day(0)},av:{...G.cleanAv({}),at:3,wear:{head:'crown'}}},m=merge(a,b);
  assert.deepEqual(m.loot,{lamb:'d:'+day(0),sling:'d:'+day(1)});assert.equal(m.av.wear.head,'hood');
  const S=fresh({day:{[day(0)]:1},ser:{prodigal:{d:{0:1}}},prac:{2:1},plan:{done:{GEN1:day(2)}}});G.backfill(S);assert.equal(G.xp(S),30+15+20+20);assert.equal(G.returns(fresh({done:{[day(0)]:1,[day(1)]:1,[day(5)]:1}})),1)});
