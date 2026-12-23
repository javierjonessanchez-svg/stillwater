// Background sound. Hymns: public domain scores (Open Hymnal Project) played on piano. The rest was made for Stillwater. See tools/build_*.py.
export const MUSIC=[['hymns','Piano hymns'],['christmas','Christmas hymns'],['stillwater','Still water'],['evening','Evening'],['dawn','Dawn']];
export const NOISE=[['stream','Gentle stream'],['rain','Rain'],['white','White noise'],['hymns','Piano hymns']];
let a=null,on='';
export const tune=()=>on;
export function setTune(name){if(name===on&&(!name||a&&!a.paused))return Promise.resolve(true);on=name||'';if(!on){a?.pause();return Promise.resolve(true)}
  a??=Object.assign(new Audio(),{loop:true,preload:'auto'});const src=`audio/${on}.m4a`;if(!a.src.endsWith('/'+src))a.src=src;card();return a.play().then(()=>true,e=>e.name==='AbortError')}
// what the phone shows while sound plays: the Dynamic Island and Lock Screen on iPhone, the notification on Android. It carries on when the app is put away, with pause and play there
let ctl=()=>{};export const onControl=f=>ctl=f;
function card(){const m=globalThis.navigator?.mediaSession;if(!m||!globalThis.MediaMetadata)return;const pic=document.querySelector('link[rel=apple-touch-icon]')?.href;
  m.metadata=new MediaMetadata({title:[...MUSIC,...NOISE].find(x=>x[0]===on)?.[1]||'Music',artist:'Stillwater',artwork:pic?[{src:pic.replace('-180','-512'),sizes:'512x512',type:'image/png'},{src:pic,sizes:'180x180',type:'image/png'}]:[]});
  for(const[k,f]of[['play',()=>ctl(true)],['pause',()=>ctl(false)],['stop',()=>ctl(false)]])try{m.setActionHandler(k,f)}catch{}}
// a page may only start sound after a touch
const wake=()=>{if(on&&a?.paused&&!document.hidden)a.play().catch(()=>{})};
if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>document.hidden||wake());document.addEventListener('pointerup',wake)}
