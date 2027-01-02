// the page behind a shared daily verse: one for every daily verse, each leading to the right place, with its picture
import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const A=new URL('../app/',import.meta.url),read=f=>fs.readFileSync(new URL(f,A),'utf8');
test('every daily verse has its page and its picture',()=>{const D=JSON.parse(read('data/daily.json')),list=new Set(JSON.parse(read('v/list.json')));
  for(const[id,t]of[...D.days,...Object.values(D.special)]){assert(list.has(id),id);const h=read(`v/${id}.html`);assert(h.includes(`url=../#${id}@bsb"`),id);assert(h.includes(`/v/${id}.jpg?v=`),id);const words=h.replace(/&quot;/g,'"').replace(/&amp;/g,'&');assert(words.includes(t),id);assert(fs.statSync(new URL(`v/${id}.jpg`,A)).size>2e4,id)}});
test('every other link has a picture too, and verse pages skip the saved app',()=>{assert.match(read('index.html'),/og:image" content="https:\/\/[^"]+v\/card\.jpg/);const m=/\|\|(\/[^|]+?\/)\.test\(u\.pathname\)\)return;/.exec(read('sw.js'));const re=new RegExp(m[1].slice(1,-1));assert(re.test('/v/PSA.5.3'));assert(!re.test('/v/card.jpg')&&!re.test('/app.js'))});
test('a shared link carries the version, and only a version the app has is taken from it',()=>{const a=read('app.js'),list=JSON.parse(read('v/list.json'));
  for(const id of list)assert(read(`v/${id}.html`).includes(`../#${id}@bsb"`),id);
  const mk=new Function('home','pictured','S',/const linkTo=(.+);/.exec(a)[0]+'return linkTo'),L=mk(()=>'H/',new Set(['JHN.3.16']),{tr:'kjv'});
  assert.equal(L('JHN.3.16'),'H/#JHN.3.16@kjv');assert.equal(L('JHN.3.16','BSB'),'H/v/JHN.3.16');assert.equal(L('JHN.3.17','BSB'),'H/#JHN.3.17@bsb')});
test('sharing a picture sends its link in the same go',()=>{const a=read('app.js'),f=a.slice(a.indexOf('async function shareImage'),a.indexOf('async function shareText'));assert.match(f,/files:\[file\],text:/);assert.match(f,/linkTo\(x\.id,x\.tr\)/)});
