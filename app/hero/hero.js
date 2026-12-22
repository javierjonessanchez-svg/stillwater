// The character: making it, dressing it, opening chests, finding treasures, and seeing a friend's. The rules are in game.js, the pictures in avatar.js and packs/.
import * as G from './game.js';
import {ITEMS} from './items.js';
import {PACKS} from './packs.js';
let A=null,X=null,all=null,loading=null;
/* the pictures are only fetched when somebody uses them */
export const art=()=>loading??=(async()=>{const[a,x,...p]=await Promise.all([import('./avatar.js'),import('./chest.js'),...PACKS.map(n=>import(`./packs/${n}.js`))]);
  all=[...ITEMS];for(const m of p)all.push(...a.add(m.default).map(i=>({src:'chest',ref:'',...i})));
  const s=document.createElement('style');s.textContent=a.CSS+a.PACKCSS+x.CSS;document.head.append(s);A=a;X=x})().catch(e=>{loading=null;throw e});
const NAMES={common:'Common',rare:'Rare',epic:'Epic',legendary:'Legendary',ultra:'Ultra'};
const GROUPS=[['new','All'],['head','Head'],['body','Clothes'],['hold','Hands'],['feet','Feet'],['companion','Friends'],['more','Extras']],inGroup={hold:['hand','off'],more:['waist','cloak','back','aura']};
const GIFT=['helmet','breastplate','belt','boots','shield','sword'];

