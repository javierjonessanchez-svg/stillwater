// Small motions used in more than one place. Only position and fades move (notes/interface.md).
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,EASE='cubic-bezier(.2,.8,.2,1)';

/* Take something off a list: it fades where it was while the things around it slide together.
   The list is changed at once and the slide is played from the old places, so nothing is measured or laid out while it moves. */
export function fold(el,ms=260){const box=el?.parentElement;if(!box||calm()){el?.remove();return Promise.resolve()}
  const near=[];for(let e=box.firstElementChild;e;e=e.nextElementSibling)if(e!==el){const r=e.getBoundingClientRect();if(r.bottom>-400&&r.top<innerHeight+400)near.push([e,r.top])}
  const r=el.getBoundingClientRect(),g=el.cloneNode(true);el.remove();g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));g.removeAttribute('id');g.setAttribute('aria-hidden','true');g.inert=true;g.classList.add('gone');g.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;(box.closest('#body')||document.body).append(g);
  const a=g.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:ms*.5,easing:'ease-out',fill:'forwards'}),l=[a.finished.catch(()=>{}).then(()=>g.remove())];
  for(const[e,y]of near){const d=y-e.getBoundingClientRect().top;if(Math.abs(d)>.5)l.push(e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:ms,easing:EASE}).finished.catch(()=>{}))}
  return Promise.all(l)}

/* Roll a number up like a counter. Only the digits that change move. */
export function roll(el,from,to,delay=0){if(!el||calm()||from===to)return;const b=String(to),a=String(from).padStart(b.length).slice(-b.length);
  el.innerHTML=[...b].map((d,i)=>d===a[i]?`<i class="dgt">${d}</i>`:`<i class="dgt rolls"><i>${a[i].trim()||'&nbsp;'}</i><i>${d}</i></i>`).join('');
  const l=[...el.querySelectorAll('.rolls')].reverse().map((e,i)=>Promise.all([...e.children].map((c,k)=>c.animate([{transform:`translateY(${k?100:0}%)`,opacity:k?0:1},{transform:`translateY(${k?0:-100}%)`,opacity:k?1:0}],{duration:460,delay:delay+i*70,easing:'cubic-bezier(.3,1.2,.4,1)',fill:'both'}).finished)));
  Promise.all(l).catch(()=>{}).then(()=>{if(el.querySelector('.rolls'))el.textContent=b})}

/* The streak rolls once each time it grows, on whichever screen shows it first. Remembered on this phone only. */
const K='stillwater-rolled';
export function grew(n){let was=null;try{const v=localStorage.getItem(K);was=v===null?null:+v;if(was!==n)localStorage.setItem(K,n)}catch{}return was!==null&&n>was?was:null}

/* A small shake of the head, for a wrong password. */
export function shake(el){if(!el||calm())return;el.animate([0,-7,6,-4,2,0].map(x=>({transform:`translateX(${x}px)`})),{duration:340,easing:'ease-in-out'})}

/* Neutral: one page softly takes the place of another. change() swaps the page at once; the old one then lies on top for a moment and fades, while the words of the new one slide in.
   way: 1 deeper or to the right, -1 back or to the left, 0 a page over the feed. Nothing waits for it: a new tap ends the move and starts its own. Only position and fades */
const SOFT='cubic-bezier(.22,.7,.2,1)';let ends=null,inside=false;
export const settled=()=>ends?.();
export function glide(sheet,way,change){if(inside||calm())return change();ends?.();
  const body=sheet.querySelector('#body'),feed=document.querySelector('#feed'),was=!sheet.hidden,kids=[...body.childNodes],old=was?sheet.cloneNode(false):null,y=body.scrollTop,inner=body.querySelector('.days'),iy=inner?.scrollTop,box=body.cloneNode(false),
    drift=was?body.getAnimations({subtree:true}).filter(a=>a.animationName).map(a=>[a.effect.target,a.animationName,a.currentTime]):[];
  if(was)for(const e of sheet.children)old.append(e===body?box:e.cloneNode(true));
  const full=sheet.classList.contains('page');inside=true;try{change()}finally{inside=false}
  const now=!sheet.hidden;if(was&&now&&kids[0]&&kids[0].parentNode===body)return; // it was the same page after all
  const A=[],go=(e,from,to,ms,easing=SOFT,delay=0)=>{if(e)A.push(e.animate([from,to],{duration:ms,delay,easing,fill:'both'}))},wordsOf=b=>{const d=b.querySelector('.days'),l=b.querySelectorAll('.hm-in');return d?[d]:l.length?[...l]:[b]};
  if(was&&!/100%/.test(sheet.style.transform+old.style.transform)){box.append(...kids);old.inert=true;old.setAttribute('aria-hidden','true');old.style.animation='none';old.style.transition='none';sheet.after(old);box.scrollTop=y;if(inner){inner.style.scrollSnapType='none';inner.scrollTop=iy}
    for(const a of drift.length?box.getAnimations({subtree:true}):[]){const d=drift.find(d=>d[0]===a.effect.target&&d[1]===a.animationName);if(d)a.currentTime=d[2];a.pause()} // a moved picture goes on from where it was
    if(full||now){go(old,{opacity:1},{opacity:0},190,'ease-out');for(const e of wordsOf(box))go(e,{opacity:1},{opacity:0},90,'ease-out')} // its words are gone before the new ones are there
    else go(old,{transform:'none'},{transform:'translateY(100%)'},210,'cubic-bezier(.4,0,.8,.6)')}
  if(now&&(was||sheet.classList.contains('page'))){const deep=sheet.dataset.kind==='day',from={opacity:0,transform:deep?'translateY(18px)':`translateX(${way*22}px)`};if(!was){go(sheet,{opacity:0},{opacity:1},200,'ease-out');go(feed,{opacity:1},{opacity:0},90,'ease-out')}
    for(const e of[...wordsOf(body),sheet.querySelector('#sheetTitle')])go(e,from,{opacity:1,transform:'none'},220,SOFT,was?60:0)}
  if(!now&&(!was||full))go(feed,{opacity:0},{opacity:1},220,'ease-out',was?40:0);
  const end=ends=()=>{if(ends===end)ends=null;for(const a of A)a.cancel();old?.remove()};Promise.all(A.map(a=>a.finished)).then(end,()=>{})}
