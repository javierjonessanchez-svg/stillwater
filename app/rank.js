// Chooses what comes next in For You. Everything it learns stays with this person: on the phone, and in their own backup.
// Each card has traits (topic, part of the Bible, author, length, kind). Reactions nudge the weight of each trait. One card in five ignores them on purpose.
const PARTS=[[5,'Law'],[17,'History'],[22,'Poetry'],[39,'Prophets'],[43,'Gospels'],[44,'Acts'],[65,'Letters'],[66,'Revelation']],B='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
export const partOf=b=>PARTS.find(p=>B.indexOf(b)<p[0])[1];
/* the kinds of card and how often each may appear: at most `max` in the last `per` cards */
export const KINDS={verse:null,quote:{max:2,per:12},word:{max:1,per:9},plain:{max:2,per:11},story:{max:1,per:9},quiz:{max:1,per:8},pray:{max:1,per:16},sermon:{max:1,per:24},again:{max:1,per:14},need:{max:1,per:13}};
export function cards(pool,x={}){
  const T=pool.t,o=[],by=new Map(pool.v.map(x=>[x[0],x]));
  for(const[r,t,w,tp,a,q]of pool.v){const c={ref:r,key:r,kind:'verse',t,pop:w/99,topics:tp.map(i=>T[i]),a,q};o.push(c);if(q&&w>30)o.push({...c,key:'q:'+r,kind:'quote'})}
  for(const w of pool.w){const v=by.get(w[6]);if(v)o.push({ref:w[6],key:'w:'+w[0],kind:'word',t:v[1],pop:.4,topics:v[3].map(i=>T[i]),w})}
  const at=(ref,t,topics,rest)=>o.push({ref,t,topics,pop:.55,...rest});
  for(const[id,r,t,tp,hook,beats]of x.feed?.s||[])at(r,t,[tp],{key:'s:'+id,kind:'story',hook,beats});
  for(const[r,t,tp,q,a,b,c,n]of x.feed?.z||[])at(r,t,[tp],{key:'z:'+r,kind:'quiz',quiz:{q,a,o:[a,b,c],n}});
  for(const r in x.meaning||{}){const v=by.get(r);if(v)at(r,v[1],v[3].map(i=>T[i]),{key:'m:'+r,kind:'plain',plain:x.meaning[r][0],pop:v[2]/99})}
  for(const s of x.sermons||[])s.parts.forEach((p,i)=>at(s.ref,s.t||s.line,[s.topic],{key:`p:${s.id}.${i}`,kind:'sermon',sermon:{id:s.id,i,title:s.title,h:p.h,s:p.s,min:p.min}}));
  for(const[tp,r,t,line]of x.pray||[])at(r,t,[tp],{key:'y:'+tp.replace(/\W/g,''),kind:'pray',pray:line});
  // what someone said they're facing: its verses are marked, and missing ones are added
  for(const n of x.needs||[]){at(n.v.at(-1)[0],n.v.at(-1)[1],n.topics,{key:'n:'+n.id,kind:'need',need:{id:n.id,name:n.name,word:n.word},nd:n.name});const have=new Map(o.filter(c=>c.kind!=='need').map(c=>[c.ref,1]));for(const[r,t]of n.v){if(!t)continue;if(!have.has(r))o.push({ref:r,key:r,kind:'verse',t,pop:.5,topics:n.topics});for(const c of o)if(c.ref===r)c.nd||=n.name}}
  for(const c of o)c.f=traits(c);return o}
export function traits(c){const b=c.ref.slice(0,3),f=[['part:'+partOf(b),.7],['book:'+b,.5],['kind:'+c.kind,.8],['len:'+(c.t.length<80?'short':c.t.length<150?'medium':'long'),.35]];c.topics.forEach((t,i)=>f.push(['topic:'+t,i?.6:1]));if(c.kind==='quote')f.push(['author:'+c.a,.6]);return f}
export const fresh=()=>({w:{},n:0,seen:{},at:0});
/* two memories: what you've liked over months (m.w), and the mood of this sitting (mood), which fades within a dozen cards */
export const newMood=()=>({});
export const score=(m,c,mood={})=>Math.tanh(c.f.reduce((s,[k,x])=>s+((m.w[k]||0)+(mood[k]||0))*x,0));
export function feel(mood,c,r){for(const k in mood){mood[k]*=.86;if(Math.abs(mood[k])<.02)delete mood[k]}for(const[k,x]of c.f)if(!k.startsWith('len:'))mood[k]=Math.max(-.9,Math.min(.9,(mood[k]||0)+r*x*(k.startsWith('kind:')?.3:.38)))}
/* what a reaction is worth, -1 to 1 */
export const WORTH={like:1,save:1,share:1,study:.7,context:.6,listen:.5,finish:.9,answer:.5,back:.45,less:-1};
export const readTime=t=>1.4+t.length/16; // seconds, at an unhurried pace
export function dwell(sec,t){const r=Math.min(sec,60)/readTime(t);return r<.3?-.35:r<.7?-.08:r<2?.1:r<6?.25:.12} // very long usually means the phone was put down
export function learn(m,c,r,step=.22){
  const gap=r-score(m,c);for(const k in m.w){m.w[k]*=.998;if(Math.abs(m.w[k])<.004)delete m.w[k]}
  for(const[k,x]of c.f)m.w[k]=Math.max(-2,Math.min(2,(m.w[k]||0)+step*gap*x));m.n++;m.at=Date.now()}
