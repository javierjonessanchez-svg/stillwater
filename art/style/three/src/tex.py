import sys,os;sys.path.insert(0,'/tmp/claude-0/s/939525370805/scratchpad/three/src')
from lib import *
from PIL import Image
n=512;y,x=np.mgrid[0:n,0:n]/n
def vn(f,seed):
    g=np.random.default_rng(seed).random((f,f));u=x*f;v=y*f;i=u.astype(int);j=v.astype(int);a=u-i;b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);i2=(i+1)%f;j2=(j+1)%f
    return (g[j%f,i%f]*(1-a)+g[j%f,i2]*a)*(1-b)+(g[j2,i%f]*(1-a)+g[j2,i2]*a)*b
def fbm(f,o,s): return sum(vn(f*2**k,s+k)*.5**(k+1) for k in range(o))/(1-.5**o)
def wor(px,py,k,s):
    g=np.random.default_rng(s).random((k,k,2))*.9+.05;u=(px%1)*k;v=(py%1)*k;i=np.floor(u).astype(int);j=np.floor(v).astype(int);pts=[]
    for a in range(-2,3):
        for b in range(-2,3):
            c=g[(j+b)%k,(i+a)%k];pts.append(((i+a+c[...,0]-u),(j+b+c[...,1]-v),c[...,0]))
    dx=np.stack([p[0] for p in pts]);dy=np.stack([p[1] for p in pts]);id=np.stack([p[2] for p in pts]);d=dx**2+dy**2;m=d.argmin(0)[None];mx=np.take_along_axis(dx,m,0);my=np.take_along_axis(dy,m,0)
    ex=dx-mx;ey=dy-my;l=np.sqrt(ex**2+ey**2);e=np.where(l>1e-6,((mx+dx)*.5*ex+(my+dy)*.5*ey)/np.maximum(l,1e-6),9);return e.min(0),np.take_along_axis(id,m,0)[0]
e,_=wor(x+(fbm(6,3,1)-.5)*.09,y+(fbm(6,3,9)-.5)*.09,5,3)
crack=np.clip(e*2.1,0,1)
_,fid=wor(x+(fbm(5,2,31)-.5)*.03,y,9,4)
nz=fbm(5,4,50);nz=(nz-nz.min())/np.ptp(nz)
t=32;u=x*t;v=y*t;chk=(np.floor(u)+np.floor(v))%2;wv=np.where(chk>0,np.sin((u%1)*np.pi),np.sin((v%1)*np.pi))
Image.fromarray((np.stack([fid,crack,nz,.04+.96*wv],-1)*255).astype(np.uint8),'RGBA').save(SC+'web/a/rock.webp',quality=80,method=6,exact=True)
print('rock',os.path.getsize(SC+'web/a/rock.webp'))
