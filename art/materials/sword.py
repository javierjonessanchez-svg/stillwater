# One sword drawn in six materials, flat 2D anime style. python sword.py name out.png
import sys,cv2,numpy as np
cv2.setNumThreads(1);M,O=sys.argv[1:3];W,H=1280,1720;g=np.random.default_rng({'gold':3,'ice':11,'storm':5,'water':8,'bronze':4,'lamp':6}[M]);Y,X=np.mgrid[0:H,0:W].astype(np.float32)
hx=lambda s:np.array([int(s[j:j+2],16)/255 for j in(4,2,0)],np.float32);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));B=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),s)
def noise(cx,cy,n=4,seed=0):# smooth noise sampled at any place
    r=np.random.default_rng(seed);o=0;a=1;t=0
    for k in range(n):
        T=r.random((64,64)).astype(np.float32);o=o+a*cv2.remap(T,((cx*2**k)%64).astype(np.float32),((cy*2**k)%64).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP);t+=a;a*=.5
    return o/t
an=np.deg2rad(33);ox,oy=W*.31,H*.735;ux,uy=np.cos(an),np.sin(an);dx,dy=np.sin(an),-np.cos(an);U=(X-ox)*ux+(Y-oy)*uy;V=(X-ox)*dx+(Y-oy)*dy;Ln=1130.
P=lambda u,v:(ox+u*ux+v*dx,oy+u*uy+v*dy)
def poly(m,pts,c=1,s=8):cv2.fillPoly(m,[(np.array([P(*p) for p in pts])*s).astype(np.int32)],c,cv2.LINE_AA,3)
C=dict(gold=dict(bg='1d0c0a',b2='4a1a0c',bok='ff8a1f',pal=['7a1d06','c8430a','f47a0c','ffb312','ffe04a','fffbd0'],glow='ff8c1a',ink='3a0d04',met=['3a1712','7a3a1c','c98436','ffd98a']),
 ice=dict(bg='081226',b2='17305c',bok='ff9a4a',pal=['24467c','3f7cc0','6fb4e8','a9e0fa','def6ff','ffffff'],glow='6fc8ff',ink='0b1a3a',met=['1a2742','3d557e','8ba6cc','e8f2ff']),
 storm=dict(bg='0b0d1f',b2='222650',bok='7a6cff',pal=['141a38','232c58','35437c','5268a8','9db8f0','ffffff'],glow='7fa0ff',ink='070817',met=['17182c','383c62','7a80b4','d6dcff']),
 water=dict(bg='051a22',b2='0d3d4a',bok='ffb765',pal=['0c4a5e','14738a','27a3b4','62d0d2','b4f2ea','ffffff'],glow='4fe0e0',ink='042430',met=['12303a','2d6472','7fb4ba','e2fbf8']),
 bronze=dict(bg='17130f',b2='3b2f24',bok='ffb35a',pal=['4a2d18','7c4f26','a87436','cf9d4f','eccb84','fff0c4'],glow='00',ink='1c1008',met=['2a1a12','553622','8d6238','cda468']),
 lamp=dict(bg='160d12',b2='3e2026',bok='ffc061',pal=['3a221c','5a372a','7c4f3a','9c6a4e','ffb52e','fff2b0'],glow='ffa62b',ink='1b0d0a',met=['2c1914','593526','94603c','d8a46a']))[M]
pal=np.array([hx(h) for h in C['pal']]);ink=hx(C['ink']);met=[hx(h) for h in C['met']];glow=hx(C['glow']) if len(C['glow'])==6 else np.zeros(3,np.float32)
# background: soft depth and out-of-focus lights in the opposite temperature
im=hx(C['bg'])+(hx(C['b2'])-hx(C['bg']))*np.exp(-(((X-W*.55)/(W*.55))**2+((Y-H*.42)/(H*.42))**2))[...,None]
bk=np.zeros((H,W),np.float32)
for _ in range(34):
    r=int(g.uniform(7,44));c=np.zeros((H,W),np.float32) if 0 else None;x,y=int(g.uniform(0,W)),int(g.uniform(0,H));l=np.zeros((2*r+9,2*r+9),np.float32);cv2.circle(l,(r+4,r+4),r,float(g.uniform(.05,.28)),-1,16);x0,y0=max(0,x-r-4),max(0,y-r-4);x1,y1=min(W,x+r+5),min(H,y+r+5);bk[y0:y1,x0:x1]=np.maximum(bk[y0:y1,x0:x1],l[y0-y+r+4:y1-y+r+4,x0-x+r+4:x1-x+r+4])
