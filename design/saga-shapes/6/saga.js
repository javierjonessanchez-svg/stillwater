// Saga, "Magic hour": every page is one sky. "The heavens declare the glory of God" (Psalm 19:1).
// Paints each sky once with plain canvas calls, then leaves it alone: it scrolls with the page like any picture.
const root=document.documentElement,$=s=>document.querySelector(s),sheet=$('#sheet'),body=$('#body'),feed=$('#feed');
const on=()=>root.dataset.style==='saga',shade=()=>root.dataset.shade==='light'?'light':'dark',K=()=>Math.min(2,Math.max(1.5,devicePixelRatio||1));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('')},fade=(h,a)=>`rgba(${rgb(h)},${a})`;
const dice=s=>()=>(s=s*16807%2147483647)/2147483647,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

const T={ // the colour script: sky from high to low, the light, cloud tones [lit, body, deep], sea, land
 dark:{home:['#07474d','#0d5c61','#2a7376','#a86a78','#f0716c','#ff9f6e'],low:['#8e3353','#983655','#a83c58','#f0705f','#ffdc92'],sun:'#ffe6b5',glow:'#ff8d6e',cloud:[['#ffc3a0','#dd6573','#a63d5c'],['#ffa48f','#b94a64','#8e3353'],['#f98584','#9f3b5a','#7b2a4b'],['#e56c78','#8a3050','#6a2243'],['#c9566c','#752746','#5b1c3a'],['#b04862','#642040','#4d1733']],sea:['#f0806a','#0d5c61','#063c42'],land:'#7b2a4b'},
 light:{home:['#4fc3c6','#7fd6d0','#bfeadb','#fff0cf','#ffd3a6','#ffb08e'],low:['#ffd9c9','#ffe3c2','#ffd09c','#ffb27c','#ffe7ae'],sun:'#fff4d0',glow:'#ff8f5a',cloud:[['#ffffff','#ffe4da','#ffddcf'],['#ffffff','#ffdacd','#ffd3c3'],['#fffdf8','#ffd1c1','#ffc9b7'],['#fffaf2','#ffc8b6','#ffbfab'],['#fff6ea','#ffc3ae','#ffbca4'],['#fff3e2','#ffc6a8','#ffc7a2']],sea:['#ffd7a4','#7fd6d0','#58c6c6'],land:'#f08f8c'}};
const V={dark:[['#07474d','#0d5c61','#2c7577','#b56a76','#ff8067','#ffd086'],['#0a4f50','#12686a','#3b7d78','#c2706f','#ff9560','#ffe09a'],['#063c44','#0a5158','#1f6a70','#9c5f78','#f7697a','#ffb37e']],
 light:[['#4fc3c6','#7fd6d0','#bfeadb','#fff0cf','#ffcb9c','#ffa983'],['#5cc9bd','#8edbc6','#cdeed0','#fff2c4','#ffd58e','#ffb872'],['#5fc6d0','#94dad9','#cfeee4','#ffe9d6','#ffc0ae','#ff9c98']]};
