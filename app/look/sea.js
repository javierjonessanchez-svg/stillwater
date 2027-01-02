// The sea painting, moving. One full-screen WebGL pass: the finished painting is bent, never cut and slid, so no holes or doubled edges.
// Every speed is a whole number of turns in LOOP seconds, so the end meets the start exactly.
import {LOOP,VS,pic,breathe,ready,clock,still,rail} from './base.js';import {startCloud} from './mist.js';
const FS=`precision highp float;varying vec2 v;uniform sampler2D P,S,M,N;uniform float t,mode,veil,off;uniform vec2 fit,res,tilt;uniform vec4 box,low,rail;
const float T=6.2831853,W=704.,H=1536.;
float w(float n){return t*T*n/${LOOP}.;} // n turns per loop
float poly(vec4 a,float b,float x){return a.x+x*(a.y+x*(a.z+x*(a.w+x*b)));}
vec3 no(vec2 p){return texture2D(N,p).rgb;}
float L0(float x){return poly(vec4(846.950,6.906,-55.912,132.536),-72.469,x);}
float L1(float x){return poly(vec4(940.431,-122.095,379.208,-644.359),324.561,x);}
float L2(float x){return poly(vec4(992.903,160.214,-586.275,416.697),-73.195,x);}
float L3(float x){return poly(vec4(1142.875,93.285,-491.264,322.369),-36.910,x);}
float L4(float x){return poly(vec4(1251.051,99.622,-1013.380,1288.248),-547.018,x);}
float L5(float x){return poly(vec4(1399.738,-173.884,-525.063,884.191),-466.180,x);}
float row(float u,vec4 a,vec2 b){return u<1.?mix(a.x,a.y,u):u<2.?mix(a.y,a.z,u-1.):u<3.?mix(a.z,a.w,u-2.):u<4.?mix(a.w,b.x,u-3.):mix(b.x,b.y,u-4.);}
void main(){
 vec2 p=vec2((v.x-.5)*fit.x+.5,v.y*fit.y+off);p.x=abs(p.x);p.x=p.x>1.?2.-p.x:p.x;float x=p.x,Y=p.y*H;
 vec3 c;vec2 q=p;
 float hz=L0(x);
 if(Y<hz){ // ---- sky: each depth of cloud leans on its own slow path, and the billows swell a little
  vec3 m=texture2D(M,p).rgb;float k=m.b;
  float deep=smoothstep(330.,800.,Y);
  vec2 d=vec2(sin(w(10.)+Y*.0035)*mix(15.,25.,deep)+sin(w(15.)+x*3.)*3.,cos(w(10.)+x*2.)*5.);
  vec2 n=no(p*vec2(1.1,2.4)+vec2(-t*2./${LOOP}.,0.)).gb-.5;
  d+=n*vec2(14.,12.);d+=tilt*mix(3.,9.,deep);
  float hi=(1.-smoothstep(250.,380.,Y));d+=vec2(sin(w(8.)+Y*.006)*18.,sin(w(8.)+x*3.)*6.)*hi*.8;
  d*=max(k,hi*.7)*smoothstep(0.,26.,hz-Y)*mix(1.,smoothstep(80.,165.,hz-Y),smoothstep(.50,.61,x));d.x*=(1.-exp(-p.x*W/42.))*(1.-exp(-(1.-p.x)*W/42.));
  q=p-d/vec2(W,H);c=texture2D(P,q).rgb;
  float s=length((p-vec2(451./W,615./H))*vec2(W,H));c+=vec3(1.,.9,.62)*exp(-s*s/16000.)*(.05+.035*sin(w(30.)));
 }else{
  float a1=L1(x),a2=L2(x),a3=L3(x),a4=L4(x),a5=L5(x);
  // where between the wave lines this point lies: 0 horizon, 1 and 2 the breakers, 3 the green swell, 4 last foam, 5 the waterline
  float u=Y<a1?(Y-hz)/(a1-hz):Y<a2?1.+(Y-a1)/(a2-a1):Y<a3?2.+(Y-a2)/(a3-a2):Y<a4?3.+(Y-a3)/(a4-a3):4.+(Y-a4)/(a5-a4);
  float near=smoothstep(0.,5.,u);
  // swell travels to the shore: 30 waves in a loop is one every 8 s
  float ph=w(30.)-u*2.1+x*1.3,sw=sin(ph)+.28*sin(2.*ph+.6);
  float amp=mix(2.,9.,near)*smoothstep(0.,.35,u)*mix(1.,min(1.,(a5-a3)/170.),smoothstep(2.,3.2,u));
  vec2 n1=no(vec2(x*1.3+t*4./${LOOP}.,Y/900.-t*22./${LOOP}.)).rg-.5,n2=no(vec2(x*2.6-t*6./${LOOP}.,Y/420.-t*46./${LOOP}.)).rg-.5;
  vec2 d=vec2(sw*.35+cos(ph)*.5,sw)*amp+(n1*vec2(8.,5.)+n2*vec2(2.5,2.))*mix(.25,1.,near)*smoothstep(0.,.5,u);
  // the last water runs up the sand and slides back
  float run=(.5+.5*sin(w(30.)-10.6+x*1.3))*1.;run=run*run*(3.-2.*run);
  float room=min(1.,(a5-a3)/210.),in5=smoothstep(a3,a5,Y);float up=(run*92.-24.)*room+(n1.x*9.+n2.x*2.5)*room;
  d=mix(d,vec2(d.x*room,up),in5);d+=tilt*mix(2.,-5.,near);
  q=p-d/vec2(W,H);
  float wet=texture2D(M,q).r;vec3 sea=texture2D(P,q).rgb;
  // every wave rolls in: it moves on to where the next one stood while turning into it, so after 8 s the picture is whole again and nothing ever jumps
  float s=fract(t*30./${LOOP}.+x*.12+n1.y*.10),go=smoothstep(.12,.95,u)*(1.-smoothstep(3.55,4.35,u));
  if(go>0.){vec4 A=vec4(hz,a1,a2,a3);vec2 B=vec2(a4,a5),j=(n1*vec2(7.,4.)+n2*vec2(2.,1.6))*mix(.25,1.,near)/vec2(W,H);
   vec3 r1=texture2D(P,vec2(q.x,row(abs(u-s),A,B)/H)-j).rgb,r2=texture2D(P,vec2(q.x,row(u-s+1.,A,B)/H)-j).rgb;vec3 lw=vec3(.3,.59,.11);float bd=dot(r2,lw)-dot(r1,lw),k=smoothstep(.30,.70,s+(bd<0.?bd*2.2:bd*.25)*s*(1.-s)+n2.y*.6*s*(1.-s));
   sea=mix(sea,mix(r1,r2,k),go);}
  vec2 sp=vec2(x,(Y-1040.)/496.);vec3 sand=Y>1040.?texture2D(S,sp).rgb:sea;
  // damp shine left behind by the last run
  float damp=smoothstep(66.,20.,Y-a5)*step(a5-90.,Y);sand=mix(sand,sand*vec3(.86,.84,.9)+vec3(.02,.04,.07),damp*(.55-.35*run));
  // foam thins on its way back so the sand shows through it
  float lum=dot(sea,vec3(.3,.59,.11)),thin=smoothstep(4.25,5.,u)*(1.-run)*smoothstep(.42,.62,no(q*vec2(3.,5.)).g)*.55;
  // spray and churn: light patches roll down the white of the breakers
  float white=smoothstep(.72,.9,min(sea.r,sea.b)),ch=no(vec2(q.x*3.4+t*3./${LOOP}.,q.y*7.-t*60./${LOOP}.)).r;
  sea=mix(sea,sea*vec3(.76,.90,.98),white*smoothstep(.55,.68,ch)*.7*(1.-smoothstep(4.,5.,u)*.5));
  c=mix(sand,sea,wet*(1.-thin));
  // sun glitter: small dashes under the sun that light up and go out in turn
  float far=(Y-hz),wd=mix(16.,64.,clamp(far/330.,0.,1.)),ax=(q.x-.640)*W,col=exp(-ax*ax/(wd*wd))*(1.-smoothstep(300.,420.,far));
  vec2 g=vec2(q.x*W/mix(9.,24.,clamp(far/300.,0.,1.)),q.y*H/mix(3.2,7.,clamp(far/300.,0.,1.)));vec2 id=floor(g);g=fract(g)-.5;
  float h=fract(sin(dot(id,vec2(12.989,78.233)))*43758.5),h2=fract(h*57.31);
  float tw=pow(max(0.,sin(w(floor(24.+h*30.))+h2*T)),5.);
  float ln=mix(.16,.5,h*h2+.25*h),dash=smoothstep(1.,.35,length(vec2((g.x+(h-.5)*(1.-2.*ln))/ln,(g.y+(h2-.5)*.4+g.x*(h-.5)*.5)/mix(.13,.30,h2))));
  c+=vec3(1.,.93,.66)*dash*tw*col*step(.50,h2)*1.0*(1.-white)*smoothstep(3.7,2.9,u)*wet;
  // smaller sparks over all the open water
  c+=vec3(.75,.95,.9)*dash*pow(max(0.,sin(w(floor(20.+h2*26.))+h*T)),12.)*step(.93,h)*.34*(1.-white)*smoothstep(3.6,2.6,u);
 }
 // soft light behind the words, only as strong as the contrast needs
 vec2 e=(v*res-box.xy)/box.zw;float f=1.-smoothstep(.55,1.25,length(max(abs(e)-.35,0.))/.65*1.);c=mix(c,vec3(1.,.965,.88),f*veil);
 e=(v*res-low.xy)/low.zw;f=1.-smoothstep(.45,1.3,length(e*vec2(.8,1.)));f*=.9+.35*(texture2D(N,v*vec2(.9,1.5)+vec2(t*2./240.,-t/240.)).g-.5);c=mix(c,vec3(.93,.985,.95),clamp(f,0.,1.)*.68);
 e=(v*res-rail.xy)/rail.zw;f=clamp(1.-length(vec2(e.x,max(abs(e.y)-.5,0.)/.5)),0.,1.);f=f*f*(3.-2.*f);f=1.-(1.-f)*(1.-f);
 // each spot goes deeper in its own colour: warm on sand, blue on water and cloud
 c=mix(c,pow(c,vec3(1.35))*mix(vec3(.46,.57,.72),vec3(.72,.53,.44),smoothstep(-.02,.2,c.r-c.b)),f*.74);
 gl_FragColor=vec4(c,1.);}`;

