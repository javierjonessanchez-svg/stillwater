# Flame field: heat for every frame, on a sheet 5.2 wide and 7.8 tall in chest units standing on the ground, centred on the box.
# Rising, folding noise eats into a flame body; tips split and break away. Smooth in time at any frame rate. python fire.py out.npz fps
import sys,time,numpy as np,cv2
from math import sin,cos,pi,exp
import motion;from motion import HIT,OUT,END,HUSH,ss,strain
cv2.setNumThreads(3);FPS=int(sys.argv[2]);NX,NZ=(624,936) if len(sys.argv)<4 else (312,468);WX,WZ=5.2,7.8;h=WX/NX
zz,xx=np.mgrid[0:NZ,0:NX].astype(np.float32);X=(xx+.5)*h-WX/2;Z=(zz+.5)*h;N=512
def tile(seed,f,o=3):
    # seamless smooth noise, 0..1
    r=np.random.RandomState(seed);a=0;am=0
    for i in range(o):
        n=f*2**i;g=r.rand(n,n).astype(np.float32);g=np.pad(g,4,mode='wrap');k=N//n;b=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)[4*k:4*k+N,4*k:4*k+N];a=a+b*.5**i;am+=.5**i
    a/=am;a=(a-a.min())/(a.max()-a.min());return np.pad(a,((0,1),(0,1)),mode='wrap')
A1,A2,A3,WP=tile(1,8,2),tile(2,8,2),tile(3,16,2),tile(4,8,1)
def smp(T,u,v):return cv2.remap(T,((u%1)*N).astype(np.float32),((v%1)*N).astype(np.float32),cv2.INTER_LINEAR)
def flame(cx,base,wid,hi,ph,t,k,seed=0,lean=0):
    # ph = how far the noise has risen
    s=(Z-base)/hi;S=np.clip(s,0,1.6);sc=1/(k*8);x=X-cx
    w1=smp(WP,x*sc*1.1+seed*.37,(Z-ph*.75)*sc*.75+seed*.21)-.5;w2=smp(WP,x*sc*2.1+.4+seed*.11,(Z-ph*1.1)*sc*1.3+.7)-.5
    x2=x-lean*S*S*hi-(w1*1.25*k+.50*k*w2)*np.minimum(1.1,S*1.7)-.10*wid*S*np.sin(t*2.1+seed-S*3)
    n1=smp(A1,x2*sc*1.7+seed*.53,(Z-ph)*sc*.44);n2=smp(A2,x2*sc*2.6+.3+w2*.05,(Z-ph*1.35)*sc*.66+seed*.3);n3=smp(A3,x2*sc*3.0,(Z-ph*1.7)*sc*.85)
    n=.46*n1+.34*n2+.20*n3
    W=wid*(1.0+.12*np.sin(np.minimum(1,S*2.6)*pi))*(1-.74*np.clip(S,0,1)**1.15);r=np.abs(x2)/np.maximum(W,.04)
    v=1.10-.72*S-.62*r**2-(n-.42)*(.80+2.35*np.minimum(1,S*1.4))-3*np.clip(S-.95,0,None)
    dn=np.clip((base-Z)/(.09*k/.2),0,None);return v-dn*2.2-dn*dn*3-6*(k>.35)*np.clip(base-.06-Z,0,None)
X0,Z0=X.copy(),Z.copy()
def swirl(ph,hi,t,g=1):
    # rolling eddies climb the two edges of the flame, one side then the other: they pinch necks, hook the tips over and cut pieces loose
    global X,Z
    x,z=X0.copy(),Z0.copy();gap=1.05;q=ph*.80/gap;i0=int(np.floor(q))
    for j in range(i0-8,i0+1):
        zc=.9+(q-j)*gap;age=(zc-.9)/hi
        if age<.10 or age>1.35:continue
        rn=lambda m:(np.sin(j*12.9898+m*78.233)*43758.5453)%1
        side=1 if j%2 else -1;R=(.34+.30*rn(1))*(.65+.75*min(1,age*1.5));xc=side*(.92*(1-.72*min(1,age))+.10*rn(2))+.10*sin(t*1.7+j);a=side*(1.25+1.3*rn(3))*ss(.10,.55,age)*g
        dx,dz=x-xc,z-zc;th=a*np.exp(-(dx*dx+dz*dz)/(R*R)*.9);c,s_=np.cos(th),np.sin(th);x,z=xc+dx*c-dz*s_,zc+dx*s_+dz*c
    X,Z=x,z
