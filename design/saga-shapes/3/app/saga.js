// Saga: the steps on the tree are buds of light, not diamonds. Drawn when the page appears; nothing runs while scrolling.
const bud=s=>`M0 ${-1.38*s}C${1.32*s} ${-.62*s} ${1.32*s} ${.62*s} 0 ${1.38*s}C${-1.32*s} ${.62*s} ${-1.32*s} ${-.62*s} 0 ${-1.38*s}Z`;
const body=document.querySelector('#body');
new MutationObserver(()=>{if(document.documentElement.dataset.style!=='saga')return;
  for(const p of body.querySelectorAll('.gtree path.tk:not([data-bud])')){const s=-parseFloat(p.getAttribute('d').slice(3))/1.12;if(s>0){p.setAttribute('d',bud(s));p.dataset.bud=1}}}).observe(body,{childList:true});
