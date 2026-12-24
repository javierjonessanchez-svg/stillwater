// "Remember this?" Verses you liked or saved come back after 1, 3, 7, 21 and 60 days. Stays on this phone and in your own backup.
export const GAPS=[1,3,7,21,60];
const REF=/^[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}$/,dayOf=ms=>Math.floor(ms/864e5);
/* mem: {ref:[step, day it is due]}. kept: {ref: when it was liked or saved, in ms} */
export function pick(mem,kept,today,skip=new Set()){
  const all=Object.keys(kept).filter(r=>!skip.has(r)),known=all.filter(r=>mem[r]&&mem[r][1]<=today).sort((a,b)=>mem[a][1]-mem[b][1]);if(known.length)return known[0];
  return all.filter(r=>!mem[r]&&dayOf(kept[r])+GAPS[0]<=today).sort((a,b)=>kept[b]-kept[a])[0]||null} // new ones: the latest first, so a long list never piles up
export function answer(mem,ref,had,today){const s=had?Math.min(GAPS.length-1,(mem[ref]?.[0]??0)+1):0;mem[ref]=[s,today+GAPS[s]];return GAPS[s]}
export function later(mem,ref,today){mem[ref]=[mem[ref]?.[0]??0,today+3]} // seen but not answered: leave it for a few days
export const cleanMem=d=>{const o={};if(d&&typeof d==='object'&&!Array.isArray(d))for(const k of Object.keys(d).slice(0,5000)){const v=d[k];if(REF.test(k)&&Array.isArray(v)&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<GAPS.length&&Number.isInteger(v[1])&&v[1]>0&&v[1]<1e6)o[k]=[v[0],v[1]]}return o};
/* enough of the start to jog the memory, never half of it */
export function opening(t){const w=t.split(' '),n=Math.max(2,Math.min(5,Math.floor(w.length*.35)));return w.slice(0,n).join(' ').replace(/[\s,;:.—–-]+$/,'')+' …'}
export const when=n=>n===1?'tomorrow':n<7?`in ${n} days`:n===7?'in a week':n<60?`in ${Math.round(n/7)} weeks`:'in two months';
/* a sitting: twelve cards, then a place to stop */
export const SITTING=12;
/* the verse to take along: what you liked or saved just now, then what you remembered, then a plain verse. seen: [{ref,t,kind,kept,had}] */
export const take=seen=>[c=>c.kept,c=>c.had,c=>c.kind==='verse'&&c.t.length<190,c=>c.kind==='verse',c=>c.kind!=='rest'].map(f=>seen.findLast(f)).find(Boolean)||null;
