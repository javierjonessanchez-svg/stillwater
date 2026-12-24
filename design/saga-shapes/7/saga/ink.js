// Turns a painted scene into an inked plate: black, paper and flat dot screens, with fine contour lines. Runs once per picture, then it is a still image.
const blur=(a,w,h,r)=>{const b=new Float32Array(a.length),n=2*r+1;for(let y=0;y<h;y++){let s=0,o=y*w;for(let x=-r;x<=r;x++)s+=a[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){b[o+x]=s/n;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
 const c=new Float32Array(a.length),s=new Float32Array(w);for(let y=-r;y<=r;y++){const o=Math.min(h-1,Math.max(0,y))*w;for(let x=0;x<w;x++)s[x]+=b[o+x]}
 for(let y=0;y<h;y++){const o=y*w,p=Math.min(h-1,y+r+1)*w,q=Math.max(0,y-r)*w;for(let x=0;x<w;x++){c[o+x]=s[x]/n;s[x]+=b[p+x]-b[q+x]}}return c};
/* src: painted canvas; k: pixels per css pixel; night: the dark shade; sky: 'tone' a dotted sky, 'none' an empty one. Returns {w,h,v,solid,top,open}: v 0 ink, 255 paper; solid marks what stands on the ground; top is its highest row */
export function ink(src,k,{night=false,sky='tone',pitch=3.1,cap=.62}={}){
 const w=src.width,h=src.height,N=w*h,d=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,L=new Float32Array(N),hist=new Uint32Array(256);
 for(let i=0,j=0;i<N;i++,j+=4){const l=(d[j]*.36+d[j+1]*.52+d[j+2]*.12);L[i]=l;hist[l|0]++}
 let lo=0,hi=255,c=0;while(c<N*.03)c+=hist[lo++];c=0;while(c<N*.015)c+=hist[hi--];const f=1/Math.max(40,hi-lo);for(let i=0;i<N;i++)L[i]=Math.min(1,Math.max(0,(L[i]-lo)*f));
 const r=Math.max(1,Math.round(k*.5)),A=blur(L,w,h,r),B=blur(blur(L,w,h,r*2),w,h,r*2),T=blur(B,w,h,r);
 // the sky: whatever can be reached from the top without crossing a contour
 const q=4,sw=Math.ceil(w/q),sh=Math.ceil(h/q),S=new Uint8Array(sw*sh),at=(x,y)=>T[Math.min(h-1,y*q)*w+Math.min(w-1,x*q)],st=[];for(let x=0;x<sw;x++){S[x]=1;st.push(x)}
 while(st.length){const p=st.pop(),x=p%sw,y=p/sw|0,l=at(x,y);for(const[a,b]of[[x-1,y],[x+1,y],[x,y+1],[x,y-1]])if(a>=0&&b>=0&&a<sw&&b<sh*cap&&!S[b*sw+a]&&Math.abs(at(a,b)-l)<.034){S[b*sw+a]=1;st.push(b*sw+a)}}
 // what stands on the ground may break out of the panel; loose specks in the sky may not
 const G=new Uint8Array(sw*sh);for(let x=0;x<sw;x++){const p=(sh-1)*sw+x;if(!S[p]){G[p]=1;st.push(p)}}while(st.length){const p=st.pop(),x=p%sw;for(const n of[x?p-1:-1,x<sw-1?p+1:-1,p-sw,p+sw])if(n>=0&&n<S.length&&!S[n]&&!G[n]){G[n]=1;st.push(n)}}
 let top=sh;for(let y=sh-1;y>=0;y--){let n=0;for(let x=0;x<sw;x++)n+=G[y*sw+x];if(n>=sw*.03)top=y}
 let area=0,low=0;for(let i=0;i<S.length;i++)if(S[i]){area++;low=Math.max(low,i/sw|0)}
 const v=new Uint8Array(N),solid=new Uint8Array(N),P=pitch*k,cs=Math.SQRT1_2/P,step=night?[.3,.44,.6,.78]:[.16,.27,.42,.62],cover=[1,.6,.36,.17,0],rad=cover.map(c=>Math.sqrt(c/Math.PI)),e=.02,cl=x=>x<0?0:x>1?1:x;
 // every edge is softened by about one pixel, so lines and dots print clean and not as steps
 for(let y=0;y<h;y++){const o=y*w,sy=(y/q|0)*sw,gy=1-Math.min(1,y/(low*q+1)),Rs=night?.07+.44*(1-gy)**1.5:.48*gy**1.2;for(let x=0;x<w;x++){const i=o+x,c=sy+(x/q|0),D=A[i]-B[i],t=T[i],a=(x+y)*cs,b=(x-y)*cs,dx=a-Math.round(a),dy=b-Math.round(b),ds=Math.sqrt(dx*dx+dy*dy)*P;let z;solid[i]=G[c];
  if(S[c]){z=cl(ds-Rs*P+.5);if(night)z=1-z;if(D>.055)z=Math.max(z,cl((D-.055)*40));else if(D<-.04)z=Math.min(z,1-cl((-D-.04)*40))}
  else{let n=0;while(n<4&&t>step[n])n++;z=n===4?1:n?cl(ds-rad[n]*P+.5):0;if(n&&t-step[0]<.03)z*=(t-step[0])/.03;if(t<step[0]+.02)z=Math.max(z,cl((D-e)*45));else z*=1-cl((-D-e*.6)*60)}
  v[i]=z*255}}
 return{w,h,v,solid,top:top*q,open:area/S.length}}