// starts the scene inside a page's .bg; the still painting stays underneath in case the phone cannot draw it
export async function startSea(page){
 const bg=page.querySelector('.l-bg'),cv=document.createElement('canvas');cv.className='l-sea';cv.setAttribute('aria-hidden','true');
 const gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)return;
 const im=await Promise.all(['paint','sand','masks'].map(n=>pic(n+'.webp')).concat(pic('noise.png')));
 const mist=page.querySelector('.l-key')&&await startCloud(page,c=>page.querySelector('.l-say').append(c));
 const calm=still;let pr,U,raf=0,lost=false,box=[0,0,1,1],veil=0,tx=0,ty=0;
 const setup=async()=>{const sh=(k,t)=>{const o=gl.createShader(k);gl.shaderSource(o,t);gl.compileShader(o);return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);await ready(gl,pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  U=n=>gl.getUniformLocation(pr,n);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  for(const [k,i] of im.entries()){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);const r=k===3?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const [p,v] of [[gl.TEXTURE_WRAP_S,r],[gl.TEXTURE_WRAP_T,r],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v);gl.uniform1i(U('PSMN'[k]),k);await breathe()}U={fit:U('fit'),off:U('off'),res:U('res'),tilt:U('tilt'),box:U('box'),low:U('low'),rail:U('rail'),veil:U('veil'),t:U('t')}};
 const size=()=>{const w=bg.offsetWidth,h=bg.offsetHeight,pw=page.offsetWidth,d=Math.min(devicePixelRatio||1,2),s=Math.max(pw/704,h/1536);cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);
  gl.uniform2f(U.fit,w/704/s,h/1536/s);gl.uniform1f(U.off,(1-h/1536/s)*.35);gl.uniform2f(U.res,w,h);
  const r=page.querySelector('.l-say').getBoundingClientRect(),b=bg.getBoundingClientRect();box=[r.left-b.left+r.width/2,r.top-b.top+r.height/2,r.width/2+40,r.height/2+50];gl.uniform4f(U.box,...box);{const r=rail(page),i=page.querySelector('.l-info').getBoundingClientRect(),e=page.querySelector('.l-read')?.offsetHeight||0,n=i.height-e;gl.uniform4f(U.rail,r.x+r.w*.7,r.y+r.h/2,r.w*Math.min(2.5,innerWidth/190),r.h*.68);gl.uniform4f(U.low,i.left-b.left+i.width/2,i.top-b.top+n/2,i.width/2+62,n/2+40)}veil=+getComputedStyle(page).getPropertyValue('--veil')||0;gl.uniform1f(U.veil,veil)};
 const paint=s=>{if(!cv.width)return;gl.uniform2f(U.tilt,tx,ty);gl.uniform1f(U.t,s%LOOP);gl.drawArrays(gl.TRIANGLES,0,3);mist?.paint(s)};
 const now=()=>clock.at??performance.now()/1000;
 let seen=true;const run=()=>{raf=0;if(lost||!seen||document.hidden||clock.hold&&clock.only!==page)return;paint(now());if(!still.on&&clock.at===undefined)raf=requestAnimationFrame(run)},wake=()=>{if(!raf)raf=requestAnimationFrame(run)};
 await await setup();size();if(!page.isConnected){mist?.stop();gl.getExtension('WEBGL_lose_context')?.loseContext();return}bg.querySelector('img').after(cv);paint(still.on?4:now());wake();
 const again=()=>{if(!lost){size();mist?.size();paint(still.on?4:now())}},eyes=[new IntersectionObserver(e=>{seen=e.at(-1).intersectionRatio>=.002;seen&&wake()},{threshold:[0,.002,.02]}),new ResizeObserver(again)];eyes.forEach(e=>e.observe(page));document.addEventListener('visibilitychange',wake);still.addEventListener('change',wake);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cv.style.visibility='hidden'});cv.addEventListener('webglcontextrestored',async()=>{await setup();lost=false;size();cv.style.visibility='';wake()});
 return {wake,size:again,stop:()=>{lost=true;cancelAnimationFrame(raf);eyes.forEach(e=>e.disconnect());document.removeEventListener('visibilitychange',wake);still.removeEventListener('change',wake);mist?.stop();cv.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()},at:s=>{clock.at=s;paint(s);gl.finish();mist?.gl.finish()},gl,cv,cost:n=>{const px=new Uint8Array(4),t=performance.now();for(let k=0;k<n;k++){paint(k*.033);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);mist?.gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return (performance.now()-t)/n}};
}