def join(V,k=.10):# flames that melt into one another where they touch
    o=V[0]
    for b in V[1:]:q=np.clip(.5+.5*(b-o)/k,0,1);o=o+(b-o)*q+k*q*(1-q)
    return o
TONG=[(-.64,.38,.50,1,-.02),(-.38,.42,.74,2,-.02),(.02,.50,1.0,3,.02),(.40,.42,.80,4,.03),(.62,.36,.56,5,.02)]
CR=[(-.86,1.36,.75),(-.40,1.44,1),(.05,1.47,.6),(.40,1.45,1.15),(.88,1.36,.8)]
if __name__=='__main__':
    out=[];plog=[];parts=[];rng=np.random.RandomState(5);T0=time.time();n=int(END*FPS)+1;ph=0;pl=0
    for f in range(n):
        t=f/FPS;dt=1/FPS;p=motion.pose(t);v=t-HIT
        if t<HIT:
            s_=strain(t);die=1-ss(HUSH-.04,HUSH+.16,t);pl+=dt*(1.7+1.6*s_);V=-np.ones_like(X)
            for i,(cx,z,a) in enumerate(CR):
                g=a*(.42+.34*s_+.75*p['kn'])*(.8+.28*sin(t*(2.0+i*.31)+i*1.9))*die
                if g>.05:V=np.maximum(V,flame(cx,z+p['hop']-.06,.085+.075*g,1.25*g,pl,t,.15+.05*g,i+1,.10)-.16)
        else:
            b=exp(-max(0,t-OUT-.10)*2.1);grow=ss(0,.40,v);hi=(4.5+4.4*b)*(.35+.65*grow)*(1+.05*sin(t*5.1)+.03*sin(t*8.7));ph+=dt*(3.3+6.5*b)
            fl=[];swirl(ph,hi,t,ss(.05,.5,v))
            for cx,wd,k,sd,le in TONG:
                beat=.86+.17*sin(t*(3.1+sd*.45)+sd*2.4)+.09*sin(t*(6.3+sd*.3)+sd);fl.append(flame(cx*(1-.28*b),.78,wd*(1.04+.05*b),hi*(k+(1-k)*-.25*b if k<1 else 1.12)*beat,ph*(1+.05*sd),t,.50+.08*b,sd,le+.03*sin(t*1.3+sd)))
            X,Z=X0,Z0;V=join(fl)-9*np.clip(np.abs(X)-1.0,0,None)*np.clip((1.22-Z)/.2,0,1)
        # flash of heat as each tongue is born
        out.append((np.clip((V+.25)/1.5,0,1)*255).astype(np.uint8))
        want=(4+10*p['kn'] if t<HUSH else 0) if t<HIT else 230*exp(-v*3.2)+13
        for _ in range(rng.poisson(want*dt)):
            z0=1.42 if t<HIT else rng.uniform(1.0,2.6);sp=rng.uniform(.8,2.2)*(1+3.2*exp(-max(0,v)*3)*(t>=HIT));parts.append([rng.uniform(-.85,.85),z0,rng.normal(0,.35)*(1+4*exp(-max(0,v)*3)*(t>=HIT)),sp,t,rng.uniform(.7,2.1),rng.uniform(.4,1.4),rng.uniform(0,9)])
        for a in parts:a[2]+=(1.5*sin(a[1]*2.3+t*2.2+a[7])-a[2]*1.2)*dt;a[3]+=(1.1-a[3])*dt*1.8;a[0]+=a[2]*dt;a[1]+=a[3]*dt
        parts=[a for a in parts if t-a[4]<a[5]];plog.append(np.array([[a[0],a[1],a[2],a[3],(t-a[4])/a[5],a[6]] for a in parts],np.float32).reshape(-1,6))
    np.savez(sys.argv[1],T=np.stack(out),parts=np.concatenate(plog),off=np.cumsum([0]+[len(a) for a in plog]),fps=FPS,ext=(WX,WZ));print(n,'frames',round(time.time()-T0),'s')
