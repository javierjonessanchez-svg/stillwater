# Black and white impact drawings. The picture itself is torn into brush strokes flying from the point of contact.
# python impact.py volcanic            -> out/volcanic/*.webp      python impact.py volcanic sheet.png -> also one sheet to look at
import sys,os,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));W,H=1180,2100;OW,OH=786,1400
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def pic(ch,name):
    a=np.asarray(Image.open(f'{HERE}/../chest3d/out/{ch}/{name}.webp').convert('RGBA')).astype(np.float32)/255;return a
def place(a,p,x,y,w,rot=0,shear=0):
    # tone (0 black .. 1 white) and coverage of a picture, w wide, its point p on x,y (fractions of the frame)
    h,w0=a.shape[:2];k=w*W/w0;c,s=np.cos(rot),np.sin(rot);M=np.array([[k*c,-k*s+shear*k,0],[k*s,k*c,0]],np.float32);q=M[:,:2]@np.array([p[0]*w0,p[1]*h]);M[:,2]=np.array([x*W,y*H])-q
    t=a[...,:3]@np.array([.45,.45,.10],np.float32);A=cv2.warpAffine(a[...,3],M,(W,H),flags=cv2.INTER_CUBIC);T=cv2.warpAffine(t*a[...,3],M,(W,H),flags=cv2.INTER_CUBIC)/np.maximum(A,1e-3);return T.clip(0,1),A.clip(0,1)
def grain(fx,fy,seed,across,along,oct=3):
    # noise drawn out along lines leaving the focus: fine across the stroke, long along it
    dx,dy=xx-fx*W,yy-fy*H;r=np.sqrt(dx*dx+dy*dy)+1;th=np.arctan2(dy,dx);rng=np.random.RandomState(seed);o=0;am=0
    for i in range(oct):
        nt,nr=int(across*2**i),int(8*along*1.7**i)+3;n=rng.rand(nr,nt).astype(np.float32);n=np.concatenate([n,n[:,:2]],1)
        u=(th/(2*np.pi)+.5)*nt+.55*np.sin(np.log(r)*3+i*2+seed);v=(np.log(r)/8)*(nr-3)*1.0
        o=o+cv2.remap(n,(u%nt).astype(np.float32),np.clip(v,0,nr-1).astype(np.float32),cv2.INTER_CUBIC)*.62**i;am+=.62**i
    o/=am;return ((o-o.mean())/(o.std()+1e-5)).astype(np.float32),r,th
def drag(T,fx,fy,amt,n=30):
    # paint pulled outward: darkest thing met on the way in from the edge towards the focus wins, fading with distance
    o=T.copy();w=1.0
    for i in range(1,n+1):
        k=1-amt*i/n;M=np.array([[k,0,fx*W*(1-k)],[0,k,fy*H*(1-k)]],np.float32);s=cv2.warpAffine(T,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE);o=np.minimum(o,s+(1-s)*(i/n)**.6)
    return o
def lobes(th,L):
    # heavy masses: (angle in degrees, half width in degrees, strength)
    o=np.zeros_like(th)
    for a,w,k in L:d=np.abs((th-np.radians(a)+np.pi)%(2*np.pi)-np.pi);o=np.maximum(o,k*(1-ss(np.radians(w)*.35,np.radians(w),d)))
    return o
def ink(tone,cover,f,seed,masses,invert=False,tear=.5,pull=.10,clear=.10,across=150,edge=.02,quiet=0):
    g1,r,th=grain(*f,seed,across,1.6);g2,_,_=grain(*f,seed+9,across*.33,.9,2);R=r/H
    lb=lobes(th+.07*g2+.03*g1,masses);bg=1-1.3*lb*ss(clear*.75,clear*.75+.12,R+.035*g1)          # heavy black sides, growing outward
    lines=ss(1.62-.75*ss(clear,.85,R),2.0-.75*ss(clear,.85,R),g1+.5*g2)*ss(clear*.85,clear+.10,R)*(1-quiet);bg=np.minimum(bg,1-.95*lines)
    if invert:bg=1-bg
    T=tone*cover+bg*(1-cover);P=drag(T,*f,pull) if not invert else 1-drag(1-T,*f,pull)
    a=tear*(.10+1.0*ss(.05,.62,R));v=P+a*.34*(.7*g1+.5*g2)
    v=cv2.GaussianBlur(v,(0,0),2.2);return ss(.5-edge,.5+edge,clean(v))
