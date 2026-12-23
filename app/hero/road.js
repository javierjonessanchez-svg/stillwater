// What the Journey tab is made of: the story, the growth tree and the events. No screens here, so every rule can be tested.
/* The Bible's own story in order. A stop lights up when its chapters have been read in the Bible, so the only way along the road is reading. */
export const STORY=[
  ['begin','garden dawn','In the beginning','God makes the world, and people turn away from Him.','GEN.1 GEN.2 GEN.3'],
  ['flood','deep storm','The flood','God judges the earth, and saves Noah’s family through the water.','GEN.6 GEN.7 GEN.8 GEN.9'],
  ['abraham','stars night','A promise to Abraham','God promises a childless man more descendants than the stars.','GEN.12 GEN.15 GEN.22'],
  ['joseph','wheat gold','Joseph in Egypt','His brothers sell him. God uses it to save many lives.','GEN.37 GEN.41 GEN.45 GEN.50'],
  ['exodus','redsea sea','Out of Egypt','God hears His people, and brings them out through the sea.','EXO.3 EXO.12 EXO.14'],
  ['sinai','clouds gold','The mountain','God gives His law, and shows Moses who He is.','EXO.19 EXO.20 EXO.34'],
  ['jordan','rooftops desert','Into the land','God leads Joshua and the people across the Jordan.','JOS.1 JOS.3 JOS.6'],
  ['david','fold dawn','A shepherd becomes king','God looks at the heart, and promises David a throne that lasts.','1SA.16 1SA.17 2SA.7'],
  ['elijah','cypress mist','Elijah','God feeds a prophet by a brook, answers with fire, and speaks in a whisper.','1KI.17 1KI.18 1KI.19'],
  ['exile','window night','Far from home','Jerusalem falls. God stays with His people in Babylon.','2KI.25 DAN.1 DAN.3 DAN.6'],
  ['return','market gold','Home again','The people come back, rebuild, and hear God’s word read aloud.','EZR.1 EZR.3 NEH.8'],
  ['born','stable night','Jesus is born','The King comes as a baby, and shepherds hear it first.','LUK.1 LUK.2 MAT.2'],
  ['teach','harbour sea','Jesus teaches and heals','He calms storms, welcomes sinners and raises the dead.','MAT.5 MRK.4 LUK.15 JHN.11'],
  ['risen','olives dawn','The cross and the empty tomb','Jesus dies for our sins, and on the third day He rises.','JHN.19 JHN.20 LUK.24'],
  ['sent','upper gold','Good news for everyone','The Holy Spirit comes, and the message goes out to the nations.','ACT.2 ACT.9 ACT.16'],
  ['new','clouds dawn','All things new','God lives with His people, and wipes every tear away.','REV.1 REV.21 REV.22']]
  .map(([id,pic,name,line,ch])=>({id,pic:pic.split(' '),name,line,ch:ch.split(' ')}));
const readIt=(S,k)=>{const[b,c]=k.split('.');return!!S.read?.[b]?.[c]};
export const stops=S=>STORY.map(s=>{const left=s.ch.filter(k=>!readIt(S,k));return{...s,left,have:s.ch.length-left.length,done:!left.length}});
/* where they are: the first stop that isn't finished */
export const here=S=>stops(S).find(s=>!s.done)||null;

/* The growth tree, after 2 Peter 1:5-7. Faith is the root: a gift, always open and never scored. Love is the crown.
   Reading grows it, quietly. Every verse about a branch's themes counts once, and nobody sees the count. When there is enough, a coin for that
   branch turns up a day or more later, and a coin opens a step. A step shows only a clue; its passage is told once it is open. Reading the passage
   a clue points at counts five times, so working it out pays. Friends never see the tree, and it never changes the odds of a chest.
   Only six totals and the coins are kept with the account. Which verses they were stays on the phone (see tally in app.js). */
