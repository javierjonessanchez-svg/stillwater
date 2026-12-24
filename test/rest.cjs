// The stopping card in For You, and what may never count towards growth.
const {chromium,devices}=require('playwright'),{spawn}=require('child_process'),path=require('path'),assert=require('assert');
(async()=>{const srv=spawn('node',[path.join(__dirname,'../serve.mjs')],{env:{...process.env,PORT:4243}});await new Promise(r=>srv.stdout.once('data',r));
 const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});let n=0;const ok=(x,m)=>{assert(x,m);n++;console.log('ok',m)};
 try{await c.addInitScript(()=>{globalThis.STILLWATER_TEST={url:''};if(localStorage.stillwater)return;const d=new Date(),k=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');localStorage.stillwater=JSON.stringify({v:2,started:true,mode:'foryou',rpg:'on',done:{[k]:1}})});const p=await c.newPage();p.setDefaultTimeout(8000);await p.goto('http://localhost:4243/');await p.waitForTimeout(800);
 const kind=()=>p.evaluate(()=>{const f=document.querySelector('#feed'),e=f.children[Math.round(f.scrollTop/f.clientHeight)];return e?.className.match(/k-(\w+)/)?.[1]}),down=async()=>{await p.evaluate(()=>{const f=document.querySelector('#feed');f.scrollTo({top:(Math.round(f.scrollTop/f.clientHeight)+1)*f.clientHeight,behavior:'instant'})});await p.waitForTimeout(650)};
 const open=async()=>{await p.reload();await p.waitForTimeout(900);await p.click('[data-tab=foryou]');await p.waitForTimeout(700)};await open();
 let at=-1;for(let i=0;i<8&&at<0;i++){if(await kind()==='rest')at=i;else{if(i<2)await p.click('[data-act=like]');await p.waitForTimeout(300);await down()}}
 ok(at>0&&at<=4,'the stopping card comes within a few cards, even after likes: card '+at);
 let more=0;for(let i=0;i<10;i++){await down();if(await kind()==='rest')more++}ok(!more,'and only once');
 await open();more=0;for(let i=0;i<8;i++){if(await kind()==='rest')more++;await down()}ok(!more,'and not again when the app is reopened the same day');
 const id=()=>p.evaluate(()=>{const f=document.querySelector('#feed');return f.children[Math.round(f.scrollTop/f.clientHeight)].dataset.id}),counted=()=>p.evaluate(()=>JSON.parse(localStorage['stillwater-counted']||'[]'));
 for(let i=0;i<6&&await kind()!=='verse';i++)await down();await p.waitForTimeout(8500);ok((await counted()).includes(await id()),'a verse that was read counts for growth');
 let found=false;for(let i=0;i<70&&!(found=await kind()==='pray');i++)await down();ok(found,'a prayer card turns up');const had=(await counted()).includes(await id());await p.waitForTimeout(9000);ok(had||!(await counted()).includes(await id()),'a prayer never counts');
 }finally{await b.close();srv.kill()}console.log(n+' passed')})().catch(e=>{console.error('FAILED:',e.message);process.exit(1)});
