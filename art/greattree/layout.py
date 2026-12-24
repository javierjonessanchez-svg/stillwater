# Rough layout of the light idea, mixed from the two draft pictures. python layout.py folder
import sys,cv2,numpy as np
D=sys.argv[1]+'/'
a=cv2.imread(D+'awake.jpg').astype(np.float32);s=cv2.imread(D+'asleep.jpg').astype(np.float32);h,w=a.shape[:2]
X0=np.mgrid[:h,:w][1].astype(np.float32);m=cv2.resize(cv2.imread(D+'page/m1.webp'),(w,h)).astype(np.float32)/255
W=m[...,2]*(1/(1+np.exp((X0-520)/12))) # wisdom = first channel (red in file order)
Y,X=np.mgrid[:h,:w].astype(np.float32)
rng=np.random.default_rng(3);n=cv2.resize(rng.normal(0,1,(h//24,w//24)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
front=905+22*n                      # light has climbed to here
up=1/(1+np.exp((front-Y)/14))       # 1 below the front
lit=W*up
# path of light: wisdom limb line -> hollow -> root -> water
P=np.array([(300,905),(345,960),(380,1040),(415,1150),(445,1270),(475,1400),(498,1530),(520,1640),(500,1760),(470,1905)],np.float32)
t=np.linspace(0,1,len(P));q=np.linspace(0,1,500);cx=np.interp(q,t,P[:,0]);cy=np.interp(q,t,P[:,1])
cx=cv2.GaussianBlur(cx[None].astype(np.float32),(0,0),14)[0]
g=np.zeros((h,w),np.float32);cv2.polylines(g,[np.stack([cx,cy],1).astype(np.int32)],False,1,34,cv2.LINE_AA)
g=cv2.GaussianBlur(g,(0,0),16)
grey=cv2.cvtColor(s.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
loc=cv2.GaussianBlur(grey,(0,0),7);crack=np.clip((loc-grey)/9,0,1);crack=cv2.GaussianBlur(crack,(0,0),1.1) # only the dark grain catches light
ember=np.array([70,165,255],np.float32)
knot=np.clip((a.min(2)-95)/60,0,1);knot=cv2.GaussianBlur(knot,(0,0),2);k2=lit*np.clip(.22+.6*crack+knot,0,1);o=s*(1-k2[...,None])+a*k2[...,None];o+=ember*(lit*crack*.42)[...,None]
o+=ember*(g*(crack*1.25+.12))[...,None]
f=np.exp(-((Y-front)/16)**2)*W
o+=np.array([150,215,255],np.float32)*(f*(.25+crack))[...,None]
# ring on the water
yy=(Y-1975)/ (0.16);r=np.hypot(X-480,yy);wa=Y>1925
ring=sum(k*np.exp(-((r-R+6*n)/ (5+R*.012))**2) for R,k in((640,.34),(470,.2),(330,.1)))*wa
brk=np.clip(.45+.9*np.sin(X*.11+n*4)*np.sin(X*.031+Y*.4),0,1)*np.clip((Y-1940)/60,0,1)
o+=np.array([90,170,235],np.float32)*(cv2.GaussianBlur((ring*brk).astype(np.float32),(0,0),1.2))[...,None]
cv2.imwrite(D+'light-layout.jpg',np.clip(o,0,255).astype(np.uint8),[1,88]);print(W.max(),[ (m[...,c]*(X<460)*(Y>800)*(Y<1100)).mean() for c in range(3)])