def clean(v,area=700):
    # no crumbs: any speck too small to be a stroke joins what surrounds it
    for sg in(1,-1):
        m=((v-.5)*sg>0).astype(np.uint8);n,L,st,_=cv2.connectedComponentsWithStats(m,connectivity=8);sm=st[:,4]<area;sm[0]=False;k=cv2.dilate(sm[L].astype(np.uint8),np.ones((5,5),np.uint8))*((v-.5)*sg>-.2);v=np.where(k>0,.5-sg*.3,v)
    return v.astype(np.float32)
def line(tone,cover,w):
    # a sure outline so the subject never gets lost: black outside on white, white on black
    m=(cover>.5).astype(np.uint8);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*w+1,2*w+1));return (cv2.dilate(m,k)-m).astype(np.float32)
def flame(base,half,tall,n,seed,lean=0,spindle=False):
    # one ink flame: black body, white heart
    rng=np.random.RandomState(seed);T=np.ones((H,W),np.float32);C=np.zeros((H,W),np.float32)
    for tone,k,ws in((0,1.0,2.5),(1,.80,1.55),(0,.44,.55)):
        for j in range(n):
            u=j/(n-1)*2-1;L=tall*k*(1-.55*u*u)*(.62+.5*rng.rand());q=np.linspace(0,1,40);cx=(base[0]+u*half)*W+(u*half*1.1*q**2+lean*q**1.6+np.sin(q*5+j*1.7+seed)*.045*q*(1+q)+0)*W;cy=base[1]*H-q*L*H
            wd=half*W/n*ws*(1+.35*np.sin(np.pi*np.minimum(1,q*2.2)))*(1-q)**.85*(np.clip(q*5,0,1)**.8 if spindle else 1);P=np.concatenate([np.stack([cx-wd,cy],1),np.stack([cx+wd,cy],1)[::-1]]).astype(np.int32)
            m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[P],1,cv2.LINE_AA);T[m>0]=tone;C[m>0]=1
    return T,C
def over(a,b):(t,c),(T,C)=a,b;return T*C+t*(1-C),np.maximum(c,C)
def rocks(L,seed):
    rng=np.random.RandomState(seed);T=np.ones((H,W),np.float32);C=np.zeros((H,W),np.float32)
    for x,y,z in L:
        a=np.sort(rng.rand(8))*6.283;P=np.stack([x*W+np.cos(a)*z*W*(.7+.5*rng.rand(8)),y*H+np.sin(a)*z*W*(.5+.4*rng.rand(8))],1);c=np.array([x*W,y*H]);m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[P.astype(np.int32)],1);T[m>0]=0;C[m>0]=1
        m[:]=0;cv2.fillPoly(m,[np.stack([P[4],P[5],P[6],c+(P[5]-c)*.35]).astype(np.int32)],1);T[m>0]=1
    return T,C
def wall(a,rim,*pl):
    # only the front wall of an open chest, to stand before the flame
    b=a.copy();h,w=b.shape[:2];m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array([[-.1*w,1.1*h]]+[[u*w,v*h] for u,v in rim]+[[1.1*w,1.1*h]]).astype(np.int32)],1);b[...,3]*=m;return place(b,*pl)
