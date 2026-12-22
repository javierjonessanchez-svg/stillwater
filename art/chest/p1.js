// Stillwater chests: chest(), openChest(), KINDS, TIERS, CSS. One module, no dependencies, nothing to download.
// The whole show is a function of one clock, so it can pause, skip ahead, and be drawn as a single still for people who ask for less motion.

/* ---------- tiers ---------- */
// colors: [light, highlight, deep, accent]. They differ in lightness as well as hue, and the name is always written out beside them.
export const TIERS={
 common:{name:'Common',color:'#E8DFCB',colors:['#E8DFCB','#FFFBEF','#A89A7F','#F6D9A8']},
 rare:{name:'Rare',color:'#58D0F5',colors:['#58D0F5','#D9F7FF','#1C82B8','#9BF0E6']},
 epic:{name:'Epic',color:'#C68CFF',colors:['#B565FF','#F0DBFF','#6A2BC4','#FF8AD8']},
 legendary:{name:'Legendary',color:'#FFC533',colors:['#FFB81F','#FFF2C2','#C9720A','#FF8A4C']},
 ultra:{name:'Ultra',color:'#EAF3FF',colors:['#BFF5EA','#FFFFFF','#A9B8FF','#FFD3EC']}};
const IDS=Object.keys(TIERS);
// tall: how high the open chest stands, in its own 200-wide units
export const KINDS={traveller:{name:"Traveller's chest"},silver:{name:'Silver chest'},royal:{name:'Royal chest'},christmas:{name:'Christmas parcel'}};
const TALL={traveller:142,silver:144,royal:146,christmas:122};