const sky=(g,W,y0,y1,cols,at)=>{const q=g.createLinearGradient(0,y0,0,y1);cols.forEach((c,i)=>q.addColorStop(at?at[i]:i/(cols.length-1),c));g.fillStyle=q;g.fillRect(0,y0,W,y1-y0)};
const glow=(g,x,y,r,c,a,sq=1)=>{g.save();g.translate(x,y);g.scale(1,sq);const q=g.createRadialGradient(0,0,0,0,0,r);[[0,a],[.18,a*.62],[.42,a*.26],[.7,a*.07],[1,0]].forEach(([s,v])=>q.addColorStop(s,fade(c,v)));g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore()};
/* high thin cloud: long strokes that swell and fade */
function wisps(g,W,y0,y1,n,c,a,seed){const R=dice(seed);for(let i=0;i<n;i++){const x=W*(R()*1.3-.15),y=y0+(y1-y0)*R(),w=W*(.25+R()*.7),h=1+R()*5;g.save();g.translate(x,y);g.rotate(-.05-R()*.06);g.scale(1,h/w);const q=g.createRadialGradient(0,0,0,0,0,w/2);q.addColorStop(0,fade(c,a*(.4+R()*.6)));q.addColorStop(1,fade(c,0));g.fillStyle=q;g.fillRect(-w/2,-w/2,w,w);g.restore()}}
/* a bank of cloud: heaps made of puffs. Every puff is lit on the side that faces the light, and only there has a clean edge */
function bank(g,W,o){const{y,amp,bottom,tone:[lit,mid,deep],sun,seed,lean=0,reach=W*1.5,size=1}=o,R=dice(seed),s=W/390,heaps=[];
 for(let i=0;i<9;i++){const c=(i+R())/9,t=lean?cl(lean>0?c:1-c)**Math.abs(lean):1;heaps.push([c*W,W*(.035+R()*.11),amp*(.12+.88*R()**1.5)*(.1+t)])}
 const env=x=>heaps.reduce((m,[c,w,h])=>{const d=Math.abs(x-c)/w;return Math.max(m,h*Math.exp(-(d**2.6)*.8))},amp*.05)+amp*.05*(1+Math.sin(x/W*19+seed));
 const puffs=[];g.fillStyle=mid;g.beginPath();g.moveTo(-20,bottom);for(let x=-20;x<=W+20;x+=3)g.lineTo(x,y-env(x)+7*s);g.lineTo(W+20,bottom);g.fill();
 for(let x=-14;x<W+14;x+=5*s){const r=(3.5+R()**2*17)*s*size*cl(.5+env(x)/90,.55,1.3);puffs.push([x+R()*8,y-env(x)+r*.72,r,1])}
 g.beginPath();for(const[x,Y,r]of puffs){g.moveTo(x+r,Y);g.arc(x,Y,r,0,7)}g.fill();
 for(let i=0;i<W*1.5/s;i++){const x=R()*(W+20)-10,e=env(x),u=R()**.75,r=(4+R()**2.2*30*(.5+u*.6))*s*size*cl(.5+e/80,.45,1.2);puffs.push([x,y-e*(1-u)+r*.8,r,1-u*.72])}
 puffs.sort((a,b)=>a[1]-b[1]);
 for(const[x,Y,r,k]of puffs){const dx=sun.x-x,dy=sun.y-Y,d=Math.hypot(dx,dy)||1,l=cl(1-d/reach)**1.1*k,c=mix(k<.5?deep:mid,lit,cl(l*1.05+.05)),X=x+dx/d*r*.55,Z=Y+dy/d*r*.55-r*.18,q=g.createRadialGradient(X,Z,0,X,Z,r*1.42);
  q.addColorStop(0,fade(c,.85));q.addColorStop(.4,fade(c,.62));q.addColorStop(.75,fade(c,.18));q.addColorStop(1,fade(c,0));g.fillStyle=q;g.beginPath();g.arc(x,Y,r,0,7);g.fill()}
 const f=g.createLinearGradient(0,y-amp*.3,0,y+30*s);f.addColorStop(0,fade(deep,0));f.addColorStop(.6,fade(deep,.7));f.addColorStop(1,deep);g.fillStyle=f;g.fillRect(0,y-amp*.3,W,bottom-y+amp*.3)}
function land(g,W,y,h,c,seed){const R=dice(seed),p=[R()*9,R()*9,R()*9];g.fillStyle=c;g.beginPath();g.moveTo(0,y+1);for(let x=0;x<=W+2;x+=2){const u=x/W;g.lineTo(x,y-Math.max(0,.45+.4*Math.sin(u*4+p[0])+.16*Math.sin(u*11+p[1])+.05*Math.sin(u*37+p[2]))*h)}g.lineTo(W,y+1);g.fill()}
function sea(g,W,y,b,[a,m,d],x,light,seed){const R=dice(seed),q=g.createLinearGradient(0,y,0,b);q.addColorStop(0,a);q.addColorStop(.07,mix(a,m,.35));q.addColorStop(.3,m);q.addColorStop(1,d);g.fillStyle=q;g.fillRect(0,y,W,b-y);
 for(let i=0;i<110;i++){const u=R()**1.8*.34,w=(6+u*80)*(.4+R())*W/390,X=x+(R()+R()-1)*W*(.07+u*.5);g.fillStyle=fade(light,(.8-u*2.2)*(.3+R()*.7));g.beginPath();g.ellipse(X,y+2+u*(b-y)*.72,w/2,.5+u*1.1,0,0,7);g.fill()}}
