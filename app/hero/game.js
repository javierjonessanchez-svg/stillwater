// The rules of the levels and treasures. No screens and no pictures here, so every rule can be tested.
// What someone has earned is a set of facts with dates (S.got), and everything else is worked out from it, so two phones never count anything twice.
// Nothing here ever names a private study, and nothing is ever given for prayer, swiping, sharing or inviting.
export const TIERS=['common','rare','epic','legendary','ultra'];
/* Chests are earned by what you do, never bought, and the odds of each are shown in the app. */
export const CHESTS={
  traveller:{name:'Traveller’s chest',how:'One for every day you finish',odds:[50,28,14,6,2]},
  silver:{name:'Silver chest',how:'Finish all three of the week’s missions, or go up a level',odds:[18,38,27,13,4]},
  royal:{name:'Royal chest',how:'Every fifth level, a whole study, sermon or Bible book, or all six conversations',odds:[0,15,41,31,13]},
  christmas:{name:'Christmas parcel',how:'One for every day you finish between 1 December and 6 January',odds:[34,30,20,11,5]}};
export const SLOTS=['head','body','waist','cloak','back','hand','off','feet','companion','aura'];
export const XP={d:30,p:20,c:20,k:20,m:15,q:10,y:5,t:25,e:10,hello:15};
export const KEY=/^(hello|[dpc]:\d{4}-\d\d-\d\d|q:[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}|y:[a-z0-9-]{2,24}|m:[a-z]{3,20}\.\d{1,2}|k:\d|t:[a-z]{2,12}|e:[a-z]{2,12}|[gn]:[a-z]{3}\.\d|a:(whole|group))$/;
const count=(S,k)=>Object.keys(S.got||{}).filter(x=>x.startsWith(k)).length;

/* ---------- levels ---------- */
export const need=L=>15*(L-1)*(L+1);
export const xp=S=>Object.keys(S.got||{}).reduce((n,k)=>n+(XP[k.split(':')[0]]||0),0);
export const levelAt=p=>{let L=1;while(need(L+1)<=p)L++;return L};
export const level=S=>levelAt(xp(S));
export function progress(S){const p=xp(S),L=levelAt(p),a=need(L),b=need(L+1);return{level:L,xp:p,part:(p-a)/(b-a),left:b-p}}

/* Titles are a set to choose from, not a ranking. */
export const TITLES=[['gleaner','Gleaner',1],['shepherd','Shepherd',3],['fisherman','Fisherman',5],['tentmaker','Tentmaker',7],['builder','Builder',9],['scribe','Scribe',11],['watchman','Watchman',13],['cupbearer','Cupbearer',15],['musician','Musician',17],['standard','Standard-bearer',19],['captain','Captain',20],['vinedresser','Vinedresser',22],['potter','Potter',24],['doorkeeper','Doorkeeper',25],['navigator','Navigator',27],['steward','Steward',30]];
export const titles=S=>TITLES.filter(t=>t[2]<=level(S));
export const BANNERS=[['mist','Morning mist',1],['dawn','Dawn',3],['sea','Open sea',5],['desert','Desert',7],['forest','Forest',9],['night','Night',11],['storm','Storm',13],['rose','Rose sky',15],['gold','Golden hour',17]];
export const banners=S=>BANNERS.filter(t=>t[2]<=level(S));

/* ---------- attributes: what you did, and a line that says so ---------- */
const days=S=>Object.keys(S.done||{}).sort();
export const returns=S=>{const d=days(S).map(k=>Date.parse(k+'T12:00Z')/864e5);return d.filter((x,i)=>i&&x-d[i-1]>1).length};
const plural=(n,a,b=a+'s')=>`${n} ${n===1?a:b}`;
export function stats(S){const f=(p,k)=>Math.min(20,1+Math.floor(Math.sqrt(p/k))),c=k=>count(S,k),r=returns(S),D=days(S).length;return[
  {id:'str',name:'Strength',n:f(c('d:')+c('c:'),1.5),why:`${plural(c('d:'),'devotional')} and ${plural(c('c:'),'day')} with a whole chapter`},
  {id:'wis',name:'Wisdom',n:f(c('q:')+c('p:')+2*c('m:'),1.5),why:`${plural(c('q:'),'question')} right, ${plural(c('p:'),'plan day')}, ${plural(c('m:'),'sermon part')}`},
  {id:'cou',name:'Courage',n:f(3*c('k:')+c('t:')+2*Math.min(10,r),.25),why:`${plural(c('k:'),'practice conversation')}, ${plural(c('t:'),'treasure')}, came back ${r===1?'once':r+' times'}`},
  {id:'end',name:'Endurance',n:f(D,1),why:`${plural(D,'day')} finished, all time`}]}
