from eng import *
import sys
S=2
WOOD=['#0d0907','#1c130e','#2f2118','#4a3527','#71543c','#a5815d']
WOODL=['#7a5230','#a87544','#c99860','#dfb67e','#f0d3a2','#fff0d0']
STONE=['#0f0a07','#201812','#382b21','#524033','#78614d','#b59a80']
STONEL=['#a08c74','#c4b196','#dccdb3','#ece1cc','#f7f0e1','#fffdf6']
BRON=['#130c07','#2a1a0f','#4a2f1a','#75502d','#a97c48','#ecc188']
BRONL=['#8a5a2a','#b57d3f','#d4a05a','#e9c07f','#f7dcab','#fff4d8']
LEA=['#100b08','#211710','#38271a','#523a26','#77583b','#a98560']
LEAL=['#7d5836','#a87c50','#c79c6e','#dcb88c','#eed3ac','#fbead0']
EM=['#2a0a03','#8a2a08','#e2661a','#ffa63f','#ffe09a','#fff8e2']
def grid(w,h,pad):
    W=int((w+2*pad)*S);H=int((h+2*pad)*S)
    y,x=np.mgrid[0:H,0:W];return (x+.5)/S-pad-w/2,(y+.5)/S-pad-h/2
def finish(H,d,alb,pal,path,heat=None,bev=9,bh=7,n=5,amb=.27,key=.62,rim=.5,glow=0,shadow=.75,light=False,warm=None,flat=0):
    b=np.clip(d/bev,0,1);Hb=bh*np.sqrt(1-(1-b)**2+1e-6)+H
    gy,gx=np.gradient(Hb*S);nz=1/np.sqrt(gx**2+gy**2+1);nx=-gx*nz;ny=-gy*nz
    k=np.clip(nx*-.42+ny*-.70+nz*.58,0,1)
    l=(amb+key*k)*alb
    q=post(np.clip(l,0,1),n)*.72+l*.28
    c=ramp(q,pal)
    edge=(1-ss(0,3.2,d))*np.clip(-ny*1.1-nx*.35,0,1)
    c+=edge[...,None]*rim*(hexc('#d9c2a4') if not light else hexc('#ffffff'))
    under=(1-ss(0,bev*1.1,d))*np.clip(ny*1.0,0,1)
    c+=under[...,None]*(hexc('#8a3d10') if not light else hexc('#d9843a'))*(.30 if warm is None else warm)
    a=ss(-.5,.6,d)
    sh=blur(np.roll(a,int(6*S),0),6*S)*shadow*(.45 if light else 1)
    shc=hexc('#050302') if not light else hexc('#5a3517')
    if light: sh*=.8
    em=np.zeros_like(a)
    if heat is not None:
        em=np.clip(heat,0,1);e=ramp(em,EM);m=ss(.02,.42,em)[...,None]
        c=c*(1-m)+e*m
        bl=blur(em*a,3*S)*1.0+blur(em*a,9*S)*1.5
        c+=np.clip(bl,0,1)[...,None]*hexc('#ff7a20')*.55*(1-m*.6)
    A=a+(1-a)*sh;C=(c*a[...,None]+shc*((1-a)*sh)[...,None])/np.maximum(A,1e-4)[...,None]
    if heat is not None and glow>0:
        g=np.clip(blur(em*a,8*S)*1.4+blur(em*a,18*S)*2.2,0,1)*glow*(1-a)
        yy=np.minimum.reduce([np.arange(a.shape[0])[:,None]*np.ones(a.shape[1]),np.arange(a.shape[0])[::-1][:,None]*np.ones(a.shape[1]),np.arange(a.shape[1])[None]*np.ones(a.shape),np.arange(a.shape[1])[::-1][None]*np.ones(a.shape)])
        g*=ss(0,14*S,yy)
        A2=g+A*(1-g);C=(hexc('#ff8b34')*g[...,None]+C*(A*(1-g))[...,None])/np.maximum(A2,1e-4)[...,None];A=A2
    save(C,A,path)
def smin(*ds,k=6):
    r=ds[0]
    for e in ds[1:]:
        h=np.clip(.5+.5*(e-r)/k,0,1);r=e*(1-h)+r*h-k*h*(1-h)
    return r
