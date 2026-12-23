// Privacy tests against a running Supabase-style stack: SB=http://localhost:4400 KEY=x node --test test/groups.test.mjs
import test from 'node:test';import assert from 'node:assert';
const U=process.env.SB||'http://localhost:4400',K=process.env.KEY||'anon';
const req=async(p,{t,m='GET',b,h={}}={})=>{const r=await fetch(U+p,{method:m,headers:{apikey:K,...(t?{authorization:'Bearer '+t}:{}),'content-type':'application/json',...h},body:b?JSON.stringify(b):undefined});const x=await r.text();return{s:r.status,d:x?JSON.parse(x):null}};
const mk=async n=>{const r=await req('/auth/v1/signup',{m:'POST',b:{email:`${n}${Date.now()}${Math.random().toString(36).slice(2)}@example.com`,password:'correct horse battery'}});assert.equal(r.s,200,JSON.stringify(r.d));const o={t:r.d.access_token,id:r.d.user.id};
 o.get=q=>req('/rest/v1/'+q,{t:o.t});o.post=(q,b,h)=>req('/rest/v1/'+q,{t:o.t,m:'POST',b,h});o.patch=(q,b)=>req('/rest/v1/'+q,{t:o.t,m:'PATCH',b,h:{prefer:'return=representation'}});o.del=q=>req('/rest/v1/'+q,{t:o.t,m:'DELETE',h:{prefer:'return=representation'}});o.run=(f,b={})=>o.post('rpc/'+f,b);
 assert.equal((await o.post('profiles',{id:o.id,name:n})).s,201);return o};
