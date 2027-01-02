// The backgrounds of Neutral. Twelve photographs (CC0; who made them: notes/neutral-photos.json), already calmed, so words stand straight on them,
// and two plain lights for the pages where you read or look things up.
// Each by day and by night: the colours at the top, in the middle and below, 1 when the picture is dark and its words are light, and the file.
// Two photographs are dark in both, so the words follow the picture and not the light or dark setting of the app
const PHOTO={
 'n-horizon':{day:[[255,252,249],[225,223,219],[204,215,218],0,'n-horizon.webp'],night:[[63,70,83],[49,43,42],[21,35,48],1,'n-horizon-d.webp']},
 'n-ripples':{day:[[62,61,60],[33,56,71],[11,18,25],1,'n-ripples.webp'],night:[[62,61,60],[33,56,71],[11,18,25],1,'n-ripples.webp']},
 'n-fog':{day:[[247,248,250],[237,234,231],[195,196,197],0,'n-fog.webp'],night:[[53,66,86],[52,55,63],[14,18,23],1,'n-fog-d.webp']},
 'n-gold':{day:[[229,216,219],[222,218,217],[211,202,201],0,'n-gold.webp'],night:[[49,34,41],[43,41,45],[33,24,26],1,'n-gold-d.webp']},
 'n-meadow':{day:[[255,251,244],[203,208,195],[191,196,186],0,'n-meadow.webp'],night:[[80,76,72],[19,26,17],[13,18,14],1,'n-meadow-d.webp']},
 'n-grass':{day:[[246,246,250],[244,233,220],[205,201,190],0,'n-grass.webp'],night:[[52,64,88],[72,56,43],[27,22,16],1,'n-grass-d.webp']},
 'n-sheep':{day:[[241,240,229],[227,222,206],[199,197,187],0,'n-sheep.webp'],night:[[61,63,55],[50,44,28],[19,19,14],1,'n-sheep-d.webp']},
 'n-forest':{day:[[218,217,214],[209,207,200],[205,199,196],0,'n-forest.webp'],night:[[37,38,39],[26,26,22],[26,22,22],1,'n-forest-d.webp']},
 'n-mist':{day:[[253,252,250],[236,236,232],[193,196,188],0,'n-mist.webp'],night:[[59,71,88],[49,59,67],[13,17,15],1,'n-mist-d.webp']},
 'n-slope':{day:[[253,252,251],[233,232,232],[200,202,190],0,'n-slope.webp'],night:[[59,70,88],[44,52,66],[19,23,16],1,'n-slope-d.webp']},
 'n-hills':{day:[[235,248,252],[193,220,243],[186,192,221],0,'n-hills.webp'],night:[[42,66,90],[11,38,86],[10,15,54],1,'n-hills-d.webp']},
 'n-stars':{day:[[20,22,49],[31,28,43],[10,12,14],1,'n-stars.webp'],night:[[20,22,49],[31,28,43],[10,12,14],1,'n-stars.webp']}};
/* sky, mid, land, and the light that moves over them */
const PLAIN={
 'n-plain':{day:[[226,233,234],[238,239,235],[247,244,238],0,'',[255,255,255]],night:[[50,58,62],[44,49,52],[38,41,43],1,'',[84,98,104]]},
 'n-warm':{day:[[222,228,234],[235,235,233],[247,242,234],0,'',[255,248,238]],night:[[49,55,63],[44,48,54],[39,42,45],1,'',[80,90,102]]}};
const TONE={...PHOTO,...PLAIN};
export const CALM=Object.keys(PHOTO),known=p=>p in TONE,tone=(place,night)=>{const[sky,mid,land,light,pic,glow]=TONE[place][night?'night':'day'];return{sky,mid,land,light:!!light,pic,glow}};
/* the photographs whose words have the colour of the page around them */
const EVEN=CALM.filter(p=>!tone(p).light);
/* one of them for a card: the same card always gets the same, and never one of the last three. With 'night' among those to leave out, no dark photograph by day */
export function calmOf(id,before=[]){const A=before.includes('night')?EVEN:CALM;let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;const last=before.slice(-3);let k=h%A.length;while(last.includes(A[k]))k=(k+1)%A.length;return A[k]}
/* the one of today, for Home: another one every day */
export const calmDay=(d=new Date)=>EVEN[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%EVEN.length];
/* a photograph is only fetched when its page is next, see wake */
export function calmSky(box,place,night,wait){const t=tone(place,night),c=a=>`rgb(${a})`;box.classList.add('n-sky');box.style.background=`linear-gradient(${c(t.sky)},${c(t.mid)} 55%,${c(t.land)})`;
 if(t.pic){const i=document.createElement('img');i.alt='';i.draggable=false;i.decoding='async';i.onerror=()=>i.remove();i.dataset.src=new URL(t.pic,import.meta.url).href;box.append(i);if(!wait)wake(box)}
 else{box.style.setProperty('--n-glow',c(t.glow));for(const k of['a','b']){const i=document.createElement('i');i.className='n-'+k;box.append(i)}}box.edge=t.sky;box.foot=t.land;return box}
export function wake(box){const i=box.querySelector('img[data-src]');if(i){i.src=i.dataset.src;delete i.dataset.src}}
export const files=night=>CALM.map(p=>tone(p,night).pic);
