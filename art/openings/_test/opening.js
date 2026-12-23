import{load}from'../assets.js';import{alive}from'../alive.js';
const N=['traveller','jar','silver','puzzle','volcanic','sea','crystal','winter'],all=await Promise.all(N.map(n=>load(n)));export const duration=5,beats={};
export function draw(g,t,{W,H}){const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#070d1a');q.addColorStop(1,'#101d33');g.fillStyle=q;g.fillRect(0,0,W,H);all.forEach((A,i)=>{alive(g,t,A,{x:W*(i%2?.755:.245),y:H*(.135+.243*(i>>1)),w:i===1?84:146})})}