let grainy;function grain(g,W,H){if(!grainy){grainy=document.createElement('canvas');grainy.width=grainy.height=128;const c=grainy.getContext('2d'),d=c.createImageData(128,128),R=dice(77);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=R()*255;d.data[i+3]=9}c.putImageData(d,0,0)}g.fillStyle=g.createPattern(grainy,'repeat');g.fillRect(0,0,W,H)}
const canvas=(W,H)=>{const c=document.createElement('canvas'),k=Math.min(K(),4000/H);c.width=W*k;c.height=H*k;c.className='sky';c.setAttribute('aria-hidden','true');c.style.cssText=`width:${W}px;height:${H}px`;const g=c.getContext('2d');g.scale(k,k);return[c,g]};
const topOf=e=>e.getBoundingClientRect().top-body.getBoundingClientRect().top+body.scrollTop;
const place=c=>{body.querySelector('.sky')?.remove();body.append(c)};

/* icon and picture lead: one mark for each door and need */
const I={gf:'<path d="M12 3.5l2.3 5.9 6.2.4-4.800 4 1.600 6.100L12 16.500l-5.300 3.400 1.600-6.100-4.800-4 6.200-.4Z"/>',gb:'<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13.500c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500Zm0 0V20"/>',gs:'<path d="M4 15v-2.500a8 8 0 0 1 16 0V15M4 14.500h3.200v5.500H6a2 2 0 0 1-2-2Zm16 0h-3.200v5.500H18a2 2 0 0 0 2-2Z"/>',gx:'<path d="M4 5h16v11.500h-8.500L7 20.500v-4H4Z"/>',
 Peace:'<path d="M5 20C5 10 10 4 20 4c0 10-5 14-13 13M5 20 14 10"/>',Hope:'<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 5v3.500M4.500 9l2 2M19.500 9l-2 2"/>',Strength:'<path d="M2.500 19 9.500 6l4 7.500L16 10l5.500 9Z"/>',Love:'<path d="M12 20S3.500 15.200 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15.200 12 20 12 20Z"/>',Forgiveness:'<path d="M5 12a7.500 7.500 0 1 0 2.500-5.500L5 9M5 4.500V9h4.500"/>',Wisdom:'<path d="M3 13h13c2 0 3.500-1 4.500-3-.5 6-3.500 9-8.500 9S4 17 3 13Zm16-4.500c-1.500-1.500-.500-3 .500-4.500 1 1.500 1.500 3-.5 4.500Z"/>',Prayer:'<path d="M12 21c-4 0-6.500-2.500-6.500-6C5.500 10 11 8 12 3c3 3.500 6.500 7 6.500 12 0 3.500-2.500 6-6.500 6Z"/>',Grief:'<path d="M12 3.500c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/>',Gratitude:'<path d="M12 21V9M12 9c-3 0-4-2-4-5 3 0 4 2 4 5Zm0 0c3 0 4-2 4-5-3 0-4 2-4 5Zm0 6c-3 0-5-1.500-5-4.500 3 0 5 1.500 5 4.500Zm0 0c3 0 5-1.500 5-4.500-3 0-5 1.500-5 4.500Z"/>','Words of Jesus':'<path d="M5 5.500A2.500 2.500 0 0 1 7.500 3H19v18H7.500A2.500 2.500 0 0 1 5 18.500Zm0 13A2.500 2.500 0 0 1 7.500 16H19"/>'};
const marks=()=>body.querySelectorAll('.pane,.topic').forEach(e=>{const d=I[e.id||e.dataset.th];if(d&&!e.querySelector('.mk'))e.insertAdjacentHTML('beforeend',`<svg class="i mk" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`)});

