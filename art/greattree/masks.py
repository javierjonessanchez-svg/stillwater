# One soft mask per limb plus depth, for the app: m1 = wisdom knowledge courage, m2 = perseverance self-control kindness, m3 = love depth wood. python masks.py prefix outdir width
import sys,bpy,cv2,numpy as np
pre,o,W=sys.argv[1],sys.argv[2],int(sys.argv[3])
def ex(f):i=bpy.data.images.load(f);i.colorspace_settings.name='Non-Color';return np.array(i.pixels[:],np.float32).reshape(i.size[1],i.size[0],-1)[::-1].copy()
I=ex(pre+'id.exr');z=ex(pre+'z.exr');A=I[...,3];c=I[...,:3];K=np.array([[1,0,0],[0,1,0],[0,0,1],[1,1,0],[0,1,1],[1,0,1],[1,1,1]]);r,g,b=np.clip(np.moveaxis(c,2,0),0,1);M=[(r if k[0] else 1-r)*(g if k[1] else 1-g)*(b if k[2] else 1-b)*A for k in K]
k=c.shape[1]/393;M=[np.clip(np.maximum(m,cv2.GaussianBlur(m,(0,0),1.4*k)*1.5+cv2.GaussianBlur(m,(0,0),7*k)*.55),0,1) for m in M];t=np.maximum(1,sum(M));M=[m/t for m in M]
d=np.where(A>.05,np.clip(z[...,0]*200,20,140),140);d=(1/d-1/140)/(1/20-1/140);d=cv2.GaussianBlur(cv2.dilate(d.astype(np.float32),np.ones((5,5))),(0,0),1.5*k)
h=round(c.shape[0]*W/c.shape[1]);f=lambda x:cv2.resize((np.stack(x[::-1],2)*255).astype(np.uint8),(W,h),interpolation=cv2.INTER_AREA)
for n,x in(('m1',M[:3]),('m2',M[3:6]),('m3',[M[6],d,A*0])):cv2.imwrite(f'{o}/{n}.webp',f(x),[cv2.IMWRITE_WEBP_QUALITY,80])
