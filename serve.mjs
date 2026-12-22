// Runs Stillwater on this computer: node serve.mjs, then open http://localhost:4173
import http from 'node:http';import {createReadStream,statSync} from 'node:fs';import {extname,join,normalize,sep} from 'node:path';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./app/',import.meta.url)),port=process.env.PORT||4173;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.m4a':'audio/mp4','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
http.createServer((q,r)=>{let f;try{f=normalize(join(root,decodeURIComponent(new URL(q.url,'http://x').pathname)))}catch{r.writeHead(400);return r.end()}
  if(!f.startsWith(root)){r.writeHead(403);return r.end()}if(f.endsWith(sep))f+='index.html';
  try{if(!statSync(f).isFile())throw 0}catch{r.writeHead(404);return r.end('Not found')}
  r.writeHead(200,{'content-type':(T[extname(f)]||'application/octet-stream')+'; charset=utf-8','cache-control':'no-cache'});createReadStream(f).pipe(r)}).listen(port,'127.0.0.1',()=>console.log(`Stillwater is running. Open http://localhost:${port}  (Ctrl+C to stop)`));