export function tags(S){const s=Object.fromEntries(stats(S).map(x=>[x.id,x.n])),o=[];
  if(s.wis>=10)o.push(['berean','the Berean']);if(s.cou>=10)o.push(['bold','the Bold']);if(s.end>=10)o.push(['steadfast','the Steadfast']);if(count(S,'t:')>=14)o.push(['seeker','the Seeker']);if(S.got?.['e:raven'])o.push(['raven','the Raven-fed']);if(returns(S))o.push(['returned','the Returned']);return o}

/* ---------- what someone owns ---------- */
const DEEDS={study:S=>!!S.got?.['a:whole'],group:S=>!!S.got?.['a:group'],talks:S=>count(S,'k:')>=6,sermon:(S,parts)=>Object.entries(parts||{}).some(([id,n])=>count(S,`m:${id}.`)>=n)};
export function owns(S,it,parts){const[a,b]=it.src.split(':');
  return a==='start'||(a==='gift'?!!S.got?.hello:a==='level'?level(S)>=+b:a==='riddle'?!!S.got?.['t:'+it.id]:a==='egg'?!!S.got?.['e:'+b]:a==='deed'?DEEDS[b](S,parts):!!S.loot?.[it.id])}
export const owned=(S,items,parts)=>items.filter(i=>owns(S,i,parts));

/* ---------- the week's three missions. They come from the dates of what you did, so there is nothing to claim or miss ---------- */
export const dayNo=k=>Math.round(Date.parse(k+'T12:00Z')/864e5-.5); // whole days, whatever the time zone
const iso=n=>new Date(n*864e5+432e5).toISOString().slice(0,10);
export const monday=n=>n-((n+3)%7);
const POOL=[
  [['days',4,'Finish 4 days'],['days',5,'Finish 5 days'],['d:',3,'Do 3 devotionals'],['d:',4,'Do 4 devotionals']],
  [['c:',2,'Read a whole chapter on 2 days'],['c:',3,'Read a whole chapter on 3 days'],['p:',2,'Do 2 days of a plan or study'],['p:',3,'Do 3 days of a plan or study']],
  [['q:',2,'Get 2 quiz questions right'],['m:',1,'Listen to a part of a sermon'],['y:',1,'Read a story to the end'],['c:',1,'Read one whole chapter'],['t:',1,'Find a hidden treasure']]];
/* Some things run out (quizzes, stories, treasures). When there are none left to do, that mission becomes a chapter. */
/* hunt: whether treasures can be found now. They belong to the character, which waits for its pictures */
export function missions(S,at,hunt=true){const m=monday(at),in7=n=>n>=m&&n<m+7,w=Math.floor((m+3)/7);
  const did=k=>k==='days'?Object.keys(S.done||{}).filter(d=>in7(dayNo(d))).length:Object.entries(S.got||{}).filter(([x,v])=>x.startsWith(k)&&in7(x[1]===':'&&'dpc'.includes(x[0])?dayNo(x.slice(2)):v)).length;
  return POOL.map((q,i)=>{let[k,n,t]=q[(w*(i+1)+i)%q.length];const left={'q:':40,'y:':18,'m:':32,'t:':14}[k];if(k==='t:'&&!hunt||left&&Object.entries(S.got||{}).filter(([x,v])=>x.startsWith(k)&&v<m).length>left-n)[k,n,t]=['c:',1,'Read one whole chapter'];const h=Math.min(n,did(k));return{text:t,have:h,of:n,done:h>=n}})}

