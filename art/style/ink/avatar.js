// Stillwater avatars, style "ink": bold graphic-novel figures, 7.5 heads tall, drawn as layered SVG. No dependencies, no outside assets.
// draw(look,{w,idle}) · face(look,{w}) · icon(id,{w}) return SVG strings. Put CSS on the page once.
// look = {build,skin,hair,hairColor,beard,eyes,head,body,waist,cloak,back,hand,off,feet,companion,aura,light}
// Every outline is a list of points ("x,y x,y! …", ! = sharp corner). Points pass through a body warp, so one drawing of an item fits every build.

/* ---------- small maths ---------- */
const n=v=>+(+v).toFixed(1),INK='#100b16';
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const pts=s=>s.trim().split(/\s+/).map(q=>{const c=q.endsWith('!');const[x,y]=q.replace('!','').split(',').map(Number);return{x,y,c}});
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const lerp=(a,b,t)=>a+(b-a)*t;
function interp(tab,y){if(y<=tab[0][0])return tab[0][1];for(let i=1;i<tab.length;i++)if(y<=tab[i][0]){const[a,b]=[tab[i-1],tab[i]],t=(y-a[0])/(b[0]-a[0]),u=t*t*(3-2*t);return lerp(a[1],b[1],u)}return tab[tab.length-1][1]}
const CX=220,FEM=[[150,.86],[190,.83],[240,.82],[318,.76],[370,.9],[420,.94],[560,.93],[700,.9]];
const WARP={a:p=>p,b:p=>{const f=interp(FEM,p.y),d=p.x-CX,a=Math.abs(d),r=74,g=a<r?a*f:r*f+(a-r)*(p.y<440?.97:1);return{x:CX+Math.sign(d)*g,y:p.y,c:p.c}}};

/* smooth line through points; corners stay sharp */
function seg(P,closed){const L=P.length,h=.34,dir=i=>{const a=P[(i-1+L)%L],b=P[(i+1)%L],p=P[i];if(p.c||(!closed&&(i===0||i===L-1)))return null;const l=Math.hypot(b.x-a.x,b.y-a.y)||1;return[(b.x-a.x)/l,(b.y-a.y)/l]};
 let s='';for(let i=0;i<(closed?L:L-1);i++){const a=P[i],b=P[(i+1)%L],l=Math.hypot(b.x-a.x,b.y-a.y)*h,da=dir(i),db=dir((i+1)%L);
  const c1=da?[a.x+da[0]*l,a.y+da[1]*l]:[a.x+(b.x-a.x)*.2,a.y+(b.y-a.y)*.2],c2=db?[b.x-db[0]*l,b.y-db[1]*l]:[b.x-(b.x-a.x)*.2,b.y-(b.y-a.y)*.2];
  s+=(!da&&!db)?`L${n(b.x)} ${n(b.y)}`:`C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(b.x)} ${n(b.y)}`}
 return s}
const closed=P=>`M${n(P[0].x)} ${n(P[0].y)}${seg(P,true)}Z`;
/* even samples along a smooth line, with direction */
function walk(P,step){const out=[];for(let i=0;i<P.length-1;i++){const p0=P[i-1]&&!P[i].c?P[i-1]:P[i],p1=P[i],p2=P[i+1],p3=P[i+2]&&!P[i+1].c?P[i+2]:P[i+1];for(let j=0;j<24;j++){const t=j/24,f=(a,b,c,d)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);out.push({x:f(p0.x,p1.x,p2.x,p3.x),y:f(p0.y,p1.y,p2.y,p3.y)})}}out.push(P[P.length-1]);
 let len=0;const D=[0];for(let i=1;i<out.length;i++)D.push(len+=Math.hypot(out[i].x-out[i-1].x,out[i].y-out[i-1].y));const N=Math.max(2,Math.round(len/step)),r=[];for(let k=0,i=0;k<=N;k++){const d=len*k/N;while(i<D.length-2&&D[i+1]<d)i++;const t=(d-D[i])/((D[i+1]-D[i])||1),a=out[i],b=out[i+1];r.push({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),a:Math.atan2(b.y-a.y,b.x-a.x),t:k/N})}r.len=len;return r}

