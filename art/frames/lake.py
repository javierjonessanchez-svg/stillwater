# "Still waters" opening, all our own: every frame drawn as flat shapes, no video model. python lake.py swordlayers outdir "i i i"
import sys,cv2,numpy as np
cv2.setNumThreads(1);SW,OD=sys.argv[1:3];FR=[int(v) for v in sys.argv[3].split()];W,H=2160,3816;F=1.5*W
hx=lambda s:tuple(int(s[j:j+2],16) for j in(4,2,0));fc=lambda s:np.array(hx(s),np.float32)/255;sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));lerp=lambda a,b,t:a+(b-a)*t
_T={}
def noise(x,y,n=3,seed=0):
    x,y=np.asarray(x,np.float32),np.asarray(y,np.float32);sh=np.broadcast(x,y).shape;x,y=[np.broadcast_to(v,sh).reshape(sh if len(sh)==2 else(1,-1)) for v in(x,y)]
    if seed not in _T:_T[seed]=np.random.default_rng(seed).random((64,64)).astype(np.float32)
    o=0;a=1;t=0
    for k in range(n):o=o+a*cv2.remap(_T[seed],((x*2**k)%64).astype(np.float32),((y*2**k)%64).astype(np.float32),1,borderMode=3);t+=a;a*=.5
    return(o/t).reshape(sh)
# ---------- timing: name -> frames
HIT,J1,J2,OPEN,BURST,LAND,END=10,-999,-999,50,68,84,134 # the drop, (jolts, not used by this chest), it opens, the sword turns, it lands
MIR=(27,46) # the reflection opens before the chest does
KEY=[# frame, turn round, height angle, distance, look at x y z, roll
 [0,-34,9,3.9,0,.35,-1.3,-3],[13,-29,8,3.7,0,.40,-1.1,-2],[29,-10,3,4.3,0,.12,0,0],[49,4,3,3.95,0,.04,0,0],[50,-12,1,4.2,0,1.0,0,-4],[57,2,-7,5.2,0,1.75,0,-4],[67,24,-12,5.6,0,2.6,0,3],[70,32,-10,5.0,0,2.65,0,6],[82,-30,-4,5.1,0,2.40,0,-8],[84,-20,-5,5.4,0,2.0,0,-3],[94,-15,-7,6.0,0,2.05,0,-1],[134,6,-9,5.6,0,2.12,0,2]]
JY=[.05,.13,.19,.22,.21,.15,.05,-.05,-.07,-.03,.01,0];JO=[3,9,14,15,12,6,0];at_=lambda L,k:L[k] if 0<=k<len(L) else 0
def jolt(t):# the chest jumps, tips, and slams back down
    a,b=t-J1,t-J2;return at_(JY,a)+1.15*at_(JY,b),np.deg2rad(at_(JO,a)+1.2*at_(JO,b)),np.deg2rad(22*at_(JY,a)-27*at_(JY,b))
def camkey(t):
    i=max(k for k,q in enumerate(KEY) if q[0]<=t);a=KEY[i];b=KEY[min(i+1,len(KEY)-1)];u=0 if a is b else(t-a[0])/(b[0]-a[0]);u=u*u*(3-2*u) if a[0] not in(50,84) else 1-(1-u)**3;return np.array(a[1:],float)*(1-u)+np.array(b[1:],float)*u
class Cam:
    def __init__(c,t):
        az,el,r,x,y,z,ro=camkey(t);sh=sum(k*max(0,1-(t-q)/n) for q,k,n in((J1,.03,3),(J1+7,.05,5),(J2,.04,3),(J2+7,.06,5),(OPEN,.09,10),(LAND,.07,9)) if t>=q)+(.008 if 40<t<OPEN else 0);q=np.array([[1,.6],[-.7,-1],[.4,.9],[-1,.1],[.8,-.7]])[int(t)%5]*sh;az,el,ro=np.deg2rad([az,el,ro]);T=np.array([x+q[0],y+q[1],z]);d=np.array([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)]);c.C=T+d*r;c.C[1]=max(c.C[1],.30);f=T-c.C;f/=np.linalg.norm(f);R=np.cross([0,1,0],f);R/=np.linalg.norm(R);U=np.cross(f,R);c.R=np.cos(ro)*R+np.sin(ro)*U;c.U=-np.sin(ro)*R+np.cos(ro)*U;c.f=f
    def p(c,P):q=np.asarray(P,float)-c.C;z=np.maximum(q@c.f,.05);return np.stack([W/2+F*(q@c.R)/z,H/2-F*(q@c.U)/z],-1),z
# ---------- the lake at night, ripples bend the reflection
def lake(c,t,rings,glow):
    w,h=W//2,H//2;Y,X=np.mgrid[0:h,0:w].astype(np.float32);u=(X-w/2)/(F/2);v=-(Y-h/2)/(F/2);D=u[...,None]*c.R.astype(np.float32)+v[...,None]*c.U.astype(np.float32)+c.f.astype(np.float32);D/=np.linalg.norm(D,axis=2)[...,None];e=np.arcsin(D[...,1]);a=np.arctan2(D[...,0],D[...,2]);wat=e<-.002
    d=np.where(wat,-c.C[1]/np.minimum(D[...,1],-.002),60);x=c.C[0]+D[...,0]*d;z=c.C[2]+D[...,2]*d;near=np.clip(6/np.maximum(d,.1),0,1)
    sx=np.zeros_like(x);sz=np.zeros_like(x);cr=np.zeros_like(x)
    for x0,z0,age,amp in rings:
        q=np.hypot(x-x0,z-z0)+1e-3;R=age*.155;g=np.exp(-((q-R*.86)/(.10+R*.20))**2)*amp/(1+.35*R)*np.clip(1.25-age/40,0,1);ph=(q-R)*(15/(1+.12*R));cr=np.maximum(cr,np.cos(ph)*g);s=-np.sin(ph)*g;sx+=s*(x-x0)/q;sz+=s*(z-z0)/q
    n=noise(x*.9+t*.012,z*3.1-t*.02,3,3)-.5;n2=noise(x*2.2-t*.02,z*7,2,5)-.5;E=np.where(wat,np.abs(e)+n*.17*near+.02*n+sz*.42*near,e);A=np.where(wat,a+n2*.05*near+sx*.25*near,a);E=np.where(wat,np.abs(E),E)
    cl=noise(A*2.3+5+t*.0012,E*7.5+3,4,7);k=E*1.15+(cl-.5)*.55;P=[fc(q) for q in('2f8d92','1c6a7c','124b66','0c3350','081f3c','050f26')];o=np.array(P)[np.digitize(k,[.10,.24,.42,.62,.86])]
    ed=noise(A*3+9,E*9+1,4,11);lit=cl>.585+.28*sm(.18,.62,np.hypot(A-.30,E-.60));o[lit]=o[lit]*.55+fc('6fb9bd')*.45
    md=np.array([np.sin(.27)*np.cos(.60),np.sin(.60),np.cos(.27)*np.cos(.60)]);mz=md@c.f;m=np.where(wat|(mz<.1),np.hypot(A-.27,E-.60),np.hypot(u-md@c.R/max(mz,.1),v-md@c.U/max(mz,.1))*.80);o=o+(np.exp(-(m/.20)**2)*.40)[...,None]*fc('9fe0dc');o=np.where((m<.092)[...,None],np.where((noise(A*22,E*22,2,2)>.60)[...,None],fc('cfe9e2'),fc('f4fffa')),o)
    for hgt,frq,col,sd in((.15,2.2,'0d3a4c',21),(.075,5,'072434',22)):b=E<hgt*(.35+1.1*noise(A*frq+7,A*0+sd,4,sd))*(1 if hgt<.1 else 1.1);o[b]=fc(col)
    r=np.random.default_rng(12);warm=np.zeros_like(E)
    for _ in range(26):
        la,ls,le=r.uniform(-1.2,1.2),r.uniform(.006,.017),r.uniform(.012,.05);q=np.hypot(A-la,(E-le)/(1+wat*1.6));warm=np.maximum(warm,(1-sm(ls*.80,ls*1.15,q))*r.uniform(.45,1));o=o+(np.exp(-(q/(ls*3.2))**2)*.28)[...,None]*fc('ff9a3a')
    o=o*(1-warm[...,None])+warm[...,None]*fc('ffc469')
    deep=np.where(wat,np.clip(.20+.55*np.clip(-e*2.2,0,1),0,.72),0)[...,None];o=o*(1-deep)+deep*np.where((n>.03)[...,None],fc('0a3a4a'),fc('062a3a'))
    dash=wat&(noise(x*.8+3,z*5.5-t*.01,3,9)>.68)&(near>.25);o[dash]=o[dash]*.45+fc('3fa7ad')*.55
    if len(rings):hi=wat&(cr>.40);o[hi]=o[hi]*.25+fc('8ff0ea')*.75;lo=wat&(cr<.40)&(cr>.26);o[lo]=o[lo]*.5+fc('1f8f9c')*.5
    gl=glow*np.exp(-((x/1.7)**2+((z+.5)/1.6)**2))*wat*(np.where(n+n2*.6>.0,1,.45));o=o+gl[...,None]*fc('2fd3d6')*.8
    return cv2.resize(o.clip(0,1).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1),(sx,sz,wat,n)
