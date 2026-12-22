import {Viewer,loadBin,loadTex,svgTex,BufferGeometry,BufferAttribute,Vector3} from './main.js';
import {faceSVG,FACES} from './faces.js';
/* colours: [lit, shadow, second, edge/trim, outline] — recolouring an item is five numbers, not a download */
const M={
 suit:v=>v.mat('SUIT',{col:'#343a4c',shd:'#1d1f2e',tile:3,line:'#0e0e18'}),
 plain:v=>v.mat('SUIT',{col:'#ecdec3',shd:'#b5968a',tile:0,line:'#3a2622'}),
 linen:v=>v.mat('LINEN',{def:['CLOTH','HEM'],two:1,col:'#efe2c8',shd:'#b99a8c',edge:'#2f7f86',line:'#4a2f2c',tile:1.4}),
 cloak:v=>v.mat('LINEN',{def:['CLOTH','HEM'],two:1,col:'#2f7480',shd:'#1c4257',edge:'#e0a94e',line:'#0e1c2a',tile:1.4}),
 weave:v=>v.mat('WEAVE',{col:'#b8452f',col2:'#e9b85a',line:'#3a1512',hem:1,tile:2}),
 leather:v=>v.mat('LEATHER',{col:'#8a5230',shd:'#522a22',col2:'#a86a3c',line:'#25100e',tile:2}),
 boot:v=>v.mat('LEATHER',{col:'#2a2730',shd:'#17151f',col2:'#38333c',line:'#0b090e',tile:2}),
 wood:v=>v.mat('WOOD',{col:'#a5713f',col2:'#7f4f2c',shd:'#5f3826',line:'#2a1410'}),
 gold:v=>v.mat('METAL',{col:'#b9792f',col2:'#f2c868',shd:'#6a3526',line:'#22100c'}),
 basalt:v=>v.mat('BASALT',{col:'#303341',shd:'#171722',col2:'#3b3f50',edge:'#626c88',line:'#08070c',tile:2.0}),
 emit:v=>v.mat('EMIT',{col:'#ffe9a8',col2:'#ff9a2a',line:'#7a1c08',glow:1.5}),
 cape:v=>v.mat('CAPE',{def:['CLOTH'],two:1,col:'#8f1f26',shd:'#4a1022',edge:'#3a0f1c',line:'#16060c',tile:1.2})};
const HAIR={dark:{col:'#33211c',shd:'#190f13',col2:'#4a3024',edge:'#8a5f45',line:'#0c0608',lineK:.6},brown:{col:'#4a2c20',shd:'#28161a',col2:'#7a4a2e',edge:'#bd8152',line:'#160a0a'}};
const fireGeo=()=>{const g=new BufferGeometry;g.setAttribute('position',new BufferAttribute(new Float32Array([-.19,-.12,-.02,.19,-.12,-.02,-.19,1.42,-.02,.19,1.42,-.02]).map((x,i)=>i%3==0?Math.sign(x)*.19:x),3));g.setIndex([0,1,2,1,3,2]);return g};
export class Character{
  constructor(v,base){this.v=v;this.b=base;this.m={}}
  async init(){this.v.u.rock.value=await loadTex(this.b+'rock.webp',1)}
  mat(n){return this.m[n]||=M[n](this.v)}
  async person(who,o={}){const v=this.v,F={...FACES[who],...o.face};this.who=who;
    const sk=v.mat('SKIN',{col:F.skin,shd:F.shade,line:F.fold}),fm=v.mat('FACE',{col:F.skin,shd:F.shade,line:F.fold,map:await svgTex(faceSVG(F)),mapB:await svgTex(faceSVG(F,1))}),hr=v.mat('HAIR',HAIR[o.hair||(who=='man'?'dark':'brown')]);
    const [b,h]=await Promise.all([loadBin(`${this.b}${who}-body.bin`),loadBin(`${this.b}${who}-hair.bin`)]);v.clear('body');v.clear('hair');
    this.gloved=!!o.gloves;
    for(const {h:x,g} of b){if(o.hide?.includes(x.n))continue;v.add('body',g,x.m=='face'?fm:x.n=='hands'&&o.gloves?this.mat('boot'):x.m=='skin'?sk:this.mat(x.m=='suit'&&o.plain?'plain':x.m))}
    for(const {g} of h)v.add('hair',g,hr)}
  async wear(slot,file){const v=this.v;v.clear(slot);if(slot=='hand'){v.u.fireOn.value=0;v.fireL=null}if(!file)return;
    for(const {h,g} of await loadBin(this.b+file+'.bin')){const m=h.hem?(this.m[h.m+h.hem]||=(()=>{const x=M[h.m](v);x.uniforms.hem.value=h.hem;return x})()):this.mat(h.m);v.add(slot,g,m,{noShadow:h.m=='wood'});
      if(h.fire){const A=new Vector3(...h.fire.A),B=new Vector3(...h.fire.B);v.fireL=A.clone().lerp(B,.45);v.u.fireOn.value=1;v.addFire(slot,{A:{value:A},B:{value:B},LEN:{value:h.fire.L},hw:{value:.014},wid:{value:1},seed:{value:0}},fireGeo());v.addEmbers(slot,70)}}}
}
export const LOOKS={
  man:{who:'man',o:{gloves:1,hide:['feet']},wear:{body2:'man-armour',back:'man-cape',hand:'man-sword'}},
  woman:{who:'woman',o:{plain:1},wear:{body2:'woman-tunic',waist:'woman-belt',back:'woman-cloak',feet:'woman-sandals',hand:'woman-staff'}},
  mix:{who:'man',o:{plain:1},wear:{body2:'man-tunic-w',waist:'man-belt-w',back:'man-cloak-w',feet:'man-sandals-w',hand:'man-sword'}}};
export async function dress(c,k){const L=LOOKS[k],v=c.v;for(const s in v.parts)v.clear(s);await c.person(L.who,L.o);await Promise.all(Object.entries(L.wear).map(([s,f])=>c.wear(s,f)))}
export {Viewer};