/* ---------- drawing kit: one per picture ---------- */
let UID=0;
function kit(build,rim){
 const u='si'+(++UID).toString(36),defs=[];let c=0,W=WARP[build]||WARP.a;const id=()=>u+'-'+(c++).toString(36);
 const k={rim,rw:3.2,id,def:s=>defs.push(s),defs:()=>`<defs>${defs.join('')}</defs>`,free(f){const o=W;W=WARP.a;const r=f();W=o;return r},w:p=>W(p),
  // path data
  d:s=>closed(pts(s).map(W)),
  p:(s,f,o)=>`<path d="${k.d(s)}" fill="${f}"${o!=null?` opacity="${o}"`:''}/>`,
  // brush stroke: swells and tapers like ink. w = number or list of widths along the line
  b(s,w,f,o){const Q=walk((typeof s==='string'?pts(s):s).map(W),7),L=Q.length-1,wd=t=>{if(Array.isArray(w)){const x=t*(w.length-1),i=Math.min(w.length-2,Math.floor(x));return lerp(w[i],w[i+1],x-i)}return w*Math.pow(Math.sin(Math.PI*Math.min(.999,Math.max(.001,t*.94+.03))),.7)};
   const A=[],B=[];Q.forEach((q,i)=>{if(i>0&&i<L&&i%2&&L>8)return;const h=wd(q.t)/2,sx=-Math.sin(q.a)*h,sy=Math.cos(q.a)*h;A.push({x:q.x+sx,y:q.y+sy});B.unshift({x:q.x-sx,y:q.y-sy})});A[0].c=A[A.length-1].c=B[0].c=B[B.length-1].c=true;
   return`<path d="${closed([...A,...B])}" fill="${f||INK}"${o!=null?` opacity="${o}"`:''}/>`},
  many:(list,w,f,o)=>list.map(s=>k.b(s,w,f,o)).join(''),
  lin(a,b,v=[0,0,0,1]){const i=id();const st=Array.isArray(a)?a:[a,b];defs.push(`<linearGradient id="${i}" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}">${st.map((q,j)=>Array.isArray(q)?`<stop offset="${q[1]}" stop-color="${q[0]}"${q[2]!=null?` stop-opacity="${q[2]}"`:''}/>`:`<stop offset="${j/(st.length-1)}" stop-color="${q}"/>`).join('')}</linearGradient>`);return`url(#${i})`},
  glow(x,y,rx,ry,col,op=1,cls=''){const i=id();defs.push(`<radialGradient id="${i}"><stop stop-color="${col}" stop-opacity="${op}"/><stop offset=".45" stop-color="${col}" stop-opacity="${n(op*35)/100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`);return`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${i})"${cls?` class="${cls}"`:''}/>`},
  // a solid form: ink contour, rim light on the right edge, key light on the left edge, then whatever is painted inside it
  g(s,fill,inside='',{r=k.rw,key,kw=2.4,ol=2.6,rc=k.rim,raw}={}){const d=raw||k.d(s),a=id(),b=id();defs.push(`<clipPath id="${a}"><path d="${d}"/></clipPath>`);
   const move=r?` transform="translate(${n(-r)} ${n(r*.45)})"`:'';let core=`<path d="${d}" fill="${key||fill}"/>`;
   if(key)core+=`<path d="${d}" fill="${fill}" transform="translate(${kw} ${n(kw*.6)})"/>`;
   if(r&&key){defs.push(`<clipPath id="${b}"><path d="${d}"${move}/></clipPath>`);core=`<g clip-path="url(#${b})"><path d="${d}" fill="${key}"/><path d="${d}" fill="${fill}" transform="translate(${n(kw)} ${n(kw*.7)})"/>${inside}</g>`}
   else core=`<g${move}><path d="${d}" fill="${fill}"/>${inside}</g>`;
   return(ol?`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${ol}" stroke-linejoin="round"/>`:'')+`<g clip-path="url(#${a})">${r?`<path d="${d}" fill="${rc}"/>`:''}${core}</g>`},
  // ribbon with a repeated motif taken from reliefs and mosaics
  band(s,w,base,col,motif='step',step){const P=pts(s).map(W),st=step||w*1.05,Q=walk(P,st);let o=k.free(()=>k.b(P,[w,w],base));
   Q.forEach((q,i)=>{if(!i||i===Q.length-1)return;const h=w/2;let m='';
    if(motif==='step')m=`<path d="M${-w*.42} ${h*.62}h${n(w*.22)}v${-n(h*.5)}h${n(w*.2)}v${-n(h*.55)}h0v${n(h*.55)}h${n(w*.2)}v${n(h*.5)}h${n(w*.22)}Z" stroke="${col}" stroke-width="${n(w*.12)}" fill="${col}"/>`;
    if(motif==='tri')m=`<path d="M${n(-w*.44)} ${n(h*.6)}L0 ${n(-h*.62)}L${n(w*.44)} ${n(h*.6)}Z" fill="${col}"/>`;
    if(motif==='dot')m=`<circle r="${n(w*.24)}" fill="${col}"/>`;
    if(motif==='gui')m=`<path d="M${n(-w*.5)} ${n(h*.45)}Q${0} ${n(h*.55)} ${0} 0Q0 ${n(-h*.55)} ${n(w*.5)} ${n(-h*.45)}" stroke="${col}" stroke-width="${n(w*.2)}" fill="none"/>`;
    if(motif==='ros')m=rosette(w*.42,8,col,base);
    if(motif==='bar')m=`<rect x="${n(-w*.12)}" y="${n(-h*.6)}" width="${n(w*.24)}" height="${n(h*1.2)}" fill="${col}"/>`;
    o+=`<g transform="translate(${n(q.x)} ${n(q.y)}) rotate(${n(q.a*57.3)})">${m}</g>`});return o},
  // fur trim: overlapping tufts either side of a line
  fur(s,w,[lit,mid,dark],seed=7,lean=.5){const P=pts(s).map(W),R=rnd(seed*991+17),Q=walk(P,w*.36),edge=(side)=>{let e='';Q.forEach((q,i)=>{const nx=-Math.sin(q.a)*side,ny=Math.cos(q.a)*side,tx=Math.cos(q.a),ty=Math.sin(q.a),l=w*(.5+R()*.2),L=w*(.36+R()*.04);
     const px=q.x+nx*l+tx*w*lean*.5,py=q.y+ny*l+ty*w*lean*.5,qx=q.x+nx*L+tx*w*.24,qy=q.y+ny*L+ty*w*.24;e+=`${i?'Q':'L'}${i?`${n(q.x+nx*l*1.02)} ${n(q.y+ny*l*1.02)} `:''}${n(px)} ${n(py)}L${n(qx)} ${n(qy)}`});return e};
   const A=edge(1);Q.reverse();Q.forEach(q=>q.a+=Math.PI);const B=edge(1),d=`M${n(Q[Q.length-1].x)} ${n(Q[Q.length-1].y)}${A}${B}Z`;Q.reverse();Q.forEach(q=>q.a-=Math.PI);
   let inn='';Q.forEach((q,i)=>{const nx=-Math.sin(q.a),ny=Math.cos(q.a),tx=Math.cos(q.a),ty=Math.sin(q.a);for(let j=0;j<2;j++){const e=(R()-.35)*w*.62,x=q.x+nx*e,y=q.y+ny*e,l=w*(.34+R()*.2);inn+=k.free(()=>k.b([{x,y},{x:x+tx*l*.6+nx*l*.18,y:y+ty*l*.6+ny*l*.18},{x:x+tx*l+nx*l*.55,y:y+ty*l+ny*l*.55}],w*.12,e>w*.08?dark:mid))}});
   return k.g('',lit,inn,{raw:d,r:2,ol:2.4})}
 };return k}
