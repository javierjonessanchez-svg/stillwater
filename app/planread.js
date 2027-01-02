// Reading the passages of a plan one after another, without leaving the plan: Chapter, Speed or one verse at a time over a painting,
// Next at the foot, and a page at the end that says the day is done. The place in the Bible tab stays where it was.
const KEY='stillwater-passage',WAYS=[['chapter','Chapter'],['speed','Speed'],['verses','Verses']];
const CROSS='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',BACK='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
/* a reading [book, chapter, verse, last chapter, last verse] as one piece for each of its chapters. ends: how many verses each chapter of the book has */
export function pieces([b,c,v,c2,v2],ends){const out=[];for(let n=c;n<=c2;n++)out.push({b,c:n,from:n===c?v:1,to:n===c2?v2:ends[n-1]});return out.map(p=>({...p,full:p.from===1&&p.to>=ends[p.c-1]}))}
/* the same chapter with only the verses of this piece left: the readers skip empty ones and keep the numbers */
export const only=(chapter,p)=>chapter.map((t,i)=>i+1>=p.from&&i+1<=p.to?t:'');
/* what comes after reading k: the next one still open, then the ones skipped before it. -1: the day is done */
export function after(list,k){for(let n=1;n<list.length;n++){const q=(k+n)%list.length;if(!list[q].done)return q}return -1}
export const nameOf=(one,p,whole)=>p.full||whole?`${one} ${p.c}`:`${one} ${p.c}:${p.from}${p.to>p.from?'–'+p.to:''}`;

