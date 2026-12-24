// Saga look 12, Broken light. One mesh of coloured glass per screen: this file cuts it, bakes the pictures into it on one canvas, and fits the app's own buttons to the facets.
const root=document.documentElement,body=document.querySelector('#body'),feed=document.querySelector('#feed'),tabbar=document.querySelector('#tabbar');
const on=()=>root.dataset.style==='saga',dark=()=>root.dataset.shade==='dark';
// each glass: where the light is strongest, its body, its depth
const GLASS={ruby:['#ff7350','#dc1238','#7d0428'],amber:['#fff0a8','#ffbd2e','#ff8a12'],sun:['#ffe680','#ff9d1c','#c22a10'],coral:['#ffd29a','#ff6d45','#c81e36'],rose:['#ffe3dc','#ff94a4','#e0436f'],
 emerald:['#6df0a4','#08905c','#00493c'],moss:['#e6f58a','#4fb255','#04663f'],cobalt:['#86c2ff','#1f5be0','#12278f'],clear:['#fffefa','#fff6df','#ffe2a8'],deepg:['#0a9464','#045443','#012f2b'],deepr:['#d01a43','#7a0630','#420220']};
const THROW={amber:'#ff5a5c',sun:'#ff5a5c',coral:'#ff3d62',rose:'#ff6fae',clear:'#ff9c94',emerald:'#e0408a',deepg:'#c22a70',moss:'#ff6f8c',cobalt:'#a04cff'}; // what each glass throws on a dark wall
const DEEP={ruby:'#4c0122',coral:'#6b0636',sun:'#8a0f1c',emerald:'#00302e',rose:'#8f0f45',amber:'#b8340a',moss:'#013a30',cobalt:'#0a1560'};
const hash=(a,b)=>{let h=Math.sin(a*12.9898+b*78.233)*43758.5453;return h-Math.floor(h)};
/* A seam between two joints is a very slow curve, the same from either side, so neighbours always fit. */
function edge(a,b,out){const f=a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]),p=f?a:b,q=f?b:a,dx=q[0]-p[0],dy=q[1]-p[1],k=(hash(p[0]+q[1],p[1]+q[0])-.5)*.05,cx=(p[0]+q[0])/2-dy*k,cy=(p[1]+q[1])/2+dx*k,n=7;
 for(let i=0;i<n;i++){let t=i/n;if(!f)t=1-t;const u=1-t;out.push([u*u*p[0]+2*u*t*cx+t*t*q[0],u*u*p[1]+2*u*t*cy+t*t*q[1]])}}
const cut=p=>{const o=[];p.forEach((a,i)=>edge(a,p[(i+1)%p.length],o));return o};
const box=p=>{const x=p.map(a=>a[0]),y=p.map(a=>a[1]),l=Math.min(...x),t=Math.min(...y);return{l,t,w:Math.max(...x)-l,h:Math.max(...y)-t}};
function inset(o,d){let s=0;o.forEach((a,i)=>{const b=o[(i+1)%o.length];s+=a[0]*b[1]-b[0]*a[1]});const g=s>0?1:-1;return o.map((a,i)=>{const p=o[(i+o.length-1)%o.length],q=o[(i+1)%o.length],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return[a[0]-g*y/l*d,a[1]+g*x/l*d]})}
const css=(o,l,t)=>`polygon(${o.map(a=>`${(a[0]-l).toFixed(1)}px ${(a[1]-t).toFixed(1)}px`).join()})`;
const trace=(g,o)=>{g.beginPath();o.forEach((a,i)=>i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]));g.closePath()};
const make=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
/* the grain of hand-made glass: soft clouds, pulled long */
let grain;function streaks(){if(grain)return grain;const S=256,c=make(S,S),g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,S,S);
 for(const[n,a]of[[7,.5],[18,.34],[50,.2],[128,.12]]){const m=make(n,Math.max(3,n>>2)),q=m.getContext('2d'),d=q.createImageData(m.width,m.height);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=hash(i,n)*255;d.data[i+3]=255}q.putImageData(d,0,0);g.globalAlpha=a;g.imageSmoothingQuality='high';g.drawImage(m,0,0,S,S)}return grain=c}