const none=r=>assert.ok(r.s>=400||(Array.isArray(r.d)&&r.d.length===0),JSON.stringify(r)),day=new Date().toISOString().slice(0,10);
test('groups keep outsiders out',async()=>{
 const [a,b,c]=await Promise.all(['Ana','Ben','Cruz'].map(mk));
 for(const x of[a,b,c]){assert.equal((await x.post('user_state',{user_id:x.id,data:{notes:{a:'secret'}}})).s,201);assert.equal((await x.post('activity',{user_id:x.id,day,minutes:10,goal:15,ref:'JHN.3.16'})).s,201)}
 const g=(await a.run('create_group',{name:'Tuesday',week:5,pact:'Coffee'})).d;assert.match(g,/^[0-9a-f-]{36}$/);
 const code=(await a.get('invites?select=code')).d[0].code;assert.match(code,/^[A-Z2-9]{12}$/);
 // outsider c
 for(const q of['groups','invites','members','messages','prayed'])none(await c.get(q));
 none(await c.get(`profiles?id=eq.${a.id}`));none(await c.get(`activity?user_id=eq.${a.id}`));none(await c.get(`user_state?user_id=eq.${a.id}`));
 none(await c.post('members',{group_id:g,user_id:c.id}));none(await c.post('messages',{group_id:g,body:'hi'}));none(await c.post('groups',{name:'x',owner:a.id}));
 none(await c.run('join_group',{code:'AAAAAAAAAAAA'}));none(await c.run('new_invite',{g}));none(await c.run('remove_member',{g,who:a.id}));none(await c.run('leave_group',{g}));
 none(await c.patch(`groups?id=eq.${g}`,{name:'hacked'}));none(await c.patch(`user_state?user_id=eq.${a.id}`,{data:{}}));none(await c.del(`user_state?user_id=eq.${a.id}`));
 none(await c.post('activity',{user_id:a.id,day:'2020-01-01',minutes:1,goal:1,ref:'JHN.1.1'}));
 // signed out
 for(const q of['profiles','user_state','activity','groups','invites','members','messages','prayed','blocks'])none(await req('/rest/v1/'+q));
 for(const f of['delete_account','join_group','create_group'])assert.ok((await req('/rest/v1/rpc/'+f,{m:'POST',b:f==='join_group'?{code}:f==='create_group'?{name:'x'}:{}})).s>=400);
 // b joins
 assert.equal((await b.run('join_group',{code:code.toLowerCase()})).d,g);
 assert.equal((await b.get(`activity?user_id=eq.${a.id}`)).d.length,1);none(await b.get(`user_state?user_id=eq.${a.id}`));
 assert.equal((await b.get('groups?select=id,members(count)')).d[0].members[0].count,2);
 // cannot act as someone else, or take over
 none(await b.post('messages',{group_id:g,body:'x',user_id:a.id}));none(await b.patch(`groups?id=eq.${g}`,{name:'mine'}));none(await a.patch(`groups?id=eq.${g}`,{owner:b.id}));none(await b.run('remove_member',{g,who:a.id}));none(await b.patch(`profiles?id=eq.${a.id}`,{name:'x'}));
 assert.equal((await a.post('messages',{group_id:g,kind:'prayer',body:'My exam'})).s,201);const m=(await b.get('messages?select=id,body,profiles!messages_user_id_fkey(name),prayed(user_id)')).d[0];assert.equal(m.profiles.name,'Ana');
 assert.equal((await b.post('prayed',{message_id:m.id})).s,201);none(await c.post('prayed',{message_id:m.id}));none(await b.del(`messages?id=eq.${m.id}`));none(await a.patch(`messages?id=eq.${m.id}`,{body:'edited'}));
 // hiding and blocking
 await a.patch(`profiles?id=eq.${a.id}`,{share:false});none(await b.get(`activity?user_id=eq.${a.id}`));await a.patch(`profiles?id=eq.${a.id}`,{share:true});
 assert.equal((await b.post('blocks',{blocked:a.id})).s,201);none(await b.get(`messages?user_id=eq.${a.id}`));none(await a.get(`activity?user_id=eq.${b.id}`));none(await a.get('blocks'));await b.del(`blocks?blocked=eq.${a.id}`);
 // flooding
 let last;for(let i=0;i<22;i++)last=await b.post('messages',{group_id:g,body:'spam '+i});assert.ok(last.s>=400);assert.match(last.d.message,/Too many/);
 none(await a.post('messages',{group_id:g,body:'x'.repeat(1001)}));none(await a.post('messages',{group_id:g,body:'x',created_at:'2000-01-01'}));
 // removed people lose access and the old code dies
 assert.ok((await a.run('remove_member',{g,who:b.id})).s<300);none(await b.get('messages?user_id=eq.'+a.id));none(await b.get(`activity?user_id=eq.${a.id}`));none(await b.run('join_group',{code}));
 // owner deletes the account: group passes on, everything of theirs goes
 const c2=(await a.get('invites?select=code')).d[0].code;await c.run('join_group',{code:c2});assert.ok((await a.run('delete_account')).s<300);
 const left=(await c.get('groups')).d;assert.equal(left.length,1);assert.equal(left[0].owner,c.id);none(await c.get(`profiles?id=eq.${a.id}`));
 assert.ok((await c.run('leave_group',{g})).s<300);none(await c.get('groups'));
 none(await c.post('user_state?on_conflict=user_id',{user_id:c.id,data:{x:'y'.repeat(2100000)}},{prefer:'resolution=merge-duplicates'}));
});
test('check-in lines and invite previews tell only the right people',async()=>{
 const [a,b,c]=await Promise.all(['Ana','Ben','Cruz'].map(mk));
 const g=(await a.run('create_group',{name:'Dawn',week:4,pact:'Coffee'})).d,code=(await a.get('invites?select=code')).d[0].code;
 const see=await req('/rest/v1/rpc/invite_preview',{m:'POST',b:{code}});assert.deepEqual(see.d,{group:'Dawn',by:'Ana',week:4,pact:'Coffee',people:1});
 assert.equal((await req('/rest/v1/rpc/invite_preview',{m:'POST',b:{code:'AAAAAAAAAAAA'}})).d,null);
 assert.equal((await b.run('join_group',{code})).s,200);
 assert.equal((await a.post('activity',{user_id:a.id,day,minutes:15,goal:15,ref:'JHN.3.16'})).s,201);
 assert.equal((await a.patch(`activity?user_id=eq.${a.id}&day=eq.${day}`,{note:'He knows me'})).s,200);
 const q=`activity?select=note&user_id=eq.${a.id}`;assert.equal((await b.get(q)).d[0].note,'He knows me');none(await c.get(q));none(await b.patch(q,{note:'changed'}));
 assert.ok((await a.patch(`activity?user_id=eq.${a.id}`,{note:'x'.repeat(281)})).s>=400);
 // syncing the day again keeps the line; hiding my reading hides it too
 assert.ok((await a.post('activity',{user_id:a.id,day,minutes:20,goal:15,ref:'JHN.3.17'},{prefer:'resolution=merge-duplicates'})).s<300);assert.equal((await b.get(q)).d[0].note,'He knows me');
 await a.patch(`profiles?id=eq.${a.id}`,{share:false});none(await b.get(q));
});
