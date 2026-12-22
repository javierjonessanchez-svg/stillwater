// Stillwater loot pack C: Christmas first, then feasts, music and the other seasons. Plug in with add(pack).
export default function(t){
const{lt,dk,n,P,E,S,T,tube,o,twin,bumps,spark,flame,clasp,cloakBase,SKIN,TUNIC,ROBE,FOOT,CB,collar,dot,eyesOf}=t;
/* ---------- shared bits ---------- */
const GOLD='#f6bd3e',CREAM='#fff3e2',RED='#d9465a',LIGHTS=['#ff5d6c','#ffc93d','#4fd08a','#4fb4ff','#c07bff'];
const W=(c,s)=>`<g class="c-${c}">${s}</g>`,at=(x,y,s)=>T(`translate(${n(x)} ${n(y)})`,s);
const U=(K,s,ts)=>{const id=K.id();return ts.map((q,i)=>T(q,i?`<use href="#${id}"/>`:`<g id="${id}">${s}</g>`)).join('')}; // one drawing, many places
const lin=(K,key,st,x=0,y=1)=>K.raw('c_'+key,id=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${st.map(([p,c,a])=>`<stop offset="${p}" stop-color="${c}"${a==null?'':` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`);
const silk=(K,c,h)=>lin(K,'s'+c+h,[[0,dk(c,.2)],[.3,lt(c,.4)],[.55,dk(c,.2)],[.85,lt(c,.28)],[1,c]],h,1-h);
const knit=(K,d)=>P(d,K.raw('c_k',id=>`<pattern id="${id}" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M.5 .5L3.5 4L6.5 .5" fill="none" stroke="#2b1140" stroke-opacity=".17" stroke-width="1.6"/></pattern>`));
const vinyl=(K,d)=>P(d,K.raw('c_v',id=>`<radialGradient id="${id}" cx=".36" cy=".24" r=".92"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#2b1140" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></radialGradient>`));
const inside=(K,d,s)=>`<g clip-path="${K.clip(d)}">${s}</g>`;
// a silk ribbon from x,y along dx,dy with one lazy S in it and a swallow tail
const rb=(K,x,y,dx,dy,w,a,c)=>{const l=Math.hypot(dx,dy),u=dx/l,v=dy/l,q=(r,s,z=0)=>`${n(x+dx*r-v*(s*w/2+z))} ${n(y+dy*r+u*(s*w/2+z))}`;return P(`M${q(0,-.7)}C${q(.33,-1,a)} ${q(.67,-1,-a)} ${q(1,-1)}L${q(.9,0)}L${q(1,1)}C${q(.67,1,-a)} ${q(.33,1,a)} ${q(0,.7)}Z`,silk(K,c,+(Math.abs(dx)>Math.abs(dy))))};
const bow=(K,c,s=1)=>T(`scale(${s})`,P('M0 0C-16 -13 -20 9 0 0C16 -13 20 9 0 0Z',K.V(c)));
const bell=(K,x,y,r,c=GOLD)=>E(x,y,r,r,K.V(c,.42))+S(`M${n(x-r*.62)} ${n(y+r*.34)}H${n(x+r*.62)}`,'#6b3322',n(r*.24))+E(x,y+r*.34,n(r*.22),n(r*.22),'#6b3322')+E(x-r*.36,y-r*.42,n(r*.26),n(r*.26),'#fff',o(.85));
// woolly trim: soft balls along a sagging line
const fluff=(K,x0,y0,x1,y1,sag,r,k,c=CREAM)=>{let s='';for(let i=0;i<=k;i++){const q=i/k,z=i%2?n(r*.9):r;s+=E(x0+(x1-x0)*q,y0+(y1-y0)*q+sag*4*q*(1-q),z,z,K.V(c,.15))}return S(`M${x0} ${y0}Q${n((x0+x1)/2)} ${n((y0+y1)/2+sag*2)} ${x1} ${y1}`,dk(c,.12),n(r*1.5))+s};
const holly=(K,x,y,s=1)=>T(`translate(${x} ${y}) scale(${s})`,[-1,1].map(i=>T(`scale(${i} 1)`,P('M1 0C3 -5 6 -4 8 -7C10 -5 13 -7 16 -6C15 -3 17 -1 15 2C12 1 11 4 8 3C6 5 3 3 1 0Z',K.G('#6cc27a','#23694f'))+S('M3 -.5L12 -3','#c5ecb0',1.1,o(.6)))).join('')+E(-3,1,3.4,3.4,K.B('#e5485a'))+E(3,1.5,3.4,3.4,K.B('#e5485a'))+E(0,-3,3.4,3.4,K.B('#f0606c')));
const note=(x,y,s,c,two,r=0)=>T(`translate(${x} ${y}) rotate(${r}) scale(${s})`,two?E(-7,7,4.8,3.6,c,'transform="rotate(-20 -7 7)"')+E(7,4,4.8,3.6,c,'transform="rotate(-20 7 4)"')+S('M-3 6V-9L11 -12V3',c,2.4)+S('M-3 -7L11 -10',c,4.6):E(-3,7,5.2,3.9,c,'transform="rotate(-20 -3 7)"')+S('M1.5 6V-12C3 -6 9 -6 8 1',c,2.8));
const FLAKE='M0 -7V7M-6 -3.5L6 3.5M6 -3.5L-6 3.5M-2 -6L0 -4L2 -6M-2 6L0 4L2 6';
// a smooth crystal standing on 0,0
const ice=(K,h,w)=>{const a=n(w*.86),b=n(-h*.7),g=lin(K,'ice',[[0,'#f2fdff'],[.45,'#8fdcff'],[1,'#5577ea']],.3,1);return P(`M${-w} 0L${-a} ${b}L0 ${-h}L${a} ${b}L${w} 0Z`,g,'stroke="#bfeeff" stroke-width="1.6"')+P(`M0 ${-h}L${-a} ${b}L${-w} 0H${n(-w*.3)}L${n(-w*.2)} ${b}Z`,'#fff',o(.55))+P(`M0 ${-h}L${a} ${b}L${w} 0H${n(w*.45)}L${n(w*.4)} ${b}Z`,'#3b3fc4',o(.25))};
// fairy-light bulbs whose colours melt into one another. ps: [x,y,turn]
const bulbs=(K,ps,z=1)=>{const id=K.id(),tr=([x,y,r=0])=>`translate(${n(x)} ${n(y)}) rotate(${n(r)})`+(z===1?'':` scale(${z})`),set=k=>ps.map((p,i)=>`<use href="#${id}" transform="${tr(p)}" fill="${LIGHTS[(i+k)%5]}"/>`).join('');return`<defs><g id="${id}"><path d="M-3.5 1C-7 7 -4 14 0 16C4 14 7 7 3.5 1Z"/><circle cy="8" r="13" opacity=".2"/></g></defs>`+set(0)+W('a',set(1))+W('a c-l',set(3))+U(K,S('M-1.5 0H1.5','#2f6a55',4.6)+E(-1.6,7,1.3,2.4,'#fff',o(.8)),ps.map(tr))};

const xm={season:'christmas'},C_='common',R_='rare',E_='epic',L_='legendary',X_='ultra';
const it=(tier,id,slot,name,line,ref='',x={})=>({id:'c_'+id,name,slot,line,ref,tier,...x});
const WI={set:'wintertide',...xm},CA={set:'caravan',...xm},FR={set:'frost',...xm},PR={set:'praise'},SP={set:'spring'},HA={set:'harvest'};
const items=[],R={head:{},body:{},cloak:{},feet:{},hand:{},off:{},companion:{},waist:{},back:{},aura:{},view:{}},put=x=>{for(const k in x)Object.assign(R[k],x[k])};

/* ==================== CHRISTMAS ==================== */
items.push(
 it(X_,'frost','body','Frost armour','Forged out of the coldest night of the year, then somebody added fairy lights.','',FR),
 it(X_,'aurora','cloak','Northern-lights cloak','The sky went missing over the far north. We may know something about it.','',FR),
 it(L_,'starstaff','hand','Star of Bethlehem staff','They saw the star and could not stop smiling.','MAT.2.10',CA),
 it(L_,'globe','off','Snow-globe orb','A whole village in there, and it is always about to be Christmas.','',FR),
 it(L_,'lights','aura','Fairy lights','Untangled at last, and it only took all afternoon.','',WI),
 it(L_,'star','aura','Star in the east','It went ahead of them until it stood over the place.','MAT.2.9',CA),
 it(E_,'frosthelm','head','Frost helm','Keeps a cool head. Rather too cool, if anything.','',FR),
 it(E_,'turban','head',"Star-watcher's turban",'Wound for a long road and one simple plan: follow the star.','MAT.2.1',CA),
 it(E_,'lantern','hand','Winter lantern','Small light, large welcome.','',WI),
 it(E_,'reindeer','companion','Lantern reindeer calf','Has not worked out its legs yet, but you will never lose it in the dark.','',xm),
 it(E_,'snow','aura','First snow','He spreads the snow like wool.','PSA.147.16',xm),
 it(E_,'gifts','off','Three gifts','Gold, frankincense and myrrh, carried very carefully.','MAT.2.11',CA),
 it(E_,'dunes','cloak','Caravan cloak','Desert below, starlight above, two camels on the hem.','',CA),
 it(R_,'bobble','head','Snow day hat','Ear flaps, plaits and a bobble with a mind of its own.','',WI),
 it(R_,'coat','body','Winter coat','Mittens on a string, because we know you.','',WI),
 it(R_,'magi','body',"Traveller's robe",'Packed for a journey that was worth every mile.','MAT.2.9',CA),
 it(R_,'scarf','cloak',"Grandma's long scarf",'She was asked for a short one. She does not do short ones.','',WI),
 it(R_,'scarlet','cloak','Scarlet snow cape','When it snows, she has no fear for her household.','PRO.31.21',xm),
 it(R_,'jingle','feet','Jingle boots','Useless for sneaking. Excellent for everything else.','',xm),
 it(R_,'bells','waist','Sleigh-bell belt','You will be heard before you are seen, and people will smile.','',WI),
 it(R_,'camel','companion','Young camel','Carries the luggage, a grudge, and a very nice blanket.','ISA.60.6',CA),
 it(C_,'antlers','head','Reindeer headband','You will forget you are wearing it. Doorways will remind you.','',xm),
 it(C_,'jumper','body','Flock jumper','One sheep has wandered off up by the collar. Somebody is looking for it.','',xm),
 it(C_,'stable','body',"Stable hand's tunic",'Swept the floor, fed the donkey, still has straw in odd places.','',xm),
 it(C_,'snowboots','feet','Snow boots','Built for the first footprints of the morning.','',WI),
 it(C_,'crook','hand','Candy-stripe crook','For guiding sheep with a sweet tooth.','',xm),
 it(C_,'ginger','off','Gingerbread shield','One bite missing. It was a long watch.','',xm),
 it(C_,'sledge','back','Snow sledge','Uphill, you carry it. Downhill, it carries you.','',WI),
 it(C_,'sack','back','Sack of presents','None of them are for you. That is the good part.','',xm));
put({
head:{
 c_frosthelm(K){const f=lin(K,'fh',[[0,'#e9fbff'],[.4,'#8fd4fb'],[.8,'#4f74dc'],[1,'#a9d8ff']],.35,1);let c='';[[-62,48,7],[62,48,7],[-42,60,8],[42,60,8],[-21,68,8.5],[21,68,8.5],[0,80,9.5]].forEach(([a,h,w])=>c+=T(`translate(100 72) rotate(${a})`,ice(K,h,w)));
  return{cover:'hat',noEars:1,back:E(100,42,78,58,K.glow('#9fe4ff',.6))+c,
  front:P('M54 106C40 80 48 38 100 36C152 38 160 80 146 106C149 118 146 130 139 136C132 130 129 116 131 104C132 88 122 80 100 90C78 80 68 88 69 104C71 116 68 130 61 136C54 130 51 118 54 106Z',f)+S('M69 104C68 88 78 80 100 90C122 80 132 88 131 104','#effcff',3.4)+S('M53 74Q76 58 100 72Q124 58 147 74','#3f5cc8',2.2,o(.5))+S('M60 64Q68 48 84 43','#fff',5.4,o(.85))+S('M147 88Q146 74 138 62','#fff',2.4,o(.6))
  +tube('M54 66C64 46 82 40 100 40C118 40 136 46 146 66','#d7efff',5.6)+twin(K,S('M59 108Q58 120 61 130','#e9fbff',2.2,o(.8))+E(58,97,3,3,'#eafcff'))
  +E(100,62,14,14,K.glow('#e6fbff',.9))+E(100,62,10,10,K.V('#4a78e0',.4))+at(100,62,W('t2',S(FLAKE,'#fff',2)))+W('t c-2',spark(72,26,6,'#fff')+spark(134,34,5,'#fff'))+W('t',spark(108,2,6,'#fff')+spark(46,52,4,'#fff'))}},
 c_bobble(K){const c='#2f8c94',D='M53 76C46 46 68 27 100 27C132 27 154 46 147 76C130 67 70 67 53 76Z';let tr='';
  [[66,58],[83,51],[100,49],[117,51],[134,58]].forEach(([x,y],i)=>tr+=at(x,y,i%2?S('M-4.5 0H4.5M-2.3 -4L2.3 4M2.3 -4L-2.3 4',CREAM,1.7):P('M0 -8L5 0H2.5L6 6H-6L-2.5 0H-5Z','#ff9a8d')));
  const flap=P('M49 74C43 92 45 112 54 120C63 116 67 98 67 78Z',K.V(c))+fluff(K,48,86,54,119,0,3.2,5)+at(54,121,W('g',tube('M0 0C-3 10 2 16 -1 26',CREAM,5)+S('M-3 6l4 3M-2 13l4 3M-2 20l4 3',RED,2)+E(-1,31,6,6,K.V('#ff8d80',.2))));
  return{cover:'hat',noEars:1,back:'',front:W('b',P(bumps(100,20,14,13,10,0,360,.62)+'Z',K.V('#ffffff',.17))+S('M92 14a5 5 0 0 1 7 -3M103 18a5 5 0 0 1 5 3','#cfc3dc',1.8,o(.6)))+P(D,K.V(c))+knit(K,D)+S('M61 66Q100 52 139 66M66 45Q100 33 134 45','#ffd98a',2.4)+tr+S('M64 52Q69 41 80 36','#c9f4f0',4.5,o(.6))+twin(K,flap)+fluff(K,51,79,149,79,-6,8,12)}},
 c_antlers(K){const a='#b9784a',h=S('M72 44C64 34 56 28 55 11',dk(a,.36),7.5)+tube('M72 44C64 34 56 28 55 11',a,7)+tube('M62 30C54 30 46 26 43 17',a,6)+tube('M57 20C62 17 65 12 65 6',a,5.5)+P('M58 53C44 54 37 46 38 40C48 37 60 42 63 49Z',K.V(a))+P('M56 50C48 50 43 46 42 43C49 42 56 45 58 48Z','#f7bfae');
  return{cover:'none',back:'',front:twin(K,h)+tube('M49 84C50 54 74 38 100 38C126 38 150 54 151 84','#c93f52',8)+S('M53 72Q60 48 90 43','#ffc0b8',2.2,o(.7))+holly(K,71,46,.95)+bell(K,129,49,6.5)}},
 c_turban(K){const c='#22909a',g='#f3b13f',fold=dk(c,.35),lobe='M45 80C32 54 56 26 98 27C128 30 126 50 104 62C84 66 60 68 45 80Z';
  return{cover:'hat',back:W('r',rb(K,142,68,18,86,24,7,c)+rb(K,136,70,10,70,16,5,g)),
  front:P('M56 58C54 30 74 13 100 13C126 13 146 30 144 58Z',K.V('#7b3f8f'))+S('M72 34Q80 21 94 19','#eab8ee',4,o(.6))+T('matrix(-1 0 0 1 200 0)',P(lobe,K.V(c))+S('M52 70C54 50 72 38 98 38M66 66C70 54 84 46 104 48',fold,2,o(.4)))+P(lobe,K.V(lt(c,.08)))
  +S('M50 72C50 50 70 36 100 36M62 68C66 54 82 46 108 46',fold,2,o(.42))+S('M47 77C40 56 60 31 96 30',g,3)+S('M54 60Q58 46 72 38','#d2fbf6',4.6,o(.65))+S('M47 80C66 67 134 67 153 80',dk(g,.32),6.5)+S('M47 79.5C66 66.5 134 66.5 153 79.5',lt(g,.15),4)
  +E(100,50,10,10,K.V(g,.42))+E(100,50,6.4,6.4,K.B('#e5485a'))+E(98,47.5,1.8,1.8,'#fff',o(.85))+E(100,22,22,22,K.glow('#ffe9a0',.8))+S('M100 24V41','#ffe9a6',2.4)+W('t2',spark(100,21,14,'#fff0b0')+T('rotate(45 100 21)',spark(100,21,8,'#fff')))}}
},
body:{
 c_frost(K){let c='',s='';[[-74,46,7],[-50,60,8.5],[-28,48,7.5]].forEach(([a,h,w])=>c+=T(`translate(74 160) rotate(${a})`,ice(K,h,w)));
  for(let i=0;i<7;i++){const x=65+i*11.7,y=188-Math.abs(i-3)*1.7;s+=T(`translate(${n(x)} ${n(y)}) rotate(${n(180+(3-i)*-4)}) translate(0 4)`,ice(K,i%2?24:33,6.6))}
  const br='M82 131C72 138 68 150 67 162C67 174 66 182 64 188C76 197 124 197 136 188C134 182 133 174 133 162C132 150 128 138 118 131Z';
  return{sleeve:'#4a6fd0',cuff:'#dff6ff',pauldron:'#bfe9ff',under:E(100,176,104,84,K.glow('#7fd8ff',.75))+W('n',spark(26,176,5,'#fff')+spark(170,132,4.4,'#d9f6ff')+E(40,214,2,2,'#fff'))+W('n c-3',spark(178,190,5,'#fff')+spark(22,126,4,'#d9f6ff')+E(160,222,2,2,'#fff')),
  main:P(TUNIC,K.V('#3f57b8',.4))+s+P(br,lin(K,'br',[[0,'#f0fdff'],[.4,'#94dcff'],[.8,'#5a7ae8'],[1,'#b6e6ff']],.35,1))+inside(K,br,P('M60 128L100 146L84 200H50Z','#fff',o(.32))+P('M140 128L100 146L118 200H150Z','#3b3fc4',o(.22))+P('M84 128H116L100 146Z','#fff',o(.35)))+S('M70 166Q84 174 100 166Q116 174 130 166','#fff',2,o(.6))+S('M76 152Q78 141 87 137','#fff',5,o(.9))+S('M65 187Q100 202 135 187','#e6f9ff',4)
  +W('p',E(100,157,22,22,K.glow('#ffffff',.95)))+at(100,157,W('t2',spark(0,0,12,'#fff')+T('rotate(45)',spark(0,0,7,'#cdf3ff'))))
  +S('M70 142Q84 188 132 178','#2f8a68',2)+bulbs(K,[[72,148,30],[79,161,24],[89,171,16],[101,176.5,6],[114,178.5,0],[126,178.5,-4]],.58)}},
 c_coat(K){const c='#cf3f55',D='M84 130C72 136 69 148 67 162C65 180 58 196 56 207C64 217 84 220 100 220C116 220 136 217 144 207C142 196 135 180 133 162C131 148 128 136 116 130Z';
  const mit=P('M-7 0H6C9 6 8 16 0 17C-8 16 -9 8 -7 0Z',K.V('#2f8c94'))+P('M5 4C10 2 13 6 10 9C8 12 5 11 4 9Z',K.V('#3aa0a8'))+E(-1,9,2.2,2.2,CREAM)+fluff(K,-6,0,6,0,0,3,4);
  return{sleeve:c,cuff:CREAM,under:P('M80 205V236H98V212H102V236H120V205Z','#4a3a5e'),main:P(D,K.V(c))+S('M69 165Q84 172 97 170M103 170Q116 172 131 165M65 184Q82 192 97 190M103 190Q118 192 135 184',dk(c,.35),2,o(.4))+S('M75 158Q77 146 86 140','#ffc2c0',4.6,o(.6))+S('M100 142V212',dk(c,.3),2.2,o(.5))
  +[157,174].map(y=>S(`M91 ${y}H109`,'#7a3040',2)+tube(`M95 ${y+3}L105 ${y-3}`,'#e8b878',5)).join('')+S('M80 138C78 160 84 176 85 186M120 138C122 160 116 176 115 186','#fff0cf',1.8)+at(85,188,W('w',mit))+at(115,188,W('w c-2',T('scale(-1 1)',mit)))+fluff(K,59,207,141,207,7,6.6,11)+fluff(K,80,139,120,139,7,7,6)}},
 c_jumper(K){const c='#3f9a8a',D='M84 130C73 136 70 148 68 162C66 176 63 188 62 197C67 206 84 209 100 209C116 209 133 206 138 197C137 188 134 176 132 162C130 148 127 136 116 130Z';
  const sh=P(bumps(0,0,7,5,8,0,360,.6)+'Z','#fffaf0')+S('M-3 5V8M3 5V8','#4a3448',1.8)+E(-7,-1,3,2.6,'#4a3448');
  return{sleeve:c,cuff:'#ffc861',bands:[CREAM,RED,CREAM],under:P('M78 196C76 210 77 224 77 232H98L100 212L102 232H123C123 224 124 210 122 196Z',K.G('#5a4668','#7d6490')),main:P(D,K.V(c))+inside(K,D,S('M62 160Q100 174 138 160M60 187Q100 202 140 187',CREAM,2.4,'stroke-dasharray=".1 5"')+S('M60 193Q100 208 140 193',RED,3))+knit(K,D)+U(K,sh,['translate(83 178)','translate(101 181)','translate(119 178)','translate(113 154) rotate(-14) scale(-.8 .8)'])+S('M63 200Q100 215 137 200','#ffc861',7)+S('M66 201l0 3M75 203v3M84 205v3M93 206v3M102 206v3M111 205v3M120 204v3M129 202v3',dk('#ffc861',.3),1.6,o(.5))+tube('M84 135Q100 150 116 135','#ffc861',8)}},
 c_stable(K){const c='#c79a62',v='#7d5a48',st='#ffd977';
  return{sleeve:'#efdcb8',cuff:c,main:P(TUNIC,K.V('#efdcb8',.26))+P('M84 130C73 136 70 148 68 162C66 178 63 190 61 200Q74 208 88 208C90 180 90 156 87 132ZM116 130C127 136 130 148 132 162C134 178 137 190 139 200Q126 208 112 208C110 180 110 156 113 132Z',K.V(v))+S('M87 134C90 160 90 184 88 206M113 134C110 160 110 184 112 206',lt(v,.4),2,'stroke-dasharray="4 3.4"')+S('M92 142L108 150M108 142L92 150M93 154L107 161M107 154L93 161','#a8643c',2.2)
  +P('M116 190L129 187L131 199L118 202Z',K.V('#5f9ac0'))+S('M116 190L129 187L131 199L118 202Z','#f6e6c4',1.5,'stroke-dasharray="2.5 2.5"')+tube('M66 179Q100 189 134 179',c,6.5)+S('M70 180l3 4M80 182l3 4M90 183l3 4M108 184l3 4M118 182l3 4M127 180l3 4',dk(c,.4),1.6,o(.6))+S('M78 180L70 168M81 181L77 165M84 182L85 168M72 206L69 214M80 208L79 217M124 207L128 214M95 211L93 218',st,2.3)+tube('M96 184Q92 194 94 203M100 185Q102 194 99 201',c,3.6)}},
 c_magi(K){const c='#8d3f8c',g='#f3b13f',tl='#22909a',e='M88 132C88 168 83 206 80 230M112 132C112 168 117 206 120 230';let d='';[158,200,216].forEach(y=>d+=P(`M100 ${y-7}L105 ${y}L100 ${y+7}L95 ${y}Z`,g)+E(100,y,1.8,1.8,'#fff3d0'));
  return{sleeve:c,cuff:g,long:1,main:P(ROBE,K.V(c))+P('M88 131C88 168 83 206 80 231Q100 235 120 231C117 206 112 168 112 131Z',K.G('#ffdf8c','#ef9a4a'))+d+S(e,tl,4)+S(e,'#fff0c4',1.5,'stroke-dasharray=".1 4.5"')+S('M58 218Q66 226 78 229M142 218Q134 226 122 229',g,4)+[[68,207,5.4],[74,192,3.6],[132,207,5.4],[126,192,3.6]].map(([x,y,r])=>spark(x,y,r,'#ffe39a')).join('')
  +P('M66 173Q100 183 134 173L135 187Q100 198 65 187Z',K.V(tl))+S('M67 178Q100 188 133 178M67 183Q100 193 134 183','#8fe6dc',1.4,o(.6))+W('r',rb(K,113,188,5,30,9,3,tl)+S('M114 219v5M118 219v5M122 217v5',g,1.8))+E(112,186,5.4,5.4,K.V(g,.42))+E(112,186,2.6,2.6,K.B('#e5485a'))}}
},
cloak:{
 c_aurora(K){const cu=(k,c,d)=>P(d,lin(K,'au'+k,[[0,c,0],[.55,c,.5],[.93,c,.95],[1,'#fff',.7]])),pine='M0 -16L5 -8H2.5L7 0H3L9 9H-9L-3 0H-7L-2.5 -8H-5Z',pn=(a)=>U(K,P(pine,'#0f2348'),a);
  return{back:E(100,120,116,126,K.glow('#5fe8d0',.4))
   +W('v',cu(1,'#5dffc0','M-22 40C-6 22 4 52 20 30S48 16 62 34V150C46 132 34 168 18 148S-8 170 -22 156Z')+cu(1,'#5dffc0','M138 34C152 16 164 52 180 30S208 22 222 40V156C208 170 196 134 182 148S154 132 138 150Z'))
   +W('v c-2',cu(2,'#b58bff','M-8 2C16 -14 36 12 62 -6S116 -20 140 -4S184 10 208 -8V92C184 112 160 84 138 100S88 82 62 102S14 86 -8 108Z'))
   +W('v c-3',cu(3,'#5fc8ff','M6 74C20 58 30 84 44 68V206C32 190 20 214 6 198ZM156 68C170 84 180 58 194 74V198C180 214 168 190 156 206Z'))
   +P(CB,K.G('#141a4a','#1d3a78'))+P('M80 132C58 140 42 184 35 224C40 231 48 234 56 236C58 200 66 160 84 140ZM120 132C142 140 158 184 165 224C160 231 152 234 144 236C142 200 134 160 116 140Z',lin(K,'ngt',[[0,'#1b1f5e'],[.45,'#22608c'],[.72,'#3fd0a8'],[1,'#b9ffe0']]))
   +inside(K,CB,W('o',S('M30 190Q46 172 60 184T90 176M110 176Q128 188 144 180T172 190','#b58bff',7,o(.55))+S('M30 202Q48 186 62 196M138 196Q152 186 172 202','#7dffd0',5,o(.7)))+P('M30 226Q50 214 70 228V244H30ZM130 228Q150 214 170 226V244H130Z','#f4fbff')+pn(['translate(43 221)','translate(54 225) scale(.8)','translate(157 221)','translate(146 225) scale(.8)','translate(36 226) scale(.6)','translate(164 226) scale(.6)']))
   +W('t',spark(62,164,5,'#fff')+spark(146,172,4,'#fff'))+W('t c-2',spark(138,158,5,'#fff')+spark(52,180,4,'#fff')),
  front:P(collar,K.V('#2a3f9a'))+fluff(K,64,151,136,151,4,7.4,10,'#eaf6ff')+E(100,157,17,17,K.glow('#8fffe0',.9))+E(100,157,9,9,K.V('#bfe9ff',.42))+at(100,157,W('t2',spark(0,0,8,'#fff')))+W('n',spark(12,120,5,'#d8fff0')+spark(186,84,4.4,'#e8dcff'))+W('n c-3',spark(190,150,5,'#d8fff0')+spark(20,66,4.4,'#e8dcff'))}},
 c_scarf(K){const c=RED,A='M120 134C142 124 154 144 172 134C182 129 188 133 194 140L188 164C178 156 170 162 158 165C144 168 132 162 118 158Z',B='M62 146C60 133 80 127 100 127C120 127 140 133 138 146C137 160 118 164 100 164C82 164 63 160 62 146Z',H='M72 152C70 170 67 186 68 204L88 206C89 188 92 170 92 154Z';
  const bar=(ps,w)=>ps.map((d,i)=>S(d,i%2?'#ffd98a':CREAM,w)).join('');
  return{back:W('x',S('M190 143l8 3M189 149l8 3M187 155l8 3M186 161l7 4','#ffd98a',3)+P(A,K.V(c))+inside(K,A,bar(['M138 122V172','M154 126V176','M171 122V172'],6))+knit(K,A)),
  front:W('r',S('M70 204v8M75 205v8M80 205v8M85 205v8','#ffd98a',3)+P(H,K.V(c))+inside(K,H,bar(['M60 170H100','M60 183H100','M60 196H100'],6))+knit(K,H))+P(B,K.V(c))+inside(K,B,bar(['M74 124Q66 146 78 168','M100 124V170','M126 124Q134 146 122 168'],7))+knit(K,B)+S('M70 142Q78 134 90 133','#ffd0cc',4,o(.55))}},
 c_dunes(K){const a='M35 240V214Q50 196 72 210V240ZM128 240V206Q148 194 166 216V240Z',cm='M-9 8V1C-10 -3 -6 -4 -4 -2C-2 -8 3 -8 4 -2C6 -1 7 -4 7 -8C9 -10 12 -8 11 -6C10 -5 9 -6 9 -4C9 1 7 3 5 3V8H3V4H-6V8Z',g='#ffcf5e';
  return{back:E(100,216,98,46,K.glow('#ffb35e',.55))+P(CB,K.G('#123c5c','#4d2a63'))+P('M80 132C58 140 42 184 35 224C40 231 48 234 56 236C58 200 66 160 84 140ZM120 132C142 140 158 184 165 224C160 231 152 234 144 236C142 200 134 160 116 140Z',lin(K,'dusk',[[0,'#17607c'],[.5,'#5a4a9c'],[.78,'#d9688a'],[1,'#ffb35e']]))+inside(K,CB,P(a,'#e8913f')+W('o',at(50,199,P(cm,'#5a2a48'))+T('translate(151 197) scale(-1 1)',P(cm,'#5a2a48')))+P('M35 240V226Q56 212 74 226V240ZM126 240V224Q146 210 166 228V240Z','#b9572f'))+W('t',spark(60,166,7,'#fff3c0')+spark(150,180,4,'#fff3c0'))+W('t c-2',spark(141,166,6,'#fff3c0')+spark(48,186,4,'#fff3c0'))+[[66,154],[134,154],[55,176],[145,190]].map(([x,y])=>E(x,y,1.2,1.2,'#fff')).join('')+S('M36 224Q44 233.5 56 235.5M164 224Q156 233.5 144 235.5',g,3),
  front:P(collar,K.V('#1f7c8c'))+S('M65 156Q82 157 93 151M135 156Q118 157 107 151',g,3)+[[70,157],[78,157.5],[86,155],[114,155],[122,157.5],[130,157]].map(([x,y])=>E(x,y+3.5,2.6,2.6,K.B(g))).join('')+S('M92 151Q100 157 108 151',g,2.6)+clasp(K,g,'#22b5b0')}},
 c_scarlet(K){const c='#c9283f',fl=S('M-6 0H6M-3 -5.2L3 5.2M3 -5.2L-3 5.2','#ffe3e0',1.8);
  return{back:cloakBase(K,c,'#7d1c3c')+U(K,fl,['translate(51 206)','translate(149 206)','translate(63 180) scale(.7)','translate(137 180) scale(.7)','translate(46 222) scale(.5)','translate(154 222) scale(.5)'])+fluff(K,36,225,57,236,2,6.4,4)+fluff(K,143,236,164,225,2,6.4,4),
  front:P(collar,K.V(c))+W('r',rb(K,97,154,-10,32,8,4,'#f7f0e4')+rb(K,103,154,10,30,8,-4,'#f7f0e4'))+fluff(K,64,150,136,150,5,8.4,9)+at(100,156,bow(K,'#fff7ea')+bell(K,0,1,5.4))}}
},
feet:{
 c_snowboots(K){const c='#2f8c94';return P('M77 210H98V234H77Z',K.G(dk(c,.2),c,1,0))+P('M77 222C70 226 65 233 65 239C65 245 73 246 82 246C93 246 99 244 99 237V222Z',K.V(c))+S('M67 242.5Q80 247 98 242','#f7efe0',5)+S('M70 244v1.5M77 245v1.5M84 245v1.5M91 244v1.5','#b9a4a8',1.8)+S('M81 220l10 4M91 220l-10 4M80 227l10 4M90 227l-10 4','#ffd98a',2.2)+S('M69.5 235Q72 230 77 228','#c9f4f0',2.8,o(.65))+fluff(K,77,211,98,211,1,5.6,4)},
 c_jingle(K){const c='#3f9a5c';return P('M80 206H96V232H80Z',CREAM)+S('M80 211H96M80 218H96',RED,3.4)+P('M81 224C74 230 68 232 62 229C54 224 60 216 66 220C62 210 48 218 52 230C55 240 66 246 82 246C93 246 99 243 98 236L97 224Z',K.V(c))+S('M80 224Q89 229 98 224',lt(RED,.15),5)+S('M70 238Q76 235 80 230',lt(c,.7),2.6,o(.6))+S('M60 240Q76 247 97 242',dk(c,.4),2.4,o(.45))+at(64,221,W('w',bell(K,0,2,5)))}
},
hand:{
 c_starstaff:{r:-4,art:K=>{let r='';for(let i=0;i<8;i++)r+=T(`rotate(${i*45})`,P(i%2?'M-2 -8L-5 -44Q0 -48 5 -44L2 -8Z':'M-2.5 -8L-8 -62Q0 -68 8 -62L2.5 -8Z',lin(K,'sr',[[0,'#fff3b8',0],[1,'#ffe48a',.75]])));
  return at(0,-78,E(0,0,58,58,K.glow('#ffe08a',.85))+W('z',r))+tube('M0 68V-46','#7a5ac0',7.5)+S('M-3.4 58H3.4M-3.4 52H3.4M-3.4 -28H3.4M-3.4 -22H3.4',GOLD,3.4)+E(0,69,4.6,4.6,K.B(GOLD))+tube('M0 -44C-26 -48 -32 -78 -20 -96M0 -44C26 -48 32 -78 20 -96',GOLD,6.4)+E(-20,-98,4.4,4.4,K.B('#ffdf8a'))+E(20,-98,4.4,4.4,K.B('#ffdf8a'))+E(0,-44,6,6,K.V(GOLD,.42))+E(0,-44,3.2,3.2,K.B('#4fb4ff'))
  +at(0,-78,W('t2',T('rotate(45)',spark(0,0,17,'#ffe9a0'))+P('M0 -25Q3.5 -3.5 25 0Q3.5 3.5 0 25Q-3.5 3.5 -25 0Q-3.5 -3.5 0 -25Z',K.V('#fff3b0',.16)))+E(0,0,5,5,'#fff'))+W('n',spark(-32,-44,4.4,'#fff0b0')+spark(26,-34,3.6,'#fff0b0'))+W('n c-3',spark(-24,-14,3.6,'#fff0b0')+spark(34,-104,4,'#fff')+spark(-38,-108,4,'#fff'))}},
 c_lantern:{r:0,art:K=>W('g',W('p',E(0,38,48,48,K.glow('#ffcf6a',.85)))+tube('M-13 20C-16 -4 16 -4 13 20','#6f6a92',4)+P('M-15 24C-17 34 -17 46 -15 56H15C17 46 17 34 15 24Z',K.G('#fff6cc','#ffb648'))+T('translate(0 50) scale(.56)',flame(K))+S('M-7 25V55M7 25V55','#4d486e',2.4)+P('M-19 26C-18 16 -8 12 0 11C8 12 18 16 19 26Z',K.V('#6f6a92',.42))+P('M0 14.5L1.8 18.5L6 19L3 21.8L3.8 25.5L0 23.5L-3.8 25.5L-3 21.8L-6 19L-1.8 18.5Z','#ffe9a0')+P('M-19 55H19C20 62 16 65 0 65C-16 65 -20 62 -19 55Z',K.V('#6f6a92',.42))+S('M-13 20Q-10 16 -6 15','#dcd9f4',2.4,o(.8))+holly(K,0,57,.72))},
 c_crook:{r:-4,art:K=>{const d='M0 68V-68C0 -96 -31 -96 -31 -72C-31 -66 -28 -62 -25 -61';return S(d,dk(RED,.35),10.5)+S(d,'#fffaf2',8.6)+S(d,'#e5485a',8.6,'stroke-dasharray="7 9" stroke-linecap="butt"')+S(d,'#fff',2,`transform="translate(-2 -1)" ${o(.7)}`)+at(0,-36,rb(K,-1,2,-10,26,8,4,'#3f9a5c')+rb(K,1,2,8,24,8,-4,'#3f9a5c')+bow(K,'#4fb072')+bell(K,0,1,5))}}
},
off:{
 c_globe:{art:K=>{const B='M0 -58A29 29 0 1 1 -.1 -58Z',pine='M0 -16L5 -8H2.5L7 0H3L9 9H-9L-3 0H-7L-2.5 -8H-5Z',f=(a,c)=>W('m'+c,a.map(([x,y,r])=>E(x,y,r,r,'#fff')).join(''));
  return W('p',E(0,-29,58,58,K.glow('#a8e2ff',.9)))+P(B,lin(K,'gl',[[0,'#20357e'],[.6,'#5b7fd8'],[1,'#c9b8f4']]))+inside(K,B,E(12,-44,5.4,5.4,'#fff3c4')+E(14.5,-45.5,4.6,4.6,'#30489a')+P('M-34 -16Q-14 -30 6 -20T34 -20V4H-34Z','#a9c8f2')+U(K,P(pine,K.G('#5cc2a0','#1f6a60')),['translate(-17 -21)','translate(18 -20) scale(.85)'])+P('M-8 -24H8V-9H-8Z',K.V('#c9654a'))+P('M-11 -23L0 -35L11 -23Z',K.V('#ffffff',.18))+P('M-5 -20H-1V-15H-5ZM2 -20H5V-9H2Z','#ffdf7a')+P('M-34 -10Q-10 -16 8 -10T34 -12V4H-34Z','#fff')+f([[-16,-44,1.6],[6,-50,1.4],[20,-34,1.6],[-4,-34,1.3],[-23,-28,1.3]],'')+f([[-9,-52,1.3],[14,-42,1.4],[-20,-38,1.4],[3,-40,1.5],[24,-26,1.3]],' c-2')+f([[-2,-46,1.4],[-13,-30,1.4],[10,-30,1.3],[21,-46,1.3]],' c-3'))
  +E(0,-29,29,29,K.raw('c_gs',id=>`<radialGradient id="${id}" cx=".36" cy=".26" r=".8"><stop stop-color="#fff" stop-opacity=".4"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#dff4ff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></radialGradient>`))+S('M-22 -34Q-20 -46 -10 -51','#fff',4,o(.9))+S('M23 -20Q19 -11 12 -7','#fff',2.2,o(.7))
  +P('M-20 -5C-10 1 10 1 20 -5C24 0 25 6 24 10H-24C-25 6 -24 0 -20 -5Z',K.V(GOLD,.42))+tube('M-24 10H24','#ffd876',5.4)+W('t',spark(-28,-56,6,'#fff')+spark(30,-50,5,'#fff'))+W('n c-3',spark(-34,-22,4,'#dff6ff')+spark(35,-28,4,'#dff6ff')+spark(4,-70,4,'#fff'))}},
 c_ginger:{front:1,art:K=>{const D='M14 -32C6 -36 -8 -36 -18 -30C-34 -20 -39 -2 -32 14C-24 32 -4 39 14 33C32 26 40 8 35 -10C30 -8 26 -11 26 -16C20 -15 15 -19 17 -25C13 -26 12 -29 14 -32Z',p='M0 -14L4 -5L14 -4L6.5 2.5L9 12L0 7L-9 12L-6.5 2.5L-14 -4L-4 -5Z';let z='';for(let i=0;i<13;i++){const a=(-10+i*21)*Math.PI/180;z+=(i?`Q${n(33*Math.cos(a-.18))} ${n(33*Math.sin(a-.18))} `:'M')+`${n(26*Math.cos(a))} ${n(26*Math.sin(a))}`}
  return T('translate(1.5 2)',P(D,'#6e3524'))+P(D,K.V('#c27a42',.34))+S(z,'#8a4a2c',4.4,'transform="translate(.6 1.4)" opacity=".4"')+S(z,'#fffaf2',3.6)+P(p,'#fffaf2','stroke="#fffaf2" stroke-width="5"')+P(p,K.V('#ff8fa0',.2))+[[-20,-14,'#5cc48a'],[-21,9,'#ffc94d'],[-7,-23,'#e5485a'],[-6,22,'#6ab8f0'],[14,19,'#5cc48a'],[22,4,'#e5485a']].map(([x,y,c])=>E(x,y,3.8,3.8,K.B(c))).join('')+S('M-30 -6Q-28 -18 -20 -25','#ffe2bd',3,o(.6))+[[22,-29],[31,-20],[28,-27]].map(([x,y],i)=>E(x,y,n(2-i*.3),n(2-i*.3),'#c27a42')).join('')}},
 c_gifts:{art:K=>{const c='#a0522d',g=GOLD;return W('p',E(4,-30,46,42,K.glow('#ffe08a',.8)))+P('M-21 -20C-24 -44 -16 -50 4 -50C24 -50 32 -44 29 -20Z',K.G('#5a2a3c','#8a3f4a'))+S('M-20 -22C-22 -42 -15 -47 4 -47C23 -47 30 -42 28 -22',g,4)
  +P('M-13 -34H-3L-4 -30C2 -26 1 -14 -2 -12H-14C-17 -14 -18 -26 -12 -30Z',K.V('#22909a'))+E(-8,-35,5.6,2.4,K.V('#6fd8cc'))+E(-8,-37,2.6,2.6,K.B(g))+P('M12 -36H20L19 -31C26 -26 24 -14 21 -12H11C8 -14 6 -26 13 -31Z',K.V('#fff0dc',.24))+S('M9 -21Q16 -18 23 -21',RED,2.4)+S('M16 -36V-40',RED,4)
  +[[-15,-15],[-7,-17],[1,-19],[9,-17],[17,-15],[24,-15],[4,-14]].map(([x,y])=>E(x,y,5,4.4,K.B('#ffcf4a'))).join('')+P('M-24 -15H32L29 8C28 12 26 13 22 13H-14C-18 13 -20 12 -21 8Z',K.V(c))+S('M-23 -13H31',g,4.4)+S('M-10 -12L-8 12M18 -12L16 12',g,3.6)+P('M-1 -14H9V-6C9 -2 -1 -2 -1 -6Z',K.V(g,.4))+E(4,-9,1.7,1.7,'#5a2a3c')+W('t',spark(-20,-46,6,'#fff3c0')+spark(32,-42,5,'#fff'))}}
},
companion:{
 c_reindeer:{art:K=>{const c='#b98058',f=K.V(c),d=dk(c,.45),cr='#fbeeda',la=T('scale(.9)',E(0,8,15,15,K.glow('#ffd56a',.9))+S('M0 0V3','#6f4a3a',1.6)+P('M-4.6 4H4.6L5.4 13H-5.4Z',K.G('#fffbe0','#ffb63e'))+S('M-5 4H5M-5.6 13.4H5.6','#6f6a92',2.6));
  return E(20,-26,5,4,K.V(cr,.16),'transform="rotate(-30 20 -26)"')+S('M-6 -14V-5M4 -13V-4M12 -14V-5M18 -14V-5',dk(c,.2),6.4)+S('M-6 -3.5V-3M4 -2.5V-2M12 -3.5V-3M18 -3.5V-3','#4a3040',6.6)+P('M-10 -30C0 -34 14 -33 20 -27C25 -19 22 -9 14 -8H-4C-12 -10 -14 -22 -10 -30Z',f)+[[8,-28],[14,-25],[4,-24],[11,-21]].map(([x,y])=>E(x,y,1.8,1.6,cr,o(.9))).join('')+P('M-10 -12Q0 -6 12 -9Q6 -14 -8 -16Z',cr,o(.8))
  +T('translate(-6 -38)',[1,-1].map(i=>T(`scale(${i} 1)`,tube('M-6 -11C-8 -20 -10 -26 -8 -36M-9 -21C-16 -22 -21 -26 -22 -34M-9 -29C-5 -31 -3 -34 -3 -38','#e0b98a',4)+P('M-10 -8C-18 -14 -26 -11 -26 -7C-22 -1 -14 -1 -10 -3Z',f)+P('M-13 -7C-18 -10 -22 -9 -23 -7C-20 -4 -16 -4 -13 -5Z','#f5bfae'))).join('')+P('M0 -14C10 -14 14 -6 13 2C13 6 12 8 11 10C11 17 6 20 0 20C-6 20 -11 17 -11 10C-12 8 -13 6 -13 2C-14 -6 -10 -14 0 -14Z',f)+P('M0 5C8 5 11 9 11 12C10 17 6 20 0 20C-6 20 -10 17 -11 12C-11 9 -8 5 0 5Z',K.V(cr,.16))+P('M-4 -12Q0 -19 4 -12Q0 -8 -4 -12Z',cr)+eyesOf(dot(-6.5,0,3.4)+dot(6.5,0,3.4))+E(0,8.5,4,3,'#4a3040')+E(-1.2,7.5,1.2,.8,'#fff',o(.7))+S('M-3 14Q0 17 3 14',d,1.6)+E(-9,6,2.6,1.7,'#ff7f7a',o(.5))+E(9,6,2.6,1.7,'#ff7f7a',o(.5))
   +at(-23,-33,W('w',la))+at(23,-33,W('w c-2',la)))+tube('M-15 -20Q-5 -13 6 -20',RED,7)+W('r',rb(K,3,-18,4,16,7,2,RED))+S('M-9 -18l1 3M-3 -17v3',CREAM,2)}},
 c_camel:{art:K=>{const c='#dfa867',f=K.V(c),d=dk(c,.38),b='#c93f7a';return tube('M24 -30Q30 -26 27 -16',c,3.4)+E(27,-14,2.8,4,d)+S('M-6 -20V-5M18 -20V-5',dk(c,.22),6.4)+S('M2 -20V-4M24 -20V-4',c,6.4)+S('M-6 -3.5H-7M2 -2.5H1M18 -3.5H17M24 -2.5H23',d,6.4)
  +P('M-14 -36C-10 -42 -4 -38 0 -41C4 -56 16 -56 20 -42C28 -40 30 -28 26 -20C18 -14 0 -14 -8 -18C-16 -22 -17 -30 -14 -36Z',f)+P('M-8 -24C-22 -24 -26 -38 -23 -56L-11 -54C-13 -44 -8 -38 -2 -36Z',f)+S('M-20 -34Q-21 -44 -19 -52',lt(c,.6),2.4,o(.6))
  +P('M0 -42C5 -52 15 -52 20 -42L23 -21Q11 -16 -2 -21Z',K.V(b))+S('M0 -36Q10 -32 21 -36','#ffd86a',2.6)+S('M-1 -29Q10 -25 22 -29','#22b5b0',2.6)+[[-1,-20],[5,-18.5],[11,-18],[17,-18.5],[22,-20]].map(([x,y],i)=>at(x,y,W('w c-'+(i%3+1),S('M0 0V4','#ffd86a',3.4)))).join('')+P('M3 -46C6 -54 14 -54 17 -46Q10 -42 3 -46Z',K.V('#ffcf5e'))
  +T('translate(-19 -60)',P('M7 -7C13 -13 15 -9 11 -4ZM-6 -8C-9 -15 -4 -16 -2 -10Z',f)+P('M-1 -12C8 -13 12 -6 10 1C10 9 4 13 -4 13C-13 13 -17 9 -15 3C-14 -1 -11 -2 -10 -4C-10 -9 -7 -12 -1 -12Z',f)+E(-7.5,6,8.4,6.4,K.V(lt(c,.45),.18))+P('M-3 -12C-3 -18 5 -18 6 -11Q1 -8 -3 -12Z',d)+eyesOf(dot(-4,-2.5,3)+dot(5,-2.5,3))+S('M-8 -6Q-5 -8 -1 -6M2 -6Q5 -8 9 -6',d,2)+S('M-10.5 4v.8M-5.5 4v.8M-12 8.5Q-8 11.5 -3 8.5','#8a4f3c',1.6)+E(6,4,2.6,1.7,'#ff7f6a',o(.5))+S('M-13 0Q-2 2 10 5',b,2.4)+at(11,6,W('w',S('M0 0V4','#ffd86a',2.4)+bell(K,0,6,2.8))))}}
},
waist:{
 c_bells:K=>{let s='';[[72,184],[86,187.5],[100,189],[114,187.5],[128,184]].forEach(([x,y],i)=>s+=at(x,y,W('w c-'+(i%3+1),S('M0 -3V1','#ffe39a',3)+bell(K,0,5.5,6))));return{art:tube('M65.5 179Q100 190 134.5 179','#8a3f3c',8.5)+S('M67 179Q100 189.5 133 179','#ffd9a0',1.5,'stroke-dasharray="3 3.4"')+s+holly(K,100,182,.8)}}
},
back:{
 c_sledge:K=>{const w='#c9824a',rl='#d8404f',ru='M-21 70V-70C-21 -92 -34 -94 -36 -82M21 70V-70C21 -92 34 -94 36 -82',sl=x=>tube(`M${x} -78V72`,w,11);return{
  behind:T('translate(102 142) rotate(34)',S(ru,dk(rl,.35),8)+S(ru,lt(rl,.08),5.4)+sl(-13)+sl(0)+sl(13)+tube('M-23 -56H23M-23 52H23',lt(w,.2),8)+[-13,0,13].map(x=>E(x,-56,1.8,1.8,'#5e2f22')+E(x,52,1.8,1.8,'#5e2f22')).join('')+S('M-20 -80Q0 -98 20 -80','#fff0cf',3.4)+E(-6,-78,7,5,'#fff')+E(4,-79,8,5,'#fff')),
  front:S('M80 137Q98 160 130 182','#8a5a3c',7)+S('M80 137Q98 160 130 182','#fff0cf',4.4,'stroke-dasharray="6 4"')}},
 c_sack:K=>{const c='#b8344c',bx=(x,y,w,h,r,c1,c2)=>T(`translate(${x} ${y}) rotate(${r})`,P(`M${-w/2} ${-h}H${w/2}V0H${-w/2}Z`,K.V(c1),'stroke="'+c1+'" stroke-width="3"')+S(`M0 ${-h}V0M${-w/2} ${n(-h*.55)}H${w/2}`,c2,4)+at(0,-h-1,bow(K,c2,.8)));return{
  behind:bx(156,112,22,30,8,'#3fa58c','#ffe08a')+bx(176,122,20,24,22,'#ffc861','#e5485a')+T('translate(138 108) rotate(-6)',S('M0 0V-44C0 -58 -16 -58 -16 -46','#fffaf2',7)+S('M0 0V-44C0 -58 -16 -58 -16 -46','#e5485a',7,'stroke-dasharray="6 7" stroke-linecap="butt"'))
  +P('M120 116C140 108 170 108 186 122C194 150 200 186 184 208C164 222 110 220 92 206C84 176 98 136 120 116Z',K.V(c))+S('M132 126C126 150 126 180 132 206M172 124C182 150 184 180 178 204',dk(c,.35),2.2,o(.45))+S('M181 134Q188 156 187 176',lt(c,.7),4,o(.4))+P('M160 160L176 157L178 173L162 176Z',K.V('#3fa58c'))+S('M160 160L176 157L178 173L162 176Z','#fff0cf',1.6,'stroke-dasharray="3 3"')+fluff(K,120,120,187,125,-4,7.4,8),
  front:S('M118 136Q102 158 72 172',dk(c,.3),8)+S('M118 136Q102 158 72 172','#ffd98a',5)}}
},
aura:{
 c_lights:K=>{const bk=[],fr=[];for(let i=0;i<13;i++){const d=200-i*18.33,a=d*Math.PI/180;bk.push([100+88*Math.cos(a),112-104*Math.sin(a),90-d])}for(let i=0;i<8;i++){const q=(i+.5)/8;fr.push([22+156*q,196+144*q*(1-q)])}
  let w='';bk.forEach(([x,y],i)=>{const p=bk[i-1];w+=i?`Q${n((x+p[0])*.475+5)} ${n((y+p[1])*.475+6)} ${n(x)} ${n(y)}`:`M${n(x)} ${n(y)}`});
  return{behind:S(w,'#2f8a68',2.6)+S(w,'#8fd8b0',.8)+bulbs(K,bk),front:S('M17 148C10 172 10 188 22 196Q100 268 178 196C190 188 190 172 183 148','#2f8a68',2.6)+bulbs(K,fr)+W('n',spark(40,180,3.6,'#fff3c0')+spark(168,170,3.6,'#fff3c0'))}},
 c_snow:K=>{const id=K.id(),f=(a,cl)=>W('sn'+cl,a.map(([x,y,s])=>s?`<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`:E(x,y,2.4,2.4,'#fff')).join(''));
  return{behind:`<defs><g id="${id}">${S(FLAKE,'#fff',1.6)}</g></defs>`+E(100,150,96,110,K.glow('#a9d4ff',.45))+f([[18,30,1.1],[178,62,.9],[52,8],[150,12],[12,120],[186,150]],'')+f([[34,70,.8],[164,24,1.1],[12,84],[190,104],[84,-4,.7],[22,164,.7]],' c-2')+f([[8,50,.7],[186,34],[172,120,.8],[28,140],[120,2],[40,34]],' c-3'),
  front:f([[26,180,.8],[176,176,.9],[40,108]],' c-2')+f([[160,92],[14,196],[186,208]],'')+P('M20 246C22 236 36 234 44 238C52 230 68 234 72 241C84 237 92 239 98 242C108 236 122 238 128 242C134 233 150 232 156 239C166 234 178 238 180 246C160 256 40 256 20 246Z',K.G('#ffffff','#b9d3f2'))+S('M30 242Q36 238 42 241M52 239Q58 236 64 240M136 240Q142 236 149 239','#fff',2.4)+W('t',spark(58,246,4,'#fff')+spark(146,247,3.4,'#fff'))}},
 c_star:K=>{const b=K.raw('c_beam',id=>`<linearGradient id="${id}" x1=".1" y1="0" x2=".7" y2="1"><stop stop-color="#fff0b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffd87a" stop-opacity="0"/></linearGradient>`);
  return{behind:W('p',P('M22 26L36 20L190 236Q110 262 20 240Z',b))+E(100,240,92,20,K.glow('#ffe08a',.8))+E(28,24,46,46,K.glow('#ffe9a0',.85))+W('p c-2',S('M28 24V-22M28 24V84M28 24H-14M28 24H70','#fff6d0',2.4,o(.7)))+W('t2',spark(28,24,30,'#ffe49a')+T('rotate(45 28 24)',spark(28,24,18,'#fff3c8')))+E(28,24,6,6,'#fff')+[[70,4,3],[164,20,4.5],[184,64,3],[12,96,3.4],[182,112,3.6],[140,2,2.6],[10,150,2.6]].map(([x,y,r],i)=>W('t c-'+(i%3+1),spark(x,y,n(r*1.6),'#fff3c8'))).join(''),
  front:W('n',spark(24,196,4.4,'#fff0b8')+spark(176,150,4,'#fff0b8'))+W('n c-3',spark(182,206,4.4,'#fff0b8')+spark(16,130,3.4,'#fff0b8'))}}
},
view:{c_frosthelm:[24,-16,154],c_frost:[24,98,152],c_aurora:[-28,-16,256],c_starstaff:[-68,-146,136],c_globe:[-44,-72,88],
 c_bobble:[18,-2,164],c_antlers:[34,-4,132],c_turban:[22,-2,162],c_scarf:[52,108,152],c_magi:[43,124,114],c_snowboots:[56,182,88],c_jingle:[46,180,108],
 c_lantern:[-39,-9,78],c_crook:[-86,-92,164],c_ginger:[-40,-41,82],c_gifts:[-34,-60,78],c_reindeer:[-46,-82,86],c_camel:[-46,-80,84],
 c_bells:[60,145,80],c_sledge:[0,36,206],c_sack:[52,46,176],c_lights:[-32,-12,264],c_snow:[-25,10,250],c_star:[-30,-28,260]}});

const css=`.av .c-w,.av .c-r,.av .c-b,.av .c-t,.av .c-t2,.av .c-y,.av .c-q,.av .c-q2,.av .c-s,.av .c-x,.av .c-h{transform-box:fill-box;transform-origin:50% 0}
.av .c-w{animation:c-w 1.8s ease-in-out infinite}.av .c-g{transform-origin:0 0;animation:c-g 3.4s ease-in-out infinite}
.av .c-r,.av .c-h{animation:c-r 3.6s ease-in-out infinite}.av .c-h{animation-name:c-h}.av .c-x{transform-origin:0 50%;animation:c-x 2.8s ease-in-out infinite}
.av .c-s{transform-origin:70% 10%;animation:c-s 4.4s ease-in-out infinite}.av .c-b{transform-origin:50% 100%;animation:c-b 2.4s ease-in-out infinite}
.av .c-t,.av .c-t2{transform-origin:50% 50%;animation:c-t 3.6s ease-in-out infinite}.av .c-t2{animation-name:c-t2;animation-duration:5s}
.av .c-y{transform-origin:50% 50%;animation:c-y 1.4s ease-in-out infinite}.av .c-p{animation:c-p 4.8s ease-in-out infinite}
.av .c-q,.av .c-q2{transform-origin:50% 50%;animation:c-q 3s ease-in-out infinite}.av .c-q2{animation-name:c-q2}
.av .c-u{animation:c-u 6s ease-in-out infinite}.av .c-o{animation:c-o 6s ease-in-out infinite}
.av .c-v{transform-origin:100px 120px;animation:c-v 6s ease-in-out infinite}.av .c-z{transform-origin:0 0;animation:c-z 6s linear infinite}
.av .c-n{animation:c-n 5.4s ease-in-out infinite}.av .c-sn{animation:c-sn 6s linear infinite}.av .c-m{animation:c-m 5s linear infinite}.av .c-l{animation:c-lf 6s ease-in-out infinite}
.av .c-a,.av .c-a.c-l{opacity:0;animation:c-a 6s ease-in-out infinite}.av .c-a.c-l{animation-delay:-3s}
.av .c-2{animation-delay:-1.3s}.av .c-3{animation-delay:-3.1s}
@keyframes c-w{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
@keyframes c-g{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3.5deg)}}
@keyframes c-r{0%,100%{transform:skewX(-5deg)}50%{transform:skewX(6deg) scaleY(.97)}}
@keyframes c-h{0%,100%{transform:skewX(-3deg)}50%{transform:skewX(3deg) scaleX(1.03)}}
@keyframes c-x{0%,100%{transform:rotate(-4deg) skewY(-3deg)}50%{transform:rotate(5deg) skewY(5deg) scaleX(.96)}}
@keyframes c-s{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg) scale(1.04,.98)}}
@keyframes c-b{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes c-t{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}
@keyframes c-t2{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(8deg) scale(.9)}}
@keyframes c-y{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.72)}}
@keyframes c-p{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes c-u{0%,100%{transform:translateY(7px)}50%{transform:translateY(-5px)}}
@keyframes c-o{0%,100%{transform:translateX(-4px)}50%{transform:translateX(4px)}}
@keyframes c-v{0%,100%{transform:skewX(-4deg) scaleY(.96);opacity:.65}50%{transform:skewX(5deg) scaleY(1.05);opacity:1}}
@keyframes c-z{to{transform:rotate(90deg)}}
@keyframes c-q{0%,60%,100%{transform:translateX(1px)}78%{transform:translateX(-5px)}}
@keyframes c-q2{0%,60%,100%{transform:translateX(-1px)}78%{transform:translateX(5px)}}
@keyframes c-n{0%{transform:translateY(12px);opacity:0}25%,65%{opacity:1}100%{transform:translate(4px,-26px);opacity:0}}
@keyframes c-sn{0%{transform:translate(-3px,-20px);opacity:0}20%,75%{opacity:1}50%{transform:translate(5px,12px)}100%{transform:translate(-2px,44px);opacity:0}}
@keyframes c-m{0%{transform:translate(-3px,-12px);opacity:0}20%,75%{opacity:1}50%{transform:translate(4px,6px)}100%{transform:translate(-1px,24px);opacity:0}}
@keyframes c-lf{0%{transform:translate(-8px,-14px);opacity:0}22%,72%{opacity:1}100%{transform:translate(14px,34px);opacity:0}}
@keyframes c-a{0%,66%,100%{opacity:0}28%,40%{opacity:1}}
`;
return{items,...R,css}}
