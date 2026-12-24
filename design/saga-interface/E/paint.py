# Paints the world of "Before the dawn": python3 paint.py [names]   (needs numpy + opencv in _lib)
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'_lib'))
import numpy as np,cv2
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('art',exist_ok=True)
F=np.float32
_rm=cv2.remap
def RM(a,x,y,*k,**w):return _rm(a.astype(F),np.asarray(x,F),np.asarray(y,F),*k,**w)
def hx(s):return np.array([int(s[i:i+2],16) for i in(1,3,5)],F)/255
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lerp(a,b,t):return a+(b-a)*t
rng=np.random.default_rng(7)
def tile(seed,n=32,up=32):
    g=np.random.default_rng(seed).random((n,n)).astype(F);g=np.tile(g,(3,3))
    g=cv2.resize(g,None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC);k=n*up;return g[k:2*k,k:2*k].copy()
T=[tile(i) for i in range(6)]
def N(x,y,k=0):
    s=32;return RM(T[k%6],np.mod(x*s,1024).astype(F),np.mod(y*s,1024).astype(F),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def fbm(x,y,o=5,ridge=0):
    a=.5;s=0;tot=0
    for i in range(o):
        n=N(x+i*7.3,y+i*3.1,i)
        if ridge==1:n=(1-np.abs(2*n-1))**2
        if ridge==2:n=np.abs(2*n-1)
        s=s+a*n;tot+=a;a*=.5;x,y=(x*1.6-y*1.2),(x*1.2+y*1.6)
    return s/tot
# ---- the state of the day: t 0 deep night .. 1 full morning
KEY=[0,.3,.55,.78,1]
PAL=dict(zen=['#110f0e','#1b1513','#2c211e','#5d4137','#e6b695'],mid=['#1a1614','#38261f','#75443a','#c5836a','#f6d3ae'],
 low=['#5a3622','#b86233','#ec9264','#ffc78c','#fff0cd'],glow=['#c86a2a','#ff9a45','#ffc083','#ffe2ae','#fffbe8'],
 sun=['#5a3018','#d06f30','#ff9c60','#ffc98c','#fff0c8'],amb=['#1e1a18','#2c231f','#473732','#755d50','#d6c8a6'],
 cs=['#171412','#271d1a','#4a312d','#8f6153','#efcdb0'])
def pal(t):
    r={}
    for k,v in PAL.items():
        c=np.stack([hx(s) for s in v]);r[k]=np.array([np.interp(t,KEY,c[:,i]) for i in range(3)],F)
    return r
def kuwa(img,r):
    h=r+1;best=None;bv=None
    m=cv2.boxFilter(img,-1,(h,h),anchor=(0,0),borderType=cv2.BORDER_REFLECT);g=img.mean(2)
    m1=cv2.boxFilter(g,-1,(h,h),anchor=(0,0),borderType=cv2.BORDER_REFLECT);m2=cv2.boxFilter(g*g,-1,(h,h),anchor=(0,0),borderType=cv2.BORDER_REFLECT);v=m2-m1*m1
    H,W=g.shape;out=np.zeros_like(img);wt=0
    for dy in(0,-r):
        for dx in(0,-r):
            M=F([[1,0,-dx],[0,1,-dy]]);mm=cv2.warpAffine(m,M,(W,H),borderMode=cv2.BORDER_REFLECT);vv=cv2.warpAffine(v,M,(W,H),borderMode=cv2.BORDER_REFLECT)
            w=1/(1e-6+np.clip(vv,0,1))**2.5;w=w[...,None];out+=0
            out=out+mm*w;wt=wt+w
    return (out/wt).astype(F)
def world(t,W=780,H=1688,hor=.55,sx=.62,camh=1.1,seed=0,f=1.15,amp=1.,river=1.,cloud=.5,tower=.6,winding=1.,sunh=None,stars=None,rock=0,far=1.,gl=1.,near=1.,gw=.24,sk=1.):
    P=pal(t);Y,X=np.mgrid[0:H,0:W].astype(F);hy=hor*H;f*=W
    sunx=sx*W;suny=hy-H*(lerp(-.03,.07,ss(.35,1,t)) if sunh is None else sunh)
    # sky
    e=np.clip((hy-Y)/H,0,1);g1=np.exp(-e*sk/.13)[...,None];g2=np.exp(-e*sk/.36)[...,None]
    sky=P['zen']*(1-g2)+P['mid']*g2;sky=sky*(1-g1)+P['low']*g1
    dx=(X-sunx)/W;dy=(Y-suny)/W
    glow=np.exp(-np.sqrt(dx*dx*.55+dy*dy*2.2)/gw)[...,None]*gl
    if t<.5 or stars:
        r=np.random.default_rng(3);st=np.zeros((H,W),F);n=420;sxp=r.integers(0,W,n);syp=(r.random(n)**1.3*hy*.9).astype(int);b=r.random(n)**4
        for a,c,q in zip(sxp,syp,b):cv2.circle(st,(int(a),int(c)),1 if q<.75 else 2,float(.18+q*.8),-1,cv2.LINE_AA)
        sky=sky+(cv2.GaussianBlur(st,(0,0),.8)*(1-ss(.0,.42,1-e*2.0))*(1-ss(.2,.6,t)))[...,None]*hx('#ffe9cd')
    sky=lerp(sky,P['glow'],np.clip(glow*.95,0,1))
    def layer(sky,dens,k,lit,sh,a=1.):
        tr=np.zeros((H,W),F);vx=sunx-X;vy=suny-Y;L=np.sqrt(vx*vx+vy*vy)+1
        for i in range(1,9):
            s=(i/8)**1.4*.11*W;s=np.minimum(s,L);tr+=RM(dens,X+vx/L*s,Y+vy/L*s,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)/8
        tr=np.exp(-tr*k)[...,None];prox=np.exp(-L/(W*(.36+.5*t)))[...,None];c=lerp(P['cs'],P['sun'],np.clip(tr*(.22+1.35*prox)*lit,0,1));c=c+P['glow']*(tr**3)*prox*.55*lit
        c=lerp(sky,c,sh);d=np.clip(dens,0,1)[...,None]*a;return sky*(1-d)+c*d
    q=1/(e+.10);cu=(X/W-.5)*q*.42+seed;cv=q*.55+seed*2
    n=fbm(cu*1.2+.25*fbm(cu*2,cv*2,3),cv*1.6,6);d=ss(.60-cloud*.2,.80-cloud*.16,n)*ss(0,.05,e)
    sky=layer(sky,d,2.6,1.,.86,.92)
    if tower:
        b=fbm(X/W*3.1+seed*3,Y/W*3.4+seed,6,2);base=fbm(X/W*1.7+seed*5,Y/W*.5+seed,2)
        top=base*tower*.52;d2=ss(-.02,.045,top*1.05-e-(b-.2)*.17)*ss(-.01,.03,e)
        sky=layer(sky,d2,3.4,1.15,.93,.95)
    sky=np.clip(sky,0,1.2)
    if t>.5:
        disc=np.sqrt((X-sunx)**2+(Y-suny)**2);c=(1-ss(W*.03,W*.034,disc))[...,None]*ss(.5,.62,t);sky=lerp(sky,lerp(P['glow'],hx('#fff0d8'),.55),c)
    # land, marched front to back
    def cx(z):return winding*(1.0*np.sin(z*.62+seed)*np.exp(-z*.02)+.02*z)+(sx-.5)*W/f*z*ss(2,34,z)
    def ht(x,z):
        dd=np.abs(x-cx(z));w=.18+.035*z;val=ss(w*.8,w*2.6+1.6,dd)
        m=fbm(x*.13+seed*1.7,z*.13+seed,8,1);b=fbm(x*.45+seed,z*.45,5)
        h=(.10*(b-.36)+.10*ss(0,w*3,dd))+val*(m**1.45*2.9*amp*(.35+.65*ss(3,16,z))*(1+far*ss(16,40,z))+b*.22)
        if rock:
            rx,rz,rw,rh=rock;u=(x-rx)/rw;v=(z-rz)/rw;rr=np.sqrt(u*u+v*v)*(.8+.45*fbm(x*.5+3,z*.5,3));lump=.72+.5*fbm(x*.42+9,z*.42,5,1)
            h=h+rh*(.80+.32*lump)*np.clip(1-rr**2.6,0,1)**.42*(1-.22*ss(-.2,.9,u))+rh*.14*(1-ss(.8,1.9,rr))
        return h-.10*river*(1-ss(w*.45,w*1.05,dd))
    zs=np.geomspace(1.3*near,70,1000).astype(F);uu=((np.arange(W)+.5)/W-.5)*W/f
    ys=np.empty((len(zs),W),F)
    Z=np.repeat(zs[:,None],W,1);XX=Z*uu[None];hh=ht(XX,Z);hh=np.maximum(hh,0);ys=hy-(hh-camh)/Z*f
    cm=np.minimum.accumulate(ys,0);idx=np.empty((H,W),int)
    for c in range(W):idx[:,c]=np.searchsorted(-cm[:,c],-np.arange(H)-.5)
    land=idx<len(zs);i=np.minimum(idx,len(zs)-1);z=zs[i];x=z*((X+.5)/W-.5)*W/f
    h=ht(x,z);ep=.012*z**.75;nx=-(ht(x+ep,z)-ht(x-ep,z))/(2*ep);nz=-(ht(x,z+ep)-ht(x,z-ep))/(2*ep);ny=np.ones_like(nx);l=np.sqrt(nx*nx+nz*nz+1);nx/=l;ny/=l;nz/=l
    S=np.array([(sx-.5)*W/f+(.35 if sx>=.4 else -.75),.30,.8]);S/=np.linalg.norm(S);dif=np.clip(nx*S[0]+ny*S[1]+nz*S[2],0,1)
    sh=np.zeros_like(h)
    for k in range(1,9):
        s=k*.22*z**.5;sh=np.maximum(sh,(ht(x+S[0]*s,z+S[2]*s)-(h+S[1]*.7*s))/(s*.35+.05))
    dif*=1-ss(0,.6,sh)
    tex=(.55*fbm(x*3,z*3+h*1.2,4)+.45*fbm(x*.7,h*4.5+z*.4,4))[...,None];tex=np.clip((tex-.5)*1.7+.5,0,1);steep=ss(.62,.86,ny)[...,None]
    alb=lerp(lerp(hx('#54463c'),hx('#a08a70'),tex),lerp(hx('#4c4630'),hx('#8e8a5c'),tex),steep*ss(.2,1,t)*.9+.05)
    lit=alb*(P['amb']*(1.35 if t<.9 else 1.05)*(.45+.55*ny[...,None])+P['sun']*dif[...,None]*(1.5+.4*t))
    # river of light
    wat=((h<=0.0)&land).astype(F);wat=cv2.GaussianBlur(wat,(0,0),.7)
    rip=(N(x*2.5,z*9,1)-.5)*26/np.sqrt(z)*W/780+(N(x*8,z*30,2)-.5)*10*W/780
    my=np.clip(2*hy-Y+rip-hy*.02,0,H-1);ref=RM(sky.astype(F),np.clip(X+rip*.6,0,W-1),my.astype(F),cv2.INTER_LINEAR)
    path=np.exp(-np.abs(X-sunx-(X.mean()-X.mean()))/(W*.2))[...,None]
    ref=lerp(ref,P['glow'],(.12+.62*t if t<.9 else .55)*(.45+.55*path)*(.75+.5*(N(x*3,z*14,3)-.5))[...,None])
    lit=lerp(lit,ref,wat[...,None]*.96)
    # air
    hz=np.exp(-np.clip(h,0,9)*1.5);fog=1-np.exp(-np.maximum(z-2.2,0)*(.022+.075*hz));fog=np.clip(fog*(1-.75*wat*(z<14)),0,.985)[...,None]
    fc=lerp(P['mid']*.45+P['low']*.55,P['glow'],np.clip(glow*1.05,0,1));fc=lerp(fc,P['low'],.15)
    if t<.2:fc=fc*.8
    lit=lerp(lit,fc,fog)
    img=np.where(land[...,None],lit,sky).astype(F)
    # bloom around the first light
    b=cv2.GaussianBlur(np.clip(img-.62,0,1),(0,0),W*.045);img=1-(1-np.clip(img,0,1))*(1-np.clip(b*(.9 if t<.9 else .25),0,1))
    img=kuwa(np.clip(img,0,1).astype(F),4)
    return img,dict(t=t,P=P,z=np.where(land,z,999),hy=hy,sun=(sunx,suny),W=W,H=H)
def over(img,col,a):a=a[...,None] if a.ndim==2 else a;return img*(1-a)+col*a
def poly(shape,pts,sc=4):
    m=np.zeros((shape[0],shape[1]),np.uint8);cv2.fillPoly(m,[np.round(np.array(pts)*16).astype(np.int32)],255,cv2.LINE_AA,4);return m.astype(F)/255
def blob(shape,cx,cy,r,p=1.):Y,X=np.mgrid[0:shape[0],0:shape[1]].astype(F);return np.exp(-(((X-cx)**2+(Y-cy)**2)/(r*r))**p)
def spline(p,n=24):
    p=np.array(p,float);q=np.vstack([p[0],p,p[-1]]);o=[]
    for i in range(1,len(q)-2):
        for u in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=q[i-1:i+3];o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o+[p[-1]])