/* ---------- chests ---------- */
const inXmas=k=>/-12-/.test(k)||/-01-0[1-6]$/.test(k);
export const kindOf=key=>({d:'traveller',n:'christmas',w:'silver',l:'silver',r:'royal'})[key[0]];
export function chests(S,chaptersOf={},parts={}){const open=new Set(Object.values(S.loot||{})),L=level(S),D=days(S),q=[];
  for(const d of D){if(inXmas(d))q.push('n:'+d);q.push('d:'+d)}
  for(let i=2;i<=L;i++)q.push(i%5?'l:'+i:'r:l'+i);
  const weeks=new Set([...D.map(dayNo),...Object.entries(S.got||{}).map(([k,v])=>/^[dpc]:/.test(k)?dayNo(k.slice(2)):v)].filter(n=>n>2e4).map(monday));
  for(const m of[...weeks].sort())if(missions(S,m).every(x=>x.done))q.push('w:'+iso(m));
  if(S.got?.['a:whole'])q.push('r:whole');if(S.got?.['a:group'])q.push('r:group');if(count(S,'k:')>=6)q.push('r:talks');
  for(const id in parts)if(count(S,`m:${id}.`)>=parts[id])q.push('r:s'+id);
  for(const b in S.read||{})if(chaptersOf[b]>=4&&Object.keys(S.read[b]).length>=chaptersOf[b])q.push('r:b'+b);
  return q.filter(k=>!open.has(k))}
/* A fair draw: nothing repeats, the very first chest is at least rare, and every tenth is at least epic. */
export function draw(S,items,kind='traveller',rnd=Math.random){
  const pool=items.filter(i=>i.src==='chest'&&!S.loot?.[i.id]&&(kind==='christmas')===(i.season==='christmas'));if(!pool.length)return null;
  const n=Object.keys(S.loot||{}).length,least=n===0?1:(n+1)%10===0?2:0;
  let r=rnd()*100,t=0;while(t<4&&(r-=CHESTS[kind].odds[t])>=0)t++;t=Math.max(t,least);
  // when a tier has run out, look upwards first so running out is never a disappointment
  for(const k of[...TIERS.slice(t),...TIERS.slice(0,t).reverse()]){const q=pool.filter(i=>i.tier===k);if(q.length)return q[Math.min(q.length-1,Math.floor(rnd()*q.length))]}
  return null}

/* ---------- treasures hidden in the Bible ---------- */
export const RIDDLES=[
  ['dove','GEN.8.11','Sent out three times. The second time, she came home with something green.','Genesis'],
  ['mites','MRK.12.42','The biggest gift in the temple that day was also the smallest.','Mark'],
  ['goliath','1SA.21.9','A priest kept a giant’s sword wrapped in a cloth. “There is none like it,” said the one who took it.','1 Samuel'],
  ['fish','MAT.17.27','Peter owed tax. The money was swimming.','Matthew'],
  ['cord','JOS.2.18','The wall fell. One window had something scarlet tied in it.','Joshua'],
  ['axe','2KI.6.6','It was borrowed, it was iron, and it was at the bottom of the river. Then it wasn’t.','2 Kings'],
  ['mantle','2KI.2.13','A whirlwind took the teacher. This was left on the ground for the student.','2 Kings'],
  ['torchjar','JDG.7.16','Three hundred men hid their light inside the crockery.','Judges'],
  ['veil','EXO.34.29','He came down the mountain shining, and nobody had told him.','Exodus'],
  ['dagger','JDG.3.16','A left-handed man went to pay the king. He had something under his cloak.','Judges'],
  ['troas','2TI.4.13','Winter was coming, he was in prison, and his cloak was at Carpus’s house.','2 Timothy'],
  ['almond','NUM.17.8','Twelve sticks were left in a tent overnight. By morning one of them had almonds on it.','Numbers'],
  ['snowboots','2SA.23.20','Snow, a pit, and a lion at the bottom. Most people would go home.','2 Samuel'],
  ['orion','JOB.38.31','God asked Job whether he could undo it. Look up on a winter night: it’s still fastened.','Job']];
const ALSO={'1CH.11.22':'snowboots'};
export const hiddenAt=(S,ref)=>{const id=RIDDLES.find(r=>r[1]===ref)?.[0]||ALSO[ref];return id&&!S.got?.['t:'+id]?id:''};
export const riddles=S=>RIDDLES.filter(r=>!S.got?.['t:'+r[0]]).slice(0,3);

