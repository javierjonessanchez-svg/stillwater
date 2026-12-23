# Plays our drawings in the order and holds written on the exposure sheet, with the sound cut to match. python play.py clipdir drawdir soundfile out.mp4 [slow from to]
import sys,json,os,subprocess,cv2,numpy as np,imageio_ffmpeg
C,D,A,O=sys.argv[1:5];FF=imageio_ffmpeg.get_ffmpeg_exe();sh=json.load(open(C+'/sheet.json'));x=sh['show'];im={i:cv2.imread(f'{D}/{i:03d}.png') for i in set(x)};h,w=next(iter(im.values())).shape[:2]
def film(o,seq,snd):
    p=subprocess.Popen([FF,'-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-']+(['-i',snd,'-c:a','aac','-b:a','160k'] if snd else [])+['-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',o],stdin=subprocess.PIPE);[p.stdin.write(im[i].tobytes()) for i in seq];p.stdin.close();p.wait()
R=48000;a=np.frombuffer(subprocess.run([FF,'-v','error','-i',A,'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2);F=240;out=np.zeros((0,2),np.float32)
for s,e in sh['sound']:
    q=a[int(s*R/24):int(e*R/24)+F].copy();r=np.linspace(0,1,F)[:,None]
    if len(out):q[:F]*=r;out[-F:]=out[-F:]*(1-r)+q[:F];q=q[F:]
    out=np.concatenate([out,q])
out=np.concatenate([out,np.zeros((max(0,int(len(x)*R/24)-len(out)),2),np.float32)])[:int(len(x)*R/24)];out[-R//4:]*=np.linspace(1,0,R//4)[:,None];t=O+'.f32';out.tofile(t);wav=O+'.wav';subprocess.run([FF,'-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i',t,wav]);film(O,x,wav);os.remove(t);os.remove(wav)
if 'slow' in sys.argv:
    k=sys.argv.index('slow');s,e=map(int,sys.argv[k+1:k+3]);u=[x[i] for i in range(s,e) if i==s or x[i]!=x[i-1]];film(O.replace('.mp4','-slow.mp4'),[i for i in u for _ in range(8)],None)
# flashes (WCAG): paired swings of 10% brightness with the darker side under 80%, over a quarter of the screen, in any one second
L=np.stack([(lambda q:np.where(q<=.04045,q/12.92,((q+.055)/1.055)**2.4)@np.array([.0722,.7152,.2126]))(cv2.resize(im[i],(40,70),interpolation=cv2.INTER_AREA)/255.) for i in x]);ref=L[0].copy();lo=ref.copy();hi=ref.copy();dr=np.zeros(ref.shape,int);sw=np.zeros(L.shape,int)
for t in range(1,len(L)):
    c=L[t];up=(c-lo>.1)&(lo<.8)&(dr<=0);dn=(hi-c>.1)&(c<.8)&(dr>=0);sw[t]=up|dn;dr=np.where(up,1,np.where(dn,-1,dr));hi=np.where(up|dn,c,np.maximum(hi,c));lo=np.where(up|dn,c,np.minimum(lo,c))
print(len(set(x)),'drawings',len(x),'frames',round(len(x)/24,2),'s; flashes in the worst second:',max(float(np.quantile(sw[t:t+24].sum(0),.75))/2 for t in range(len(L))))