def ledge(img,pts,M,t,grass=260,seed=1,h=26):
    H,W=img.shape[:2];P=M['P'];top=spline(pts);r=np.random.default_rng(seed)
    m=poly(img.shape,np.vstack([top,[[W+9,H+9],[-9,H+9]]]))
    Y,X=np.mgrid[0:H,0:W].astype(F);n=fbm(X/W*5,Y/W*9,5,1)
    ty=np.interp(np.arange(W),top[:,0],top[:,1])[None];dep=np.clip((Y-ty)/(H*.1),0,1)
    base=lerp(hx('#17120f'),hx('#6f6a3c'),ss(.6,1,t));c=base*(.55+.9*n[...,None])
    c=c+P['sun']*(np.exp(-dep*16)*(.3+.5*t)*(.3+n))[...,None]*np.exp(-np.abs(X-M['sun'][0])/(W*.6))[...,None]
    c=lerp(c,base*.5,dep[...,None]*.7);img=over(img,c,m);g=np.zeros((H,W),np.uint8);g2=np.zeros((H,W),np.uint8)
    for i in range(grass):
        x=r.uniform(-5,W+5);y=np.interp(x,top[:,0],top[:,1])+r.uniform(0,10);L=r.uniform(.3,1)**2*h+5;b=r.uniform(-.2,.7)*L
        q=spline([(x,y+5),(x+b*.25,y-L*.55),(x+b,y-L)],6);w=r.uniform(.8,1.7);nrm=np.linspace(w,0.1,len(q))[:,None]*[1,0]
        cv2.fillPoly(g if r.random()<.9 else g2,[np.round(np.vstack([q-nrm,(q+nrm)[::-1]])*16).astype(np.int32)],255,cv2.LINE_AA,4)
    img=over(img,base*.8,g/F(255));return over(img,lerp(base,P['sun'],.35),g2/F(255))
