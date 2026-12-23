# Puts a weapon in the avatar's hand. python tryon.py avatar.jpg weapondir out.png tilt name name ...
import sys,json,cv2,numpy as np
A,D,O,tilt=sys.argv[1:5];tilt=float(tilt);im=cv2.imread(A)[0:1152,1040:1800];ox=1040;Z=2
# take the staff out: narrow strip along its line, rebuilt from what is beside it
m=np.zeros(im.shape[:2],np.uint8);cv2.polylines(m,[np.int32([[1583-ox,45],[1552-ox,120],[1545-ox,230],[1541-ox,345],[1530-ox,520],[1510-ox,800],[1492-ox,1118]])],False,255,34);cv2.rectangle(m,(1534-ox,36),(1606-ox,175),255,-1)
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]]
box=(xx>1509-ox)&(xx<1567-ox)&(yy>311)&(yy<379);skin=box&((hsv[...,0]<16)&(hsv[...,1]>45)&(hsv[...,1]<175)&(hsv[...,2]>95));staff=box&(np.abs(xx-(1543-ox))<9)&((yy<318)|(yy>368))
hand=cv2.morphologyEx((skin&~staff).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7)));n,l,st,_=cv2.connectedComponentsWithStats(hand);hand=(l==1+np.argmax(st[1:,4])).astype(np.uint8);hand=cv2.dilate(hand,np.ones((3,3)))
clean=cv2.inpaint(im,m,5,cv2.INPAINT_TELEA)
flat=np.median(im[20:60,20:100].reshape(-1,3),0)
sh=np.roll(im,-38,1);low=(m>0)&(yy>366);clean[low]=sh[low];e=cv2.dilate(m,np.ones((3,3)))-cv2.erode(m,np.ones((3,3)));soft=cv2.GaussianBlur(clean,(0,0),1.2);k=(e>0)&(yy>366);clean[k]=soft[k]
P=(440,0,0,150);pad=lambda a:cv2.copyMakeBorder(a,P[0],P[1],P[2],P[3],cv2.BORDER_REPLICATE)
clean=np.where(hand[...,None]>0,im,clean);clean,im,hand=pad(clean),pad(im),cv2.copyMakeBorder(hand,*P,cv2.BORDER_CONSTANT);clean[:P[0]+4]=cv2.GaussianBlur(clean[:P[0]+4],(0,0),25);up=lambda a:cv2.resize(a,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC)
base=up(clean).astype(np.float32)/255;h=np.clip(cv2.GaussianBlur(up(hand*255).astype(np.float32)/255,(0,0),.8)*1.4-.2,0,1)[...,None];orig=up(im).astype(np.float32)/255;H,W=base.shape[:2];gx,gy=(1540-ox)*Z,(345+P[0])*Z;out=[]
for n in sys.argv[5:]:
    J=json.load(open(f'{D}/{n}.json'));k=1052*Z/J['avatar_height'];M=cv2.getRotationMatrix2D(tuple(J['grip']),-tilt,k);M[:,2]+=[gx-J['grip'][0],gy-J['grip'][1]]
    def lay(f):
        q=cv2.imread(f'{D}/{n}-{f}.png',-1).astype(np.float32)/255
        if q.shape[2]==4:q[...,:3]*=q[...,3:]
        return cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_AREA)
    b,f,g=lay('back'),lay('front'),lay('glow');x=base*(1-b[...,3:])+b[...,:3];x=1-(1-x)*(1-g*.8);x=x*(1-f[...,3:])+f[...,:3];x=x*(1-h)+orig*h;x=1-(1-x)*(1-cv2.GaussianBlur(g,(0,0),20)*.30);out.append(x)
cv2.imwrite(O,(np.hstack(out)*255).clip(0,255).astype(np.uint8))
