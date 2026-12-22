// Share your faith: practise a conversation, two plans, how Jesus did it, and Give Me An Answer's videos. Content comes from tools/answers.py.
const YT=(v,s)=>`https://www.youtube.com/watch?v=${v}${s?`&t=${s}s`:''}`,CH='https://www.youtube.com/@givemeananswer';
const VIDS=[['Is Jesus the Only Way?','ZkvsKPdXRaA'],['Science vs. Faith','7bpc5JPHdFk'],['Is the Biblical God a Monster?','8LQYQudgHhE'],['Does God Exist? A debate with Matt Dillahunty','QKrKK6Kcnis']];
export function sharing(x){const{earn,S,save,open,put,bind,esc,get,goTo,guard,stu,linkRow,$}=x;
  const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4 8-9"/></svg>';
  function main(push=true){open('Share your faith',async()=>{const here=guard(),[D,L]=await Promise.all([get('share.json'),stu.list()]);if(!here())return;const pl=id=>{const s=L.find(s=>s.id===id),m=S.st[id],n=m?s.d.findIndex((_,i)=>!m.d[i]):0;return`<button class="plan" data-st="${id}"><b>${esc(s.t)}</b><span>${esc(s.s)}</span><span class="mute">${n<0?'Finished':m?`Next: day ${n+1}, ${esc(s.d[n][0])}`:`${s.d.length} days`}</span></button>`};
    put(`<h3>Practise a conversation</h3><p class="mute">Someone says something hard. You choose what to say back, and see where it goes.</p>${D.p.map((p,i)=>`<button class="row dayr${S.prac?.[i]?' on':''}" data-p="${i}"><i>${S.prac?.[i]?tick:i+1}</i><span><b>${esc(p.t)}</b><span class="mute">${esc(p.who)}</span></span></button>`).join('')}
    <h3>Learn, a day at a time</h3>${pl('x-answer')}${pl('x-share')}
    <h3>Watch it done</h3><button class="row" id="js"><b>How Jesus led a conversation</b><span class="mute">Six moves from John 4 that you can use</span></button>${linkRow(['Cliffe and Stuart Knechtle','Give Me An Answer, their YouTube channel',CH])}${VIDS.map(([t,v])=>linkRow([t,'Give Me An Answer',YT(v)])).join('')}
    <p class="mute src">Stillwater isn’t run by or connected to Give Me An Answer. Their videos open on their own channel. The practice conversations are ours, based on questions they’re often asked.</p>`);
    bind('[data-p]',b=>practise(D,+b.dataset.p));bind('[data-st]',b=>stu.study(b.dataset.st));bind('#js',()=>moves(D))},push,'share')}
  function moves(D){open('How Jesus did it',()=>{put(`<p class="lede">He was tired, it was noon, and she was a stranger. Six things he did, in order.</p><ol class="moves">${D.g.map(([t,d,r,say])=>`<li><b>${esc(t)}</b><p>${esc(d)}</p><p class="say">${esc(say)}</p><button class="link" data-go="${r}">${esc(r.replace('JHN.','John ').replace('.',':'))}</button></li>`).join('')}</ol><p class="mute">The headings and the example lines are Stillwater’s own.</p>`);bind('[data-go]',b=>goTo(b.dataset.go))},true)}
  function practise(D,i){const p=D.p[i];let n=0,log='';open(p.t,()=>{/* n and log outlive the screen, so coming back from a study day finds the conversation where it was */
    put(`<p class="mute">You’re talking to: ${esc(p.who.toLowerCase())}</p><div class="talk" id="tk" role="log" aria-live="polite"></div><div id="rp" role="group" aria-label="What would you say?"></div>`);
    const T=$('#tk'),R=$('#rp'),add=(c,h)=>{const e=document.createElement('div');e.className=c;e.innerHTML=(c==='them'?`<span class="vh">They say: </span>`:/^me/.test(c)?'<span class="vh">You say: </span>':'')+h;T.append(e);return e};
    const hold=e=>{R.style.pointerEvents='none';setTimeout(()=>{R.style.pointerEvents=''},450);e.tabIndex=-1;e.focus({preventScroll:true})}; // a quick second tap mustn't answer the next question
    const ask=(back)=>{const[say,rs]=p.turns[n];const e=back?T.lastElementChild:add('them',`<p>${esc(say)}</p>`);
      R.innerHTML=`<p class="mute">What would you say?</p>${rs.map((r,k)=>`<button class="reply" data-r="${k}">${esc(r[1])}</button>`).join('')}`;
      R.querySelectorAll('.reply').forEach(b=>b.onclick=()=>{const[g,t,why]=rs[+b.dataset.r];T.querySelectorAll('.try').forEach(e=>e.remove());
        add('me'+(g===2?'':' try'),`<p>${esc(t)}</p>`);const w=add('why g'+g+(g===2?'':' try'),`<b>${['This closes the door','Not yet','This keeps it open'][g]}</b><p>${esc(why)}</p>`);
        if(g===2){n++;navigator.vibrate?.(8);if(n<p.turns.length)hold(ask());else{end();hold(R.firstElementChild)}log=T.innerHTML}else{b.disabled=true}
        (g===2&&T.lastElementChild!==w?T.lastElementChild:w).scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
      return e};
    const end=()=>{(S.prac??={})[i]=1;earn('k:'+i);save();const pl=p.pl||'x-answer';
      R.innerHTML=`<div class="sum"><b>What they did</b><p>${esc(p.end)}</p></div>${linkRow([p.s?'Watch that moment':'Watch the conversation','Give Me An Answer, on YouTube',YT(p.v,p.s)])}<button class="row" id="pd"><b>Go deeper</b><span class="mute">Day ${p.d+1} of the plan is about this</span></button>${i<D.p.length-1?'<button class="btn main wide" id="nx">Next conversation</button>':''}<p class="mute src">We wrote this conversation for practice. The replies aren’t Cliffe’s or Stuart’s words, and real people won’t follow a script.</p>`;
      bind('#pd',async()=>{const s=(await stu.list()).find(s=>s.id===pl);stu.open(s,p.d)});bind('#nx',()=>{x.pop();practise(D,i+1)})};
    if(!log)ask();else{T.innerHTML=log;n<p.turns.length?ask(true):end()}},true)}
  return{main}}
