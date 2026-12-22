const SHELL='shell-2',DATA='data-2';
const FILES=['./','index.html','app.css','app.js','themes.js','links.js','config.js','cloud.js','sync.js','social.js','manifest.webmanifest','fonts/fonts.css','icons/icon.svg','icons/icon-192.png','data/books.json',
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
    return Promise.race([fresh().catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),2500))]);
  })());
});