im=im+B(bk,2.5)[...,None]*hx(C['bok'])
v=V/Ln;hw=(66-16*v)*np.clip((1-v)/.16,0,1)**.62;light=np.zeros((H,W),np.float32)
if M=='gold':n=noise(U/75+9,V/210+3,4,2);hw=hw*1.02+(n-.42)*150*sm(.0,.25,v)*sm(1.0,.6,v)+22*np.sin(V/62+U/40)*sm(.1,.4,v)
if M=='ice':n=noise(np.zeros_like(V)+np.sign(U)*7+20,np.floor(V/88+.25*np.sign(U))*.61+5,1,3);hw=hw*(.86+.42*n)+sm(.0,.05,v)*4
if M=='storm':hw=hw*(1+.10*np.sign(np.sin(V/70+np.sign(U))))
if M=='water':hw=hw*(1.02+.13*np.sin(V/95+np.sign(U)*.9))
if M=='lamp':n=noise(U*0+np.sign(U)*5+9,V/42,3,4);hw=hw*(.98+.2*(n-.5))
if M=='bronze':n=noise(U*0+np.sign(U)*5+9,V/30,3,4);hw=hw-10*np.clip(n-.66,0,1)*6
D=np.where((v>0)&(v<1.12),hw-np.abs(U),-99.);blade=D>0
def vor(k,sx,sy,seed):# broken-stone cells
    r=np.random.default_rng(seed);p=np.stack([r.uniform(-110,110,k),r.uniform(-10,Ln,k)],1);bD=np.full((H,W),1e9,np.float32);b2=bD.copy();I=np.zeros((H,W),int)
    for i,(a,b) in enumerate(p):q=((U-a)/sx)**2+((V-b)/sy)**2;c=q<bD;b2=np.where(c,bD,np.minimum(b2,q));I[c]=i;bD=np.where(c,q,bD)
    return I,np.sqrt(b2)-np.sqrt(bD),r.random(k)
lab=np.zeros((H,W),int);line=np.zeros((H,W),bool)
if M=='gold':
    f=noise(U/60+noise(U/90,V/160,2,7)*2.2,V/240+noise(U/70,V/120,2,8)*1.6,4,9);e=np.clip(D/62,0,1);k=.55*e+1.15*(f-.28);lab=np.digitize(k,[.30,.46,.62,.80,.98]);q=(f*9)%1;line=(np.abs(q-.5)<.045+.03*np.sin(V/50))&(D>7)&(e<.85)
elif M=='ice':
    I,ed,r=vor(46,1,1.9,2);side=(U>0)*.16;lab=np.digitize(r[I]*.72+side+.22*noise(U/30,V/30,2,5),[.22,.42,.62,.80,.93]);line=(ed<4.2)|(np.abs(U-9*np.sin(V/120))<2.4)
elif M=='storm':
    k=.30+.42*(U>0)+.5*(noise(U/40,V/300,3,4)-.5);lab=np.clip(np.digitize(k,[.25,.45,.62,.85]),0,3);line=np.abs(U)<3
elif M=='water':
    f=noise(U/80+noise(U/120,V/150,2,3)*2.4,V/150,3,6);q=np.abs(((f*5.2)%1)-.5);e=np.clip(D/60,0,1);lab=np.digitize(.25+.8*(f-.3)+.35*(1-e),[.24,.42,.60,.80]);lab[(q<.055+.05*noise(U/50,V/60,1,2))&(D>8)]=4
elif M=='bronze':
    f=noise(U/16,V/16,2,5);k=.42+.30*(U>0)-.34*(np.abs(U)<15)*(v<.78)+.40*(f-.5);k[(D<11)&(U<0)]=.95;lab=np.digitize(k,[.20,.40,.60,.80,.94]);line=((np.abs(np.abs(U)-15)<2.2)&(v<.78))|((noise(U/5+V/25,V/160,1,8)>.86)&(D>12))
