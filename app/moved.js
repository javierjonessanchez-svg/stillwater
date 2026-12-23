// The app moved from github.io to its own address. Everything a phone keeps belongs to the address it was saved at, so the old one
// shows how to carry it over. This file also makes and reads the backup, which is how things travel.
export const NEW='https://besidestillwaters.pages.dev/',OLD=/(^|\.)github\.io$/.test(location.hostname)||!!globalThis.STILLWATER_TEST?.moved;
const PK='stillwater-prayers',isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);

/* the share sheet on phones that can pass on a file ("Save to Files" on iPhone), a plain download elsewhere. True unless you backed out */
export async function saveBackup(S,day){let prayers={};try{prayers=JSON.parse(localStorage.getItem(PK))||{}}catch{}
  const f=new File([JSON.stringify({...S,prayers})],`stillwater-${day}.json`,{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return true}
/* anonymous prayer requests can only be closed with the key kept on the phone that wrote them, so those travel too */
export function keepPrayers(d){if(!isObj(d?.prayers))return;const o={};for(const[k,v]of Object.entries(d.prayers).slice(0,200))if(/^[\w-]{1,40}$/.test(k)&&/^[0-9a-f]{48}$/.test(v))o[k]=v;if(Object.keys(o).length)try{localStorage.setItem(PK,JSON.stringify({...JSON.parse(localStorage.getItem(PK)||'{}'),...o}))}catch{}}

export const card='<button class="row ico" id="gmv"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><span><b>Stillwater has a new home</b><span class="mute">Bring your things with you</span></span></button>';
export function page({S,day,open,put,bind,toast,signedIn}){open('Our new home',()=>{put(`<p>Stillwater has its own address now. This old one will close later, and your verses, notes and streak don’t move by themselves.</p>
  <h3>1. Save your things</h3><p class="mute">On iPhone, choose “Save to Files”.</p><button class="btn main" id="mvb">Save a backup</button>
  <h3>2. Open the new app</h3><p class="mute">Tap Share, then “Add to Home Screen”. Open it from there.</p><a class="btn main" id="mvo" href="${NEW}" target="_blank" rel="noopener">Open the new address</a>
  <h3>3. Bring them in</h3><p class="mute">On its first screen, tap “Restore a backup” and pick the file you saved.${signedIn?' Then sign in again under Friends.':''} If you use the evening reminder or a widget, set those up again too.</p>
  <h3>4. Check, then tidy up</h3><p class="mute">Once your things are there, delete the old app from your Home Screen.</p>`);
  bind('#mvb',async()=>{if(await saveBackup(S,day))toast('Now open the new address')})},true)}
