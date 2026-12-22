// Loot pack: THE ANCIENT WORLD. Real things and people from the Bible: bronze, dyed wool, embroidery, tassels.
export default function(t){
const{lt,dk,mix,n,P,E,S,T,tube,o,twin,bumps,spark,flame,TUNIC,ROBE,FOOT,CB,collar,dot,eyesOf,SKIN}=t;
const GO='#f4b942',BZ='#d98d48',TE='#1f8f98',PU='#7a3fb0',LA='#2f5fc0',CR='#d8433f';
const g=(c,s,x='')=>c?`<g class="an-${c}"${x&&' '+x}>${s}</g>`:s,H=o(0);
// draw something once per character, then reuse it. svg must be built before raw() is called
const sym=(K,key,svg,x,y,tf)=>{const u=K.raw('an'+key,id=>`<g id="${id}">${svg}</g>`).slice(5,-1);return`<use href="#${u}"${x?` x="${n(x)}"`:''}${y?` y="${n(y)}"`:''}${tf?` transform="${tf}"`:''}/>`};
// polished bronze: hot highlight, deep turn, warm bounce at the edge
const mt=K=>K.raw('anbz',id=>`<radialGradient id="${id}" cx=".34" cy=".2" r=".95"><stop stop-color="#fff0c4"/><stop offset=".16" stop-color="#f8c57e"/><stop offset=".42" stop-color="#d98a44"/><stop offset=".7" stop-color="#8f4a30"/><stop offset=".88" stop-color="#c47a48"/><stop offset="1" stop-color="#f6c890"/></radialGradient>`);
// soft light and shade to lay over a pattern
const lay=(K,d,a=.4,b=.42)=>P(d,K.raw('an'+a+b,id=>`<radialGradient id="${id}" cx=".36" cy=".24" r=".92"><stop stop-color="#fff" stop-opacity="${a}"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#2b1140" stop-opacity="${b}"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></radialGradient>`));
// a slow band of light crossing metal, kept inside shape d
const glint=(K,d,x,y,h=70)=>`<g clip-path="${K.clip(d)}">${T(`translate(${x} ${y})`,g('g',P(`M0 0h9l-16 ${h}h-9ZM13 0h3l-16 ${h}h-3Z`,'#fffdf0'),H))}</g>`;
// a tassel hanging from x,y. k: '' '2' '3' swing out of step, '-' hangs still
const tas=(K,x,y,l,c,k='',b=GO)=>g(k==='-'?'':'s'+k,S(`M${x} ${y}v${l}`,dk(b,.2),2)+sym(K,'ta'+c+b,P('M-2.6 1h5.2l2.2 10q-4.8 3 -9.6 0Z',K.G(lt(c,.25),dk(c,.25)))+S('M-1.4 5l-.7 6M1.4 5l.7 6',dk(c,.45),1,o(.5))+E(0,0,3,3,K.B(b)),x,y+l));
// an eight-petalled rosette, the favourite flower of Persia and Babylon
const ros=(K,x,y,r,c='#fff',m=GO)=>sym(K,'ro'+r+c+m,S([0,45,90,135].map(a=>{const u=a*Math.PI/180,p=n(Math.cos(u)*r*.68),q=n(Math.sin(u)*r*.68);return`M${p} ${q}L${-p} ${-q}`}).join(''),c,n(r*.5))+E(0,0,n(r*.36),n(r*.36),m),x,y);
const side='M80 132C58 140 42 184 35 224C40 231 48 234 56 236C58 200 66 160 84 140ZM120 132C142 140 158 184 165 224C160 231 152 234 144 236C142 200 134 160 116 140Z';
const cape=(K,a,b,c)=>P(CB,K.G(dk(c,.35),dk(c,.05)))+P(side,K.G(a,b));
const spiral=(K,x,y,r,c,w)=>E(x,y,n(r*.62),r,K.V(c))+S(`M${n(x+r*.3)} ${y}a${n(r*.3)} ${n(r*.55)} 0 1 1 ${n(-r*.3)} ${n(-r*.55)}M${x} ${y}h.1`,w,1.8,o(.8));
// small lights that drift up (r) or down (f), out of step
const motes=(a,k,c)=>a.map(([x,y,r],i)=>g(k+['',2,3][i%3],r>3?spark(x,y,r,c[i%c.length]):E(x,y,r,r,c[i%c.length]),H)).join('');

const items=[
['a_helm','Tower-guard helmet','head','rare','Hammered to a point so stones and arrows slide right off.','2CH.26.14','uzziah'],
['a_scale','Bronze scale coat','body','rare','King Uzziah had armor for every soldier. Imagine the jingling at roll call.','2CH.26.14','uzziah'],
['a_shield','Round bronze shield','off','rare','Dinner is on the table when somebody shouts: oil the shields!','ISA.21.5','uzziah'],
['a_spear','Watchman spear','hand','common','Bronze tip, blue wool, very good for looking important on a wall.','2CH.26.14','uzziah'],
['a_greaves','Bronze greaves','feet','common','The most famous bronze legs belonged to a giant who forgot about slings.','1SA.17.6','uzziah'],
['a_diadem','Crown of Susa','head','epic','It landed on an orphan girl who was keeping a secret.','EST.2.17','susa'],
['a_court','Inner court robe','body','epic','She dressed, took a breath, and walked in uninvited.','EST.5.1','susa'],
['a_mordecai','Cloak of a cheering city','cloak','legendary','He wore sackcloth at the gate, then walked out in purple and the whole city shouted.','EST.8.15','susa'],
['a_sceptre','Golden sceptre','hand','legendary','If the king holds it out, you may breathe again.','EST.5.2','susa'],
['a_susashoes','Palace floor slippers','feet','common','Made for floors of marble and mother-of-pearl. No running.','EST.1.6','susa'],
['a_nemes','Nile headcloth','head','common','Joseph looked so Egyptian that his own brothers never guessed.','GEN.42.8','nile'],
['a_linen','Fine linen of Egypt','body','rare','He woke up in prison and went to bed in this.','GEN.41.42','nile'],
['a_turban','Furnace-proof turban','head','epic','Went into the fire and came out without even smelling of it.','DAN.3.27'],
['a_coins','Nine-coin headband','head','rare','There should be ten. Somebody is about to sweep the whole house.','LUK.15.8'],
['a_apron',"Noah's workshop apron",'body','common','Pockets for pegs, patches of pitch, sawdust included.','GEN.6.14'],
['a_hannah','Robe that grows with you','body','common','A mother sewed her boy a new little one every single year.','1SA.2.19'],
['a_snow','Snow-day scarlet','cloak','rare','When it snows, her whole household is ready.','PRO.31.21'],
['a_shinar','Cloak from Shinar','cloak','epic','So beautiful that a man buried one under his tent. It did not go well.','JOS.7.21'],
['a_timbrel',"Miriam's tambourine",'hand','rare','First thing she reached for on the far side of the sea.','EXO.15.20'],
['a_trowel','Wall-builder trowel','hand','common','One hand for the wall, one hand ready for trouble.','NEH.4.17'],
['a_jar','Jar with a surprise','off','epic','Three hundred of these, one signal, one very confused army.','JDG.7.16'],
['a_purple',"Lydia's purple cloth",'off','common','She sold the good stuff, and she was a very good listener.','ACT.16.14'],
['a_gibeon','Suspiciously old sandals','feet','common','Worn out on purpose. They fooled Joshua completely.','JOS.9.5'],
['a_peacock',"Solomon's peacock",'companion','epic','Came in on a ship full of gold and is sure it was the main cargo.','1KI.10.22'],
['a_camel','Thirsty young camel','companion','common','Rebekah offered to water a whole line of these. With one jar.','GEN.24.19'],
['a_fish','Great fish, small size','companion','rare','Three days, three nights, one very sorry passenger.','JON.1.17'],
['a_gates','Gates of Gaza','back','legendary','Doors, posts, bar and all. Samson carried them off at midnight.','JDG.16.3'],
['a_quiver',"Jonathan's bow and arrows",'back','common','Three arrows that were really a secret message to a friend.','1SA.20.20'],
['a_spice','Sheba caravan pack','back','rare','Nobody ever brought that much spice again.','1KI.10.10'],
['a_belt',"Elijah's leather belt",'waist','common','A king knew exactly who it was from the hair and the belt.','2KI.1.8'],
['a_sash',"Merchant's woven sash",'waist','rare','She makes them, sells them, and is still up before the sun.','PRO.31.24'],
['a_ink',"Scribe's writing kit",'waist','common','Six men came with weapons. The one in linen brought pens.','EZK.9.2'],
['a_wheels','Wheel within a wheel','aura','ultra','Ezekiel saw them gleam like beryl and nearly ran out of words.','EZK.1.16'],
['a_deep',"Jonah's deep water",'aura','legendary','Seaweed round his head, and he still stopped to pray.','JON.2.5'],
['a_palm','Palm of Deborah','aura','epic','Court is in session. Best shade in the hill country.','JDG.4.5']
].map(([id,name,slot,tier,line,ref,set])=>({id,name,slot,tier,line,ref,...(set?{set}:{})}));

const head={
a_helm(K){const f=mt(K),d='M52 86C46 62 60 46 78 33C90 24 95 14 100 4C105 14 110 24 122 33C140 46 154 62 148 86C134 74 66 74 52 86Z',
 flap='M51 82C48 96 50 116 58 129C66 131 71 124 70 114C68 104 68 96 70 88Z';
 return{cover:'hat',noEars:1,back:P('M56 70C40 96 42 128 50 146C70 154 130 154 150 146C158 128 160 96 144 70Z',K.G('#8a4c34','#4e2a3c'))+S('M48 118Q100 134 152 118M47 130Q100 146 153 130M50 141Q100 156 150 141','#e0a060',5,'stroke-dasharray=".1 7"')
 +g('w',P('M99 8C108 -12 134 -10 143 8C152 24 150 46 164 58C148 62 138 50 134 36C130 22 118 12 99 8Z',K.G('#4cc3c4','#125a78',1,1,TE))+S('M108 4C126 0 136 12 140 28M116 1C136 -2 142 18 148 38','#b8f2ea',2,o(.55))),
 front:twin(K,P(flap,f)+S('M55 92C54 108 57 120 61 124',lt(BZ,.6),2.2,o(.7))+E(62,98,2.4,2.4,K.B(GO))+E(63,114,2.4,2.4,K.B(GO)))+P(d,f)
 +S('M62 54Q100 40 138 54M79 34Q100 27 121 34',dk(BZ,.42),2.2,o(.5))+S('M100 12V70',lt(BZ,.45),3,o(.7))+S('M61 66Q68 49 84 38','#fff6dc',5,o(.75))
 +tube('M52 85C68 73 132 73 148 85',GO,8)+[[66,77.5],[83,74.5],[100,74],[117,74.5],[134,77.5]].map(([x,y])=>E(x,y,2.2,2.2,TE)).join('')+glint(K,d,48,2,90)+tube('M96 9h8',GO,6)+E(100,3,4.5,4.5,K.B(GO))}},
a_diadem(K){const f=K.V(GO,.4),d='M57 73C53 58 51 44 50 31L61 28L63 36L70 33.5L69 24L80 21.5L82 30L90 28.5V19H110V28.5L118 30L120 21.5L131 24L130 33.5L137 36L139 28L150 31C149 44 147 58 143 73C130 64 70 64 57 73Z';
 const drop=(x,y,k)=>g('s'+k,S(`M${x} ${y}v17`,GO,1.8)+E(x,y+6,2.4,2.4,K.B('#4aa3e0'))+E(x,y+12,2,2,K.B(GO))+P(`M${x} ${y+14}q5 7 0 10q-5 -3 0 -10Z`,K.B(CR)));
 return{cover:'none',back:E(100,44,72,46,K.glow('#ffd97a',.5))+g('w',P('M58 60C38 90 34 124 38 156Q48 164 58 160Q100 168 142 160Q152 164 162 156C166 124 162 90 142 60Z',K.G('#c9a4ec','#6b3aa6'),o(.9))+S('M39 154Q48 162 58 158Q100 166 142 158Q152 162 161 154',GO,2.6)+S('M49 104Q43 130 46 152M151 104Q157 130 154 152','#f1ddff',2.2,o(.4))),
 front:P(d,f)+P('M56 63C70 53 130 53 144 63L143 73C130 64 70 64 57 73Z',K.G('#4d86e0','#23408f'))+S('M56 62C70 52 130 52 144 62M57 73C70 64 130 64 143 73',lt(GO,.35),2.8)
 +[[68,61.5],[84,58.5],[116,58.5],[132,61.5]].map(([x,y])=>ros(K,x,y,4.4)).join('')+E(100,57,6,6,K.V(GO))+E(100,57,3.8,3.8,K.B(CR))+E(99,55.8,1.2,1.2,'#fff',o(.9))
 +S('M58 49Q57 42 56 36M94 47V25','#fff9dd',2.8,o(.8))+[[73,45],[127,45],[100,38]].map(([x,y])=>P(`M${x} ${y-7}q5 6 0 12q-5 -6 0 -12Z`,K.B('#3fb5b0'))).join('')+glint(K,d,60,16,60)+drop(54,70,'')+drop(146,70,2)}},
a_nemes(K){const c='#f6c04a',b='#2b62b8',lap='M44 96C40 120 38 142 44 160C52 166 66 166 74 160C72 146 60 128 58 104Z',cap='M100 36C142 36 156 64 158 96C158 104 150 106 142 104C140 84 124 73 100 73C76 73 60 84 58 104C50 106 42 104 42 96C44 64 58 36 100 36Z',st=d=>S(d,b,5);
 return{cover:'wrap',noEars:1,back:P('M56 70C36 100 34 140 40 158H160C166 140 164 100 144 70Z',K.G('#8a5a34','#4a2c44')),
 front:P(cap,K.V(c,.3))+`<g clip-path="${K.clip(cap)}">${st('M42 84C54 40 80 34 100 34S146 40 158 84M52 96C62 58 82 54 100 54S138 58 148 96')}</g>`+lay(K,cap,.35,.25)
 +twin(K,P(lap,K.V(c,.3))+`<g clip-path="${K.clip(lap)}">${st('M38 114L68 112M36 126L76 124M36 138L80 136M36 150L80 148M36 162L80 160')}</g>`+S('M47 104Q43 130 48 154','#fff3c4',2.4,o(.6)))
 +tube('M57 103C59 83 76 71 100 71C124 71 141 83 143 103',GO,7)+S('M62 90l4 2M74 78.5l3 4M88 73l1 4M112 73l-1 4M126 78.5l-3 4M138 90l-4 2',TE,2.6)
 +P('M94 74C92 62 95 54 100 46C105 54 108 62 106 74Z',K.V(GO,.4))+P('M100 52q4 7 0 14q-4 -7 0 -14Z',K.B('#3fb5b0'))+E(100,70,2.6,2.6,K.B(CR))+S('M60 62Q70 46 88 42','#fff6d0',4.5,o(.6))}},
a_turban(K){const c='#f08a3c',f=K.V(c,.34),r='#b8385a';
 return{cover:'hat',back:E(100,42,66,54,K.glow('#ff9a4a',.55))+g('w',P('M136 70C156 84 164 112 158 140C152 146 144 146 140 142C146 120 142 96 128 82Z',K.G(c,dk(r,.1)))+S('M140 136Q149 142 158 134',GO,3)),
 front:P('M52 80C40 56 52 32 76 25C90 14 116 14 128 26C150 34 160 58 148 80C130 66 70 66 52 80Z',f)
 +P('M53 60C66 34 108 26 142 40C152 50 154 62 151 72C130 46 86 44 53 60Z',K.G('#ffb765',c))+P('M50 78C58 58 92 44 126 22C138 28 146 36 149 46C116 52 78 62 54 82Z',K.G(mix(r,'#ff9a70',.35),r,1,0))
 +S('M52 76C64 58 96 44 126 24M56 80C80 62 116 53 148 47',GO,2.2)+S('M66 40Q78 28 94 24','#ffe9c8',4.5,o(.65))+S('M70 70Q100 60 130 68M132 54Q144 58 149 66',dk(c,.4),2.2,o(.4))
 +tube('M52 80C68 68 132 68 148 80','#ffc87c',8.5)+S('M58 76l4 5M72 71l3 6M87 69.5l2 6M111 69.5l2 6M125 71l3 6M139 75l3 5',r,2.4,o(.8))
 +g('w2',P('M101 30C86 18 84 0 96 -14C98 -10 100 -10 104 -14C116 0 116 18 101 30Z',K.G('#fff3d8','#e8a86a'))+S('M101 24V-6M101 14l-7 -7M101 14l7 -7M101 4l-6 -6M101 4l6 -6','#c9784a',1.6,o(.6)))+E(101,31,8,8,K.V(GO))+E(101,31,5,5,K.B('#e33d4a'))+E(99.4,29.4,1.5,1.5,'#fff',o(.9))+motes([[52,34,2.6],[74,10,2],[146,24,2.8],[130,6,2.2],[42,60,2]],'r',['#ffd45e','#ff9a4a'])}},
a_coins(K){const c='#2f8f8a',xs=[[55,80],[62,70],[71,63],[82,59],[94,57],[106,57],[118,59],[129,63],[145,80]];
 const coin=([x,y],i)=>g('s'+['',2,3][i%3],S(`M${x} ${y}v5`,'#cfd6e6',1.8)+E(x,y+10,5.6,5.6,K.V('#ccd4e4',.38))+E(x,y+10,3.6,3.6,'none',`stroke="#fff" stroke-width="1.1" ${o(.8)}`)+E(x-1.6,y+8.2,1.3,1.3,'#fff'));
 return{cover:'none',back:P('M146 66C160 84 166 112 160 138L152 134L146 142C148 116 146 92 136 78Z',K.G(c,dk(c,.35))),
 front:tube('M52 82C58 56 78 48 100 48C122 48 142 56 148 82',c,11)+S('M56 72Q64 58 78 53.5M86 51Q100 48.5 114 51M122 53.5Q136 58 144 72','#ffcf6e',2.4,'stroke-dasharray=".1 5"')+E(147,70,6.5,6.5,K.V(c))+xs.map(coin).join('')+S('M137.5 69v6','#cfd6e6',1.8)}}
};
const scales=K=>{const q=(x,y)=>`<use href="#@s" x="${x}" y="${y}"/>`,f=K.G('#ffd48c','#a8582f',0,1,'#dd9048');return K.raw('ansc',id=>`<path id="${id}s" d="M-6.4 -8H6.4V2Q5 7.500 0 9.500Q-5 7.500 -6.400 2Z" fill="${f}" stroke="#5a2a2a" stroke-width="1.300"/><pattern id="${id}" width="13" height="20" patternUnits="userSpaceOnUse" x="93.500" y="3"><rect width="13" height="20" fill="#5a2a2a"/>${[[6.5,23],[0,13],[13,13],[6.5,3],[0,-7],[13,-7]].map(([x,y])=>q(x,y)+S(`M${x-3} ${y}v2.500`,'#fff2cc',1.8)).join('')}</pattern>`.replaceAll('@',id).replace(/(\.\d)00/g,'$1'))};
const body={
a_scale(K){let f='';for(let i=0;i<11;i++){const x=64+i*7.2,y=207-Math.abs(i-5)*.9;f+=P(`M${n(x-3)} ${n(y)}h6l1 9q-4 3 -8 0Z`,i%2?K.G(lt(TE,.2),dk(TE,.25)):K.G('#ffd98a','#d08a3a'))}
 return{sleeve:TE,cuff:GO,pauldron:BZ,main:f+P(TUNIC,scales(K))+lay(K,TUNIC,.35,.5)+S('M61 203Q100 217 139 203',GO,5)+S('M62 203Q100 217 138 203',CR,1.8,'stroke-dasharray=".1 5"')
 +P('M86 130C88 150 94 156 100 156S112 150 114 130Z',TE)+S('M86 131C88 151 94 157 100 157S112 151 114 131',GO,3.2)+glint(K,TUNIC,62,132,86)
 +tube('M66 178Q100 188 134 178','#7a3b34',10)+S('M70 178.5Q100 187.5 130 178.5','#f0c078',1.6,'stroke-dasharray="3 3"')+E(100,183,8.5,8.5,K.V(GO,.42))+ros(K,100,183,6,'#fff3cc',CR)}},
a_court(K){const c='#2b7fc4',cl=K.clip(ROBE);let r='';[[73,198],[82,210],[69,214],[78,224],[127,198],[118,210],[131,214],[122,224]].forEach(([x,y])=>r+=ros(K,x,y,4));
 return{sleeve:c,cuff:GO,long:1,bands:['#ffffff',GO,'#ffffff'],main:P(ROBE,K.V(c,.36))+r+P('M90 131C89 170 88 208 87 233Q100 235 113 233C112 208 111 170 110 131Z',K.G('#ffffff','#d9cdea'))
 +S('M90 131C89 170 88 208 87 232M110 131C111 170 112 208 113 232',GO,3.4)+`<g clip-path="${cl}">${S('M54 226Q100 242 146 226','#fff',9)+S('M56 226Q100 242 144 226',PU,5,'stroke-dasharray=".1 9"')+S('M55 220Q100 236 145 220',GO,2.6)}</g>`
 +S('M88 133Q100 160 112 133',GO,3.6)+S('M90 141Q100 158 110 141','#ff7a6b',2.6,'stroke-dasharray=".1 4.4"')+glint(K,ROBE,62,132,100)
 +P('M66 171Q100 181 134 171L135 185Q100 196 65 185Z',K.V(PU))+S('M66 172Q100 182 134 172M65 185Q100 196 135 185',GO,2.6)+[74,87,113,126].map(x=>ros(K,x,183.5-Math.abs(x-100)/9,4,'#ffe9b8')).join('')+E(100,183.5,6.5,6.5,K.V(GO))+E(100,183.5,4,4,K.B('#3fc0b8'))+tas(K,95,192,9,PU,'')+tas(K,105,192,14,CR,2)+g('t',spark(73,198,5,'#fff')+spark(131,214,5,'#fff'))+g('t2',spark(118,210,4.5,'#fff')+spark(78,224,4.5,'#fff'))}},
a_linen(K){const c='#fbf4e6',cb='M84 131C82 152 90 170 100 170S118 152 116 131Z';let pl='';for(let i=-4;i<5;i++)pl+=`M${100+i*3} 190Q${n(100+i*7)} 205 ${n(100+i*9.6)} ${229-Math.abs(i)}`;
 const ring=(r,col,w,x)=>S(`M${100-r} 131C${100-r} ${n(131+r*1.5)} ${n(100-r*.45)} ${n(131+r*2.1)} 100 ${n(131+r*2.1)}S${100+r} ${n(131+r*1.5)} ${100+r} 131`,col,w,x);
 return{sleeve:c,cuff:GO,long:1,pauldron:'#2fa7a4',main:P(ROBE,K.V(c,.26))+S(pl,'#c3a59a',1.8,o(.5))+S('M58 219Q100 237 142 219',GO,4)+S('M60 212Q100 229 140 212','#2fa7a4',2.4)
 +P(cb,'#c98a3a')+ring(15.5,LA,5)+ring(12,CR,4.4)+ring(8.5,'#2fa7a4',4.4)+ring(15.5,'#ffe9b0',1.8,'stroke-dasharray=".1 4.6"')+ring(18.4,GO,3)
 +P('M66 173Q100 183 134 173L135 183Q100 194 65 183Z',K.V(GO))+S('M70 179.5Q100 188.5 130 179.5',LA,4,'stroke-dasharray="5 5" stroke-linecap="butt"')
 +g('s',P('M92 186H108L111 222Q100 227 89 222Z',K.V(GO,.3))+S('M95 189L93 221M105 189L107 221',CR,2.6)+S('M100 190V223',LA,5,'stroke-dasharray="4 4" stroke-linecap="butt"')+S('M91 224v4M96 225.5v4M104 225.5v4M109 224v4',GO,2.6))
 +E(100,170,5.5,5.5,K.V(GO))+E(100,170,3.2,3.2,K.B(CR))}},
a_apron(K){const c='#e9ddc0',l='#a8643c';return{sleeve:c,cuff:'#c9b48a',under:P('M78 190C74 206 73 216 73 224Q87 229 98 224L100 212L102 224Q113 229 127 224C127 216 126 206 122 190Z',K.G('#3f5a66','#5e7f86')),
 main:P('M84 130C73 136 70 148 68 162C66 176 63 188 62 196C68 205 84 208 100 208C116 208 132 205 138 196C137 188 134 176 132 162C130 148 127 136 116 130Z',K.V(c,.26))+S('M88 133Q100 150 112 133',dk(c,.35),2.4,o(.6))
 +tube('M87 133L89 150M113 133L111 150',dk(l,.1),5)+P('M86 147Q100 152 114 147C115 160 122 168 130 172C132 186 132 200 129 212Q100 221 71 212C68 200 68 186 70 172C78 168 85 160 86 147Z',K.V(l))
 +S('M88 151Q100 155 112 151M73 209Q100 217 127 209','#f0c48a',1.7,'stroke-dasharray="3 3.4"')+E(89,150,2.4,2.4,K.B(GO))+E(111,150,2.4,2.4,K.B(GO))
 +tube('M92 192L90 171','#e2b06a',4)+T('rotate(-6 90 171)',P('M82 166h16a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1 -2.5 2.5h-16a2.5 2.5 0 0 1 -2.5 -2.5v-4a2.5 2.5 0 0 1 2.5 -2.5Z',K.V('#c98a4a')))+tube('M105 192L106 176M111 192L113 178','#f0cf94',4)
 +P('M80 184Q100 189 120 184L119 204Q100 209 81 204Z',K.V(lt(l,.16)))+S('M80 184Q100 189 120 184',lt(l,.55),2.4)+S('M100 188V206',dk(l,.4),1.8,o(.6))+S('M84 189L85 202M116 189L115 202','#f0c48a',1.4,'stroke-dasharray="2.5 3"')
 +P('M122 193q5 -3 6 2q2 5 -3 6q-5 0 -3 -8Z','#3a2632',o(.75))+S('M77 194q-5 2 -4 6q3 3 5 0q0 -3 -3 -2','#f6d59a',2.4)}},
a_hannah(K){const cl=K.clip(ROBE),b=[['#fbe6bd',160],['#3f6fb5',174],['#f2b544',188],['#4f9f78',202],['#b0508e',216]];
 const w=(y,c,k,x='')=>S(`M52 ${y}Q100 ${y+11} 148 ${y}`,c,k,x);
 return{sleeve:'#f0705e',cuff:'#fbe6bd',long:1,bands:['#fbe6bd','#3f6fb5','#fbe6bd'],main:P(ROBE,'#f0705e')+`<g clip-path="${cl}">${b.map(([c,y])=>P(`M40 ${y}Q100 ${y+14} 160 ${y}V240H40Z`,c)).join('')
 +w(168,CR,4.5,'stroke-dasharray=".1 8"')+S('M54 184l6 5 6 -4 6 6 6 -4 6 6 6 -5 6 6 6 -5 6 5 6 -6 6 4 6 -6 6 4 6 -6 6 3','#cfe4ff',2.4)+w(196,'#fff3d0',5,'stroke-dasharray="1.5 6" stroke-linecap="butt"')+w(210,'#dff2c4',5,'stroke-dasharray=".1 9"')+w(224,'#ffd0e2',3,'stroke-dasharray="6 5"')
 +b.map(([,y])=>S(`M40 ${y}Q100 ${y+14} 160 ${y}`,'#fffaf0',1.5,'stroke-dasharray="3 3.5"')).join('')}</g>`+lay(K,ROBE,.4,.36)
 +S('M87 133Q100 158 113 133','#fbe6bd',4)+T('rotate(-6 117 204)',P('M108 195h16v14a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4Z',K.V('#fbe6bd',.2))+S('M108 195h16v14a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4Z','#b0508e',1.5,'stroke-dasharray="2.5 2.5"')+P('M116 210C109 205 111 200 114 200Q116 200 116 202Q116 200 118 200C121 200 123 205 116 210Z',CR))+tas(K,97,147,8,'#3f6fb5','-','#fbe6bd')+tas(K,103,147,11,GO,'-','#fbe6bd')}}
};
const cloak={
a_mordecai(K){return{back:E(100,180,84,80,K.glow('#ffd56a',.7))+cape(K,'#a566dc','#5a2a96','#7a3a80')+S('M36 222Q44 233 56 235M164 222Q156 233 144 235',GO,6)+S('M42 210Q49 219 57 220M158 210Q151 219 143 220','#fff',4,'stroke-dasharray=".1 6"')+[[49,199],[56,176],[151,199],[144,176],[64,157],[136,157]].map(([x,y])=>ros(K,x,y,5,'#ffe3a0','#fff')).join('')+glint(K,side,22,136,100)+tas(K,38,226,3,GO,2,'#ffffff')+tas(K,162,226,3,GO,'','#ffffff')
 +motes([[20,120,3],[180,110,2.6],[12,180,5.5],[190,176,3],[30,70,2.4],[172,60,6]],'f',['#ffd45e','#7fb0ff','#fff','#d79cff']),
 front:P(collar,K.V('#fdf8f2',.16))+S('M66 157Q82 157 94 151.5M134 157Q118 157 106 151.5',GO,2.8)+[[72,147],[84,140],[116,140],[128,147]].map(([x,y])=>ros(K,x,y,4.4,'#5b8fe0',GO)).join('')
 +S('M82 148Q100 172 118 148',GO,3)+S('M82 148Q100 172 118 148','#fff0b8',2.4,'stroke-dasharray=".1 5"')+E(82,148,5.5,5.5,K.V(GO))+E(118,148,5.5,5.5,K.V(GO))+E(82,148,3,3,K.B('#4d86e0'))+E(118,148,3,3,K.B('#4d86e0'))+E(100,161,4.4,4.4,K.B(PU))+motes([[34,140,2.6],[168,146,5],[60,96,2.2]],'f',['#ff9ab0','#fff3b0'])}},
a_snow(K){const c='#e2422f',cl=K.clip(side),fl=(x,y,r)=>S([0,60,120].map(a=>{const u=a*Math.PI/180,p=n(Math.cos(u)*r),q=n(Math.sin(u)*r);return`M${n(x+p)} ${n(y+q)}L${n(x-p)} ${n(y-q)}`}).join(''),'#fff',1.8);
 return{back:P(CB,K.G('#7a1c38','#c9364a'))+P(side,K.G('#ff6a4a','#b3203c'))+`<g clip-path="${cl}">${S('M30 196l7 7 7 -7 7 7 7 -7 7 7M170 196l-7 7 -7 -7 -7 7 -7 -7 -7 7','#fff4e4',3)+S('M28 186L70 190M28 208L70 213M172 186L130 190M172 208L130 213','#ffc061',2.6)}</g>`+fl(55,174,4.5)+fl(145,174,4.5)+S('M37 224Q45 233 56 235M163 224Q155 233 144 235','#fff8ee',9,'stroke-dasharray=".1 5"'),
 front:P(bumps(100,143,37,15,20,0,360,.6)+'Z',K.V('#fff8ee',.18))+P('M68 136C70 126 84 123 100 123S130 126 132 136C128 148 114 151 100 151S72 148 68 136Z',K.V(c,.3))+S('M74 142Q100 154 126 142','#fff4e4',2.4,'stroke-dasharray="3 4"')
 +g('s',S('M97 151Q90 160 92 167',lt(c,.2),3.4)+P(bumps(92,171,6,6,8,0,360,.6)+'Z',K.V('#fff8ee',.2)))+g('s2',S('M103 151Q110 162 108 173',lt(c,.2),3.4)+P(bumps(108,177,6,6,8,0,360,.6)+'Z',K.V('#fff8ee',.2)))+E(100,151,4.5,4.5,K.B('#a8643c'))}},
a_shinar(K){const c='#2357b0',cl=K.clip(side);return{back:E(100,184,80,74,K.glow('#5fb8ff',.55))+P(CB,K.G('#132a63','#22488f'))+P(side,K.G('#3f86e0','#1b3a8c'))+`<g clip-path="${cl}">${twin(K,S('M26 176L80 184',GO,3)+S('M26 194L80 202','#36c2b8',12)+S('M26 185L80 193M26 203L80 211',GO,2.8)+ros(K,49,197,5)+ros(K,63,199.5,5)+ros(K,37,195,5)+S('M26 218l5 -6 5 6 5 -6 5 6 5 -6 5 6 5 -6 5 6','#fff1cc',3)+S('M26 222L80 230',GO,3))}</g>`+[[38,225,''],[45,229,2],[52,232,3],[162,225,2],[155,229,''],[148,232,3]].map(([x,y,k])=>g('s'+k,P(`M${x-3} ${y}h6l1 11q-4 2 -8 0Z`,K.G('#ffd77a','#d98a3a')))).join('')+S('M60 168Q64 156 72 148','#bfe0ff',3,o(.5))+g('t',spark(50,166,6,'#fff')+spark(157,200,6,'#ffe9a8'))+g('t2',spark(148,166,5,'#ffe9a8')+spark(41,210,5,'#fff')),
 front:P(collar,K.V(c))+S('M67 152Q82 152 94 146M133 152Q118 152 106 146','#36c2b8',5)+S('M66 157Q82 157 94 151.5M134 157Q118 157 106 151.5M68 146Q82 146 93 141M132 146Q118 146 107 141',GO,2.4)+E(100,149,10,10,K.V(GO,.42))+ros(K,100,149,8,'#fff6dc',CR)}}
};
const hand={
a_spear:{r:-4,art:K=>{const d='M0 -122C9 -108 11 -96 4 -82H-4C-11 -96 -9 -108 0 -122Z';return tube('M0 68V-78','#9a5c3a',6.5)+S('M-3 -12h6M-3 -7h6M-3 14h6M-3 19h6',GO,2.6)+tube('M0 60V69',BZ,8)+P('M-9 -76C-14 -64 -12 -54 -8 -48L-4 -54L0 -46L4 -54L8 -48C12 -54 14 -64 9 -76Z',K.G('#4cc3c4','#125a78',0,1,TE))+S('M-5 -70Q-7 -60 -6 -56M4 -70Q6 -62 5 -57','#b8f2ea',1.6,o(.6))+P(d,mt(K))+P('M0 -122C9 -108 11 -96 4 -82H0Z','#7c3a2c',o(.28))+S('M0 -114V-86','#fff3d0',1.8,o(.8))+tube('M-6 -78H6',GO,6.5)}}
,a_sceptre:{r:-13,art:K=>{const d='M0 -90C14 -86 20 -72 14 -60C9 -52 -9 -52 -14 -60C-20 -72 -14 -86 0 -90Z';return g('h',E(0,-72,42,42,K.glow('#ffdc7a',.85)))+motes([[-24,-58,2.4],[22,-66,2.8],[-14,-92,5],[16,-98,2.2],[30,-84,5.5]],'r',['#ffe28a','#fff','#9cc8ff'])+tube('M0 36V-52',GO,7)+S('M-3 -8h6M-3 -40h6M-3 24h6',LA,3.6)+S('M-3 -34h6M-3 18h6M-3 -14h6',CR,2)+E(0,37,5,5,K.B(GO))+P('M-12 -48C-16 -56 -20 -58 -22 -66C-14 -66 -8 -62 -5 -56C-4 -62 -2 -64 0 -66C2 -64 4 -62 5 -56C8 -62 14 -66 22 -66C20 -58 16 -56 12 -48Q0 -42 -12 -48Z',K.V('#5b92ea'))+P(d,K.V(GO,.42))+S('M-8 -83Q-14 -70 -8 -57M0 -88V-54M8 -83Q14 -70 8 -57',dk(GO,.35),1.8,o(.55))+S('M-9 -78Q-12 -72 -11 -67','#fffbe0',3.4,o(.85))+P('M-5 -88L-8 -98L-2 -94L0 -101L2 -94L8 -98L5 -88Z',K.G('#ffe08a','#d98a2e'))+P('M-12 -50Q0 -44 12 -50L10 -44Q0 -39 -10 -44Z',K.V(GO))+glint(K,d,4,-94,46)+E(0,-71,4,5,K.B(CR))+tas(K,-10,-46,7,PU,'')+tas(K,10,-46,7,PU,2)}}
,a_timbrel:{r:-6,art:K=>{let j='';for(let i=0;i<8;i++){const a=(i*45+22)*Math.PI/180,x=n(27*Math.cos(a)),y=n(-31+27*Math.sin(a));j+=E(x,y,4.8,4.8,K.V(GO,.4))+E(x,y,1.5,1.5,'#9a5a2c')+E(x-1.6,y-1.8,1.1,1.1,'#fff')}
 const rb=(x,c,k,l)=>g('s'+k,P(`M${x} -8C${x-5} ${n(l*.4)} ${x+3} ${n(l*.7)} ${x-3} ${l}l6 -4 5 5C${x+10} ${n(l*.7)} ${x+2} ${n(l*.4)} ${x+5} -8Z`,K.G(lt(c,.15),dk(c,.25))));
 return rb(-22,CR,'',36)+rb(-14,'#3fb5b0',2,46)+rb(-29,PU,3,28)+E(0,-31,29,29,K.V('#c9763c'))+j+E(0,-31,22.5,22.5,dk('#c9763c',.4))+E(0,-31,21.5,21.5,K.V('#fff0d2',.16))+E(0,-31,15,15,'none','stroke="#d8553f" stroke-width="2.6" stroke-dasharray="4 4.4"')+[0,45,90,135,180,225,270,315].map(a=>P('M0 -2Q4.5 -6 0 -11Q-4.5 -6 0 -2Z',a%90?'#3fb5b0':'#e08a3a',`transform="translate(0 -31) rotate(${a})"`)).join('')+S('M-15 -41Q-10 -48 -3 -49','#fff',3,o(.8))}}
,a_trowel:{r:-10,art:K=>{const d='M0 -70C10 -58 17 -42 18 -30C18 -23 10 -20 0 -20S-18 -23 -18 -30C-17 -42 -10 -58 0 -70Z';return tube('M0 -4V-20','#8f98ac',5.5)+P(d,K.V('#b9c6d8',.4))+S('M-11 -42Q-8 -53 -2 -60','#fff',3.4,o(.9))+S('M0 -66V-42','#7f8aa6',1.6,o(.5))+P('M-20 -27C-22 -34 -15 -36 -13 -38C-9 -43 -2 -39 1 -36C6 -38 12 -35 13 -32C20 -32 22 -26 17 -24C16 -14 12 -13 11 -20C6 -18 -2 -18 -6 -21C-10 -17 -18 -20 -20 -27Z',K.V('#dcc8ae',.3))+S('M-13 -32Q-9 -37 -4 -35','#fff',2.6,o(.8))+[[-1,-29],[8,-28],[-11,-25],[14,-21]].map(([x,y])=>E(x,y,1.3,1.3,'#b58a70')).join('')+tube('M0 -8V20','#b9683a',9)+S('M-4 13h8M-4 17h8',GO,2.4)+E(0,22,5,4.4,K.B('#b9683a'))}}
};
const off={
a_shield:{front:1,art:K=>{const d='M0 -36A36 36 0 1 1 0 36A36 36 0 1 1 0 -36Z';let s='';for(let i=0;i<12;i++){const a=i*Math.PI/6;s+=E(31*Math.cos(a),31*Math.sin(a),2,2,'#ffe9b4')}
 return tas(K,-20,28,6,TE,'')+tas(K,0,33,6,CR,2)+tas(K,20,28,6,TE,3)+P(d,mt(K))+s+E(0,0,26.5,26.5,dk(TE,.4))+E(0,0,25.5,25.5,K.V(TE,.36))+[0,45,90,135,180,225,270,315].map(a=>P('M0 -8C6 -13 5 -19 0 -23C-5 -19 -6 -13 0 -8Z',K.G('#ffd98a','#d98a3c'),`transform="rotate(${a})"`)).join('')+E(0,0,10.5,10.5,K.V(BZ,.44))+E(0,0,5.5,5.5,K.B(GO))+S('M-32 -8Q-28 -24 -14 -31','#fff6dc',3.4,o(.85))+S('M33 6Q29 22 16 30','#ffd8a0',2.2,o(.6))+glint(K,d,2,-38,78)}}
,a_jar:{art:K=>{const c='#c9683f',d='M-9 -24H13C12 -18 13 -15 17 -11C30 0 30 20 20 30C11 35 -7 35 -16 30C-26 20 -26 0 -13 -11C-9 -15 -8 -18 -9 -24Z',cr='M12 -8L8 0L14 6L10 14L17 21M14 6L22 9M-14 22L-9 17L-12 11';return g('h',E(2,-16,40,42,K.glow('#ffb84a',.8)))+T('translate(2 -20)',flame(K,.8))+tube('M15 -18C32 -18 32 0 23 6',c,5.5)+P(d,K.V(c))+E(2,-25,14,4.8,K.V(lt(c,.2)))+E(2,-25,10,3,'#ffd76a')
 +S(cr,'#ffb04a',3.6)+g('t',S(cr,'#fff6c8',1.8))+S('M-20 3Q0 10 6 9','#f6d2a2',2.4)+S('M-17 -2l5 -5 5 6 5 -5 5 6','#f6d2a2',2)+S('M-19 14Q-20 6 -14 -1','#ffd8b8',3.4,o(.5))}}
,a_purple:{art:K=>{const r=(x,y,l,c)=>P(`M${x} ${y-7.5}h${l}a4.6 7.5 0 0 1 0 15h-${l}Z`,K.G(lt(c,.35),dk(c,.35),0,1,c))+spiral(K,x,y,7.5,lt(c,.25),dk(c,.4)),v='#8a35b8';
 return r(-22,24,42,'#b04a9c')+S('M-8 17.5v13M12 17.5v13','#ffd876',2.4)+r(-18,-4,40,'#5a4fd0')+S('M-6 -10.5v13M12 -10.5v13','#cfd6ff',2.2)+P('M4 4C6 20 0 34 2 52Q10 57 18 52Q24 56 30 50C28 34 32 20 28 4Z',K.V(v))+S('M10 12Q8 32 10 50M20 12Q19 32 21 50',dk(v,.4),1.8,o(.4))+S('M2 48Q10 53 18 48Q24 52 30 46',GO,2.8)+S('M4 55v4M9 56.5v4M14 55.5v4M20 54.5v4M26 53.5v4',GO,2.4)+r(-26,10,54,v)+S('M-13 3v14M22 3v14',GO,2.6)+S('M-18 5.5h34','#f0c8ff',2.4,o(.6))}}
};
const leg=(K,look,c)=>{const[sk,sh]=SKIN[look.skin]||SKIN.honey;return P('M80 208H95V232H80Z',K.G(dk(sk,.18),sk))+P(FOOT,K.V(sk,.21))+S('M73.5 241v-2M77.5 242v-2',sh,1.3,o(.6))+S('M69 243.5Q80 247.5 96 243',c,4.4)};
const feet={
a_greaves(K,look){const d='M76 206C74 214 74 224 77 233Q87 239 98 233C100 224 100 214 99 206Z';return leg(K,look,'#5e2f22')+S('M71 238Q80 233 91 243','#a8643c',3.6)+P(d,mt(K))+S('M89 211V233','#ffe6b8',2.4,o(.8))+S('M80 222Q79 228 81 232','#fff3d4',2.4,o(.8))+S('M77 232Q87 238 98 232',GO,3)+S('M80 218Q87 213 95 218',dk(BZ,.4),1.8,o(.5))}
,a_susashoes(K){const c='#2b7fc4';return P('M80 208H96V232H80Z',K.V('#fdf4e6',.2))+S('M81 222h14',GO,2.6)+P('M82 225C77 231 70 234 63 229C58 224 63 219 67 222C60 216 53 224 57 232C61 242 72 246 82 246C92 246 98 243 97 236L96 225Z',K.V(c))+S('M81 226Q89 231 96 225',GO,3.4)+S('M62 239Q78 246 96 241','#fff',2.2,'stroke-dasharray=".1 4.5"')+ros(K,80,236,4.6)+S('M67 233Q72 235 75 233','#d4ecff',2.2,o(.7))+E(66,222,3.4,3.4,K.B('#ffffff'))}
,a_gibeon(K,look){return leg(K,look,'#5e3a2a')+P('M70 239C70 231 80 228 88 231L90 243Q78 246 70 239Z',K.V('#a5744a'))+P('M74 233l9 -2 2 7 -9 2Z',K.V('#4f9f94'))+S('M74 233l9 -2 2 7 -9 2Z','#ffe9c0',1.3,'stroke-dasharray="1.8 2.2"')+S('M80 227Q88 232 96 226M89 230L95 238','#8a5a3a',3.6)+S('M81 221Q88 225 95 220','#c9a878',3)+S('M82 222l-6 -3M82 222l-6 2','#c9a878',2.2)+P('M89 239l5 -1 1 4 -5 1Z','#d9674f')+S('M71 244.5l-4 2','#c9a878',2)}
};
const fea=(K,l)=>P(`M0 0C-6 ${-l*.5} -7.5 ${4-l} 0 ${-l}C7.5 ${4-l} 6 ${-l*.5} 0 0Z`,K.G('#b5e06a','#0f6a72',0,1,'#2fa77a'))+E(0,8-l,4.6,5.6,GO)+E(0,8.5-l,3.2,4,'#27b3c4')+E(0,9-l,1.9,2.4,'#2b3a9a');
const companion={
a_peacock:{art:K=>{const c='#2b7fd4',fan=(l,a)=>a.map(x=>sym(K,'fe'+l,fea(K,l),0,0,`rotate(${x})`)).join('');
 return E(0,-28,50,46,K.glow('#5ff0d0',.6))+S('M-3 -4V-1M5 -4V-1M-7 0h6M1 0h6','#e79a3c',2.6)+T('translate(1 -13)',g('n',fan(46,[-80,-56,-32,-8,16,40,64,84]))+g('n2',fan(35,[-66,-42,-18,6,30,54,74])))+P('M-5 -26C4 -28 13 -22 13 -13C13 -5 6 -2 0 -2C-8 -2 -12 -8 -12 -14C-12 -20 -10 -25 -5 -26Z',K.V(c,.42))+P('M3 -18C10 -18 14 -12 12 -7C6 -4 0 -7 -1 -12Z',K.V('#3fc0b8'))+S('M3 -11q3 2 7 1M4 -14.5q3 2 8 1','#c8f6ea',1.4,o(.7))
 +T('translate(-3 -29)',S('M-1 -9L-5 -17M0 -9V-18M1 -9L5 -17','#1f9a8c',1.6)+[[-5,-17],[0,-19],[5,-17]].map(([x,y])=>E(x,y,2.4,2.4,K.B('#ffd45e'))).join('')+E(0,0,10.5,10,K.V(c,.38))+eyesOf(E(-5,-.5,4.2,4.8,'#fff')+E(5,-.5,4.2,4.8,'#fff')+dot(-4.6,0,2.8)+dot(4.6,0,2.8))+P('M-3 3.5Q0 1.5 3 3.5Q2 8.5 0 9Q-2 8.5 -3 3.5Z',K.V('#f5a24a'))+E(-7.5,4.8,2.2,1.5,'#ff7a9a',o(.55))+E(7.5,4.8,2.2,1.5,'#ff7a9a',o(.55))+S('M-5 -7.5Q-2 -9 2 -8.6','#cbe8ff',2,o(.7)))}}
,a_camel:{art:K=>{const c='#e0b070',f=K.V(c,.28),d='#8a5a40';return tube('M23 -28Q31 -24 28 -13',c,3.4)+E(28,-11,2.8,3.8,d)+S('M2 -16V-5M18 -16V-5',dk(c,.28),6.5)+S('M-5 -16V-4M12 -15V-4',c,7)+S('M2 -3v.1M18 -3v.1M-5 -3v.1M12 -3v.1',d,7)+P('M-10 -26C-10 -35 -2 -36 2 -38C5 -48 15 -49 18 -39C25 -36 27 -28 24 -20C20 -12 -4 -12 -8 -17C-10 -20 -10 -23 -10 -26Z',f)
 +P('M-3 -37C4 -40 5 -48 11 -48S18 -40 22 -37C24 -30 23 -24 22 -20Q9 -16 -2 -20C-4 -26 -4 -32 -3 -37Z',K.V(CR))+S('M-3 -31Q9 -27 23 -31','#36c2b8',4)+S('M-3 -31Q9 -27 23 -31',GO,2,'stroke-dasharray=".1 4.5"')+S('M-2 -21Q9 -17 22 -21',GO,2.8)+S('M3 -18v3M8 -17v3M13 -17v3M18 -18v3',GO,2.4)+P('M-4 -18C-12 -16 -18 -22 -18 -32C-18 -40 -8 -42 -6 -34C-5 -29 -4 -28 0 -27Z',f)
 +T('translate(-12 -46)',E(-10,-9,4,3.4,f,'transform="rotate(35 -10 -9)"')+E(10,-9,4,3.4,f,'transform="rotate(-35 10 -9)"')+P(bumps(0,-11,7,5,6,170,370,.62)+'Q0 -4 -7 -10Z',K.V('#b0703f'))+P('M0 -12C9 -12 12 -5 11 1C14 6 12 15 0 15S-14 6 -11 1C-12 -5 -9 -12 0 -12Z',f)+E(0,8,9.5,6.5,K.V(lt(c,.55),.16))+eyesOf(dot(-6,-1.5,3)+dot(6,-1.5,3))+S('M-9.5 -4.5Q-6 -7 -3 -5M9.5 -4.5Q6 -7 3 -5',d,1.8)+S('M-2.5 5.5v.6M2.5 5.5v.6M-4 9.5Q-2 11.5 0 9.5Q2 11.5 4 9.5',d,1.6)+E(-9,4,2.6,1.7,'#ff7a6a',o(.45))+E(9,4,2.6,1.7,'#ff7a6a',o(.45)))}}
,a_fish:{fly:1,art:K=>{const c='#3f8fd0',b='M-24 -10C-24 -24 -10 -31 4 -28C16 -26 22 -18 28 -15C24 -4 14 7 -2 7C-16 7 -24 0 -24 -10Z';return g('k',P('M24 -13C28 -22 34 -26 40 -26C39 -20 37 -17 34 -14C37 -11 40 -7 40 -1C33 -2 27 -7 24 -13Z',K.V(c)))+P(b,K.V(c,.36))+P('M-23 -5C-10 -1 8 -2 24 -12C20 0 10 7 -2 7C-14 7 -22 2 -23 -5Z',K.V('#fdf3e2',.18))+S('M-10 1Q-9 4 -7 5.5M-3 1Q-2 4 0 6','#c9b0a8',1.6,o(.7))+P('M0 -3C2 6 8 12 15 12C16 4 12 -3 6 -6Z',K.V(dk(c,.1)))+S('M-16 -20Q-9 -26 1 -25','#dff2ff',3.4,o(.75))+[[8,-20],[14,-17],[10,-15]].map(([x,y])=>E(x,y,1.3,1.3,'#c4e6ff',o(.8))).join('')+eyesOf(dot(-14,-11,3.2))+S('M-22 -4Q-17 1 -11 -3','#23406f',2)+E(-9,-6,2.8,1.8,'#ff7a8a',o(.55))
 +g('u',S('M0 -31C-1 -37 -7 -39 -9 -36M0 -31C1 -38 8 -40 10 -36M0 -31V-41','#8fdcff',2.8)+E(-11,-33,1.8,1.8,'#c8f0ff')+E(12,-33,1.8,1.8,'#c8f0ff'))}}
};
const back={
a_gates(K){const w='#b0703c',door='M20 214V52C20 40 40 30 98 26V214Z',pl=S('M40 42V212M59 34V213M79 30V213',dk(w,.45),2,o(.55));
 return{behind:E(100,112,128,128,K.glow('#8fa8ff',.75))+g('b',tube('M14 220V34',dk(w,.05),13)+tube('M186 220V34',dk(w,.05),13)+E(14,29,9,8,K.V(BZ))+E(186,29,9,8,K.V(BZ))+twin(K,P(door,K.V(w,.36))+pl+S('M22 66L98 60M22 190L98 194',dk(BZ,.42),12,'stroke-linecap="butt"')+S('M22 65L98 59M22 189L98 193',BZ,9,'stroke-linecap="butt"')+[[29,64.5],[44,63.3],[59,62.1],[74,61],[29,189.3],[44,190]].map(([x,y])=>E(x,y,2.6,2.6,'#ffe0a0')).join('')+S('M24 56Q24 46 38 41',lt(w,.6),3,o(.6)))+S('M100 26V214',dk(w,.6),3)+tube('M4 116L196 108','#8a5030',12)+S('M22 109v14M178 102v14',GO,4)+glint(K,'M20 58L98 54L180 58V72L98 66L20 72Z',40,40,60)
 +P('M172 -14A15 15 0 1 0 190 6A13 13 0 0 1 172 -14Z',K.V('#fff0b8',.14)))+g('t',spark(24,8,6,'#fff')+spark(62,4,4,'#cfe0ff')+spark(142,8,5,'#fff'))+g('t2',spark(6,-6,4,'#cfe0ff')+spark(120,-4,5,'#fff')),
 front:twin(K,tube('M78 134C70 146 70 160 72 174','#e2c08a',6)+S('M75 142l-5 -1M72 152l-5 0M71.5 162l-5 1','#8a6440',1.6,o(.7)))+motes([[10,232,3],[190,234,2.8],[26,240,2.4],[172,240,3]],'r',['#ffe6b8','#e8c89a'])}}
,a_quiver(K){const l='#a8553a';return{behind:tube('M40 82C10 96 4 150 34 212','#b9763f',7.5)+S('M40 82L34 212','#fff0cf',1.8)+tube('M16 128C13 140 13 150 15 160','#7a3b34',9)+S('M39 84l-5 3M35 209l-5 -4',GO,4)
 +T('translate(158 128) rotate(24)',[[-7,-52,CR],[0,-60,'#ffffff'],[7,-50,TE]].map(([x,y,c])=>S(`M${x} 0V${y}`,'#e2b878',2.8)+P(`M${x} ${y-2}C${x-7} ${y+2} ${x-6} ${y+14} ${x-5} ${y+17}L${x} ${y+13}L${x+5} ${y+17}C${x+6} ${y+14} ${x+7} ${y+2} ${x} ${y-2}Z`,K.V(c,.25))).join('')+P('M-13 -28H13L11 62Q0 72 -11 62Z',K.V(l))+S('M-12 0H12M-11 44H11',GO,3)+S('M-9 8l4.5 7 4.5 -7 4.5 7 4.5 -7M-9 26l4.5 7 4.5 -7 4.5 7 4.5 -7','#f6cf8c',2.2)+E(0,-28,13.5,4.6,K.V(lt(l,.35)))+S('M-8 -20V40',lt(l,.7),2.6,o(.4))),
 front:tube('M126 133C112 152 92 168 72 180','#7a3b34',6.5)+S('M124 137C110 154 92 167 75 177','#f6cf8c',1.4,'stroke-dasharray="3 3.4"')+E(103,156,5,5,K.V(GO))+E(103,156,2.4,2.4,'#7a3b34')}}
,a_spice(K){const c='#d8553f',bag='M52 136C34 134 22 150 20 172C18 192 26 206 42 208C58 206 66 190 64 168Z',cl=K.clip(bag);
 return{behind:P('M50 120H150C160 150 160 190 152 208H48C40 190 40 150 50 120Z',K.G('#8a4a3a','#5a2c3c'))
 +twin(K,P(bag,K.V('#e8b060',.3))+`<g clip-path="${cl}">${S('M14 164L70 172',c,11)+S('M14 158L70 166M14 170L70 178','#fff0cc',2.2)+S('M18 164.5L70 172','#36c2b8',5,'stroke-dasharray=".1 9"')+S('M16 190L70 196',LA,6)}</g>`+tube('M30 146Q42 136 54 142','#a8643c',5)+tas(K,25,198,5,CR,'')+tas(K,36,205,5,TE,2)+tas(K,47,205,5,PU,3))
 +P('M28 100H172A13 13 0 0 1 172 128H28Z',K.G('#ff8a6a','#8f2440',0,1,'#c93a4a'))+S('M50 101v26M150 101v26',GO,7,'stroke-linecap="butt"')+S('M50 104v22M150 104v22',LA,3,'stroke-dasharray=".1 5"')+S('M38 101v26M162 101v26','#36c2b8',3.4,'stroke-linecap="butt"')+[28,172].map(x=>E(x,114,9.5,14,K.V('#ffb98a'))+S(`M${x+5} 114a4.5 7 0 1 1 -5 -7M${x} 114h.1`,'#a8304a',2.2)).join(''),
 front:twin(K,tube('M78 133C70 146 70 160 72 176','#7a3b34',6.5)+S('M75 141Q71 152 72 170',GO,1.6,'stroke-dasharray=".1 5"'))}}
};
const band='M64 174Q100 185 136 174L137 187Q100 200 63 187Z';
const waist={
a_belt(K){const c='#8a4c30';return{art:P(band,K.V(c))+S('M66 176.5Q100 187.5 134 176.5M66 185.5Q100 197.5 134 185.5','#e8b47a',1.5,'stroke-dasharray="3 3"')
 +P('M108 184C112 192 112 206 109 216L103 219L98 214C101 204 101 194 100 184Z',K.V(lt(c,.08)))+S('M106 198v.1M106 205v.1','#3d2028',2.4)+P('M90 178h16a5 5 0 0 1 5 5v5a5 5 0 0 1 -5 5h-16a5 5 0 0 1 -5 -5v-5a5 5 0 0 1 5 -5Z',K.V(BZ,.42))+P('M92.5 182h11a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-11a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2Z',dk(c,.4))+tube('M98 185.5H109',GO,3)
 +tube('M78 184V190','#5e2f22',4)+P('M69 190C68 186 88 187 88 191C91 200 89 209 79 210C69 209 67 199 69 190Z',K.V('#b9683a'))+P('M69 189Q79 186 88 190Q87 199 79 201Q70 198 69 189Z',K.V('#9a5230'))+E(79,199,2.4,2.4,K.B(GO))}}
,a_sash(K){const c='#e8a23a',cl=K.clip(band),tl=(x,k,l)=>T(`translate(${x} 190)`,g('s'+k,T(`scale(1 ${l})`,P('M0 0H14L16 34Q8 38 -1 34Z',K.V(c,.28))+S('M0 7H15M-.5 27H16',CR,3,'stroke-linecap="butt"')+S('M7.5 11L13 17L7.5 23L2 17Z',TE,3)+E(7.5,17,1.8,1.8,'#fff'))+S([1,5,9,13].map(i=>`M${i} ${n(35*l)}v6`).join(''),CR,2.6)));
 return{art:tl(110,2,.86)+tl(101,'',1.05)+P(band,K.V(c,.28))+`<g clip-path="${cl}">${S('M60 183L68 188 76 180 84 190 92 183 100 193 108 183 116 190 124 180 132 188 140 180',TE,3.6)+S('M64 177Q100 188 136 177M63 185Q100 197 137 185',CR,2.4)+S('M76 187v.1M92 190.5v.1M108 190.5v.1M124 187v.1M68 182v.1M84 184.5v.1M100 186.5v.1M116 184.5v.1M132 182v.1','#fff',3)}</g>`+P('M103 180C110 176 122 178 122 186C122 194 110 197 104 193C100 190 100 183 103 180Z',K.V(lt(c,.14),.28))+S('M107 181Q112 187 108 193',CR,2.6)}}
,a_ink(K){const c='#f7ecd6';return{art:P(band,K.V(c,.24))+S('M66 179Q100 190 134 179M65 184Q100 195 135 184',dk(c,.35),1.8,o(.45))+S('M64 174.5Q100 185.5 136 174.5',LA,2.4)
 +S('M88 184L84 196M88 184L92 196','#a8643c',2.4)+E(88,203,8,8,K.V('#3f5fa8'))+E(88,196,5,2.4,K.V(GO))+S('M82.5 204Q88 208 93.5 204',GO,2)+E(85,200,1.6,2,'#fff',o(.8))
 +S('M107 184V192','#a8643c',2.6)+S('M103 196L100 181M108 196V178M113 196L116 181','#e2b878',3)+S('M100 181l-.5 -3M108 178v-3M116 181l.5 -3','#33283f',2.4)+P('M99 190H117V216A9 5 0 0 1 99 216Z',K.V('#a8643c'))+S('M99 195H117M99 213H117',GO,2.8)+E(108,204,5,5,'#5e2f22')+E(108,204,3.4,3.4,K.B(CR))+E(98,184,4,4,K.B(GO))}}
};
// a turning wheel: spokes, a banded rim and small lights set in it
const wheel=(K,r,sp,c,k,w)=>{let s='',e='';for(let i=0;i<sp;i++){const a=i*2*Math.PI/sp,x=Math.cos(a),y=Math.sin(a);s+=`M${n(r*.2*x)} ${n(r*.2*y)}L${n(r*x)} ${n(r*y)}`;e+=E(r*x,r*y,n(w*.36),n(w*.36),'#fff')}
 const ci=(q,col)=>E(0,0,r,r,'none',`stroke="${col}" stroke-width="${n(q)}"`);return g(k,S(s,c,n(w*.5),o(.75))+ci(w,dk(c,.3))+ci(w*.7,c)+ci(w*.2,lt(c,.8))+e)};
const aura={
a_wheels(K){const c='#5fd6b0',ring=q=>`<g clip-path="${K.clip(q?'M-40 0H240V120H-40Z':'M-40 0H240V-120H-40Z')}">${T('translate(100 0) scale(1 .24)',g('c2',E(0,0,104,104,'none',`stroke="${dk(GO,.25)}" stroke-width="13"`)+E(0,0,104,104,'none',`stroke="${GO}" stroke-width="8"`)+[0,60,120,180,240,300].map((a,i)=>T(`rotate(${a}) translate(104 0)`,E(0,0,9,9,i%2?'#eafff4':'#7ff0d0'))).join('')))}</g>`;
 return{behind:g('h',E(100,118,128,128,K.glow('#a8ffe0',.8)))+T('translate(100 118)',wheel(K,100,12,c,'c',11)+T('scale(.46 1)',wheel(K,90,8,GO,'e',10))+T('scale(1 .4)',wheel(K,74,6,'#7fb8ff','c2',9)))+T('translate(0 206)',ring(0))+g('t',spark(20,34,9,'#fff')+spark(184,52,8,'#fff6cf')),
 front:T('translate(0 206)',ring(1))+motes([[14,200,3],[186,190,6],[30,150,5.5],[172,140,3],[50,226,2.6],[150,228,5]],'r',['#fff3b0','#bffff0','#fff'])+g('t2',spark(6,100,7,'#eafff4')+spark(194,112,7,'#fff'))}}
,a_deep(K){const c='#2fae8a',weed=(x,h,k,c)=>g('w'+k,P(`M${x-3} 246C${x-14} ${n(246-h*.3)} ${x+8} ${n(246-h*.6)} ${x-4} ${246-h}C${x+14} ${n(246-h*.7)} ${x-2} ${n(246-h*.3)} ${x+7} 246Z`,K.G(lt(c,.35),dk(c,.3)))+S(`M${x+1} 240C${x-6} ${n(246-h*.3)} ${x+6} ${n(246-h*.6)} ${x} ${n(246-h*.8)}`,lt(c,.7),1.4,o(.5)));
 const bub=(x,y,r,k)=>g('r'+k,E(x,y,r,r,'#bff0ff','fill-opacity=".35" stroke="#e8fbff" stroke-width="1.4"')+E(x-r*.35,y-r*.4,n(r*.3),n(r*.3),'#fff'),H);
 const fi=(x,y,s,c)=>T(`translate(${x} ${y}) scale(${s} ${Math.abs(s)})`,P('M8 0L16 -6Q14 0 16 6Z',K.V(c))+E(0,0,10,6.5,K.V(c))+S('M1 -5Q4 0 1 5','#fff',1.8,o(.8))+dot(-5,-1,1.7));
 return{behind:P('M100 10C170 10 206 70 204 140C202 210 170 246 100 246S-2 210 -4 140C-6 70 30 10 100 10Z',K.raw('sea',id=>`<radialGradient id="${id}"><stop stop-color="#7fe6f0" stop-opacity=".62"/><stop offset=".7" stop-color="#3a9fd8" stop-opacity=".42"/><stop offset="1" stop-color="#2f6fd0" stop-opacity="0"/></radialGradient>`))+g('m2',S('M10 70Q28 60 44 70T78 66M126 40Q142 30 158 40T190 38M156 150Q170 142 184 150T206 148','#e8fbff',3,o(.4)))+weed(16,120,'',c)+weed(30,84,2,'#6fb54a')+weed(184,136,2,c)+weed(170,90,'','#6fb54a')+g('m',fi(22,104,.95,'#ff9a5a'))+g('m2',fi(182,86,-.8,'#ffd24a')),
 front:weed(8,56,2,'#4fc49a')+weed(192,62,'','#4fc49a')+bub(26,196,6,'')+bub(174,180,8,2)+bub(44,120,4,3)+bub(160,110,4,'')+bub(14,150,5,2)}}
,a_palm(K){const gr='#3fa06a',fr=(a,l,c)=>T(`rotate(${a})`,P(`M0 0C${n(l*.2)} -16 ${n(l*.7)} -18 ${l} 8C${n(l*.92)} 4 ${n(l*.9)} 6 ${n(l*.86)} 11C${n(l*.8)} 3 ${n(l*.74)} 4 ${n(l*.7)} 10C${n(l*.62)} 0 ${n(l*.56)} 1 ${n(l*.52)} 7C${n(l*.42)} -3 ${n(l*.36)} -1 ${n(l*.32)} 4C${n(l*.2)} -2 ${n(l*.1)} 0 0 0Z`,K.G(lt(c,.35),dk(c,.28)))+S(`M4 -4Q${n(l*.55)} -14 ${n(l*.9)} 3`,lt(c,.65),1.6,o(.6)));
 const tree=(x,y,b,k,s)=>{const d=`M${b} 245Q${n(x+(b-x)*.2)} 170 ${x} ${y}`;return tube(d,'#b0713f',14)+S(d,'#6e3f2c',13,`stroke-dasharray="2 11" stroke-linecap="butt" ${o(.5)}`)+T(`translate(${x} ${y}) scale(${s})`,g('p'+k,[0,1].map(m=>sym(K,'pf',fr(30,46,'#2f8f5a')+fr(-8,54,'#2f8f5a')+fr(-44,52,gr),0,0,m?'scale(-1 1)':'')).join('')+fr(-84,40,gr)+E(-6,7,5,6,K.B('#d9822e'))+E(5,8,5,6,K.B('#c9602e'))+E(-1,13,5,6,K.B('#f0a23c'))+E(0,0,6,5,K.V('#b0713f'))))};
 return{behind:E(100,110,116,106,K.glow('#ffe08a',.6))+tree(26,76,10,'',1.04)+tree(176,56,192,2,1.12),
 front:[[40,120,''],[164,104,2],[186,140,3]].map(([x,y,k])=>g('f'+k,P(`M${x} ${y}q7 -5 13 1q-7 6 -13 -1Z`,K.G('#a6e07a',gr)),H)).join('')+P(bumps(8,243,13,6,7,170,370,.6)+'Z',K.V('#5fae5a'))+P(bumps(194,243,12,7,7,170,370,.6)+'Z',K.V('#5fae5a'))+E(3,238,2.6,2.6,K.B('#ff7a6a'))+E(196,236,2.6,2.6,K.B('#ffd45e'))}}
};
const at=q=>'transform-box:fill-box;transform-origin:'+q,top=at('50% 0'),mid=at('50% 50%'),bot=at('50% 100%');
const A=(c,k,d,e='',x='',f='ease-in-out')=>`.av .an-${c}{animation:${k} ${d}s ${f} infinite${e&&` ${e}s`}${x&&';'+x}}`;
const css=[A('s','answ',3.4,'',top),A('s2','answ',4.1,-1.3,top),A('s3','answ',3.7,-2.2,top),A('g','angl',5.6),A('w','anwv',4.6,'',bot),A('w2','anwv',5.4,-2,bot),A('t','antw',2.8),A('t2','antw',3.4,-1.5),A('h','anhl',4,'',mid),
A('r','anri',4.2),A('r2','anri',5.2,-2),A('r3','anri',6,-3.6),A('f','anfa',5),A('f2','anfa',6,-2.4),A('f3','anfa',5.4,-3.8),
A('n','anfn',4.8,'',bot),A('n2','anfn',4.8,-2.4,bot),A('k','anfn',2.2,'',at('0 50%')),A('u','anup',2.8,'',bot),A('b','anbo',3.2,'','transform-origin:100px 214px'),
A('c','anc',6,'','','linear'),A('c2','anc2',6,'','','linear'),A('e','ane',6,'','','linear'),A('m','anmv',6),A('m2','anmv',5.2,-2.6),A('p','anp',5),A('p2','anp',5.8,-2.4)].join('\n')+`
@keyframes answ{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes angl{0%,50%{transform:translateX(-30px);opacity:0}60%{opacity:.6}84%{opacity:.6}94%,100%{transform:translateX(110px);opacity:0}}
@keyframes anwv{0%,100%{transform:skewX(-3deg)}50%{transform:skewX(3.5deg)}}
@keyframes antw{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes anhl{0%,100%{transform:scale(.95);opacity:.75}50%{transform:scale(1.05);opacity:1}}
@keyframes anri{0%{transform:translateY(8px);opacity:0}25%{opacity:.95}70%{opacity:.8}100%{transform:translateY(-46px);opacity:0}}
@keyframes anfa{0%{transform:translate(0,-34px);opacity:0}25%{opacity:.95}75%{opacity:.8}100%{transform:translate(8px,44px);opacity:0}}
@keyframes anfn{0%,100%{transform:rotate(-4deg) scale(.98,1)}50%{transform:rotate(4deg) scale(1.04,1)}}
@keyframes anup{0%,100%{transform:scale(.9,.8)}50%{transform:scale(1.06,1.08)}}
@keyframes anbo{0%,100%{transform:rotate(-.7deg)}50%{transform:rotate(.8deg)}}
@keyframes anc{0%{transform:rotate(0)}100%{transform:rotate(30deg)}}
@keyframes anc2{0%{transform:rotate(0)}100%{transform:rotate(120deg)}}
@keyframes ane{0%{transform:rotate(0)}100%{transform:rotate(-45deg)}}
@keyframes anmv{0%,100%{transform:translate(-5px,3px)}50%{transform:translate(6px,-4px)}}
@keyframes anp{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.8deg)}}`;
const view={a_mordecai:[15,100,170],a_shinar:[18,106,164],a_helm:[24,-22,176],a_diadem:[24,-4,172],a_nemes:[33,30,134],a_turban:[33,-26,134],a_coins:[40,24,120],a_court:[43,124,114],a_linen:[43,124,114],a_hannah:[43,124,114],
a_spear:[-46,-124,92],a_sceptre:[-46,-118,100],a_timbrel:[-58,-66,112],a_trowel:[-38,-72,76],a_shield:[-44,-40,92],a_jar:[-44,-60,98],a_purple:[-40,-18,82],a_peacock:[-52,-76,104],a_camel:[-36,-66,70],a_fish:[-30,-48,74],
a_gates:[-28,-18,256],a_quiver:[4,60,190],a_spice:[2,72,196],a_belt:[60,152,80],a_sash:[60,164,80],a_ink:[60,160,80],a_wheels:[-32,-14,264],a_deep:[-10,8,240],a_palm:[-40,-10,280]};
return{items,head,body,cloak,feet,hand,off,companion,waist,back,aura,view,css}}