export const READY=false; // set to true when the new character art is in
export function heroes(x){const{S,save,open,show,put,bind,esc,goTo,guard,toast,calm,paint,human,chaptersOf,parts,day,pop}=x;
  const ready=()=>READY||!!localStorage['stillwater-preview'],on=()=>S.rpg==='on'&&ready(),$=s=>document.querySelector(s),now=()=>G.dayNo(day());
  const W=()=>G.wearing(S,all,parts()),dress=(o,k={})=>A.draw({...S.av.look,...W(),...o},k),touch=()=>{S.av.at=Date.now();save()};
  const due=()=>{const left=all.filter(i=>i.src==='chest'&&!S.loot[i.id]);return G.chests(S,chaptersOf,parts()).filter(k=>left.some(i=>(i.season==='christmas')===(k[0]==='n')))};
  const face=(look,w)=>A.draw(look,{w,idle:false}).replace(/viewBox="[^"]*" width="\d+" height="\d+"/,`viewBox="38 26 124 124" width="${w}" height="${w}"`).replace('Your character','');
  const word=i=>i.src==='gift'?'A gift':NAMES[i.tier];
  let pending=0,fresh=null; // points earned while reading, shown quietly on Home. fresh: the newest thing, to offer putting on

  /* ---------- earning ---------- */
  /* Something was done. Points are kept either way, so turning the game on later loses nothing. Returns the points if this is new. */
  function earn(k,where){if(!G.KEY.test(k)||S.got[k])return 0;S.got[k]=now();save();const n=G.XP[k.split(':')[0]]||0;if(on()&&n)where?pearl(where,n):pending+=n;return n}
  function pearl(at,n){const r=at.getBoundingClientRect?.()||at,p=document.createElement('div');p.className='pearl';p.setAttribute('aria-hidden','true');p.textContent='+'+n;p.style.left=r.left+r.width/2+'px';p.style.top=Math.max(60,r.top)+'px';document.body.append(p);setTimeout(()=>p.remove(),1300)}

  /* ---------- Home ---------- */
  function home(){if(S.rpg==='off'||!ready())return;const b=$('#me'),here=guard();
    if(!on()){const e=$('#hro');if(!e)return;e.innerHTML='<div class="hrow"><i class="hpic" aria-hidden="true"></i><div><b>Make a character</b><span>Pick up clothes, tools and the odd donkey as you read. It’s just for fun.</span><div class="chips"><button id="hy">Make one</button><button id="hn">No thanks</button></div></div></div>';
      $('#hy').onclick=()=>maker(true);$('#hn').onclick=()=>{S.rpg='off';save();e.replaceChildren();toast('You can turn it on in Settings.')};
      art().then(()=>{if(here())$('.hpic').innerHTML=face({head:'headscarf',skin:'honey',hair:'curly',companion:''},76)}).catch(()=>{});return}
    art().then(()=>{if(!here()||!b)return;const s=b.querySelector('span');s.className='mug';s.innerHTML=face({...S.av.look,...W()},38);const n=due().length;if(n||G.level(S)>S.lvl){b.classList.add('news');b.setAttribute('aria-label',`You, your character and settings. ${n?`${n} ${n===1?'chest':'chests'} to open`:'New level'}`)}
      if(pending){pearl(b,pending);pending=0}}).catch(()=>{})}

  /* ---------- your page ---------- */
  const scene=(id,h='')=>`<div class="stage" id="${id}"><canvas aria-hidden="true"></canvas>${h}</div>`;
  /* the character by the water, with a reflection */
  const stand=(svg,extra='')=>`<div class="stand">${svg}</div><div class="stand glass" aria-hidden="true">${svg.replace(/id="(v[^_"]*_)/g,'id="r$1').replace(/#(v[^_)"]*_)/g,'#r$1').replace(/class="a-\w"/g,'').replace('role="img" aria-label="Your character"','')}</div>${extra}`;
  const paintStage=(id,b)=>{const c=$(`#${id} canvas`);if(c)paint(c,'you'+b,b||'mist')};
  const bar=()=>{const p=G.progress(S);return`<div class="lvl"><b>Level ${p.level}</b><span class="xb" role="img" aria-label="${p.left} points to level ${p.level+1}"><i style="transform:scaleX(${p.part.toFixed(3)})"></i></span><span>${p.left} to go</span></div>`};
  const titleOf=()=>(G.titles(S).find(t=>t[0]===S.av.title)||G.TITLES[0])[1]+(G.tags(S).find(t=>t[0]===S.av.tag)?', '+G.tags(S).find(t=>t[0]===S.av.tag)[1]:'');
  function page(host){if(!on())return false;host.innerHTML='<div class="stage"></div>';const here=guard();
    art().then(()=>{if(!here())return;const q=due(),L=G.level(S),up=L>S.lvl&&S.lvl>0,kind=q[0]&&G.kindOf(q[0]);
      const news=up?G.TITLES.concat(G.BANNERS).filter(t=>t[2]>S.lvl&&t[2]<=L).map(t=>t[1]):[];const tool=up?all.filter(i=>{const[a,b]=i.src.split(':');return a==='level'&&b>S.lvl&&b<=L}):[];
      host.innerHTML=scene('stg',stand(dress({},{w:190}))+(q.length?`<button class="cst" id="oc" aria-label="Open a ${G.CHESTS[kind].name}. ${q.length} waiting">${X.chest(kind,{w:104})}${q.length>1?`<b>${q.length}</b>`:''}</button>`:''))+
        `<div class="who1"><b>${esc(S.name||'You')}</b><span>${esc(titleOf())}</span></div>${bar()}`+
        (up?`<div class="sum up"><b>Level ${L}</b><p>${[...news.map(esc),...tool.map(t=>esc(t.name))].join(', ')||'Another chest is waiting for you.'}</p></div>`:'')+
        (fresh?`<div class="hrow got"><i class="hpic">${A.icon(fresh.id)}</i><div><b>${esc(fresh.name)}</b><span class="t-${fresh.tier}">${word(fresh)}</span></div>${W()[fresh.slot]===fresh.id?'<span class="mute">On</span>':'<button class="btn" id="pt">Put it on</button>'}</div>`:'')+
        `<button class="btn main wide" id="hb">Open your bag</button><h3>This week’s missions</h3><div class="mis">${G.missions(S,now()).map(m=>`<div class="${m.done?'on':''}"><b>${m.text}</b><span class="xb"><i style="transform:scaleX(${m.have/m.of})"></i></span><span>${m.done?'Done':`${m.have} of ${m.of}`}</span></div>`).join('')}</div><p class="mute small">All three earn a silver chest. New ones every Monday.</p>
        <h3>What you’ve built</h3><div class="stats">${G.stats(S).map((s,i)=>`<button data-s="${i}" class="s-${s.id}"><b>${s.n}</b><span>${s.name}</span></button>`).join('')}</div><p class="mute small" id="why" aria-live="polite">Tap one to see where it comes from.</p><p class="mute small">This counts what you’ve done in the app. It doesn’t measure your faith, and God doesn’t love you more at level 20.</p>`;
      S.lvl=L;save(false);paintStage('stg',S.av.banner);const st=host.querySelector('.stand');let taps=0;st.onclick=()=>{if(!calm.matches)st.animate([{transform:'none'},{transform:'scale(1.06,.93)',offset:.2},{transform:'translateY(-16px) scale(.97,1.04)',offset:.5},{transform:'scale(1.05,.95)',offset:.8},{transform:'none'}],{duration:480,easing:'ease-out'});
        if(++taps===7&&earn('e:raven',st)){fresh=all.find(i=>i.id==='raven');toast('Elijah’s raven has found you.',3500);setTimeout(show,700)}};
      bind('#hb',()=>bag());bind('[data-s]',b=>{const s=G.stats(S)[b.dataset.s];$('#why').textContent=`${s.name}: ${s.why}.`});bind('#oc',()=>chest(q[0]));bind('#pt',()=>{S.av.wear[fresh.slot]=fresh.id;touch();show()})}).catch(()=>{if(here())host.replaceChildren()});return true}

  /* ---------- opening a chest ---------- */
  async function chest(key){const kind=G.kindOf(key),it=G.draw(S,all,kind);if(!it)return;
    S.loot[it.id]=key;fresh=it;if(!S.av.wear[it.slot])S.av.wear[it.slot]=it.id;touch(); // it's yours before anything moves, so closing the app halfway loses nothing
    const h=document.createElement('div');h.className='chestbox';document.body.append(h);sheetOff(true);
    try{await X.openChest(h,{kind,tier:it.tier,art:A.icon(it.id),name:it.name,line:it.line,calm:calm.matches,sound:S.sound})}finally{h.remove();sheetOff(false);show()}}
  const sheetOff=v=>{for(const e of['#sheet','#tabbar'])if($(e))$(e).inert=v};

  /* ---------- the bag ---------- */
  let tab='things',grp='new',pick='';
  function bag(){pick='';open('Your bag',()=>{const here=guard();art().then(()=>here()&&bagIn(here))},true)}
  function bagIn(here){const own=G.owned(S,all,parts()),w=W();
    put(`<div class="bagtop"><div class="mini">${dress({},{w:118})}</div><div id="inf" aria-live="polite"></div></div><div class="chips seg" role="group">${[['things','Things'],['riddles','Treasures'],['look','Look']].map(([k,t])=>`<button data-t="${k}" aria-pressed="${tab===k}">${t}</button>`).join('')}</div><div id="bg"></div>`);
    bind('[data-t]',b=>{tab=b.dataset.t;show()});({things,riddles,look})[tab](here,own,w)}
  const info=it=>{const e=$('#inf');if(!e)return;e.innerHTML=it?`<b>${esc(it.name)}</b><span class="t-${it.tier}">${word(it)}</span><p>${esc(it.line)}</p>${it.ref?`<button class="link" id="ir">${esc(human(it.ref))}</button>`:''}`:`<b>${esc(S.name||'You')}</b><span>${esc(titleOf())}</span><p>Tap something to put it on. Tap it again to take it off.</p>`;if(it?.ref)$('#ir').onclick=()=>goTo(it.ref)};
  function things(here,own,w){const T=G.TIERS,list=[...own].reverse().filter(i=>grp==='new'||(inGroup[grp]||[grp]).includes(i.slot)).sort((a,b)=>T.indexOf(b.tier)-T.indexOf(a.tier));info(own.find(i=>i.id===pick));
    $('#bg').innerHTML=`<div class="chips gr">${GROUPS.map(([k,t])=>`<button data-g="${k}" aria-pressed="${grp===k}">${t}</button>`).join('')}</div><div class="things">${list.map(i=>`<button data-i="${i.id}" class="b-${i.tier}" aria-pressed="${w[i.slot]===i.id}" aria-label="${esc(i.name)}, ${word(i)}"></button>`).join('')}</div>${list.length?'':'<p class="mute">Nothing here yet. Chests come from finished days, missions and levels.</p>'}
      <p class="mute small">${own.length} of ${all.length} found.</p><details class="att"><summary>What’s in the chests?</summary>${Object.values(G.CHESTS).map(c=>`<div><b>${c.name}</b><span>${c.how}.</span><span class="odds">${T.map((t,i)=>c.odds[i]?`<i class="t-${t}">${NAMES[t]} ${c.odds[i]}%</i>`:'').join('')}</span></div>`).join('')}<p class="mute small">Nothing repeats, every tenth chest is epic or better, and nothing here can be bought. Christmas things come back each December.</p></details>`;
    const q=[...document.querySelectorAll('.things button')];(function go(){if(!here()||!q[0]?.isConnected)return;for(const b of q.splice(0,8))b.innerHTML=A.icon(b.dataset.i);if(q.length)setTimeout(go,0)})();
    bind('[data-g]',b=>{grp=b.dataset.g;things(here,own,W())});
    bind('[data-i]',b=>{const it=own.find(i=>i.id===b.dataset.i),off=S.av.wear[it.slot]===it.id;if(off)delete S.av.wear[it.slot];else S.av.wear[it.slot]=it.id;pick=it.id;touch();const n=W();document.querySelectorAll('[data-i]').forEach(e=>e.setAttribute('aria-pressed',n[own.find(i=>i.id===e.dataset.i).slot]===e.dataset.i));info(it);redraw()})}
  function redraw(){const m=$('.mini');if(!m)return;m.innerHTML=dress({},{w:118});if(!calm.matches)m.animate([{transform:'scale(.94,1.05)'},{transform:'scale(1.04,.97)',offset:.55},{transform:'none'}],{duration:320,easing:'ease-out'})}
  function riddles(){info();const found=G.RIDDLES.length-G.RIDDLES.filter(r=>!S.got['t:'+r[0]]).length,R=G.riddles(S);
    $('#bg').innerHTML=`<p>Some verses have something hidden in them. Work out where, open it in the Bible, and stay on the verse for a moment.</p>${R.map(r=>`<div class="sum rid"><p>${esc(r[2])}</p><button class="link" data-h="${esc(r[3])}">Give me a hint</button></div>`).join('')||'<p>You’ve found every one. New ones will come.</p>'}<p class="mute small">${found?`${found} found so far.`:''} They only show in the Bible, never in For You.</p>`;
    bind('[data-h]',b=>{b.outerHTML=`<p class="mute">It’s in ${esc(b.dataset.h)}.</p>`})}
  const swatch=(k,o)=>`<h3>${{skin:'Skin',hair:'Hair',hairColor:'Hair colour',eyes:'Eyes',beard:'Beard',glasses:'Glasses',aid:'Hearing aid'}[k]||k}</h3><div class="chips sw">${o.map((v,i)=>`<button data-k="${k}" data-v="${v.id}" aria-pressed="${(S.av.look[k]||(k==='skin'?'honey':k==='hair'?'curly':k==='hairColor'?'espresso':k==='eyes'?'brown':'none'))===v.id}" ${v.color?`class="dot" style="--c:${v.color}" aria-label="${esc(v.name)}"`:''}>${v.color?'':esc(v.name)}</button>`).join('')}</div>`;
  const looks=ks=>ks.filter(k=>A.OPTIONS[k]).map(k=>swatch(k,A.OPTIONS[k])).join('');
  const wireLook=f=>bind('[data-k]',b=>{S.av.look[b.dataset.k]=b.dataset.v;touch();document.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(e=>e.setAttribute('aria-pressed',e===b));f()});
  function look(here){info();const pickOne=(k,L,none)=>`<div class="chips">${none?`<button data-p="${k}" data-v="" aria-pressed="${!S.av[k]}">${none}</button>`:''}${L.map(t=>`<button data-p="${k}" data-v="${t[0]}" aria-pressed="${(S.av[k]||(none?'':L[0][0]))===t[0]}">${esc(t[1])}</button>`).join('')}</div>`,tg=G.tags(S);
    $('#bg').innerHTML=`<h3>Title</h3>${pickOne('title',G.titles(S))}${tg.length?`<h3>Known as</h3>${pickOne('tag',tg,'Nothing')}`:''}<h3>Background</h3>${pickOne('banner',G.banners(S))}${looks(Object.keys(A.OPTIONS))}<h3>Friends</h3><label class="set"><span>Show my character to my groups</span><input type="checkbox" id="shr" ${S.av.share?'checked':''}></label><p class="mute small">They’ll see your character, title, level and best finds. They won’t see your points, your attributes or what you’ve been reading for.</p>`;
    wireLook(redraw);bind('[data-p]',b=>{S.av[b.dataset.p]=b.dataset.v;touch();const y=$('#body').scrollTop;show();setTimeout(()=>$('#body').scrollTop=y,30)});$('#shr').onchange=e=>{S.av.share=e.target.checked;touch();x.shared?.()}}

  /* ---------- making one ---------- */
  function maker(first){open('Your character',()=>{const here=guard();put(scene('mk')+'<div id="mkb"></div>');art().then(()=>{if(!here())return;const L=S.av.look;L.skin??='honey';L.hair??='curly';L.hairColor??='espresso';L.eyes??='brown';
      const re=()=>{const s=$('#mk');s.querySelectorAll('.stand').forEach(e=>e.remove());s.insertAdjacentHTML('beforeend',stand(A.draw({...L,body:'tunic',feet:'sandals'},{w:190})))};paintStage('mk','dawn');re();
      $('#mkb').innerHTML=looks(['skin','hair','hairColor'])+`<details class="att"><summary>Eyes, beard and more</summary>${looks(Object.keys(A.OPTIONS).filter(k=>!['skin','hair','hairColor'].includes(k)))}</details><button class="btn main wide stick" id="mkd">That’s me</button>`;wireLook(re);
      bind('#mkd',()=>{pop();if(!first)return show();S.rpg='on';S.lvl=1;if(!S.got.hello)G.backfill(S);earn('hello');touch();gift()})}).catch(()=>here()&&x.fail())},true)}
  /* the whole armour, given on the first day. Ephesians 6:13 */
  function gift(){open('A gift',()=>{put(scene('gf',stand(dress({},{w:190})))+`<h2 class="big1">You don’t earn this armour</h2><p class="psg">Therefore take up the full armor of God, so that when the day of evil comes, you will be able to stand your ground, and having done everything, to stand.</p><p class="mute">Ephesians 6:13. It’s a gift, so here’s all of it.</p><button class="btn main wide" id="wr">Put it on</button><button class="link" id="nw">Keep my tunic for now</button>`);paintStage('gf','gold');
      const done=()=>{pop();x.page()};bind('#nw',done);bind('#wr',b=>{b.disabled=true;$('#nw').hidden=true;let i=0;(function next(){const id=GIFT[i++];if(!id)return setTimeout(done,calm.matches?200:900);const it=all.find(a=>a.id===id);S.av.wear[it.slot]=id;touch();const s=$('#gf');if(!s)return;s.querySelectorAll('.stand').forEach(e=>e.remove());s.insertAdjacentHTML('beforeend',stand(dress({},{w:190})));if(!calm.matches)s.querySelector('.stand').animate([{transform:'scale(1.05,.95)'},{transform:'scale(.985,1.02)',offset:.6},{transform:'none'}],{duration:300,easing:'ease-out'});setTimeout(next,calm.matches?0:420)})()})},true)}

  /* ---------- treasures in the Bible ---------- */
  let wait=0;
  function near(c){clearTimeout(wait);document.querySelectorAll('.glint').forEach(e=>e.remove());if(!on()||!c?.el)return;const id=G.hiddenAt(S,c.id);if(!id)return;
    wait=setTimeout(()=>art().then(()=>{if(!x.still(c))return;const b=document.createElement('button');b.className='glint';b.setAttribute('aria-label','Something is hidden here');b.innerHTML='<i></i>';b.onclick=e=>{e.stopPropagation();found(id,b)};c.el.append(b)}).catch(()=>{}),1200)}
  function found(id,b){const it=all.find(i=>i.id===id),r=b.getBoundingClientRect();b.remove();if(!earn('t:'+id,r))return;fresh=it;if(!S.av.wear[it.slot])S.av.wear[it.slot]=it.id;touch();
    const e=document.createElement('div');e.className='find';e.setAttribute('role','status');e.innerHTML=`<div class="fi">${A.icon(id)}</div><b>${esc(it.name)}</b><p>${esc(it.line)}</p><span>It’s in your bag.</span>`;document.body.append(e);const end=()=>{e.classList.add('out');setTimeout(()=>e.remove(),220)},t=setTimeout(end,5000);e.onclick=()=>{clearTimeout(t);end()}}

  /* ---------- friends ---------- */
  const mine=()=>art().then(()=>on()&&S.av.share?G.card(S,all,parts()):null);
  async function friend(name,raw){await art();const c=G.readCard(raw,all);if(!c)return;
    open(name,()=>{put(scene('fr',stand(A.draw({...c.look,...c.wear},{w:190}).replace('Your character',esc(name)+'’s character')))+`<div class="who1"><b>${esc(name)}</b><span>${esc(c.title+(c.tag?', '+c.tag:''))}</span><span>Level ${c.level}</span></div>${c.items.length?`<h3>Best finds</h3><div class="things">${c.items.map(i=>`<button data-i="${i.id}" class="b-${i.tier}" aria-label="${esc(i.name)}, ${word(i)}">${A.icon(i.id)}</button>`).join('')}</div><div id="inf" class="sum" aria-live="polite"></div>`:''}`);paintStage('fr',c.banner);
      const say=i=>$('#inf').innerHTML=`<b>${esc(i.name)}</b> <span class="t-${i.tier}">${word(i)}</span><p>${esc(i.line)}</p>${G.owns(S,i,parts())?'':`<p class="mute">${i.src==='riddle'?'Hidden somewhere in the Bible.':'You don’t have this one yet.'}</p>`}`;if(c.items[0])say(c.items[0]);bind('[data-i]',b=>say(c.items.find(i=>i.id===b.dataset.i)))},true)}
  const faceOf=async(raw,w=44)=>{await art();const c=G.readCard(raw,all);return c?face({...c.look,...c.wear},w):''};
  return{ready,earn,home,page,bag,maker,near,friend,faceOf,mine,on,due:()=>on()&&all?due().length:0}}
