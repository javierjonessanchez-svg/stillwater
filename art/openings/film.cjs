// node film.cjs <name>            -> <name>/strip.jpg (16 frames), <name>/clip.mp4, and a flash count
// node film.cjs <name> 60         -> the same at 60 frames a second, for the final clip
// node film.cjs <name> strip      -> strip only, quick. Add a chest name (silver puzzle volcanic sea) to try another chest
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync:x}=require('child_process');
const S='/tmp/claude-0/s/939525370805/scratchpad',PY=S+'/ven/bin/python',ART=path.resolve(__dirname,'..');
(async()=>{const[,,name,...rest]=process.argv,mode=rest.includes('strip'),pick=rest.find(r=>r!='strip'&&r!='60')||'',sv=http.createServer((q,r)=>{const f=path.join(ART,path.normalize(q.url.split('?')[0]));if(q.url=='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<body style="margin:0;background:#000"><canvas id=c style="display:block"></canvas>')}if(!f.startsWith(ART)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':/js$/.test(f)?'text/javascript':/webp$/.test(f)?'image/webp':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0,'127.0.0.1');await new Promise(r=>sv.once('listening',r));const u='http://127.0.0.1:'+sv.address().port;
const b=await chromium.launch(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'film-')),N=mode?1:3,fps=rest.includes('60')?60:30;let dur,ms=[];
await Promise.all(Array.from({length:N},async(_,w)=>{const p=await b.newPage({viewport:{width:393,height:700},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text()));await p.goto(u);
 dur=await p.evaluate(async([u,n,c0])=>{const m=await import(u+'/openings/'+n+'/opening.js'),k=await import(u+'/openings/assets.js');window.o=m;window.A=await k.load(c0||m.chest||'silver');const c=document.querySelector('#c');c.width=590;c.height=1050;c.style.width='393px';c.style.height='700px';window.g=c.getContext('2d');window.at=t=>{const s=performance.now();g.setTransform(1.5,0,0,1.5,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.clearRect(0,0,393,700);g.save();o.draw(g,t,{W:393,H:700,A});g.restore();return performance.now()-s};return m.duration},[u,name,pick]);
 const total=mode?16:Math.round(dur*fps);for(let i=w;i<total;i+=N){const t=mode?(i+.5)/16*dur:i/fps;ms.push(await p.evaluate(t=>at(t),t));await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})}}));
await b.close();sv.close();ms.sort((a,b)=>a-b);console.log('length',dur,'s; drawing calls per frame (software): median',ms[ms.length>>1].toFixed(1),'ms, worst',ms[ms.length-1].toFixed(1),'ms');
const out=path.join(__dirname,name);
x(PY,['-c',`
import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.jpg'));im=Image.new('RGB',(8*245,2*436))
for k in range(16): im.paste(Image.open(f[min(len(f)-1,int((k+.5)/16*len(f)))]).resize((245,436)),(k%8*245,k//8*436))
im.save(sys.argv[2],quality=88)`,dir,out+'/strip.jpg']);
if(!mode){const ff=x(PY,['-c','import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())']).toString().trim();x(ff,['-y','-loglevel','error','-framerate',''+fps,'-i',dir+'/%04d.jpg','-c:v','libx264','-preset','fast','-pix_fmt','yuv420p','-crf','18','-vf','scale=590:-2','-movflags','+faststart',out+'/clip.mp4']);if(fps===60)for(const f of fs.readdirSync(dir))if(parseInt(f)%2)fs.rmSync(path.join(dir,f));console.log(x(PY,[S+'/chest/flash25.py',dir]).toString())}
fs.rmSync(dir,{recursive:true})})().catch(e=>{console.log(e);process.exit(1)})
