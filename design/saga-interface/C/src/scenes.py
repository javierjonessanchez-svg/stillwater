import sys; sys.path.insert(0,'src')
from lib import *
def col(c,a=255): return tuple(int(v*255) for v in np.clip(c,0,1))+(a,)
def figure(d,ss,x,y,h,robe,dark,lamp,side=1,skin=None):
    """a small cloaked walker, back half turned, a lamp in hand"""
    P=lambda pts:[((x+px*h*side)*ss,(y-py*h)*ss) for px,py in pts]
    d.polygon(P([(-.20,0),(-.215,.1),(-.17,.34),(-.165,.55),(-.175,.68),(-.13,.765),(-.05,.80),(.05,.80),(.115,.76),(.145,.66),(.12,.48),(.15,.28),(.19,.1),(.20,0),(.1,.02),(0,-.01),(-.1,.02)]),fill=dark)
    d.polygon(P([(.0,.79),(.05,.80),(.115,.76),(.145,.66),(.12,.48),(.15,.28),(.19,.1),(.20,0),(.12,.02),(.06,.3),(.05,.55)]),fill=robe)
    d.polygon(P([(-.10,.77),(-.10,.87),(-.075,.95),(-.02,1),(.04,.99),(.08,.93),(.085,.86),(.06,.79)]),fill=dark)
    d.polygon(P([(.03,.985),(.08,.93),(.085,.86),(.06,.79),(.03,.8),(.05,.88)]),fill=robe)
    d.polygon(P([(.07,.73),(.13,.70),(.33,.665),(.335,.70),(.14,.765),(.08,.77)]),fill=robe)
    d.line(P([(.325,.68),(.325,.60)]),fill=robe,width=max(1,int(h*.014*ss)))
    lx,ly=x+.325*h*side,y-.53*h; r=.052*h
    d.polygon([((lx+a*r)*ss,(ly+b*r)*ss) for a,b in((-.35,-1.6),(.35,-1.6),(1.05,-.9),(-1.05,-.9))],fill=dark)
    d.polygon([((lx+a*r)*ss,(ly+b*r)*ss) for a,b in((-.8,-.9),(.8,-.9),(1.1,1.1),(-1.1,1.1))],fill=lamp)
    d.polygon([((lx+a*r)*ss,(ly+b*r)*ss) for a,b in((-1.25,1.1),(1.25,1.1),(1.1,1.6),(-1.1,1.6))],fill=dark)
    return lx,ly
