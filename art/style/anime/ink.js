// Drawing kit: smooth curves, tapered ink, cel shading. Everything becomes filled shapes; no uniform strokes.
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((n,i)=>Math.max(0,Math.min(255,Math.round(n+(b[i]-n)*t))).toString(16).padStart(2,'0')).join('')};
const r1=v=>Math.round(v*10)/10;
const S={xf:null,uid:0,rim:'#9fc4ff',rimW:1,step:7,defs:''};
export const st=S;
export const uid=()=>'sa'+(S.uid++).toString(36);
/* "x,y x,y! ..." (! = sharp corner) -> points, passed through the current body fit */
export const P=s=>typeof s!=='string'?s:s.trim().split(/\s+/).map(t=>{const c=t.endsWith('!'),[x,y]=(c?t.slice(0,-1):t).split(',').map(Number);const q=S.xf?S.xf(x,y):[x,y];return{x:q[0],y:q[1],c}});
const L=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)||1e-6,U=(a,b)=>{const l=L(a,b);return[(b.x-a.x)/l,(b.y-a.y)/l]};
/* sample a smooth curve through points; each sample carries its unit normal */
export function run(s,closed){const p=P(s),n=p.length,out=[],D=[];
 for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];if(b.c||(!closed&&(i===0||i===n-1))){D.push(null);continue}
  const u=U(a,b),v=U(b,c),l1=L(a,b),l2=L(b,c);let x=u[0]*l2+v[0]*l1,y=u[1]*l2+v[1]*l1,m=Math.hypot(x,y)||1;D.push([x/m,y/m])}
 const m=closed?n:n-1;
 for(let i=0;i<m;i++){const a=p[i],b=p[(i+1)%n],u=U(a,b),l=L(a,b);let d=D[i],e=D[(i+1)%n];const refl=w=>{const k=2*(w[0]*u[0]+w[1]*u[1]);return[k*u[0]-w[0],k*u[1]-w[1]]};
  if(!d&&!e)d=e=u;else if(!d)d=refl(e);else if(!e)e=refl(d);
  const c1=[a.x+d[0]*l*.36,a.y+d[1]*l*.36],c2=[b.x-e[0]*l*.36,b.y-e[1]*l*.36],k=(!D[i]&&!D[(i+1)%n]&&d===u)?Math.max(1,Math.ceil(l/(S.step*3))):Math.max(2,Math.ceil(l/S.step));
  for(let j=0;j<k;j++){const t=j/k,q=1-t;out.push({x:q*q*q*a.x+3*q*q*t*c1[0]+3*q*t*t*c2[0]+t*t*t*b.x,y:q*q*q*a.y+3*q*q*t*c1[1]+3*q*t*t*c2[1]+t*t*t*b.y,c:j===0&&(a.c||false)})}}
 if(!closed)out.push({x:p[n-1].x,y:p[n-1].y});
 const N=out.length;let len=0;
 for(let i=0;i<N;i++){const a=out[closed?(i+N-1)%N:Math.max(0,i-1)],b=out[closed?(i+1)%N:Math.min(N-1,i+1)],u=U(a,b);out[i].n=[u[1],-u[0]];if(i)len+=L(out[i-1],out[i]);out[i].s=len}
 out.len=len;return out}
/* polyline -> smooth compact relative path; corners kept */
export function pd(q,closed=true){const n=q.length;if(n<2)return'';let X=0,Y=0,o='';const mv=(x,y)=>{X=r1(x);Y=r1(y);o+=`M${X} ${Y}`},
  f=(a,b)=>{const s=r1(a)+'',t=r1(b)+'';return s+(t[0]==='-'?t:' '+t)},
  ln=(x,y)=>{o+='l'+f(x-X,y-Y);X=r1(X+r1(x-X));Y=r1(Y+r1(y-Y))},qd=(a,b,x,y)=>{o+='q'+f(a-X,b-Y)+' '+f(x-X,y-Y);X=r1(X+r1(x-X));Y=r1(Y+r1(y-Y))};
 const M=(a,b)=>[(a.x+b.x)/2,(a.y+b.y)/2];
 if(closed){const s=M(q[n-1],q[0]);mv(...s);for(let i=0;i<n;i++){const a=q[i],m=M(a,q[(i+1)%n]);if(a.c){ln(a.x,a.y);ln(...m)}else qd(a.x,a.y,...m)}return o+'z'}
 mv(q[0].x,q[0].y);for(let i=1;i<n-1;i++){const m=M(q[i],q[i+1]);qd(q[i].x,q[i].y,...m)}ln(q[n-1].x,q[n-1].y);return o}
