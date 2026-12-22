import {Viewer,Character,dress,LOOKS} from './character.js';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search),shot=q.has('shot');
const cv=$('canvas'),v=window.v=new Viewer(cv,{keep:shot,shadow:shot?2048:1024,samples:4}),c=window.c=new Character(v,'a/');
const FULL={x:0,y:.918,h:2.15};let look,vel=0,down=null,last=0,acc=0,T=0,want=q.get('look')||'man',idle=0,ease=.38;
const fit=()=>{const r=cv.getBoundingClientRect();v.size(r.width,r.height,Math.min(devicePixelRatio||1,2));const a=r.width/r.height;v.frame={x:0,y:.95,h:Math.max(2.12,1.36/a)}};
async function set(k){look=k;document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.look==k));await dress(c,k)}
/* used by the still renderer: same page, same draw call */
window.still=async o=>{if(o.look!=look)await set(o.look);v.size(o.w,o.h);v.yaw=o.yaw??.38;v.blink=0;v.frame=o.frame||FULL;v.mf.uniforms.bgA.value=o.bg?1:0;if(o.bg)v.mf.uniforms.bg.value.set(o.bg);v.render(o.t??.6);return cv.toDataURL('image/png')};
window.ready=(async()=>{await c.init();if(shot)return;fit();await set(want);$('#load').remove();requestAnimationFrame(loop)})();
let n=0,t0=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(document.hidden)return;T+=dt;if(!down){v.yaw+=vel*dt;vel*=Math.exp(-3*dt);idle+=dt}v.render(T);n++;if(t-t0>1000){$('#fps').textContent=Math.round(n*1000/(t-t0))+' fps';n=0;t0=t}}
if(!shot){addEventListener('resize',fit);
 cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.timeStamp];vel=0;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!down)return;const d=(e.clientX-down[0])*.011;v.yaw+=d;vel=d/Math.max(.008,(e.timeStamp-down[1])/1000);down=[e.clientX,e.timeStamp]});
 for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>down=null);
 cv.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')vel=-2;if(e.key=='ArrowRight')vel=2});
 document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>set(b.dataset.look));
 document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const s=b.dataset.slot,on=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',on);c.wear(s,on?LOOKS[look].wear[s]:null)})}
