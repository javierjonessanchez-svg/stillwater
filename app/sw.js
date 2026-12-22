const SHELL='shell-8',DATA='data-2';
const FILES=['./','index.html','app.css','app.js','themes.js','rank.js','pray.js','scene.js','links.js','config.js','cloud.js','sync.js','social.js','manifest.webmanifest','fonts/fonts.css','icons/icon.svg','icons/icon-192.png','data/books.json','data/daily.json','data/meaning.json','data/pool.json','data/psalm_titles.json',
 ...['latin-400-normal','latin-400-italic','latin-500-normal'].map(f=>`fonts/alegreya-${f}.woff2`),...['400','500','700'].map(w=>`fonts/alegreya-sans-latin-${w}-normal.woff2`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==SHELL&&n!==DATA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const data=u.pathname.includes('/data/')||u.pathname.endsWith('.woff2');
  const fresh=async()=>{const r=await fetch(e.request);if(r.ok){const c=await caches.open(data?DATA:SHELL);c.put(e.request,r.clone()).catch(()=>{});}return r;};
  e.respondWith((async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:true});
    if(data)return hit||fresh();
    // app files: newest if it answers quickly, otherwise the saved copy
    if(!hit)return fresh().catch(async()=>(e.request.mode==='navigate'&&await caches.match('index.html'))||Response.error());
    return Promise.race([fresh().then(r=>r.ok?r:hit,()=>hit),new Promise(r=>setTimeout(()=>r(hit),2500))]);
  })());
});

self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(d.title||'Stillwater',{body:d.body||'Today’s reading is waiting.',icon:'icons/icon-192.png',tag:'evening',data:d.go||''}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const go=e.notification.data,u=self.registration.scope+(go?'#'+go:'');
  e.waitUntil((async()=>{const w=(await self.clients.matchAll({type:'window',includeUncontrolled:true}))[0];if(!w)return self.clients.openWindow(u);await w.focus();if(go)await w.navigate(u).catch(()=>self.clients.openWindow(u))})())});
