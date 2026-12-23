# Anime weapons, drawn as flat shapes, ready to be held. python forge.py name outdir
# Writes name-back.png (behind the hand and body), name-front.png, name-glow.png (light, added on top) and name.json (grip point, size, angle).
# Scale: the avatar stands 2100 units tall. Canvas 1200 x 2800 units, blade up, cutting edge to the left.
import sys,json,cv2,numpy as np
cv2.setNumThreads(1);N,OD=sys.argv[1:3];BARE='bare' in sys.argv # bare: no water or drops, for films that draw them moving
T=1.5;CW,CH=1200,2800;W,H=int(CW*T),int(CH*T);GX,GY=600,1950 # GX,GY: where blade meets guard
Y,X=np.mgrid[0:H,0:W].astype(np.float32);X=X/T-GX;Y=GY-Y/T # units, y up from the guard
hx=lambda s:np.array([int(s[j:j+2],16)/255 for j in(4,2,0)],np.float32);G=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),s*T);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(cx,cy,n=4,seed=0):
    r=np.random.default_rng(seed);o=0;a=1;t=0
    for k in range(n):o=o+a*cv2.remap(r.random((64,64)).astype(np.float32),np.float32((cx*2**k)%64),np.float32((cy*2**k)%64),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP);t+=a;a*=.55
    return o/t
class Layer:
    def __init__(s):s.c=np.zeros((H,W,3),np.float32);s.a=np.zeros((H,W),np.float32)
    def put(s,m,col,soft=.45):
        m=G(m,soft) if m.dtype==bool else m.astype(np.float32);m3=m[...,None];s.c=s.c*(1-m3)+col*m3;s.a=s.a*(1-m)+m
    def ink(s,m,col,w=3.4):# line grows heavier on the lower right, like a pen
        d=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)/T;e=cv2.warpAffine((d<w*.75).astype(np.uint8),np.float32([[1,0,w*.55*T],[0,1,w*.55*T]]),(W,H))>0;s.put((d<w*.75)|e,col)
back,front=Layer(),Layer();glow=np.zeros((H,W,3),np.float32)
def shine(m,col,amt=1,rs=(10,30,75)):
    global glow
    for r in rs:glow=glow+(G(m,r)*amt*.5)[...,None]*hx(col)
def fill(P):m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32((np.array(P)*[1,-1]+[GX,GY])*T*8)],255,cv2.LINE_AA,3);return m>127
def spline(P,n=500):
    P=np.array(P,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];q=np.linspace(0,t[-1],n)
    m=np.gradient(P,t,axis=0);i=np.clip(np.searchsorted(t,q)-1,0,len(P)-2);h=(t[i+1]-t[i])[:,None];u=((q-t[i])[:,None])/h
    return (2*u**3-3*u**2+1)*P[i]+(u**3-2*u**2+u)*h*m[i]+(-2*u**3+3*u**2)*P[i+1]+(u**3-u**2)*h*m[i+1]
class Blade:# a centre line with a width to the cutting side (left) and to the back (right)
    def __init__(b,C,we,ws):
        n=len(C);d=np.gradient(C,axis=0);d/=np.hypot(*d.T)[:,None];nr=np.stack([d[:,1],-d[:,0]],1);s=np.linspace(0,1,n);b.we,b.ws=we(s),ws(s);b.C,b.nr=C,nr;b.L=np.hypot(*np.diff(C,axis=0).T).sum()
        b.m=fill(np.r_[C-nr*b.we[:,None],(C+nr*b.ws[:,None])[::-1]])
        ln=np.ones((H,W),np.uint8);pts=np.int32((C*[1,-1]+[GX,GY])*T);seed=np.zeros((H,W),int)
        for i in range(n):x,y=np.clip(pts[i],0,[W-1,H-1]);ln[y,x]=0
        _,lb=cv2.distanceTransformWithLabels(ln,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);mp=np.zeros(lb.max()+1,int)
        for i in range(n):x,y=np.clip(pts[i],0,[W-1,H-1]);mp[lb[y,x]]=i
        i=mp[lb];b.v=cv2.GaussianBlur((s[i]).astype(np.float32),(0,0),4);dx,dy=X-C[i,0],Y-C[i,1];b.u=(dx*nr[i,0]+dy*nr[i,1]).astype(np.float32);b.n=np.where(b.u<0,b.u/np.maximum(b.we[i],1),b.u/np.maximum(b.ws[i],1));b.y=b.v*b.L
        b.d=cv2.distanceTransform(b.m.astype(np.uint8),cv2.DIST_L2,5)/T
