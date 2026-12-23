// The owner wants God named plainly in the studies and prayers (notes/PROJECT.md).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import{PRAY}from'../app/pray.js';import{NEEDS}from'../app/needs.js';
const L=JSON.parse(fs.readFileSync(new URL('../app/data/studies.json',import.meta.url),'utf8')),G=/\b(God|Lord|LORD|Jesus|Christ|Father|Holy Spirit)\b/;
test('every study question names God',()=>{const bad=L.filter(s=>s.id!=='x-answer').flatMap(s=>s.d.map((d,i)=>[`${s.id} ${i+1}`,d[3]])).filter(([k,q])=>!G.test(q)&&k!=='x-share 4');assert.deepEqual(bad,[])});
test('every guided prayer names God, and so does what we say about each struggle',()=>{const bad=[];for(const k in PRAY)for(const p of['thanks','honest','ask'])if(!G.test(PRAY[k][p]))bad.push(`${k} ${p}`);for(const k in NEEDS)if(!G.test(NEEDS[k].word))bad.push(k);assert.deepEqual(bad,[])});
test('every verse explanation names God',()=>{const M=JSON.parse(fs.readFileSync(new URL('../app/data/meaning.json',import.meta.url),'utf8')),bad=Object.entries(M).filter(([,v])=>!/\b(God|Lord|LORD|Jesus|Christ|Father|Holy Spirit)\b/.test(v[0])).map(([k])=>k);assert.deepEqual(bad,[])});
