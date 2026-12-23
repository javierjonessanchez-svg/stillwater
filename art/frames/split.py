# The big hit, in ink: (1) thin white outline on black with light tearing the seam open, (2,3,4) the solid black chest blown in two on white.
# python split.py swordlayers drawdir frame out1 out2 out3 out4
import sys,subprocess,os,cv2,numpy as np
SW,D,fr=sys.argv[1:4];OUT=sys.argv[4:8];t0=int(fr);here=os.path.dirname(os.path.abspath(__file__));sys.argv=['x',SW,D,''];exec(open(here+'/lake.py').read().rsplit('for t in FR:',1)[0])
T_='%s/_thin.jpg'%D;subprocess.run([sys.executable,here+'/ink.py',f'{D}/{t0:03d}.jpg',f'{D}/m{t0:03d}.png',T_,'thin'],check=True);c=Cam(t0);dy=jolt(t0)[0]-.06;lock=c.p([0,.95+dy,-.66])[0];L=c.p([-1.05,.95+dy,-.66])[0];R=c.p([1.05,.95+dy,-.66])[0];g=np.random.default_rng(5)
def rip(im,a,b,w,col,seed,n=26):# jagged tear of light, thick in the middle
    r=np.random.default_rng(seed);q=np.linspace(0,1,n);d=b-a;N=np.array([-d[1],d[0]])/np.hypot(*d);P=a+np.outer(q,d)+np.outer(r.uniform(-1,1,n)*w*.55,N);h=w*np.sin(np.pi*q)**.6*r.uniform(.35,1.25,n);cv2.fillPoly(im,[np.int32(np.r_[P+N*h[:,None],(P-N*h[:,None]*r.uniform(.5,1,(n,1)))[::-1]]*8)],col,16,3)
def shards(im,o,n,col,seed,r0,r1,ang=None,sp=np.pi,wide=1.):# torn strokes and chips flying from a point
    r=np.random.default_rng(seed)
    for k in range(n):
        th=r.uniform(-np.pi,np.pi) if ang is None else ang+r.normal()*sp;d=np.array([np.cos(th),np.sin(th)]);N=np.array([-d[1],d[0]]);a=r.uniform(r0,r1)*r.uniform(.5,1);l=r.uniform(60,560)*r.uniform(.3,1);w=r.uniform(3,22)*wide;cv2.fillPoly(im,[np.int32(np.array([o+d*a,o+d*(a+l*.6)+N*w,o+d*(a+l),o+d*(a+l*.5)-N*w*.6])*8)],col,16,3)
def chips(im,o,n,col,seed,r0,r1,size=1.):
    r=np.random.default_rng(seed)
    for k in range(n):th=r.uniform(-np.pi,0) if r.random()<.75 else r.uniform(0,np.pi);p=o+np.array([np.cos(th),np.sin(th)])*r.uniform(r0,r1);m=r.integers(4,7);a=np.sort(r.uniform(0,2*np.pi,m));s=r.choice([10,20,38,66],p=[.45,.3,.17,.08])*size;cv2.fillPoly(im,[np.int32((p+np.stack([np.cos(a),np.sin(a)*r.uniform(.4,1)],1)*s)*8)],col,16,3)
a=255-cv2.imread(T_,0);carve=cv2.GaussianBlur(a,(0,0),2.2);os.remove(T_);rip(a,L+[-330,40],R+[330,-60],105,255,3);rip(a,L+[120,0],R+[-200,-10],150,255,4);shards(a,lock,60,255,6,250,1150,None,1,1.1);shards(a,L,16,255,8,60,500,np.pi*.98,.22);shards(a,R,16,255,9,60,500,-.05,.22);cv2.imwrite(OUT[0],a,[1,96])
def mask(part,op):m=np.zeros((H,W),np.float32);chest(np.zeros((H,W,3),np.float32),m,c,op,0,1,dy,part);return m
lid,box=mask('back',0.),mask('front',0.)
def torn(m,M,seed,amt):# move a piece and chew its edge
    n=noise(*[v.astype(np.float32)/70 for v in np.meshgrid(np.arange(W),np.arange(H))],4,seed)-.5;n2=noise(*[v.astype(np.float32)/70+20 for v in np.meshgrid(np.arange(W),np.arange(H))],4,seed)-.5;q=cv2.warpAffine(m,M,(W,H));Y,X=np.mgrid[0:H,0:W].astype(np.float32);return cv2.remap(q,X+n*amt,Y+n2*amt,1)>.5
for i,(up,rot,sc,am) in enumerate(((300,10,.70,40),(560,19,.72,60),(800,29,.74,80))):
    im=np.full((H,W),252,np.uint8);ctr=tuple((lock+[0,-250]).tolist());M=cv2.getRotationMatrix2D(ctr,-rot,sc);M[:,2]+=[1080-lock[0]+up*.42,-up+150];B=cv2.getRotationMatrix2D(tuple(lock.tolist()),3+2*i,.70);B[:,2]+=[1080-lock[0]-14*i,170+40*i];BL=torn(lid,M,61+i,am)|torn(box,B,71+i,am*.4);im[BL]=6;cl=cv2.warpAffine(np.where(lid>.5,carve,0).astype(np.uint8),M,(W,H));cb=cv2.warpAffine(np.where(box>.5,carve,0).astype(np.uint8),B,(W,H));tear=noise(*[v.astype(np.float32)/210 for v in np.meshgrid(np.arange(W),np.arange(H))],3,30+i)>(.44+.05*i);im[BL&(np.maximum(cl,cb)>150)&tear]=252
    o=np.array([1040,lock[1]+110-up*.36]);shards(im,o,70+26*i,6,80+i,260,700+420*i,None,1,1.5);shards(im,o,26,6,90+i,200,900+300*i,-2.55,.22,1.7);chips(im,o,70+30*i,6,100+i,250,700+480*i,1.15)
    rip(im,o+[-1300-150*i,-560-80*i],o+[760,260],58+24*i,252,110+i);shards(im,o,46,252,120+i,40,560,None,1,1.8);rip(im,o+[-500,330],o+[1050,-260-60*i],40+20*i,252,130+i)
    cv2.imwrite(OUT[i+1],im,[1,96])
    # the sword alone, for its own pair of hits
im=np.full((H,W,3),.10,np.float32);m=np.zeros((H,W),np.float32);k=Cam(92);sword(im,m,np.zeros((H//8,W//8),np.float32),k,k.C+k.f*3.7+k.R*-.02+k.U*.05,k.U*.86+k.R*.50,0);cv2.imwrite(f'{D}/290.jpg',(im*255).astype(np.uint8));cv2.imwrite(f'{D}/m290.png',(cv2.resize(m,(1080,1908))*255).astype(np.uint8))
