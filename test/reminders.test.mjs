// Streaks, reminders, nudges and widget keys. Needs a TEST stack: SB=url DB=postgres://... node --test test/reminders.test.mjs
import test from 'node:test';import assert from 'node:assert';import {execFileSync} from 'node:child_process';import {createRequire} from 'node:module';import crypto from 'node:crypto';
import {encrypt,vapid,newKeys,handler} from '../supabase/functions/remind/index.ts';
const U=process.env.SB||'http://localhost:4400',DB=process.env.DB||'postgres://postgres@127.0.0.1:5544/postgres';
const sql=q=>execFileSync('psql',[DB,'-qAtv','ON_ERROR_STOP=1','-c',q],{encoding:'utf8'}).trim();
const req=async(p,{t,b,m}={})=>{const r=await fetch(U+p,{method:m||(b?'POST':'GET'),headers:{apikey:'x',...(t?{authorization:'Bearer '+t}:{}),'content-type':'application/json'},body:b&&JSON.stringify(b)});const x=await r.text();return{s:r.status,d:x?JSON.parse(x):null}};
const mk=async n=>{const r=await req('/auth/v1/signup',{b:{email:`${n}${Math.random().toString(36).slice(2)}@example.com`,password:'correct horse battery'}}),t=r.d.access_token,o={id:r.d.user.id,run:async(f,b={})=>req('/rest/v1/rpc/'+f,{t,b}),post:(q,b)=>req('/rest/v1/'+q,{t,b}),patch:(q,b)=>req('/rest/v1/'+q,{t,b,m:'PATCH'})};assert.equal((await o.post('profiles',{id:o.id,name:n})).s,201);return o};
const D=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),ran=n=>crypto.randomBytes(n).toString('base64url');
const phone=()=>{const e=crypto.createECDH('prime256v1');e.generateKeys();return{e,endpoint:'https://fcm.googleapis.com/fcm/send/'+ran(20),p256dh:e.getPublicKey('base64url'),auth:ran(16)}};
const act=(x,days,min=20)=>x.post('activity',days.map(n=>({user_id:x.id,day:D(n),minutes:min,goal:15,ref:'JHN.3.16'})));
const secret=()=>sql('select secret from app.config');
test('streaks',async()=>{const[a,b]=await Promise.all(['Ana','Ben'].map(mk));
 const g=(await a.run('create_group',{name:'Tue'})).d,code=sql(`select code from invites where group_id='${g}'`);await b.run('join_group',{code});
 sql(`update members set joined_at=now()-interval '9 days'-(user_id='${a.id}')::int*interval '1 hour' where group_id='${g}'`);
 await act(a,[-1,-2,-3,-5]);await act(b,[0,-1,-2]);let s=(await a.run('group_status',{g,day:D(0)})).d;const p=n=>s.people.find(q=>q.name===n);
 assert.deepEqual([p('Ana').streak,p('Ben').streak,s.streak],[3,3,2]);assert.equal(p('Ana').done,false);assert.equal(p('Ben').done,true);
 await act(a,[0]);s=(await b.run('group_status',{g,day:D(0)})).d;assert.deepEqual([p('Ana').streak,s.streak],[4,3]);
 await a.patch('profiles?id=eq.'+a.id,{share:false});s=(await b.run('group_status',{g,day:D(0)})).d;assert.deepEqual([p('Ana').hidden,p('Ana').done,p('Ana').minutes,p('Ana').streak,p('Ana').ref,p('Ana').week],[true,false,null,0,null,null]);
 const c=await mk('Cruz');assert.ok((await c.run('group_status',{g,day:D(0)})).s>=400);
 // widget keys
 const k=(await b.run('new_widget_key')).d;await a.patch('profiles?id=eq.'+a.id,{share:true});let w=(await req('/rest/v1/rpc/widget',{b:{key:k,day:D(0)}})).d;
 assert.equal(w.streak,3);assert.deepEqual(w.groups[0].people.map(q=>[q.name,q.done]),[['Ana',true],['Ben',true]]);assert.ok(!JSON.stringify(w).includes(a.id));
 assert.ok((await req('/rest/v1/rpc/widget',{b:{key:'nope',day:D(0)}})).s>=400);await b.run('clear_widget_keys');assert.ok((await req('/rest/v1/rpc/widget',{b:{key:k,day:D(0)}})).s>=400);
 await b.post('blocks',{blocked:a.id});s=(await a.run('group_status',{g,day:D(0)})).d;assert.equal(p('Ben').hidden,true)});
