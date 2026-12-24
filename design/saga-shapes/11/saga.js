/* Saga, "The film". Only rearranges and paints; every button and word is the app's own. Psalm 46:10 */
import {paintScene} from './scene.js';
import {PLACES,pick} from './places.js';
const root=document.documentElement,$=s=>document.querySelector(s),on=()=>root.dataset.style==='saga',mk=(t,c)=>{const e=document.createElement(t);e.className=c;e.setAttribute('aria-hidden','true');return e};

/* One planned grade for each kind of light: [shadows (screen), highlights (multiply)] */
const GRADE={dawn:['#0a1a3a','#ffd2b4'],gold:['#2c0a30','#ffcf94'],mist:['#003a3a','#f2ffea'],night:['#003c3a','#c2ffe0'],sea:['#00393f','#fff0d4'],rose:['#3a0626','#ffbfae'],storm:['#003a40','#c8f8ee'],forest:['#00331d','#fff6b4'],desert:['#3a0a14','#ffc08a']};
const NEAR={'#1c1a33':'dawn','#241a20':'gold','#142c33':'mist','#050817':'night','#08202f':'sea','#1d1229':'rose','#0f151a':'storm','#0b1f1b':'forest','#2f1a24':'desert'};

const DARK={dawn:'#241040',gold:'#40130f',mist:'#003338',night:'#00302f',sea:'#00323c',rose:'#460a35',storm:'#002d38',forest:'#003021',desert:'#4a1018'};
const FX={dawn:'saturate(1.35)',gold:'hue-rotate(-13deg) saturate(1.5)',mist:'hue-rotate(-8deg) saturate(1.7)',night:'hue-rotate(-20deg) saturate(1.25)',sea:'saturate(1.3)',rose:'saturate(1.45)',storm:'hue-rotate(-14deg) saturate(2.4)',forest:'saturate(1.45)',desert:'hue-rotate(-10deg) saturate(1.45)'};
let noise;function grain(){if(noise)return noise;noise=document.createElement('canvas');noise.width=noise.height=192;const g=noise.getContext('2d'),d=g.createImageData(192,192);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()+Math.random()-1)*92;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);return noise}

/* A shot: paint the tall scene once, large, off screen, then keep only the part the camera sees.
   x,y,w are the crop in a 390 by 600 scene. light = where the strong light falls (0 to 1). shade = side kept dark for a title */
const off=document.createElement('canvas');
function shot(c,{id,mood,place,x=0,y=250,w=390,light=[.7,.4],shade=''}){
  const W=c.clientWidth,H=c.clientHeight;if(!W||!H)return;const px=Math.min(2.5,devicePixelRatio||1)*(devicePixelRatio>1?1:1.5),k=Math.max(2.3,Math.min(4,W*px/w)),h=w*H/W;
  paintScene(off,390,600,id,mood,false,k,place);
  c.width=W*px;c.height=H*px;const g=c.getContext('2d'),cw=c.width,ch=c.height,[lo,hi]=GRADE[mood],fill=(op,a,s)=>{g.globalCompositeOperation=op;g.globalAlpha=a;g.fillStyle=s;g.fillRect(0,0,cw,ch)};
  g.drawImage(off,x*k,y*k,w*k,h*k,0,0,cw,ch);off.width=off.height=0;
  fill('color-dodge',1,'#505050');g.globalCompositeOperation='overlay';g.globalAlpha=.5;g.drawImage(c,0,0);
  fill('saturation',.3,'#f00');fill('multiply',1,hi);fill('screen',1,lo);
  let q=g.createRadialGradient(light[0]*cw,light[1]*ch,0,light[0]*cw,light[1]*ch,cw*.62);q.addColorStop(0,hi);q.addColorStop(1,'transparent');fill('soft-light',.75,q);
  if(shade){const foot=shade==='foot'||shade==='base',s=shade==='left'?[-cw*.15,0,cw*.62,0]:shade==='head'?[0,-ch*.1,0,ch*.62]:[0,ch*1.15,0,ch*.2];q=shade==='foot'?g.createRadialGradient(0,ch*1.1,0,0,ch*1.1,cw*.86):g.createLinearGradient(...s);for(const[a,o]of[['0','ff'],['.4','c4'],['1','00']])q.addColorStop(+a,DARK[mood]+o);fill('multiply',1,q);fill('source-over',foot?.66:.4,q)}
  fill('overlay',.2,g.createPattern(grain(),'repeat'));g.globalAlpha=1;c.classList.add('on')}

/* ---- a verse: the frame takes the largest film proportion that leaves the words their room ---- */
const RATIO=[.86,1,1.1,1.19,1.33,1.5,1.66,1.85,2.2,2.39];
function frame(el){
  const W=el.clientWidth,H=el.clientHeight,inn=el.querySelector('.in'),top=$('#top');if(!W||!inn||!top)return;
  let f=el.querySelector('.filmf');if(!f){f=mk('i','filmf');el.append(f);const m=NEAR[el.style.getPropertyValue('--near').trim()]||'sea';el.style.setProperty('--lo',GRADE[m][0]);el.style.setProperty('--fx',`brightness(1.34) contrast(1.08) ${FX[m]}`);f.style.setProperty('--hi',GRADE[m][1]);f.style.setProperty('--grain',`url(${grain().toDataURL()})`)}
  const a=top.offsetHeight,room=H-a-parseFloat(getComputedStyle(el).paddingBottom)-inn.offsetHeight*(+getComputedStyle(inn).zoom||1)-30,r=RATIO.find(r=>W/r<=room)||2.39,h=Math.round(Math.min(W/r,H*.6)),y=Math.round(Math.min(H*.93-h,H*.69-h*.5));
  if(el._f===h+'|'+y)return;el._f=h+'|'+y;const s=el.style;s.setProperty('--fh',h+'px');s.setProperty('--fa',a+'px');s.setProperty('--cy',y+'px');s.setProperty('--cb',H-y-h+'px')}
