// Saga look 10: the world is the menu. Home and Journey become one tall place with a path of light through it.
// The scenes are the app's own (places.js), painted large here, without their dark veil, in one common light.
import {PLACES,dice} from './places.js';
const root=document.documentElement,body=document.querySelector('#body'),sheet=document.querySelector('#sheet'),NS='http://www.w3.org/2000/svg';
const on=()=>root.dataset.style==='saga',light=()=>root.dataset.shade==='light',clamp=v=>v<0?0:v>1?1:v,ease=v=>(v=clamp(v),v*v*(3-2*v));

/* ---------- one light for every scene ---------- */
const DARK=[[3,30,28],[7,66,58],[22,126,98],[126,208,142],[255,244,186]],LIGHT=[[14,88,72],[52,152,112],[132,208,152],[218,242,196],[255,253,234]];
const ramp=(R,v)=>{const p=clamp(v)*(R.length-1),i=Math.min(R.length-2,p|0),f=p-i;return R[i].map((n,k)=>n+(R[i+1][k]-n)*f)};
const lut=(R,c)=>Array.from({length:256},(_,i)=>ramp(R,(i/255)**c)),MAP={d:lut(DARK,.78),l:lut(LIGHT,.74)},none=document.createElement('canvas');none.width=none.height=1;
const kept={};
/* s: place, id for the dice, cut = where the mist ends at the top and starts at the bottom (0 to 1) */
function scene(c,s,w,h){const li=light(),k=Math.min(1.6,devicePixelRatio||1),key=[s.p,s.id,li,Math.round(w),Math.round(h)].join();c.width=w*k;c.height=h*k;
  let from=kept[key];if(!from){from=document.createElement('canvas');from.width=w*k;from.height=h*k;const g=from.getContext('2d',{willReadFrequently:true});g.scale(k,k);
    Object.defineProperty(g,'canvas',{configurable:true,get:()=>none}); // the veil for white text is worked out from this: a black dot asks for none
    PLACES[s.p].paint(g,w,h,dice(s.id||s.p),false,'forest',!!s.folk);delete g.canvas;
    const im=g.getImageData(0,0,w*k|0,h*k|0),d=im.data,W=im.width,H=im.height,T=li?MAP.l:MAP.d,[a,b]=s.cut||[.3,.8],mist=li?[232,247,222]:[10,78,66];
    for(let y=0;y<H;y++){const v=y/H,al=ease(v/a)*ease((1-v)/(1-b)),hz=li?.8*(1-ease((v-.1)/.46)):.35*(1-ease((v-.2)/.4));
      for(let x=0,o=y*W*4;x<W;x++,o+=4){const r=d[o],q=d[o+1],z=d[o+2],t=T[(r*54+q*183+z*19)>>8],warm=clamp((Math.max(r-q,r-z,z-q)-14)/60),m=(li?.66:.5)*(1-warm*.85);
        for(let n=0;n<3;n++){const e=n?n>1?z:q:r,f=e+(t[n]-e)*m;d[o+n]=f+(mist[n]-f)*hz*(1-warm*.6)}d[o+3]*=al}}
    g.putImageData(im,0,0);kept[key]=from}
  c.getContext('2d').drawImage(from,0,0);c.classList.add('on')}

