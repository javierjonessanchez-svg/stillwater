// The Navigators' plan: four readings a day, 25 days a month, the rest of the month free to catch up. Readings: data/navigators.json, one line a day.
// A plan is {id:'nav',start,cols,see,done}; done['12.2'] is the third reading of the 13th day.
import {planPage} from './planpage.js';
export const COLS=['Gospels','Acts and letters','Psalms and wisdom','History and prophets'];
const GONE={'MRK.11.26':25}; // some versions leave this verse out, so the one before it ends the reading
const DAY=864e5,cut=s=>s.split('-').map(Number),utc=s=>Date.parse(s+'T00:00:00Z');
const turn=(start,k)=>{const[y,m,d]=cut(start),last=new Date(Date.UTC(y,m+k,0)).getUTCDate();return Date.UTC(y,m-1+k,Math.min(d,last))}; // the start of month k, for a start on the 31st too
export function where(start,today){const t=utc(today),s=utc(start);if(t<s)return{m:0,d:1,free:0,wait:Math.round((s-t)/DAY),over:false};
  let m=0;while(m<12&&turn(start,m+1)<=t)m++;if(m>11)return{m:11,d:25,free:0,wait:0,over:true};
  const d=Math.round((t-turn(start,m))/DAY)+1,len=Math.round((turn(start,m+1)-turn(start,m))/DAY);return{m,d,free:d<=25?len-25:len-d+1,wait:0,over:false}}
export const finished=(p,i)=>p.cols.every(c=>p.done[i+'.'+c]);
export function look(p,today){const w=where(p.start,today),now=w.over?300:w.wait?0:w.m*25+Math.min(w.d-1,25),missed=[];let next=300;
  for(let i=299;i>=0;i--)if(!finished(p,i)){next=i;if(i<now)missed.unshift(i)}
  return{...w,today:w.over||w.d>25?null:now,missed,next,read:Object.keys(p.done).filter(k=>p.cols.includes(+k.split('.')[1])).length,all:300*p.cols.length}}
/* the last verse of a reading ticks it. Gives back [day, column], or null */
export function mark(Y,p,x,day){for(let i=0;i<300;i++)for(const c of p.cols){const r=Y[i][c];if(r[0]===x.b&&r[3]===x.c&&(r[4]===x.v||GONE[`${r[0]}.${r[3]}.${r[4]}`]===x.v)){if(p.done[i+'.'+c])return null;p.done[i+'.'+c]=day;return[i,c]}}return null}
export const janFirst=today=>{const[y,m]=cut(today);return`${m<3?y:y+1}-01-01`};
/* every day of the year, for the strip of days: i is the reading day (0 to 299), or null on the free days at the end of a month */
export function calendar(start){const out=[];for(let m=0;m<12;m++){const a=turn(start,m),n=Math.round((turn(start,m+1)-a)/DAY);for(let d=0;d<n;d++)out.push({m,i:d<25?m*25+d:null,date:new Date(a+d*DAY).toISOString().slice(0,10)})}return out}
/* the chapters of day k, when n chapters are spread over so many days: never more than one apart from day to day */
export const share=(n,days,k)=>[Math.floor(k*n/days),Math.floor((k+1)*n/days)];
export const spot=i=>`Month ${Math.floor(i/25)+1}, day ${i%25+1}`;

