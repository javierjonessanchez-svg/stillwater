export const CSS='';const pic=(k,w)=>`<svg viewBox="0 0 100 90" width="${w}" height="${w*.9}"><rect x="12" y="34" width="76" height="46" rx="14" fill="#a5632f"/><path d="M12 42C12 20 24 12 50 12S88 20 88 42Z" fill="#c9824a"/></svg>`;
export const chest=(k,{w=120}={})=>pic(k,w);
export const openChest=(h,o)=>new Promise(r=>{h.innerHTML=`<div style="display:grid;place-content:center;height:100%;background:#0d1a26;color:#fff;text-align:center"><div>${o.art}</div><b>${o.tier}</b><p>${o.name}</p><button id="cxc" style="color:#fff">Continue</button></div>`;h.querySelector('#cxc').onclick=()=>r()});