/* x: what the app lends. d: {title, label, back, items() [{key,name,part,done}], tick(key) or null, more() {say,run() gives the next d} or null, note()}. key: where to begin */
export function passages(x,d,key){const{open,put,esc,B,body,pg,rd}=x;
  let keep={};try{keep=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
  const save=o=>{Object.assign(keep,o);try{localStorage.setItem(KEY,JSON.stringify(keep))}catch{}};
  let way=WAYS.some(w=>w[0]===keep.way)?keep.way:'chapter',k,j,v,end=false,turn=0;
  const list=()=>d.items(),one=b=>b==='PSA'?'Psalm':B[b].one,cut=i=>pieces(i.part,B[i.part[0]].ch);
  const go=(key,piece=0,verse)=>{const L=list();k=Math.max(0,L.findIndex(i=>i.key===key));const P=cut(L[k]);j=Math.min(piece,P.length-1);v=verse||P[j].from;end=false};
  /* back where this reading was left, if it was this one */
  const begin=key=>{const i=list().find(i=>i.key===key),n=i&&!i.done&&keep.k===d.title+key?cut(i).findIndex(p=>p.c===keep.c&&keep.v>=p.from&&keep.v<=p.to):-1;n<0?go(key):go(key,n,keep.v)};begin(key);
  const $=q=>body.querySelector(q);
  const fs=n=>n<=45?2.65:n<=90?2.25:n<=140?1.95:n<=200?1.7:n<=280?1.5:n<=380?1.32:1.16;
  function verses(box,T,p,placed){const D=document.createElement('div');D.className='days pr-days';D.tabIndex=0;
    D.innerHTML=T.map((t,i)=>t?`<section class="dp" data-v="${i+1}"><div><p class="dv" style="--fs:${fs(t.length)}rem">${esc(t)}</p><p class="dr">${esc(one(p.b))} ${p.c}:${i+1}</p></div></section>`:'').join('');box.append(D);
    const S=[...D.children],at=S.find(s=>+s.dataset.v>=v);if(at)D.scrollTop=at.offsetTop;
    /* words rushing past would flicker, so they step aside until the page lands */
    let y0=D.scrollTop,t0=0,rest=0;D.onscroll=()=>{const y=D.scrollTop,H=D.clientHeight,t=performance.now(),fast=Math.abs(y-y0)/Math.max(1,t-t0)>.25;y0=y;t0=t;clearTimeout(rest);rest=setTimeout(()=>S.forEach(s=>s.classList.remove('dpoff')),140);
      for(const s of S){const a=s.offsetTop-y;if(Math.max(0,a,H-a-s.offsetHeight)<=2)s.classList.remove('dpoff');else if(fast)s.classList.add('dpoff')}
      const s=S[Math.min(S.length-1,Math.round(y/H))];for(const s of S)if(s.offsetTop<=y+H/2)placed(+s.dataset.v)};D.focus({preventScroll:true})}
  const ways=document.createElement('div');ways.className='duo';ways.setAttribute('role','group');ways.setAttribute('aria-label','Way of reading');ways.innerHTML=WAYS.map(([w,n])=>`<button type="button" data-way="${w}">${n}</button>`).join('');
  const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,ease='cubic-bezier(.2,.7,.2,1)';
  /* one passage leaves the way the thumb is going and the next one follows it in. A second tap doesn't wait for the first */
  const slide=(dir,on)=>{if(still())return Promise.resolve();const far=`translateX(${(on?1:-.6)*dir*28}px)`,f=on?[{opacity:0,transform:far},{opacity:1,transform:'none'}]:[{opacity:1,transform:'none'},{opacity:0,transform:far}];
    return Promise.all([$('.pr-host'),$('#pr-n')].map(e=>{e.getAnimations().forEach(a=>a.cancel());return e.animate(f,{duration:on?260:120,easing:on?ease:'ease-in',fill:on?'none':'forwards'}).finished.catch(()=>{})}))};
  async function draw(dir){const me=++turn;if(dir!==undefined){await slide(dir,false);if(me!==turn||!$('.pr-host'))return}await fill(me);if(dir!==undefined&&me===turn&&$('.pr-host'))slide(dir,true)}
  async function fill(me){const L=list(),i=L[k],P=cut(i),p=P[j];rd.take();
    const left=P[j+1],q=after(L,k),name=nameOf(one(p.b),p,B[p.b].ch.length===1&&p.full);
    $('#pr-n').innerHTML=`<b>${esc(name)}</b>${L.length>1?` <span>${k+1} of ${L.length}</span>`:''}`;$('#pr-go b').textContent=left?`Next: ${nameOf(one(left.b),left)}`:!d.tick||L.every(z=>z.done)?d.back:q<0?`Finish ${d.label}`:`Next: ${L[q].name}`;
    $('#pr-back').hidden=!j&&!k;$('.pr').dataset.way=way;for(const b of ways.children)b.setAttribute('aria-pressed',b.dataset.way===way);
    const box=$('.pr-host');box.className='rd-host pr-host';box.replaceChildren();const dressed=()=>rd.panel($('.pr'),$('.pr-foot'),ways,way);
    const placed=n=>{v=n;if(d.tick)save({k:d.title+i.key,c:p.c,v:n})};
    if(way!=='verses'){rd.lend(box,{way,ref:{b:p.b,c:p.c,v},load:async b=>{const T=await x.text(b);return[...Array(p.c-1).fill([]),only(T[p.c-1]||[],p)]},name:()=>name,onPlace:r=>placed(r.v)});return dressed()}
    dressed();try{const T=only((await x.text(p.b))[p.c-1]||[],p);if(me===turn&&box.isConnected)verses(box,T,p,placed)}catch{if(me===turn&&box.isConnected)box.innerHTML='<p class="pr-none">This chapter isn’t on this phone yet.</p>'}}
  function next(){const i=list()[k],P=cut(i);x.counted(P[j]);if(P[j+1]){j++;v=P[j].from;return draw(1)}
    const all=list().every(z=>z.done);if(!d.tick||all)return x.leave();
    if(!i.done)d.tick(i.key);save({k:'',c:0,v:0});navigator.vibrate?.(8);const q=after(list(),k);if(q<0){end=true;return page()}go(list()[q].key);draw(1)}
  function back(){if(j){j--}else if(k){k--;j=cut(list()[k]).length-1}v=cut(list()[k])[j].from;draw(-1)}
  const A=()=>x.look(list()[0].part.slice(0,3).join('.'));
  function paint(a){const el=$('.dbg');pg.backdrop(el,a);pg.start(el);x.alive()}
  function done(){const a=A(),m=d.more(),L=list();
    put(`<div class="dbg" aria-hidden="true"></div><div class="dim" style="opacity:${((a.lo+a.hi)/2).toFixed(3)}"></div><div class="fin pr-fin"><span class="dmk" aria-hidden="true"><svg viewBox="0 0 52 52"><path d="m13 27 9 9 17-19"/></svg></span><h2 tabindex="-1">${esc(d.label[0].toUpperCase()+d.label.slice(1))} is done</h2><p class="dq">${L.map(i=>esc(i.name)).join('<br>')}</p><p class="pr-sum">${esc(d.note())}</p><button class="hm-b hm-gold amen" id="pr-home"><b>${esc(d.back)}</b></button>${m?`<button class="dl" id="pr-more">${esc(m.say)}</button>`:''}</div>`);
    paint(a);$('#pr-home').onclick=x.leave;if(m)$('#pr-more').onclick=()=>{d=m.run();const o=list().find(i=>!i.done)||list()[0];begin(o.key);page()};$('.fin h2').focus({preventScroll:true})}
  function page(){rd.take();if(end)return done();const a=A();
    put(`<div class="pr"><div class="dbg" aria-hidden="true"></div><div class="dim" style="opacity:${((a.lo+a.hi)/2).toFixed(3)}"></div><button id="pr-x" aria-label="Close, and keep your place">${CROSS}</button>
    <header class="pr-top"><p class="vh">${esc(d.title)}${d.title&&d.label?', ':''}${esc(d.label)}</p><h2 id="pr-n" aria-live="polite"></h2></header>
    <div class="pr-page"><div class="rd-host pr-host"></div></div><footer class="pr-foot"><button class="btn" id="pr-back" aria-label="The reading before">${BACK}</button><button class="hm-b hm-gold" id="pr-go"><b></b></button></footer></div>`);
    paint(a);$('#pr-x').onclick=x.leave;$('#pr-go').onclick=next;$('#pr-back').onclick=back;for(const b of ways.children)b.onclick=()=>{if(way===b.dataset.way)return rd.fold();v=rd.lent()?.v||v;way=b.dataset.way;save({way});draw(0)};draw()}
  open('',page,true,'pread')}
