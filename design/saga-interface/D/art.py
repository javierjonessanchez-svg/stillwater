# Draws the six silhouette scenes. 1x coordinates (390x844), painted at 2x, masks at 4x.
import numpy as np, math, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
W,H=780,1688; S=4
Y,X=np.mgrid[0:H,0:W].astype(np.float32)/2
def ss(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def hexc(h): return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def noise(sx,sy,octv=5,seed=0,gain=.5):
    r=np.random.default_rng(seed); o=np.zeros((H,W),np.float32); a=1;t=0
    for k in range(octv):
        gw,gh=max(2,int(390/sx*2**k)+3),max(2,int(844/sy*2**k)+3)
        g=Image.fromarray(r.random((gh,gw)).astype(np.float32)).resize((W,H),Image.BICUBIC)
        o+=np.asarray(g)*a; t+=a; a*=gain
    o/=t; return np.clip((o-.5)*1.9+.5,0,1)
def blur(m,r): 
    if r<=0: return m
    k=max(1,int(r/4)); im=Image.fromarray(m.astype(np.float32))
    # box passes in numpy (works on float)
    a=m.astype(np.float32); 
    if k>1:
        a=np.asarray(im.resize((W//k,H//k),Image.BOX)); r=r/k
    n=max(1,int(r*1.1))
    for _ in range(3):
        for ax in(0,1):
            p=np.pad(a,[(n+1,n) if i==ax else (0,0) for i in(0,1)],mode='edge').cumsum(ax,dtype=np.float64)
            a=((np.take(p,range(2*n+1,p.shape[ax]),ax)-np.take(p,range(0,p.shape[ax]-2*n-1),ax))/(2*n+1)).astype(np.float32)
    if k>1: a=np.asarray(Image.fromarray(a).resize((W,H),Image.BICUBIC))
    return a
class M:
    def __init__(s): s.im=Image.new('L',(390*S,844*S),0); s.d=ImageDraw.Draw(s.im)
    def poly(s,p,f=255): s.d.polygon([(x*S,y*S) for x,y in p],fill=f); return s
    def disc(s,x,y,r,f=255): s.d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=f)
    def tube(s,p,w0,w1=None,f=255,wob=0,seed=0,pw=1):
        w1=w0 if w1 is None else w1; q=dense(p); r=random.Random(seed); n=len(q); v=0
        for i,(x,y) in enumerate(q):
            t=i/max(1,n-1); v=v*.93+r.gauss(0,1)*.07*3
            s.disc(x,y,max(.18,(w0+(w1-w0)*t**pw)*(1+wob*v)/2),f)
        return s
    def a(s): return np.asarray(s.im.resize((W,H),Image.BOX),np.float32)/255
def spline(P,step=1.0,closed=False):
    P=[np.array(p,float) for p in P]; Q=[P[-1]]+P+[P[0],P[1]] if closed else [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]
    o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]; n=max(2,int(np.hypot(*(c-b))/step))
        for k in range(n):
            t=k/n; o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    if not closed:o.append(tuple(P[-1]))
    return o
def dense(p,st=.5):
    o=[]
    for (a,b),(c,d) in zip(p,p[1:]):
        n=max(1,int(math.hypot(c-a,d-b)/st)); o+=[(a+(c-a)*k/n,b+(d-b)*k/n) for k in range(n)]
    return o+[p[-1]]
def rough(P,amp=.13,seed=0,mn=1.2):   # broken-stone edge, midpoint displacement
    r=random.Random(seed)
    def go(a,b,am):
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy)
        if L<mn: return [a]
        t=r.uniform(.32,.68); k=r.gauss(0,am)
        m=(a[0]+dx*t-dy*k,a[1]+dy*t+dx*k)
        return go(a,m,am*.96)+go(m,b,am*.96)
    o=[]
    for a,b in zip(P,P[1:]): o+=go(a,b,amp)
    return o+[P[-1]]
def yat(edge,x): return min((abs(p[0]-x),p[1]) for p in edge)[1]
def grass(m,edge,n,seed,h=(3,9),x0=-5,x1=395):
    r=random.Random(seed)
    cl=[r.uniform(x0,x1) for _ in range(max(3,n//9))]
    for _ in range(n):
        x=r.choice(cl)+r.gauss(0,7)
        if not x0<x<x1: continue
        y=yat(edge,x)+1.5; hh=r.uniform(*h); l=r.gauss(2.5,2.5)
        m.tube(spline([(x,y),(x+l*.3,y-hh*.6),(x+l,y-hh)],.6),1.0,.25)
def pine(m,x,y,h,seed):
    r=random.Random(seed); m.tube([(x,y+2),(x+r.gauss(0,.4),y-h)],h*.045+.4,.3); k=y-h*.1
    n=int(h/2.6)+5
    for i in range(n):
        t=i/n; yy=y-h*.12-(h*.88)*t; w=h*.2*(1-t)**.85*r.uniform(.6,1.25)+.5
        for s in(-1,1):
            ww=w*r.uniform(.65,1.15); m.poly([(x,yy-h*.055),(x+s*ww,yy+h*.05*r.uniform(.6,1.5)),(x+s*ww*.5,yy+h*.035),(x,yy+h*.06)])
class Scene:
    def __init__(s,dark,mid,glow,gx,gy,gr,seed=1,black='#0b0807',ar=1.0,cloud=.3):
        s.black=hexc(black); s.gx,s.gy=gx,gy
        d=np.sqrt(((X-gx)/ar)**2+(Y-gy)**2); g=np.exp(-(d/gr)**1.45); g2=np.exp(-(d/(gr*.42))**1.7)
        n=noise(190,75,6,seed); n2=noise(420,60,5,seed+9)
        t=np.clip(g*.95+(n-.5)*cloud*(.35+g)+(n2-.5)*cloud*.6,0,1)[...,None]
        a,b,c=hexc(dark),hexc(mid),hexc(glow)
        s.bg=np.where(t<.5,a+(b-a)*(t*2),b+(c-b)*(t*2-1))
        s.bg=s.bg+(1-s.bg)*(g2*.32)[...,None]
        s.im=s.bg.copy(); s.haze=np.stack([blur(s.bg[...,i],36) for i in range(3)],-1); s.g=g; s.tex=noise(60,26,6,seed+3,.62); s.fn=noise(210,46,5,seed+5)
    def layer(s,m,haze,fog=None,amt=0,rim=0,rd=(0,-1.6),tex=.02,col=None):
        base=s.black if col is None else hexc(col)
        c=base*(1-haze)+s.haze*haze
        if tex: c=c+((ridge(s.tex)-.35)*tex)[...,None]*(s.haze+.25)
        if fog:
            f=ss(fog[0],fog[1],Y+(s.fn-.5)*70)*amt*(.62+.6*s.fn); f=np.clip(f,0,1)[...,None]; c=c*(1-f)+s.haze*f
        if rim:
            sh=np.roll(m,(int(-rd[1]*2),int(-rd[0]*2)),(0,1)); e=np.clip(m-blur(sh,1.6),0,1)*(.25+1.1*s.tex)
            c=c+(e*rim*.62*(.12+s.g))[...,None]*(s.haze*1.25+.05)
        s.im=s.im*(1-m[...,None])+np.clip(c,0,1)*m[...,None]; return s
    def mist(s,y0,y1,y2,y3,amt,seed=2,sx=260,sy=34):
        n=noise(sx,sy,5,seed); f=ss(y0,y1,Y)*(1-ss(y2,y3,Y))*amt*(.25+1.1*n); f=np.clip(f,0,1)[...,None]
        s.im=s.im*(1-f)+(s.haze*1.05)*f; return s
    def ember(s,x,y,r,p=1.0,col='#ffa64a',core=True,mask=None):
        d=np.hypot(X-x,Y-y); g=(np.exp(-(d/r)**2)*.55+np.exp(-(d/(r*2.6))**1.3)*.34+np.exp(-(d/(r*.3))**2)*.6)*p
        if mask is not None: g=g*mask
        s.im=1-(1-np.clip(s.im,0,1))*(1-np.clip(g[...,None]*hexc(col),0,1)); return s
    def lit(s,m,col,a=1): s.im=s.im*(1-m[...,None]*a)+hexc(col)*m[...,None]*a; return s
    def add(s,m,col): s.im=1-(1-np.clip(s.im,0,1))*(1-np.clip(m[...,None]*hexc(col),0,1)); return s
    def save(s,f,grain=.018,q=93):
        g=np.random.default_rng(4).normal(0,grain,(H,W,1)); im=np.clip(s.im+g*(.35+s.im),0,1)
        Image.fromarray((im*255).astype(np.uint8)).save(f,quality=q,subsampling=0); print(f)
def ridge(n): return 1-np.abs(n*2-1)
def at(P,x,y,k,flip=1): return [(x+a*k*flip,y+b*k) for a,b in P]
# ---- the traveller, facing right, 100 units tall, feet on 0
CLOAK=[(2,-99),(7,-96.5),(10.5,-91),(9.5,-88),(10.6,-85.5),(8.6,-83.5),(9,-81),(12,-77),(18,-70),(25,-65.5),(28.5,-66),(29.2,-63),(26,-60.5),(23,-57),(20,-50),(15.5,-55),(13,-58),(12.5,-45),(14.5,-30),(17,-17),(15.5,-12.5),(9,-14),(2,-10.5),(-6,-13),(-13,-9.5),(-21,-13.5),(-29,-10),(-25,-22),(-20,-36),(-16.5,-50),(-15,-62),(-16.5,-70),(-14,-77),(-9,-82),(-8.5,-89),(-6,-95.5),(-2,-99)]
def traveller(m,x,y,h):
    k=h/100; m.poly(spline(at(CLOAK,x,y,k),.5,True))
    m.poly(spline(at([(7,-18),(14,-18),(16,-8),(16.5,-3.4),(22,-1.4),(22.5,.6),(12,.8),(11.5,-5)],x,y,k),.5,True))
    m.poly(spline(at([(-10,-18),(-2,-18),(-6,-9),(-10,-4),(-7.5,-.6),(-8.6,.8),(-14,-3.4),(-15.5,-6)],x,y,k),.5,True))
    # bundle and strap on the back
    m.poly(spline(at([(-12,-79),(-20,-80),(-25,-74),(-25.5,-64),(-21,-58),(-14,-58)],x,y,k),.5,True)); m.tube(spline(at([(-24,-80),(-19,-83),(-11,-81)],x,y,k)),5*k,4.4*k)
    # staff with a crook, lantern hanging from it
    m.tube(spline(at([(31,1.5),(29.5,-30),(28,-64),(28.6,-100),(28.4,-113),(32,-121),(39,-121.5),(42,-115),(40.5,-110.5)],x,y,k),.5),2.7*k,2.1*k,wob=.12,seed=3)
    lx,ly=x+40.5*k,y-98*k; lamp(m,lx,ly,k); return lx,ly
def lamp(m,x,y,k):
    m.tube([(x,y-12.5*k),(x,y-8*k)],.9*k); m.poly(at([(-4.2,-5.2),(-1.2,-9),(1.2,-9),(4.2,-5.2)],x,y,k)); m.poly(at([(-4.4,5.6),(4.4,5.6),(3.4,8),(-3.4,8)],x,y,k))
    for a in(-3.5,3.5): m.tube([(x+a*k,y-5.5*k),(x+a*.92*k,y+6*k)],.85*k)
def flame(x,y,k,sc=1): return spline([(x-2.2*k*sc,y+2.6*k*sc),(x-1.5*k*sc,y-1*k*sc),(x+.3*k*sc,y-5*k*sc),(x+1.7*k*sc,y-1.2*k*sc),(x+2.1*k*sc,y+2.6*k*sc),(x,y+4.4*k*sc)],.3,True)
def robed(m,x,y,h,arms,seed,flip=1):
    r=random.Random(seed); k=h/100*r.uniform(.93,1.07); j=lambda a:a+r.uniform(-1.5,1.5)
    m.poly(spline(at([(0,-100),(6.5,-96),(7,-87),(5,-82),(13,-76),(14,-60),(13,-40),(19,j(-4)),(17,0),(-17,0),(-20,j(-5)),(-13,-40),(-14,-62),(-12,-76),(-5,-82),(-7.5,-88),(-6,-96)],x,y,k,flip),.4,True))
    if arms:
        for s in (arms if isinstance(arms,tuple) else(-1,1)):
            e=r.uniform(16,24); u=r.uniform(-122,-106)
            m.tube(spline(at([(s*9,-73),(s*(e-2),-82),(s*e,u)],x,y,k,flip),.4),9*k,4*k)
            m.poly(at([(s*8,-76),(s*(e+1),-88),(s*(e-1),-76),(s*13,-58)],x,y,k,flip))
def pad(m,x,y,w,h,r):   # one cedar tier: domed above, nearly flat and ragged below
    P=[]; n=22; bump=[r.uniform(.72,1.12) for _ in range(n+1)]
    for i in range(n+1): t=i/n; P.append((x-w/2+w*t,y-h*math.sin(math.pi*t)**.62*bump[i]))
    for i in range(1,12): t=1-i/12; P.append((x-w/2+w*t,y+h*.16*r.uniform(-.4,1.2)*math.sin(math.pi*t)))
    P=spline(P,1,True); m.poly(P)
    for _ in range(int(w*3.0)):
        q=r.choice(P); up=q[1]<y-h*.1; a=(-math.pi/2+r.gauss(0,.8)) if up else r.gauss(0,.9)+(0 if q[0]>x else math.pi); L=r.uniform(1.3,3.3)
        leaf(m,q[0]+math.cos(a)*L*.55,q[1]+math.sin(a)*L*.55,L,a)
def leafy(m,x,y,rx,ry,n,seed,size=None):
    r=random.Random(seed)
    for dx,dy,w,h in[(-.05,.42,1.75,.62),(-.62,.12,.95,.55),(.60,.20,1.0,.6),(.08,-.02,1.5,.75),(-.34,-.34,.95,.55),(.42,-.30,.92,.55),(.02,-.62,.95,.55)]:
        pad(m,x+(dx+r.uniform(-.09,.09))*rx,y+(dy+.12+r.uniform(-.07,.07))*ry,w*rx*r.uniform(.9,1.1),h*ry*r.uniform(.9,1.15),r)
def leaf(m,x,y,l,a,f=255):
    c,s=math.cos(a),math.sin(a); m.poly([(x+(u*c-v*s)*l,y+(u*s+v*c)*l) for u,v in[(-1,0),(-.45,.36),(.2,.36),(1,0),(.25,-.34),(-.45,-.32)]],f)
def houses(m,edge,x0,x1,seed,s=1):
    r=random.Random(seed); x=x0
    while x<x1:
        w=r.uniform(7,14)*s; h=r.uniform(5,12)*s; y=yat(edge,x+w/2)+3
        m.poly([(x,y),(x+.3,y-h),(x+w*.4,y-h-.5),(x+w,y-h+.2),(x+w,y)])
        if r.random()>.55: m.poly([(x+w*.15,y-h),(x+w*.17,y-h-4*s),(x+w*.6,y-h-3.8*s),(x+w*.6,y-h)])
        x+=w*r.uniform(.8,1.25)
# ================= scenes
HOME_EDGE=[(-12,272),(30,268),(74,279),(128,287),(176,309),(222,335),(268,352),(318,389),(362,407),(402,428)]
def home(light=False):
    if light: s=Scene('#f0b98a','#fbd9ab','#fff8e2',258,232,250,seed=11,black='#6b4a35',cloud=.34)
    else: s=Scene('#18110f','#7a5f52','#f6cfa0',256,250,205,seed=11,cloud=.34)
    hz=(lambda d,l:l if light else d)
    e=rough([(-9,300),(40,262),(84,274),(128,236),(168,262),(214,284),(262,270),(310,288),(352,262),(400,280)],.14,5); s.layer(M().poly(e+[(400,844),(-9,844)]).a(),hz(.74,.8),(250,340),.9)
    # the mountain gate: two colossal stone walls, running out of the top of the frame
    Lg=rough([(-9,-9),(190,-9),(182,28),(170,58),(181,92),(163,132),(166,176),(143,222),(158,276),(178,330),(186,420)],.10,21); s.layer(M().poly(Lg+[(-9,420)]).a(),hz(.13,.5),(118,236),.97,rim=.55,rd=(1.6,-.4),tex=.045)
    Rg=rough([(330,-9),(338,40),(322,84),(343,120),(332,176),(346,214),(330,262),(318,330),(300,420)],.10,33); s.layer(M().poly(Rg+[(400,420),(400,-9)]).a(),hz(.09,.45),(150,300),.95,rim=.55,rd=(-1.6,-.4),tex=.045)
    # the town on its hill
    e=rough([(130,372),(172,338),(214,318),(252,314),(292,324),(340,346),(400,352)],.07,8); m=M(); m.poly(e+[(400,500),(130,500)]); houses(m,e,204,300,4,.8); s.layer(m.a(),hz(.32,.55),(318,380),.85)
    if not light:
        m=M(); m.poly([(247,318),(247.3,313.6),(249.2,312),(251,313.6),(251.2,318)]); s.lit(m.a(),'#ffd89a'); s.ember(249,315,7,.75)
    s.mist(300,352,380,430,.8,seed=6)
    # near ridge
    e=rough(HOME_EDGE,.075,14); m=M(); m.poly(e+[(402,850),(-12,850)]); grass(m,e,150,3)
    r=random.Random(6)
    for x,h in[(6,60),(20,82),(33,47),(368,30),(381,43),(392,36)]: pine(m,x,yat(e,x)+2,h,int(x))
    fx=112; fy=yat(e,fx)+2.5; f=M(); lx,ly=traveller(f,fx,fy,104)
    if light:
        near=m.a(); s.layer(near,.0,None,0,rim=0,col='#6b4a35',tex=.06)
        # morning mist fills the slope: the shape turns to light
        d=Y-np.interp(X[0],[p[0] for p in HOME_EDGE],[p[1] for p in HOME_EDGE])[None,:]
        f1=(np.clip(ss(-4,66,d+(s.fn-.5)*34),0,1)*near)[...,None]; s.im=s.im*(1-f1)+hexc('#fff7e8')*f1
        e4=rough([(-12,716),(60,738),(150,752),(240,744),(320,726),(402,700)],.06,51); m4=M().poly(e4+[(402,850),(-12,850)]).a()[...,None]; g4=(1-ss(705,800,Y)*.35)[...,None]; s.im=s.im*(1-m4)+(hexc('#f3d9b4')*g4+hexc('#fff3dd')*(1-g4))*m4
        s.layer(f.a(),0,col='#3a2519',tex=0,rim=.5,rd=(1.2,-.8)); 
    else:
        s.layer(m.a(),0,rim=.55,tex=.035); s.layer(f.a(),0,rim=.5,rd=(1.2,-.6),tex=0)
    s.lit(M().poly(flame(lx,ly,1.04)).a(),'#fff0c4'); s.ember(lx,ly,13,1.0 if not light else .6)
    if not light:   # lamplight touching his front and the ground
        ff=f.a(); e2=np.clip(ff-blur(np.roll(ff,-5,1),1.5),0,1); s.add(e2*np.exp(-np.hypot(X-lx,Y-ly)/42)*1.1,'#ff9a45')
        nn=m.a(); e3=np.clip(nn-blur(np.roll(nn,5,0),2),0,1); s.add(e3*np.exp(-np.hypot(X-lx,Y-fy)/38)*.9,'#ff9a45')
    s.save('home-light.jpg' if light else 'home.jpg')
ROCK=[(-12,196),(10,168),(38,150),(58,118),(92,104),(118,96),(142,104),(158,126),(172,160),(204,196),(218,236),(250,272),(262,318),(294,352),(306,400),(340,438),(352,486),(376,520),(402,560)]
def rock():
    s=Scene('#4b362b','#cba48b','#fbdfb6',286,150,260,seed=24,cloud=.3)
    e=rough([(180,420),(236,372),(268,392),(318,330),(352,352),(402,316)],.15,3); s.layer(M().poly(e+[(402,844),(180,844)]).a(),.90,(350,470),.85)
    e=rough([(240,470),(300,436),(340,452),(402,420)],.12,5); s.layer(M().poly(e+[(402,844),(240,844)]).a(),.84,(440,540),.9)
    e=rough(ROCK,.13,41); m=M(); m.poly(e+[(402,850),(-12,850)]); grass(m,e,46,8,(2,6)); s.layer(m.a(),.015,(548,664),1.0,rim=1.0,rd=(1.4,-1.0),tex=.05)
    # mist and water light at its foot
    g=np.exp(-((X-250)/230)**2-((Y-668)/62)**2)*.75; n=noise(230,22,5,77); g=np.clip(g*(.55+.8*n),0,1)[...,None]; s.im=s.im*(1-g)+hexc('#d9b88a')*g
    e=rough([(-12,712),(50,704),(120,716),(200,708),(280,717),(340,706),(402,700)],.045,9); m=M(); m.poly(e+[(402,850),(-12,850)]); grass(m,e,60,5,(2,6))
    P=[(74,43,(1,),1),(100,50,0,1),(121,29,(-1,1),1),(146,48,(-1,1),1),(181,52,(1,),1),(206,46,(-1,1),1),(226,27,(1,),1),(252,50,(-1,1),1),(284,44,0,-1),(309,49,(-1,),1)]
    for i,(x,h,a,f) in enumerate(P): robed(m,x,yat(e,x)+2,h,a,i+3,f)
    k=.5; lx,ly=181+11.5,yat(e,181)-59; lamp(m,lx,ly+7,k)
    s.layer(m.a(),0,rim=.5,tex=.03); s.lit(M().poly(flame(lx,ly+7,k)).a(),'#fff0c4'); s.ember(lx,ly+7,11,1.1); s.save('rock.jpg')
def hull(u,v):  # u along the plank from the stem, v from rail(0) to keel(1)
    st=spline([(66,214),(86,286),(100,370),(113,460),(131,560),(158,660),(176,720)],2); a=st[min(len(st)-1,int(v*(len(st)-1)))]
    R=(402,318+v*(716-318)); b=((a[0]+R[0])/2-26*(1-v),(a[1]+R[1])/2+(30-26*v)); q=lambda i:(1-u)**2*a[i]+2*u*(1-u)*b[i]+u*u*R[i]; return q(0),q(1)
def ship():
    s=Scene('#1a1210','#8b6858','#f8cf9c',96,330,250,seed=31,cloud=.32)
    e=rough([(-12,520),(40,488),(84,500),(130,470),(200,500),(402,480)],.13,3); s.layer(M().poly(e+[(402,844),(-12,844)]).a(),.7,(480,600),.8)
    e=rough([(-12,596),(30,580),(70,590),(120,604),(402,600)],.09,7); s.layer(M().poly(e+[(402,844),(-12,844)]).a(),.45,(590,650),.8)
    # water
    w=ss(640,662,Y+(s.fn-.5)*4); wn=noise(150,5,4,55); wc=hexc('#0d0a08')+(s.haze*(np.clip(wn-.42,0,1)*1.5*np.exp(-((X-70)/150)**2)*(1-ss(690,800,Y)))[...,None]); s.im=s.im*(1-w[...,None])+wc*w[...,None]
    # mast and rigging behind
    m=M(); m.tube([(300,-20),(292,330)],15,19); m.tube(spline([(402,58),(300,74),(172,96)],2),9,5,wob=.05)
    fur=spline([(402,52),(360,62),(300,72),(240,84),(180,92)],2); m.tube(fur,22,12,wob=.55,seed=6)     # furled sail
    for q in(396,350,318,268,226,196): m.tube([(q,60+(402-q)*.17-8),(q-1.5,60+(402-q)*.17+15)],2.0)
    s.layer(m.a(),.22,rim=.7,rd=(-1.5,.6),tex=.05)
    m=M()
    for a,b in(((294,-10),(12,146)),((297,40),(64,198)),((296,76),(402,322)),((296,60),(360,322)),((176,95),(210,300)),((176,95),(88,232))): m.tube(spline([a,((a[0]+b[0])/2,(a[1]+b[1])/2+7),b],2),1.3)
    s.layer(m.a(),.2,tex=0)
    m=M(); top=[hull(i/60,0) for i in range(61)]; bot=[hull(i/60,1) for i in range(61)]; st=[hull(0,i/60) for i in range(61)]
    m.poly(top+bot[::-1]+st[::-1]); 
    m.poly(spline([(66,226),(58,206),(52,184),(56,170),(66,166),(75,174),(76,190),(84,214),(92,236)],1,True))  # stem head
    m.tube([(100,252),(14,142),(10,137)],13,6)                                             # bowsprit
    rail=[(x,y-13) for x,y in top[4:]]; m.tube(rail,4.6,6)
    for i in range(6,61,5): x,y=top[i]; m.tube([(x,y),(x+.5,y-13)],3.6,3.2)
    hm=m.a(); s.layer(hm,0,(640,730),.32,rim=1.2,rd=(-1.5,-.8),tex=.045)
    # planks: soft worn seams, each catching the mist light near the stem
    pl=np.zeros((H,W),np.float32)
    for v in(.03,.185,.34,.495,.65,.805,.94):
        q=M(); L=[hull(i/80,v) for i in range(81)]; q.tube(L,2.6,3.8,wob=.25,seed=int(v*99)); a=q.a(); lo=np.clip(np.roll(a,3,0)-a,0,1); s.im*= (1-a*.75)[...,None]; pl+=lo
    pl*=np.exp(-np.clip(X-80,0,None)/130)*.42+.055; s.im=s.im+(pl*hm)[...,None]*s.haze.max((0,1))*hexc('#ffdcae')
    q=M()
    for v in(.03,.185,.34,.495,.65,.805):
        for u in(.06,.34,.66,.94): x,y=hull(u,v); q.disc(x,y+7,1.15); q.disc(x+5,y+11,1.15)
    s.im+= (q.a()*.09)[...,None]*hexc('#ffdcae')
    # wake line and lantern
    f=np.exp(-((Y-722+(s.fn-.5)*16)/7)**2)*np.exp(-((X-190)/150)**2)*.4*wn; s.add(f,'#e8c79a')
    m=M(); lx,ly=24,222; m.tube([(24,155),(24,206)],1.5); lamp(m,lx,ly,2.3); s.layer(m.a(),0,tex=0); s.lit(M().poly(flame(lx,ly,2.3)).a(),'#fff0c4'); s.ember(lx,ly,24,1.0)
    r=np.exp(-((X-26)/ (8+np.clip(Y-650,0,None)*.10))**2)*ss(655,672,Y)*(1-ss(700,770,Y))*np.clip(noise(34,3.6,3,71)*2.6-1.0,0,1); s.add(r*.9,'#ff9f48'); s.save('ship.jpg')
# ---- the tree
LIMBS={ # name:(points, width at root, width at tip, leaf mass x,y,rx,ry)
 'selfcontrol':([(182,588),(158,556),(128,552),(98,572),(66,566),(44,540),(40,514)],46,14,(58,474,64,42)),
 'kindness':([(208,588),(234,552),(266,548),(292,566),(326,560),(348,534),(350,512)],46,14,(336,468,62,42)),
 'knowledge':([(186,566),(166,514),(134,474),(98,448),(66,424),(48,392),(54,360)],44,14,(58,322,68,46)),
 'perseverance':([(206,566),(226,510),(258,474),(292,450),(322,424),(342,392),(334,360)],44,14,(326,318,70,46)),
 'wisdom':([(190,560),(182,486),(166,424),(150,372),(126,322),(106,284),(108,248)],46,14,(94,196,68,46)),
 'courage':([(202,560),(212,486),(232,424),(246,372),(266,322),(286,284),(284,248)],44,14,(300,200,68,46)),
 'love':([(196,560),(200,470),(188,390),(200,310),(192,236),(196,176)],56,20,(197,122,84,58))}
STEPS={'selfcontrol':3,'kindness':3,'knowledge':4,'perseverance':4,'wisdom':4,'courage':4}
def step_pts():
    o={}
    for k,n in STEPS.items():
        q=spline(LIMBS[k][0],1); a,b=(.36,.86) if n==3 else (.30,.87); o[k]=[q[int(len(q)*(a+(b-a)*i/(n-1)))] for i in range(n)]
    return o
def tree():
    s=Scene('#1e1411','#8f6a58','#fbd8a8',196,300,285,seed=47,cloud=.3)
    e=rough([(-12,610),(34,572),(66,590),(112,548),(160,582),(232,560),(280,584),(330,540),(368,566),(402,556)],.14,3); s.layer(M().poly(e+[(402,844),(-12,844)]).a(),.7,(570,680),.85)
    e=rough([(-12,640),(60,622),(140,640),(260,632),(330,616),(402,636)],.08,6); s.layer(M().poly(e+[(402,844),(-12,844)]).a(),.46,(620,690),.8)
    # far leaves, one step back in the mist, give the crown depth
    m=M()
    for i,(k,v) in enumerate(LIMBS.items()): x,y,rx,ry=v[3]; leafy(m,x+(8 if x<196 else -8 if x>200 else 0),y+8,rx*1.05,ry*1.14,300,90+i,(2,4))
    s.layer(m.a(),.60,tex=.02)
    m=M(); r=random.Random(12)
    for i,(k,v) in enumerate(LIMBS.items()):
        P,w0,w1,(x,y,rx,ry)=v; m.tube(spline(P,1),w0*1.12,w1,wob=.10,seed=i+2,pw=.8)
        tip=P[-1]
        for j in range(6):    # boughs inside the leaves
            a=-math.pi/2+(j-2.5)*.42; L=r.uniform(.8,1.12); ex,ey=x+math.cos(a)*rx*L,y+math.sin(a)*ry*L; m.tube(spline([tip,((tip[0]+ex)/2+r.uniform(-6,6),(tip[1]+ey)/2+r.uniform(-1,7)),(ex,ey)],1),w1*.55,1.0,wob=.2,seed=j)
        q=spline(P,1)
        for j in range(5):    # side twigs with a few leaves
            t=r.uniform(.42,.95); p=q[int(t*(len(q)-1))]; sd=r.choice((-1,1)); a=-math.pi/2+sd*r.uniform(.5,1.25); L=r.uniform(16,32)
            e1=(p[0]+math.cos(a)*L*.6,p[1]+math.sin(a)*L*.45); e2=(p[0]+math.cos(a)*L*.9,p[1]+math.sin(a)*L*1.0); T=spline([p,e1,e2],1); m.tube(T,4.2,.7,wob=.2,seed=j)
            for z in range(9): g=r.choice(T[len(T)//2:]); leaf(m,g[0]+r.gauss(0,3.4),g[1]+r.gauss(0,3),r.uniform(2,3.8),r.uniform(0,6.28))
        leafy(m,x,y,rx,ry,430,20+i)
    # trunk, flaring into roots
    LT=spline([(158,535),(148,580),(150,620),(142,654),(122,676),(80,690),(36,702)],1); RT=spline([(360,704),(314,690),(276,678),(254,656),(246,620),(248,580),(236,535)],1); m.poly(rough(LT[::6],.05,3)+rough(RT[::6],.05,4))
    for i,(P,w) in enumerate([([(168,630),(140,668),(98,684),(52,690),(4,704)],20),([(180,640),(168,684),(140,704),(120,716)],22),([(212,640),(226,684),(262,702),(290,716)],22),([(228,630),(256,666),(300,682),(346,690),(396,704)],20)]): m.tube(spline(P,1),w,3,wob=.14,seed=i+30)
    e=rough([(-12,708),(60,699),(130,694),(200,690),(270,694),(340,700),(402,707)],.05,17); m.poly(e+[(402,850),(-12,850)]); grass(m,e,90,2,(2,7))
    tm=m.a(); s.layer(tm,0,rim=.75,rd=(0,-1.4),tex=.02)
    # bark: long quiet grain that follows each limb
    q=M(); r=random.Random(5)
    for k,v in LIMBS.items():
        P=spline(v[0],1); n=len(P)
        for j in range(8):
            o=r.uniform(-.4,.4); a=r.uniform(0,.6); b=min(1,a+r.uniform(.15,.4)); L=[]
            for i in range(int(a*n),int(b*n)-1,2):
                w=v[1]+(v[2]-v[1])*(i/n)**.8; dx,dy=P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]; d=math.hypot(dx,dy) or 1; oo=o+.05*math.sin(i*.09+j); L.append((P[i][0]-dy/d*w*oo,P[i][1]+dx/d*w*oo))
            if len(L)>4: q.tube(L,1.3,.3)
    s.add(blur(q.a(),.6)*tm*.13,'#ffd2a0')
    # ember veins: heart of the trunk up into Wisdom, as far as the second step
    P=spline([(196,650),(194,612)]+LIMBS['wisdom'][0],1); st=step_pts()['wisdom']; end=min(range(len(P)),key=lambda i:math.hypot(P[i][0]-st[1][0],P[i][1]-st[1][1])); v=M(); r=random.Random(8)
    def path(a,b,o0,o1,j):
        L=[]
        for i in range(a,b,2):
            t=i/len(P); w=46+(14-46)*t**.8; dx,dy=P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]; d=math.hypot(dx,dy) or 1; u=(i-a)/(b-a); oo=o0+(o1-o0)*u**.7+.05*math.sin(i*.075+j*2.1)+.022*math.sin(i*.27+j); L.append((P[i][0]-dy/d*w*oo,P[i][1]+dx/d*w*oo))
        return L
    v.tube(path(0,int(end*1.13),0,.02,0),5.2,.6,wob=.35,seed=1,pw=1.2)
    for j,(a,b,o,w) in enumerate([(.10,.42,-.36,2.2),(.16,.55,.34,2.4),(.30,.62,-.3,1.9),(.42,.80,.36,1.9),(.55,.86,-.34,1.6),(.70,1.02,.32,1.4),(.24,.40,.42,1.2),(.62,.76,-.42,1.0)]): v.tube(path(int(a*end),int(b*end),0,o,0 if j<0 else 0),w,.3,wob=.4,seed=j+5)
    for a,b in(((196,642),(150,676)),((196,642),(178,690)),((198,642),(222,688)),((199,642),(262,678))): v.tube(spline([a,((a[0]*1.3+b[0]*.7)/2,(a[1]+b[1])/2+5),((a[0]*.5+b[0]*1.5)/2,(a[1]*.4+b[1]*1.6)/2-2),b],1),3.0,.3,wob=.4,seed=a[0]+b[0])
    vm=v.a()*tm; s.add(blur(vm,9)*1.5,'#ff7a22'); s.add(blur(vm,2.4)*.9,'#ff9a3c'); s.lit(vm*(1-.55*ss(640,680,Y)),'#ffd48c',.92)
    # leaves of Wisdom beginning to glow from underneath
    lv=M(); x,y,rx,ry=LIMBS['wisdom'][3]; r=random.Random(3)
    for _ in range(150):
        a=r.uniform(0,6.283); d=r.uniform(.35,.98); px,py=x+math.cos(a)*rx*d,y+math.sin(a)*ry*.62*d+8
        if (abs(px-x)>46 or py-y>14) and r.random()<.2+.8*(math.sin(a)+1)/2: leaf(lv,px,py,r.uniform(1.8,3.8),r.uniform(0,6.28),r.randint(90,255))
    L=lv.a()*tm; s.add(blur(L,7)*.5,'#ff8a30'); s.lit(L,'#f3a24c',.9)
    # traveller at the roots, for scale
    f=M(); lx,ly=traveller(f,70,yat(e,70)+1,31); s.layer(f.a(),0,tex=0); s.ember(lx,ly,6,.9); s.save('tree.jpg')
SHEEP=[(-15,-16),(-13,-21),(-6,-24),(2,-23.5),(9,-24),(13,-21),(15,-22.5),(17,-25.5),(20,-26),(24,-22),(25,-19),(22,-17.4),(18,-17.5),(16,-13),(12,-8.6),(4,-7.6),(-6,-8),(-13,-10)]
def sheep(m,x,y,k,f,seed,graze=False):
    r=random.Random(seed); P=[(a,b+(10 if graze and a>14 else 0)) for a,b in SHEEP]; m.poly(spline(at(P,x,y,k,f),.4,True))
    for i in range(26): a=r.uniform(0,6.283); m.disc(x+(math.cos(a)*13)*k*f,y+(-15.8+math.sin(a)*7.3)*k,r.uniform(1.6,2.8)*k)
    m.poly(at([(16,-24.5+(10 if graze else 0)),(12.4,-21.6+(10 if graze else 0)),(16.5,-21+(10 if graze else 0))],x,y,k,f))
    for a in(-10,-6.5,7,10.5): m.tube([(x+a*k*f,y-9*k),(x+(a+r.uniform(-.8,.8))*k*f,y)],2.3*k,1.7*k)
HILL=[(-12,508),(50,489),(110,480),(170,474),(226,466),(286,452),(340,436),(402,424)]
def staff():
    s=Scene('#1c0e10','#7f4650','#f7c49c',212,206,215,seed=63,cloud=.34,black='#0c0708')
    e=rough([(-12,410),(48,362),(92,380),(150,340),(214,376),(300,346),(350,372),(402,340)],.13,3); s.layer(M().poly(e+[(402,844),(-12,844)]).a(),.68,(360,470),.8)
    e=rough([(-12,458),(80,436),(180,446),(280,414),(402,396)],.08,6); m=M(); m.poly(e+[(402,844),(-12,844)])
    for x in(300,316,338,352,371,388): pine(m,x,yat(e,x)+2,20+(x*7)%17,x)
    s.layer(m.a(),.42,(420,500),.8)
    e=rough(HILL,.05,12); m=M(); m.poly(e+[(402,850),(-12,850)]); grass(m,e,150,3,(3,9))
    for x,k,f,g in((46,1.15,1,0),(92,1.02,1,1),(286,1.0,-1,0),(322,1.15,-1,1),(262,.62,-1,0),(362,.95,-1,0)): sheep(m,x,yat(e,x)+2,k,f,x,g)
    s.layer(m.a(),0,rim=.6,tex=.03)
    # the staff: one long piece of worn wood, crook opening to the right
    C=[(171,486),(172,430),(168,370),(172,310),(168,250),(168,196),(165,156),(170,118),(188,92),(214,82),(240,91),(254,114),(253,140),(239,156),(226,153)]
    m=M(); m.tube(spline(C,1),15,10.5,wob=.10,seed=5); m.disc(226,153,6.4)
    for x,y,q in((169.5,352,9),(168.6,268,8.7),(166.4,186,7.8)):
        for t in range(-16,17): m.disc(x+(1.5 if y==268 else -1.4)*math.cos(t/16*1.57),y+t*.8,q*(.72+.28*math.cos(t/16*1.57)))
    sm=m.a(); s.layer(sm,0,rim=1.6,rd=(1.6,-.5),tex=.05)
    g=M(); r=random.Random(2); P=spline(C,1)
    for j in range(16):
        a=r.randint(0,len(P)-120); L=[]; o=r.uniform(-5,5)
        for i in range(a,min(len(P)-2,a+r.randint(50,150)),2):
            dx,dy=P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]; d=math.hypot(dx,dy); oo=o+math.sin(i*.05+j)*.9; L.append((P[i][0]-dy/d*oo,P[i][1]+dx/d*oo))
        g.tube(L,1.1,.3)
    s.add(blur(g.a(),.5)*sm*.42,'#d98a5c')
    c=M()  # cord binding
    for i in range(9): y=404+i*5; c.tube(spline([(162,y+3),(170,y+5),(179,y)],.6),3.1)
    c.tube(spline([(178,440),(188,452),(186,470),(192,484)],1),2.4,1.4); c.tube(spline([(178,442),(183,456),(180,476)],1),2.2,1.2)
    cm=c.a(); s.lit(cm,'#22120f'); s.add(np.clip(cm-np.roll(cm,3,0),0,1)*.6,'#c07a58')
    m=M(); lx,ly=226,204; m.tube([(226,156),(226,186)],1.7); lamp(m,lx,ly,2.35); lm=m.a(); s.layer(lm,0,tex=0); s.lit(M().poly(flame(lx,ly,2.35)).a(),'#fff2cc'); s.ember(lx,ly,27,1.05)
    e2=np.clip(sm-blur(np.roll(sm,-7,1),2),0,1); s.add(e2*np.exp(-np.hypot(X-lx,Y-ly)/85)*1.1,'#ff9a48'); s.save('staff.jpg')
def ember_slab():   # the button: a glowing coal, hot in the middle, darker at its broken edge
    P=[(22,30),(60,25),(120,29),(190,24),(260,27),(330,22),(352,20),(349,32),(352,46),(345,62),(330,74),(270,77),(200,75),(130,79),(60,76),(30,78),(19,68),(16,50)]
    q=spline(P,9,True); m=M(); m.poly(rough(q+[q[0]],.03,7)); a=m.a(); inn=blur(a,11); n=noise(46,13,5,3,.6); n2=noise(120,18,4,8)
    t=np.clip(ss(.45,1.0,inn)*.40+.12+(n-.5)*.10+(n2-.5)*.16+.30*np.exp(-((X-120)/85)**2),0,1)[...,None]
    c0,c1,c2=hexc('#d9591a'),hexc('#ff9a3e'),hexc('#ffdc97'); c=np.where(t<.5,c0+(c1-c0)*t*2,c1+(c2-c1)*(t*2-1))
    e=np.clip(a-np.roll(a,3,0),0,1); c=c*(1-e[...,None]*.0)+e[...,None]*.35*hexc('#fff0c0'); e2=np.clip(a-np.roll(a,-4,0),0,1); c=c*(1-e2[...,None]*.45)
    im=np.dstack([np.clip(c,0,1),a])[20:180,20:724]; Image.fromarray((im*255).astype(np.uint8)).save('ember.png'); print('ember.png')
if __name__=='__main__':
    import json; json.dump({k:[[round(a,1) for a in p] for p in v] for k,v in step_pts().items()},open('steps.json','w'))
    A={'home':home,'light':lambda:home(True),'rock':rock,'ship':ship,'tree':tree,'staff':staff,'ember':ember_slab}
    for k in(sys.argv[1:] or A): A[k]()
