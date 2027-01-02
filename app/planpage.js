// The page of a reading plan: a moving painting with the plan's name, a strip with every day, and the readings of the day you choose.
// yearplan.js uses it for the year with dates, app.js for the plans that only count chapters. o.make() says how things stand now; it is asked again after every tick.
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4 8-9"/></svg>';
/* x: what the app lends. o: push, title, by, ready() loads the data, on() the plan is still this one, make(), tick(key), foot and licence (html), wire() */
export function planPage(x,o){const{S,open,put,bind,esc,readOn,guard,fail,who,wireWho,stop,pg,body}=x;
  let was=null; // the day you were looking at, for when you come back from reading
  open(o.title,async()=>{const here=guard();try{await o.ready()}catch{return here()&&fail()}if(!here()||!o.on())return;
    let m=o.make(),at=was??m.first,pic=null;const $=q=>body.querySelector(q),D=m.days;
    const tile=(d,k)=>`<button class="yp-day${d.rest?' yp-rest':''}${d.now?' yp-now':''}" data-k="${k}" tabindex="-1"><b>${d.rest?'Free':d.n}</b><span>${esc(d.now?'Today':d.sub)}</span><i>${TICK}</i></button>`;
    put(`<div class="yp"><header class="yp-top"><div class="yp-pic"></div><div class="yp-in"><h2>${esc(o.title)}</h2><p>${esc(o.by)}</p></div><div class="yp-river" role="progressbar" aria-label="Plan progress" aria-valuemin="0" aria-valuemax="${m.all}"><i></i></div></header>
    <div class="yp-strip" role="group" aria-label="Days of the plan">${D.map(tile).join('')}</div>
    <div class="yp-in yp-page"><div class="yp-head"><div><h3 id="yp-day" aria-live="polite"></h3><p class="mute" id="yp-date"></p></div><button class="btn" id="yp-old"></button></div><p id="yp-say"></p><div class="rdg" id="yp-list"></div><button class="btn main wide" id="yp-go"></button><p class="mute yp-sum" id="yp-sum"></p>
    <h3>Who can see this</h3>${who(!!S.plan.see)}<div class="yp-more">${o.foot}<button class="row" id="yst"><b>Stop this plan</b></button></div>${o.licence}</div></div>`);
    const strip=$('.yp-strip'),tiles=[...strip.children];
    const centre=smooth=>{const t=tiles[at];strip.scrollTo({left:t.offsetLeft-(strip.clientWidth-t.offsetWidth)/2,behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'})};
    /* the painting changes with the part of the plan you look at: the new one fades in over the old */
    function paint(){const place=D[at].paint,box=$('.yp-pic');if(place===pic)return;pic=place;const el=document.createElement('div'),last=[...box.children];box.append(el);pg.backdrop(el,{place,night:x.night()});pg.start(el);pg.hold(true,el);$('.yp-top').classList.toggle('yp-light',el.classList.contains('l-light'));
      const drop=()=>last.forEach(e=>{pg.stop(e);e.remove()});if(last.length)el.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'}).finished.then(drop,drop)}
    const mark=k=>{const d=D[k],ok=m.done(k)&&!d.rest,t=tiles[k];t.classList.toggle('yp-ok',ok);t.setAttribute('aria-pressed',k===at);t.tabIndex=k===at?0:-1;t.setAttribute('aria-label',[d.rest?'Free day':'Day '+d.n,d.long||d.sub,d.now?'today':'',ok?'read':''].filter(Boolean).join(', '))};
    /* reading day k, one passage after another (planread.js). At the end it offers the next day that waits */
    const dayOf=k=>({title:o.title,label:`day ${D[k].n}`,back:'Back to the plan',items:()=>o.make().readings(k),tick:o.tick,
      more(){const m=o.make(),n=m.oldest>=0?m.oldest:m.next;return n<0||n===k?null:{say:`${m.oldest>=0?'Catch up':'Read ahead'}: day ${D[n].n}`,run(){was=n;return dayOf(n)}}},
      note(){const m=o.make();return m.read===m.all?'That was the last one. You read it all!':`${m.read.toLocaleString('en-GB')} of ${m.all.toLocaleString('en-GB')} readings`}});
    const read=(k,key)=>{was=k;readOn(dayOf(k),key)};
    /* what the gold button does: the first reading still open, else the next day that waits */
    const aim=()=>{const r=m.readings(at),q=r.find(z=>!z.done);if(q)return{say:r.some(z=>z.done)?'Continue reading':'Start reading',run:()=>read(at,q.key)};const k=m.oldest>=0?m.oldest:m.next;return k<0||k===at?null:{say:`${m.oldest>=0?'Catch up':'Read ahead'}: day ${D[k].n}`,run:()=>choose(k,true)}};
    function sum(){const p=m.all?m.read/m.all:0,r=$('.yp-river'),old=$('#yp-old'),go=$('#yp-go'),a=aim();r.setAttribute('aria-valuenow',m.read);r.style.setProperty('--p',p);$('#yp-sum').textContent=`${m.read.toLocaleString('en-GB')} of ${m.all.toLocaleString('en-GB')} readings`;
      old.hidden=!m.behind||at===m.oldest;old.textContent=`${m.behind} to catch up`;go.hidden=!a;if(a)go.textContent=a.say;const s=m.say(at);$('#yp-say').hidden=!s;$('#yp-say').textContent=s}
    function day(){const d=D[at],r=m.readings(at);$('#yp-day').innerHTML=d.rest?'Free day':`Day ${d.n} <small>of ${m.total}</small>`;$('#yp-date').textContent=d.long;$('#yp-date').hidden=!d.long;
      $('#yp-list').innerHTML=r.map(z=>`<div><button class="rtk" data-tk="${z.key}" aria-pressed="${z.done}" aria-label="${esc(z.name)}, read">${TICK}</button><button class="rgo" data-go="${z.key}"><b>${esc(z.name)}</b>${z.about?`<span class="mute">${esc(z.about)}</span>`:''}</button></div>`).join('');
      bind('#yp-list [data-go]',b=>read(at,b.dataset.go));bind('#yp-list [data-tk]',b=>{if(!o.on())return;o.tick(b.dataset.tk);m=o.make();const now=m.readings(at).find(z=>z.key===b.dataset.tk);b.setAttribute('aria-pressed',!!now?.done);navigator.vibrate?.(8);mark(at);sum()});paint();sum()}
    function choose(k,smooth){const old=at;was=at=k;mark(old);mark(k);day();centre(smooth)}
    D.forEach((_,k)=>mark(k));day();centre(false);
    strip.onclick=e=>{const t=e.target.closest('[data-k]');if(t)choose(+t.dataset.k,true)};
    strip.onkeydown=e=>{const k={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:D.length-1}[e.key];if(k===undefined||!D[k])return;e.preventDefault();choose(k,false);tiles[k].focus({preventScroll:true})};
    bind('#yp-old',()=>choose(m.oldest,true));bind('#yp-go',()=>aim()?.run());bind('#yst',stop);wireWho();o.wire()},o.push,'plan')}