/* a scene keeps its light and shade and takes every colour from its glass: shadows go to the deep of it, never to grey */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function duo(src,b,[l,t,w,h],c,ft){const k=Math.min(1.25,ratio()),m=make(b.w*k,b.h*k),g=m.getContext('2d',{willReadFrequently:true});g.scale(k,k);g.drawImage(src,l-b.l,t-b.t,w,h);const im=g.getImageData(0,0,m.width,m.height),d=im.data,n=new Uint32Array(256),v=new Uint8Array(d.length/4);
 for(let i=0,j=0;i<d.length;i+=4,j++)n[v[j]=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)|0]++;let lo=0,hi=255,a=0;while((a+=n[lo])<v.length*.02&&lo<200)lo++;a=0;while((a+=n[hi])<v.length*.01&&hi>lo+40)hi--;let md=lo;a=0;while((a+=n[md])<v.length*.5&&md<255)md++;
 const G=Math.min(1.5,Math.max(.55,Math.log(.52)/Math.log(Math.min(.95,Math.max(.05,(md-lo)/(hi-lo)))))),S=[[0,rgb(ft)],[.26,rgb(c[2])],[.6,rgb(c[1])],[1,rgb(c[0])]],T=[];for(let i=0;i<256;i++){const x=Math.pow(Math.min(1,Math.max(0,(i-lo)/(hi-lo))),G);let q=1;while(q<3&&x>S[q][0])q++;const[A,p]=S[q-1],[B,z]=S[q],f=(x-A)/(B-A);T.push(p.map((o,e)=>o+(z[e]-o)*f))}
 for(let i=0,j=0;i<d.length;i+=4,j++){const o=T[v[j]];d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2];d[i+3]=255}g.putImageData(im,0,0);return m}
const cover=(src,b,fy=.5,z=1)=>{const s=Math.max(b.w/src.width,b.h/src.height)*z,w=src.width*s,h=src.height*s;return[b.l+(b.w-w)/2,b.t+(b.h-h)*fy,w,h]};
function pane(g,f,L,R,W,H){const o=f.o,b=f.b,[hot,mid,deep]=GLASS[f.c],r=hash(b.l+b.w,b.t),r2=hash(b.t,b.w+3),clear=f.c==='clear';g.save();trace(g,o);g.clip();
 const e=g.createRadialGradient(L[0],L[1],0,L[0],L[1],R*(f.r||.8+r*.45));e.addColorStop(0,hot);e.addColorStop(clear?.6:.42,mid);e.addColorStop(1,deep);g.fillStyle=e;g.fillRect(b.l,b.t,b.w,b.h);
 const cx=b.l+b.w/2,cy=b.t+b.h/2,z=Math.hypot(b.w,b.h)/2;
 if(f.src?.width>9){g.imageSmoothingQuality='high';g.drawImage(duo(f.src,b,f.at||cover(f.src,b,f.fy),GLASS[f.c],f.ft||DEEP[f.c]||deep),b.l,b.t,b.w,b.h);const s=g.createRadialGradient(L[0],L[1],0,L[0],L[1],R);s.addColorStop(0,'rgba(255,240,190,.5)');s.addColorStop(1,'rgba(255,240,190,0)');g.globalCompositeOperation='soft-light';g.fillStyle=s;g.fillRect(b.l,b.t,b.w,b.h);g.globalCompositeOperation='source-over'}
 else{const ang=Math.atan2(cy-L[1],cx-L[0])+(r2-.5)*1.7,s=g.createLinearGradient(cx-Math.cos(ang)*z,cy-Math.sin(ang)*z,cx+Math.cos(ang)*z,cy+Math.sin(ang)*z),q=clear?.35:1;
 s.addColorStop(0,`rgba(255,240,205,${.45*q})`);s.addColorStop(.45,'rgba(255,240,205,0)');s.addColorStop(.55,'rgba(60,0,50,0)');s.addColorStop(1,`rgba(60,0,50,${.3*q*(f.quiet?.4:1)})`);g.fillStyle=s;g.globalCompositeOperation='soft-light';g.fillRect(b.l,b.t,b.w,b.h);g.fillRect(b.l,b.t,b.w,b.h)}
 if(f.foot){const s=g.createLinearGradient(0,b.t+b.h-f.foot,0,b.t+b.h);g.globalCompositeOperation='source-over';s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(.62,f.ft||deep);g.fillStyle=s;g.globalAlpha=f.fa||.84;g.fillRect(b.l,b.t+b.h-f.foot,b.w,f.foot)}
 if(f.head){const s=g.createLinearGradient(0,0,0,f.head);s.addColorStop(0,DEEP[f.c]||deep);s.addColorStop(.4,DEEP[f.c]||deep);s.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='source-over';g.fillStyle=s;g.globalAlpha=.6;g.fillRect(b.l,b.t,b.w,b.h)}
 g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=clear?.2:f.quiet||f.src?.5:.85;g.translate(cx,cy);g.rotate(r*3.1);g.imageSmoothingQuality='high';g.drawImage(streaks(),-z*1.5,-z*1.05,z*3,z*2.1);g.restore();
 // thickness: deeper where the glass meets its lead, a bright edge on the side away from the light
 g.globalCompositeOperation='multiply';g.lineJoin='round';g.strokeStyle=clear?'#ffc56e':deep;for(let i=1;i<11;i++){g.lineWidth=(clear?3.4:2.3)*i;g.globalAlpha=clear?.055:.075;g.stroke()}
 g.globalCompositeOperation='screen';g.globalAlpha=clear?.9:.6;const d=Math.hypot(cx-L[0],cy-L[1])||1;g.translate((cx-L[0])/d*-2.6,(cy-L[1])/d*-2.6);g.strokeStyle=hot;g.lineWidth=1.8;trace(g,o);g.stroke();g.restore()}
