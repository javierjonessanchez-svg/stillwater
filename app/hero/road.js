// What the Journey tab is made of: the story, the growth tree and the events. No screens here, so every rule can be tested.
import {level} from './game.js';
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
   A step takes one point (one for every level) and reading its passage. It never changes the odds of a chest, and friends never see it. */
export const TREE=[
  {id:'wis',name:'Wisdom',color:'#ffcf6b',at:[[160,446],[140,382],[106,334],[116,262]],steps:[['JAS.1.2-8','Ask God for it'],['PRO.3.1-8','Trust Him with all your heart'],['ECC.3.1-14','A time for everything'],['JAS.3.13-18','Wisdom from above']]},
  {id:'kno',name:'Knowledge',color:'#6fc7ff',at:[[134,506],[78,486],[34,436],[46,364]],steps:[['PRO.2.1-8','Search like it’s treasure'],['PSA.19.7-14','Sweeter than honey'],['COL.1.9-14','Growing in knowing God'],['JHN.17.1-8','To know Him is life']]},
  {id:'cou',name:'Courage',color:'#ff7a59',at:[[234,414],[262,352],[246,284],[290,228]],steps:[['JOS.1.6-9','Be strong and courageous'],['PSA.27.1-6','Whom shall I fear?'],['DAN.3.13-18','Even if He does not'],['ACT.4.13-20','We cannot stop speaking']]},
  {id:'per',name:'Perseverance',color:'#8fe0b0',at:[[250,476],[306,446],[322,384],[338,322]],steps:[['ROM.5.1-5','Hope that holds'],['HEB.12.1-3','Eyes on Jesus'],['LAM.3.19-26','New every morning'],['2CO.4.7-18','Renewed day by day']]},
  {id:'sel',name:'Self-control',color:'#c6a2ff',at:[[126,566],[80,580],[32,552]],steps:[['1CO.9.24-27','Run to win'],['TIT.2.11-14','Taught by grace'],['GAL.5.16-25','Walk by the Spirit']]},
  {id:'kin',name:'Kindness',color:'#ff9fc0',at:[[262,536],[312,552],[352,510]],steps:[['RUT.2.8-12','Ruth and Boaz'],['LUK.10.30-37','The man by the road'],['EPH.4.29-32','As God forgave you']]}];
export const LOVE={id:'lov',name:'Love',color:'#ffffff',at:[[176,172]],steps:[['1CO.13.1-13','The greatest of these']]};
const has=(S,k)=>!!S.got?.['g:'+k];
export const grown=S=>[...TREE,LOVE].reduce((n,b)=>n+b.steps.filter((_,i)=>has(S,b.id+'.'+(i+1))).length,0);
export const points=S=>Math.max(0,level(S)-grown(S));
/* 'on', 'next' (its turn has come) or 'off' */
export const stepState=(S,id,i)=>{if(has(S,`${id}.${i}`))return'on';if(id==='lov')return TREE.every(b=>has(S,b.id+'.1'))?'next':'off';return i===1||has(S,`${id}.${i-1}`)?'next':'off'};
export const canGrow=S=>points(S)>0&&[...TREE,LOVE].some(b=>b.steps.some((_,i)=>stepState(S,b.id,i+1)==='next'));

/* ---------- events. Days are whole days since 1970, so there are no time zones in it ---------- */
const D=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
export function easter(y){const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,g=(8*b+13)/25|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return D(y,n/31|0,n%31+1)}
export function events(key){const[y,m,d]=key.split('-').map(Number),t=D(y,m,d),all=[];
  for(const Y of[y-1,y,y+1]){const e=easter(Y);all.push({id:'christmas',name:'Christmas',a:D(Y,12,1),b:D(Y+1,1,6)},{id:'easter',name:'Easter week',a:e-7,b:e},{id:'pentecost',name:'Pentecost',a:e+49,b:e+49})}
  return all.filter(v=>v.b>=t).sort((p,q)=>p.a-q.a).slice(0,2).map(v=>({...v,on:v.a<=t,left:v.b-t,wait:v.a-t}))}
