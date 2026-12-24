// Saga as a printed manga page: lays Home and Journey out in slanted panels and inks the scenes (saga/ink.js). Does nothing in Cozy.
import {paintScene,setMoving} from './scene.js';
import {PLACES} from './places.js';
import {ink} from './saga/ink.js';
const root=document.documentElement,on=()=>root.dataset.style==='saga',night=()=>root.dataset.shade==='dark',$=s=>document.querySelector(s),K=2;
const INK=[14,12,15],PAPER=[250,250,247],RED=[207,36,23],cache=new Map();
const el=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const seed=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483646;return h};
/* o: W,H the plate; pts the panel's corners, clockwise from top left; place, mood, id the scene; up: how far things may rise out of the panel;
   src: a scene already painted; red: printed in the spot colour; line: frame width; bleed: no frame at the page's edge */
function plate(o){const{W,H,pts,up=0,line=2.5}=o,n=o.night??night(),key=JSON.stringify([W,H,pts,o.place,o.mood,o.id,n,up,o.red,o.zoom,o.pic,o.fill]);if(cache.has(key))return cache.get(key);
  const sw=Math.max(260,Math.round(W*(o.zoom||1))),sh=Math.round(sw*1.55),c=el(1,1);
  if(o.src){c.width=sw*K;c.height=Math.round(sw*K*o.src.height/o.src.width);c.getContext('2d').drawImage(o.src,0,0,c.width,c.height)}
  else{setMoving(false);try{paintScene(c,sw,sh,o.id||'p',o.mood||PLACES[o.place]?.moods[0]||'mist',true,K,o.place)}finally{setMoving(true)}}
  const r=ink(c,K,{night:n}),ys=pts.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),top=Math.max(pts[0][1],pts[1][1]);
  // the scene is set so what stands highest rises over the panel's top edge, and its foot still fills the panel
  const end=r.h*.94/K,open=r.open>.25;let y=open?top-up*.75-r.top/K:y1-end;y=Math.max(y,y1-end);y=Math.min(y,y0);const x=o.x??(W-r.w/K)/2;
  const lay=solid=>{const t=el(r.w,r.h),g=t.getContext('2d'),im=g.createImageData(r.w,r.h),d=im.data,a=o.red?RED:INK;for(let i=0,j=0;i<r.v.length;i++,j+=4){const q=r.v[i]/255;d[j]=a[0]+(PAPER[0]-a[0])*q;d[j+1]=a[1]+(PAPER[1]-a[1])*q;d[j+2]=a[2]+(PAPER[2]-a[2])*q;d[j+3]=solid&&!r.solid[i]?0:255}g.putImageData(im,0,0);return t};
  const out=el(W*K,H*K),g=out.getContext('2d'),path=p=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath()};g.scale(K,K);
  g.save();path(pts);g.clip();if(o.fill){g.fillStyle=`rgb(${o.fill})`;g.fillRect(0,0,W,H)}if(o.pic){path(o.pic);g.clip()}g.drawImage(lay(0),x,y,r.w/K,r.h/K);if(o.over)o.over(g);g.restore();
  g.strokeStyle=o.red?`rgb(${RED})`:n?`rgb(${PAPER})`:`rgb(${INK})`;g.lineWidth=line;g.lineJoin='miter';if(o.pic){g.save();path(pts);g.clip();path(o.pic);g.stroke();g.restore()}path(pts);g.stroke();
  if(up&&open){const[a,b]=pts;g.save();path([[a[0],Math.max(0,a[1]-up)],[b[0],Math.max(0,b[1]-up)],[b[0],b[1]+line],[a[0],a[1]+line]]);g.clip();g.drawImage(lay(1),x,y,r.w/K,r.h/K);g.restore()}
  if(cache.size>30)cache.delete(cache.keys().next().value);cache.set(key,out);return out}
