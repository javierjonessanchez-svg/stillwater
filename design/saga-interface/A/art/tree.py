import numpy as np
from PIL import Image,ImageFilter,ImageDraw
from finish import paint
K='../../kit/';S=(780,1692)
g=lambda n:np.asarray(Image.open(K+n).convert('RGB').resize(S,Image.LANCZOS),float)[:1688]/255
A,B,C=g('asleep.jpg'),g('light-layout.jpg'),g('awake.jpg')
bl=lambda a,r:np.asarray(Image.fromarray((a.clip(0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255
yy,xx=np.mgrid[:1688,:780]/2.
# hide the old tiny traveller with neighbouring root
m=np.exp(-(((xx-110)/17)**4+((yy-706)/24)**4))[...,None]
for I in (A,B,C): I[:]=I*(1-m)+np.roll(I,-88,1)*m
# warm grade
L=A.mean(2);W=A-L[...,None];x=(L*1.0)**1.45*1.25
ramp=np.stack([np.interp(x,[0,.1,.3,.6,1],c) for c in([.016,.115,.36,.70,.98],[.012,.088,.285,.585,.88],[.010,.066,.215,.455,.72])],-1)
tr=(1-np.clip((bl(L,1.5)-.20)/.10,0,1));low=np.clip((yy-652)/10,0,1)*np.clip((736-yy)/8,0,1);tr=np.maximum(tr*(yy<736),low)
o=ramp+np.clip(W,0,1)*.6
CL=C.mean(2);det=np.clip(CL*1.25,0,1)**1.15
# lantern light climbs from the root: strong near, still touching the trunk
lx,ly=113,652
d=np.hypot((xx-lx),(yy-ly)*.85);fall=1/(1+(d/88)**2.2)
nz=bl(np.random.default_rng(1).random((1688,780)),14);nz=(nz-nz.mean())/nz.std()*.12+1
lamp=np.array([1.0,.60,.25])
o+=lamp*(det*fall*tr*nz*2.7)[...,None]
# awake wood keeps the light
D=np.clip(B-A,0,1).mean(2)*(yy<735);D=np.where(D<.02,0,D)
o+=np.array([1.15,.66,.24])*(D*1.35)[...,None]+np.array([1,.5,.15])*(bl(D,16)*.55)[...,None]
# mist glow round the lantern, broken by drift
o+=lamp*(np.exp(-d/60)*.26*nz)[...,None]
# dawn behind the crown
o+=np.array([.9,.62,.36])*(np.exp(-(((xx-240)/150)**2+((yy-110)/170)**2))*.40*(1-tr*.55))[...,None]
o=o.clip(0,1)
# traveller from the same renderer
f=Image.open('f8.ppm').convert('RGB');a=np.asarray(f).astype(int);k=((a[...,0]>240)&(a[...,1]<15)&(a[...,2]>240))
al=Image.fromarray(((~k)*255).astype('uint8')).filter(ImageFilter.MinFilter(3));s=.125;sz=(int(780*s),int(1688*s))
f=f.resize(sz,Image.LANCZOS);al=al.resize(sz,Image.LANCZOS)
al_=np.asarray(al);ys,xs=np.where(al_>128);print('figure box',xs.min(),xs.max(),ys.min(),ys.max())
im=Image.fromarray((paint(Image.fromarray((o*255).astype('uint8')),2,.8).clip(0,1)*255).astype('uint8'))
im.paste(f,(224-xs.max()+10,1452-ys.max()),al)
p=np.asarray(im,float)/255;fx,fy=(224-2)/2,(1452-ys.max()+ys.min()+19)/2;print('lamp',fx,fy)
d2=np.hypot(xx-fx+3,yy-fy);p=1-(1-p)*(1-lamp*np.clip(np.exp(-d2/11)*1.0+np.exp(-d2/42)*.42,0,1)[...,None])
p+=np.random.default_rng(3).normal(0,.008,p.shape[:2])[...,None]
Image.fromarray((p.clip(0,1)*255).astype('uint8')).save('tree.jpg',quality=90,subsampling=0)