export const TREE=[
  {id:'wis',gives:{wis:3,cou:1},name:'Wisdom',themes:['Wisdom', 'Speech'],color:'#ffcf6b',at:[[160,446],[140,382],[106,334],[116,262]],steps:[['1KI.3.5-12','Solomon asks for wisdom','A young king could have asked for riches. What he asked for, anyone may ask for.'],['PRO.3.1-8','Trust Him with all your heart','Hold the map loosely. Someone else knows where the road goes.'],['ECC.3.1-14','A time for everything','Planting, uprooting, weeping, laughing. A preacher kept a list.'],['JAS.3.13-18','Wisdom from above','There are two kinds of clever. One of them makes peace.']]},
  {id:'kno',gives:{wis:2,foc:2},name:'Knowledge',themes:['Words of Jesus', 'Creation', 'Salvation', 'Holy Spirit'],color:'#6fc7ff',at:[[134,506],[78,486],[34,436],[46,364]],steps:[['PRO.2.1-8','Search like it’s treasure','Dig as if silver were under your feet.'],['PSA.19.7-14','Sweeter than honey','The night sky preaches first. Then something sweeter than honey.'],['COL.1.9-14','Growing in knowing God','A prisoner prayed this for people he had never met.'],['JHN.17.1-8','To know Him is life','On His last evening He looked up, and said what life is.']]},
  {id:'cou',gives:{cou:3,str:1},name:'Courage',themes:['Courage', 'Strength', 'Faith'],color:'#ff7a59',at:[[234,414],[262,352],[246,284],[290,228]],steps:[['JOS.1.6-9','Be strong and courageous','A river ahead, a great leader gone, and one command said three times.'],['PSA.27.1-6','Whom shall I fear?','A singer with enemies all round asks a question with no good answer.'],['DAN.3.13-18','Even if He does not','Three friends, one furnace, and the words “even if”.'],['ACT.4.13-20','We cannot stop speaking','Fishermen in front of a court, and they won’t be quiet.']]},
  {id:'per',gives:{end:3,str:1},name:'Perseverance',themes:['Hope', 'Peace', 'Joy', 'Grief'],color:'#8fe0b0',at:[[250,476],[306,446],[322,384],[338,322]],steps:[['ROM.5.1-5','Hope that holds','A chain with four links. It begins with trouble and ends with hope.'],['HEB.12.1-3','Eyes on Jesus','A race, a crowd in the stands, and one place to look.'],['LAM.3.19-26','New every morning','In the saddest book, on the darkest page, morning comes.'],['2CO.4.7-18','Renewed day by day','Treasure kept in clay jars. Knocked down, not finished.']]},
  {id:'sel',gives:{foc:3,end:1},name:'Self-control',themes:['Obedience', 'Humility', 'Prayer', 'Speech'],color:'#c6a2ff',at:[[126,566],[80,580],[32,552]],steps:[['1CO.9.24-27','Run to win','Every runner runs. One trains for a crown that won’t wilt.'],['TIT.2.11-14','Taught by grace','A teacher called grace, and the small word it teaches.'],['GAL.5.16-25','Walk by the Spirit','Two lists. One is called works, the other is called fruit.']]},
  {id:'kin',gives:{hea:3,cou:1},name:'Kindness',themes:['Love', 'Forgiveness', 'Gratitude', 'Justice'],color:'#ff9fc0',at:[[262,536],[312,552],[352,510]],steps:[['RUT.2.8-12','Ruth and Boaz','A field at harvest, a foreigner, and a man who noticed.'],['LUK.10.30-37','The man by the road','Two walked past. The one who stopped was the one nobody expected.'],['EPH.4.29-32','As God forgave you','Put six heavy things down. Pick three gentle ones up.']]}];
