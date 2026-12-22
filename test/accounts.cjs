// Browser test of accounts and groups with two people and a second device. Needs a Supabase-style stack at SB.
const {chromium,devices}=require('playwright'),{spawn}=require('child_process'),path=require('path'),assert=require('assert');
const SB=process.env.SB||'http://localhost:4400',shots=process.env.SHOTS;
(async()=>{
 const srv=spawn('node',[path.join(__dirname,'../serve.mjs')],{env:{...process.env,PORT:4198}});await new Promise(r=>srv.stdout.once('data',r));
 const br=await chromium.launch(),errs=[],tag=Date.now();let n=0;const ok=(c,m)=>{assert(c,m);n++;console.log('ok',m)};let pages=[];
 const phone=async(who,hash='')=>{const c=await br.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,serviceWorkers:'block'});await c.addInitScript(u=>{globalThis.STILLWATER_TEST={url:u,key:'anon'};navigator.share=async d=>{globalThis.shared=d.text}},SB);
  const p=await c.newPage();p.setDefaultTimeout(8000);pages.push(p);p.on('pageerror',e=>errs.push(who+': '+e.message));p.on('dialog',d=>d.accept());await p.goto('http://localhost:4198/'+hash);await p.click('[data-p="JHN.1.1"]');await p.waitForSelector('.v');await p.waitForTimeout(500);return p};
 const body=p=>p.textContent('#body'),see=(p,t)=>p.waitForFunction(t=>document.querySelector('#body').textContent.includes(t),t),snap=async(p,s)=>shots&&p.screenshot({path:`${shots}/acc-${s}.png`,scale:'css'});
 const signup=async(p,name)=>{await p.fill('#an',name);await p.fill('#ae',`${name}${tag}@example.com`);await p.fill('#ap','correct horse battery');await p.click('#af button')};
 try{
 const a=await phone('ana');await a.click('[data-act=save]');await a.click('[data-act=study]');await a.click('[data-t=note]');await a.fill('#nt','Written before the account');await a.click('#close');await a.waitForTimeout(200);
 await a.click('#goal');await snap(a,'signup');await signup(a,'Ana');await a.waitForSelector('#gn');ok(true,'makes an account');
 await a.fill('#gn','Tuesday readers');await a.click('#gf button');await see(a,'Ana (you)');ok(true,'starts a group');await snap(a,'group');
 await a.click('#iv');await a.waitForFunction(()=>globalThis.shared);const link=(await a.evaluate(()=>shared)).match(/#join=\w+/)[0];ok(!!link,'sends an invite link');
 const b=await phone('ben',link);await signup(b,'Ben');await b.click('#jy');await see(b,'Ben (you)');ok((await body(b)).includes('Ana'),'friend joins from the link');
 await b.click('#ch');await b.fill('#mb','<img src=x onerror=alert(1)> pray for my exam');await b.selectOption('#mk','prayer');await b.check('#mv');await b.click('#mf button');await see(b,'asks for prayer');
 await a.click('#ch');await see(a,'pray for my exam');ok(await a.locator('#body img').count()===0,'messages arrive, and code in them is harmless');await a.click('[data-p]');await see(a,'1 prayed');ok(true,'I prayed is counted');await snap(a,'chat');
 await b.fill('#mb','half-typed');await b.waitForTimeout(6800);ok((await body(b)).includes('1 prayed')&&await b.inputValue('#mb')==='half-typed','new activity appears without losing what you’re typing');
 await a.click('#back');await see(a,'Ben');await a.click('[data-n=Ben]');await a.waitForTimeout(400);
 const c=await phone('ana2');await c.click('#goal');await c.click('#sw');await c.fill('#ae',`Ana${tag}@example.com`);await c.fill('#ap','wrong password!');await c.click('#af button');await c.waitForFunction(()=>document.querySelector('#toast').textContent.includes('don’t match'));ok(true,'wrong password is refused clearly');
 await c.fill('#ap','correct horse battery');await c.click('#af button');await c.waitForSelector('[data-g]');const st=await c.evaluate(()=>JSON.parse(localStorage.stillwater));ok(st.notes['JHN.1.1']==='Written before the account'&&st.saved['JHN.1.1'],'notes and saved verses reach a second device');
 await a.click('#close');await a.waitForTimeout(200);await a.click('[data-act=save]');await a.click('[data-act=more]');await a.click('[data-m=account]');await a.waitForSelector('#sy');await snap(a,'account');await a.click('#sy');await a.waitForFunction(()=>document.querySelector('#toast').textContent.includes('synced'));
 await c.click('#ac');await c.click('#sy');await c.waitForFunction(()=>document.querySelector('#toast').textContent.includes('synced'));ok(!(await c.evaluate(()=>JSON.parse(localStorage.stillwater))).saved['JHN.1.1'],'removing a saved verse carries over too');
 const [dl]=await Promise.all([a.waitForEvent('download'),a.click('#xp')]);const ex=JSON.parse(require('fs').readFileSync(await dl.path()));ok(ex.notes['JHN.1.1']&&ex.groups.length===1&&ex.messages.length===1,'export has notes, groups and messages');
 await c.click('#so');await c.waitForFunction(()=>document.querySelector('#toast').textContent==='Signed out');const w=await c.evaluate(()=>[JSON.parse(localStorage.stillwater).notes,localStorage['stillwater-session']]);ok(!Object.keys(w[0]).length&&!w[1],'signing out can clear the phone');
 await a.click('#da');await a.waitForFunction(()=>document.querySelector('#toast').textContent.includes('deleted'));await b.click('#back');await b.waitForTimeout(900);ok(!(await body(b)).includes('Ana')&&(await body(b)).includes('Edit'),'deleting an account removes them and hands the group on');
 ok(!errs.length,'no script errors '+errs.join('|'));console.log(n,'checks passed');
 }catch(e){console.log('FAILED',e.message.slice(0,500),errs);for(const[i,p]of pages.entries()){console.log(i,(await p.textContent('#sheetTitle')),'|',await p.textContent('#toast'),'|',(await body(p)).slice(0,200));await snap(p,'fail'+i)}process.exitCode=1}finally{await br.close();srv.kill()}
})();