function rosette(r,m,col,mid,ink){let s='';for(let i=0;i<m;i++)s+=`<path d="M0 ${n(-r*.24)}Q${n(-r*.34)} ${n(-r*.72)} 0 ${n(-r)}Q${n(r*.34)} ${n(-r*.72)} 0 ${n(-r*.24)}Z" transform="rotate(${n(i*360/m)})"/>`;return`<g fill="${col}"${ink?` stroke="${ink}" stroke-width="${n(r*.05)}"`:''}>${s}</g><circle r="${n(r*.23)}" fill="${mid}"/><circle r="${n(r*.12)}" fill="${col}"/>`}
const at=(x,y,s,r=0,sc=1)=>`<g transform="translate(${n(x)} ${n(y)})${r?` rotate(${n(r)})`:''}${sc!==1?` scale(${sc})`:''}">${s}</g>`;

/* a flame licking upward along a line: three sharp layers, no blur */
function flames(k,line,size,seed,cols=['#a3160f','#ff5a13','#ffb32e','#fff3b8'],lean=.55){const R=rnd(seed*7717+3),Q=k.free(()=>walk(pts(line),size*.42));let out='';
 cols.forEach((c,li)=>{const m=[1,.76,.5,.24][li];let s='';Q.forEach((q,i)=>{const e=Math.sin(Math.PI*Math.min(1,.18+q.t*.86)),h=size*m*(.75+R()*.75)*e,w=size*.36*m*(.8+R()*.4),side=(i%2?1:-1)*(li<3?1:.4),ux=Math.cos(q.a),uy=Math.sin(q.a),px=-uy*side,py=ux*side;
   const bx=q.x-ux*size*.3,by=q.y-uy*size*.3,tx=q.x+ux*h*1.15+px*h*.42+lean*h*.35,ty=q.y+uy*h*1.15+py*h*.42;
   const mx=q.x+ux*h*.42+px*w*1.15,my=q.y+uy*h*.42+py*w*1.15,mx2=q.x+ux*h*.5-px*w*.25,my2=q.y+uy*h*.5-py*w*.25;
   s+=`M${n(bx-px*w*.8)} ${n(by-py*w*.8)}Q${n(bx+px*w*1.5)} ${n(by+py*w*1.5)} ${n(mx)} ${n(my)}Q${n(mx+ux*h*.3)} ${n(my+uy*h*.3)} ${n(tx)} ${n(ty)}Q${n(mx2+ux*h*.3)} ${n(my2+uy*h*.3)} ${n(mx2)} ${n(my2)}Z`});
  out+=`<path d="${s}" fill="${c}" class="si-f si-f${li%3}"/>`});return out}