def woodgrain(x,y,seed,knots=()):
    # directional grain bent round the knots
    yy=y+5*fbm(x*.010,y*.02,3,seed);kn=np.zeros_like(x)
    for kx,ky,kr in knots:
        r=np.hypot((x-kx)*.55,y-ky);yy=yy+np.sign(y-ky)*-kr*1.1*np.exp(-(r/kr/1.1)**2);kn=np.maximum(kn,np.exp(-(r/kr)**2*1.6))
    g1=fbm(x*.011,yy*.20,4,seed+5);g2=fbm(x*.03,yy*.75,3,seed+11)
    cr=1-np.abs(fbm(x*.0085,yy*.13,3,seed+21))*3.2
    return yy,g1,g2,np.clip(cr,0,1),kn
def wood(name,w,h,seed,heat=0,light=False,quiet=None,pad=34,knots=(),wild=1,slant=.12,bark=True):
    x,y=grid(w,h,pad);u=x/(w/2)
    yy,g1,g2,cr,kn=woodgrain(x,y,seed,knots)
    top=-h/2*(.90+.16*fbm(u*1.1,0*u+seed,2,seed+31)*wild+.05*fbm(u*7,0*u,2,seed+32))+h*.05*u
    bot=h/2*(.90+.18*fbm(u*1.3,0*u+seed+4,2,seed+33)*wild+.05*fbm(u*8,0*u,2,seed+34))+h*.05*u
    sp=lambda s:np.abs(fbm(0*y+s,yy*.16,3,seed+41+s))*w*.06*wild+np.abs(fbm(0*y,yy*.55,2,seed+43+s))*w*.018
    xl=-w/2*(.985)+sp(1)+slant*(y+h/2)*.9;xr=w/2*.985-sp(2)-slant*(h/2-y)*.9
    d=smin(y-top,bot-y,x-xl,xr-x,k=9)
    H=g1*3.6+g2*1.0-ss(.80,1,cr)*3.0+kn*2.2
    alb=1+.42*g1+.20*g2-.55*ss(.78,1,cr)+kn*-.18
    if bark:
        b=1-ss(1,8,bot-y+3*fbm(x*.06,y*.1,2,seed+3));alb*=1-.45*b;H+=b*2.5*fbm(x*.10,y*.22,3,seed+71)
    ht=None
    if heat>0:
        gate=ss(-.25,.35,fbm(x*.008,y*.03,2,seed+61)+heat*.62-.25-.25*np.abs(u)**2)
        ht=ss(.70,1,cr)*gate*(.55+.6*heat)+ss(.05,.4,-g1)*gate*.30*heat
        ends=np.maximum(ss(16,2,x-xl),ss(16,2,xr-x));ht=np.maximum(ht,ends*ss(-.15,.3,g1)*heat*.62)
        if quiet: ht*=.10+.90*ss(.75,1.15,np.sqrt(((x-quiet[0])/quiet[2])**2+((y-quiet[1])/quiet[3])**2))
        ht*=ss(0,2.5,d)
    if quiet:
        Q=1-ss(.7,1.2,np.sqrt(((x-quiet[0])/quiet[2])**2+((y-quiet[1])/quiet[3])**2));alb=alb*(1-Q*.55)+Q*.55*(.80 if not light else 1.05);H=H*(1-.5*Q)
    finish(H,d,alb,WOODL if light else WOOD,f'img/{name}.png',ht,bev=8,bh=7,glow=.85*heat,light=light)
def outline(x,y,w,h,seed,n=2.4,wob=.10,oct=2,fr=1.1):
    th=np.arctan2(y/h,x/w);R=1+wob*fbm(np.cos(th)*fr+5,np.sin(th)*fr+seed,oct,seed)
    r=(np.abs(x/(w/2))**n+np.abs(y/(h/2))**n)**(1/n)
    return (R*.95-r)*min(w,h)/2*.98