def home(P,day=False):
    hw=880; s=sky(P,hw,11,(300,760,430,330))
    def hf(x,z,r,f):
        v=sm(120,1500,np.abs(x+90+.05*z)); far=sm(2600,5200,z)
        pk=np.exp(-((x+640)/520)**2-((z-2900)/900)**2)*1050
        return (r**1.25*(1150*v*sm(700,2400,z)+1500*far)+pk*(.35+.9*r))+f*7-60*sm(1800,500,z)*(1-v)-25
    s=s*(1-(.34 if not day else 0)*sm(700,480,YY))[...,None]
    im0,_=terrain(s,P,hw,5,hf,fogD=3300 if not day else 2600)
    im0=mist(im0,790,60,.55,P['mist'],8); im0=paint(im0,[(2600,34,13,.75,.03),(9000,17,6,.7,.03),(20000,8,2.6,.55,.04)])
    # headland with the sleeping town, and the one place that had room
    r=np.random.default_rng(4); xs=np.arange(W)
    base=sm(170,350,xs)*104-sm(440,560,xs)*30+sm(330,700,xs)*118+np.exp(-((xs-640)/120.)**2)*40
    n1=np.interp(xs,np.linspace(0,W,60),r.normal(0,5,60))+np.interp(xs,np.linspace(0,W,200),r.normal(0,2,200))
    prof=np.where(base>1,base+n1*sm(2,30,base),0); topy=hw+3-prof
    m=np.clip(YY-topy[None,:]+.5,0,1)*(YY<hw+2)*(prof>2)[None,:]
    tx=samp(TILE,XX*1.3+YY*.8,YY*2.6-XX*.7,True); tx2=samp(TILE,XX*.35,YY*.8,True)
    sx,sy=390,hw-8
    bed=samp(TILE,XX*.55+YY*.5,(YY+XX*.28)*1.15,True)
    dist=np.hypot((XX-sx),(YY-sy)*1.25); warm=np.exp(-dist/95)*(1.25+.30*bed)
    bed=samp(TILE,XX*.55+YY*.5,(YY+XX*.28)*1.15,True); big=samp(TILE,XX*.16,YY*.3+500,True)
    rk=(hx('#1f1813') if not day else hx('#b08c66'))*(1+(.20 if not day else .10)*bed+(.22 if not day else .12)*big+.04*tx)[...,None]
    rim=np.exp(-np.clip(YY-topy[None,:],0,99)/5)*(.5+.5*sm(-.5,1,tx)); rk=mix(rk,P['ledge'],rim*(.4 if not day else .8))
    rk=rk+hx('#ff9a3c')*(warm*(.85 if not day else .35))[...,None]
    im0=mix(im0,np.clip(rk,0,1),m)
    hc=[hx('#2a221c'),hx('#3a3028'),hx('#1c1612')] if not day else [hx('#dcbf98'),hx('#f2dcb8'),hx('#b18e68')]
    def town(d,ss):
        q=sorted([(int(r.integers(520,772)),r.random()) for _ in range(30)],key=lambda a:-a[1])
        for x,k in q:
            y=topy[min(x,W-1)]+10-k*26; w=r.integers(24,46)*(1-.25*k);h=r.integers(20,42)*(1-.2*k); f=(1+.0*k)
            c=hc[0]*(1.25-.35*(1-k)); l=hc[1]*(1.3-.3*(1-k)); sd=w*.34
            d.polygon([(a*ss,b*ss) for a,b in((x,y),(x,y-h),(x+w,y-h),(x+w,y))],fill=col(c))
            d.polygon([(a*ss,b*ss) for a,b in((x,y),(x,y-h),(x-sd,y-h+3),(x-sd,y+2))],fill=col(l))
            d.polygon([(a*ss,b*ss) for a,b in((x-sd-1,y-h+3),(x,y-h-3),(x+w+1,y-h-3),(x+w+1,y-h+1),(x,y-h+1))],fill=col(l*1.15))
            if r.random()<.75:
                wx=x+w*(.25+.4*r.random());d.rectangle([wx*ss,(y-h*.68)*ss,(wx+4)*ss,(y-h*.68+7)*ss],fill=col(hc[2]))
            if r.random()<.3: d.polygon([(a*ss,b*ss) for a,b in((x+w*.5,y-h-3),(x+w*.5,y-h-12),(x+w*.9,y-h-12),(x+w*.9,y-h-3))],fill=col(c*.92))
    im0=over(im0,layer(town)); im0=mix(im0,P['mist'],np.exp(-((YY-835)/26)**2)*.0)
    im0=paint(im0,[(9000,9,3.4,.6,.06),(16000,5,1.8,.45,.06)],seed=9)
    o=[(-60,2),(-62,-18),(-54,-40),(-34,-57),(-6,-63),(26,-58),(49,-41),(59,-18),(57,2)]
    e=layer(lambda d,ss:d.polygon([((sx+a)*ss,(hw+b)*ss) for a,b in o],fill=(255,255,255,255)))
    q=np.hypot((XX-sx)/1.35,(YY-hw+16)*1.15); inn=mix(mix(np.broadcast_to(hx('#43200d'),(H,W,3)),hx('#e0842f'),sm(54,24,q)),hx('#ffe0a0'),sm(28,4,q))*(1+.10*tx[...,None])
    e=np.concatenate([np.clip(inn,0,1),blur(e[...,3],1.1)[...,None]],2).astype(np.float32); im0=over(im0,e)
    def bits(d,ss):
        k=col(hx('#1a0f08')); Q=lambda p:[((sx+a)*ss,(hw+b)*ss) for a,b in p]
        for a,t in((-50,-50),(48,-47)): d.line(Q([(a,2),(a*.94,t)]),fill=k,width=5*ss)
        d.polygon(Q([(-74,-44),(-70,-52),(4,-72),(70,-49),(74,-41),(4,-63)]),fill=col(hx('#2b1a10') if not day else hx('#6a4a30')))
        for i in range(-66,70,7): d.line(Q([(i,-45-22*(1-abs(i)/70)),(i+3,-52-20*(1-abs(i)/70))]),fill=col(hx('#8a5c36')),width=int(1.4*ss))
        # manger, heaped with straw, on crossed legs
        d.line(Q([(-17,1),(10,-17)]),fill=k,width=3*ss);d.line(Q([(17,1),(-10,-17)]),fill=k,width=3*ss)
        d.polygon(Q([(-22,-20),(22,-20),(14,-9),(-14,-9)]),fill=k)
        for i in range(-20,21,3): d.line(Q([(i,-19),(i*1.12+(i%2-.5)*4,-25-(20-abs(i))*.22)]),fill=col(hx('#a8642a')),width=int(1.5*ss))
        for x,s_,z in((-92,1,1),(-122,1,.9),(88,-1,1)):
            f=col(hx('#8b5f3c') if not day else hx('#fff0d4')); g=col(hx('#2a1a10'))
            for lx in(-7,-3,4,8): d.line(Q([(x+lx*z,-6),(x+lx*z,2)]),fill=g,width=int(1.8*ss))
            d.polygon(Q([(x+a*z,b*z-1) for a,b in((-12,-7),(-12,-14),(-6,-18),(2,-18),(9,-17),(12,-11),(9,-5),(-8,-4))]),fill=f)
            h=x+13*s_*z; d.polygon(Q([(h-4,-15),(h-2,-21),(h+3,-21),(h+4*s_+1,-15),(h+5*s_,-12),(h,-11)]),fill=g)
    im0=over(im0,layer(bits)); im0=bloom(im0,sx,hw-20,80,hx('#ff9d42'),.5 if not day else .22)
    im0=mist(im0,hw-6,16,.35,P['mist'],19)
    o=water(im0,hw,P,seed=1)
    if day: c,a=glitter((H,W),sx,hw+3,560,30,95,3,.95); o=mix(o,mix(c,hx('#fff6dc'),.35),a*.8)
    else: c,a=glitter((H,W),sx,hw+3,400,26,70,3); o=addlight(o,c,a)
    o=finish(o,P); q=np.exp(-(np.abs(XX-112)/110)**2.6-(np.abs(YY-572)/34)**2.4); o=mix(o,hx('#1c1511') if not day else hx('#fdebc9'),q*.5)
    save(o,'home-day' if day else 'home')