/* ---------- people ---------- */
const SKIN={ // lit, half-tone, shadow
 porcelain:['#f6d3bb','#cc8d78','#6d3a3f'],olive:['#e9bd92','#b87a56','#57302e'],honey:['#d79f6d','#9a5c3a','#472420'],brown:['#b87647','#7a4329','#36191a'],chestnut:['#8f5636','#59301f','#281214'],cocoa:['#6b3f2b','#3f2219','#1b0d10']};
const HAIRC={black:['#1b1520','#4d4763','#7f7ba3'],espresso:['#2a1a1a','#6a4336','#a06c50'],chestnut:['#4c2619','#8d4f2f','#c98650'],auburn:['#6b2616','#ad4a22','#e98a4a'],honey:['#8a5a26','#cf9645','#f8d58c'],silver:['#6d7386','#aab2c4','#eef2fa']};
const EYE={brown:'#7b4320',hazel:'#8d7630',green:'#4c9364',blue:'#4b8fc7',grey:'#8796a6',amber:'#c98326'};
const nm=s=>s[0].toUpperCase()+s.slice(1),opt=o=>Object.keys(o).map(id=>({id,name:nm(id),color:Array.isArray(o[id])?o[id][0]:o[id]}));
export const OPTIONS={build:[{id:'a',name:'Broad'},{id:'b',name:'Slim'}],skin:opt(SKIN),hairColor:opt(HAIRC),eyes:opt(EYE),hair:['curly','long','braid','short'].map(id=>({id,name:nm(id)})),beard:['none','short'].map(id=>({id,name:nm(id)}))};