def traveller(img,x,y,s,M,lamp=1.,rim=1.):
    P=M['P'];f=lambda p:[(x+a*s,y+b*s) for a,b in p]
    img=1-(1-img)*(1-np.clip(blob(img.shape,x+.40*s,y-.50*s,s*.95,.55)[...,None]*hx('#ff9a45')*.62*lamp,0,1))
    body=spline([(-.02,-1),(.09,-.97),(.12,-.86),(.19,-.72),(.23,-.42),(.30,.0),(.05,.03),(-.24,.0),(-.21,-.35),(-.17,-.70),(-.10,-.87),(-.09,-.96),(-.02,-1)],8)
    m=poly(img.shape,f(body));Y,X=np.mgrid[0:img.shape[0],0:img.shape[1]].astype(F);u=(X-x)/s;v=(Y-y)/s
    fold=.5+.5*np.sin(u*20+v*4+3*np.sin(v*4));day=float(ss(.9,1,M['t']));c=lerp(lerp(hx('#1d1613'),hx('#5a3a28'),day),lerp(hx('#4a3427'),hx('#a87650'),day),(fold*.20)[...,None])
    c=c+hx('#ff9a45')*(np.exp(-np.hypot(u-.40,v+.50)/.17)*(.6+.4*fold))[...,None]*lamp
    img=over(img,c,m)
    arm=spline([(.12,-.72),(.28,-.62),(.40,-.62)],6);w=.045
    img=over(img,hx('#5a3a26'),poly(img.shape,f(np.vstack([arm-[0,w],(arm+[0,w])[::-1]]))))
    st=spline([(-.25,-1.12),(-.27,-.6),(-.25,.02)],6);img=over(img,hx('#1a1310'),poly(img.shape,f(np.vstack([st-[.012,0],(st+[.012,0])[::-1]]))))
    lan=[(.36,-.60),(.44,-.60),(.46,-.42),(.34,-.42)];img=over(img,hx('#ffd488'),poly(img.shape,f(lan))*lamp)
    img=1-(1-img)*(1-np.clip(blob(img.shape,x+.4*s,y-.5*s,s*.13,.8)[...,None]*hx('#fff0c0')*lamp,0,1));return img
