// node build.cjs -> app/saga.css. Shapes are written once here and spelled out for each job.
const fs=require('fs'),R=n=>+n.toFixed(1);
var box=(ox=0,oy=0,m=0,ob=0)=>{ // ox, oy, ob: how far the painted box sticks out left, above, below the element. m: mirrored
  const c=(p,px)=>px===0?`${R(p*100)}%`:p===0?`${R(px)}px`:`calc(${R(p*100)}% ${px<0?'-':'+'} ${R(Math.abs(px))}px)`;
  return{x:(p,px=0)=>{if(m){p=1-p;px=-px}return c(p,px+ox*(1-p))},y:(p,px=0)=>c(p,px+oy*(1-p)-ob*p)}};
/* the leaf: fine points at bottom left and top right, long sweeps at the other two. Curvature rises steadily into each point */
const D={a:.5,b:44,f:7,t:46,u:96};
const leafPath=(o,B=box(),first='from')=>{const{a,b,f,t,u}={...D,...o},{x,y}=B;return[`${first} ${x(0)} ${y(1)}`,
 `curve to ${x(0,f)} ${y(1,-t)} with ${x(0,f*.62)} ${y(1,-t*.2)} / ${x(0,f)} ${y(1,-t*.55)}`,`line to ${x(0,f)} ${y(0,b)}`,
 `curve to ${x(a)} ${y(0,f)} with ${x(0,f)} ${y(0,b*.42+f*.3)} / ${x(a*.34)} ${y(0,f)}`,`line to ${x(1,-u)} ${y(0,f)}`,
 `curve to ${x(1)} ${y(0)} with ${x(1,-u*.55)} ${y(0,f)} / ${x(1,-u*.2)} ${y(0,f*.62)}`,
 `curve to ${x(1,-f)} ${y(0,t)} with ${x(1,-f*.62)} ${y(0,t*.2)} / ${x(1,-f)} ${y(0,t*.55)}`,`line to ${x(1,-f)} ${y(1,-b)}`,
 `curve to ${x(1-a)} ${y(1,-f)} with ${x(1,-f)} ${y(1,-b*.42-f*.3)} / ${x(1-a*.34)} ${y(1,-f)}`,`line to ${x(0,u)} ${y(1,-f)}`,
 `curve to ${x(0)} ${y(1)} with ${x(0,u*.55)} ${y(1,-f)} / ${x(0,u*.2)} ${y(1,-f*.62)}`,'close']};
const leaf=(o={},B=box())=>`shape(${leafPath(o,B).join(', ')})`;
/* the vein: leaves the lower point, swells, and thins to nothing round the sweep. w = thickest. top: the edge light on the upper sweep */
const veinPath=(o,B=box(),first='from')=>{const{a,b,f,u,w=2.4}={...D,...o},{x,y}=B;return[`${first} ${x(0)} ${y(1)}`,
 `curve to ${x(0,u)} ${y(1,-f)} with ${x(0,u*.2)} ${y(1,-f*.62)} / ${x(0,u*.55)} ${y(1,-f)}`,`line to ${x(1-a)} ${y(1,-f)}`,
 `curve to ${x(1,-f)} ${y(1,-b)} with ${x(1-a*.34)} ${y(1,-f)} / ${x(1,-f)} ${y(1,-b*.42-f*.3)}`,
 `curve to ${x(1-a)} ${y(1,-f-w*.88)} with ${x(1,-f-w*.35)} ${y(1,-b*.42-f*.3-w*.35)} / ${x(1-a*.34)} ${y(1,-f-w*.7)}`,`line to ${x(0,u)} ${y(1,-f-w)}`,
 `curve to ${x(0)} ${y(1)} with ${x(0,u*.55)} ${y(1,-f-w)} / ${x(0,u*.2)} ${y(1,-f*.62-w*.7)}`,'close']};
const rimPath=(o,B=box(),first='from')=>{const{a,b,f,u,r=1.1}={...D,...o},{x,y}=B;return[`${first} ${x(0,f)} ${y(0,b)}`,
 `curve to ${x(a)} ${y(0,f)} with ${x(0,f)} ${y(0,b*.42+f*.3)} / ${x(a*.34)} ${y(0,f)}`,`line to ${x(1,-u)} ${y(0,f)}`,`curve to ${x(1)} ${y(0)} with ${x(1,-u*.55)} ${y(0,f)} / ${x(1,-u*.2)} ${y(0,f*.62)}`,
 `curve to ${x(1,-u)} ${y(0,f+r)} with ${x(1,-u*.2)} ${y(0,f*.62+r)} / ${x(1,-u*.55)} ${y(0,f+r)}`,`line to ${x(a)} ${y(0,f+r)}`,
 `curve to ${x(0,f)} ${y(0,b)} with ${x(a*.34)} ${y(0,f+r)} / ${x(0,f+r)} ${y(0,b*.42+f*.3+r)}`,'close']};
/* the stem: runs from the point above (g px higher) to this point, bowing out to the left by s, thickness w0 to w1 */
const stemPath=({g=13,s=8,w0=2.6,w1=2.6},B,first='from')=>{const{x,y}=B;return[`${first} ${x(0,-w0/2)} ${y(0,-g)}`,
 `curve to ${x(0,-s)} ${y(.5,-g/2)} with ${x(0,-w0/2)} ${y(.12,-g)} / ${x(0,-s)} ${y(.3,-g/2)}`,`curve to ${x(0,-w1/2)} ${y(1)} with ${x(0,-s)} ${y(.72,-g/2)} / ${x(0,-w1/2)} ${y(.9)}`,
 `line to ${x(0,w1/2)} ${y(1)}`,`curve to ${x(0,-s+w0*.7)} ${y(.5,-g/2)} with ${x(0,w1/2)} ${y(.88)} / ${x(0,-s+w0*.7)} ${y(.7,-g/2)}`,`curve to ${x(0,w0/2)} ${y(0,-g)} with ${x(0,-s+w0*.7)} ${y(.3,-g/2)} / ${x(0,w0/2)} ${y(.12,-g)}`,'close']};
const join=(...a)=>`shape(${a.flat().join(', ')})`;
module.exports={box,leaf,leafPath,veinPath,rimPath,stemPath,join,D};
const src=fs.readFileSync(__dirname+'/saga.src.css','utf8');
let css=src.replace(/\/\*(?! Saga)[\s\S]*?\*\//g,'').replace(/\$\{([\s\S]*?)\}\$/g,(_,e)=>eval(e)).replace(/\n\s*\n/g,'\n');
css=css.replace(/, (?=[a-z])/g,',').replace(/ \/ /g,'/').replace(/\b0%/g,'0').replace(/\n+/g,'\n').replace(/;}/g,'}');fs.writeFileSync(__dirname+'/app/saga.css',css);console.log(css.length,'bytes');