def stone(name,w,h,seed,heat=0,light=False,pad=26,quiet=True,vein=True):
    x,y=grid(w,h,pad);a=.12*np.sin(seed*2.1);xr=x*np.cos(a)+y*np.sin(a);yr=y*np.cos(a)-x*np.sin(a)
    d=outline(xr,yr,w,h,seed,2.25,.14)
    f=fbm(x*.03,y*.045,4,seed);sp=fbm(x*.55,y*.55,2,seed+3)
    ln=fbm(x*.012+3,y*.05+x*.012,3,seed+7);v=1-ss(0,.05,np.abs(ln-.02))
    cr=1-ss(0,.040,np.abs(fbm(x*.022+1,y*.03,4,seed+13)))
    H=f*2.2+sp*.25-(cr*2 if heat>0 else 0)
    alb=.98+.26*f+.07*sp+(.28*v if vein else 0)
    ht=None
    if heat>0:
        gate=ss(-.3,.5,fbm(x*.012,y*.02,2,seed+5)+heat*.6-.2)
        ht=cr*gate*(.5+.6*heat)*ss(0,4,d)
        if quiet: ht*=.08+.92*ss(.55,1.0,np.hypot(x/(w*.40),y/(h*.34)))
        alb=alb-.35*cr
    finish(H,d,alb,STONEL if light else STONE,f'img/{name}.png',ht,bev=min(w,h)*.40,bh=min(w,h)*.20,glow=.8*heat,light=light,rim=.35,amb=.20,key=.66)
def bronze(name,w,h,seed,heat=0,light=False,pad=26,cell=15,n=3.0):
    x,y=grid(w,h,pad);d=outline(x,y,w,h,seed,n,.10,3,1.7)
    a,b,i=vor(x/cell+seed,y/cell,seed)
    a2,b2,i2=vor(x/cell/1.7+seed,y/cell/1.7+4,seed+2)
    H=blur(3.4*np.minimum(a,.8)**2+1.0*np.minimum(a2,.8)**2,.9*S)*.95
    pt=fbm(x*.035,y*.035,4,seed+5)
    alb=(.86 if heat>0 else .80)+.24*pt+.07*(i-.5)+.35*(1-ss(0,7,d))*ss(-.2,.3,pt)
    ht=None
    if heat>0:
        th=np.arctan2(y,x);c=1-ss(0,.045,np.abs(fbm(x*.02+2,y*.02+seed,4,seed+13)))
        ht=np.maximum(c*ss(.45,.95,np.hypot(x/(w/2),y/(h/2))),(1-ss(0,5,d))*ss(-.05,.4,fbm(np.cos(th)*1.3,np.sin(th)*1.3,2,seed+8)))*(.5+.45*heat)
    finish(H,d,alb,BRONL if light else BRON,f'img/{name}.png',ht,bev=5,bh=4,glow=.8*heat,light=light,amb=.22,key=.60,rim=.7)
def leather(name,w,h,seed,light=False,pad=26):
    x,y=grid(w,h,pad)
    d=outline(x,y,w,h,seed,2.9,.24,2,1.9)
    a,b,i=vor(x/2.6,y/2.6,seed);cr=1-np.abs(fbm(x*.03+y*.01,y*.05,4,seed+2))*4
    H=(b-a)*.22-ss(.8,1,cr)*.7+fbm(x*.03,y*.03,3,seed+4)*3
    wear=fbm(x*.04,y*.04,3,seed+9)
    alb=.92+.34*wear+.04*(i-.5)-.12*ss(.8,1,cr)+.42*(1-ss(0,5,d))*ss(-.35,.2,wear)
    finish(H,d,alb,LEAL if light else LEA,f'img/{name}.png',None,bev=9,bh=6,light=light,amb=.22,key=.62,rim=.35)
def slab(name,w,h,seed,light=False,pad=30,n=5):
    x,y=grid(w,h,pad)
    ex=fbm(x*.014,y*.014,2,seed)*14+np.abs(fbm(x*.045,y*.045,2,seed+1))*6
    k=np.maximum(np.abs(x)/(w/2),0);skew=.045*x
    d=smin(y-skew+h/2,h/2-y+skew*.4,x+w/2-.05*(y+h/2),w/2-x-.06*(h/2-y),k=46)*1-4-ex
    a,b,i=vor(x/16+seed,y/12,seed);chip=(1-ss(2,15,d))
    f=fbm(x*.010,y*.035,4,seed+3)
    H=blur(chip*2.2*(b-a),2)+f*1.1;alb=.70+.12*f+.06*fbm(x*.5,y*.5,2,seed+6)+chip*.30*(i-.1)
    finish(H,d,alb,STONEL if light else STONE,f'img/{name}.png',None,bev=15,bh=9,light=light,rim=.35,n=6)