def flecks(img,M,ox,oy,sc,q=1.):
    H,W=img.shape[:2];A=F([[sc,0,ox-510*sc],[0,sc,oy-1715*sc]]);m=cv2.warpAffine(tree()[...,0].copy(),A,(W,H),flags=cv2.INTER_AREA);mk=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((11,11)));tw=np.clip(m-mk*2,0,1);tw[int(oy-430*sc):]=0
    ys,xs=np.nonzero(tw>.4);r=np.random.default_rng(8)
    for c,n,a0 in(('#b06a58',900,4.2),('#e79a80',620,3.8),('#ffd2b4',260,3.)):
        g=np.zeros((H,W),np.uint8)
        for j in r.integers(0,len(xs),int(n*q)):
            o=np.array([xs[j],ys[j]])+r.normal(0,3.5,2);a=a0*r.uniform(.6,1.25);an=r.uniform(-2.2,-.9);v=np.array([np.cos(an),np.sin(an)]);k=np.array([-v[1],v[0]]);cv2.fillPoly(g,[np.round(spline([o-v*a,o+k*a*.55,o+v*a*1.2,o-k*a*.55,o-v*a],4)*16).astype(np.int32)],255,cv2.LINE_AA,4)
        img=over(img,hx(c),g/F(255)*.95)
    return img
def birds(img,L,col):
    for x,y,s in L:
        for d in(-1,1):
            q=spline([(x,y),(x+d*s*.5,y-s*.34),(x+d*s,y-s*.12)],8);n=np.linspace(s*.05,.2,len(q))[:,None]*[0,1];img=over(img,col,poly(img.shape,np.vstack([q-n,(q+n)[::-1]])))
    return img
def fin(img,name,sz=None,q=88,k=1.12,tint=None):
    img=np.clip(img,0,1)
    if name!='light':
        l=img.mean(2)[...,None];c=np.clip(l+(l-.36)*(k-1)*(1-l*.8)*1.5,0,1);img=np.clip(img*(c+.004)/(l+.004),0,1);l=img.mean(2)[...,None];img=lerp(img,l*hx('#fff0e6')*1.02,.34*(1-ss(.05,.42,l)))
        fl=hx('#15100d');img=fl+img*(1-fl)
        if tint is not None:l=img.mean(2)[...,None];img=lerp(img,np.clip(l*hx(tint)/hx(tint).mean(),0,1),.42*ss(.12,.4,l)*(1-ss(.62,.9,l)))
    r=np.random.default_rng(1);g=r.normal(0,.007,img.shape[:2])[...,None];o=(np.clip(img+g,0,1)*255).astype(np.uint8)
    if sz:o=cv2.resize(o,sz,interpolation=cv2.INTER_AREA)
    cv2.imwrite('art/'+name+'.jpg',o[...,::-1],[1,q]);print(name)
