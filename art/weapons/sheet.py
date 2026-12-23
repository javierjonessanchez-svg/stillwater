# Picture of all the weapons with names. python sheet.py weapondir tryon1.png tryon2.png outdir
import sys,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
D,A,B,O=sys.argv[1:5];F='/usr/share/fonts/opentype/inter/Inter-SemiBold.otf';F2='/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf'
L=[('moonwater','Moonwater','Katana'),('refiner',"Refiner's Fire",'Greatsword'),('storm','Stormcaller','Long nodachi'),('snow','Treasury of Snow','Ice sword'),('star','Star in the East','Christmas blade'),('lamp','Lamp to My Feet','Lantern glaive'),('sickle','Bronze Sickle','Bible times'),('cubit',"Ehud's Blade",'Bible times')]
bg=dict(moonwater='06222c',refiner='2a100b',storm='0f1130',snow='0c1f42',star='2b1526',lamp='25130f',sickle='241a10',cubit='1c1b1d')
def card(n,w=1000,h=1500):
    c=np.array([int(bg[n][i:i+2],16) for i in(4,2,0)],np.float32)/255;y,x=np.mgrid[0:h,0:w].astype(np.float32);im=c*(.7+1.25*np.exp(-(((x-w/2)/(w*.5))**2+((y-h*.45)/(h*.42))**2)))[...,None]
    q=[cv2.imread(f'{D}/{n}-{k}.png',-1).astype(np.float32)/255 for k in('back','front','glow')]
    for a in q[:2]:a[...,:3]*=a[...,3:]
    ys,xs=np.where(np.maximum(q[0][...,3],q[1][...,3])>.1);ct=((xs.min()+xs.max())/2,(ys.min()+ys.max())/2);ang=26;p=np.stack([xs-ct[0],ys-ct[1]],1)[::50]@np.array([[np.cos(np.deg2rad(ang)),np.sin(np.deg2rad(ang))],[-np.sin(np.deg2rad(ang)),np.cos(np.deg2rad(ang))]]);k=min((w-150)/np.ptp(p[:,0]),(h-400)/np.ptp(p[:,1]));md=(p.max(0)+p.min(0))/2*k
    M=cv2.getRotationMatrix2D(ct,-ang,k);M[:,2]+=[w/2-ct[0]-md[0],(h-190)/2+15-ct[1]-md[1]];b,f,g=[cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC) for a in q]
    im=im*(1-b[...,3:])+b[...,:3];im=1-(1-im)*(1-g*.8);im=im*(1-f[...,3:])+f[...,:3];im=1-(1-im)*(1-cv2.GaussianBlur(g,(0,0),18)*.3);return(im.clip(0,1)*255).astype(np.uint8)
def write(im,items):
    p=Image.fromarray(im[...,::-1]);d=ImageDraw.Draw(p)
    for x,y,t,f,s,c in items:d.text((x,y),t,font=ImageFont.truetype(f,s),fill=c,anchor='mm')
    return np.array(p)[...,::-1]
for i in(0,1):
    P=L[i*4:i*4+4];c=[write(card(n),[(500,1355,a,F,64,'#ffffff'),(500,1428,b,F2,42,'#c4cede')]) for n,a,b in P];cv2.imwrite(f'{O}/weapons-{i+1}.jpg',np.vstack([np.hstack(c[:2]),np.hstack(c[2:])]),[1,92])
for i,f in enumerate((A,B)):
    a=cv2.imread(f);w=a.shape[1]//4;c=[a[:,j*w:(j+1)*w] for j in range(4)];o=np.vstack([np.hstack(c[:2]),np.hstack(c[2:])]);cv2.imwrite(f'{O}/held-{i+1}.jpg',cv2.resize(o,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA),[1,92])
