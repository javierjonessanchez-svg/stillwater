// The Navigators plan: the readings themselves, and what counts as today, missed and free.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {where,look,mark,finished,janFirst} from '../app/yearplan.js';
const J=f=>JSON.parse(fs.readFileSync(new URL('../app/data/'+f,import.meta.url),'utf8')),Y=J('navigators.json'),BK=Object.fromEntries(J('books.json').map(b=>[b[0],b[2]]));
test('300 days of four readings, and every verse of the Bible once',()=>{assert.equal(Y.length,300);const n=new Map;
  for(const d of Y){assert.equal(d.length,4);for(const[b,c,v,c2,v2]of d)for(let k=c;k<=c2;k++)for(let i=k===c?v:1;i<=(k===c2?v2:BK[b][k-1]);i++){assert(i<=BK[b][k-1],`${b} ${k}:${i}`);const q=`${b}.${k}.${i}`;n.set(q,(n.get(q)||0)+1)}}
  assert.equal(n.size,Object.values(BK).flat().reduce((a,b)=>a+b));assert([...n.values()].every(x=>x===1))});
test('spot checks against the printed page',()=>{assert.deepEqual(Y[0],[['MAT',1,1,1,17],['ACT',1,1,1,11],['PSA',1,1,1,6],['GEN',1,1,2,25]]);assert.deepEqual(Y[7*25+5].slice(0,2),[['LUK',14,25,14,35],['1TI',4,1,4,16]]);assert.deepEqual(Y[299],[['JHN',21,15,21,25],['REV',22,1,22,21],['JOB',42,1,42,17],['MAL',1,1,4,6]])});
test('days run to 25, then the month is free',()=>{const w=d=>where('2027-01-01',d);
  assert.deepEqual(w('2027-01-01'),{m:0,d:1,free:6,wait:0,over:false});assert.equal(w('2027-01-25').d,25);assert.deepEqual([w('2027-01-26').d,w('2027-01-26').free],[26,6]);assert.equal(w('2027-01-31').free,1);
  assert.deepEqual([w('2027-02-01').m,w('2027-02-01').d,w('2027-02-01').free],[1,1,3]);assert.equal(w('2026-12-29').wait,3);assert.equal(w('2027-12-31').over,false);assert.equal(w('2028-01-01').over,true)});
test('a start late in the month still gives every month 25 days',()=>{for(const s of['2027-01-31','2027-03-14','2028-02-29','2027-08-30']){const seen=new Set;for(let i=0;i<367;i++){const w=where(s,new Date(Date.parse(s)+i*864e5).toISOString().slice(0,10));if(!w.over&&w.d<=25)seen.add(w.m*25+w.d)}assert.equal(seen.size,300,s)}});
const P=(o={})=>({id:'nav',start:'2027-01-01',cols:[0,1,2,3],done:{},...o});
test('missed days are counted, oldest first, and today is not one of them',()=>{const p=P();for(let c=0;c<4;c++)p.done['0.'+c]='x';p.done['1.0']='x';const l=look(p,'2027-01-04');assert.equal(l.today,3);assert.deepEqual(l.missed,[1,2]);assert.equal(l.next,1);assert.equal(l.read,5);assert.equal(l.all,1200)});
test('free days have no reading of their own',()=>{const l=look(P(),'2027-01-28');assert.equal(l.today,null);assert.equal(l.missed.length,25)});
test('before the start nothing is missed',()=>{const l=look(P(),'2026-12-29');assert.equal(l.today,0);assert.deepEqual(l.missed,[])});
test('with fewer columns a day is done when those are',()=>{const p=P({cols:[0,2]});p.done={'0.0':'x','0.2':'x'};assert(finished(p,0));assert.equal(look(p,'2027-01-02').all,600);assert.deepEqual(look(p,'2027-01-02').missed,[])});
test('the last verse ticks a reading, any other verse does not, and only in chosen columns',()=>{const p=P();assert.deepEqual(mark(Y,p,{b:'MAT',c:1,v:16},'d'),null);assert.deepEqual(mark(Y,p,{b:'MAT',c:1,v:17},'d'),[0,0]);assert.equal(p.done['0.0'],'d');assert.equal(mark(Y,p,{b:'MAT',c:1,v:17},'e'),null);assert.equal(mark(Y,P({cols:[1]}),{b:'MAT',c:1,v:17},'d'),null)});
test('every reading can be finished in every version, even where one leaves out its last verse',()=>{const dir=new URL('../app/data/bible/',import.meta.url),bad=[];for(const tr of fs.readdirSync(dir))for(const d of Y)for(const[b,,,c,v]of d){const f=new URL(`${tr}/${b}.json`,dir);if(!fs.existsSync(f))continue;const t=JSON.parse(fs.readFileSync(f,'utf8'));const end=t[c-1]?.[v-1]?v:v-1;assert(t[c-1][end-1]);if(!mark(Y,P(),{b,c,v:end},'d'))bad.push(`${tr} ${b} ${c}:${v}`)}assert.deepEqual([...new Set(bad)],[])});
test('the first of January on offer',()=>{assert.equal(janFirst('2026-12-29'),'2027-01-01');assert.equal(janFirst('2027-01-09'),'2027-01-01');assert.equal(janFirst('2027-06-09'),'2028-01-01')});

test('the strip of days: 300 reading days in order, one tile for every date, the rest of each month free',async()=>{const{calendar}=await import('../app/yearplan.js');for(const s of['2027-01-01','2027-01-31','2028-02-29','2027-08-30']){const c=calendar(s);assert.deepEqual(c.filter(d=>d.i!==null).map(d=>d.i),[...Array(300).keys()]);assert(c.length===365||c.length===366);
  for(let k=1;k<c.length;k++)assert.equal(Date.parse(c[k].date)-Date.parse(c[k-1].date),864e5);for(const d of c){const w=where(s,d.date);assert.equal(w.m,d.m);assert.equal(w.d<=25?w.m*25+w.d-1:null,d.i)}}});

test('a plan in 60 days takes 60 days: every chapter once, in order, and no empty day',async()=>{const{share}=await import('../app/yearplan.js');for(const[n,d]of[[181,60],[21,7],[89,30],[121,40],[260,90],[1189,365]]){let at=0;for(let k=0;k<d;k++){const[a,b]=share(n,d,k);assert.equal(a,at);assert(b>a);at=b}assert.equal(at,n)}});
