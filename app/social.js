// Account, sync and groups. Only loaded with a Supabase project set in config.js.
import * as C from './cloud.js';
import {merge,pack} from './sync.js';
export {enabled,me} from './cloud.js';
export function social(x){
  const {S,save,open,show,put,bind,toast,esc,human,valid,dayKey,secsToday,weekDays,days,goTo,shareText,home,refresh,$,guard,clean}=x;
  const q=encodeURIComponent,uid=()=>C.me()?.id;
  const err=e=>toast(e.message||'That didn’t work. Try again.',4200);
  const act=(sel,fn)=>bind(sel,async b=>{if(b.disabled)return;b.disabled=true;try{await fn(b)}catch(e){err(e)}finally{b.disabled=false}});
  const view=(t,f,push=true)=>open(t,()=>{put('<div class="sk"></div><div class="sk"></div><div class="sk"></div>');const here=guard();f(here).catch(e=>{if(here()){put(`<p>${esc(e.message)}</p><button class="btn" id="again">Try again</button>`);bind('#again',show)}})},push);

  /* ---------- sync ---------- */
  let busy=null,timer=0;
  function sync(){return busy??=(async()=>{
    const id=uid();if(!id)return;const [r]=await C.rows(`user_state?select=data&user_id=eq.${id}`);
    if(uid()!==id)return;
    const old=pack(S),before=JSON.stringify(old),o=r?merge(pack(S),pack(clean(r.data))):pack(S),now=JSON.stringify(o);
    Object.assign(S,o);save(false);if(now!==before)refresh(old);
    if(!r||'fy'in r.data/* older versions stored what the feed learned: take it out */||JSON.stringify(merge(r.data,r.data))!==now)await C.upsert('user_state',{user_id:id,data:o,updated_at:new Date().toISOString()});
    await activity();shareCard().catch(()=>{})})().finally(()=>busy=null)}
  // the last two weeks, so a day read offline still counts toward the streak
  async function activity(){const o=[],d=new Date();for(let i=0;i<14;i++){const k=dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()-i,12)),m=Math.max(S.done[k]?1:0,Math.min(1440,Math.floor((i?S.days[k]||0:secsToday())/60))),fin=!!S.done[k];
      if(m)o.push({user_id:uid(),day:k,minutes:m,goal:Math.round(fin?Math.min(S.goal,m):Math.max(S.goal,m+1)),ref:S.pos})}if(o.length)await C.upsert('activity',o)}
  /* friends see the character only if you've chosen to show it; turning it off takes it down */
  async function shareCard(){if(!uid())return;const c=await x.her.mine().catch(()=>0);if(c===0)return;if(c)await C.upsert('cards',{user_id:uid(),card:c});else if(!S.av.share||S.rpg!=='on')await C.drop(`cards?user_id=eq.${uid()}`)}
  function soon(){if(!uid())return;clearTimeout(timer);timer=setTimeout(()=>sync().catch(()=>{}),8000)}
  document.addEventListener('visibilitychange',()=>{if(uid()){clearTimeout(timer);sync().catch(()=>{})}});
  addEventListener('online',soon);addEventListener('signedout',()=>toast('You’ve been signed out. Sign in again to keep syncing.',4000));

  /* ---------- account ---------- */
  function signIn(then,make=true){open(make?'Make an account':'Sign in',()=>{
    put(`<p>${make?'An account backs up your notes, saved verses and progress, and lets you join groups. You can keep reading without one.':'Welcome back.'}</p><form id="af">
    ${make?`<p><label for="an">Name your friends will see</label><input id="an" class="field" maxlength="30" required autocomplete="given-name" value="${esc(S.name)}"></p>`:''}
    <p><label for="ae">Email</label><input id="ae" class="field" type="email" required autocomplete="username"></p>
    <p><label for="ap">Password${make?', at least 10 characters':''}</label><input id="ap" class="field" type="password" required ${make?'minlength="10"':''} autocomplete="${make?'new-password':'current-password'}"></p>
    <button class="btn main">${make?'Make my account':'Sign in'}</button></form>
    ${make?'<p class="mute">Your email isn’t shown to anyone in the app. Notes are private from other people using it. The person who runs the app can technically read what’s stored, so don’t write anything you couldn’t bear them to see. Save the password: there’s no automatic reset.</p>':'<p class="mute">Forgot it? Ask the person who runs this app to reset it.</p>'}
    <button class="link" id="sw">${make?'I already have an account':'Make a new account'}</button>`);
    bind('#sw',()=>{x.pop();signIn(then,!make)});
    $('#af').onsubmit=async e=>{e.preventDefault();const b=$('#af button');if(b.disabled)return;b.disabled=true;
      try{const em=$('#ae').value.trim(),pw=$('#ap').value;if(make)S.name=$('#an').value.trim()||S.name;
        await(make?C.signUp(em,pw):C.signIn(em,pw));
        if(S.owner&&S.owner!==uid()){if(!confirm('This phone has another person’s notes and progress. Remove them from this phone and continue?')){await C.signOut();b.disabled=false;return}x.wipe()}
        const fresh=!S.owner;S.owner=uid();
        const[p]=await C.rows(`profiles?select=name,share&id=eq.${uid()}`);if(p){S.name=p.name;if(fresh)S.at=0/* a new phone takes the account's place, plan and settings */}else{S.name||=em.split('@')[0].slice(0,30);await C.add('profiles',{id:uid(),name:S.name})}
        save(false);await sync();toast(`Signed in as ${S.name}`);x.pop();then()}
      catch(z){err(z);b.disabled=false}}},true)}
  function account(){if(!uid())return signIn(account);view('Account',async here=>{
    const[p]=await C.rows(`profiles?select=name,share&id=eq.${uid()}`);if(!here())return;
    put(`<p class="mute">Signed in as ${esc(C.me().email)}</p><p><label for="pn">Name your friends see</label><input id="pn" class="field" maxlength="30" value="${esc(p?.name||S.name)}"></p>
    <label class="set"><span>Show my groups my minutes and passage</span><select id="ps"><option value="1">Yes</option><option value="" ${p?.share===false?'selected':''}>No</option></select></label>
    <button class="row" id="sy"><b>Sync now</b><span class="mute">Happens by itself while you read</span></button><button class="row" id="pw"><b>Change password</b></button>
    <button class="row" id="er"><b>Evening reminder</b><span class="mute">${saved()?'On, at '+esc(saved().at):'Off'}</span></button><button class="row" id="bl"><b>Blocked people</b></button><button class="row" id="xp"><b>Export everything</b><span class="mute">Your account, notes, progress and messages in one file</span></button>
    <button class="row" id="so"><b>Sign out</b></button><button class="row" id="da"><b>Delete my account</b><span class="mute">Removes everything stored online</span></button>`);
    $('#pn').onchange=async e=>{const n=e.target.value.trim();if(!n)return;try{await C.change(`profiles?id=eq.${uid()}`,{name:n});S.name=n;save();toast('Name changed')}catch(z){err(z)}};
    $('#ps').onchange=async e=>{try{await C.change(`profiles?id=eq.${uid()}`,{share:!!e.target.value});toast(e.target.value?'Groups can see your reading':'Your reading is hidden')}catch(z){err(z);show()}};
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
  function groups(push=false){if(!uid())return signIn(()=>groups(push));view('Friends',async here=>{
    const g=await C.rows('groups?select=id,name,members(count)&order=created_at');if(!here())return;
    put(`${g.length?g.map(k=>`<button class="row" data-g="${k.id}"><b>${esc(k.name)}</b><span class="mute">${k.members[0].count} ${k.members[0].count===1?'person':'people'}</span></button>`).join(''):'<p>Start a group and send your friends the invite, or join one with a code.</p>'}
    <button class="row" id="er"><b>Evening reminder</b><span class="mute">${saved()?'On, at '+esc(saved().at):'Know who still has today’s reading to do'}</span></button>
    <h3>Start a group</h3><form id="gf"><p><label for="gn">Group name</label><input id="gn" class="field" maxlength="40" required></p><button class="btn main">Start group</button></form>
    <h3>Join a group</h3><form id="jf"><p><label for="jc">Invite code or link</label><input id="jc" class="field" autocapitalize="characters" autocomplete="off" required></p><button class="btn main">Join group</button></form>
    <h3>Without accounts</h3><button class="row" id="old"><b>Send a check-in by message</b><span class="mute">For friends who don’t want an account</span></button><button class="row" id="ac"><b>My account</b></button>`);bind('#er',reminder);
    bind('[data-g]',b=>group(b.dataset.g));bind('#old',()=>x.checkins(true));bind('#ac',account);
    const f=(id,fn)=>$(id).onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{group(await fn())}catch(z){err(z)}b.disabled=false};
    f('#gf',()=>C.run('create_group',{name:$('#gn').value.trim(),week:S.week,pact:S.pact}));f('#jf',()=>C.run('join_group',{code:codeOf($('#jc').value)}))},push)}
  const codeOf=s=>(/join=([A-Za-z0-9]+)/.exec(s)?.[1]||s).trim().toUpperCase();
  function join(code){const go=()=>open('Join a group',()=>{put('<p>A friend invited you to their reading group. People in it will see your name, daily minutes, streak and the passage you’re on, and can get an evening reminder that names anyone who hasn’t finished. You can hide your reading in your account.</p><button class="btn main" id="jy">Join group</button>');act('#jy',async()=>{const g=await C.run('join_group',{code:codeOf(code)});x.pop();group(g)})});uid()?go():signIn(go)}
  const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
  function group(id){view('Group',async here=>{
    await activity().catch(()=>{});
    const[[g],st]=await Promise.all([C.rows(`groups?select=*,invites(code,expires_at)&id=eq.${id}`),C.run('group_status',{g:id,day:dayKey()})]);const up=g&&'study'in g; // false until update-1.sql has been run
    const pc=up?await x.stu.groupCard(g,C,uid()).catch(()=>null):null;
    if(!g||!st)throw Error('You’re no longer in this group.');const mem=st.people,mine=g.owner===uid();
    if(!here())return;const inv=Array.isArray(g.invites)?g.invites[0]:g.invites,see=mem.filter(m=>!m.hidden),fin=see.filter(m=>m.done).length;
    put(`<div class="pool" style="--p:${see.length?Math.round(fin/see.length*100):0}%"><h3>${esc(g.name)}</h3><p><b>${fin} of ${see.length}</b> finished today</p><p>${st.streak?`${days(st.streak)} in a row together`:see.length>1?'Your streak together starts when everyone finishes':'Invite a friend to start a streak together'}</p></div>
    <p class="mute">Goal: ${days(g.week)} a week.${g.pact?` Pact: ${esc(g.pact)}`:''}</p><div class="chips"><button id="ch">Messages</button>${up?'<button id="pr">Prayer</button>':''}<button id="iv">Invite</button><button id="gs">More</button></div>
    ${pc?pc.html:!up&&mine?'<p class="mute">Group plans and prayer requests need one small update to your database. In Supabase, run update-1.sql.</p>':''}
    <h3>Today</h3>${mem.map(m=>{const n=esc(m.name),part=m.goal?Math.min(1,m.minutes/m.goal):0;
      return`<div class="row who"><i class="tick${m.done?' on':''}" style="--p:${Math.round(part*360)}deg">${m.done?tick:''}</i><button class="mug big" data-face="${m.id}" aria-label="See ${n}’s character" hidden></button><div><b>${n}${m.you?' (you)':''}</b><span>${m.hidden?'Keeps their reading private':`${m.done?'Finished today':m.minutes?`Read ${m.minutes} of ${m.goal} minutes`:'Not yet today'}. ${m.streak?`${days(m.streak)} in a row`:'No streak yet'}, ${m.week} of ${g.week} this week.`}</span>${m.you?'':`<div class="chips">${m.ref?`<button data-r="${esc(m.ref)}">Read ${esc(human(m.ref))}</button>`:''}${m.hidden?'':`<button data-n="${n}" data-id="${m.id}" data-t="${m.done?1:''}">${m.done?'Encourage':'Nudge'}</button>`}<button data-o="${m.id}" data-w="${n}">Options</button></div>`}</div></div>`}).join('')}`);
    if(up)C.rows(`cards?select=user_id,card&user_id=in.(${mem.map(m=>m.id).join()})`).then(async L=>{for(const k of L){const e=$(`#body [data-face="${k.user_id}"]`),f=await x.her.faceOf(k.card).catch(()=>'');if(!f||!here()||!e)continue;e.innerHTML=f;e.hidden=false;e.onclick=()=>x.her.friend(mem.find(m=>m.id===k.user_id).name,k.card)}}).catch(()=>{});
    pc?.wire();bind('#pr',()=>prayers(id,g.name,mine));bind('#ch',()=>chat(id,g.name));bind('#gs',()=>open('Group settings',()=>{put(`${mine?'<button class="row" id="ed"><b>Edit the group</b><span class="mute">Name, days a week, pact</span></button>':''}<button class="row" id="lv"><b>Leave the group</b></button>`);bind('#ed',edit);act('#lv',leave)},true));bind('[data-r]',b=>valid(b.dataset.r)&&goTo(b.dataset.r));
    act('[data-n]',async b=>{const n=b.dataset.n;if(!b.dataset.t&&await C.run('nudge',{g:id,who:b.dataset.id}))toast(`Sent to ${n}’s phone`);else{await C.add('messages',{group_id:id,body:b.dataset.t?`Well done today, ${n}!`:`${n}, have you had a chance to read today?`,ref:S.pos});toast('Sent in the group’s messages')}setTimeout(()=>b.disabled=true)});
    act('#iv',async()=>{let c=inv?.code;if(!c||new Date(inv.expires_at)<Date.now()){if(!mine)throw Error('The invite has expired. Ask the person who runs the group to open Invite.');c=await C.run('new_invite',{g:id})}
      await shareText(`Join my Bible reading group “${g.name}”. Code: ${c}\n${home()}#join=${c}\nThe code works for 7 days. Only share it with people you want in the group.`)});
    const edit=()=>open('Edit group',()=>{put(`<form id="ef"><p><label for="en">Group name</label><input id="en" class="field" maxlength="40" required value="${esc(g.name)}"></p><label class="set"><span>Days a week</span><select id="ew">${[1,2,3,4,5,6,7].map(k=>`<option ${k===g.week?'selected':''}>${k}</option>`).join('')}</select></label><p><label for="ep">Pact: what happens if someone misses it</label><input id="ep" class="field" maxlength="120" placeholder="Buys the coffee" value="${esc(g.pact)}"></p><button class="btn main">Save changes</button></form><button class="row" id="ni"><b>Make a new invite code</b><span class="mute">The old one stops working</span></button>`);
      $('#ef').onsubmit=async e=>{e.preventDefault();try{await C.change(`groups?id=eq.${id}`,{name:$('#en').value.trim(),week:+$('#ew').value,pact:$('#ep').value.trim()});x.pop();show()}catch(z){err(z)}};act('#ni',async()=>{toast('New code: '+await C.run('new_invite',{g:id}),5000)})},true);
    const leave=async()=>{if(!confirm(mem.length>1?'Leave this group?':'You’re the last person here, so leaving deletes the group. Leave?'))return;await C.run('leave_group',{g:id});x.pop();x.pop();show()};
    bind('[data-o]',b=>open('Options',()=>{put(`<h3>${esc(b.dataset.w)}</h3><button class="row" id="bk"><b>Block</b><span class="mute">You won’t see each other’s messages or reading</span></button>${mine?'<button class="row" id="rm"><b>Remove from group</b><span class="mute">Also changes the invite code</span></button>':''}`);
      act('#bk',async()=>{await C.add('blocks',{blocked:b.dataset.o});x.pop();show();toast('Blocked')});act('#rm',async()=>{if(!confirm('Remove this person from the group?'))return;await C.run('remove_member',{g:id,who:b.dataset.o});x.pop();show()})},true))})}

  /* ---------- messages ---------- */
  function chat(id,name){view('Messages',async()=>{
    put(`<p class="mute">${esc(name)}. Everyone in the group can read these.</p><div id="ms" aria-live="polite"></div><form id="mf"><label for="mb">Message</label><textarea id="mb" class="field" style="min-height:5rem" maxlength="1000" required></textarea><label class="set"><span>Attach ${esc(human(x.current()))}</span><input type="checkbox" id="mv" style="width:24px;height:24px"></label><button class="btn main" style="margin-top:.8rem">Send</button></form>`);
    const box=$('#ms');let old='';
    async function load(){const m=(await C.rows(`messages?select=id,user_id,kind,body,ref,created_at,profiles!messages_user_id_fkey(name),prayed(user_id)&group_id=eq.${id}&order=id.desc&limit=60`)).reverse(),k=JSON.stringify(m);if(k===old||!box.isConnected)return;old=k;
      box.innerHTML=m.length?m.map(v=>{const me=v.user_id===uid(),p=v.prayed.length,did=v.prayed.some(z=>z.user_id===uid());return`<div class="row"><b>${esc(v.profiles?.name||'Someone')}${v.kind==='prayer'?' asks for prayer':''}</b><p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:.2rem 0">${esc(v.body)}</p><span class="mute">${esc(new Date(v.created_at).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'}))}${p?`. ${p} prayed`:''}</span><div class="chips">${v.ref&&valid(v.ref)?`<button data-r="${esc(v.ref)}">${esc(human(v.ref))}</button>`:''}${v.kind==='prayer'&&!me?`<button data-p="${v.id}" aria-pressed="${did}">I prayed</button>`:''}${me?`<button data-d="${v.id}">Delete</button>`:''}</div></div>`}).join(''):'<p>No messages yet. Say hello.</p>';
      bind('#ms [data-r]',b=>goTo(b.dataset.r));act('[data-p]',async b=>{b.getAttribute('aria-pressed')==='true'?await C.drop(`prayed?message_id=eq.${b.dataset.p}&user_id=eq.${uid()}`):await C.add('prayed',{message_id:+b.dataset.p});await load()});
      act('[data-d]',async b=>{await C.drop(`messages?id=eq.${b.dataset.d}`);await load()})}
    await load();$('#mf').scrollIntoView({block:'end'});
    const t=setInterval(()=>{if(!box.isConnected)return clearInterval(t);if(!document.hidden)load().catch(()=>{})},6000);
    $('#mf').onsubmit=async e=>{e.preventDefault();const b=$('#mf button'),v=$('#mb').value.trim();if(!v)return;b.disabled=true;try{await C.add('messages',{group_id:id,body:v,...($('#mv').checked?{ref:x.current()}:{})});if(box.isConnected){$('#mb').value='';$('#mv').checked=false;await load();$('#mf').scrollIntoView({block:'end'})}}catch(z){err(z)}b.disabled=false}})}

  /* ---------- prayer requests ----------
     Without a name, the request goes up with a random key and no id. The key stays on this phone (never in the synced account), so only this phone can mark it answered or remove it. */
  const PK='stillwater-prayers',keys=()=>{try{return JSON.parse(localStorage.getItem(PK))||{}}catch{return{}}};
  function prayers(id,name,mine){view('Prayer',async here=>{
    const all=keys(),l=await C.run('prayers',{g:id,keys:Object.values(all).slice(-200)});if(!here())return;
    const when=d=>{const n=Math.round((Date.parse(dayKey())-Date.parse(d))/864e5);return n<=0?'Today':n===1?'Yesterday':`${n} days ago`};
    put(`<form id="rf"><label for="rb">What can we pray for?</label><textarea id="rb" class="field" style="min-height:5rem" maxlength="500" required></textarea><label class="set"><span>Leave my name off</span><input type="checkbox" id="ra" checked></label><p class="mute" id="rn"></p><button class="btn main">Ask for prayer</button></form>
    <h3>${l.length?esc(name):''}</h3>${l.length?l.map(r=>`<div class="ask${r.answered?' ans':''}"><p>${esc(r.body)}</p><span class="mute">${r.name?esc(r.name)+'. ':''}${when(r.day)}${r.answered?'. Answered':''}${r.count?`. ${r.count} ${r.count===1?'person':'people'} prayed`:''}</span><div class="chips">${r.mine?`${r.answered?'':`<button data-aw="${r.id}">It’s been answered</button>`}<button data-rm="${r.id}">Remove</button>`:`${r.answered?'':`<button data-py="${r.id}" aria-pressed="${r.prayed}">${r.prayed?'I prayed ✓':'I prayed'}</button>`}${mine?`<button data-rm="${r.id}">Remove</button>`:''}`}</div></div>`).join(''):'<p>No requests yet. Yours could be the first.</p>'}`);
    const note=()=>$('#rn').textContent=$('#ra').checked?'Nobody in the group is told who wrote it, and your name isn’t stored with it. In a small group, people may still guess from what you say. It disappears after 60 days.':'The group will see your name.';note();$('#ra').onchange=note;
    $('#rf').onsubmit=async e=>{e.preventDefault();const b=$('#rf button'),v=$('#rb').value.trim();if(!v||b.disabled)return;b.disabled=true;
      try{const key=$('#ra').checked?[...crypto.getRandomValues(new Uint8Array(24))].map(n=>n.toString(16).padStart(2,'0')).join(''):null,r=await C.run('ask_prayer',{g:id,body:v,key});if(key)localStorage.setItem(PK,JSON.stringify({...keys(),[r]:key}));if(here()){show();toast('Your group can see it now')}}catch(z){err(z);b.disabled=false}};
    act('[data-py]',async b=>{await C.run('pray_for',{request:b.dataset.py,yes:b.getAttribute('aria-pressed')!=='true'});show()});
    const close=remove=>async b=>{const r=b.dataset.rm||b.dataset.aw;if(remove&&!confirm('Remove this request?'))return;await C.run('close_request',{request:r,remove,key:all[r]||null});if(remove){const k=keys();delete k[r];localStorage.setItem(PK,JSON.stringify(k))}show()};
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
  return{shareCard:()=>shareCard().catch(()=>{}),reminder,widgetKey:async()=>({...C.pub,key:await C.run('new_widget_key')}),clearWidgets:()=>C.run('clear_widget_keys'),account,groups,join,soon,signedIn:()=>!!uid()}
}
