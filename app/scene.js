// Paints a quiet landscape for each card: sky, hills and still water. Drawn on the phone, so there is nothing to download or license.
import {snowRidge,dressScene} from './season.js';
import {PLACES,pick,dice,grain} from './places.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');let moving=true;export const setMoving=v=>moving=v;
let season='';export const setSeason=s=>season=s;
const P={ // sky top, sky middle, horizon, light, far hill, near hill
 dawn:['#1d2350','#6b4470','#d98a6a','#ffd9a0','#7a5674','#1c1a33'],
 gold:['#3a2a3c','#8a4f3c','#dc9a4e','#ffe2a4','#8a5a44','#241a20'],
 mist:['#22424c','#4a7079','#9ab5b2','#eef4e6','#6d8f93','#142c33'],
 night:['#080d24','#141f45','#2c4270','#e8eeff','#22355e','#050817'],
 sea:['#0d2f4d','#1f5f7c','#6fa9ad','#f6f0d2','#2f6a80','#08202f'],
 rose:['#2b1b3d','#743a5c','#cf7a7c','#ffd2bd','#7d4766','#1d1229'],
 storm:['#1a2129','#3a4853','#73858c','#dfe7e4','#4a5a63','#0f151a'],
 forest:['#12302b','#2f5c4a','#8fa874','#f7efb8','#4a7359','#0b1f1b'],
 desert:['#33233f','#8c4a42','#d88f5e','#ffdca6','#a5624c','#2f1a24']};
const MOOD={Peace:['mist','sea','dawn'],Hope:['dawn','gold'],Strength:['storm','gold','desert'],Love:['rose','dawn'],Forgiveness:['mist','dawn','rose'],Wisdom:['forest','night','gold'],Prayer:['night','mist','dawn'],Grief:['storm','night'],Gratitude:['gold','forest'],'Words of Jesus':['sea','gold','desert'],Faith:['sea','dawn','desert'],Creation:['night','sea','forest'],Justice:['storm','desert'],Salvation:['dawn','gold'],Obedience:['forest','desert'],'Holy Spirit':['gold','mist'],Joy:['gold','rose'],Courage:['storm','sea'],Humility:['mist','forest'],Speech:['forest','rose']};
const ALL=Object.keys(P),hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483646;return h+1};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('')},fade=(h,a)=>`rgba(${rgb(h).join()},${a})`;
export function moodOf(id,topics=[]){const o=MOOD[topics[0]]||ALL;return o[hash(id)%o.length]}
export const toneOf=m=>P[m];
/* the look of card n in a feed: colours unlike the last two cards, and a place the last nine haven't shown */
export function lookOf(id,topics,before){const o=MOOD[topics[0]]||ALL,h=hash(id)%o.length,near=before.slice(-2).map(l=>l.mood),turn=o.map((_,i)=>o[(h+i)%o.length]),mood=turn.find(m=>!near.includes(m))||turn.find(m=>m!==near.at(-1))||turn[0];return{mood,place:pick(id,mood,season,before.slice(-9).map(l=>l.place))}}
/* iPhones paint a plain strip behind the clock, in one colour taken from the page. So a full-screen picture ends in one colour at
   the top (c.edge) and one at the bottom (c.foot), and edge() in app.js hands it to the phone. */
let dot;export function paintScene(c,W,H,id,mood,night,k=Math.min(1.5,globalThis.devicePixelRatio||1),chosen){
  draw(c,W,H,id,mood,night,k,chosen);if(k>2||H<W*1.2||H<globalThis.innerHeight*.7)return;
  if(!dot){dot=document.createElement('canvas');dot.width=dot.height=1;dot=dot.getContext('2d',{willReadFrequently:true})}
  const h=Math.max(1,H*k*.025),one=y=>{dot.drawImage(c,0,y,c.width,h,0,0,1,1);return[...dot.getImageData(0,0,1,1).data].slice(0,3)},e=one(0),f=one(H*k-h),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,H*.11),z=g.createLinearGradient(0,H,0,H*.93);
  for(const[at,a]of[[0,1],[.12,1],[.5,.5],[1,0]]){q.addColorStop(at,`rgba(${e},${a})`);z.addColorStop(at,`rgba(${f},${a})`)}g.save();g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=q;g.fillRect(0,0,W,H*.11);g.fillStyle=z;g.fillRect(0,H*.93,W,H*.07);g.restore();c.edge=e;c.foot=f}