def rock():
    P=dict(NIGHT); P.update(low=hx('#96765d'),ga=.5); hw=1230
    s=sky(P,hw,31,(250,1010,480,420))
    def hf(x,z,r,f):
        far=sm(3600,5600,z); cx,cz=330,1500
        a_=np.arctan2(z-cz,x-cx); q=np.hypot((x-cx)/390,(z-cz)/430); q=q*(1+.13*np.sin(a_*5+1.3)+.07*np.sin(a_*13+r*5))+.42*(r-.4)+.03*f
        t=1180*np.clip(1-q,0,1)**.42*sm(1.02,.9,q)*(.72+.42*sm(-300,260,x-cx+.3*(z-cz)))+34*f*sm(1,.7,q)*sm(-.4,.4,f)
        q2=np.hypot((x+520)/90,(z-2300)/160)+.2*(r-.4); t2=sm(1,.7,q2)*430
        return t*(.9+.22*r)+t2*.8+far*r**1.4*1300+f*9-20
    im0,_=terrain(s,P,hw,9,hf,fogD=3600,tex=2.2)
    sil=blur(_.astype(np.float32),1); lf=np.zeros((H,W),np.float32); lf[:hw]=np.clip(sil-np.roll(sil,7,1),0,1)*(XX[:hw]>250); im0=1-(1-im0)*(1-hx('#ffbd86')*(blur(lf,1.5)*.5)[...,None])
    im0=mist(im0,1010,80,.45,P['mist'],8); im0=mist(im0,1190,46,.6,P['mist'],9)
    im0=paint(im0,[(2600,36,14,.75,.03),(9000,18,6,.7,.04),(22000,9,2.6,.6,.05)])
    x0,y0=276,hw+6; xs=np.arange(W); r=np.random.default_rng(2)
    prof=sm(140,250,xs)*sm(470,330,xs)*22+sm(420,640,xs)*52+np.interp(xs,np.linspace(0,W,120),r.normal(0,3,120)); prof=np.where(sm(140,200,xs)>0,prof,0)
    topy=hw+10-prof; m=np.clip(YY-topy[None],0,1)*(YY<hw+8); tx=samp(TILE,XX*1.1+YY,YY*3-XX*.5,True)
    lx,ly=x0+.325*84-3,hw-9-.53*84
    rk=hx('#1f1914')*(1+.35*tx)[...,None]+hx('#ff9a40')*(np.exp(-np.hypot(XX-lx,(YY-ly-34)*1.4)/60)*(.9+.5*tx))[...,None]
    im0=mix(im0,np.clip(rk,0,1),m); im0=paint(im0,[(9000,8,3,.6,.05)],seed=4)
    e=layer(lambda d,ss:figure(d,ss,x0-3,hw-9,84,col(hx('#7a4c2a')),col(hx('#20150f')),(255,244,206,255)))
    im0=over(im0,e); im0=bloom(im0,lx,ly,34,hx('#ffa850'),.85)
    o=water(im0,hw+7,P,seed=2); c,a=glitter((H,W),lx,hw+12,300,17,50,5); o=addlight(o,c,a); save(finish(o,P),'rock')
