// Saga look 9, Crystal: lays Home and Journey out over one big picture. Moves whole elements only, so every button keeps its handler.
import {paintScene} from './scene.js';
const root=document.documentElement,body=document.querySelector('#body'),sheet=document.querySelector('#sheet'),saga=()=>root.dataset.style==='saga';
const el=(c,t='div')=>{const e=document.createElement(t);e.className=c;return e};
let bg=null,made='';
/* the water of life: the app's own lake, painted once at full size and graded once into the bitmap, so nothing is filtered while scrolling */
function water(){const W=innerWidth,H=innerHeight,k=Math.min(2,devicePixelRatio||1),lit=root.dataset.shade!=='dark',key=[W,H,lit].join();
  if(bg&&made===key&&bg.isConnected)return;bg?.remove();bg=el('cr-water','canvas');bg.setAttribute('aria-hidden','true');made=key;sheet.prepend(bg);
  const src=document.createElement('canvas');paintScene(src,W,H,'crystal river 4','mist',false,k,false);
  bg.width=W*k;bg.height=H*k;const g=bg.getContext('2d');g.scale(k,k);g.drawImage(src,0,0,W,H);
  const wash=(op,a,stops)=>{const q=g.createLinearGradient(0,0,0,H);for(const[p,c]of stops)q.addColorStop(p,c);g.globalCompositeOperation=op;g.globalAlpha=a;g.fillStyle=q;g.fillRect(0,0,W,H);g.globalAlpha=1};
  if(lit){wash('color',.94,[[0,'#6fdcd4'],[.46,'#7fdcd2'],[.6,'#1fb9b6'],[1,'#0aa3a6']]);wash('screen',1,[[0,'#cdf2ee'],[.32,'#a4ebe4'],[.5,'#3aa9a8'],[.6,'#04797f'],[.68,'#027a82'],[1,'#159a9e']]);wash('soft-light',.4,[[0,'#fff'],[.6,'#fff'],[1,'#d6fff6']])}
  else{wash('color',.9,[[0,'#008f86'],[.6,'#00a596'],[1,'#007a74']]);wash('multiply',1,[[0,'#4fb5ab'],[.4,'#8fe6d8'],[.68,'#b9fff0'],[1,'#4fb0a8']]);wash('lighten',1,[[0,'#003f3b'],[1,'#003b39']])}
  // the light above the water and its path across it
  const L=H*.655,x=W*.7;g.globalCompositeOperation='screen';let q=g.createRadialGradient(x,L,0,x,L,W*.8);q.addColorStop(0,lit?'rgba(255,246,232,1)':'rgba(255,214,190,.75)');q.addColorStop(.25,lit?'rgba(255,250,226,.42)':'rgba(255,140,112,.28)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
  g.globalCompositeOperation='source-over';let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<150;i++){const u=R()**1.3,y=L+4+u*(H-L),w=(6+u*46)*R()+3,dx=(R()-.5)*(26+u*150);g.fillStyle=`rgba(${lit?'255,255,255':'190,255,238'},${(lit?.75:.32)*(1-u*.65)*R()})`;g.beginPath();g.ellipse(x+dx,y,w,.5+u*1.1,0,0,7);g.fill()}
}
/* every other picture is graded once in its own pixels too: clear jewel light instead of browns and greys, and no live filters */
const JEWEL={gf:['#7fd0ff','#5fe0c0'],gb:['#ff9f86','#ffc59a'],gs:['#59d8b0','#8fe6a8'],gx:['#54cfe0','#ffb09a']},done=new WeakMap();
function grade(c){const key=c.scene||1;if(!c.width||done.get(c)===key||c.closest('.grow'))return;done.set(c,key);const g=c.getContext('2d'),W=c.width,H=c.height,lit=root.dataset.shade!=='dark';g.save();g.setTransform(1,0,0,1,0,0);
  const p=document.createElement('canvas');p.width=p.height=1;const o=p.getContext('2d');o.drawImage(c,0,H*.35,W,H*.6,0,0,1,1);const[r,,b]=o.getImageData(0,0,1,1).data,stage=c.closest('.stage'),[top,low]=JEWEL[c.closest('.pane')?.id]||(stage||r>b*1.15?['#22cfc8','#ff8f78']:['#4fd0dc','#4fdcc4']);
  const wash=(op,a,x,y)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(.1,x);q.addColorStop(.85,y);g.globalCompositeOperation=op;g.globalAlpha=a;g.fillStyle=q;g.fillRect(0,0,W,H)};
  if(lit){wash('color',.52,top,low);wash('color-dodge',.5,top,low);wash('screen',.36,top,low);wash('soft-light',.45,'#ffffff','#ffffff');wash('overlay',.22,top,low)}else{wash('color',.5,top,low);wash('color-dodge',.32,top,low);wash('soft-light',.4,'#ffffff','#ffffff');wash('screen',.1,'#008a80',low)}g.restore()}
const grades=()=>document.querySelectorAll('#feed .s>canvas.on:not(.live),#sheet .pane canvas.on,#sheet .topic canvas.on,#stg canvas.on').forEach(grade);
function home(){const hi=body.querySelector('.hi');if(!hi||body.querySelector('.cr-list'))return;
  const list=el('cr-list'),first=body.querySelector('#gf');if(!first)return;first.before(list);let n=first;while(n&&!n.matches?.('h3,.topics')){const x=n.nextSibling;list.append(n);n=x}}
function journey(){const h=body.querySelector('#hpg'),stage=h?.querySelector('.stage'),who=h?.querySelector('.who1');if(!who||h.querySelector('.cr-play'))return;
  const play=el('cr-play'),name=el('cr-name'),go=h.querySelector('#jgo')||h.querySelector('.btn.main'),grid=h.querySelector('.jgrid');stage.after(play);name.append(who);const l=h.querySelector('button.lvl');if(l)name.append(l);play.append(name);if(grid)play.append(grid);if(go)play.append(go)}
let busy=0;function look(){busy=0;if(!saga()){bg?.remove();bg=null;return}const p=sheet.classList.contains('page')&&sheet.dataset.kind;if(p==='home'||p==='journey')water();if(p==='home')home();if(p==='journey')journey();grades()}
const soon=()=>{if(!busy){busy=1;queueMicrotask(look)}};
new MutationObserver(soon).observe(body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});new MutationObserver(soon).observe(document.querySelector('#feed'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});new MutationObserver(soon).observe(root,{attributes:true,attributeFilter:['data-style','data-shade']});new MutationObserver(soon).observe(sheet,{attributes:true,attributeFilter:['data-kind','class']});
addEventListener('resize',soon);soon();
