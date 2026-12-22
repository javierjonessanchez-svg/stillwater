import {WebGLRenderer,Scene,PerspectiveCamera,OrthographicCamera,Group,Mesh,Points,BufferGeometry,BufferAttribute,ShaderMaterial,WebGLRenderTarget,DepthTexture,Texture,Vector2,Vector3,Matrix4,Color,ColorManagement,DoubleSide,FrontSide,BackSide,NoBlending,CustomBlending,OneFactor,OneMinusSrcAlphaFactor,HalfFloatType,LinearFilter,LinearMipmapLinearFilter,NearestFilter,RepeatWrapping,UnsignedIntType,RawShaderMaterial} from 'three';
import {VERT,FRAG,LINEF,DEPTHF,FIREV,FIREF,EMBV,EMBF,PV,BRIGHT,BLUR,FINAL} from './shaders.js';
ColorManagement.enabled=false;
/* ---------- compact mesh format (quantised, delta coded, gzip) ---------- */
export async function loadBin(url){
  const r=await fetch(url);if(!r.ok)throw Error(url);
  const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n=new DataView(buf).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),B=new Uint8Array(buf,4+n);
  const get=([o,len],w,k)=>{const c=len/w,v=c/k,out=w==1?new Uint8Array(c):w==2?new Uint16Array(c):new Uint32Array(c);
    for(let a=0,i=0;a<k;a++){let p=0;for(let j=0;j<v;j++,i++){let x;if(w==1)p=p+B[o+i]&255;else{x=B[o+i]|B[o+c+i]<<8;if(w==4)x|=B[o+2*c+i]<<16|B[o+3*c+i]<<24;p+=(x>>>1)^-(x&1)}out[j*k+a]=p}}return out};
  const nrm=(d,nv)=>{const o=get(d,1,2),N=new Int8Array(nv*4);for(let i=0;i<nv;i++){let x=(o[i*2]-127)/127,y=(o[i*2+1]-127)/127,z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=x;x=(1-Math.abs(y))*(a<0?-1:1);y=(1-Math.abs(a))*(y<0?-1:1)}const l=127/Math.hypot(x,y,z);N[i*4]=x*l;N[i*4+1]=y*l;N[i*4+2]=z*l}return new BufferAttribute(N,4,true)};
  return head.map(h=>{
    const g=new BufferGeometry(),q=get(h.P,2,3),P=new Float32Array(h.nv*3),s=h.sz/16383;for(let i=0;i<P.length;i++)P[i]=q[i]*s+h.lo[i%3];
    g.setAttribute('position',new BufferAttribute(P,3));g.setAttribute('normal',nrm(h.N,h.nv));g.setAttribute('nO',h.S?nrm(h.S,h.nv):g.attributes.normal);
    const U=new Float32Array(h.nv*2);if(h.U){const u=get(h.U,2,2);for(let i=0;i<U.length;i++)U[i]=u[i]*h.us/4095+h.ul[i&1]}g.setAttribute('uv',new BufferAttribute(U,2));
    const C=new Uint8Array(h.nv*4),c=h.C&&get(h.C,1,h.ck);for(let i=0;i<h.nv;i++)for(let k=0;k<4;k++)C[i*4+k]=c&&k<h.ck?c[i*h.ck+k]*255/63:k%3?0:255;
    g.setAttribute('mask',new BufferAttribute(C,4,true));g.setIndex(new BufferAttribute(get(h.I,h.iw,1),1));return {h,g}});
}
const tex=(i,rep)=>{const t=new Texture(i);t.flipY=false;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=RepeatWrapping;t.needsUpdate=true;return t};
export const loadTex=(u,rep)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(tex(i,rep));i.onerror=no;i.src=u});
export const svgTex=(s,n=1024)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(i,0,0,n,n);ok(tex(c))};i.onerror=no;i.src='data:image/svg+xml,'+encodeURIComponent(s)});
const FS=new BufferGeometry();FS.setAttribute('position',new BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const PREMUL={transparent:true,depthWrite:false,blending:CustomBlending,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor};
export class Viewer{
  constructor(canvas,o={}){
    this.o=o;const r=this.r=new WebGLRenderer({canvas,alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:!!o.keep});
    r.autoClear=false;r.setClearColor(0,0);
    this.scene=new Scene;this.root=new Group;this.scene.add(this.root);this.fx=new Scene;this.fxRoot=new Group;this.fx.add(this.fxRoot);
    this.cam=new PerspectiveCamera(18,1,1,30);this.sun=new OrthographicCamera(-1.25,1.25,1.25,-1.25,1,9);
    const S=o.shadow||1024;this.sh=new WebGLRenderTarget(S,S,{minFilter:NearestFilter,magFilter:NearestFilter});this.sh.depthTexture=new DepthTexture(S,S,UnsignedIntType);
    this.u={time:{value:0},blinkW:{value:0},shadowMap:{value:this.sh.depthTexture},shadowM:{value:new Matrix4},shadowPx:{value:1/S},keyDir:{value:new Vector3(-.62,.60,.70).normalize()},fire:{value:new Vector3},fireOn:{value:0},eye:{value:new Vector3},rock:{value:null},lw:{value:.003},pxh:{value:1}};
    this.q=new Mesh(FS);this.q.frustumCulled=false;this.qs=new Scene;this.qs.add(this.q);this.qc=new OrthographicCamera;
    const pm=(f,u)=>new RawShaderMaterial({vertexShader:PV,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,blending:NoBlending});
    this.mb=pm(BRIGHT,{t:{value:null},px:{value:new Vector2}});this.ml=pm(BLUR,{t:{value:null},d:{value:new Vector2}});this.mf=pm(FINAL,{t:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},bg:{value:new Color(0)},bgA:{value:0}});
    this.yaw=o.yaw??.38;this.frame={y:.94,h:2.05,x:0};this.parts={};
  }
  size(w,h,dpr=1){const W=Math.round(w*dpr),H=Math.round(h*dpr);this.r.setPixelRatio(1);this.r.setSize(W,H,false);this.W=W;this.H=H;
    this.rt?.dispose();this.rt=new WebGLRenderTarget(W,H,{type:HalfFloatType,samples:this.o.samples??4,depthBuffer:true});
    this.bl?.forEach(b=>b.dispose());this.bl=[];for(const k of [4,4,12,12,32,32])this.bl.push(new WebGLRenderTarget(Math.max(2,W/k|0),Math.max(2,H/k|0),{type:HalfFloatType,depthBuffer:false}));}
  mat(d,m={}){const D={[d]:1};for(const k of m.def||[])D[k]=1;const C=c=>({value:new Color(c||'#fff')});
    const u={...this.u,map:{value:m.map||null},mapB:{value:m.mapB||m.map||null},col:C(m.col),shd:C(m.shd||m.col),col2:C(m.col2||m.col),edge:C(m.edge||m.col),glow:{value:m.glow??1},tile:{value:m.tile??1},hem:{value:m.hem??20}};
    const M=new ShaderMaterial({defines:D,uniforms:u,vertexShader:VERT,fragmentShader:FRAG,side:m.two?DoubleSide:FrontSide});
    M.dm=new ShaderMaterial({defines:{...D},uniforms:u,vertexShader:VERT,fragmentShader:DEPTHF,side:DoubleSide,colorWrite:false});
    const ld={...D,LINE:1};if(m.pull)ld.PULL=m.pull;M.lm=m.line===0?null:new ShaderMaterial({defines:ld,uniforms:{...u,col:C(m.line||'#160c10')},vertexShader:VERT,fragmentShader:LINEF,side:BackSide});return M}
  add(slot,g,mat,o={}){const put=(M,line)=>{const m=new Mesh(g,M);m.frustumCulled=false;m.userData={mat:M,line,noShadow:line||o.noShadow};this.root.add(m);(this.parts[slot]??=[]).push(m)};put(mat);if(mat.lm)put(mat.lm,1)}
  clear(slot){for(const m of this.parts[slot]||[]){m.removeFromParent();m.geometry.dispose()}delete this.parts[slot]}
  addFire(slot,uni,g){const m=new Mesh(g,new ShaderMaterial({vertexShader:FIREV,fragmentShader:FIREF,uniforms:{...this.u,...uni},side:DoubleSide,...PREMUL}));m.frustumCulled=false;this.fxRoot.add(m);(this.parts[slot]??=[]).push(m)}
  addEmbers(slot,n){const g=new BufferGeometry,a=new Float32Array(n*4);let s=7;for(let i=0;i<a.length;i++)a[i]=(s=(s*16807)%2147483647)/2147483647;g.setAttribute('position',new BufferAttribute(new Float32Array(n*3),3));g.setAttribute('sd',new BufferAttribute(a,4));
    const m=new Points(g,new ShaderMaterial({vertexShader:EMBV,fragmentShader:EMBF,uniforms:{...this.u,fire:this.fireW??={value:new Vector3}},...PREMUL}));m.frustumCulled=false;this.fx.add(m);(this.parts[slot]??=[]).push(m)}
  render(t){
    const {r,cam,u}=this;u.time.value=t;const bl=(t*.23+.35)%1;u.blinkW.value=this.blink??(Math.abs(bl-.5)<.016?1:0);
    this.root.rotation.y=this.fxRoot.rotation.y=this.yaw;
    const f=this.frame,D=f.d||8;cam.fov=2*Math.atan(f.h/2/D)*57.29578;cam.aspect=this.W/this.H;cam.position.set(f.x,f.y+(f.up??.25),D);cam.lookAt(f.x,f.y,0);cam.updateProjectionMatrix();u.eye.value.copy(cam.position);
    u.pxh.value=this.H/f.h;u.lw.value=.0027*Math.pow(f.h,.3)*(f.line||1);if(this.fireL){u.fire.value.copy(this.fireL).applyAxisAngle(new Vector3(0,1,0),this.yaw);this.fireW?.value.copy(u.fire.value)}
    const K=u.keyDir.value,c=f.sun||[0,.95,0,1.25],s=this.sun;s.position.set(c[0]+K.x*5,c[1]+K.y*5,c[2]+K.z*5);s.lookAt(c[0],c[1],c[2]);const e=c[3];if(s.right!=e){s.left=s.bottom=-e;s.right=s.top=e;s.updateProjectionMatrix()}
    this.scene.updateMatrixWorld();this.fx.updateMatrixWorld();s.updateMatrixWorld();
    const ms=this.root.children;for(const m of ms){m.visible=!m.userData.noShadow;if(m.visible)m.material=m.userData.mat.dm}
    r.setRenderTarget(this.sh);r.clear();r.render(this.scene,s);for(const m of ms){m.material=m.userData.mat;m.visible=true}
    u.shadowM.value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse);
    r.setRenderTarget(this.rt);r.clear();r.render(this.scene,cam);r.render(this.fx,cam);
    const pass=(m,src,dst)=>{m.uniforms.t.value=src;this.q.material=m;r.setRenderTarget(dst);r.render(this.qs,this.qc)},b=this.bl,d=this.ml.uniforms.d.value;
    this.mb.uniforms.px.value.set(1/this.W,1/this.H);pass(this.mb,this.rt.texture,b[0]);
    for(let i=0;i<3;i++){const A=b[i*2],B=b[i*2+1];if(i){d.set(0,0);pass(this.ml,b[i*2-2].texture,A)}d.set(1/A.width,0);pass(this.ml,A.texture,B);d.set(0,1/A.height);pass(this.ml,B.texture,A)}
    const F=this.mf.uniforms;F.b1.value=b[0].texture;F.b2.value=b[2].texture;F.b3.value=b[4].texture;r.setRenderTarget(null);r.clear();pass(this.mf,this.rt.texture,null);
  }
}
export {Color,Vector3,BufferGeometry,BufferAttribute};
