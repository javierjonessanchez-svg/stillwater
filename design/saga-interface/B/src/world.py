from eng import *
from PIL import ImageDraw,ImageFilter
W,H=780,1688;N=2048;EX=110.;ZM=220.   # map covers x -110..110, z 0..220
gx,gz=np.meshgrid(np.linspace(-EX,EX,N),np.linspace(0,ZM,N))
def bump(x0,z0,rx,rz,p=2.):
    r=np.sqrt(((gx-x0)/rx)**2+((gz-z0)/rz)**2);return np.exp(-r**p)
def rock(h,amt,seed,f=.05):
    r=fbm(gx*f,gz*f,8,seed,True);e=fbm(gx*f*.6,gz*f*.6,5,seed+20)
    hh=h*(1+amt*(r-.55)*1.3+amt*.6*e)
    t=2.6+1.5*fbm(gx*.02,gz*.02,2,seed+40);k=hh/t;fr=k-np.floor(k)       # ledges
    return .55*hh+.45*(np.floor(k)+ss(.25,.85,fr))*t
@nb.njit(inline='always')
def smp(T,x,z):
    u=(x+110.)/220.*(2047);v=z/220.*2047
    if u<0 or v<0 or u>=2046 or v>=2046:return -3.
    i=int(u);j=int(v);a=u-i;b=v-j
    return (T[j,i]*(1-a)+T[j,i+1]*a)*(1-b)+(T[j+1,i]*(1-a)+T[j+1,i+1]*a)*b
@nb.njit
def march(T,ox,oy,oz,dx,dy,dz,mx):
    t=.6;pt=t
    while t<230:
        y=oy+dy*t
        if y>mx and dy>0:return -1.
        h=smp(T,ox+dx*t,oz+dz*t)
        if y<h:
            a=pt;b=t
            for _ in range(7):
                m=(a+b)/2
                if oy+dy*m<smp(T,ox+dx*m,oz+dz*m):b=m
                else:a=m
            return b
        pt=t;t+=max(.02,min(1.2,.30*(y-h)))+t*.0012
    return -1.
@nb.njit(parallel=True)
def trace(T,cam,f,hy,L,mx,rip):
    # returns depth, shade, shadow, world pos, water flag, reflected depth
    O=np.zeros((1688,780,9))
    for py in nb.prange(1688):
        for px in range(780):
            dx=(px-390)/2/f;dy=(hy*2-py)/2/f;dz=1.;n=np.sqrt(dx*dx+dy*dy+1);dx/=n;dy/=n;dz/=n
            ox,oy,oz=cam;t=march(T,ox,oy,oz,dx,dy,dz,mx);wat=0.;tw=0.
            tt=(oy/-dy) if dy<-1e-5 else 1e9
            if t<0 and tt<230 or t>tt:
                wat=1.;tw=tt;ox+=dx*tt;oy=.004;oz+=dz*tt
                sc=1./(1+tt*.05);nx=rip*sc*(vn(ox*2.2,oz*7.,3)+.6*vn(ox*5.,oz*15.,4));nz=rip*1.6*sc*(vn(ox*1.6+9,oz*8.,5)+.6*vn(ox*4,oz*18.,6))
                dy=abs(dy)+abs(nz)*.8;dx+=nx;m=np.sqrt(dx*dx+dy*dy+dz*dz);dx/=m;dy/=m;dz/=m
                t=march(T,ox,oy,oz,dx,dy,dz,mx)
            O[py,px,5]=wat;O[py,px,6]=tw;O[py,px,7]=dx;O[py,px,8]=dy
            if t<0:O[py,px,0]=-1;continue
            x=ox+dx*t;z=oz+dz*t;y=smp(T,x,z);e=.11+t*.0016
            a=(smp(T,x-e,z)-smp(T,x+e,z));c=(smp(T,x,z-e)-smp(T,x,z+e));b=2*e;m=np.sqrt(a*a+b*b+c*c);a/=m;b/=m;c/=m
            s=a*L[0]+b*L[1]+c*L[2]
            sh=1.
            if s>0:
                u=.5
                while u<60:
                    q=(y+L[1]*u)-smp(T,x+L[0]*u,z+L[2]*u)
                    if q<0:sh=0.;break
                    sh=min(sh,6*q/u);u+=max(.25,q*.4)
            O[py,px,0]=t;O[py,px,1]=max(0.,s)*sh;O[py,px,2]=b*.5+.5;O[py,px,3]=x;O[py,px,4]=y
            if True:O[py,px,8]=z
    return O
