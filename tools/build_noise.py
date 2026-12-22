"""Quiet background sounds, made from random numbers: a stream, rain and soft white noise. The noise repeats exactly, so the loop has no seam."""
import numpy as np,subprocess,os,sys
SR=32000;N=SR*200;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/audio/';q=np.fft.rfftfreq(N,1/SR)
def shaped(rng,g):f=np.fft.rfft(rng.standard_normal(N))*g(np.maximum(q,1));x=np.fft.irfft(f,N);return x/x.std()
def drift(rng,lo,hi):x=shaped(rng,lambda f:np.where(q<.25,1,0)*(q>0));return lo+(hi-lo)*(.5+.5*np.tanh(x))
band=lambda lo,hi,tilt=0:lambda f:(f/lo)**2/(1+(f/lo)**2)/(1+(f/hi)**4)*(f/lo)**-tilt
def drops(rng,n,f0,f1,d0,d1,amp,rise):
    o=np.zeros(N)
    for _ in range(n):
        L=int(SR*rng.uniform(d0,d1));t=np.arange(L)/L;f=rng.uniform(f0,f1);w=np.sin(6.283*np.cumsum(f*(1+rise*t))/SR)*np.sin(3.1416*t)**1.5*np.exp(-3*t)*amp*rng.uniform(.2,1)**2;s=rng.integers(N);k=(s+np.arange(L))%N;o[k]+=w
    return o
def make(name):
    rng=np.random.default_rng(dict(stream=5,rain=6,white=7)[name]);ch=[]
    for _ in(0,1):
        if name=='stream':x=shaped(rng,band(250,1500,.7))*drift(rng,.5,1)+shaped(rng,band(1500,3800,.6))*drift(rng,.08,.3)+drops(rng,5200,420,1300,.03,.11,2.4,.5)
        elif name=='rain':x=shaped(rng,band(700,5200,.55))*drift(rng,.6,.9)+shaped(rng,band(120,420,.8))*.35+drops(rng,9000,1500,4200,.006,.02,1.5,-.2)
        else:x=shaped(rng,lambda f:f**-.62/(1+(f/3500)**2)*(f>40))
        ch.append(x)
    m=(ch[0]+ch[1])*.35;a=np.stack([ch[0]*.75+m,ch[1]*.75+m],1);a*=.055/a.std();a=np.tanh(a*2)/2
    o=R+name+'.m4a';subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a','80k','-movflags','+faststart',o],input=(a*32767).astype('<i2').tobytes(),check=True)
    print(name,os.path.getsize(o)//1000,'kB peak',round(float(np.abs(a).max()),2))
make(sys.argv[1])
