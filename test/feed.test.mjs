import test from 'node:test';import assert from 'node:assert';import fs from 'fs';import * as r from '../app/rank.js';
const j=f=>JSON.parse(fs.readFileSync(new URL('../app/data/'+f,import.meta.url))),pool=j('pool.json');
const all=r.cards(pool,{feed:j('feed.json'),meaning:j('meaning.json'),sermons:j('sermons.json').map(s=>({...s,t:'x'}))});
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
function sit(react,n=60,seed=5,m=r.fresh()){const mood=r.newMood(),rec=[],R=rng(seed);for(let i=0;i<n;i++){const c=r.next(m,all,rec,20000,R,mood);rec.push(c);r.saw(m,c,20000);const v=react(c,i);r.learn(m,c,v,.12);r.feel(mood,c,v)}return rec}
const count=(l,k)=>l.filter(c=>c.kind===k).length;
test('the feed mixes kinds and keeps a rhythm',()=>{const t={};for(let s=1;s<9;s++){const rec=sit(()=>.1,60,s*31);assert.equal(rec[0].kind,'verse');assert(['story','quiz'].includes(rec[1].kind));
  for(let i=3;i<60;i++)assert(rec.slice(i-3,i+1).some(c=>c.kind!=='verse'),'flat stretch at '+i);for(let i=2;i<60;i++)assert(rec.slice(i-2,i+1).some(c=>c.kind==='verse'),'three specials in a row');
  for(const c of rec)t[c.kind]=(t[c.kind]||0)+1}console.log('per 60 cards',Object.fromEntries(Object.entries(t).map(([k,v])=>[k,+(v/8).toFixed(1)])));for(const k of['story','quiz','plain','quote','word','sermon'])assert(t[k]>0,k)});
test('no kind is crowded',()=>{const rec=sit(c=>c.kind==='story'?1:0,120);for(const k in r.KINDS){const q=r.KINDS[k];if(q)for(let i=q.per;i<=120;i++)assert(count(rec.slice(i-q.per,i),k)<=q.max,k)}});
test('it follows the mood of this sitting within a dozen cards',()=>{let a=0,b=0;const g=c=>c.topics.includes('Grief');for(let s=1;s<13;s++){a+=sit(c=>g(c)?1:-.35,30,s*77).slice(12).filter(g).length;b+=sit(()=>.1,30,s*77).slice(12).filter(g).length}console.log('grief cards in 18: following',(a/12).toFixed(1),'neutral',(b/12).toFixed(1));assert(a>b*1.5)});
test('the mood fades',()=>{const m=r.newMood(),c=all[0];r.feel(m,c,1);for(let i=0;i<30;i++)r.feel(m,{f:[]},0);assert.equal(Object.keys(m).length,0)});
test('stories and quizzes are well formed',()=>{const f=j('feed.json');for(const s of f.s){assert(s[2].length>5);assert(s[5].every(b=>b.length<260),s[0])}for(const z of f.z)assert.equal(new Set(z.slice(4,7)).size,3,z[0])});
test('no card quotes Job’s friends as if they were right (Job 42:7)',()=>assert.deepEqual(all.filter(c=>/^JOB\.(4|5|8|11|15|18|20|22|25)\./.test(c.ref)).map(c=>c.ref),[]));
test('every word card has its verse, and every quiz its own topic',()=>{assert.equal(count(all,'word'),pool.w.length);for(const z of j('feed.json').z)assert(pool.t.includes(z[2]),z[0]);assert.equal(j('feed.json').z.find(z=>z[0]==='JHN.11.35')[2],'Grief')});
test('no card is a verse that says nothing good, or nothing at all, on its own',()=>{const out=new Set(fs.readFileSync(new URL('../tools/alone_out.txt',import.meta.url),'utf8').trim().split('\n').map(l=>l.split('|')[0]));assert(out.size>100);assert.deepEqual(all.filter(c=>['verse','word'].includes(c.kind)&&out.has(c.ref)).map(c=>c.ref),[])});