# ---------- the chest: painted panels put on real faces
ST=['0f1620','1a2632','293a48','3f5665','6d8b98'];BZ=['2a1f14','66492a','b0873f','f3dca0'];INK='060a10'
def slabs(w,h,lit,seed,k):# broken stone with light in the cracks
    r=np.random.default_rng(seed);Y,X=np.mgrid[0:h:2,0:w:2].astype(np.float32);xx=X+60*(noise(X/160,Y/160,2,seed)-.5);yy=Y+60*(noise(X/160+9,Y/160,2,seed)-.5);nx=max(2,int(round(np.sqrt(k*w/h))));ny=max(2,int(round(k/nx)));p=[((i+r.uniform(.15,.85))*w/nx,(j+r.uniform(.15,.85))*h/ny) for i in range(nx) for j in range(ny)];d1=np.full(X.shape,1e9,np.float32);d2=d1.copy();I=np.zeros(X.shape,int)
    for i,(a,b) in enumerate(p):q=np.hypot(xx-a,yy-b);c=q<d1;d2=np.where(c,d1,np.minimum(d2,q));d1=np.where(c,q,d1);I[c]=i
    P=np.array(p,np.float32);tn=r.random(len(p))[I];e=d2-d1;dr=((xx-P[I,0])*.45+(yy-P[I,1])*.9)/np.maximum(d1,1);up=lambda a:cv2.resize(a.astype(np.float32),(w,h),interpolation=1);e,dr,tn=up(e),up(dr),cv2.resize(tn.astype(np.float32),(w,h),interpolation=0);Y,X=np.mgrid[0:h,0:w].astype(np.float32);n=noise(X/95,Y/70,3,seed+3);o=np.array([fc(c) for c in ST])[np.digitize(tn*.55+.55*(n-.2)-.12*dr,[.24,.42,.62])]
    b=(e<34+26*n);o[b&(dr<-.45)]=fc(ST[3]);o[(e<20+10*n)&(dr<-.72)]=fc(ST[4]);o[b&(dr>.55)]=fc(ST[0]);o[(np.abs(noise(X/60,Y/45,2,seed+5)-.5)<.012)&(e>40)]=fc(ST[0])
    wd=(9+26*noise(X/210,Y/210,2,seed+6)**1.5)*(1 if lit else .8);cr=noise(X/260+4,Y/260,2,seed+7)>.33;o[e<wd+9]=fc(INK);o[(e<wd)&cr]=fc('19a3b2' if lit else '0b3945')
    if lit:o[(e<wd*.72)&cr]=fc('74f2ee');o[(e<wd*.34)&cr]=fc('ffffff');g=cr&(e<wd+42)&(e>wd+9);o[g]=o[g]*.55+fc('1c93a3')*.45
    return o
