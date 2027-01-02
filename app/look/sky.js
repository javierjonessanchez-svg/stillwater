// The sky over Home, a Bible chapter, Journey and Friends, moving. Same method as the verse pages (land.js), cut down to the strip you can see.
// The painting is drawn once, and the cloud that stands in front of the greeting (and half of the petals) a second time into .hm-front, so both always match.
// sky-a.webp: R in front of the words, G clouds, B sunlit land. Every speed is a whole number of turns in LOOP seconds, so the end meets the start.
import {LOOP,VS,pic,breathe,ready,clock,still} from './base.js';
const FS=`precision highp float;varying vec2 v;uniform sampler2D P,A,N;uniform float t,s,pass,small;uniform vec2 org,wide;uniform vec4 view,box,keep;
const float T=6.2831853,W=704.,H=1536.;
float w(float n){return t*T*n/${LOOP}.;}vec3 no(vec2 p){return texture2D(N,p).rgb;}
void main(){vec2 px=view.xy+v*view.zw,p=(px+org)/(vec2(W,H)*s);p=clamp(p,0.,1.);float x=p.x,Y=p.y*H;vec3 a=texture2D(A,p).rgb;
 // clouds: every depth leans on its own slow path and the billows swell; the sides stand still, where the next page's picture joins
 vec2 n=no(p*vec2(.8,1.5)+vec2(-t*3./${LOOP}.,t/${LOOP}.)).gb-.5;
 vec2 d=(vec2(sin(w(16.)+Y*.0050)*17.+sin(w(25.)+x*3.+Y*.003)*5.,sin(w(20.)+x*4.)*4.)+n*vec2(34.,13.))*a.g*AMT*(1.-exp(-x*W/42.))*(1.-exp(-(1.-x)*W/42.));
 vec2 q=clamp(p-d/vec2(W,H),0.,1.);vec3 c=texture2D(P,q).rgb;
 // broad light turns over the clouds and crosses the land
 float sun=.5+.5*cos(T*((x+(Y-400.)/1536.*.8+(no(vec2(x*.2,Y/4000.)).b-.5)*.22)*.75-t*22./${LOOP}.));sun=smoothstep(.1,.9,sun);
 c*=mix(vec3(1.),mix(vec3(.91,.90,.95),vec3(1.08,1.06,1.02),sun),a.g*(1.-a.b));c*=mix(vec3(1.),mix(vec3(.74,.82,.95),vec3(1.12,1.09,1.02),sun),a.b);
 float fr=0.;
 // petals on the wind, half behind the words and half in front; never over a button
 for(int j=0;j<5;j++){float f=float(j),h1=fract(f*.618+.13),h2=fract(f*.381+.47),h3=fract(f*.733+.29),k=9.+floor(h1*h1*18.),r=(3.2+h2*h2*3.4)*small,a1=fract(t*k/${LOOP}.+h3*7.);
  vec2 o=px-vec2((a1*1.24-.12+.035*sin(a1*T*(1.+floor(h2*3.))+f*2.))*wide.x,wide.y*(.12+.66*fract(f*.47+.1)+mix(-.12,.26,h3)*a1)+sin(a1*T*(1.+floor(h1*2.))+f*1.7)*mix(6.,20.,h2)+sin(a1*T*(3.+floor(h3*4.))+f)*4.);
  float an=a1*T*(1.+floor(h3*4.))*(h1>.5?1.:-1.)+f,cs=cos(an),sn=sin(an);o=vec2(cs*o.x+sn*o.y,(-sn*o.x+cs*o.y)/(.30+.70*abs(cos(a1*T*(2.+floor(h2*4.))+f))));o.y+=o.x*o.x/r*.22;
  float al=clamp(.55-(length(vec2(o.x,abs(o.y)+r*.75))-r*1.25)*.75,0.,1.);c=mix(c,mix(LEAFA,LEAFB,smoothstep(-.4,.4,o.y))*(1.+.16*o.x/r),al);fr=max(fr,al*step(.5,mod(f,2.)));}
 // behind the words only the darker tones are lifted, so the painting stays a painting
 float lum=dot(c,vec3(.3,.59,.11));vec2 e=(px-box.xy)/box.zw;float k=1.-smoothstep(.55,1.3,length(max(abs(e)-.35,0.))/.65);c+=vec3(.90,1.03,.98)*max(0.,LIFT-lum)*k;c=mix(c,vec3(1.,.965,.88),k*VEIL);
 vec2 b=abs(px-keep.xy)-keep.zw;float o=pass<.5?1.:max(smoothstep(.25,.75,texture2D(A,q).r),fr)*smoothstep(0.,12.,max(b.x,b.y));gl_FragColor=vec4(c*o,o);}`;
