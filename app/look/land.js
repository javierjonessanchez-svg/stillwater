// A finished painting, moving. The same code draws the whole picture and, a second time, only the thing that stands in front of the words
// (the peak, the crown of the tree), so both always match. a: R in front of the words, G clouds, B grass and flowers. b: R sunlit ground, G leaves, B water.
// Every speed is a whole number of turns in LOOP seconds, so the end meets the start.
import {LOOP,VS,pic,breathe,ready,clock,still,rail} from './base.js';
const SF=`precision highp float;varying vec2 v;uniform sampler2D P,A,B,N;uniform float t,s,veil,pass;uniform vec2 org;uniform vec4 view,box,low,rail,amt;uniform vec3 slope;uniform vec2 wide;uniform float view3,feet,meets;
const float T=6.2831853,W=704.,H=1536.;
float w(float n){return t*T*n/${LOOP}.;}
vec3 no(vec2 p){return texture2D(N,p).rgb;}
float ha(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.5);}
void main(){vec2 px=view.xy+v*view.zw,p=(px+org)/(vec2(W,H)*s);p=1.-abs(1.-abs(p));float x=p.x,Y=p.y*H;
 vec3 a=texture2D(A,p).rgb,b=texture2D(B,p).rgb;vec2 d=vec2(0.);
 // clouds: every depth leans on its own slow path and the billows swell
 vec2 n=no(p*vec2(.8,1.5)+vec2(-t*3./${LOOP}.,t/${LOOP}.)).gb-.5;float far=smoothstep(900.,300.,Y);
 d+=(vec2(sin(w(16.)+Y*.0050)*(16.+12.*far)+sin(w(25.)+x*3.+Y*.003)*5.,sin(w(20.)+x*4.)*6.)+n*vec2(30.,15.)*slope.z)*a.g*amt.x*(1.-exp(-p.x*W/42.))*(1.-exp(-(1.-p.x)*W/42.));
 // one wind for everything that grows: gusts cross the picture from left to right
 float gust=no(vec2(x*.55-t*14./${LOOP}.,Y/2100.+t*2./${LOOP}.)).r,g2=smoothstep(.40,.66,gust);
 vec2 f=no(p*vec2(2.1,4.2)+vec2(-t*18./${LOOP}.,t*5./${LOOP}.)).rg-.5;
 d+=(vec2(sin(w(40.)+x*5.+Y*.004)*3.4+g2*7.,sin(w(50.)+x*7.+Y*.006)*2.4)+f*vec2(8.,6.)*(.7+g2*.5))*b.g*amt.y;
 float deep=a.b*a.b;d+=vec2((sin(w(48.)+x*11.+Y*.006)*4.+sin(w(70.)+x*23.)*1.6+g2*13.)*deep,sin(w(48.)+x*9.)*1.5*deep)*amt.z;
 // water: level ripples, small far away and wide close by
 float dep=clamp((Y-WATER.y)/420.,0.,1.),wet=b.b*WATER.x;d+=vec2(sin(Y*mix(.42,.11,dep)-w(96.)+n.x*9.)*(1.+dep*5.)+sin(Y*.06+w(44.)+x*6.)*(1.+dep*3.),sin(w(56.)+x*9.+Y*.05)*(.6+dep*1.6))*wet;
 vec2 q=p-d/vec2(W,H);q=1.-abs(1.-abs(q));vec3 c=texture2D(P,q).rgb;float lum=dot(c,vec3(.3,.59,.11));
 // one broad sweep of sun after another crosses the land, wider than the page; the grass answers with its own lighter strokes
 float land=b.r*amt.w,u=x*slope.x+(Y-1100.)/1536.*slope.y+(Y-1000.)/1536.*.55+(no(vec2(x*.2,Y/4000.)).b-.5)*.22;
 float sun=.5+.5*cos(T*(u*.75-t*22./${LOOP}.));c=mix(c,c*mix(vec3(.74,.82,.95),vec3(1.13,1.10,1.02),smoothstep(.1,.9,sun)),land);
 float blade=smoothstep(.0,.10,lum-dot(texture2D(P,q+vec2(.012,.004)).rgb,vec3(.3,.59,.11)));c+=c*blade*a.b*amt.z*(.10+.34*g2);
 c+=c*b.g*amt.y*g2*smoothstep(.16,.5,lum)*.20;
 // the light behind the words, the soft patch under the lower text and the shade behind the icons
 float fr=0.;
SHOW
LEAVES
 // under text only the darkest tones are lifted, so the painting stays a painting
 lum=dot(c,vec3(.3,.59,.11));vec2 e=(px-box.xy)/box.zw;float k=1.-smoothstep(.55,1.25,length(max(abs(e)-.35,0.))/.65);HILL
 if(INK.x>.5)c*=mix(vec3(1.),min(1.,(veil>.3?.29:.352)/max(lum,.01))*vec3(.94,.97,1.12),k);else{c+=vec3(.86,1.05,.98)*max(0.,LIFT-lum)*k;c=mix(c,vec3(1.,.965,.88),k*veil);}
 // the lower text: the painting's own strokes grow lighter (or deeper, under light words) in a level band across the page, so no patch shows
 e=(px-low.xy)/low.zw;k=(1.-smoothstep(.55,1.9,abs(e.y)))*(1.-.45*smoothstep(1.,2.2,e.x));lum=dot(c,vec3(.3,.59,.11));
 if(INK.y>.5)c=mix(c,pow(c,vec3(1.25))*min(1.,LOWA/max(dot(pow(c,vec3(1.25)),vec3(.3,.59,.11)),.01))*LOWC,k*smoothstep(LOWA*.7,LOWA*1.2,lum));else{c=pow(c,vec3(mix(1.,.46,k)));lum=dot(c,vec3(.3,.59,.11));c+=(c/max(lum,.05)*.6+LOWC*.4)*max(0.,LOWA-lum)*k*.8;c=mix(c,LOWC*(LOWA+.06),k*CALM);}
 e=(px-rail.xy)/rail.zw;k=clamp(1.-length(vec2(min(e.x,0.),max(abs(e.y)-.45,0.)/.95)),0.,1.);k=k*k*(3.-2.*k);k=mix(k,1.-(1.-k)*(1.-k),.45);
 c=mix(c,pow(c,vec3(1.35))*mix(vec3(.46,.57,.72),vec3(.72,.53,.44),smoothstep(-.02,.2,c.r-c.b)),k*.88);
 float o=pass<.5?1.:max(MASK*meets,fr);gl_FragColor=vec4(c*o,o);}`;