def beam(name,seed,light=False,on=0):
    # the tab bar: one weathered beam, the lit tab is a split in the grain
    w,h=390,96;y,x=np.mgrid[0:h*S,0:w*S]/S;x=x+.0;kn=((x[0,0]+on,64,1),)
    yy,g1,g2,cr,k=woodgrain(x,y-50,seed,[(on,-2,17),(39+78*3+30,10,9)])
    top=15+5*fbm(x*.012,0*x,2,seed+31)+1.6*fbm(x*.07,0*x,3,seed+32)-7*np.exp(-((x-on)/34)**2)
    d=y-top;H=g1*3.2+g2*.9-ss(.82,1,cr)*2.6
    alb=.80+.30*g1+.15*g2-.4*ss(.78,1,cr)
    r=np.sqrt(((x-on)/27)**2+((y-38)/15)**2)*(1+.18*fbm(x*.06,y*.09,2,seed+9))
    lens=(1-ss(.80,1.02,r))
    ht=lens*0+(1-ss(.0,.16,np.abs(r-1.02)))*ss(-.35,.25,fbm(x*.05,y*.05,2,seed+12)+.1)*.50
    ht=np.maximum(ht,ss(.72,1,cr)*np.exp(-((x-on)/52)**2)*.5*ss(.95,1.2,r)*ss(54,46,y))
    ht*=ss(-6,9,(y-38)+.32*(x-on))
    ht=np.maximum(ht,lens*.36*ss(-4,15,y-38+2*fbm(x*.12,y*.2,2,seed+2)))
    lab=ss(52,60,y)*ss(86,78,y);H=H*(1-.6*lab);alb=alb*(1-.5*lab)+.5*lab*(.62 if not light else 1.0)
    alb=alb*(1-lens*.55);H-=lens*4
    finish(H,d,alb,WOODL if light else WOOD,f'img/{name}.png',ht,bev=8,bh=6,shadow=0,light=light)
def slab_round(name,R,seed,prog=.62,pad=30):
    # Journey: the end of an old olive trunk. The fire creeps along one growth ring.
    x,y=grid(R*2,R*2,pad);r=np.hypot(x,y);th=np.arctan2(y,x)
    wb=1+.085*fbm(np.cos(th)*1.2+3,np.sin(th)*1.2,3,seed)+.012*fbm(np.cos(th)*9,np.sin(th)*9,2,seed+1)
    rn=r/(R*.93*wb);cx=x*.0
    ring=rn*12+1.0*fbm(x*.014,y*.014,3,seed+2)
    g=np.sin(ring*2*np.pi)*.5+.35*np.sin(ring*2*np.pi*2.7+2)
    fib=fbm(np.cos(th)*11,np.sin(th)*11+rn*3,3,seed+3)
    chk=1-ss(0,.022,np.abs(fbm(np.cos(th)*3.1,np.sin(th)*3.1+rn*.25,3,seed+4))*np.clip(rn,.2,1));chk*=ss(.30,.62,rn)
    d=(1-rn)*R*.93;bark=1-ss(8,15,d)
    H=g*.8+fib*1.0-chk*4+bark*3.2*fbm(np.cos(th)*13,np.sin(th)*13+rn*7,3,seed+6)
    alb=.88+.13*g+.26*fib-.55*chk+.22*(1-rn)-.42*bark+.25*fbm(x*.012,y*.012,3,seed+8)
    q=1-ss(.30,.44,rn);alb=alb*(1-q*.5)+.60*q*.5
    ta=(th+np.pi/2)%(2*np.pi)/(2*np.pi)
    rr=.76+.012*fbm(np.cos(th)*4,np.sin(th)*4,3,seed+9)
    line=1-ss(.0,.017+.013*np.abs(fbm(th*7,rn*0,2,seed+10)),np.abs(rn-rr))
    path=(ta<prog)*1.0;fade=ss(prog,prog-.05,ta)*ss(0,.02,ta)
    ht=line*fade*.56
    ht=np.maximum(ht,chk*np.exp(-((rn-.76)/.10)**2)*fade*.45)
    groove=line*(1-fade);alb-=.42*groove;H-=2.5*line
    finish(H,d,alb,WOOD,f'img/{name}.png',ht,bev=7,bh=6,glow=.35,rim=.5)