const jobs=[];let busy=0;const next=()=>{const j=jobs.shift();if(!j){busy=0;return}try{if(j[0].isConnected)j[1]()}catch(e){delete j[0].dataset.ink;if(e)console.error(e)}setTimeout(next,8)};
/* puts a plate behind a button's words */
function set(box,make){const k=root.dataset.shade+box.clientWidth+'x'+box.clientHeight;if(box.dataset.ink===k||!box.clientWidth)return;box.dataset.ink=k;
  jobs.push([box,()=>{if(!box.clientWidth||!box.clientHeight)throw 0;const o=make(box.clientWidth,box.clientHeight);const s=o instanceof HTMLCanvasElement?o:plate(o);let c=box.querySelector(':scope>.plate');if(!c){c=document.createElement('canvas');c.className='plate';c.setAttribute('aria-hidden','true');box.prepend(c)}c.width=s.width;c.height=s.height;c.style.width=s.width/K+'px';c.style.height=s.height/K+'px';c.getContext('2d').drawImage(s,0,0)}]);if(!busy){busy=1;setTimeout(next,0)}}
/* one flat field of the spot colour */
function flat(W,H,pts){const c=el(W*K,H*K),g=c.getContext('2d');g.scale(K,K);g.fillStyle=`rgb(${RED})`;g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.fill();return c}
/* the one burst of focus lines: they point at the thing that is ready to grow */
function focus(W,H,pts,cx,cy){const c=el(W*K,H*K),g=c.getContext('2d'),n=night();g.scale(K,K);const p=()=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath()};g.save();p();g.clip();g.fillStyle=n?`rgb(${INK})`:`rgb(${PAPER})`;g.fillRect(0,0,W,H);g.fillStyle=n?`rgb(${PAPER})`:`rgb(${INK})`;let s=41;const R=()=>(s=s*16807%2147483647)/2147483647;
  for(let a=0;a<6.283;a+=.012+R()*.06){const w=.003+R()*.017,r=46+R()*34,f=W*1.5;g.beginPath();g.moveTo(cx+Math.cos(a)*r*1.05,cy+Math.sin(a)*r*.9);g.lineTo(cx+Math.cos(a-w)*f,cy+Math.sin(a-w)*f);g.lineTo(cx+Math.cos(a+w)*f,cy+Math.sin(a+w)*f);g.fill()}g.restore();g.strokeStyle=n?`rgb(${PAPER})`:`rgb(${INK})`;g.lineWidth=2.5;p();g.stroke();return c}
const wrap=(cls,...a)=>{if(a.some(e=>!e)||a[0].parentElement.classList.contains(cls))return;const d=document.createElement('div');d.className=cls;a[0].before(d);d.append(...a)};
const n0=()=>night()?INK:PAPER,B=2; // room for the frame
function home(b){const day=new Date().toDateString();wrap('rowa',$('#gf'),$('#gb'));
  const t=$('#today');if(t){let r=t.querySelector('.art');if(!r){r=document.createElement('i');r.className='art';r.setAttribute('aria-hidden','true');t.prepend(r)}set(r,(W,H)=>({W,H,pts:[[-9,112],[W+9,74],[W+9,H-44],[-9,H-4]],up:84,id:day,place:document.body.classList.contains('xmas')?'rooftops':['rooftops','olives','well','harbour','cypress'][seed(day)%5],line:3.5}))}
  const art=(id,f)=>{const e=$(id);e&&set(e,f)};
  art('#gf',(W,H)=>({W,H,pts:[[-9,B],[W-B,B],[W-38,H-B],[-9,H-B]],id:'gf',place:'cypress'}));
  art('#gb',(W,H)=>({W,H,pts:[[40,B],[W+9,B],[W+9,H-B],[4,H-B]],id:'gb',place:'scrolls',zoom:1.1}));
  art('#gs',(W,H)=>({W,H,pts:[[-9,16],[W+9,B],[W+9,H-20],[-9,H-B]],id:'gs',place:'carols',red:true,fill:RED,pic:[[W*.5,-9],[W+9,-9],[W+9,H+9],[W*.41,H+9]],zoom:.72,x:W*.36}));
  art('#gx',(W,H)=>({W,H,pts:[[-9,46],[W+9,28],[W+9,H-B],[-9,H-B]],id:'gx',place:'well',up:26,zoom:.8,x:-W*.16,fill:n0(),pic:[[-9,0],[W*.62,0],[W*.52,H+9],[-9,H+9]]}));
  const pl=['harbour','kites','cypress','garden','well','scrolls','olives','deep','wheat','vineyard'];
  document.querySelectorAll('#body .topic').forEach((e,i)=>set(e,(W,H)=>{const red=e.dataset.th==='Words of Jesus';return{W,H,pts:[[26,B],[W-B,B],[W-26,H-B],[B,H-B]],id:'t'+i,place:red?'harbour':pl[i%pl.length],red}}))}