const LEAF=` // petals or leaves on the wind, half of them behind the words and half in front, each its own size, turning as it falls
 for(int n=0;n<6;n++){float f=float(n),h1=fract(f*.618+.13),h2=fract(f*.381+.47),h3=fract(f*.733+.29),k=9.+floor(h1*h1*20.),r=(4.+h2*h2*4.5)*view3,a1=fract(t*k/${LOOP}.+h3*7.);
  float dive=mix(-.26,.20,h3),curl=mix(10.,58.,h2*h2);vec2 o=px-vec2((a1*1.24-.12+.035*sin(a1*T*(1.+floor(h2*3.))+f*2.))*wide.x,wide.y*(.22+.66*fract(f*.47+.1)+dive*a1)+sin(a1*T*(1.+floor(h1*2.))+f*1.7)*curl+sin(a1*T*(3.+floor(h3*4.))+f)*curl*.22);
  float an=a1*T*(1.+floor(h3*4.))*(h1>.5?1.:-1.)+f,cs=cos(an),sn=sin(an);o=vec2(cs*o.x+sn*o.y,(-sn*o.x+cs*o.y)/(.30+.70*abs(cos(a1*T*(2.+floor(h2*4.))+f))));o.y+=o.x*o.x/r*.22;
  float dd=length(vec2(o.x,abs(o.y)+r*.75))-r*1.25;vec3 lf=mix(LEAFA,LEAFB,smoothstep(-.4,.4,o.y))*(1.+.16*o.x/r);float al=clamp(.55-dd*.75,0.,1.);c=mix(c,lf,al);fr=max(fr,al*step(.5,mod(f,2.)));}`;
