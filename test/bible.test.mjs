import test from 'node:test';import assert from 'node:assert';
import fs from 'node:fs';
import {settings,near,SIZES} from '../app/read/bible.js';
test('a broken or missing setting becomes a whole chapter at 250 words a minute',()=>{for(const r of[null,'','x{','{"way":"no","wpm":9999}','{"wpm":"a"}'])assert.deepEqual(settings(r),{way:'chapter',font:'serif',size:{chapter:0,speed:0},wpm:250})});
test('a good setting is kept',()=>assert.deepEqual(settings('{"way":"speed","wpm":410}'),{way:'speed',font:'serif',size:{chapter:0,speed:0},wpm:400}));
test('the old page way becomes the whole chapter, and the letters are kept',()=>assert.deepEqual(settings('{"way":"pages","font":"easy","wpm":300}'),{way:'chapter',font:'easy',size:{chapter:0,speed:0},wpm:300}));
test('letter sizes are kept apart for Chapter and Speed, and a broken one is dropped',()=>{assert.deepEqual(settings('{"size":{"chapter":1.5,"speed":9}}').size,{chapter:1.5,speed:0});assert.equal(SIZES[near(.88)],.85);assert.equal(SIZES[near(1.14)],1.15)});
test('Versión Biblia Libre: every chapter and verse, no markings left, the same verses left out as in the Berean Bible, saved for offline',()=>{
  const J=f=>JSON.parse(fs.readFileSync(new URL('../app/data/'+f,import.meta.url),'utf8')),files=new Set(J('files.json'));
  for(const[b,,n]of J('books.json')){const v=J(`bible/vbl/${b}.json`),e=J(`bible/bsb/${b}.json`);assert.deepEqual(v.map(c=>c.length),n,b);assert(files.has(`data/bible/vbl/${b}.json`));v.forEach((c,i)=>c.forEach((t,j)=>{assert.equal(!t,!e[i][j],`${b} ${i+1}:${j+1}`);assert(!/[\\|*]|strong|\s\s/.test(t),t)}))}
  assert(files.has('data/psalm_titles_vbl.json'))});
