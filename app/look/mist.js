// One painted cloud, a little wider than the page. It passes in front of the big words' feet, sways slowly from side to side and its billows swell.
import {LOOP,VS,pic,breathe,ready,rail} from './base.js';
const CF=`precision highp float;varying vec2 v;uniform sampler2D C,N;uniform float t,lift;uniform vec2 res,crest;uniform vec4 rail;
const float T=6.2831853,W=1.2;
void main(){vec2 p=vec2((v.x-.5)/W+.5,crest.x+(v.y*res.y-crest.y)/(res.x*W*728./1024.));float a=T*t/240.;
 // a verse that reaches far to the right needs the sky there: the tall head sinks to the crest
 if(p.y<crest.x)p.y=crest.x-(crest.x-p.y)*lift;
 vec2 n=texture2D(N,p*vec2(.62,.5)+vec2(-t*2.,t)/240.).gb-.5,m=texture2D(N,p*vec2(1.5,1.2)+vec2(t*4.,-t*3.)/240.).rg-.5;
 vec2 d=vec2(sin(a*15.)*.040+sin(a*17.+p.y*7.)*.007,sin(a*20.+p.x*4.)*.007)+(n*vec2(.044,.046)+m*vec2(.007,.009))*vec2(1.,mix(.45,1.,smoothstep(.30,.45,p.y)));
 vec2 q=p+d;vec4 c=texture2D(C,vec2(clamp(q.x,.002,.998),clamp(q.y,.002,.998)));c.a*=step(0.,q.y+.004)*step(q.y,1.);
 c.rgb+=vec3(.9,1.,1.08)*max(0.,.72-dot(c.rgb,vec3(.3,.59,.11)))*.8;
 vec2 e=(v*res-rail.xy)/rail.zw;float s=clamp(1.-length(vec2(e.x,max(abs(e.y)-.5,0.)/.5)),0.,1.);s=s*s*(3.-2.*s);s=1.-(1.-s)*(1.-s);
 c.rgb=mix(c.rgb,pow(c.rgb,vec3(1.35))*vec3(.44,.54,.72),s*.74);gl_FragColor=vec4(c.rgb*c.a,c.a);}`;
export async function startCloud(page,put){
 const cv=document.createElement('canvas');cv.className='l-mist';cv.setAttribute('aria-hidden','true');put(cv);
 const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)return;
 const im=await Promise.all([pic('bank.webp'),pic('noise.png')]);let U,lost=false;
 const setup=async()=>{const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,CF));gl.linkProgram(pr);await ready(gl,pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);const u=n=>gl.getUniformLocation(pr,n);
  for(const [k,i] of im.entries()){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [p,x] of [[gl.TEXTURE_WRAP_S,k?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,k?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,x);gl.uniform1i(u('CN'[k]),k);await breathe()}
  U={t:u('t'),crest:u('crest'),lift:u('lift'),res:u('res'),rail:u('rail')}};
 // the crest reaches the feet of the big words
 const size=()=>{const say=page.querySelector('.l-say').getBoundingClientRect(),k=page.querySelector('.l-key'),r=k.getBoundingClientRect(),fs=parseFloat(getComputedStyle(k).fontSize),P=page.getBoundingClientRect(),w=cv.offsetWidth,H=w*1.2*728/1024,up=Math.ceil(H*.29);
  const right=(Math.max(...[...k.querySelectorAll('.l-w')].map(e=>e.getBoundingClientRect().right))-P.left)/P.width;cv.style.top=r.bottom-say.top-fs*.105-up+'px';cv.style.height=Math.ceil(H*.80)+up+'px';
  const h=cv.offsetHeight,d=Math.min(devicePixelRatio||1,2);gl.uniform2f(U.crest,.262,up);gl.uniform1f(U.lift,1+Math.max(0,right-.68)*26);cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);{const r=rail(page),b=cv.getBoundingClientRect();gl.uniform2f(U.res,w,h);gl.uniform4f(U.rail,P.left+r.x+r.w*.7-b.left,P.top+r.y+r.h/2-b.top,r.w*Math.min(2.5,innerWidth/190),r.h*.68)}};
 await setup();size();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cv.style.visibility='hidden'});cv.addEventListener('webglcontextrestored',async()=>{await setup();lost=false;size();cv.style.visibility=''});
 return {stop:()=>{lost=true;cv.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()},size:()=>lost||size(),paint:s=>{if(lost)return;gl.uniform1f(U.t,s%LOOP);gl.drawArrays(gl.TRIANGLES,0,3)},gl};
}
