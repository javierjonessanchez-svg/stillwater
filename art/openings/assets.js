// Pictures every opening shares. Any chest works with any opening.
const G=new URL('../style/gen/',import.meta.url).href;
// Points are fractions of the picture. gem: heart of the lock. lid: line between lid and box, left to right. foot: bottom.
// main: glow colour, deep: dark version for coloured ink frames
export const CHESTS={
 silver:{gem:[.557,.34],lid:[[.045,.23],[.18,.38],[.56,.36],[.91,.27]],foot:.93,main:'#3db8ff',deep:'#15588f'},
 puzzle:{gem:[.51,.58],lid:[[.11,.24],[.31,.35],[.715,.35],[.91,.24]],foot:.92,main:'#ff9e29',deep:'#a35210'},
 volcanic:{gem:[.35,.41],lid:[[.06,.33],[.66,.45],[.92,.35]],foot:.95,main:'#ff6b14',deep:'#a33a0c'},
 sea:{gem:[.6,.37],lid:[[.12,.4],[.23,.47],[.9,.41]],foot:.92,main:'#29dbcc',deep:'#0c6f74'},
 traveller:{gem:[.37,.5],lid:[[.04,.48],[.706,.6],[.94,.455]],foot:.93,main:'#e8b36a',deep:'#7a4f22'},
 jar:{gem:[.587,.31],lid:[[.23,.17],[.73,.17]],foot:.95,main:'#ffb637',deep:'#8f5a16'},
 crystal:{gem:[.49,.333],lid:[[0,.45],[.1,.42],[.33,.42],[.5,.437],[.86,.515],[1,.5]],foot:.95,main:'#9a7bff',deep:'#3c2f9c'},
 winter:{gem:[.645,.49],lid:[[.06,.43],[.37,.525],[.9,.42]],foot:.95,main:'#ffd27a',deep:'#7d1f28'}};
const INKED=['silver','puzzle','volcanic','sea'];
export const ITEM={grip:[.5,.79],tip:[.5,.015],main:'#ff751a',deep:'#a3440c'};
export const INK='#05060b',PALE='#f5f2e6';
export async function load(chest='silver'){const files={closed:chest+'.webp',glow:chest+'-glow.webp',...(INKED.includes(chest)?{closedInk:chest+'-neg.webp'}:{}),item:'sword.webp',itemInk:'sword-neg.webp'},im={};await Promise.all(Object.entries(files).map(([k,f])=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{im[k]=i;ok()};i.onerror=()=>no(new Error('missing '+f));i.src=G+f})));return{im,chest:CHESTS[chest],name:chest,item:ITEM,INK,PALE}}
// Draws a picture w wide with the point p (fractions) sitting on x,y
export function put(g,img,{x,y,w,p=[.5,.5],r=0,a=1,sx=1,sy=1}){const h=w*img.height/img.width;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.scale(sx,sy);g.drawImage(img,-w*p[0],-h*p[1],w,h);g.restore()}
// One half of the chest, cut along its lid line: part 'lid' or 'box'. Same options as put, so the lid can fly off by itself
export function half(g,img,lid,part,{x,y,w,p=[.5,.5],r=0,a=1,sx=1,sy=1}){const h=w*img.height/img.width,X=f=>(f-p[0])*w,Y=f=>(f-p[1])*h,e=part==='lid'?-.6:1.6,n=lid.length-1;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.scale(sx,sy);g.beginPath();g.moveTo(X(-.2),Y(e));g.lineTo(X(-.2),Y(lid[0][1]));for(const[a,b]of lid)g.lineTo(X(a),Y(b));g.lineTo(X(1.2),Y(lid[n][1]));g.lineTo(X(1.2),Y(e));g.closePath();g.clip();g.drawImage(img,-w*p[0],-h*p[1],w,h);g.restore()}