/* ---------- the look ---------- */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),ID=/^[a-z][a-z0-9_]{1,23}$/;
export const LOOK={};export const setLook=o=>Object.assign(LOOK,o); // the choices the artwork offers: {skin:[ids],hair:[ids],...}
const word=v=>typeof v==='string'&&/^[a-z][a-zA-Z0-9]{0,15}$/.test(v)?v:undefined;
export function cleanAv(d){const o={at:0,look:{},wear:{},title:'',tag:'',banner:'',share:false};if(!isObj(d))return o;
  o.at=Number.isFinite(d.at)?Math.max(0,Math.min(Date.now()+864e5,d.at)):0;
  if(isObj(d.look))for(const k of['skin','hair','hairColor','eyes','beard','glasses','aid'])if(word(d.look[k]))o.look[k]=d.look[k];
  if(isObj(d.wear))for(const k of SLOTS)if(typeof d.wear[k]==='string'&&ID.test(d.wear[k]))o.wear[k]=d.wear[k];
  if(TITLES.some(t=>t[0]===d.title))o.title=d.title;if(word(d.tag))o.tag=d.tag;if(word(d.banner))o.banner=d.banner;if(word(d.frame))o.frame=d.frame;if(Array.isArray(d.show))o.show=d.show.filter(word).slice(0,3);o.share=d.share===true;return o}
export const cleanGot=d=>{const o={};if(isObj(d))for(const k of Object.keys(d))if(KEY.test(k))o[k]=Number.isInteger(d[k])&&d[k]>1&&d[k]<1e5?d[k]:1;return o}
/* the earlier date wins, so doing something again on another phone never moves it to a new week */
export const mergeGot=(a={},b={})=>{const o={...a};for(const k in b)o[k]=o[k]>1&&b[k]>1?Math.min(o[k],b[k]):Math.max(o[k]||1,b[k]);return o};
export const cleanLoot=d=>{const o={};if(isObj(d))for(const k of Object.keys(d))if(ID.test(k)&&typeof d[k]==='string'&&/^([dnw]:\d{4}-\d\d-\d\d|l:\d{1,3}|r:(l\d{1,3}|whole|group|talks|b[1-3A-Z]{3}|s[a-z]{3,20}))$/.test(d[k]))o[k]=d[k];return o};
/* two phones may have opened the same chest: both keep what they got */
export const mergeLoot=(a={},b={})=>{const o={...a};for(const k in b)if(!o[k]||b[k]<o[k])o[k]=b[k];return o};
export const wearing=(S,items,parts)=>{const o={};for(const s in S.av?.wear||{}){const it=items.find(i=>i.id===S.av.wear[s]);if(it&&it.slot===s&&owns(S,it,parts))o[s]=it.id}return o};

/* people who were already using the app keep what they did */
export function backfill(S){const g=S.got??={};for(const k in S.day||{})g['d:'+k]=1;for(const id in S.ser||{})for(const i in S.ser[id].d||{})g[`m:${id}.${i}`]=1;for(const i in S.prac||{})g['k:'+i]=1;for(const k of Object.values(S.plan?.done||{}))if(/^\d{4}-\d\d-\d\d$/.test(k))g['p:'+k]=1;S.got=cleanGot(g)}

/* ---------- what friends see: the character and what it wears. Never points, dates, attributes or reasons ---------- */
export function card(S,items,parts){const T=titles(S),a=S.av,own=owned(S,items,parts).filter(i=>i.src!=='start'&&i.src!=='gift').sort((x,y)=>TIERS.indexOf(y.tier)-TIERS.indexOf(x.tier));
  return{v:1,l:level(S),t:T.some(t=>t[0]===a.title)?a.title:'gleaner',g:tags(S).some(t=>t[0]===a.tag)?a.tag:'',b:banners(S).some(t=>t[0]===a.banner)?a.banner:'mist',k:{...a.look},w:wearing(S,items,parts),i:own.slice(0,8).map(i=>i.id)}}
/* a friend's card comes from outside, so every value is looked up in our own lists */
export function readCard(d,items){if(!isObj(d)||d.v!==1)return null;const c=cleanAv({look:d.k,wear:d.w}),w={};for(const s in c.wear){const it=items.find(i=>i.id===c.wear[s]&&i.slot===s);if(it)w[s]=it.id}
  const TAG={berean:'the Berean',bold:'the Bold',steadfast:'the Steadfast',seeker:'the Seeker',raven:'the Raven-fed',returned:'the Returned'};
  return{level:Number.isInteger(d.l)?Math.max(1,Math.min(999,d.l)):1,title:TITLES.find(t=>t[0]===d.t)?.[1]||'Gleaner',tag:Object.hasOwn(TAG,String(d.g))?TAG[d.g]:'',banner:BANNERS.some(t=>t[0]===d.b)?d.b:'mist',look:c.look,wear:w,items:(Array.isArray(d.i)?d.i:[]).slice(0,8).map(k=>items.find(i=>i.id===k)).filter(Boolean)}}