// tip: where the front cloud begins in the painting (0..1536); rise: how far up the greeting it reaches, in letter heights
// foot: the words whose feet the cloud reaches; words: what it keeps readable. A page chooses with data-sky on its .hm-top
const SKY={sky:{tip:538,rise:.13,amt:1.25,lift:.63,veil:.10,foot:'h1',words:'h1',leaf:['vec3(1.,.90,.68)','vec3(.96,.60,.45)']},
 blue:{tip:262,rise:-.45,amt:1.25,lift:.60,veil:.16,foot:'.jl p',words:'.jl',leaf:['vec3(1.,.84,.90)','vec3(.97,.62,.76)']},
 rise:{tip:492,rise:-.35,amt:1.2,lift:.60,veil:.12,foot:'.fl p',words:'.fl',leaf:['vec3(1.,.90,.68)','vec3(.96,.60,.45)']}},of=top=>SKY[top.dataset.sky]||SKY.sky;
/* lays the still painting where the moving one will be. top: the .hm-top of Home */
function place(top){const bg=top.querySelector('.hm-bg'),B=bg.getBoundingClientRect(),R=e=>{const r=e.getBoundingClientRect();return{x:r.left-B.left,y:r.top-B.top,w:r.width,h:r.height}},o=of(top),foot=top.querySelector(o.foot)||top.querySelector('h1'),w=bg.offsetWidth,s=w/704,ih=1536*s,f=R(foot),l=R(top.querySelector(o.words)||foot),fs=parseFloat(getComputedStyle(foot).fontSize);
 const strip=bg.offsetHeight,oy=Math.max(0,Math.min(ih-strip,o.tip*s-(f.y+f.h-fs*(.14+o.rise)))),i=bg.querySelector('img');i.style.cssText=`top:${-oy}px;height:${ih}px`;
 const fy=Math.max(0,Math.floor(l.y-10));return{w,s,oy,strip,t:l,b:top.querySelector('.hm-side')?R(top.querySelector('.hm-side')):{x:-99,y:-99,w:0,h:0},fy,fh:Math.ceil(l.y+l.h+10)-fy}}
