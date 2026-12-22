// Stillwater widget for the free iPhone app Scriptable.
// This copy can read your streak and your groups' daily check marks. Keep it to yourself.
const KIND='__KIND__',HOME='__HOME__',API='__API__',PUBLIC='__PUBLIC__',KEY='__KEY__';
const INK=[[5,'7A2E33','571C24'],[17,'6A481D','4B3010'],[22,'24407F','152A5C'],[39,'5A2C63','3D1945'],[43,'1F6650','124536'],[44,'1E6070','11424F'],[65,'2F5676','1B3A56'],[66,'7C2A4A','581730']];
const BOOKS='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const fm=FileManager.local(),now=new Date(),two=n=>String(n).padStart(2,'0'),TODAY=`${now.getFullYear()}-${two(now.getMonth()+1)}-${two(now.getDate())}`;
const path=n=>fm.joinPath(fm.documentsDirectory(),n);
async function load(name,req){ // fresh if possible, otherwise the last copy
  try{req.timeoutInterval=8;const d=await req.loadJSON();if(req.response?.statusCode>=400||!d||d.message)throw 0;fm.writeString(path(name),JSON.stringify({day:TODAY,d}));return{d,day:TODAY}}catch(e){}
  try{if(fm.fileExists(path(name)))return JSON.parse(fm.readString(path(name)))}catch(e){}return null}
async function status(){if(!KEY)return null;const r=new Request(API+'/rest/v1/rpc/widget');r.method='POST';r.headers={'Content-Type':'application/json',apikey:PUBLIC};r.body=JSON.stringify({key:KEY,day:TODAY});
  const s=await load('stillwater-status.json',r);if(!s)return null;if(s.day!==TODAY){s.d.done=false;s.d.groups.forEach(g=>g.people.forEach(p=>p.done=false))}return s.d} // yesterday's ticks don't count today