// what each picture does of its own. fr = how much of this spot also passes in front of the words
const SHOW={
 // sand blowing off the crests of the dunes
 desert:`float ed=max(0.,texture2D(A,q+vec2(-.012,.017)).r-texture2D(A,q).r),sa=smoothstep(.46,.70,no(vec2(x*1.1-t*46./${LOOP}.,Y/420.+x*.3)).r)*ed;c=mix(c,vec3(1.,.88,.66),sa*.8);fr=max(fr,sa*.22);`,
 // the painted stars and a few more, each breathing in its own time, and light wandering up the Milky Way
 night:`float sky=(1.-smoothstep(.2,.8,texture2D(A,q).r))*(1.-smoothstep(780.,880.,Y));vec2 sc=vec2(.0052,.0024);float av=(dot(texture2D(P,q+sc).rgb+texture2D(P,q-sc).rgb+texture2D(P,q+sc*vec2(1.,-1.)).rgb+texture2D(P,q-sc*vec2(1.,-1.)).rgb,vec3(.3,.59,.11)))*.25,st=smoothstep(.05,.20,lum-av)*sky;
  c+=c*st*(.55+.75*sin(w(floor(40.+30.*no(p*3.).r))+no(p*2.3).g*60.));c*=1.+(no(p*vec2(.35,.5)+vec2(t*2./${LOOP}.,t*5./${LOOP}.)).b-.5)*1.1*smoothstep(.34,.62,lum)*sky;
  vec2 ce=floor(px/30.),h4=vec2(ha(ce),ha(ce+7.));float tw=.5+.5*sin(w(floor(30.+50.*h4.x))+h4.y*6.28);c+=vec3(1.,.96,.88)*(1.-smoothstep(.3,mix(1.,2.1,h4.x*h4.y),length(px-(ce+.15+.7*h4)*30.)))*step(.25,ha(ce+3.))*sky*tw;`,
 // two depths of soft rain, one of them in front of the words, and brighter and darker curtains crossing the valley
 rain:`float cu=no(vec2(x*.5-Y/9000.-t*12./${LOOP}.,Y/9000.)).b-.5;c*=1.+cu*.34*(1.-a.r)*smoothstep(560.,760.,Y)*(1.-smoothstep(1000.,1250.,Y));
  for(int n=0;n<2;n++){float f=float(n),cw=mix(17.,31.,f),u=px.x+px.y*.16,ci=floor(u/cw),h5=ha(vec2(ci,f)),ln=mix(170.,300.,f),v2=fract(px.y/ln-t*floor(mix(340.,300.,f)+h5*60.)/${LOOP}.+h5*9.),xx=abs(fract(u/cw)-.2-.6*h5)*cw,dr=(1.-smoothstep(.3,mix(.9,1.3,f),xx))*smoothstep(.72,.97,v2)*(1.-smoothstep(.97,1.,v2))*smoothstep(-10.,120.,px.y);dr*=mix(.34,.42,f)*step(.35,ha(vec2(ci,f+4.)));c=mix(c,vec3(.94,.96,1.),dr);fr=max(fr,dr*f);}
  float gl=smoothstep(.60,.74,no(vec2(x*1.6+sin(w(24.)+Y*.03)*.03,Y/50.-t*14./${LOOP}.)).r);c+=vec3(.5,.6,.55)*gl*wet*.5;`,
 // the words stand in the lake: from their feet down the water is in front, with a rippling edge
 lake:`float li=feet+sin(px.x*.045+w(62.))*1.5+sin(px.x*.12-w(88.))*.8;fr=max(fr,smoothstep(-.6,.9,px.y-li)*.34);float gl=smoothstep(.60,.74,no(vec2(x*.8+sin(w(20.)+Y*.02)*.03,Y/mix(26.,60.,dep)-t*3./${LOOP}.)).r)*(1.-smoothstep(.12,.5,abs(x-.52)));c+=vec3(.42,.38,.28)*gl*wet*mix(.14,.36,dep);`,
 // a warm light walks along the path and falls a little on the grass beside it
 road:`float go=fract(t*24./${LOOP}.),po=mix(1500.,965.,go),wi=mix(120.,20.,go),lt=exp(-(Y-po)*(Y-po)/(wi*wi))*smoothstep(0.,.12,go)*(1.-smoothstep(.86,1.,go)),sp=.25*(texture2D(B,q+vec2(.05,0.)).b+texture2D(B,q-vec2(.05,0.)).b+texture2D(B,q+vec2(.022,.006)).b+texture2D(B,q-vec2(.022,.006)).b);c+=vec3(1.,.74,.30)*lt*(b.b*.42+sp*.22*(1.-b.b));`,
 // broad light turning over the cumulus
 cloud:`c*=mix(vec3(1.),mix(vec3(.90,.88,.94),vec3(1.09,1.07,1.02),smoothstep(.1,.9,sun)),a.g);`,
 dusk:`c*=mix(vec3(1.),mix(vec3(.93,.91,.96),vec3(1.07,1.05,1.),smoothstep(.1,.9,sun)),a.g);`};
