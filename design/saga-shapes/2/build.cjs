// writes app/saga.css from saga.src.css, putting the drawn shapes in as data: pictures.  node build.cjs
const fs=require('fs'),u=s=>`url("data:image/svg+xml,${s.replace(/\s+/g,' ').replace(/> </g,'><').replace(/"/g,"'").replace(/%/g,'%25').replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E')}")`;
const svg=(w,h,b,x='')=>u(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" ${x}>${b}</svg>`);
const N='vector-effect="non-scaling-stroke"';
// the arch: straight sides, quick haunches, then a long easy rise to a quiet point
const arch=(l,r,t,s,b,k=.05)=>{const m=(l+r)/2,w=m-l,h=s-t,q=n=>+n.toFixed(1);return`M${l} ${b}V${s}C${l} ${q(s-h*.55)} ${q(l+w*.46)} ${q(t+h*k)} ${m} ${t}C${q(r-w*.46)} ${q(t+h*k)} ${r} ${q(s-h*.55)} ${r} ${s}V${b}`};
const V={};
// big door, 350 x 390: a face of stone, then the lit thickness of the wall, then the opening
V.door=svg(350,390,`<path d="${arch(19,331,16,130,379)}Z"/>`);
const frame=(stone,hi,lo,bz,bz2,cut,rev)=>svg(350,390,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${bz2}"/><stop offset=".3" stop-color="${bz}"/><stop offset=".75" stop-color="${bz}" stop-opacity=".4"/><stop offset="1" stop-color="${bz2}" stop-opacity=".8"/></linearGradient><linearGradient id="s" x2=".25" y2="1"><stop stop-color="${stone[0]}"/><stop offset=".45" stop-color="${stone[1]}"/><stop offset="1" stop-color="${stone[2]}"/></linearGradient><linearGradient id="r"><stop stop-color="${rev[0]}"/><stop offset=".5" stop-color="${rev[1]}"/><stop offset="1" stop-color="${rev[2]}"/></linearGradient></defs>
<path fill-rule="evenodd" fill="url(#s)" d="${arch(3,347,0,124,380)}Z${arch(14,336,11,128,380)}Z"/>
<path fill-rule="evenodd" fill="url(#r)" d="${arch(14,336,11,128,380)}Z${arch(19,331,16,130,380)}Z"/>
<path stroke="${cut}" ${N} fill="none" d="M3 176h11M3 236h11M3 296h11M336 176h11M336 236h11M336 296h11M8 92l10 5M342 92l-10 5M36 50l8 8M314 50l-8 8M82 22l5 10M268 22l-5 10M130 5l2 11M220 5l-2 11"/>
<path fill="none" stroke="${hi}" ${N} d="${arch(3.500,346.500,.6,124,380)}"/>
<path fill="none" stroke="${lo}" ${N} d="${arch(14,336,11,128,380)}"/>
<path fill="none" stroke="url(#a)" ${N} stroke-width="1.500" d="${arch(19,331,16,130,379)}"/>
<path fill="url(#s)" stroke="${hi}" ${N} d="M162 .6h26l-5 19-8 3.500-8-3.500Z"/><path stroke="${bz2}" ${N} fill="none" d="M169 18l6 2.700 6-2.700"/>
<path fill="${stone[1]}" d="M0 364h20v15H0zM330 364h20v15h-20z"/><path stroke="${hi}" ${N} d="M0 364h20M330 364h20"/>
<path fill="${stone[2]}" d="M0 379h350v11H0z"/><path stroke="${bz2}" ${N} stroke-width="1.300" d="M0 379h350"/><path stroke="${lo}" ${N} d="M0 389.500h350"/>`);
V.frameD=frame(['#4a423a','#2d2925','#24211e'],'#7d6f60','#0c0a09','#c78a45','#ffdca0','#141110',['#a87b48','#5b4632','#3b2e22']);
V.frameL=frame(['#f4efe5','#d9d1c3','#cbc2b2'],'#fffdf8','#a79b87','#8a5a22','#b98240','#a99d8a',['#fffaf0','#e9dcc4','#b8a88c']);
// small window
V.win=svg(76,100,`<path d="${arch(0,76,0,38,100)}Z"/>`);
const win=(a,b)=>svg(76,100,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${b}"/><stop offset=".45" stop-color="${a}"/><stop offset="1" stop-color="${a}" stop-opacity=".25"/></linearGradient></defs><path fill="none" stroke="url(#a)" ${N} stroke-width="1.5" d="${arch(1,75,1,38.500,97)}"/><path stroke="${b}" stroke-width="2" ${N} d="M0 98.800h76"/>`);
V.winD=win('#a87339','#f3c98a');V.winL=win('#7a5426','#a8783f');
// main button: the same arch, flattened to a lintel
const lin='M0 49V13C0 8.500 4 7.600 12 6.700Q96 0 175 0Q254 0 338 6.700C346 7.600 350 8.500 350 13V49Q350 52 346 52H4Q0 52 0 49Z',lin2='M4.500 47.500V14.500C4.500 11.500 8 11 15 10.300Q98 4 175 4Q252 4 335 10.300C342 11 345.500 11.500 345.500 14.500V47.500Z';
const btn=(a,b,c,l)=>svg(350,52,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path fill="url(#a)" d="${lin}"/><path fill="none" stroke="${l}" ${N} d="${lin2}"/>`);
V.btnD=btn('#fbf0dc','#ecd0a0','','#8a5a2255');V.btnL=btn('#2c2723','#14110f','','#c9954f88');
V.go=svg(86,46,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#fdf5e6"/><stop offset="1" stop-color="#f0d5a6"/></linearGradient></defs><path fill="url(#a)" d="M0 43V12C0 8 3 6.500 8 5.300Q26 0 43 0Q60 0 78 5.300C83 6.500 86 8 86 12V43Q86 46 83 46H3Q0 46 0 43Z"/>`);
// slab: shouldered at the top, firm at the foot. Nine-slice, 18px corners
const slab=(f,hi,l)=>u(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><path fill="${f}" d="M0 58V15H4.500C4.500 7 9 0 18 0H42C51 0 55.500 7 55.500 15H60V58L58 60H2Z"/><path fill="none" stroke="${l}" d="M.5 42V15.500H5C5 7.500 9.500 .5 18 .5M59.500 42V15.500H55C55 7.500 50.500 .5 42 .5M.5 42V57.800L2.200 59.500H18M59.500 42V57.800L57.800 59.500H42M18 59.500H42"/><path stroke="${hi}" d="M18 .5H42"/></svg>`);
V.slabD=slab('#1f1c1a','#6b5a47','#3a332c');V.slabL=slab('#f5f1e9','#ffffff','#c9bfae');V.slabOn=slab('#26211d','#ffd694','#c78a45');V.slabOnL=slab('#fbf8f2','#8a5a22','#8a5a22');
// the tab you are on: a small lit doorway
const tab=(f,g,l)=>svg(68,62,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${f}"/><stop offset="1" stop-color="${g}"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="${l}"/><stop offset="1" stop-color="${l}" stop-opacity=".15"/></linearGradient></defs><path fill="url(#a)" d="${arch(1,67,1,27,62)}Z"/><path fill="none" stroke="url(#b)" stroke-width="1.4" ${N} d="${arch(1,67,1,27,61)}"/>`);
V.tabD=tab('#1b1613','#5c3d1c','#ffd694');V.tabL=tab('#fffdf8','#ecd9b8','#8a5a22');
// the doorway you stand in on a verse, top part 390 x 200
const mouth=[13,377,58,192,240];
V.rock=svg(390,240,`<path fill-rule="evenodd" d="M0 0H390V240H0Z${arch(...mouth)}Z"/>`);
V.rockl=svg(390,240,`<defs><linearGradient id="a" x2="0" y2="1"><stop offset=".2" stop-color="#ffe2ae"/><stop offset=".6" stop-color="#c78a45"/><stop offset="1" stop-color="#c78a45"/></linearGradient><linearGradient id="d" x2="0" y2="1"><stop offset=".5" stop-color="#8d765c"/><stop offset="1" stop-color="#8d765c" stop-opacity="0"/></linearGradient><linearGradient id="k" gradientUnits="userSpaceOnUse" x1="0" y1="58" x2="0" y2="240"><stop stop-color="#060504" stop-opacity=".6"/><stop offset="1" stop-color="#060504" stop-opacity="0"/></linearGradient><linearGradient id="r"><stop stop-color="#7a5a35"/><stop offset=".5" stop-color="#4b3a2a"/><stop offset="1" stop-color="#3a2d21"/></linearGradient></defs><path fill="none" stroke="url(#k)" stroke-width="7" ${N} d="${arch(16,374,61,193,240)}"/><path fill-rule="evenodd" fill="url(#r)" d="${arch(8,382,53,190,240)}Z${arch(...mouth)}Z"/><path fill="none" stroke="#0a0807" ${N} d="${arch(8,382,53,190,240)}"/><path fill="none" stroke="url(#a)" stroke-width="1.700" ${N} d="${arch(...mouth)}"/><path fill="none" stroke="url(#d)" stroke-opacity=".8" ${N} d="${arch(3.500,386.500,47,186,240)}"/>`);
V.grain=u(`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .7" numOctaves="4" seed="8" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .46 0 0 0 0 .4 .9 .5 0 0 -.62"/></filter><rect width="220" height="220" filter="url(#n)" opacity=".26"/></svg>`);
// settled snow for the shoulders of the arch, only in the Christmas weeks
V.snow=svg(350,130,`<g transform="translate(0 3.500)"><path fill="#aab4bd" transform="translate(0 2.500)" d="@"/><path fill="#f1f0ee" d="@"/></g>`.replace(/@/g,"M8 100C12 62 40 30 88 13 116 4 146 1 175-2 204 1 234 4 262 13 310 30 338 62 342 100 336 92 334 84 328 77 322 74 320 64 311 57 302 54 298 45 287 40 277 38 271 29 258 26 247 26 240 18 226 16 212 17 204 10 190 9H160C146 10 138 17 124 16 110 18 103 26 92 26 79 29 73 38 63 40 52 45 48 54 39 57 30 64 28 74 22 77 16 84 14 92 8 100Z"));
const brow=(f,l)=>svg(390,24,`<path fill="${f}" d="M0 24V20Q100 0 195 0T390 20V24Z"/><path fill="none" stroke="${l}" ${N} stroke-width="1.300" d="M0 20Q100 .8 195 .8T390 20"/>`);V.browD=brow('#1f1c1a','#8a6538');V.browL=brow('#f5f1e9','#b08a55');
// the longest pictures live in files, the rest stays inside the css
const FILES=['frameD','frameL','grain','snow','rockl','btnD','btnL','slabOn','slabOnL','winD','winL','tabD','tabL','go','slabD','slabL','browD','browL'];for(const k of FILES){fs.writeFileSync(`${__dirname}/app/saga/${k}.svg`,decodeURIComponent(V[k].slice(24,-2)));V[k]=`url(saga/${k}.svg)`}
let c=fs.readFileSync(__dirname+'/saga.src.css','utf8').replace(/\/\*(?!!)[^]*?\*\//g,'');
// "S{ ... S}" holds rules that all get the Saga prefix, written out so older iPhones understand it
const split=t=>{const o=[];let d=0,b='';for(const ch of t){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){o.push(b);b=''}else b+=ch}return[...o,b]};
const pre=b=>b.replace(/([^{}]+)\{([^{}]*)\}/g,(_,s,r)=>'\n'+split(s.trim()).map(q=>(q.startsWith('^')?'html[data-style=saga]'+q.slice(1):'html[data-style=saga] '+q)).join(',')+`{${r.trim()}}`);
c=c.replace(/\nS\{([^]*?)\nS\}/g,(_,b)=>'\n'+pre(b));
c=c.replace(/@@(\w+)/g,(_,k)=>{if(!V[k])throw k;return V[k]}).replace(/\n\s*/g,'\n').replace(/\n+/g,'\n');
fs.writeFileSync(__dirname+'/app/saga.css',c);console.log(Buffer.byteLength(c),'bytes css;',fs.readdirSync(__dirname+'/app/saga').reduce((a,f)=>a+fs.statSync(__dirname+'/app/saga/'+f).size,0),'bytes files');
