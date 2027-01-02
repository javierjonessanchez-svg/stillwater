// Cozy: the drawn, round look the app began with. Its pictures are painted by scene.js and places.js, nothing is downloaded for it.
// The shapes and colours are in cozy.css and app.css. app.js asks styleOf() and calls this instead of look/page.js and look/sky.js.
import {moodOf,toneOf,paintScene} from '../scene.js';
const LOOKS={Peace:'mist',Hope:'dawn',Strength:'storm',Love:'rose',Forgiveness:'sea',Wisdom:'forest',Prayer:'night',Grief:'storm',Gratitude:'gold','Words of Jesus':'desert'},toneFor=t=>LOOKS[t]||moodOf('tile'+t);
/* plans name a place from Saga's paintings; here it says which colours the drawn scene gets */
const WHERE={lake:'mist',mountain:'dawn',rain:'storm',dusk:'rose',shore:'sea',olive:'forest',night:'night',cloud:'storm',road:'gold',desert:'desert'};
/* the outlined icons of the tab bar */
const TABS={home:'<path d="M4 11 12 4l8 7v8.500a.500.500 0 0 1-.500.500H15v-6H9v6H4.500a.500.500 0 0 1-.500-.500Z"/>',foryou:'<path d="M12 3.500l2.300 5.900 6.200.4-4.800 4 1.600 6.100L12 16.500l-5.300 3.400 1.600-6.100-4.800-4 6.200-.4Z"/>',journey:'<circle cx="12" cy="12" r="8.500"/><path d="m15.700 8.300-2.200 5.200-5.200 2.200 2.200-5.200Z"/>',bible:'<path d="M5 5.500A2.500 2.500 0 0 1 7.500 3H19v18H7.500A2.500 2.500 0 0 1 5 18.500Zm0 13A2.500 2.500 0 0 1 7.500 16H19M12 6.500v6M9.700 8.500h4.600"/>',friends:'<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c.4-3.700 3-5.500 6.500-5.500s6.100 1.800 6.500 5.500M15.500 5.300a3.500 3.500 0 0 1 0 6.400M18 14.500c2.100.7 3.300 2.400 3.500 5"/>'};
const LAMP='<svg viewBox="0 0 32 32" aria-hidden="true"><path class="fl" d="M8.500 3.500c2.700 2.700 4 4.700 4 6.700a4 4 0 0 1-8 0c0-1.500.8-2.500 1.700-3.500.9-1 1.900-1.900 2.300-3.200Z"/><path class="lp" d="M4 16.500c2.200.8 4.400 1 6.500.4 1.300-1 3-1.500 5-1.500 3 0 5.300 1.100 6.700 2.800 1-1.500 2.400-2.200 3.900-2.100 2.300.1 3.900 1.900 3.900 4.100 0 2.700-2.400 4.700-6.200 4.800-1.700 1.900-4.300 3-7.500 3C10 28 5.500 23.500 4 16.500Zm19.900 5.700c2-.1 3.400-.9 3.400-2.200 0-.8-.6-1.400-1.400-1.400-1 0-1.700.8-1.900 2Z"/></svg>';
const ARROW='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
/* x: what the app lends. night(): the darker scenes */
export function cozyLook({esc,body,night}){
  const show=(c,...a)=>{paintScene(c,...a);c.classList.add('on');return c};
  /* pictures on a page are painted one after another once it stands: data-p is id|mood|place for a small one, id|mood for a topic */
  let due=0;const soon=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;const q=[...body.querySelectorAll('canvas[data-p]:not(.on)')];(function go(){const c=q.shift();if(!c)return;if(c.isConnected){const[id,mood,place]=c.dataset.p.split('|'),b=c.parentNode;place===undefined?show(c,b.clientWidth||150,b.clientHeight||110,id,mood,night()):show(c,96,120,id,mood,night(),2.4,place||undefined)}setTimeout(go,0)})()})};
  const pic=(id,mood,place='')=>{soon();return`<canvas data-p="${esc(id)}|${mood}|${place}" aria-hidden="true"></canvas>`};
  const tile=(t,label=t,c='')=>{soon();return`<button class="topic ${c}" data-th="${esc(t)}"><canvas data-p="tile${esc(t)}|${toneFor(t)}" aria-hidden="true"></canvas><span>${esc(label)}</span></button>`};
  const pane=(id,kick,title,[place,mood],more='',hang='')=>`<button class="pane" id="${id}"><div><small>${kick}</small><b>${title}</b>${more}</div>${hang}<span class="pic">${pic('pic'+id,mood,place)}</span></button>`;
  const clear=c=>{c.classList.remove('on');c.width=c.height=0;c.scene=null};
  return{pic,tile,pane,clear,show,
    tabs(on){for(const b of document.querySelectorAll('#tabbar button')){const s=b.querySelector('.i');if(on===!!s.was)continue;if(on){s.was=[s.getAttribute('viewBox'),s.innerHTML];s.setAttribute('viewBox','0 0 24 24');s.innerHTML=TABS[b.dataset.tab]}else{s.setAttribute('viewBox',s.was[0]);s.innerHTML=s.was[1];s.was=null}}},
    /* a picture behind a whole page: the devotional, a plan, the passages of a plan */
    backdrop(el,{place,id,mood}){const c=document.createElement('canvas');el.classList.add('cz-bg');el.replaceChildren(c);show(c,el.clientWidth||innerWidth,el.clientHeight||innerHeight,id||place,mood||WHERE[place]||'mist',night())},
    /* a card of For You: the scene, the words in the middle, where they are from below */
    card({id,kind,mood,html,ref,under}){const el=document.createElement('article'),p=toneOf(mood);el.className='v s k-'+kind;el.dataset.id=id;el.style.setProperty('--near',p[5]);el.style.background=`linear-gradient(${p[0]},${p[1]} 38%,${p[2]} 56%,${p[5]} 88%)`;
      el.innerHTML=`<canvas aria-hidden="true"></canvas><div class="in">${html}</div><div class="cap"><button class="ref">${esc(ref)}${ARROW}</button>${under?`<p class="under">${esc(under)}</p>`:''}</div>`;return el},
    draw(x,W,H){const c=x.el.firstChild;paintScene(c,W,H,x.id+(x.card?.kind||''),x.mood,night(),undefined,x.place);requestAnimationFrame(()=>c.classList.add('on'));return c},
    /* long verses shrink until they clear the buttons. Where there are buttons, only the words shrink */
    fit(x){const s=getComputedStyle(x.el),n=x.inn,room=x.el.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom),v=['again','on','rest'].includes(x.card?.kind)&&n.querySelector('.t');n.style.removeProperty('zoom');
      if(v){v.style.removeProperty('font-size');let f=parseFloat(getComputedStyle(v).fontSize);while(n.offsetHeight>room&&f>17){f-=1;v.style.fontSize=f+'px'}if(n.offsetHeight>room)n.querySelector('.more')?.remove()}
      let z=1;while(n.offsetHeight>room&&z>.5){z-=.05;n.style.setProperty('zoom',z)}},
    /* the picture to share */
    async poster({id,mood,place},words,line){const W=1080,H=1350,c=document.createElement('canvas');await document.fonts.load('80px Alegreya');paintScene(c,432,540,id,mood,night(),2.5,place);const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);
      let fs=96,l;do{fs-=3;g.font=`${fs}px Alegreya`;l=[''];for(const w of words.split(' ')){const t=(l.at(-1)+' '+w).trim();if(g.measureText(t).width>W-190)l.push(w);else l[l.length-1]=t}}while(l.length*fs*1.24>700&&fs>24);
      g.fillStyle='#fff';g.textAlign='center';g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=22;const top=Math.max(90,(860-l.length*fs*1.24)/2);l.forEach((t,i)=>g.fillText(t,W/2,top+fs+i*fs*1.24));g.font='500 44px Alegreya';g.fillText(line,W/2,H-90);return c},
    /* Home. o: hello, days, lit, letter, done, pos, part, plan, set, topics [[key,name]], ask, moved; d: the season's decorations or nothing */
    home(o,d){const hang=k=>d?d.bauble(k):'';return`${d?d.lights():''}<div class="hi"><h1 tabindex="-1">${o.hello}</h1><button id="lamp" class="${o.lit?'lit':''}" aria-label="${o.label}">${LAMP}<b>${o.days}</b></button><button id="me" aria-label="You, your saved verses and settings"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16.500"/><circle id="goalArc" cx="18" cy="18" r="16.500" pathLength="100"/></svg><span>${o.letter}</span></button></div>
  ${o.moved}<button class="today" id="today" disabled><canvas aria-hidden="true"></canvas><span class="lab">Today’s devotional</span><span class="tv"></span><span class="tb"><b id="tr"></b><span class="go">${o.done?'Done ✓':'Begin'}${d?d.holly:''}</span></span>${d?d.cap:''}</button>
  ${pane('gf','For You','Scroll verses picked for you',['kites','rose'],'',hang('star'))}${pane('gb','Bible','Continue at '+o.pos,['scrolls','gold'],`<i class="mtr" style="--p:${o.part}%"></i>`,hang('bauble'))}
  ${o.plan}<div id="hyp"></div><div id="hst"></div>${pane('hsm','Sermons','Listen and follow along',['olives','dawn'],'',hang('bell'))}${pane('gx','Share your faith','Hard questions, good conversations',['well','desert'],'',hang('cane'))}
  ${o.set?'':'<button class="plan" id="gab"><span class="mute">Choose your age and what you’re facing</span><b>Make it yours</b></button>'}<h3>${o.ask}</h3><div class="topics">${o.topics.map(t=>tile(...t)).join('')}</div>`}}}
