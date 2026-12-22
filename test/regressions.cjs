// One check per bug found by independent review.
const {chromium,devices}=require('playwright'),{spawn}=require('child_process'),path=require('path'),assert=require('assert');
(async()=>{
 const srv=spawn('node',[path.join(__dirname,'../serve.mjs')],{env:{...process.env,PORT:4196}});await new Promise(r=>srv.stdout.once('data',r));const U='http://localhost:4196/';
 const b=await chromium.launch();let n=0,bad=0;
 const base={v:2,mode:'order',started:true,saved:{},notes:{},friends:{},days:{},read:{},pos:'JHN.3.16'};
 const T=async(name,state,fn,hash='',route,streak=0)=>{for(let i=1;i<=streak;i++){const x=new Date(Date.now()-i*864e5).toISOString().slice(0,10);(state.done??={})[x]=1}const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,serviceWorkers:'block'});await c.addInitScript(()=>{globalThis.STILLWATER_TEST={url:''}});const errs=[];try{
   if(route)await c.route(route[0],route[1]);await c.addInitScript(s=>{if(s!==null&&!sessionStorage.once){sessionStorage.once=1;localStorage.stillwater=s}},typeof state==='string'?state:JSON.stringify({...base,...state}));
   const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));await p.goto(U+hash);await p.waitForTimeout(700);
   p.id=()=>p.evaluate(()=>{const f=document.querySelector('#feed');return f.children[Math.round(f.scrollTop/f.clientHeight)]?.dataset.id});p.sw=async(d=1,w=220)=>{await p.evaluate(d=>{const f=document.querySelector('#feed');f.scrollTop+=d*f.clientHeight},d);await p.waitForTimeout(w)};p.st=()=>p.evaluate(()=>JSON.parse(localStorage.stillwater));
   await fn(p,c);assert(!errs.length,errs.join('|'));n++;console.log('ok',name)}catch(e){bad++;console.log('FAILED',name,e.message.slice(0,250),errs)}await c.close()};
 const all=[
 T('reaches the last verse of the Bible',{pos:'REV.22.2'},async p=>{for(let i=0;i<22;i++)await p.sw();assert.equal(await p.id(),'REV.22.21')}),
 T('reaches the first verse',{pos:'GEN.1.16'},async p=>{for(let i=0;i<18;i++)await p.sw(-1);assert.equal(await p.id(),'GEN.1.1')}),
 T('reaches the end of a theme',{mode:'theme',theme:'Peace',tpos:4},async p=>{for(let i=0;i<25;i++)await p.sw();const last=await p.evaluate(()=>{const f=document.querySelector('#feed');return Math.round(f.scrollTop/f.clientHeight)===f.children.length-1});assert(last);assert.equal((await p.st()).tpos,23)}),
 T('no skipped verses when a book loads slowly',{pos:'GEN.50.10'},async p=>{const seen=[await p.id()];for(let i=0;i<30;i++){await p.sw(1,170);seen.push(await p.id())}const want=[];for(let v=10;v<=26;v++)want.push('GEN.50.'+v);for(let v=1;v<=22;v++)want.push('EXO.1.'+v);want.push('EXO.2.1','EXO.2.2');let k=0;for(const s of seen){const j=want.indexOf(s);assert(j>=0&&j-k<=1&&j>=k,'jump at '+s+' in '+seen);k=j}},'',['**/EXO.json',async r=>{await new Promise(z=>setTimeout(z,900));r.continue()}]),
 T('Save acts on the verse you can see',{pos:'JHN.3.15'},async p=>{await p.evaluate(async()=>{const f=document.querySelector('#feed');f.scrollTop+=f.clientHeight;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));document.querySelector('[data-act=save]').click()});assert.deepEqual(Object.keys((await p.st()).saved),['JHN.3.16'])}),
 T('a second tab doesn’t erase the first',{},async(p,c)=>{const q=await c.newPage();await q.goto(U+'#hi='+Buffer.from(JSON.stringify({n:'Ana',d:'2026-12-20',m:5,g:15,r:'JHN.1.1'})).toString('base64url'));await q.waitForTimeout(700);await p.sw();assert((await p.st()).friends.Ana)}),
 T('starts with damaged storage','{oops',async p=>assert(await p.isVisible('#welcome'))),
 T('starts with an impossible place',{pos:'XYZ.99.99'},async p=>assert.equal(await p.id(),'JHN.1.1')),
 T('survives a broken link',{},async p=>assert.equal(await p.id(),'JHN.3.16'),'#%E0%A4%A'),
 T('survives an emptied saved list',{mode:'saved',tpos:3},async p=>assert.equal(await p.id(),'JHN.3.16')),
 T('a missing book doesn’t block the one you have',{pos:'JHN.1.1'},async p=>{assert.equal(await p.id(),'JHN.1.1');for(let i=0;i<4;i++)await p.sw();assert.equal(await p.id(),'JHN.1.5')},'',['**/LUK.json',r=>r.abort()]),
 T('a failed jump keeps your place',{},async p=>{await p.evaluate(()=>location.hash='MIC.6.8');await p.waitForTimeout(700);assert.equal(await p.id(),'JHN.3.16');await p.sw();assert.equal((await p.st()).pos,'JHN.3.17')},'',['**/MIC.json',r=>r.abort()]),
 T('a hostile backup is made harmless',{friends:{Eve:{d:'2026-12-20',m:'<img src=x>',g:'<img src=x>',r:'XYZ.1.1',q:'<img src=x>'}},notes:null},async p=>{await p.click('[data-tab=friends]');await p.waitForTimeout(200);assert.equal(await p.locator('#body img').count(),0);assert((await p.textContent('#body')).includes('Eve'))}),
 T('slow comments don’t cover your note',{},async p=>{await p.click('[data-act=study]');await p.click('[data-t=note]');await p.fill('#nt','typing');await p.waitForTimeout(1500);assert.equal(await p.inputValue('#nt'),'typing')},'',['**/study/**',async r=>{await new Promise(z=>setTimeout(z,1600));r.continue()}]),
 T('raising the goal keeps past days',{goal:15,days:{'2026-12-01':900,'2026-12-02':950}},async p=>{await p.click('[data-tab=me]');await p.click('[data-m=settings]');await p.selectOption('[data-k=goal]','30');assert.equal(Object.keys((await p.st()).done).length,2)}),
 T('straight apostrophes find verses',{},async p=>{await p.click('#btnSearch');await p.fill('#q',"God's will");await p.waitForSelector('#res mark')}),
 T('Escape closes after tapping text',{},async p=>{await p.click('[data-act=study]');await p.waitForSelector('.quote');await p.click('.quote');await p.keyboard.press('Escape');await p.waitForTimeout(200);assert(!(await p.isVisible('#sheet')))}),
 T('Listen moves on if the phone’s voice goes silent',{pos:'JHN.11.35',voice:false},async p=>{await p.click('[data-act=play]');await p.waitForTimeout(4600);assert.notEqual(await p.id(),'JHN.11.35')}),
 T('keeps its place through repeated rotation',{pos:'MAT.17.22'},async p=>{for(const[width,height]of[[740,360],[390,664],[740,360]]){await p.setViewportSize({width,height});await p.waitForTimeout(500);assert.equal(await p.id(),'MAT.17.22')}}),
 T('streak survives an unfinished today',{},async p=>{await p.click('#goal');assert((await p.textContent('#body')).includes('2days in a row'),await p.textContent('#body'))},'',null,2),
 ];await Promise.all(all);console.log(n,'passed',bad,'failed');process.exitCode=bad?1:0;await b.close();srv.kill()})();
