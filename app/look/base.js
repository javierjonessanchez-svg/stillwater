// What every moving painting on the For You cards shares.
export const LOOP=240; // seconds: every motion makes whole turns in this time, so the end meets the start
export const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
// a picture, unpacked away from the page so a swipe never waits for it
export const pic=async u=>{const r=await fetch(new URL(u,import.meta.url));if(!r.ok)throw Error('no picture '+u);return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'})};
// a short pause between heavy steps, so the screen can be drawn in between
export const breathe=()=>new Promise(r=>setTimeout(r,20));
// waits until the graphics chip has prepared its program
export async function ready(gl,pr){const x=gl.getExtension('KHR_parallel_shader_compile');if(x)for(let k=0;k<200&&!gl.isContextLost()&&!gl.getProgramParameter(pr,x.COMPLETION_STATUS_KHR);k++)await new Promise(r=>setTimeout(r,16))}
// hold: something lies over the feed, so nothing is drawn. at: a fixed moment, for the tests
// only: the one page that still moves while the rest is held (the devotional, which lies over the feed)
export const clock={hold:false,only:null,at:undefined};
// no motion: the phone asks for it, or it is switched off in Settings
const mq=matchMedia('(prefers-reduced-motion:reduce)');
export const still={off:false,get on(){return mq.matches||this.off},addEventListener:(...a)=>mq.addEventListener(...a),removeEventListener:(...a)=>mq.removeEventListener(...a)};
// where the action buttons lie, measured on the page: they are fixed on the screen, the pages slide under them
export function rail(page){if(page.classList.contains('l-bare'))return{x:page.offsetWidth*4,y:0,w:56,h:56}; // no buttons here
 const b=document.querySelector('#bar').getBoundingClientRect(),f=page.parentElement?.getBoundingClientRect()||{left:0,top:0},W=page.offsetWidth,H=page.offsetHeight;
 return b.width?{x:b.left-f.left,y:b.top-f.top,w:b.width,h:b.height}:{x:W-62,y:H*.45,w:56,h:H*.42}}
