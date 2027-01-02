const SHELL='shell-75',DATA='data-4';
// data corrected since people may have saved it: dropped on update, so the new text is fetched
const STALE=['data/devotionals.json','data/devotionals_es.json','data/files.json','data/share.json','data/studies/ill.json','data/studies/x-answer.json'];
const FILES=['./','index.html','app.css','app.js','themes.js','rank.js','keep.js','early.js','open/lake.webp','open/drop.webp','open/glass.webp','look/calm.js','look/cozy.js','look/neutral.css','look/cozy.css','look/pick-cozy.webp','look/pick-saga.webp','look/pick-neutral.webp','look/look.css','look/home.css','look/ui.css','look/sky.js','look/icons.js','fonts/mona-wdth.woff2','look/page.js','look/base.js','look/land.js','look/sea.js','look/mist.js','look/soft.js','look/words.js','look/spots.js','look/noise.png','fonts/alegreya-latin-var.woff2','read/bible.js','read/chapter.js','read/speed.js','read/chapter.css','read/read.css','read/speed.css','pray.js','needs.js','studies.js','yearplan.js','planpage.js','planread.js','look/planread.css','look/plan.css','share.js','day.js','devotional.js','sermons.js','music.js','scene.js','season.js','live.js','arrive.js','grow.js','motion.js','moved.js','places.js','links.js','config.js','cloud.js','sync.js','social.js','hero/game.js','hero/items.js','hero/hero.js','hero/hub.js','hero/road.js','hero/badges.js','hero/avatar.js','hero/chest.js','hero/packs.js','hero/hero.css','manifest.webmanifest','fonts/fonts.css','icons/christmas.svg','img/xmas.webp','img/cap0.webp','icons/logo-192.png','data/books.json','data/daily.json','data/daily_es.json','data/devotionals.json','data/devotionals_es.json','data/meaning.json','data/sermons.json','data/feed.json','data/studies.json','data/share.json','data/pool.json','data/navigators.json','data/psalm_titles.json','data/psalm_titles_es.json','data/files.json',
 ...['latin-400-normal','latin-400-italic','latin-500-normal'].map(f=>`fonts/alegreya-${f}.woff2`),...['400','500','700'].map(w=>`fonts/alegreya-sans-latin-${w}-normal.woff2`)];
// texts are saved packed, which takes about a third of the room, and unpacked when read; the same line is in app.js
const pack=async r=>{if(typeof CompressionStream==='undefined'||!r.body||!/json/.test(r.headers.get('content-type')||''))return r;return new Response(await new Response(r.body.pipeThrough(new CompressionStream('gzip'))).arrayBuffer(),{headers:{'content-type':'application/json','x-pack':'gzip'}})};
const unpack=r=>r?.headers.get('x-pack')?new Response(r.body.pipeThrough(new DecompressionStream('gzip')),{headers:{'content-type':'application/json'}}):r;
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==SHELL&&n!==DATA).map(n=>caches.delete(n)))).then(async()=>{const c=await caches.open(DATA);for(const f of STALE)await c.delete(new URL(f,self.registration.scope).href,{ignoreSearch:true})}).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('x-keep')||/\/v\/[A-Z0-9]{3}\./.test(u.pathname))return; // x-keep: the offline download saves the file itself. v/: the page behind a shared verse, which leads straight to the app
  // iPhones ask for sound in pieces, so save the whole file and answer with the piece
  if(u.pathname.includes('/audio/'))return e.respondWith((async()=>{const c=await caches.open(DATA),key=u.origin+u.pathname;let r=await c.match(key);if(!r){r=await fetch(key);if(!r.ok)return r;await c.put(key,r.clone())}
    const b=await r.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(e.request.headers.get('range')||''),type={'Content-Type':'audio/mp4','Accept-Ranges':'bytes'};if(!m)return new Response(b,{headers:{...type,'Content-Length':b.byteLength}});
    const from=m[1]?+m[1]:Math.max(0,b.byteLength-m[2]),to=m[1]&&m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(from,to+1),{status:206,headers:{...type,'Content-Range':`bytes ${from}-${to}/${b.byteLength}`,'Content-Length':to-from+1}})})().catch(()=>Response.error()));
  const data=u.pathname.includes('/data/')||u.pathname.endsWith('.woff2')||/\/look\/[\w-]+\.webp$/.test(u.pathname); // the paintings stay when the app is updated
  const fresh=async()=>{const r=await fetch(e.request);if(r.ok){const k=r.clone();e.waitUntil((async()=>{const c=await caches.open(data?DATA:SHELL);await c.put(e.request,data?await pack(k):k)})().catch(()=>{}));}return r;};
  e.respondWith((async()=>{
    // app files come from this version's own set, all together, so an update can never mix old files with new ones
    const hit=await(await caches.open(SHELL)).match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||await caches.match(e.request,{ignoreSearch:true});
    if(hit)return unpack(hit);if(data)return fresh();
    return fresh().catch(async()=>(e.request.mode==='navigate'&&await caches.match('index.html'))||Response.error());
  })());
});

self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(d.title||'Stillwater',{body:d.body||'Today’s reading is waiting.',icon:'icons/logo-192.png',tag:'evening',data:d.go||''}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const go=e.notification.data,u=self.registration.scope+(go?'#'+go:'');
  e.waitUntil((async()=>{const w=(await self.clients.matchAll({type:'window',includeUncontrolled:true}))[0];if(!w)return self.clients.openWindow(u);await w.focus();if(go)await w.navigate(u).catch(()=>self.clients.openWindow(u))})())});
