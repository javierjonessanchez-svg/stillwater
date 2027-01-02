/* The Bible tab's three ways to read: a whole chapter, speed, or today's one verse at a time. All three share one place.
   The way chosen, the letters and the reading speed stay on this phone. */
import {chapter,step} from './chapter.js';
import {speed} from './speed.js';
const KEY='stillwater-read',WAYS=[['chapter','Chapter'],['speed','Speed'],['verses','Verses']];
const FONTS=[['serif','Book letters',"var(--serif)"],['sans','Clean letters',"'Alegreya Sans',var(--sans)"],['easy','Easy to read, more space','var(--sans)']];
/* letter sizes, chosen apart for Chapter and Speed. 0: not chosen yet, so the app's own text size counts */
export const SIZES=[.85,1,1.15,1.3,1.5,1.75,2];const fit=n=>SIZES.includes(n)?n:0;
export const near=n=>SIZES.reduce((a,x,i)=>Math.abs(x-n)<Math.abs(SIZES[a]-n)?i:a,0);
/* what was saved, put right if it is missing or broken */
export function settings(raw){let o={};try{o=JSON.parse(raw)||{}}catch{}const w=Math.round(+o.wpm/25)*25;return{way:WAYS.some(x=>x[0]===o.way)?o.way:'chapter',font:FONTS.some(x=>x[0]===o.font)?o.font:'serif',size:{chapter:fit(o.size?.chapter),speed:fit(o.size?.speed)},wpm:w>=100&&w<=700?w:250}}
/* x: what the app lends. books [{id,n}], load(book), heading(book,c), size(), place(ref,quiet) saves the place, done(ref) a finished chapter, study(ref) opens one verse, marks(b,c,v) the saved colour, mark(list,n) saves it, copy(list), verses(ref) goes to one verse at a time */
export function bible(x){
  let mem=null;const read=()=>{if(mem)return mem;let r=null;try{r=localStorage.getItem(KEY)}catch{}return mem=settings(r)},keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem))}catch{}};
  const box=document.createElement('section'),host=document.createElement('div'),bar=document.createElement('div');
  box.id='read';box.hidden=true;host.className='rd-host';bar.id='ways';bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','Way of reading');
  for(const[k,n]of WAYS){const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>choose(k);b.dataset.way=k;bar.append(b)}
  const aa=document.createElement('button'),type=document.createElement('div');aa.type='button';aa.className='rd-aa';aa.textContent='Aa';aa.setAttribute('aria-label','Letters and size');aa.setAttribute('aria-expanded','false');
  type.className='rd-type';type.hidden=true;type.setAttribute('role','group');type.setAttribute('aria-label','Letters and size');const veil=document.createElement('div');veil.className='rd-veil';veil.hidden=true;veil.onclick=()=>fold(false);
  let lent=null;const way=()=>lent?lent.way:read().way,ctl=()=>lent?lent.ctl:now; // lent: the reader is showing a passage of a plan
  const size=()=>read().size[way()]||x.size(),fold=on=>{type.hidden=veil.hidden=!on;aa.setAttribute('aria-expanded',on)};aa.onclick=()=>fold(type.hidden);
  for(const[k,n,f]of FONTS){const b=document.createElement('button');b.type='button';b.textContent=n;b.style.fontFamily=f;b.dataset.font=k;b.onclick=()=>{read().font=k;keep();mark();ctl()?.setFont(k)};type.append(b)}
  const row=document.createElement('div'),less=document.createElement('button'),say=document.createElement('span'),more=document.createElement('button');row.className='rd-size';say.setAttribute('aria-live','polite');
  for(const[b,t,n,d]of[[less,'A','Smaller letters',-1],[more,'A','Larger letters',1]]){b.type='button';b.textContent=t;b.setAttribute('aria-label',n);b.onclick=()=>{const s=SIZES[near(size())+d];if(!s)return;read().size[way()]=s;keep();mark();ctl()?.setSize(s)}}
  row.append(less,say,more);type.prepend(row);
  /* the short notes: marks in a chapter, cards in Verses */
  const nl=document.createElement('label'),nc=document.createElement('input');nl.className='rd-notes';nc.type='checkbox';nl.append('Notes from commentaries',nc);nc.onchange=()=>{x.notesOn(nc.checked);if(lent)lent.again();else if(read().way==='chapter'&&now){at=now.place()||at;draw()}};type.append(nl);
  /* the button steps aside while reading on, and comes back when scrolling up */
  let top=0;host.addEventListener('scroll',e=>{const t=e.target.scrollTop;if(!e.target.classList.contains('ch-scroll')||Math.abs(t-top)<8)return;aa.classList.toggle('rd-away',t>top&&t>40);top=t},{capture:true,passive:true});
  /* while the words run in Speed, the page clears away; a tap anywhere brings it back */
  const running=on=>document.body.classList.toggle('sp-on',on);
  document.addEventListener('click',e=>{if(e.isTrusted&&document.body.classList.contains('sp-on')&&!e.target.closest('.sp-stage,.sp-verse,.sp-controls')){e.stopPropagation();e.preventDefault();ctl()?.pause()}},true);
  /* the panel shows what the way being read can use: one verse at a time has no letters to choose */
  const dress=w=>{type.dataset.way=w};
  type.addEventListener('keydown',e=>{if(e.key==='Escape'){fold(false);aa.focus()}});
  box.append(host);document.querySelector('#feed').after(box,bar,veil,type);
  let now=null,at=null,quiet=false,timer=0;
  const mark=()=>{nc.checked=x.notesOn();for(const b of bar.querySelectorAll('[data-way]'))b.setAttribute('aria-pressed',b.dataset.way===read().way);for(const b of type.querySelectorAll('[data-font]'))b.setAttribute('aria-pressed',b.dataset.font===read().font);const i=near(size());say.textContent=`Size ${i+1} of ${SIZES.length}`;less.disabled=!i;more.disabled=i===SIZES.length-1};
  function drop(){clearTimeout(timer);now?.close();now=null;host.className='rd-host'}
  /* a chapter counts once its end has been on screen long enough to read */
  function placed(p){const first=!at;at={b:p.b,c:p.c,v:p.v};x.place(at,quiet,first);clearTimeout(timer);if(p.last&&!quiet){const r={...at};timer=setTimeout(()=>{if(!document.hidden&&!box.hidden)x.done(r)},4000)}}
  function draw(){drop();const o={ref:at,onPlace:placed,busy:x.busy,size:size(),font:read().font};
    if(read().way==='chapter')now=chapter(host,{...o,books:x.books,load:x.load,name:x.heading,marks:x.marks,onMark:x.mark,onCopy:x.copy,onStudy:r=>x.study(r),onEdge:d=>x.edge(d),onHead:x.head,notes:x.notes,onNote:x.note});
    else now=speed(host,{...o,load:async r=>(await x.load(r.b))[r.c-1]||[],next:r=>step(x.books,r,1),name:r=>x.heading(r.b,r.c)+(r.v?':'+r.v:''),wpm:read().wpm,onState:running,onWpm:n=>{mem.wpm=n;keep()},onPlace:p=>placed({...p,last:p.v>=x.verses(p.b,p.c)})})
    top=0;aa.classList.remove('rd-away');(host.querySelector('.sp-controls')||host).append(aa);dress(read().way)}
  function choose(k){if(k===read().way)return;const from=at;mem.way=k;keep();fold(false);mark();if(k==='verses'){hide();bar.hidden=false;x.toVerses(from)}else{at=x.here();open(at,quiet)}}
  /* ref {b,c,v}. Returns false when the reader has chosen one verse at a time */
  function open(ref,q=false){quiet=q;bar.hidden=false;mark();if(read().way==='verses'){hide();bar.hidden=false;return false}at=ref;box.hidden=false;document.body.classList.add('reading');draw();return true}
  function hide(){drop();box.hidden=true;bar.hidden=true;fold(false);document.body.classList.remove('reading')}
  /* a passage of a plan, shown in el with the same letters, sizes and speed. The place in the Bible tab is not touched */
  function lend(el,o){take();const q={way:o.way,el,at:{...o.ref}};lent=q;const placed=r=>{q.at={b:r.b,c:r.c,v:r.v};o.onPlace(q.at)};
    q.again=()=>{q.at=q.ctl?.place()||q.at;q.ctl?.close();el.replaceChildren();const s={ref:q.at,onPlace:placed,size:size(),font:read().font};
      q.ctl=q.way==='chapter'?chapter(el,{...s,books:[],load:o.load,name:o.name,marks:x.marks,onMark:x.mark,onCopy:x.copy,onStudy:r=>x.study(r,true),onEdge(){},notes:x.notes,onNote:(r,n)=>x.note(r,n,true)})
        :speed(el,{...s,load:async r=>(await o.load(r.b))[r.c-1]||[],next:()=>null,name:r=>o.name()+(r.v?', verse '+r.v:''),wpm:read().wpm,onState:running,onWpm:n=>{mem.wpm=n;keep()}});mark();dress(q.way)};q.again()}
  /* a plan's page takes the button and its panel for as long as it is open, with its own switch between the ways on top. take() gives them back */
  function panel(pr,foot,ways,w){type.querySelector('.duo')?.remove();type.prepend(ways);pr.append(veil,type);foot.append(aa);aa.classList.remove('rd-away');aa.setAttribute('aria-label','Way of reading, letters and size');dress(w)}
  /* the passage is closed, and the letters button goes back to the Bible tab */
  function take(){const away=aa.closest('.pr');if(!lent&&!away)return;const q=lent;lent=null;q?.ctl?.close();fold(false);type.querySelector('.duo')?.remove();aa.setAttribute('aria-label','Letters and size');bar.after(veil,type);(host.querySelector('.sp-controls')||host).append(aa);mark();dress(read().way)}
  return{lend,panel,fold:()=>fold(false),take,lent:()=>lent&&(lent.ctl?.place()||lent.at),open,hide,on:()=>!box.hidden,whole:()=>read().way!=='verses',place:()=>now?.place()||at,resize:()=>now?.setSize(size()),repaint:()=>now?.repaint?.(),again:()=>{if(!box.hidden){at=now?.place()||at;draw()}},pause:()=>now?.pause?.()}}
