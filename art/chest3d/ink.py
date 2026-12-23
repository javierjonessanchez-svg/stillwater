# Draws the chest: turns the Blender pictures into flat anime planes and pen lines. python ink.py prefix out.png
# Made at full size, saved at half size so every line is smooth.
import sys,cv2,numpy as np
from PIL import Image
p,out=sys.argv[1],sys.argv[2]
def load(t):return np.asarray(Image.open(p+t+'.png').convert('RGBA')).astype(np.float32)/255
N,I,M=load('-nrm'),load('-id'),load('-mat')[...,:3];H,W=N.shape[:2];s=W/1600
A=cv2.resize(load('-lit'),(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1);al=N[...,3];rgb=A[...,:3]
def blur(a,r):return cv2.GaussianBlur(np.ascontiguousarray(a,dtype=np.float32),(0,0),r)
def mblur(a,m,r):w=blur(m,r)+1e-4;return blur(a*(m if a.ndim==2 else m[...,None]),r)/(w if a.ndim==2 else w[...,None])
def shift(a,dx,dy):return np.roll(np.roll(a,int(dx),1),int(dy),0)
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def ell(r):r=max(1,int(round(r)));return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def near(c,e=.06):return (np.abs(M-np.array(c,np.float32)).max(2)<e).astype(np.float32)
rng=np.random.RandomState(4);g_=lambda k:cv2.resize(rng.rand(int(H/k/s)+2,int(W/k/s)+2).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);press=np.clip(g_(46),0,1);slow=np.clip(g_(150),0,1)
heat=np.clip((M[...,2]-.285)/(.86-.285),0,1)*(np.abs(M[...,0]-.31)<.05);M=np.where(heat[...,None]>.02,np.array([.31,.275,.285],np.float32),M)
stone,iron,bronze,lining=near((.31,.275,.285)),near((.40,.335,.32)),near((.56,.44,.27)),near((0,0,.30));fire=(M[...,0]>.93).astype(np.float32)*(al>.5);gem=fire*(M[...,1]<.96);pool=fire*(1-gem)
lum=rgb@np.array([.3,.59,.11],np.float32);L=np.clip(lum,0,1)**.5;Nn=N[...,:3]*2-1;Nn/=np.linalg.norm(Nn,axis=2,keepdims=True)+1e-4
heat=blur(heat,.9*s);crack=ss(.10,.22,heat)*stone
cold=stone*(1-crack)
# --- planes. every part keeps one tone, broken only by a hard shadow
Lm=np.zeros_like(L)
for m,rad in((stone,15),(iron,8),(bronze,4),(lining,34)):Lm+=m*mblur(L,m if m is not stone else cold,rad*s)
def steps(x,T,V):
    o=np.zeros_like(x)+V[0]
    for t,a,b in zip(T,V,V[1:]):o+=(b-a)*ss(t-.008,t+.008,x)
    return o
key=np.array([-.62,-.38,.69],np.float32);rel=(Nn-mblur(Nn,stone,13*s))@key;rel=blur(rel*stone,1.0*s)
tone=stone*steps(Lm,[.425,.525],[.42,.74,1.10])+iron*steps(Lm,[.375,.49,.635],[.30,.62,.98,1.50])+bronze*steps(Lm,[.47,.62,.80],[.40,.78,1.15,1.75])
base=stone[...,None]*np.array([.300,.262,.285])+iron[...,None]*np.array([.345,.290,.300])+bronze[...,None]*np.array([.520,.400,.235])
C=base*tone[...,None]
sh=ss(.30,.36,-rel)*stone;hi=ss(.34,.42,rel)*stone*ss(.35,.6,press)
C=C*(1-.52*sh[...,None])+hi[...,None]*np.array([.17,.15,.16])*(1-sh[...,None])
turned=ss(.55,.62,-Nn[...,0])*(stone+iron+.6*bronze);C*=1-.42*turned[...,None]
cool=ss(.02,.05,Lm)*(1-ss(.41,.44,Lm));C*=1+cool[...,None]*np.array([-.10,-.03,.16])
# lining: three clean tones, light falling away from the pool
lt=Lm;lc=np.array([.055,.030,.042])+ss(.445,.455,lt)[...,None]*np.array([.150,.030,.0]);C=C*(1-lining[...,None])+lc*lining[...,None]
# fire: the pool, the ember in the lock and the cracks share one ladder
ladder=lambda q:np.stack([np.interp(q,[0,.3,.6,1],c) for c in([.62,.93,1,1],[.10,.33,.62,.92],[.03,.05,.14,.55])],-1)
cr=ladder(steps(heat,[.22,.50,.80],[.10,.36,.64,.97]));up=Nn@np.array([-.45,-.55,.70],np.float32);gm=ladder(steps(blur(up*gem,1.5*s),[.30,.62,.86],[.12,.36,.66,1]))
pl=ladder(steps(blur(up,2*s),[.56,.70],[.40,.66,.98]))
C=C*(1-crack[...,None])+cr*crack[...,None];C=C*(1-gem[...,None])+gm*gem[...,None];C=C*(1-pool[...,None])+pl*pool[...,None]
hot=np.clip(crack+fire,0,1);src=np.clip(crack+gem*.8+pool*.35,0,1);glow=np.clip(1.2*blur(src,7*s)+1.1*blur(src,30*s),0,1)*(1-hot)
C+=glow[...,None]*np.array([.50,.15,.025])*(stone+.55*iron+.35*bronze+.4*lining)[...,None]
# --- pen
def edges(a,r):
    r=int(max(1,round(r)));e=0
    for dx,dy in((r,0),(0,r),(r,r),(r,-r)):e=np.maximum(e,np.abs(shift(a,dx,dy)-shift(a,-dx,-dy)).max(2))
    return e
def pen(mask,r,lo=.35):# a line whose weight swells and thins
    f=blur((mask>.5).astype(np.float32),r*s);k=lo+(1-lo)*press;return ss(.5-.42*k,.62-.42*k,f/(f.max()+1e-5))
part=(edges(I[...,:3],1)>.05).astype(np.float32)
# seams inside one material are fine; between materials they are heavier
between=(edges(M,1)>.05).astype(np.float32)
l1=pen(part,1.5,.30);l2=pen(between,2.1,.45)
fold=cv2.morphologyEx(((edges(blur(Nn,.6*s),1)>.62)*(iron+bronze+lining*0)>0).astype(np.float32),cv2.MORPH_CLOSE,ell(1));l3=pen(fold,.9,.2)*ss(.25,.5,slow+press*.4)
lip=pen(((edges(np.dstack([crack]*3),1)>.5)*1.0),1.0,.2)*ss(.35,.55,press)*.8
slab=pen(((sh>.5)&(ss(.30,.36,-shift(rel,1,1))<.5)).astype(np.float32),.8,.1)*ss(.45,.65,press)*stone
# shadow strokes: straight, one way, only in the deep shade under the lid and behind the chain
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u=(xx*.80+yy*.60)/(9.5*s);strk=ss(.70,.86,np.abs(u%1-.5)*2);dark=blur(((Lm<.415)&(cold>.5)).astype(np.float32),5*s);ha=strk*ss(.55,.75,dark)*ss(.52,.62,slow)*cold
ink=np.clip(np.maximum.reduce([l1,l2,l3*.85,lip,slab*.8,ha*.75]),0,1)*(1-fire*(1-l2))
near_fire=np.clip(blur(hot,6*s)*2,0,1)[...,None];INK=np.array([.030,.022,.036])*(1-near_fire)+np.array([.17,.045,.02])*near_fire
C=np.clip(C,0,1)*(1-ink[...,None])+INK*ink[...,None]
# outline: heaviest underneath and on the shadow side
body=(al>.5).astype(np.uint8);thin=cv2.dilate(body,ell(2.4*s)).astype(np.float32);heavy=shift(cv2.dilate(body,ell(4.2*s)),3.0*s,3.4*s).astype(np.float32);oa=np.maximum(np.maximum(thin,heavy),al);oa=blur(oa,.8*s);a1=al[...,None];F=C*a1+np.array([.026,.020,.034])*(1-a1)
def save(rgb_,a_,fn):
    im=np.dstack([rgb_*a_[...,None],a_]);im=cv2.resize(im.astype(np.float32),(W//2,H//2),interpolation=cv2.INTER_AREA);im[...,:3]/=np.maximum(im[...,3:],1e-3);Image.fromarray((im.clip(0,1)*255+.5).astype('uint8')).save(fn)
save(F,np.clip(oa,0,1),out);save(np.where(crack[...,None]>.3,cr,np.where(gem[...,None]>0,gm,pl)),hot,out.replace('.png','-glow.png'))

# --- the ink impact version: big black planes, one hot colour, one pale; no speckle
z=cv2.medianBlur((np.clip(tone*(1-.55*turned)*(1-.5*sh)/1.6,0,1)*255).astype('uint8'),2*int(4*s)+1).astype(np.float32)/255;z=blur(z,1.6*s)
acc=np.clip(ss(.44,.46,z)*(stone+iron)+ss(.46,.48,z)*bronze+lining*ss(.45,.46,lt),0,1);pale=np.clip(ss(.63,.65,z)*(iron+stone*0)+ss(.70,.72,z)*bronze,0,1);fi=np.clip(crack+fire,0,1)
K=np.array([.020,.022,.043])*(1-acc[...,None])+np.array([1,.42,.08])*acc[...,None];K=K*(1-pale[...,None])+np.array([.96,.95,.90])*pale[...,None];K=K*(1-fi[...,None])+np.where(ss(.38,.44,heat)[...,None]+fire[...,None]>.5,np.array([.96,.95,.90]),np.array([1,.42,.08]))*fi[...,None]
kin=np.clip(np.maximum.reduce([l1*(.55+.45*acc),l2,l3*.7*acc]),0,1)*(1-fire*(1-l2));K=K*(1-kin[...,None])+np.array([.020,.022,.043])*kin[...,None]
# where black meets black, a hot hairline keeps the parts apart
hair=np.clip(l1*(1-blur(np.clip(acc+pale+fi,0,1),2.5*s)*3),0,1)*ss(.3,.6,press)*(al>.9);K=K*(1-.85*hair[...,None])+np.array([.62,.22,.05])*.85*hair[...,None]
save(K*a1+np.array([.020,.022,.043])*(1-a1),np.clip(oa,0,1),out.replace('.png','-neg.png'));print('black share',round(float(((K.max(2)<.2)*al).sum()/al.sum()),2))