function draw(c,W,H,id,mood,night,k,chosen){
  c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);
  // about three cards in four show a place instead: a street, a tent, the deep sea. Tiles and wide pictures keep the landscapes
  const place=H>W*1.2&&!/^(welcome|you)/.test(id)&&(chosen??pick(id,mood,season));
  if(place){const still=!moving||calm?.matches||k>2.2,data=PLACES[place].paint(g,W,H,dice(id),night,mood,still);c.scene=still?null:{W,H,k,mood,place,data,free:.5,chimneys:[],bulbs:[],stars2:[],lamps:[]};return}
  let s=hash(id+mood);for(let i=0;i<5;i++)s=s*16807%2147483647;const R=()=>(s=s*16807%2147483647)/2147483647,between=(a,b)=>a+(b-a)*R();
  const stars=[];const[top,mid,hor,light,far,near]=P[mood],dark=mood==='night'||mood==='storm',L=H*between(.63,.69),sunX=W*between(.18,.82),sunY=dark?H*between(.13,.2):L-H*between(.015,.1);
  let q=g.createLinearGradient(0,0,0,L);q.addColorStop(0,top);q.addColorStop(.55,mid);q.addColorStop(1,hor);g.fillStyle=q;g.fillRect(0,0,W,L+1);
  if(mood==='night'||mood==='dawn')for(let i=0;i<(mood==='night'?150:36);i++){g.fillStyle=fade('#ffffff',between(.12,.75)*(mood==='night'?1:.5));const x=W*R(),y=L*.8*R(),r=between(.35,1.15);if(r>.7&&y<L*.72)stars.push({x,y,r,p:(i*7)%19});g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  const glow=(x,y,r,a)=>{const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,fade(light,a));z.addColorStop(.35,fade(light,a*.32));z.addColorStop(1,fade(light,0));g.fillStyle=z;g.fillRect(0,0,W,L)};
  glow(sunX,sunY,W*(dark?.5:.85),dark?.3:.55);
  if(mood!=='storm'){const r=W*(dark?.03:.052);g.fillStyle=fade(light,.95);g.beginPath();if(dark&&hash(id)%2){g.arc(sunX,sunY,r,.9,4.5);g.quadraticCurveTo(sunX+r*.05,sunY+r*.05,sunX+r*Math.cos(.9),sunY+r*Math.sin(.9))}else g.arc(sunX,sunY,r,0,7);g.fill()}
  // long thin cloud
  for(let i=0,n=mood==='storm'?16:mood==='night'?3:7;i<n;i++){const y=L*between(mood==='storm'?.02:.45,.95),w=W*between(.4,1.1),h=between(3,mood==='storm'?26:9),x=W*between(-.2,1.1);g.save();g.translate(x,y);g.scale(1,h/w);const z=g.createRadialGradient(0,0,0,0,0,w/2);const col=mood==='storm'?mix(top,hor,R()*.5):mix(hor,light,.4);z.addColorStop(0,fade(col,mood==='storm'?.42:.3));z.addColorStop(1,fade(col,0));g.fillStyle=z;g.fillRect(-w/2,-w/2,w,w);g.restore()}
  let ground=()=>L;const deck=season==='christmas';
  // hills, each nearer one darker
  const n=mood==='sea'?1:mood==='mist'?4:3,steep=mood==='desert'?.35:between(.7,1.25);
  for(let j=0;j<n;j++){const t=n===1?.25:j/(n-1),base=L-H*(mood==='sea'?.006:(1-t)*between(.05,.09)+.004),amp=H*(mood==='sea'?.02:between(.05,.1)*(1-t*.45))*steep,ph=[R()*9,R()*9,R()*9,R()*9],f=between(.7,1.4);
    const ridge=x=>{const u=x/W*f;let y=Math.sin(u*3.1+ph[0])*.5+Math.sin(u*7.3+ph[1])*.24;if(mood!=='desert')y+=Math.abs(Math.sin(u*13+ph[2]))*.16+Math.sin(u*31+ph[3])*.05+Math.sin(u*71+ph[1])*.02;return base-Math.max(0,y+.42)*amp};
    const z=g.createLinearGradient(0,base-amp,0,L);z.addColorStop(0,mix(far,near,t*.8));z.addColorStop(1,mix(mix(far,near,t*.8),hor,(1-t)*.42));g.fillStyle=z;g.beginPath();g.moveTo(0,L+1);for(let x=0;x<=W+2;x+=2)g.lineTo(x,ridge(x));g.lineTo(W,L+1);g.fill();ground=ridge;if(deck&&mood!=='sea'&&mood!=='desert')snowRidge(g,W,ridge,t,mix(mix(hor,light,.45),'#eef4fb',.55));
    if(j===n-1&&['forest','mist','dawn','night'].includes(mood)){g.fillStyle=mix(far,near,.92);for(let x=-4;x<W+4;x+=between(2.2,6)){if(Math.sin(x/W*7+ph[2])<-.15)continue;const h=H*between(.012,.036),y=Math.min(L,ridge(x)+3);g.beginPath();g.moveTo(x,y-h);g.lineTo(x+h*.19,y+2);g.lineTo(x-h*.19,y+2);g.fill();if(deck){g.save();g.globalAlpha=.55;g.fillStyle=mix(light,'#eef4fb',.7);g.beginPath();g.moveTo(x,y-h);g.lineTo(x-h*.12,y-h*.3);g.lineTo(x-h*.02,y-h*.45);g.fill();g.restore();g.fillStyle=mix(far,near,.92)}}}}
  const live={W,H,L,k,mood,dark,light,hor,near,sunX,stars,deck,pick:hash(id+'deck'),bulbs:[],stars2:[],lamps:[],chimneys:[]}; // what live.js can set moving
  if(deck)dressScene(g,W,H,L,mood,hash(id+'deck'),sunX,near,ground,live);c.scene=live;
  // the water holds everything above it, upside down and broken into bands
  const D=H-L;g.fillStyle=near;g.fillRect(0,L,W,D);
  const sky=document.createElement('canvas');sky.width=c.width;sky.height=Math.ceil((L+2)*k);sky.getContext('2d').drawImage(c,0,0); // one copy: reading from the canvas being drawn on is slow on iPhones
  for(let y=0;y<D;y+=1.5){const u=y/D,src=L-y*1.28-1;if(src<0)break;g.drawImage(sky,0,src*k,c.width,2*k,Math.sin(y*.16+Math.sin(y*.05)*2)*u*6-u*8,L+y,W+u*16,2)}
  q=g.createLinearGradient(0,L,0,H);q.addColorStop(0,fade(near,.12));q.addColorStop(.45,fade(near,.5));q.addColorStop(1,fade(near,.93));g.fillStyle=q;g.fillRect(0,L,W,D);
  if(mood!=='storm')for(let i=0;i<70;i++){const u=R()**1.4,w=W*between(.01,.05)*(1+u*2.4);g.fillStyle=fade(light,between(.08,.42)*(1-u));g.fillRect(sunX+(R()-.5)*W*(.05+u*.24)-w/2,L+u*D*.8+1,w,between(.7,1.7))}
  g.fillStyle=fade(light,.22);g.fillRect(0,L-.4,W,.9);
  // darken only the bands behind words, and only as much as white text needs (4.5 to 1)
  const t=document.createElement('canvas'),bw=16,bh=48;t.width=bw;t.height=bh;const tg=t.getContext('2d',{willReadFrequently:true});tg.drawImage(c,0,0,bw,bh);const px=tg.getImageData(0,0,bw,bh).data,lin=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4,need=[];
  for(let y=0;y<bh;y++){const l=[];for(let x=0;x<bw;x++){const o=(y*bw+x)*4;l.push(.2126*lin(px[o])+.7152*lin(px[o+1])+.0722*lin(px[o+2]))}l.sort((a,b)=>a-b);const u=(y+.5)/bh,goal=.155+.2*Math.max(0,1-Math.abs(u-.615)/.06);need.push(Math.max(.1+.24*Math.max(0,1-u/.2),1-Math.min(1,(goal/Math.max(goal,l[bw-2]))**.42)))}
  q=g.createLinearGradient(0,0,0,H);need.forEach((a,y)=>{const n=need.slice(Math.max(0,y-1),y+2);q.addColorStop((y+.5)/bh,`rgba(0,0,0,${Math.min(.8,Math.max(a,n.reduce((s,v)=>s+v,0)/n.length)).toFixed(3)})`)});g.fillStyle=q;g.fillRect(0,0,W,H);
  if(night){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,W,H)}
  grain(g,W,H);
}
