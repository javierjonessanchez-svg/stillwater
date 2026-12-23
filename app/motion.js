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