let now=null,where=null,redo=null;export function stopSky(){now?.();now=where=redo=null}
/* which page has the moving sky now. fitSky: its words have changed */
export const skyOf=()=>now&&where,fitSky=()=>redo?.();
/* starts the sky; a phone without WebGL keeps the still painting */
export async function startSky(top){stopSky();let over=false,w,s,oy,strip,fy,fh,d,U,raf=0,lost=false,time=0,last=0,seen=true;const o=of(top),name=top.dataset.sky||'sky',off=[],bg=top.querySelector('.hm-bg');where=top;now=()=>{over=true;off.forEach(f=>f())};const end=()=>over||!top.isConnected;
 place(top);await document.fonts.ready;if(end())return;place(top);
 const cv=document.createElement('canvas'),fg=document.createElement('canvas');cv.className='hm-sky';fg.className='hm-front';for(const c of[cv,fg])c.setAttribute('aria-hidden','true');
 const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'}),two=fg.getContext('2d');if(!gl||!two)return;off.push(()=>{lost=true;cancelAnimationFrame(raf);cv.remove();fg.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()});
 const im=await Promise.all([pic(name+'.webp'),pic(name+'-a.webp'),pic('noise.png')]);if(end())return;
 const build=()=>{const sh=(k,x)=>{const z=gl.createShader(k);gl.shaderSource(z,x);gl.compileShader(z);return z},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS.replace('AMT',o.amt.toFixed(2)).replace('LIFT',o.lift.toFixed(2)).replace('VEIL',o.veil.toFixed(2)).replace('LEAFA',o.leaf[0]).replace('LEAFB',o.leaf[1])));gl.linkProgram(pr);return pr};
 const dress=async pr=>{gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  for(const[k,i]of im.entries()){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);const r=k===2?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const[p,x]of[[gl.TEXTURE_WRAP_S,r],[gl.TEXTURE_WRAP_T,r],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,x);gl.uniform1i(gl.getUniformLocation(pr,'PAN'[k]),k);await breathe()}
  U=Object.fromEntries('t s pass org view box keep wide small'.split(' ').map(n=>[n,gl.getUniformLocation(pr,n)]))};
 const size=()=>{const p=place(top),{t,b}=p;({w,s,oy,strip,fy,fh}=p);if(!w)return;d=Math.min(devicePixelRatio||1,2,Math.max(1,1100/w));cv.width=Math.round(w*d);cv.height=Math.round(strip*d)+Math.round(fh*d);cv.style.height=strip+Math.round(fh*d)/d+'px';cv.style.clipPath=`inset(0 0 ${Math.round(fh*d)/d}px 0)`;fg.width=cv.width;fg.height=Math.round(fh*d);fg.style.cssText=`top:${fy}px;height:${fh}px`;
  gl.uniform1f(U.s,s);gl.uniform2f(U.org,0,oy);gl.uniform2f(U.wide,w,strip);gl.uniform1f(U.small,Math.min(1.15,w/440));gl.uniform4f(U.box,t.x+t.w/2,t.y+t.h/2,t.w/2+34,t.h/2+34);gl.uniform4f(U.keep,b.x+b.w/2,b.y+b.h/2,b.w/2+6,b.h/2+8)};
 const paint=x=>{if(!cv.width||!fg.height)return;const F=fg.height,M=cv.height-F;gl.uniform1f(U.t,x%LOOP);gl.viewport(0,F,cv.width,M);gl.uniform4f(U.view,0,0,w,strip);gl.uniform1f(U.pass,0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,cv.width,F);gl.viewport(0,0,cv.width,F);gl.uniform4f(U.view,0,fy,w,F/d);gl.uniform1f(U.pass,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);two.clearRect(0,0,fg.width,F);two.drawImage(cv,0,M,cv.width,F,0,0,cv.width,F)};
 const at=()=>clock.at??(still.on?4:time),idle=()=>lost||document.hidden||!seen;
 const run=n=>{raf=0;if(idle()){last=0;return}if(last)time+=Math.min(.1,(n-last)/1000);last=n;paint(at());if(!still.on&&clock.at===undefined)raf=requestAnimationFrame(run)},wake=()=>{if(!raf&&!idle())raf=requestAnimationFrame(run)},again=()=>{if(!lost){size();paint(at())}};
 const pr=build();await ready(gl,pr);if(end())return;if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){if(!gl.isContextLost())console.error('sky',gl.getAttachedShaders(pr).map(z=>gl.getShaderInfoLog(z)).join());return}
 await dress(pr);if(end())return;size();paint(at());bg.querySelector('img').after(cv);top.append(fg);
 const eye=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;wake()}),box=new ResizeObserver(again);eye.observe(top);box.observe(top);document.addEventListener('visibilitychange',wake);still.addEventListener('change',wake);off.push(()=>{eye.disconnect();box.disconnect();document.removeEventListener('visibilitychange',wake);still.removeEventListener('change',wake)});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!over){lost=true;cv.style.visibility=fg.style.visibility='hidden'}});cv.addEventListener('webglcontextrestored',async()=>{await dress(build());lost=false;again();cv.style.visibility=fg.style.visibility='';wake()});
 redo=again;wake()}