def boat():
    P=dict(NIGHT); P.update(low=hx('#a27d62'),ga=.62); hw=700
    s=sky(P,hw,51,(520,560,360,300))
    def hf(x,z,r,f):
        v=sm(150,1300,np.abs(x-260-.03*z)); far=sm(3800,6000,z)
        return r**1.2*(1000*v*sm(900,2600,z)+900*far)+f*6-40
    im0,_=terrain(s,P,hw,21,hf,fogD=2700)
    im0=mist(im0,630,50,.6,P['mist'],8); im0=paint(im0,[(2600,34,13,.75,.03),(9000,17,6,.7,.03),(20000,8,2.6,.55,.04)])
    yc=812; cx=400; L=250
    def B(d,ss):
        Q=lambda pts:[((cx+a*L/2)*ss,(yc+b*L/2)*ss) for a,b in pts]
        hull=[(-1.02,-.42),(-.92,-.2),(-.72,-.03),(-.4,.04),(.35,.045),(.68,-.02),(.9,-.2),(1.06,-.5),(.98,-.46),(.8,-.27),(.45,-.19),(-.3,-.18),(-.75,-.25),(-.95,-.42)]
        d.polygon(Q([(-.95,-.40),(-.75,-.25),(-.3,-.18),(.45,-.19),(.8,-.27),(.98,-.46),(.7,-.36),(.3,-.27),(-.3,-.26),(-.7,-.31)]),fill=col(hx('#5a3820')))
        lx,ly=figure(d,ss,cx+8,yc-14,112,col(hx('#87532c')),col(hx('#20150f')),(255,244,206,255))
        d.polygon(Q(hull),fill=col(hx('#1c130d')))
        for k in(.0,.055,.11): d.line(Q([(a*(1-k*.6),b+k+.015) for a,b in[(-.93,-.36),(-.72,-.21),(-.3,-.14),(.45,-.15),(.8,-.23),(.97,-.4)]]),fill=col(hx('#6f4628') if k==0 else hx('#38261a')),width=int(2.2*ss),joint='curve')
        d.line(Q([(-.62,-.6),(-.98,.03)]),fill=col(hx('#3c281a')),width=3*ss)
    e=layer(B); lx,ly=cx+8+.325*112,yc-14-.53*112
    hl=np.exp(-np.hypot(XX-lx,YY-ly)/95); e[...,:3]=np.clip(e[...,:3]*(1+.55*hl[...,None]*(1+.3*samp(TILE,XX*2,YY*3,True))[...,None])+hx('#ff9a40')*(hl*.12)[...,None],0,1)
    o=water(im0,hw,P,[(e,yc+2)],seed=4)
    c,a=glitter((H,W),lx,yc+8,330,24,66,6); a=a*(1-e[...,3]); o=addlight(o,c,a); o=over(o,e); o=bloom(o,lx,ly,46,hx('#ffa850'),.85)
    save(finish(o,P),'boat')
