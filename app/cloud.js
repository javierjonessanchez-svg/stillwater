// A small Supabase client: sign-in and database calls. The session stays on this device.
import {SUPABASE_URL,SUPABASE_KEY} from './config.js';
const URL_=(globalThis.STILLWATER_TEST?.url??SUPABASE_URL).replace(/\/+$/,''),KEY=globalThis.STILLWATER_TEST?.key||SUPABASE_KEY,SK='stillwater-session';
export const pub={api:URL_,pub:KEY};
export const enabled=!!(URL_&&KEY);
let ses=null;const load=()=>{try{ses=JSON.parse(localStorage.getItem(SK))}catch{ses=null}return ses};load();
addEventListener('storage',e=>{if(e.key===SK)load()});
const keep=s=>{ses=s&&{access:s.access_token,refresh:s.refresh_token,exp:Date.now()+(s.expires_in||3600)*1e3,id:s.user.id,email:s.user.email};ses?localStorage.setItem(SK,JSON.stringify(ses)):localStorage.removeItem(SK);return ses};
export const me=()=>ses;
export class Offline extends Error{}
async function call(path,{method='GET',body,token,prefer,signal}={}){
  let r;try{r=await fetch(URL_+path,{method,signal,cache:'no-store',headers:{apikey:KEY,...(token?{authorization:'Bearer '+token}:{}),...(body!==undefined?{'content-type':'application/json'}:{}),...(prefer?{prefer}:{})},body:body===undefined?undefined:JSON.stringify(body)})}
  catch(e){throw new Offline('You’re offline, or the group service is asleep. Try again in a minute.')}
  const t=await r.text();let d=null;try{d=t?JSON.parse(t):null}catch{}
  if(!r.ok){const e=Error(friendly(r.status,d));e.status=r.status;e.code=d?.error_code||d?.code;throw e}return d}
function friendly(s,d){const c=d?.error_code||d?.code||'',m=d?.message||d?.msg||d?.error_description||'';
  if(c==='invalid_credentials')return'That email and password don’t match.';
  if(c==='user_already_exists'||c==='email_exists')return'There’s already an account with that email. Sign in instead.';
  if(c==='weak_password')return'Use a longer password, at least 10 characters.';
  if(c==='signup_disabled')return'New accounts are closed. Ask whoever runs this app.';
  if(c==='email_not_confirmed')return'This account still needs its email confirmed. Whoever runs the app can turn that off in Supabase.';
  if(s===429)return'Too many tries. Wait a few minutes.';if(s>=500)return'The group service isn’t answering. Try again in a minute.';
  return c==='P0001'&&m?m:s===401||s===403||c==='42501'?'You don’t have access to that any more.':'That didn’t work. Check it and try again.'}
let refreshing=null;
async function token(){
  if(!ses)throw Error('Sign in first.');if(ses.exp-Date.now()>6e4)return ses.access;
  refreshing??=(async()=>{const go=async()=>{load();if(!ses)throw Error('Sign in first.');if(ses.exp-Date.now()>6e4)return ses.access;
      try{return keep(await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:ses.refresh}})).access}
      catch(e){if(e.status===400||e.status===401||e.status===403){keep(null);dispatchEvent(new Event('signedout'));throw Error('Please sign in again.')}throw e}};
    return navigator.locks?navigator.locks.request('stillwater-token',go):go()})().finally(()=>refreshing=null);
  return refreshing}
const authed=async(p,o={})=>call(p,{...o,token:await token()});
export async function signUp(email,password){const d=await call('/auth/v1/signup',{method:'POST',body:{email,password}});if(!d?.access_token){const e=Error('Account made, but it needs its email confirmed. Whoever runs the app can turn that off in Supabase.');throw e}return keep(d)}
export const signIn=async(email,password)=>keep(await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}}));
export async function signOut(){try{await authed('/auth/v1/logout?scope=local',{method:'POST'})}catch{}keep(null)}
export const setPassword=async p=>authed('/auth/v1/user',{method:'PUT',body:{password:p}});
export const rows=(q,o)=>authed('/rest/v1/'+q,o);
export const add=(t,body)=>authed('/rest/v1/'+t,{method:'POST',body,prefer:'return=minimal'});
export const upsert=(t,body)=>authed('/rest/v1/'+t,{method:'POST',body,prefer:'resolution=merge-duplicates,return=minimal'});
export const change=(q,body)=>authed('/rest/v1/'+q,{method:'PATCH',body,prefer:'return=minimal'});
export const drop=q=>authed('/rest/v1/'+q,{method:'DELETE',prefer:'return=minimal'});
export const run=(fn,args={})=>authed('/rest/v1/rpc/'+fn,{method:'POST',body:args});
export async function deleteAccount(){await run('delete_account');keep(null)}

// the one question a phone may ask before signing in: what is this invite for?
export const preview=code=>call('/rest/v1/rpc/invite_preview',{method:'POST',body:{code}});