function journey(){let ban='';try{ban=JSON.parse(localStorage.stillwater).av.banner}catch{}const s=$('#stg');
  if(s)set(s,(W,H)=>({W,H,pts:[[-9,64],[W+9,96],[W+9,H-6],[-9,H-66]],up:60,id:'stg',place:PLACES[ban]?ban:'cypress',line:3.5}));
  const d=[...document.querySelectorAll('#body .jgrid>.jdoor')],F=[(W,H)=>focus(W,H,[[-9,B],[W-B,B],[W-38,H-B],[-9,H-B]],W*.47,H*.36),(W,H)=>({W,H,pts:[[40,B],[W+9,B],[W+9,H-B],[4,H-B]],id:'st',place:'harbour'}),(W,H)=>({W,H,pts:[[-9,B],[W-38,B],[W-B,H-B],[-9,H-B]],id:'it',place:'workshop'}),(W,H)=>flat(W,H,[[4,B],[W+9,B],[W+9,H-B],[40,H-B]])];
  d.forEach((e,i)=>F[i]&&!e.classList.contains('jpro')&&set(e,F[i]))}
/* a verse: words on bare paper, the picture below them as wide as the page */
function verse(s){const c=s.querySelector(':scope>canvas.on:not(.live)'),cap=s.querySelector('.cap'),inn=s.querySelector('.in');if(!c||!c.width||!inn||!s.clientHeight)return;
  const H=s.clientHeight,W=s.clientWidth,bottom=parseFloat(getComputedStyle(s).paddingBottom),low=Math.max(inn.offsetTop+inn.offsetHeight,cap?cap.offsetTop+cap.offsetHeight:0),end=H-bottom;
  let r=s.querySelector(':scope>.art');if(!r){r=document.createElement('i');r.className='art';r.setAttribute('aria-hidden','true');s.prepend(r)}
  const top=Math.max(low+18,H*.4),h=Math.round(end-top);r.hidden=h<110;if(r.hidden)return;r.style.top=Math.round(top)+'px';r.style.height=h+'px';
  const lift=Math.min(96,h*.3);set(r,(w,h)=>{const o={W:w,H:h,pts:[[-9,lift+26],[w+9,lift],[w+9,h-34],[-9,h-4]],up:lift,id:s.dataset.id||'v'+[...s.parentElement.children].indexOf(s)+(s.textContent.length),line:3.5};if(c.scene?.place){o.place=c.scene.place;o.mood=c.scene.mood}else{if(!c.width)throw 0;o.src=c;o.mood=seed(s.textContent)}return o})}
function run(){t=0;if(!on())return;const sh=$('#sheet');if(sh&&!sh.hidden){if(sh.dataset.kind==='home')home();if(sh.dataset.kind==='journey')journey()}document.querySelectorAll('#feed>.s').forEach(s=>{if(Math.abs(s.offsetTop-$('#feed').scrollTop)<s.clientHeight*2.2)verse(s)})}
let t=0;const soon=()=>{t||=setTimeout(run,60)};
new MutationObserver(soon).observe($('#body'),{childList:true,subtree:true});new MutationObserver(soon).observe($('#feed'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
new MutationObserver(soon).observe(root,{attributes:true,attributeFilter:['data-style','data-shade']});new MutationObserver(soon).observe($('#sheet'),{attributes:true,attributeFilter:['hidden','data-kind']});
$('#feed').addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);soon();
