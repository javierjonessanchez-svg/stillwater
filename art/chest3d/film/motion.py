# The one script everything follows: where the camera, lid and box are at each moment. Seconds in, numbers out.
from math import sin,cos,pi,exp,radians
HUSH,HIT,OUT,END=2.50,2.75,3.20,6.0
def ss(a,b,x):t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def mix(a,b,k):return tuple(x+(y-x)*k for x,y in zip(a,b))
def wob(t,s):return sin(t*17.3+s)*.5+sin(t*29.7+s*2.1)*.32+sin(t*47.1+s*3.7)*.18
def strain(t):return ss(.7,2.4,t)*(1-ss(HUSH-.06,HUSH+.05,t)) if t<HIT else 0
def pose(t):
    p={}
    if t<HIT:
        k=ss(-.6,2.9,t);s=strain(t);kn=sum(exp(-((t-a)/.05)**2)*b for a,b in((.95,.45),(1.45,.6),(1.80,.8),(2.05,1),(2.25,1.1),(2.41,1.2)))
        # each knock from inside lifts the lid a crack, tips the box, and it drops back
        p['lid']=max(0,7.5*kn+1.5*s*max(0,wob(t*1.6,1)));p['hop']=.055*kn;p['roll']=radians(1.5*kn*sin(t*9)+.5*s*wob(t*2,4));p['pitch']=radians(1.3*kn)
        p['cam']=mix((-1.55,-8.6,2.75),(-2.75,-7.0,1.75),k);p['to']=mix((0,0,1.35),(0,0,1.12),k);p['lens']=46+5*k+5*ss(HUSH,HIT,t)
        p['shake']=.012*kn+.004*s;p['chain']=.35*s+.9*kn;p['glow']=(.55+.12*sin(t*2.6)+.55*s)*(1-.85*ss(HUSH-.02,HUSH+.12,t));p['kn']=kn
    else:
        v=t-OUT;v=max(0,v);slow=v*.25 if v<.12 else .03+(v-.12);e=1-exp(-1.7*slow)
        p['lid']=66+46*exp(-4.6*slow)*sin(11*slow+.9)-24*exp(-9*slow);p['hop']=.10*exp(-7*slow)*abs(cos(9*slow));p['roll']=radians(2.6*exp(-5*slow)*sin(21*slow+1));p['pitch']=radians(-2.0*exp(-6*slow)*cos(16*slow))
        p['cam']=mix((-1.75,-5.0,.62),(-2.55,-7.6,1.70),e);p['to']=mix((.02,0,1.75),(0,0,1.62),e);p['lens']=37+3.5*e+1.2*ss(1.2,2.8,v)
        p['shake']=.060*exp(-4.2*v);p['chain']=1.6*exp(-1.9*v);p['glow']=1.15;p['kn']=0
    p['t']=t;return p
