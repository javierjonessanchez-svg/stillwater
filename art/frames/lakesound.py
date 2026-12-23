# Sound for the "Still waters" opening, made from scratch (no recordings). python lakesound.py out.wav
import sys,wave,numpy as np
from scipy.signal import butter,sosfilt
R=48000;N=int(R*134/24);r=np.random.default_rng(1);o=np.zeros((N+R*3,2));f=lambda n:n/24
def put(x,at,g=1,pan=0):i=int(at*R);x=x[:len(o)-i];o[i:i+len(x),0]+=x*g*(1-max(pan,0));o[i:i+len(x),1]+=x*g*(1+min(pan,0))
T=lambda d:np.arange(int(R*d))/R
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),x);lp=lambda x,a:sosfilt(butter(2,a,'low',fs=R,output='sos'),x);nz=lambda d:r.normal(size=int(R*d))
def sweep(d,a,b,q=.5,n=24):# rushing water: noise through a moving band
    t=T(d);x=nz(d);y=np.zeros_like(x);w=len(x)//n
    for k in range(n+1):
        c=a*(b/a)**(k/n);e=np.clip(1-np.abs(np.arange(len(x))-k*w)/w,0,1);y+=bp(x,c*(1-q/2),min(c*(1+q),R*.45))*e
    return y/np.abs(y).max()
def bell(fr,d,a=.004):t=T(d);return sum(np.sin(2*np.pi*fr*m*t+k)*g*np.exp(-t*(2.2+k*1.6)/d*1.6) for k,(m,g) in enumerate(((1,1),(2.01,.45),(2.99,.25),(4.2,.12))))*np.minimum(t/a,1)
def boom(d=1.2,a=120,b=34):t=T(d);p=2*np.pi*np.cumsum(b+(a-b)*np.exp(-t*16))/R;return np.sin(p)*np.exp(-t*3.6)+.5*lp(nz(d),900)*np.exp(-t*20)
def plink(a,d=.35):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(1+.9*np.minimum(t/.09,1)))/R)*np.exp(-t*17)*np.minimum(t/.002,1)
t=np.arange(len(o))/R;air=lp(r.normal(size=len(o)),420);air/=air.std();put(air*(.6+.4*np.sin(t*1.7)),0,.012)
put(plink(620),f(10),.5);put(plink(980,.25),f(12.5),.14,.3);put(bell(523,2.2),f(10.2),.05)
q=T(f(8));pass
def hit(at,g=1):put(boom(),f(at),.62*g);put(np.sign(boom(.3,240,60))*.4*np.exp(-T(.3)*14),f(at),.35*g);put(bp(nz(.5),1800,9000)*np.exp(-T(.5)*13),f(at),.13*g)
def slam(at,g=1):# stone and chain landing in water
    put(boom(1.4,85,26),f(at),.8*g);put(lp(nz(.5),1500)*np.exp(-T(.5)*11),f(at),.30*g);put(sweep(.9,1800,350)*np.exp(-T(.9)*4),f(at),.30*g)
    for k in range(9):put(np.sin(2*np.pi*r.uniform(1900,4300)*T(.09))*np.exp(-T(.09)*55),f(at-1)+k*.034+r.uniform(0,.015),.06*g,r.uniform(-.6,.6))
hit(11,.7);put(bell(65.4,3.5,.02),f(11),.22);[put(bell(m,2.2),f(12+k*3),.04,(-1)**k*.4) for k,m in enumerate((262,392,523,587))]
d=f(20);q=T(d);u=(np.sin(2*np.pi*np.cumsum(41+30*(q/d)**2)/R)+.5*np.sin(2*np.pi*np.cumsum(82.7+61*(q/d)**2)/R))*(q/d)**1.6;put(u,f(26),.40);put(lp(sweep(d,2600,240),1400)[::-1]*(q/d)**2,f(26),.35)
for k,m in enumerate((784,659,523,392,294)):x=bell(m,1.3)[::-1];put(x*np.linspace(0,1,len(x))**2,max(f(27+k*3)-.3,0),.05,(-1)**k*.5) # the mirror world plays backwards
for k in range(14):put(np.sin(2*np.pi*r.uniform(1900,4300)*T(.07))*np.exp(-T(.07)*60),f(38)+k*.033,.035*(k/14+.3),r.uniform(-.6,.6))
o[int(f(45.3)*R):int(f(46)*R)]*=.12 # a breath before the big one
hit(46,1.15);hit(50,1.);put(boom(2.2,70,22),f(50),.6)
for k in range(16):put(np.sin(2*np.pi*r.uniform(1700,5200)*T(.14))*np.exp(-T(.14)*34),f(50)+r.uniform(0,.45),.055,r.uniform(-.8,.8))
w=sweep(1.8,260,2600)*np.minimum(T(1.8)/.03,1)*np.exp(-T(1.8)*1.1);put(w,f(50),.46);put(sweep(1.1,500,5200)*np.sin(np.pi*T(1.1)/1.1),f(58),.16)
steel=lambda d=1.5:sum(np.sin(2*np.pi*m*T(d))*g*np.exp(-T(d)*k) for m,g,k in((2093,.5,3.2),(3322,.6,4),(4710,.45,5),(6890,.3,7)));put(steel(),f(68),.09)
for k,a in enumerate((70.5,73.5,76.5,79)):put(sweep(.26,700,4200,.6)*np.sin(np.pi*T(.26)/.26)**1.5,f(a),.36,(-1)**k*.5)
hit(82,1.1);put(steel(2.2),f(82),.12);slam(84,.8);put(sweep(1.8,3200,300)*np.exp(-T(1.8)*1.9),f(84),.30)
for k,m in enumerate((261.6,392,523.3,659.3,784)):put(bell(m,3.2,.02),f(89+k*1.6),.075,(k-2)*.2)
put(steel(1.2),f(105),.05);put(bell(1568,2),f(105),.05)
for k in range(7):put(plink(r.uniform(700,1300),.25),f(100+k*5+r.uniform(0,2)),.10,r.uniform(-.7,.7))
h=nz(1.8)*np.exp(-T(1.8)*3.4);h=lp(h,5200);h/=np.sqrt((h**2).sum());L=len(o)+len(h);wet=np.stack([np.fft.irfft(np.fft.rfft(o[:,c],L)*np.fft.rfft(np.roll(h,c*311),L),L)[:len(o)] for c in(0,1)],1);x=(o+.30*wet)[:N];x=np.tanh(x*1.25)*.86;x[-R//2:]*=np.linspace(1,0,R//2)[:,None]
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes());w.close();print('loudest',round(float(np.abs(x).max()),2),'average dB',round(20*np.log10(np.sqrt((x**2).mean())),1))