// tip: where the front thing begins in the painting (0..1536). rise: how far up the last big line it reaches; hang: how far down the first big line, for a thing above the words
// lift: how light the picture gets behind dark words; hill: the front thing keeps its own tone
// x: this point of the painting (0..704) lies at this share of the width. ink: light words above, below. water: on, and where it begins
const SCENES={
 mountain:{tip:643,rise:.15,x:[375,.52],slope:[1,-.35,1],amt:[1.4,0,1,1],low:['vec3(.97,1.,.93)',.66],leaf:['vec3(1.,.80,.86)','vec3(.96,.60,.74)']},
 olive:{tip:640,rise:.32,x:[30,0],slope:[1,.2,1],amt:[1,1,1,1],low:['vec3(1.02,.98,.84)',.66],leaf:['vec3(.62,.76,.36)','vec3(.30,.52,.33)']},
 desert:{lift:.60,tip:1030,rise:.36,x:[545,.72],slope:[1,.3,.35],amt:[1.5,0,1,1.1],low:['vec3(1.04,.97,.86)',.66],leaf:['vec3(1.,.74,.88)','vec3(.92,.47,.74)']},
 night:{hill:'.55',tip:765,rise:.13,x:[352,.5],slope:[1,.2,.35],amt:[1.2,0,0,0],low:['vec3(.86,.80,1.45)',.36],ink:[1,1],water:[1,1212]},
 rain:{calm:.45,lift:.53,tip:660,hang:-.03,x:[0,0],slope:[1,.2,.35],amt:[.9,0,1,.8],low:['vec3(.98,1.02,.92)',.68],water:[1,960]},
 lake:{lift:.55,tip:1130,rise:-.10,x:[352,.5],slope:[1,.2,.35],amt:[1.5,0,0,1],low:['vec3(.9,1.03,1.05)',.66],water:[1,950],mirror:1},
 road:{tip:966,rise:.0,x:[470,.62],slope:[1,.2,.35],amt:[1.6,0,1.1,1],low:['vec3(.98,1.03,.88)',.66]},
 cloud:{lift:.61,tip:500,rise:-.01,x:[250,.42],slope:[1,.5,.35],amt:[1.7,0,1,0],low:['vec3(1.05,.97,.92)',.68]},
 dusk:{lift:.56,hill:'1.',tip:1118,rise:-.06,x:[200,.42],slope:[1,.4,.35],amt:[1.6,0,1.2,0],low:['vec3(1.)',.30],ink:[0,1]}};
// how the painting lies on the page: it grows and slides until its peak or crown reaches the feet of the last big line, and always fills the page.
// A long verse would need too much enlarging; then the painting simply fills the page and nothing passes in front of the words (meets: false)
// pages without big words (a quiz, a prayer): the painting fills the page and everything lies on it
export function frame(page,id){const o=SCENES[id],bg=page.querySelector('.l-bg'),key=page.querySelector('.l-key'),w=bg.offsetWidth,h=bg.offsetHeight;if(!key){const s=Math.max(w/704,h/1536);return{w,h,want:h,s,ox:Math.max(0,Math.min(704*s-w,o.x[0]*s-o.x[1]*w)),oy:(1536*s-h)*.35,meets:false}}
 const b=bg.getBoundingClientRect(),k=key.getBoundingClientRect(),y=k.top-b.top,fs=parseFloat(getComputedStyle(key).fontSize);
 const want=o.hang?y+fs*(.14+o.hang):y+k.height-fs*(.20+o.rise),fill=Math.max(w/704,h/1536),s=Math.min(fill*1.4,Math.max(w/704,(h-want)/(1536-o.tip),want/o.tip)),oy=Math.max(0,Math.min(1536*s-h,o.tip*s-want));
 return{w,h,fs,want,s,ox:Math.max(0,Math.min(704*s-w,o.x[0]*s-o.x[1]*w)),oy,meets:Math.abs(oy-(o.tip*s-want))<1}}
