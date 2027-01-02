// reading the passages of a plan one after another (app/planread.js)
import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {pieces,only,after,nameOf} from '../app/planread.js';
const J=f=>JSON.parse(fs.readFileSync(new URL('../app/data/'+f,import.meta.url),'utf8'));
test('a reading becomes one piece for each chapter, and part of a chapter stays part',()=>{const exo=J('books.json').find(b=>b[0]==='EXO')[2];
  assert.deepEqual(pieces(['EXO',19,1,20,exo[19]],exo).map(p=>[p.c,p.from,p.to,p.full]),[[19,1,exo[18],true],[20,1,exo[19],true]]);
  assert.deepEqual(pieces(['MAT',13,1,13,23],Array(28).fill(58)),[{b:'MAT',c:13,from:1,to:23,full:false}]);
  assert.deepEqual(pieces(['EXO',19,5,20,3],exo).map(p=>[p.c,p.from,p.to]),[[19,5,exo[18]],[20,1,3]])});
test('only the verses of the passage are shown, with their own numbers',()=>assert.deepEqual(only(['a','b','c','d'],{from:2,to:3}),['','b','c','']));
test('Next goes to the next open reading, then to the ones skipped, and then the day is done',()=>{const L=s=>[...s].map(c=>({done:c==='x'}));
  assert.equal(after(L('x...'),0),1);assert.equal(after(L('..x.'),1),3);assert.equal(after(L('.xxx'),3),0);assert.equal(after(L('xxxx'),2),-1);assert.equal(after(L('x'),0),-1)});
test('names',()=>{assert.equal(nameOf('Matthew',{c:13,from:1,to:23}),'Matthew 13:1–23');assert.equal(nameOf('Psalm',{c:30,full:true}),'Psalm 30');assert.equal(nameOf('John',{c:3,from:16,to:16}),'John 3:16')});
test('every reading of the year plan has words in it',()=>{const Y=J('navigators.json'),E=Object.fromEntries(J('books.json').map(b=>[b[0],b[2]])),T={};
  for(const d of Y)for(const r of d)for(const p of pieces(r,E[r[0]])){const t=only((T[p.b]??=J(`bible/bsb/${p.b}.json`))[p.c-1],p);assert(t.some(Boolean),r.join());assert(p.to<=E[p.b][p.c-1],r.join())}});
