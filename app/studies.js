// Day-by-day studies: on your own for what you're facing, or with a group where everyone gets the same part each day.
import {NEEDS,HELP} from './needs.js';
const BOOKS=[['JAS','James'],['PHP','Philippians'],['RUT','Ruth'],['MRK','Mark'],['JHN','John'],['ACT','Acts'],['PRO','Proverbs']];
const OPEN=['What stood out to you, or puzzled you?','What does this chapter show you about God?','Is there something here to do, to stop, or to thank God for?','Which verse would you want to remember, and why?'];
export const dayNo=(start,today)=>Math.round((Date.parse(today)-Date.parse(start))/864e5)+1; // 1 on the first day
// Teaching is quoted, never written for the app: scholars' notes and older commentaries, chosen by tools/build_studies.py.
export function studies(x){const{AUTHORS,S,save,open,show,put,bind,toast,esc,get,text,B,guard,dayKey,finishDay,goTo,$}=x;let L=null;
  const all=async()=>L??=[...await get('studies.json'),...BOOKS.map(([b,n])=>({id:'b-'+b,t:n,s:`${B[b].ch.length} days, a chapter a day`,book:b,d:B[b].ch.map((v,i)=>[`${n} ${i+1}`,b,[[i+1,1,i+1,v]],OPEN[i%OPEN.length],'']) }))];
  const find=async id=>(await all()).find(s=>s.id===id),mine=id=>S.st[id],next=s=>{const i=s.d.findIndex((_,i)=>!mine(s.id)?.d[i]);return i<0?s.d.length:i};
  const ref=([,b,sp])=>`${b==='PSA'?'Psalm':B[b].name} `+sp.map(([c,v,c2,w],i)=>`${i&&c===sp[0][0]?'':c+':'}${v}–${c2!==c?c2+':':''}${w}`).join(', ');
  const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
  const row=(n,t,sub,on,lock)=>`<button class="row dayr${on?' on':''}" data-d="${n}" ${lock?'disabled':''}><i>${on?tick:n+1}</i><span><b>${esc(t)}</b><span class="mute">${esc(sub)}</span></span></button>`;
  async function passage([,b,sp]){let t=await text(b,S.tr).catch(()=>null),tr=S.tr.toUpperCase();const has=t&&sp.every(([c])=>t[c-1]?.length);if(!has){t=await text(b,'bsb');tr='BSB'}
    return sp.map(([c,v,c2,w])=>{let h='';for(let k=c;k<=c2;k++){const a=k===c?v:1,z=k===c2?Math.min(w,t[k-1].length):t[k-1].length;if(c2!==c)h+=`<b class="cn">${k}</b>`;for(let i=a;i<=z;i++)h+=`<sup>${i}</sup>${esc(t[k-1][i-1]||'')} `}return`<p>${h}</p>`}).join('')+`<p class="mute">${tr}</p>`}

  /* one study: its days, on your own */
  function study(id){open('Study',async()=>{const here=guard(),s=await find(id);if(!here())return;const n=next(s),m=mine(id),N=s.d.length;
    put(`<h2 class="big1">${esc(s.t)}</h2><p>${esc(s.s)}</p>${n<N?`<button class="btn main" id="go">${m?`Open day ${n+1}`:'Start day 1'}</button>`:'<p><b>You’ve finished this one.</b></p><button class="btn main" id="re">Do it again</button>'}
    <h3></h3>${s.d.map((d,i)=>row(i,d[0],ref(d),m?.d[i])).join('')}<p class="mute">${NEEDS[id]?'This study and your answers stay on this phone, like everything about what you’re facing. ':''}Miss a day and it waits for you.</p>${HELP[NEEDS[id]?.help]?`<div class="help"><b>${esc(HELP[NEEDS[id].help][0])}</b><p>${esc(HELP[NEEDS[id].help][1])}</p></div>`:''}${m?'<button class="link" id="st0">Remove this study</button>':''}`);
    bind('#go',()=>part(s,n));bind('[data-d]',b=>part(s,+b.dataset.d));bind('#re',()=>{S.st[id]={d:{},a:m.a};save();show()});bind('#st0',()=>{if(confirm('Remove this study and your answers in it?')){delete S.st[id];save();show()}})},true)}

  /* one day of it. g: the group it's being done with */
  function part(s,i,g){const d=s.d[i],key=s.id;open(g?`Day ${i+1}`:`Day ${i+1} of ${s.d.length}`,async()=>{const here=guard(),[t,src]=await Promise.all([passage(d),get(`studies/${s.id}.json`).then(a=>a[i])]);if(!here())return;const m=mine(key),did=g?g.did.has(i+1):!!m?.d[i];
    put(`<h2 class="big1">${esc(d[0])}</h2><p class="mute">${esc(ref(d))}</p><div class="psg">${t}</div>${src.n.length?`<h3>From Bible scholars</h3>${src.n.map(([r,t])=>`<p class="sch"><b>${esc(r)}</b> ${esc(t)}</p>`).join('')}`:''}${src.q?`<blockquote class="old"><p>${esc(src.q[1])}</p><cite>${esc(AUTHORS[src.q[0]]?.[0]||'')}</cite></blockquote>`:''}<h3>Think about it</h3><p>${esc(d[3])}</p><textarea id="sa" class="field" maxlength="2000" aria-label="Your answer" placeholder="Write it down, just for you">${esc(m?.a[i]||'')}</textarea>${d[4]?`<h3>Try this</h3><p>${esc(d[4])}</p>`:''}
    <button class="btn main wide" id="dn">${did?'Done ✓':'I’ve done this day'}</button>${g?'<button class="link" id="sh">Share my answer with the group</button>':''}<button class="link" id="wh">Read the whole chapter</button><p class="mute src">Scholars’ notes: Tyndale Open Study Notes © 2023 Tyndale House Publishers, adapted as Aquifer Open Study Notes © 2026 Mission Mutual, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. Shortened here, with some references removed. Questions and things to try are Stillwater’s own.</p>`);
    const rec=()=>S.st[key]??={d:{},a:{}};
    $('#sa').oninput=e=>{rec().a[i]=e.target.value;save()};bind('#wh',()=>goTo(`${d[1]}.${d[2][0][0]}.${d[2][0][1]}`));
    bind('#sh',async b=>{const v=$('#sa').value.trim();if(!v)return $('#sa').focus();if(!confirm('Post your answer in the group’s messages, with your name?'))return;b.disabled=true;try{await g.share(`${s.t}, day ${i+1}: ${v}`.slice(0,1000),`${d[1]}.${d[2][0][0]}.${d[2][0][1]}`);toast('Shared with the group')}catch(e){toast(e.message)}b.disabled=false});
    bind('#dn',async b=>{b.disabled=true;if(g&&!did)try{await g.finish(i+1)}catch(e){b.disabled=false;return toast(e.message)}
      const last=i===s.d.length-1;if(!g)rec().d[i]=dayKey();else if(m)save();if(!did)finishDay(`study:${key}.${i}`);save();navigator.vibrate?.(12);x.pop();show();if(!did)toast(last?`You finished “${s.t}”.`:g?'Done. The group can see your check mark.':`Day ${i+1} is done. Day ${i+2} is here when you want it.`,4000)})},true)}

  /* the plan a group is on. Returns the card for the group's page and wires it */
  async function groupCard(g,C,uid){const s=g.study&&await find(g.study),st=s?await C.run('study_status',{g:g.id}):[];if(!s)return{html:'<h3>Read together</h3><button class="row" id="gp"><b>Start a plan together</b><span class="mute">Everyone gets the same part each day</span></button>',wire(){bind('#gp',()=>pick(g,C))}};
    const n=dayNo(g.study_start,dayKey()),N=s.d.length,i=Math.max(0,Math.min(n,N)-1),done=st.filter(p=>p.parts.includes(i+1)),d=s.d[i],over=n>N,soon=n<1;
    return{html:`<h3>Read together</h3><button class="plan" id="gd"><span class="mute">${esc(s.t)}</span><b>${soon?`Starts ${when(g.study_start)}`:over?'Finished':`Day ${n} of ${N}: ${esc(d[0])}`}</b><span>${soon?`First up: ${esc(d[0])}`:over?'See how it went, or choose the next one':`${esc(ref(d))}. ${done.length} of ${st.length} done`}</span></button>`,wire(){bind('#gd',()=>together(g,s,C))}}}
  const when=d=>{const k=dayNo(dayKey(),d);return k===2?'tomorrow':new Date(d+'T12:00').toLocaleDateString([],{weekday:'long'})};
  function together(g,s,C){open(s.t,async()=>{const here=guard(),st=await C.run('study_status',{g:g.id}).catch(e=>(toast(e.message),[]));if(!here())return;const n=dayNo(g.study_start,dayKey()),me=st.find(p=>p.you),did=new Set(me?.parts||[]),ctx={did,finish:k=>C.run('finish_part',{g:g.id,part:k}),share:(body,ref)=>C.add('messages',{group_id:g.id,body,ref})};
    const who=k=>{const a=st.filter(p=>p.parts.includes(k)).map(p=>p.you?'you':p.name);return a.length===st.length&&a.length>1?'Everyone’s done this':a.length?`Done: ${a.join(', ')}`:'Nobody yet'};
    put(`<p>${esc(s.s)}</p>${n>=1&&n<=s.d.length?`<button class="btn main" id="go">${did.has(n)?'Read today’s again':'Open today’s part'}</button>`:''}<h3></h3>${s.d.map((d,i)=>row(i,d[0],i+1>n?`Opens ${i+1-n===1?'tomorrow':new Date(Date.parse(g.study_start)+i*864e5+432e5).toLocaleDateString([],{weekday:'long',day:'numeric',month:'short'})}`:who(i+1),did.has(i+1),i+1>n)).join('')}
    <button class="link" id="ch">Choose a different plan</button>`);
    bind('#go',()=>part(s,n-1,ctx));bind('[data-d]',b=>part(s,+b.dataset.d,ctx));bind('#ch',()=>pick(g,C))},true)}
  function pick(g,C){open('Choose a plan',async()=>{const here=guard(),a=await all();if(!here())return;const li=f=>a.filter(f).map(s=>`<button class="row" data-s="${s.id}"><b>${esc(s.t)}</b><span class="mute">${s.book?'':`${s.d.length} days. `}${esc(s.s)}</span></button>`).join('');
    put(`<p>Everyone in the group will get the same part each day, starting today.${g.study?' This replaces the plan you’re on now.':''}</p><h3>Made for groups</h3>${li(s=>s.id.startsWith('g-'))}<h3>A book of the Bible</h3>${li(s=>s.book)}<h3>For something you’re facing together</h3>${li(s=>NEEDS[s.id])}`);
    bind('[data-s]',async b=>{const s=a.find(s=>s.id===b.dataset.s);if(!confirm(`Start “${s.t}” with the whole group today?`))return;b.disabled=true;try{await C.run('start_study',{g:g.id,study:s.id,start:dayKey()});x.pop();if(g.study)x.pop();show();toast('Your group’s plan starts today')}catch(e){toast(e.message);b.disabled=false}})},true)}
  /* for Home and the plans page */
  async function current(){const a=await all();return Object.keys(S.st).map(id=>a.find(s=>s.id===id)).filter(s=>s&&!s.id.startsWith('g-')&&!s.book&&Object.keys(S.st[s.id].d).length&&next(s)<s.d.length).map(s=>({s,n:next(s)}))}
  return{study,groupCard,current,list:all,open:part,ref}}