def town(img,M,ox,oy,s,t):
    r=np.random.default_rng(12);P=M['P'];hs=[]
    for i in range(26):
        u=r.uniform(-1,1);hs.append((oy+s*(.34*u*u-.30*(1-abs(u))+r.uniform(-.05,.20)),ox+u*s,r.uniform(.10,.2)*s,r.uniform(.10,.19)*s))
    for y,x,w,h in sorted(hs):
        hz=.42 if t<.9 else .34
        front=lerp(hx('#2a201a'),hx('#c8a77e'),ss(.5,1,t));side=lerp(front,P['sun'],.42 if t<.9 else .6)
        front,side=[lerp(c,P['low']*.5+P['mid']*.5,hz*.45) for c in(front,side)]
        img=over(img,front,poly(img.shape,[(x,y),(x+w,y),(x+w,y+h*1.7),(x,y+h*1.7)]));img=over(img,side,poly(img.shape,[(x+w,y),(x+w*1.35,y+h*.06),(x+w*1.35,y+h*1.7),(x+w,y+h*1.7)]))
        img=over(img,lerp(front,P['sun'],.35),poly(img.shape,[(x-1,y-2),(x+w*1.36,y-2),(x+w*1.36,y+1.5),(x-1,y+1.5)]))
        if r.random()<.5 and t<.9:img=over(img,hx('#ffb45e'),poly(img.shape,[(x+w*.4,y+h*.3),(x+w*.6,y+h*.3),(x+w*.6,y+h*.65),(x+w*.4,y+h*.65)]))
    return img
def tree():
    if os.path.exists('art/_tree.npy'):return np.load('art/_tree.npy').astype(F)/255
    a=cv2.imread('../kit/asleep.jpg').astype(F)/255;L=cv2.GaussianBlur(a.mean(2),(0,0),.8);H,W=L.shape
    row=cv2.GaussianBlur(np.repeat(np.percentile(L,88,axis=1)[:,None],W,1).astype(F),(0,0),30)
    s4=cv2.resize(L,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);c=cv2.morphologyEx(s4,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(47,47)));c=cv2.resize(cv2.GaussianBlur(c,(0,0),9),(W,H))
    Y,X=np.mgrid[0:H,0:W].astype(F);k=ss(1000,1250,Y);bg=c*(1-k)+row*k;q=L/bg;m=1-ss(.60,.80,q)
    m*=1-((((X-255)/82)**2+((Y-1110)/108)**2)<1)*(X<330)*(Y<1200)
    core=((L>.45)&(np.hypot(X-500,Y-1540)<75))|((Y>1330)&(Y<1720)&(X>350)&(X<680));m=np.where(core,1,m)
    op=cv2.morphologyEx(m.astype(F),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)));op=np.minimum(m,cv2.dilate(op,np.ones((9,9))));kk=ss(1330,1420,Y)
    m=m*(1-kk)+op*kk;m[1735:]=0
    r=np.random.default_rng(4);S=np.zeros((H,W),F)
    for tr in ([(480,1340,60),(408,1160,64),(385,1040,50),(338,950,52),(284,865,44),(282,760,41),(302,640,35),(318,500,27),(326,400,18),(336,300,8)],
               [(590,1150,62),(642,1010,58),(684,920,48),(664,810,44),(640,730,43),(676,655,40),(750,590,36),(810,500,28),(850,410,16),(868,350,7)],
               [(560,1200,84),(520,1050,76),(484,920,80),(476,800,66),(512,690,58),(520,580,52),(496,490,46),(470,400,34),(450,300,22),(440,200,10)]):
        q=spline(tr,40)
        for x,y,w in q:cv2.circle(S,(int(x*16),int(y*16)),int(w*16*.97),1.,-1,cv2.LINE_AA,4)
    S=cv2.GaussianBlur(S,(0,0),1.6);S=ss(.35,.65,S+(fbm(X/90,Y/90,3)-.5)*.5*(S>.03)*(S<.98));m=np.maximum(m,S)
    m=m*(1-ss(1545,1570,Y)*((X>705)|(X<325)))*(1-ss(1640,1730,Y+90*(fbm(X/80,Y/200,3)-.5)))
    n,lab,st,_=cv2.connectedComponentsWithStats((m>.35).astype(np.uint8));keep=np.isin(lab,[i for i in range(1,n) if st[i,4]>260 or st[i,1]<560]);m=m*cv2.dilate(keep.astype(np.uint8),np.ones((3,3)))
    # fill dark-sky holes in thick wood
    f=cv2.morphologyEx(m.astype(F),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));m=np.maximum(m,f*.95)
    tx=np.clip(L/np.maximum(cv2.GaussianBlur((L*m).astype(F),(0,0),22)/np.maximum(cv2.GaussianBlur(m.astype(F),(0,0),22),.05),.03),0,2.2)
    o=np.dstack([m,tx/2.2]).astype(F);np.save('art/_tree.npy',(np.clip(o,0,1)*255).astype(np.uint8));return o
