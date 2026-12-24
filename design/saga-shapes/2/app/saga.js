// Saga only: on the growth tree every step is a seed, the arch and its reflection, instead of a diamond. Buttons and colours stay the app's own.
const body=document.querySelector('#body'),root=document.documentElement;
const seed=s=>{const w=s*.98,h=s*1.26;return`M0 ${-h}C${w*.44} ${-h*.84} ${w} ${-h*.5} ${w} 0S${w*.44} ${h*.84} 0 ${h}S${-w} ${h*.5} ${-w} 0S${-w*.44} ${-h*.84} 0 ${-h}Z`};
function seeds(){if(root.dataset.style!=='saga')return;for(const p of body.querySelectorAll('.gtree path.tk:not([data-w])')){const s=+/^M0 -([\d.]+)L/.exec(p.getAttribute('d'))?.[1]/1.12;if(!s)continue;p.dataset.w=1;p.setAttribute('d',seed(s))}}
new MutationObserver(seeds).observe(body,{childList:true});seeds();