export function saw(m,c,day){m.seen[c.key]=day;const k=Object.keys(m.seen);if(k.length>1500)k.sort((a,b)=>m.seen[a]-m.seen[b]).slice(0,300).forEach(x=>delete m.seen[x])}
export function next(m,all,recent,day,rnd=Math.random,mood={}){
  const last=recent.slice(-6),refs=new Set(recent.slice(-40).map(c=>c.ref)),since=recent.length-1-recent.findLastIndex(c=>c.kind!=='verse');
  // never two of the same special kind close together, and never more than two special cards in a row
  const full=new Set(Object.keys(KINDS).filter(k=>KINDS[k]&&recent.slice(-KINDS[k].per).filter(c=>c.kind===k).length>=KINDS[k].max)),run=recent.length>1&&recent.slice(-2).every(c=>c.kind!=='verse'),ok=c=>c.kind==='verse'||recent.length>0&&!run&&!full.has(c.kind);
  // opening cards and every third card after that: something to do or a story, so the rhythm never goes flat
  const want=recent.length===1?['story','quiz']:recent.length>1&&since>=2?Object.keys(KINDS).filter(k=>k!=='verse'):null;
  let pick=all.filter(c=>!refs.has(c.ref)&&!(day-m.seen[c.key]<45)&&ok(c));
  if(pick.length<40)pick=all.filter(c=>!refs.has(c.ref)&&ok(c)); // seen nearly everything: allow repeats
  const tired=k=>(m.w['kind:'+k]||0)+(mood['kind:'+k]||0)<-.3; // someone who keeps skipping a kind isn't made to sit through it
  if(want){const w=pick.filter(c=>want.includes(c.kind)&&!tired(c.kind));pick=w.length?w:pick.filter(c=>c.kind==='verse'||!tired(c.kind))}
  const kinds={};for(const c of pick)kinds[c.kind]=(kinds[c.kind]||0)+1;const lift={};for(const k in kinds)lift[k]=k==='verse'?0:.55*Math.log(1500/kinds[k])-2; // a kind with few cards still gets its turn
  const explore=recent.length%5===3,n=t=>last.filter(t).length;
  let best=null,top=-1e9;
  for(const c of pick){
    const b=c.ref.slice(0,3),noise=-Math.log(-Math.log(rnd()||1e-9)),tp=c.topics[0];
    let s=.9*c.pop+(explore?-.9*Math.abs(c.f.reduce((a,[k])=>a+Math.abs(m.w[k]||0),0)/c.f.length):2.6*score(m,c,mood));
    s-=(.8*n(x=>x.ref.slice(0,3)===b)+(recent.slice(-3).length>2&&recent.slice(-3).every(x=>x.ref.slice(0,3)===b)?9:0))+.5*n(x=>tp&&x.topics[0]===tp);
    if(want)s+=.42*lift[c.kind];
    if(c.nd)s+=c.kind==='need'?2.6:2.3-1.5*n(x=>x.nd); // about one card in four or five speaks to what they said they're facing
    s+=.42*noise;if(s>top){top=s;best=c}}
  return{...best,explore}}
export function why(m,c){if(c.kind==='again')return'You liked or saved this one. Trying to remember it is what makes it stay.';if(c.nd)return`You said this matters to you right now: ${c.nd.charAt(0).toLowerCase()+c.nd.slice(1)}.`;if(c.explore)return'Something a little different, so your feed doesn’t only repeat itself.';
  const f=c.f.map(([k,x])=>[k,(m.w[k]||0)*x]).filter(a=>a[1]>.05).sort((a,b)=>b[1]-a[1])[0];if(!f)return'It’s one of the verses the rest of the Bible points to most often.';
  const[k,v]=f[0].split(':');return{topic:`You often stay with verses about ${v==='Words of Jesus'?'what Jesus said':v.toLowerCase()}.`,part:`You often stay with ${v==='Law'?'the Law':v==='Poetry'?'the Psalms and other poetry':v==='Letters'?'the letters':v==='Gospels'?'the Gospels':v==='Prophets'?'the prophets':v}.`,book:'You often stay with this book.',kind:`You often stay with ${{need:'what you’re going through',verse:'verses on their own',quote:'comments from the old preachers',word:'Greek and Hebrew words',plain:'plain-English explanations',story:'stories',quiz:'quizzes',pray:'short prayers',sermon:'sermons'}[v]}.`,author:'You often stay with this author.',len:`You often stay with ${v} verses.`}[k]}
