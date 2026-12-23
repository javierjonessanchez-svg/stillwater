# Puts the drawings together: which drawing is on screen at each frame (exposure sheet), then the film. python film.py guidedir drawdir out.mp4 sound.mp4
import sys,glob,json,os,subprocess,cv2,numpy as np,imageio_ffmpeg
G,D,O,A=sys.argv[1:5];f=sorted(glob.glob(G+'/*.png'));I=[cv2.GaussianBlur(cv2.imread(p),(0,0),1).astype(np.float32)[:760] for p in f];x=[0]
for i in range(1,len(I)):x.append(i if (np.abs(I[i]-I[x[-1]]).max(2)>26).mean()*1000>4 else x[-1])
json.dump(dict(fps=24,show=x),open(os.path.dirname(os.path.abspath(__file__))+'/sheet.json','w'));print(len(set(x)),'drawings for',len(x),'frames')
if '--list' in sys.argv:print(' '.join(map(str,sorted(set(x)))));sys.exit()
def load(i):# Kling's rules: their mark stays readable on anything made from their clip
    b=cv2.imread(f'{D}/{i:03d}.png').astype(np.float32);h,w=b.shape[:2];a=cv2.resize(cv2.imread(f[i]),(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32);m=np.zeros((h,w,1),np.float32)
    for x0,y0,x1,y1 in((.66,.955,.965,.99),(.035,.02,.11,.062)):m[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=1
    m=cv2.GaussianBlur(m,(0,0),5)[...,None];return (b*(1-m)+a*m).clip(0,255).astype(np.uint8)
def film(o,seq,audio):
    h,w=cv2.imread(f'{D}/000.png').shape[:2];p=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-']+(['-i',audio,'-map','0:v','-map','1:a','-c:a','copy'] if audio else [])+['-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',o],stdin=subprocess.PIPE)
    for i in seq:p.stdin.write(load(i).tobytes())
    p.stdin.close();p.wait()
film(O,x,A)
u=[i for i in sorted(set(x)) if 69<=i<=95];film(O.replace('.mp4','-slow.mp4'),[i for i in u for _ in range(9)],None)
# flashes: big swings in brightness, counted over any one second
L=[]
for i in x:
    a=cv2.resize(cv2.imread(f'{D}/{i:03d}.png'),(40,70),interpolation=cv2.INTER_AREA).astype(np.float32)/255;a=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);L.append(a@np.array([.0722,.7152,.2126],np.float32))
L=np.stack(L);best=0
sw=np.zeros(L.shape,np.int32);ref=L[0].copy();dr=np.zeros(L.shape[1:],int)
for t in range(1,len(L)):
    up=(L[t]-ref>.1)&(ref<.8);dn=(ref-L[t]>.1)&(L[t]<.8);n=np.where(up,1,np.where(dn,-1,0));sw[t]=(n!=0)&(n!=dr);dr=np.where(n!=0,n,dr);ref=np.where(n!=0,L[t],np.where(dr>0,np.maximum(ref,L[t]),np.where(dr<0,np.minimum(ref,L[t]),ref)))
for t in range(len(L)):
    c=sw[t:t+24].sum(0)//2;v=np.sort(c.ravel())[::-1][int(c.size*.25)];best=max(best,int(v))
print('flashes in the worst second, over a quarter of the screen:',best)