export function yearPlan(x){const{S,save,open,show,put,bind,esc,get,goTo,guard,toast,fail,B,dayKey,who,wireWho,stop,earn,ring}=x;let Y=null,month=0;
  const load=async()=>Y??=await get('navigators.json'),on=()=>S.plan?.id==='nav';
  const name=([b,c,v,c2,v2])=>{const n=B[b].one,full=v===1&&v2===B[b].ch[c2-1],one=B[b].ch.length===1;if(full)return one?n:`${n}${b==='PSA'&&c!==c2?'s':''} ${c}${c2!==c?'–'+c2:''}`;return one?`${n} ${v}–${v2}`:`${n} ${c}:${v}–${c2!==c?c2+':':''}${v2}`};
  const nice=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4 8-9"/></svg>';
  const list=i=>`<div class="rdg">${S.plan.cols.map(c=>{const r=Y[i][c],n=esc(name(r)),d=!!S.plan.done[i+'.'+c];return`<div><button class="rtk" data-tk="${i}.${c}" aria-pressed="${d}" aria-label="${n}, read">${tick}</button><button class="rgo" data-go="${i}.${c}"><b>${n}</b><span class="mute">${COLS[c]}</span></button></div>`}).join('')}</div>`;
  const off=key=>{const p=S.plan,i=+key.split('.')[0],was=finished(p,i);if(p.done[key])delete p.done[key];else p.done[key]=dayKey();if(finished(p,i)&&!was)earn('p:'+dayKey());save()};
  /* a day opened from the long list, read one passage after another (planread.js) */
  const dayOf=i=>({title:'Bible in a year',label:`day ${i+1}`,back:'Back to the readings',tick:off,more:()=>null,items:()=>S.plan.cols.map(c=>({key:i+'.'+c,part:Y[i][c],name:name(Y[i][c]),done:!!S.plan.done[i+'.'+c]})),note:()=>{const l=look(S.plan,dayKey());return`${l.read.toLocaleString('en-GB')} of ${l.all.toLocaleString('en-GB')} readings`}});
  const wire=()=>{bind('[data-go]',b=>x.readOn(dayOf(+b.dataset.go.split('.')[0]),b.dataset.go));bind('[data-tk]',b=>{const k=b.dataset.tk,i=+k.split('.')[0],was=finished(S.plan,i);if(S.plan.done[k])delete S.plan.done[k];else S.plan.done[k]=dayKey();const now=finished(S.plan,i);if(now&&!was)earn('p:'+dayKey());save();b.setAttribute('aria-pressed',!!S.plan.done[k]);navigator.vibrate?.(8);if(now!==was)setTimeout(()=>{if(b.isConnected)show()},350)})};
  /* the plan's own page (planpage.js draws it): a strip with every day of the year, and the readings of the day you choose */
  const PAINT=['mountain','lake','olive','road','shore','cloud','desert','dusk','mountain','olive','rain','lake'],short=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  function page(push=true){planPage(x,{push,title:'Bible in a year',by:'The Navigators’ plan',ready:load,on,
    make(){const p=S.plan,l=look(p,dayKey()),cal=calendar(p.start),at=i=>cal.findIndex(d=>d.i===i),old=l.missed[0]??null,all=l.next===300,now=l.over||l.wait?-1:cal.findIndex(d=>d.date===dayKey());
      return{days:cal.map((d,k)=>({n:d.i===null?'':d.i+1,sub:short(d.date),long:nice(d.date),rest:d.i===null,now:k===now,paint:PAINT[d.m]})),total:300,
        first:all?299:l.today!==null&&!l.over&&(!finished(p,l.today)||old===null)?at(l.today):old!==null?at(old):Math.max(0,now),
        done:k=>cal[k].i===null||finished(p,cal[k].i),readings:k=>cal[k].i===null?[]:p.cols.map(c=>{const i=cal[k].i,r=Y[i][c];return{key:i+'.'+c,part:r,name:name(r),about:COLS[c],done:!!p.done[i+'.'+c]}}),
        behind:l.missed.length,oldest:old===null?-1:at(old),next:all?-1:at(l.next),read:l.read,all:l.all,
        say:k=>all?'Every reading is done. Thank God for what He showed you.':l.wait?`Your plan starts ${nice(p.start)}. You can read ahead any time.`:l.over&&old!==null?'The year is over, and the rest still waits for you.':cal[k].i===null?old!==null?'A free day, to catch up or to rest.':'A free day. Nothing to read.':''}},
    tick:off,
    foot:`<button class="row" id="yall"><b>All the readings</b><span class="mute">Tick off what you read on paper, or read ahead</span></button>`,
    licence:`<p class="mute src">Bible Reading Plan ©2005 The Navigators. All rights reserved. Adapted from the Discipleship Journal Bible Reading Plan. The Navigators allow unlimited copies for non-commercial use. <a href="https://www.navlink.org/bible-reading-plans" target="_blank" rel="noopener noreferrer">navlink.org</a></p>`,
    wire(){bind('#yall',()=>{const l=look(S.plan,dayKey());month=Math.floor(Math.min(299,l.today??l.next)/25);every()})}})}
  function every(){open('All the readings',()=>{if(!on()||!Y)return;put(`<div class="chips" role="group" aria-label="Month">${[...Array(12)].map((_,i)=>`<button data-mo="${i}" aria-label="Month ${i+1}" aria-pressed="${i===month}">${i+1}</button>`).join('')}</div>${[...Array(25)].map((_,d)=>`<h3>Day ${d+1}</h3>${list(month*25+d)}`).join('')}`);wire();bind('[data-mo]',b=>{month=+b.dataset.mo;x.top();show()})},true)}
  /* reading in the Bible */
  function read(v){if(!on()||!Y)return;const p=S.plan,r=mark(Y,p,v,dayKey());if(!r)return;const[i]=r,rest=p.cols.find(c=>!p.done[i+'.'+c]);save();
    if(rest===undefined){earn('p:'+dayKey());toast(`${spot(i)} is done.`,4000)}else{const q=Y[i][rest],go=()=>goTo(`${q[0]}.${q[1]}.${q[2]}`);go.label='Next';toast(`Read. Next: ${name(q)}`,6000,false,go)}}
  async function card(){if(!on())return'';await load();if(!on())return'';const l=look(S.plan,dayKey()),i=l.today!==null&&!finished(S.plan,l.today)?l.today:l.missed[0]??null;
    return`<button class="plan" id="ypc"><span class="mute">Bible in a year</span><b>${l.wait?`Starts ${nice(S.plan.start)}`:i===null?l.next===300?'Finished':'Up to date':spot(i)}</b><span>${i===null?'Nothing waiting for you':S.plan.cols.filter(c=>!S.plan.done[i+'.'+c]).map(c=>esc(name(Y[i][c]))).join(', ')}</span></button>`}
  return{page,read,card,load,on,next:()=>on()?look(S.plan,dayKey()):null}}
