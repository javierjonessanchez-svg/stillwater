# The lake chest's own impact frames: ink rings, and the mirror. python rings.py swordlayers drawdir ringframe mirrorframe swordframe out1 out2 out3 out4 out5 out6 out7
import sys,subprocess,os,cv2,numpy as np
SW,D,f1,f2,f3=sys.argv[1:6];OUT=sys.argv[6:];here=os.path.dirname(os.path.abspath(__file__));sys.argv=['x',SW,D,''];exec(open(here+'/lake.py').read().rsplit('for t in FR:',1)[0])
def ink(a,m,kind,*k):o=f'{D}/_i{os.getpid()}.jpg';subprocess.run([sys.executable,here+'/ink.py',a,m,o,kind,*map(str,k)],check=True);q=cv2.imread(o,0);os.remove(o);return q
def ring(im,pt,R,w,seed,col,gap=.36):# one brush ring: thick and thin, dry where the brush ran out. pt(radius, angle) -> page
    th=np.linspace(0,2*np.pi,420);n=noise(np.cos(th)*2.2+seed*3.1+9,np.sin(th)*2.2+9,3,seed);k=np.clip((n-.18)*2.1,.05,1.3);o=pt(R+w*k,th);i=pt(R-w*k*.8,th);cv2.fillPoly(im,[np.int32(np.r_[o,i[::-1]]*8)],col,16,3)
    for j in range(5):# dry streaks along the stroke
        a=R-w*.8+w*1.9*(j+.5)/5;p=pt(a+0*th,th);g_=noise(np.cos(th)*4+j*2+seed+9,np.sin(th)*4+9,2,seed+j+1)>.62;e=np.flatnonzero(np.diff(np.r_[0,g_.astype(int),0]))
        for u,v in zip(e[::2],e[1::2]):
            if v-u>5:cv2.polylines(im,[np.int32(p[u:v]*8)],False,255-col,max(3,int(w*F/5200)) if w<2 else max(3,int(w*.10)),16,3)
def strokes(im,o,n,col,seed,r0,r1,l,w,flat=1.):
    r=np.random.default_rng(seed)
    for _ in range(n):th=r.uniform(-np.pi,0);d=np.array([np.cos(th)*1.0,np.sin(th)*flat]);N=np.array([-d[1],d[0]]);a=r.uniform(r0,r1);q=r.uniform(.3,1)*l;z=r.uniform(.3,1)*w;cv2.fillPoly(im,[np.int32(np.array([o+d*a,o+d*(a+q*.6)+N*z,o+d*(a+q),o+d*(a+q*.5)-N*z])*8)],col,16,3)
# 1, 2: the drop lands. Black page, white rings running out under the chest
t=int(f1);c=Cam(t);a,m=f'{D}/{t:03d}.jpg',f'{D}/m{t:03d}.png';ln=255-ink(a,m,'thin');M=cv2.resize(cv2.imread(m,0),(W,H))>127;pt=lambda R,th:c.p(np.stack([np.cos(th)*R,0*th,-1.62+np.sin(th)*R],1))[0]
for i,s in enumerate((1.,1.45)):
    im=np.zeros((H,W),np.uint8)
    for k,(R,w) in enumerate(((.10,.030),(.24,.045),(.44,.060),(.72,.075),(1.10,.090),(1.62,.10),(2.35,.12),(3.4,.13))):
        if R*s<1.95+5*(i==0) or 1:
            z=np.zeros_like(im);ring(z,pt,min(R*s,1.60+k*.0) if 0 else R*s,w*(1+.2*i),k+3,255);th=np.linspace(0,2*np.pi,420);im=np.maximum(im,z) if R*s<2.0 else im
    # far rings: only the part in front of the camera
    im[M]=0;im=np.maximum(im,ln);o=c.p([0,0,-1.62])[0];strokes(im,o,34,255,5+i,40,90+80*i,300+140*i,17,1.25);cv2.imwrite(OUT[i],im,[1,96])