PY,PX=np.mgrid[0:H,0:W]/2.
def sky(dy_px,hy,pal,seed,px=PX,cl=.55,sun=None):
    # dy_px: pixels above the horizon
    e=np.clip(dy_px/hy,0,1.2)
    c=fbm(px*.0042,(e*hy)*.013+seed,6,seed);c2=fbm(px*.009+4,(e*hy)*.030,5,seed+9)
    t=np.clip(e*1.02+.16*c*ss(0,.25,e)*cl/.55,0,1)
    col=ramp(t**.72,pal['sky'])
    lit=ss(.02,.34,c+.35*c2)*ss(.02,.25,e)
    lit=post(lit,3,.3)*.6+lit*.4
    col=col+lit[...,None]*cl*(hexc(pal['cloud'])-col)*np.clip(1.15-e*.65,0,1)[...,None]
    if sun:
        d=np.hypot((px-sun[0])/1.5,(dy_px-sun[1]));col+=(np.exp(-d/70)*.55+np.exp(-d/190)*.35)[...,None]*hexc(pal['sun'])*sun[2]
    return col
def render(T,cam,f,hy,L,pal,lamp,seed,out,rip=.05,fog=.011,sun=None,kr=5,cl=.55,after=None):
    L=np.array(L,float);L/=np.linalg.norm(L);O=trace(T,cam,f,hy,L,T.max(),rip)
    t,s,up,x,y,wat,tw=[O[...,i] for i in range(7)];z=O[...,8];hit=t>0
    dypx=np.where(wat>0,np.clip(np.where(hit,0,O[...,8]*f*1.0),0,hy),hy-PY);pxs=np.where(wat>0,PX+O[...,7]*0+ (O[...,7]*f+195-PX)*.9,PX)
    S=sky(dypx,hy,pal,seed,pxs,cl,sun)
    tex=fbm(x*1.1,y*2.6+z*.7,4,seed+50)
    l=pal['amb']*up+pal['key']*s+.10*tex*(.4+s)
    l=post(np.clip(l,0,1),5,.25)*.7+l*.3
    c=ramp(l,pal['rock'])
    c+= (post(s,3,.3)*.75)[...,None]*hexc(pal['keyc'])*pal['kw']
    if lamp:
        lx,ly,lz,pw=lamp;d2=(x-lx)**2+(y-ly)**2+(z-lz)**2
        g=pw/(1+d2*1.3)*(.55+.45*np.clip(tex*2+.6,0,1));c+=(g*hit)[...,None]*hexc('#ff9a3c')*1.3
    F=1-np.exp(-np.maximum(t+tw,0)*fog*(1+1.5*np.exp(-np.maximum(y,0)/7.)));F=np.clip(F,0,1)*pal['fogm']
    fc=ramp(np.clip(np.maximum(y,0)/90,0,1),pal['fog'])
    if sun: fc=fc+np.exp(-np.abs(PX-sun[0])/130)[...,None]*hexc(pal['sun'])*.16*sun[2]
    c=c*(1-F[...,None])+fc*F[...,None]
    c=np.where(hit[...,None],c,S)
    fr=np.clip(1-np.maximum(PY-hy,0)/(H/2-hy),0,1);k=pal['wat0']+(pal['wat1']-pal['wat0'])*fr**2.2
    c=np.where((wat>0)[...,None],c*k[...,None]+hexc(pal['watc'])*(1-k[...,None])*pal['wm'],c)
    # mist lying on the far water
    m=np.exp(-((PY-hy-2)/pal['mh'])**2)*(.55+.6*fbm(PX*.010,PY*.05,4,seed+3))*pal['mist'];m=np.clip(m,0,1)*np.where(hit&(wat==0)&(t<26),0,1);m=blur(m,3)
    c=c*(1-m[...,None])+hexc(pal['mistc'])*m[...,None]
    c=np.clip(c,0,1);c=kuwa(c,kr)
    if after:c=after(c)
    c+=(np.random.default_rng(1).normal(0,.006,c.shape[:2]))[...,None]
    Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(out,quality=91);return O