const LEAD=()=>dark()?'#24041a':'#4a0d2c';
function lead(g,fs){const n=dark();g.lineJoin='round';g.lineCap='round';
 for(const[c,w,a,x]of[[LEAD(),n?4.6:4,1,0]]){g.strokeStyle=c;g.lineWidth=w;g.globalAlpha=a;g.save();g.translate(x,x);for(const f of fs){trace(g,f.o);g.stroke()}g.restore()}g.globalAlpha=1;
 g.fillStyle=LEAD();for(const f of fs)for(const p of f.p){g.beginPath();g.arc(p[0],p[1],2.9,0,7);g.fill()}}
function glow(g,c,W,H,a){const s=make(W/14,H/14),q=s.getContext('2d');q.drawImage(c,0,0,s.width,s.height);g.save();g.setTransform(c.width/W,0,0,c.height/H,0,0);g.globalCompositeOperation='screen';g.globalAlpha=a;g.imageSmoothingQuality='high';g.drawImage(s,0,0,W,H);g.restore()}
const ratio=()=>Math.min(2,devicePixelRatio||1);
function ready(fs){for(const f of fs){f.o=cut(f.p);f.b=box(f.o)}return fs}
function paint(c,W,H,fs,L,R,oy=0){const k=ratio();c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);g.translate(0,oy);for(const f of fs)pane(g,f,L,R,W,H);lead(g,fs);glow(g,c,W,H,dark()?.24:.14)}
/* the colour the window throws on the wall: the same facets, leaning, stretched and soft */
function cast(c,W,H,fs,at,h){const k=.2,s=make(W*k,H*k),g=s.getContext('2d');g.scale(k,k);for(const f of fs){const[a,m]=GLASS[f.c];g.fillStyle=dark()?THROW[f.c]||'#ff1450':f.c==='clear'?'#fff7dc':m;g.save();g.transform(1.12,.1,-.34,H*.95/h,W*.12,at);trace(g,inset(f.o,3));g.fill();g.restore()}
 const t=make(W*.1,H*.1),q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(s,0,0,t.width,t.height);c.width=t.width*2;c.height=t.height*2;const z=c.getContext('2d');z.imageSmoothingQuality='high';z.globalAlpha=.6;for(const d of[-1,1])z.drawImage(t,d,d,c.width,c.height)}