def knot(name,seed,st,R=17,pad=40):
    x,y=grid(R*2,R*2,pad);r=np.hypot(x,y*1.0);th=np.arctan2(y,x)
    wb=1+.16*fbm(np.cos(th)*1.3+seed,np.sin(th)*1.3,2,seed);rn=r/(R*.92*wb);d=(1-rn)*R*.92
    sw=rn*4.2+1.1*fbm(x*.07,y*.07,2,seed)+th/(2*np.pi)
    g=np.sin(sw*2*np.pi);fib=fbm(np.cos(th)*7,np.sin(th)*7+rn,3,seed+2)
    H=g*1.1+fib*1.3+4*np.exp(-(rn/.6)**2);alb=.92+.20*g+.22*fib;ht=None;gl=0
    if st==1: # next: one crack
        bend=x-2.0*np.sin(y*.17+1)-1.2*fbm(y*.2,0*y+seed,2,seed+4)
        wd=4.6*np.clip(1-(y/(R*.72))**2,0,1)+.01
        ht=(1-ss(.4,1.15,np.abs(bend)/wd))*(np.abs(y)<R*.72)*1.0;H-=ht*4;gl=1.9
    if st==2: # open: the knot has split into rough shutters, light stands inside
        k=6;ph=th*k/(2*np.pi)+.35*fbm(np.cos(th),np.sin(th),2,seed+5)
        s=np.abs((ph%1)-.5)*2
        op=.60+.10*fbm(np.cos(th)*2.2,np.sin(th)*2.2+seed,2,seed+6)
        hole=1-ss(op-.07,op+.05,rn);gap=(1-ss(.0,.16,1-s))*ss(1.0,.55,rn)
        ht=np.maximum(hole*(1.0-.50*np.clip(rn/op,0,1)**2.5),gap*.62);H+=ss(op,1,rn)*-3;alb+=.12*(1-ss(op,op+.25,rn));gl=1.1
    if st==3: # Love, the crown, asleep
        alb*=.95
    finish(H,d,alb*(.80 if st in(0,3) else 1),WOOD,f'img/{name}.png',ht,bev=8,bh=5,glow=gl,shadow=.45,rim=.22 if st in(0,3) else .4)
@nb.njit(parallel=True)
def near(X,Y,P):
    D=np.zeros(X.shape);T=np.zeros(X.shape);G=np.zeros(X.shape)
    L=np.zeros(len(P))
    for i in range(1,len(P)):L[i]=L[i-1]+np.hypot(P[i,0]-P[i-1,0],P[i,1]-P[i-1,1])
    for r in nb.prange(X.shape[0]):
        for c in range(X.shape[1]):
            b=1e9
            for i in range(len(P)-1):
                ax,ay=P[i];dx=P[i+1,0]-ax;dy=P[i+1,1]-ay;m=dx*dx+dy*dy;t=min(1.,max(0.,((X[r,c]-ax)*dx+(Y[r,c]-ay)*dy)/m))
                ex=X[r,c]-ax-dx*t;ey=Y[r,c]-ay-dy*t;q=ex*ex+ey*ey
                if q<b:b=q;T[r,c]=L[i]+t*np.sqrt(m);G[r,c]=(ex*dy-ey*dx)/np.sqrt(m)
            D[r,c]=np.sqrt(b)
    return D,T,G
