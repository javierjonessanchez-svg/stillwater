// Highlights, plans, verse of the day, shortcuts and the iPhone widget script.
const {chromium,devices}=require('playwright'),{spawn}=require('child_process'),path=require('path'),fs=require('fs'),assert=require('assert'),shots=process.env.SHOTS;
(async()=>{
 const srv=spawn('node',[path.join(__dirname,'../serve.mjs')],{env:{...process.env,PORT:4197}});await new Promise(r=>srv.stdout.once('data',r));const H='http://localhost:4197/';
 const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,permissions:['clipboard-read','clipboard-write']}),_=await c.addInitScript(()=>{globalThis.STILLWATER_TEST={url:''}}),p=await c.newPage();p.setDefaultTimeout(8000);let n=0;const errs=[],ok=(x,m)=>{assert(x,m);n++;console.log('ok',m)};p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
 const snap=s=>shots&&p.screenshot({path:`${shots}/f-${s}.png`,scale:'css'}),w=ms=>p.waitForTimeout(ms),cur=()=>p.evaluate(()=>{const f=document.querySelector('#feed');return f.children[Math.round(f.scrollTop/f.clientHeight)]?.dataset.id}),st=()=>p.evaluate(()=>JSON.parse(localStorage.stillwater));
 try{
 await p.goto(H);await p.click('[data-p="JHN.1.1"]');await w(700);
 await p.click('[data-act=study]');await p.click('[data-h="1"]');await snap('hl-sheet');await p.click('#close');await w(300);ok(await p.locator('.hl1').count()===1,'highlight shows in the feed');await snap('hl');
 await p.click('#where');await p.waitForSelector('#tdv .row');await snap('read');const d=await p.textContent('#tdv b');await p.click('#pln');await p.click('[data-pl=john]');await w(200);await snap('plan');ok(await p.locator('[data-go]').count()===3,'plan gives today’s chapters');
 await p.click('[data-go="JHN.1.1"]');await w(500);await p.evaluate(()=>location.hash='JHN.1.50');await w(900);await p.evaluate(()=>{const f=document.querySelector('#feed');f.scrollTop+=f.clientHeight});await w(500);ok((await st()).plan.done.JHN1,'finishing a chapter counts toward the plan');
 await p.evaluate(()=>location.hash='today');await w(1200);const t=await cur();ok(d.includes(t.split('.')[1]+':'+t.split('.')[2]),'today shortcut opens the verse of the day '+d);
 await p.click('[data-tab=me]');await p.click('[data-m=widget]');await w(300);await p.click('[data-w=streak]');await w(300);const code=await p.evaluate(()=>navigator.clipboard.readText());ok(code.includes(`HOME='${H}'`),'widget code copies with this app’s address');await snap('widget');
 const{draw}=require('./scriptable.cjs');
 for(const fam of['small','medium','large','accessoryRectangular','accessoryCircular','accessoryInline'])for(const offline of[true,false]){const w=await draw(code,fam,{offline});assert(w.text&&(offline||w.url===H+'#'+t),fam+offline)}ok(true,'widget runs in 6 sizes, online and offline, on the same verse as the app');
 ok(!errs.length,'no script errors '+errs);console.log(n,'checks passed')}catch(e){console.log('FAILED',e.message.slice(0,400),errs);await snap('fail');process.exitCode=1}finally{await b.close();srv.kill()}})();