const el=(t,c)=>{const e=document.createElement(t);e.className=c;e.setAttribute('aria-hidden','true');return e};
const fit=(e,o)=>{const b=box(o);e.style.cssText+=`;left:${b.l.toFixed(1)}px;top:${b.t.toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px;clip-path:${css(inset(o,1.5),b.l,b.t)}`;return b};
function frame(host){let w=host.querySelector('.win');if(!w){w=document.createElement('div');w.className='win';w.append(el('canvas','cast'),el('canvas','glass'))}return w}
const show=(w,W,H,fs,L,R)=>{ready(fs);const[a,b]=w.children;w.style.height=H+'px';paint(b,W,H+40,fs,L,R,20);return a};
const inked=c=>/amber|clear|rose/.test(c),seen=c=>c?.classList.contains('on')&&c.width>9?c:null,scale=()=>parseFloat(getComputedStyle(root).fontSize)/16;

/* the moods: the same glass, one scene each */
function moods(){const c=['ruby','sun','emerald','rose'];body.querySelectorAll('.topic').forEach((t,i)=>{const s=seen(t.querySelector('canvas:not(.bake)')),k=(s?1:0)+root.dataset.shade;if(!s||t.gk===k)return;t.gk=k;let b=t.querySelector('.bake');if(!b){b=el('canvas','bake');s.after(b)}
 const W=134,H=148,f={p:[[-5,-5],[W+5,-5],[W+5,H+5],[-5,H+5]],c:c[i%4],src:s,foot:62,ft:DEEP[c[i%4]]};ready([f]);const q=ratio();b.width=W*q;b.height=H*q;const g=b.getContext('2d');g.scale(q,q);pane(g,f,[W*.6,-20],W*2.6)})}
function home(){moods();const t=body.querySelector('#today');if(!t)return;const ids=['gf','gb','gs','gx'],E=ids.map(i=>body.querySelector('#'+i));if(E.some(e=>!e))return;const W=body.clientWidth;if(!W)return;const tv=t.querySelector('.tv'),pics=[t.firstChild,...E.map(e=>e.querySelector('.pic canvas'))].map(seen),key=['h',W,tv.textContent,tv.style.fontSize,tv.offsetHeight,dark(),scale(),pics.map(p=>p?p.width:0)].join('|');const w=frame(body);if(w.key===key)return;
 if(!w.isConnected){t.before(w);w.append(t,...E)}w.key=key;
 const u=scale(),X=x=>x*W/390,P=(...a)=>a.map(([x,y])=>[X(x),y]);t.style.cssText=`width:${W}px;--in:${X(32)}px`;
 const B=Math.round(56+28*u+tv.offsetHeight+34),q=y=>B+y*(.4+.6*u);
 const O1=[-6,18],O2=[128,-4],O3=[300,-8],O5=[396,-4],a=[10,50],b=[204,18],c=[380,52],d=[374,B-4],e=[216,B+24],f=[16,B],r1=[396,B*.45],r2=[396,B+24],l1=[-6,B*.6];
 const g1=[378,q(66)],g2=[258,q(82)],g3=[244,q(146)],h1=[-6,q(138)],h4=[396,q(128)],i1=[-6,q(296)],s0=[214,q(276)],i4=[396,q(292)],s3=[178,q(474)],k1=[-6,q(456)],k4=[396,q(452)],m1=[-6,q(612)],m4=[396,q(600)];
 const F={c1:{p:P(a,b,c,d,e,f),c:'clear'},pic:{p:P(f,e,d,g1,g2,g3,h1,l1),c:'coral',src:pics[0],foot:64,ft:'#8e0a34',fy:.8},go:{p:P(g1,r2,h4,g3,g2),c:'ruby',quiet:1,foot:80,fa:.6,ft:'#b00a30'},
  gf:{p:P(h1,g3,h4,i4,s0,i1),c:'ruby',src:pics[1],foot:92,ft:'#7d0428',fy:.75},gb:{p:P(i1,s0,s3,k1),c:'sun',src:pics[2],foot:124,ft:'#8a1208',fy:.5},gs:{p:P(s0,i4,k4,s3),c:'emerald',src:pics[3],foot:104,ft:'#00493c',fy:.7},gx:{p:P(k1,s3,k4,m4,m1),c:'rose',src:pics[4],foot:104,ft:'#9c1448',fy:.62}};
 const fs=[...Object.values(F),{p:P(O1,O2,b,a),c:'amber'},{p:P(O2,O3,b),c:'ruby'},{p:P(O3,O5,c,b),c:'rose'},{p:P(O5,r1,c),c:'emerald'},{p:P(c,r1,r2,g1,d),c:'amber'},{p:P(O1,a,f,l1),c:'ruby'}],H=q(612)+4,ca=show(w,W,H,fs,[X(200),B*.55],Math.max(430,H*.62));
 const hero=cut(P(a,b,c,d,g1,r2,h4,g3,h1,l1,f)),hb=fit(t,hero);t.style.setProperty('--in',X(32)-hb.l+'px');t.style.paddingTop=56-hb.t+'px';
 const go=t.querySelector('.go');go.style.cssText=`left:${g2[0]-hb.l}px;top:${q(72)-hb.t}px;width:${W-g2[0]}px;height:${q(138)-q(72)}px`;t.querySelector('.tb b').style.cssText=`left:${X(24)-hb.l}px;top:${q(100)-hb.t}px`;
 ids.forEach((i,n)=>{const e=E[n],z=fit(e,F[i].o);e.children[0].style.cssText=`left:${X([24,24,206,24][n])-z.l}px;bottom:${[24,26,28,22][n]}px`});
 const TH=H+420;ca.style.height=TH+'px';cast(ca,W,TH,fs,H*.42,H)}