def staff():
    y,x=np.mgrid[0:660*S,0:390*S]/S
    P=[(96+140*t+7*np.sin(t*7+.6),590-340*t+3*np.sin(t*5)) for t in np.linspace(0,1,40)]
    e=np.array(P[-1]);dr=e-np.array(P[-4]);dr/=np.hypot(*dr);cen=e+np.array([-dr[1],dr[0]])*50;a0=np.arctan2(*(e-cen)[::-1])
    for k in np.linspace(.04,1,34):
        a=a0+k*3.75;r=50+7*np.sin(k*3.1)-9*k;P.append(tuple(cen+r*np.array([np.cos(a),np.sin(a)*1.06])))
    q=np.array(P[-1]);P+= [tuple(q+np.array([-4,7.])),tuple(q+np.array([-3,15.]))]
    D,T,G=near(x,y,np.array(P));Tm=T.max()
    R=np.interp(T,[0,Tm*.55,Tm*.7,Tm],[14.5,12.5,12,7.5])*(1+.10*fbm(T*.03,0*T,3,3));
    for tk,w in ((120,14),(300,12),(410,10)):R=R+3.4*np.exp(-((T-tk)/w)**2)
    wrap=ss(-1,1,T-326)*ss(1,-1,T-392);R=R+wrap*2.4
    d=R-D;s=G/np.maximum(R,1)
    g=fbm(T*.016,s*4.2+.4*fbm(T*.02,s,2,9),4,5);cr=np.clip(1-np.abs(fbm(T*.012,s*2.1+T*.008,3,21))*3.0,0,1)
    wv=np.sin((T*.62+G*.5));wl=wrap
    H=(g*3.2-ss(.8,1,cr)*3)*(1-wl)+wl*(1.7*np.abs(wv)**.6)
    alb=(1.12+.40*g-.45*ss(.8,1,cr))*(1-wl)+wl*(.62+.22*np.abs(wv))
    gate=ss(-.25,.35,fbm(T*.014,s*.5,2,61)+.9*ss(Tm*.42,Tm*.75,T)-.45)
    ht=(ss(.72,1,cr)*gate+ss(.05,.4,-g)*gate*.38)*(1-wl)*ss(0,2,d)
    finish(H,d,alb,WOOD,'img/staff.png',ht,bev=13,bh=13,glow=.9,rim=.6,amb=.24,key=.66)
def all():
    staff()
    for L,s in ((False,''),(True,'L')):
        wood('start'+s,318,82,3,heat=1,light=L,quiet=(4,0,74,26),knots=((-108,6,12),))
        stone('p_stone'+s,78,72,4,light=L);leather('p_leather'+s,74,78,7,light=L)
        bronze('p_bronze'+s,78,74,5,light=L);wood('p_wood'+s,86,70,12,light=L,knots=((14,8,9),),slant=.06)
        beam('tabs1'+s,6,light=L,on=39)
    beam('tabs2',9,on=117);beam('tabs3',14,on=195)
    stone('c1',146,62,11,heat=1);stone('c2',122,54,23);stone('c3',104,50,35);stone('c4',84,46,48)
    slab_round('slice',196,5)
    stone('j1',118,56,21);wood('j2',134,58,31,slant=.10,quiet=(4,0,44,18));leather('j3',124,58,41);wood('j4',132,60,55,slant=.05,quiet=(2,0,44,18));stone('j5',118,54,61)
    bronze('coin',112,108,9,heat=1,cell=13,n=2.2)
    stone('back',50,48,71,pad=20)
    slab('slab',338,132,3);wood('carry',250,72,27,heat=1,quiet=(4,0,62,24),knots=((86,-4,10),))
    wood('wake',258,70,44,heat=1,quiet=(8,0,72,24),knots=((-92,4,10),))
    for i in range(3): knot(f'k0{i}',3+i*7,0);
    knot('k1',5,1,R=22);knot('k20',9,2,R=19);knot('k21',18,2,R=19);knot('k3',12,3,R=25)
if __name__=='__main__':
    import os;all()
    ns=sorted(f for f in os.listdir('img') if f.endswith('.png'))
    B=Image.new('RGB',(2000,1500),'#3a322b');X=Y=0;m=0
    for n in ns:
        i=Image.open('img/'+n)
        if n=='slice.png':i=i.resize((520,520))
        if X+i.width>2000:X=0;Y+=m;m=0
        if n[:-4].endswith('L'):B.paste('#e9dcc6',(X,Y,X+i.width,Y+i.height))
        B.paste(i,(X,Y),i);X+=i.width;m=max(m,i.height)
    B.save('_p.jpg')
