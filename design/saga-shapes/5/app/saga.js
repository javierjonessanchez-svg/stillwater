// Saga, direction 5. The knots on the tree are drawn in code (hero/hub.js), so their shape can only be changed here: diamond to leaf.
const leaf=()=>{if(document.documentElement.dataset.style!=='saga')return;for(const p of document.querySelectorAll('.gtree path.tk:not([data-leaf])')){const s=1.22*-/M0 (-?[\d.]+)/.exec(p.getAttribute('d'))?.[1]/1.12;if(!s)continue;p.dataset.leaf='';
  const q=k=>(k*s).toFixed(1);p.setAttribute('d',`M${q(-1)} ${q(1)}C${q(-1.08)} ${q(-.1)} ${q(-.62)} ${q(-.86)} ${q(1)} ${q(-1)}C${q(1.08)} ${q(.1)} ${q(.62)} ${q(.86)} ${q(-1)} ${q(1)}Z`)}};
new MutationObserver(leaf).observe(document.querySelector('#body'),{childList:true});leaf();