def scenes(ch):
    low,lowo,shut=pic(ch,'low0-ink'),pic(ch,'low62-ink'),pic(ch,'open0-ink');o20=pic(ch,'open20-ink');LR=[[-.1,.45],[.17,.45],[.535,.468],[.545,.435],[.66,.435],[.67,.475],[1.1,.485]];S={}
    for b in(0,1): # two drawings of each, so the ink boils
        # 1 contact. black on white, chest huge from the ground, force bursting out of the lid seam to the right
        f=(.63,.47);t,c=place(low,[.5,.5],.47,.55,1.72,-.13);S[f'1{"ab"[b]}']=lambda b=b,t=t,c=c,f=f:ink(np.minimum(t,1-line(t,c,7)),np.maximum(c,line(t,c,7)),f,11+b,[(-32,17,1),(-60,7,1),(-84,4,1),(-122,9,1),(-150,5,1),(22,9,1),(48,6,1),(74,8,1),(118,12,1),(156,6,1)],tear=.60,pull=.06,clear=.20)
        # 2 reversed, inside the lock: white on black
        f=(.50,.45);t2,c2=place(shut,[.612,.609],.50,.45,3.6,.16);S[f'2{"ab"[b]}']=lambda b=b,t=t2,c=c2,f=f:ink(t*.86,c,f,31+b,[(18,9,1),(-24,5,1),(205,7,1),(172,4,1),(-95,5,1),(80,6,1)],invert=True,tear=.40,pull=.05,clear=.22,across=150)
        # 3 the lid goes: reversed, low and tight, hinge in frame, everything flung up and left
        f=(.52,.66);t3,c3=place(lowo,[.5,.5],.52,.60,1.95,.12);l3=line(t3,c3,7);r3=rocks([(.13,.30,.085),(.90,.22,.06),(.80,.86,.10),(.20,.80,.05)],5+b);S[f'3{"ab"[b]}']=lambda b=b,t=t3,c=c3,f=f,l=l3,r=r3:ink(*over((np.maximum(t*c,l),np.maximum(c,l)),(1-r[0],r[1])),f,51+b,[(-74,15,1),(-46,6,1),(-112,7,1),(-140,4,1),(18,5,1),(60,5,1),(118,6,1),(165,5,1)],invert=True,tear=.42,pull=.03,clear=.20)
        # 4 eruption: black flame on white fills the page
        f=(.50,.80);o=([.5,.735],.5,.90,1.16,.03);t4,c4=place(lowo,*o);t4=np.minimum(t4,1-line(t4,c4,6));c4=np.maximum(c4,line(t4,c4,6));F=flame((.51,.76),.29,.78,8,3+b);w4=wall(lowo,LR,*o);r4=rocks([(.12,.42,.07),(.88,.36,.05),(.93,.66,.09),(.07,.70,.045),(.72,.13,.035)],8+b)
        S[f'4{"ab"[b]}']=lambda b=b,X=over(over(over((t4,c4),F),w4),r4),f=f:ink(*X,f,71+b,[(-158,8,1),(-138,6,1),(-24,8,1),(-46,5,1),(30,7,1),(150,9,1),(90,10,1),(62,4,1),(118,4,1)],tear=.50,pull=.05,clear=.36)
        # 5 the ink that hangs over the colour picture: only the flame and flung strokes, white elsewhere, tapered roots
        f=(.52,.50);F5=flame((.52,.49),.36,.60,8,3+b,spindle=True);up=np.clip((.50-yy/H)/.07,0,1)
        S[f'5{"ab"[b]}']=lambda b=b,F=F5,f=f,up=up:1-(1-ink(*F,f,91+b,[(-160,7,1),(-140,5,1),(-22,7,1),(-44,5,1)],tear=.50,pull=.04,clear=.24))*(up>.02)
    return S
if __name__=='__main__':
    ch=sys.argv[1];S=scenes(ch);o=f'{HERE}/out/{ch}';os.makedirs(o,exist_ok=True);cv2.setNumThreads(1)
    def run(k):
        v=cv2.resize(S[k]().astype(np.float32),(OW,OH),interpolation=cv2.INTER_AREA);im=Image.fromarray((v.clip(0,1)*255).astype('uint8'));im.convert('RGB').save(f'{o}/{k}.webp',quality=70,method=5);return k,im
    with TP(3) as e:R=dict(e.map(run,sorted(S)))
    print({k:os.path.getsize(f'{o}/{k}.webp')//1024 for k in R},'KB; white share',{k:round(float(np.asarray(v).mean()/255),2) for k,v in R.items()})
    if len(sys.argv)>2:
        K=[k for k in sorted(R) if k[1]=='a'];s=Image.new('RGB',(len(K)*490,860),'#777')
        for i,k in enumerate(K):s.paste(R[k].resize((483,860)),(i*490,0))
        s.save(sys.argv[2])