function journey(){const st=body.querySelector('#hpg #stg');if(!st)return;const host=st.closest('#hpg'),W=body.clientWidth,get=s=>host.querySelector(s),jg=get('#jgo'),cs=get('.cst'),who=get('.who1'),lv=get('.lvl'),grid=get('.jgrid');if(!W||!grid||!who||!lv)return;
 const sc=seen(st.querySelector('canvas')),key=['j',W,!!jg,!!cs,dark(),scale(),!!sc].join('|'),w=frame(host);if(w.key===key)return;w.key=key;if(!w.isConnected){st.before(w);w.append(st,who,lv,...(jg?[jg]:[]),grid)}
 const u=scale(),X=x=>x*W/390,P=(...a)=>a.map(([x,y])=>[X(x),y]),J=jg?78*u:0,S=Math.max(250,Math.min(340,innerHeight*.41)),y=v=>S+v*u,Y=v=>S+132*u+J+v*u;
 const T0=[-6,20],T1=[176,-6],T3=[396,4],n2=[396,S*.42],n4=[396,S*.72],n1=[318,S*.6],s1=[252,S+2],s0=[-6,S-24],w0=[-6,y(74)],w1=[230,y(86)],w2=[396,y(62)],v0=[-6,y(124)],v1=[196,y(138)],v2=[396,y(118)],j0=[-6,Y(-8)],j1=[108,Y(0)],j2=[196,Y(5)],j3=[284,Y(-3)],j4=[396,Y(-16)],top=jg?[j0,j1,j2,j3,j4]:[v0,[108,y(132)],v1,[284,y(129)],v2];
 const b0=[-6,Y(132)],b1=[86,Y(150)],b2=[192,Y(138)],b3=[304,Y(154)],b4=[396,Y(136)],z0=[-6,Y(236)],z1=[210,Y(252)],z2=[396,Y(230)];
 const F={st:{p:P(T0,T1,T3,n2,n1,s1,s0),c:'emerald',src:sc,fy:.72},ch:{p:P(n1,n4,w2,w1,s1),c:'amber',quiet:1},who:{p:P(s0,s1,w1,w0),c:'deepg',quiet:1},lv:{p:P(w0,w1,w2,v2,v1,v0),c:'deepg',quiet:1},...(jg?{go:{p:P(v0,v1,v2,j4,j3,j2,j1,j0),c:'clear'}}:{}),
  d0:{p:P(top[0],top[1],b1,b0),c:'emerald',quiet:1,foot:110,fa:.6},d1:{p:P(top[1],top[2],b2,b1),c:'amber',quiet:1},d2:{p:P(top[2],top[3],b3,b2),c:'deepg',quiet:1},d3:{p:P(top[3],top[4],b4,b3),c:'ruby',quiet:1,foot:110,fa:.6},pr:{p:P(b0,b1,b2,b3,b4,z2,z1,z0),c:'amber',quiet:1}};
 const fs=[...Object.values(F),{p:P(n2,n4,n1),c:'moss'}],H=Y(252)+6,ca=show(w,W,H,fs,[X(210),jg?y(176):S*.8],H*.66);
 const sb=fit(st,cut(P(T0,T1,T3,n2,n4,w2,w1,s1,s0)));if(cs&&!cs.querySelector('.ci')){const i=grid.querySelector('[data-j=chests] svg')?.cloneNode(true);if(i){i.classList.add('ci');cs.prepend(i)}}if(cs)cs.style.cssText=`left:${X(336)-32-sb.l}px;top:${S*.72+34-sb.t}px;right:auto;bottom:auto`;
 const put=(e,k,l,t2,r,b)=>{const f=F[k],z=f.b;fit(e,f.o);e.classList.toggle('ink',inked(f.c));e.style.padding=`${t2}px ${r+Math.max(0,z.l+z.w-W)}px ${b}px ${l-Math.min(0,z.l)}px`};
 put(who,'who',24,20*u,24,4);put(lv,'lv',24,14*u,28,12*u);if(jg)put(jg,'go',30,10,30,8);
 grid.style.cssText='';[...grid.querySelectorAll('.jdoor:not(.jpro)')].forEach((e,i)=>put(e,'d'+i,[0,0,4,14][i],26*u,[8,0,0,0][i],0));const pr=grid.querySelector('.jpro');if(pr)put(pr,'pr',24,24*u,24,18*u);
 const TH=H+640;ca.style.height=TH+'px';cast(ca,W,TH,fs,H*.4,H)}

