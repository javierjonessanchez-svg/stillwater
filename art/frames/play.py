# Plays our drawings in the order and holds written on the exposure sheet, with the sound cut to match. python play.py clipdir drawdir soundfile out.mp4 [slow from to]
import sys,json,os,subprocess,cv2,numpy as np,imageio_ffmpeg
C,D,A,O=sys.argv[1:5];FF=imageio_ffmpeg.get_ffmpeg_exe();sh=json.load(open(C+'/sheet.json'));x=sh['show'];CHECK='check' in sys.argv;w,h=(160,282) if CHECK else (1080,1908)
# The camera: keys [frame, zoom, look x, look y, roll degrees, low-angle, lens curve, shake]. Soft ease between keys, or a hard cut where 'cut' is given
from concurrent.futures import ThreadPoolExecutor
KEY=sh.get('camera',[[0,1,.5,.5,0,0,0,0]]);cv2.setNumThreads(1);CY=np.array([[1,1],[.1,-.95],[-.75,.85],[0,0],[-.3,-.9]])*9
def cam(t):
    k=max(i for i,q in enumerate(KEY) if q[0]<=t);a=KEY[k];b=KEY[min(k+1,len(KEY)-1)];cut='cut' in b
    if b is a or cut:p=np.array(a[1:8],float)
    else:u=(t-a[0])/(b[0]-a[0]);u={'in':u**3,'out':1-(1-u)**3}.get(a[8] if len(a)>8 else '',u*u*(3-2*u));p=np.array(a[1:8],float)*(1-u)+np.array(b[1:8],float)*u
    return p
Yo,Xo=np.mgrid[0:h*2,0:w*2].astype(np.float32);Xo=(Xo+.5)/(w*2)-.5;Yo=((Yo+.5)/(h*2)-.5)*h/w
def shot(t):
    z,cx,cy,ro,low,lens,sk=cam(t);I=cv2.imread(f'{D}/{x[t]:03d}.jpg',cv2.IMREAD_REDUCED_COLOR_4 if CHECK else 1);I=cv2.resize(I,(w*2,h*2),interpolation=cv2.INTER_AREA) if CHECK else I;r2=Xo*Xo+Yo*Yo;f=(1-lens*(.9-r2))/z;X=Xo*f;Y=Yo*f;X=X*(1+low*Y);a=np.deg2rad(ro);X,Y=X*np.cos(a)-Y*np.sin(a),X*np.sin(a)+Y*np.cos(a)
    q=CY[t%5]*sk;X=X+(cx-.5)+q[0]/1080;Y=Y+(cy-.5)*h/w+q[1]/1080;o=cv2.remap(I,((X+.5)*w*2-.5).astype(np.float32),((Y*w/h+.5)*h*2-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101);return cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA)
with ThreadPoolExecutor(4) as ex:fr=list(ex.map(shot,range(len(x))))
im=dict(enumerate(fr));draws=len(set(x));names=x;x=list(range(len(x)))
def film(o,seq,snd):
    p=subprocess.Popen([FF,'-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-']+(['-i',snd,'-c:a','aac','-b:a','160k'] if snd else [])+['-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',o],stdin=subprocess.PIPE);[p.stdin.write(im[i].tobytes()) for i in seq];p.stdin.close();p.wait()
if not CHECK:
  R=48000;a=np.frombuffer(subprocess.run([FF,'-v','error','-i',A,'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2);F=240;out=np.zeros((0,2),np.float32)
  for s,e in sh['sound']:
      q=a[int(s*R/24):int(e*R/24)+F].copy();r=np.linspace(0,1,F)[:,None]
      if len(out):q[:F]*=r;out[-F:]=out[-F:]*(1-r)+q[:F];q=q[F:]
      out=np.concatenate([out,q])
  out=np.concatenate([out,np.zeros((max(0,int(len(x)*R/24)-len(out)),2),np.float32)])[:int(len(x)*R/24)];out[-R//4:]*=np.linspace(1,0,R//4)[:,None];t=O+'.f32';out.tofile(t);wav=O+'.wav';subprocess.run([FF,'-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i',t,wav]);film(O,x,wav);os.remove(t);os.remove(wav)
  if 'slow' in sys.argv:
      k=sys.argv.index('slow');s,e=map(int,sys.argv[k+1:k+3]);u=list(range(s,e));film(O.replace('.mp4','-slow.mp4'),[i for i in u for _ in range(6)],None)
# flashes (WCAG): paired swings of 10% brightness with the darker side under 80%, over a quarter of the screen, in any one second
L=np.stack([(lambda q:np.where(q<=.04045,q/12.92,((q+.055)/1.055)**2.4)@np.array([.0722,.7152,.2126]))(cv2.resize(im[i],(40,70),interpolation=cv2.INTER_AREA)/255.) for i in x]);ref=L[0].copy();lo=ref.copy();hi=ref.copy();dr=np.zeros(ref.shape,int);sw=np.zeros(L.shape,int)
for t in range(1,len(L)):
    c=L[t];up=(c-lo>.1)&(lo<.8)&(dr<=0);dn=(hi-c>.1)&(c<.8)&(dr>=0);sw[t]=up|dn;dr=np.where(up,1,np.where(dn,-1,dr));hi=np.where(up|dn,c,np.maximum(hi,c));lo=np.where(up|dn,c,np.minimum(lo,c))
print(draws,'drawings',len(x),'frames',round(len(x)/24,2),'s; flashes in the worst second:',max(float(np.quantile(sw[t:t+24].sum(0),.75))/2 for t in range(len(L))))
print('share of the screen over 3:',round(max(float((sw[t:t+24].sum(0)>6).mean()) for t in range(len(L))),2),'worst second starts at',max(range(len(L)),key=lambda t:(sw[t:t+24].sum(0)>5).mean()))
if CHECK:print('swings by frame',{t:round(float((sw[t]>0).mean()),2) for t in range(len(L)) if (sw[t]>0).mean()>.15})
# the guideline's own test: a quarter of the screen or more going brighter together, then darker together (or the reverse), counts as one flash
ev=[];lo=L[0].copy();hi=L[0].copy();dr=np.zeros(lo.shape,int)
for t in range(1,len(L)):
    c=L[t];up=(c-lo>.1)&(lo<.8)&(dr<=0);dn=(hi-c>.1)&(c<.8)&(dr>=0);dr=np.where(up,1,np.where(dn,-1,dr));hi=np.where(up|dn,c,np.maximum(hi,c));lo=np.where(up|dn,c,np.minimum(lo,c));ev+=[(t,d) for d,m in((1,up),(-1,dn)) if m.mean()>=.25]
def pairs(t):e=[d for u,d in ev if t<=u<t+24];n=[d for i,d in enumerate(e) if i==0 or d!=e[i-1]];return len(n)/2
print('together test, worst second:',max(map(pairs,range(len(L)))),'at',max(range(len(L)),key=pairs),[(t,'+' if d>0 else '-') for t,d in ev])
