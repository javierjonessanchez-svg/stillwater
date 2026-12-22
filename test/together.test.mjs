// Group plans and unnamed prayer requests, against a running Supabase-style stack (see groups.test.mjs)
import test from 'node:test';import assert from 'node:assert';import{execSync}from'child_process';
const U=process.env.SB||'http://localhost:4400',K=process.env.KEY||'anon',day=new Date().toISOString().slice(0,10);
const req=async(p,t,m='GET',b)=>{const r=await fetch(U+p,{method:m,headers:{apikey:K,...(t?{authorization:'Bearer '+t}:{}),'content-type':'application/json'},body:b?JSON.stringify(b):undefined});const x=await r.text();return{s:r.status,d:x?JSON.parse(x):null}};
const mk=async n=>{const r=await req('/auth/v1/signup',null,'POST',{email:`${n}${Date.now()}${Math.random().toString(36).slice(2)}@example.com`,password:'correct horse battery'}),t=r.d.access_token,id=r.d.user.id;await req('/rest/v1/profiles',t,'POST',{id,name:n});return{id,run:(f,b)=>req('/rest/v1/rpc/'+f,t,'POST',b),get:q=>req('/rest/v1/'+q,t),patch:(q,b)=>req('/rest/v1/'+q,t,'PATCH',b)}};
const no=r=>assert(r.s>=400,JSON.stringify(r));
test('group plans and prayer',async()=>{const[a,b,c]=await Promise.all(['Ana','Ben','Cruz'].map(mk)),g=(await a.run('create_group',{name:'T',week:5,pact:''})).d,code=(await a.get('invites?select=code')).d[0].code;await b.run('join_group',{code});
 // plans
 no(await c.run('start_study',{g,study:'worry',start:day}));no(await a.run('start_study',{g,study:'<script>',start:day}));no(await a.run('start_study',{g,study:'worry',start:'2020-01-01'}));assert.equal((await b.run('start_study',{g,study:'g-mount',start:day})).s,204);
 assert.equal((await b.run('finish_part',{g,part:1})).s,204);assert.equal((await b.run('finish_part',{g,part:1})).s,204);no(await c.run('finish_part',{g,part:1}));no(await c.run('study_status',{g}));
 assert.deepEqual((await a.run('study_status',{g})).d.find(p=>p.name==='Ben').parts,[1]);await b.patch(`profiles?id=eq.${b.id}`,{share:false});assert.equal((await a.run('study_status',{g})).d.length,1,'hidden readers stay hidden');await b.patch(`profiles?id=eq.${b.id}`,{share:true});
 // prayer
 const key='k'.repeat(48),r=(await b.run('ask_prayer',{g,body:'Quietly struggling',key})).d,n=(await b.run('ask_prayer',{g,body:'My exam'})).d;no(await c.run('ask_prayer',{g,body:'hi'}));no(await c.run('prayers',{g}));no(await b.run('ask_prayer',{g,body:'x',key:'short'}));no(await b.run('ask_prayer',{g,body:'x'.repeat(501)}));
 for(const x of[a,b,c])for(const t of['requests','request_prayed','study_done'])no(await x.get(t));
 const seen=(await a.run('prayers',{g})).d,q=seen.find(x=>x.id===r);assert.equal(q.name,null);assert.equal(q.mine,false);assert.deepEqual(Object.keys(q).sort(),['answered','body','count','day','id','mine','name','prayed']);assert.equal(seen.find(x=>x.id===n).name,'Ben');
 assert.equal((await b.run('prayers',{g})).d.find(x=>x.id===r).mine,false);assert.equal((await b.run('prayers',{g,keys:[key]})).d.find(x=>x.id===r).mine,true);
 no(await a.run('close_request',{request:r,remove:false}));no(await c.run('pray_for',{request:r,yes:true}));assert.equal((await a.run('pray_for',{request:r,yes:true})).s,204);assert.equal((await b.run('prayers',{g})).d.find(x=>x.id===r).count,1);
 if(!process.env.SB){const row=execSync(`psql -h 127.0.0.1 -p 5544 -U postgres -qAt -c "select * from public.requests where id='${r}'"`)+'';assert(!row.includes(b.id)&&!row.includes(key),'even the database doesn’t hold who wrote it')}
 assert.equal((await b.run('close_request',{request:r,remove:false,key})).s,204);assert.equal((await a.run('close_request',{request:r,remove:true})).s,204,'the group’s owner can remove anything');no(await a.run('close_request',{request:r,remove:true}));
 // profile card
 assert.equal((await b.patch(`profiles?id=eq.${b.id}`,{card:{l:3}})).s,204);assert.equal((await a.get(`profiles?select=card&id=eq.${b.id}`)).d[0].card.l,3);assert.equal((await c.get(`profiles?select=card&id=eq.${b.id}`)).d.length,0);no(await b.patch(`profiles?id=eq.${b.id}`,{card:{x:'y'.repeat(3000)}}));await a.patch(`profiles?id=eq.${b.id}`,{card:{l:99}});assert.equal((await b.get(`profiles?select=card&id=eq.${b.id}`)).d[0].card.l,3)});
