// node test/smoke.cjs  (needs Playwright; starts its own server)
const {chromium,devices}=require('playwright'),{spawn}=require('child_process'),path=require('path'),assert=require('assert');
const shots=process.env.SHOTS;
(async()=>{
 const srv=spawn('node',[path.join(__dirname,'../serve.mjs')],{env:{...process.env,PORT:4199}});await new Promise(r=>srv.stdout.once('data',r));
 const b=await chromium.launch(),ctx=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined}),_=await ctx.addInitScript(()=>{globalThis.STILLWATER_TEST={url:''}}),p=await ctx.newPage(),errs=[];let n=0;
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 const ok=(c,m)=>{assert(c,m);n++;console.log('ok',m)},snap=async s=>shots&&p.screenshot({path:`${shots}/${s}.png`,scale:'css'});
 const cur=()=>p.evaluate(()=>{const f=document.querySelector('#feed');return f.children[Math.round(f.scrollTop/f.clientHeight)]?.dataset.id});
 const wait=ms=>p.waitForTimeout(ms),close=async()=>{await p.click('#close');await wait(150)};
 try{
 await p.goto('http://localhost:4199/');await p.fill('#wn','Test');await snap('welcome');await p.click('[data-p="JHN.1.1"]');await p.waitForSelector('.v');await wait(700);
 ok(await cur()==='JHN.1.1','starts at John 1:1');await snap('first');
 for(let i=0;i<60;i++){await p.evaluate(()=>{const f=document.querySelector('#feed');f.scrollTop+=f.clientHeight});await wait(160)}
 ok(await cur()==='JHN.2.10','60 swipes land exactly on John 2:10: '+await cur());
 for(let i=0;i<60;i++){await p.evaluate(()=>{const f=document.querySelector('#feed');f.scrollTop-=f.clientHeight});await wait(160)}
 ok(await cur()==='JHN.1.1','60 back returns to John 1:1: '+await cur());
 await p.evaluate(()=>location.hash='JHN.3.16');await wait(900);ok(await cur()==='JHN.3.16','a shared link opens its verse');await snap('feed');
 await p.click('[data-act=save]');ok(await p.getAttribute('[data-act=save]','aria-pressed')==='true','saves a verse');
 await p.click('[data-act=study]');await wait(600);ok((await p.textContent('#body')).includes('John Piper'),'study shows links to teachers');await snap('study');
 await p.click('[data-t=words]');await wait(400);const w=p.locator('.w');ok(await w.count()>15,'Greek words listed');await w.nth(1).click();await p.waitForSelector('.def');await snap('greek');
 await p.click('[data-t=links]');await wait(500);ok(await p.locator('#body .row').count()>3,'related verses listed');await snap('links');
 await p.click('[data-t=compare]');await wait(300);ok((await p.textContent('#body')).includes('begotten'),'KJV comparison');
 await p.click('[data-t=note]');await p.fill('#nt','<b>my note</b>');await close();
 await p.click('#where');await p.click('#find');await p.fill('#q','still waters');await p.waitForSelector('#res mark');await wait(400);ok(/[1-9]\d* verses?/.test(await p.textContent('#res')),'word search finds verses');await snap('search');
 await p.fill('#q','1 cor 13:4');await p.waitForSelector('#res [data-r="1CO.13.4"]');await p.click('#res [data-r="1CO.13.4"]');await wait(900);ok(await cur()==='1CO.13.4','search jumps to a reference');
 await p.click('#where');await wait(400);await snap('where');ok(await p.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect();return r('#find').bottom<=r('[data-tm]').top&&r('[data-tm="1"]').right>innerWidth*.85}),'the search box sits above the book list');await p.click('[data-tm="0"]');await snap('books-ot');await p.click('[data-b=PSA]');await p.click('[data-c="23"]');await wait(200);await snap('verses');await p.click('#rd');await wait(900);ok(await cur()==='PSA.23.1','picks Psalm 23');await snap('psalm');
 await p.click('[data-act=study]');await p.click('[data-t=words]');await wait(400);await snap('hebrew');await close();
 await p.click('[data-tab=home]');await wait(500);await snap('home');await p.click('[data-th=Hope]');await wait(900);const h=await cur();ok(!!h,'theme feed opens');await snap('theme');
 await p.click('[data-tab=home]');await p.click('#me');await wait(300);await snap('more');await p.click('[data-tab=friends]');await wait(200);await snap('friends');
 const code=Buffer.from(JSON.stringify({n:'Ana<img src=x onerror=alert(1)>',d:new Date().toISOString().slice(0,10),m:12,g:15,w:3,t:5,p:'Buys the coffee',r:'PSA.23.4',q:'Pray for my exam'})).toString('base64url');
 await p.fill('#pc','hello http://x/#hi='+code);await wait(300);ok((await p.textContent('#body')).includes('Pray for my exam')&&await p.locator('#body img').count()===0,'friend check-in added and made safe');await snap('friend');await p.click('[data-tab=home]');await p.click('#me');
 await p.click('[data-m=saved]');await wait(400);ok((await p.textContent('#body')).includes('<b>my note</b>'),'note kept as plain text');await p.click('#back');
 await p.click('[data-m=books]');await wait(200);await snap('books');await p.click('#back');await p.click('[data-m=settings]');await wait(200);await snap('settings');await p.click('[data-tab=bible]');await wait(900);
 await p.evaluate(()=>location.hash='EST.8.9');await wait(900);await snap('longest');
 ok(await p.evaluate(()=>{const f=document.querySelector('#feed'),v=f.children[Math.round(f.scrollTop/f.clientHeight)],i=v.querySelector('.in').getBoundingClientRect(),bar=document.querySelector('#bar').getBoundingClientRect(),top=document.querySelector('#top').getBoundingClientRect();return i.bottom<=bar.top+4&&i.top>=top.bottom-4}),'longest verse fits between the bars');
 await p.evaluate(()=>location.hash='MAT.17.20');await wait(900);await p.evaluate(()=>{const f=document.querySelector('#feed');f.scrollTop+=f.clientHeight});await wait(400);ok(await cur()==='MAT.17.22','skips a verse BSB leaves out');
 await p.setViewportSize({width:740,height:360});await wait(700);ok(await cur()==='MAT.17.22','keeps its place when rotated');await p.setViewportSize({width:390,height:664});await wait(600);
 await p.reload();await wait(1200);await p.click('[data-tab=bible]');await wait(300);ok(await cur()==='MAT.17.22','remembers its place after reopening');
 await ctx.setOffline(true);await p.reload();await wait(1200);await p.click('[data-tab=bible]');await wait(300);ok(await cur()==='MAT.17.22','opens with no internet');
 await p.click('[data-act=study]');await wait(400);ok(!(await p.textContent('#body')).includes('isn’t saved'),'study works offline for pages already opened');await ctx.setOffline(false);
 ok(!errs.filter(e=>!/ERR_INTERNET/.test(e)).length,'no script errors '+errs.join('|'));console.log(n,'checks passed');
 }catch(e){console.log('FAILED',e.message.slice(0,600),errs);await snap('fail');process.exitCode=1}finally{await b.close();srv.kill()}
})();
