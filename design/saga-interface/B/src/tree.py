from world import *
K='../kit/'
def ld(f):return np.asarray(Image.open(K+f).convert('RGB').resize((W,H),Image.LANCZOS))/255.
A=ld('asleep.jpg');Li=ld('light-layout.jpg');k=780/1021
X=PX*2/k;Y=PY*2/k                         # picture coordinates of the source
lum=lambda c:c@np.array([.3,.59,.11])
# rub out the dark smudge in the sky, then the toy mountains, under mist
l=lum(A);sk=np.exp(-(((X-255)/95)**2+((Y-1135)/80)**2)**2)*ss(338,318,X-(Y-1130)*.02)*ss(1190,1150,Y-(X-250)*.30)
l=l*(1-sk*.9)+.27*sk*.9
c=ramp(np.clip(l*1.12,0,1)**.84,['#0d0806','#35261c','#6a5342','#a3846a','#dcb98f','#ffe8c4'])
c=c*.86+.14*A*np.array([1.1,1.,.86])
br=ss(.10,.34,blur(l,3))
c*=(1-.05*ss(900,200,Y)*br)[...,None]
f=fbm(PX*.02,PY*.008+3,5,9);mt=1735-85-70*fbm(PX*.013,0*PX+2,5,77,True)
out=np.maximum(ss(352,325,X),ss(684,712,X));reg=ss(1540,1640,Y)*ss(1850,1740,Y)*out
skc=c[int(1560*k),[60,90,700,720]].mean(0);far=np.ones_like(c)*skc;far=far*(1-(ss(-2,2,Y-mt)*(1-ss(1640,1745,Y)*.75)*.34)[...,None])
vine=ss(.19,.10,l)*(l<.2)*1.0
c=c*(1-(reg*(1-vine*.8))[...,None])+far*(reg*(1-vine*.8))[...,None]
brr=np.maximum(br,reg*(1-vine*.8));
# dawn low in the sky, brighter where the sky already was, so the tree stays dark
dn=np.exp(-((Y-1735)/430)**2)*brr;c+=dn[...,None]*hexc('#d98a4c')*.46
c+=(np.exp(-np.hypot((X-560)/330,(Y-330)/420)**1.5)*br)[...,None]*hexc('#e8ab68')*.15
c*=(1-.24*br*ss(1700,1200,Y))[...,None]
# heat in the grain of the woken limb
D=np.clip(Li-A,0,1);dl=lum(D);D=D*ss(.02,.08,dl)[...,None];D*=ss(1900,1700,Y)[...,None]
gr=ss(-.1,.35,fbm(PX*.05+PY*.012,PY*.018,4,5));m=np.clip(lum(D)*1.6*(.45+.8*gr),0,1)
c=c+ramp(m,['#000000','#7a2606','#e06a1c','#ffad4a','#ffe2a0','#fff3d0'])*ss(0,.12,m)[...,None]*.95+blur(D,14)*np.array([.75,.42,.2])*.8
# water: the world again, upside down and moving
y0=1918;wy=np.clip(Y-y0,0,None);rp=fbm(PX*.02,wy*.09/(1+wy*.004),4,3)*(3+wy*.05)
sy=np.clip(((y0-wy*3.1-6+rp*3)*k).astype(int),0,H-1);sx=np.clip((PX*2+rp*4).astype(int),0,W-1)
R=blur(c,2)[sy,sx]*(.62*ss(330,0,wy)+.10)[...,None]*np.array([1.,.93,.86]);w=ss(1912,1926,Y+8*fbm(PX*.03,0*PX,3,8))[...,None]
c=c*(1-w)+R*w
bank=np.exp(-((Y-1918)/16)**2)*(.35+.5*f);c+=np.clip(bank,0,1)[...,None]*hexc('#b57a4a')*.35
c=streak(c,190.5,738,836,9,.75);c=streak(c,111,738,800,4,.7,9)
c=kuwa(np.ascontiguousarray(np.clip(c,0,1)),3)
# first leaves on the woken limb
rg=np.random.default_rng(4)
def sprig(c,x,y,a,n,s):
    for i in range(n):
        t=i*4.0*s;px=x+np.cos(a+.05*i)*t;py=y+np.sin(a+.05*i)*t
        for sd in(-1,1):
            b=a+sd*rg.uniform(.5,.95);ln=rg.uniform(5.5,8)*s;q=1.5*s
            tip=(px+np.cos(b)*ln,py+np.sin(b)*ln);mx,my=(px+tip[0])/2,(py+tip[1])/2;nx,ny=-np.sin(b)*q,np.cos(b)*q
            c=poly(c,[(px,py),(mx+nx,my+ny),tip,(mx-nx,my-ny)],['#d8a24a','#a9873f','#f3cf7e','#7d7437'][rg.integers(4)])
    return c
for x,y,a,n,s in((184,452,-.5,5,1.1),(124,392,-2.6,4,1),(168,404,-.7,5,1.15),(150,357,-.9,5,1),(119,372,-2.4,4,1.1),(180,420,-.2,4,.9),(133,425,-2.9,4,1),(96,322,-2.3,4,.9),(122,318,-.6,4,.95),(176,400,-1.3,4,.9)):c=sprig(c,x,y,a,n,s)
Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save('img/tree.jpg',quality=92)
