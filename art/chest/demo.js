import {chest,openChest,TIERS,KINDS,CSS} from './chest.js';
import {icon,draw,CSS as AV} from '../loot/avatar.js';
import {item} from '../style/impact/impact.js';
import {paintScene} from './demo/scene.js';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search);
const ITEMS={common:['jar','Water jar','Still cool, right to the last drop.'],rare:['harp','Harp','Small strings, big songs.'],epic:['stormSpear','Spear of the Storm','You hear it before you see it.'],legendary:['crown','Simple crown','Heavier than it looks. Wear it kindly.'],ultra:['fireSword','Sword of Living Fire','It burns, and it never burns out.']};
document.head.append(Object.assign(document.createElement('style'),{textContent:CSS+AV}));
let kind=q.get('kind')||'traveller';
for(const id in KINDS){const b=document.createElement('button');b.innerHTML=chest(id,{w:110})+KINDS[id].name;b.onclick=()=>{kind=id;mark()};b.dataset.id=id;$('#kinds').append(b)}
const pic=id=>/fireSword|stormSpear/.test(id)?`<svg viewBox="0 0 1010 1010" width="200" height="200"><g transform="rotate(38 505 505) translate(325 0)">${item(id,{w:360})}</g></svg>`:icon(id);
const mark=()=>document.querySelectorAll('#kinds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===kind));mark();
const moods=['dawn','gold','mist','night','sea','rose','storm','forest','desert'];$('#mood').innerHTML=moods.map(m=>`<option>${m}</option>`).join('');$('#mood').value=q.get('mood')||'dawn';
const lake=()=>{if(q.get('bg')){document.body.style.background=q.get('bg');$('#lake').hidden=true;return}paintScene($('#lake'),innerWidth,innerHeight,'demo',$('#mood').value)};lake();$('#mood').onchange=lake;addEventListener('resize',lake);
async function play(tier,k=kind){const host=$('#host'),[id,name,line]=ITEMS[tier];host.hidden=false;await openChest(host,{kind:k,tier,art:q.get('av')?draw({hand:id},{w:200}):pic(id),name,line,sound:$('#snd').checked,...($('#calm').checked?{calm:true}:{})});host.hidden=true;window.done=(window.done||0)+1}
window.play=play;
for(const[id,t]of Object.entries(TIERS)){const b=document.createElement('button');b.textContent=t.name;b.onclick=()=>play(id);$('nav').append(b)}