export const LOVE={id:'lov',gives:{hea:5,str:2,wis:2,cou:2,end:2,foc:2},name:'Love',color:'#ffffff',at:[[176,172]],steps:[['1CO.13.1-13','The greatest of these','You could speak like an angel and still be a noisy gong without it.']]};
const has=(S,k)=>!!S.got?.['g:'+k];
export const opened=(S,id)=>[...TREE,LOVE].find(b=>b.id===id).steps.filter((_,i)=>has(S,`${id}.${i+1}`)).length;
export const grown=S=>[...TREE,LOVE].reduce((n,b)=>n+opened(S,b.id),0);
/* how many verses each step takes, and which branches a verse belongs to */
export const NEED=[12,20,30,40];const upTo=n=>NEED.slice(0,n).reduce((a,b)=>a+b,0);
export const branchesOf=topics=>TREE.filter(b=>b.themes.some(t=>topics.includes(t))).map(b=>b.id);
/* coins: got['n:wis.1'] is the first Wisdom coin, with the day it turned up. S.due holds the ones on their way: {'wis.2': day} */
export const coins=(S,id)=>Object.keys(S.got||{}).filter(k=>k.startsWith(`n:${id}.`)).length;
export const purse=(S,id)=>Math.max(0,coins(S,id)-opened(S,id));
/* Call after reading and when the app opens. A full count puts a coin on its way: the very first comes the next time they look, the others one to three days later. */
export function plan(S,today,rnd=Math.random){S.due??={};for(const b of TREE)for(let i=1;i<=b.steps.length;i++){const k=`${b.id}.${i}`;if((S.vir?.[b.id]||0)<upTo(i))break;if(S.got?.['n:'+k]||S.due[k])continue;const first=!Object.keys(S.got||{}).some(k=>k.startsWith('n:'))&&!Object.keys(S.due).length;S.due[k]=first?today:today+1+Math.floor(rnd()*3)}}
/* one coin at a time, never two at once */
export function collect(S,today){for(const k of Object.keys(S.due||{}))if(S.got?.['n:'+k])delete S.due[k];const k=Object.keys(S.due||{}).filter(k=>S.due[k]<=today).sort((a,b)=>S.due[a]-S.due[b])[0];if(!k)return null;(S.got??={})['n:'+k]=today;delete S.due[k];return TREE.find(b=>b.id===k.split('.')[0])}
/* is this verse one a clue points at? Then it counts five times */
const refs=TREE.flatMap(b=>b.steps.map(([r])=>{const[k,c,v]=r.split('.'),[a,z]=v.split('-').map(Number);return{id:b.id,k,c:+c,a,z}}));
export const hinted=ref=>{const[k,c,v]=ref.split('.');return refs.filter(r=>r.k===k&&r.c===+c&&+v>=r.a&&+v<=r.z).map(r=>r.id)};
export function add(S,ref,topics){const h=hinted(ref),to=new Set([...branchesOf(topics),...h]);if(!to.size)return false;S.vir??={};for(const b of to)S.vir[b]=(S.vir[b]||0)+(h.includes(b)?5:1);return true}
/* what the steps add up to, for the character. Not on any screen yet. Later steps give more. */
export function powers(S){const o={str:0,wis:0,cou:0,end:0,foc:0,hea:0};for(const b of[...TREE,LOVE])for(let i=1;i<=b.steps.length;i++)if(has(S,`${b.id}.${i}`))for(const k in b.gives)o[k]+=b.gives[k]*i;return o}
/* 'on', 'next' (its turn has come) or 'off' */
export const stepState=(S,id,i)=>has(S,`${id}.${i}`)?'on':id==='lov'?TREE.every(b=>opened(S,b.id)>=2)?'next':'off':i===opened(S,id)+1?'next':'off';
export const canOpen=(S,id)=>id==='lov'?stepState(S,id,1)==='next':purse(S,id)>0&&opened(S,id)<TREE.find(b=>b.id===id).steps.length;
export const canGrow=S=>[...TREE,LOVE].some(b=>canOpen(S,b.id));
export const cleanDue=d=>{const o={};if(d&&typeof d==='object')for(const k in d)if(/^[a-z]{3}\.\d$/.test(k)&&TREE.some(b=>b.id===k.slice(0,3)&&+k[4]>=1&&+k[4]<=b.steps.length)&&Number.isInteger(d[k])&&d[k]>0)o[k]=d[k];return o};
export const cleanVir=d=>{const o={};if(d&&typeof d==='object')for(const b of TREE)if(Number.isInteger(d[b.id])&&d[b.id]>0)o[b.id]=Math.min(5e3,d[b.id]);return o};

/* ---------- events. Days are whole days since 1970, so there are no time zones in it ---------- */
const D=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
export function easter(y){const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,g=(8*b+13)/25|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return D(y,n/31|0,n%31+1)}
export function events(key){const[y,m,d]=key.split('-').map(Number),t=D(y,m,d),all=[];
  for(const Y of[y-1,y,y+1]){const e=easter(Y);all.push({id:'christmas',name:'Christmas',a:D(Y,12,1),b:D(Y+1,1,6)},{id:'easter',name:'Easter week',a:e-7,b:e},{id:'pentecost',name:'Pentecost',a:e+49,b:e+49})}
  return all.filter(v=>v.b>=t).sort((p,q)=>p.a-q.a).slice(0,2).map(v=>({...v,on:v.a<=t,left:v.b-t,wait:v.a-t}))}
