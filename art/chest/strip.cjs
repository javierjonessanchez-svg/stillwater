// film strips with a frozen clock: node strip.cjs out "kind:tier,kind:tier" w h query mode(std|ant|hit|drop|skip)
const {chromium}=require('playwright');
(async()=>{const [,,out,jobs,w=393,h=852,query='',mode='std']=process.argv;
const b=await chromium.launch();const rows=[];
await Promise.all(jobs.split(',').map(async(job,n)=>{const[kind,tier]=job.split(':'),i=['common','rare','epic','legendary','ultra'].indexOf(tier),A=1.2+.45*i;
 const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',job,e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
 await p.clock.install({time:1e6});await p.goto('http://localhost:4630/chest/demo.html'+query);await p.waitForFunction(()=>window.play,null,{timeout:5000});await p.clock.pauseAt(2e6);await p.evaluate(([t,k])=>{document.querySelector('#snd').checked=false;play(t,k)},[tier,kind]);
 const shots=[];let c=0;const go=async l=>{for(const x of l){await p.clock.runFor(Math.max(1,Math.round((x-c)*1000)));c=x;shots.push(await p.screenshot())}};
 if(mode==='drop')await go([.1,.3,.42,.5,.7,.9,1.4,1.9,2.05,2.3]);
 else{await go([1.6]);await p.click('.cx-open',{force:true,noWaitAfter:true});c=0;
  if(mode==='ant')await go(Array.from({length:9},(_,k)=>A-.62+k*.11));
  else if(mode==='hit')await go([A+.04,A+.1,A+.2,A+.4,A+.52,A+.62,A+.72,A+.9,A+1.4]);
  else if(mode==='skip'){await go([.5]);await p.mouse.click(w/2,80);c=0;await go([.03,.1,.2,.35,.5,.7,1,1.6])}
  else await go(i===4?[A-1.1,A-.3,A+.08,A+.3,A+.8,A+1.3,A+1.52,A+1.75,A+4]:[A*.35,A-.3,A-.04,A+.07,A+.2,A+.42,A+.75,A+1.1,A+3])}
 rows[n]=shots.map(s=>s.toString('base64'));await p.close()}))
const n=rows[0].length,W=Math.floor(2000/n),p=await b.newPage({viewport:{width:W*n,height:Math.round(W*h/w)*rows.length}});
await p.setContent(`<body style="margin:0;font-size:0;background:#000">${rows.map(r=>`<div style="display:flex">${r.map(s=>`<img style="width:${W}px" src="data:image/png;base64,${s}">`).join('')}</div>`).join('')}`);await p.screenshot({path:out,fullPage:true});await b.close()})()
