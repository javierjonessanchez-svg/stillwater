// Combine what this phone has with what the account has. Nothing is lost: newest change to each item wins.
import {mergeLoot,mergeGot} from './hero/game.js';
const top=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(+o[k]||0,+b[k]||0);return o};
export const SHARED=['name','goal','tr','size','look','shade','keys','voice','mode','theme','pos','tpos','week','pact','rpg'];
export function pack(S){const o={at:S.at||0};for(const k of[...SHARED,'art','saved','gone','notes','noteAt','hl','likes','plan','read','days','done','ser','loot','av','vir'])o[k]=S[k];o.got=Object.fromEntries(Object.entries(S.got||{}).filter(([k])=>!k.startsWith('k:')));if(/^need:/.test(o.theme||'')){o.theme='Peace';if(o.mode==='theme')o.mode='foryou'}return o} // what someone is facing never leaves the phone, and neither does what For You has learned, because it would give that away
export function merge(a,b){
  const o={},n=(b.at||0)>(a.at||0)?b:a,m=n===a?b:a;
  for(const k of SHARED)o[k]=n[k]??m[k];o.art=n.art||m.art||'';o.at=Math.max(a.at||0,b.at||0);
  const sv=top(a.saved,b.saved);o.gone=top(a.gone,b.gone);o.saved={};for(const k in sv)if(sv[k]>=(o.gone[k]||0))o.saved[k]=sv[k];
  o.notes={};o.noteAt=top(a.noteAt,b.noteAt);
  for(const k of new Set([...Object.keys(a.notes||{}),...Object.keys(b.notes||{}),...Object.keys(o.noteAt)])){
    const ta=a.noteAt?.[k]||0,tb=b.noteAt?.[k]||0,x=a.notes?.[k],y=b.notes?.[k],t=ta===tb?(x&&y&&x!==y?(x.length>=y.length?x:y):x||y):ta>tb?x:y;if(t)o.notes[k]=t}
  o.hl={...a.hl};for(const k in b.hl||{})if(!o.hl[k]||b.hl[k][1]>o.hl[k][1])o.hl[k]=b.hl[k];
  o.plan=a.plan&&b.plan&&a.plan.id===b.plan.id&&a.plan.start===b.plan.start?{...n.plan,done:{...m.plan.done,...n.plan.done}}:n.plan===undefined?m.plan??null:n.plan;
  o.likes={...a.likes};for(const k in b.likes||{})if(!o.likes[k]||b.likes[k][1]>o.likes[k][1])o.likes[k]=b.likes[k];
  o.read={};for(const s of[a.read,b.read])for(const k in s||{})o.read[k]={...o.read[k],...s[k]};
  o.ser={};for(const k of new Set([...Object.keys(a.ser||{}),...Object.keys(b.ser||{})])){const x=a.ser?.[k],y=b.ser?.[k];if(!x||!y){o.ser[k]=x||y;continue}const[p,q]=(y.at||0)>(x.at||0)?[y,x]:[x,y];o.ser[k]={...p,d:{...q.d,...p.d},a:{...q.a,...p.a}}}
  o.got=mergeGot(a.got,b.got);o.loot=mergeLoot(a.loot,b.loot);o.av=(b.av?.at||0)>(a.av?.at||0)?b.av:a.av||b.av;o.vir=top(a.vir,b.vir);o.days=top(a.days,b.days);o.done=top(a.done,b.done);return o}
