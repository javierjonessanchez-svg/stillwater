/* The daily devotional: everybody reads the same passage, and one part of it is written for who is reading.
   All parts of a day are on the phone already, and the choice is made here. Nothing about the reader is sent anywhere. */
const PLAIN={t:'t',y:'y',m:'a',o:'a',e:'e'};
/* a: S.about, n: the day's number, so that somebody with several needs gets them in turn */
export function tailor(d,a={},n=0){const both=a.sex&&d.a[a.age+a.sex],[live,ask,pray]=both||d.a[PLAIN[a.age]||'a'],mine=(a.needs||[]).filter(k=>d.n[k]);
  return{title:d.t,live,ask,pray,also:both?'':d[a.sex]||'',need:mine.length?d.n[mine[n%mine.length]]:''}}
/* how it begins, for Home: one or two sentences */
export function begins(p,most=170){const s=p.match(/[^.!?]+[.!?]+[”"»’)]*\s*/g)||[p];return s[1]&&(s[0]+s[1]).trim().length<=most?(s[0]+s[1]).trim():s[0].trim()}
/* reading time at an easy pace, with a minute to be still and pray */
export function minutes(d,a={}){const t=tailor(d,a),n=[...d.p,t.live,t.also,t.need,t.ask,t.pray].join(' ').split(/\s+/).length;return Math.round(n/180)+2}
/* the shared part over two screens, as even as the paragraphs allow */
export function halves(p){const len=x=>x.join('').length;let at=1;for(let i=2;i<p.length;i++)if(Math.abs(len(p.slice(0,i))-len(p.slice(i)))<Math.abs(len(p.slice(0,at))-len(p.slice(at))))at=i;return[p.slice(0,at),p.slice(at)]}
const EN={around:'Around this verse',arounds:'Around these verses',whole:'Read the whole chapter',voice:'From an older book',deep:'Study it deeper',you:'For you',fit:'Make this part fit you',facing:'For what you’re facing',think:'Think about it',answer:'Your answer',write:'Write it down, just for you',still:'Be still',breathe:['Breathe in as the circle grows, and out as it shrinks. Then read ','the verse','the passage',' once more, slowly.'],pray:'Pray',done:'That’s today',one:'Day one. Come back tomorrow.',row:'days in a row.',group:' Your group can see you’ve finished.',home:'Back to Home',share:'Share the verse',shares:'Share the passage'},
ES={around:'Alrededor de este versículo',arounds:'Alrededor de estos versículos',whole:'Leer todo el capítulo',you:'Para ti',fit:'Haz que esta parte sea para ti',facing:'Para lo que estás pasando',think:'Para pensar',answer:'Tu respuesta',write:'Escríbelo, es solo para ti',still:'Quédate en silencio',breathe:['Respira hondo mientras el círculo crece, y suelta el aire mientras se achica. Luego lee ','el versículo','el pasaje',' otra vez, despacio.'],pray:'Ora',amen:'Amén',done:'Listo por hoy',one:'Primer día. Vuelve mañana.',row:'días seguidos.',group:' Tu grupo puede ver que terminaste.',home:'Volver al inicio',share:'Compartir el versículo',shares:'Compartir el pasaje'};
export const words=es=>es?ES:EN;
/* on a short phone, or with big letters, a part that is longer than the screen goes on over the next one */
export function fitPages(D){for(const s of D.querySelectorAll('.dt'))for(let page=s;page;){let next=null;const box=page.firstElementChild;
  while(page.offsetHeight>D.clientHeight+1&&box.querySelectorAll('p').length>1){if(!next){next=page.cloneNode(false);next.append(document.createElement('div'));page.after(next)}
    let e;do{e=box.lastElementChild;next.firstElementChild.prepend(e)}while(e.tagName!=='P')}
  page=next}}
