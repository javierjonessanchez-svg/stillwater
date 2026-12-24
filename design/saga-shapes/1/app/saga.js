// Saga, direction 1: the steps on the growth tree become leaves (two fine points), instead of diamonds. CSS cannot scale a path everywhere.
const root=document.documentElement,body=document.querySelector('#body'),n=v=>v.toFixed(1);
function leaves(){if(root.dataset.style!=='saga')return;for(const p of body.querySelectorAll('.gtree path.tk:not([data-leaf])')){const a=-parseFloat(p.getAttribute('d').slice(3))||18;p.dataset.leaf=1;
  const t=n(a*1.02),m=n(a*.42);p.setAttribute('d',`M-${t} ${t}C-${n(a*1.1)} -${m} -${m} -${n(a*1.1)} ${t} -${t}C${n(a*1.1)} ${m} ${m} ${n(a*1.1)} -${t} ${t}Z`)}}
if(body)new MutationObserver(leaves).observe(body,{childList:true,subtree:true});
