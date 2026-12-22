const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,root,out,mode='all']=process.argv;
const F={x:0,y:.918,h:2.15},face=(x,y,h=.46)=>({x,y,h,up:.04,sun:[0,y,0,.5]}),bg='#123a42';
const J={man:{look:'man',w:1000,h:1600,yaw:.36,frame:F},woman:{look:'woman',w:1000,h:1600,yaw:.36,frame:F},mix:{look:'mix',w:1000,h:1600,yaw:.36,frame:F},
 'man-face':{look:'man',w:700,h:700,yaw:.42,bg,frame:face(.035,1.655,.50)},'woman-face':{look:'woman',w:700,h:700,yaw:.42,bg,frame:face(.045,1.65,.50)}};
for(const [k,y] of[['a',.36],['b',1.75],['c',3.45]])for(const p of['man','woman'])J[`turn-${p}-${k}`]={look:p,w:600,h:1000,yaw:y,bg,frame:{x:0,y:.95,h:2.1}};
(async()=>{const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&!/404/.test(m.text())&&console.log(m.text().slice(0,400)));
await p.goto(`http://localhost:${s.address().port}/index.html?shot`);await p.evaluate(()=>window.ready);
for(const k in J){if(mode!='all'&&!new RegExp('^('+mode+')$').test(k))continue;const d=await p.evaluate(o=>window.still(o),J[k]);fs.writeFileSync(path.join(out,k+'.png'),Buffer.from(d.split(',')[1],'base64'))}
await b.close();s.close()})()
