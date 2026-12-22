import test from 'node:test';import assert from 'node:assert';import {lookOf,setSeason} from '../app/scene.js';
const T=['Peace','Hope','Strength','Love','Grief','Faith','Prayer','Joy','Wisdom'];
for(const season of['','christmas'])test('the feed never repeats itself '+(season||'in an ordinary week'),()=>{setSeason(season);const l=[],n={};
  for(let i=0;i<600;i++){const k=lookOf('v'+i*7,[T[i*5%9]],l);if(k.place)assert(!l.slice(-9).some(x=>x.place===k.place),k.place+' again at '+i);else assert(l.at(-1)?.place!=='','two landscapes in a row at '+i);assert.notEqual(k.mood,l.at(-1)?.mood);l.push(k);n[k.place]=(n[k.place]||0)+1}
  assert(Object.keys(n).length>=(season?21:20),'most places turn up');assert(n['']<200,'landscapes '+n[''])});
test('the same card in the same spot always looks the same',()=>{const b=[{mood:'sea',place:'deep'}];assert.deepEqual(lookOf('JHN.3.16verse',['Love'],b),lookOf('JHN.3.16verse',['Love'],b))});