const frames=()=>{if(on())document.querySelectorAll('#feed>.s').forEach(frame)};

/* ---- a sequence of shots: each button is a picture, cut straight against the next. [crop, distance, light] ---- */
const HOME={gf:{mood:'rose',place:'kites',x:0,y:235,light:[.75,.3],shade:'foot'},gb:{mood:'storm',place:'window',x:92,y:318,w:215,light:[.5,.35],shade:'left'},gs:{mood:'forest',place:'olives',x:40,y:215,w:350,light:[.1,.4],shade:'foot'},gx:{mood:'dawn',place:'well',x:0,y:215,light:[.6,.2],shade:'base'}};
const DOOR={tree:{mood:'forest',place:'vineyard',x:20,y:330,w:250,light:[.5,.1],shade:'base'},story:{mood:'dawn',place:'harbour',x:170,y:215,w:220,light:[.2,.3],shade:'foot'},bag:{mood:'desert',place:'market',x:150,y:270,w:240,light:[.3,.2],shade:'foot'},chests:{mood:'sea',place:'deep',x:0,y:360,w:240,light:[.6,.1],shade:'foot'},profile:{mood:'dawn',place:'clouds',x:0,y:300,light:[.33,.3],shade:'foot'}};
const TOPIC={Peace:['mist','harbour',0,240],Hope:['dawn','rooftops',0,250],Strength:['sea','redsea',60,240,270],Love:['rose','garden',0,300],Forgiveness:['mist','clouds',0,290],Wisdom:['night','window',90,330,220],Prayer:['night','olives',30,220],Grief:['storm','deep',0,170],Gratitude:['forest','wheat',0,300],'Words of Jesus':['sea','well',60,260,260]};
const add=(host,o,id)=>{const c=mk('canvas','shot');host.append(c);return()=>shot(c,{id,...o})};
function home(body){
  const t=body.querySelector('#today');if(!t||t.dataset.film)return;t.dataset.film=1;
  const pic=mk('span','lead1');pic.removeAttribute('aria-hidden');const x=document.body.classList.contains('xmas'),mood=x?'night':['dawn','sea','rose','forest','mist','desert'][new Date().getDate()%6],id='day'+new Date().toDateString();
  const jobs=[add(pic,{mood,place:x?'fold':pick(id,mood)||'cypress',y:x?190:170,light:x?[.75,.55]:[.6,.6],shade:'head'},id)];
  pic.append(t.querySelector('.lab'));t.prepend(t.querySelector(':scope>canvas'),pic); // the app looks for its own canvas first
  const tb=t.querySelector('.tb');t.append(tb.querySelector('.go'));
  body.querySelectorAll('.pane').forEach(p=>HOME[p.id]&&jobs.push(add(p.querySelector('.pic'),HOME[p.id],'pic'+p.id)));
  body.querySelectorAll('.topic').forEach(b=>{const v=TOPIC[b.dataset.th];if(v)jobs.push(add(b,{mood:v[0],place:v[1],x:v[2],y:v[3],w:v[4]||390,light:[.7,.2],shade:'base'},'t'+b.dataset.th))});
  run(jobs,t)}
function run(jobs,el){const go=()=>{if(!el.isConnected||!jobs.length)return;jobs.shift()();setTimeout(go,16)};requestAnimationFrame(go)}

/* ---- Journey: a chapter card. The path through the sea, Exodus 14 ---- */
function journey(body){
  const st=body.querySelector('#stg'),l=body.querySelector('.lvl');if(!st||!l||l.dataset.film)return;l.dataset.film=1;
  const b=l.querySelector('b'),m=b.textContent.match(/^(\D+)(\d+)$/);if(m){const n=document.createElement('i');n.textContent=m[2];n.dataset.len=m[2].length;b.textContent=m[1];b.append(n)}
  const card=document.createElement('div');card.className='chap';st.before(card);card.append(st,l);
  const jobs=[add(st,{mood:'sea',place:'redsea',x:24,y:150,w:342,light:[.5,.5],shade:'left'},'chapter')];
  body.querySelectorAll('.jdoor').forEach(d=>DOOR[d.dataset.j]&&jobs.push(add(d,DOOR[d.dataset.j],'door'+d.dataset.j)));run(jobs,l)}

function look(){if(!on())return;const b=$('#body');if(!b)return;home(b);journey(b)}
let t;const soon=()=>{cancelAnimationFrame(t);t=requestAnimationFrame(frames)};
new MutationObserver(look).observe($('#body'),{childList:true,subtree:true});
const ro=new ResizeObserver(soon),seen=new WeakSet();
new MutationObserver(()=>{document.querySelectorAll('#feed>.s .in').forEach(e=>{if(!seen.has(e)){seen.add(e);ro.observe(e)}});soon()}).observe($('#feed'),{childList:true});
new MutationObserver(()=>{look();soon()}).observe(root,{attributes:true,attributeFilter:['data-style']});
addEventListener('resize',()=>setTimeout(soon,60));document.fonts?.ready.then(soon);look();soon();