test('evening reminders and nudges',async()=>{const[a,b,c]=await Promise.all(['Ana','Ben','Cruz'].map(mk));
 const g=(await a.run('create_group',{name:'Tue'})).d,code=sql(`select code from invites where group_id='${g}'`);await b.run('join_group',{code});await c.run('join_group',{code});
 const ph=phone(),set=(x,h,o={})=>x.run('set_reminder',{endpoint:h.endpoint,p256dh:h.p256dh,auth:h.auth,at:'00:00',tz:'UTC',friends:true,...o});
 for(const e of['http://fcm.googleapis.com/x','https://evil.com/fcm.googleapis.com/','https://evilpush.apple.com.evil.io/x','https://169.254.169.254/'])assert.ok((await set(a,{...ph,endpoint:e})).s>=400,e);
 assert.ok((await set(a,ph,{tz:'Mars/Base'})).s>=400);assert.ok((await set(a,ph)).s<300);assert.equal((await a.run('my_reminder')).d.at,'00:00');
 const S=secret(),jobs=async()=>(await req('/rest/v1/rpc/push_jobs',{b:{secret:S}})).d.jobs.filter(j=>j.endpoint===ph.endpoint);
 assert.ok((await req('/rest/v1/rpc/push_jobs',{b:{secret:'x'}})).s>=400);assert.ok((await a.run('push_jobs',{secret:'x'})).s>=400);assert.ok((await req('/rest/v1/rpc/push_report',{b:{secret:'x',gone:[ph.endpoint]}})).s>=400);
 assert.equal((await jobs()).length,0,'a time already past waits for tomorrow');
 const again=()=>sql(`update app.reminders set sent=null where user_id='${a.id}'`);again();let j=await jobs();assert.equal(j.length,1);assert.equal(j[0].message.body,'There’s still time for today’s reading. Ben and Cruz haven’t finished today.');assert.equal((await jobs()).length,0,'once a day');
 await act(a,[0]);await act(b,[0]);again();assert.equal((await jobs())[0].message.body,'Cruz hasn’t finished today. Send some encouragement?');
 await c.patch('profiles?id=eq.'+c.id,{share:false});again();assert.equal((await jobs())[0].message.body,'Everyone in Tue has read today.');
 // nudge
 assert.equal((await b.run('nudge',{g,who:a.id})).d,true);assert.equal((await b.run('nudge',{g,who:a.id})).d,false);assert.equal((await b.run('nudge',{g,who:c.id})).d,false);assert.match((await jobs())[0].message.title,/^Ben/);
 const o=await mk('Out');assert.ok((await o.run('nudge',{g,who:a.id})).s>=400);
 // the sender, with a pretend push service that says the phone is gone
 again();const post=await(async()=>{const seen=[];const env={url:U,fetch:async(u,q)=>String(u).startsWith(U)?fetch(u,q):(seen.push([u,q]),new Response('',{status:u===ph.endpoint?410:201}))};const R=(b)=>handler(new Request('http://x',{method:'POST',headers:{apikey:'x'},body:JSON.stringify(b)}),env);
  assert.equal((await R({secret:'bad'})).status,401);if(!sql('select vapid_pub from app.config')){assert.deepEqual(await(await R({secret:S})).json(),{keys:'made'})}
  assert.ok((await a.run('push_key')).d.length===87);sql("update app.config set home='https://example.com/'");assert.equal((await(await R({secret:S})).json()).gone,1);return seen.find(x=>x[0]===ph.endpoint)})();
 assert.equal(sql(`select count(*) from app.devices where endpoint='${ph.endpoint}'`),'0');
 const ece=createRequire((process.env.ECE||'/tmp/claude-0/s/352347717357/scratchpad/ece')+'/x.js')('http_ece');
 assert.match(ece.decrypt(Buffer.from(post[1].body),{version:'aes128gcm',privateKey:ph.e,authSecret:ph.auth}).toString(),/Everyone in Tue/);
 const[,t,k]=/^vapid t=(.+), k=(.+)$/.exec(post[1].headers.authorization),[h,q,sig]=t.split('.'),raw=Buffer.from(k,'base64url');
 const key=crypto.createPublicKey({key:{kty:'EC',crv:'P-256',x:raw.subarray(1,33).toString('base64url'),y:raw.subarray(33).toString('base64url')},format:'jwk'});
 assert.ok(crypto.verify('sha256',Buffer.from(h+'.'+q),{key,dsaEncoding:'ieee-p1363'},Buffer.from(sig,'base64url')));assert.deepEqual({...JSON.parse(Buffer.from(q,'base64url')),exp:0},{aud:'https://fcm.googleapis.com',exp:0,sub:'https://example.com/'});
 // stopping, and private tables stay private
 await set(a,ph);await a.run('stop_reminder',{endpoint:ph.endpoint});assert.equal((await a.run('my_reminder')).d,null);
 assert.equal(sql("select count(*) from information_schema.role_table_grants where table_schema='app' and grantee in('anon','authenticated','PUBLIC')"),'0')});
