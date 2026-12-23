# The painter's pass: sky, haze, shafts of light, thin ink, brush, colour. python finish.py prefix awake|asleep out.png
import sys,bpy,cv2,numpy as np
pre,mode,out=sys.argv[1:4];AW=mode=='awake'
def ex(f):
    i=bpy.data.images.load(f);i.colorspace_settings.name='Non-Color';return np.array(i.pixels[:],np.float32).reshape(i.size[1],i.size[0],-1)[::-1].copy()
I=ex(pre+mode+'.exr');z=ex(pre+'z.exr')[...,0]*200;h,w=z.shape;k=w/393;A=I[...,3:4];C=I[...,:3];Y,Xx=np.mgrid[0:h,0:w].astype(np.float32);Y/=k;Xx/=k;rg=np.random.default_rng(5)
def fbm(sx,sy,o=6,seed=0):
    r=np.random.default_rng(seed);t=0
    for i in range(o):
        a,b=max(2,int(h/k/sy*2**i))+3,max(2,int(w/k/sx*2**i))+3;t=t+cv2.resize(r.normal(size=(a,b)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*.55**i
    return (t-t.min())/(t.max()-t.min())
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s*k)
# sky: charcoal cloud with one opening of gold
cx,cy=188,96;d=np.hypot((Xx-cx)/1.05,(Y-cy)/1.25);n=fbm(190,75,7,3);n2=fbm(70,34,6,8);cl=np.clip((n*.65+n2*.35-.30)*2.2,0,1);g=np.exp(-(d/112)**1.8)*(1.05-.62*cl)+np.exp(-(d/46)**2)*1.1
col=np.array([1.,.66,.30] if AW else [.52,.55,.60],np.float32);edge=np.clip(fbm(120,46,7,21)*2.4-.85,0,1);sky=np.array([.020,.0195,.021])*(.35+2.1*cl[...,None])+col*(g*(.35+.95*edge)*(1.25 if AW else .20))[...,None];hz=np.exp(-((Y-655)/95)**2);sky+=np.array([.060,.043,.030] if AW else [.050,.052,.056])*hz[...,None]
# far mountains, tiny beside it
for y0,amp,seed,c in((652,26,31,(.052,.043,.037)),(660,15,32,(.034,.029,.027))):
    r=np.random.default_rng(seed);x=np.arange(w)/k;l=y0-amp*sum(np.abs(np.interp(x*2**i/40,np.arange(80),r.normal(size=80)))*.40**i for i in range(5))
    a=np.clip((Y-l[None])*k,0,1);sky=sky*(1-a[...,None])+np.array(c)*(1. if AW else .7)*a[...,None]
C=I[...,:3]*A+sky*(1-A);wat=(z>0)&(Y>665)&(A[...,0]>.5);far=np.clip((z-70)/260,0,1)
# haze: nothing near, thicker with distance and height, so the crown melts away
dep=np.where(A[...,0]>.05,np.clip(z,0,200),200);up=np.clip((400-Y)/400,0,1);f=(1-np.exp(-np.clip(dep-44,0,200)/(52 if AW else 44)))*.40+up**1.5*.42*np.clip((dep-40)/20,0,1);f=np.where(dep>=199,0,f)*(.65+.7*n);hc=np.array([.085,.057,.033] if AW else [.062,.064,.070])+col*(g*(.55 if AW else .10))[...,None];f=np.clip(f,0,.93)[...,None];C=C*(1-f)+hc*f
# mist on the water
mi=np.exp(-((Y-690-10*n)/17)**2)*np.clip(n2*1.7-.35,0,1)*np.clip((dep-38)/22,0,1)*.62;C=C*(1-mi[...,None])+hc*1.5*mi[...,None]
# shafts of light, blocked by the branches
src=np.clip(g*1.3,0,1.6)*(1-A[...,0]*.93);src=cv2.resize(src.astype(np.float32),(w//4,h//4),interpolation=cv2.INTER_AREA);ry=np.zeros_like(src);M=64;q=(cx*k/4,cy*k/4-14*k)
for i in range(M):s=1+i*.030;ry+=cv2.warpAffine(src,np.float32([[s,0,q[0]*(1-s)],[0,s,q[1]*(1-s)]]),(w//4,h//4))*.965**i
ry=cv2.resize(cv2.GaussianBlur(ry/M,(0,0),1.6*k/4*2),(w,h),interpolation=cv2.INTER_CUBIC);C+=col*(ry*np.clip((760-Y)/400,0,1)*(.62 if AW else .10))[...,None]
# thin ink where near things pass in front of far ones
ld=np.log(np.clip(dep,20,200)).astype(np.float32);e=np.clip((cv2.dilate(ld,np.ones((3,3)))-ld-.035)*9,0,1);e=cv2.GaussianBlur(e,(0,0),.5)*np.clip(1-f[...,0]*1.6,0,1)*(Y<800)*np.clip((95-dep)/20,0,1);C*=1-.62*e[...,None]
C=C+bl(np.clip(C-.75,0,6),3)*.35+bl(np.clip(C-.75,0,4),14)*.40
C=1-np.exp(-np.clip(C,0,None)*(2.25 if AW else 3.4));C=np.clip(C,0,1)**(1/2.2)
# brush: flattens photo noise into strokes, keeps edges
def kuw(a,r):
    a=a.astype(np.float32);G=lambda x:cv2.GaussianBlur(x,(0,0),r*.42);m=G(a);v=(G(a*a)-m*m).sum(2);hard=0;b=None;q=r*.62
    for t in range(8):
        dx,dy=q*np.cos(t*np.pi/4+.2),q*np.sin(t*np.pi/4+.2)
        T=np.float32([[1,0,-dx],[0,1,-dy]]);mm=cv2.warpAffine(m,T,(w,h),borderMode=cv2.BORDER_REFLECT);vv=cv2.warpAffine(v,T,(w,h),borderMode=cv2.BORDER_REFLECT)
        u=(1/(vv*400+.02)**4)[...,None];b=(0 if b is None else b)+mm*u;hard=hard+u
    return b/hard
p=kuw(C,max(2,int(round(1.5*k))));lf=np.clip((655-Y)/20,0,1)*np.clip((np.abs(C.max(2)-C.min(2))-.10)*6,0,1);lf=bl(lf.astype(np.float32),1.5)[...,None];p=p*(1-lf)+kuw(p,max(2,int(round(1.6*k))))*lf;C=C*(.34-.2*lf)+p*(.66+.2*lf);C=C+(C-bl(C,.8))*.55
C=np.clip(C,0,1);C=C+(C*C*(3-2*C)-C)*.55;L=C@np.array([.3,.59,.11]);t=np.array([1.02,1.0,.965] if AW else [.985,1.,1.03]);C=np.clip(C*t,0,1);C=C*(.90+.10*C)if 0 else C
# birds, far off: specks that make it huge
im=(np.clip(C,0,1)*255).astype(np.uint8)
if AW:
    ov=im.copy()
    for bx,by,s in((92,214,3.2),(101,220,2.6),(84,226,2.3),(112,209,2.1),(306,186,2.6),(316,191,2.),(298,196,1.8),(238,150,1.5),(246,146,1.4),(58,400,2.6),(66,406,2.)):
        a=rg.uniform(-.2,.5);pt=lambda x,y:(int((bx+x*s)*k*8),int((by+y*s)*k*8));cv2.polylines(ov,[np.array([pt(-1.6,-.3-a),pt(-.7,-.75),pt(0,0),pt(.7,-.75),pt(1.6,-.2+a)])],False,(24,19,15),max(1,int(k*.55)),cv2.LINE_AA,3)
    im=ov
vg=1-.38*np.clip(np.hypot((Xx-196)/300,(Y-410)/560)-.45,0,1)**1.3;im=np.clip(im*vg[...,None]+rg.normal(0,1.3,(h,w,1)),0,255).astype(np.uint8);cv2.imwrite(out,im[...,::-1]);print(out,im.mean().round(1))
