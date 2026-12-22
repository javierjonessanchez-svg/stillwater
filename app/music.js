// Background music: three pieces made for Stillwater (tools/build_music.py). Nothing sampled, nothing licensed.
export const TRACKS=[['stillwater','Still water'],['evening','Evening'],['dawn','Dawn']];
let a=null,on='',want=false;
export const tune=()=>on;
export function setTune(name){on=TRACKS.some(t=>t[0]===name)?name:'';want=!!on;if(!on){a?.pause();return Promise.resolve(true)}
  a??=Object.assign(new Audio(),{loop:true,preload:'auto'});const src=`audio/${on}.m4a`;if(!a.src.endsWith(src))a.src=src;return a.play().then(()=>true,()=>false)}
// a page may only start sound after a touch, and music shouldn't carry on once the app is put away
const wake=()=>{if(want&&a?.paused&&!document.hidden)a.play().catch(()=>{})};
if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>document.hidden?a?.pause():wake());document.addEventListener('pointerup',wake)}