LIMB=dict(wis=[(490,1430),(455,1290),(417,1160),(385,1040),(345,950),(275,868),(272,760),(305,610),(322,450)])
def putree(img,M,ox,oy,sc,awake=1.,haze=0.,leaves=1):
    """tree picture is 1021 x 2215; (ox,oy) is where its trunk foot (510,1715) stands"""
    P=M['P'];H,W=img.shape[:2];A=F([[sc,0,ox-510*sc],[0,sc,oy-1715*sc]]);tr=cv2.warpAffine(tree(),A,(W,H),flags=cv2.INTER_AREA if sc<.5 else cv2.INTER_LINEAR);m,tx=tr[...,0],tr[...,1]*2.2
    Y,X=np.mgrid[0:H,0:W].astype(F);sx,sy=M['sun'];vx=sx-X;vy=sy-Y;l=np.sqrt(vx*vx+vy*vy)+1
    d=11*sc+1;mk=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((max(3,int(13*sc)),)*2));mk=cv2.GaussianBlur(mk,(0,0),2*sc+.3);sh=RM(mk,X+vx/l*d,Y+vy/l*d,cv2.INTER_LINEAR);rim=np.clip(mk-sh,0,1)*m;prox=np.exp(-l/(W*.9))
    bark=lerp(hx('#1a1310'),hx('#5a4033'),np.clip((tx-.55)*.75,0,1)[...,None]);bark=bark+P['sun']*(np.clip(tx-1,0,1)*.28*prox)[...,None]
    top=(1-ss(300,1000,(Y-oy)/sc+1715))[...,None];bark=lerp(bark,P['mid'],.30*top+haze)
    c=bark+lerp(P['sun'],P['glow'],.4)*(rim*(.12+.85*prox))[...,None]
    if awake:
        p=spline(LIMB['wis'][:6],10)*sc+[ox-510*sc,oy-1715*sc];w=np.zeros((H,W),F)
        for i,(x,y) in enumerate(p):cv2.circle(w,(int(x),int(y)),int((62-18*i/len(p))*sc),1.,-1)
        w=cv2.GaussianBlur(w,(0,0),16*sc+.5)*m*awake;hot=np.clip(tx-.72,0,1.3)[...,None]
        c=lerp(c,hx('#4a2413')+hx('#ffab4c')*hot*1.25,(w*.93)[...,None]);cx,cy=ox-10*sc,oy-175*sc
        c=c+hx('#ffb45a')*(np.exp(-np.hypot(X-cx,(Y-cy)*.7)/(70*sc))*(.35+tx*.5))[...,None]*awake
    img=over(img,np.clip(c,0,1),m)
    if awake and leaves:
        r=np.random.default_rng(5);p=spline(LIMB['wis'][1:7],14)*sc+[ox-510*sc,oy-1715*sc]
        img=1-(1-img)*(1-np.clip(cv2.GaussianBlur(w,(0,0),45*sc)[...,None]*hx('#ff9a45')*.7,0,1));sp=[]
        for i in list(range(12,len(p)-22,5))+list(range(len(p)-34,len(p)-6,3)):
            t=p[i+1]-p[i-1];t/=np.hypot(*t);n=np.array([-t[1],t[0]])
            for sd in(-1,1):
                b=p[i]+n*sd*40*sc;L=r.uniform(50,135)*sc;e=b+(n*sd*r.uniform(.5,1)+[0,-r.uniform(.2,.9)])*L;sp.append((spline([b,b+(n*sd*.6+[0,-.1])*L*.5,e],10),L))
        for q,_ in sp:
            nn=np.linspace(5*sc,1*sc,len(q))[:,None]*[1,.4];img=over(img,hx('#3a2216'),poly(img.shape,np.vstack([q-nn,(q+nn)[::-1]])))
        sd_=np.array([sx,sy])
        for lay,(c,cnt,sprd) in enumerate([('#5a3216',46,.50),('#935820',40,.46),('#c98431',30,.42),('#f0b552',18,.38),('#ffe3a2',8,.36)]):
            g=np.zeros((H,W),np.uint8)
            for q,L in sp:
                R0=(24+.32*L/sc)*sc;o0=q[-1]
                for _ in range(cnt):
                    v0=r.normal(0,1,2);v0/=np.hypot(*v0);o=o0+v0*R0*np.sqrt(r.random())*[1.15,.8]*(sprd*2)+np.array([.25,-.5])*lay*R0*.16;an=r.uniform(-.9,.9)+(0 if r.random()<.5 else 3.14);a=r.uniform(8,15)*sc;v=np.array([np.cos(an),np.sin(an)]);k=np.array([-v[1],v[0]])
                    cv2.fillPoly(g,[np.round(spline([o-v*a,o+k*a*.45,o+v*a,o-k*a*.45,o-v*a],4)*16).astype(np.int32)],255,cv2.LINE_AA,4)
            img=over(img,hx(c),g/F(255)*.97)
    return img