def staff():
    P=dict(NIGHT); P.update(low=hx('#9a775c'),ga=.75); hw=800
    s=sky(P,hw,71,(400,420,300,330))
    def hf(x,z,r,f): return r**1.3*(1000*sm(250,1500,np.abs(x))*sm(1200,3000,z)+700*sm(4000,6500,z))+f*6-40
    im0,_=terrain(s,P,hw,33,hf,fogD=2000)
    im0=mist(im0,720,60,.7,P['mist'],8); im0=paint(im0,[(2600,34,13,.75,.03),(9000,17,6,.7,.03),(16000,8,2.6,.5,.04)])
    # the staff: distance field round a bent centre line
    yb=884; pts=[]
    for t in np.linspace(0,1,90): pts.append((408+7*math.sin(t*5)+-12*t,yb-t*(yb-330)))
    x1,y1=pts[-1]; R=66
    for a in np.linspace(0,1,70)[1:]:
        th=math.pi*(1-a*1.32); rr=R*(1-.22*a); pts.append((x1+R+rr*math.cos(th),y1-22*min(1,a*4)-rr*math.sin(th)*1.12))
    pts=np.array(pts,np.float32); arc=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]
    # tip flick
    best=np.full((H,W),1e9,np.float32);S=np.zeros((H,W),np.float32);T=np.zeros((H,W),np.float32)
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1];ab=b-a;l2=(ab**2).sum()
        t=np.clip(((XX-a[0])*ab[0]+(YY-a[1])*ab[1])/l2,0,1); dx=XX-a[0]-t*ab[0];dy=YY-a[1]-t*ab[1];q=np.hypot(dx,dy)
        sg=np.sign(ab[0]*dy-ab[1]*dx); k=q<best; best[k]=q[k];S[k]=(q*sg)[k];T[k]=(arc[i]+t*math.sqrt(l2))[k]
    rad=11.5+3.5*sm(420,650,T)*sm(980,820,T)-3*sm(780,arc[-1],T)+1.8*samp(TILE,T*.35,T*0+40,True)
    al=np.clip(rad-best+.5,0,1); u=np.clip(S/rad,-1,1)
    g=samp(TILE,u*26+T*.02+200,T*.22,True); g2=samp(TILE,u*60+90,T*.10,True)
    lit=np.clip(.30-u*.85*np.where(YY>0,1,1),0,1.2); rimr=sm(.55,.95,u)
    w=mix(hx('#3a2212'),hx('#c98a4e'),np.clip(lit*.95+.13*g+.10*g2,0,1)); w=w+hx('#ffd9a0')*(rimr*.55+sm(.8,1.05,lit+.12*g)*.35)[...,None]
    w=w*(1-.45*sm(.9,1.8,g2))[...,None]
    wrap=(T>395)&(T<486); ph=np.mod(T+u*7,13)/13; lw=mix(hx('#2a160c'),hx('#9c5a34'),np.clip(lit*.8+.1,0,1))*(.45+.75*np.sin(ph*math.pi))[...,None]; w=np.where(wrap[...,None],lw,w); al=np.where(wrap,np.clip(rad+2.5-best+.5,0,1),al)
    # ember living inside the grain
    vein=sm(.75,1.5,samp(TILE,u*14+700,T*.11+30,True))*sm(1,.35,np.abs(u))*sm(120,520,T)*(~wrap); w=mix(w,hx('#ffd487'),vein*.95)
    e=np.concatenate([np.clip(w,0,1),al[...,None]],2).astype(np.float32)
    # islet
    xs=np.arange(W);r=np.random.default_rng(8); pr=np.exp(-((xs-410)/150.)**4)*40+np.exp(-((xs-330)/60.)**2)*16+np.interp(xs,np.linspace(0,W,90),r.normal(0,4,90)); pr=pr*sm(190,270,xs)*sm(640,540,xs)
    ty=yb+14-pr; m=np.clip(YY-ty[None],0,1)*(YY<yb+14)*(pr>1)[None]; tx=samp(TILE,XX*1.2+YY,YY*2.8-XX*.6,True)
    rk=hx('#241b15')*(1+.35*tx)[...,None]; rk=mix(rk,P['ledge'],np.exp(-np.clip(YY-ty[None],0,99)/5)*.55*sm(-.6,1,tx))+hx('#ff9a40')*(np.exp(-np.hypot(XX-408,YY-870)/80)*.35*(1+.5*tx))[...,None]
    rk=paint(np.clip(rk,0,1),[(16000,8,3,.8,.07)],seed=5); isl=np.concatenate([np.clip(rk,0,1),m[...,None]],2).astype(np.float32)
    a=e[...,3:];b=isl[...,3:]*(YY>yb-6)[...,None]; both=np.concatenate([np.where(b>.5,isl[...,:3],np.where(a>0.01,e[...,:3],isl[...,:3])),np.maximum(isl[...,3:],a)],2)
    back=blur(al*(~wrap),26); im0=1-(1-im0)*(1-hx('#ff9d48')*(back*1.15)[...,None])
    o=water(im0,hw,P,[(both,yb+13)],seed=6)
    c,A=glitter((H,W),404,yb+18,430,20,62,8,.85); A=A*(1-both[...,3]); o=addlight(o,c,A)
    o=over(o,both); o=1-(1-o)*(1-hx('#ffb35e')*(blur(vein*al,7)*1.1)[...,None]); save(finish(o,P),'staff')
