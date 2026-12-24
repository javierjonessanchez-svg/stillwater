# the button: a flat worn stone the lantern has warmed. lit from one side
import numpy as np
from PIL import Image
def up(rng,h,w,n,a=1.):
    g=rng.random((max(2,int(h/n)+2),max(2,int(w/n)+2)));return np.asarray(Image.fromarray(g.astype('float32')).resize((w,h),Image.BICUBIC))-.5
def stone(name,w,h,seed,side=1,day=False,k=3):
    rng=np.random.default_rng(seed);W,H=w*k,h*k;y,x=np.mgrid[:H,:W];pad=5*k
    d=np.full((H,W),1e9);cx,cy=W/2,H/2;hw,hh=W/2-pad,H/2-pad
    P=[(-.93,-.55),(-.62,-.97),(.10,-.90),(.72,-1),(.97,-.42),(.90,.50),(.55,.93),(-.15,1),(-.74,.90),(-1,.22)]
    P=[(cx+a*hw+rng.normal(0,1.6*k),cy+b*hh+rng.normal(0,1.2*k)) for a,b in P]
    for i in range(len(P)):
        (x0,y0),(x1,y1)=P[i],P[(i+1)%len(P)];L=np.hypot(x1-x0,y1-y0);d2=((x1-x0)*(y-y0)-(y1-y0)*(x-x0))/L;t=9*k;hh_=np.clip(.5+.5*(d-d2)/t,0,1);d=d*(1-hh_)+d2*hh_-t*hh_*(1-hh_)*.5 if i else d2
    d=d+up(rng,H,W,16*k)*4*k+up(rng,H,W,6*k)*1.0*k
    a=np.clip(d/1.3+.5,0,1);b=np.clip(d/(5*k),0,1);hgt=np.sqrt(np.clip(1-(1-b)**2,0,1))*4.2*k
    hgt=hgt+up(rng,H,W,26*k)*2.6*k+up(rng,H,W,8*k)*.55*k+up(rng,H,W,2.5*k)*.16*k+up(rng,H,W,1.0*k)*.07*k
    gy,gx=np.gradient(hgt);n=np.stack([-gx*.9,-gy*.9,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    l=np.array([.52*side,-.58,.62]);l/=np.linalg.norm(l);s=np.clip((n*l).sum(-1),0,1)
    fx=x/W if side>0 else 1-x/W;fall=.66+.46*fx-.12*(y/H)
    v=(.12+1.18*s)*fall*(1+up(rng,H,W,9*k)*.10)
    c=np.stack([np.interp(v,[0,.3,.7,1,1.3],q) for q in ([.15,.52,.88,1,1],[.07,.27,.585,.77,.90],[.03,.10,.255,.43,.66])],-1)
    Image.fromarray((np.dstack([c,a]).clip(0,1)*255).astype('uint8'),'RGBA').save(name)
stone('btn-start.png',168,68,4,1);stone('btn-coin.png',212,68,8,1);stone('btn-open.png',122,64,12,-1);stone('btn-carry.png',168,68,21,1)
