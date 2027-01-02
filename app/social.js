// Account, sync and groups. Only loaded with a Supabase project set in config.js.
import {icon} from './look/icons.js';
import {fold,shake} from './motion.js';
import * as C from './cloud.js';
import {merge,pack} from './sync.js';
import {spot} from './yearplan.js';
export {enabled,me} from './cloud.js';
export function social(x){
  const {S,save,open,show,put,bind,toast,esc,human,valid,dayKey,secsToday,weekDays,days,goTo,shareText,home,refresh,$,guard,clean}=x;
  const q=encodeURIComponent,uid=()=>C.me()?.id;
  const err=e=>toast(e.message||'That didn’t work. Try again.',4200);
  const act=(sel,fn)=>bind(sel,async b=>{if(b.disabled)return;b.disabled=true;try{await fn(b)}catch(e){err(e)}finally{b.disabled=false}});
  const view=(t,f,push=true)=>open(t,()=>{put('<div class="sk"></div><div class="sk"></div><div class="sk"></div>');const here=guard();f(here).catch(e=>{if(here()){put(`<p>${esc(e.message)}</p><button class="btn" id="again">Try again</button>`);bind('#again',show)}})},push);

  /* the Friends tab itself: the sky stands at once, with the words it had last time, and the rest comes when the service has answered */
  let was=['Friends',''];const words=(h,p,inn,side)=>{was=[h,p];x.frPage(h,p,inn,side)};
  const tab=f=>open('Friends',()=>{x.frPage(...was,'<div class="sk"></div><div class="sk"></div>');const here=guard();f(here).catch(e=>{if(here()){words('Friends','',`<p>${esc(e.message)}</p><button class="btn" id="again">Try again</button>`);bind('#again',show)}})},false,'friends');
  const door=(id,i,t,s='')=>`<button class="hm-b jr" id="${id}">${icon(i)}<span><b>${t}</b>${s?`<small>${s}</small>`:''}</span></button>`,gold=(id,i,t)=>`<button class="hm-b hm-gold" id="${id}">${icon(i)}<b>${t}</b></button>`;

  /* ---------- sync ---------- */
  let busy=null,timer=0;
  function sync(){return busy??=(async()=>{
    const id=uid();if(!id)return;const [r]=await C.rows(`user_state?select=data&user_id=eq.${id}`);
    if(uid()!==id)return;
    const old=pack(S),before=JSON.stringify(old),o=r?merge(pack(S),pack(clean(r.data))):pack(S),now=JSON.stringify(o);
    Object.assign(S,o);save(false);if(now!==before)refresh(old);
    if(!r||'fy'in r.data/* older versions stored what the feed learned: take it out */||JSON.stringify(merge(r.data,r.data))!==now)await C.upsert('user_state',{user_id:id,data:o,updated_at:new Date().toISOString()});
    await activity();shareCard().catch(()=>{});sharePlan()})().finally(()=>busy=null)}
  // the last two weeks, so a day read offline still counts toward the streak
  async function activity(){const o=[],d=new Date();for(let i=0;i<14;i++){const k=dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()-i,12)),m=Math.max(S.done[k]?1:0,Math.min(1440,Math.floor((i?S.days[k]||0:secsToday())/60))),fin=!!S.done[k];
      if(m)o.push({user_id:uid(),day:k,minutes:m,goal:Math.round(fin?Math.min(S.goal,m):Math.max(S.goal,m+1)),ref:S.pos})}if(o.length)await C.upsert('activity',o)}
  /* friends see the character only if you've chosen to show it; turning it off takes it down */
  async function shareCard(){if(!uid())return;const c=await x.her.mine().catch(()=>0);if(c===0)return;if(c)await C.upsert('cards',{user_id:uid(),card:c});else await C.drop(`cards?user_id=eq.${uid()}`)}
  /* a reading plan, only if its owner chose "Visible to friends". Gives back what went wrong, in words, or nothing */
  async function sharePlan(){if(!uid())return;try{await x.planReady();const p=x.planCard();if(p)await C.upsert('plans',{user_id:uid(),...p});else await C.drop(`plans?user_id=eq.${uid()}`)}catch(e){return e.status===404?'Friends can’t see plans yet. Whoever runs this app needs to run update-2.sql in Supabase first.':e.message}}
  function soon(){if(!uid())return;clearTimeout(timer);timer=setTimeout(()=>sync().catch(()=>{}),8000)}
  document.addEventListener('visibilitychange',()=>{if(uid()){clearTimeout(timer);sync().catch(()=>{})}});
  addEventListener('online',soon);addEventListener('signedout',()=>toast('You’ve been signed out. Sign in again to keep syncing.',4000));

  /* ---------- account ---------- */
  const PEEK='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  function signIn(then,make=true,why=''){open(make?'Make your account':'Welcome back',()=>{let step=make&&!S.name.trim()?1:2;
    const draw=()=>{put(`<form id="af" novalidate>
    ${make?`<div class="stp" role="img" aria-label="Step ${step} of 2"><i class="on"></i><i class="${step===2?'on':''}"></i></div>`:''}
    <div ${step===1?'':'hidden'}><h2 class="sh">What do your friends call you?</h2><label for="an" class="vh">Name</label><input id="an" class="field big" maxlength="30" autocomplete="given-name" placeholder="Your name" value="${esc(S.name)}"></div>
    <div ${step===2?'':'hidden'}><h2 class="sh">${make?`${S.name?`Hi ${esc(S.name)}. `:''}How will you sign in?`:'Sign in'}</h2>
    <label for="ae">Email</label><input id="ae" class="field" type="email" autocomplete="username" autocapitalize="none" inputmode="email">
    <label for="ap" class="gap">Password</label><div class="pw"><input id="ap" class="field" type="password" autocomplete="${make?'new-password':'current-password'}"><button type="button" id="pk" aria-label="Show password" aria-pressed="false">${PEEK}</button></div>${make?'<p class="mute" id="pl">At least 10 characters. Let your phone suggest one and save it: there’s no automatic reset.</p>':''}</div>
    <p class="bad" id="fe" role="alert"></p>
    <button class="btn main wide">${step===1?'Next':why||(make?'Make my account':'Sign in')}</button></form>
    <button class="link mid" id="sw">${make?'I already have an account':'I’m new here'}</button>
    ${step===2?make?`<details class="faq"><summary>What can other people see?</summary><p>Your group sees your name, whether you’ve read today, your streak and the passage you’re on. You can hide all of that later. Your email is never shown, and your notes stay private from other readers.</p><p>The person who runs this app can technically read what’s stored, so don’t write anything you couldn’t bear them to see.</p></details>`:'<p class="mute mid">Forgot your password? Ask the person who runs this app to reset it.</p>':''}`);
      bind('#sw',()=>{x.pop();signIn(then,!make,why&&make?'Sign in and join':why?'Join the group':'')});bind('#pk',b=>{const f=$('#ap'),on=f.type==='password';f.type=on?'text':'password';b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Hide password':'Show password')});
      const say=(t,f)=>{$('#fe').textContent=t;f&&$(f).focus()};$('#af').oninput=()=>say('');
      $('#af').onsubmit=async e=>{e.preventDefault();const b=$('#af .main');if(b.disabled)return;
        if(step===1){const n=$('#an').value.trim();if(!n)return say('Type your first name, or whatever they call you.','#an');S.name=n;step=2;draw();$('#ae').focus();return}
        const em=$('#ae').value.trim(),pw=$('#ap').value;if(!/^\S+@\S+\.\S+$/.test(em))return say('That email doesn’t look right.','#ae');if(!pw)return say('Type your password.','#ap');if(make&&pw.length<10)return say(`${10-pw.length} more ${pw.length===9?'character':'characters'} to go.`,'#ap');
        const was=b.textContent;b.disabled=true;b.textContent='One moment…';
        try{await(make?C.signUp(em,pw):C.signIn(em,pw));
          if(S.owner&&S.owner!==uid()){if(!confirm('This phone has another person’s notes and progress. Remove them from this phone and continue?')){await C.signOut();b.disabled=false;b.textContent=was;return}const n=S.name;x.wipe();if(make)S.name=n}
          const fresh=!S.owner;S.owner=uid();
          const[p]=await C.rows(`profiles?select=name,share&id=eq.${uid()}`);if(p){S.name=p.name;if(fresh)S.at=0/* a new phone takes the account's place, plan and settings */}else{S.name||=em.split('@')[0].slice(0,30);await C.add('profiles',{id:uid(),name:S.name})}
          save(false);await sync();toast(make?`Welcome, ${S.name}`:`Signed in as ${S.name}`);x.pop();then()}
        catch(z){if($('#fe')){say(z.message||'That didn’t work. Try again.');if(z.code==='invalid_credentials')shake($('.pw'))}else err(z);b.disabled=false;b.textContent=was}}};
    draw()},true)}
  function account(){if(!uid())return signIn(account);view('Account',async here=>{
    const[p]=await C.rows(`profiles?select=name,share&id=eq.${uid()}`);if(!here())return;
    const row=(id,t,m='')=>`<button class="row" id="${id}"><b>${t}</b>${m?`<span class="mute">${m}</span>`:''}</button>`;
    put(`<div class="idc">${dot(uid(),p?.name||S.name,'xl')}<div><label for="pn" class="vh">Name your friends see</label><input id="pn" class="field" maxlength="30" value="${esc(p?.name||S.name)}"><span class="mute">${esc(C.me().email)}</span></div></div>
    <h3>With friends</h3><label class="set"><span>Show my groups my reading<span class="mute">Check mark, streak, minutes and passage</span></span><input type="checkbox" id="ps" ${p?.share===false?'':'checked'}></label>${row('er','Evening reminder',saved()?'On, at '+esc(saved().at):'Off')}${row('bl','Blocked people')}
    <h3>Your notes and progress</h3>${row('sy','Sync now','Happens by itself while you read')}${row('xp','Download everything','Notes, progress and messages in one file')}
    <h3>Sign-in</h3>${row('pw','Change password')}${row('so','Sign out')}${row('da','Delete my account','Removes everything stored online')}`);
    $('#pn').onchange=async e=>{const n=e.target.value.trim();if(!n)return;try{await C.change(`profiles?id=eq.${uid()}`,{name:n});S.name=n;save();toast('Name changed')}catch(z){err(z)}};
    $('#ps').onchange=async e=>{const on=e.target.checked;try{await C.change(`profiles?id=eq.${uid()}`,{share:on});toast(on?'Groups can see your reading':'Your reading is hidden')}catch(z){err(z);show()}};
    act('#sy',async()=>{await sync();toast('Everything is synced')});act('#bl',async()=>blocked());bind('#er',reminder);act('#xp',exportAll);
    bind('#pw',()=>open('Change password',()=>{put('<form id="cf"><p><label for="np">New password, at least 10 characters</label><input id="np" class="field" type="password" minlength="10" required autocomplete="new-password"></p><button class="btn main">Change password</button></form>');$('#cf').onsubmit=async e=>{e.preventDefault();try{await C.setPassword($('#np').value);x.pop();show();toast('Password changed')}catch(z){err(z)}}},true));
    act('#so',async()=>{let ok=true;await sync().catch(()=>ok=false);if(!ok&&!confirm('Your latest notes haven’t been backed up, because you’re offline. Sign out anyway?'))return;const clear=ok&&confirm('Also remove your notes and progress from this phone? They stay in your account.');await stopReminder().catch(()=>{});await C.signOut();if(clear)x.wipe();x.close();toast('Signed out')});
    act('#da',async()=>{if(!confirm('Delete your account, messages and everything stored online? This can’t be undone. What’s on this phone stays.'))return;await C.deleteAccount();await stopReminder().catch(()=>{});delete S.owner;save(false);x.close();toast('Your account is deleted')})})}
  function download(o,n){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
  async function exportAll(){await sync();const id=uid(),all=async t=>{let o=[];for(;;){const r=await C.rows(`${t}&limit=500&offset=${o.length}`);o=o.concat(r);if(r.length<500)return o}};
    const[p,g,a,m]=await Promise.all([C.rows(`profiles?id=eq.${id}`),C.rows('groups?select=name,week,pact,created_at'),all(`activity?user_id=eq.${id}&order=day`),all(`messages?user_id=eq.${id}&order=id`)]);
    download({email:C.me().email,profile:p[0],groups:g,activity:a,messages:m,...pack(S)},`stillwater-${dayKey()}.json`)}
  function blocked(){view('Blocked people',async()=>{const b=await C.rows('blocks?select=blocked'),n=b.length?await C.rows(`profiles?select=id,name&id=in.(${b.map(k=>k.blocked).join()})`):[];
    put(b.length?b.map(k=>`<div class="set"><span>${esc(n.find(p=>p.id===k.blocked)?.name||'Someone no longer in your groups')}</span><button class="btn" data-u="${k.blocked}">Unblock</button></div>`).join(''):'<p>You haven’t blocked anyone.</p>');
    act('[data-u]',async k=>{await C.drop(`blocks?blocked=eq.${k.dataset.u}&user_id=eq.${uid()}`);show()})})}

  /* ---------- groups ---------- */
  const INK=['#8a1f55','#b0341f','#14676f','#2a569c','#8a4a08','#5b3f9e','#a3245f','#3d5d22'],hue=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))%360;return INK[h%8]};
  const dot=(id,n,c='',p=-1)=>`<i class="pdot ${c}" style="--c:${hue(id)};--p:${Math.max(0,p).toFixed(3)}" aria-hidden="true"><span>${esc([...String(n||'?').trim()][0]?.toUpperCase()||'?')}</span></i>`;
  const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4 8-9"/></svg>';
  /* the Friends tab: what it is, then straight to your group */
  function groups(){if(!uid())return intro();tab(async here=>{
    const g=await C.rows('groups?select=id,name,week,members(count)&order=created_at');if(!here())return;
    if(g.length===1)return paint(g[0].id,here,true);
    if(!g.length){words(`${S.name?`${esc(S.name)}, who`:'Who'} will you read with?`,'Two or three who notice work better than a crowd.',starters());return wireStart()}
    words('Friends',`${g.length} groups`,`<div class="jrows">${g.map(k=>`<button class="hm-b jr" data-g="${k.id}">${icon('users-three')}<span><b>${esc(k.name)}</b><small data-n1="${k.id}">${k.members[0].count} ${k.members[0].count===1?'person':'people'}</small></span></button>`).join('')}</div><button class="link mid" id="more">Start or join another group</button>`);
    bind('[data-g]',b=>group(b.dataset.g));bind('#more',another);
    for(const k of g)C.run('group_status',{g:k.id,day:dayKey()}).then(t=>{const e=$(`#body [data-n1="${k.id}"]`),v=t.people.filter(p=>!p.hidden);if(e)e.textContent=`${v.filter(p=>p.done).length} of ${v.length} finished today`}).catch(()=>{})})}
  const starters=(more='')=>`${gold('new','users-three','Start a group')}<div class="jrows fdoors">${door('has','envelope-open','I have an invite')}${more}</div><button class="link mid" id="old">Check in by message, without an account</button>`;
  const another=()=>open('Another group',()=>{put(`<div class="hm">${starters()}</div>`);wireStart()},true);
  function wireStart(){bind('#new',()=>needs(newGroup));bind('#has',()=>open('Join a group',()=>{put('<form id="jf"><h2 class="sh">Paste the invite</h2><label for="jc" class="vh">Invite code or link</label><input id="jc" class="field big" autocapitalize="characters" autocomplete="off" placeholder="Code or link"><p class="bad" id="fe" role="alert"></p><button class="btn main wide">Next</button></form>');
      $('#jf').onsubmit=e=>{e.preventDefault();const c=codeOf($('#jc').value);if(!/^[A-Z0-9]{6,20}$/.test(c))return $('#fe').textContent='That doesn’t look like an invite. Ask your friend to send it again.';join(c,true)}},true));bind('#old',()=>x.checkins(true))}
  const needs=f=>uid()?f():signIn(f);
  function intro(){open('Friends',()=>{const wk=[['Ana',[1,1,0,1,1,1]],['Ben',[1,1,1,0,1,0]]];
    words('Read with your friends','So somebody notices when you’ve gone quiet.',`${starters(door('sg','sign-in','I have an account'))}
    <h3>A week together</h3><div class="fdemo" aria-hidden="true">${wk.map(([n,d])=>`<div class="wkr">${dot(n,n)}<b>${n}</b><span class="dts">${d.map(v=>`<i class="${v?'on':''}">${v?tick:''}</i>`).join('')}<i class="now"></i></span></div>`).join('')}</div>
    <ol class="hows"><li><b>Agree on a goal.</b> Say, five days a week. Whoever misses it buys the coffee.</li><li><b>Read each day.</b> Your check mark shows up for the others by itself.</li><li><b>Look out for each other.</b> Nudge, encourage and pray.</li></ol>
    `);wireStart();bind('#sg',()=>signIn(x.toFriends,false))},false,'friends')}
  const goals=(w,p)=>`<fieldset><legend>How many days a week?</legend><div class="wkd">${[1,2,3,4,5,6,7].map(k=>`<label><input type="radio" name="ew" value="${k}" ${k===w?'checked':''}><span>${k}</span></label>`).join('')}</div></fieldset><label for="ep" class="gap">And if someone misses it? <span class="mute">Optional</span></label><input id="ep" class="field" maxlength="120" placeholder="Buys the coffee" value="${esc(p)}"><div class="chips">${['Buys the coffee','Cooks dinner','Picks the next plan'].map(t=>`<button type="button" data-pk="${t}">${t}</button>`).join('')}</div>`;
  const picks=()=>{bind('[data-pk]',b=>{$('#ep').value=b.dataset.pk})},goal=()=>({week:+($('[name=ew]:checked')?.value||5),pact:$('#ep').value.trim()});
  const newGroup=()=>open('Start a group',()=>{put(`<form id="gf"><label for="gn">Name your group</label><input id="gn" class="field" maxlength="40" required placeholder="Tuesday readers"><div class="gap"></div>${goals(S.week,S.pact)}<button class="btn main wide">Start the group</button></form>`);picks();
    $('#gf').onsubmit=async e=>{e.preventDefault();const b=$('#gf .main');if(b.disabled)return;b.disabled=true;try{const nm=$('#gn').value.trim(),id=await C.run('create_group',{name:nm,...goal()});x.toFriends();const[v]=await C.rows(`invites?select=code&group_id=eq.${id}`);invite(nm,v?.code,id)}catch(z){err(z);b.disabled=false}}},true);
  /* right after starting: a group of one isn't a group yet */
  function invite(name,code,id){open('Invite friends',()=>{put(`<div class="fhi"><h2>Now bring someone</h2><p>Send this link to the people you want. It works for 7 days, on iPhone and Android.</p></div><p class="icode" aria-label="Invite code">${esc(code)}</p><button class="btn main wide" id="iv2">Send the invite</button><button class="btn wide" id="cp">Copy the link</button><button class="link mid" id="lt">Later</button>`);
    act('#iv2',()=>send(name,code));act('#cp',async()=>{await navigator.clipboard.writeText(`${home()}#join=${code}`);toast('Link copied')});bind('#lt',()=>{x.pop();show()})},true)}
  const send=(name,code)=>shareText(`Read the Bible with me${name?` in “${name}”`:''} on Stillwater. It’s free.\n${home()}#join=${code}\nOr use the code ${code}. It works for 7 days.`);
  const codeOf=s=>(/join=([A-Za-z0-9]+)/.exec(s)?.[1]||s).trim().toUpperCase();
  /* an invite says who it's from before asking for an account, and joins as soon as there is one */
  function join(raw,push=false){const code=codeOf(raw),go=async()=>{const id=await C.run('join_group',{code});x.toFriends();toast('You’re in');return id};
    view('Invitation',async here=>{const v=await C.preview(code).catch(e=>e.status?undefined:Promise.reject(e));if(!here())return;
      if(v===null)return put('<div class="fhi"><h2>This invite has run out</h2><p>Invites work for 7 days. Ask your friend to send a new one.</p></div>');
      put(`<div class="fhi">${v?dot(v.by,v.by,'xl'):''}<h2>${v?`${esc(v.by)} invited you to ${esc(v.group)}`:'A friend invited you to read together'}</h2><p>${v?`${v.people} ${v.people===1?'person':'people'}, reading ${days(v.week)} a week.${v.pact?` Miss it: ${esc(v.pact)}.`:''}`:'You’ll keep each other going, a little each day.'}</p></div>
      <p class="mute mid">They’ll see your name, your check mark, your streak and the passage you’re on. Evening reminders can name anyone who hasn’t read. You can hide your reading any time.</p>
      <button class="btn main wide" id="jy">${uid()?'Join the group':'Join: make an account'}</button>${uid()?'':'<button class="link mid" id="jn">I already have an account</button>'}`);
      const after=()=>go().catch(z=>{err(z);x.toFriends()});act('#jy',async()=>{uid()?await go():signIn(after,true,'Join the group')});bind('#jn',()=>signIn(after,false,'Sign in and join'))},push)}
  const group=id=>view('Group',here=>paint(id,here,false),true);
  const kd=(n,b=new Date())=>dayKey(new Date(b.getFullYear(),b.getMonth(),b.getDate()+n,12)),WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  async function paint(id,here,root){
    await activity().catch(()=>{});const wd=new Date().getDay(),from=kd(-wd-7);
    const[[g],st,ms]=await Promise.all([C.rows(`groups?select=*,invites(code,expires_at)&id=eq.${id}`),C.run('group_status',{g:id,day:dayKey()}),C.rows(`members?select=user_id,joined_at&group_id=eq.${id}`)]);const up=g&&'study'in g; // false until update-1.sql has been run
    if(!g||!st)throw Error('You’re no longer in this group.');const mem=st.people,mine=g.owner===uid(),ids=mem.map(m=>m.id).join();
    let notes=true;const ask=c=>C.rows(`activity?select=user_id,day,minutes,goal${c}&user_id=in.(${ids})&day=gte.${from}`),[ac,last,pc]=await Promise.all([ask(',note').catch(e=>{if(!e.status)throw e;notes=false;return ask('')}),C.rows(`messages?select=body,profiles!messages_user_id_fkey(name)&group_id=eq.${id}&order=id.desc&limit=1`).catch(()=>[]),up?x.stu.groupCard(g,C,uid()).catch(()=>null):null]);
    if(!here())return;const inv=Array.isArray(g.invites)?g.invites[0]:g.invites,see=mem.filter(m=>!m.hidden),fin=see.filter(m=>m.done).length,did=new Set(ac.filter(a=>a.minutes>=a.goal).map(a=>a.user_id+a.day)),note=u=>ac.find(a=>a.user_id===u&&a.day===dayKey())?.note||'',me=mem.find(m=>m.you),alone=mem.length===1;
    const line=m=>{const n=esc(m.name),c=[...Array(7)].map((_,i)=>did.has(m.id+kd(i-wd)));m.count=c.filter(Boolean).length;const word=m.hidden?'Keeps their reading private':m.done?'Finished today':m.minutes?`${m.minutes} of ${m.goal} minutes today`:'Not yet today';
      return`<button class="wkr" data-o="${m.id}" aria-label="${n}. ${word}. ${m.hidden?'':`${m.count} of ${g.week} days this week. ${days(m.streak)} in a row.`}"><span class="fc"><span data-face="${m.id}">${dot(m.id,m.name,m.done?'done':'',m.hidden?-1:m.done?1:m.goal?Math.min(1,m.minutes/m.goal):0)}</span></span><b>${n}${m.you?' (you)':''}<span class="mute">${m.hidden?word:`${m.count} of ${g.week} days`}</span></b>${m.hidden?'':`<span class="dts" aria-hidden="true">${c.map((v,i)=>`<i class="${v?'on':i===wd?'now':i>wd?'fut':''}">${v?tick:''}</i>`).join('')}</span>`}</button>${note(m.id)?`<p class="nt">${esc(note(m.id))}</p>`:''}`};
    // last week's promise: only people who were here for all of it
    const full=see.filter(m=>dayKey(new Date(ms.find(k=>k.user_id===m.id)?.joined_at||Date.now()))<=from).map(m=>({...m,n:[...Array(7)].filter((_,i)=>did.has(m.id+kd(i-wd-7))).length})),miss=full.filter(m=>m.n<g.week),names=a=>new Intl.ListFormat('en',{type:'conjunction'}).format(a.map(m=>m.you?'You':esc(m.name)));
    const gear=`<button id="gs" class="hm-b" aria-label="Group settings">${icon('gear-six')}</button>`,sum=`<span class="pool"><b>${fin} of ${see.length}</b> finished today</span><span>${alone?'A streak together starts with two of you.':st.streak?`${days(st.streak)} in a row together`:'Your streak starts when everyone finishes'}</span>`;
    const inn=`${alone?gold('iv','user-plus','Invite a friend'):me.done?!notes?'':note(uid())?'':`<form class="ck" id="ckf"><label for="ck">You’re done for today. What stood out?</label><div><input id="ck" class="field" maxlength="280" placeholder="One line for your friends" autocomplete="off"><button class="btn main">Share</button></div></form>`:gold('rd','book-open-text',me.minutes?`Read ${me.goal-me.minutes} more ${me.goal-me.minutes===1?'minute':'minutes'}`:'Do today’s reading')}
    <h3>This week</h3><div class="wks"><div class="wdh" aria-hidden="true">${WD.map((d,i)=>`<i class="${i===wd?'now':''}">${d[0]}</i>`).join('')}</div>${mem.map(line).join('')}<p class="mute">The promise: ${days(g.week)} a week.${g.pact?` Miss it: ${esc(g.pact)}.`:''}${full.length>1?`<br>Last week: ${miss.length?`${names(miss)} missed it.${g.pact?' Time to pay up.':''}`:'everyone kept it.'}`:''}</p></div>
    ${pc?pc.html:''}${!(up&&notes)&&mine?'<p class="mute">Some group features need one small database update. In Supabase, run update-1.sql.</p>':''}
    <h3>Together</h3><div class="jrows">${door('ch','chat-circle-text','Messages',last[0]?`${esc(last[0].profiles?.name||'Someone')}: ${esc(last[0].body.slice(0,60))}`:'Say hello')}${up?door('pr','hands-praying','Prayer','Ask, with or without your name'):''}${alone?'':door('iv','user-plus','Invite someone','Send a link')}</div>
    ${root?'<button class="link mid" id="more">Start or join another group</button>':''}`;
    root?words(esc(g.name),sum,inn,gear):put(`<div class="hm frp sub"><div class="ghd"><div><h2>${esc(g.name)}</h2><p>${sum}</p></div>${gear}</div>${inn.replaceAll('<h3>','<h3 class="hm-h">')}</div>`);
    if(up)C.rows(`cards?select=user_id,card&user_id=in.(${ids})`).then(async L=>{for(const k of L){const e=$(`#body [data-face="${k.user_id}"]`),f=await x.her.faceOf(k.card).catch(()=>null);if(!f||!here()||!e)continue;mem.find(m=>m.id===k.user_id).card=k.card;if(f.face)e.innerHTML=`<i class="mug big">${f.face}</i>`;if(f.frame!=='plain')e.classList.add('fr','f-'+f.frame)}}).catch(()=>{});
    pc?.wire();bind('#pr',()=>prayers(id,g.name,mine));bind('#ch',()=>chat(id,g.name));bind('#more',another);bind('#rd',()=>document.querySelector('[data-tab=home]').click());
    const f=$('#ckf');if(f)f.onsubmit=async e=>{e.preventDefault();const v=$('#ck').value.trim(),b=$('#ckf button');if(!v||b.disabled)return;b.disabled=true;try{await C.change(`activity?user_id=eq.${uid()}&day=eq.${dayKey()}`,{note:v});show();toast('Your friends can see it')}catch(z){err(z);b.disabled=false}};
    act('#iv',async()=>{let c=inv?.code;if(!c||new Date(inv.expires_at)<Date.now()){if(!mine)throw Error('The invite has expired. Ask the person who runs the group to open Invite.');c=await C.run('new_invite',{g:id})}invite(g.name,c,id)});
    bind('[data-o]',b=>person(mem.find(m=>m.id===b.dataset.o)));
    /* one friend: how they're doing, and what you can do about it */
    function person(m){if(m.you)return account();const n=esc(m.name);open(m.name,()=>{put(`<div class="fhi">${dot(m.id,m.name,'xl')}<h2>${n}</h2><p>${m.hidden?'Keeps their reading private.':m.done?'Finished today.':m.minutes?`Has read ${m.minutes} of ${m.goal} minutes today.`:'Hasn’t read yet today.'}</p></div>
      ${m.hidden?'':`<div class="tri"><div><b>${m.streak}</b><span>${m.streak===1?'day':'days'} in a row</span></div><div><b>${m.count}/${g.week}</b><span>this week</span></div></div>${note(m.id)?`<p class="nt">${esc(note(m.id))}</p>`:''}<button class="btn main wide" data-n="${n}">${m.done?'Send a well done':'Send a nudge'}</button>`}
      ${m.ref&&valid(m.ref)?`<button class="btn wide" data-r="${esc(m.ref)}">Read ${esc(human(m.ref))} too</button>`:''}<div id="fpl"></div>${m.card?'<button class="btn wide" id="hr">See their profile</button>':''}
      <h3></h3><button class="row" id="bk"><b>Block</b><span class="mute">You won’t see each other’s messages or reading</span></button>${mine?'<button class="row" id="rm"><b>Remove from group</b><span class="mute">Also changes the invite code</span></button>':''}`);
      if(!m.hidden){const here=guard();C.rows(`plans?select=plan,done,total,day&user_id=eq.${m.id}`).then(([p])=>{const t=p&&x.planTitle(p.plan);if(!t||!here()||!$('#fpl'))return;$('#fpl').innerHTML=`<div class="plan"><span class="mute">Reading plan</span><b>${esc(t)}</b><span>${p.done>=p.total?'Finished':Number.isInteger(p.day)?spot(p.day):`${p.done} of ${p.total} chapters`}</span><progress max="${+p.total}" value="${+p.done}" aria-label="Plan progress"></progress></div>`}).catch(()=>{})}
      bind('[data-r]',b=>goTo(b.dataset.r));bind('#hr',()=>x.her.friend(m.name,m.card));
      act('[data-n]',async b=>{if(!m.done&&await C.run('nudge',{g:id,who:m.id}))toast(`Sent to ${m.name}’s phone`);else{await C.add('messages',{group_id:id,body:m.done?`Well done today, ${m.name}!`:`${m.name}, have you had a chance to read today?`,ref:S.pos});toast('Sent in the group’s messages')}setTimeout(()=>{b.disabled=true;b.textContent='Sent'})});
      act('#bk',async()=>{if(!confirm(`Block ${m.name}?`))return;await C.add('blocks',{blocked:m.id});x.pop();show();toast('Blocked')});act('#rm',async()=>{if(!confirm('Remove this person from the group?'))return;await C.run('remove_member',{g:id,who:m.id});x.pop();show()})},true)}
    bind('#gs',()=>open('Group settings',()=>{put(`<button class="row" id="er"><b>Evening reminder</b><span class="mute">${saved()?'On, at '+esc(saved().at):'Know who still has today’s reading to do'}</span></button><button class="row" id="ac"><b>My account</b><span class="mute">Name, privacy, password</span></button>${mine?'<button class="row" id="ed"><b>Edit the group</b><span class="mute">Name, days a week, what a miss costs</span></button>':''}<button class="row" id="lv"><b>Leave the group</b></button>`);bind('#er',reminder);bind('#ac',account);bind('#ed',edit);act('#lv',leave)},true));
    const edit=()=>open('Edit group',()=>{put(`<form id="ef"><label for="en">Group name</label><input id="en" class="field" maxlength="40" required value="${esc(g.name)}"><div class="gap"></div>${goals(g.week,g.pact)}<button class="btn main wide">Save changes</button></form><h3></h3><button class="row" id="ni"><b>Make a new invite code</b><span class="mute">The old one stops working</span></button>`);picks();
      $('#ef').onsubmit=async e=>{e.preventDefault();try{await C.change(`groups?id=eq.${id}`,{name:$('#en').value.trim(),...goal()});g.name=$('#en').value.trim();x.pop();x.pop();show()}catch(z){err(z)}};act('#ni',async()=>{toast('New code: '+await C.run('new_invite',{g:id}),5000)})},true);
    const leave=async()=>{if(!confirm(mem.length>1?'Leave this group?':'You’re the last person here, so leaving deletes the group. Leave?'))return;await C.run('leave_group',{g:id});x.toFriends()}}

  /* ---------- messages ---------- */
  const out={}; // what you sent that the server hasn't confirmed yet, by person and group. It outlives the page, so nothing you wrote is lost by looking elsewhere
  let line=Promise.resolve();const low=()=>{const b=$('#body'),go=()=>{if($('#mf'))b.scrollTop=b.scrollHeight};go();requestAnimationFrame(()=>requestAnimationFrame(go))}; // once more after the next picture: only then is the new length known
  function chat(id,name){view('Messages',async()=>{
    put(`<div id="ms" aria-live="polite"></div><form id="mf" class="cmp"><button type="button" id="mv" aria-pressed="false">+ ${esc(human(x.current()))}</button><label for="mb" class="vh">Message</label><textarea id="mb" class="field" rows="1" maxlength="1000" placeholder="Message ${esc(name)}"></textarea><button class="btn main" aria-label="Send"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5.500M6 11l6-6 6 6"/></svg></button></form>`);
    bind('#mv',b=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));$('#mb').oninput=e=>{e.target.style.height='auto';e.target.style.height=Math.min(150,e.target.scrollHeight+2)+'px'};
    const box=$('#ms'),mine=out[uid()+id]??=[],off=new Set;let old='',seen=[];
    async function load(){const m=(await C.rows(`messages?select=id,user_id,kind,body,ref,created_at,profiles!messages_user_id_fkey(name),prayed(user_id)&group_id=eq.${id}&order=id.desc&limit=60`)).reverse().filter(v=>!off.has(String(v.id))),k=JSON.stringify(m);
      /* anything that did arrive, even if its answer got lost, stops being "sending" */
      let came=0;for(const p of[...mine]){const hit=m.find(v=>v.user_id===uid()&&+v.id>p.after&&v.body===p.body&&(v.ref||'')===(p.ref||''));if(hit){came++;mine.splice(mine.indexOf(p),1);for(const q of mine)q.after=Math.max(q.after,+hit.id)}}
      if((k===old&&!came)||!box.isConnected)return;old=k;seen=m;draw()}
    function draw(){if(!box.isConnected)return;const m=seen,b=$('#body'),foot=b.scrollHeight-b.clientHeight-b.scrollTop<60; // at the end, stay at the end
      box.innerHTML=(m.length||mine.length?m.map(v=>{const me=v.user_id===uid(),p=v.prayed.length,did=v.prayed.some(z=>z.user_id===uid());return`<div class="bub${me?' mine':''}">${me?'':`<b>${esc(v.profiles?.name||'Someone')}${v.kind==='prayer'?' asks for prayer':''}</b>`}<p>${esc(v.body)}</p><span class="mute">${esc(new Date(v.created_at).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'}))}${p?`. ${p} prayed`:''}</span><div class="chips">${v.ref&&valid(v.ref)?`<button data-r="${esc(v.ref)}">${esc(human(v.ref))}</button>`:''}${v.kind==='prayer'&&!me?`<button data-p="${v.id}" aria-pressed="${did}">I prayed</button>`:''}${me?`<button data-d="${v.id}">Delete</button>`:''}</div></div>`}).join('')+mine.map((p,i)=>{const fresh=!p.shown;p.shown=true;return`<div class="bub mine${fresh?' fresh':''}${p.bad?' unsent':''}"><p>${esc(p.body)}</p><span class="mute">${p.bad?`Not sent. ${esc(p.why)}`:'Sending…'}</span><div class="chips">${p.ref?`<button disabled>${esc(human(p.ref))}</button>`:''}${p.bad?`<button data-again="${i}">Try again</button><button data-undo="${i}">Delete</button>`:''}</div></div>`}).join(''):'<div class="fhi"><h2>Nothing here yet</h2><p>Say hello, or share the verse you’re on. Everyone in the group can read it.</p></div>');
      if(foot)low();
      bind('[data-again]',b=>{const p=mine[+b.dataset.again];p.bad=false;draw();send(p,true)});bind('[data-undo]',b=>{const p=mine[+b.dataset.undo];mine.splice(+b.dataset.undo,1);p&&fold(b.closest('.bub')).then(draw)});
      bind('#ms [data-r]',b=>goTo(b.dataset.r));act('[data-p]',async b=>{b.getAttribute('aria-pressed')==='true'?await C.drop(`prayed?message_id=eq.${b.dataset.p}&user_id=eq.${uid()}`):await C.add('prayed',{message_id:+b.dataset.p});await load()});
      act('[data-d]',async b=>{const d=b.dataset.d;off.add(d);const kept=seen;seen=seen.filter(v=>String(v.id)!==d);old=JSON.stringify(seen);const shut=fold(b.closest('.bub'));
        try{await C.drop(`messages?id=eq.${d}`)}catch(z){off.delete(d);seen=kept;old='';await shut;draw();throw z}await shut;if(!seen.length&&!mine.length)draw()})}
    mine.page={box,draw,load}; // the newest view of this chat, which may not be the one the message was typed in
    const send=(p,again)=>line=line.then(async()=>{const slow=new Promise((_,no)=>setTimeout(()=>no(Error('That’s taking too long. Try again when your signal is better.')),20000));
      try{if(again){await mine.page.load();if(!mine.includes(p))return}await Promise.race([C.add('messages',{group_id:id,body:p.body,...(p.ref?{ref:p.ref}:{})}),slow])}
      catch(z){p.bad=true;p.why=z.message||'';mine.page.draw();if(mine.page.box.isConnected)low();else toast('Your message wasn’t sent. Open Messages to try again.',5000);return}
      await mine.page.load().catch(()=>{})});
    await load();draw();low();
    const t=setInterval(()=>{if(!box.isConnected)return clearInterval(t);if(!document.hidden)load().catch(()=>{})},6000);
    $('#mf').onsubmit=e=>{e.preventDefault();const v=$('#mb').value.trim();if(!v)return;const p={body:v,ref:$('#mv').getAttribute('aria-pressed')==='true'?x.current():'',after:Math.max(0,...seen.map(q=>+q.id))};
      mine.push(p);$('#mb').value='';$('#mb').style.height='';$('#mv').setAttribute('aria-pressed',false);draw();low();send(p)}})}

  /* ---------- prayer requests ----------
     Without a name, the request goes up with a random key and no id. The key stays on this phone (never in the synced account), so only this phone can mark it answered or remove it. */
  const PK='stillwater-prayers',keys=()=>{try{return JSON.parse(localStorage.getItem(PK))||{}}catch{return{}}};
  function prayers(id,name,mine){view('Prayer',async here=>{
    const all=keys(),l=await C.run('prayers',{g:id,keys:Object.values(all).slice(-200)});if(!here())return;
    const when=d=>{const n=Math.round((Date.parse(dayKey())-Date.parse(d))/864e5);return n<=0?'Today':n===1?'Yesterday':`${n} days ago`};
    put(`${l.length?'<button class="btn main wide" id="ask">Ask for prayer</button>':''}
${l.length?l.map(r=>`<div class="ask${r.answered?' ans':''}"><p>${esc(r.body)}</p><span class="mute">${r.name?esc(r.name)+'. ':''}${when(r.day)}${r.answered?'. Answered':''}${r.count?`. ${r.count} ${r.count===1?'person':'people'} prayed`:''}</span><div class="chips">${r.mine?`${r.answered?'':`<button data-aw="${r.id}">It’s been answered</button>`}<button data-rm="${r.id}">Remove</button>`:`${r.answered?'':`<button data-py="${r.id}" aria-pressed="${r.prayed}">${r.prayed?'I prayed ✓':'I prayed'}</button>`}${mine?`<button data-rm="${r.id}">Remove</button>`:''}`}</div></div>`).join(''):'<div class="fhi"><h2>What can your friends pray for?</h2><p>You can leave your name off.</p></div><button class="btn main wide" id="ask">Ask for prayer</button>'}`);
    bind('#ask',()=>open('Ask for prayer',()=>{put(`<form id="rf"><label for="rb" class="vh">What can we pray for?</label><textarea id="rb" class="field" style="min-height:5rem" maxlength="500" placeholder="What can we pray for?"></textarea><label class="set"><span>Leave my name off</span><input type="checkbox" id="ra" checked></label><p class="mute" id="rn"></p><button class="btn main wide">Ask for prayer</button></form>`);
    const note=()=>$('#rn').textContent=$('#ra').checked?'Nobody in the group is told who wrote it, and your name isn’t stored with it. In a small group, people may still guess from what you say. It disappears after 60 days.':'The group will see your name.';note();$('#ra').onchange=note;
    $('#rf').onsubmit=async e=>{e.preventDefault();const b=$('#rf .main'),v=$('#rb').value.trim();if(!v||b.disabled)return;b.disabled=true;
      try{const key=$('#ra').checked?[...crypto.getRandomValues(new Uint8Array(24))].map(n=>n.toString(16).padStart(2,'0')).join(''):null,r=await C.run('ask_prayer',{g:id,body:v,key});if(key)localStorage.setItem(PK,JSON.stringify({...keys(),[r]:key}));x.pop();show();toast('Your group can see it now')}catch(z){err(z);b.disabled=false}}},true));
    act('[data-py]',async b=>{await C.run('pray_for',{request:b.dataset.py,yes:b.getAttribute('aria-pressed')!=='true'});show()});
    const close=remove=>async b=>{const r=b.dataset.rm||b.dataset.aw;if(remove&&!confirm('Remove this request?'))return;await C.run('close_request',{request:r,remove,key:all[r]||null});if(remove){const k=keys();delete k[r];localStorage.setItem(PK,JSON.stringify(k));await fold(b.closest('.ask'))}show()};
    act('[data-rm]',close(true));act('[data-aw]',close(false))})}

  /* ---------- evening reminder ---------- */
  const RK='stillwater-reminder',saved=()=>{try{return JSON.parse(localStorage.getItem(RK))}catch{return null}},un64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const pushable=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
  async function sendReminder(o){const key=await C.run('push_key');if(!key)throw Error('Reminders aren’t switched on for this app yet. Whoever runs it needs to finish that step.');
    const reg=await navigator.serviceWorker.ready;let p=await reg.pushManager.getSubscription();
    if(p&&p.options.applicationServerKey&&!un64(key).every((v,i)=>new Uint8Array(p.options.applicationServerKey)[i]===v)){await p.unsubscribe();p=null}
    p??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:un64(key)});const j=p.toJSON(),u=t=>t.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    await C.run('set_reminder',{endpoint:p.endpoint,p256dh:u(j.keys.p256dh),auth:u(j.keys.auth),at:o.at,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',friends:o.friends});localStorage.setItem(RK,JSON.stringify(o))}
  async function stopReminder(){localStorage.removeItem(RK);if(!pushable())return;const p=await(await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();if(p){await C.run('stop_reminder',{endpoint:p.endpoint}).catch(()=>{});await p.unsubscribe().catch(()=>{})}}
  function reminder(){open('Evening reminder',()=>{
    const o=saved()||{at:'20:30',friends:true},on=!!saved(),ios=/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
    if(!pushable()||(ios&&!installed))return put(ios?'<p>On iPhone, notifications only work once Stillwater is on your home screen.</p><ol><li>In Safari, tap Share.</li><li>Tap Add to Home Screen.</li><li>Open Stillwater from the new icon, sign in, and come back here.</li></ol>':'<p>This browser can’t show notifications. Try Chrome, or Safari on iPhone.</p>');
    put(`<p>Once a day, at the time you choose: a reminder if you haven’t finished, and the names of friends who haven’t. Nothing arrives if there’s nothing to say.</p>
    <label class="set"><span>Time</span><input id="rt" type="time" value="${esc(o.at)}" required></label><label class="set"><span>Include my groups</span><input type="checkbox" id="rf" style="width:24px;height:24px" ${o.friends?'checked':''}></label>
    <button class="btn main" id="rs" style="margin-top:1rem">${on?'Save changes':'Turn on reminder'}</button>${on?'<button class="link" id="rx" style="display:block">Turn off</button>':''}
    <p class="mute">It arrives within about 15 minutes of that time. With it on, a friend’s nudge also reaches this phone. Friends see your check mark too. To stay off their list, hide your reading in Account.</p>`);
    act('#rs',async()=>{const at=$('#rt').value;if(!/^\d\d:\d\d/.test(at))throw Error('Choose a time.');if(await Notification.requestPermission()!=='granted')throw Error('Notifications are blocked for Stillwater. Allow them in your phone’s settings, then try again.');await sendReminder({at:at.slice(0,5),friends:$('#rf').checked});toast('Reminder set for '+at.slice(0,5));show()});
    act('#rx',async()=>{await stopReminder();toast('Reminder off');show()})},true)}
  if(uid()){sync().catch(()=>{});if(saved()&&pushable()&&Notification.permission==='granted')sendReminder(saved()).catch(()=>{})} // keeps the time zone and address current
  return{sharePlan,shareCard:()=>shareCard().catch(()=>{}),reminder,widgetKey:async()=>({...C.pub,key:await C.run('new_widget_key')}),clearWidgets:()=>C.run('clear_widget_keys'),account,groups,join,soon,signedIn:()=>!!uid()}
}