STEPS=dict(Wisdom=[(416,1159),(362,993),(275,865),(318,585)],Knowledge=[(347,1314),(201,1263),(89,1135),(124,947)],Courage=[(606,1075),(677,910),(642,736),(700,560)],
 Perseverance=[(651,1235),(790,1159),(837,998),(890,790)],Kindness=[(683,1392),(812,1435),(912,1323)],**{'Self-control':[(328,1473),(203,1518),(82,1434)]},Love=[(451,446)])
UP=150  # pixels (2x) the painting is lifted
def tree():
    P=dict(NIGHT); P.update(deep=hx('#0e0a08'),d1=.86,reach=1.2); rs=lambda n:np.asarray(Image.open(f'../kit/{n}.jpg').convert('RGB').resize((780,1692),Image.LANCZOS),np.float32)/255
    A,S,L=rs('awake'),rs('asleep'),rs('light-layout'); k=780/1021; yy,xx=np.mgrid[0:1692,0:780].astype(np.float32)
    TI=hx('#f0d6bd')
    lA=A.mean(2);lS=S.mean(2)
    # sleeping tree still wears its leaves: awake painting, drained to warm charcoal
    d=mix(np.repeat(lA[...,None],3,2)*TI,A*hx('#e0c8b4'),.17); d=d**1.15*.86
    bark=np.repeat(lS[...,None],3,2)*TI
    mb=sm(1090,1180,yy)
    for g in STEPS.values():
        for x,y in g:
            if y>800: mb=np.maximum(mb,sm(40,20,np.hypot(xx-x*k,yy-y*k)))
    for x,y,rr in((480,1010,70),(600,1050,60),(300,985,40)): mb=np.maximum(mb,sm(rr,rr*.5,np.hypot(xx-x,yy-y)))
    b=mix(d,bark*1.2,mb)
    for x,y in((451,446),(642,736),(627,460)):
        q=np.hypot(xx-x*k,yy-y*k); b=mix(b,np.roll(b,-46 if x!=451 else -52,0),sm(26,15,q))
    b=b+P['glow']*(np.exp(-((xx-500)/230)**2-((yy-330)/260)**2)*.17)[...,None]
    # the awake limb, root to second light
    warm=np.clip((L[...,0]-L[...,2])*2.2-.12,0,1); reg=sm(148,190,xx)*sm(415,375,xx)*sm(640,680,yy)*sm(1462,1430,yy)
    ll=np.clip(L.max(2)*1.12,0,1); LL=mix(mix(np.broadcast_to(hx('#2a1206'),L.shape),hx('#e8882c'),sm(.08,.6,ll)),hx('#ffe6a6'),sm(.6,.98,ll)); b=mix(b,LL*1.12,np.clip(warm*reg*2.2,0,1))
    gold=np.clip((A[...,0]-A[...,2])*2.6-.25,0,1)*np.exp(-((xx-205)/85)**2-((yy-585)/120)**2)*sm(700,560,yy+0*xx); b=mix(b,A*hx('#ffe2b0')*1.05,np.clip(gold*1.7,0,.95))
    # replace the flat far hills with breathing mist
    fogc=P['mist']*.78; n=samp(TILE,xx*.10,yy*.55,True); side=np.maximum(sm(262,215,xx),sm(520,565,xx)); b=mix(b,fogc,np.clip(side*np.exp(-np.abs((yy-1290)/75)**3)*(.93+.05*n),0,1)); b=mix(b,fogc,np.exp(-((yy-1335)/38)**2)*.34*sm(-1,1,n))
    im0=np.zeros((H,W,3),np.float32); hk=int(1905*k)-UP; im0[:1692-UP]=b[UP:UP+H][:1692-UP]
    im0=paint(im0,[(5000,12,4,.45,.03),(14000,7,2.2,.4,.04)]); 
    im0[:300]=mix(im0[:300],hx('#2b231d'),(sm(270,0,YY[:300])*.72))
    o=water(im0,hk,P,seed=7); 
    hx_,hy=500*k,1536*k-UP
    c,a=glitter((H,W),hx_,hk+10,300,20,60,9); o=addlight(o,c,a)
    c,a=glitter((H,W),222,hk+4,190,9,20,12); o=addlight(o,c,a)
    # awake limb answered in the water, bent and broken
    q,n1,n2,n3,n4=waves(hk,7); ry=np.clip(hk-q*3.5+n1*(3+.1*q),0,H-1); rx=XX+n2*(3+.09*q); limb=np.zeros((H,W),np.float32); limb[:1692-UP]=np.clip(warm*reg,0,1)[UP:UP+H][:1692-UP]
    rf=samp(np.clip(blur(limb,8)*1.7,0,1),rx,ry)*sm(-.05,.55,n3+.5*n4)*(YY>hk+3); o=addlight(o,np.broadcast_to(hx('#f0a04a'),(H,W,3)),np.clip(rf*1.25,0,.95)); o=bloom(o,hx_,hy,48,hx('#ff9d42'),.55); 
    o=finish(o,P)
    for x,y,w,a in((208,92,34,.5),(302,110,44,.45),(334,194,60,.25),(344,502,48,.45),(53,532,54,.5),(66,224,42,.72),(48,320,48,.2)):
        q=np.exp(-np.maximum(np.abs(XX-2*x)/(2*w),0)**3.2-(np.abs(YY-2*y)/34)**2.4)*a; o=mix(o,hx('#17100c'),q)
    save(o,'tree'); print('tree waterline',hk/2)
