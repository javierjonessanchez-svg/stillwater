// Stillwater avatars, style A: soft rounded "vinyl toy" people, drawn as layered SVG. No dependencies, no external assets.
// draw(look,{w,idle}) · face(look,{w}) · icon(itemId) · chest({open,w}) · pearl() return SVG strings. Put CSS (and PACKCSS) on the page once.
// look = {skin,hair,hairColor,beard,eyes,mood,extra,head,body,waist,cloak,back,hand,off,feet,companion,aura}. add(pack) plugs in more loot.

/* ---------- colour ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('')};
const lum=h=>{const[r,g,b]=rgb(h);return(r*.3+g*.59+b*.11)/255};
const lt=(c,t)=>mix(c,'#fff4dc',t),warm=c=>{const[r,g,b]=rgb(c);return r>150&&r>=g&&g>b&&r-b>70},dk=(c,t)=>mix(c,warm(c)?'#74200f':'#2b1140',t); // shadows lean violet, or ember for golds and woods
const n=v=>+(+v).toFixed(1);

/* ---------- what can be chosen ---------- */
const SKIN={porcelain:['#ffdcc6','#ee9f8a'],peach:['#f9c8a4','#e08a6c'],honey:['#e6ac7e','#c4744c'],amber:['#c98a5c','#9b5737'],chestnut:['#96603f','#693623'],cocoa:['#6d4431','#45241c']};
const HAIRC={black:'#38314a',espresso:'#4a2d28',chestnut:'#80462c',auburn:'#b4532f',honey:'#d89a45',silver:'#b9bfd0',rosewood:'#94405c'};
const CLOTH={black:'#4a5a8c',espresso:'#9c6b8e',chestnut:'#c9826b',auburn:'#d9705f',honey:'#e2ad5a',silver:'#a9bcd8',rosewood:'#c0668a'};
const EYE={brown:'#9a5a2c',hazel:'#a8862f',green:'#3f9a68',blue:'#3b8fd6',grey:'#7c8fa6',amber:'#d0852a'};
const nm=s=>s[0].toUpperCase()+s.slice(1),opt=o=>Object.entries(o).map(([id,c])=>({id,name:nm(id),color:Array.isArray(c)?c[0]:c}));
export const OPTIONS={
 skin:opt(SKIN),hairColor:opt(HAIRC),eyes:opt(EYE),
 hair:[['short','Short'],['swoop','Side swoop'],['curly','Curly'],['coily','Coily'],['braids','Braids'],['locs','Locs'],['long','Long'],['bob','Bob'],['bun','Top bun'],['covered','Covered'],['bald','Bald']].map(([id,name])=>({id,name})),
 beard:[['none','None'],['goatee','Goatee'],['short','Short beard'],['full','Full beard'],['long','Long beard']].map(([id,name])=>({id,name})),
 extra:[['none','None'],['glasses','Glasses'],['hearingaid','Hearing aid']].map(([id,name])=>({id,name})),
 mood:[['smile','Smile'],['joy','Joy'],['calm','Calm']].map(([id,name])=>({id,name}))};
export const ITEMS=[
 ['headscarf','Linen headscarf','head'],['hood',"Shepherd's hood",'head'],['laurel','Laurel wreath','head'],['helmet','Helmet of salvation','head'],['crown','Simple crown','head'],['strawhat','Straw hat','head'],['greathelm',"Knight's great helm",'head'],['beanie','Bobble beanie','head'],['veil',"Moses' veil",'head'],['lilies','Crown of field lilies','head'],
 ['tunic','Linen tunic','body'],['coat','Coat of many colours','body'],['smock',"Fisherman's smock",'body'],['breastplate','Breastplate of righteousness','body'],['scribe',"Scribe's robe",'body'],['scalemail','Scale mail','body'],['wedding','Wedding robe','body'],
 ['travelcloak','Travel cloak','cloak'],['royalcloak','Royal cloak','cloak'],['starcloak','Starlit cloak','cloak'],['mantle',"Elijah's mantle",'cloak'],['troas','The cloak from Troas','cloak'],
 ['belt','Belt of truth','waist'],['cord',"Rahab's scarlet cord",'waist'],['orion',"Orion's belt",'waist'],
 ['staff',"Shepherd's staff",'hand'],['sword','Sword of the Spirit','hand'],['sling','Sling','hand'],['lamp','Oil lamp','hand'],['scroll','Scroll','hand'],['harp','Harp','hand'],['trumpet','Trumpet','hand'],['net','Fishing net','hand'],['torch','Flaming torch','hand'],['crystalsword','Crystal sword','hand'],['axe','The floating axe','hand'],['goliath',"Goliath's sword",'hand'],['dagger','Two-edged dagger','hand'],['trowel',"Wall-builder's trowel",'hand'],['almond',"Aaron's staff in blossom",'hand'],
 ['shield','Shield of faith','off'],['basket','Basket of loaves','off'],['jar','Water jar','off'],['book','Book','off'],['torchjar',"Gideon's torch jar",'off'],['cup',"Cupbearer's cup",'off'],['mites','Two small coins','off'],
 ['sandals','Sandals','feet'],['boots','Boots of readiness','feet'],['slippers','Royal slippers','feet'],['snowboots','Snow boots','feet'],['deerboots','Deer boots','feet'],
 ['lamb','The hundredth sheep','companion'],['raven','Raven','companion'],['dove','Dove','companion'],['donkey','Donkey foal','companion'],['lion','Little lion','companion'],['fish','Fish in a bowl','companion'],['fox','Little fox','companion'],['eagle','Young eagle','companion'],['sparrow','Sparrow','companion'],['camel','Little camel','companion']
].map(([id,name,slot])=>({id,name,slot}));

/* ---------- movement: transform and opacity only ---------- */
export const CSS=`.av{display:block;overflow:visible}
.av .a-b{transform-origin:100px 243px;animation:avb 3.2s ease-in-out infinite}
.av .a-h{transform-origin:100px 134px;animation:avh 3.2s ease-in-out infinite}
.av .a-e{transform-box:fill-box;transform-origin:50% 60%;animation:ave 5.2s linear infinite}
.av .a-k{transform-box:fill-box;transform-origin:50% 50%;animation:avk 4.3s linear infinite}
.av .a-l{animation:avl 5.2s linear infinite}
.av .a-c{transform-origin:100px 136px;animation:avc 4.6s ease-in-out infinite}
.av .a-p{animation:avp 2.8s cubic-bezier(.4,0,.4,1) infinite}
.av .a-v{animation:avv 3.4s ease-in-out infinite}
.av .a-f{transform-box:fill-box;transform-origin:50% 100%;animation:avf 1.1s ease-in-out infinite}
.av .a-t{animation:avt 2.6s ease-in-out infinite}
.av .a-d{animation:avd 2.4s ease-in infinite}
.ch{display:block;overflow:visible}
.ch *{transform-box:view-box}
.ch .c-lid{transform-origin:60px 58px;transition:transform .55s cubic-bezier(.3,1.7,.5,1)}
.ch .c-all{transform-origin:60px 104px}
.ch .c-glow,.ch .c-in{opacity:0;transition:opacity .45s}
.ch.open .c-lid{transform:translateY(-27px) scaleY(.62)}
.ch.open .c-glow,.ch.open .c-in{opacity:1}
.ch.wobble .c-all{animation:chw .9s ease-in-out infinite}
.ch.wobble .c-lid{animation:chl .9s ease-in-out infinite}
@keyframes chw{0%,100%{transform:rotate(0)}20%{transform:rotate(-3.5deg) translateY(-1px)}45%{transform:rotate(3.5deg) translateY(-2px)}70%{transform:rotate(-2deg)}}
@keyframes chl{0%,60%,100%{transform:translateY(0)}30%,45%{transform:translateY(-3px)}}
@keyframes avd{0%{transform:translateY(-4px);opacity:0}25%{opacity:1}80%{transform:translateY(20px);opacity:.9}100%{transform:translateY(26px);opacity:0}}
@keyframes avb{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,.982)}}
@keyframes avh{0%,100%{transform:translateY(0) rotate(-.5deg)}50%{transform:translateY(1.2px) rotate(.6deg)}}
@keyframes ave{0%,95%,99%,100%{transform:scaleY(1);opacity:1}96%{transform:scaleY(.3);opacity:1}96.3%,97.8%{transform:scaleY(.3);opacity:0}98%{transform:scaleY(.3);opacity:1}}
@keyframes avk{0%,95%,99%,100%{transform:scaleY(1)}97%{transform:scaleY(.12)}}
@keyframes avl{0%,96%,98.1%,100%{opacity:0}96.3%,97.8%{opacity:1}}
@keyframes avc{0%,100%{transform:skewX(-1.2deg)}50%{transform:skewX(1.4deg) scaleX(1.015)}}
@keyframes avp{0%,62%,100%{transform:translateY(0)}72%{transform:translateY(-7px)}82%{transform:translateY(0)}89%{transform:translateY(-2.5px)}95%{transform:translateY(0)}}
@keyframes avv{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes avf{0%,100%{transform:scale(1,1)}35%{transform:scale(.94,1.07)}70%{transform:scale(1.04,.95)}}
@keyframes avt{0%,100%{opacity:1}50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.av *,.ch,.ch *{animation:none!important;transition:none!important}}`;

