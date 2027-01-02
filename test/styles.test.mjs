// The three styles stay apart: what each loads and what each leaves out. Read from the files; the screens themselves are opened by styles.cjs
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const at=f=>readFileSync(new URL('../app/'+f,import.meta.url),'utf8'),html=at('index.html'),app=at('app.js');
const sheets=Object.fromEntries([...html.matchAll(/rel="stylesheet" href="([^"]+)"(?: data-for="([^"]+)")?( media="not all")?/g)].map(m=>[m[1],{for:m[2]?.split(' '),off:!!m[3]}]));
test('the painted sheets are off in Cozy, and the other two styles have a sheet of their own',()=>{
  for(const f of['look/look.css','look/home.css','look/ui.css'])assert.deepEqual(sheets[f].for,['saga','neutral'],f);
  assert.deepEqual(sheets['look/cozy.css'],{for:['cozy'],off:true});assert.deepEqual(sheets['look/neutral.css'],{for:['neutral'],off:true})});
test('the Cozy files ask for no picture of Saga or Neutral, and the Neutral ones for no painting',()=>{
  for(const f of['look/cozy.js','look/cozy.css'])assert.doesNotMatch(at(f),/look\/[\w-]+\.webp|from '\.\/(sky|page)\.js'/,f);
  for(const f of['look/neutral.css','look/calm.js'])assert.doesNotMatch(at(f).replace(/look\/n-[\w-]+\.webp/g,''),/look\/[\w-]+\.webp/,f)});
test('the styles the app offers are the three, each with its picture',()=>{
  const k=[...app.match(/STYLES=\[(.*?)\]\]/)[1].matchAll(/\['(\w+)'/g)].map(m=>m[1]);assert.deepEqual(k,['cozy','saga','neutral']);
  for(const s of k)assert.ok(existsSync(new URL(`../app/look/pick-${s}.webp`,import.meta.url)),s)});
test('no file reads the old S.style',()=>{for(const f of['app.js','sync.js','hero/hero.js','hero/hub.js','sermons.js','grow.js'])assert.doesNotMatch(at(f),/\bS\.style\b/,f)});
test('layers pinned to the screen in For You let the finger through, or the feed cannot be swiped on its pictures',()=>{
  const r=[...at('look/look.css').replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/(#feed[^{}]*)\{([^}]*position:fixed[^}]*)\}/g)];assert.ok(r.length);for(const m of r)assert.match(m[2],/pointer-events:none/,m[1])});
test('the twelve photographs of Neutral: day and night, each with its file and its maker, and words as light as the picture is dark',async()=>{
  const {CALM,tone,calmOf,calmDay}=await import('../app/look/calm.js'),made=JSON.parse(readFileSync(new URL('../notes/neutral-photos.json',import.meta.url),'utf8')),lum=c=>.3*c[0]+.59*c[1]+.11*c[2];assert.equal(CALM.length,12);
  for(const p of CALM)for(const n of[false,true]){const t=tone(p,n);assert.ok(existsSync(new URL('../app/look/'+t.pic,import.meta.url)),t.pic);assert.equal(t.light,lum(t.mid)<120,p);assert.equal(made.find(m=>'n-'+m.name===p)?.licence,'CC0',p)}
  const row=[];for(let i=0;i<300;i++)row.push(calmOf('JHN.3.'+i,row));row.forEach((p,i)=>assert.ok(!row.slice(Math.max(0,i-3),i).includes(p)));assert.equal(new Set(row).size,12);
  for(let i=0;i<300;i++)assert.equal(tone(calmOf('PSA.1.'+i,['night'])).light,false);
  for(let i=0;i<20;i++)assert.notEqual(calmDay(new Date(2027,0,i)),calmDay(new Date(2027,0,i+1)))});
test('Neutral opens with its own plain logo: the style is known before the first picture, and offline too',()=>{
  assert.ok(html.indexOf('<script src="early.js">')>0&&html.indexOf('<script src="early.js">')<html.indexOf('id="arrive"'));assert.match(at('sw.js'),/'early\.js'/);
  assert.match(html,/class="ar-calm"/);assert.match(at('app.css'),/html\[data-style=neutral\] #arrive :is\(\.ar-lake,\.ar-in\)\{display:none\}/)});
test('the style read before the app starts is the one the app will use',()=>{
  const run=(stored,night)=>{const d={};new Function('localStorage','document','matchMedia',at('early.js'))({stillwater:stored},{documentElement:{dataset:d}},()=>({matches:night}));return d};
  assert.deepEqual(run('{"art":"neutral","shade":"dark"}'),{style:'neutral',shade:'dark'});assert.deepEqual(run('{"art":"neutral"}',true),{style:'neutral',shade:'dark'});assert.deepEqual(run('{"art":"neutral","shade":"auto"}',false),{style:'neutral',shade:'light'});
  for(const s of['{"art":"saga"}','{}',undefined,'broken'])assert.deepEqual(run(s,false),{})});
test('every style shows the devotional one part on each screen',()=>{
  for(const f of['ui','neutral','cozy'])assert.doesNotMatch(at('look/'+f+'.css'),/\.days[^{}]*\{[^}]*scroll-snap-type:none/,f);assert.doesNotMatch(app,/flows/);assert.match(app,/dvo\.fitPages\(D\);/)});
test('the devotional has no bars on top, and a shared verse of the day names the version its words come from',()=>{
  const day=app.slice(app.indexOf('async function openDay'),app.indexOf('async function daily()'));assert.doesNotMatch(day,/class="prog"/);assert.match(day,/shareImage\(todays\(v,A\.place\)\)/);assert.match(app,/const todays=.*ref:v\[2\],t:v\[1\],tr:spanish\(\)\?'RV1909':'BSB'/)});
test('Neutral\'s Home: the verse card is one button, its like, share and more stand outside it, and no Home says how long the devotional takes',()=>{
  const card=app.match(/verseCard=\(\)=>`(.*?)`;/)[1],main=card.slice(card.indexOf('id="today"'),card.indexOf('</button>'));assert.doesNotMatch(main,/<button/);assert.match(main,/Open the devotional/);
  for(const b of['vlike','vshare','vmore'])assert.match(card.slice(card.indexOf('</button>')),new RegExp(`id="${b}" aria-label=`),b);assert.doesNotMatch(app,/dvo\.minutes/);assert.doesNotMatch(app.slice(app.indexOf('function openHome'),app.indexOf('async function openDay')),/minutes/)});