def panel(w,h,bands,lit,lock=False,seed=1,both=False):
    Y,X=np.mgrid[0:h,0:w].astype(np.float32);im=(slabs(w,h,lit,seed+40,15 if h<1100 else 26).clip(0,1)*255).astype(np.uint8).copy()
    def metal(x0,y0,x1,y1,vert):
        cv2.rectangle(im,(x0-9,y0-9),(x1+9,y1+9),hx(INK),-1);cv2.rectangle(im,(x0,y0),(x1,y1),hx(BZ[1]),-1);T=(x1-x0) if vert else(y1-y0)
        if vert:cv2.rectangle(im,(x0,y0),(x0+int(T*.26),y1),hx(BZ[2]),-1);cv2.rectangle(im,(x0,y0),(x0+int(T*.09),y1),hx(BZ[3]),-1);cv2.rectangle(im,(x1-int(T*.18),y0),(x1,y1),hx(BZ[0]),-1)
        else:cv2.rectangle(im,(x0,y0),(x1,y0+int(T*.26)),hx(BZ[2]),-1);cv2.rectangle(im,(x0,y0),(x1,y0+int(T*.09)),hx(BZ[3]),-1);cv2.rectangle(im,(x0,y1-int(T*.18)),(x1,y1),hx(BZ[0]),-1)
        if not vert:return
        L=(y1-y0);s=T*1.05
        for k in range(max(1,int(L/s))):# a running wave cut into the bronze
            c=(k+.5)*L/max(1,int(L/s));th=np.linspace(0,4.6,30);rr=T*.27*(1-th/6.2);pu,pv=c+rr*np.cos(th),T*.52-rr*np.sin(th);pts=np.stack([x0+pv,y0+pu],1) if vert else np.stack([x0+pu,y0+pv],1)
            for dl,cl,tw in((5,BZ[3],5),(0,INK,8)):cv2.polylines(im,[np.int32(pts+dl)],False,hx(cl),tw,16)
    for a,b in bands:metal(int(a*w),0,int(b*w),h,True)
    b=84;metal(0,0,w,b,False);metal(0,h-b,w,h,False);metal(0,0,b,h,True);metal(w-b,0,w,h,True)
    def rivet(x,y,r=27):cv2.circle(im,(x+3,y+5),r+6,hx(INK),-1,16);cv2.circle(im,(x,y),r,hx(BZ[1]),-1,16);cv2.circle(im,(x-3,y-4),int(r*.72),hx(BZ[2]),-1,16);cv2.circle(im,(x-6,y-7),int(r*.32),hx('fff3c8'),-1,16)
    for x in[b//2,w-b//2]+[int((p+q)/2*w) for p,q in bands]:
        for y in(b//2,h-b//2):rivet(x,y)
    for fx in(0,1):# heavy corner plates
        for fy in(0,1):
            P=np.array([(0,0),(360,0),(330,70),(210,120),(120,210),(70,330),(0,360)],float);f_=lambda k:np.int32(np.stack([(P[:,0]*k if not fx else w-P[:,0]*k),(P[:,1]*k if not fy else h-P[:,1]*k)],1))
            cv2.fillPoly(im,[f_(1.06)],hx(INK),16);cv2.fillPoly(im,[f_(1.)],hx(BZ[2] if not fy else BZ[1]),16);cv2.fillPoly(im,[f_(.86)],hx(BZ[1] if not fy else BZ[0]),16);q=np.int32([[(x if not fx else w-x),(y if not fy else h-y)] for x,y in((60,300),(105,195),(195,105),(300,60))]);cv2.polylines(im,[q],False,hx(BZ[3]),7,16)
            for x,y in((62,62),(235,52),(52,235)):rivet(x if not fx else w-x,y if not fy else h-y,24)
    im=im.astype(np.float32)/255
    if lit:# light from the seam, hard edged
        e=noise(X/60,Y*0+seed,3,seed+4)*150;D=np.minimum(Y,h-Y) if both else Y
        for lim,k in((190,.22),(100,.40)):z=D<lim*.55+e*lim/200;im[z]=im[z]*(1-k)+(im[z]*.5+.5)*fc('5df0ee')*k*1.25
    if lock:
        im=np.ascontiguousarray((im*255).clip(0,255).astype(np.uint8));cx,cy=w//2,268
        sd=np.array([(-1,-1.02),(-.55,-.93),(0,-1.12),(.55,-.93),(1,-1.02),(.98,.10),(.72,.62),(0,1.30),(-.72,.62),(-.98,.10)]);cy=330
        for k_,c in((250,INK),(234,BZ[1]),(214,BZ[2]),(186,BZ[0]),(172,BZ[1])):cv2.fillPoly(im,[np.int32(sd*k_*[.86,1]+[cx,cy])],hx(c),16)
        cv2.polylines(im,[np.int32((sd*222*[.86,1]+[cx,cy])[[8,9,0,1,2]])],False,hx(BZ[3]),12,16);cy-=12
        for sx_ in(-1,1):rivet(int(cx+sx_*160),cy-178,20)
        cv2.circle(im,(cx,cy),140,hx(INK),-1,16);cv2.circle(im,(cx,cy),128,hx('062430'),-1,16)
        for r in(116,):cv2.circle(im,(cx,cy),r,hx('2fb9c4' if lit else '15505e'),7,16)
        th=np.linspace(0,2*np.pi,80);dp=lambda k,dx=0,dy=0:np.int32(np.stack([cx+dx+k*.8*np.sin(th)*np.sin(th/2)**1.3,cy+dy-k*np.cos(th)],1));cv2.fillPoly(im,[dp(100)],hx('8ffaf4' if lit else '2b7f8e'),16);cv2.fillPoly(im,[dp(50,-10,28)],hx('ffffff' if lit else '7cc7cd'),16);im=im.astype(np.float32)/255
    return im
BD=((.205,.30),(.70,.795));TX={k:(panel(*a,False,**d),panel(*a,True,**d)) for k,a,d in(('front',(2000,950,BD),dict(lock=True)),('side',(1300,950,()),dict(seed=5)),('lid',(2000,1500,BD),dict(seed=9,both=True)))}
PH=np.linspace(0,np.pi,25);PRO=np.stack([.52*np.sin(PH)**.82,-.65*np.cos(PH)],1) # lid outline: height, depth (front to back)
def cap(lit):
    im=np.ascontiguousarray((panel(1300,560,(),lit,seed=13)*255).clip(0,255).astype(np.uint8));p=np.int32(np.stack([(PRO[:,1]+.65)*1000,540-PRO[:,0]*1000],1))
    for w_,c in((120,INK),(96,BZ[1]),(48,BZ[2]),(16,BZ[3])):cv2.polylines(im,[p],False,hx(c),w_,16)
    return im.astype(np.float32)/255
TX['cap']=(cap(False),cap(True));LIT=np.array([.55,.62,-.56])
def light(w,h,frame,cx,cy):# water light playing on wood
    Y,X=np.mgrid[0:h,0:w].astype(np.float32);d=np.hypot((X-w*cx)/(w*.62),(Y-h*cy)/(h*.80));a=noise(X/170,Y/120,3,51)-.5;k=1.0-d+a*.55;o=np.array([fc(c) for c in('0a3444','10586b','1f8d9d','4fd0d2','b8fbf3','ffffff')])[np.digitize(k,[.10,.32,.55,.78,.95])];g=noise(X/90+a*3,Y/60+a*3,2,52);o[(np.abs(g-.5)<.018)&(k>.15)]=fc('8ff3ec')
    if frame:
        for j in range(1,5):o[np.abs(Y-h*j/5)<5]=fc('06222e')
        for bw,cl in((78,INK),(66,BZ[1]),(26,BZ[2])):b=np.minimum(np.minimum(X,w-X),np.minimum(Y,h-Y))<bw;o[b]=fc(cl)
    return o.astype(np.float32)
TX['in']=light(2000,1300,True,.5,.95);TX['pool']=light(2000,1300,False,.5,.5)*.6+.4*np.array([.95,1,.9],np.float32)
def warp(im,mask,tex,Q,shade,back=None):
    x0,y0=np.maximum(np.floor(Q.min(0)).astype(int)-2,0);x1,y1=np.minimum(np.ceil(Q.max(0)).astype(int)+3,[W,H])
    if x1-x0<2 or y1-y0<2:return
    h,w=tex.shape[:2];sc=max(np.linalg.norm(Q[1]-Q[0])/w,np.linalg.norm(Q[3]-Q[0])/h);t_=tex
    if sc<.55:t_=cv2.resize(tex,None,fx=max(sc,.05)*1.15,fy=max(sc,.05)*1.15,interpolation=cv2.INTER_AREA);h,w=t_.shape[:2]
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(Q-[x0,y0]));o=cv2.warpPerspective(t_,M,(x1-x0,y1-y0),flags=1,borderMode=1);m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillConvexPoly(m,np.int32((Q-[x0,y0])*16),255,16,4);m=(m/255.).astype(np.float32)[...,None];im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-m)+o*shade*m;mask[y0:y1,x0:x1]=np.maximum(mask[y0:y1,x0:x1],m[...,0])
def line(im,P,w,col=INK):cv2.polylines(im,[np.int32(np.round(P*8))],False,tuple(float(v) for v in fc(col)),max(1,int(w)),16,3)
def fill(im,P,col):cv2.fillPoly(im,[np.int32(np.round(np.asarray(P)*8))],tuple(float(v) for v in fc(col)),16,3)
def chest(im,mask,c,open_,g,flip=1,dy=0,part='all',rz=0.):
    cz,sz_=np.cos(rz),np.sin(rz);px=np.sign(-rz)*1. if rz else 0.;A=lambda q:(lambda q:np.stack([(q[...,0]-px)*cz-q[...,1]*sz_+px,((q[...,0]-px)*sz_+q[...,1]*cz+dy)*flip,q[...,2]],-1))(np.asarray(q,float))
    def spike(b,tip):# a pointed foot or horn of bronze
        B,_=c.p(A(b));Tp,_=c.p(A([tip]));Tp=Tp[0];m=B.mean(0);o_=np.r_[B,Tp[None]];hl=cv2.convexHull(np.float32(o_))[:,0];v=hl-hl.mean(0);fill(im,hl+v/np.maximum(np.hypot(*v.T),1)[:,None]*lw*.8,INK);fill(im,hl,BZ[1]);fill(im,np.stack([B[0],B[1],Tp]),BZ[2]);fill(im,np.stack([B[0],lerp(B[0],B[1],.3),Tp]),BZ[3]);line(im,np.stack([B[1],Tp]),lw*.6);cv2.fillConvexPoly(mask,np.int32(hl),1.)
    mix=lambda k,g:TX[k][0]*(1-g)+TX[k][1]*g if 0<g<1 else TX[k][int(g>=1)];X,Hh,Z=1.,.95,.65;lw=max(4,F/np.linalg.norm(c.C)*.0085);co,s=np.cos(open_),np.sin(open_)
    def shade(n):k=n@LIT;return np.array([1.02,.98,.90],np.float32)*(1.10 if k>.55 else .88 if k>.12 else .62)+np.array([.10,.05,.0],np.float32)
    lp=lambda x,h,z:[x,Hh+h*co+(Z-z)*s,Z-(Z-z)*co+h*s];ln=lambda n:np.array([n[0],n[1]*co-n[2]*s,n[2]*co+n[1]*s])# turn about the back hinge
    def face(k,Q,n,g,sh=None):
        Q=A(Q);nn=n*np.array([1,flip,1])
        if (c.C-Q.mean(0))@nn<=0:return False
        q,_=c.p(Q);warp(im,mask,mix(k,g),q,shade(n) if sh is None else sh);return q
    if part in('all','back'):
        if open_>.03:
            q=c.p(A([[-X,Hh,-Z],[X,Hh,-Z],[X,Hh,Z],[-X,Hh,Z]]))[0]
            if flip>0 and c.C[1]>Hh+dy:
                warp(im,mask,TX['pool'],q,np.array([1,1,1.],np.float32))
            un=ln(np.array([0,-1.,0]))
            q=A([lp(-X,0,-Z),lp(X,0,-Z),lp(X,0,Z),lp(-X,0,Z)])
            if (c.C-q.mean(0))@(un*[1,flip,1])>0:
                P=c.p(q)[0];cv2.fillPoly(mask,[np.int32(P)],1.);m=P.mean(0);warp(im,mask,TX['in'],P,np.array([1,1,1.],np.float32))
                line(im,np.r_[P,P[:1]],lw)
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(PRO,axis=0).T))];L/=L[-1];T0,T1=TX['lid'];hT=T0.shape[0];tx=mix('lid',g);ends=[]
        for i in range(24):
            h0,z0,h1,z1=*PRO[i],*PRO[i+1];n=np.array([0,z1-z0,-(h1-h0)]);n/=np.linalg.norm(n);q=face_strip=A([lp(-X,h1,z1),lp(X,h1,z1),lp(X,h0,z0),lp(-X,h0,z0)]);nn=ln(n)
            if (c.C-q.mean(0))@(nn*[1,flip,1])>0:P=c.p(q)[0];warp(im,mask,tx[int((1-L[i+1])*hT):max(int((1-L[i])*hT),int((1-L[i+1])*hT)+2)],P,shade(nn));ends+=[i]
        for sx in(-1,1):
            n=np.array([sx,0,0.]);q=A([lp(sx*X,.54,-.65*(-sx if 0 else 1)),lp(sx*X,.54,.65),lp(sx*X,-.02,.65),lp(sx*X,-.02,-.65)])
            if (c.C-A(lp(sx*X,.2,0)))@n>0:
                P=c.p(q)[0];poly=c.p(A([lp(sx*X,a_,b_) for a_,b_ in PRO]))[0];t_=np.zeros((H,W),np.uint8);b4=im.copy();m2=mask.copy();warp(b4,m2,mix('cap',g),P,shade(ln(n)));cv2.fillPoly(t_,[np.int32(poly*16)],255,16,4);x0,y0=np.maximum(poly.min(0).astype(int)-2,0);x1,y1=np.minimum(poly.max(0).astype(int)+3,[W,H]);k=(t_[y0:y1,x0:x1]/255.)[...,None].astype(np.float32);im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-k)+b4[y0:y1,x0:x1]*k;mask[y0:y1,x0:x1]=np.maximum(mask[y0:y1,x0:x1],k[...,0]);line(im,np.r_[poly,poly[:1]],lw)
        for sx in(-1,1):
            if flip>0:spike([lp(sx*1.03,.02,-.69),lp(sx*.76,.02,-.69),lp(sx*1.03,.26,-.62)],lp(sx*1.12,.17,-.84))
        for i in([ends[0],ends[-1]+1] if ends else[]):line(im,c.p(A([lp(-X,*PRO[i]),lp(X,*PRO[i])]))[0],lw*1.3)
    if part in('all','front'):
        for sx in(-1,1):
            q=face('side',[[sx*X,Hh,-Z],[sx*X,Hh,Z],[sx*X,0,Z],[sx*X,0,-Z]],np.array([sx,0,0.]),g)
            if q is not False:line(im,np.r_[q,q[:1]],lw)
        for sx in(-1,1):
            if flip>0:spike([[sx*1.03,.02,-.69],[sx*.76,.02,-.69],[sx*1.03,.27,-.66]],[sx*1.11,-.07,-.82])
        q=face('front',[[-X,Hh,-Z],[X,Hh,-Z],[X,0,-Z],[-X,0,-Z]],np.array([0,0,-1.]),g,np.array([1.06,1.0,.94],np.float32))
        if q is not False:
            line(im,np.r_[q,q[:1]],lw*1.15)
            if g>.05 and open_<.03:line(im,q[:2],lw*(1+2.2*g),'d8fffb')
