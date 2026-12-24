// Saga look 8, paint and poster: names the place (colour), sizes the lettering, and moves a verse's reference above it. No words change.
const root=document.documentElement,$=q=>document.querySelector(q),body=$('#body'),feed=$('#feed'),bar=$('#tabbar');
const saga=()=>root.dataset.style==='saga',wide=()=>Math.min(root.clientWidth,704)-40;
const place=()=>{const t=bar.querySelector('[aria-current]')?.dataset.tab;if(t&&root.dataset.place!==t)root.dataset.place=t;requestAnimationFrame(hat)};
// the Christmas hat sits on the painted tab
const hat=()=>{const h=bar.querySelector('.hat'),b=bar.querySelector('[aria-current]');if(h&&b)h.style.setProperty('--hx',b.offsetLeft+b.offsetWidth/2+'px')};
// lettering as wide as its line, measured off the page so nothing ever spills. room = part of the width, less = pixels kept free
const pen=document.createElement('canvas').getContext('2d');
const fit=(el,max,room=1,less=0)=>{el.fit=[max,room,less];el.dataset.fit='';pen.font='italic 800 100px Poster';const t=el.textContent,w=pen.measureText(t).width-2*t.length+(el.querySelector('svg')?52:0);el.style.fontSize=Math.min(max,(wide()*room-less)/w*100).toFixed(1)+'px'};
const word=(text,cls)=>{const s=document.createElement('span');s.className=cls;s.textContent=text;return s};
function page(){
  if(!saga())return;place();
  const h=body.querySelector('.hi h1');
  if(h&&!h.firstElementChild){const t=h.textContent,i=t.indexOf(', ');h.replaceChildren(...(i>0?[word(t.slice(0,i+2),'l1'),word(t.slice(i+2),'l2')]:[word(t,'l1')]));
    fit(h.children[0],84,1,4);if(h.children[1])fit(h.children[1],108,1,142)}
  const st=body.querySelector('#stg');
  if(st&&!body.querySelector('.bigt')){const t=word('Journey','bigt');t.setAttribute('aria-hidden','true');st.before(t);fit(t,150);const n=body.querySelector('.who1 b');if(n)fit(n,96,.62)}
}
// a long verse that reaches the buttons on the right keeps clear of them
const tall=v=>{v.classList.remove('tall');const b=$('#bar'),r=b.firstElementChild.offsetTop+b.offsetTop,i=v.querySelector('.in');if(i.offsetTop+i.offsetHeight>r-6)v.classList.add('tall')};
function verses(){
  if(!saga())return;place();
  for(const v of feed.querySelectorAll('.s:not(.k-quiz):not([data-pt])')){const r=v.querySelector('.cap>.ref'),i=v.querySelector('.in');if(!r||!i?.querySelector(':scope>.t'))continue;v.dataset.pt=1;i.prepend(r);fit(r,80,1,14);tall(v)}
}
const all=()=>{page();verses()},again=()=>{all();for(const e of document.querySelectorAll('[data-fit]'))fit(e,...e.fit);feed.querySelectorAll('[data-pt]').forEach(tall)};
new MutationObserver(page).observe(body,{childList:true,subtree:true});
new MutationObserver(verses).observe(feed,{childList:true});
new MutationObserver(place).observe(bar,{subtree:true,childList:true,attributeFilter:['aria-current']});
new MutationObserver(all).observe(root,{attributeFilter:['data-style']});
document.fonts.load('italic 800 100px Poster').then(again);new ResizeObserver(again).observe(bar);all();