export async function startScene(page,id){
 const o=SCENES[id],bg=page.querySelector('.l-bg'),say=page.querySelector('.l-say'),key=page.querySelector('.l-key')||say,plain=key===say,cv=document.createElement('canvas'),fr=document.createElement('canvas');cv.className='l-sea';fr.className='l-front';cv.setAttribute('aria-hidden','true');fr.setAttribute('aria-hidden','true');
 const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'}),two=fr.getContext('2d');if(!gl||!two)return;
 const im=await Promise.all([pic(id+'.webp'),pic(id+'-a.webp'),pic(id+'-b.webp'),pic('noise.png')]),calm=still;let U,raf=0,lost=false,w,h,fh,fy,d,foot=0,mir=null,seenAs='';
 const setup=()=>{const sh=(k,x)=>{const z=gl.createShader(k);gl.shaderSource(z,x);gl.compileShader(z);return z},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,SF.replace('SHOW',SHOW[id]||'').replace('LEAVES',o.leaf?LEAF.replace('LEAFA',o.leaf[0]).replace('LEAFB',o.leaf[1]):'').replace('MASK',o.mirror?'0.':'smoothstep(.25,.75,texture2D(A,q).r)').replaceAll('LOWC',o.low[0]).replaceAll('LOWA',o.low[1].toFixed(2)).replace('LIFT',(o.lift||.5).toFixed(3)).replace('CALM',(o.calm||0).toFixed(2)).replace('HILL',o.hill?`k*=1.-${o.hill}*smoothstep(.6,.95,texture2D(A,q).r);`:'').replaceAll('INK',`vec2(${(o.ink||[0,0]).map(v=>v+'.')})`).replaceAll('WATER',`vec2(${(o.water||[0,0]).map(v=>v+'.')})`)));gl.linkProgram(pr);return pr},dress=async pr=>{gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);const u=n=>gl.getUniformLocation(pr,n);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  for(const [k,i] of im.entries()){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);const r=k===3?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const [p,x] of [[gl.TEXTURE_WRAP_S,r],[gl.TEXTURE_WRAP_T,r],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,x);gl.uniform1i(u('PABN'[k]),k);await breathe()}
  gl.uniform4f(u('amt'),...o.amt);gl.uniform3f(u('slope'),...o.slope);U=Object.fromEntries('t s veil pass org view box low rail wide view3 feet meets'.split(' ').map(n=>[n,u(n)]))};
 const size=()=>{w=bg.offsetWidth;h=bg.offsetHeight;d=Math.min(devicePixelRatio||1,2);const b=bg.getBoundingClientRect(),R=e=>{const r=e.getBoundingClientRect();return {x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height}},k=R(key),fs=parseFloat(getComputedStyle(key).fontSize);
  const {want,s,ox,oy,meets}=frame(page,id);{const q=R(say);fy=Math.max(0,q.y-12);fh=plain?1:Math.ceil(k.y+k.h-fy+fs*(o.mirror?1.5:.45))}foot=want;mir=null;
  cv.width=Math.round(w*d);cv.height=Math.round(h*d)+Math.round(fh*d);cv.style.height=h+Math.round(fh*d)/d+'px';fr.width=cv.width;fr.height=Math.round(fh*d);const q=R(say);fr.style.cssText=`left:${-q.x}px;top:${fy-q.y}px;width:${w}px;height:${fh}px;--y:${fy}px`;
  gl.uniform1f(U.s,s);gl.uniform2f(U.wide,w,h);gl.uniform1f(U.view3,Math.min(1.15,w/390));gl.uniform1f(U.feet,want);gl.uniform2f(U.org,ox,oy);gl.uniform1f(U.meets,meets?1:0);gl.uniform4f(U.box,q.x+q.w/2,q.y+q.h/2,q.w/2+40,q.h/2+60);
  const l=page.querySelector('.l-info'),i=R(l),e=page.querySelector('.l-read'),low=i.h-(e?R(e).h:0),r=rail(page);gl.uniform4f(U.low,i.x+i.w/2,i.y+low/2,i.w/2+62,low/2+40);gl.uniform4f(U.rail,r.x+r.w*.7,r.y+r.h/2,r.w*Math.min(3.1,innerWidth/168),r.h*.68);gl.uniform1f(U.veil,+getComputedStyle(page).getPropertyValue('--veil')||0)};
 const paint=x=>{if(!cv.width||!fr.width||!fr.height)return; // the feed is hidden
  gl.uniform1f(U.t,x%LOOP);const F=fr.height,M=cv.height-F;gl.viewport(0,F,cv.width,M);gl.uniform4f(U.view,0,0,w,h);gl.uniform1f(U.pass,0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,cv.width,F);gl.viewport(0,0,cv.width,F);gl.uniform4f(U.view,0,fy,w,F/d);gl.uniform1f(U.pass,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);two.clearRect(0,0,fr.width,F);two.drawImage(cv,0,M,cv.width,F,0,0,cv.width,F);if(o.mirror&&!plain)echo(x)};
 // the last big line, upside down in the water, broken into slices by the same ripples
 const echo=x=>{const fs=parseFloat(getComputedStyle(key).fontSize);const W=[...key.querySelectorAll('.l-w')],op=W.map(e=>+getComputedStyle(e).opacity),as=op.map(v=>v.toFixed(2)).join();if(!mir||as!==seenAs){seenAs=as;const r=W.map(e=>e.getBoundingClientRect()),b=bg.getBoundingClientRect(),lo=Math.max(...r.map(e=>e.top));mir=document.createElement('canvas');mir.width=fr.width;mir.height=Math.ceil(fs*1.05*d);const m=mir.getContext('2d');m.scale(d,-d);m.font=`750 ${fs}px Alegreya Var`;m.letterSpacing=getComputedStyle(key).letterSpacing;m.fillStyle=getComputedStyle(key).color;m.textBaseline='alphabetic';W.forEach((e,n)=>{if(r[n].top>lo-24){m.globalAlpha=op[n];m.fillText(e.textContent,r[n].left-b.left,-fs*.07)}})}
  const y0=(foot-fy)*d,st=Math.max(2,Math.round(2*d));for(let y=0;y<mir.height;y+=st){const u=y/d,g=1-y/mir.height;two.globalAlpha=.34*g*g+.04*g;two.drawImage(mir,0,y,mir.width,st,(Math.sin(u*.34-x*Math.PI*2*96/LOOP)*(.8+u*.07)+Math.sin(u*.13+x*Math.PI*2*44/LOOP)*(.6+u*.05))*d,y0+y,mir.width,st)}two.globalAlpha=1};
 const now=()=>clock.at??performance.now()/1000;let seen=true;const run=()=>{raf=0;if(lost||!seen||document.hidden||clock.hold&&clock.only!==page)return;paint(now());if(!still.on&&clock.at===undefined)raf=requestAnimationFrame(run)},wake=()=>{if(!raf)raf=requestAnimationFrame(run)};
 const pr=setup();await ready(gl,pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(id+' '+gl.getAttachedShaders(pr).map(z=>gl.getShaderInfoLog(z)).join());
 await dress(pr);size();if(!page.isConnected){gl.getExtension('WEBGL_lose_context')?.loseContext();return}bg.querySelector('img').after(cv);paint(still.on?4:now());if(!plain)say.append(fr);const eyes=[];
 eyes.push(new IntersectionObserver(e=>{seen=e.at(-1).intersectionRatio>=.002;seen&&wake()},{threshold:[0,.002,.02]}),new MutationObserver(wake),new ResizeObserver(()=>{if(!lost){size();paint(still.on?4:now())}}));eyes[0].observe(page);eyes[1].observe(page,{attributes:true,attributeFilter:['class']});eyes[2].observe(page);document.addEventListener('visibilitychange',wake);calm.addEventListener('change',wake);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cv.style.visibility=fr.style.visibility='hidden'});cv.addEventListener('webglcontextrestored',async()=>{await dress(setup());lost=false;size();cv.style.visibility=fr.style.visibility='';wake()});
 wake();return {wake,size:()=>{if(!lost){size();paint(still.on?4:now())}},stop:()=>{lost=true;cancelAnimationFrame(raf);eyes.forEach(e=>e.disconnect());document.removeEventListener('visibilitychange',wake);calm.removeEventListener('change',wake);cv.remove();fr.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()},at:x=>{clock.at=x;paint(x);gl.finish()},gl,cv,cost:n=>{const z=new Uint8Array(4),q=performance.now();for(let k=0;k<n;k++){paint(k*.033);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,z)}return (performance.now()-q)/n}};
}
