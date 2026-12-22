// Epic fantasy loot: five sets (Dawn, Moon, Storm, Leviathan, Behemoth) and a few lone wonders.
export default function(t){
const{P,E,S,T,tube,o,flip,twin,bumps,spark,lt,dk,n,cloakBase,CB,collar,clasp,TUNIC,ROBE,FOOT,dot,eyesOf,rope}=t;
/* ---------- small helpers ---------- */
const A=(c,s,x='')=>`<g class="${c}"${x&&' '+x}>${s}</g>`;
// mirror by copying: animations inside a <use> stand still, so moving pairs are drawn twice
const both=s=>s+flip(s.replace(/ id="[^"]*"/g,''));
const rot=(a,s,x=0,y=0)=>T(`translate(${n(x)} ${n(y)}) rotate(${a})`,s);
const petal=(l,w)=>`M0 0C${-w} ${n(-l*.3)} ${n(-w*.9)} ${n(-l*.8)} 0 ${-l}C${n(w*.9)} ${n(-l*.8)} ${w} ${n(-l*.3)} 0 0Z`;
const poly=(k,r,q=.5,a0=-90)=>{let d='';for(let i=0;i<k*2;i++){const a=(a0+i*180/k)*Math.PI/180,R=i%2?r*q:r;d+=(i?'L':'M')+n(R*Math.cos(a))+' '+n(R*Math.sin(a))}return d+'Z'};
const star=(x,y,r,f,x2='')=>T(`translate(${x} ${y})`,P(poly(5,r,.55),f,`stroke="${f}" stroke-width="${n(r*.42)}"${x2&&' '+x2}`));
const BOLT='M3 -14L-8 3H-1L-4 14L9 -4H1.5Z';
const bolt=(x,y,s,f='#ffd84f')=>T(`translate(${x} ${y}) scale(${s})`,P(BOLT,f,`stroke="${f}" stroke-width="3.4"`)+S('M1 -9L-3 -2','#fffbe0',2,o(.9)));
// drawn once per character, then reused
const memo=new WeakMap(),once=(K,key,tf,make)=>{let m=memo.get(K);if(!m)memo.set(K,m={});if(m[key])return`<use href="#${m[key]}" transform="${tf}"/>`;const id=m[key]=K.id();return T(tf,`<g id="${id}">${make()}</g>`)};
const PUFF='M-15 7C-25 7 -25 -6 -15 -5C-15 -15 -1 -17 3 -8C11 -13 20 -5 15 0C23 1 22 7 15 7Z';
const puff=(K,x,y,s,c='#eaf0fc',k=.26)=>once(K,'p'+c+k,`translate(${x} ${y}) scale(${s})`,()=>P(PUFF,K.V(c,k))+S('M-12 -7Q-10 -11 -5 -11','#fff',2.6,o(.8)));
const sheen=(K,d,a=.4,b=.36)=>P(d,K.raw('fs'+a+b,id=>`<radialGradient id="${id}" cx=".36" cy=".24" r=".92"><stop stop-color="#fff" stop-opacity="${a}"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#1b1140" stop-opacity="${b}"/><stop offset="1" stop-color="#dff" stop-opacity=".22"/></radialGradient>`));
// a webbed fin: rays from one root to a row of tips, scalloped between them
const fin=(f,rib,x,y,tips,w=1.8)=>{let d=`M${x} ${y}L${tips[0].join(' ')}`;for(let i=1;i<tips.length;i++){const[a,b]=tips[i-1],[c,e]=tips[i],mx=(a+c)/2,my=(b+e)/2;d+=`Q${n(mx+(x-mx)*.3)} ${n(my+(y-my)*.3)} ${c} ${e}`}
 return P(d+'Z',f,`stroke="${f}" stroke-width="3"`)+S(tips.map(([a,b])=>`M${n(x+(a-x)*.25)} ${n(y+(b-y)*.25)}L${n(x+(a-x)*.92)} ${n(y+(b-y)*.92)}`).join(''),rib,w,o(.6))};
const lotus=(K,x,y,s,c='#ff9ec4')=>T(`translate(${x} ${y}) scale(${s})`,[-78,78].map(a=>rot(a,P(petal(17,6),K.G(lt(c,.2),dk(c,.18))))).join('')+[-42,42].map(a=>rot(a,P(petal(19,7),K.G('#ffe3ee',c)))).join('')+P(petal(20,8),K.G('#fff6fa',c))+E(0,-2,3.6,2.6,K.B('#ffd35c')));
const moon=(K,x,y,r)=>T(`translate(${x} ${y})`,E(0,0,r,r,K.V('#f1ecff',.3))+E(r*.3,-r*.25,n(r*.2),n(r*.18),'#b9b0e2',o(.55))+E(-r*.3,r*.3,n(r*.26),n(r*.22),'#b9b0e2',o(.45))+E(r*.35,r*.45,n(r*.13),n(r*.12),'#b9b0e2',o(.5))+E(-r*.35,-r*.45,n(r*.24),n(r*.16),'#fff',o(.9)));
const drop=(x,y,s,f)=>T(`translate(${x} ${y}) scale(${s})`,P('M0 -6C4 -1 5 1 5 3A5 5 0 0 1 -5 3C-5 1 -4 -1 0 -6Z',f)+E(-1.6,3,1.3,1.6,'#fff',o(.8)));
const boot=(K,c,sole)=>P('M78 210H97V234H78Z',K.G(dk(c,.2),c,1,0))+P('M78 224C71 227 66 233 66 239C66 245 73 246 82 246C92 246 98 244 98 237V224Z',K.V(c,.36))+S('M67.5 242.5Q80 247.5 97 242',sole,3.6)+S('M71 235Q74 230 79 229',lt(c,.75),2.8,o(.7));
const gem=(K,x,y,r,c)=>E(x,y,n(r*2.6),n(r*2.6),K.glow(c,.75))+E(x,y,r,r,K.B(c))+E(x-r*.3,y-r*.35,n(r*.3),n(r*.26),'#fff',o(.9));
const LAVA=(K,x=0,y=1)=>K.G('#ffe45c','#f0382e',x,y,'#ff8a2a'),ROCK='#5b465f';
const shard=(K,x,y,s,a=0,c='#8fdcff',e='#8a7cf0')=>once(K,'s'+c+e,`translate(${x} ${y}) rotate(${a}) scale(${s})`,()=>P('M0 -18L7.5 -7L4.5 12L0 17L-5.5 11L-7.5 -6Z',K.G(lt(c,.55),e,.3,1,c),`stroke="${lt(c,.55)}" stroke-width="2.4"`)+P('M0 -18L-7.5 -6L-5.5 11L-1 -4Z','#fff',o(.55))+P('M0 -18L7.5 -7L-1 -4Z','#fff',o(.28)));
const flake=(r,c,w=2)=>[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a})" d="M0 0V${-r}M${n(-r*.28)} ${n(-r*.88)}L0 ${n(-r*.6)}L${n(r*.28)} ${n(-r*.88)}" stroke="${c}" stroke-width="${w}"/>`).join('');
const FL='M0 2C-10 2 -13 -7 -9 -15C-7 -12 -6 -12 -5 -13C-6 -22 -1 -29 4 -34C4 -26 7 -23 9 -17C10 -13 11 -12 11 -8C11 -2 7 2 0 2Z',FL2='M0 1C-6 1 -7 -5 -4 -10C-3 -8 -2 -8 -1 -9C-2 -14 1 -18 3 -21C3 -15 7 -12 7 -6C7 -1 4 1 0 1Z';
const fire=(K,x,y,s,i=0)=>T(`translate(${x} ${y}) scale(${s})`,A('f-fa'+(i?' f-d'+i:''),P(FL,K.G('#ff4f3a','#ffa72e')))+A('f-fb'+(i?' f-d'+i:''),P(FL2,K.G('#ffc53a','#fffbd0'))));
const embers=(a,c='#ffb84a')=>a.map(([x,y,i,r=2.2])=>A('f-u'+(i?' f-d'+i:''),E(x,y,r,r,c)+E(x-r*.2,y-r*.2,n(r*.45),n(r*.45),'#fffbe0'))).join('');
// an armoured mitten for the free hand, wrist towards the body
const glove=(K,c,trim)=>P('M-24 -4C-22 -16 -12 -26 0 -25C4 -20 4 -14 2 -10L-9 3C-14 6 -21 3 -24 -4Z',K.V(c,.42))+S('M-23 -3C-20 -14 -12 -23 -1 -24',trim,3.6)+P('M-13 1C-14 -9 -7 -14 1 -14C10 -14 15 -8 14.5 1C14 10 8 14 0 14C-8 14 -12.5 9 -13 1Z',K.V(c,.42))+S('M-12 4Q-6 2 -2 4M-9 10Q-5 8 -1 9.5',dk(c,.5),1.8,o(.6))+P('M11 -7C10 -12 4 -13 -1 -11C-7 -10 -10 -7 -9 -4C-8 -1 -3 0 1 -1C7 -2 12 -4 11 -7Z',K.V(lt(c,.14),.36))+S('M-6 -8Q-2 -10 3 -9.5','#fff',2,o(.6));
const BP='M80 130C66 136 63 148 62 164C60 184 59 198 60 208C68 219 84 221 100 221C116 221 132 219 140 208C141 198 140 184 138 164C137 148 134 136 120 130Z';
const MR='M84 130C73 136 71 148 71 162C68 186 54 206 45 224C54 234 78 235 100 235C122 235 146 234 155 224C146 206 132 186 129 162C129 148 127 136 116 130Z';
const NC='M80 132C52 142 33 188 23 220C30 236 44 229 53 238C63 246 76 238 87 243C95 246 105 246 113 243C124 238 137 246 147 238C156 229 170 236 177 220C167 188 148 142 120 132Z';
const RB=['#ff6b6b','#ff9f45','#ffd84f','#5fd08a','#4fb4f2','#9a7af0'];

return{
items:[
 // Dawn
 ['f_dawnhelm','Sunrise helm','head','epic','','Puts the morning on your head, whatever time you got up.','Dawn'],
 ['f_dawnplate','Armour of dawn','body','legendary','','A small sunrise lives in the chest and never quite finishes rising.','Dawn'],
 ['f_dawncloak','Morning cloud cloak','cloak','epic','','Hemmed with real clouds, so mind the puddles.','Dawn'],
 ['f_dawnboots','First light boots','feet','common','','Still warm from the first hour of the day.','Dawn'],
 // Moon
 ['f_moonband','Moonlit circlet','head','rare','','A full moon resting between two silver ferns.','Moon'],
 ['f_moonrobe','Moonlight mail','body','legendary','','Quiet armour: it glows just enough to find the kitchen at night.','Moon'],
 ['f_nightcloak','Cloak of the night sky','cloak','ultra','','Look closely: the stars are turning.','Moon'],
 ['f_moonslippers','Moon slippers','feet','common','','So quiet that owls ask where you bought them.','Moon'],
 ['f_moonballoon','Moon on a string','back','rare','','Follows you home, like the big one does.','Moon'],
 // Storm
 ['f_stormhelm','Stormcloud helm','head','epic','','Best hair in the whole weather forecast.','Storm'],
 ['f_stormmail','Storm mail','body','epic','','It rains a little wherever you go, and the flowers are delighted.','Storm'],
 ['f_stormmantle','Thunderhead mantle','cloak','epic','','Two clouds agreed to be shoulders.','Storm'],
 ['f_stormboots','Puddle stompers','feet','rare','','They bring their own puddle.','Storm'],
 ['f_stormspear','Weatherglass spear','hand','epic','','There is a storm inside, and it is perfectly happy there.','Storm'],
 // Leviathan
 ['f_levihelm','Leviathan helm','head','epic','JOB.41.18','Eyes like the rays of dawn, with a very good view of yours.','Leviathan'],
 ['f_leviscale','Leviathan scale armour','body','legendary','JOB.41.15','Rows of scales, tightly sealed together and terribly proud of it.','Leviathan'],
 ['f_levifins','Deep sea flippers','feet','common','','Flap, flap, flap, says the hero.','Leviathan'],
 ['f_levitail','Glistening wake tail','back','rare','JOB.41.32','Leaves a glistening wake and knocks over most cups.','Leviathan'],
 // Behemoth
 ['f_behehelm','Behemoth helm','head','rare','JOB.4.21','Built for someone who naps under lotus plants.','Behemoth'],
 ['f_beheplate','Behemoth plate','body','epic','JOB.4.18','Tubes of bronze, rods of iron, and room for lunch.','Behemoth'],
 ['f_behefeet','Behemoth feet','feet','common','','Wonderful for standing your ground.','Behemoth'],
 ['f_cedartail','Cedar tail','back','rare','JOB.4.17','It sways like a cedar because, well, look at it.','Behemoth'],
 ['f_lotusbelt','Lotus girdle','waist','common','JOB.4.22','Picked from the shady side of the marsh.','Behemoth'],
 // Molten core
 ['f_moltenhelm','Little volcano helm','head','ultra','','Thinking hard has never been this warm.','Molten'],
 ['f_moltenplate','Molten core armour','body','ultra','','Rock on the outside, sunrise on the inside, and it breathes.','Molten'],
 ['f_moltenboots','Cooling rock boots','feet','epic','','Snow gives up when it sees them coming.','Molten'],
 ['f_lavaorb','Gauntlet of the small sun','off','legendary','','Holds a pocket-sized sun. Do not actually put it in a pocket.','Molten'],
 // Frost star
 ['f_frosthelm','Floating crystal helm','head','ultra','','The top half never got the news about gravity.','Frost'],
 ['f_frostplate','Frost star armour','body','ultra','','Cut from a winter night, with pieces that prefer to float.','Frost'],
 ['f_frostboots','First frost boots','feet','rare','','Crunch, crunch, crunch.','Frost'],
 ['f_frostorb','Gauntlet of the first snowflake','off','legendary','','Every snowflake is one of a kind, and this one chose you.','Frost'],
 // lone wonders
 ['f_firesword','Sword of living fire','hand','ultra','','It dances even when you stand still. Marshmallows welcome.'],
 ['f_boltspear','Lightning spear','hand','ultra','','Caught on the way down and never quite calmed.'],
 ['f_hoverblade','The sword that follows','back','legendary','','Too big to carry, so it kindly carries itself.'],
 ['f_flamering','Ring of friendly fire','aura','legendary','','Warms toes, toasts bread, burns nobody.'],
 ['f_voltmotes','Lightning motes','aura','epic','','Tiny sparks playing catch around you.'],
 ['f_frostfall','Private snowfall','aura','epic','','It is always the first morning of winter right here.'],
 ['f_pilgrimcape',"Pilgrim's patched cape",'cloak','common','','Every patch is a town that was kind.'],
 ['f_woodsword','Oak practice sword','hand','common','','Every great hero started with a stick.'],
 ['f_lanternstaff',"Pilgrim's lantern staff",'hand','rare','','Lights one more step, which is all you need.'],
 ['f_starblade','Starlight sword','hand','legendary','','A piece of the night with a handle on it.'],
 ['f_emberhammer','Emberheart hammer','hand','epic','','Warm hands guaranteed.'],
 ['f_rainbowbow','Bow of rainbow light','hand','ultra','','Bent out of the last of the rain and the first of the sun.'],
 ['f_stillshield','Stillwater shield','off','legendary','','Whatever hits it becomes a ripple.'],
 ['f_starjar','Jar of borrowed stars','off','rare','','They go back at sunrise, that was the deal.'],
 ['f_orionbelt','Belt of three stars','waist','rare','JOB.38.31','Named after the one nobody down here can loosen.'],
 ['f_leviathan','Little Leviathan','companion','legendary','PSA.104.26','Made to frolic in the sea, and practising in a puddle.'],
 ['f_behemoth','Tiny Behemoth','companion','legendary','JOB.4.15','Feeds on grass like an ox, and on your sandwich if you look away.'],
 ['f_cloudlet','Hand-sized cloud','companion','epic','1KI.18.44','As small as a hand, with very big plans.'],
 ['f_starorbit','Wandering stars','aura','legendary','','Seven small stars that decided you were worth circling.'],
 ['f_emberdrift','Ember drift','aura','epic','','Campfire sparks that never want the evening to end.'],
 ['f_tidering','Ring of living water','aura','legendary','','The sea came along and is trying to be tidy about it.']
].map(([id,name,slot,tier,ref,line,set])=>({id,name,slot,tier,line,ref,...(set?{set}:{})})),

/* ---------- heads ---------- */
head:{
 f_moltenhelm(K){const c=ROCK,L=LAVA(K),cr='M55 88L63 80L61 70L69 63M63 80L73 77M145 88L137 80L139 70L131 63M137 80L127 77M56 113L63 107M144 113L137 107';return{cover:'hat',noEars:1,back:'',
  front:E(100,12,58,40,K.glow('#ff9a3a',.8))+A('f-u2',P(PUFF,K.V('#d8c6dc',.3),'transform="translate(90 4) scale(.7)"'))+A('f-u2 f-d4',P(PUFF,K.V('#eadcea',.3),'transform="translate(112 2) scale(.56)"'))
  +P('M50 106C40 84 46 66 56 52C64 41 66 32 67 24A7 7 0 0 1 77 17A9 9 0 0 1 92 15A10 10 0 0 1 109 15A9 9 0 0 1 123 17A7 7 0 0 1 133 24C134 32 136 41 144 52C154 66 160 84 150 106C152 119 147 129 138 133C132 125 131 114 131 103C130 87 118 82 100 82C82 82 70 87 69 103C69 114 68 125 62 133C53 129 48 119 50 106Z',K.V(c,.5))
  +S(cr,'#ff7a2e',4)+A('f-i2',S(cr,'#ffe27a',1.8))+S('M69 104C69 88 82 82 100 82C118 82 131 88 131 104','#ffb03a',3.4)+E(100,22,28,8,dk(c,.35))
  +P('M74 22C73 34 71 38 71 45C71 51 78 51 78 45C78 40 82 39 83 45C84 54 83 57 85 60C87 64 92 63 92 58C92 52 96 51 96 56V66C96 74 105 74 105 66V48C105 42 110 42 110 48V53C110 60 118 60 118 53C118 44 119 42 122 42C125 42 124 46 126 48C130 50 131 45 130 41C128 34 127 30 126 22Q100 32 74 22Z',L)+E(100,22,26,6.4,L)+A('f-i2',S('M76 28V44M88 30V57M100.5 30V65M114 29V52M125 28V42','#fff3a0',2.6)+E(100,21.5,18,3.4,'#fff6b8'))
  +S('M57 66Q59 58 65 50','#f3dff0',4.6,o(.7))+embers([[86,10,0,3.2],[108,4,2,2.8],[118,12,4,2.4],[78,2,3,2.2],[98,-4,1,2]])}},
 f_frosthelm(K){const c='#7cc4f4';let b='';[[-58,44,.9],[58,44,.9],[-32,50,1.05],[32,50,1.05],[0,56,1.2]].forEach(([a,l,s],i)=>{b+=rot(a,shard(K,0,n(-l*.62),n(s*1.05),0,i%2?'#8fdcff':'#a9b8ff','#7c6cf0')+T(`translate(0 ${n(-l*.62-29*s)})`,A('f-v'+['',' f-d2',' f-d1',' f-d3',''][i],shard(K,0,0,n(s*.62),0,'#d9f6ff','#9a8cf8'))),100,74)});
  return{cover:'hat',noEars:1,back:E(100,26,70,48,K.glow('#a9e4ff',.6))+b,
  front:P('M52 104C40 66 56 34 100 34C144 34 160 66 148 104C151 118 146 129 137 132C132 124 131 113 131 103C130 87 118 82 100 82C82 82 70 87 69 103C69 113 68 124 63 132C54 129 49 118 52 104Z',K.G('#eafaff','#6a70e0',.3,1,c))+P('M100 34C76 34 60 45 53 64L78 56ZM100 34L122 56L147 64C140 45 124 34 100 34ZM78 56L100 34L122 56L100 72Z','#fff',o(.3))+S('M53 64L78 56L100 72L122 56L147 64M78 56L100 34L122 56M53 64L58 88L78 56M147 64L142 88L122 56','#f4fdff',1.6,o(.75))
  +S('M69 104C69 88 82 82 100 82C118 82 131 88 131 104','#fff',3.2)+P('M52 90Q74 72 100 76Q126 72 148 90L147 97Q126 80 100 84Q74 80 53 97Z',K.G('#ffffff','#a9c4ff'))+S('M61 60Q66 48 80 42','#fff',5,o(.95))
  +A('f-g',E(100,64,26,26,K.glow('#ffffff',.95)))+T('translate(100 64)',A('f-o',flake(15,'#4f7fe0',4.4)+flake(15,'#fff',2.2)))+T('translate(59 116)',shard(K,0,0,.56))+T('translate(141 116)',shard(K,0,0,.56))
  +[[34,70,.62,-14,0],[166,66,.62,14,2],[26,104,.42,10,3],[174,102,.42,-8,1]].map(([x,y,s,a,i])=>A('f-v'+(i?' f-d'+i:''),E(x,y,n(26*s),n(26*s),K.glow('#c9f0ff',.7))+shard(K,x,y,s,a))).join('')+A('f-t',spark(46,38,5,'#fff')+spark(152,30,5,'#fff'))}},
 f_dawnhelm(K){const c='#f7b850',r='#e8677a';let ray='';[-60,60,-40,40,-20,20,0].forEach((a,i)=>{const l=64-Math.abs(a)*.26;ray+=rot(a,P(petal(l,13),i%4<2?K.G('#ffe08a','#f0803f'):K.G('#ff9d86','#d9486f'))+S(`M-3 ${n(-l*.6)}Q-3 ${n(-l*.8)} -1 ${n(-l*.9)}`,'#fff6d6',2.4,o(.7)),100,68)});
  return{cover:'hat',noEars:1,back:A('f-h',ray,'style="transform-origin:100px 68px"'),
  front:P('M52 104C40 64 56 31 100 31C144 31 160 64 148 104C151 116 147 127 138 131C132 123 131 113 131 103C130 86 118 81 100 81C82 81 70 86 69 103C69 113 68 123 62 131C53 127 49 116 52 104Z',K.V(c,.42))
  +S('M69 104C69 87 82 81 100 81C118 81 131 87 131 104',lt(c,.7),3.2)+P('M51 80C64 66 82 62 100 62C118 62 136 66 149 80L148 88C134 76 118 72 100 72C82 72 66 76 52 88Z',K.G('#ff9c8f',dk(r,.16)))+S('M51 80C64 66 82 62 100 62C118 62 136 66 149 80','#ffe9b0',2.6)
  +E(100,60,30,24,K.glow('#fff0a8',.9))+A('f-i',P('M83 64C83 41 117 41 117 64Q100 60 83 64Z',K.G('#fffdf0','#ffc84a')))+S('M80 65Q100 60 120 65','#fff7d8',3)
  +S('M62 62Q68 46 82 40','#fffbe6',5.4,o(.85))+S('M147 98Q147 112 140 122','#fff3c4',2.4,o(.6))+E(59,112,4.4,4.4,K.B('#ff8f86'))+E(141,112,4.4,4.4,K.B('#ff8f86'))}},
 f_moonband(K){const g='#cfd4ee';return{cover:'none',back:'',front:twin(K,tube('M95 60C78 58 74 42 82 32C86 27 93 30 91 36',g,4.4)+[[79,54,-70],[74,45,-40],[74,35,-14]].map(([x,y,a])=>rot(a,P(petal(13,4.6),K.G('#fbfaff','#a9aede',1,1)),x,y)).join('')+S('M53 80V92',g,1.8)+E(53,97,3.6,4.6,K.B('#a9c4ff')))
  +tube('M51 78C66 62 134 62 149 78',g,6.4)+[[67,69,3.4],[80,66,4.4],[120,66,4.4],[133,69,3.4]].map(([x,y,r])=>E(x,y,r,r,K.B('#f3efff'))).join('')
  +A('f-g',E(100,42,30,30,K.glow('#dcd6ff',.8)))+moon(K,100,43,14)+E(100,63.5,4,4,K.B('#8fb0ff'))}},
 f_stormhelm(K){const c='#5b73a6',w='#eef3ff';return{cover:'hat',noEars:1,back:P(bumps(100,50,58,36,13,140,400,.6)+'Z',K.V('#b7c6ea',.36)),
  front:P('M52 104C40 66 56 36 100 36C144 36 160 66 148 104C151 118 146 129 137 132C132 124 131 113 131 103C130 87 118 82 100 82C82 82 70 87 69 103C69 113 68 124 63 132C54 129 49 118 52 104Z',K.V(c,.42))+S('M69 104C69 88 82 82 100 82C118 82 131 88 131 104','#d5e0fa',3.2)
  +S('M52 84C70 66 130 66 148 84',dk(c,.4),6.5)+S('M52 83C70 65 130 65 148 83','#cdd9f6',3.6)
  +A('f-w',P(bumps(98,32,47,21,12,0,360,.62)+'Z',K.V(w,.3))+P(bumps(118,18,22,14,8,0,360,.62)+'Z',K.V('#fbfcff',.22))+S('M62 38C64 22 88 20 90 32C91 41 78 42 78 34M104 40C106 28 126 28 126 38C125 45 115 44 115 38M108 16Q114 8 124 11','#8fa5d6',2.8,o(.6))+S('M60 26Q66 16 78 15','#fff',4,o(.9)),'style="transform-origin:100px 40px"')
  +E(100,68,24,20,K.glow('#ffe46a',.7))+A('f-i',bolt(100,69,1.05))+S('M57 74Q60 66 66 60','#fff',4,o(.6))+drop(59,118,.95,K.B('#8fd0ff'))+drop(141,118,.95,K.B('#8fd0ff'))}},
 f_levihelm(K){const c='#2bb0a6',f=K.G('#ffb08c','#e2508a',0,1),rb='#fff0dc';let th='';for(let i=0;i<7;i++){const x=73+i*9,y=n(83-3.4*Math.cos((i-3)*.42)*1.6);th+=P(`M${x-4} ${y-2}h8Q${x+3} ${y+8} ${x} ${y+8}Q${x-3} ${y+8} ${x-4} ${y-2}Z`,'#fffaf0')}
  return{cover:'hat',noEars:1,back:both(A('f-y',fin(f,rb,58,84,[[30,42],[15,62],[14,86],[24,108],[44,116]]),'style="transform-origin:58px 84px"'))+fin(f,rb,100,52,[[70,14],[84,0],[100,-7],[116,0],[130,14]],2.2),
  front:th+P('M52 106C38 66 54 30 100 30C146 30 162 66 148 106C151 118 147 129 138 133C133 124 132 114 132 104C131 92 128 86 118 83C108 80 92 80 82 83C72 86 69 92 68 104C68 114 67 124 62 133C53 129 49 118 52 106Z',K.V(c,.44))
  +P('M70 70C74 56 126 56 130 70C132 80 118 83 100 82C82 83 68 80 70 70Z',K.V(lt(c,.18),.24))+E(91,68,2.6,3.4,dk(c,.6),'transform="rotate(20 91 68)"')+E(109,68,2.6,3.4,dk(c,.6),'transform="rotate(-20 109 68)"')
  +P('M93 32Q100 28 107 32L104 54Q100 57 96 54Z',K.G('#ffb08c','#e2508a'))+twin(K,E(68,52,20,20,K.glow('#ffd84f',.9))+E(68,52,11,11,K.V(lt(c,.1)))+E(68,53,8,8,K.B('#ffcf3f'))+E(69,53.5,4,5.2,'#3a1a28')+E(66.5,50,2,2,'#fff')+S('M56 47Q66 38 78 45',dk(c,.3),4.4)
   +S('M56 86q4 5 8 0M54 96q4 5 9 0M54 106q4 5 9 0',lt(c,.6),2,o(.6)))+S('M58 70Q56 78 56 82','#d8fff2',3,o(.6))+S('M80 38Q86 35 91 34','#eafff8',4.4,o(.85))}},
 f_behehelm(K){const c='#bd8447',i='#55617c';return{cover:'hat',noEars:1,back:'',front:twin(K,E(60,40,11,12,K.V(c))+E(59,41,6,7,'#f2a7a0')+P('M57 118C42 122 35 108 40 95C44 92 47 95 47 99C47 106 52 108 60 105Z',K.G('#fffdf2','#dcc3a0'))+P('M82 78h9v7a4.5 4.5 0 0 1 -9 0Z','#fffaf0'))
  +P('M52 106C38 66 54 33 100 33C146 33 162 66 148 106C152 120 147 131 137 134C132 125 131 114 131 104C130 88 118 82 100 82C82 82 70 88 69 104C69 114 68 125 63 134C53 131 48 120 52 106Z',K.V(c,.42))+S('M69 104C69 88 82 82 100 82C118 82 131 88 131 104',lt(c,.55),2.6)
  +tube('M57 60C74 46 126 46 143 60',i,8)+[[66,54],[134,54],[82,50],[118,50]].map(([x,y])=>E(x,y,2.4,2.4,K.B('#ffd98a'))).join('')
  +P('M62 72C62 60 80 57 100 57C120 57 138 60 138 72C138 82 122 82 100 80C78 82 62 82 62 72Z',K.V(lt(c,.22),.3))+E(84,66,4.6,3.4,dk(c,.62),'transform="rotate(-16 84 66)"')+E(116,66,4.6,3.4,dk(c,.62),'transform="rotate(16 116 66)"')+S('M70 68Q74 62 80 61','#fff3d2',3,o(.8))
  +S('M64 44Q72 38 82 36','#fff3d2',4,o(.6))+E(58,112,3,3,K.B('#ffd98a'))+E(142,112,3,3,K.B('#ffd98a'))+P(bumps(100,34,17,7,7,0,360,.62)+'Z',K.V('#7fb560'))+A('f-w',P('M104 32C92 28 90 18 94 14C104 16 108 24 104 32Z',K.G('#b4dd7a','#4f9a55'))+lotus(K,106,32,1.05),'style="transform-origin:104px 32px"')}}
},

/* ---------- bodies ---------- */
body:{
 f_moltenplate(K){const c=ROCK,L=LAVA(K),V=K.V(c,.5);const half=`${P('M96 139C90 134 84 132 80 134C71 140 69 152 68.5 160C76 168 87 169 92 165C86 157 88 147 96 144Z',V)}${P('M68 165.5C76 173 88 174 96.5 170.5V184C86 186.5 74 184 66 180Z',V)}${S('M75 148Q78 141 84 139','#f3dff0',3.6,o(.7))}${S('M72 172Q78 175 84 176','#f3dff0',2,o(.4))}`;
  const cr=S('M70 156L77 155L80 161M76 178L82 175','#ff9a3a',2.2),bl=T('translate(-7 -9)',E(54,141,18,17,V)+S('M38 138L46 141L48 149L56 152M46 141L52 133L60 133','#ff7a2e',3.6)+A('f-i2',S('M38 138L46 141L48 149L56 152M46 141L52 133L60 133','#ffe27a',1.6))+S('M44 131Q48 127 53 126','#f3dff0',3.4,o(.8)));
  return{sleeve:'#4c3a54',cuff:'#ff8f3a',pauldron:c,main:A('f-g',E(100,176,84,62,K.glow('#ff8a3a',.7)))+both(bl+A('f-v',T('translate(23 114) rotate(20) scale(1.25)',P('M-6 -4C-5 -8 4 -8 6 -3C8 3 3 7 -2 6C-7 5 -8 0 -6 -4Z',V)+S('M-3 -1L2 2','#ffb03a',1.8)))+A('f-v f-d2',T('translate(15 138) scale(1.3)',P('M-4 -3C-3 -5 3 -5 4 -2C5 2 2 5 -1 4C-5 3 -5 0 -4 -3Z',V))))
  +P(TUNIC,L)+A('f-i2',P(TUNIC,K.G('#fff6a8','#ff9a2e')))+[[-1.9,20],[1.9,-20],[-1,11],[1,-11],[0,0]].map(([i,a])=>rot(a,P('M-9 0H9C11.5 12 10 24 0 29C-10 24 -11.5 12 -9 0Z',V)+S('M-5 4Q-6 11 -5 16','#f3dff0',2.2,o(.45))+S('M1 7L-1 13L3 18','#ff9a3a',2),n(100+i*16),189)).join('')+twin(K,half+cr)
  +E(100,157,30,30,K.glow('#ffd85a',.9))+E(100,157,13,13,K.V('#f0a03a',.44))+E(100,157,9.5,9.5,L)+T('translate(100 157)',A('f-o',[0,60,120,180,240,300].map(a=>rot(a,P('M0 -9.5Q4 -5 0 -2Q-1 -6 0 -9.5Z','#fff3a0'))).join('')))+A('f-g',E(100,157,5,5,'#fffde8'))
  +S('M66 184Q100 197 134 184','#ffc24a',3.6)+[[78,220,0],[100,223,2],[121,220,4]].map(([x,y,i])=>A('f-r2'+(i?' f-d'+i:''),drop(x,y,.7,K.B('#ff9a2e')))).join('')+embers([[62,122,0,2.6],[140,124,2,2.6],[48,166,3],[152,168,1]])}},
 f_frostplate(K){const c='#5f97e8',w='#eafaff',f=K.G('#ffffff','#7a78ee',.2,1,'#93dcff');let k='';[-3,3,-2,2,-1,1,0].forEach(i=>k+=rot(-i*8,P(`M-7.5 0H7.5L6.5 ${28-Math.abs(i)*2}L0 ${42-Math.abs(i)*4}L-6.5 ${28-Math.abs(i)*2}Z`,f,'stroke="#f4fdff" stroke-width="1.8"')+P(`M-7.5 0H0V${42-Math.abs(i)*4}L-6.5 ${28-Math.abs(i)*2}Z`,'#fff',o(.38)),100+i*10.5,184-Math.abs(i)*.9));
  return{sleeve:c,cuff:w,pauldron:'#bfe9ff',main:A('f-g',E(100,170,88,66,K.glow('#a9e0ff',.65)))+both(shard(K,62,132,1.1,-52)+shard(K,52,146,.95,-78,'#a9b8ff')+shard(K,72,124,.9,-26,'#a9b8ff')
   +A('f-v',shard(K,34,120,.72,-30))+A('f-v f-d2',shard(K,20,142,.56,-10,'#a9b8ff'))+A('f-v f-d3',shard(K,28,168,.42,24))+A('f-t f-d1',spark(24,118,4.4,'#fff')+spark(14,160,3.6,'#fff')))
  +P(TUNIC,K.V('#3d5fc4',.4))+k+P('M82 131C71 138 68 150 68 164C68 174 70 181 73 187L100 198L127 187C130 181 132 174 132 164C132 150 129 138 118 131L100 142Z',K.G('#f2fdff','#6f7cec',.3,1,'#8fd4fb'))+P('M82 131L74 158L100 142ZM118 131L126 158L100 142ZM74 158L73 187L100 178Z','#fff',o(.32))+P('M126 158L127 187L100 178Z','#3a3fc0',o(.16))+S('M82 131L74 158L100 178L126 158L118 131M74 158L100 142L126 158M73 187L100 178L127 187M100 178V198','#fff',1.7,o(.8))
  +A('f-g',E(100,160,30,30,K.glow('#ffffff',.95)))+T('translate(100 160)',E(0,0,13,13,K.V('#4a6fe0',.4))+A('f-o',flake(11,'#fff',2.2))+E(0,0,2.6,2.6,'#fff'))+S('M70 184L100 197L130 184','#fff',3)+S('M77 148Q79 141 84 137','#fff',4.4,o(.95))+A('f-t',spark(84,206,4.4,'#fff')+spark(120,212,4.4,'#fff')+spark(131,170,4,'#fff'))}},
 f_dawnplate(K){const g='#f8bb52',r='#e2637c';let s=twin(K,[-86,-58,-30].map((a,i)=>rot(a,P(petal(37,10),i%2?K.G('#ff9d86','#d9486f'):K.G('#ffe08a','#ec8a3c')),76,152)).join('')),k='';
  [-2,2,-1,1,0].forEach(i=>k+=rot(180-i*13,P(petal(38,12),i%2?K.G('#c93d68','#ff9d86'):K.G('#e07a35','#ffdf8c'))+S('M3 -22Q3 -30 1 -33','#fff6d6',2,o(.7)),100+i*13,178-Math.abs(i)));
  return{sleeve:r,cuff:'#ffd876',pauldron:g,main:s+P(TUNIC,K.V(r,.36))+k+P('M82 131C72 138 69 150 69 162C69 172 67 178 66 184C78 196 122 196 134 184C133 178 131 172 131 162C131 150 128 138 118 131Z',K.V(g,.42))
  +E(100,164,34,28,K.glow('#fff6c0',.95))+A('f-i',[-72,-48,-24,0,24,48,72].map(a=>rot(a,S('M0 -18V-22','#fffbe6',3),100,170)).join('')+P('M86.5 171C86.5 150 113.5 150 113.5 171Z',K.G('#ffffff','#ffd25a')))
  +P('M69 168Q86 162 100 170Q116 176 131 168C131 175 133 180 134 184C122 196 78 196 66 184C68 179 69 174 69 168Z',K.G('#ff9484','#c23a66'))+S('M69 168Q86 162 100 170Q116 176 131 168M74 179Q88 174 102 181T127 180','#ffd9b8',2.2,o(.8))+S('M66.5 184.5Q100 201 133.5 184.5','#fff0b8',3.6)+S('M78 150Q80 140 88 137','#fffbe6',5,o(.85))}},
 f_moonrobe(K){const c='#5a55b0',g='#dfe3f7';return{sleeve:c,cuff:g,pauldron:g,long:1,main:twin(K,P('M78 168C60 186 42 198 33 208C41 210 44 214 45 222L70 226Z',K.G('#dcd8ff','#7f7ad8'),o(.8)))+P(MR,K.G('#38327e','#9b8fee',0,1,'#5a55b0'))+sheen(K,MR,.35,.3)
  +P('M91 132C89 170 80 208 74 234Q100 237 126 234C120 208 111 170 109 132Z',K.G('#ffffff','#bdb8f2'))+S('M91 134C89 170 80 208 74 233M109 134C111 170 120 208 126 233','#f6f4ff',2.6)
  +S('M48 220Q60 212 72 221T96 221T120 221T152 219','#e9e6ff',2.6,o(.9))+P('M82 131C74 140 72 152 72 166Q86 178 100 178Q114 178 128 166C128 152 126 140 118 131Q100 146 82 131Z',K.V('#c6cdec',.4))+S('M73 166Q86 177 100 177Q114 177 127 166','#fff',3)+S('M79 150Q80 143 86 139','#fff',4.4,o(.9))
  +A('f-g',E(100,158,26,26,K.glow('#ffffff',.9)))+moon(K,100,158,9.5)+[[192,4.6,2],[205,4,1.3],[216,3.2,.7]].map(([y,r,q])=>E(100,y,r,r,'#8f88dc')+E(100-(2-q),y,n(r*.86),n(r*.86),'#fff',o(.9))).join('')
  +A('f-t',spark(62,206,5,'#fff')+spark(137,196,4.6,'#fff')+spark(143,214,3.4,'#fff'))+A('f-t f-d2',spark(70,190,3.6,'#fff')+spark(131,212,4.4,'#fff')+spark(56,216,3,'#fff'))}},
 f_stormmail(K){const c='#4a5f95';return{sleeve:'#3f5187',cuff:'#dfe8fb',pauldron:'#9db1da',main:[[72,0],[100,2],[128,1],[86,3],[114,4]].map(([x,i])=>A('f-r2'+(i?' f-d'+i:''),drop(x,222,.9,K.B('#8fd0ff')))).join('')
  +P(TUNIC,K.V(c,.4))+P(bumps(100,205,44,12,13,0,360,.62)+'Z',K.V('#aebfe6',.36))+P(bumps(98,199,38,10,11,0,360,.62)+'Z',K.V('#f1f5ff',.28))+S('M70 201Q74 193 82 196M96 203Q100 194 108 197M122 202Q126 196 131 198','#93a8d8',2.4,o(.6))
  +P('M82 131C71 138 68 150 68 164C68 176 70 184 74 189C88 196 112 196 126 189C130 184 132 176 132 164C132 150 129 138 118 131Z',K.V('#8ea4d2',.46))+S('M74 172C70 152 88 146 92 156C94 164 83 166 83 159M126 152C130 172 112 180 108 169C106 161 117 159 117 166','#eaf1ff',3.2,o(.9))
  +E(100,163,26,28,K.glow('#ffe46a',.8))+A('f-i',bolt(100,163,1.3))+S('M77 148Q80 140 88 137','#fff',4.8,o(.85))+S('M73 188Q100 199 127 188','#dfe8fb',3.4)}},
 f_leviscale(K){const c='#2fa9a4',sv=K.V(c,.5),p=K.raw('lv',id=>`<pattern id="${id}" width="17" height="16" patternUnits="userSpaceOnUse" x="91.5" y="2">${[[0,16],[17,16],[8.5,8],[0,0],[17,0]].map(([x,y])=>E(x,y,9.4,9.4,dk(c,.5))+E(x,y-.8,8.6,8.6,sv)).join('')}${S('M3.5 9.5q1 3 3 4M12 1.5q1 3 3 4','#c9fff0',1.8,o(.7))}</pattern>`);let b='';
  for(let i=0;i<6;i++)b+=S(`M${n(86-i*.5)} ${148+i*12}Q100 ${153+i*12} ${n(114+i*.5)} ${148+i*12}`,'#4fa596',2.2,o(.6));
  const f=K.G('#ffb08c','#e2508a',1,1);
  return{sleeve:'#23918f',cuff:'#ff9a86',pauldron:'#35b9b0',main:twin(K,fin(f,'#fff0dc',74,196,[[44,172],[33,186],[32,202],[42,216]])+fin(f,'#fff0dc',80,150,[[58,120],[48,130],[46,143]]))
  +P(TUNIC,p)+sheen(K,TUNIC,.4,.5)+A('f-i f-d1',S('M66 172Q78 178 86 176M114 176Q122 178 134 172M64 192Q76 199 84 197M116 197Q124 199 136 192','#a8ffe9',3,o(.8)))
  +P('M87 131C84 160 82 190 83 215Q100 221 117 215C118 190 116 160 113 131Z',K.V('#dff7dc',.3))+b+S('M87 133C84 160 82 190 83 214M113 133C116 160 118 190 117 214','#17807f',2,o(.55))+S('M62 207Q100 221 138 207','#ff9a86',3.4)
  +tube('M68 179Q100 189 132 179','#7a3f6d',7)+A('f-g',E(100,184,24,24,K.glow('#ffd84f',.95)))+P('M88 190C84 178 92 173 100 173C108 173 116 178 112 190Q100 196 88 190Z',K.V('#ff9a86',.36))+S('M93 188L95 178M100 190V176M107 188L105 178','#c93f72',1.6,o(.5))+E(100,187,5.4,5.4,K.B('#fff3d0'))}},
 f_beheplate(K){const b='#c78b48',i='#525d78';return{sleeve:'#6b7550',cuff:b,pauldron:b,main:twin(K,E(51,138,16,15,K.V(i,.4))+S('M42 133Q45 127 51 126','#dfe6f8',3,o(.7))+E(41,142,2.8,2.8,K.B('#ffd98a'))+[[62,-10,0],[70,-4,1],[79,2,0],[88,4,1],[97,3,0]].map(([x,a,q])=>rot(180-a,P(petal(28,6),q?K.G('#3f7f4c','#9ccc68'):K.G('#5a9a4c','#c2e07c')),x,202)).join(''))
  +P(BP.replace(/208/g,'200').replace(/221/g,'212').replace(/219/g,'210'),K.V(i,.4))+[142,160,178,196].map((y,k)=>tube(`M${[74,68,66,67][k]} ${y}Q100 ${y+11} ${[126,132,134,133][k]} ${y}`,b,12.5)).join('')
  +S('M100 141V206',dk(i,.2),9)+S('M99 142V205',lt(i,.25),5)+E(100,178,19,18,K.V(b,.44))+S('M86 172Q90 163 99 162','#fff0cc',3.4,o(.9))+A('f-g',E(100,178,28,28,K.glow('#a8f07a',.85)))+E(100,178,10,10,K.B('#8fdc5f'))+E(96.5,174.5,2.6,2.2,'#fff',o(.9))+S('M100 184V174M100 179Q95 178 95 174M100 177Q105 176 105 172','#e9ffd0',1.8,o(.9))
  +[[86,162],[114,162],[86,194],[114,194]].map(([x,y])=>E(x,y,2.4,2.4,K.B('#ffe1a0'))).join('')}}
},

/* ---------- cloaks ---------- */
cloak:{
 f_nightcloak(K){const id=K.id(),cl=K.clip(NC);const sec=spark(0,-72,8,'#fff6cf')+E(12,-62,1.7,1.7,'#bcd8ff')+E(-20,-70,1.3,1.3,'#fff')+E(26,-68,2,2,'#ffd9f0')+spark(-34,-54,6,'#d9ecff')+S('M12 -62L26 -68L38 -58','#cfe0ff',.8,o(.6))+E(4,-84,1.4,1.4,'#fff');
  return{back:P(NC,K.G('#17144a','#a35fd0',0,1,'#3b32a0'))+`<g clip-path="${cl}">`+A('f-i',E(38,206,34,44,K.glow('#ff8fd0',.75))+E(164,196,34,48,K.glow('#5fc8ff',.7)))+A('f-o',`<g id="${id}">${sec}</g>`+[60,120,180,240,300].map(a=>`<use href="#${id}" transform="rotate(${a})"/>`).join(''),'style="transform-origin:0 0"').replace(/^/,'<g transform="translate(100 196)">')+'</g>'
   +T('translate(152 176)',A('f-sh',S('M0 0L-7 -15','#fff',2.2)+spark(0,0,6,'#fff')))+'</g>'
   +S('M23 220C30 236 44 229 53 238C63 246 76 238 87 243C95 246 105 246 113 243C124 238 137 246 147 238C156 229 170 236 177 220','#f1dcff',2.8)+S('M71 141C48 160 34 194 26 218M129 141C152 160 166 194 174 218','#b9b2ff',2,o(.6))
   +A('f-v',T('translate(17 150) rotate(-18)',S('M-15 0A15 4.6 0 0 1 15 0','#ffe0a8',2.6)+E(0,0,9.5,9.5,K.V('#f28ac0',.44))+S('M-7 -3Q0 0 7 -4M-7 3Q0 6 7 2','#ffd1e6',1.8,o(.7))+S('M-15 0A15 4.6 0 0 0 15 0','#fff0c8',2.8)))+A('f-v f-d2',P('M178 138Q186 118 198 108Q190 124 186 143Z',K.G('#bfe4ff','#ffffff'),o(.75))+star(181,142,6.5,'#fff0b0'))+A('f-t',spark(18,232,5,'#fff0b8')+spark(182,230,4.4,'#fff0b8')+spark(34,246,3.4,'#d9ecff'))+A('f-t f-d2',spark(166,246,4.4,'#ffd9f0')+spark(12,216,3.4,'#d9ecff')+spark(188,212,3.6,'#fff0b8')),
  front:P(collar,K.G('#221d63','#6d56cc'))+S('M65 156.5Q82 157 93 151M135 156.5Q118 157 107 151','#f1dcff',2.4)+E(78,150,1.2,1.2,'#fff')+E(121,142,1.3,1.3,'#bcd8ff')+A('f-t f-d1',spark(74,145,4,'#fff6cf')+spark(127,149,4,'#fff6cf'))+A('f-g',E(100,149,20,20,K.glow('#efe6ff',.9)))+moon(K,100,149,8)}},
 f_dawncloak(K){const d='M80 132C54 142 38 186 30 222C44 236 70 238 100 238C130 238 156 236 170 222C162 186 146 142 120 132Z';return{back:P(d,K.G('#ffd98a','#9a78dc',0,1,'#ff8f8a'))+sheen(K,d,.3,.22)+S('M46 222Q52 184 68 156M154 222Q148 184 132 156M37 214Q44 184 58 162M163 214Q156 184 142 162','#fff0c8',2.4,o(.55))+A('f-i',E(100,208,86,36,K.glow('#ffe9a8',.6)))
   +A('f-w2',puff(K,62,240,1.15,'#ffd3dd')+puff(K,138,241,1.15,'#ffd3dd'))+A('f-w2 f-d2',puff(K,34,228,1.2,'#fff0e2')+puff(K,167,228,1.15,'#fff0e2')+puff(K,100,243,1,'#fff0e2'))+A('f-t',spark(26,206,4.4,'#fff')+spark(174,200,4,'#fff')),
  front:P(collar,K.G('#ffe3a4','#ff8f86'))+P('M70 141C82 151 118 151 130 141C132 133 124 128 116 127H84C76 128 68 133 70 141Z',K.V('#fff0dc',.2))+S('M66 156.5Q82 157 93 151M134 156.5Q118 157 107 151','#fff3cf',2.4)+[...Array(8)].map((_,i)=>rot(i*45,P(petal(11,3.4),i%2?'#ff8f6b':'#ffc84a'),100,150)).join('')+E(100,150,5.4,5.4,K.B('#fff0a0'))}},
 f_stormmantle(K){const d='M80 132C56 140 40 176 32 206C40 214 46 206 54 214C62 222 70 212 80 218C90 224 110 224 120 218C130 212 138 222 146 214C154 206 160 214 168 206C160 176 144 140 120 132Z';let r='';[[42,190,0],[52,176,2],[62,196,3],[138,196,1],[148,178,4],[158,192,2]].forEach(([x,y,i])=>r+=A('f-r2'+(i?' f-d'+i:''),S(`M${x} ${y}l-2.5 9`,'#a9dcff',2.4)));
  return{back:P(d,K.G('#6f86bd','#28315f',0,1,'#42538c'))+sheen(K,d,.25,.3)+S('M32 206C40 214 46 206 54 214C62 222 70 212 80 218M120 218C130 212 138 222 146 214C154 206 160 214 168 206','#cfdcfa',3)+r,
  front:P(collar,K.V('#7389bd',.34))+both(A('f-w',P(bumps(64,146,20,11.5,9,0,360,.62)+'Z',K.V('#c3d0ee',.34))+P(bumps(66,139,15,9,8,0,360,.62)+'Z',K.V('#f8faff',.24))+S('M54 149Q58 141 65 145M58 134Q63 129 69 131','#8fa5d6',2.4,o(.55)),'style="transform-origin:66px 148px"'))+E(100,149,15,15,K.glow('#ffe46a',.7))+E(100,149,9,9,K.V('#dfe8fb'))+A('f-i',bolt(100,149,.5,'#f5b92e'))}},
 f_pilgrimcape(K){const c='#7f8f5a';return{back:cloakBase(K,c,'#5a6846')+rot(-12,P('M-7 -8H7V8H-7Z',K.V('#d98a5a'),'stroke="#d98a5a" stroke-width="3"')+S('M-8 -9H8V9H-8Z','#fff0d0',1.6,'stroke-dasharray="2.4 3"'),51,212)+rot(10,P('M-6 -6H6V6H-6Z',K.V('#5f9fb5'),'stroke="#5f9fb5" stroke-width="3"')+S('M-7 -7H7V7H-7Z','#fff0d0',1.6,'stroke-dasharray="2.4 3"'),148,200),
  front:P(collar,K.V(c))+P('M70 141C82 150 118 150 130 141C132 134 124 128 116 127H84C76 128 68 134 70 141Z',K.V(lt(c,.16)))+S('M68 154Q80 155 92 150M132 154Q120 155 108 150',lt(c,.6),2,'stroke-dasharray="3 3.4"')+E(100,149,6.5,6.5,K.B('#b9763f'))+S('M97.5 147.5l5 3M102.5 147.5l-5 3','#5e2f22',1.4)}}
},

/* ---------- feet ---------- */
feet:{
 f_moltenboots(K){const c=ROCK,d='M68 232L76 230L79 236L87 233L91 239M80 216L86 221L94 217';return boot(K,c,'#ff8a2e')+S(d,'#ff7a2e',3.6)+A('f-i2',S(d+'M69 243Q80 247 95 243','#ffe27a',1.7))+P('M75 214C74 207 81 209 83 206C87 203 90 208 94 206C99 206 101 210 100 215C98 219 77 219 75 214Z',K.V(lt(c,.1),.46))+S('M79 211Q82 209 85 210','#f3dff0',2,o(.7))+A('f-u f-d2',E(72,222,2,2,'#ffb84a'))},
 f_frostboots(K){return boot(K,'#6fb4ee','#5a62d8')+P('M72 236L80 228L88 236L82 243ZM88 236L80 228L96 226Z','#fff',o(.35))+S('M72 236L80 228L88 236M80 228L96 226','#fff',1.5,o(.8))+shard(K,79,211,.5,-16)+shard(K,96,211,.5,14)+shard(K,87.5,208,.66,0)+P(bumps(87.5,217,12,4.6,8,0,360,.62)+'Z',K.V('#f6fcff',.2))+A('f-t',spark(70,226,4,'#fff')+spark(92,240,3.6,'#fff'))},
 f_dawnboots(K){return boot(K,'#ee8a5a','#a63d55')+[-34,34,0].map(a=>rot(a,P(petal(15,6),a?K.G('#ff9d86','#e0607a'):K.G('#ffe9a0','#f5a93c')),87.5,220)).join('')+P('M76 215C76 212 99 212 99 215V219C99 223 76 223 76 219Z',K.V('#ffd069'))+S('M86 230Q91 232 97 230','#ffd876',2.4)},
 f_moonslippers(K){const c='#8d8be0';return P('M81 208H95V232H81Z','#efeaff')+P('M82 225C76 230 70 231 64 227C58 227 58 234 62 238C65 244 74 246 82 245.5C92 245.5 98 243 97 236L96 226Z',K.V(c,.34))+S('M82 226Q89 230 96 226','#f3f0ff',3.4)+S('M71 236Q76 234 80 231','#e6e2ff',2.4,o(.8))+E(61,227,4.2,4.2,K.B('#f3efff'))+E(83,236,3.6,3.6,'#f8f5ff')+E(84.6,235,3,3,c)},
 f_stormboots(K){return boot(K,'#4f6bb0','#26305f')+A('f-i',bolt(80,235,.5))+P(bumps(87.5,214,12,6,8,0,360,.62)+'Z',K.V('#eef3ff',.26))+S('M80 214Q83 210 88 212','#93a8d8',1.8,o(.6))+A('f-r2',drop(67,229,.6,'#8fd0ff'))+A('f-r2 f-d2',drop(74,221,.5,'#a9dcff'))},
 f_levifins(K){const c='#2fb0a6',f=K.G('#6fe0cb','#1f8f92',0,1);return P('M80 209H96V234H80Z',K.G(dk(c,.2),c,1,0))+fin(K.G('#ffb08c','#e2508a'),'#fff0dc',82,220,[[67,207],[63,215],[66,224]],1.4)+P('M81 224C70 228 56 232 57 238C57 241 61 240 63 243C66 246 71 243 74 245C78 247 82 245 86 245.5C93 246 98 244 98 237V225Z',f)+S('M80 230Q70 233 62 238M84 233Q76 238 72 242M90 234Q86 238 86 243','#e4fff4',2,o(.6))+S('M80 212Q88 215 96 212','#ff9a86',3.4)},
 f_behefeet(K){const c='#7e86a0',b='#d29a50';return P('M75 209H99V236H75Z',K.G(dk(c,.2),c,1,0))+P('M75 222C66 226 61 233 62 240C63 247 73 247 82 247C93 247 100 246 100 238V222Z',K.V(c,.34))+[[67,241,4.6],[77,242.5,5],[88,243,5]].map(([x,y,r])=>E(x,y,r,n(r*.86),K.B(b))).join('')+S('M68 233Q72 227 78 226',lt(c,.7),3,o(.6))+tube('M75 213Q87 217 99 213',b,6)}
},

/* ---------- main hand ---------- */
hand:{
 f_firesword:{r:-15,art:K=>A('f-g',E(0,-56,50,64,K.glow('#ff8a2e',.85)))
  +[[-7,-22,-36,.74,2],[7,-32,34,.74,3],[-9,-50,-28,.7,1],[10,-60,26,.7,4],[-6,-74,-20,.6,3]].map(([x,y,a,q,i])=>rot(a,A('f-fa f-d'+i,P(FL,K.G('#f5333f','#ff9a2e'),`transform="scale(${q})"`)),x,y)).join('')
  +A('f-fa',P('M-8 -12C-21 -20 -19 -34 -13 -42C-21 -48 -20 -60 -11 -68C-15 -78 -8 -90 4 -106C3 -94 10 -90 12 -79C20 -72 20 -60 13 -52C21 -44 21 -28 8 -12Z',K.G('#f5333f','#ffa32e')))+A('f-fb',P('M-6 -12C-15 -24 -12 -34 -8 -42C-14 -52 -10 -62 -4 -71C-6 -80 0 -86 3 -93C4 -84 9 -78 8 -68C14 -60 11 -50 8 -44C14 -32 12 -22 6 -12Z',K.G('#ff7a2e','#ffd84a')))
  +A('f-fa f-d1',P('M-4.5 -12C-7 -30 -7 -44 -4 -54C-6 -64 -1 -74 1 -82C3 -74 7 -64 4 -54C8 -42 7 -28 4.5 -12Z',K.G('#ffd24a','#ffffe8')))+S('M0 -16V-60','#fff',3,o(.9))
  +[[-17,-52,0,.34],[17,-70,2,.38],[-13,-84,4,.3],[19,-38,3,.28]].map(([x,y,i,s])=>A('f-u'+(i?' f-d'+i:''),T(`translate(${x} ${y}) scale(${s})`,P(FL,'#ff9a3a')+P(FL2,'#ffe88a')))).join('')+embers([[8,-100,1,2.6],[-8,-96,3,2],[22,-54,0,2.2],[-22,-30,2,2.2]])
  +P('M-21 -20C-14 -18 -10 -16 0 -16C10 -16 14 -18 21 -20C22 -12 14 -5 0 -5C-14 -5 -22 -12 -21 -20Z',K.V('#f4b23e',.44))+S('M-16 -14Q-8 -11 -2 -12','#fff3c4',2.4,o(.9))+E(0,-11,5.6,5.6,K.B('#ff4a3a'))+A('f-i2',E(0,-11,3.4,3.4,'#ffe27a'))+tube('M0 -2V17','#6b3340',7.5)+S('M-3 4L3 7M-3 10L3 13','#ffb84a',2)+E(0,21,6,6,K.B('#f4b23e'))},
 f_boltspear:{r:-11,art:K=>{const B='M9 -114L-17 -74H-5L-15 -40L17 -82H4L18 -112Z';return A('f-g',E(0,-76,46,52,K.glow('#8fd8ff',.9)))+tube('M0 60V-42','#4a4fa8',7)+S('M-3 40L3 32M-3 28L3 20M-3 -18L3 -26M-3 -30L3 -38','#ffd84f',2.6)+T('translate(0 62) rotate(180) scale(.5)',P('M0 -26L7 -8L0 4L-7 -8Z','#ffd84f','stroke="#ffd84f" stroke-width="5"'))
  +P(B,'#5fc4ff','stroke="#5fc4ff" stroke-width="9"')+P(B,K.G('#fffbd0','#ffb52e',.2,1,'#ffdc4a'),'stroke="#ffe98a" stroke-width="3.6"')+S('M10 -108L-10 -77M2 -76L-8 -52','#fff',3)
  +A('f-z',S('M-22 -96L-30 -88L-24 -84L-32 -74M20 -62L26 -55L20 -51L25 -43','#6fd0ff',2.6))+A('f-z f-d2',S('M-24 -60L-33 -53L-26 -49L-32 -40M-14 -112L-22 -106L-16 -102L-22 -95','#ffd84f',2.6))+A('f-z f-d4',S('M-9 -36L-15 -28L-9 -24L-14 -14M9 -30L15 -22L9 -18L13 -8','#dff6ff',2.2))
  +puff(K,-7,-39,.7,'#dfe8ff')+puff(K,9,-37,.66,'#f4f7ff')+tube('M-7 -29H7','#ffd163',4.6)+[[-28,-106,0],[27,-114,2],[-36,-66,3],[20,-34,1]].map(([x,y,i])=>A('f-t'+(i?' f-d'+i:''),spark(x,y,5,'#fff'))).join('')}},
 f_woodsword:{r:-15,art:K=>P('M-6.5 -12L-7 -66C-7 -76 -3 -82 0 -82C3 -82 7 -76 7 -66L6.5 -12Z',K.G('#f0c488','#b57a44',1,.1))+S('M-2.5 -70V-46M2.5 -58V-24M-2.5 -34V-20','#8f5a34',1.8,o(.5))+S('M-4 -68V-52','#fff3d6',2.2,o(.7))+tube('M-15 -13H15','#9a6238',8)+S('M-5 -17L5 -9M5 -17L-5 -9','#f3dcae',2.6)+tube('M0 -4V17','#8a5232',7)+E(0,20,5,5,K.B('#b57a44'))},
 f_lanternstaff:{r:-3,art:K=>tube('M0 68V-60C0 -86 -29 -92 -34 -74',"#9c6a48",7.5)+S('M-3 -40h6M-3 -35h6M-3 -30h6','#d9def4',3)+P('M2 -62C10 -72 20 -70 22 -66C18 -58 8 -56 2 -62Z',K.G('#b4dd7a','#4f9a55',1,1))+P('M1 -50C6 -56 13 -55 15 -52C12 -46 5 -45 1 -50Z',K.G('#b4dd7a','#4f9a55',1,1))+T('translate(-34 -72)',A('f-y',A('f-g',E(0,20,38,38,K.glow('#ffd977',.85)))+S('M0 0V6','#cfd4ee',2.4)+P('M-10 11C-9 5 -4 4 0 4C4 4 9 5 10 11Z',K.V('#b9c0e2'))+P('M-10 11H10C15 18 14 28 9 33H-9C-14 28 -15 18 -10 11Z',K.G('#fff8d8','#ffc65a'))+star(0,22,7.5,'#fffdf0')+S('M-5 11C-9 18 -8 28 -5 33M5 11C9 18 8 28 5 33','#a9b0d6',1.8)+P('M-10 32H10C10 38 -10 38 -10 32Z',K.V('#b9c0e2'))+S('M-10 16Q-11 21 -9 25','#fff',2.4)+E(0,38.5,2.4,2.4,K.B('#ffcf5a'))))},
 f_starblade:{r:-16,art:K=>A('f-g',E(0,-50,36,52,K.glow('#b58cff',.8)))+P('M-6 -10C-8 -26 -15 -42 -11 -62C-9 -76 -4 -84 0 -93C4 -84 9 -76 11 -62C15 -42 8 -26 6 -10Z',K.G('#3a2c9a','#ff9ad4',.25,1,'#7452e0'))+P('M0 -93C-4 -84 -9 -76 -11 -62C-15 -42 -8 -26 -6 -10H-2C-4 -30 -8 -46 -5 -62C-4 -74 -2 -82 0 -93Z','#fff',o(.45))+S('M-6 -10C-8 -26 -15 -42 -11 -62C-9 -76 -4 -84 0 -93C4 -84 9 -76 11 -62C15 -42 8 -26 6 -10','#efe4ff',2)
  +S('M1 -76L4 -62L-3 -50L4 -38L0 -24','#fff',1.2,o(.75))+A('f-t',spark(1,-76,5,'#fff')+spark(-3,-50,6,'#fff')+spark(0,-25,4.4,'#fff'))+A('f-t f-d2',spark(4,-62,5,'#fff6cf')+spark(4,-38,5,'#fff6cf'))
  +tube('M-19 -17C-14 -8 14 -8 19 -17','#ffd163',6.5)+star(0,-11,8.5,'#ffdc7a')+E(-2.5,-13.5,2,1.6,'#fff')+tube('M0 -2V16','#4b3f8f',7)+E(0,20,5.6,5.6,K.B('#ff9ad4'))
  +[[-20,-66,0],[18,-54,2],[-19,-36,3],[17,-82,1]].map(([x,y,i])=>A('f-u'+(i?' f-d'+i:''),spark(x,y,4.6,'#fff'))).join('')},
 f_emberhammer:{r:-19,art:K=>{const h='M-22 -76C-28 -77 -31 -72 -30 -66C-28 -60 -28 -54 -30 -48C-31 -42 -28 -37 -22 -38C-14 -41 14 -41 22 -38C28 -37 31 -42 30 -48C28 -54 28 -60 30 -66C31 -72 28 -77 22 -76C14 -73 -14 -73 -22 -76Z';return A('f-g',E(0,-57,48,42,K.glow('#ff9a45',.75)))+tube('M0 42V-40','#7a4a52',8.5)+S('M-4 12L4 18M-4 20L4 26M-4 -14L4 -8M-4 -22L4 -16','#f3c98a',2.6)+E(0,45,5.6,5.6,K.B('#ffb84a'))+P(h,K.V('#6f5674',.46))+S('M-23 -70Q-24 -64 -22 -58','#f4dcea',3.4,o(.7))
  +A('f-i',S('M-9 -57L-16 -62L-20 -56L-26 -58M9 -57L15 -52L21 -55L26 -50M-4 -65L-7 -73M5 -49L8 -42M-14 -46L-18 -52','#ff8a3a',3.2)+S('M-9 -57L-16 -62L-20 -56M9 -57L15 -52L21 -55','#ffe38a',1.3))+E(0,-57,12.5,12.5,K.V('#f2b04a',.4))+E(0,-57,9,9,K.B('#ff6a3a'))+A('f-i f-d1',E(0,-56,6,6.5,'#ffe07a')+E(0,-54.5,3,3.4,'#fffbe0'))
  +[[-16,-80,0],[6,-82,2],[20,-78,4]].map(([x,y,i])=>A('f-u'+(i?' f-d'+i:''),E(x,y,2.2,2.2,'#ffb84a'))).join('')}},
 f_rainbowbow:{r:-12,art:K=>A('f-g',E(-2,0,44,76,K.glow('#fff3b0',.75)))+S('M25 -64V64','#fff',1.8,o(.95))+RB.map((c,i)=>S(`M25 -66Q${-46+i*7.6} -36 ${n(-6.5+i*2.7)} 0Q${-46+i*7.6} 36 25 66`,c,4)).join('')+S('M12 -57Q-28 -34 -7.5 -6M-7.5 6Q-24 28 -2 46','#fff',2.2,o(.75))
  +A('f-fl',S('M8 -50Q-16 -30 -1 -4','#fff',3,o(.85))+spark(8,-50,7,'#fff'))+A('f-fl2',S('M8 50Q-16 30 -1 4','#fff',3,o(.85))+spark(8,50,7,'#fff'))
  +tube('M0 -9V10','#fff3d6',9)+S('M-4 -7L4 -4M-4 7L4 10','#ffc84a',2.6)+puff(K,24,-66,.72,'#ffffff')+puff(K,24,69,.72,'#ffffff')
  +A('f-ar',S('M-34 0H22','#fff6c8',3)+star(-38,0,6,'#ffe27a')+S('M16 -5L23 0L16 5M9 -5L16 0L9 5','#ffd1e6',2.6))
  +RB.map((c,i)=>A('f-u'+(i%5?' f-d'+i%5:''),spark([-30,-20,-34,-14,-28,-22][i],[-46,-62,22,56,-22,40][i],5,c))).join('')},
 f_stormspear:{r:-4,art:K=>tube('M0 68V-46','#6a7fb8',6.5)+S('M-3 30h6M-3 36h6M-3 -26h6','#e4ecff',3)+A('f-g',E(0,-70,34,36,K.glow('#9fd4ff',.85)))+P('M0 -102C5 -88 15 -80 15 -66C15 -54 8 -48 0 -48C-8 -48 -15 -54 -15 -66C-15 -80 -5 -88 0 -102Z',K.G('#f2fcff','#5a86e8',.2,1,'#a4d6ff'))+A('f-w',P(PUFF,K.V('#ffffff',.24),'transform="translate(0 -58) scale(.58)"')+P(PUFF,'#7d92cc','transform="translate(3 -72) scale(.42)"'+' '+o(.8)),'style="transform-origin:0 -58px"')+A('f-i',bolt(0,-68,.62,'#ffd23f'))+S('M-9.5 -74Q-12 -68 -11 -62','#fff',2.8,o(.95))+S('M-3 -90Q-2 -93 0 -96','#fff',2,o(.9))+puff(K,1,-44,.86)+tube('M-6 -36H6','#ffd163',4.4)}
},

/* ---------- off hand ---------- */
off:{
 f_lavaorb:{front:1,art:K=>{const L=LAVA(K);return A('f-g',E(13,-34,44,44,K.glow('#ff9a3a',.95)))+glove(K,ROCK,'#ffb03a')+S('M4 3L8 -1L6 -5M-18 -6L-13 -10L-14 -15','#ff8a2e',2.6)+A('f-i2',S('M4 3L8 -1L6 -5M-18 -6L-13 -10L-14 -15','#ffe27a',1.2))
  +A('f-v',S('M-9 -31A23 7 0 0 1 35 -39','#ffb03a',2.4,o(.8))+E(13,-35,16.5,16.5,K.V('#ff8a2e',.5))+S('M1 -38Q7 -45 13 -40T26 -43M2 -28Q9 -34 15 -28T28 -31M8 -21Q14 -25 20 -21','#ffe45c',3.4)+E(8,-41,6,4.6,'#fff7c4',o(.9))+S('M-9 -31A23 7 0 0 0 35 -39','#ffe08a',3)+E(-3,-27.5,3.6,3.2,K.V(ROCK,.44))+E(27,-31,2.6,2.4,K.V(ROCK,.44))+E(35,-39,2,2,'#fff3a0'))
  +embers([[2,-52,0,2.6],[24,-54,2,2.4],[34,-46,4,2],[12,-58,3,2]])}},
 f_frostorb:{front:1,art:K=>A('f-g',E(13,-35,44,44,K.glow('#a9e8ff',.95)))+shard(K,-19,-15,.7,-62)+glove(K,'#86bff2','#ffffff')+T('translate(13 -36)',A('f-v',E(0,0,18,18,K.G('#f4feff','#5a6cec',.3,1,'#8fdcff'),o(.82))+E(0,0,13,13,'#3a56d0',o(.35))+A('f-o',flake(13.5,'#fff',2.6))+E(0,0,3,3,'#fff')+S('M-13 -5Q-11 -13 -3 -15','#fff',3.4,o(.95))+S('M14 4Q12 11 6 14','#fff',2,o(.6))+[[-25,-8,.34,-20],[25,4,.34,16],[7,-27,.3,0]].map(([x,y,s,a])=>shard(K,x,y,s,a)).join('')))
  +A('f-t',spark(-6,-60,4.6,'#fff')+spark(36,-56,4.4,'#fff'))+A('f-r2 f-d1',spark(2,-14,3,'#dff6ff')+spark(24,-14,3,'#fff'))},
 f_stillshield:{front:1,art:K=>{const c='M27 0A27 27 0 1 1 -27 0A27 27 0 1 1 27 0Z';return A('f-g',E(0,0,48,48,K.glow('#8fe0ff',.6)))+E(0,0,34,34,K.V('#d5dcf2',.42))+S('M-24 -22Q-14 -31 0 -31','#fff',3,o(.9))+P(c,K.G('#dffaff','#1c56ae',.15,1,'#46b2e6'))+`<g clip-path="${K.clip(c)}">`+moon(K,6,-9,7)+S('M1 1H11M3 4.5H9','#f6f2ff',2,o(.75))+T('translate(-3 10)',['',' f-d1',' f-d2',' f-d3'].map(d=>A('f-r'+d,E(0,0,32,15,'none','stroke="#fff" stroke-width="2.2"'))).join(''))
  +A('f-w2',P('M-34 15Q-24 10 -14 15T6 15T26 15T40 15V34H-34Z','#0f3f94',o(.35)))+A('f-w2 f-d2',P('M-34 21Q-25 17 -16 21T2 21T20 21T40 21V34H-34Z','#0b2f7c',o(.4)))+S('M-21 14Q-13 18 -5 14','#7fd08a',3.6)+lotus(K,-13,14,.6,'#ffb3d4')+'</g>'+S('M-20 -12Q-16 -20 -8 -23','#fff',3.6,o(.9))+S('M22 6Q19 16 11 21','#dffaff',2.2,o(.7))
  +[45,135,225,315].map(a=>rot(a,E(0,-30.5,3.4,3.4,K.B('#7fb8ff')))).join('')}},
 f_starjar:{art:K=>T('translate(4 -16)',E(0,0,36,36,K.glow('#ffe9a0',.6))+P('M-13 -24C-26 -16 -26 18 -17 26H17C26 18 26 -16 13 -24Z',K.G('#7fa8f0','#3b2f8f'),o(.72))+['f-v','f-v f-d2','f-v f-d1'].map((c,i)=>A(c,star([-9,9,1][i],[-3,-9,-15][i],[5,6,4][i],['#ffe27a','#fff3b8','#ffc4e2'][i]))).join('')+E(12,8,2,2,'#fff6cf')+E(-13,-13,1.6,1.6,'#fff')+S('M-17 -10Q-20 4 -14 18','#fff',3.2,o(.75))+S('M19 -4Q20 6 17 14','#fff',1.8,o(.5))+P('M-15 -25C-19 -34 19 -34 15 -25C22 -22 22 -17 17 -17Q0 -22 -17 -17C-22 -17 -22 -22 -15 -25Z',K.V('#e5708f'))+tube('M-14 -24Q0 -21 14 -24','#ffe3a0',3.4))}
},

/* ---------- companions ---------- */
companion:{
 f_leviathan:{art:K=>{const c='#2fb8ae',f=K.V(c,.4),q=K.G('#ffb08c','#e2508a'),r='#fff0dc';return T('translate(-5 0) scale(.91)',A('f-g',E(0,-24,38,36,K.glow('#7ffbe0',.5)))+E(1,0,27,6,K.G('#a6ecff','#2f8fd8'))+['',' f-d2'].map(d=>A('f-r'+d,E(1,0,27,6,'none','stroke="#e4fbff" stroke-width="1.6"'))).join('')
  +T('translate(8 -6)',A('f-y',fin(q,r,17,-25,[[4,-39],[14,-44],[25,-42],[31,-32]],1.4)+tube('M0 0C16 6 24 -8 17 -25',c,9)+S('M6 1q3 -3 6 -1M13 -4q2 -4 5 -4M15 -13q2 -3 5 -2','#c9fff0',1.6,o(.7))))
  +fin(q,r,-8,-8,[[-22,-12],[-25,-5],[-20,1]],1.3)+P('M-12 -4C-16 -18 -8 -29 0 -29C10 -29 15 -16 13 -4C9 2 -8 2 -12 -4Z',f)+P('M-9 -3C-11 -14 -7 -22 -2 -22C5 -22 8 -12 7 -2C3 1 -5 1 -9 -3Z','#e2f9da')+S('M-9.5 -13Q-2 -10 7 -13M-9.5 -7Q-2 -4 7.5 -7','#58b09c',1.6,o(.6))+fin(q,r,9,-9,[[20,-14],[24,-7],[18,-1]],1.3)
  +T('translate(-2 -36)',fin(q,r,0,-10,[[-9,-22],[0,-27],[9,-22]],1.4)+A('f-y f-d1',fin(q,r,-13,0,[[-23,-11],[-27,-2],[-22,7]],1.3)+fin(q,r,13,0,[[23,-11],[27,-2],[22,7]],1.3))+P('M0 -14C11 -14 16.5 -7 15.5 2C15 12 8 15 0 15C-8 15 -15 12 -15.5 2C-16.5 -7 -11 -14 0 -14Z',f)+E(0,8,10,6,K.V(lt(c,.3),.18))+S('M-9 -9Q-7 -12 -3 -12','#eafff8',2.6,o(.85))
   +eyesOf(E(-7,0,4.6,5.2,'#ffe58a')+E(7,0,4.6,5.2,'#ffe58a')+dot(-6.6,.3,3.4)+dot(7.4,.3,3.4))+E(-3,5.5,1.1,1.3,dk(c,.55))+E(3,5.5,1.1,1.3,dk(c,.55))+S('M-5 9.5Q0 13.5 5 9.5',dk(c,.6),1.6)+P('M2.5 11l2.4 -1l-.4 3.2Z','#fff')+E(-11,6,2.8,1.8,'#ff7f86',o(.55))+E(11,6,2.8,1.8,'#ff7f86',o(.55)))
  +[[-14,-56,0],[2,-62,2],[14,-54,4],[-22,-40,3]].map(([x,y,i])=>A('f-u'+(i?' f-d'+i:''),i%4?spark(x,y,4.4,'#ffe27a'):E(x,y,2.8,2.8,'#dffaff',o(.85))+E(x-.8,y-.9,.9,.9,'#fff'))).join('')
  +A('f-hop',drop(-26,-3,.6,K.B('#7fd4ff'))+drop(27,-4,.55,K.B('#7fd4ff'))))}},
 f_behemoth:{art:K=>{const c='#a294c4',f=K.V(c,.34),b='#dca052',g=K.G('#8fc96a','#3f8a54');return T('translate(-5 0) scale(.91)',A('f-g',E(2,-20,38,30,K.glow('#c4f08a',.55)))
  +T('translate(18 -20)',A('f-y',tube('M-4 4C2 2 5 -3 6 -9','#9a6440',4.6)+T('translate(6 -8)',P('M0 -26C4 -20 9 -19 12 -17C10 -14 -10 -14 -12 -17C-9 -19 -4 -20 0 -26Z',g,'transform="translate(0 1)"')+P('M0 -19C5 -12 12 -11 14 -8C12 -4 -12 -4 -14 -8C-12 -11 -5 -12 0 -19Z',g)+P('M0 -11C6 -4 14 -3 16 0C13 5 -13 5 -16 0C-14 -3 -6 -4 0 -11Z',g)+S('M-8 -1Q-3 1 0 -1M-6 -9Q-3 -7 0 -9','#d9f2a0',1.5,o(.7)))))
  +S('M-9 -8V-4M15 -8V-4',dk(c,.25),10)+S('M-1 -7V-4M21 -8V-5',c,9)+P('M-14 -18C-12 -32 6 -34 16 -30C27 -26 28 -12 23 -6C16 -1 -6 -1 -12 -6Z',f)+P(bumps(8,-29,14,5,7,0,360,.62)+'Z',K.V('#8cc069',.3))+E(4,-31,1.6,1.6,'#ffd3e6')+E(13,-30,1.6,1.6,'#fff3b8')+[[-3,-2],[1.5,-1.5],[19,-2.5],[23,-3]].map(([x,y])=>E(x,y,1.9,1.6,b)).join('')+S('M16 -22Q22 -20 23 -14','#d9d0f0',2.4,o(.6))
  +T('translate(-9 -23)',E(-10,-13,4.6,5,f)+E(10,-13,4.6,5,f)+E(-10,-12.5,2.3,2.7,'#f5a9b4')+E(10,-12.5,2.3,2.7,'#f5a9b4')+P('M0 -15C9 -15 12 -9 12 -3C18 1 18 15 0 15C-18 15 -18 1 -12 -3C-12 -9 -9 -15 0 -15Z',f)+E(0,7,13.5,7.6,K.V(lt(c,.35),.2))+eyesOf(dot(-6.5,-4,3)+dot(6.5,-4,3))+E(-5,4,1.5,1.9,'#6d5a94')+E(5,4,1.5,1.9,'#6d5a94')+S('M-7 9.5Q0 13.5 7 9.5','#6d5a94',1.8)+P('M-5 10.8v3a1.5 1.5 0 0 0 3 0v-2.4ZM5 10.8v3a1.5 1.5 0 0 1 -3 0v-2.4Z','#fffaf0')+E(-11,1,2.6,1.7,'#ff7f96',o(.5))+E(11,1,2.6,1.7,'#ff7f96',o(.5))
   +A('f-w',S('M8 11Q14 12 17 7M9 11.5Q16 15 20 12','#6fb55a',2.2),'style="transform-origin:8px 11px"')+lotus(K,1,-12,.6))
  +[[-20,-46,0],[28,-34,2],[6,-48,4]].map(([x,y,i])=>A('f-u'+(i?' f-d'+i:''),E(x,y,1.8,1.8,'#f4ff9a'))).join(''))}},
 f_cloudlet:{fly:1,art:K=>[[-12,0],[-2,3],[8,1],[15,4]].map(([x,i])=>A('f-r2'+(i?' f-d'+i:''),drop(x,8,.62,K.B('#7cc4ff')))).join('')+P(bumps(1,-12,24,14,10,0,360,.62)+'Z',K.V('#dce6fb',.34))+P(bumps(-1,-20,14,11,8,170,370,.62)+'Q0 -10 -15 -18Z','#fff',o(.6))+S('M-19 -14Q-18 -21 -12 -22','#fff',3,o(.95))+eyesOf(dot(-7,-11,3)+dot(6,-11,3))+S('M-3.5 -6.5Q-.5 -3 2.5 -6.5','#4a4a80',1.8)+E(-12,-6.5,3.2,2,'#ff8fa8',o(.6))+E(11,-6.5,3.2,2,'#ff8fa8',o(.6))+A('f-i',bolt(24,-28,.42))}
},

/* ---------- waist ---------- */
waist:{
 f_lotusbelt:K=>({art:tube('M66.5 180Q100 190 133.5 180','#7fa552',6)+S('M72 180l3 5M82 183l3 4M118 187l3 -4M128 184l2 -4','#dff0a8',1.6,o(.7))+[[84,205,14],[92,212,4],[116,206,-12]].map(([x,y,a])=>rot(180+a,P(petal(21,4),K.G('#3f8a54','#9ccc68')),x,186)).join('')+P('M106 184C118 178 128 188 122 194C116 198 106 194 106 184Z',K.G('#8fc96a','#3f8a54'))+lotus(K,99,194,1.05)+lotus(K,82,189,.56,'#ffc4a0')}),
 f_orionbelt:K=>({art:P('M65 175Q100 185 135 175L135 185Q100 196 65 185Z',K.G('#2a2670','#6a55c8'))+S('M65 175Q100 185 135 175M65 185.5Q100 196.5 135 185.5','#d8d4ff',2)+E(91,190,1,1,'#fff')+E(110,181,1.1,1.1,'#fff')+E(74,185,1,1,'#fff')+S('M83 186Q100 190 117 186','#fff',1.2,o(.7))
  +[[82,183.5,6,''],[100,185.5,8,' f-d1'],[118,183.5,6,' f-d2']].map(([x,y,r,d])=>A('f-g'+d,E(x,y,r*2.4,r*2.4,K.glow('#ffeb9a',.95)))+star(x,y,r,'#ffd45a')+star(n(x-.5),n(y-.6),n(r*.5),'#fffbe0')).join('')+A('f-w',S('M95 194Q92 204 94 212M105 194Q109 203 106 209','#b9b2ff',2)+star(94,215,3.2,'#fff3b8')+star(106,212,2.6,'#ffd1e6'),'style="transform-origin:100px 192px"')})
},

/* ---------- back ---------- */
back:{
 f_hoverblade:K=>({behind:A('f-v',T('translate(106 138) rotate(38)',A('f-g',E(0,-6,34,122,K.glow('#7ff0d0',.55)))+P('M-12 -84L-13 84Q-10 106 0 122Q10 106 13 84L12 -84Z',K.G('#e9fff4','#2f9ad8',.2,1,'#5fe0c0'),'stroke="#eafff6" stroke-width="2"')+P('M-12 -84L-13 84Q-10 106 0 122V-84Z','#fff',o(.38))+S('M0 -78V96','#1f8f9a',2,o(.35))+A('f-t',[70,40,-60].map(y=>spark(0,y,8,'#fff')).join(''))
   +P('M-26 -98C-16 -92 16 -92 26 -98C32 -88 20 -80 0 -80C-20 -80 -32 -88 -26 -98Z',K.V('#f6bd4a',.42))+E(0,-88,6.5,6.5,K.B('#4fe0c0'))+tube('M0 -98V-118','#3f6f8f',9)+S('M-3 -102L3 -106M-3 -110L3 -114','#ffe08a',2.2)+E(0,-124,7.5,7.5,K.B('#f6bd4a'))))+A('f-v f-d2',shard(K,178,102,.5,30,'#7ff0d0','#2f9ad8')+shard(K,20,196,.46,30,'#7ff0d0','#2f9ad8'))+A('f-t f-d2',spark(186,64,5,'#fff')+spark(14,226,5,'#fff')),front:''}),
 f_moonballoon:K=>({behind:S('M120 150C148 140 172 122 171 84','#e9e4ff',2)+A('f-v',A('f-g',E(171,62,36,36,K.glow('#efe8ff',.85)))+moon(K,171,62,20)+P('M171 80l-5 7h10Z','#d9cdf6','stroke="#d9cdf6" stroke-width="2"')+spark(148,42,4,'#fff')+spark(190,86,3.4,'#fff')),front:''}),
 f_levitail:K=>({behind:A('f-y',fin(K.G('#ffb08c','#e2508a',0,1),'#fff0dc',21,194,[[-2,176],[4,160],[20,152],[36,158],[42,174]],2)+S('M92 206C72 232 22 238 21 198',dk('#2fb0a6',.4),19)+S('M92 206C72 232 22 238 21 198','#2fb0a6',15)+S('M90 200C70 224 30 228 24 200','#a8f5e2',3,o(.7))+S('M76 226q-5 -8 1 -14M62 231q-6 -8 -2 -15M48 230q-4 -8 1 -13M34 222q0 -7 6 -10','#17807f',2.4,o(.6)),'style="transform-origin:92px 206px"')+spark(8,226,4,'#fff')+spark(52,242,3.4,'#fff'),front:''}),
 f_cedartail:K=>{const g=K.G('#8fc96a','#2f7a50');return{behind:A('f-y',tube('M94 204C66 226 34 226 28 196','#8f5f3f',12)+T('translate(27 200) rotate(-8) scale(1.25)',P('M0 -56C4 -48 9 -46 12 -44C10 -40 -10 -40 -12 -44C-9 -46 -4 -48 0 -56Z',g)+P('M0 -48C6 -38 14 -36 17 -32C14 -27 -14 -27 -17 -32C-14 -36 -6 -38 0 -48Z',g)+P('M0 -36C7 -25 18 -23 21 -18C17 -12 -17 -12 -21 -18C-18 -23 -7 -25 0 -36Z',g)+P('M0 -22C8 -11 21 -9 24 -4C19 3 -19 3 -24 -4C-21 -9 -8 -11 0 -22Z',g)+S('M-15 -5Q-8 -2 -2 -5M-13 -19Q-7 -16 -2 -19M-9 -33Q-5 -31 -1 -33','#d9f2a0',2,o(.6))+[[-10,-1],[9,-2],[5,-16],[-6,-29]].map(([x,y])=>E(x,y,2.2,2.8,K.B('#c98a4e'))).join('')),'style="transform-origin:94px 204px"'),front:''}}
},

/* ---------- auras ---------- */
aura:{
 f_flamering(K){const ar=(pts)=>pts.map(([x,y,s,i])=>fire(K,x,y,s,i)).join('');return{behind:A('f-g',E(100,226,112,48,K.glow('#ff8a3a',.75)))+S('M12 232A88 17 0 0 1 188 232','#ff7a2e',5)+ar([[40,219,1.1,1],[66,216,1.3,3],[100,215,1.2,0],[134,216,1.3,2],[160,219,1.1,4],[20,225,1.3,2],[180,225,1.3,3]]),
  front:S('M12 232A88 17 0 0 0 188 232','#ff6a2e',6)+S('M12 231A88 17 0 0 0 188 231','#ffe27a',2.4)+ar([[12,233,1.15,0],[188,233,1.15,1],[30,242,.8,3],[170,242,.8,4],[52,247,.56,1],[148,247,.56,2],[76,250,.44,4],[124,250,.44,0],[100,251,.4,3]])+embers([[24,190,0,2.8],[178,186,2,2.8],[44,204,3,2.2],[158,200,4,2.2],[12,170,1,2.2],[188,158,3,2.2]])}},
 f_voltmotes(K){const m=(x,y,r,i,c)=>A('f-v'+(i?' f-d'+i:''),E(x,y,r*4,r*4,K.glow(c,.85))+E(x,y,r,r,'#fffef0')),z=(d,i,c)=>A('f-z'+(i?' f-d'+i:''),S(d,c,6,o(.28))+S(d,c,2.4)),y='#ffd84f',b='#6fc8ff';return{behind:E(100,150,98,108,K.glow('#8fb8ff',.28))+m(30,60,3.2,1,b)+m(168,44,3.2,3,y)+z('M32 62L44 74L38 80L50 96',0,b)+z('M166 48L152 58L160 66L146 78',2,y),
  front:m(18,120,3.6,0,y)+m(184,112,3.6,2,b)+m(24,204,3.8,3,b)+m(180,214,3.8,1,y)+m(60,246,3,2,y)+z('M18 124L10 142L22 150L12 172L25 200',1,y)+z('M184 116L192 134L180 144L190 168L181 210',3,b)+z('M28 206L40 220L36 226L58 244',4,b)+z('M178 217L162 228L166 234L140 248',2,y)+A('f-t',spark(34,96,5,'#fff')+spark(176,82,5,'#fff'))}},
 f_frostfall(K){const id=K.id(),f=(x,y,s,i)=>A('f-sn'+(i?' f-d'+i:''),`<g transform="translate(${x} ${y}) scale(${s})"><use href="#${id}"/></g>`);return{behind:`<g opacity="0"><g id="${id}">${flake(9,'#a9d4ff',4)}${flake(9,'#fff',2)}</g></g>`.replace('<g opacity="0">','<defs>').replace(/<\/g>$/,'</defs>')+E(100,150,98,110,K.glow('#b9e4ff',.32))+A('f-g',E(100,238,98,24,K.glow('#d9f4ff',.85)))+twin(K,shard(K,34,226,.9,-16)+shard(K,22,234,.62,-34,'#a9b8ff')+shard(K,48,232,.6,8,'#a9b8ff'))+f(34,36,.8,0)+f(168,60,1,2)+f(62,10,.7,4)+f(140,14,.9,1),
  front:f(20,92,1.1,3)+f(182,120,.9,0)+f(16,158,.8,1)+f(176,176,1.1,4)+f(40,200,.7,2)+A('f-w2',puff(K,40,247,.8,'#f2faff',.18)+puff(K,164,247,.84,'#f2faff',.18))+A('f-w2 f-d2',puff(K,100,251,.7,'#ffffff',.14))}},
 f_starorbit(K){const N=7,ring=(cls,vis)=>[...Array(N)].map((_,i)=>{const a=i/N*Math.PI*2,x=n(-Math.cos(a)*84),y=n(Math.sin(a)*19);return`<g transform="translate(${x} 0)" class="f-x${cls} f-p${i}"><g transform="translate(0 ${y})" class="f-yy f-p${i}"${(y>=0)===vis?'':' opacity="0"'}>${E(0,0,17,17,K.glow(i%2?'#ffd1f0':'#ffe88a',.8))+star(0,0,i%3?7:8.6,['#ffe27a','#ffc4e2','#cfe4ff'][i%3])}</g></g>`}).join('');
  const W=s=>T('translate(100 178) rotate(-7)',s),R='M84 0A84 19 0 0 ';
  return{behind:E(100,150,100,112,K.glow('#9a86ff',.32))+W(S('M-84 0A84 19 0 0 1 84 0','#e2dcff',1.6,o(.55))+ring('b',false)),front:W(S('M-84 0A84 19 0 0 0 84 0','#fff',1.8,o(.7))+ring('f',true))+A('f-t',spark(22,70,5,'#fff')+spark(180,96,4,'#fff'))+A('f-t f-d2',spark(178,38,5,'#fff6cf')+spark(14,128,4,'#fff6cf'))}},
 f_emberdrift(K){const e=(x,y,r,i,c)=>A('f-u2'+(i?' f-d'+i:''),E(x,y,n(r*3.6),n(r*3.6),K.glow('#ff9a45',.85))+E(x,y,n(r*1.35),n(r*1.35),c)+E(x-1,y-1,1.4,1.4,'#fffbe0'));return{behind:A('f-g',E(100,232,94,42,K.glow('#ff8a45',.65)))+E(100,150,96,108,K.glow('#ffb45a',.22))+[[26,150,3,1],[176,130,3.6,3],[40,84,2.4,4],[164,64,2.6,0],[100,22,2.4,2]].map(([x,y,r,i])=>e(x,y,r,i,'#ffc45a')).join(''),front:[[18,206,3.4,0],[182,204,3.2,2],[32,236,2.8,3],[168,240,3,1],[74,248,2.4,4],[128,250,2.6,0]].map(([x,y,r,i])=>e(x,y,r,i,'#ffe08a')).join('')+A('f-t',spark(24,178,4.4,'#fff0b0')+spark(180,168,4.4,'#fff0b0'))}},
 f_tidering(K){const b='#46b8ee',W=s=>T('translate(100 214) rotate(4)',s);return{behind:A('f-g',E(100,226,100,38,K.glow('#7fe0ff',.6)))+W(S('M-88 0A88 21 0 0 1 88 0',dk(b,.25),13)+S('M-88 -1A88 21 0 0 1 88 -1',b,9)+S('M-70 -13A88 21 0 0 1 40 -20','#d8f8ff',2.4,o(.8))),
  front:W(`<g opacity=".9">${S('M-88 0A88 21 0 0 0 88 0','#2a86cf',15)+S('M-88 -1.5A88 21 0 0 0 88 -1.5',b,11)+S('M-88 -4A88 21 0 0 0 88 -4','#a6ecff',4)}</g>`+A('f-w2',S('M-60 14Q-52 8 -44 16T-26 18T-8 20M20 20Q28 13 36 17T54 14','#fff',2.6,o(.9)))+P(PUFF,K.V('#f6fdff',.12),'transform="translate(-84 -6) scale(.62)"')+P(PUFF,K.V('#f6fdff',.12),'transform="translate(85 -6) scale(.62)"'))
   +[[20,196,1.1,0],[182,206,1,2],[52,224,.8,3],[146,228,.9,1],[100,230,.7,4]].map(([x,y,s,i])=>A('f-hop'+(i?' f-d'+i:''),drop(x,y,s,K.B('#7fd4ff')))).join('')
   +A('f-v',T('translate(172 176) rotate(-24)',P('M8 0C14 -6 18 -5 18 0C18 5 14 6 8 0Z',K.V('#ff9a5c'))+P('M-12 0C-9 -9 4 -9 10 0C4 9 -9 9 -12 0Z',K.V('#ffb35a'))+S('M-2 -5Q1 0 -2 5','#fff3dc',2.2)+dot(-7,-1.5,1.8)))}}
},

view:{f_moltenhelm:[23,-18,154],f_frosthelm:[14,-30,172],f_moltenplate:[12,96,176],f_frostplate:[8,86,184],f_firesword:[-66,-114,142],f_boltspear:[-60,-122,120],f_lavaorb:[-37,-84,100],f_frostorb:[-39,-86,104],f_hoverblade:[-10,18,232],f_flamering:[-10,112,220],f_voltmotes:[0,40,214],f_frostfall:[0,40,216],f_dawnhelm:[26,-4,148],f_moonband:[42,-2,116],f_stormhelm:[30,-6,144],f_levihelm:[4,-20,192],f_behehelm:[28,-4,144],
 f_dawnplate:[36,112,128],f_moonrobe:[28,116,144],f_stormmail:[44,119,112],f_leviscale:[24,111,152],f_beheplate:[33,114,134],
 f_nightcloak:[2,90,196],f_dawncloak:[8,103,184],f_stormmantle:[27,109,146],f_levifins:[54,184,92],
 f_woodsword:[-56,-86,114],f_lanternstaff:[-66,-106,108],f_starblade:[-60,-104,132],f_emberhammer:[-60,-98,120],f_rainbowbow:[-84,-82,164],f_stormspear:[-52,-114,104],
 f_stillshield:[-40,-40,80],f_starjar:[-32,-52,72],f_leviathan:[-35,-73,78],f_behemoth:[-34,-60,72],f_cloudlet:[-33,-46,66],
 f_lotusbelt:[60,155,80],f_orionbelt:[60,156,80],f_moonballoon:[92,24,132],f_levitail:[-10,140,116],f_cedartail:[-16,118,120],
 f_starorbit:[0,64,200],f_emberdrift:[-10,40,220],f_tidering:[-6,98,212]},

css:`.av .f-fa,.av .f-fb{transform-box:fill-box;transform-origin:50% 100%;animation:f-fa 1.5s ease-in-out infinite}.av .f-fb{animation:f-fb 1.2s ease-in-out infinite}
.av .f-i2{animation:f-i2 3.6s ease-in-out infinite}.av .f-z{animation:f-z 3.4s ease-in-out infinite both}.av .f-sn{animation:f-sn 6s ease-in-out infinite both}
.av .f-g,.av .f-r,.av .f-u,.av .f-ar{transform-box:fill-box;transform-origin:50% 50%}
.av .f-g{animation:f-g 4.2s ease-in-out infinite}.av .f-i{animation:f-i 3.4s ease-in-out infinite}.av .f-t{animation:f-t 2.8s ease-in-out infinite}
.av .f-h{animation:f-h 4.4s ease-in-out infinite}.av .f-w{animation:f-w 4.6s ease-in-out infinite}.av .f-w2{animation:f-w2 5.2s ease-in-out infinite}
.av .f-y{animation:f-y 3.6s ease-in-out infinite}.av .f-v{animation:f-v 4s ease-in-out infinite}
.av .f-r{animation:f-r 5.6s cubic-bezier(.2,.5,.5,1) infinite both}.av .f-r2{animation:f-r2 2.4s ease-in infinite both}
.av .f-u{animation:f-u 3s ease-out infinite both}.av .f-u2{animation:f-u2 5.4s ease-in-out infinite both}.av .f-hop{animation:f-hop 2.6s ease-in-out infinite}
.av .f-o{animation:f-o 6s linear infinite}.av .f-sh{animation:f-sh 5.8s ease-in infinite both}
.av .f-fl{animation:f-fl 3.2s ease-in-out infinite both}.av .f-fl2{animation:f-fl2 3.2s ease-in-out infinite both}.av .f-ar{animation:f-ar 5.4s ease-in-out infinite both}
.av .f-xb,.av .f-xf{animation:f-xb 6s infinite}.av .f-xf{animation-name:f-xf}.av .f-yy{opacity:1;animation:f-yy 6s infinite}
.av .f-d1{animation-delay:-.7s}.av .f-d2{animation-delay:-1.4s}.av .f-d3{animation-delay:-2s}.av .f-d4{animation-delay:-2.7s}
.av .f-r.f-d1{animation-delay:-1.4s}.av .f-r.f-d2{animation-delay:-2.8s}.av .f-r.f-d3{animation-delay:-4.2s}
${[1,2,3,4,5,6].map(i=>`.av .f-p${i}{animation-delay:-${(i*6/7).toFixed(2)}s}`).join('')}
@keyframes f-g{0%,100%{opacity:.6;transform:scale(.94)}50%{opacity:1;transform:scale(1.05)}}
@keyframes f-i{0%,100%{opacity:1}50%{opacity:.8}}
@keyframes f-i2{0%,100%{opacity:1}50%{opacity:.15}}
@keyframes f-fa{0%,100%{transform:skewX(-2deg) scaleY(1)}30%{transform:skewX(2.5deg) scaleY(1.06)}65%{transform:skewX(-1deg) scaleY(.96)}}
@keyframes f-fb{0%,100%{transform:skewX(3deg) scaleY(1.03)}45%{transform:skewX(-3deg) scaleY(.94)}}
@keyframes f-z{0%,40%,100%{opacity:0}60%,75%{opacity:1}}
@keyframes f-sn{0%{opacity:0;transform:translate(0,-16px)}20%,75%{opacity:1}50%{transform:translate(6px,8px)}100%{opacity:0;transform:translate(-2px,32px)}}
@keyframes f-t{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes f-h{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}
@keyframes f-w{0%,100%{transform:rotate(-1.6deg) scale(1)}50%{transform:rotate(1.8deg) scale(1.02)}}
@keyframes f-w2{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}
@keyframes f-y{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes f-v{0%,100%{transform:translateY(1.5px)}50%{transform:translateY(-4px)}}
@keyframes f-r{0%{opacity:0;transform:scale(.08)}15%{opacity:.9}100%{opacity:0;transform:scale(1.15)}}
@keyframes f-r2{0%{opacity:0;transform:translateY(-5px)}25%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translateY(14px)}}
@keyframes f-u{0%{opacity:0;transform:translateY(6px) scale(.4)}35%{opacity:1}100%{opacity:0;transform:translateY(-14px) scale(.7)}}
@keyframes f-u2{0%{opacity:0;transform:translate(0,14px)}20%{opacity:1}55%{transform:translate(6px,-14px)}80%{opacity:.8}100%{opacity:0;transform:translate(-3px,-42px)}}
@keyframes f-hop{0%,100%{transform:translateY(3px)}50%{transform:translateY(-9px)}}
@keyframes f-o{to{transform:rotate(60deg)}}
@keyframes f-sh{0%,60%{opacity:0;transform:translate(-14px,-30px)}68%{opacity:1}86%,100%{opacity:0;transform:translate(10px,24px)}}
@keyframes f-fl{0%{opacity:0;transform:translate(8px,-10px)}40%{opacity:1}80%,100%{opacity:0;transform:translate(-9px,44px)}}
@keyframes f-fl2{0%{opacity:0;transform:translate(8px,10px)}40%{opacity:1}80%,100%{opacity:0;transform:translate(-9px,-44px)}}
@keyframes f-ar{0%,30%{opacity:0;transform:scale(.3)}50%,76%{opacity:1;transform:scale(1)}94%,100%{opacity:0;transform:translateX(-26px)}}
@keyframes f-xb{0%{opacity:0;transform:translateX(-84px);animation-timing-function:cubic-bezier(.37,0,.63,1)}49.9%{opacity:0}50%{opacity:1;transform:translateX(84px);animation-timing-function:cubic-bezier(.37,0,.63,1)}99.9%{opacity:1}100%{opacity:0;transform:translateX(-84px)}}
@keyframes f-xf{0%{opacity:1;transform:translateX(-84px);animation-timing-function:cubic-bezier(.37,0,.63,1)}49.9%{opacity:1}50%{opacity:0;transform:translateX(84px);animation-timing-function:cubic-bezier(.37,0,.63,1)}99.9%{opacity:0}100%{opacity:1;transform:translateX(-84px)}}
@keyframes f-yy{0%,50%,100%{transform:translateY(0);animation-timing-function:cubic-bezier(.33,0,.67,1)}25%{transform:translateY(19px)}75%{transform:translateY(-19px)}}`
}}
