// Saved texts are packed (gzip) on the device and must come back letter for letter.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const B='https://x.test/',src=fs.readFileSync(new URL('../app/sw.js',import.meta.url),'utf8');
function world({pack=true,net}={}){const store={},on={};let asked=0;
  const key=r=>new URL(typeof r==='string'?r:r.url,B).href.split('?')[0];
  const cache=n=>{const m=store[n]??=new Map();return{match:async r=>m.get(key(r))?.clone(),put:async(r,x)=>{m.set(key(r),x)},delete:async r=>m.delete(key(r)),addAll:async()=>{}}};
  const caches={open:async n=>cache(n),keys:async()=>Object.keys(store),match:async r=>{for(const n in store){const h=await cache(n).match(r);if(h)return h}},delete:async n=>delete store[n]};
  const self={addEventListener:(k,f)=>on[k]=f,registration:{scope:B},clients:{claim(){}},skipWaiting(){}};
  vm.runInNewContext(src,{self,caches,location:{origin:'https://x.test'},URL,Response,Request,Headers,console,fetch:async r=>{asked++;return net(key(r))},...(pack?{CompressionStream,DecompressionStream}:{})});
  return{store,asked:()=>asked,get:async p=>{let a;const wait=[];on.fetch({request:{url:B+p,method:'GET',mode:'cors',headers:new Headers()},respondWith:x=>a=x,waitUntil:x=>wait.push(x)});const r=await a;const t=await r.text();await Promise.all(wait);return{r,t}}}}
const P='data/study/JHN/3.json',real=fs.readFileSync(new URL('../app/'+P,import.meta.url),'utf8'),net=()=>new Response(real,{headers:{'content-type':'application/json'}});
test('a text is saved packed, at under half the size, and read back the same without internet',async()=>{const w=world({net});
  assert.equal((await w.get(P)).t,real);const s=w.store['data-4'].get(B+P);assert.equal(s.headers.get('x-pack'),'gzip');
  assert.ok((await s.clone().arrayBuffer()).byteLength<Buffer.byteLength(real)/2);
  const again=await w.get(P);assert.equal(again.t,real);assert.equal(again.r.headers.get('content-type'),'application/json');assert.equal(w.asked(),1)});
test('texts saved by the older app still open',async()=>{const w=world({net});w.store['data-4']=new Map([[B+P,new Response(real)]]);assert.equal((await w.get(P)).t,real);assert.equal(w.asked(),0)});
test('a browser that cannot pack saves the plain text',async()=>{const w=world({net,pack:false});await w.get(P);assert.equal(w.store['data-4'].get(B+P).headers.get('x-pack'),null);assert.equal((await w.get(P)).t,real)});
test('pictures are left as they are, and a missing file is not saved',async()=>{const w=world({net:u=>u.endsWith('.webp')?new Response('pic'):new Response('no',{status:404})});await w.get('look/rain.webp');assert.equal(w.store['data-4'].get(B+'look/rain.webp').headers.get('x-pack'),null);await w.get(P);assert.equal(w.store['data-4'].has(B+P),false)});
test('the offline download packs the same way',()=>{const a=fs.readFileSync(new URL('../app/app.js',import.meta.url),'utf8');const f=s=>s.match(/const pack=async[^\r\n]*/)?.[0];assert.ok(f(src));assert.equal(f(a),f(src))});
test('the offline download saves each file once: the worker steps aside',()=>{const on={};vm.runInNewContext(src,{self:{addEventListener:(k,f)=>on[k]=f,registration:{scope:B}},location:{origin:'https://x.test'},URL,caches:{}});let took=0;on.fetch({request:{url:B+P,method:'GET',headers:new Headers({'x-keep':'1'})},respondWith:()=>took++});assert.equal(took,0)});
