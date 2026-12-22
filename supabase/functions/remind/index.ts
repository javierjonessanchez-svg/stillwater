// Sends evening reminders and nudges to phones (Web Push: RFC 8030, 8188, 8291, 8292).
// Supabase > Edge Functions > new function named "remind" > paste this > turn "Verify JWT" off.
// It does nothing without the random secret that only the database knows.
const enc=new TextEncoder(),sub=crypto.subtle,EC={name:'ECDSA',namedCurve:'P-256'},DH={name:'ECDH',namedCurve:'P-256'};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const hkdf=async(salt,ikm,info,n)=>new Uint8Array(await sub.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await sub.importKey('raw',ikm,'HKDF',false,['deriveBits']),n*8));
export async function newKeys(){const k=await sub.generateKey(EC,true,['sign','verify']);return{pub:b64(await sub.exportKey('raw',k.publicKey)),priv:await sub.exportKey('jwk',k.privateKey)}}
export async function encrypt(text,p256dh,auth){
  const theirs=un64(p256dh),me=await sub.generateKey(DH,true,['deriveBits']),mine=new Uint8Array(await sub.exportKey('raw',me.publicKey)),salt=crypto.getRandomValues(new Uint8Array(16));
  const secret=new Uint8Array(await sub.deriveBits({name:'ECDH',public:await sub.importKey('raw',theirs,DH,false,[])},me.privateKey,256));
  const ikm=await hkdf(un64(auth),secret,cat(enc.encode('WebPush: info\0'),theirs,mine),32);
  const key=await hkdf(salt,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(salt,ikm,enc.encode('Content-Encoding: nonce\0'),12);
  const body=new Uint8Array(await sub.encrypt({name:'AES-GCM',iv:nonce},await sub.importKey('raw',key,'AES-GCM',false,['encrypt']),cat(enc.encode(text),new Uint8Array([2]))));
  return cat(salt,new Uint8Array([0,0,16,0,65]),mine,body)}
export async function vapid(endpoint,home,pub,priv){
  const part=o=>b64(enc.encode(JSON.stringify(o))),t=part({typ:'JWT',alg:'ES256'})+'.'+part({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1e3)+43200,sub:home});
  const key=await sub.importKey('jwk',{kty:priv.kty,crv:priv.crv,x:priv.x,y:priv.y,d:priv.d},EC,false,['sign']);
  return`vapid t=${t}.${b64(await sub.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(t)))}, k=${pub}`}
export async function handler(req,env){
  const no=(s,m)=>new Response(m,{status:s});if(req.method!=='POST')return no(405,'POST only');
  let secret;try{({secret}=await req.json())}catch{}if(typeof secret!=='string')return no(401,'No');
  const rpc=async(f,b)=>{const r=await env.fetch(`${env.url}/rest/v1/rpc/${f}`,{method:'POST',headers:{'content-type':'application/json',apikey:req.headers.get('apikey')||''},body:JSON.stringify({secret,...b})});if(!r.ok)throw Error(f+' '+r.status);const t=await r.text();return t?JSON.parse(t):null};
  let d;try{d=await rpc('push_jobs')}catch(e){console.error(e.message);return no(401,'No')}
  if(!d.pub){const k=await newKeys();await rpc('push_report',k);return Response.json({keys:'made'})}
  const gone=[];let sent=0;
  await Promise.all(d.jobs.map(async j=>{try{
    const r=await env.fetch(j.endpoint,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(15000),headers:{ttl:'14400',urgency:'normal','content-encoding':'aes128gcm','content-type':'application/octet-stream',authorization:await vapid(j.endpoint,d.home,d.pub,d.priv)},body:await encrypt(JSON.stringify(j.message),j.p256dh,j.auth)});
    if(r.ok)sent++;else{if(r.status===404||r.status===410)gone.push(j.endpoint);console.error('push',new URL(j.endpoint).host,r.status,(await r.text()).slice(0,200))}}catch(e){console.error('push',e.message)}}));
  if(gone.length)await rpc('push_report',{gone});
  return Response.json({sent,gone:gone.length})}
if(globalThis.Deno)Deno.serve(r=>handler(r,{url:Deno.env.get('SUPABASE_URL'),fetch}));