/* A verse. The clear pane is cut to the size of its words, and every seam runs out from it to the edges of the window. */
const LEADS=[['ruby','amber','coral','deepr','deepr'],['emerald','amber','moss','deepg','deepg'],['rose','amber','coral','ruby','deepr'],['ruby','rose','sun','cobalt','deepr']];
function verse(v){const inn=v.querySelector('.in'),W=v.clientWidth,H=v.clientHeight;if(!inn||!W||H<200)return;const src=seen(v.firstElementChild),key=[W,H,dark(),inn.innerText.length,inn.offsetHeight,!!src].join('|');if(v.gk===key)return;v.gk=key;
 const vr=v.getBoundingClientRect(),kids=[...inn.children].filter(e=>e.offsetHeight&&!e.matches('.qn:empty'));let l=W,r=0,t=H,b=0;for(const e of kids){let q;if(e.matches('.t')){const g=document.createRange();g.selectNodeContents(e);q=g.getBoundingClientRect()}else q=e.getBoundingClientRect();if(e.matches('.tale')){l=24;r=W-24}l=Math.min(l,q.left-vr.left);r=Math.max(r,q.right-vr.left);t=Math.min(t,q.top-vr.top);b=Math.max(b,q.bottom-vr.top)}
 const mid=W/2,hw=Math.min(W/2-9,Math.max((r-l)/2+30,W*.37)),cap=v.querySelector('.cap'),cp=cap&&getComputedStyle(cap).visibility!=='hidden'?cap.offsetTop:H-150,foot=Math.min(cp-20,H-160),x0=mid-hw,x1=mid+hw,tt=Math.max(t,104),bot=Math.min(b,foot-60);
 const A=[x0,tt-36],B=[mid-W*.08,tt-70],C=[x1-3,tt-40],D=[x1+3,bot+28],E2=[W-74,bot+44],E=[W*.5,bot+60],F=[x0+7,bot+34],w=W+6,h=H+6;
 const T0=[-6,-6],T2=[W*.36,-6],T4=[W*.72,-6],T5=[w,-6],L2=[-6,tt+(bot-tt)*.3],L3=[-6,bot+90],R1=[w,tt+(bot-tt)*.12],R2=[w,bot+70],q0=[-6,foot+6],q1=[W*.3,foot-6],q3=[W-72,foot+4],z3=[W-76,h];
 const id=v.dataset.id,c=LEADS[Math.floor(hash(id.length*7.3+id.charCodeAt(0),id.charCodeAt(id.length-1)+id.charCodeAt(id.length-3))*LEADS.length)],at=[0,0,W,H],see={src,at};
 const fs=ready([{p:[A,B,C,D,E2,E,F],c:'clear',r:1.1},{p:[T0,T2,B,A,L2],c:c[0],head:120},{p:[T2,T4,B],c:c[3],head:96},{p:[T4,T5,C,B],c:c[2],head:96},{p:[T5,R1,C],c:c[0]},{p:[R1,R2,D,C],c:c[1]},{p:[L2,A,F,L3],c:c[1]},
  {p:[E2,D,R2,[w,h],z3,q3],c:c[4],quiet:1},{p:[q0,q1,q3,z3,[-6,h]],c:c[4],quiet:1},{p:[L3,F,q1,q0],c:c[2],...see},{p:[F,E,E2,q3,q1],c:c[0],...see}]);
 let gl=v.querySelector('.glass');if(!gl){gl=el('canvas','glass');inn.before(gl)}
 paint(gl,W,H,fs,[mid,(tt+bot)/2],Math.max(H*.62,430));v.classList.add('cutglass')}