/* ---------- the path: one ribbon, thin in the mist and wide where it is near ---------- */
const PT=(P,t)=>{const n=P.length-1,i=Math.min(n-1,t*n|0),f=t*n-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(n,i+2)];return[0,1,2].map(k=>Math.max(k>1?1:-1e4,.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-e[k])*f*f+(3*b[k]-a[k]-3*c[k]+e[k])*f**3)))};
const ribbon=(P,wide=1)=>{const L=[],R=[],N=P.length*11;for(let i=0;i<=N;i++){const[x,y,w]=PT(P,i/N);L.push(`${(x-w*wide/2).toFixed(1)} ${y.toFixed(1)}`);R.unshift(`${(x+w*wide/2).toFixed(1)} ${y.toFixed(1)}`)}return`M${[...L,...R].join('L')}Z`};
/* P: points across the whole page. gaps: heights where the path goes behind the scene. lamps: a small light at every name */
const way=(P,W,h,gaps,lamps)=>{const st=[[0,1]];for(const[a,b]of gaps)st.push([a-34,1],[a,0],[b,0],[b+34,1]);
  return`<svg class="way" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" aria-hidden="true"><defs><linearGradient id="wym" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${h}">${st.map(([y,o])=>`<stop offset="${(y/h).toFixed(4)}" stop-color="#fff" stop-opacity="${o}"/>`).join('')}</linearGradient><radialGradient id="wyl"><stop offset=".4" stop-color="#ffe58a" stop-opacity=".6"/><stop offset=".65" stop-color="#ffd64f" stop-opacity=".2"/><stop offset="1" stop-color="#ffd64f" stop-opacity="0"/></radialGradient><mask id="wyk" maskUnits="userSpaceOnUse" x="-90" y="0" width="${W+180}" height="${h}"><path d="M-90 0H${W+90}V${h}H-90Z" fill="url(#wym)"/></mask></defs><g mask="url(#wyk)">${[5,4,3.1,2.3,1.6,1,.3].map((k,i)=>`<path class="w${i}" d="${ribbon(P,k)}"/>`).join('')}</g>${lamps.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="62" fill="url(#wyl)"/>`).join('')}</svg>`};

/* ---------- what stands nearest: leaves and grass, flat and sharp ---------- */
const branch=(id,n=9,len=190)=>{const r=dice(id);let s='',f='';for(let i=0;i<=n;i++){const t=i/n,x=len*t,y=-46*Math.sin(t*2.1)+t*t*34;s+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);if(!i)continue;
    for(const q of[-1,1]){const l=(46-30*Math.abs(t-.35))*(.8+r()*.4),a=(q*(52-18*t)+t*26-8+r()*14)*Math.PI/180,c=Math.cos(a),e=Math.sin(a),X=x+c*l,Y=y+e*l,b=l*.2;f+=`M${x.toFixed(1)} ${y.toFixed(1)}Q${(x+c*l*.45-e*b).toFixed(1)} ${(y+e*l*.45+c*b).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}Q${(x+c*l*.45+e*b).toFixed(1)} ${(y+e*l*.45-c*b).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`}}
  return`<svg class="near" viewBox="-6 -90 236 160" aria-hidden="true"><path d="${s}" class="st"/><path d="${f}"/></svg>`};

/* ---------- the places. Side: where the name stands. In and out: where the path enters and leaves, so that one leads into the next ---------- */
const AT={today:{p:'cypress',id:'c4',cut:[.32,.84]},gf:{p:'kites',id:'k2',cut:[.34,.8]},gb:{p:'scrolls',id:'s1',cut:[.42,.92],up:62},gs:{p:'harbour',id:'h3',cut:[.34,.82]},gx:{p:'well',id:'w1',cut:[.3,.82]},
  stage:{p:'fold',id:'f1',cut:[.12,.86]},tree:{p:'olives',id:'o1',cut:[.2,.8]},story:{p:'redsea',id:'r1',cut:[.3,.8]},bag:{p:'market',id:'m1',cut:[.3,.8]},chests:{p:'wheat',id:'x2',cut:[.34,.8]},profile:{p:'rooftops',id:'t1',cut:[.34,.8]}};
const ICON={gf:'<path d="M12 3.500l2.300 5.900 6.200.4-4.800 4 1.600 6.100L12 16.500l-5.300 3.400 1.600-6.100-4.800-4 6.200-.4Z"/>',gb:'<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13.500c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500Zm0 0V20"/>',gs:'<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',gx:'<path d="M4 5h11v8H9l-3.500 3v-3H4ZM18 9h2.500v8H19v3l-3.500-3H11"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.6-4.200 3.400-6 7.500-6s6.900 1.800 7.500 6"/>'};
/* what do you need today: a small view for each, in the same light */
const VIEW=['harbour','garden','cypress','vineyard','stars','olives','wheat','redsea','fold','kites','rooftops','tent','well'];
let job=0,seen=new ResizeObserver(()=>path());
function dress(){if(!on())return;const home=body.querySelector('#today'),jr=body.querySelector('.jgrid');if(!home&&!jr||body.querySelector('.scn'))return;seen.disconnect();
  const q=[],put=(el,k)=>{const c=document.createElement('canvas');c.className='scn';c.setAttribute('aria-hidden','true');if(AT[k].up)c.style.translate=`0 ${-AT[k].up}px`;el.append(c);q.push([c,AT[k]])},st=body.querySelector('.stage');
  if(home)put(home,'today');if(st)put(st,'stage');
  body.querySelectorAll('.pane,.jdoor').forEach((b,i)=>{b.classList.add(i%2===(home?1:0)?'rt':'lf');put(b,b.id||b.dataset.j);if(ICON[b.id])b.insertAdjacentHTML('afterbegin',`<svg class="i sgn" viewBox="0 0 24 24" aria-hidden="true">${ICON[b.id]}</svg>`);else if(b.dataset.j==='profile')b.insertAdjacentHTML('afterbegin',`<svg class="i sgn" viewBox="0 0 24 24" aria-hidden="true">${ICON.me}</svg>`);b.insertAdjacentHTML('beforeend',branch(b.id||b.dataset.j));seen.observe(b)});
  body.querySelectorAll('.topic').forEach((b,i)=>{const c=document.createElement('canvas');c.className='scn';b.append(c);q.push([c,{p:VIEW[i%VIEW.length],id:'v'+i,cut:[.3,.78]}])});
  for(const e of[body,home,st,body.querySelector('#hst'),body.querySelector('.jgrid')])if(e)seen.observe(e);
  const me=++job;(function go(){const n=q.shift();if(!n||me!==job||!n[0].isConnected)return;scene(n[0],n[1],n[0].clientWidth,n[0].clientHeight);setTimeout(go,0)})()}
/* measured from where the places really are, so it fits every phone and every length of verse */
function path(){const L=[...body.querySelectorAll('.pane,.jdoor')],top=body.querySelector('#today,.stage');if(!L.length||!on())return;
  const o=body.getBoundingClientRect(),W=o.width,k=W/390,y0=e=>e.getBoundingClientRect().top-o.top+body.scrollTop,P=[],G=[],Z=[],mid=e=>{const q=e.getBoundingClientRect();return[q.left+q.width/2-o.left,q.top+q.height/2-o.top+body.scrollTop]};
  if(top){const b=top.id==='today'?y0(top)+top.offsetHeight:y0(L[0]),go=body.querySelector('.go,#jgo'),q=go.getBoundingClientRect(),c=[top.id==='today'?q.right-o.left-28:q.left-o.left+30,q.top+q.height/2-o.top+body.scrollTop];Z.push(c);
    P.push([...c,5],...(top.id==='today'?[[262,-214,3],[196,-182,2],[182,-150,5],[186,-112,13],[166,-68,26],[128,-24,30]]:[[120,-236,3],[196,-206,3],[214,-172,8],[196,-128,22],[226,-78,36],[296,-24,30]]).map(([x,y,w])=>[x*k,b+y,w]));G.push([c[1]+34,b-(top.id==='today'?186:196)])}
  for(const e of L){const r=e.classList.contains('rt'),y=y0(e),x=v=>(r?390-v:v)*k,c=mid(e.querySelector('svg.i'));
    P.push([...c,5],[x(84),y+112,4],[x(168),y+170,3],[x(176),y+236,3],[x(196),y+266,11],[x(268),y+306,27],[x(330),y+346,22]);G.push([y+112,y+228]);Z.push(c)}
  const e=L.at(-1),r=e.classList.contains('rt'),h=y0(e)+e.offsetHeight;P.push([(r?50:340)*k,h+34,3]);
  body.querySelector('.way')?.remove();body.insertAdjacentHTML('beforeend',way(P,W,h+40,G,Z))}
new MutationObserver(dress).observe(body,{childList:true,subtree:true});
new MutationObserver(()=>{body.querySelectorAll('.scn,.way,.near,.sgn').forEach(e=>e.remove());dress()}).observe(root,{attributes:true,attributeFilter:['data-style','data-shade']});dress();

/* ---------- verses: you stand among the leaves and look out. They step aside for a long verse ---------- */
const frame=document.createElement('div'),feed=document.querySelector('#feed');frame.id='lookout';frame.setAttribute('aria-hidden','true');frame.innerHTML=branch('a',10)+branch('b',9)+branch('d',10);feed.after(frame);
let rest=0;const room=()=>{const h=feed.clientHeight,c=[...feed.querySelectorAll('.s')].find(e=>Math.abs(e.getBoundingClientRect().top)<h/2)?.querySelector('.in');frame.classList.toggle('off',!c||c.getBoundingClientRect().top<172)};
feed.addEventListener('scroll',()=>{clearTimeout(rest);rest=setTimeout(room,90)},{passive:true});new MutationObserver(()=>{clearTimeout(rest);rest=setTimeout(room,90)}).observe(feed,{childList:true});
