"""Three original ambient pieces for Stillwater, made from sine waves and filtered noise. Nothing sampled, so nothing to license.
Usage: python3 tools/build_music.py [name]"""
import numpy as np,subprocess,sys,os
SR=32000;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/audio/';hz=lambda m:440*2**((m-69)/12)
def smooth(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def noise(n,lo,hi,rng):
    f=np.fft.rfft(rng.standard_normal(n));q=np.fft.rfftfreq(n,1/SR);f*=(q/(q+lo))*(1/(1+(q/hi)**2));o=np.fft.irfft(f,n);return o/np.abs(o).max()
def piece(name,chords,scale,bar,seed,water,notes):
    rng=np.random.default_rng(seed);N=int(len(chords)*bar*SR);t=np.arange(N)/SR;L=np.zeros(N);Q=np.zeros(N)
    for i,ch in enumerate(chords):                       # slow overlapping pads
        a=i*bar-2.5;b=(i+1)*bar+2.5;s,e=max(0,int(a*SR)),min(N,int(b*SR));x=t[s:e];env=smooth((x-a)/5)*smooth((b-x)/5)
        for k,m in enumerate(ch):
            for det,pan in((-.0014,.3),(.0014,.7),(0,.5)):
                p=rng.uniform(0,6.28);f=hz(m)*(1+det);w=sum(np.sin(6.28318*f*h*x+p*h)*g for h,g in((1,1),(2,.22),(3,.07)))
                w=w*env*(1+.12*np.sin(6.28318*x*(.07+.02*k)+p))*(.05 if m<50 else .032);L[s:e]+=w*(1-pan);Q[s:e]+=w*pan
    pl=np.zeros(N);pr=np.zeros(N);at=bar*.5                 # sparse soft bells, always from the chord's scale
    while at<N/SR-9:
        ch=chords[int(at//bar)];m=rng.choice([n for n in scale if any((n-c)%12 in(0,7) or n%12==c%12 for c in ch)]);n=int(7*SR);s=int(at*SR);x=np.arange(min(n,N-s))/SR
        v=rng.uniform(.045,.085);w=sum(np.sin(6.28318*hz(m)*h*x)*g*np.exp(-x*d) for h,g,d in((1,1,.75),(2,.28,1.5),(3.01,.08,3)))*np.minimum(1,x/.03)*v*smooth((7-x)/2);pan=rng.uniform(.25,.75)
        pl[s:s+len(x)]+=w*(1-pan);pr[s:s+len(x)]+=w*pan;at+=rng.choice(notes)
    for d,g in((.41,.42),(.73,.3),(1.13,.2),(1.7,.12)):      # a simple cross-feeding echo
        k=int(d*SR);L[k:]+=pr[:-k]*g;Q[k:]+=pl[:-k]*g
    L+=pl;Q+=pr
    swell=.6+.4*np.sin(6.28318*t/11.3)*np.sin(6.28318*t/29);L+=noise(N,300,900,rng)*water*swell;Q+=noise(N,300,900,rng)*water*swell
    fade=smooth(t/4)*smooth((N/SR-t)/5);a=np.stack([L*fade,Q*fade],1);a*=.32/np.abs(a).max()
    os.makedirs(R,exist_ok=True);out=R+name+'.m4a'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a','80k','-movflags','+faststart',out],input=(a*32767).astype('<i2').tobytes(),check=True)
    print(name,round(N/SR),'s',os.path.getsize(out)//1000,'kB','rms',round(float(20*np.log10(np.sqrt((a**2).mean()))),1),'dB')
P={'stillwater':([[38,57,62,66],[43,59,62,67],[35,54,62,66],[45,57,61,64],[38,57,62,69],[43,59,62,66],[40,55,59,64],[45,57,62,64]]*2,[74,76,78,81,83,86],11,3,.05,[3.5,5,6.5,8]),
'evening':([[33,52,57,60],[41,53,57,60],[36,55,60,64],[43,55,59,62],[33,52,57,64],[38,53,57,62],[41,53,57,60],[40,52,56,59]]*2,[69,72,74,76,79,81],12,8,.018,[5,7,9]),
'dawn':([[41,60,65,69],[46,58,62,65],[48,60,64,67],[38,57,62,65],[46,58,62,69],[48,60,64,67],[41,57,60,65],[41,60,65,69]]*2,[77,79,81,84,86,89],10,21,.028,[2.5,4,5,6])}
for k in(sys.argv[1:] or P):piece(k,*P[k])
