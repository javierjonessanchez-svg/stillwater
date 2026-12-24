// node shoot.cjs <n> [dark|light|both] [scale]   -> five/<n>/shots/<shade>-<screen>.png and five/<n>/<shade>.png (all screens on one sheet)
const {chromium,devices}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const n=process.argv[2],which=process.argv[3]||'dark',k=+process.argv[4]||1,D=path.join(__dirname,n),port=4600+ +n;
(async()=>{fs.mkdirSync(D+'/shots',{recursive:true});const srv=spawn('python3',['-m','http.server',String(port)],{cwd:D+'/app',stdio:'ignore'});process.on('exit',()=>srv.kill());await new Promise(r=>setTimeout(r,700));const b=await chromium.launch();
try{await Promise.all((which==='both'?['dark','light']:[which]).map(async shade=>{const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,viewport:{width:390,height:844},deviceScaleFactor:k,serviceWorkers:'block',reducedMotion:'reduce'});
 const day=i=>new Date(Date.now()-i*864e5).toISOString().slice(0,10),done={};for(let i=1;i<9;i++)done[day(i)]=1;
 await c.addInitScript(s=>{globalThis.STILLWATER_TEST={url:''};localStorage['stillwater-preview']='1';if(!localStorage.stillwater)localStorage.stillwater=JSON.stringify(s)},{started:true,v:2,name:'Sam',style:'saga',shade,rpg:'on',lvl:4,about:{age:'',sex:'',needs:[],set:true},vir:{wis:22,kno:38,cou:14,per:4},done,got:{hello:20000,'g:wis.1':1,'g:kno.1':1,'g:kno.2':1,'n:wis.1':1,'n:wis.2':1,'n:kno.1':1,'n:kno.2':1,...Object.fromEntries(Object.keys(done).map(d=>['d:'+d,1]))},read:{GEN:{1:1,2:1,3:1,4:1,5:1,6:1,7:1}},av:{at:5,look:{},wear:{body:'tunic'},banner:'stable',frame:'gold'}});
 const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>console.log('SCRIPT ERROR',e.message));await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#tabbar');await p.waitForTimeout(900);
 const s=async(name)=>{await p.waitForTimeout(650);await p.screenshot({path:`${D}/shots/${shade}-${name}.png`})},go=async(name,f)=>{try{await f();await s(name)}catch(e){console.log('MISSED',shade,name,e.message.split('\n')[0])}};
 await go('1verse',()=>p.click('[data-tab=foryou]'));await go('2home',()=>p.click('[data-tab=home]'));await go('3home2',()=>p.evaluate(()=>document.querySelector('#body').scrollTo(0,520)));
 await go('4journey',async()=>{await p.click('[data-tab=journey]');await p.waitForTimeout(400);const f=p.locator('.find');if(await f.count())await p.mouse.click(8,300)});
 await go('5journey2',()=>p.evaluate(()=>document.querySelector('#body').scrollTo(0,520)));await go('6tree',()=>p.click('[data-j=tree]'));await go('7step',()=>p.click('.gtree [data-n="wis.2"]'));await p.click('#back').catch(()=>{});await p.click('#back').catch(()=>{});
 await go('8profile',()=>p.click('[data-j=profile]'));await go('9settings',async()=>{await p.click('[data-tab=home]');await p.click('#me');await p.click('[data-m=settings]')});
 await go('a-study',async()=>{await p.click('[data-tab=bible]');await p.waitForTimeout(600);await p.click('[data-act=study]')});await c.close();
 execFileSync('python3',['-I','-c',`
from PIL import Image;import glob
f=sorted(glob.glob('${D}/shots/${shade}-*.png'));im=[Image.open(x).convert('RGB') for x in f];w,h=im[0].size;W=Image.new('RGB',(5*(w+16)+16,2*(h+16)+16),(90,90,90))
for i,m in enumerate(im): W.paste(m,(16+i%5*(w+16),16+i//5*(h+16)))
W.save('${D}/${shade}.png')`])}))}finally{await b.close();srv.kill()}})()