/* ---------- the chests, drawn in a 200 x 180 box, standing on y=160, lid hinged at y=72. Light falls from the upper left ---------- */
let calls=0,seed=1;
const r1=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r1(),q1=v=>+v.toFixed(1); // the grain is the same every time it's drawn
const st=(...a)=>a.map(([o,c,q])=>`<stop offset="${o}" stop-color="${c}"${q==null?'':` stop-opacity="${q}"`}/>`).join('');
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,R=(x,y,w,h,r,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,O=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`,G=(s,x)=>`<g ${x}>${s}</g>`;
const LN=(d,c,w,o=1,x='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const cut=(d,a,b,w=.7)=>LN(d,b,w,.65,'transform="translate(.4 .5)"')+LN(d,a,w); // a line cut into metal: dark groove, lit lower lip
const soft=(d,c,w,a)=>[1,.68,.4,.18].map(k=>LN(d,c,q1(w*k),a/2.6)).join(''); // a fold with no hard edge
// long uneven strokes of wood grain between two heights
const grain=(y0,y1,n,dark,light)=>{const k=[['',dark,.9,.38],['',dark,.45,.55],['',light,.5,.3]];for(let i=0;i<n;i++){const x=rr(14,176),y=rr(y0,y1),l=rr(16,70),b=rr(-1.1,1.1);k[i%3][0]+=`M${q1(x)} ${q1(y)}q${q1(l*.3)} ${q1(b)} ${q1(l*.5)} ${q1(b*.4)}t${q1(l*.5)} ${q1(-b*.6)}`}return k.map(([d,c,w,o])=>LN(d,c,w,o)).join('')};
const knot=(x,y)=>[4.6,3.2,1.8].map(r=>LN(`M${x-r*2} ${y}q${r} ${-r*1.1} ${r*2} ${-r*.5}t${r*2} ${r*.6}q${-r} ${r} ${-r*2} ${r*.5}t${-r*2} ${-r*.6}`,'#2a1208',.6,.55)).join('')+O(x,y,2,1.1,'#1f0d06','opacity=".7"');
// the marks of a small round hammer
const hammer=(x,y,w,h,hi,lo,s=3.4)=>{let a='',b='';for(let j=y+s*.6;j<y+h;j+=s)for(let i=x+s*.6;i<x+w;i+=s){const X=i+rr(-.7,.7),Y=j+rr(-.7,.7),r=s*rr(.34,.48);a+=`M${q1(X-r)} ${q1(Y+r*.3)}a${q1(r)} ${q1(r)} 0 0 0 ${q1(r*1.7)} ${q1(r*.3)}`;b+=`M${q1(X-r)} ${q1(Y)}a${q1(r)} ${q1(r)} 0 0 1 ${q1(r*1.6)} ${q1(-r*.5)}`}return LN(a,hi,.55,.5)+LN(b,lo,.6,.5)};
const beads=(x0,x1,y,s,c,lo)=>{let d='';for(let x=x0;x<=x1;x+=s)d+=`M${q1(x)} ${q1(y)}h.01`;return LN(d,lo,s*.95,.9)+LN(d,c,s*.66)+LN(d,'#fff',s*.22,.9,`transform="translate(${-s*.14} ${-s*.16})"`)};
const spiral=(x,y,r,a,dir,turns=1.5)=>{let d='';for(let i=0;i<=22;i++){const t=i/22,q=a+dir*t*turns*6.283,k=r*(1-t*.86);d+=`${i?'L':'M'}${q1(x+Math.cos(q)*k)} ${q1(y+Math.sin(q)*k)}`}return d};
// a vine of scrolls from the middle outwards, mirrored
const vine=(x0,y,n,s,h)=>{let d=`M${x0} ${y}`,l='';for(let i=0;i<n;i++){const x=x0+i*s,f=i%2?1:-1;d+=`Q${q1(x+s*.5)} ${q1(y+f*h*1.7)} ${q1(x+s)} ${y}`;l+=spiral(x+s*.52,y-f*h*.12,h*.62,f*1.57,-f)+`M${q1(x+s*.96)} ${y}q${q1(s*.16)} ${q1(f*h*.6)} ${q1(-s*.06)} ${q1(f*h*.95)}M${q1(x+s*.1)} ${q1(y+f*h*.3)}q${q1(-s*.14)} ${q1(f*h*.5)} ${q1(-s*.02)} ${q1(f*h*.8)}`}return d+l};
const mir=s=>s+G(s,'transform="matrix(-1 0 0 1 200 0)"');
// laid rope along a curve: every strand is its own small twist
const rope=([a,b,c,d],w,cap)=>{const at=(t,i)=>(1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-b[0],c[1]-b[1])+Math.hypot(d[0]-c[0],d[1]-c[1]),n=Math.max(4,Math.round(L/2.6)),path=`M${a}C${b} ${c} ${d}`;let s='',l='',f='';for(let i=0;i<n;i++){const t=(i+.5)/n,x=at(t,0),y=at(t,1),X=at(Math.min(1,t+.03),0)-at(Math.max(0,t-.03),0),Y=at(Math.min(1,t+.03),1)-at(Math.max(0,t-.03),1),m=Math.hypot(X,Y)||1,tx=X/m*w*.38,ty=Y/m*w*.38,nx=-Y/m*w*.46,ny=X/m*w*.46;s+=`M${q1(x-nx-tx)} ${q1(y-ny-ty)}Q${q1(x-tx*.2)} ${q1(y-ty*.2)} ${q1(x+nx+tx)} ${q1(y+ny+ty)}`;l+=`M${q1(x-nx*.55-tx*.1)} ${q1(y-ny*.55-ty*.1)}L${q1(x+nx*.3+tx*.9)} ${q1(y+ny*.3+ty*.9)}`}
 if(cap)for(let i=-3;i<4;i++)f+=`M${d}l${i*.9} ${rr(4,7).toFixed(1)}`;
 return LN(path,'#1c0f08',w+2.4,.35,'transform="translate(1 1.4)"')+LN(f,'#b08a56',.6)+LN(path,'#7b5a34',w)+LN(path,'#c29a62',w*.72)+LN(s,'#4e3419',.75,.85)+LN(l,'#ecd2a0',.55,.8)};
const BODY='M24 85H176L174 154Q174 159 169 159H31Q26 159 26 154Z';
const DOME={traveller:'M19 86V68C19 47 30 37 52 36H148C170 37 181 47 181 68V86Z',silver:'M19 86V72C20 50 40 34 76 31Q100 29 124 31C160 34 180 50 181 72V86Z',royal:'M19 86V74C19 62 28 56 36 50C46 42 52 32 70 30H130C148 32 154 42 164 50C172 56 181 62 181 74V86Z',christmas:''};
const PAL={ // body: lit, middle, shaded · metal: glint, light, middle, dark, darkest · lining: top, middle, near the light
 traveller:[['#9c6a43','#6f4529','#3a1f12'],['#fff0cf','#d9a868','#9a6a38','#5d3a1c','#2c1809'],['#241208','#553319','#a87a4a']],
 silver:[['#f4f6fa','#a9b2c2','#4d566b'],['#ffffff','#dfe5ee','#98a3b6','#5a6479','#2a3143'],['#081636','#173a86','#5b8fd8']],
 royal:[['#5a2a7c','#2f1149','#12051f'],['#fff6d0','#eec469','#b98230','#724614','#341b05'],['#22061f','#6b1540','#c8566a']],
 christmas:[['#a32338','#6f1024','#33050f'],['#fffdf5','#efe3c8','#c9b48c','#8f7850','#4d3d22'],['#1d0508','#571020','#a8473f']]};
function art(kind){
 seed=4711;const p='cx'+(calls++).toString(36)+'_',u=k=>`url(#${p+k})`,[b,t,v]=PAL[kind],dome=DOME[kind],box=kind==='christmas';
 const lin=(id,s,x=0,y=1)=>`<linearGradient id="${p+id}" x2="${x}" y2="${y}">${s}</linearGradient>`,rad=(id,s,x='')=>`<radialGradient id="${p+id}" ${x}>${s}</radialGradient>`,clip=(id,s)=>`<clipPath id="${p+id}">${s}</clipPath>`;
 let defs=lin('w',st([0,b[1]],[.12,b[0]],[.6,b[1]],[1,b[2]]),.35,1)+lin('d',st([0,b[2]],[.2,b[1]],[.42,b[0]],[.75,b[1]],[1,b[2]]),.12,1)
 +lin('g',st([0,t[3]],[.18,t[1]],[.32,t[0]],[.5,t[2]],[.85,t[3]],[1,t[4]]))+lin('s',st([0,t[3]],[.22,t[1]],[.34,t[0]],[.55,t[2]],[1,t[4]]),1,0)
 +lin('v',st([0,v[0]],[.55,v[1]],[1,v[2]]))+lin('m',st([0,'#0a0508'],[1,v[1]]))+rad('k',st([0,t[0]],[.35,t[1]],[.75,t[2]],[1,t[4]]),'cx=".34" cy=".28" r=".85"')+rad('h',st([0,'#05030a',.8],[.5,'#05030a',.42],[1,'#05030a',0]))
 +lin('sh',st([0,'#fff',.1],[.4,'#fff',0],[.55,'#000',0],[1,'#05020c',.55]),1,.25)+lin('ao',st([0,'#05020c',.72],[1,'#05020c',0]))+lin('gl',st([0,'#fff',.5],[1,'#fff',0]))
 +clip('cb',`<path d="${BODY}"/>`)+(dome&&clip('cd',`<path d="${dome}"/>`));
 const on=(k,s)=>G(s,`clip-path="${u(k)}"`),stud=(x,y,r=1.9)=>O(x+.6,y+.9,r,r,'#05020c','opacity=".55"')+O(x,y,r,r,u('k')),ties=[],tie=(k,s)=>ties.push([k,s]);
 const bar=(x,y,w,h,m='')=>R(x+.5,y+1.4,w,h,1.6,'#05020c','opacity=".4"')+R(x,y,w,h,1.6,u('g'))+m+LN(`M${x+2} ${y+.9}H${x+w*.62}`,t[0],.7,.9)+LN(`M${x+w-1} ${y+1.5}V${y+h-1.5}`,'#9fb6e6',.7,.45);
 const lit=on('cb',R(20,80,160,82,0,u('sh'))+R(20,90,160,13,0,u('ao')))+LN('M174.6 94L173.2 153','#8fa8e0',.9,.35),litD=on('cd',R(14,28,172,60,0,u('sh')));
 const A={shadow:O(104,160,100,9,u('h'))+O(100,159.5,80,3.4,'#030208','opacity=".6"'),mouth:O(100,84,75,9,u('m')),
  inner:R(23,14,154,60,4,t[4])+R(24,14.6,152,59,3.5,u('s'))+R(28,18,144,58,2,u('v'))+LN('M28 76V19H172','#000',1.6,.5),dome:dome&&P(dome,u('d')),rim:'',body:''};
 if(kind==='traveller'){
  const gap=(y,x='')=>LN(`M10 ${y}H190`,'#160a05',1.3,.9,x)+LN(`M10 ${y+1.1}H190`,'#d59a66',.5,.4);
  const strap=(x,y,h)=>R(x+1.4,y,15,h,0,'#05020c','opacity=".45"')+R(x,y,15,h,1,u('s'))+hammer(x+.6,y,14,h,t[0],t[4])+LN(`M${x+.5} ${y}V${y+h}`,t[0],.6,.55)+LN(`M${x+14.6} ${y}V${y+h}`,t[4],.8,.8);
  A.dome+=on('cd',grain(36,86,120,'#24110a','#e0a873')+gap(41)+gap(50)+gap(63)+knot(118,69)+strap(43,30,60)+strap(142,30,60)+R(18,30,9,60,0,u('s'))+R(173,30,9,60,0,u('s'))+hammer(18,34,9,52,t[0],t[4])+hammer(173,34,8,52,t[0],t[4])+LN('M52 37.500H148','#f4cfa0',1,.4))+litD+stud(50.5,45)+stud(50.5,66)+stud(149.5,45)+stud(149.5,66);
  A.inner+=on('cb','')+LN('M29 33H171M29 48H171M29 62H171','#160a05',1.1,.7);
  A.rim=bar(17,76,166,11,hammer(18,77.5,164,9,t[0],t[4],3.2))+[24,38,62,86,114,138,162,176].map(x=>stud(x,81.5,1.5)).join('');
  A.body=P(BODY,u('w'))+on('cb',grain(88,160,190,'#24110a','#e0a873')+gap(108)+gap(131)+knot(82,120)+knot(122,146)+LN('M66 108V131M136 131V160','#160a05',1.1,.8)+strap(43,84,80)+strap(142,84,80)+R(18,84,14,80,0,u('s'))+R(168,84,14,80,0,u('s'))+hammer(24,86,8,74,t[0],t[4])+hammer(168,86,8,74,t[0],t[4])+R(18,151,164,10,0,u('g'))+hammer(24,152,152,8,t[0],t[4],3.2))+lit+[[50.5,98],[50.5,119],[50.5,142],[149.5,98],[149.5,119],[149.5,142],[28.5,98],[171.5,98],[29,142],[171,142]].map(a=>stud(...a)).join('')+bar(23,85,154,6.5,hammer(24,86,152,5,t[0],t[4],3));
  // hemp rope over the lid, tied at the front
  tie('ru',rope([[90,36],[87,52],[90,72],[95,98]],5.6)+rope([[109,36],[113,52],[110,74],[104,98]],5.6));
  tie('rd',rope([[95,103],[89,120],[88,140],[89,158]],5.6)+rope([[105,103],[111,120],[112,140],[111,158]],5.6)+rope([[92,102],[78,107],[70,118],[73,134]],5,1)+rope([[108,103],[121,107],[129,116],[126,130]],5,1)+rope([[84,96],[94,91],[106,93],[115,99]],6)+rope([[84,103],[94,108],[107,108],[116,102]],6)+rope([[93,91],[101,96],[101,103],[95,110]],6.4));
 }else if(kind==='silver'){
  defs+=lin('e',st([0,'#0c2a72'],[.4,'#1c55b8'],[.75,'#0f3488'],[1,'#071c50']),.2,1)+clip('ce',R(33,104,134,40,2,'#fff'))+clip('ch',P('M34 68C40 52 60 44 100 43C140 44 160 52 166 68V70H34Z','#fff'));
  const wave=(y,w,h,x0,c,o)=>{let a='',f='',k=x0;for(;k<190;k+=w){const c1=`C${q1(k+w*.32)} ${y+.6} ${q1(k+w*.5)} ${y-h} ${q1(k+w*.8)} ${q1(y-h*.8)}C${q1(k+w*1.04)} ${q1(y-h*.5)} ${q1(k+w*.95)} ${q1(y-h*.06)} ${q1(k+w*.77)} ${q1(y-h*.26)}`;a+=`M${k} ${y}${c1}M${q1(k+w*.12)} ${y+2.2}C${q1(k+w*.4)} ${y+2} ${q1(k+w*.56)} ${q1(y-h*.62)} ${q1(k+w*.76)} ${q1(y-h*.6)}`;f+=`M${k} ${y}${c1}C${q1(k+w*.84)} ${y} ${q1(k+w*.94)} ${y} ${k+w} ${y}V${y+5}H${k}Z`}return P(f,c,`opacity="${o}"`)+LN(a,'#070f2a',1.2,.6,'transform="translate(.3 .5)"')+LN(a,'#e4ecf6',.75)},sea=y=>wave(y-15,17,8,-6,'#2f7fd0',.5)+wave(y-5,17,9.5,-14,'#48a9dc',.55)+wave(y+5,17,10,-6,'#7ed3e8',.5);
  const lines=(y0,y1)=>{let d='';for(let y=y0;y<y1;y+=1.5)d+=`M12 ${y}H188`;return LN(d,'#3d465a',.3,.4)};
  A.dome+=on('cd',P('M10 28H190V40H10Z','#fff','opacity=".25"')+cut(vine(104,37.5,4,14,3),'#39435a','#fff',.5)+G(cut(vine(104,37.5,4,14,3),'#39435a','#fff',.5),'transform="matrix(-1 0 0 1 200 0)"')+on('ch',R(30,40,140,32,0,u('e'))+sea(66))+LN('M34 70V68C40 52 60 44 100 43C140 44 160 52 166 68V70Z',t[4],2.4,.7)+LN('M34 70V68C40 52 60 44 100 43C140 44 160 52 166 68V70Z',t[1],1.3)+P('M44 62C52 51 72 47 92 46.500C80 50 62 55 54 64Z',u('gl')))+litD+beads(24,177,73.4,2.9,t[1],t[4]);
  A.inner+=[...Array(9)].map((_,k)=>O(38+k*15.5,34+k%2*17,.9,.9,'#a9c6f2','opacity=".7"')).join('')+LN([...Array(10)].map((_,k)=>`M${30+k*15.5} 25L${46+k*15.5} 59M${46+k*15.5} 25L${30+k*15.5} 59`).join(''),'#04102c',.7,.45);
  A.rim=bar(17,76,166,11,cut(vine(104,81.6,6,12.5,2.6)+vine(20,81.6,6,12.5,2.6),'#39435a','#fff',.5));
  A.body=O(38,158,10,3.6,u('s'))+O(162,158,10,3.6,u('s'))+P(BODY,u('w'))+on('cb',lines(92,103)+lines(146,152)+cut(mir('M27 104q3 6 0 12q3 6 0 12q3 6 0 12M30.500 104v40'.replace(/30\.500/,'30.5')),'#39435a','#fff',.5)+on('ce',R(30,102,140,44,0,u('e'))+sea(140)+wave(118,17,8,-14,'#1f66c0',.5)+P('M33 104H92L70 144H33Z','#fff','opacity=".07"')+P('M36 107H84V108.600H36Z'.replace('.600','.6'),'#fff','opacity=".5"'))+R(33,104,134,40,2,'none',`stroke="${t[4]}" stroke-width="2.6" stroke-opacity=".8"`)+R(33,104,134,40,2,'none',`stroke="${t[1]}" stroke-width="1.4"`)+beads(28,173,99,2.9,t[1],t[4])+beads(29,172,149.5,2.9,t[1],t[4])+R(18,152.5,164,8,0,u('g')))+lit+bar(23,85,154,6.5);
  [50,100,150].forEach((x,k)=>tie('c'+k,R(x-6.2,73.500,14,27,3,'#05020c','opacity=".45"')+R(x-7,72,14,26,3,u('s'))+R(x-7,72,14,26,3,'none',`stroke="${t[0]}" stroke-width=".6" stroke-opacity=".8"`)+R(x-4.4,75,8.8,13,2,u('e'))+R(x-4.4,75,8.8,13,2,'none',`stroke="${t[3]}" stroke-width=".7"`)+LN(spiral(x,81.5,3.2,2,1,1.3),'#e4ecf6',.7)+LN(`M${x-3.6} 76.200h5`,'#fff',.8,.7)+O(x,93.2,2.7,2.7,u('k'))));
 }else if(kind==='royal'){
  defs+=rad('j',st([0,'#ffb3c6'],[.3,'#d92e5f'],[.7,'#8c0c38'],[1,'#3d0319']),'cx=".36" cy=".3" r=".85"')+rad('jl',st([0,'#fff'],[.4,'#ffc4d8'],[1,'#ff5e96']));
  const gold=(d,w=1)=>LN(d,'#0a0212',w+.8,.7,'transform="translate(.5 .8)"')+LN(d,t[2],w+.2)+LN(d,t[1],w*.62)+LN(d,t[0],w*.24,.95,'transform="translate(-.12 -.16)"'),frame=(x,y,w,h)=>R(x+.6,y+1,w,h,3,'none','stroke="#0a0212" stroke-width="2.4" stroke-opacity=".7"')+R(x,y,w,h,3,'none',`stroke="${u('g')}" stroke-width="2"`)+R(x+2.8,y+2.8,w-5.6,h-5.6,2,'none',`stroke="${t[2]}" stroke-width=".5"`);
  const strap=(d)=>P(d,'#05020c','opacity=".5" transform="translate(1.4 0)"')+P(d,u('s'));
  A.dome=R(66,27,68,5,2,u('g'))+beads(69,132,27,4.2,t[1],t[4])+A.dome+on('cd',P('M19 74C19 62 28 56 36 50C46 42 52 32 70 30H112C80 36 66 48 58 58C48 66 38 70 19 74Z','#e3c4ff','opacity=".17"')+mir(gold(vine(103,56,3,17,9.500),.8))+strap('M34 90V62C40 54 50 46 56 28H64C60 46 48 56 44 66V90Z')+strap('M166 90V62C160 54 150 46 144 28H136C140 46 152 56 156 66V90Z')+LN('M19 78.500H181',t[2],.6,.8))+gold('M100 72V40M100 40C95 36 96 32 100 29.500C104 32 105 36 100 40M100 52C94 50 92 45 95 42M100 52C106 50 108 45 105 42',.9)+litD+LN('M72 31.500H124','#fff',.9,.45)+stud(39,71)+stud(161,71)+stud(49,54)+stud(151,54);
  A.inner+=LN([...Array(11)].map((_,k)=>`M${22+k*14.4} 18L${51+k*14.4} 76M${51+k*14.4} 18L${22+k*14.4} 76`).join(''),'#1c0414',.9,.5).replace('<path','<path clip-path="none"')+[...Array(9)].map((_,k)=>O(43.6+k*14.4,32.500+k%2*14.500,1.1,1.1,u('k'))).join('');
  A.rim=bar(17,76,166,11,cut(vine(104,81.6,6,12.5,2.6)+vine(20,81.6,6,12.5,2.6),t[4],t[0],.5));
  A.body=P('M22 162C20 154 26 150 36 151H48C46 158 40 163 30 163Z',u('s'))+P('M178 162C180 154 174 150 164 151H152C154 158 160 163 170 163Z',u('s'))+P(BODY,u('w'))+on('cb',P('M26 91H112C84 104 74 128 66 160H26Z','#d9b0ff','opacity=".10"')+frame(47,97,106,48)+mir(gold(vine(123,121,2,15,12),.85))+strap('M27 84H42V162H27Z')+strap('M173 84H158V162H173Z')+cut(mir(spiral(34.5,104,4.6,1.5,1)+spiral(34.5,117,4.6,-1.5,-1)+spiral(34.5,130,4.6,1.5,1)+spiral(34.5,142,4,-1.5,-1)),t[4],t[0],.55)+R(18,149.500,164,12,0,u('g'))+beads(27,173,152.6,2.9,t[1],t[4]))+lit+bar(23,85,154,6.5)
   +O(101.2,108,22,20,'#05020c','opacity=".6"')+O(100,106,21,19,u('g'))+[...Array(24)].map((_,k)=>{const a=k*Math.PI/12;return O(q1(100+18.6*Math.cos(a)),q1(106+16.6*Math.sin(a)),1.5,1.5,u('k'))}).join('')+O(100,106,15,13,'#22020f')+O(100,106,14,12,u('j'));
  const pt=(k,a,b)=>{const q=k*Math.PI/4+.39;return`${q1(100+a*Math.cos(q))} ${q1(106+b*Math.sin(q))}`},face=[.5,.05,.0,.12,.3,.42,.6,.55];
  const facets=[...Array(8)].map((_,k)=>P(`M${pt(k,8,6.6)}L${pt(k,13.6,11.6)}L${pt(k+1,13.6,11.6)}L${pt(k+1,8,6.6)}Z`,k>2&&k<7?'#ffd0dd':'#22020f',`opacity="${face[k]*.62+.06}"`)).join('')+P('M'+[...Array(8)].map((_,k)=>pt(k,8,6.6)).join('L')+'Z','#ff9db8','opacity=".22"')+P(`M${pt(4,8,6.6)}L${pt(5,8,6.6)}L${pt(6,8,6.6)}L${pt(1,3,2)}Z`,'#fff','opacity=".5"');
  A.body+=facets;tie('gem',O(100,106,14,12,u('jl'))+G(facets,'opacity=".7"')+O(95,101.5,2.6,1.6,'#fff'));
 }else{
  defs+=lin('b1',st([0,t[4]],[.12,t[2]],[.3,t[0]],[.5,t[1]],[.68,t[2]],[.82,t[1]],[1,t[3]]),1,0)+lin('t0',st([0,'#fffaf0'],[1,'#cdb48c']))+lin('t1',st([0,'#d8c3a0'],[1,'#8c6f4c']))+lin('sn',st([0,'#f6faff'],[1,'#93a7c9']))
  +`<pattern id="${p}wv" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><path d="M0 .4H1.6M.4 0V1.6" stroke="#12000a" stroke-width=".35" opacity=".5"/><path d="M0 1.2H1.6" stroke="#ff9a90" stroke-width=".3" opacity=".3"/></pattern><pattern id="${p}mo" width="20" height="20" patternUnits="userSpaceOnUse" x="10" y="5"><path d="M10 4.500V15.500M4.500 10H15.500M6.800 6.800L13.200 13.200M13.200 6.800L6.800 13.200M8.600 5.600L10 7L11.400 5.600M8.600 14.400L10 13L11.400 14.400M5.600 8.600L7 10L5.600 11.400M14.400 8.600L13 10L14.400 11.400" fill="none" stroke="#e6bf78" stroke-width=".6" stroke-linecap="round" opacity=".85"/><path d="M0 0h.01M20 0h.01M0 20h.01M20 20h.01" stroke="#e6bf78" stroke-width="1.5" stroke-linecap="round" opacity=".7"/></pattern>`;
  const cloth=(x,y,w,h)=>R(x,y,w,h,0,u('mo'))+R(x,y,w,h,0,u('wv')),band=(y,h)=>R(88.5,y,26,h,0,'#05020c','opacity=".45"')+R(87,y,26,h,0,u('b1'))+LN(`M88.4 ${y}V${y+h}M111.6 ${y}V${y+h}`,'#c99a4a',.9,.9);
  A.shadow+=P('M8 162C16 156 34 157 44 155C56 152 74 156 90 155C112 153 132 156 150 154C166 154 186 156 193 162C176 167 24 167 8 162Z',u('sn'),'opacity=".92"');
  let f='';for(let x=33,k=0;x<160;k++){const w=rr(13,22),h=rr(15,33),m=x+w*rr(.35,.65),y=88-h;f+=P(`M${q1(x-4)} 90L${q1(m)} ${q1(y)}L${q1(m+w*.12)} 90Z`,u('t0'))+P(`M${q1(m)} ${q1(y)}L${q1(x+w+5)} 90H${q1(m+w*.1)}Z`,u('t1'))+LN(`M${q1(m)} ${q1(y)}L${q1(m-w*.24)} 86`,'#fff',.5,.8);x+=w*.72}A.inner=f;
  const lid='M15 60Q15 56 19 56H181Q185 56 185 60V86Q185 89 182 89H18Q15 89 15 86Z';defs+=clip('cl',P(lid,'#fff'));
  A.rim=P(lid,u('d'))+on('cl',cloth(14,55,172,36)+soft('M18 58C40 66 30 78 22 90M182 58C164 66 172 80 178 90','#1a0208',7,.5)+soft('M30 56C52 62 60 60 84 58M120 58C140 62 156 60 170 57','#ff9a94',4,.28)+R(14,55,172,36,0,u('sh'))+R(14,82,172,8,0,'#12000a','opacity=".28"'))+LN('M19 56.800H160','#ffb3a6',.8,.55)+P('M24 57C22 52 34 51 42 52.500C52 50 66 51 72 54C74 56 72 58 66 57.500C54 59 36 59 24 57Z',u('sn'))+P('M134 57C136 53 148 52 158 53C168 52 178 54 177 57C166 59 146 59 134 57Z',u('sn'));
  A.body=P(BODY,u('w'))+on('cb',cloth(22,84,156,78)+soft('M28 92C44 112 36 138 30 158M172 92C156 114 166 138 170 158','#1a0208',9,.5)+soft('M44 90C58 112 52 140 48 160M152 92C144 116 150 140 154 160','#ff8f8a',6,.2)+soft('M66 90C76 118 72 142 70 160M132 92C126 120 128 142 132 160','#1a0208',6,.34)+R(20,86,160,14,0,u('ao')))+lit+P('M24 160C24 155 34 153 44 156C54 153 62 156 64 160Z',u('sn'))+P('M140 160C146 155 154 157 160 154C168 153 176 156 178 160Z',u('sn'));
  tie('band',band(86,73.5));tie('lband',band(56,32.5));
  // satin bow over a sprig of fir and berries
  const fir=(x,y,a,l)=>{let d='';for(let i=1;i<=l/2;i++){const k=i*2,X=x+Math.cos(a)*k,Y=y+Math.sin(a)*k,n=7*(1-k/l*.55);for(const s of[-1,1])d+=`M${q1(X)} ${q1(Y)}l${q1(Math.cos(a+s*.75)*n)} ${q1(Math.sin(a+s*.75)*n)}`}return LN(d,'#0b2417',1.5,.9)+LN(d,'#2f6b45',.9)+LN(d,'#8cc08f',.35,.7,'transform="translate(-.3 -.4)"')+LN(`M${x} ${y}l${q1(Math.cos(a)*l)} ${q1(Math.sin(a)*l)}`,'#4a3020',1.1)},berry=(x,y)=>O(x+.6,y+1,3.3,3.3,'#05020c','opacity=".5"')+O(x,y,3.2,3.2,'#b3152c')+O(x+.5,y+.7,2.2,2.2,'#d9334a')+O(x-1,y-1.1,.9,.7,'#fff','opacity=".85"');
  const loop=P('M99 53C90 38 70 27 56 30C46 33 48 44 58 50C70 57 88 58 99 55Z',u('b1'))+P('M97 53C86 45 72 39 63 40C57 42 62 48 70 50C80 53 90 54 97 54Z',t[4],'opacity=".72"')+LN('M56 30.500C70 28 88 38 98 52M57 50C70 57 88 57.500 98 55','#c99a4a',.9,.9)+soft('M92 49C82 41 70 35 60 35',t[0],3,.8)+LN('M96 51C88 46 80 44 74 44M95 54C88 54 82 53 76 51',t[4],.6,.6),tail='M97 53C90 62 78 66 66 82L73 82.500L75 91C84 78 96 70 103 56Z';
  tie('tails',fir(96,52,2.75,38)+fir(104,52,.35,38)+fir(98,50,-2.75,30)+fir(103,50,-.42,31)+P(tail,'#05020c','opacity=".4" transform="translate(1.500 2)"')+P(tail,u('s'))+G(P(tail,u('b1')),'transform="matrix(-1 0 0 1 200 0)"')+mir(LN('M97 53C90 62 78 66 66 82M103 56C96 70 84 78 75 91','#c99a4a',.8,.9))+berry(120,60)+berry(126,56)+berry(80,58));tie('bowL',loop);tie('bowR',G(loop,'transform="matrix(-1 0 0 1 200 0)"'));tie('knot',R(92.5,46.500,17,14,4,'#05020c','opacity=".45"')+P('M92 47Q100 44.500 108 47Q110.500 53 108 60Q100 62 92 60Q89.500 53 92 47Z',u('b1'))+LN('M95 48C94 52 94 56 95 59M103 47.500C104 52 104 56 103 59.500',t[3],.7,.7));
 }
 return{...A,defs:`<defs>${defs}</defs>`,ties,p}}
const svg=(defs,s,x='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" fill="none" ${x}>${defs+s}</svg>`;
/* A closed chest for shelves and buttons. It shows its kind, and never knows the tier inside. */
export function chest(kind='traveller',{w=120}={}){if(!KINDS[kind])kind='traveller';const a=art(kind),l=a.p+'l';
 const lit=O(54,86.5,46,7,`url(#${l})`)+O(146,86.5,46,7,`url(#${l})`);
 return svg(a.defs+`<defs><radialGradient id="${l}">${st([0,'#fff6d2',1],[.35,'#ffdf94',.5],[1,'#ffd98a',0])}</radialGradient></defs>`,a.shadow+G(a.dome+a.rim+a.body+G(lit,'class="cx-lit"')+a.ties.map(([k,s])=>k==='gem'?G(s,'class="cx-lit"'):s).join(''),'class="cx-bob"'),`class="cx-chest" width="${w}" height="${Math.round(w*.9)}" role="img" aria-label="${KINDS[kind].name}"`)}