const drop=v=>{const c=v.querySelector('.glass');if(c)c.width=c.height=1;v.gk=''};
const near=new IntersectionObserver(es=>{if(on())for(const e of es)e.isIntersecting?verse(e.target):drop(e.target);for(const e of es)e.target.near=e.isIntersecting},{root:feed,rootMargin:'110% 0px'});

/* the sill: five panes along the bottom, the one you are in is lit */
function sill(){const W=tabbar.clientWidth,H=tabbar.clientHeight,bs=[...tabbar.querySelectorAll('button')].filter(b=>b.offsetParent);if(!W||!bs.length)return;const n=bs.length,lean=[0,6,-5,6,-6,0];
 bs.forEach((b,i)=>{const p=j=>j*W/n,L=i?lean[i]:0,R=i<n-1?lean[i+1]:0,x=p(i)-8;b.style.setProperty('--cut',css([[p(i)+L+1.7,2],[p(i+1)+R-1.7,2],[p(i+1)-R-1.7,H],[p(i)-L+1.7,H]],x,0));b.style.setProperty('--x',x+'px');b.style.setProperty('--w',W/n+16+'px')})}

let wait;const all=()=>{wait=0;if(on()){home();journey()}},soon=()=>{if(!wait)wait=requestAnimationFrame(all)};
new MutationObserver(m=>{if(!on())return;if(m.some(r=>r.type==='childList'&&(r.target===body||r.target.id==='hpg'||r.target.classList?.contains('tv'))))all();else soon()}).observe(body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
new MutationObserver(m=>{const s=new Set;for(const r of m){for(const n of r.addedNodes)if(n.classList?.contains('s'))near.observe(n);const v=r.target.closest?.('.v.s');if(v?.near&&!r.target.closest('.t,.pips'))s.add(v)}if(on())s.forEach(verse)}).observe(feed,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
const again=()=>{if(!on())return;sill();all();for(const v of feed.querySelectorAll('.v.s'))v.near?verse(v):near.observe(v)};
new MutationObserver(again).observe(root,{attributes:true,attributeFilter:['data-style','data-shade','style']});new MutationObserver(()=>on()&&sill()).observe(tabbar,{childList:true});addEventListener('resize',again);
again();document.fonts?.ready.then(again);