/* Home: from high sky, down through the banks of cloud (one for each door), to the horizon */
function home(){const go=$('#today .go'),doors=[...body.querySelectorAll('.pane')],h3=body.querySelector('h3');if(!go||!doors.length)return;marks();
 const tv=$('#today .tv'),n=tv.textContent.length;tv.style.setProperty('--tv',(n>260?1.4:n>190?1.6:n>120?1.85:2.1)+'rem');
 const t=T[shade()],W=body.clientWidth,H=body.scrollHeight,r=go.getBoundingClientRect(),b=body.getBoundingClientRect(),sun={x:r.left-b.left+r.width/2,y:topOf(go)+r.height/2},[c,g]=canvas(W,H),first=topOf(doors[0]),end=topOf(h3||doors.at(-1)),hor=topOf(body.querySelector('.topics'))+104;
 sky(g,W,0,first+30,t.home,[0,.3,.52,.7,.86,1]);glow(g,sun.x,sun.y,W*.85,t.glow,.7);glow(g,sun.x,sun.y,W*.4,t.sun,.85);
 wisps(g,W,sun.y-20,first-50,7,t.cloud[0][0],.35,41);
 sky(g,W,end-60,hor,t.low,[0,.4,.68,.88,1]);glow(g,sun.x*.9,hor,W*.7,t.glow,.7,.2);glow(g,sun.x*.9,hor,W*.35,t.sun,.9,.2);wisps(g,W,hor-60,hor-8,8,t.sun,.4,9);
 land(g,W,hor,W*.05,t.land,5);sea(g,W,hor,H,t.sea,sun.x*.9,t.sun,3);
 // the underside of the last bank
 doors.forEach((d,i)=>{const y=topOf(d),nx=doors[i+1]?topOf(doors[i+1])+20:end-8;bank(g,W,{y:y+4,amp:i?74:108,bottom:nx,tone:t.cloud[i],sun,seed:[311,877,1543,5309,97][i%5],lean:i?[1.5,2.4,1.2,2][i%4]:.35,reach:W*(i?2.4:1.15),size:1.2})});
 const u=g.createLinearGradient(0,end-9,0,end+70);u.addColorStop(0,t.cloud[doors.length-1][2]);u.addColorStop(1,fade(t.cloud[doors.length-1][2],0));g.fillStyle=u;g.fillRect(0,end-9,W,80);
 grain(g,W,H);place(c)}

/* Journey: the sun runs its course (Psalm 19:5-6). It stands on the arc as far along as you are in this level */
function journey(){const pg=$('#hpg'),go=$('#jgo'),x=body.querySelector('.lvl .xb i');if(!pg||!go||!x)return;
 const p=cl(+(x.style.transform.match(/[\d.]+/)||[0])[0]),t=T[shade()],W=body.clientWidth,rad=go.offsetWidth/2,hor=topOf(body.querySelector('.lvl'))-10,a=22+rad,e=W-22-rad,rise=Math.min(210,W*.5),at=q=>[a+(e-a)*q,hor-rad*.55-rise*Math.sin(Math.PI*(.13+.74*q))+0],[sx,sy]=at(p);
 go.style.setProperty('--x',sx-rad+'px');go.style.setProperty('--y',sy-rad+'px');
 const ch=$('.cst'),[ex,ey]=at(1.02);if(ch){if(!ch.querySelector('.mk'))ch.insertAdjacentHTML('beforeend','<svg class="i mk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11V9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2Zm0 2.200h6.200v2.300h3.600v-2.300H20V19H4Z"/></svg>');ch.style.left=ex-6+'px';ch.style.top=ey+4+'px'}
 const H=body.scrollHeight,sun={x:sx,y:sy},[c,g]=canvas(W,H);
 sky(g,W,0,hor,V[shade()][0],[0,.24,.45,.68,.88,1]);glow(g,sx,sy,W*.75,t.glow,.65);glow(g,sx,sy,W*.42,t.sun,.8);wisps(g,W,60,hor-40,10,t.cloud[0][0],.3,23);
 // the course: done bright, to come faint, both swelling and fading
 const arc=(q0,q1,c,w)=>{g.fillStyle=c;const up=[],dn=[];for(let i=0;i<=60;i++){const q=q0+(q1-q0)*i/60,[X,Y]=at(q),v=w*Math.sin(Math.PI*cl((q+.12)/1.24));up.push([X,Y-v]);dn.unshift([X,Y+v])}g.beginPath();[...up,...dn].forEach(([X,Y],i)=>i?g.lineTo(X,Y):g.moveTo(X,Y));g.fill()};
 const ink=shade()==='dark'?'#fff1dc':'#7d1f45';arc(-.1,1.1,fade(ink,.4),.8);arc(-.1,p,fade(ink,.95),1.7);
 bank(g,W,{y:hor+2,amp:62,bottom:H,tone:t.cloud[0],sun,seed:6151,reach:W*1.3,size:1.05});
 const rows=[body.querySelector('.jgrid'),body.querySelector('.jpro'),pg.querySelector('h3')].filter(Boolean);
 rows.forEach((d,i)=>bank(g,W,{y:topOf(d)+2,amp:52,bottom:H,tone:t.cloud[i+1],sun:{x:W*1.1,y:sy},seed:[733,4021,1187,2711][i],lean:[1.1,2,1.4][i],reach:W*2.6}));
 grain(g,W,H);place(c)}

