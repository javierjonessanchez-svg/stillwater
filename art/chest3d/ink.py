# Turns the three renders into anime ink and cel colour. python ink.py prefix out.png [accent r,g,b]
import sys,numpy as np
from PIL import Image,ImageFilter
p,out=sys.argv[1],sys.argv[2]
def load(t):return np.asarray(Image.open(p+t+'.png').convert('RGBA')).astype(np.float32)/255
A,N,I=load('-lit'),load('-nrm'),load('-id');H,W=A.shape[:2];s=W/1400;al=A[...,3];rgb=A[...,:3]
def blur(a,r):
    if a.ndim==3:return np.dstack([blur(a[...,i],r) for i in range(a.shape[2])])
    return np.asarray(Image.fromarray(a.astype(np.float32),mode='F').filter(ImageFilter.GaussianBlur(r))) if r>0 else a
def shift(a,dx,dy):return np.roll(np.roll(a,dx,1),dy,0)
def edges(a,r):return np.max([np.abs(shift(a,dx,dy)-shift(a,-dx,-dy)).max(2) if a.ndim==3 else np.abs(shift(a,dx,dy)-shift(a,-dx,-dy)) for dx,dy in((r,0),(0,r),(r,r),(r,-r))],0)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.RandomState(4);h_,w_=H//int(14*s+1)+2,W//int(14*s+1)+2;wob=np.asarray(Image.fromarray((rng.rand(h_,w_)*255).astype('uint8')).resize((W,H),3)).astype(np.float32)/255
lum=rgb@np.array([.3,.59,.11],np.float32);sat=rgb.max(2)-rgb.min(2);hot=ss(.35,.62,rgb[...,0]-rgb[...,2])*ss(.45,.8,rgb[...,0])
# cel colour: light grouped into clean steps with crisp borders, detail kept inside each step
L=blur(lum,1.6*s);g=np.clip(L,0,1)**.55;st=np.zeros_like(g);T=[.2,.33,.47,.62,.8];V=[.10,.235,.385,.56,.75,.96]
st+=V[0]
for t,a,b in zip(T,V,V[1:]):st+=(b-a)*ss(t-.018,t+.018,g+(wob-.5)*.05)
detail=np.clip(lum**.55-blur(lum,5*s)**.55,-.22,.22);val=np.clip(st*.9+detail*.75,0,1)
hue=blur(rgb,1.2*s);hue=hue/(hue@np.array([.3,.59,.11],np.float32)+.03)[...,None];hue=.42+.58*np.clip(hue,0,2.4);tint=np.array([.86,.93,1.2])*(1-st[...,None])+np.array([1.1,1.0,.88])*st[...,None]
C=np.clip((val**1.55)[...,None]*hue*tint,0,1)
# brush hatching in the half shadows
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u=(xx*.62+yy*.78)/s+wob*16;line=np.abs((u/7.5)%1-.5)*2;ha=ss(.62,.9,line)*ss(.2,.27,g)*(1-ss(.4,.47,g))*ss(.38,.62,wob)*(1-hot);C*=1-.42*ha[...,None]
# molten light keeps its own colour ladder
q=np.clip(blur(lum,.8*s)*1.15,0,1);lava=np.stack([np.interp(q,[0,.25,.5,.8,1],c) for c in([.45,.95,1,1,1],[.03,.22,.5,.78,.97],[.02,.03,.08,.3,.82])],-1);C=C*(1-hot[...,None])+lava*hot[...,None]
glow=blur(hot*al,16*s)+.6*blur(hot*al,45*s);C=np.clip(C+glow[...,None]*np.array([.55,.17,.03])*(1-hot[...,None])*.8,0,1)
# ink: thick round the shape, medium between parts, hair-fine and broken on the relief
Nn=blur(N[...,:3],.7*s);r=max(1,round(1.1*s));e_id=ss(.06,.2,edges(I[...,:3],r));e_n=ss(.34,.8,edges(Nn,r))*(1-hot)*ss(.22,.5,wob+.2);e_f=ss(.2,.45,edges(Nn,1))*.4*(1-hot)*ss(.35,.65,wob)
ink=np.clip(np.maximum(np.maximum(blur(e_id,.5*s)*1.15,e_n*.85),e_f),0,1)
solid=Image.fromarray((np.clip(al,0,1)*255).astype('uint8'));k=max(3,int(round(4.5*s))*2+1);fat=np.asarray(solid.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.GaussianBlur(.9*s))).astype(np.float32)/255;thin=np.asarray(solid.filter(ImageFilter.MaxFilter(3))).astype(np.float32)/255;rimw=ss(.25,.75,wob*.55+np.linspace(0,.5,H)[:,None]);oa=np.maximum(al,thin*(1-rimw)+fat*rimw)
INK=np.array([.022,.018,.032]);C=C*(1-ink[...,None])+INK*ink[...,None]
rim=ss(.02,.3,al-shift(al,max(1,int(3*s)),max(1,int(3*s))));C=np.clip(C+rim[...,None]*np.array([.5,.62,.8])*.0,0,1)
F=C*al[...,None]+INK*(1-al[...,None]);Image.fromarray((np.dstack([F,oa])*255).astype('uint8')).save(out)
Image.fromarray((np.dstack([lava,hot*al])*255).astype('uint8')).save(out.replace('.png','-glow.png'))
