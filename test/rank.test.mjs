import test from 'node:test';import assert from 'node:assert';import fs from 'fs';import * as r from '../app/rank.js';
const all=r.cards(JSON.parse(fs.readFileSync(new URL('../app/data/pool.json',import.meta.url))));
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
function run(react,n=200,seed=9){const m=r.fresh(),rec=[],R=rng(seed);for(let i=0;i<n;i++){const c=r.next(m,all,rec,20000,R);rec.push(c);r.saw(m,c,20000);r.learn(m,c,react(c),.2)}return{m,rec}}
const share=(l,f)=>l.filter(f).length/l.length,peace=c=>c.topics.includes('Peace');
test('learns a topic from reactions',()=>{let a=0,b=0;for(let s=1;s<6;s++){a+=share(run(c=>peace(c)?1:-.35,200,s*77).rec.slice(60),peace);b+=share(run(()=>.1,200,s*77).rec.slice(60),peace)}console.log('Peace: learned',(a/5).toFixed(2),'neutral',(b/5).toFixed(2));assert(a>b*2.5)});
test('stops showing a kind of card you skip',()=>{const q=c=>c.kind==='quote',x=run(c=>q(c)?-.35:.25,250).rec.slice(80),y=run(()=>.1,250).rec.slice(80);console.log('comments: skipped',share(x,q).toFixed(2),'neutral',share(y,q).toFixed(2));assert(share(x,q)<share(y,q)*.7)});
test('never repeats a verse and stays varied, whatever you like',()=>{const{rec}=run(c=>c.ref.startsWith('PSA')?1:-1,150);assert.equal(new Set(rec.map(c=>c.key)).size,150);const books=new Set(rec.slice(60).map(c=>c.ref.slice(0,3)));console.log('books in 90 cards for a Psalms-only reader:',books.size,'Psalms share',share(rec.slice(60),c=>c.ref.startsWith('PSA')).toFixed(2));assert(books.size>8);for(let i=0;i<147;i++)assert(new Set(rec.slice(i,i+4).map(c=>c.ref.slice(0,3))).size>1)});
test('weights stay sane after years of use',()=>{const{m}=run(()=>1,1700);assert(Object.values(m.w).every(v=>Number.isFinite(v)&&Math.abs(v)<=2));assert(Object.keys(m.seen).length<=1500);assert(JSON.stringify(m).length<60000)});
test('is quick',()=>{const t=performance.now();run(()=>.1,60);const ms=(performance.now()-t)/60;console.log('ms per pick',ms.toFixed(1));assert(ms<25)});
