// The opening: a drop comes down to still water, rings spread, and the world of the app icon appears inside it: cross, river, lamb and tree.
// index.html and app.css show the lake before any code has loaded, and it leaves by itself if the code never does.
// The whole of it (with the name) plays on the first opening of the day, a short one after that, none on a reload. A tap ends it.
const el=document.querySelector('#arrive'),T=globalThis.STILLWATER_TEST,KEY='stillwater-arrive';
export const COLOR='#1E749F',FOOT='#1A6D88',up=()=>!!el?.isConnected&&!el.classList.contains('ar-go');
export function arrive(day,ready,edge){
  if(!el)return;const off=()=>{el.remove();edge()};
  if(T&&!T.arrive||performance.getEntriesByType('navigation')[0]?.type==='reload')return off();
  let full=true,tapped=false,t0;const plain=document.documentElement.dataset.style==='neutral';try{full=localStorage[KEY]!==day;localStorage[KEY]=day}catch{}
  el.onpointerdown=()=>tapped=true;edge();
  const wait=()=>{const t=performance.now()-t0;if(t<4200&&!(ready()&&(tapped||t>(full?plain?1700:2800:600))))return setTimeout(wait,50);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('ar-go');edge();setTimeout(off,700)}))};
  // the drop starts once its pictures are there and the app behind it has done its heavy work (three quick frames in a row), so it falls smoothly. 1.6 s at most, half a second for the short one
  const go=()=>{t0=performance.now();el.classList.add(full?'ar-full':'ar-quick');wait()},t1=performance.now();let had=false,calmly=0,last=t1;
  Promise.all([...el.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>had=true);
  (function look(){const t=performance.now();calmly=had&&ready()&&t-last<40?calmly+1:0;last=t;if(calmly>2||tapped||t-t1>(full?1600:500))go();else setTimeout(look,16)})()}