def tube(img,pts,rad,M,dark='#2a1a10',lite='#a8713c',sunv=(1,-.2),n=26):
    q=spline(pts,30);t=np.gradient(q,axis=0);t/=np.hypot(t[:,0],t[:,1])[:,None]+1e-6;nn=np.stack([-t[:,1],t[:,0]],1);r=np.interp(np.linspace(0,1,len(q)),np.linspace(0,1,len(rad)),rad)
    o=(np.clip(img,0,1)*255).astype(F);sv=np.array(sunv)/np.hypot(*sunv);G=np.random.default_rng(2).random((len(q)//6+3,n)).astype(F);G=cv2.resize(G,(n,len(q)),interpolation=cv2.INTER_CUBIC);D,L=hx(dark),hx(lite)
    for j in range(n):
        a,b=-1+2*j/n,-1+2*(j+1)/n;m=(a+b)/2
        for i in range(len(q)-1):
            d=float((nn[i]*m)@sv)+.35*np.sqrt(1-m*m);k=np.clip(.12+.75*max(d,0)+.35*(G[i,j]-.5),0,1);c=D+(L-D)*k+M['P']['glow']*max(d-.72,0)*1.7
            cv2.fillConvexPoly(o,np.round(np.array([q[i]+nn[i]*a*r[i],q[i+1]+nn[i+1]*a*r[i+1],q[i+1]+nn[i+1]*(b+.03)*r[i+1],q[i]+nn[i]*(b+.03)*r[i]])*16).astype(np.int32),[float(min(v,1)*255) for v in c],cv2.LINE_AA,4)
    return o/255
def staff(img,x,y,h,M,lean=.05):
    """foot at x,y"""
    f=lambda p:[(x+(a+lean*-b)*h,y+b*h) for a,b in p];w=.020*h
    img=tube(img,f([(0,0),(.006,-.25),(-.008,-.5),(0,-.74),(.004,-.86),(.045,-.965),(.125,-.995),(.195,-.945),(.215,-.86),(.185,-.795),(.135,-.785)]),[w*.8,w,w*1.05,w*1.1,w*1.05,w*.95,w*.85,w*.7,w*.45],M)
    for b in(-.60,-.578,-.556,-.534):img=tube(img,f([(-.024,b+.012),(0,b),(.024,b-.008)]),[w*.5,w*.62,w*.5],M,'#3a1c10','#d8793a',n=10)
    return img
def chest(img,x,y,s,M):
    f=lambda p:[(x+a*s,y+b*s) for a,b in p];P=M['P'];img=over(img,hx('#120d0a'),np.clip(blob(img.shape,x,y,s*.62,1.5)*(np.mgrid[0:img.shape[0],0:img.shape[1]][0]>y-s*.1),0,1)*.8)
    img=1-(1-img)*(1-np.clip(blob(img.shape,x,y-.52*s,s*.8,.6)[...,None]*hx('#ff9a45')*.85,0,1))
    lid=spline([(-.50,-.60),(-.46,-.86),(-.2,-1.0),(.2,-1.0),(.46,-.86),(.52,-.60)],10);img=over(img,hx('#3a2417'),poly(img.shape,f(np.vstack([lid,[[.5,-.52],[-.48,-.52]]]))))
    for a in(-.34,0,.34):img=over(img,hx('#7a4a26'),poly(img.shape,f([(a-.035,-.55),(a-.03,-.98),(a+.03,-.98),(a+.035,-.55)])))
    img=over(img,hx('#ffe3a0'),poly(img.shape,f(spline([(-.47,-.50),(0,-.60),(.49,-.50),(.44,-.40),(-.44,-.40)],8))))
    body=spline([(-.5,-.44),(-.47,-.05),(-.42,.02),(.42,.02),(.47,-.05),(.5,-.44)],8);img=over(img,hx('#4b2f1d'),poly(img.shape,f(body)))
    for b in(-.29,-.15):img=over(img,hx('#23150d'),poly(img.shape,f([(-.48,b),(.48,b),(.48,b+.012),(-.48,b+.012)])))
    for a in(-.34,0,.34):img=over(img,hx('#9a6333'),poly(img.shape,f([(a-.035,-.44),(a+.035,-.44),(a+.032,.02),(a-.032,.02)])))
    return over(img,hx('#ffc873'),poly(img.shape,f([(-.5,-.45),(.5,-.45),(.5,-.425),(-.5,-.425)])))
def home(t,name):
    img,M=world(t,hor=.545,sx=.70,seed=1.3,camh=1.0,cloud=.34 if t<.9 else .5,tower=.38 if t<.9 else .5,amp=.75)
    img=town(img,M,205,918,140,t)
    if t<.9: # the stable below the town, light inside
        img=1-(1-img)*(1-np.clip(blob(img.shape,262,1000,95,.6)[...,None]*hx('#ff9a45')*.9,0,1))
        img=over(img,hx('#ffd894'),poly(img.shape,spline([(248,1014),(248,996),(262,984),(276,996),(276,1014)],8)))
    img=ledge(img,[(-10,1230),(180,1205),(380,1240),(560,1195),(700,1135),(790,1115)],M,t,520)
    img=traveller(img,640,1168,128,M,1 if t<.9 else .3);fin(img,name)
def mist(w,h,seed):
    Y,X=np.mgrid[0:h,0:w].astype(F);u=np.abs(X/w*2-1);v=np.abs(Y/h*2-1);d=(u**3.2+v**3.2)**(1/3.2);n=fbm(X/w*1.3+seed,Y/w*2.0+seed*2,5)
    return 1-ss(.62,.98,d+(n-.5)*.62)
def tilep(name,t,w,h,seed,fn,**k):
    img,M=world(t,W=w,H=h,seed=seed,**k);img=fn(img,M);Y=np.mgrid[0:h,0:w][0]/h
    a=mist(w,h,seed);dk=hx('#120d0b') if t<.9 else hx('#fff3dc');img=lerp(img,dk,(.80*ss(.50,.86,Y))[...,None])
    o=np.dstack([np.clip(img,0,1)[...,::-1],a]);cv2.imwrite('art/'+name+'.webp',(o*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]);print(name)
def tiles(t,sfx):
    L=.0 if t>.9 else 1.
    def fy(i,M):return i
    def bib(i,M):
        h,w=i.shape[:2];i=ledge(i,[(-9,h*.60),(w*.5,h*.54),(w+9,h*.62)],M,t,50,8,10);k=w*.30;cx,cy=w*.5,h*.60;f=lambda p:[(cx+a*k,cy+b*k) for a,b in p]
        i=1-(1-i)*(1-np.clip(blob(i.shape,cx,cy-k*.4,k*1.3,.7)[...,None]*hx('#ffa24d')*(.75 if L else .25),0,1))
        for d in(-1,1):
            pg=spline([(0,-.10),(.28*d,-.30),(.66*d,-.26),(1.02*d,-.12)],10);bt=spline([(1.16*d,.20),(.72*d,.04),(.30*d,.02),(0,.24)],10)
            i=over(i,hx('#3a2015'),poly(i.shape,f(np.vstack([pg+[.03*d,.05],bt+[.03*d,.09]]))));i=over(i,hx('#fff0cb') if d>0 else hx('#f3cf94'),poly(i.shape,f(np.vstack([pg,bt]))))
            for q in np.linspace(.2,.8,6):
                y0=lerp(pg[4:-5],bt[::-1][4:-5],q);i=over(i,hx('#8a5a34'),poly(i.shape,f(np.vstack([y0-[0,.008],(y0+[0,.008])[::-1]])))*.55)
        return i
    def ser(i,M):
        h,w=i.shape[:2];i=ledge(i,[(-9,h*.62),(w*.4,h*.50),(w*.62,h*.46),(w+9,h*.6)],M,t,60,3,12)
        for a,b,s in((.60,.47,.34),(.30,.60,.2),(.40,.62,.2),(.75,.58,.2),(.84,.62,.2)):i=traveller(i,w*a,h*b,h*s,M,(.8 if L else .2) if s>.3 else 0)
        return i
    def sha(i,M):
        h,w=i.shape[:2];i=ledge(i,[(-9,h*.62),(w*.5,h*.58),(w+9,h*.64)],M,t,60,4,12);i=traveller(i,w*.42,h*.62,h*.46,M,1 if L else .3);return traveller(i,w*.70,h*.63,h*.42,M,0)
    tilep('t_foryou'+sfx,t,400,350,4.1,fy,hor=.50,sx=.28,camh=.7,amp=1.3,cloud=.5,tower=.2,rock=(2.2,13,3.1,3.6))
    tilep('t_bible'+sfx,t,280,230,2.,bib,hor=.5);tilep('t_sermons'+sfx,t,280,230,5.,ser,hor=.5,sx=.4,cloud=.4,tower=.2)
    tilep('t_share'+sfx,t,420,200,6.,sha,hor=.55,sx=.25,cloud=.4,tower=.1)
if __name__=='__main__':
    for n in sys.argv[1:]:
        if n=='home':home(.17,n)
        if n=='light':home(1.,n)
        if n=='tilesd':tiles(.33,'')
        if n=='tilesl':tiles(1.,'_l')
        if n=='verse':
            img,M=world(.38,hor=.66,sx=.24,seed=4.1,camh=.9,amp=1.1,cloud=.42,tower=.22,near=1.6,rock=(3.0,15,4.9,6.6));H,W=img.shape[:2]
            img=ledge(img,[(-10,1330),(200,1350),(420,1320),(600,1300),(790,1255)],M,.38,420,2);img=traveller(img,200,1360,105,M);img=birds(img,[(250,820,13),(290,800,9),(215,790,8)],hx('#1a1210'));fin(img,n)
        if n=='journey':
            img,M=world(.62,hor=.36,sx=.60,seed=2.2,camh=2.0,amp=1.0,cloud=.55,tower=.5,winding=1.25)
            img=putree(img,M,168,890,.25,1,.04,1);img=flecks(img,M,168,890,.25,.18);img=town(img,M,655,790,95,.62)
            img=ledge(img,[(-10,1290),(150,1262),(330,1330),(520,1400),(680,1370),(790,1330)],M,.62,520,3)
            img=staff(img,150,1300,330,M);img=chest(img,570,1090,135,M);img=traveller(img,640,1400,165,M);fin(img,n,k=1.4,tint='#ff9a78')
        if n=='tree':
            img,M=world(.84,hor=.735,sx=.80,seed=5.2,camh=1.5,amp=.8,cloud=.55,tower=.55,sunh=.035,gw=.7,sk=.42)
            img=putree(img,M,390,1312,.7639);img=flecks(img,M,390,1312,.7639,.7);img=ledge(img,[(-10,1375),(130,1345),(270,1300),(390,1290),(520,1303),(660,1345),(790,1362)],M,.74,620,5);fin(img,n,k=1.12,tint='#ffa873')
        if n=='item':
            img,M=world(.70,hor=.545,sx=.64,seed=3.4,camh=1.6,amp=1.,cloud=.5,tower=.45,sunh=.10)
            img=ledge(img,[(-10,1105),(200,1062),(400,1050),(600,1085),(790,1130)],M,.7,520,6);img=staff(img,330,1085,900,M,.07);fin(img,n,k=1.35,tint='#ff7f70')
