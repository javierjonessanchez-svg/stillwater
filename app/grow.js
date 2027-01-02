// Today's card grows into its page and shrinks back. Only position, size by scaling, and fades are animated, so the graphics chip
// can play it at the screen's full rate. The page itself is built while the picture covers the screen and nothing moves.
// The rounded, cropped shape comes from two nested windows: the outer rounds the top, the inner slides up to round the bottom.
const N=28,round=()=>document.documentElement.dataset.style==='cozy'?26:8,wait=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(r=>requestAnimationFrame(r));
let up=null,slow=false,flip=null,land=null;
export const busy=()=>!!up, tired=()=>slow; // tired: this phone dropped frames last time, so the app uses a plain fade instead
function shell(solid){const el=document.createElement('div');el.className='grow'+(solid?' solid':'');el.setAttribute('aria-hidden','true');el.innerHTML='<div class="gd"></div><div class="ga"><div class="gb"><div class="gc"></div></div></div>';document.body.append(el);up=el;const q=s=>el.querySelector(s);return{el,dark:q('.gd'),a:q('.ga'),b:q('.gb'),c:q('.gc')}}
const close=s=>{s.el.remove();if(up===s.el)up=null};
/* go back while the card is still opening: it turns around from where it is. False when there is nothing to turn */
export const turn=()=>!!flip?.(), landing=()=>land;
function move(s,r,W,H,ms,out,p=1){ // p: how far open it is when it starts to shrink
 const s0=r.width/W,A=[],B=[],C=[],R=round();s.a.style.borderRadius=`${R/s0}px ${R/s0}px 0 0`;s.b.style.borderRadius=`0 0 ${R/s0}px ${R/s0}px`;
  for(let k=0;k<=N;k++){const q=1-(1-k/N)**3.4,e=out?p*(1-q):q,z=s0+(1-s0)*e,cut=H-(r.height+(H-r.height)*e)/z;A.push({transform:`translate3d(${(r.left*(1-e)).toFixed(2)}px,${(r.top*(1-e)).toFixed(2)}px,0) scale(${z.toFixed(5)})`});B.push({transform:`translate3d(0,${(-cut).toFixed(2)}px,0)`});C.push({transform:`translate3d(0,${cut.toFixed(2)}px,0)`})}
  const o={duration:ms,fill:'both'},l=[s.a.animate(A,o),s.b.animate(B,o),s.c.animate(C,o),s.dark.animate([{opacity:out?.45*p:0},{opacity:out?0:.45}],o)];
  let last=0,late=0,on=true;const watch=t=>{if(last&&t-last>50)late++;last=t;if(on)requestAnimationFrame(watch)};requestAnimationFrame(watch);
  s.now=l;return Promise.race([Promise.all(l.map(x=>x.finished)).catch(()=>{}),wait(ms+400)]).then(()=>{on=false;if(late>3)slow=true})}
const fade=(e,from,to,ms,delay=0)=>e.animate([{opacity:from},{opacity:to}],{duration:ms,delay,fill:'both',easing:'ease-out'});

/* card: the button that was tapped. pic: the page's picture, already painted. html: the page's first words, in the place they will have */
export async function expand(card,pic,html,placed){const r=card.getBoundingClientRect(),W=innerWidth,H=innerHeight,s=shell(true),k=card.cloneNode(true),t=document.createElement('div');
  pic.classList.add('gp');t.className='gt';t.innerHTML=html;
  const shot=document.createElement('canvas'),src=[...card.querySelectorAll('canvas')];shot.width=src[0]?.width||1;shot.height=src[0]?.height||1;const g=shot.getContext('2d');for(const c of src)if(c.width)g.drawImage(c,0,0,shot.width,shot.height);
  k.querySelectorAll('canvas,#snow,.rime').forEach(e=>e.remove());k.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));k.removeAttribute('id');if(src[0]){shot.className='on';k.prepend(shot);const px=g.getImageData(shot.width>>1,shot.height-2,1,1).data,more=document.createElement('u');more.style.background=`linear-gradient(rgb(${px[0]},${px[1]},${px[2]}),rgba(${px[0]},${px[1]},${px[2]},0))`;k.append(more)} // the picture runs out softly below the card
  k.classList.add('gcard');k.style.cssText=`width:${r.width}px;height:${r.height}px;transform:scale(${W/r.width})`;
  s.c.append(pic,t,k);placed?.();await frame();card.style.visibility='hidden';fade(k,1,0,210,30);fade(t,0,1,240,190);
  let back=null;const t0=performance.now(),go=move(s,r,W,H,460,false);flip=()=>{if(back)return true;const was=s.now,at=was[0].currentTime||0,p=1-(1-Math.min(1,at/460))**3.4,o=e=>+getComputedStyle(e).opacity;fade(k,o(k),1,200);fade(t,o(t),0,140);back=move(s,r,W,H,Math.round(200+180*p),true,p);was.forEach(a=>a.cancel());return true};
  s.el.onpointerdown=()=>{if(performance.now()-t0>280)flip?.()}; // the second half of a double tap doesn't count
  await go;flip=null;if(back){await back;card.style.visibility='';close(s);return null}return async()=>{await frame();await frame();close(s)}}

/* call hold() while the page is still up: it lifts the picture and the words you were on over the screen. to() then lands them on the card */
export function hold(page){const pic=page.querySelector('.dbg'),dim=page.querySelector('.dim'),D=page.querySelector('.days'),words=page.querySelector('.fin')||D?.children[Math.round(D.scrollTop/D.clientHeight)];if(!pic||up)return null;
  const s=shell(false),t=document.createElement('div');t.className='gt';pic.classList.add('gp');s.c.append(pic);if(dim)s.c.append(dim);if(words){const all=[words,...words.querySelectorAll('*')],was=all.map(e=>{const c=getComputedStyle(e);return[c.font,c.margin,c.color]});t.append(words);all.forEach((e,i)=>{[e.style.font,e.style.margin,e.style.color]=was[i];e.style.animation='none'})}s.c.append(t); // the words keep the look they had on the page, and nothing starts over
  
  return(find,ready)=>land=(async()=>{for(let i=0;i<12&&!ready();i++)await frame();await frame();const r=find()?.getBoundingClientRect();if(!r?.width){await fade(s.el,1,0,220).finished.catch(()=>{});return close(s)}
    fade(t,1,0,150);if(dim)fade(dim,+dim.style.opacity||0,0,260);fade(s.a,1,0,170,250);await move(s,r,innerWidth,innerHeight,420,true);close(s)})().finally(()=>land=null)}
