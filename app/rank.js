// Chooses what comes next in For You. Everything it learns stays with this person: on the phone, and in their own backup.
// Each card has traits (topic, part of the Bible, author, length, kind). Reactions nudge the weight of each trait. One card in five ignores them on purpose.
const PARTS=[[5,'Law'],[17,'History'],[22,'Poetry'],[39,'Prophets'],[43,'Gospels'],[44,'Acts'],[65,'Letters'],[66,'Revelation']],B='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
export const partOf=b=>PARTS.find(p=>B.indexOf(b)<p[0])[1];
export function cards(pool){
  const T=pool.t,o=[],by=new Map(pool.v.map(x=>[x[0],x]));
  for(const[r,t,w,tp,a,q]of pool.v){const c={ref:r,key:r,kind:'verse',t,pop:w/99,topics:tp.map(i=>T[i]),a,q};o.push(c);if(q&&w>30)o.push({...c,key:'q:'+r,kind:'quote'})}
  for(const w of pool.w){const v=by.get(w[6]);if(v)o.push({ref:w[6],key:'w:'+w[0],kind:'word',t:v[1],pop:.4,topics:v[3].map(i=>T[i]),w})}
  for(const c of o)c.f=traits(c);return o}
export function traits(c){const b=c.ref.slice(0,3),f=[['part:'+partOf(b),.7],['book:'+b,.5],['kind:'+c.kind,.8],['len:'+(c.t.length<80?'short':c.t.length<150?'medium':'long'),.35]];c.topics.forEach((t,i)=>f.push(['topic:'+t,i?.6:1]));if(c.kind==='quote')f.push(['author:'+c.a,.6]);return f}
export const fresh=()=>({w:{},n:0,seen:{},at:0});
export const score=(m,c)=>Math.tanh(c.f.reduce((s,[k,x])=>s+(m.w[k]||0)*x,0));
/* what a reaction is worth, -1 to 1 */
export const WORTH={like:1,save:1,share:1,study:.7,context:.6,listen:.5,less:-1};
export const readTime=t=>1.4+t.length/16; // seconds, at an unhurried pace
export function dwell(sec,t){const r=Math.min(sec,60)/readTime(t);return r<.3?-.35:r<.7?-.08:r<2?.1:r<6?.25:.12} // very long usually means the phone was put down
export function learn(m,c,r,step=.22){
  const gap=r-score(m,c);for(const k in m.w){m.w[k]*=.998;if(Math.abs(m.w[k])<.004)delete m.w[k]}
  for(const[k,x]of c.f)m.w[k]=Math.max(-2,Math.min(2,(m.w[k]||0)+step*gap*x));m.n++;m.at=Date.now()}
export function saw(m,c,day){m.seen[c.key]=day;const k=Object.keys(m.seen);if(k.length>1500)k.sort((a,b)=>m.seen[a]-m.seen[b]).slice(0,300).forEach(x=>delete m.seen[x])}
export function next(m,all,recent,day,rnd=Math.random){
  const last=recent.slice(-6),refs=new Set(recent.slice(-40).map(c=>c.ref)),since=recent.length-1-recent.findLastIndex(c=>c.kind!=='verse');
  let pick=all.filter(c=>!refs.has(c.ref)&&!(day-m.seen[c.key]<45)&&(c.kind==='verse'||recent.length>1&&since>=2));
  if(pick.length<40)pick=all.filter(c=>!refs.has(c.ref)&&(c.kind==='verse'||since>=2)); // seen nearly everything: allow repeats
  const explore=recent.length%5===3,n=t=>last.filter(t).length;
  let best=null,top=-1e9;
  for(const c of pick){
    const b=c.ref.slice(0,3),noise=-Math.log(-Math.log(rnd()||1e-9)),tp=c.topics[0];
    let s=.9*c.pop+(explore?-.9*Math.abs(c.f.reduce((a,[k])=>a+Math.abs(m.w[k]||0),0)/c.f.length):2.6*score(m,c));
    s-=(.8*n(x=>x.ref.slice(0,3)===b)+(recent.slice(-3).length>2&&recent.slice(-3).every(x=>x.ref.slice(0,3)===b)?9:0))+.5*n(x=>tp&&x.topics[0]===tp);
    if(c.kind==='quote')s-=.6;if(c.kind==='word')s+=.6; // word cards are few, so they need the lift
    s+=.42*noise;if(s>top){top=s;best=c}}
  return{...best,explore}}
export function why(m,c){if(c.explore)return'Something a little different, so your feed doesn’t only repeat itself.';
  const f=c.f.map(([k,x])=>[k,(m.w[k]||0)*x]).filter(a=>a[1]>.05).sort((a,b)=>b[1]-a[1])[0];if(!f)return'It’s one of the verses the rest of the Bible points to most often.';
  const[k,v]=f[0].split(':');return{topic:`You often stay with verses about ${v==='Words of Jesus'?'what Jesus said':v.toLowerCase()}.`,part:`You often stay with ${v==='Law'?'the Law':v==='Poetry'?'the Psalms and other poetry':v==='Letters'?'the letters':v==='Gospels'?'the Gospels':v==='Prophets'?'the prophets':v}.`,book:'You often stay with this book.',kind:v==='verse'?'You often stay with verses on their own.':v==='quote'?'You often stay with comments from the old preachers.':'You often stay with Greek and Hebrew words.',author:'You often stay with this author.',len:`You often stay with ${v} verses.`}[k]}
