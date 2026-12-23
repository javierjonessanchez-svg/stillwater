// Sermons: read along while the phone reads aloud, a short summary for each part, and a question to think about.
const PODS=[['Ask Pastor John','John Piper, Desiring God','https://www.desiringgod.org/ask-pastor-john'],['Renewing Your Mind and more','R. C. Sproul and others, Ligonier','https://learn.ligonier.org/podcasts'],['Grace to You','John MacArthur','https://www.gty.org'],['Gospel in Life','Tim Keller','https://gospelinlife.com'],['BibleProject','Tim Mackie and Jon Collins','https://bibleproject.com']];
const I=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,PLAY=I('<path d="M8 5.500v13l10.500-6.500Z"/>'),PAUSE=I('<path d="M8 5.500v13M16 5.500v13"/>'),BACK=I('<path d="m12 7-5 5 5 5M18 7l-5 5 5 5"/>'),FWD=I('<path d="m12 7 5 5-5 5M6 7l5 5-5 5"/>'),NOTE=I('<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>');
const RATE=[.85,.95,1.1,1.3];
export const sentences=t=>t.match(/[^.!?;]+(?:[.!?;]+[”’)]*|$)\s*/g)?.reduce((o,s)=>{if(o.length&&(o.at(-1).length<45||s.trim().length<14))o[o.length-1]+=s;else o.push(s);return o},[])||[t];
export function sermons(x){const{S,save,open,put,bind,esc,human,goTo,get,guard,toast,paint,music,touch,$}=x;let quiet=()=>{};
  const st=id=>(S.ser??={})[id]??={d:{},a:{},p:0,s:0},mins=s=>s.parts.reduce((n,p)=>n+p.min,0),all=()=>get('sermons.json');
  function list(push=true){open('Sermons',()=>{const here=guard();all().then(L=>{if(!here())return;
      const card=s=>{const n=Object.keys(S.ser?.[s.id]?.d||{}).length,N=s.parts.length;return`<button class="srm" data-s="${s.id}"><div><small>${n===N?'Finished':n?`${n} of ${N} parts done`:`${N} parts, about ${mins(s)} minutes`}</small><b>${esc(s.title)}</b><small>${esc(s.line)}</small>${n&&n<N?`<i class="mtr" style="--p:${Math.round(n/N*100)}%"></i>`:''}</div><span class="pic"><canvas aria-hidden="true"></canvas></span></button>`};
      put(`<p class="mute">Charles Spurgeon, preached in London between 1855 and 1860. Read along while your phone reads aloud.</p><div class="srms">${L.map(card).join('')}</div><h3>Today’s teachers</h3>`+PODS.map(([t,w,u])=>`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener noreferrer" href="${u}"><b>${t}</b><span class="mute">${w}</span></a>`).join('')+'<p class="mute">These are copyrighted, so they open on the teachers’ own sites, free.</p>');
      bind('[data-s]',b=>one(L.find(s=>s.id===b.dataset.s)));const q=[...body().querySelectorAll('.srm canvas')];(function go(i){if(i<q.length&&here()){paint(q[i],L[i].ref,L[i].topic);setTimeout(()=>go(i+1),0)}})(0)}).catch(x.fail)},push)}
  const body=()=>$('#body');
  function one(s){open(s.title,()=>{const m=st(s.id),n=s.parts.findIndex((_,i)=>!m.d[i]);
      put(`<p>${esc(s.line)}</p><button class="row" id="sv"><b>${esc(human(s.ref))}</b><span class="mute">The verse it’s about</span></button><button class="btn main wide" id="sg">${n<0?'Read it again':n||m.s?`Continue part ${n+1}`:'Start'}</button><h3>Parts</h3>${s.parts.map((p,i)=>`<button class="row" data-i="${i}"><b>${m.d[i]?'✓ ':''}${esc(p.h)}</b><span class="mute">About ${p.min} minutes</span></button>`).join('')}<p class="mute">The sermon is Spurgeon’s full text, ${s.when}, in the language of his day. The short summaries and questions are ours, not his.</p>`);
      bind('#sv',()=>goTo(s.ref));bind('#sg',()=>part(s,Math.max(0,n)));bind('[data-i]',b=>part(s,+b.dataset.i))},true)}
  function part(s,i){open(s.title,()=>{const here=guard(),m=st(s.id),P=s.parts[i],last=i===s.parts.length-1;if(m.p!==i){m.p=i;m.s=0}
    put('<div class="sk"></div>');get(`sermons/${s.id}.json`).then(D=>{if(!here())return;let k=0;
      const line=t=>sentences(t).map(q=>`<span data-k="${k++}">${esc(q)}</span>`).join('');
      put(`<p class="mute">Part ${i+1} of ${s.parts.length}</p><h2 class="sh">${esc(P.h)}</h2><div class="sum"><b>In short</b><p>${esc(P.s)}</p></div><div class="stx">${D[i].map(q=>Array.isArray(q)?`<p class="hy">${line(q[1])}</p>`:`<p>${line(q)}</p>`).join('')}</div>
      <div class="thk"><b>Think about it</b><p>${esc(P.q)}</p><textarea id="sa" class="field" aria-label="Your answer" placeholder="Write it down, just for you">${esc(m.a[i]||'')}</textarea><button class="btn main wide" id="sn">${last?'Finish':'Done, next part'}</button></div>
      <div class="plr" role="group" aria-label="Read aloud"><button id="pm" data-snd aria-label="Background sound" aria-pressed="${music.on()}">${NOTE}</button><button id="pb" aria-label="Back a few sentences">${BACK}</button><button id="pp" aria-label="Read aloud"><i class="swap" aria-hidden="true">${PLAY}${PAUSE}</i></button><button id="pf" aria-label="Forward a few sentences">${FWD}</button><button id="pr" aria-label="Reading speed">${speed()}</button></div>`);
      const E=[...body().querySelectorAll('[data-k]')];let at=Math.min(m.s,E.length-1),on=false,run=0,timer=0,mine=0,held=0;const synth=window.speechSynthesis;
      const mark=(go=true)=>{body().querySelector('.now')?.classList.remove('now');const e=E[at];e.classList.add('now');if(go&&Date.now()-held>5000){mine=Date.now();const r=e.getBoundingClientRect(),b=body().getBoundingClientRect();if(r.top<b.top+70||r.bottom>b.bottom-150)body().scrollBy({top:r.top-b.top-b.height*.28,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
      const stop=()=>{on=false;run++;clearTimeout(timer);synth?.cancel();const p=$('#pp');if(p){p.setAttribute('aria-label','Read aloud')}x.lock(false)};
      const say=()=>{const me=++run;clearTimeout(timer);if(!here())return stop();if(at>=E.length){at=E.length-1;stop();$('.thk')?.scrollIntoView({behavior:'smooth',block:'center'});return}
        mark();m.s=at;touch();if(at%5===0)save(false);const t=E[at].textContent.trim(),next=()=>{if(me!==run||!on)return;at++;say()};
        if(!synth){stop();return toast('This browser can’t read aloud. You can still read along.')}
        synth.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=RATE[rate()];u.onend=next;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)&&me===run){stop();toast('Your phone couldn’t read this aloud. You can still read along.')}};window._u=u;timer=setTimeout(next,9000+t.length*160);synth.speak(u)};
      const jump=d=>{at=Math.max(0,Math.min(E.length-1,at+d));held=0;m.s=at;on?say():mark()};
      $('#pp').onclick=()=>{if(on)return stop(),save();on=true;held=0;$('#pp').setAttribute('aria-label','Pause');x.lock(true);say()};
      $('#pb').onclick=()=>jump(-3);$('#pf').onclick=()=>jump(3);$('#pr').onclick=()=>{S.rate=(rate()+1)%RATE.length;save();$('#pr').textContent=speed();if(on)say()};
      $('#pm').onclick=()=>music.toggle();
      body().querySelector('.stx').onclick=e=>{const q=e.target.closest('[data-k]');if(!q||String(getSelection()))return;at=+q.dataset.k;m.s=at;on?say():mark(false)};
      const hold=()=>{held=Date.now()};body().addEventListener('touchmove',hold,{passive:true});body().addEventListener('wheel',hold,{passive:true});
      $('#sa').oninput=e=>{e.target.value.trim()?m.a[i]=e.target.value.slice(0,5000):delete m.a[i];m.at=Date.now();save()};
      $('#sn').onclick=()=>{m.d[i]=1;x.earn(`m:${s.id}.${i}`);m.s=0;m.at=Date.now();save();quiet();x.pop();if(last){x.show();toast('Finished. Well done.')}else part(s,i+1)};
      quiet=()=>{quiet=()=>{};if(on){stop();save()}body().removeEventListener('touchmove',hold);body().removeEventListener('wheel',hold)};
      if(at)mark();else body().scrollTop=0}).catch(()=>here()&&x.fail())},true,'serm')}
  const rate=()=>S.rate??1,speed=()=>['Slow','Normal','Faster','Fast'][rate()];
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet0()});const quiet0=()=>{const p=$('#pp');if(p?.getAttribute('aria-label')==='Pause')p.click()};
  return{list,play:(id,i)=>all().then(L=>{part(L.find(s=>s.id===id),i)}).catch(()=>toast('Connect to the internet once to open this sermon.')),quiet:()=>quiet()}}