def link(im,p,ang,l,edge,lw):# one link of chain
    d=np.array([np.cos(ang),np.sin(ang)]);N=np.array([-d[1],d[0]])
    if edge:q=np.stack([p-d*l*.62,p+d*l*.62]);line(im,q,l*.62);line(im,q,l*.38,BZ[1]);line(im,q-N*l*.08,l*.12,BZ[3]);return
    th=np.linspace(0,2*np.pi,26);q=p+np.outer(np.cos(th)*l*.72,d)+np.outer(np.sin(th)*l*.44,N);line(im,q,l*.46);line(im,q,l*.28,BZ[1]);line(im,q[12:25]-[l*.03,l*.05],l*.11,BZ[3])
def chains(im,c,t,dy,rz):
    r=np.random.default_rng(31);a=t-OPEN;lw=6
    for sx,(x0,y0,x1,y1,sag) in[(sx,q) for sx in(-1,1) for q in((.92,.80,.17,.50,.17),(.90,.13,.15,.36,.12))]:
        n=11;w=np.linspace(0,1,n);x=lerp(x0,x1,w)*sx;y=lerp(y0,y1,w)-sag*np.sin(np.pi*w)*(1+.25*np.sin(t*2.1)*(dy!=-.06));z=0*w-.70-.05*np.sin(np.pi*w)
        if a<0:
            cz,sz=np.cos(rz),np.sin(rz);px=np.sign(-rz) if rz else 0;P,zz=c.p(np.stack([(x-px)*cz-y*sz+px,(x-px)*sz+y*cz+dy,z],1));d=np.gradient(P,axis=0)
            for i in list(range(0,n,2))+list(range(1,n,2)):link(im,P[i],np.arctan2(d[i,1],d[i,0]),.062*F/zz[i],i%2,lw)
        elif a<40:
            for i in range(n):# it snaps: every link flies its own way
                v=np.array([sx*r.uniform(.01,.13),r.uniform(.03,.19),-r.uniform(.02,.13)]);q=np.array([x[i],y[i],z[i]])+v*a-[0,.0085*a*a/2*1.4,0]
                if q[1]<-.05 or (q-c.C)@c.f<.5:continue
                P,zz=c.p(q);link(im,P,r.uniform(0,6)+a*r.uniform(-.7,.7),.062*F/zz,(i+a//2)%2,lw)
def rocks(im,c,t,t0,n,seed,org,pw=1.,front=True,life=46):# broken pieces of the chest, two flat faces each
    a=t-t0
    if a<0 or a>life:return
    r=np.random.default_rng(seed)
    for k in range(n):
        th=r.uniform(0,2*np.pi);sz=r.choice([.022,.035,.055,.09],p=[.4,.33,.19,.08]);v=np.array([np.cos(th)*r.uniform(.03,.12),r.uniform(.06,.22),np.sin(th)*r.uniform(.03,.12)])*pw;p=np.array(org)+[np.cos(th)*.7,r.uniform(0,.6),np.sin(th)*.5]+v*a-[0,.0095*a*a/2,0];sp=r.uniform(-.5,.5);ph=r.uniform(0,6);m=r.integers(5,8);an=np.sort(r.uniform(0,2*np.pi,m));rr=r.uniform(.65,1.15,m);hot=r.random()<.3
        if (np.sin(th)<0)!=front or p[1]<-.05 or (p-c.C)@c.f<.45:continue
        P,z=c.p(p);l=sz*F/z;q=P+np.stack([np.cos(an+ph+sp*a)*rr,np.sin(an+ph+sp*a)*rr*.8],1)*l;g=P+(q[0]-P)*.25;fill(im,P+(q-P)*(1+min(9/l,.35)),INK);fill(im,q,ST[1]);j=int(np.argmin(q[:,1]));o=[q[(j+u)%m] for u in(-1,0,1)];fill(im,np.array(o+[g]),ST[4] if l>30 else ST[3]);fill(im,np.array([q[(j+1)%m],q[(j+2)%m],g]),ST[2])
        if hot and l>14:line(im,np.stack([q[(j+3)%m],g]),max(4,l*.12),'74f2ee')
# ---------- water as an animator draws it: outline, body, shade, running streaks, a white edge
WT=['04303d','0d667d','1fa5b8','7fe9e7','f4fffd']
def watertex(n,h,t,seed,sp,front=True,taper=None,torn=.55,one=False,fine=1.):
    """a strip of moving water, n long and h across: torn edges, flat tones, running streaks, foam. one=True: only the far edge is torn"""
    v,s_=np.mgrid[0:h,0:n].astype(np.float32);v=v/(h-1)*2-1;l=s_/h*fine;q=l-t*sp*3;w1=noise(q*.55,v*.9+seed,3,31)-.5;b=noise(q*.9,v*1.3+w1*3+seed*1.7,4,32);nz=noise(q*1.5,np.sign(v)*3+seed+v*.35,4,33)
    e=(1-torn)+torn*1.5*np.clip(nz-.12,0,1);e=e*(1 if taper is None else np.interp(np.arange(n)/n,np.linspace(0,1,len(taper)),taper));f=(v-(1-2*e))*.5 if one else e-np.abs(v);hole=(b>.665)&(f<.42*e);f=np.where(hole,-(b-.665)*3,f);fl=noise(q*3.2+9,v*4+seed,2,34);bead=(fl>.80)&(f<-.05)&(f>-.30)
    C=np.array([fc(c) for c in(WT if front else('03222e','08455a','116f86','2ba3b2','8fdfe0'))]);k=b+.10*w1-.16*np.clip(v,-1,1)*(0 if one else 1)+(.20*np.clip(.5-f,0,1) if one else 0);o=C[1+np.digitize(k,[.40,.555,.69])];g=noise(q*.8+4,v*3.1+w1*5+seed,3,35);o[(np.abs(g-.5)<.020)&(f>.10)]=C[3];o[(np.abs(g-.38)<.011)&(f>.14)]=C[1]
    ln=(.055 if one else .075);foam=(f<.24)&(nz>.42)&(v<.1 if not one else True);o[foam]=C[3];o[(f<.15)&(nz>.50)&((v<0)|one)]=C[4];o[f<ln]=C[0];o[bead]=C[3];return o,((f>0)|bead)
def sheet(im,GL,L,R,t,seed=0,front=True,sp=.05,taper=None,torn=.55,one=False,fine=1.,res=170,glow=.55):
    m=len(L)
    if m<4:return
    step=np.hypot(*np.diff((L+R)/2,axis=0).T).mean();wd=np.hypot(*(R-L).T);h=int(np.clip(np.percentile(wd,80),24,420));px=max(3,int(round(step*min(1,h/max(np.percentile(wd,80),1)))));col,al=watertex(px*(m-1)+1,h,t,seed,sp,front,taper,torn,one,fine)
    lo=np.maximum(np.floor(np.minimum(L.min(0),R.min(0))).astype(int)-2,0);hi=np.minimum(np.ceil(np.maximum(L.max(0),R.max(0))).astype(int)+3,[W,H])
    if (hi-lo).min()<3:return
    w_,h_=hi-lo;mx=np.full((h_,w_),-9,np.float32);my=mx.copy()
    for i in range(m-1):# where each point of the strip lands on the page
        Q=np.float32([L[i],L[i+1],R[i+1],R[i]])-lo.astype(np.float32);a=np.maximum(np.floor(Q.min(0)).astype(int),0);b=np.minimum(np.ceil(Q.max(0)).astype(int)+2,[w_,h_])
        if (b-a).min()<1:continue
        try:M=cv2.getPerspectiveTransform(Q,np.float32([[i*px,0],[(i+1)*px,0],[(i+1)*px,h-1],[i*px,h-1]]))
        except cv2.error:continue
        k=np.zeros((b[1]-a[1],b[0]-a[0]),np.uint8);cv2.fillConvexPoly(k,np.int32(np.round(Q-a)),1);cv2.polylines(k,[np.int32(np.round(Q-a))],True,1,2);y,x=np.nonzero(k)
        if not len(y):continue
        z=M@np.stack([x+a[0],y+a[1],np.ones(len(x))]);den=np.where(np.abs(z[2])<1e-9,1e-9,z[2]);mx[y+a[1],x+a[0]]=np.clip(z[0]/den,i*px-1,(i+1)*px+1);my[y+a[1],x+a[0]]=np.clip(z[1]/den,0,h-1)
    a=cv2.remap(al.astype(np.float32),mx,my,1,borderMode=0,borderValue=0);c=cv2.remap(col.astype(np.float32),mx,my,1,borderMode=1);a=np.clip((cv2.GaussianBlur(a,(0,0),1.1)-.5)*2.2+.5,0,1)[...,None];y0,x0,y1,x1=lo[1],lo[0],hi[1],hi[0];im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-a)+c*a
    if front and GL is not None:
        g=cv2.resize(a[...,0],(max(1,w_//8),max(1,h_//8)),interpolation=3)*glow;u=GL[y0//8:y0//8+g.shape[0],x0//8:x0//8+g.shape[1]];np.maximum(u,g[:u.shape[0],:u.shape[1]],out=u)
def ribbon(im,GL,P,w,t,seed=0,front=True,sp=.05,torn=.5,k=70):
    n=len(P)
    if n<4:return
    k=int(np.clip(np.hypot(*np.diff(P,axis=0).T).sum()/38,8,k))
    if n>k:i=np.linspace(0,n-1,k).astype(int);P=P[i];w=np.asarray(w)[i]
    d=np.gradient(P,axis=0);d/=np.maximum(np.hypot(*d.T),1e-6)[:,None];d=np.stack([np.convolve(np.pad(q,2,mode='edge'),np.ones(5)/5,'valid') for q in d.T],1);N=np.stack([-d[:,1],d[:,0]],1);w=np.maximum(w,1.)[:,None];sheet(im,GL,P-N*w,P+N*w,t,seed,front,sp,None,torn)
def wall(im,GL,c,t,t0,R,hgt,seed,zf,life=20,cx=1.25):# a crown of water thrown up round the chest
    a=t-t0
    if a<0 or a>life:return
    th=np.linspace(np.pi,2*np.pi,74) if zf else np.linspace(0,np.pi,74);u=a/life;y=hgt*(np.sin(np.pi*min(1,u*.92+.10))**.8);rr=R+.045*a;sp=.55+.45*noise(th*2.1+seed,th*0,2,41)*1.6;b=np.stack([rr*np.cos(th)*cx,0*th-.02,rr*np.sin(th)],1);o=np.stack([(rr+.35*y*sp+.03*a)*np.cos(th)*cx,y*sp*1.25,(rr+.35*y*sp+.03*a)*np.sin(th)],1);sheet(im,GL,c.p(o)[0][:, :],c.p(b)[0],t,seed,zf,.02,None,.85+.1*u,True,2.4)
def drop(im,p,v,r,front=True):# a tear stretched along its path
    sp=np.hypot(*v);d=v/max(sp,1e-6);N=np.array([-d[1],d[0]]);st=1+min(sp/ max(r*2.2,1),2.6);q=np.linspace(0,2*np.pi,22);a=np.cos(q);b=np.sin(q);bk=np.where(a<0,st,1)
    f=lambda k,o=0:p+np.outer(a*bk*r*k+o,d)+np.outer(b*r*k*np.where(a<0,(1+a)*.9+.1,1),N);fill(im,f(1)+0*p if r<7 else p+(f(1)-p)*(1+5/r),WT[0]);fill(im,f(1),WT[2] if r>9 else WT[3])
    if r>9:fill(im,f(.62,r*.1),WT[3]);fill(im,f(.28,r*.35)-N*r*.2,WT[4])
def droplets(im,c,t,t0,n,seed,org,up=(.10,.24),out=(.01,.055),g=.0085,size=(.010,.034),zfront=None,life=60):
    r=np.random.default_rng(seed)
    for k in range(n):
        th=r.uniform(0,2*np.pi);o=r.uniform(*out);u=r.uniform(*up);s=r.uniform(*size);b=t0+r.uniform(0,3);a=t-b;h0=r.uniform(-.6,1.0) if life==70 else r.uniform(-.1,.2);h1=r.uniform(.1,.8)
        if a<0 or a>life:continue
        f=lambda a:np.array([org[0]+np.cos(th)*(h1+o*a),org[1]+h0+u*a-g*a*a/2,org[2]+np.sin(th)*(h1*.8+o*a)]);p=f(a)
        if p[1]<0 or (zfront is not None and (np.sin(th)<0)!=zfront):continue
        q,z=c.p(np.array([p,f(a-1)]));drop(im,q[0],(q[0]-q[1]),s*F/z[0])
def column(im,GL,c,t,y0,y1,rad,seed):# the spout: two sheets, the front one torn open so the blade shows
    if y1-y0<.05:return
    q=np.linspace(0,1,60)
    for k,(m,tn,z) in enumerate(((1.35,.75,.12),(.85,.9,-.10))):P,zz=c.p(np.stack([.07*np.sin(q*5-t*.3+k*2),y0+(y1-y0)*q*(1-.10*k),0*q+z],1));w=m*rad*F/zz*(1.25-.85*q+.35*np.exp(-(q/.14)**2))*np.where(q>.95,np.sqrt(np.clip((1-q)/.05,0,1)),1);ribbon(im,GL,P,w,t,seed+k*4,k==1,.16,tn,60)
def fountain(im,GL,c,t,y,r0,r1,hgt,seed,zf):
    th=np.linspace(np.pi,2*np.pi,60) if zf else np.linspace(0,np.pi,60);sp=.6+.4*noise(th*1.9+seed,th*0+t*.05,2,43)*1.6;b=np.stack([r0*np.cos(th),0*th+y-hgt,r0*np.sin(th)],1);o=np.stack([r1*sp*np.cos(th),y+hgt*.35*sp,r1*sp*np.sin(th)],1);sheet(im,GL,c.p(o)[0],c.p(b)[0],t,seed,zf,.05,None,.95,True,2.)
def spiral(im,GL,c,t,t0,base,axis,length,turns,R,w,front,seed,grow=1.,spin=.16):
    q=np.linspace(0,1,260)*grow;th=2*np.pi*turns*q-(t-t0)*spin+seed;D=axis/np.linalg.norm(axis);U=np.cross(D,c.f);U/=np.linalg.norm(U);V=np.cross(D,U);V=V if V@c.f<0 else -V;rr=R*(1.15-.55*q)*(1+.10*np.sin(q*9+t*.2));Q=np.asarray(base)+np.outer(q*length,D)+np.outer(rr*np.cos(th),U)+np.outer(rr*np.sin(th),V);ff=np.sin(th)>=0;wd=w*2.3*np.sin(np.pi*np.clip(q/grow*.94+.03,0,1))**.7*(1-.35*q);tl=(D+.55*np.cross(D,np.cos(th)[:,None]*U+np.sin(th)[:,None]*V)*0);Lo=c.p(Q-tl*wd[:,None])[0];Hi=c.p(Q+tl*wd[:,None])[0];i=0;n=len(q)
    while i<n:
        k=i
        while k<n and ff[k]==ff[i]:k+=1
        if ff[i]==front:a,b=max(0,i-2),min(n,k+2);j=np.unique(np.linspace(a,b-1,44).astype(int));sheet(im,GL,Hi[j],Lo[j],t,seed+3+a*.01,front,.06,None,.58,False,1.25)
        i=k
# ---------- the sword, held in space
SL={k:cv2.imread(f'{SW}/moonwater-{k}.png',-1).astype(np.float32)/255 for k in('front','glow')};SL['front'][...,:3]*=SL['front'][...,3:];K=.0029;GP=np.array([600,1450.])
def sword(im,mask,GL,c,pos,D,roll,gleam=None):
    D=np.asarray(D,float);D/=np.linalg.norm(D);R=np.cross(D,c.f);R/=np.linalg.norm(R);N=np.cross(R,D);co=np.cos(roll);co=co if abs(co)>.16 else .16*(1 if co>=0 else -1);Wv=R*co*-1+N*np.sin(roll)*.98;bx=np.array([[300,850],[900,850],[900,2550],[300,2550.]]);Q=np.array(pos)+np.outer((GP[1]-bx[:,1])*K,D)+np.outer((bx[:,0]-GP[0])*K,-Wv);P,z=c.p(Q);x0,y0=np.maximum(np.floor(P.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(P.max(0)).astype(int)+1,[W,H])
    if x1-x0<16 or y1-y0<16:return P
    M=cv2.getPerspectiveTransform(np.float32(bx),np.float32(P-[x0,y0]));f=cv2.warpPerspective(SL['front'],M,(x1-x0,y1-y0),flags=2).clip(0,1);a=f[...,3:]
    # sharper edge after scaling up
    a=np.clip((a-.5)*1.9+.5,0,1);col=f[...,:3]/np.maximum(f[...,3:],.02);im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-a)+col.clip(0,1)*a;mask[y0:y1,x0:x1]=np.maximum(mask[y0:y1,x0:x1],a[...,0]);GL[y0//8:y0//8+(y1-y0)//8,x0//8:x0//8+(x1-x0)//8]=np.maximum(GL[y0//8:y0//8+(y1-y0)//8,x0//8:x0//8+(x1-x0)//8],cv2.resize(a[...,0],((x1-x0)//8,(y1-y0)//8),interpolation=3)*.8);return P
def star(im,GL,p,r,rot=.0):
    n=20 if r>200 else 12;k=np.arange(n);th=k*2*np.pi/n+rot+np.where(k%2,0,.12*np.sin(k*2.3));rr=np.where(k%2,.17 if n>12 else .12,np.array([1,.52,.8,.42,.95,.6,.7,.5,.88,.46])[(k//2)%10])*r;q=p+np.stack([rr*np.cos(th),rr*np.sin(th)],1);fill(im,p+(q-p)*1.0,'dffffb');fill(im,p+(q-p)*.72,'ffffff');cv2.circle(GL,tuple(np.int32(p/8)),int(r/18)+2,1.,-1)
def smear(im,GL,c,pos,dirs,r0,r1,t=0):# the path a fast blade leaves: a torn sheet of water
    D=np.array(dirs)[::-1];n=len(D);q=np.linspace(0,1,n);i=lerp(r0,r1*.93,q**.8);sheet(im,GL,c.p(np.array(pos)+D*i[:,None])[0],c.p(np.array(pos)+D*(r1*1.05))[0],t,r0*9,True,.10,[1,1,1,1,.95,.8,.5],.62,False,.8)
HERO=np.array([.50,.86,-.12]);HERO/=np.linalg.norm(HERO)
def pose(t):# where the sword is: position, direction, turn about itself
    if t<BURST+2:u=sm(OPEN+2,BURST,t);return np.array([0,.9+2.05*u,0]),np.array([.32*u,1,-.05]),(BURST-t)*.52 if t<BURST else 0
    if t<LAND:u=(t-BURST-2)/(LAND-BURST-2);u=u*u*(3-2*u);th=lerp(np.deg2rad(18),np.deg2rad(30-720),u);return np.array([0,2.75-.33*u,-.25*np.sin(np.pi*u)]),np.array([np.sin(th),np.cos(th),-.18*np.sin(np.pi*u)]),0
    u=t-LAND;return np.array([.10,2.52+.05*np.sin(u*.10),0]),HERO+np.array([.02*np.sin(u*.08),0,0]),0
def draw(t):
    c=Cam(t);jy,jo,rz=jolt(t);op=jo if t<OPEN else np.deg2rad([46,96,126,116,110,113][min(t-OPEN,5)]);g=float(np.interp(t,[13,18,24,29,49,50],[0,1,1,0,0,1]));g=round(g*5)/5;dy=jy+(.009*np.sin(t*2.4) if 38<t<OPEN else 0)-.06;dark=0.;mk=float(sm(*MIR,t)) if t<OPEN else 0.;mop=np.deg2rad(112)*(1-(1-mk)**2.2) if t<OPEN else op;mg=1. if t>=MIR[0] else g
    rings=[(0,-1.62,t-HIT,1.0)] if t>=HIT else[];rings+=[(0,-1.62,t-HIT-7,.7)] if t>=HIT+7 else[]
    if t>=OPEN:rings+=[(0,-.1,(t-OPEN)*1.9+4,1.3)]
    if t>=LAND:rings+=[(0,-.1,(t-LAND)*1.7+4,1.5),(0,-.1,max(t-LAND-9,0)*1.5+3,1.1)]
    rings+=[(0,-.2,(t-q-7)*1.5+3,1.0) for q in(J1,J2) if t>=q+7 and t<OPEN]
    rings+=[(np.sin(k*7.)*1.7,-1.1+np.cos(k*5.)*.7,t-s,.6) for k,s in enumerate(range(100,134,6)) if t>=s]
    im,(sx,sz,wat,n)=lake(c,t,[r for r in rings if r[2]<48],g*.8 if t>=14 else 0)
    if OPEN<=t<OPEN+13:# the whole sky takes the light, streaks fly out
        k=(1-(t-OPEN)/13)**.8;lu=im.max(2);fl=np.array([fc(q) for q in('0d6f84','18a0b0','3fd2d6','9df6ee')],np.float32)[np.digitize(lu,[.22,.40,.55])];im=im*(1-.86*k)+fl*.86*k;im=np.ascontiguousarray(im.astype(np.float32));o,_=c.p([0,1.1,0]);r=np.random.default_rng(t//2)
        for _ in range(54):
            r0=r.uniform(-300,1900);r1=r0+r.uniform(500,2300);w_=r.uniform(5,26)*k;dd=np.array([r.normal()*.03,-1.]);nn=np.array([1.,0]);o_=o;o=np.array([r.uniform(-50,W+50),o_[1]]);fill(im,np.array([o+dd*r0,o+dd*lerp(r0,r1,.7)+nn*w_,o+dd*r1,o+dd*lerp(r0,r1,.7)-nn*w_]),'06303f' if r.random()<.6 else 'd9fffb');o=o_
    im=np.ascontiguousarray(im.astype(np.float32));mask=np.zeros((H,W),np.float32);GL=np.zeros((H//8,W//8),np.float32)
    # reflection: the same drawing upside down, broken by the ripples
    ref=np.zeros((H,W,3),np.float32);rm=np.zeros((H,W),np.float32);chest(ref,rm,c,mop,mg,-1,dy,'back',rz)
    if t>=OPEN+3 or mk>.25:p_,D_,ro=pose(t) if t>=OPEN else(np.array([0,.55+1.5*mk,0]),np.array([.10,1,0]),0);sword(ref,rm,GL*0,c,p_*[1,-1,1],D_*[1,-1,1],ro)
    chest(ref,rm,c,mop,mg,-1,dy,'front',rz)
    h2,w2=H//2,W//2;rs=cv2.resize(ref,(w2,h2),interpolation=3);rs_=cv2.resize(rm,(w2,h2),interpolation=3);Y,X=np.mgrid[0:h2,0:w2].astype(np.float32);mx=(X+sx*70+n*34*(1-.55*mk)).astype(np.float32);my=(Y+sz*60+n*12).astype(np.float32);rs=cv2.remap(rs,mx,my,1);rs_=cv2.remap(rs_,mx,my,1)*wat;rs=cv2.resize(rs,(W,H),interpolation=2).clip(0,1);a=cv2.resize(rs_.astype(np.float32),(W,H),interpolation=2).clip(0,1);a=(np.clip((a-.5)*2.5+.5,0,1)*.74)[...,None]*(1+.30*mk);im=im*(1-a)+(rs*(.62+.36*mk)+fc('0a4a58')*.30*(1-mk*.6))*a;im=np.ascontiguousarray(im.astype(np.float32))
    if t<HIT+9:# the first drop
        o=np.array([0,0,-1.62])
        if t<HIT:
            y=lambda q:.0+.019*max(HIT-q,0)**2+.03*(HIT-q);p,z=c.p(np.array([o+[0,y(t),0],o+[0,y(t-1),0]]));drop(im,p[0],p[0]-p[1],.046*F/z[0]);m=o+[0,-y(t),0];pm,_=c.p(m);drop(im,pm,np.array([0,-20.]),.017*F/z[0])
        else:
            a=t-HIT;r=np.random.default_rng(3)
            for k in range(9):th=2*np.pi*k/9+.2;q=np.linspace(0,1,14);b=a*q;y=np.maximum(.052*b-.0068*b*b,0);P,z=c.p(o+np.stack([(.04+.016*b)*np.cos(th),y,(.04+.016*b)*np.sin(th)],1));ribbon(im,None,P,.016*F/z*np.sin(np.pi*np.clip(q*.85+.1,0,1))*np.clip(1.2-a/9,0,1),t,k)
            y=max(.085*a-.0098*a*a,0);p,z=c.p(o+[0,y+.02,0]);drop(im,p,np.array([0,-30. if a<5 else 30.]),.024*F/z)
    for q in(J1,J2):
        if q<=t<OPEN:wall(im,GL,c,t,q+7,.98,.50,21,False,13);rocks(im,c,t,q,10,q,(0,.5,0),.62,False)
    after=t>=OPEN;e=t-OPEN;A=np.array([0,1.,0]);chest(im,mask,c,op,g,1,dy,'back',rz)
    if after:
        top=.9+3.6*(1-np.exp(-e/5.)) if t<BURST else 3.6-(t-BURST)*.30;rad=.50*np.exp(-e/30.) if t<BURST else .30*np.clip(1-(t-BURST)/10,0,1);p_,D_,ro=pose(t);hero=t>=LAND
        rocks(im,c,t,OPEN,50,53,(0,.7,0),1.15,False)
        if t<BURST:wall(im,GL,c,t,OPEN,.98,1.25,5,False);droplets(im,c,t,OPEN,46,9,(0,1.,0),zfront=False)
        if t<BURST+2:spiral(im,GL,c,t,OPEN,(0,.7,0),A,3.4,2.2,.95,.115,False,1.,min(1,e/12+.1));fountain(im,GL,c,t,top,.16,.30+.045*e,.55+.02*e,8,False);column(im,GL,c,t,.85,top,rad,3);fountain(im,GL,c,t,top,.16,.30+.04*e,.45+.02*e,9,True);spiral(im,GL,c,t,OPEN,(0,.7,0),A,3.2,1.8,.72,.085,False,4.,min(1,e/14+.05))
        elif t<BURST+10:column(im,GL,c,t,.85,max(top,1.),rad,3)
        if hero:
            u=min(1,(t-LAND)/9+.15);b0=p_-D_/np.linalg.norm(D_)*1.25;wall(im,GL,c,t,LAND,1.0,1.35,15,False,24);droplets(im,c,t,LAND,50,19,(0,1.7,0),g=.0062,zfront=False,life=70)
            Lq=np.linspace(0,1,120);P,z=c.p(np.stack([.10*np.sin(Lq*6-t*.14),.75+.95*Lq,0*Lq-.02],1));ribbon(im,GL,P,.30*F/z*(1.1-.8*Lq)*min(1,u),t,61,True,.07,.8);spiral(im,GL,c,t,LAND,b0,D_,3.3,1.9,.52,.10,False,2.,u,.085);spiral(im,GL,c,t,LAND,(0,.55,0),A,1.5,1.2,1.25,.085,False,5.,u,.06)
        if e>=3:
            if BURST+2<=t<LAND:
                th=[pose(max(t-q,BURST+2))[1] for q in np.linspace(2.6 if t<LAND-3 else 1.6,0,60)];th=[v/np.linalg.norm(v) for v in th]
                if np.linalg.norm(th[0]-th[-1])>.25:smear(im,GL,c,p_,th,.15,1.33,t);smear(im,GL,c,p_,[-v for v in th],.35,1.2,t)
            sword(im,mask,GL,c,p_,D_,ro)
        if t<BURST+2:spiral(im,GL,c,t,OPEN,(0,.7,0),A,3.4,2.2,.95,.115,True,1.,min(1,e/12+.1));spiral(im,GL,c,t,OPEN,(0,.7,0),A,3.2,1.8,.72,.085,True,4.,min(1,e/14+.05))
        if hero:
            spiral(im,GL,c,t,LAND,b0,D_,3.3,1.9,.52,.10,True,2.,u,.085)
            for s,q0 in((96,.0),(118,.0)):# light runs up the blade and breaks at the tip
                a=t-s;Dn=D_/np.linalg.norm(D_)
                if 0<=a<12:q=np.clip(np.linspace(a/8-.32,a/8,16),0,1);w_=np.sin(np.linspace(0,np.pi,16))*.020;R_=np.cross(Dn,c.f);R_/=np.linalg.norm(R_);B_=p_+np.outer(-1.05+2.25*q,Dn)+[0,0,-.02];P1=c.p(B_-np.outer(w_-.012,R_))[0];P2=c.p(B_+np.outer(w_+.012,R_))[0];fill(im,np.r_[P1,P2[::-1]],'ffffff');cv2.fillPoly(GL,[np.int32(np.r_[P1,P2[::-1]]/8)],1.)
    chest(im,mask,c,op,g,1,dy,'front',rz)
    chains(im,c,t,dy,rz)
    for q in(J1,J2):
        if q<=t<OPEN:wall(im,GL,c,t,q+7,.98,.36,22,True,13);rocks(im,c,t,q,16,q+1,(0,.5,0),.62,True)
    if after:
        rocks(im,c,t,OPEN,70,51,(0,.7,0),1.15,True);rocks(im,c,t,LAND,14,52,(0,.3,0),.6,True)
        if t<BURST:wall(im,GL,c,t,OPEN,.98,.62,6,True);droplets(im,c,t,OPEN,60,10,(0,1.,0),zfront=True)
        if t>=LAND:spiral(im,GL,c,t,LAND,(0,.55,0),A,1.5,1.2,1.25,.085,True,5.,u,.06);wall(im,GL,c,t,LAND,1.0,.70,16,True,24);droplets(im,c,t,LAND,60,20,(0,1.7,0),g=.0062,zfront=True,life=70)
    if dark:im=im*(1-.66*dark);im=np.ascontiguousarray(im.astype(np.float32))
    if False:# (volcanic's idea, kept for other chests) the lock takes all the light, then breaks out
        p,z=c.p([0,.95-.318+dy,-.665]);k=(t-46)/5;q=np.linspace(0,2*np.pi,60);rr=.048*F/z*(1+.12*np.sin(t*2));u=np.stack([p[0]+rr*.8*np.sin(q)*np.sin(q/2)**1.3,p[1]-rr*np.cos(q)],1);fill(im,u,'8ffaf4');fill(im,p+(u-p)*.6,'ffffff');cv2.circle(GL,tuple(np.int32(p/8)),int(rr/8*(1.2+2*min(k,1))),1.,-1)
        if t>=49:[star(im,GL,p,(260,900,2300)[min(t-49,2)]*m,.35+.1*t) for m in(1.,)]
    if g>0:# light from the lock and the open chest
        if (c.C-[0,.6,-.65])@np.array([0,0,-1.])>0:p,z=c.p([0,.632+dy,-.66]);cv2.circle(GL,tuple(np.int32(p/8)),int(.12*F/z/8),g*.9,-1)
        if after:q=c.p(np.array([[-.9,.97,-.5],[.9,.97,-.5],[.7,1.25,0],[-.7,1.25,0]]))[0];cv2.fillPoly(GL,[np.int32(q/8)],1.)
    if mk>0:q=c.p(np.array([[-.9,-.85,-.5],[.9,-.85,-.5],[.62,-1.5,0],[-.62,-1.5,0]]))[0];cv2.fillPoly(GL,[np.int32(q/8)],float(.75*mk))
    gb=np.zeros((*GL.shape,3),np.float32)
    for s,k in((3,.30),(10,.32),(30,.34)):gb+=cv2.GaussianBlur(GL,(0,0),s)[...,None]*k*fc('3fe3e6')
    im=1-(1-im.clip(0,1))*(1-cv2.resize(gb,(W,H),interpolation=1).clip(0,1)*.62)
    r=np.random.default_rng(77)# warm lights drifting close to the lens
    bk=np.zeros((H//4,W//4),np.float32)
    for k in range(9):x,y,rd=(r.uniform(0,1)+t*.0011*r.uniform(-1,1))%1,(r.uniform(.1,1)-t*.0016*r.uniform(.4,1))%1,r.uniform(10,30);q=np.zeros_like(bk);cv2.circle(q,(int(x*W/4),int(y*H/4)),int(rd),float(r.uniform(.05,.13)),-1,16);bk=np.maximum(bk,q)
    im=im+cv2.resize(cv2.GaussianBlur(bk,(0,0),2),(W,H))[...,None]*fc('ffb25a');v=cv2.resize((1-.42*np.clip(np.hypot(*np.meshgrid(np.linspace(-.9,.9,54),np.linspace(-1,1,95)))-.55,0,1)).astype(np.float32),(W,H));return(im*v[...,None]).clip(0,1),mask
for t in FR:
    im,m=draw(t);cv2.imwrite(f'{OD}/{t:03d}.jpg',(im*255+.5).astype(np.uint8),[1,95]);cv2.imwrite(f'{OD}/m{t:03d}.png',(cv2.resize(m,(1080,1908),interpolation=3)*255).astype(np.uint8))