/* ---------- drawing kit: one per call, so ids never clash ---------- */
let calls=0;
function kit(lite){let calls2=0; // lite: fewer stops, for pictures too small to show them
 const pre='v'+(calls++).toString(36)+'_',seen=new Map();let defs='';
 const def=(key,make)=>{if(!seen.has(key)){const id=pre+seen.size.toString(36);seen.set(key,id);const m=make(id);defs+=m}return`url(#${seen.get(key)})`};
 const stops=s=>s.map(([o,c,a])=>`<stop${o?` offset="${o}"`:''} stop-color="${c}"${a==null?'':` stop-opacity="${a}"`}/>`).join('');
 const geo=()=>`href="#${pre}V"`;
 const K={lite,
  // vinyl: light from upper left, soft shade, then a thin bounce of rim light at the far edge
  V:(c,s=.3)=>def('V'+c+s+K.lite,id=>`<radialGradient id="${id}" ${geo()}>${stops(K.lite?[[0,lt(c,.42)],[.45,c],[1,dk(c,s)]]:[[0,lt(c,.42)],[.38,c],[.8,dk(c,s)],[1,mix(dk(c,s),lt(c,.4),.45)]])}</radialGradient>`),
  B:c=>lite?c:def('B'+c,id=>`<radialGradient id="${id}" cx=".34" cy=".28" r=".8">${stops([[0,lt(c,.6)],[.4,c],[1,dk(c,.4)]])}</radialGradient>`), // small beads and studs
  G:(a,b,x=0,y=1,m)=>def('G'+a+b+x+y+m,id=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${stops(m?[[0,a],[.5,m],[1,b]]:[[0,a],[1,b]])}</linearGradient>`),
  glow:(c,a=.7)=>def('g'+c+a,id=>`<radialGradient id="${id}">${stops(lite?[[0,c,a*.8],[1,c,0]]:[[0,c,a],[.45,c,Math.round(a*35)/100],[1,c,0]])}</radialGradient>`),
  sym:(key,make)=>def(key,id=>`<g id="${id}">${make()}</g>`).slice(4,-1), // a drawing used many times: place it with U
  raw:(key,make)=>def(key,make),
  clip:d=>def('c'+d,id=>`<clipPath id="${id}"><path d="${d}"/></clipPath>`),
  id:()=>pre+'t'+seen.size+(calls2++),
  defs:()=>`<defs><radialGradient id="${pre}V" cx=".36" cy=".24" r=".92"/>${defs}</defs>`};
 return K}
const P=(d,f,x='')=>`<path d="${d}" fill="${f}"${x&&' '+x}/>`;
const E=(cx,cy,rx,ry,f,x='')=>rx===ry?`<circle${cx?` cx="${n(cx)}"`:''}${cy?` cy="${n(cy)}"`:''} r="${rx}" fill="${f}"${x&&' '+x}/>`:`<ellipse${cx?` cx="${n(cx)}"`:''}${cy?` cy="${n(cy)}"`:''} rx="${rx}" ry="${ry}" fill="${f}"${x&&' '+x}/>`;
const S=(d,c,w,x='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}"${x&&' '+x}/>`; // strokes inherit fill:none, round caps from the svg root
const L=s=>s; // strokes: the svg root sets fill none and round caps
const U=(ref,t)=>`<use href="${ref}" transform="${t}"/>`;
const starry=(R,r,k)=>{let d='';for(let i=0;i<k*2;i++){const a=i*Math.PI/k,q=i%2?r:R;d+=(i?'L':'M')+n(q*Math.sin(a))+' '+n(-q*Math.cos(a))}return d+'Z'};
const sunburst=(r,c,hub)=>P(starry(r,r*.66,12),c,`stroke="${c}" stroke-width="2"`)+E(0,0,n(r*.44),n(r*.44),hub);
const T=(t,s)=>`<g transform="${t}">${s}</g>`;
const tube=(d,c,w)=>L(S(d,dk(c,.36),w)+S(d,c,n(w*.72))+(w<6?'':S(d,lt(c,.42),n(w*.22),`transform="translate(${n(-w*.18)} ${n(-w*.12)})"`)));
const o=v=>`opacity="${v}"`;
const flip=s=>T('matrix(-1 0 0 1 200 0)',s);
const twin=(K,s)=>{const id=K.id();return`<g id="${id}">${s}</g><use href="#${id}" transform="matrix(-1 0 0 1 200 0)"/>`}; // a thing and its mirror image
// a bubbly outline: rounded bumps marching along an ellipse
function bumps(cx,cy,rx,ry,k,a0=0,a1=360,puff=.58){let d='',px,py;for(let i=0;i<=k;i++){const a=(a0+(a1-a0)*i/k)*Math.PI/180,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a);if(!i)d=`M${n(x)} ${n(y)}`;else{const r=n(Math.hypot(x-px,y-py)*puff);d+=`A${r} ${r} 0 0 1 ${n(x)} ${n(y)}`}px=x;py=y}return d}
const spark=(x,y,r,c='#fff',a=1)=>P(`M${x} ${n(y-r)}Q${x} ${y} ${n(x+r)} ${y}Q${x} ${y} ${x} ${n(y+r)}Q${x} ${y} ${n(x-r)} ${y}Q${x} ${y} ${x} ${n(y-r)}Z`,c,a<1?o(a):'');

/* ---------- head and face ---------- */
const HEAD='M100 47C128 47 146 66 147.5 92C149 118 129 134.5 100 134.5C71 134.5 51 118 52.5 92C54 66 72 47 100 47Z';
function eyes(K,look,a){
 const ink=look.head==='greathelm'?'#ffe6a6':'#2a1523';
 if(look.mood==='joy')return S('M71 103Q80.5 90 90 103M110 103Q119.5 90 129 103',ink,3.6); // eyes squeezed shut with delight
 const c=EYE[look.eyes]||EYE.brown,iris=K.raw('iris',id=>`<linearGradient id="${id}" x2="0" y2="1"><stop offset=".1" stop-color="#22121f"/><stop offset=".5" stop-color="${dk(c,.3)}"/><stop offset=".95" stop-color="${mix(c,'#ffe9a8',.38)}"/></linearGradient>`),calm=look.mood==='calm';
 const ball=K.sym('eye'+ink,()=>E(0,0,8.3,9.5,'#fffaf4')+E(0,-.2,8,9,iris)+E(0,.4,3.7,4.7,'#1c0f1c')+E(-2.4,-3.6,2.8,2.8,'#fff')+E(2.6,4,1.4,1.4,'#fff',o(.85)));
 const lids=calm&&look.head!=='greathelm'?P('M70.5 99.5C71.5 89 89.5 89 90.5 99.5Q80.5 94 70.5 99.5ZM109.5 99.5C110.5 89 128.5 89 129.5 99.5Q119.5 94 109.5 99.5Z',(SKIN[look.skin]||SKIN.honey)[0])+S('M71 99.5Q80.5 94 90 99.5M110 99.5Q119.5 94 129 99.5',ink,2.7):S('M71.5 98.4C73.5 90 85.5 89.5 88.9 96.5M128.5 98.4C126.5 90 114.5 89.5 111.1 96.5','#2a1523',2.7);
 return`<g class="a-e">${U(ball,'translate(80.8 101)')+U(ball,'translate(119.2 101)')+lids}</g>`+(a?`<path class="a-l" opacity="0" d="M72 101Q80.5 109 89 101M111 101Q119.5 109 128 101" stroke="${ink}" stroke-width="3"/>`:'')}
function faceOf(K,look,a,hat){
 const[sk,sh]=SKIN[look.skin]||SKIN.honey,hc=HAIRC[look.hairColor]||HAIRC.espresso,dark=lum(sk)<.45,m=look.mood;
 const blush=K.glow(dark?'#f0603f':'#ff6f6a',dark?.5:.55),brow=look.hairColor==='silver'?'#8d93a8':dk(hc,.15);
 return E(70,114,11,7.5,blush)+E(130,114,11,7.5,blush)
 +eyes(K,look,a)
 +S(m==='joy'?(hat?'M72 87Q79 81.5 87 85M113 85Q121 81.5 128 87':'M71 83Q79 76 88 81M112 81Q121 76 129 83'):m==='calm'?'M71 87.5Q79 83 87 86M113 86Q121 83 129 87.5':'M72 86Q79 80.5 87 84M113 84Q121 80.5 128 86',brow,3.2)
 +E(100,111,4.6,3.1,sh,o(.55))+E(98.9,109.6,1.7,1.1,lt(sk,.7),o(.8))}
function mouth(sh,m){const c=dk(mix('#8c2336',sh,.2),.3);
 if(m==='calm')return S('M92.5 118.5Q100 124.5 107.5 118.5',c,2.8);
 if(m==='joy')return P('M88 116Q100 119.5 112 116Q111 130 100 130Q89 130 88 116Z',c)+P('M90 117.2Q100 120 110 117.2L109.6 119.6Q100 122 90.4 119.6Z','#fff')+P('M93 126.5Q100 121 107 126.5Q104 130 100 130Q96 130 93 126.5Z','#ff8d8a');
 return P('M91.5 117.5Q100 120.5 108.5 117.5Q107.5 126 100 126Q92.5 126 91.5 117.5Z',c)+P('M95 123.6Q100 119.8 105 123.6Q103 126 100 126Q97 126 95 123.6Z','#ff8d8a')}
// small everyday extras, open to everyone from the start
const glasses=(arms,c)=>S((arms?'M53 97L67 99M133 99L147 97':'')+'M93.5 101Q100 96.5 106.5 101',c,2.6)+[80.5,119.5].map(x=>E(x,102,13.2,13.2,'#fff',`fill-opacity=".14" stroke="${c}" stroke-width="2.6"`)).join('')+S('M73 95Q75 92 78.5 91.5M112 95Q114 92 117.5 91.5','#fff',2,o(.8));
const hearingaid=(K,look)=>{const[sk,sh]=SKIN[look.skin]||SKIN.honey; // hugs the back of the ear, with a clear tube curling in
 return(['long','bob','locs'].includes(look.hair)?E(150,103,8,9,K.V(sk,.21))+E(150.5,104,3.6,5,sh,o(.5)):'')+S('M151 95C145 92 143.5 98 147 103','#dff4ff',2)+S('M151 95C156 92.5 160 98 157 107.5','#12707f',6.4)+S('M151 95C156 92.5 160 98 157 107.5','#35b8c4',4.4)+S('M153.5 95Q157 96.5 157 100','#d5fbff',1.4)+E(147,103.5,2.4,2.4,'#35b8c4')};
function beard(K,look){
 const b=look.beard;if(!b||b==='none')return'';
 const hc=HAIRC[look.hairColor]||HAIRC.espresso,f=K.V(hc),hi=lt(hc,.4);
 const tash=P('M100 114.5C94 110.5 84.5 112.5 80 119C86 122.5 95 121.5 100 118.5C105 121.5 114 122.5 120 119C115.5 112.5 106 110.5 100 114.5Z',K.G(lt(hc,.16),dk(hc,.12)));
 const side='M51.5 94C54 108 60 119 72 121C80 122 84 116 90 114.5H110C116 116 120 122 128 121C140 119 146 108 148.5 94',hl=d=>L(S(d,hi,2.4,o(.38)));
 if(b==='goatee')return P('M87 120C85 132 90 141 100 142C110 141 115 132 113 120Z',K.G(hc,dk(hc,.35)))+tash;
 if(b==='short')return P(side+'C152 120 132 139 100 139C68 139 48 120 51.5 94Z',f)+hl('M66 126Q74 133 85 135')+tash;
 if(b==='full')return P(side+'A9 9 0 0 1 145 111A9.5 9.5 0 0 1 137 126A10 10 0 0 1 124 138A10.5 10.5 0 0 1 108 145A11 11 0 0 1 92 145A10.5 10.5 0 0 1 76 138A10 10 0 0 1 63 126A9.5 9.5 0 0 1 55 111A9 9 0 0 1 51.5 94Z',f)+hl('M66 125Q71 134 82 139M112 139Q121 136 127 130')+tash;
 return P(side+'C152 120 140 134 132 145C125 158 114 170 101 178C88 172 76 158 68 145C60 134 48 120 51.5 94Z',f)+hl('M68 128Q72 142 85 154M89 138Q90 154 98 166M116 138Q114 150 107 160')+tash}

/* ---------- hair: back (behind everything), drape (over the chest, under the chin), front ---------- */
function hair(K,look){
 const c=HAIRC[look.hairColor]||HAIRC.espresso,f=K.G(lt(c,.2),dk(c,.3),0,1,c),bk=K.G(dk(c,.12),dk(c,.42)),hi=lt(c,.5),dim=lum(c)<.3,rim=s=>dim?s.replace(/ fill="url[^"]*"/,m=>m+` stroke="${K.raw('rim',id=>`<radialGradient id="${id}" cx="100" cy="98" r="58" gradientUnits="userSpaceOnUse"><stop offset=".8" stop-color="#b9b6ea" stop-opacity="0"/><stop offset=".97" stop-color="#b9b6ea" stop-opacity=".62"/></radialGradient>`)}" stroke-width="1.8"`):s,R=(back,front,drape='')=>({back:rim(back),front:back&&/^c(url|oil)y$/.test(look.hair)?front:rim(front),drape}); // dark hair gets a thin moonlit edge
 const shine=(d,w=4,a=.42)=>L(S(d,hi,w,o(a)));
 switch(look.hair){
 case'bald':return R('','');
 case'swoop':return R('',P('M53 103C43 90 43 66 58 52C66 38 92 31 112 36C140 38 158 62 151 86C150 93 149 98 147 103C146 92 143 82 136 75C128 68 119 65 112 64C104 78 84 88 62 87C56 91 54 96 53 103Z',f)+shine('M62 66C70 52 88 45 106 47')+L(S('M112 64C120 60 128 60 136 66',dk(c,.35),2,o(.5))));
 case'curly':{const cap=bumps(100,86,49,43,10,172,368,.6)+'C146 88 140 82 134 80A9 9 0 0 1 118 78A10 10 0 0 1 100 76A10 10 0 0 1 82 78A9 9 0 0 1 66 81C59 84 53 90 51 93Z';
  return R(P(bumps(100,92,52,46,13,150,390,.6)+'Z',bk),P(cap,f)+L(S('M64 66a8 8 0 0 1 11 -8M84 52a8 8 0 0 1 12 -3M108 50a8 8 0 0 1 12 3M128 62a8 8 0 0 1 8 8M76 72a7 7 0 0 1 10 -5M100 64a7 7 0 0 1 11 0',hi,3,o(.5))+''))}
 case'coily':{const cap=bumps(100,80,58,51,17,158,382,.62)+'C150 92 146 82 137 77A6 6 0 0 1 126 74A6 6 0 0 1 114 72A6.5 6.5 0 0 1 100 71A6.5 6.5 0 0 1 86 72A6 6 0 0 1 74 74A6 6 0 0 1 63 77C54 82 50 92 47 100Z';
  return R(P(bumps(100,84,62,56,22,0,360,.62)+'Z',bk),P(cap,K.V(c))+L(S('M62 56a5 5 0 0 1 7 -5M78 44a5 5 0 0 1 8 -3M98 38a5 5 0 0 1 8 1M118 44a5 5 0 0 1 7 4M74 60a5 5 0 0 1 8 -3M92 53a5 5 0 0 1 8 -1M112 58a5 5 0 0 1 7 3M134 60a5 5 0 0 1 5 6M56 74a5 5 0 0 1 5 -6',hi,2.6,o(.5))))}
 case'braids':{const plait=x=>{let s='';[[0,150,9],[1.5,162,8.6],[2,173.5,8],[1,184,7.2]].forEach(([dx,y,r])=>{s+=P(`M${n(x+dx)} ${n(y-8)}C${n(x+dx-r*1.4)} ${n(y-9)} ${n(x+dx-r*1.3)} ${n(y+4)} ${n(x+dx)} ${n(y+8)}C${n(x+dx+r*1.3)} ${n(y+4)} ${n(x+dx+r*1.4)} ${n(y-9)} ${n(x+dx)} ${n(y-8)}Z`,f)+L(S(`M${n(x+dx-r*.55)} ${n(y-3)}q1 4 4 6`,hi,1.8,o(.5)))});return s+P(`M${x-3} 194C${x-8} 202 ${x-3} 209 ${x+1} 210C${x+6} 208 ${x+8} 201 ${x+4} 194Z`,f)+P(`M${x-5} 189.5h11a2.6 2.6 0 0 1 0 5.2h-11a2.6 2.6 0 0 1 0 -5.2Z`,'#ff7a6b')};
  const d=T('rotate(5 60 130)',P('M50 108C46 122 48 138 60 148C68 144 70 130 66 112Z',f)+plait(60));
  return R(P('M100 40C140 40 158 70 152 108C150 126 130 132 100 132C70 132 50 126 48 108C42 70 60 40 100 40Z',bk),P('M51 106C42 86 48 42 100 40C152 42 158 86 149 106C147 92 140 78 100 66C60 78 53 92 51 106Z',f)+shine('M60 72Q68 54 86 48M116 48Q132 54 140 70',3.6)+L(S('M100 41V65',dk(c,.45),2,o(.55))),twin(K,d))}
 case'locs':{const lk=(d,w=10)=>S(d,dim?lt(c,.24):dk(c,.4),w)+S(d,c,w-3)+S(d,dk(c,.45),w-4,`stroke-dasharray="1.4 6" stroke-linecap="butt" ${o(.45)}`)+S(d,hi,2,`transform="translate(-1.6 0)" ${o(.38)}`);
  return R(L(lk('M56 80C42 110 46 136 42 158M144 80C158 110 154 136 158 158M74 90V174M126 90V174')+lk('M65 80C53 116 60 146 57 170M135 80C147 116 140 146 143 170')),
   P('M52 102C42 78 54 40 100 38C146 40 158 78 148 102C147 88 138 74 100 70C62 74 53 88 52 102Z',K.G(dk(c,.1),dk(c,.35)))+L([['M100 42C92 50 88 62 88 76M100 42C108 50 112 62 112 76'],['M88 43C74 50 68 62 67 82M112 43C126 50 132 62 133 82'],['M72 50C58 60 52 78 51 104M128 50C142 60 148 78 149 104']].map(([d])=>lk(d,10)).join('')))}
 case'long':return R(P('M100 38C146 38 160 72 156 108C154 134 162 150 158 172C150 184 126 186 100 184C74 186 50 184 42 172C38 150 46 134 44 108C40 72 54 38 100 38Z',bk)+L(S('M54 120Q52 150 54 172M146 120Q148 150 146 172',hi,2.6,o(.25))),
   P('M54 122C44 112 40 80 54 58C64 43 84 37 104 38C132 39 152 56 156 84C158 102 154 116 146 122C149 104 145 88 130 77C118 71 108 64 104 58C98 72 78 78 66 84C54 92 52 106 54 122Z',f)+shine('M58 74Q66 54 86 48M120 50Q138 58 144 74'));
 case'bob':return R(P('M100 38C148 38 162 76 156 116C155 134 146 143 130 140H70C54 143 45 134 44 116C38 76 52 38 100 38Z',bk),
   P('M55 126C44 118 40 84 52 62C62 45 82 38 100 38C118 38 138 45 148 62C160 84 156 118 145 126C147 110 147 94 141 82C134 87 126 86 121 81C114 87 105 87 100 81C95 87 86 87 79 81C74 86 66 87 59 82C53 94 53 110 55 126Z',f)+shine('M58 70Q66 52 88 47M112 47Q126 49 136 58'));
 case'bun':return R(E(100,30,21,18,K.V(c))+L(S('M88 24Q96 16 108 20M86 32Q98 24 114 30',hi,2.6,o(.42))),P('M52 102C44 80 52 44 100 41C148 44 156 80 148 102C146 86 134 71 100 69C66 71 54 86 52 102Z',f)+P('M84 42Q100 36 116 42Q117 48 100 47Q83 48 84 42Z','#f6b73c')+shine('M60 76Q66 58 82 51M118 51Q132 57 139 72',3.6));
 case'covered':{const k=CLOTH[look.hairColor]||CLOTH.espresso,v=K.V(k),fold=dk(k,.32);
  return R(P('M62 100C44 130 50 160 62 168C84 176 116 176 138 168C150 160 156 130 138 100Z',K.G(dk(k,.15),dk(k,.4))),
   `<path fill-rule="evenodd" d="M100 36C140 35 157 64 155 98C154 118 150 136 136 146C122 155 84 156 68 148C50 138 46 118 45 98C43 64 60 35 100 36ZM100 68C76 68 62 82 61 102C60 122 78 133 100 133C122 133 140 122 139 102C138 82 124 68 100 68Z" fill="${v}"/>`
   +L(S('M100 67.5C76 67.5 61 82 60.5 102C60 123 78 134 100 134C122 134 140 123 139.5 102C139 82 124 67.5 100 67.5Z',fold,2.6,o(.4))+S('M58 128C74 146 104 150 134 138M66 138C82 151 112 153 132 146',fold,2.4,o(.45))+S('M58 74Q68 52 92 46',lt(k,.7),4.5,o(.5))+S('M118 46Q136 54 144 76',fold,2.2,o(.35))),'')}
 default:return R('',P('M52 104C44 92 42 72 55 56C64 43 80 36 96 40C108 34 134 40 145 58C156 74 155 92 148 104C147 92 145 83 139 75C131 80 121 78 114 72C106 80 92 80 83 73C77 80 68 82 62 79C56 86 53 95 52 104Z',f)+shine('M60 68Q68 52 86 49')+shine('M114 49Q126 50 134 58',3,.3))}}

/* ---------- things for the head. cover: hat hides the crown, wrap hides all but the fringe, full hides the face ---------- */
const HATCLIP='M54 62C30 74 24 104 24 140V262H176V140C176 104 170 74 146 62L100 54Z';
const HEADS={
 headscarf(K){const c='#f3e4c8',f=K.V(c,.2),s='#4d86b8',fold=dk(c,.35);
  return{cover:'wrap',back:P('M54 70C38 110 36 150 44 172C70 182 130 182 156 172C164 150 162 110 146 70Z',K.G(dk(c,.14),dk(c,.36))),
  front:P('M100 36C144 35 158 68 156 100C155 122 160 140 163 154C156 164 144 164 137 158C142 140 146 120 143 100C139 84 122 75 100 75C78 75 61 84 57 100C54 120 58 140 63 158C56 164 44 164 37 154C40 140 45 122 44 100C42 68 56 35 100 36Z',f)
  +L(S('M41 146Q51 154 61 150M159 146Q149 154 139 150',s,3.4)+S('M42.5 139Q51 146 59.5 143M157.5 139Q149 146 140.5 143',s,1.8,o(.7))+S('M50 104C48 120 50 132 48 140M150 104C152 120 150 132 152 140',fold,2,o(.4))+S('M66 60Q74 46 94 43','#fff',4.5,o(.7))+S('M118 44Q134 50 142 64',fold,2,o(.3)))
  +tube('M46 79C58 62 78 58 100 58C122 58 142 62 154 79','#a8623a',7.5)+L(S('M58 70l3 5M72 63.5l2 5M88 60l1 5M112 60l-1 5M128 63.5l-2 5M142 70l-3 5','#5e2f22',1.6,o(.6)))}},
 hood(K){const c='#a9714a',f=K.V(c),fold=dk(c,.4);
  return{cover:'wrap',snug:1,back:P('M100 58C78 58 66 66 60 74C40 110 44 150 56 160C84 168 116 168 144 160C156 150 160 110 140 74C134 66 122 58 100 58Z',K.G('#5d3a2e','#3e2428')),
  front:`<path fill-rule="evenodd" d="M104 25C112 30 122 35 134 44C154 60 159 88 156 110C154 130 160 144 158 154C140 166 116 170 100 170C84 170 60 166 42 154C40 144 46 130 44 110C41 80 52 54 74 42C86 36 96 34 104 25ZM100 66C74 66 58 82 57 104C56 124 74 138 100 138C126 138 144 124 143 104C142 82 126 66 100 66Z" fill="${f}"/>`
  +L(S('M100 65C73 65 57 82 56 104C55 125 73 139 100 139C127 139 145 125 144 104C143 82 127 65 100 65Z',lt(c,.42),4)+S('M100 68.5C76 68.5 60 83 59 104C58 122 75 135.5 100 135.5C125 135.5 142 122 141 104C140 83 124 68.5 100 68.5Z',fold,2.4,o(.45))+S('M56 146Q76 158 100 159M144 146Q132 154 118 157',fold,2.2,o(.35))+S('M60 66Q68 52 84 46',lt(c,.6),4.5,o(.5))+S('M112 40Q134 50 144 74',fold,2.2,o(.3)))
  +tube('M94 143Q86 152 88 160M106 143Q114 152 112 160','#f0d9a8',3.4)+E(88,162,3.4,3.4,'#e8b04a')+E(112,162,3.4,3.4,'#e8b04a')}},
 laurel(K){const leaf=(k,f)=>K.sym('lf'+k,()=>P('M0 0C-6 -4 -6.5 -12 0 -18C6.5 -12 6 -4 0 0Z',f)+S('M0 -3V-12','#eaf6b4',1.2,o(.6))),a=leaf('a',K.G('#d6e98a','#4f9a55',1,1)),b=leaf('b',K.G('#a6d56e','#36804f',1,1));let s=S('M49 92C50 66 74 50 98 51','#4d8a4c',3);
  [[49,88,-34],[50,77,-14],[55,67,6],[63,59,24],[74,53,40],[86,50,56]].forEach(([x,y,r])=>s+=U(b,`translate(${x} ${y}) rotate(${r-26})`)+U(a,`translate(${x+1} ${y+1}) rotate(${r+42})`));
  return{cover:'none',back:'',front:twin(K,s)+E(100,51,4,4,K.B('#f2b63c'))+E(93.5,53,3,3,K.B('#e8574f'))+E(106.5,53,3,3,K.B('#e8574f'))}},
 lilies(K){const vine='#4f9a55',lily=K.sym('lily',()=>{const f=K.G('#ffffff','#ffc3d4');let d='';for(let i=0;i<6;i++){const a=i*Math.PI/3,p=(q,t)=>n(q*Math.sin(a+t))+' '+n(-q*Math.cos(a+t));d+=`M0 0C${p(7,-.75)} ${p(12,-.42)} ${p(15.5,0)}C${p(12,.42)} ${p(7,.75)} 0 0Z`}
   return P(d,f,'stroke="#f0a9c0" stroke-width=".7"')+S('M0 0L-3 -6.5M0 0L4 -5.5M0 0L6 1.5','#e2b13a',1.3)+E(-3,-7,1.5,1.5,'#f29a2e')+E(4.4,-6,1.5,1.5,'#f29a2e')+E(6.6,1.6,1.5,1.5,'#f29a2e')+E(0,0,2.6,2.6,'#dbe88a')});
  const s=S('M48 92C49 66 74 51 100 51',vine,3.2)+P('M48 90C38 84 37 74 41 68C49 72 52 82 48 90ZM60 62C52 56 52 46 58 42C65 47 66 56 60 62ZM84 54C78 45 81 36 88 33C93 40 91 50 84 54ZM47 80C54 82 58 90 55 97C48 95 45 87 47 80Z',K.G('#a6d56e','#36804f'))+U(lily,'translate(51 77) rotate(-52) scale(.82)')+U(lily,'translate(72 55) rotate(-24)');
  return{cover:'none',back:'',front:twin(K,s)+U(lily,'translate(100 47) scale(1.15)')}},
 veil(K){const d='M100 33C145 32 159 66 158 100C157 124 163 144 166 160C148 171 122 173 100 173C78 173 52 171 34 160C37 144 43 124 42 100C41 66 55 32 100 33Z';
  return{cover:'veil',clip:d,back:E(100,96,74,74,K.glow('#ffe39a',.9)),front:E(100,100,50,44,K.glow('#ffb84d',.34))
  +P(d,K.raw('veil',id=>`<radialGradient id="${id}" cx=".5" cy=".5" r=".62"><stop offset=".42" stop-color="#fff3d6" stop-opacity=".05"/><stop offset=".72" stop-color="#fbf6ff" stop-opacity=".4"/><stop offset="1" stop-color="#e6dffc" stop-opacity=".9"/></radialGradient>`),'stroke="#fff" stroke-opacity=".75" stroke-width="1.6"')
  +S('M50 104C50 128 46 144 44 160M60 128C60 146 57 158 56 166M150 104C150 128 154 144 156 160M140 128C140 146 143 158 144 166M58 66Q66 48 86 42','#fff',2.6,o(.6))+tube('M46 77C58 60 78 56 100 56C122 56 142 60 154 77','#f0bd4e',6)+E(100,56,4.4,4.4,K.B('#fff3cf'))}},
 helmet(K){const g='#f4b942',f=K.V(g,.42);
  return{cover:'hat',noEars:1,back:P(bumps(100,66,52,56,17,170,370,.57)+'Z',K.G('#ff7a5c','#a3233f',0,1,'#e0413f'))+L(S('M62 40l8 10M78 23l6 13M100 15v14M122 23l-6 13M138 40l-8 10','#8d1c38',2.4,o(.35))+S('M54 56C62 26 82 20 96 18','#ffc3a6',3,o(.55))),
  front:P('M54 106C40 80 46 34 100 32C154 34 160 80 146 106C148 116 146 126 140 130C133 126 130 116 131 104C132 90 128 82 118 80C110 79 104 82 100 88C96 82 90 79 82 80C72 82 68 90 69 104C70 116 67 126 60 130C54 126 52 116 54 106Z',f)
  +L(S('M69 103C68 90 72 82 82 80C90 79 96 82 100 88C104 82 110 79 118 80C128 82 132 90 131 103',lt(g,.65),3)+S('M50 78C66 66 84 64 100 70C116 64 134 66 150 78',dk(g,.42),2.4,o(.5))+S('M60 62Q68 46 84 41','#fffbe6',5,o(.8)))
  +tube('M56 62C62 40 80 30 100 30C120 30 138 40 144 62',lt(g,.1),6)+P('M96 33h8l3 28q-7 8 -14 0Z',K.G(lt(g,.5),dk(g,.15)))+E(100,54,4,4,K.B('#e34b5a'))
  +E(60,96,3,3,'#fff0b8')+E(140,96,3,3,'#fff0b8')}},
 crown(K){const g='#f6bd3e',f=K.V(g,.4);
  return{cover:'none',back:'',front:P('M57 72C54 56 50 46 51 38C60 42 66 48 70 52C72 42 78 34 81 28C88 34 91 42 93 47C95 38 98 28 100 22C102 28 105 38 107 47C109 42 112 34 119 28C122 34 128 42 130 52C134 48 140 42 149 38C150 46 146 56 143 72C130 64 70 64 57 72Z',f)
  +L(S('M58 69C72 61 128 61 142 69',dk(g,.36),7.5)+S('M58 68C72 60 128 60 142 68',lt(g,.3),5)+S('M62 54Q62 50 59 46M82 48Q83 42 82 37','#fff8dc',2.6,o(.8)))
  +[[51,37],[81,27],[100,21],[119,27],[149,37]].map(([x,y])=>E(x,y,4,4,K.B('#ffdc7a'))).join('')+E(100,62,5,4.4,K.B('#e34b5a'))+E(98.5,60.5,1.4,1.2,'#fff',o(.8))+E(78,63.5,3.4,3.2,K.B('#4aa3e0'))+E(122,63.5,3.4,3.2,K.B('#4aa3e0'))}},
 strawhat(K){const c='#f0c469',f=K.V(c),ln=dk(c,.3);
  return{cover:'hat',back:P('M34 74C34 62 66 56 100 56C134 56 166 62 166 74C166 84 134 86 100 86C66 86 34 84 34 74Z',dk(c,.45)),
  front:P('M34 72C32 62 52 58 64 58H136C148 58 168 62 166 72C164 84 136 88 100 86C64 88 36 84 34 72Z',K.G(lt(c,.35),dk(c,.2)))+P('M62 64C60 40 74 24 100 24C126 24 140 40 138 64C126 72 74 72 62 64Z',f)
  +L(S('M44 72C64 80 136 80 156 72M50 66Q54 64 60 64M140 64Q148 64 151 67',ln,1.8,o(.4))+S('M70 44C80 36 120 36 130 44M66 52C80 44 120 44 134 52M80 33C90 28 110 28 120 33',ln,1.6,o(.3))+S('M74 42Q80 32 92 30','#fff8e0',4.5,o(.7)))
  +P('M62 56C76 65 124 65 138 56L138.5 65C126 74 74 74 61.5 65Z',K.G('#f0685c','#b93551'))+E(132,61,5,5,'#fff6e6')+E(132,61,2,2,'#f6b73c')}},
 greathelm(K){const c='#b9c6d8',f=K.V(c,.4),g='#f2ba4a';
  return{cover:'full',back:'',front:P('M100 34C138 34 154 58 154 92C154 116 150 134 140 142C128 150 72 150 60 142C50 134 46 116 46 92C46 58 62 34 100 34Z',f)
  +P('M59 92C72 87 128 87 141 92C146 94 147 110 141 113C128 118 72 118 59 113C53 110 54 94 59 92Z','#231a33')+'<!--eyes-->'
  +P('M96 36Q100 34 104 36L105.5 88Q100 87 94.5 88ZM95 116.5Q100 117 105 116.5L104 147Q100 148 96 147Z',K.G(lt(g,.35),dk(g,.18)))
  +L(S('M57 90C72 84 128 84 143 90M57 115C72 121 128 121 143 115',dk(g,.3),5.5)+S('M57 89.5C72 83.5 128 83.5 143 89.5M57 114.5C72 120.5 128 120.5 143 114.5',lt(g,.25),3.4)+S('M60 72Q66 52 84 44','#fff',5.5,o(.75))+S('M148 84Q148 118 138 134','#f4f8ff',2.4,o(.5)))
  +[[72,128],[80,130],[76,136],[128,128],[120,130],[124,136]].map(([x,y])=>E(x,y,2,2,'#2f2740',o(.75))).join('')+[[60,78],[140,78]].map(([x,y])=>E(x,y,2.6,2.6,'#ffe6a6')).join('')}},
 beanie(K){const c='#e5566a',f=K.V(c),w=K.V('#fff3e2',.16);
  return{cover:'hat',back:'',front:P(bumps(100,22,14,13,9,0,360,.62)+'Z',w)+P('M53 74C48 46 70 28 100 28C130 28 152 46 147 74C130 66 70 66 53 74Z',f)
  +L(S('M80 34C70 42 66 54 66 66M100 30V62M120 34C130 42 134 54 134 66M90 31C84 42 82 52 82 64M110 31C116 42 118 52 118 64',dk(c,.38),2,o(.28))+S('M62 56Q66 44 78 37','#ffd3cc',4.5,o(.65))+S('M62 60l5 -5 6 4 6 -5 7 3 7 -4 7 3 7 -3 7 4 7 -3 6 5 6 -4 5 5','#fff3e2',2.8))
  +P('M50 70C64 60 136 60 150 70C155 74 154 86 148 86C132 78 68 78 52 86C46 86 45 74 50 70Z',w)+L(S('M62 67v11M74 64.5v11M87 63v11M100 62.5v11M113 63v11M126 64.5v11M138 67v11','#c9a99a',2,o(.45)))}}};

/* ---------- arms and hands. Drawn for the viewer's left; the other side is mirrored ---------- */
const ARM={rest:'M84 136C71 137 63 151 57 169C54 179 58 186 66 187C74 188 78 184 80.5 177C83 168 91 160 92 148C92 141 89 136 84 136Z',hold:'M84 136C70 137 58 147 45 158C38 164 40 174 47 179C54 184 62 183 67 177C75 169 91 163 92 149C92 141 89 136 84 136Z'};
const CUFF={rest:'M57.5 178Q66 187 78 181',hold:'M50 157Q61 161 66 175'};
function fist(K,look){const[sk,sh]=SKIN[look.skin]||SKIN.honey; // a closed mitten: palm, two soft dents, thumb wrapped across the front
 return`<use href="${K.sym('fist',()=>P('M-12 0C-12.5 -8 -7 -12.5 .5 -12.5C8.5 -12.5 13 -7 12.5 .5C12 8.5 7 12.5 -.5 12.5C-8 12.5 -11.5 7 -12 0Z',K.V(sk,.21))+L(S('M-11.2 3.5Q-7 2.5 -3.5 4M-8.5 8.5Q-5 7.5 -2 8.5',sh,1.6,o(.55))+S('M9 -2.5C5 1 -1 1.2 -5.5 -.5',sh,3,o(.45)))+P('M10.5 -6.5C10 -10 5 -10.5 0 -9.5C-5 -8.5 -8.5 -6.5 -8 -3.5C-7.5 -.5 -3 .5 1 -.2C6 -1 11 -3 10.5 -6.5Z',K.V(sk,.21)))}"/>`}
const openHand=(K,look)=>{const[sk,sh]=SKIN[look.skin]||SKIN.honey;return P('M59 182C52 187 50.5 196 56 202C61 207 71 206 75.5 200C79 195 79 187 75 182Z',K.V(sk,.21))+P('M72 185C78 184 83.5 188 83 193.5C82 198.5 75 198 71.5 193Z',K.V(sk,.21))+L(S('M61.5 203Q60 199.5 61 197M67.5 204Q66 200.5 67 198',sh,1.5,o(.5)))};

/* ---------- bodies ---------- */
const TUNIC='M84 130C73 136 70 148 68 162C66 180 61 198 60 208C64 217 84 220 100 220C116 220 136 217 140 208C139 198 134 180 132 162C130 148 127 136 116 130Z';
const ROBE='M84 130C73 136 70 148 68 162C65 184 59 204 56 220C62 230 82 233 100 233C118 233 138 230 144 220C141 204 135 184 132 162C130 148 127 136 116 130Z';
const rope=(c,y=180)=>tube(`M66.5 ${y}Q100 ${y+10} 133.5 ${y}`,c,6);
const BODIES={
 tunic(K){const c='#f4e6ca';return{sleeve:c,cuff:'#d9a066',main:P(TUNIC,K.V(c))+L(S('M62 206Q100 220 138 206','#d9a066',3.2)+S('M84 190Q82 204 80 212M104 192V214M120 188Q122 202 124 210',dk(c,.4),2,o(.28))+S('M88 134Q100 158 112 134',dk(c,.3),2.6,o(.5))),belt:rope('#a8643c')+tube('M94 186Q90 196 91 204M98 187Q99 196 97 206','#a8643c',3.4)}},
 coat(K){const cs=['#ee5a52','#f79a3a','#f9d24f','#4dba83','#3f9de0','#8d62d6'],cl=K.clip(TUNIC);let s='';
  for(let i=0;i<10;i++){const x=70.5+i*6.6,b=54+i*10.2;s+=S(`M${n(x)} 126C${n(x)} 150 ${n(b)} 190 ${n(b)} 222`,cs[i%6],11.5)}
  return{sleeve:'#3f9de0',cuff:'#f9d24f',bands:['#ee5a52','#f9d24f','#4dba83'],main:P(TUNIC,'#f79a3a')+`<g clip-path="${cl}">${s}</g>`+P(TUNIC,K.raw('sh',id=>`<radialGradient id="${id}" cx=".36" cy=".24" r=".92"><stop stop-color="#fff" stop-opacity=".32"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#2b1140" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></radialGradient>`))+L(S('M61.5 207Q100 221 138.5 207','#fff0c4',3.6)),belt:rope('#fbe3a0')+E(100,185,5,5,K.B('#f6b73c'))}},
 smock(K){const c='#4f93b8',w='#f7efe0';return{sleeve:c,cuff:w,under:P('M80 190C75 204 74 214 74 222Q87 227 98 222L100 212L102 222Q113 227 126 222C126 214 125 204 120 190Z',K.G('#5a4a58','#85707a')),main:P('M84 130C73 136 70 148 68 162C66 176 62 190 61 198C66 207 84 210 100 210C116 210 134 207 139 198C138 190 134 176 132 162C130 148 127 136 116 130Z',K.V(c))+L(S('M62.5 196Q100 211 137.5 196',w,3.4)+S('M66.5 170Q100 182 133.5 170M68 160Q100 171 132 160',w,3,o(.9)))+P('M88 130Q90 158 100 160Q110 158 112 130Z',w)+L(S('M88 134Q90 157 100 159.5Q110 157 112 134',dk(c,.35),2.4)+S('M95 146h10M96 152.5h8','#a8643c',2.4))+P('M106 182q12 -1 20 -4q2 10 -1 16q-9 5 -18 4q-3 -7 -1 -16Z',K.V(lt(c,.1)))+L(S('M107 185q10 0 18 -3.5',w,1.8,'stroke-dasharray="3 3.4"'))}},
 breastplate(K){const g='#f5be48',r='#cf4452';let s='';
  for(let i=0;i<7;i++){const x=66+i*11.3,y=196-Math.abs(i-3)*1.6;s+=P(`M${n(x-5.4)} ${n(y-10)}h10.8v18a5.4 6 0 0 1 -10.8 0Z`,K.G('#b56a3c','#6e3730'))+E(x,y+7,1.7,1.7,'#ffd876')}
  return{sleeve:r,cuff:'#ffd876',main:P(TUNIC,K.V(r))+s+P('M82 131C72 138 69 150 69 162C69 174 67 180 66 186C76 195 124 195 134 186C133 180 131 174 131 162C131 150 128 138 118 131Z',K.V(g,.42))
  +L(S('M70 164Q86 172 100 164Q114 172 130 164',dk(g,.4),2.4,o(.5))+S('M67 185Q100 200 133 185',lt(g,.5),4)+S('M78 150Q80 140 88 137','#fffbe6',5,o(.85))+S('M126 150Q129 162 128 174','#fff3c4',2.2,o(.6)))+T('translate(100 166)',sunburst(8.4,'#fffaf0','#f2b43c'))}},
 scribe(K){const c='#5a63b8',g='#f0c469';return{sleeve:c,cuff:g,long:1,main:P(ROBE,K.V(c))+P('M91 132C90 170 86 208 84.5 232Q100 234 115.5 232C114 208 110 170 109 132Z',K.G('#fff6e4','#d9c4b8'))+L(S('M91 134C90 170 86 208 84.5 230M109 134C110 170 114 208 115.5 230',g,3)+S('M58 218Q68 227 82 229M142 218Q132 227 118 229',g,3)+S('M74 192Q70 208 68 220M127 192Q131 208 132 220',dk(c,.4),2.2,o(.4)))+L(S('M80 172L74 190','#fff6e4',4)+S('M80.5 170L83 162','#7fb7dc',3.4)),belt:tube('M67 178Q100 188 133 178','#c65b62',7.5)+tube('M112 184Q116 196 113 208','#c65b62',5)}},
 scalemail(K){const c='#5fb7ae',p=K.raw('scale',id=>`<pattern id="${id}" width="13" height="13" patternUnits="userSpaceOnUse" x="100"><rect width="13" height="13" fill="${c}"/><g fill="${c}" stroke="${dk(c,.42)}" stroke-width="1.5">${[[0,13],[13,13],[6.5,6.5],[0,0],[13,0],[6.5,-6.5]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g><path d="M3.5 10.5q1 1.5 2.5 1.7M10 4q1 1.5 2.5 1.7" fill="none" stroke="${lt(c,.75)}" stroke-width="1.5" stroke-linecap="round"/></pattern>`);
  return{sleeve:'#4a5578',cuff:'#c9d6e6',pauldron:'#c9d6e6',main:P(TUNIC,p)+P(TUNIC,K.raw('sh',id=>`<radialGradient id="${id}" cx=".36" cy=".24" r=".92"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#1b1140" stop-opacity=".5"/><stop offset="1" stop-color="#bff" stop-opacity=".25"/></radialGradient>`))+L(S('M61 207Q100 221 139 207','#e8c264',3.6)),belt:tube('M66 179Q100 189 134 179','#7c4a3c',8)+P('M92 178h16a4 4 0 0 1 4 4v5a4 4 0 0 1 -4 4h-16a4 4 0 0 1 -4 -4v-5a4 4 0 0 1 4 -4Z',K.V('#f2bd4c'))+E(100,184.5,3,3,'#7c4a3c')}},
 wedding(K){const c='#fdf6ee',g='#eebb54';return{sleeve:c,cuff:g,long:1,main:P(ROBE,K.raw('wd',id=>`<radialGradient id="${id}" cx=".36" cy=".24" r=".95"><stop stop-color="#fff"/><stop offset=".45" stop-color="${c}"/><stop offset=".85" stop-color="#d8bfd6"/><stop offset="1" stop-color="#fbeaf2"/></radialGradient>`))+L(S('M58 217Q100 237 142 217',g,4)+S('M60 209Q100 228 140 209',g,1.8,'stroke-dasharray=".1 5"')+S('M100 150V178M84 196Q79 208 77 220M118 196Q122 208 123 220','#b99ac0',2,o(.4))+S('M86 134Q100 160 114 134',g,3.6)),belt:tube('M67 178Q100 188 133 178',g,7.5)+[[84,-1],[92,1],[100,2]].map(([x,y],i)=>E(x-4,186+y,4.6,4.6,K.B(['#f58aa0','#ffd1d8','#f58aa0'][i]))+E(x-4,186+y,1.6,1.6,'#fff2c0')).join('')+P('M77 188q-6 2 -8 -2q5 -4 8 -1ZM101 191q6 3 9 -1q-5 -4 -9 -2Z','#77b56e')}}};
/* ---------- waist: worn over any body piece ---------- */
const WAISTS={
 belt:K=>({art:tube('M66 179Q100 190 134 179','#8a4f33',11)+S('M69 180.5Q100 191 131 180.5','#e7b27c',1.4,'stroke-dasharray="3 3.4"')+P('M91 177.5h18a4 4 0 0 1 4 4v7a4 4 0 0 1 -4 4h-18a4 4 0 0 1 -4 -4v-7a4 4 0 0 1 4 -4Z',K.V('#f4bd48',.42))+T('translate(100 185)',sunburst(5.4,'#fff3c0','#e0912c'))}),
 cord:K=>{const c='#e02f3f',d='M66.5 177Q100 187 133.5 177M66 182.5Q100 193 134 182.5';return{art:S(d,'#8c1530',5.6)+S(d,c,4.2)+S(d,'#ff9a8f',3,'stroke-dasharray="1 4.2" stroke-linecap="butt"')+tube('M85 188C78 194 82 204 77 214M88 189C90 198 86 206 90 217',c,4)+P('M74 212L80 213L79 224Q75 226 71 223ZM87.5 216L93 215L95 226Q91 229 87 227Z',K.G(c,'#9c1833'))+E(86,186.5,5.4,4.8,K.B(c))+S('M82 184.5Q86 188 90 185.5','#ff9a8f',1.5)}},
 orion:K=>({art:tube('M66 178.5Q100 189.5 134 178.5','#3b3a86',9)+E(100,184,38,13,K.glow('#a9d4ff',.6))+`<g class="a-t">${[[82,185.5,9],[100,184.3,10],[118,181,9]].map(([x,y,q])=>E(x,y,q,q,K.glow('#dff0ff',.95))).join('')}</g>`+[[82,185.5,8],[100,184.3,9.5],[118,181,8]].map(([x,y,q])=>T(`translate(${x} ${y})`,P(starry(q,q*.42,4),'#fff','stroke="#fff"'))).join('')})};
const BACKS={},AURAS={}; // filled by loot packs

function sleeve(K,look,b,pose){const c=b.sleeve;let s=P(ARM[pose],'#2b1140',`transform="translate(2.5 2)" ${o(.2)}`)+P(ARM[pose],K.V(c));
 if(b.bands){const q=pose==='rest'?['M66 151Q75 160 89 160','M61 161Q71 171 84 170','M58 170Q68 179 80 177']:['M66 146Q73 158 88 163','M56 151Q61 166 77 171','M49 156Q53 171 67 177'];s+=`<g clip-path="${K.clip(ARM[pose])}">${q.map((d,i)=>S(d,b.bands[i],5.5)).join('')}</g>`}
 s+=L(S(pose==='rest'?'M69 154Q73 145 80 142':'M58 154Q66 145 76 142',lt(c,.75),3.4,o(.5)));
 s+=tube(CUFF[pose],b.cuff,5.5);
 if(b.pauldron)s+=P('M92 136C78 132 65 140 63 156C70 163 82 161 90 153Z',K.V(b.pauldron,.42))+L(S('M65 155Q78 159 89 151','#f2bd4c',2.6)+S('M70 147Q74 140 82 139','#fff',3,o(.85)));
 return s}

/* ---------- cloaks ---------- */
const CB='M80 132C58 140 42 184 35 224C44 238 70 240 100 240C130 240 156 238 165 224C158 184 142 140 120 132Z';
const cloakBase=(K,c,lin)=>P(CB,K.G(dk(lin,.32),dk(lin,.05)))+P('M80 132C58 140 42 184 35 224C40 231 48 234 56 236C58 200 66 160 84 140ZM120 132C142 140 158 184 165 224C160 231 152 234 144 236C142 200 134 160 116 140Z',K.V(c))+L(S('M49 226Q54 184 68 158M151 226Q146 184 132 158',lt(c,.5),2.4,o(.35)));
const collar='M100 152C90 152 76 158 64 158C61 148 68 137 82 131H118C132 137 139 148 136 158C124 158 110 152 100 152Z';
const clasp=(K,c='#f6bd3e',j='#e34b5a')=>E(100,149,7.4,7.4,K.V(c))+E(100,149,4,4,K.B(j))+E(98.8,147.6,1.3,1.3,'#fff',o(.85));
const tufts=(a,c)=>S(a.map(([x,y,d=-1])=>`M${x} ${y}q${d*2} 4 ${d} 8`).join(''),c,1.8,o(.6));
const CLOAKS={
 mantle(K){const c='#8d6243',hem='M80 132C58 140 42 184 34 222L41 230L46 224L53 236L60 228L69 240L78 232L89 242L100 233L111 242L122 232L131 240L140 228L147 236L154 224L159 230L166 222C158 184 142 140 120 132Z';
  return{back:P(hem,K.G('#4a2f2c','#5f3d30'),'stroke="#5f3d30" stroke-width="2.5"')+P('M80 132C58 140 42 184 34 222L41 230L46 224L53 236L59 228C60 200 66 160 84 140ZM120 132C142 140 158 184 166 222L159 230L154 224L147 236L141 228C140 200 134 160 116 140Z',K.V(c),`stroke="${dk(c,.12)}" stroke-width="2"`)+tufts([[52,196],[47,212],[58,180],[56,212],[64,164],[148,196,1],[153,212,1],[142,180,1],[144,212,1],[136,164,1]],lt(c,.5)),
  front:P('M84 128C70 131 59 145 58 158L66 155L71 164L78 155L85 163L91 153L100 159L109 153L115 163L122 155L129 164L134 155L142 158C141 145 130 131 116 128Z',K.V(lt(c,.08)),`stroke="${lt(c,.1)}" stroke-width="2.5"`)+tufts([[70,146],[78,140],[81,150],[90,144],[110,144,1],[119,150,1],[122,140,1],[130,146,1]],lt(c,.6))+tube('M90 146Q100 151 110 146','#5b3428',4)+P('M95 143.5h10a4 4 0 0 1 0 8h-10a4 4 0 0 1 0 -8Z',K.V('#f0dcb4'))}},
 troas(K){const c='#b4715a',th='#f3dcb4';return{back:cloakBase(K,c,'#6d4348')+S('M38 226l-1 5M43 230l-1 5M49 232.5l0 5M157 230l1 5M151 232.5l0 5M162 226l1 5',dk(c,.1),2)+T('rotate(-14 151 205)',P('M145 198h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z',K.V('#6f93a8'))+S('M144.5 199.5h13v13h-13Z',th,1.4,'stroke-dasharray="2 2.6"'))+S('M52 188l9 -4M50 193l9 -4M49 198l9 -4M57 182L52 202',th,1.4),
  front:P(collar,K.V(c))+P('M70 141C82 150 118 150 130 141C132 134 124 128 116 127H84C76 128 68 134 70 141Z',K.V(lt(c,.16)))+S('M67 155Q80 155.5 91 150M133 155Q120 155.5 109 150',th,1.4,'stroke-dasharray="2.6 2.6"')+E(100,149,6.4,6.4,K.V('#c08a56'))+S('M98 147.5l4 3M102 147.5l-4 3','#6e4128',1.4)}},
 travelcloak(K){const c='#5b9a62';return{back:cloakBase(K,c,'#3f6e50'),front:P(collar,K.V(c))+P('M70 141C82 150 118 150 130 141C132 134 124 128 116 127H84C76 128 68 134 70 141Z',K.V(lt(c,.12)))+L(S('M66 155Q80 156 92 150M134 155Q120 156 108 150',lt(c,.5),2,o(.5)))+clasp(K,'#c98a4e','#f0d9a8')}},
 royalcloak(K){const c='#c93a55';let s='';[[70,147],[79,140],[82,150],[92,143],[108,143],[118,150],[121,140],[130,147]].forEach(([x,y])=>s+=P(`M${x} ${y-3}q2.5 4 0 6q-2.5 -2 0 -6Z`,'#3a2a40'));
  return{back:cloakBase(K,c,'#7a2456')+L(S('M37 224Q44 233 56 235M163 224Q156 233 144 235','#fff6ea',7)),front:P(collar,K.V('#fffaf2',.14))+s+L(S('M66 157Q82 157 94 151M134 157Q118 157 106 151','#e6d2d8',2))+clasp(K)}},
 starcloak(K){const c='#4a46a8';let s='';[[46,212,3.5],[53,186,2.5],[62,168,2],[154,206,3.5],[148,180,2.5],[140,164,2],[45,224,1.8],[157,222,2]].forEach(([x,y,r])=>s+=spark(x,y,r*1.5,'#fff3c0'));
  return{back:P(CB,K.G('#2a2466','#7a4fb8',0,1,'#443a96'))+P('M80 132C58 140 42 184 35 224C40 231 48 234 56 236C58 200 66 160 84 140ZM120 132C142 140 158 184 165 224C160 231 152 234 144 236C142 200 134 160 116 140Z',K.G('#3a3796','#8f63d8',0,1,c))+`<g class="a-t">${s}</g>`+[[50,200],[58,178],[41,216],[150,194],[143,172],[159,214]].map(([x,y])=>E(x,y,1.1,1.1,'#cfe0ff')).join('')+L(S('M36 223Q44 234 56 235.5M164 223Q156 234 144 235.5','#ffd876',2.6)),
  front:P(collar,K.V(c))+spark(74,149,3.4,'#fff3c0')+spark(126,149,3.4,'#fff3c0')+E(84,142,1.2,1.2,'#cfe0ff')+E(117,143,1.2,1.2,'#cfe0ff')+L(S('M65 156.5Q82 157 93 151M135 156.5Q118 157 107 151','#ffd876',2.4))+clasp(K,'#d8e2ff','#7fd4ff')}}};

/* ---------- feet, one foot drawn at the viewer's left and mirrored ---------- */
const FOOT='M80 226C74 228 69 234 69 239C69 244 75 245 82 245C90 245 96 243 96 237V226Z';
const FEET={
 bare(K,look){const[sk,sh]=SKIN[look.skin]||SKIN.honey;return P('M80 208H95V232H80Z',K.G(dk(sk,.18),sk))+P(FOOT,K.V(sk,.21))+L(S('M73.5 241v-2M77.5 242v-2',sh,1.3,o(.6)))},
 sandals(K,look){return FEET.bare(K,look)+L(S('M69 243.5Q80 247.5 96 243','#5e2f22',4)+S('M72 236Q80 231 90 243M80 226Q88 230 95 226M86 228V236','#8f5032',3.4)+S('M73 235.5Q80 231.5 88 239','#d08a56',1.2,o(.8)))},
 boots(K){const c='#9a5a38';return P('M78 210H97V234H78Z',K.G(dk(c,.2),c,1,0))+P('M78 224C71 227 66 233 66 239C66 245 73 246 82 246C92 246 98 244 98 237V224Z',K.V(c))+L(S('M67.5 242.5Q80 247.5 97 242','#4b2630',3.6)+S('M82 222.5h9M82 227.5h9','#ffd876',2.4)+S('M71 235Q74 230 79 229',lt(c,.7),2.8,o(.6)))+P('M75.5 209C75.5 205 99.5 205 99.5 209V214C99.5 218 75.5 218 75.5 214Z',K.V('#e8c48e',.25))},
 slippers(K){const c='#8b56c8',g='#ffd876';return P('M80 208H94V232H80Z','#fff3e2')+P('M80 223C77 230 71 232 65 230.5C58 229 54 225 51 219.5C46.5 226 47 235 53 240.5C59 246 70 246 80 246C90 246 95 243 94.5 236L94 223Z',K.V(c))+S('M54 241Q61 245.5 80 245.5Q91 245.5 94 241',g,2.8)+S('M75 231.5Q85 238 94.5 231',g,3)+S('M58 236.5q4 -3.5 7 0q3 3.5 6 0',lt(c,.7),1.8,o(.8))+E(51,219.5,4,4,K.B(g))},
 snowboots(K){const c='#6fa8dc',w=K.V('#fffaf4',.16);return P('M78 210H97V234H78Z',K.G(dk(c,.25),c))+P('M77 222C69 226 64 233 64 239C64 245 73 246 82 246C92 246 98.5 244 98.5 236V222Z',K.V(c))+S('M65.5 242.5Q80 248 97.5 242','#eef4fb',4.4)+S('M81 224l10 4M91 224l-10 4M79 231l9 3','#e5566a',2.2)+S('M69 235Q72 230 77 228','#e4f3ff',2.8,o(.8))+P(bumps(87.5,212,11.5,4.5,9,0,360,.62)+'Z',w)},
 deerboots(K){const c='#c98a52';return P('M79 208H96V234H79Z',K.G(dk(c,.22),c))+P('M78 222C71 226 66 233 66 239C66 245 73 246 82 246C92 246 98 244 98 236V222Z',K.V(c))+P('M77 232C70 233 66 237 66 240C66 245 73 246 80 246C83 242 82 235 77 232Z',K.V('#5a3a3c'))+S('M73.5 233.5Q75 240 73 246','#d9a679',1.8)+[[86,229,1.9],[92,234,1.7],[86,237.5,1.5],[91,224.5,1.5]].map(([x,y,q])=>E(x,y,q,q,'#fff3dc')).join('')+P('M76 208L79 217L83 211L87.5 218L92 211L96 217L99 208Q87 203 76 208Z',K.V('#f6e3c4',.2),'stroke="#f6e3c4" stroke-width="1.5"')}};

/* ---------- main hand. The grip sits at 0,0; the fist is drawn over it ---------- */
const flame=(K,s=1)=>T(`scale(${s})`,`<g class="a-f">${P('M0 4C-13 4 -17 -8 -11 -18C-9 -14 -7 -13 -6 -14C-8 -24 -2 -32 4 -36C3 -28 8 -25 11 -18C13 -14 13 -12 13 -9C14 -2 9 4 0 4Z',K.G('#ff9a3c','#f0483e'))+P('M0 3C-8 3 -10 -5 -6 -11C-4 -9 -3 -9 -2 -10C-3 -16 1 -20 3 -23C4 -17 9 -13 9 -6C9 0 5 3 0 3Z',K.G('#ffe27a','#ffb03a'))+E(1,-3,3.6,4.6,'#fffbe0')}</g>`);
const petal=K=>K.sym('blossom',()=>P(bumps(0,0,5,5,5,-90,270,.66)+'Z','#fff0f4','stroke="#f7b3c8" stroke-width=".9"')+E(0,0,2,2,'#e8557f')+S('M0 -4.2V-2.5M3.8 -1.2L2.4 -.8M2.4 3.3L1.5 2M-2.4 3.3L-1.5 2M-3.8 -1.2L-2.4 -.8','#e8a13c',1));
const HANDS={
 staff:{r:-4,art:K=>tube('M0 68V-70C0 -96 -29 -97 -30 -75C-30 -63 -16 -61 -14 -71','#b9763f',7.5)+L(S('M-3 -34h6M-3 -29h6M-3 -24h6','#f3dcae',3))},
 sword:{r:-15,art:K=>E(0,-46,30,48,K.glow('#ffe08a',.45))+P('M-6.5 -12L-7 -70C-6 -80 -2 -86 0 -89C2 -86 6 -80 7 -70L6.5 -12Z',K.G('#ffffff','#a9bfe0',1,.2))+P('M0 -89C2 -86 6 -80 7 -70L6.5 -12H0Z','#8fa6cf',o(.45))+L(S('M0 -72V-18','#fff',2,o(.9)))+tube('M-17 -13Q0 -7 17 -13','#f4b942',7.5)+E(-17,-13,4,4,K.B('#f4b942'))+E(17,-13,4,4,K.B('#f4b942'))+tube('M0 -6V16','#8a4a4a',7)+E(0,19,5.6,5.6,K.B('#f4b942'))+E(0,-11,3.6,3.6,K.B('#58b6f0'))},
 sling:{r:0,art:K=>tube('M0 0C-9 -16 5 -22 1 -32a4 4 0 1 1 4 1','#c08a56',3.4)+tube('M0 0C-14 16 -18 28 -17 38M0 0C8 16 8 28 7 38','#c08a56',3.4)+P('M-20 35C-16 30 6 30 10 35C12 48 4 56 -5 56C-14 56 -22 48 -20 35Z',K.V('#9a5a38'))+E(-5,37,9.5,8.5,K.V('#c3c8d6'))+P('M-20 37C-14 45 4 45 10 37C12 48 4 56 -5 56C-14 56 -22 48 -20 37Z',K.V('#a9663f'))+L(S('M-15 43Q-5 50 5 43','#f0d0a0',1.6,'stroke-dasharray="2.5 3"'))},
 lamp:{r:0,art:K=>E(-22,-34,26,26,K.glow('#ffd87a',.8))+T('translate(-23 -23)',flame(K,.62))+tube('M14 -12C26 -20 24 -2 12 -4','#c4673f',5)+P('M-26 -22C-22 -25 -17 -23 -13 -19C-6 -21 6 -21 13 -17C20 -12 16 0 4 2H-8C-18 0 -21 -10 -26 -14C-29 -17 -29 -20 -26 -22Z',K.V('#d9794a'))+E(1,-18,8,3,'#8a3f34')+L(S('M-14 -13Q-10 -16 -4 -15',lt('#d9794a',.8),2.6,o(.7))+S('M-10 -6Q2 -2 13 -8','#ffd8a8',2,'stroke-dasharray=".1 4.5"'))},
 scroll:{r:-8,art:K=>P('M-16 -50H16C14 -36 17 -18 16 -2H-16C-14 -18 -17 -34 -16 -50Z',K.G('#fff6dc','#ecd2a0'))+L(S('M-9 -40H8M-9 -33H10M-9 -26H6M-9 -19H9M-9 -12H4','#a9795a',2,o(.75)))+E(9,-13,3.6,3.6,'#e0524f')+[-51,0].map(y=>tube(`M-17 ${y}H17`,'#f3dcae',9)+E(-21.5,y,4,4,K.B('#a8623a'))+E(21.5,y,4,4,K.B('#a8623a'))).join('')},
 harp:{r:-4,art:K=>T('scale(.9)',L(S('M-24 -44V4M-18 -46V7M-12 -47V8M-6 -46V6','#fff3cf',1.6))+tube('M-2 -52C6 -36 6 -10 -4 4C-10 12 -22 12 -28 4C-38 -10 -38 -36 -30 -52','#d98a3e',8.5)+tube('M-35 -44Q-16 -52 4 -44','#b96a34',6.5)+E(-31,-54,5,5,K.B('#f6bd3e'))+E(-1,-54,5,5,K.B('#f6bd3e'))+P('M-25 4Q-15 12 -6 4L-9 14Q-15 18 -22 14Z',K.V('#b96a34')))},
 trumpet:{r:-18,art:K=>tube('M0 30V-46','#f4b942',7)+E(0,31,5,3.4,K.B('#f4b942'))+P('M-3.5 -40C-4 -54 -9 -62 -17 -68H17C9 -62 4 -54 3.5 -40Z',K.V('#f6bd3e',.42))+E(0,-68,17.5,6,K.V('#ffd978'))+E(0,-68,12.5,3.6,'#8a4a35')+tube('M-5 -20H5M-5 -36H5','#ffdf8a',3.4)},
 net:{r:0,art:K=>{const m='M-4 0C-20 14 -30 34 -28 52C-16 62 8 62 20 52C22 34 14 14 4 0M-2 2C-10 20 -16 38 -14 58M1 2C2 20 0 40 -2 60M3 2C8 18 12 38 10 58M-15 14Q0 22 11 12M-23 27Q-2 36 17 25M-28 41Q-4 51 20 39',d='M-4 0C-20 14 -30 34 -28 52C-16 62 8 62 20 52C22 34 14 14 4 0Z';return P('M-10 44C-2 32 13 34 18 45C13 55 -2 57 -10 45L-19 52Q-15 45 -19 37Z',K.V('#5fc0f0'))+E(11,44,1.7,1.7,'#231a33')+P(d,'#c79a55',o(.22))+S(m,'#93652f',3.4)+S(m,'#f3dba4',1.9)+[[-27,53],[-14,59],[-1,61],[11,59],[20,53]].map(([x,y])=>E(x,y,4,4,K.B('#e06a45'))).join('')+tube('M-6 -10Q0 -16 6 -10M-5 -8L5 8','#d8b878',4)}},
 torch:{r:-10,art:K=>E(0,-50,38,40,K.glow('#ffb84a',.7))+tube('M0 34V-22','#9a5a38',8.5)+T('translate(0 -34)',flame(K))+P('M-10 -36C-6 -32 6 -32 10 -36L7 -20C4 -17 -4 -17 -7 -20Z',K.V('#7c5260'))+L(S('M-9 -33Q0 -28 9 -33M-7 -24Q0 -20 7 -24','#f2bd4c',2.6))},
 crystalsword:{r:-15,art:K=>E(0,-48,32,50,K.glow('#8fe8ff',.65))+P('M-8 -14L-9 -62Q-8 -74 0 -92Q8 -74 9 -62L8 -14Z',K.G('#c8fbff','#8a6cf0',.3,1,'#6fd2f7'))+P('M0 -92Q-8 -74 -9 -62L-3 -56L-2 -14H-8L-9 -62','#fff',o(.45))+P('M0 -92Q8 -74 9 -62L3 -56Z','#fff',o(.7))+P('M3 -56L9 -62L8 -14H2Z','#5a3fd0',o(.28))+tube('M-17 -18C-12 -8 12 -8 17 -18','#c4b2ff',7)+E(0,-12,5,5,K.B('#ff8fd0'))+tube('M0 -6V16','#4b3f8f',7)+E(0,19,5.6,5.6,K.B('#c4b2ff'))+`<g class="a-t">${spark(-15,-64,6,'#fff')+spark(16,-80,5,'#e8fbff')+spark(17,-40,4,'#fff')}</g>`},
 axe:{r:-6,art:K=>tube('M0 38V-62','#b9763f',7.5)+P('M-6 -58H7C9 -52 9 -44 7 -38H-6C-12 -36 -17 -31 -24 -27C-32 -39 -32 -57 -24 -69C-17 -65 -12 -60 -6 -58Z',K.V('#aebdd2',.4))+S('M-24.5 -66C-31 -55 -31 -41 -24.5 -30','#f4f9ff',3)+S('M-3 -52v8M2 -52v8','#6f7d99',2,o(.6))+S('M-20 -58Q-14 -53 -8 -53','#fff',2.6,o(.8))+P('M-27 -25q-3.5 5 0 6.5q3.5 -1.5 0 -6.5Z','#4fb4ee')+`<g class="a-d">${P('M-25 -13q-4.5 7 0 9q4.5 -2 0 -9Z','#4fb4ee')+E(-26,-7,1,1,'#fff')}</g>`},
 goliath:{r:-14,art:K=>P('M-9.5 -14L-9.5 -88Q-9 -98 0 -106Q9 -98 9.5 -88L9.5 -14Z',K.G('#e3e6ea','#8b93a5',1,.15))+P('M0 -106Q9 -98 9.5 -88L9.5 -14H0Z','#5f6880',o(.35))+S('M0 -88V-22','#7a8298',3.4,o(.55))+S('M-6 -84V-30','#fff',2,o(.7))+S('M9 -66l-3 2 3 2M-9.5 -44l3 2 -3 2','#6b7389',1.6,o(.7))+tube('M-19 -13H19','#a8743f',9)+tube('M0 -8V20','#5b3a35',8)+S('M-3 14l6 -3M-3 19l6 -3','#a87a5c',1.6)+E(0,25,7,6.5,K.V('#a8743f'))},
 dagger:{r:-14,art:K=>P('M-4.5 -12C-9 -24 -7 -36 0 -50C7 -36 9 -24 4.5 -12Z',K.G('#ffffff','#a9bfe0',1,.2))+P('M0 -50C7 -36 9 -24 4.5 -12H0Z','#7f97c4',o(.5))+S('M0 -40V-16','#fff',1.6,o(.9))+tube('M-10 -12Q0 -8 10 -12','#d99a4a',6)+tube('M0 -8V13','#5b3f7a',6.5)+E(0,16,4.8,4.8,K.B('#f4b942'))},
 trowel:{r:-16,art:K=>tube('M0 16V-12','#b9763f',8)+tube('M0 -12C0 -20 4 -22 2 -28','#9aa7bd',4.5)+P('M2 -72C6 -72 18 -44 18 -36C18 -29 10 -26 2 -26C-6 -26 -14 -29 -14 -36C-14 -44 -2 -72 2 -72Z',K.V('#bccadd',.36))+P('M2 -70C5 -70 11 -58 14 -49C9 -44 5 -52 0 -47C-4 -43 -7 -47 -8 -51C-5 -59 0 -70 2 -70Z',K.V('#f1e4cc',.2))+S('M-9 -35Q-8 -30 -1 -29.5','#fff',2.4,o(.85))+E(0,18,4.5,3.4,K.B('#8a4f33'))},
 almond:{r:-4,art:K=>{const f=petal(K),nut=(x,y,q)=>T(`translate(${x} ${y}) rotate(${q})`,P('M0 -7C5 -3 5 4 0 6C-5 4 -5 -3 0 -7Z',K.V('#d9a25c'))+S('M0 -3V3','#a8693a',1.2));return tube('M0 68C2 30 -2 0 0 -34C1 -56 -4 -66 -2 -88','#9c6a43',7)+tube('M0 -38C-8 -44 -14 -50 -18 -60M-1 -54C6 -60 12 -66 13 -78M0 -22C6 -26 10 -30 13 -38','#9c6a43',3.6)+P('M-10 -48C-18 -44 -24 -46 -27 -50C-20 -54 -14 -53 -10 -48ZM8 -62C15 -58 21 -59 25 -64C18 -68 12 -67 8 -62ZM-2 -78C-10 -76 -15 -79 -17 -84C-10 -86 -5 -84 -2 -78ZM11 -32C17 -29 21 -30 24 -34C19 -37 14 -36 11 -32Z',K.G('#b5dc7a','#4f9a55'))+nut(-15,-39,24)+nut(18,-51,-20)+[[-19,-65,1.25],[-2,-93,1.35],[14,-82,1.2],[-8,-55,.95],[14,-42,1],[5,-70,.9],[-9,-76,.95]].map(([x,y,q])=>U(f,`translate(${x} ${y}) scale(${q})`)).join('')}}};
const OFFS={
 torchjar:{art:K=>{const c='#c9704a',crack='M6 -36L1 -28L9 -21L3 -13L12 -6L8 2M9 -21L17 -18M3 -13L-5 -9';return E(4,-24,40,40,K.glow('#ffd35e',.75))+T('translate(4 -40) scale(.5)',flame(K))+P('M-6 -43H14C13 -38 14 -34 18 -30C29 -21 29 0 20 10C12 15 -4 15 -12 10C-21 0 -21 -21 -10 -30C-6 -34 -5 -38 -6 -43Z',K.V(c))+E(4,-43.5,12,4,K.V(lt(c,.2)))+E(4,-43.5,8.5,2.4,'#fff0a8')+S(crack,'#ff9d2e',5,o(.75))+S(crack,'#fff6c8',2.4)+S('M-11 -21Q-9 -27 -5 -29','#ffe0c4',3.4,o(.7))+`<g class="a-t">${S('M30 -30l6 -4M31 -16h7M28 -44l4 -6M-20 -38l-5 -4','#ffe08a',2.4)}</g>`}},
 cup:{art:K=>{const g='#f6bd3e';return tube('M-15 -29C-28 -31 -28 -11 -13 -11M19 -29C32 -31 32 -11 17 -11',g,4.4)+P('M-7 6H11L15 15Q2 19 -11 15Z',K.V(g,.42))+P('M-18 -38H22C22 -14 16 6 2 7C-12 6 -18 -14 -18 -38Z',K.V(g,.42))+E(2,-38,20,5.4,K.V('#ffe08a'))+E(2,-37.5,16,3.6,'#7a2350')+S('M-16 -26Q2 -19 20 -26M-14 -14Q2 -7 18 -14',dk(g,.38),1.8,o(.7))+E(2,-16.5,4,4,K.B('#e34b5a'))+E(-8,-18.5,2.8,2.8,K.B('#4aa3e0'))+E(12,-18.5,2.8,2.8,K.B('#4aa3e0'))+S('M-13 -32Q-13 -24 -11 -19','#fffbe6',3,o(.85))}},
 mites:{front:1,art:(K,look)=>{const coin=(x,y)=>E(x,y+1.6,7.5,4.6,'#7a3a22')+E(x,y,7.5,4.6,K.V('#d9824a',.36))+E(x,y,4.8,2.7,'none','stroke="#8f4a2a" stroke-width="1.1"')+S(`M${x-4} ${y-2.2}q2 -1.3 4 -1.3`,'#ffe0b8',1.4);
  if(!look)return T('scale(1.6)',coin(-5,3)+coin(5,-4));const[sk,sh]=SKIN[look.skin]||SKIN.honey; // an open palm, held out
  return P('M-14 -4C-16 6 -8 13 1 13C11 13 17 6 15 -4C13 -8 -12 -8 -14 -4Z',K.V(sk,.21))+E(.5,-3.5,14,5,mix(sk,sh,.3))+P('M11 -5C15 -13 21 -12 20 -6C19 0 15 4 11 3Z',K.V(lt(sk,.1),.13))+coin(-5,-4)+coin(4.5,-8)+S('M-10 5Q0 10 10 5',sh,1.4,o(.4))+`<g class="a-t">${spark(12,-18,4,'#fff3c0')}</g>`}},
 shield:{front:1,art:K=>{const d='M0 -34C9 -28 19 -27 27 -27C32 2 22 24 0 36C-22 24 -32 2 -27 -27C-19 -27 -9 -28 0 -34Z';return P(d,K.V('#f4b942',.42))+T('translate(0 0) scale(.83)',P(d,K.V('#d8404f')))+T('translate(0 -3)',sunburst(17,'#ffd566','#fff3c0')+E(0,0,10,10,'none','stroke="#d8404f" stroke-width="2"'))+L(S('M-19 -12Q-19 -17 -15 -19','#fff',3.6,o(.75))+S('M21 0Q18 12 8 22','#ff9aa0',2.2,o(.6)))}},
 basket:{art:K=>tube('M-21 32C-20 -10 20 -10 21 32','#b9763f',5.5)+E(-9,25,12,9,K.V('#e8a254'))+E(10,24,12,9.5,K.V('#dc9048'))+E(1,20,11,8.5,K.V('#f0b264'))+L(S('M-4 17l3 5M2 15.5l3 5M-14 22l3 4M12 20l3 4','#fff0cc',2))+P('M-25 28C-10 34 10 34 25 28C25 42 22 50 17 53C8 56 -8 56 -17 53C-22 50 -25 42 -25 28Z',K.V('#c98a4a'))+L(S('M-23 37Q0 44 23 37M-21 45Q0 52 21 45','#f0c88a',2.4)+S('M-16 33l2 19M-8 34l1 20M0 35v20M8 34l-1 20M16 33l-2 19','#7d4a2e',2,o(.45)))+tube('M-25 29Q0 37 25 29','#e0a864',5)},
 jar:{art:K=>{const c='#d5764e';return tube('M-10 -24C-24 -24 -24 -8 -18 -2M14 -24C28 -24 28 -8 22 -2',c,5)+P('M-7 -30H11C10 -24 11 -20 15 -16C28 -6 28 16 18 27C10 32 -6 32 -14 27C-24 16 -24 -6 -11 -16C-7 -20 -6 -24 -7 -30Z',K.V(c))+E(2,-31,12,4.6,K.V(lt(c,.2)))+E(2,-31,8,2.6,'#4fa6d8')+L(S('M-17 -3Q2 4 21 -3','#fff0d4',2.8)+S('M-19 3l5 5 6 -4 6 5 6 -5 6 4 6 -5 5 3','#fff0d4',2)+S('M-12 -8Q-10 -13 -6 -15','#ffe0c4',3.6,o(.7)))}},
 book:{art:K=>T('translate(4 -13) rotate(8)',P('M-15 -25H17C20 -25 21 -23 21 -20V21C21 24 20 25 17 25H-15Z','#5a2338')+P('M-15 20C-15 16 -13 16 -10 16H19V24H-11C-14 24 -15 23 -15 20Z','#fff3da')+P('M-18 -22C-18 -26 -16 -27 -13 -27H16C19 -27 20 -26 20 -23V13C20 16 19 17 16 17H-12C-15 17 -16 19 -16 22C-18 20 -18 18 -18 15Z',K.V('#a83a52'))+L(S('M-11 -26V16','#6e2140',2,o(.6))+S('M-5 -21H14V11H-5Z','#f2bd4c',1.8))+P('M3 -15h3.5v5h5v3.5h-5v10h-3.5v-10h-5v-3.5h5Z','#ffd876')+P('M8 17h5v13l-2.5 -3l-2.5 3Z','#4aa3e0'))}};

/* ---------- companions, standing on 0,0 ---------- */
const dot=(x,y,r=2.8)=>E(x,y,r,n(r*1.15),'#241627')+E(x-r*.3,y-r*.4,n(r*.38),n(r*.38),'#fff');
const eyesOf=s=>`<g class="a-k">${s}</g>`;
const cheeks=(x,y,c='#ff7f73')=>E(-x,y,2.8,1.8,c,o(.45))+E(x,y,2.8,1.8,c,o(.45));
const PETS={
 fox:{art:K=>{const c='#f08a3c',f=K.V(c),w=K.V('#fff6ea',.16),k='#5a3340';return P('M8 -3C24 0 34 -12 30 -28C28 -35 20 -34 19 -27C18 -19 12 -17 5 -14Z',f)+P('M30 -28C28 -35 20 -34 19 -27C22 -23 27 -23 30 -28Z',w)+P('M-10 -24C-14 -12 -14 -2 -8 0H10C15 -2 15 -12 11 -24Z',f)+P('M-6 -20Q0 -4 7 -20Z',w)+E(-5,-2.5,5.5,3.4,k)+E(7,-2.5,5.5,3.4,k)+T('translate(0 -30)',P('M-15 -2C-19 -15 -17 -23 -13 -22C-7 -20 -3 -14 -2 -10ZM15 -2C19 -15 17 -23 13 -22C7 -20 3 -14 2 -10Z',f)+P('M-13 -9C-15 -15 -14.5 -18.5 -12.5 -18C-10 -17 -8 -14 -7 -11ZM13 -9C15 -15 14.5 -18.5 12.5 -18C10 -17 8 -14 7 -11Z',k)+P('M0 -13C10 -13 15 -7 17 0C18 7 9 13 0 14C-9 13 -18 7 -17 0C-15 -7 -10 -13 0 -13Z',f)+P('M-17 1C-11 -1 -5 2 0 5C5 2 11 -1 17 1C16 8 8 13 0 14C-8 13 -16 8 -17 1Z',w)+eyesOf(dot(-7,-1)+dot(7,-1))+E(0,5,2.4,1.8,'#2a1523')+S('M-3 8Q-1.5 10 0 8Q1.5 10 3 8',k,1.4)+cheeks(10.5,5))}},
 eagle:{art:K=>{const c='#9a6840',f=K.V(c),h=K.V('#f6dca8',.24),y='#f4ab34';return P('M6 -14L20 -4C14 1 4 0 0 -5Z',dk(c,.3))+S('M-6 -4V-1M5 -4V-1M-10 0h7M1 0h7',y,2.8)+P('M0 -38C12 -38 17 -28 16 -18C15 -8 9 -3 0 -3C-10 -3 -16 -9 -16 -19C-16 -30 -11 -38 0 -38Z',f)+S('M-10 -18q2.5 3 5 0q2.5 3 5 0M-9 -11q2.5 3 5 0q2.5 3 5 0',lt(c,.6),1.6,o(.7))+P('M5 -25C17 -26 21 -13 15 -5C7 -5 2 -12 1 -19Z',K.V(dk(c,.22)))+S('M7 -14Q10 -10 15 -10M7 -19Q11 -15 17 -16',lt(c,.4),1.5,o(.7))+P('M3 -51L8 -58L8.5 -52L15 -54L12 -47Z','#f6dca8','stroke="#f6dca8" stroke-width="2"')+P('M-2 -54C9 -54 15 -46 14 -37C13 -31 9 -27 6 -30C3 -25 -1 -25 -3 -28C-6 -25 -10 -26 -11 -30C-16 -31 -17 -36 -16 -41C-15 -49 -10 -54 -2 -54Z',h)+P('M-13 -42C-21 -45 -28 -40 -26 -32C-23 -35 -18 -34 -13 -35Z',K.V(y))+E(-6,-41,4.8,5.2,'#fff')+eyesOf(dot(-7,-41,3.2))+S('M-10.5 -48.2Q-6.5 -51.5 -2.5 -49.4','#c79a66',1.8)+E(0,-34.5,3,2,'#ff7f73',o(.45))}},
 sparrow:{art:K=>{const c='#a86a42',b=K.V(c);return T('scale(1.25)',P('M8 -14L25 -19L23 -12L10 -6Z',dk(c,.25),`stroke="${dk(c,.25)}" stroke-width="1.5"`)+S('M-4 -3V-1M4 -3V-1M-7 0h5M1 0h5','#d98a4a',1.8)+P('M-2 -29C9 -29 14 -20 13 -12C12 -5 6 -2 -1 -2C-10 -2 -15 -8 -14 -16C-13 -24 -10 -29 -2 -29Z',K.V('#fbeedd',.2))+P('M-2 -29C9 -29 14 -20 13 -11C7 -12 3 -19 -4 -20.5Q-9 -21.5 -13.5 -19C-12 -25.5 -8.5 -29 -2 -29Z',b)+P('M3 -17C12 -18 16 -11 13 -5C7 -4 2 -8 2 -13Z',K.V(dk(c,.15)))+S('M5 -12Q8 -9 12 -9M6 -15.5Q9 -12.5 14 -12.5','#f6dcb8',1.4)+P('M-13 -13C-10 -10 -6 -10 -4 -12C-5 -15 -9 -16 -13 -15.5Z','#4a3140')+P('M-12.5 -19L-19 -16L-12.5 -14Z',K.V('#e7a24a'),'stroke="#c97f34" stroke-width=".8"')+eyesOf(dot(-7.5,-18,2.5))+E(-1.5,-14,2.4,1.6,'#ff7f73',o(.5)))}},
 camel:{art:K=>{const c='#dfae70',f=K.V(c),m=K.V('#fbe6c4',.18),d='#6b4640';return S('M22 -22Q28 -18 25 -10',c,3)+E(25,-9,2.4,3.4,d)+S('M-3 -14V-4M17 -14V-4M3 -13V-3M12 -13V-3',dk(c,.22),6)+S('M-3 -3V-2.5M17 -3V-2.5M3 -2V-1.5M12 -2V-1.5',d,6)+P('M-6 -26C0 -29 2 -40 10 -40C17 -40 18 -30 22 -25C26 -18 22 -9 15 -9H-2C-10 -10 -11 -21 -6 -26Z',f)+P('M2.5 -32C4 -37 7 -40 10 -40C14 -40 16.5 -36 18 -31L17 -17Q10 -14 3 -17Z',K.V('#d8485a'))+S('M3 -19Q10 -16 17 -19M4 -29.5Q10 -27 17 -29.5','#ffd876',1.8)+S('M4 -15v2M8 -14v2M12.5 -14v2M16.5 -15v2','#ffd876',1.6)+P('M-9 -11C-18 -17 -18 -30 -18 -40L-6 -42C-6 -34 -1 -28 3 -23C2 -14 -3 -9 -9 -11Z',f)+T('translate(-14 -46)',P('M5 -8C8 -15 13 -15 13 -11C13 -7 9 -4 6 -4Z',f)+P('M-1 -12C7 -12 11 -6 10 1C9 8 3 11 -4 11C-12 11 -17 7 -16 2C-15 -3 -9 -12 -1 -12Z',f)+P('M-4 11C-12 11 -17 7 -16 2C-12 -1 -5 0 -2 4C0 7 -1 11 -4 11Z',m)+P('M-3 -12C-3 -18 4 -19 6 -13C8 -10 4 -8 1 -9Z',d)+eyesOf(dot(-1.5,-2.5,3))+S('M-5.5 -8.6Q-2.5 -10.4 1 -8','#a8703f',1.5)+S('M-13 2.6v.6M-11 7Q-6.5 10.5 -3.2 5.5','#8a5a50',1.6)+E(4,3,2.8,1.8,'#ff7f73',o(.5)))+S('M-19 -33Q-12 -29 -5 -34','#d8485a',2.6)+E(-13,-29,2.6,2.6,K.B('#ffd876'))}},
 lamb:{art:K=>{const w=K.V('#fff6ea',.18),k='#6b4a52';return L(S('M-9 -10V-3M9 -10V-3M-3 -9V-2M4 -9V-2',k,6))+P(bumps(1,-21,20,14,12,0,360,.6)+'Z',w)+T('translate(-5 -30)',P('M-13 -4C-22 -6 -25 0 -22 4C-18 6 -14 4 -11 1ZM13 -4C22 -6 25 0 22 4C18 6 14 4 11 1Z',K.V('#f3c3b4',.2))+P('M0 -13C10 -13 14 -5 13 3C12 11 6 15 0 15C-6 15 -12 11 -13 3C-14 -5 -10 -13 0 -13Z',K.V('#ffdccb',.16))+P(bumps(0,-9,11,7,7,160,380,.62)+'Q0 -2 -10 -7Z',w)+E(-8,6,3.4,2.2,'#ff8d8a',o(.45))+E(8,6,3.4,2.2,'#ff8d8a',o(.45))+eyesOf(dot(-5.5,1)+dot(5.5,1))+E(0,5.5,2.2,1.5,'#c26a72')+L(S('M-3 8.5Q-1.5 10.5 0 8.5Q1.5 10.5 3 8.5','#8a4650',1.4)))+E(-5,-14.5,3.4,3.4,K.B('#f6bd3e'))}},
 raven:{art:K=>{const c='#474372',f=K.V(c,.4);return P('M12 -14C22 -12 28 -8 30 -3C22 -2 14 -4 9 -8Z',c,'stroke="#8f8cc9" stroke-width="1.2"')+L(S('M-5 -4V-1M4 -4V-1M-9 0h7M0 0h7','#e79a3c',2.6))+P('M-3 -42C9 -42 14 -33 14 -24C16 -14 10 -3 -1 -3C-13 -3 -17 -12 -16 -22C-16 -34 -12 -42 -3 -42Z',f,'stroke="#a5a2de" stroke-width="1.4"')+P('M4 -25C14 -25 18 -16 15 -8C8 -6 1 -10 0 -17Z',K.V('#5a5790',.4))+L(S('M5 -15Q9 -12 14 -12M6 -20Q10 -17 15 -17','#8f8fd0',1.6,o(.7))+S('M-10 -33Q-8 -38 -3 -39','#a7a8e8',2.6,o(.6)))+E(-24,-23,6.5,4.6,K.V('#e8a254'))+L(S('M-27 -25l2 3M-23 -26l2 3','#fff0cc',1.4))+P('M-13 -30C-20 -30 -25 -27 -27 -24C-22 -22 -16 -22 -12 -24Z',K.V('#f0a83e'))+E(-7,-29,4.6,5,'#fff')+eyesOf(dot(-8,-29,3))+E(-2,-23.5,3,2,'#ff7a8a',o(.4))}},
 dove:{fly:1,art:K=>{const w=K.V('#fbfaff',.2),b=K.V('#dfe6fb',.22);return P('M12 -10C22 -14 30 -12 33 -8C28 -7 30 -4 28 -1C22 0 14 -2 10 -4Z',b)+P('M2 -18C4 -34 16 -42 28 -42C26 -37 28 -35 26 -32C24 -30 24 -27 21 -25C19 -21 14 -14 8 -12Z',b)+P('M-14 -22C-6 -24 2 -20 9 -15C16 -10 14 0 4 3C-8 5 -17 -2 -18 -11C-19 -17 -18 -21 -14 -22Z',w)+P('M0 -14C-4 -30 4 -42 14 -46C14 -41 17 -39 16 -36C18 -33 17 -30 16 -28C17 -22 13 -13 8 -10Z',w)+L(S('M4 -22Q5 -31 10 -37M8 -18Q11 -25 12 -31','#b9c4ea',1.8,o(.8)))+P('M-18 -14C-22 -14 -25 -12 -26 -10C-23 -8 -20 -8 -17 -9Z',K.V('#f5a24a'))+tube('M-26 -9Q-30 -2 -28 4','#6fae5e',2)+P('M-29 -3q-8 -1 -8 -5q6 -1 8 5ZM-28 -4q7 1 9 5q-6 2 -9 -5ZM-28 3q-7 2 -7 7q6 0 7 -7ZM-28 3q6 1 6 6q-5 0 -6 -6Z',K.G('#a6d56e','#4f9a55'))+eyesOf(dot(-13,-14,2.4))+E(-9,-9,3.2,2.2,'#ff8d9a',o(.5))}},
 donkey:{art:K=>{const c='#a3948f',f=K.V(c),d='#574a56',m=K.V('#fbeee0',.16);return tube('M20 -24Q28 -20 26 -10',c,3.6)+E(26,-9,3,4,d)+L(S('M4 -14V-5M16 -14V-5M-6 -14V-5M12 -13V-4',dk(c,.25),7)+S('M4 -3.5V-3M16 -3.5V-3M-6 -3.5V-3',d,7))+P('M-10 -30C0 -34 16 -33 21 -26C25 -18 22 -9 14 -8H-4C-12 -10 -14 -22 -10 -30Z',f)+T('translate(-6 -38)',P('M-8 -8C-18 -18 -18 -30 -12 -32C-5 -31 -2 -20 -2 -10ZM8 -8C18 -18 18 -30 12 -32C5 -31 2 -20 2 -10Z',f)+P('M-8 -12C-14 -19 -14 -26 -11.5 -28C-7 -26 -5 -19 -5 -12ZM8 -12C14 -19 14 -26 11.5 -28C7 -26 5 -19 5 -12Z','#f0b5a8')+P('M0 -14C10 -14 14 -6 13 2C13 6 12 8 11 10C11 17 6 21 0 21C-6 21 -11 17 -11 10C-12 8 -13 6 -13 2C-14 -6 -10 -14 0 -14Z',f)+P('M0 6C8 6 11 10 11 13C10 18 6 21 0 21C-6 21 -10 18 -11 13C-11 10 -8 6 0 6Z',m)+P('M-5 -12C-6 -20 -1 -21 0 -18C2 -22 7 -19 5 -12C3 -6 -3 -6 -5 -12Z',d)+eyesOf(E(-6.5,0,4,4.6,'#fff7ee')+E(6.5,0,4,4.6,'#fff7ee')+dot(-6,.4)+dot(6,.4))+L(S('M-3.5 11.5v.8M3.5 11.5v.8M-4 15.5Q0 18.5 4 15.5','#8a5560',1.8))+E(-9.5,6,2.8,1.8,'#ff8d8a',o(.4))+E(9.5,6,2.8,1.8,'#ff8d8a',o(.4)))}},
 lion:{art:K=>{const c='#f4b558',f=K.V(c,.24),m=K.V('#c96a34',.34);return tube('M14 -8C26 -6 28 -16 24 -22',c,4)+E(24,-24,4.6,5,m)+P('M-11 -24C-15 -12 -14 -2 -8 0H10C16 -2 16 -12 12 -24Z',f)+E(-6,-2.5,6,3.6,K.V(lt(c,.15),.2))+E(7,-2.5,6,3.6,K.V(lt(c,.15),.2))+P('M-5 -20Q0 -8 6 -20Z',lt(c,.6))+T('translate(0 -28)',P(bumps(0,0,19,18,12,0,360,.6)+'Z',m)+E(-10,-11,4.6,4.6,f)+E(10,-11,4.6,4.6,f)+P('M0 -13C10 -13 14 -6 14 1C14 9 8 13 0 13C-8 13 -14 9 -14 1C-14 -6 -10 -13 0 -13Z',f)+E(0,6.5,6.5,4.6,lt(c,.7))+eyesOf(dot(-6.5,-1)+dot(6.5,-1))+P('M-2.6 3.5Q0 2.5 2.6 3.5Q1.5 6.5 0 6.5Q-1.5 6.5 -2.6 3.5Z','#8a3f3c')+L(S('M-3.5 7.5Q-1.5 9.5 0 7.5Q1.5 9.5 3.5 7.5','#8a3f3c',1.4))+E(-10,4,2.8,1.8,'#ff6f5a',o(.45))+E(10,4,2.8,1.8,'#ff6f5a',o(.45)))}},
 fish:{still:1,art:K=>P('M-13 -40H13C12 -36 14 -34 17 -31C26 -22 24 -6 13 0H-13C-24 -6 -26 -22 -17 -31C-14 -34 -12 -36 -13 -40Z','#dff4ff',o(.38))+P('M-20 -25Q-10 -29 0 -25T20 -25C25 -16 21 -5 12 -1.5H-12C-21 -5 -25 -16 -20 -25Z',K.G('#8fdcff','#2f8fd0'),o(.8))+E(0,-3.5,13,2.6,'#f3d9a0',o(.9))+L(S('M14 -4Q18 -10 15 -16','#4dba83',3))+`<g class="a-v">${P('M8 -14C14 -20 18 -19 18 -14C18 -9 14 -8 8 -12Z',K.V('#ff7a3c'))+P('M-12 -13C-10 -21 2 -22 9 -13C2 -5 -10 -6 -12 -13Z',K.V('#ff9a3c'))+P('M-2 -18Q0 -23 5 -20Q5 -17 3 -16Z','#ff7a3c')+L(S('M-2 -18Q1 -13 -2 -8','#fff3dc',2.4))+dot(-7,-14.5,2)}</g>`+E(-15,-19,1.6,1.6,'#fff',o(.8))+E(-13,-23,1.1,1.1,'#fff',o(.8))+L(S('M-13 -40H13','#fff',3,o(.9))+S('M-18 -24Q-21 -14 -16 -7','#fff',3,o(.75))+S('M19 -20Q20 -14 18 -9','#fff',1.8,o(.5)))}};

/* ---------- put it together ---------- */
const paths=new Map(),NUM='(-?(?:\\d+\\.?\\d*|\\.\\d+))',ARC=new RegExp([NUM,NUM,NUM,'([01])','([01])',NUM,NUM].join('[\\s,]*'),'g'),ARGS={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};
function small(d){let q=paths.get(d);if(q)return q;q='';let x=0,y=0,sx=0,sy=0,last='';const R=v=>Math.round(v*10)/10;
 const join=a=>a.map(v=>String(v).replace(/^(-?)0\./,'$1.')).reduce((s,v,i)=>s+(i&&v[0]!=='-'?' ':'')+v,'');
 for(const[,c,rest]of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)){const up=c.toUpperCase(),k=ARGS[up],rel=c!==up;if(k==null)return d;
  const v=up==='A'?[...rest.matchAll(ARC)].flatMap(m=>m.slice(1)).map(Number):(rest.match(new RegExp(NUM,'g'))||[]).map(Number);if(k?!v.length||v.length%k:v.length)return d;
  if(!k){q+='z';x=sx;y=sy;last='z';continue}
  const pos=j=>up==='A'?j>4:true,ox=j=>up==='H'||up!=='V'&&(up==='A'?j===5:j%2===0);
  for(let i=0;i<v.length;i+=k){const C=i&&up==='M'?'L':up,abs=v.slice(i,i+k).map((n,j)=>pos(j)?R(rel?n+(ox(j)?x:y):n):n),A=join(abs),D=join(abs.map((n,j)=>pos(j)?R(n-(ox(j)?x:y)):n));
   const big=A.length-(last===C)<=D.length-(last===C.toLowerCase()),l=big?C:C.toLowerCase(),t=big?A:D;q+=last===l&&C!=='M'?(t[0]==='-'?'':' ')+t:l+t;last=l;
   if(up==='H')x=abs[0];else if(up==='V')y=abs[0];else{x=abs[k-2];y=abs[k-1]}if(C==='M'){sx=x;sy=y}}}
 if(paths.size>4000)paths.clear();paths.set(d,q);return q}
const tidy=s=>{
 s=s.replace(/ d="([^"]*)"/g,(m,d)=>` d="${small(d)}"`);
 s=s.replace(/ transform="([^"]*)"/g,m=>m.replace(/(\.\d*?)0+(?=[^\d.]|$)/g,(q,a)=>a==='.'?'':a).replace(/(^|[^\d.])0\./g,'$1.').replace(/(\d) (?=-)/g,'$1').replace(/ (?=[a-zA-Z])(?!d=|t)/g,'')).replace(/="0\./g,'=".');
 const pre=(s.match(/id="(v[^_]+_)/)||[])[1]||'v_',count=new Map();for(const[,d]of s.matchAll(/<path d="([^"]*)"/g))count.set(d,(count.get(d)||0)+1);
 let defs='',k=0;for(const[d,c]of count)if(c*(d.length-9)>d.length+24){const id=pre+'p'+(k++).toString(36);defs+=`<path id="${id}" d="${d}"/>`;s=s.split(`<path d="${d}"`).join(`<use href="#${id}"`)}
 return s.replace('<defs>','<defs>'+defs)};
const clean=(s,idle)=>tidy((idle?s:s.replace(/ class="\w-[^"]*"/g,'')).replace('<!--eyes-->',''));
// for pictures of 48px or so: leave out what would be thinner than half a pixel, then any gradient nobody uses
const lean=s=>{s=s.replace(/<(?:path|use)[^>]* stroke-width="(?:\.\d+|1(?:\.\d)?)"[^>]*\/>/g,m=>/ fill="/.test(m)?m:'').replace(/<(?:path|use|circle|ellipse)[^>]* opacity="(?:0?\.[12]\d*|0?\.3)"[^>]*\/>/g,'').replace(/<circle[^>]* r="(?:\.\d+|1(?:\.[0-3])?)"[^>]*\/>/g,'');
 for(let i=0;i<3;i++)s=s.replace(/<(\w+) id="([^"]+)"(?:[^>]*[^>\/])?>(?:(?!<\/\1>).)*<\/\1>/g,(m,t,id)=>s.split('#'+id).length>1?m:'');
 return clean(s,false)};
const ROOT='xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round"';
// everything above the shoulders, shared by the full figure and the round button
function headOf(K,look,h,a,shade){
 const[sk,sh]=SKIN[look.skin]||SKIN.honey,hr=hair(K,look),cover=h?.cover||'none',full=cover==='full',wrap=cover==='wrap',big=look.beard&&look.beard!=='none'&&look.beard!=='goatee',tucked=['covered','long','bob','locs'].includes(look.hair);
 const clip=s=>s&&(cover==='hat'||cover==='veil'?`<g clip-path="${K.clip(h.clip||HATCLIP)}">${s}</g>`:s),hidden=wrap||full||h?.noEars;
 const skin=K.raw('skin',id=>`<radialGradient id="${id}" cx=".4" cy=".3" r=".78"><stop stop-color="${lt(sk,.38)}"/><stop offset=".45" stop-color="${sk}"/><stop offset=".86" stop-color="${mix(sk,sh,.62)}"/><stop offset="1" stop-color="${mix(sk,lt(sk,.5),.5)}"/></radialGradient>`);
 const ear=E(51.5,103,8,9,K.V(sk,.21))+E(51,104,3.6,5,sh,o(.5)),spec=look.extra==='glasses'?glasses(!hidden&&look.hair!=='covered',lum(sk)<.45?'#e0a94e':'#5b3a4a'):'';
 const front=full?h.front.replace('<!--eyes-->',eyes(K,look,a)):(hidden||tucked?'':twin(K,ear))+P(HEAD,skin)+(look.hair==='bald'&&!h?E(80,62,13,7,'#fff',`transform="rotate(-24 80 62)" ${o(.35)}`):'')+(cover==='hat'?E(100,84,46,12,shade,o(.5)):'')+faceOf(K,look,a,cover==='hat')+beard(K,big&&(h?.snug||look.hair==='covered'&&!h)?{...look,beard:'short'}:look)+mouth(sh,look.mood)
  +(wrap?(look.hair==='bald'?'':`<g clip-path="${K.clip('M57 60H143V96H57Z')}">${hr.front}</g>`):clip(hr.front))+(look.extra==='hearingaid'&&!hidden&&look.hair!=='covered'?hearingaid(K,look):'')+(cover==='veil'?spec:'')+(h?h.front:'')+(cover==='veil'?'':spec);
 return{front,back:(full||wrap?'':clip(hr.back))+(h?.back||''),drape:full||wrap?'':hr.drape}}
export function draw(look={},{w=200,idle=true}={}){
 const K=kit(),b=(BODIES[look.body]||BODIES.tunic)(K),h=HEADS[look.head]?.(K),cl=CLOAKS[look.cloak]?.(K),it=HANDS[look.hand],of=OFFS[look.off],pet=PETS[look.companion],wa=WAISTS[look.waist]?.(K),bk=BACKS[look.back]?.(K),au=AURAS[look.aura]?.(K);
 const foot=(FEET[look.feet]||FEET.bare)(K,look),shade=K.glow('#1f0d30',.58),hd=headOf(K,look,h,idle,shade);
 const arm=(side,held)=>{const s=(held?'':openHand(K,look))+sleeve(K,look,b,held?'hold':'rest');return side?flip(s):s};
 const X=47,Y=176,inner=
  (cl?`<g class="a-c">${cl.back}</g>`:'')+(bk?.behind||'')+(hd.back?`<g class="a-h">${hd.back}</g>`:'')+twin(K,foot)+(b.under||'')
  +b.main+(wa?wa.art:b.belt||'')+E(100,138,25,12,shade,o(.75))+(!it===!of?twin(K,arm(0,it)):arm(0,it)+arm(1,of))+(cl?cl.front+E(100,136,30,8,shade,o(.5)):'')+(bk?.front||'')+hd.drape
  +`<g class="a-h">${hd.front}</g>`
  +(it?T(`translate(${X} ${Y}) rotate(${it.r})`,it.art(K,look))+T(`translate(${X} ${Y})`,fist(K,look)):'')
  +(of?T(`translate(${200-X} ${Y})`,of.art(K,look)+(of.front?'':T('scale(-1 1)',fist(K,look)))):'');
 // a companion needs floor space: the figure steps aside, further when the off hand is full
 const fly=pet?.fly,crowd=pet&&!fly&&of,place=crowd?'translate(-9.3 14.6) scale(.94)':pet?'translate(-11 0)':'';
 const fig=(au?.behind||'')+E(100,244,54,9,shade)+`<g class="a-b">${inner}</g>`+(au?.front||''),px=fly?168:crowd?177:172,py=fly?112:244;
 K.lite=1; // companions are small: simpler shading is enough
 const body=(place?T(place,fig):fig)
  +(pet?(fly?'':E(px,244,25,5,shade))+T(`translate(${px} ${py})${crowd?' scale(.84)':''}`,pet.still?pet.art(K):`<g class="${fly?'a-v':'a-p'}">${pet.art(K)}</g>`):'');
 return clean(`<svg ${ROOT} class="av" viewBox="0 0 200 260" width="${w}" height="${Math.round(w*1.3)}" role="img" aria-label="Your character">${K.defs()}${body}</svg>`,idle)}

const CORE=new Set(Object.keys(HEADS)); // hats from packs get the roomier frame
// head and shoulders for a round button: still, no hands, no companion, tall hats fit inside the circle
export function face(look={},{w=48}={}){
 const b=(BODIES[look.body]||BODIES.tunic)(kit()),F=kit(true); // its own kit, so gradients of the unseen outfit are not carried along
 const hh=HEADS[look.head]?.(F),cc=CLOAKS[look.cloak]?.(F),shade=F.glow('#1f0d30',.58),hd=headOf(F,look,hh,false,shade),tall=(hh?.cover==='hat'||hh?.tall||['crown','hood'].includes(look.head)||!!look.head&&!CORE.has(look.head))||look.hair==='bun'&&(!hh||hh.cover==='none');
 const[x,y,z]=tall?[19,1,162]:look.hair==='coily'?[25,13,150]:[31,22,138],c=n(z/2);
 return lean(`<svg ${ROOT} viewBox="${x} ${y} ${z} ${z}" width="${w}" height="${w}" role="img" aria-label="Your character"><!--d--><g clip-path="${F.raw('round',id=>`<clipPath id="${id}"><circle cx="${n(x+c)}" cy="${n(y+c)}" r="${c}"/></clipPath>`)}">${hd.back+P('M116 128C134 132 146 150 154 178H46C54 150 66 132 84 128Z',F.V(b.sleeve))+S('M86 132Q100 156 114 132',b.cuff,3.4)+(cc?cc.front:'')+E(100,137,28,11,shade,o(.75))+hd.drape+hd.front}</g></svg>`.replace('<!--d-->',()=>F.defs()))}

// how to frame each item on its own: x y size
const VIEW={body:[49,125,102],cloak:[33,121,134],feet:[52,180,96],slippers:[43,174,114],
 headscarf:[30,33,142],hood:[27,24,147],laurel:[35,10,130],helmet:[37,4,128],crown:[44,-6,112],strawhat:[30,-14,140],greathelm:[40,30,120],beanie:[42,-8,116],scribe:[43,124,114],wedding:[43,124,114],
 staff:[-74,-92,156],sword:[-44,-86,108],sling:[-54,-42,102],lamp:[-50,-62,84],scroll:[-35,-60,68],harp:[-50,-60,72],trumpet:[-54,-74,112],net:[-45,-19,86],torch:[-48,-84,122],crystalsword:[-48,-92,114],
 waist:[60,150,80],back:[30,110,140],aura:[-10,20,220],belt:[62,148,76],cord:[60,162,80],orion:[57,142,86],mantle:[31,120,138],veil:[24,24,152],lilies:[34,18,132],
 axe:[-54,-72,124],goliath:[-48,-108,140],dagger:[-26,-58,78],trowel:[-30,-72,98],almond:[-68,-100,170],torchjar:[-34,-64,86],cup:[-36,-48,76],mites:[-24,-24,48],
 fox:[-26,-58,64],eagle:[-33,-62,66],sparrow:[-26,-46,58],camel:[-35,-68,72],shield:[-36,-35,72],basket:[-32,-6,64],jar:[-33,-38,70],book:[-28,-45,64],lamb:[-28,-50,54],raven:[-32,-46,64],dove:[-39,-48,74],donkey:[-36,-73,76],lion:[-26,-52,58],fish:[-27,-47,54]};
export function icon(itemId){
 const it=ITEMS.find(i=>i.id===itemId);if(!it)return'';const K=kit(),id=itemId;let s='';
 if(it.slot==='head'){const h=HEADS[id](K);s=h.back+h.front}
 else if(it.slot==='body'){const b=BODIES[id](K),a=sleeve(K,{},b,'rest');s=b.main+(b.belt||'')+E(100,131.5,15.5,3.6,'#3a2140',o(.55))+twin(K,a)}
 else if(it.slot==='cloak'){const c=CLOAKS[id](K);s=c.back+c.front}
 else if(it.slot==='waist')s=WAISTS[id](K).art;
 else if(it.slot==='back'||it.slot==='aura'){const b=(it.slot==='back'?BACKS:AURAS)[id](K);s=(b.behind||'')+(b.front||'')}
 else if(it.slot==='feet'){const f=FEET[id](K,{skin:'honey'});s=twin(K,f)}
 else if(it.slot==='hand')s=T(`rotate(${{staff:24,sword:32,crystalsword:32,trumpet:-32,torch:20,scroll:-8,axe:24,goliath:32,dagger:32,trowel:26,almond:22}[id]||0})`,HANDS[id].art(K));
 else s=(it.slot==='off'?OFFS:PETS)[id].art(K);
 const[x,y,z]=VIEW[id]||VIEW[it.slot];
 return clean(`<svg ${ROOT} viewBox="${x} ${y} ${z} ${z}" width="64" height="64" role="img" aria-label="${it.name.replace(/'/g,'&#39;')}">${K.defs()}${s}</svg>`,false)}

/* ---------- the reward chest. Root classes: closed, open, and wobble for a hint before opening ---------- */
export function chest({open=false,w=120}={}){
 const K=kit(),wood='#b8693c',g='#f6bd3e',gold=K.V(g,.42),coin=K.B('#ffd25a');
 const s=E(60,104,50,6,K.glow('#1f0d30',.6))+`<g class="c-all"><g class="c-glow">${E(60,46,62,50,K.glow('#ffe08a',.95))+P('M44 40L16 -14H35L53 38ZM55 38L51 -14H69L65 38ZM76 40L104 -14H85L67 38Z',K.raw('ray',id=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#fff3c0" stop-opacity="0"/><stop offset="1" stop-color="#fff3c0" stop-opacity=".75"/></linearGradient>`))}</g>`
 +`<g class="c-in">${P('M14 62V35Q14 28 21 28H99Q106 28 106 35V62Z',K.G('#3d1c30','#a8542c'),`stroke="${dk(wood,.3)}" stroke-width="4"`)+E(60,56,46,27,K.glow('#ffe58f',.95))+P('M17 62C22 53 33 45 47 43C56 39 68 39 76 44C90 46 99 53 103 62Z',K.G('#ffe9a0','#f5a52f'))+S('M33 51h6M70 45h6M54 46h5','#fff6cf',2)+E(37,55,7,7,coin)+E(83,54,7.5,7.5,coin)+E(60,44,7,7,coin)+E(50,53,6,6,K.B('#fff7ef'))+E(69,54,7,7,K.B('#5cc3ff'))+E(25,60,5.5,5.5,K.B('#ff6f86'))+E(95,60,5.5,5.5,K.B('#fff7ef'))}</g>`
 +P('M12 60Q12 56 16 56H104Q108 56 108 60V90C108 99 102 104 93 104H27C18 104 12 99 12 90Z',K.V(wood))+S('M14 72H106M14 88H106',dk(wood,.4),2,o(.4))+tube('M20 60V97M100 60V97',g,9)+S('M15 59H105',dk(g,.36),6)+S('M15 58.4H105',lt(g,.25),3.6)
 +[[20,68],[20,92],[100,68],[100,92]].map(([x,y])=>E(x,y,1.9,1.9,'#fff3c0')).join('')
 +`<g class="c-lid">${P('M12 52C12 28 30 16 60 16C90 16 108 28 108 52Q108 57 103 57H17Q12 57 12 52Z',K.V(lt(wood,.06)))+S('M15 42C36 38 84 38 105 42M24 29C42 25 78 25 96 29',dk(wood,.4),2,o(.35))+tube('M20 55V38Q21 31 26 27M100 55V38Q99 31 94 27',g,9)+S('M15 54H105',dk(g,.36),6)+S('M15 53.4H105',lt(g,.25),3.6)+S('M34 30Q42 23 56 22','#ffe9cf',4.5,o(.7))
  +P('M52 45h16a4 4 0 0 1 4 4v11C72 68 66 72 60 73C54 72 48 68 48 60V49a4 4 0 0 1 4 -4Z',gold)+T('translate(60 58)',sunburst(7,'#fff3c0','#a3522a'))}</g></g>`;
 return clean(`<svg ${ROOT} class="ch ${open?'open':'closed'}" viewBox="0 0 120 110" width="${w}" height="${n(w*110/120)}" role="img" aria-label="${open?'An open treasure chest':'A treasure chest'}">${K.defs()}${s}</svg>`,true)}
export function pearl(){
 const K=kit(),s=E(12,12,12,12,K.glow('#fff0f6',.95))+E(12,12,7,7,K.raw('p',id=>`<radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".45" stop-color="#fbeef4"/><stop offset=".75" stop-color="#d9c9ee"/><stop offset="1" stop-color="#ffe3cf"/></radialGradient>`))+E(9.6,9.2,2.1,1.5,'#fff')+S('M8.2 15.2Q11 17.6 14.6 16.2','#ffd9e6',1.1,o(.8));
 return clean(`<svg ${ROOT} viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Pearl">${K.defs()}${s}</svg>`,false)}

/* ---------- loot packs: each pack is a function given the drawing tools, returning more items ---------- */
export const TOOLS={rgb,mix,lum,lt,dk,n,P,E,S,T,L,tube,o,flip,twin,bumps,spark,flame,rope,clasp,cloakBase,SKIN,EYE,TUNIC,ROBE,FOOT,CB,collar,HATCLIP,dot,eyesOf,U,starry,sunburst,tufts,cheeks};
export let PACKCSS='';
export function add(pack){const p=pack(TOOLS);ITEMS.push(...p.items);for(const[k,r]of[['head',HEADS],['body',BODIES],['cloak',CLOAKS],['feet',FEET],['hand',HANDS],['off',OFFS],['companion',PETS],['waist',WAISTS],['back',BACKS],['aura',AURAS]])Object.assign(r,p[k]||{});Object.assign(VIEW,p.view||{});PACKCSS+=p.css||'';return p.items}
