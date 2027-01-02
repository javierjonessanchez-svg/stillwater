// The Spanish Bible in the app: picking it, its book names, search in both languages, the voice, and going back to English.
const {chromium,devices}=require('playwright'),{spawn}=require('child_process'),path=require('path'),assert=require('assert'),shots=process.env.SHOTS;
(async()=>{const srv=spawn('node',[path.join(__dirname,'../serve.mjs')],{env:{...process.env,PORT:4231}});await new Promise(r=>srv.stdout.once('data',r));
 const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,serviceWorkers:'block'}),p=await c.newPage();await c.addInitScript(()=>{globalThis.STILLWATER_TEST={url:''}});p.setDefaultTimeout(8000);let n=0;const errs=[],ok=(x,m)=>{assert(x,m);n++;console.log('ok',m)};p.on('pageerror',e=>errs.push(e.message));
 const w=ms=>p.waitForTimeout(ms),snap=s=>shots&&p.screenshot({path:`${shots}/es-${s}.png`,scale:'css'}),here=()=>p.evaluate(()=>{const f=document.querySelector('#feed');return f.children[Math.round(f.scrollTop/f.clientHeight)]?.innerText.replace(/\s+/g,' ')}),to=async r=>{await p.evaluate(r=>location.hash=r,r);await w(900)};
 try{
 await p.goto('http://localhost:4231/');await p.click('[data-p="JHN.1.1"]');await w(700);
 await p.click('[data-tab=bible]');await w(500);if(await p.locator('#sheet[hidden]').count())await p.click('#pos,[data-act=where]');await p.click('#ver');await snap('versions');await p.click('[data-vr=rv1909]');await w(600);
 ok((await p.textContent('.bk')).includes('Génesis')||(await p.textContent('.bk')).includes('Mateo'),'the book list turns Spanish');await snap('books');await p.click('#find');
 const find=async q=>{await p.fill('#q',q);await w(1800);return p.textContent('#res')};
 for(const[q,x]of[['Juan 3:16','Go to Juan 3:16'],['John 3:16','Go to Juan 3:16'],['san juan 3','Go to Juan 3:1'],['genesis 1','Go to Génesis 1:1'],['Salmo 23','Go to Salmo 23:1'],['1 corintios 13','Go to 1 Corintios 13:1']])ok((await find(q)).includes(x),q+' finds '+x);
 ok((await find('jehova es mi pastor')).includes('Salmo 23:1'),'search works without typing accents');ok((await p.locator('#res mark').allTextContents()).includes('Jehová'),'and marks the accented word');await snap('search');
 await p.click('#res [data-r="PSA.23.1"]');await w(900);let t=await here();ok(t.includes('Jehová es mi pastor; nada me faltará.')&&t.includes('Salmo de David.')&&t.includes('Salmo 23:1'),'Psalm 23 with its title and name');await snap('psalm');
 await to('JHN.3.16');ok((await here()).includes('Porque de tal manera amó Dios al mundo'),'John 3:16');
 await p.click('[data-act=study]');ok((await p.textContent('#sheet')).includes('Juan 3:16'),'study opens on it');const bad=await p.evaluate(()=>[...document.querySelectorAll('#sheet a')].map(a=>a.href).filter(h=>/juan/i.test(h)));ok(!bad.length,'links to other sites keep the English name');await p.click('#close');await w(300);
 await p.click('[data-tab=home]');await w(900);await snap('home');await p.click('[data-tab=foryou]');await w(1200);await snap('foryou');
 await p.evaluate(()=>{const s=JSON.parse(localStorage.stillwater);s.tr='bsb';localStorage.stillwater=JSON.stringify(s)});
 // a passage as the day's reading, first in Spanish and then in English
 for(const[tr,verse,ref,bible]of[['rv1909','Jehová es mi pastor; nada me faltará. En lugares','Salmo 23:1–3','RV1909'],['bsb','The LORD is my shepherd; I shall not want. He makes','Psalm 23:1–3','BSB']]){
  const f=tr==='bsb'?'daily.json':'daily_es.json';await p.unrouteAll();await p.route('**/'+f,async r=>{const d=await(await r.fetch()).json(),v=d.days.find(x=>x[0]==='PSA.23.1');d.days=d.days.map(()=>v);for(const k in d.special)d.special[k]=v;await r.fulfill({json:d})});
  await p.addInitScript(tr=>{if(location.protocol==='about:')return;const s=JSON.parse(localStorage.stillwater);s.tr=tr;s.day={};localStorage.stillwater=JSON.stringify(s)},tr);await p.goto('about:blank');await p.goto('http://localhost:4231/');await p.click('[data-tab=home]').catch(()=>{});await w(900);
  ok((await p.textContent('#today')).includes(verse)&&(await p.textContent('#tr')).startsWith(ref),`${bible}: Home shows the passage`);await p.click('#today');await w(1600);await snap('day-'+tr);
  const h=await p.locator('#ctx .hit sup').allTextContents();ok(h.join()==='1,2,3'&&await p.locator('#ctx span:not(.hit)').count()>0,`${bible}: all three verses stand out from the ones around them`);
  await p.evaluate(()=>{navigator.share=async d=>{window.shared=d.text||JSON.stringify(d)};document.querySelector('#ctx').scrollIntoView()});await w(500);await snap('around-'+tr);await p.evaluate(()=>document.querySelector('#amen').click());await w(700);await p.click('#fs');await w(300);ok((await p.evaluate(()=>window.shared||'')).includes(`${ref} (${bible})`),`${bible}: sharing names the right Bible`);
 }
 ok(!errs.length,'no page errors '+errs.join())
 }catch(e){console.error('FAIL',e.message);await snap('fail');process.exitCode=1}finally{console.log(n,'passed');await b.close();srv.kill()}})();