def png(rgb,a,n):
    if n[:4]=='lens': ww=a.shape[1]; a=a*np.minimum(1,np.minimum(np.arange(ww),ww-1-np.arange(ww))/16.)[None]
    if n in('glow','dim'): hh,ww=a.shape; a=a*np.minimum(1,np.minimum(np.arange(ww),ww-1-np.arange(ww))/22.)[None]*np.minimum(1,(hh-1-np.arange(hh))/70.)[:,None]
    Image.fromarray((np.clip(np.concatenate([rgb,a[...,None]],2),0,1)*255+.5).astype('uint8')).save(f'art/{n}.png')
def sprites():
    c,a=glitter((240,120),60,2,235,15,34,21); png(c,a,'glow')
    c,a=glitter((240,120),60,2,215,9,22,25,.85,breaky=1.15); png(mix(np.repeat(c.mean(2)[...,None],3,2)*hx('#fff0e0'),c,.25),a*.62,'dim')
    # the button: sunlight lying on water, a lens built from broken strokes
    for name,w in(('lens',560),('lens-s',300)):
        h=190; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); cy=84; r=np.random.default_rng(6)
        im_=Image.new('L',(w*3,h*3),0);im2=Image.new('L',(w*3,h*3),0);d=ImageDraw.Draw(im_);d2=ImageDraw.Draw(im2)
        def st(D,x,y,l,t,v): D.polygon([((x-l)*3,(y+.3*t)*3),((x-l*.55)*3,(y-t*.8)*3),((x+l*.2)*3,(y-t)*3),((x+l)*3,(y-.1*t)*3),((x+l*.5)*3,(y+t*.8)*3),((x-l*.3)*3,(y+t)*3)],fill=v)
        half=w*.40
        for i in range(560):
            v=r.normal(0,.42); 
            if abs(v)>1.35: continue
            y=cy+v*46; ext=half*math.sqrt(max(0,1-min(1,abs(v))**2.4)) if abs(v)<1 else half*.12
            ext=max(ext,half*.16); x=w/2+r.uniform(-1,1)*ext; l=r.uniform(.12,.34)*half*(1.15-min(1,abs(v))*.65); l=min(l,w/2-abs(x-w/2)-4)
            if l>3: st(d,x,y,l,r.uniform(1.6,4.2)*(1.1-.5*min(1,abs(v))),255)
        for i in range(260):
            v=r.normal(0,.36); 
            if abs(v)>.72: continue
            y=cy+v*46; ext=half*.80*math.sqrt(1-(v/.75)**2); x=w/2+r.uniform(-1,1)*ext; st(d2,x,y,min(r.uniform(.15,.4)*half,w/2-abs(x-w/2)-6),r.uniform(2,4.5),255)
        for i in range(26):
            y=cy+r.uniform(46,96); q=(y-cy-46)/50; x=w/2+r.normal(0,.22)*half; st(d,x,y,r.uniform(.05,.2)*half*(1-.5*q),r.uniform(1,2.2),int(230*(1-q)))
        a=np.asarray(im_.resize((w,h),Image.LANCZOS),np.float32)/255; b=blur(np.asarray(im2.resize((w,h),Image.LANCZOS),np.float32)/255,1.6)
        rgb=mix(np.broadcast_to(hx('#f2a347'),(h,w,3)),hx('#ffdf9e'),b); rgb=mix(rgb,hx('#fff2cd'),sm(.6,1,b)*np.exp(-((xx-w/2)/(half*.6))**2-((yy-cy+10)/24)**2)*.8)
        gl=blur(a,14)*.55; A=a+gl*(1-a); rgb=(rgb*a[...,None]+hx('#e07c2a')*(gl*(1-a))[...,None])/np.maximum(A,1e-4)[...,None]; png(rgb,A,name)
    # how far the light reaches: one long lit streak, one unlit
    h,w=44,700; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); r=np.random.default_rng(9)
    im_=Image.new('L',(w*3,h*3),0);d=ImageDraw.Draw(im_)
    for i in range(330):
        x=r.uniform(20,w-20);y=22+r.normal(0,4.6);l=min(r.uniform(8,46),x-2,w-x-2);t=r.uniform(.8,2.3);d.polygon([((x-l)*3,y*3),(x*3,(y-t)*3),((x+l)*3,y*3),(x*3,(y+t)*3)],fill=255)
    a=np.asarray(im_.resize((w,h),Image.LANCZOS),np.float32)/255; g=blur(a,7)*.6; A=a+g*(1-a); rgb=mix(np.broadcast_to(AMB,(h,w,3)),HOT,np.exp(-((yy-22)/4)**2)*.8); png(rgb,A,'reach')
    png(np.broadcast_to(hx('#d8c0a8'),(h,w,3)),a*.30,'reach-off')
    # mist lifting off the water, used as a panel
    h,w=760,780; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); n=fbm(h,w,5,1.6,6,44,.55);n/=n.std()
    n2=fbm(h,w,9,1.4,6,51,.55);n2/=n2.std()
    body=sm(70,330,yy+n*30)*sm(h,h-200,yy+n*40)*.95; wisp=sm(0,110,yy+n2*34)*sm(400,170,yy+n*30)*sm(-1.3,1.5,n2)*.62
    A=body+wisp*(1-body); rgb=(hx('#1f1712')*body[...,None]+hx('#b0927c')*(wisp*(1-body))[...,None])/np.maximum(A,1e-4)[...,None]; png(rgb,np.clip(A,0,1),'mist')
    # one beat of light: a brushed fleck, used to count rarity
    h,w=30,84; r=np.random.default_rng(3); q=Image.new('L',(w*4,h*4),0); d=ImageDraw.Draw(q)
    for x,y,l,t in((40,14,34,3.6),(48,10,20,2.2),(33,19,22,2.4),(52,21,13,1.5),(26,9,9,1.2)): d.polygon([((x-l)*4,(y+.4*t)*4),((x-l*.3)*4,(y-t)*4),((x+l*.5)*4,(y-t*.8)*4),((x+l)*4,(y-.2*t)*4),((x+l*.3)*4,(y+t)*4),((x-l*.5)*4,(y+t*.8)*4)],fill=255)
    a=np.asarray(q.resize((w,h),Image.LANCZOS),np.float32)/255; g=blur(a,3)*.4; png(np.broadcast_to(hx('#ffd48a'),(h,w,3)),a+g*(1-a),'beat'); png(np.broadcast_to(hx('#8f7a68'),(h,w,3)),a*.75,'beat-off')
    # a touch: open, broken ripple
    h,w=200,420; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); th=np.arctan2((yy-100)*2.6,xx-210); q=np.hypot(xx-210,(yy-100)*2.6); A=0
    for i,(R,s) in enumerate(((78,1),(126,.75),(180,.5))):
        nn=samp(TILE,th*46+i*300+500,q*.05+i*90,True); wob=samp(TILE,th*12+i*50,q*0+7,True)*3; A=A+np.exp(-((q-R-wob)/(2.2+3.4*np.abs(np.sin(th))))**2)*sm(.0,.7,nn)*s
    png(np.broadcast_to(hx('#ffce86'),(h,w,3)),np.clip(A,0,1),'ripple')
import multiprocessing as mp
J=dict(home=lambda:home(NIGHT),day=lambda:home(DAY,True),rock=rock,boat=boat,staff=staff,tree=tree,sprites=sprites)
def go(k):
    import time,traceback;t=time.time()
    try:J[k]();print(k,round(time.time()-t),'s')
    except Exception: traceback.print_exc()
if __name__=='__main__':
    with mp.Pool(4) as p: p.map(go,sys.argv[1:] or list(J),chunksize=1)