const area=q=>{let a=0;for(let i=0,n=q.length;i<n;i++){const b=q[(i+1)%n];a+=q[i].x*b.y-b.x*q[i].y}return a};
/* widths: [..] spread over the length, eased */
const prof=(w,t)=>{if(typeof w==='function')return w(t);const k=t*(w.length-1),i=Math.min(w.length-2,Math.floor(k)),f=k-i,e=f*f*(3-2*f);return w[i]+(w[i+1]-w[i])*e};
/* ribbon: a shape that follows a centre line with changing width. side 0 centre, 1 right of travel, -1 left. Used for hair, folds, ink, fingers, flame. */
export function rib(s,w,{side=0,round=false}={}){const q=Array.isArray(s)&&s[0].n?s:run(s),a=[],b=[],l=q.len||1;
 q.forEach((p,i)=>{const h=prof(w,p.s/l),u=h*(side?(side>0?0:1):.5),v=h*(side?(side>0?1:0):.5);a.push({x:p.x+p.n[0]*u,y:p.y+p.n[1]*u});b.push({x:p.x-p.n[0]*v,y:p.y-p.n[1]*v})});
 const e=q[q.length-1],f=q[0],we=prof(w,1),wf=prof(w,0);let end=[],st=[];
 if(round){end=[{x:e.x-e.n[1]*we*.5,y:e.y+e.n[0]*we*.5}];st=[{x:f.x+f.n[1]*wf*.5,y:f.y-f.n[0]*wf*.5}]}else{if(we<1.2){a.pop();b.pop();end=[{x:e.x,y:e.y,c:true}]}else{a[a.length-1].c=b[b.length-1].c=true}if(wf<1.2){a.shift();b.shift();st=[{x:f.x,y:f.y,c:true}]}else a[0].c=b[0].c=true}
 return[...a,...end,...b.reverse(),...st]}
export const path=(d,f,x='')=>`<path d="${d}" fill="${f}"${x}/>`;
/* one tapered pen line */
export const ink=(s,c,w=2,o={})=>path(pd(rib(s,Array.isArray(w)?w:[.2,w,w*.75,.2],o)),c,o.x||'');
export const fill=(s,c,x='')=>path(pd(Array.isArray(s)&&!s[0].n&&s[0].y!==undefined&&s.raw!==false?s:run(s,true)),c,x);
/* band along an outline, facing a direction: rim light, core shadow */
function band(q,dir,w,th=.25,sg=1){let o='',cur=[];const n=q.length,val=p=>{const d=(p.n[0]*dir[0]+p.n[1]*dir[1])*sg;return d>th?Math.min(1,(d-th)/(1-th)*1.6):0};
 let s0=0;while(s0<n&&val(q[s0])>0)s0++;if(s0===n)s0=0;
 const flush=()=>{if(cur.length>3)o+=pd([...cur.map(p=>({x:p.x+p.n[0]*sg*.5,y:p.y+p.n[1]*sg*.5})),...cur.map((p,i)=>{const e=Math.sin(Math.PI*Math.min(1,Math.max(.0,i/(cur.length-1))));return{x:p.x-p.n[0]*sg*w*p.v*Math.min(1,e*1.7),y:p.y-p.n[1]*sg*w*p.v*Math.min(1,e*1.7)}}).reverse()]);cur=[]};
 for(let i=0;i<=n;i++){const p=q[(s0+i)%n],v=val(p);if(v>0)cur.push({...p,v});else flush()}flush();return o}
