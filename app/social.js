// Account, sync and groups. Only loaded with a Supabase project set in config.js.
import * as C from './cloud.js';
import {merge,pack} from './sync.js';
export {enabled,me} from './cloud.js';
export function social(x){
  const {S,save,open,show,put,bind,toast,esc,human,valid,dayKey,secsToday,weekDays,days,goTo,shareText,home,refresh,$,title}=x;
  const q=encodeURIComponent,uid=()=>C.me()?.id;
  const err=e=>toast(e.message||'That didn’t work. Try again.',4200);
  const act=(sel,fn)=>bind(sel,async b=>{if(b.disabled)return;b.disabled=true;try{await fn(b)}catch(e){err(e)}finally{b.disabled=false}});
  const view=(t,f,push=true)=>open(t,()=>{put('<p class="mute">Loading…</p>');f().catch(e=>{if(title()===t){put(`<p>${esc(e.message)}</p><button class="btn" id="again">Try again</button>`);bind('#again',show)}})},push);

  /* ---------- sync ---------- */
  let busy=null,timer=0;
  function sync(){return busy??=(async()=>{
    const id=uid();if(!id)return;const [r]=await C.rows(`user_state?select=data&user_id=eq.${id}`);
    if(uid()!==id)return;
    const old=pack(S),before=JSON.stringify(old),o=r?merge(pack(S),r.data):pack(S),now=JSON.stringify(o);
    Object.assign(S,o);save(false);if(now!==before)refresh(old);
    if(!r||JSON.stringify(merge(r.data,r.data))!==now)await C.upsert('user_state',{user_id:id,data:o,updated_at:new Date().toISOString()});
    await activity()})().finally(()=>busy=null)}
  async function activity(){const m=Math.min(1440,Math.floor(secsToday()/60));if(m)await C.upsert('activity',{user_id:uid(),day:dayKey(),minutes:m,goal:S.goal,ref:S.pos})}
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
        S.owner=uid();
        const[p]=await C.rows(`profiles?select=name,share&id=eq.${uid()}`);if(p){S.name=p.name;S.at||=0}else{S.name||=em.split('@')[0].slice(0,30);await C.add('profiles',{id:uid(),name:S.name})}
        save(false);await sync();toast(`Signed in as ${S.name}`);x.pop();then()}
      catch(z){err(z);b.disabled=false}}},true)}
  function account(){if(!uid())return signIn(account);view('Account',async()=>{
    const[p]=await C.rows(`profiles?select=name,share&id=eq.${uid()}`);if(title()!=='Account')return;
    put(`<p class="mute">Signed in as ${esc(C.me().email)}</p><p><label for="pn">Name your friends see</label><input id="pn" class="field" maxlength="30" value="${esc(p?.name||S.name)}"></p>
    <label class="set"><span>Show my groups my minutes and passage</span><select id="ps"><option value="1">Yes</option><option value="" ${p?.share===false?'selected':''}>No</option></select></label>
    <button class="row" id="sy"><b>Sync now</b><span class="mute">Happens by itself while you read</span></button><button class="row" id="pw"><b>Change password</b></button>
    <button class="row" id="bl"><b>Blocked people</b></button><button class="row" id="xp"><b>Export everything</b><span class="mute">Your account, notes, progress and messages in one file</span></button>
    <button class="row" id="so"><b>Sign out</b></button><button class="row" id="da"><b>Delete my account</b><span class="mute">Removes everything stored online</span></button>`);
    $('#pn').onchange=async e=>{const n=e.target.value.trim();if(!n)return;try{await C.change(`profiles?id=eq.${uid()}`,{name:n});S.name=n;save();toast('Name changed')}catch(z){err(z)}};
    $('#ps').onchange=async e=>{try{await C.change(`profiles?id=eq.${uid()}`,{share:!!e.target.value});toast(e.target.value?'Groups can see your reading':'Your reading is hidden')}catch(z){err(z);show()}};
    act('#sy',async()=>{await sync();toast('Everything is synced')});act('#bl',async()=>blocked());act('#xp',exportAll);
    bind('#pw',()=>open('Change password',()=>{put('<form id="cf"><p><label for="np">New password, at least 10 characters</label><input id="np" class="field" type="password" minlength="10" required autocomplete="new-password"></p><button class="btn main">Change password</button></form>');$('#cf').onsubmit=async e=>{e.preventDefault();try{await C.setPassword($('#np').value);x.pop();show();toast('Password changed')}catch(z){err(z)}}},true));
    act('#so',async()=>{let ok=true;await sync().catch(()=>ok=false);if(!ok&&!confirm('Your latest notes haven’t been backed up, because you’re offline. Sign out anyway?'))return;const clear=ok&&confirm('Also remove your notes and progress from this phone? They stay in your account.');await C.signOut();if(clear)x.wipe();x.close();toast('Signed out')});
    act('#da',async()=>{if(!confirm('Delete your account, messages and everything stored online? This can’t be undone. What’s on this phone stays.'))return;await C.deleteAccount();delete S.owner;save(false);x.close();toast('Your account is deleted')})})}
  function download(o,n){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
  async function exportAll(){await sync();const id=uid(),all=async t=>{let o=[];for(;;){const r=await C.rows(`${t}&limit=500&offset=${o.length}`);o=o.concat(r);if(r.length<500)return o}};
    const[p,g,a,m]=await Promise.all([C.rows(`profiles?id=eq.${id}`),C.rows('groups?select=name,week,pact,created_at'),all(`activity?user_id=eq.${id}&order=day`),all(`messages?user_id=eq.${id}&order=id`)]);
    download({email:C.me().email,profile:p[0],groups:g,activity:a,messages:m,...pack(S)},`stillwater-${dayKey()}.json`)}
  function blocked(){view('Blocked people',async()=>{const b=await C.rows('blocks?select=blocked'),n=b.length?await C.rows(`profiles?select=id,name&id=in.(${b.map(k=>k.blocked).join()})`):[];
    put(b.length?b.map(k=>`<div class="set"><span>${esc(n.find(p=>p.id===k.blocked)?.name||'Someone no longer in your groups')}</span><button class="btn" data-u="${k.blocked}">Unblock</button></div>`).join(''):'<p>You haven’t blocked anyone.</p>');
    act('[data-u]',async k=>{await C.drop(`blocks?blocked=eq.${k.dataset.u}&user_id=eq.${uid()}`);show()})})}

  /* ---------- groups ---------- */
  function groups(push=false){if(!uid())return signIn(()=>groups(push));view('Friends',async()=>{
    const g=await C.rows('groups?select=id,name,members(count)&order=created_at');if(title()!=='Friends')return;
    put(`${g.length?g.map(k=>`<button class="row" data-g="${k.id}"><b>${esc(k.name)}</b><span class="mute">${k.members[0].count} ${k.members[0].count===1?'person':'people'}</span></button>`).join(''):'<p>Start a group and send your friends the invite, or join one with a code.</p>'}
    <h3>Start a group</h3><form id="gf"><p><label for="gn">Group name</label><input id="gn" class="field" maxlength="40" required></p><button class="btn main">Start group</button></form>
    <h3>Join a group</h3><form id="jf"><p><label for="jc">Invite code or link</label><input id="jc" class="field" autocapitalize="characters" autocomplete="off" required></p><button class="btn main">Join group</button></form>
    <h3>Without accounts</h3><button class="row" id="old"><b>Send a check-in by message</b><span class="mute">For friends who don’t want an account</span></button><button class="row" id="ac"><b>My account</b></button>`);
    bind('[data-g]',b=>group(b.dataset.g));bind('#old',()=>x.checkins(true));bind('#ac',account);
    const f=(id,fn)=>$(id).onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{group(await fn())}catch(z){err(z)}b.disabled=false};
    f('#gf',()=>C.run('create_group',{name:$('#gn').value.trim(),week:S.week,pact:S.pact}));f('#jf',()=>C.run('join_group',{code:codeOf($('#jc').value)}))},push)}
  const codeOf=s=>(/join=([A-Za-z0-9]+)/.exec(s)?.[1]||s).trim().toUpperCase();
  function join(code){const go=()=>open('Join a group',()=>{put('<p>A friend invited you to their reading group. People in it will see your name, your daily minutes and the passage you’re on. You can turn that off in your account.</p><button class="btn main" id="jy">Join group</button>');act('#jy',async()=>{const g=await C.run('join_group',{code:codeOf(code)});x.pop();group(g)})});uid()?go():signIn(go)}
  const since=()=>{const d=new Date();return dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay(),12))};
  function group(id){view('Group',async()=>{
    const[[g],mem]=await Promise.all([C.rows(`groups?select=*,invites(code,expires_at)&id=eq.${id}`),C.rows(`members?select=user_id,profiles(name)&group_id=eq.${id}&order=joined_at`)]);
    if(!g)throw Error('You’re no longer in this group.');await activity().catch(()=>{});
    // friends can be a day ahead or behind in other time zones, so "today" also accepts tomorrow's date
    const w0=since(),a=await C.rows(`activity?select=*&user_id=in.(${mem.map(m=>m.user_id).join()})&day=gte.${w0}&order=day`),mine=g.owner===uid(),td=dayKey();
    if(title()!=='Group')return;const inv=Array.isArray(g.invites)?g.invites[0]:g.invites;
    put(`<h3>${esc(g.name)}</h3><p class="mute">Goal: ${days(g.week)} a week.${g.pact?` Pact: ${esc(g.pact)}`:''}</p><div class="chips"><button id="ch">Messages</button><button id="iv">Invite</button>${mine?'<button id="ed">Edit</button>':''}<button id="lv">Leave</button></div>
    <h3>This week</h3>${mem.map(m=>{const r=a.filter(k=>k.user_id===m.user_id),t=r.filter(k=>k.day>=td).at(-1),l=r.at(-1),d=r.filter(k=>k.minutes>=k.goal).length,n=esc(m.profiles?.name||'A friend'),me=m.user_id===uid();
      return`<div class="row"><b>${n}${me?' (you)':''}</b><span>${t?`${t.minutes>=t.goal?'Finished':'Read'} ${t.minutes} of ${t.goal} minutes today`:'Nothing yet today'}. ${d} of ${days(g.week)}${d>=g.week?', goal met':''}.</span>${me?'':`<div class="chips">${l?`<button data-r="${esc(l.ref)}">Read ${esc(human(l.ref))}</button>`:''}<button data-n="${n}" data-t="${t?1:''}">${t?'Encourage':'Nudge'}</button><button data-o="${m.user_id}" data-w="${n}">Options</button></div>`}</div>`}).join('')}`);
    bind('#ch',()=>chat(id,g.name));bind('[data-r]',b=>valid(b.dataset.r)&&goTo(b.dataset.r));
    act('[data-n]',async b=>{await C.add('messages',{group_id:id,body:b.dataset.t?`Well done today, ${b.dataset.n}!`:`${b.dataset.n}, have you had a chance to read today?`,ref:S.pos});toast('Sent to the group');b.disabled=true});
    act('#iv',async()=>{let c=inv?.code;if(!c||new Date(inv.expires_at)<Date.now()){if(!mine)throw Error('The invite has expired. Ask the person who runs the group to open Invite.');c=await C.run('new_invite',{g:id})}
      await shareText(`Join my Bible reading group “${g.name}”. Code: ${c}\n${home()}#join=${c}\nThe code works for 7 days. Only share it with people you want in the group.`)});
    bind('#ed',()=>open('Edit group',()=>{put(`<form id="ef"><p><label for="en">Group name</label><input id="en" class="field" maxlength="40" required value="${esc(g.name)}"></p><label class="set"><span>Days a week</span><select id="ew">${[1,2,3,4,5,6,7].map(k=>`<option ${k===g.week?'selected':''}>${k}</option>`).join('')}</select></label><p><label for="ep">Pact: what happens if someone misses it</label><input id="ep" class="field" maxlength="120" placeholder="Buys the coffee" value="${esc(g.pact)}"></p><button class="btn main">Save changes</button></form><button class="row" id="ni"><b>Make a new invite code</b><span class="mute">The old one stops working</span></button>`);
      $('#ef').onsubmit=async e=>{e.preventDefault();try{await C.change(`groups?id=eq.${id}`,{name:$('#en').value.trim(),week:+$('#ew').value,pact:$('#ep').value.trim()});x.pop();show()}catch(z){err(z)}};act('#ni',async()=>{toast('New code: '+await C.run('new_invite',{g:id}),5000)})},true));
    act('#lv',async()=>{if(!confirm(mem.length>1?'Leave this group?':'You’re the last person here, so leaving deletes the group. Leave?'))return;await C.run('leave_group',{g:id});x.pop();show()});
    bind('[data-o]',b=>open('Options',()=>{put(`<h3>${esc(b.dataset.w)}</h3><button class="row" id="bk"><b>Block</b><span class="mute">You won’t see each other’s messages or reading</span></button>${mine?'<button class="row" id="rm"><b>Remove from group</b><span class="mute">Also changes the invite code</span></button>':''}`);
      act('#bk',async()=>{await C.add('blocks',{blocked:b.dataset.o});x.pop();show();toast('Blocked')});act('#rm',async()=>{if(!confirm('Remove this person from the group?'))return;await C.run('remove_member',{g:id,who:b.dataset.o});x.pop();show()})},true))})}

  /* ---------- messages ---------- */
  function chat(id,name){view('Messages',async()=>{
    put(`<p class="mute">${esc(name)}. Everyone in the group can read these.</p><div id="ms" aria-live="polite"></div><form id="mf"><label for="mb">Message</label><textarea id="mb" class="field" style="min-height:5rem" maxlength="1000" required></textarea><label class="set"><span>Send as</span><select id="mk"><option value="chat">Message</option><option value="prayer">Prayer request</option></select></label><label class="set"><span>Attach ${esc(human(x.current()))}</span><input type="checkbox" id="mv" style="width:24px;height:24px"></label><button class="btn main" style="margin-top:.8rem">Send</button></form>`);
    const box=$('#ms');let old='';
    async function load(){const m=(await C.rows(`messages?select=id,user_id,kind,body,ref,created_at,profiles!messages_user_id_fkey(name),prayed(user_id)&group_id=eq.${id}&order=id.desc&limit=60`)).reverse(),k=JSON.stringify(m);if(k===old||!box.isConnected)return;old=k;
      box.innerHTML=m.length?m.map(v=>{const me=v.user_id===uid(),p=v.prayed.length,did=v.prayed.some(z=>z.user_id===uid());return`<div class="row"><b>${esc(v.profiles?.name||'Someone')}${v.kind==='prayer'?' asks for prayer':''}</b><p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:.2rem 0">${esc(v.body)}</p><span class="mute">${esc(new Date(v.created_at).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'}))}${p?`. ${p} prayed`:''}</span><div class="chips">${v.ref&&valid(v.ref)?`<button data-r="${esc(v.ref)}">${esc(human(v.ref))}</button>`:''}${v.kind==='prayer'&&!me?`<button data-p="${v.id}" aria-pressed="${did}">I prayed</button>`:''}${me?`<button data-d="${v.id}">Delete</button>`:''}</div></div>`}).join(''):'<p>No messages yet. Say hello, or share a prayer request.</p>';
      bind('#ms [data-r]',b=>goTo(b.dataset.r));act('[data-p]',async b=>{b.getAttribute('aria-pressed')==='true'?await C.drop(`prayed?message_id=eq.${b.dataset.p}&user_id=eq.${uid()}`):await C.add('prayed',{message_id:+b.dataset.p});await load()});
      act('[data-d]',async b=>{await C.drop(`messages?id=eq.${b.dataset.d}`);await load()})}
    await load();$('#mf').scrollIntoView({block:'end'});
    const t=setInterval(()=>{if(!box.isConnected)return clearInterval(t);if(!document.hidden)load().catch(()=>{})},6000);
    $('#mf').onsubmit=async e=>{e.preventDefault();const b=$('#mf button'),v=$('#mb').value.trim();if(!v)return;b.disabled=true;try{await C.add('messages',{group_id:id,kind:$('#mk').value,body:v,...($('#mv').checked?{ref:x.current()}:{})});if(box.isConnected){$('#mb').value='';$('#mk').value='chat';$('#mv').checked=false;await load();$('#mf').scrollIntoView({block:'end'})}}catch(z){err(z)}b.disabled=false}})}
  if(uid())sync().catch(()=>{});
  return{account,groups,join,soon,signedIn:()=>!!uid()}
}