elif M=='lamp':
    uw=U+26*(noise(U/40,V/40,3,3)-.5);I,ed,r=vor(26,1,1.7,5);ed=ed+22*(noise(U/18,V/18,3,9)-.5);lab=np.digitize(r[I]*.6+.3*(U>0)+.2*(noise(U/24,V/24,3,2)-.4),[.25,.48,.72]);w=8+7*noise(U/60,V/90,1,4);lab[ed<w]=4;lab[ed<w*.42]=5;light+=((ed<w)&blade)*1.
if M=='bronze':
    pt=noise(U/34+5,V/52,4,12)>.60;green=blade&pt&(D>4)
# strokes outside the blade
extra=np.zeros((H,W),np.uint8);core=np.zeros((H,W),np.uint8)
def bolt(m,p,q,w,dep,seed):
    r=np.random.default_rng(seed);pts=[np.array(p,float),np.array(q,float)]
    for k in range(6):pts=[z for a,b in zip(pts,pts[1:]) for z in(a,(a+b)/2+(lambda t:np.array([-t[1],t[0]]))(b-a)*r.uniform(-.24,.24)*(.35 if k<2 and w>5 else 1))]+[pts[-1]]
    n=len(pts)
    for i,(a,b) in enumerate(zip(pts,pts[1:])):cv2.line(m,tuple((np.array(P(*a))*8).astype(int)),tuple((np.array(P(*b))*8).astype(int)),255,max(1,int(w*(1-.75*i/n))),cv2.LINE_AA,3)
    if dep:
        for j in r.choice(np.arange(6,n-6),4):a=pts[j];t=np.array(q,float)-p;s=r.choice([-1,1]);bolt(m,a,a+t*r.uniform(.12,.26)+np.array([s*r.uniform(60,190),0]),w*.5,dep-1,int(r.integers(1e6)))
if M=='storm':bolt(core,(0,20),(0,Ln*1.0),13,2,14);bolt(core,(-30,200),(40,Ln*.8),6,1,33);light+=B(core/255.,3)*1.6
if M=='gold':
    for k in range(26):# loose curls of flame
        s=g.choice([-1,1]);a=g.uniform(140,Ln*1.02);u=s*g.uniform(75,165)*(1-.35*a/Ln);l=g.uniform(24,85);w=l*.2;c=s*l*.35;t=np.linspace(0,1,14);wd=w*np.sin(np.pi*t**.6)*(1-t)**.5;ax=u+c*1.6*t**2;ay=a+l*t*1.5;poly(extra,list(zip(ax+wd,ay))+list(zip((ax-wd)[::-1],ay[::-1])),255)
if M=='ice':
    for k in range(24):s=g.choice([-1,1]);a=g.uniform(40,Ln);u=s*g.uniform(90,260);l=g.uniform(9,36);poly(extra,[(u,a-l),(u+l*.42,a),(u+l*.1,a+l*1.2),(u-l*.4,a+l*.2)],255)
if M=='water':
    for k in range(20):
        s=g.choice([-1,1]);a=g.uniform(60,Ln);u=s*g.uniform(85,230);l=g.uniform(7,20);t=np.linspace(0,2*np.pi,24);poly(extra,[(u+l*.7*np.sin(q)*np.sin(q/2)**1.3,a-l*np.cos(q)) for q in t],255)
    cx,cy=P(0,Ln*.0+430)
    for R_,w in((215,8),(330,5),(440,3)):
        ring=np.abs(np.hypot((X-cx),(Y-cy)/.30)-R_)*sm(0,1,1);bh=(ring<w)&~(blade&((Y-cy)<0));extra[bh]=255
if M=='lamp':
    for k in range(40):s=g.choice([-1,1]);a=g.uniform(0,Ln*1.05);u=s*g.uniform(50,260);cv2.circle(core,tuple(int(z) for z in P(u,a)),int(g.uniform(2,6)),255,-1,16)
