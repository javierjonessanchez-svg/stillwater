import numpy as np, math
from PIL import Image,ImageDraw,ImageFilter
W,H=780,1688
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
def hx(s): s=s.lstrip('#'); return np.array([int(s[i:i+2],16)/255 for i in(0,2,4)],np.float32)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t):
    t=np.asarray(t,np.float32)
    if t.ndim==2: t=t[...,None]
    return a*(1-t)+b*t
def im(a): return Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))
def blur(a,r):
    if a.ndim==2:
        lo,hi=a.min(),a.max()+1e-6
        return np.asarray(im((a-lo)/(hi-lo)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255*(hi-lo)+lo
    return np.asarray(im(a).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
def vnoise(h,w,gy,gx,rng):
    g=rng.standard_normal((max(4,int(gy)+3),max(4,int(gx)+3))).astype(np.float32)
    return np.asarray(Image.fromarray(g,'F').resize((w,h),Image.BICUBIC))
def fbm(h,w,gy,gx,o,seed,gain=.5,ridge=False):
    r=np.random.default_rng(seed); s=0;a=1;p=1
    for i in range(o):
        n=vnoise(h,w,gy*2**i,gx*2**i,r)
        if ridge: n=(1-np.minimum(np.abs(n)*1.1,1))**2; s=s+n*a*p; p=np.clip(n*1.6,.15,1)
        else: s=s+n*a
        a*=gain
    return s
def samp(a,x,y,wrap=False):
    h,w=a.shape[:2]
    if wrap: x=np.mod(x,w-1.001);y=np.mod(y,h-1.001)
    else: x=np.clip(x,0,w-1.001);y=np.clip(y,0,h-1.001)
    x0=x.astype(np.int32);y0=y.astype(np.int32);fx=x-x0;fy=y-y0
    if a.ndim==3: fx=fx[...,None];fy=fy[...,None]
    return (a[y0,x0]*(1-fx)+a[y0,x0+1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x0+1]*fx)*fy
_t=fbm(2048,2048,128,128,3,77,.55); TILE=(_t-_t.mean())/_t.std()

def paint(img,layers,seed=1):
    """painterly pass: directional brush strokes laid from big to small"""
    rng=np.random.default_rng(seed); out=img
    L=blur(img.mean(2),3); gy,gx=np.gradient(L); mag=np.hypot(gx,gy)
    ang=np.arctan2(gx,-gy)  # along the edge
    for n,ln,wd,al,j in layers:
        c=im(out).resize((W*2,H*2),Image.BILINEAR); d=ImageDraw.Draw(c)
        xs=rng.integers(0,W,n);ys=rng.integers(0,H,n)
        for x,y in zip(xs,ys):
            m=mag[y,x]; th=ang[y,x] if m>.0025 else (rng.normal(0,.12))
            l=ln*(.5+rng.random())*(1 if m<.02 else .5); q=wd*(.6+.8*rng.random())
            col=img[y,x]*(1+rng.normal(0,j)); k=tuple(int(v) for v in np.clip(col*255,0,255))
            dx=math.cos(th)*l;dy=math.sin(th)*l
            if abs(dy)<1e-6: dy=0
            bx=-math.sin(th)*l*.12*rng.normal();by=math.cos(th)*l*.12*rng.normal()
            d.line([(2*(x-dx),2*(y-dy)),(2*(x+bx),2*(y+by)),(2*(x+dx),2*(y+dy))],fill=k,width=max(1,int(q*2)),joint='curve')
        p=np.asarray(c.resize((W,H),Image.LANCZOS),np.float32)/255
        out=out*(1-al)+p*al
    return out

def sky(P,hw,seed,glow=(390,900,520,420)):
    t=np.clip(YY/hw,0,1); s=mix(mix(P['top'],P['mid'],sm(0,.55,t)),P['low'],sm(.5,1,t))
    n=fbm(H,W,7,2.2,6,seed,.55); wx=fbm(H,W,4,2,3,seed+1)*40
    n=samp(n,XX+wx,YY+wx*.5); n=n/n.std()
    g=np.exp(-((XX-glow[0])/glow[2])**2-((YY-glow[1])/glow[3])**2)
    s=s+P['glow']*(g*P['ga'])[...,None]
    amp=P['cl']*(.35+.65*sm(.25,.75,t))
    c=sm(-.3,1.6,n)-.35
    s=s*(1+(c*amp)[...,None])+P['glow']*(np.clip(c,0,1)*g*P['ga']*.6)[...,None]
    mx=s.max(2,keepdims=True); return s*np.minimum(1,(.80+.16*np.tanh((mx-.80)*2.5).clip(0))/np.maximum(mx,1e-3)) if P['vig']>.2 else s*np.minimum(1,.99/mx)

def terrain(skyimg,P,hw,seed,hf,f=900,fogD=2600,z0=260,z1=9000,light=(-.5,.6,.62),tex=1.):
    """distance-marched mountains with haze"""
    N=2048;S=8000.
    rd=fbm(N,N,6,6,6,seed,.40,True); rd=blur(rd,2); rd=(rd-rd.min())/(rd.max()-rd.min())
    fine=fbm(N,N,90,90,4,seed+5,.6); fine/=fine.std()
    def hgt(x,z):
        return hf(x,z,samp(rd,(x/S+.5)*N,(z/S)*N,True),samp(fine,(x/S+.5)*N,(z/S)*N,True))
    zs=[z0]
    while zs[-1]<z1: zs.append(zs[-1]*1.0042)
    zs=np.array(zs,np.float32); sx=np.arange(W,dtype=np.float32)-W/2
    yb=np.full(W,hw,np.float32); hit=np.full((hw,W),-1,np.int32); R=np.arange(hw)[:,None]
    for i,z in enumerate(zs):
        h=hgt(sx*z/f,np.full(W,z,np.float32)); ys=hw-(h-2)*f/z
        if (ys<yb).any():
            a=int(max(0,ys.min()));m=(R[a:]>=ys)&(R[a:]<yb); hit[a:][m]=i; yb=np.minimum(yb,ys)
    m=hit>=0; Z=zs[np.maximum(hit,0)]; X=(XX[:hw]-W/2)*Z/f; Yh=(hw-YY[:hw])*Z/f
    e=np.maximum(Z*.004,5); h0=hgt(X,Z)
    nx=-(hgt(X+e,Z)-h0)/e; nz=-(hgt(X,Z+e)-h0)/e; ny=np.ones_like(nx); l=np.sqrt(nx*nx+nz*nz+1)
    nx/=l;nz/=l;ny/=l
    lt=np.clip(nx*light[0]+ny*light[1]-nz*-light[2],0,1)
    str_=samp(TILE,X*.9+Yh*.15,Yh*.10+Z*.05,True)*.5+samp(TILE,X*.25,Yh*.5,True)*.5
    led=sm(.45,.85,ny+.12*str_)
    col=mix(P['rock'],P['ledge'],led)*(.45+1.1*lt*P['li']+.16*str_*tex)[...,None]
    fog=1-np.exp(-np.maximum(Z-z0*.6,0)/fogD); lowm=np.exp(-np.maximum(Yh,0)/(130+Z*.05))*P['lowfog']*sm(300,1500,Z)
    fg=np.clip(fog+lowm*(1-fog),0,1)
    fogc=mix(skyimg[:hw],P['mist'],np.clip(.35+.4*lowm,0,1))
    c=mix(col,fogc,fg); out=skyimg.copy(); out[:hw]=np.where(m[...,None],c,skyimg[:hw]); return out,m

def mist(img,y,h,a,c,seed,xspan=1.6):
    n=fbm(H,W,14,xspan,5,seed,.55);n/=n.std()
    b=np.exp(-((YY-y)/h)**2)*sm(-1.1,1.4,n)*a
    return mix(img,c,np.clip(b,0,1))

def waves(hw,seed=0):
    d=(YY-hw).clip(0); lx=26+.42*d; v=np.log1p(d/38.)*150; u=(XX-W/2)/lx
    n1=samp(TILE,u*18+300+seed*91,v*1.9+seed*37,True); n2=samp(TILE,u*9+900+seed*91,v*2.6+500,True)
    n3=samp(TILE,u*5+1500+seed*91,v*3.1+1200,True); n4=samp(TILE,u*15+100,v*3.6+700+seed*53,True)
    return d,n1,n2,n3,n4
def water(img,hw,P,extras=None,seed=0,calm=1.):
    """extras: list of (rgba float, contact y) for things standing in front, mirrored at their own waterline"""
    d,n1,n2,n3,n4=waves(hw,seed); src=img.copy()
    amp=(1.5+.085*d)*calm
    def refl(k,off=0,s=1.):
        sy=hw-2-d*k-off+n1*amp*s; return samp(src,XX+n2*amp*.45*s,np.abs(sy))
    r=(refl(.92)+refl(.92,3,1.8)+refl(.92,-2,.5))/3
    far=refl(1.25,60,1.2)
    t=np.clip(d/(H-hw),0,1)
    s1=sm(.55,1.25,n3+.35*n4)*np.exp(-d/ (260*P['reach'])); r=mix(r,far*P['glint'],s1*.55)
    dk=sm(.35,1.2,-n3+.3*n1); r=r*(1-dk*.42*np.exp(-d/420))[...,None]
    if extras is not None:
        for e,yc in extras:
            ex=samp(e,XX+n2*(2+.05*(YY-yc).clip(0)),np.clip(2*yc-YY+n1*(1.5+.09*(YY-yc).clip(0)),0,H-2))
            ex=ex*(YY>yc)[...,None]; r=r*(1-ex[...,3:]*.88)+ex[...,:3]*ex[...,3:]*.75
    r=mix(r*P['wt'],P['deep'],(P['d0']+(P['d1']-P['d0'])*sm(0,.62,t)))
    # broken light strokes riding on the surface
    st=sm(1.15,1.75,n3)*sm(-.4,.8,n4)*np.exp(-d/(330*P['reach'])); r=r+P['stroke']*(st*P['sa'])[...,None]
    edge=np.exp(-d/5.)*.5*sm(-.6,1,n3); r=mix(r,P['mist'],edge*.6)
    out=img.copy(); m=(YY>=hw); out[m]=r[m]; return np.clip(out,0,1)

HOT,AMB,DEEP=hx('#fff0c4'),hx('#ffb955'),hx('#c8601c')
def glitter(shape,lx,y0,ln,w0,w1,seed,power=1.,hw=None,breaky=1.):
    """long broken reflection: returns rgb,alpha"""
    h,w=shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); d=(yy-y0).clip(0); t=d/ln
    v=np.log1p(d/55.)*190
    a=samp(TILE,(xx-lx)*(.16/(1+d/260))+seed*131,v*1.7+seed*57,True); b=samp(TILE,(xx-lx)*(.34/(1+d/240))+seed*71+400,v*2.7+900,True)
    wd=(w0+(w1-w0)*np.minimum(t,1))*(1+.38*a)
    q=np.abs(xx-lx+a*w0*.28*(.3+t))/np.maximum(wd,1)
    th=-1.5+1.9*sm(0,1.0,t)*breaky+q*1.15
    on=sm(th,th+.5,b)*sm(1.35,.55,q)*sm(1.05,.55,t)*sm(-3,3,yy-y0)*(1-.45*t)
    core=np.clip(1.25-q*1.15-.5*t,0,1)
    c=mix(mix(np.broadcast_to(DEEP,(h,w,3)),AMB,sm(.05,.45,core)),HOT,sm(.45,.95,core))
    halo=np.exp(-((xx-lx)/(wd*2.6))**2)*np.exp(-t*2.2)*(yy>=y0)*.26
    al=np.clip(on*power,0,1); A=al+halo*(1-al)*power
    rgb=(c*al[...,None]+hx('#a8501a')*(halo*(1-al)*power)[...,None])/np.maximum(A,1e-4)[...,None]
    return rgb,A
def addlight(img,rgb,A): return np.clip(img*(1-A[...,None]*.75)+rgb*A[...,None],0,1)
def bloom(img,x,y,r,c,a): 
    g=np.exp(-(np.hypot(XX-x,YY-y)/r)**1.1)*a; return 1-(1-img)*(1-c*g[...,None])
def finish(img,P,seed=3):
    b=blur(np.clip(img-.62,0,1)*1.5,16); img=1-(1-img)*(1-b*.55)
    g=np.random.default_rng(seed).normal(0,1,(H,W)).astype(np.float32); img=img+(g*.011)[...,None]
    v=1-P['vig']*sm(.55,1.25,np.hypot((XX/W-.5)*1.1,(YY/H-.5)*1.1)*1.5); return np.clip(img*v[...,None],0,1)
def layer(fn,ss=3):
    """draw with PIL at ss x and bring down, returns float rgba"""
    c=Image.new('RGBA',(W*ss,H*ss),(0,0,0,0)); fn(ImageDraw.Draw(c),ss); a=np.asarray(c.resize((W,H),Image.BOX).convert('RGBa'),np.float32)/255
    al=a[...,3:]; return np.concatenate([a[...,:3]/np.maximum(al,1e-4),al],2)
def over(img,e): return img*(1-e[...,3:])+e[...,:3]*e[...,3:]
NIGHT=dict(top=hx('#171310'),mid=hx('#2d2621'),low=hx('#8d705a'),glow=hx('#e0a273'),ga=.42,cl=.34,rock=hx('#2a221d'),ledge=hx('#7d6b5b'),li=.75,
 mist=hx('#a58a75'),lowfog=.85,wt=hx('#e6dccf'),deep=hx('#0d0a08'),d0=.16,d1=.93,stroke=hx('#e8cdb0'),sa=.34,glint=.9,reach=1.,vig=.45)
DAY=dict(top=hx('#f6dfb4'),mid=hx('#fbe9c8'),low=hx('#ffd29a'),glow=hx('#ffdf9c'),ga=.22,cl=.14,rock=hx('#7a5a45'),ledge=hx('#d9b48a'),li=.95,
 mist=hx('#ffe9c6'),lowfog=.8,wt=hx('#fff6e8'),deep=hx('#f6e2c0'),d0=.05,d1=.88,stroke=hx('#fffdf4'),sa=.8,glint=1.1,reach=1.6,vig=.06)
def save(img,n): im(img).save(f'art/{n}.jpg',quality=90)
