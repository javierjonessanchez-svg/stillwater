// The opening: the cross from the app icon rises out of still water, then the water sinks away and the app is there.
// It is drawn by index.html and app.css alone, so it shows before any code has loaded and leaves by itself if the code never does.
// The whole of it (with the name) plays on the first opening of the day, a short one after that, none on a reload. A tap ends it.
const el=document.querySelector('#arrive'),T=globalThis.STILLWATER_TEST,KEY='stillwater-arrive';
export const COLOR='#134C3B',FOOT='#093128',up=()=>!!el?.isConnected&&!el.classList.contains('ar-go');
export function arrive(day,ready,edge){
  if(!el)return;const off=()=>{el.remove();edge()};
  if(T&&!T.arrive||performance.getEntriesByType('navigation')[0]?.type==='reload')return off();
  let full=true;try{full=localStorage[KEY]!==day;localStorage[KEY]=day}catch{}
  if(full)el.classList.add('ar-full');
  const least=full?Math.max(2000,performance.now()+1500):1000;let tapped=false;el.onpointerdown=()=>tapped=true;edge();
  (function wait(){const t=performance.now();if(t<4200&&!(ready()&&(tapped||t>least)))return setTimeout(wait,50);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('ar-go');edge();setTimeout(off,800)}))})()}
