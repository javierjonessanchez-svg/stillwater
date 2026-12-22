// Background sound. Hymns: public domain scores (Open Hymnal Project) played on piano. The rest was made for Stillwater. See tools/build_*.py.
export const MUSIC=[['hymns','Piano hymns'],['christmas','Christmas hymns'],['stillwater','Still water'],['evening','Evening'],['dawn','Dawn']];
export const NOISE=[['stream','Gentle stream'],['rain','Rain'],['white','White noise'],['hymns','Piano hymns']];
let a=null,on='';
export const tune=()=>on;
export function setTune(name){if(name===on&&(!name||a&&!a.paused))return Promise.resolve(true);on=name||'';if(!on){a?.pause();return Promise.resolve(true)}
  a??=Object.assign(new Audio(),{loop:true,preload:'auto'});const src=`audio/${on}.m4a`;if(!a.src.endsWith('/'+src))a.src=src;return a.play().then(()=>true,e=>e.name==='AbortError')}
// a page may only start sound after a touch, and it shouldn't carry on once the app is put away
const wake=()=>{if(on&&a?.paused&&!document.hidden)a.play().catch(()=>{})};
if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>document.hidden?a?.pause():wake());document.addEventListener('pointerup',wake)}