const size=config.widgetFamily||'medium',lock=size.startsWith('accessory'),small=size==='small',large=size==='large'||size==='extraLarge',w=new ListWidget(),cream=new Color('FBF7EC');
const days=n=>`${n} ${n===1?'day':'days'}`;
function put(to,s,font,o=1){const t=to.addText(s);t.font=font;if(!lock)t.textColor=cream;t.textOpacity=o;t.minimumScaleFactor=.6;return t}
function water(ink,level){const g=new LinearGradient(),y=Math.max(.02,Math.min(.98,1-level));g.colors=[ink[1],ink[1],ink[2],ink[2]].map(c=>new Color(c));g.locations=[0,y-.01,y+.01,1];w.backgroundGradient=g;w.setPadding(16,16,14,16)}
const bold=n=>Font.semiboldSystemFont(n),plain=n=>Font.systemFont(n),serif=n=>new Font('Georgia',n);
const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,2),soon=new Date(+now+20*6e4);
w.refreshAfterDate=KEY&&soon<midnight?soon:midnight;
if(KIND==='group'){
  w.url=HOME+'#friends';const s=await status(),want=String(args.widgetParameter||'').trim().toLowerCase(),g=s&&(s.groups.find(x=>x.name.toLowerCase()===want)||s.groups[0]);
  if(!g){if(!lock)water(INK[4],.3);put(w,s?'Join or start a group in Stillwater.':'Can’t reach your group. If you turned widgets off, copy this one again.',plain(13)).lineLimit=4}
  else{const done=g.people.filter(p=>p.done),left=g.people.filter(p=>!p.done),n=g.people.length,all=!left.length;
    if(size==='accessoryInline')put(w,`${done.length} of ${n} read today`,plain(12));
    else if(size==='accessoryCircular'){put(w,`${done.length}/${n}`,bold(18)).centerAlignText();put(w,'read',plain(10)).centerAlignText()}
    else if(lock){put(w,`${done.length} of ${n} finished`,bold(13)).lineLimit=1;put(w,all?'Everyone has read today':'Waiting on '+left.map(p=>p.you?'you':p.name).join(', '),plain(12)).lineLimit=2}
    else{water(INK[4],done.length/n);
      const h=w.addStack();h.centerAlignContent();put(h,g.name,bold(small?14:16)).lineLimit=1;h.addSpacer();put(h,small?`${done.length}/${n}`:`${done.length} of ${n}`,bold(small?13:15)).lineLimit=1;w.addSpacer(small?6:8);
      const cols=size==='medium'?2:1,rows=large?10:size==='medium'?4:3,order=[...left,...done],room=cols*rows,show=order.slice(0,order.length>room?room-1:room),box=w.addStack();
      for(let c=0;c<cols;c++){const v=box.addStack();v.layoutVertically();v.spacing=5;for(const p of show.slice(c*rows,(c+1)*rows)){const r=v.addStack();r.centerAlignContent();r.spacing=6;const i=r.addImage(SFSymbol.named(p.done?'checkmark.circle.fill':'circle').image);i.imageSize=new Size(16,16);i.tintColor=cream;put(r,(p.you?'You':p.name)+(p.streak>1&&!small?`  ${p.streak}`:''),p.done?plain(14):bold(14),p.done?.8:1).lineLimit=1}
        if(c===Math.floor(show.length/rows)&&order.length>room)put(v,`and ${order.length-show.length} more`,plain(12),.8);if(c<cols-1)box.addSpacer()}
      w.addSpacer();put(w,all?'Everyone has read today':g.streak?`${days(g.streak)} together`:'Not everyone has read yet',plain(12),.9).lineLimit=1}}
}else{
  const l=await load('stillwater-daily.json',new Request(HOME+'data/daily.json')),s=await status();
  function dayVerse(D,now){const y=now.getFullYear(),m=now.getMonth()+1,d=now.getDate(),T=(a,b)=>Date.UTC(y,a-1,b)/864e5,t=T(m,d),
  a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,q=h+l-7*Math.floor((a+11*h+22*l)/451)+114,
  nth=(mo,w,n)=>{const f=new Date(Date.UTC(y,mo-1,1)).getUTCDay();return T(mo,1+(w-f+7)%7+7*(n-1))},two=n=>String(n).padStart(2,'0'),S=D.special;
  return S['E'+(t-T(Math.floor(q/31),q%31+1))]||(t===nth(5,0,2)&&S.MO)||(t===nth(6,0,3)&&S.FA)||(t===nth(11,4,4)&&S.TH)||S[two(m)+'-'+two(d)]||D.days[(t-T(1,1)+y*97)%D.days.length]}
  const[id,text,ref]=l?.d?.days?dayVerse(l.d,now):['PSA.46.10','“Be still and know that I am God.”','Psalm 46:10'],i=BOOKS.indexOf(id.split('.')[0]),n=s?.streak||0;w.url=HOME+'#'+id;
  const line=!s?'':s.done?`${days(n)}, done today`:n?`${days(n)}, read to keep it`:'Read today to start a streak';
  if(size==='accessoryInline')put(w,s?`${days(n)} in a row`:ref,plain(12));
  else if(size==='accessoryCircular'){put(w,s?String(n):'✦',bold(22)).centerAlignText();put(w,s?(n===1?'day':'days'):'verse',plain(10)).centerAlignText()}
  else if(lock){put(w,s?line:ref,bold(12)).lineLimit=1;put(w,text,plain(12)).lineLimit=2}
  else{water(INK.find(x=>i<x[0]),s?(s.done?.55:.2):.33);
    if(s&&!small){const h=w.addStack();h.centerAlignContent();const f=h.addImage(SFSymbol.named(s.done?'checkmark.circle.fill':'circle').image);f.imageSize=new Size(16,16);f.tintColor=cream;h.addSpacer(6);put(h,line,bold(13)).lineLimit=1;w.addSpacer(8)}
    put(w,text,serif(small?14:large?27:18)).minimumScaleFactor=.5;w.addSpacer();
    put(w,small&&s?`${days(n)}${s.done?' ✓':''}`:ref,bold(small?13:large?15:12),.9).lineLimit=1}}
if(config.runsInWidget||config.runsInAccessoryWidget)Script.setWidget(w);else await w.presentMedium();
Script.complete();