/* outline with pen pressure: heavier away from the light and where forms turn under */
export function outline(q,w,c){const sg=area(q)>0?1:-1,n=q.length,a=[],b=[];q.forEach((p,i)=>{const d=(p.n[0]*.45+p.n[1]*.89)*sg,h=w*(.62+.5*d+.2*Math.sin(p.s*.045+q[0].x)),k=Math.max(w*.2,h);a.push({x:p.x+p.n[0]*sg*k*.62,y:p.y+p.n[1]*sg*k*.62,c:p.c});b.push({x:p.x-p.n[0]*sg*k*.38,y:p.y-p.n[1]*sg*k*.38,c:p.c})});return path(pd(a)+pd(b.reverse()),c)}
export function grad(c,dir='v'){const id=uid();if(c.r){S.defs+=`<radialGradient id="${id}"${c.u?` gradientUnits="userSpaceOnUse"`:''} cx="${c.r[0]}" cy="${c.r[1]}" r="${c.r[2]}">${stops(c.s)}</radialGradient>`}else{const[x1,y1,x2,y2]=c.l||[0,0,0,1],u=c.u?' gradientUnits="userSpaceOnUse"':'';S.defs+=`<linearGradient id="${id}"${u} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(c.s||c)}</linearGradient>`}return`url(#${id})`}
const stops=a=>a.map((s,i)=>{const[c,o,at]=Array.isArray(s)?s:[s,1];return`<stop offset="${at??r1(i/(a.length-1)*100)/100}" stop-color="${c}"${o<1?` stop-opacity="${o}"`:''}/>`}).join('');
/* A cel-shaded part.
 m:{f fill,s shadow,d deep,h light,l line}; o.sh/o.dp/o.hi arrays of shapes; o.fold arrays of [path,width(s),side]; o.core width of automatic shadow side; o.rim; o.k ink; o.lines */
export function part(s,m,o={}){const q=Array.isArray(s)&&s[0].n?s:(typeof s==='string'?run(s,true):norm(s)),id=uid(),d=pd(q),sg=area(q)>0?1:-1,T=x=>x;
 S.defs+=`<clipPath id="${id}"><path d="${d}"/></clipPath>`;let f=m.f;if(typeof f!=='string')f=grad(f);
 let i='';const sh=x=>Array.isArray(x)?pd(rib(x[0],x[1],{side:x[2]||0})):pd(run(x,true));
 if(o.pre)i+=o.pre;
 if(o.core)i+=path(band(q,[.62,.78],o.core,.1,sg),m.s);
 if(o.sh)i+=path(o.sh.map(sh).join(''),m.s);
 if(o.dcore)i+=path(band(q,[.5,.87],o.dcore,.35,sg),m.d||m.s);
 if(o.dp)i+=path(o.dp.map(sh).join(''),m.d||m.s);
 if(o.in)i+=o.in;
 if(o.lit)i+=path(band(q,[-.6,-.8],o.lit,.35,sg),m.h);
 if(o.hi)i+=path(o.hi.map(sh).join(''),m.h,o.ho?` opacity="${o.ho}"`:'');
 if(o.rim!==0)i+=path(band(q,[.9,-.35],(o.rim??3)*S.rimW,.3,sg),o.rc||S.rim,' opacity=".85"');
 return(o.k===0?'':outline(q,o.k??2.4,m.l))+`<path d="${d}" fill="${f}"/>`+(i?`<g clip-path="url(#${id})">${i}</g>`:'')+(o.lines||[]).map(x=>ink(x[0],x[2]||m.l,x[1]??1.8)).join('')}
export function norm(q){const N=q.length;let len=0;return q.map((p,i)=>{const a=q[(i+N-1)%N],b=q[(i+1)%N],u=U(a,b);if(i)len+=L(q[i-1],p);return{...p,n:[u[1],-u[0]],s:len}})}
/* ribbon part: hair locks, straps, fingers */
export const lock=(s,w,m,o={})=>part(rib(s,w,o),m,o);
export const G=(x,s,c='')=>`<g${x?` transform="${x}"`:''}${c?` class="${c}"`:''}>${s}</g>`;
