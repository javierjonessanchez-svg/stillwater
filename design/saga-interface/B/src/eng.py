import numpy as np, numba as nb
from PIL import Image
@nb.njit(inline='always')
def _h(i,j,s):
    n=(i*374761393+j*668265263+s*1274126177)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffff)/65535.0
@nb.njit(inline='always')
def vn(x,y,s):
    i=int(np.floor(x));j=int(np.floor(y));fx=x-i;fy=y-j
    u=fx*fx*fx*(fx*(fx*6-15)+10);v=fy*fy*fy*(fy*(fy*6-15)+10)
    a=_h(i,j,s);b=_h(i+1,j,s);c=_h(i,j+1,s);d=_h(i+1,j+1,s)
    return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1
@nb.njit(parallel=True)
def _fbm(X,Y,o,s,ridge):
    R=np.zeros(X.shape)
    for r in nb.prange(X.shape[0]):
        for c in range(X.shape[1]):
            x=X[r,c];y=Y[r,c];a=.5;t=0.;w=1.
            for k in range(o):
                n=vn(x,y,s+k)
                if ridge:
                    n=1-abs(n);n=n*n*w;w=min(1.,max(0.,n*1.6));t+=n*a
                else: t+=n*a
                nx=x*1.62+y*1.18+3.1;y=y*1.62-x*1.18+7.7;x=nx;a*=.5
            R[r,c]=t
    return R
def fbm(X,Y,o=4,s=0,ridge=False):
    X,Y=np.broadcast_arrays(np.asarray(X,float),np.asarray(Y,float))
    return _fbm(np.ascontiguousarray(X),np.ascontiguousarray(Y),o,s,ridge)
@nb.njit(parallel=True)
def _vor(X,Y,s):
    R=np.zeros(X.shape);R2=np.zeros(X.shape);ID=np.zeros(X.shape)
    for r in nb.prange(X.shape[0]):
        for c in range(X.shape[1]):
            x=X[r,c];y=Y[r,c];i=int(np.floor(x));j=int(np.floor(y));a=9.;b=9.;q=0.
            for m in range(-1,2):
                for n in range(-1,2):
                    px=i+m+.15+.7*_h(i+m,j+n,s);py=j+n+.15+.7*_h(i+m,j+n,s+9)
                    d=np.sqrt((x-px)**2+(y-py)**2)
                    if d<a:b=a;a=d;q=_h(i+m,j+n,s+17)
                    elif d<b:b=d
            R[r,c]=a;R2[r,c]=b;ID[r,c]=q
    return R,R2,ID
def vor(X,Y,s=0):return _vor(np.ascontiguousarray(X.astype(float)),np.ascontiguousarray(Y.astype(float)),s)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def blur(a,r):
    r=max(1,int(round(r)))
    for ax in (0,1):
        for _ in range(3):
            p=[(0,0)]*a.ndim;p[ax]=(r+1,r)
            c=np.cumsum(np.pad(a,p,mode='edge'),axis=ax)
            n=a.shape[ax]
            a=(np.take(c,np.arange(2*r+1,2*r+1+n),axis=ax)-np.take(c,np.arange(0,n),axis=ax))/(2*r+1)
    return a
@nb.njit(parallel=True)
def kuwa(I,r):
    H,W,_=I.shape;O=I.copy()
    for y in nb.prange(H):
        for x in range(W):
            best=np.zeros(3);tw=0.
            for q in range(8):
                an=q*np.pi/4;cx=np.cos(an)*r*.62;cy=np.sin(an)*r*.62
                m=np.zeros(3);s=0.;n=0;rr=r*.62
                k=int(np.ceil(rr))
                for j in range(-k,k+1):
                    for i in range(-k,k+1):
                        if i*i+j*j>rr*rr: continue
                        yy=min(H-1,max(0,int(y+cy+j)));xx=min(W-1,max(0,int(x+cx+i)))
                        a=I[yy,xx,0];b=I[yy,xx,1];c=I[yy,xx,2]
                        m[0]+=a;m[1]+=b;m[2]+=c;s+=a*a+b*b+c*c;n+=1
                m/=n;v=max(0.,s/n-(m[0]**2+m[1]**2+m[2]**2))
                w=1/(1e-5+v)**2.5
                tw+=w;best+=m*w
            O[y,x]=best/tw
    return O
def hexc(h):return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def ramp(t,cols):
    t=np.clip(t,0,1);n=len(cols)-1;P=np.array([hexc(c) for c in cols])
    x=np.linspace(0,1,n+1);return np.stack([np.interp(t,x,P[:,k]) for k in range(3)],-1)
def post(l,n,soft=.22):
    x=l*n;f=np.floor(x);return (f+ss(.5-soft,.5+soft,x-f))/n
def save(rgb,a,path):
    o=np.dstack([np.clip(rgb,0,1),np.clip(a,0,1)]);Image.fromarray((o*255+.5).astype('uint8')).save(path)