DARK=dict(sky=['#c98f5c','#8f6a4d','#5c4a3d','#3a302a','#211b18','#15110f'],cloud='#8a715c',sun='#ffb066',amb=.31,key=.74,rock=['#0b0807','#17110e','#2a211b','#463a30','#6d5c4c','#9b856e'],keyc='#d9a06a',kw=.34,fog=['#8a6a50','#5a4a3e','#3a302a'],fogm=.86,wat0=.16,wat1=.80,watc='#0a0706',wm=1,mist=.75,mh=13,mistc='#a47c5c')
DAY=dict(sky=['#ffe3b4','#f6d9b4','#e6d6bf','#d3d2c2','#c2c8bb','#b3bdb2'],cloud='#fff6e4',sun='#ffcf86',amb=.30,key=.74,rock=['#4a3526','#6b4a33','#94694a','#be9067','#e2c195','#f7e2bd'],keyc='#ffe2ae',kw=.10,fog=['#f3dab4','#e4d5bd','#d3d2c2'],fogm=.68,wat0=.70,wat1=.93,watc='#8f8a74',wm=1,mist=.7,mh=15,mistc='#fff0d2')
def glow(c,x,y,r,a,col='#ff9a3c'):
    d=np.hypot(PX-x,PY-y);return c+(a*np.exp(-(d/r)**1.2))[...,None]*hexc(col)
def poly(c,pts,col,a=1,bl=0):
    m=Image.new('L',(W*2,H*2),0);ImageDraw.Draw(m).polygon([(p[0]*4,p[1]*4) for p in pts],fill=255);m=m.resize((W,H),Image.LANCZOS)
    m=np.asarray(m)/255.
    if bl:m=blur(m,bl)
    m=(m*a)[...,None];return c*(1-m)+hexc(col)*m
def streak(c,x,y0,y1,w,a,seed=3,col='#ffab4e'):
    t=np.clip((PY-y0)/(y1-y0),0,1);on=(PY>y0)&(PY<y1);j=fbm(PY*.5,PY*0+seed,3,seed)*w*1.4
    m=np.exp(-(np.abs(PX-x-j*t**.5)/(w*(.5+1.1*t)))**2)*ss(-.25,.25,fbm(PX*.05,PY*.42,3,seed+4)+.10-.25*t)*(1-t)**1.1*on
    return c+(a*m)[...,None]*hexc(col)
def shelter(c,x,y,s,day):
    # a low stone shelter with a hay roof and lamplight inside
    P=lambda *q:[(x+a*s,y+b*s) for a,b in q]
    D=['#1a110c','#2c1f16','#120b08','#4a3323'] if not day else ['#8a6a48','#b08d62','#6b4c30','#d9ba88']
    if not day:c=glow(c,x-2*s,y-12*s,34*s,.42);c=glow(c,x,y+2*s,70*s,.14)
    c=poly(c,P((-31,2),(-30,-20),(-24,-23),(22,-24),(30,-20),(32,2)),D[0]);c=poly(c,P((10,2),(11,-23),(30,-20),(32,2)),D[2])
    c=poly(c,P((-17,2),(-16,-15),(-9,-18.5),(0,-18),(6,-14),(7,2)),'#ffb554' if not day else '#7a4a20')
    c=poly(c,P((-11,2),(-10,-11),(-4,-13),(1,-10),(1,2)),'#ffeab8' if not day else '#ffcf7a',1,2)
    c=poly(c,P((-12,2),(-9,-3.2),(-1,-3.2),(2,2)),'#3a1d0c')           # the manger, only a shape
    c=poly(c,P((-10.5,-3),(-6,-5.4),(-1,-3)),'#fff6d8',.95)
    c=poly(c,P((-38,-18),(-27,-27),(-4,-33),(20,-30),(37,-17),(20,-21),(-6,-24),(-24,-20)),D[1])
    c=poly(c,P((-38,-18),(-27,-27),(-4,-33),(-3,-31),(-26,-24.5)),D[3])
    if not day:c=glow(c,x-4*s,y-6*s,11*s,.5,'#ffc777')
    return c
