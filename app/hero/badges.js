// Badges, banners and frames. Everything is worked out from what someone has done, so there is nothing to claim, buy or lose.
import {TITLES,BANNERS,level,returns} from './game.js';
import {TREE,LOVE,stops,easter,opened,grown} from './road.js';
const count=(S,k)=>Object.keys(S.got||{}).filter(x=>x.startsWith(k)).length,days=S=>Object.keys(S.done||{}),chapters=S=>Object.values(S.read||{}).reduce((n,b)=>n+Object.keys(b).length,0);
const num=k=>Date.parse(k+'T00:00Z')/864e5,within=(S,a,b)=>days(S).filter(k=>num(k)>=a&&num(k)<=b).length,D=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
const years=S=>[...new Set(days(S).map(k=>+k.slice(0,4)))].sort(),best=(S,f)=>Math.max(0,...years(S).map(f));
/* id, name, how, picture, metal, how many it takes, how many so far. `ch`: chapters in each book */
const L=[
  ['first','First day','Finish a day','sun','bronze',1,S=>days(S).length],
  ['week','Seven days','Finish 7 days, in a row or not','sun','bronze',7,S=>days(S).length],
  ['month','Thirty days','Finish 30 days','sun','silver',30,S=>days(S).length],
  ['hundred','A hundred days','Finish 100 days','sun','gold',100,S=>days(S).length],
  ['back','Welcome back','Come back after a break','turn','bronze',1,S=>returns(S)],
  ['ch10','Ten chapters','Read 10 chapters','book','bronze',10,chapters],
  ['ch50','Fifty chapters','Read 50 chapters','book','silver',50,chapters],
  ['ch150','A shelf of chapters','Read 150 chapters','book','gold',150,chapters],
  ['whole','Cover to cover','Finish a book of the Bible','scroll','silver',1,(S,ch)=>Object.keys(S.read||{}).filter(b=>ch[b]&&Object.keys(S.read[b]).length>=ch[b]).length],
  ['gospel','One whole Gospel','Finish Matthew, Mark, Luke or John','scroll','gold',1,(S,ch)=>['MAT','MRK','LUK','JHN'].filter(b=>ch[b]&&Object.keys(S.read?.[b]||{}).length>=ch[b]).length],
  ['road4','On the road','Light 4 stops of the story','road','bronze',4,S=>stops(S).filter(s=>s.done).length],
  ['road16','The whole story','Light all 16 stops','road','gold',16,S=>stops(S).filter(s=>s.done).length],
  ['roots','Deep roots','Open 6 steps of your tree','leaf','bronze',6,grown],
  ['branch','In full leaf','Grow one branch to its end','leaf','silver',1,S=>TREE.filter(b=>opened(S,b.id)>=b.steps.length).length],
  ['tree','A tree by the water','Open every step of your tree','leaf','gold',23,grown],
  ['listen','Good listener','Hear 5 parts of a sermon','ear','bronze',5,S=>count(S,'m:')],
  ['answers','Quick to answer','Get 10 quiz questions right','tick','silver',10,S=>count(S,'q:')],
  ['finder','Treasure finder','Find 3 hidden treasures','gem','silver',3,S=>count(S,'t:')],
  ['together','Side by side','Finish a study with your group','two','gold',1,S=>S.got?.['a:group']?1:0],
  ['xmas','Christmas','Finish 3 days between 1 December and 6 January','star','event',3,S=>Math.max(best(S,y=>within(S,D(y,12,1),D(y+1,1,6))),best(S,y=>within(S,D(y-1,12,1),D(y,1,6))))],
  ['easter','Easter week','Finish 4 days between Palm Sunday and Easter','dawn','event',4,S=>best(S,y=>within(S,easter(y)-7,easter(y)))],
  ['pentecost','Pentecost','Finish the day of Pentecost','flame','event',1,S=>best(S,y=>within(S,easter(y)+49,easter(y)+49))]];
export const BADGES=L.map(([id,name,how,pic,metal,of])=>({id,name,how,pic,metal,of}));
export const badges=(S,ch={})=>L.map(([id,name,how,pic,metal,of,f])=>{const n=f(S,ch);return{id,name,how,pic,metal,of,have:Math.min(of,n),on:n>=of}});
/* what a badge brings along. The scenes are ones the app already paints: [colours, place] */
/* pic: the painting in look/. A banner without one waits for its picture: it is not offered, and where somebody wears it already they see a painting of the same mood */
const PIC={mist:'lake',dawn:'mountain',sea:'shore',desert:'desert',forest:'olive',night:'night',storm:'rain',rose:'dusk',gold:'road'};
export const picOf=s=>s.pic||PIC[s.mood]||'lake';
export const SCENES=[...BANNERS.map(([id,name,l])=>({id,name,mood:id,place:'',pic:PIC[id],lvl:l})),
  {id:'harbour',name:'Harbour',mood:'sea',place:'harbour',badge:'road4'},{id:'lamps',name:'Scroll room',mood:'gold',place:'scrolls',badge:'whole'},{id:'olives',name:'Olive grove',mood:'forest',place:'olives',badge:'branch'},{id:'heaven',name:'Above the clouds',mood:'dawn',place:'clouds',pic:'cloud',badge:'road16'},
  {id:'stable',name:'Stable at night',mood:'night',place:'stable',badge:'xmas'},{id:'snow',name:'Snowy street',mood:'night',place:'snowstreet',badge:'xmas'},{id:'garden',name:'Garden at dawn',mood:'dawn',place:'garden',badge:'easter'},{id:'upper',name:'Upper room',mood:'gold',place:'upper',badge:'pentecost'}];
export const FRAMES=[{id:'plain',name:'Plain'},{id:'bronze',name:'Bronze',badge:'week'},{id:'silver',name:'Silver',badge:'month'},{id:'gold',name:'Gold',badge:'hundred'},{id:'leaf',name:'Olive',badge:'branch'},{id:'holly',name:'Christmas',badge:'xmas'},{id:'dawn',name:'Easter',badge:'easter'},{id:'flame',name:'Pentecost',badge:'pentecost'}];
export const mayUse=(S,o,ch)=>o.badge?badges(S,ch).find(b=>b.id===o.badge).on:!o.lvl||level(S)>=o.lvl;
/* what the person chose, less anything they don't have */
export function profile(S,ch={}){const a=S.av||{},on=badges(S,ch).filter(b=>b.on).map(b=>b.id),f=FRAMES.find(f=>f.id===a.frame),s=SCENES.find(s=>s.id===a.banner);
  return{frame:f&&mayUse(S,f,ch)?f.id:'plain',scene:s&&mayUse(S,s,ch)?s.id:'mist',show:(a.show?.length?a.show:on.slice(-3)).filter(k=>on.includes(k)).slice(0,3)}}
/* a friend's choices come from outside: only what is in our own lists gets through */
export const readProfile=d=>({frame:FRAMES.some(f=>f.id===d?.f)?d.f:'plain',scene:SCENES.some(s=>s.id===d?.b)?d.b:'mist',show:(Array.isArray(d?.s)?d.s:[]).slice(0,3).filter(k=>BADGES.some(b=>b.id===k))});
export const sceneOf=id=>SCENES.find(s=>s.id===id)||SCENES[0];