# light first, then flat colour, then ink
amt=dict(gold=.95,ice=.45,storm=.75,water=.45,bronze=0,lamp=.7)[M];src=blade.astype(np.float32)*(1 if M in('gold','ice','water') else .15)+light+(extra>0)*.6*(M=='gold')
for s,k in((22,.5),(70,.55),(170,.5)):im=im+(B(src,s)*k*amt)[...,None]*glow
col=pal[np.clip(lab,0,5)]
if M=='bronze':col=np.where(green[...,None],np.where((lab>2)[...,None],hx('7fb99a'),hx('3f7a66')),col)
if M!='gold':col=np.where((D<8)[...,None]&(U<0)[...,None]&blade[...,None],pal[5] if M in('ice','water') else pal[min(3,5)],col)
def put(im,m,c):a=B(m.astype(np.float32),.8)[...,None];return im*(1-a)+c*a
lw=dict(gold=5,ice=5,storm=6,water=5,bronze=6,lamp=6)[M]
ex=extra>127
if ex.any():im=put(im,cv2.dilate(ex.astype(np.uint8),np.ones((5,5)))>0,ink) if M in('gold','ice') else im;im=put(im,ex,pal[4] if M!='gold' else pal[3])
im=put(im,(D>-lw)&(v>-.01)&(v<(1.0+lw/Ln)),ink if M!='gold' else pal[1]);im=put(im,blade,col);im=put(im,line&blade,ink if M not in('gold',) else pal[1])
if M=='storm':a=np.clip(B(core/255.,5)*1.5,0,1)[...,None];im=im*(1-a)+hx('6f93ff')*a
if core.any():im=put(im,core>100,hx('ffffff') if M=='storm' else hx('ffd36a'))
# hilt: upswept wave guard, wrapped grip, round pommel carrying the drop
hl=np.zeros((H,W),np.uint8);T=np.linspace(-1,1,60);top=[(170*t,18+62*abs(t)**2.2+8*np.cos(t*9)) for t in T];bot=[(178*t,-26+66*abs(t)**2.0) for t in T[::-1]];gd=hl.copy();poly(gd,top+[(196,96)]+bot+[(-196,96)],255);gr=hl.copy();poly(gr,[(-21,-14),(21,-14),(25,-120),(19,-236),(-19,-236),(-25,-120)],255);pc=P(0,-268);pm=(np.hypot(X-pc[0],Y-pc[1])<46);cc=P(0,4);cl=np.hypot(X-cc[0],Y-cc[1])<40
im=put(im,cv2.dilate(((gd>127)|(gr>127)|pm|cl).astype(np.uint8),cv2.getStructuringElement(2,(15,15)))>0,ink)
wr=((V*.9+U*.8)%34)/34;im=put(im,gr>127,np.where((wr<.16)[...,None],ink,np.where((U>4)[...,None],met[1],met[0])))
gl=V-60*(np.abs(U)/170)**2.1;im=put(im,gd>127,np.where((gl>9)[...,None],met[3],np.where((gl>-6)[...,None],met[2],met[1])));im=put(im,(np.abs((U*.05+np.abs(U)**1.2*.004)%1-.5)<.05)&(gd>127)&(gl<4)&(np.abs(U)>48),ink)
for c,r in((pc,46),(cc,40)):
    q=np.hypot(X-c[0],Y-c[1]);s=((X-c[0])*.6+(Y-c[1])*.8)/r;im=put(im,q<r,np.where((s<-.25)[...,None],met[3],np.where((s<.35)[...,None],met[2],met[1])));im=put(im,np.abs(q-r*.72)<2.4,ink);im=put(im,q<r*.66,ink)
    t=np.linspace(0,2*np.pi,60);k=r*.48;dp=np.zeros((H,W),np.uint8);cv2.fillPoly(dp,[(np.stack([c[0]+k*.8*np.sin(t)*np.sin(t/2)**1.3,c[1]-k*np.cos(t)],1)*8).astype(np.int32)],255,cv2.LINE_AA,3);im=put(im,dp>127,pal[4] if M!='bronze' else met[3]);im=im+(B(dp/255.,16)*.8)[...,None]*glow
cv2.imwrite(O,(cv2.resize(im.clip(0,1),(W//2,H//2),interpolation=cv2.INTER_AREA)*255+.5).astype(np.uint8))