def tones(L,b,k,pal,cuts):L.put(b,np.stack([hx(p) for p in pal])[np.digitize(k,cuts)])
def ribbon(C,w,pal,seed=0,rough=0,inkc='0a1a2a',split=None):
    """a flowing strip of water, fire or cloth. split = array: >0 in front of the blade, <0 behind it"""
    C=np.array(C);n=len(C);d=np.gradient(C,axis=0);d/=np.maximum(np.hypot(*d.T),1e-6)[:,None];nr=np.stack([-d[:,1],d[:,0]],1);r=np.random.default_rng(seed);q=np.interp(np.arange(n),np.linspace(0,n,max(4,n//9)),r.uniform(-1,1,max(4,n//9)))
    w=np.asarray(w)*(1+rough*q)
    def strip(a,b,L,c,i0,i1,wd=0):
        A=C+nr*(w*a)[:,None];B=C+nr*(w*b)[:,None];m=fill(np.r_[A[i0:i1],B[i0:i1][::-1]])
        if wd:# outline along the sides only, so joined pieces show no seam
            e=wd/np.maximum(w,.5);L.put(fill(np.r_[(C+nr*(w*(a-e))[:,None])[i0:i1],(C+nr*(w*(b+e))[:,None])[i0:i1][::-1]]),hx(inkc))
        L.put(m,hx(c));return m
    runs=[];sg=np.ones(n) if split is None else np.where(split>=0,1,-1);i=0
    while i<n:
        j=i
        while j<n and sg[j]==sg[i]:j+=1
        runs.append((max(0,i-2),min(n,j+2),sg[i]));i=j
    for i0,i1,g in runs:
        if i1-i0<4:continue
        L=front if g>0 else back;m=strip(-1,1,L,pal[1] if g>0 else pal[0],i0,i1,2.6);strip(.15,.92,L,pal[2] if g>0 else pal[1],i0,i1);strip(-.72,-.5,L,pal[3] if g>0 else pal[2],i0,i1);strip(.55,.68,L,pal[3],i0,i1)
def helix(b,turns,amp,w,pal,ph=0,s0=.02,s1=1.0,**k):
    t=np.linspace(0,1,420);s=s0+(s1-s0)*t;i=np.clip((s*(len(b.C)-1)).astype(int),0,len(b.C)-1);A=amp*np.sin(np.pi*np.clip(t*1.15,0,1))**.6*(1-.35*t);a=ph+turns*2*np.pi*t;C=b.C[i]+b.nr[i]*(A*np.sin(a))[:,None]+np.stack([0*t,18*np.cos(a)],1);ribbon(C,w*np.sin(np.pi*t)**.7*(1-.5*t)+.5,pal,split=np.cos(a),**k)
def bolts(L,p,q,w,seed,dep=2):
    r=np.random.default_rng(seed);P=[np.array(p,float),np.array(q,float)]
    for k in range(6):P=[z for a,b in zip(P,P[1:]) for z in(a,(a+b)/2+np.array([-(b-a)[1],(b-a)[0]])*r.uniform(-.22,.22)*(.4 if k<2 else 1))]+[P[-1]]
    m=np.zeros((H,W),np.uint8);n=len(P)
    for i,(a,b) in enumerate(zip(P,P[1:])):
        f=lambda z:tuple(int(c) for c in((z*[1,-1]+[GX,GY])*T*8));cv2.line(m,f(a),f(b),255,max(1,int(w*T*(1-.7*i/n))),cv2.LINE_AA,3)
    if dep:
        for j in r.choice(np.arange(8,n-8),3,replace=False):
            t=np.array(q,float)-p;m=np.maximum(m,bolts(None,P[j],P[j]+t*r.uniform(.10,.2)+[r.choice([-1,1])*r.uniform(50,130),0],w*.55,int(r.integers(1e6)),dep-1))
    return m
def drop(L,x,y,r,rim,body,hi,dark):# our mark
    q=np.hypot(X-x,Y-y);L.ink(q<r*1.7,hx(dark),3);L.put(q<r*1.7,hx(rim[1]));L.put((q<r*1.7)&((X-x)*-.6+(Y-y)*.8>r*.25),hx(rim[2]));L.put(q<r*1.28,hx(dark));t=np.linspace(0,2*np.pi,60);f=lambda k,dx=0,dy=0:fill(np.stack([x+dx+r*k*.8*np.sin(t)*np.sin(t/2)**1.3,y+dy+r*k*np.cos(t)],1));L.put(f(1),hx(body));L.put(f(.5,-r*.1,-r*.25),hx(hi));shine(f(1),body,.9,(6,18))
def grip(L,l,w,wrap,skin,dark,metal,style='ito',y0=-14):
    m=(Y<y0)&(Y>y0-l)&(np.abs(X)<w*(1+.10*np.cos((Y-y0)/l*2*np.pi)));v=(y0-Y);L.ink(m,hx(dark),3.4)
    if style=='ito':# crossed cord over pale ray skin
        p=46.;k=np.abs(((v/p)%1)-.5)*2;dm=k+np.abs(X)/w<.80;L.put(m,hx(wrap[1]));L.put(m&(X>w*.25),hx(wrap[0]));L.put(m&(X<-w*.55),hx(wrap[2]));L.put(m&dm,hx(dark));L.put(m&(k+np.abs(X)/w<.58),hx(skin));L.put(m&(np.abs(np.abs(((v/p+X/w*.5)%1)-.5)-.0)<.035)&~dm,hx(wrap[0]))
    else:
        q=((v+X*.7)%30)/30;L.put(m,hx(wrap[1]));L.put(m&(X>w*.2),hx(wrap[0]));L.put(m&(q<.30)&(X<w*.2),hx(wrap[2]));L.put(m&(q>.86),hx(dark))
    for a,b in((y0+2,20),(y0-l+14,30)):c=(Y<a)&(Y>a-b)&(np.abs(X)<w*1.18);L.ink(c,hx(dark),3);L.put(c,hx(metal[1]));L.put(c&(X<-w*.3),hx(metal[2]));L.put(c&(X>w*.5),hx(metal[0]))
def tassel(x,y,col,dark,l=230,seed=1,sway=60):
    t=np.linspace(0,1,120);C=np.stack([x+sway*np.sin(t*2.6)*t,y-l*t],1);ribbon(C,np.where(t<.45,5,5+15*np.sin((t-.45)/.55*np.pi*.62)),col,seed,0,dark)
def disc(L,rx,ry,y,metal,dark,k=6):
    q=np.hypot(X/rx,(Y-y)/ry);m=q<1;lo=np.hypot(X/rx,(Y-y+k*1.8)/ry)<1;L.ink(m|lo,hx(dark),3.6);L.put(m|lo,hx(metal[0]));L.put(m,hx(metal[1]));L.put(m&(X<-rx*.15+(Y-y)*1.5),hx(metal[2]));L.put((np.abs(q-.74)<.06),hx(metal[0]));L.put(m&(np.abs(q-.93)<.05)&(X<rx*.2),hx(metal[3]))
one=lambda s:np.ones_like(s);meta=dict(grip=[0,-120],two_handed=False)
STEEL=lambda b:((b.y+b.u*1.3)/210)%1
def moonwater():
    L=960;s=np.linspace(0,1,500);C=np.stack([105*s**2.1,L*s],1);b=Blade(C,lambda s:np.where(s<.93,31-4*s,27*np.clip((1-s)/.07,0,1)**.55),lambda s:np.where(s<.985,17-2*s,15*np.clip((1-s)/.015,0,1)));pal=['0d4f63','1f93a8','6fdcdc','eafffb']
    shine(b.m,'35c9d6',.5);BARE or helix(b,2.4,120,26,pal,.6,rough=.16,seed=3);front.ink(b.m,hx('061b26'),4)
    ham=-.18+.20*np.sin(b.y/23)+.11*np.sin(b.y/9.5+1)+.10*np.sin(b.y/61);tones(front,b.m,.5+0*b.n,['2a6d80','2a6d80'],[.4]);st=STEEL(b);front.put(b.m&(st<.34),hx('4f9fae'));front.put(b.m&(st>.40)&(st<.45),hx('8fd2d6'));front.put(b.m&(b.n>.30),hx('123f50'));front.put(b.m&(b.n<ham),hx('d3f6f3'));front.put(b.m&(b.n<ham-.30),hx('ffffff'));front.put(b.m&(np.abs(b.n-ham)<.055),hx('5fc4cc'));front.put(b.m&(np.abs(b.n-.30)<.07)&(b.v<.955),hx('e9fffd'));front.put(b.m&(np.abs(b.y-L*.945+b.u*.5)<2),hx('123f50'))
    ribs=(np.abs(X)<30)&(Y>-4)&(Y<34);front.ink(ribs,hx('061b26'),3);front.put(ribs,hx('c99a4a'));front.put(ribs&(X<-8),hx('f3d48e'));disc(front,92,19,-4,['0f3a49','2b7f90','8fe0e0','f0fffd'],'061b26');grip(front,262,22,['0d3040','18566b','3a90a3'],'e4efe6','061b26',['7a5524','c99a4a','f3d48e']);tassel(6,-278,pal,'061b26',250,2,70);drop(front,0,-292,15,['7a5524','c99a4a','f3d48e'],'5fe6e6','ffffff','061b26')
    r=np.random.default_rng(4)
    for k in range(0 if BARE else 16):t=np.linspace(0,2*np.pi,30);x,y,q=r.choice([-1,1])*r.uniform(80,190),r.uniform(80,950),r.uniform(5,13);m=fill(np.stack([x+q*.8*np.sin(t)*np.sin(t/2)**1.3,y+q*np.cos(t)],1));front.ink(m,hx('0a3a4a'),2);front.put(m,hx('bff4f0'))
    meta.update(grip=[0,-105],two_handed=True)
def refiner():
    L=1130;s=np.linspace(0,1,500);C=np.stack([0*s,L*s],1);b=Blade(C,lambda s:np.where(s<.80,92+16*s,104.8*np.clip((1-s)/.2,0,1)**.9)-26*np.exp(-((s-.055)/.03)**2),lambda s:np.where(s<.94,58+22*s,78.7*np.clip((1-s)/.06,0,1)**.8)-20*np.exp(-((s-.055)/.03)**2));D='1d0a08'
    f=noise(b.u/70+3,b.y/150,4,3);edge=b.d;core=(np.abs(b.u+6+38*(noise(b.y*0+2,b.y/120,2,8)-.5)*2)<(18+10*noise(b.y*0+7,b.y/70,2,5))*sm(.085,.24,b.v)*sm(.95,.66,b.v));I=noise(b.u/38+noise(b.u/50,b.y/50,2,5)*2,b.y/62,2,14);veins=(np.abs(I-.5)<.022)&(edge>14)&(b.v>.06);hot=(core|veins)&b.m;shine(hot,'ff8a1e',1.2);shine(b.m,'ff6a10',.22)
    r=np.random.default_rng(7)
    for k in range(15):# tongues of flame along the back, half behind the blade
        y=r.uniform(120,1080);sd=r.choice([-1,1]);l=r.uniform(120,250);t=np.linspace(0,1,70);x0=sd*(60 if sd>0 else 84);ribbon(np.stack([x0+sd*(46*np.sin(t*2.6)+26*t),y+l*t],1),(20*np.sin(np.pi*t**.55)+.4)*(l/200),['c23a08','f0700f','ffc02a','fff6bf'],k,.1,'5a1605',split=-np.ones(70) if k%3 else np.ones(70))
    front.ink(b.m,hx(D),5);tones(front,b.m,(f-.5)*.9+.5+.22*(b.n<-.5)-.22*(b.n>.45),['24130f','3a201a','573129','7b4a3a'],[.34,.52,.70]);front.put(b.m&(b.n<-.80),hx('ffcf7a'));front.put(b.m&(b.n<-.90),hx('fff4cf'));front.put(b.m&(np.abs(b.n+.78)<.018),hx(D));st=STEEL(b);front.put(b.m&(st<.06)&(b.n>-.78),hx('8d5a47'));front.put(cv2.dilate(hot.astype(np.uint8),np.ones((7,7)))>0,hx('8a2206'));front.put(hot,hx('ff8d17'));front.put(core&b.m&(G(core,3)>.80),hx('ffd23f'));front.put(core&b.m&(G(core,6)>.93),hx('fff8cf'))
    hole=np.hypot(X-14,Y-112)<21;front.ink(hole,hx(D),4);front.put(hole,hx('ffd23f'));M=['5a3015','b87a2e','f0c264','fff0b8'];g=fill(np.r_[spline([(-150,64),(-96,10),(0,-2),(80,12),(122,48)],80),spline([(122,48),(92,-34),(0,-48),(-104,-32),(-150,64)],80)]);front.ink(g,hx(D),4.5);front.put(g,hx(M[1]));front.put(g&(Y>-14+np.abs(X)*.22),hx(M[2]));front.put(g&(Y<-34+np.abs(X)*.2),hx(M[0]));grip(front,300,25,['3a0f0c','6e1c14','a8372a'],'e9c98f',D,M,'wrap',-44);drop(front,0,-372,20,M,'ffc02a','fffbe0',D);drop(front,0,-20,15,M,'ffc02a','fffbe0',D);meta.update(grip=[0,-150],two_handed=True)
def storm():
    L=1330;s=np.linspace(0,1,600);C=np.stack([190*s**2.0,L*s],1);b=Blade(C,lambda s:np.where(s<.94,30-5*s,25*np.clip((1-s)/.06,0,1)**.55),lambda s:np.where(s<.985,16-3*s,13*np.clip((1-s)/.015,0,1)));D='070818';shine(b.m,'6d7dff',.55)
    for sd,p,q,w in((14,0,1.0,9),(31,.15,.8,6),(5,.45,1.0,5)):
        i,j=int(p*599),int(q*599);m=bolts(None,C[i]+[0,0],C[j],w,sd);shine(m>90,'8aa0ff',1.1,(5,16,50));L_=back if sd==31 else None;(back if sd==31 else front).put(m/255.,hx('ffffff')) if sd==31 else None;b.__dict__.setdefault('bm',[]).append(m)
    front.ink(b.m,hx(D),4);front.put(b.m,hx('191b3d'));st=STEEL(b);front.put(b.m&(st<.30),hx('2b2f63'));front.put(b.m&(st>.36)&(st<.40),hx('5a63b0'));z=np.abs(((b.y/64)%1)-.5)*2;ham=-.30+.42*z;front.put(b.m&(b.n<ham),hx('b9c4ff'));front.put(b.m&(b.n<ham-.28),hx('ffffff'));front.put(b.m&(np.abs(b.n-.34)<.06),hx('8f9cf0'))
    for m in(b.bm[0],b.bm[2]):front.put(np.clip(G(m/255.,5)*1.3,0,1)*.8,hx('6f83ff'));front.put(m/255.,hx('ffffff'))
    M=['23264a','5f69a8','aeb8f0','ffffff'];rb=(np.abs(X)<29)&(Y>-4)&(Y<36);front.ink(rb,hx(D),3);front.put(rb,hx(M[1]));front.put(rb&(X<-8),hx(M[2]));g=fill([(-118,30),(-64,10),(-20,16),(20,16),(70,6),(112,-26),(66,-24),(22,-18),(-24,-18),(-70,-10)]);front.ink(g,hx(D),4);front.put(g,hx(M[1]));front.put(g&(Y>2-X*.12),hx(M[2]));grip(front,380,21,['14152f','2a2d66','5560b5'],'dfe4ff',D,M,y0=-18);tassel(4,-398,['23264a','4a53a8','8f9cf0','ffffff'],D,240,5,-70);drop(front,0,-408,14,M,'9fb0ff','ffffff',D);meta.update(grip=[0,-150],two_handed=True)
def snow():
    L=1000;s=np.linspace(0,1,500);C=np.stack([14*np.sin(s*3),L*s],1);r=np.random.default_rng(5);kn=np.linspace(0,1,12);jl,jr=r.uniform(.72,1.22,12),r.uniform(.72,1.22,12);b=Blade(C,lambda s:58*np.interp(s,kn,jl)*np.where(s<.78,1,np.clip((1-s)/.22,0,1)),lambda s:54*np.interp(s,kn,jr)*np.where(s<.78,1,np.clip((1-s)/.22,0,1)));D='0a1838';P=['2f5fa8','4f8fd6','8cc8f2','c9ecfd','ffffff'];shine(b.m,'69baff',.5)
    def shard(L_,x,y,a,l,w,k):
        a=np.deg2rad(a);d=np.array([np.sin(a),np.cos(a)]);n=np.array([d[1],-d[0]]);o=np.array([x,y]);q=[o-n*w,o+d*l*.72-n*w*.86,o+d*l,o+d*l*.66+n*w*.9,o+n*w];m=fill(q);L_.ink(m,hx(D),3.4);L_.put(m,hx(P[k]));L_.put(fill([o+n*w*.1,o+d*l*.68+n*w*.05,o+d*l,o+d*l*.66+n*w*.9,o+n*w]),hx(P[max(0,k-1)]));L_.put(fill([o-n*w*.9,o+d*l*.7-n*w*.8,o+d*l*.6-n*w*.45,o-n*w*.5]),hx(P[min(4,k+2)]))
    for a in((-60,60,-38,250,28,1),(60,70,34,270,30,1),(-30,120,-20,330,30,2),(36,110,17,300,26,1)):shard(back,*a)
    front.ink(b.m,hx(D),4.2);lf=b.u<6*np.sin(b.y/80);c1=np.floor((b.y+np.abs(b.u)*2.1)/118).astype(int);c2=np.floor((b.y-np.abs(b.u)*2.6+60)/164).astype(int);kk=((c1*7+c2*5+lf*3)%4);kk=np.where(lf,np.clip(kk+1,0,4),np.clip(kk-1,0,3));tones(front,b.m,kk.astype(float),P,[.5,1.5,2.5,3.5])
    ln=(np.abs(b.u-6*np.sin(b.y/80))<1.5)|((np.abs(((b.y+np.abs(b.u)*2.1)/118)%1-.5)>.489))|((np.abs(((b.y-np.abs(b.u)*2.6+60)/164)%1-.5)>.4925));front.put(ln&b.m,hx('1d4488'));front.put(b.m&(b.d<4.5)&(b.u<0),hx('ffffff'))
    for a in((-74,16,-62,150,26,2),(78,20,58,165,28,1),(-34,24,-28,150,24,3),(38,22,26,170,24,2),(0,16,-3,120,26,3)):shard(front,*a)
    M=['32466e','7f9ac4','d2e3f7','ffffff'];disc(front,74,20,2,M,D);grip(front,240,23,['16264a','2c4a80','6d95cf'],'e8f4ff',D,M,'wrap',-12);drop(front,0,-272,18,M,'9fe0ff','ffffff',D)
    for k in range(18):x,y=r.choice([-1,1])*r.uniform(90,210),r.uniform(120,1050);q=r.uniform(6,16);m=fill([(x,y+q*1.5),(x+q*.6,y+q*.2),(x,y-q),(x-q*.55,y-q*.1)]);front.ink(m,hx(D),1.8);front.put(m,hx(P[r.integers(2,5)]))
    meta.update(grip=[0,-120])
def sickle():
    D='1c1008';C=spline([(0,0),(0,150),(-8,250),(-70,330),(-128,440),(-122,570),(-52,668),(22,700)],500);b=Blade(C,lambda s:np.interp(s,[0,.28,.42,.75,.94,1],[17,18,32,40,26,0]),lambda s:np.interp(s,[0,.28,.42,.75,.94,1],[17,18,26,26,18,0]));M=['5a3514','a87030','dba955','fff0c0'];f=noise(X/34,Y/34,3,5);front.ink(b.m,hx(D),4.2);tones(front,b.m,.5+.5*(f-.5)-.30*(b.n>.35)+.0*X,['6b4119','976229','bf8a3e','dfb468'],[.28,.45,.62]);front.put(b.m&(b.n<-.55)&(b.v>.36),hx('f3d48a'));front.put(b.m&(b.n<-.78)&(b.v>.36),hx('fff7da'));front.put(b.m&(np.abs(b.n-.18)<.05)&(b.v<.88),hx('6b4119'));front.put(b.m&(np.abs(b.n-.30)<.045)&(b.v<.88),hx('ffe6a8'));pt=noise(X/40+8,Y/40,4,12)>.61;front.put(b.m&pt&(b.n>-.5)&(b.d>4),hx('4d8f7a'));front.put(b.m&(noise(X/40+8,Y/40,4,12)>.68)&(b.n>-.5)&(b.d>4),hx('86c4a8'))
    r=np.random.default_rng(2)
    for y in(60,92,124):front.put(b.m&(np.abs(Y-y)<5),hx(D));front.put(b.m&(np.abs(Y-y-8)<3),hx('ffe6a8'))
    col=(np.abs(X)<32)&(np.abs(Y-2)<13);front.ink(col,hx(D),3.4);front.put(col,hx(M[1]));front.put(col&(X<-6),hx(M[2]));grip(front,215,21,['3a2212','6a4222','9c6a3a'],'e9c98f',D,M,'wrap',-10);pm=np.hypot(X/1.35,Y+236)<25;front.ink(pm,hx(D),3.4);front.put(pm,hx(M[1]));front.put(pm&(Y>-236-X*.4),hx(M[2]));meta.update(grip=[0,-110])
def cubit():
    D='15100e';L=430;s=np.linspace(0,1,400);C=np.stack([0*s,L*s],1);w=lambda s:(36-6*np.sin(s*np.pi))*np.clip((1-s)/.30,0,1)**.62;b=Blade(C,w,w);M=['4a3a30','8a7464','c9b59e','fff2dc'];front.ink(b.m,hx(D),4);tones(front,b.m,.5+.28*np.sign(-b.u)+.35*(noise(X/20,Y/60,3,4)-.5),['5d646c','838c95','b3bcc4','dde4e8'],[.28,.5,.76]);front.put(b.m&(np.abs(b.u)<3.4)&(b.v<.86),hx('3b4046'));front.put(b.m&(np.abs(b.u+6)<2)&(b.v<.84),hx('f4f8fa'));front.put(b.m&(b.d<5)&(b.u<0),hx('ffffff'));r=np.random.default_rng(1)
    for k in range(9):x,y=r.uniform(-22,22),r.uniform(20,330);front.put(fill([(x,y),(x+14,y+34),(x+15,y+33),(x+2,y)])&b.m,hx('5d646c'))
    g=fill(np.r_[spline([(-58,22),(-28,8),(28,8),(58,22)],50),spline([(58,22),(30,-22),(-30,-22),(-58,22)],50)]);front.ink(g,hx(D),3.6);front.put(g,hx('8a6a3a'));front.put(g&(Y>-4),hx('c9a25c'));grip(front,170,20,['33200f','5f3f22','8f6538'],'e9c98f',D,['5a3f1c','a87c3c','e0bd78'],'wrap',-18);cp=np.hypot(X/1.3,Y+202)<24;front.ink(cp,hx(D),3.4);front.put(cp,hx('8a6a3a'));front.put(cp&(Y>-200),hx('c9a25c'));meta.update(grip=[0,-98])
def lamp():
    D='1b0d0a';sh=(np.abs(X)<13)&(Y<20)&(Y>-820);front.ink(sh,hx(D),3.6);front.put(sh,hx('6a4226'));front.put(sh&(X<-3),hx('94643a'));front.put(sh&(noise(X/6,Y/110,2,3)>.62),hx('4a2c18'))
    for y in(-90,-420):wr=(np.abs(X)<17)&(Y<y)&(Y>y-150);front.ink(wr,hx(D),3);front.put(wr,hx('8a2f24'));front.put(wr&(X<-4),hx('bd4a35'));front.put(wr&(((Y+X*.8)%22)<4),hx(D))
    s=np.linspace(0,1,500);L=560;C=np.stack([-26*np.sin(s*2.2)+120*s**2.4,150+L*s],1);b=Blade(C,lambda s:(34+26*np.sin(np.pi*s**.8))*np.where(s<.9,1,np.clip((1-s)/.1,0,1)**.6),lambda s:np.where(s<.97,17-6*s,11*np.clip((1-s)/.03,0,1)));shine(b.m,'ffa62b',.7);front.ink(b.m,hx(D),4);f=noise(b.u/40+noise(b.u/60,b.y/90,2,4)*2,b.y/140,3,9);tones(front,b.m,f+.30*(b.n<-.1)-.18*(b.n>.2),['c8620f','f08d1c','ffbe3d','ffe27a'],[.36,.52,.74]);front.put(b.m&(b.n<-.62+.10*np.sin(b.y/30)),hx('fff6cc'));front.put(b.m&(np.abs(b.n-.25)<.09)&(b.v<.95),hx('9c3f08'))
    M=['5a3515','a8712c','e3b45c','fff0c0'];ln=fill([(-44,28),(-58,70),(-50,128),(-30,160),(30,160),(50,128),(58,70),(44,28)]);shine(ln,'ffb12e',1.2);front.ink(ln,hx(D),4.2);front.put(ln,hx('ffcf55'));fl=np.stack([18*np.sin(np.linspace(0,2*np.pi,50))*np.sin(np.linspace(0,np.pi,50))**1.2,88+34*np.cos(np.linspace(0,2*np.pi,50))],1);front.put(fill(fl),hx('fffbe0'))
    for x in(-52,-20,20,52):q=np.abs(X-x*(1-((Y-90)/110)**2*.35))<4.5;front.put(q&ln,hx(M[0]))
    for y,w in((24,58),(162,40)):c=(np.abs(X)<w)&(np.abs(Y-y)<12);front.ink(c,hx(D),3.4);front.put(c,hx(M[1]));front.put(c&(X<-w*.2),hx(M[2]))
    tassel(44,20,['7a1f18','b8402e','e8785a','ffd9c0'],D,190,3,46);r=np.random.default_rng(3)
    for k in range(20):x,y=r.uniform(-190,210),r.uniform(60,800);q=np.hypot(X-x,Y-y)<r.uniform(2.5,6);front.put(q,hx('ffd36a'));shine(q,'ffb12e',.7,(8,))
    e=(np.abs(X)<17)&(Y<-790)&(Y>-836);front.ink(e,hx(D),3);front.put(e,hx(M[1]));meta.update(grip=[0,-165],two_handed=True)
def star():
    D='241322';L=1020;s=np.linspace(0,1,500);C=np.stack([0*s,L*s],1);w=lambda s:(33+12*np.sin(np.pi*np.clip((s-.25)/.75,0,1)))*np.clip((1-s)/.30,0,1)**.75;b=Blade(C,w,w);M=['8a5a1e','d9a03a','ffdf87','fffbe6'];shine(b.m,'ffe6a0',.45);front.ink(b.m,hx(D),4);st=STEEL(b);tones(front,b.m,np.where(b.u<0,.8,.4),['cfc3dc','cfc3dc','fbf4ff'],[.3,.6]);front.put(b.m&(st<.25)&(b.u>0),hx('e6dcf0'));front.put(b.m&(st<.10)&(b.u<0),hx('ffffff'));fu=(np.abs(b.u)<9*(1-b.v*.6))&(b.v<.70)&b.m;front.ink(fu,hx('8a5a1e'),1.6);front.put(fu,hx(M[1]));front.put(fu&(b.u<0),hx(M[2]))
    for k,y in enumerate(range(90,700,76)):t=np.linspace(0,2*np.pi,17);rr=np.where(np.arange(17)%2,2.4,9-k*.4);front.put(fill(np.stack([rr*np.sin(t),y+rr*np.cos(t)],1)),hx('fffbe6'))
    for a in(-1,1):
        t=np.linspace(0,1,120);ribbon(np.stack([a*(150*np.sin(t*2.2)+30*t),-10-330*t**1.3+40*np.sin(t*7+a)],1),17*np.sin(np.pi*(t*.86+.14))**.6,['6e0f1c','a81c2c','d8404a','ff9a98'],4+a,.05,D)
    g=fill(np.r_[spline([(-128,86),(-104,28),(-40,6),(40,6),(104,28),(128,86)],90),spline([(128,86),(112,6),(44,-30),(-44,-30),(-112,6),(-128,86)],90)]);front.ink(g,hx(D),4);front.put(g,hx(M[1]));front.put(g&(Y>-12+np.abs(X)*.32),hx(M[2]));t=np.linspace(0,2*np.pi,17);rr=np.where(np.arange(17)%2,20,np.where(np.arange(17)%4==0,66,44));sr=fill(np.stack([rr*np.sin(t),6+rr*np.cos(t)],1));shine(sr,'ffd868',1.1);front.ink(sr,hx(D),3.6);front.put(sr,hx('ffe68f'));front.put(sr&(X<0),hx('fffbe6'));grip(front,235,21,['3a1026','6c1c38','a63a55'],'f7e6c0',D,M,y0=-34);drop(front,0,-292,17,M,'ffe68f','ffffff',D);meta.update(grip=[0,-140])
globals()[N]();r=lambda a:cv2.resize(a,(CW,CH),interpolation=cv2.INTER_AREA)
for nm,L in(('back',back),('front',front)):c,a=r(L.c),r(L.a);c=c/np.maximum(a,1e-3)[...,None] if 0 else c;cv2.imwrite(f'{OD}/{N}-{nm}.png',(np.dstack([np.where(a[...,None]>.003,c/np.maximum(a[...,None],.003),0).clip(0,1),a.clip(0,1)])*255+.5).astype(np.uint8))
cv2.imwrite(f'{OD}/{N}-glow.png',(r(glow).clip(0,1)*255+.5).astype(np.uint8))
gx,gy=meta['grip'];meta['grip']=[GX+gx,GY-gy];json.dump(dict(meta,canvas=[CW,CH],avatar_height=2100),open(f'{OD}/{N}.json','w'))