/* a sky for the verses: three hours, taken in turn */
let made='';async function skies(){const W=innerWidth,H=innerHeight,sh=shade(),key=[W,H,sh].join();if(!on()||key===made)return;made=key;const t=T[sh];
 for(let i=0;i<3;i++){const[c,g]=canvas(W,H),hor=H*.64,sun={x:W*[.74,.27,.7][i],y:hor-W*[.17,.2,.13][i]},cols=V[sh][i];
  sky(g,W,0,hor,cols,[0,.26,.5,.74,.92,1]);glow(g,sun.x,sun.y,W*1.05,t.glow,.75,.8);glow(g,sun.x,sun.y,W*.36,t.sun,.95);wisps(g,W,hor*.5,hor*.96,12,t.cloud[0][0],.4,[51,87,19][i]);
  g.fillStyle=t.sun;g.beginPath();g.arc(sun.x,sun.y,W*.062,0,7);g.fill();
  bank(g,W,{y:hor+6,amp:W*[.46,.42,.5][i],bottom:hor+8,tone:t.cloud[0],sun,seed:[5417,1913,8111][i],reach:W*.95,size:1.1,lean:[-1.5,1.4,-1.8][i]});
  land(g,W,hor+1,W*.045,t.land,[5,31,12][i]);sea(g,W,hor,H,t.sea,sun.x,t.sun,[3,8,14][i]);grain(g,W,H);
  const blob=await new Promise(r=>c.toBlob(r,'image/webp',.92)),old=skies['u'+i];root.style.setProperty('--sky'+i,`url(${skies['u'+i]=URL.createObjectURL(blob)})`);if(old)URL.revokeObjectURL(old)}}

let wait,was='';function paint(){clearTimeout(wait);wait=setTimeout(()=>{const k=!sheet.hidden&&on()?(body.querySelector('#hpg')?'journey':sheet.dataset.kind==='home'?'home':''):'';sheet.classList.toggle('air',!!k);if(!k){body.querySelector('.sky')?.remove();was='';return}const key=[k,shade(),body.clientWidth,!!body.querySelector('.sky'),body.querySelectorAll('.pane').length].join();if(key===was)return;k==='home'?home():journey();was=[k,shade(),body.clientWidth,true,body.querySelectorAll('.pane').length].join()},0)}
new MutationObserver(m=>{if(m.every(x=>[...x.addedNodes,...x.removedNodes].every(n=>n.className==='sky'||n.classList?.contains('mk'))))return;paint()}).observe(body,{childList:true,subtree:true});
new MutationObserver(()=>{skies();paint()}).observe(root,{attributes:true,attributeFilter:['data-style','data-shade']});
new MutationObserver(paint).observe(sheet,{attributes:true,attributeFilter:['data-kind','data-tab','hidden']});
body.addEventListener('scroll',()=>sheet.classList.toggle('far',body.scrollTop>12),{passive:true});
addEventListener('resize',()=>{skies();paint()});document.fonts?.ready.then(()=>{was='';paint()});skies();paint();
