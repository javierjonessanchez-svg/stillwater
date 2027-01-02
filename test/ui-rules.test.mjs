// The rules in notes/interface.md that a script can check. Each one is here because breaking it once broke the app.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const A=new URL('../app/',import.meta.url),read=f=>fs.readFileSync(new URL(f,A),'utf8'),dir=d=>fs.readdirSync(new URL(d,A)).map(f=>(d==='./'?'':d)+f);
const JS=[...dir('./'),...dir('hero/')].filter(f=>f.endsWith('.js')),app=read('app.css'),hero=read('hero/hero.css'),css=(app+hero).replace(/\/\*[^]*?\*\//g,'');
const MOVES=['transform','opacity','translate','scale','rotate','offset','visibility'];

test('keyframes only move, turn, scale or fade',()=>{const old={rip:['border-width'],sk:['background-position'],tick:['stroke-dashoffset']},bad=[]; // the three old ones are tiny or brief
  for(const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g))for(const p of m[2].matchAll(/([a-z-]+)\s*:/g))if(p[1]!=='animation-timing-function'&&!MOVES.includes(p[1])&&!old[m[1]]?.includes(p[1]))bad.push(`${m[1]}: ${p[1]}`);
  assert.deepEqual(bad,[],'animating these makes an iPhone redraw every frame. Use transform and opacity')});

test('transitions leave size and place alone',()=>{const bad=[...css.matchAll(/transition:([^;}]+)/g)].flatMap(m=>m[1].replace(/\([^)]*\)/g,'').split(',')).map(x=>x.trim().split(' ')[0]).filter(x=>['all','top','left','right','bottom','margin','padding','filter','box-shadow','clip-path','max-height'].includes(x));assert.deepEqual(bad,[])});

test('script animations only move, turn, scale or fade',()=>{const bad=[];for(const f of JS)for(const m of read(f).matchAll(/\.animate\??\.?\(\s*\[([^\]]*)\]/g))for(const p of m[1].matchAll(/[{,]\s*([a-zA-Z]+)\s*:/g))if(!MOVES.includes(p[1])&&!['easing','composite'].includes(p[1]))bad.push(`${f}: ${p[1]}`);assert.deepEqual(bad,[])});

test('an id used on two screens is not styled as if it were one',()=>{const at={},add=(k,f)=>(at[k]??=new Set).add(f);for(const f of[...JS,'index.html']){const s=read(f);for(const m of s.matchAll(/\bid="([a-zA-Z][\w-]*)"/g))add(m[1],f);for(const m of s.matchAll(/\bpane\('([\w-]+)'/g))add(m[1],f)}
  const bad=[];for(const[k,v]of Object.entries(at)){if(v.size<2||k==='dn')continue;/* dn: the same answer box in both places, on purpose */if(new RegExp(`(?:^|[},]\\s*)#${k}(?=[\\s{,.>])`,'m').test(css))bad.push(`#${k} in ${[...v].join(' and ')}`)}
  assert.deepEqual(bad,[],'pick another id, or narrow the rule. #gs once shrank the Sermons card this way')});

test('app.css and hero.css do not pick the same class names',()=>{const set=c=>new Set([...c.replace(/url\([^)]*\)/g,'').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m=>m[1])),a=set(app),b=set(hero),known=['link','big','chips','on','week','slim','w3','org'];assert.deepEqual([...a].filter(x=>b.has(x)&&!known.includes(x)),[])});

test('every file the app needs is kept for offline use',()=>{const sw=read('sw.js');for(const f of[...JS.filter(f=>f!=='sw.js'),...dir('img/')])assert(sw.includes(`'${f}'`),f+' is missing from FILES in sw.js');
  for(const m of sw.match(/const FILES=\[([^]*?)\n/)[1].matchAll(/'([^']+\.\w+)'/g))assert(fs.existsSync(new URL(m[1],A)),m[1]+' is in sw.js but not in the app: updates would fail for everyone')});

test('looping motion stops for people who asked for less of it',()=>{const names=[...css.matchAll(/animation:[^;}]*infinite/g)].length,off=[...css.matchAll(/prefers-reduced-motion:reduce/g)].length;assert(names===0||off>0);assert(/prefers-reduced-motion/.test(read('season.js')))});

test('the strip behind the clock can take the colour of the screen',async()=>{const{readFile}=await import('node:fs/promises'),f=n=>readFile(new URL('../app/'+n,import.meta.url),'utf8'),[h,c,j]=await Promise.all(['index.html','app.css','app.js'].map(f));
 if(/black-translucent/.test(h)||!h.includes('id="edge"'))throw Error('index.html: keep #edge, and no black-translucent');if(!/#edge\{[^}]*height:12px[^}]*background-clip:text/.test(c)||!/body\.inday\{background:var\(--edge/.test(c))throw Error('app.css: #edge or the page colour is gone');if((j.match(/edge\(\)/g)||[]).length<7)throw Error('app.js: a screen no longer calls edge()')});
test('a missing file is an error, never the home page saved as code',()=>{assert(fs.existsSync(new URL('404.html',A)),'keep app/404.html')});