def walker(c,x,y,s,day=False,side=1):
    P=lambda *q:[(x+a*s*side,y+b*s) for a,b in q]
    c=glow(c,x+7*s*side,y-15*s,20*s,.55);c=glow(c,x+7*s*side,y-15*s,60*s,.16)
    c=poly(c,P((-4.6,0),(-3.6,-12),(-2.6,-17),(-1.6,-20),(-.2,-22.4),(1.6,-22),(2.6,-20),(2.2,-18),(3.4,-14),(4.6,0)),'#160d08')
    c=poly(c,P((1.6,-22),(2.6,-20),(2.2,-18),(3.4,-14),(4.6,0),(3,0),(2,-13),(1.2,-18)),'#b8652a')
    c=poly(c,P((2,-15.6),(7,-17.4),(7,-16.4),(2.6,-14)),'#3a2012')
    c=poly(c,P((5.6,-15.8),(7,-17.2),(8.6,-15.8),(8.3,-11.8),(6,-11.8)),'#fff0c0',1,1);return glow(c,x+7*s*side,y-13.8*s,5*s,.8,'#ffcf80')
def home():
    base=bump(46,92,40,42,3)*46+bump(20,128,24,30)*44+bump(-62,120,38,46,2.4)*40+bump(-28,170,36,26)*34+bump(70,170,60,40)*70
    T=rock(base,.62,3)-1.4
    spit=bump(9.5,17.5,9.5,2.6,2.6)*1.9+bump(-14,30,9,3)*1.6;T=np.maximum(T,spit*(1+.35*fbm(gx*.5,gz*.7,5,8))+.10*fbm(gx*2,gz*2,4,9)-.75)
    return T
def vers():
    base=bump(8,70,20,17,5)*64+bump(31,84,20,20,4)*40+bump(-40,120,28,30,3)*30+bump(-14,175,60,20)*22+bump(75,150,40,40)*46
    T=rock(base,.50,31,.06)-1.2
    sp=bump(-6.5,16,8.5,2.4,2.6)*1.75;return np.maximum(T,sp*(1+.35*fbm(gx*.5,gz*.7,5,18))+.08*fbm(gx*2,gz*2,4,19)-.7)
if __name__=='__main__':
    import sys
    T=home();C=(0.,1.7,0.);f=520.;hy=420.
    k=np.unravel_index(np.argmin((gx-3.4)**2+(gz-16.6)**2),gx.shape);yy=hy+(1.7-max(T[k],0))/16.6*f;xx=195+3.4/16.6*f;print(T[k],xx,yy)
    def A(day):
        def a(c):
            c=kuwa(np.ascontiguousarray(shelter(c,xx,yy+2,.9,day)),3)
            if not day:c=streak(c,xx-5,yy+12,yy+150,13,1.0)
            return c
        return a
    render(T,C,f,hy,(-.75,.42,.25),DARK,(3.2,.8,16.0,1.6),4,'img/home.jpg',sun=(95,16,.55),after=A(0))
    render(T,C,f,hy,(-.62,.62,-.25),DAY,None,4,'img/homeL.jpg',sun=(95,30,.42),after=A(1),cl=.75,fog=.0075)
    V=vers();hy=560.;C=(0.,1.7,0.);wx,wz=-4.6,15.6
    k=np.unravel_index(np.argmin((gx-wx)**2+(gz-wz)**2),gx.shape);yy=hy+(1.7-max(V[k],0))/wz*f;xx=195+wx/wz*f;print(V[k],xx,yy)
    b=lambda c:streak(walker(c,xx,yy+1,1.35),xx+10,yy+16,yy+190,8,1.0,7)
    render(V,C,f,hy,(-.80,.40,.20),DARK,(wx+.2,.9,wz-.2,.9),12,'img/verse.jpg',sun=(70,22,.75),after=b,rip=.045)
    render(V,(-14.,7.,2.),f,640.,(-.80,.40,.20),DARK,None,40,'img/item.jpg',sun=(250,150,.6),rip=.045,fog=.016)
    render(T,(-22.,5.,34.),f,330.,(-.75,.42,.25),DARK,None,23,'img/journey.jpg',sun=(330,30,.7),fog=.014)