# 3, 4, 5: the mirror. White world above the waterline, black below, and below it is already open
t=int(f2);c=Cam(t);a,m=f'{D}/{t:03d}.jpg',f'{D}/m{t:03d}.png';up=ink(a,m,'heavy');wl=c.p([0,-.03,-.67])[0][1]
rf=np.full((H,W,3),.12,np.float32);rm=np.zeros((H,W),np.float32);chest(rf,rm,c,np.deg2rad(112),1.,-1,-.06,'back');sword(rf,rm,np.zeros((H//8,W//8),np.float32),c,np.array([0,-2.05,0]),np.array([.10,-1,0]),0);chest(rf,rm,c,np.deg2rad(112),1.,-1,-.06,'front');cv2.imwrite(D+'/_r.jpg',(rf.clip(0,1)*255).astype(np.uint8));cv2.imwrite(D+'/_rm.png',(cv2.resize(rm,(1080,1908))*255).astype(np.uint8));dn=255-ink(D+'/_r.jpg',D+'/_rm.png','heavy');[os.remove(D+q) for q in('/_r.jpg','/_rm.png')]
Mu=cv2.resize(cv2.imread(m,0),(W,H))>127;Md=rm>.5;X=np.arange(W)
for i in range(3):
    r=np.random.default_rng(20+i);A,B=up.copy(),dn.copy()
    def lines(im,keep,col,sg,n):# straight strokes, all vertical: up above, down below
        z=np.zeros((H,W),np.uint8)
        for _ in range(n):x=r.uniform(-20,W+20);y0=wl+sg*r.uniform(900-170*i,2300);l=2700.;w=r.uniform(3,20)*r.uniform(.3,1)*1.5;cv2.fillPoly(z,[np.int32(np.array([[x-w,y0+sg*l],[x+w,y0+sg*l],[x+w*.8,y0+sg*l*.3],[x,y0],[x-w*.8,y0+sg*l*.3]])*8)],255,16,3)
        im[(z>127)&~keep]=col
    lines(A,Mu,0,-1,120+40*i);lines(B,Md,255,1,120+40*i);n1=noise(X/210+i*3,X*0+2,4,60)-.5;edge=wl+n1*(60+90*i)-np.exp(-((X-1080)/900.)**2)*(20+50*i)*np.abs(np.sin(X/61.+i));Y=np.arange(H)[:,None];im=np.where(Y<edge[None],A,B).astype(np.uint8)
    # the skin of the water breaks: black teeth up, white teeth down
    for _ in range(46+40*i):x=r.uniform(-40,W+40);h=r.uniform(40,170+190*i)*r.uniform(.3,1);w=r.uniform(8,34);u=r.random()<.6;e=wl+(noise(np.array([x/210+i*3]),np.array([2.]),4,60).item()-.5)*(60+90*i);cv2.fillPoly(im,[np.int32(np.array([[x-w,e+(20 if u else -20)],[x+r.normal()*20,e-h if u else e+h*.8],[x+w,e+(20 if u else -20)]])*8)],0 if u else 255,16,3)
    cv2.imwrite(OUT[2+i],im,[1,96])
# 6, 7: the sword rings the page like a bell
im=np.full((H,W,3),.10,np.float32);m=np.zeros((H,W),np.float32);c=Cam(int(f3));sword(im,m,np.zeros((H//8,W//8),np.float32),c,c.C+c.f*3.7+c.U*.05,c.U*.86+c.R*.50,0);cv2.imwrite(D+'/_s.jpg',(im*255).astype(np.uint8));cv2.imwrite(D+'/_sm.png',(cv2.resize(m,(1080,1908))*255).astype(np.uint8));b=ink(D+'/_s.jpg',D+'/_sm.png','heavy');[os.remove(D+q) for q in('/_s.jpg','/_sm.png')];K_=m>.5;o=np.array([W/2,H*.49])
for i in(0,1):
    im=np.full((H,W),255,np.uint8);pc=lambda R,th:np.stack([o[0]+np.cos(th)*R,o[1]+np.sin(th)*R],1)
    for k,(R,w) in enumerate(((430,34),(700,52),(1010,74),(1390,96),(1850,120))):ring(im,pc,R*(1+.16*i),w*(1+.25*i),k+13+i,0)
    halo=cv2.dilate(K_.astype(np.uint8),cv2.getStructuringElement(2,(61,61)))>0;im[halo]=255;im[K_]=b[K_];cv2.imwrite(OUT[5+i],im if i==0 else 255-im,[1,96])
