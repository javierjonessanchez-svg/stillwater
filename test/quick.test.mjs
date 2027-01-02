// Things that made the app slow once and must not come back.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
const A=new URL('../app/',import.meta.url),read=f=>fs.readFileSync(new URL(f,A),'utf8');
test('index.html asks for every code file at once',()=>{const seen=new Set;(function go(f){if(seen.has(f))return;seen.add(f);for(const m of read(f).matchAll(/(?:^|[;\n}])\s*(?:import|export)\b[^;'"]*?from\s*'([^']+)'|import\s*'([^']+)'/g))go(path.posix.join(path.posix.dirname(f),m[1]||m[2]))})('app.js');
  const asked=new Set([...read('index.html').matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(m=>m[1]));assert.deepEqual([...seen].filter(f=>!asked.has(f)),[]);assert.deepEqual([...asked].filter(f=>!seen.has(f)),[])});
test('a sliding page never changes a value on the whole feed',()=>{assert.doesNotMatch(read('look/soft.js'),/feed\.style/);assert.match(read('look/look.css'),/@property --lean\{[^}]*inherits:false/)});
