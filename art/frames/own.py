# Our own drawings, one per frame, matched to a guide clip's poses and timing. Background: our painted plates, moved as the guide's camera moves.
# On top: chest, fire, ink and sparks redrawn as flat shapes. python own.py align guidedir align.json | draw guidedir align.json outdir "i i i"
import sys,json,os,cv2,numpy as np
import redraw as RD
cv2.setNumThreads(1);HERE=os.path.dirname(os.path.abspath(__file__));mode,GD,CD=sys.argv[1:4];CD=os.path.join(HERE,CD);CF=json.load(open(CD+'/clip.json'));AJ=CD+'/align.json';gw,gh=480,848;K=2.25;W,H=1080,1908;HZ=395;OPEN=CF['open'];SK=CF['skip']
g=lambda x:cv2.createCLAHE(4).apply(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY));guide=lambda i:cv2.imread(f'{GD}/{i+1:03d}.png');PL={k:cv2.imread(f'{CD}/{k}.png') for k in('closed','open')}
if mode=='align':
    n=len(os.listdir(GD));o=cv2.ORB_create(3000,fastThreshold=3);src={k:cv2.resize(cv2.imread(f'{CD}/{s}'),(gw,gh),interpolation=cv2.INTER_AREA) for k,s in CF['src'].items()};out={}
    def al(P,F,m,tr=2.5):
        a,da=o.detectAndCompute(g(P),m);b,db=o.detectAndCompute(g(F),m)
        if da is None or db is None:return None,0
        q=cv2.BFMatcher(cv2.NORM_HAMMING,True).match(da,db)
        if len(q)<6:return None,0
        T,i=cv2.estimateAffinePartial2D(np.float32([a[x.queryIdx].pt for x in q]),np.float32([b[x.trainIdx].pt for x in q]),ransacReprojThreshold=tr);return T,int(i.sum()) if T is not None else 0
    mg=np.zeros((gh,gw),np.uint8);mg[600:800]=255;ms=np.zeros((gh,gw),np.uint8);ms[60:330]=255;raw={}
    for i in range(n):
        if SK[0]<=i<SK[1]:continue
        k='closed' if i<OPEN else 'open'
        for nm,m in(('g',mg),('s',ms)):T,c=al(src[k],guide(i),m);raw.setdefault((k,nm),[]).append((i,T,c))
    for (k,nm),R in raw.items():# one smooth camera move through the trustworthy frames
        cx,cy=240,(700 if nm=='g' else 200);P=[]
        for i,T,c in R:
            if T is None:continue
            s=np.hypot(T[0,0],T[1,0])
            if c>=(12 if nm=='g' else 8) and .85<s<1.3:q=T@np.array([cx,cy,1]);P.append((i,s,q[0]-cx,q[1]-cy,c))
        if len(P)<8:# the place has changed too much to follow: the camera rests where it was
            v=out[max((j for j in out if int(j)<OPEN),key=int)][nm];[out.setdefault(str(i),{}).__setitem__(nm,v) for i,_,_ in R];print(k,nm,'held');continue
        P=np.array(P);print(k,nm,len(P),'good of',len(R));t=(P[:,0]-P[:,0].mean())/40;w=np.sqrt(np.minimum(P[:,4],80))
        for _ in range(4):
            co=[np.polyfit(t,P[:,j],min(3,len(P)-1),w=w) for j in(1,2,3)];e=np.hypot(P[:,2]-np.polyval(co[1],t),P[:,3]-np.polyval(co[2],t));w=w*(e<max(2.5,2.5*np.median(e)))+1e-6
        print('  typical miss',round(float(np.median(e)),2),'px')
        for i,_,_ in R:
            u=(np.clip(i,P[:,0].min(),P[:,0].max())-P[:,0].mean())/40;out.setdefault(str(i),{})[nm]=[float(np.polyval(c,u)) for c in co]
    json.dump(out,open(AJ,'w'));sys.exit()
OD=sys.argv[4];AL=json.load(open(AJ));sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));Y,X=np.mgrid[0:H,0:W].astype(np.float32);marks=np.zeros((gh,gw),bool);marks[806:842,312:470]=1;marks[8:58,8:62]=1
def plate(i):
    P=PL['closed' if i<OPEN else 'open'].astype(np.float32)/255;L=[]
    for nm,cy in(('s',200),('g',700)):
        s,dx,dy=AL[str(i)][nm];k=s*W/P.shape[1];M=np.array([[k,0,(240+dx)*K-k*(240/gw*P.shape[1])],[0,k,(cy+dy)*K-k*(cy/gh*P.shape[0])]],np.float32);L.append(cv2.warpAffine(P,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101))
    a=sm(HZ*K-30,HZ*K+30,Y)[...,None];return L[0]*(1-a)+L[1]*a
def fit(B,F,ok):# our background takes on the light of this moment: one tint above the horizon, one below
    b=cv2.resize(B,(gw,gh),interpolation=cv2.INTER_AREA);R=[]
    for z in(slice(0,360),slice(440,gh)):
        m=ok[z];x=b[z][m];y=F[z][m];c=[]
        for j in range(3):
            w=np.ones(len(x));f=(1.,0.)
            for _ in range(8):
                xm,ym=(w*x[:,j]).sum()/w.sum(),(w*y[:,j]).sum()/w.sum();v=(w*(x[:,j]-xm)**2).sum()+1e-4*w.sum();a=np.clip((w*(x[:,j]-xm)*(y[:,j]-ym)).sum()/v,0,1.6);f=(a,ym-a*xm);w=1/(1+((y[:,j]-f[0]*x[:,j]-f[1])/.025)**2)
            c.append(f)
        ga=float(np.mean([f[0] for f in c]));c=[(ga,float(np.median(y[:,j]-ga*x[:,j]))) for j in range(3)]# one light for all colours, so nothing turns green
        R.append(np.array(c,np.float32))
    a=sm(370*K,430*K,Y)[...,None];return ((B*R[0][:,0]+R[0][:,1])*(1-a)+(B*R[1][:,0]+R[1][:,1])*a).clip(0,1)
PF=CD+'/paints.json';PAINT=np.array(json.load(open(PF)),np.float32) if os.path.exists(PF) else None
lab=lambda a:cv2.cvtColor(a.reshape(1,-1,3).astype(np.float32) if a.ndim==2 else a.astype(np.float32),cv2.COLOR_BGR2Lab)
def ridge(L,sg):# how strongly each point lies on a thin dark line (+) or thin bright line (-), against its surroundings
    g=cv2.GaussianBlur(L,(0,0),sg);xx=cv2.Sobel(g,cv2.CV_32F,2,0,ksize=3)/4;yy=cv2.Sobel(g,cv2.CV_32F,0,2,ksize=3)/4;xy=cv2.Sobel(g,cv2.CV_32F,1,1,ksize=3)/4;t=(xx+yy)/2;d=np.sqrt(((xx-yy)/2)**2+xy**2);k=sg*sg/(cv2.GaussianBlur(L,(0,0),sg*3)+.10);return np.maximum(t+d,0)*k,np.maximum(d-t,0)*k
def whole_lines(m,lo,hi,k):# keep a faint stretch only where it belongs to a clear line, drop crumbs
    n,l,s,_=cv2.connectedComponentsWithStats((m>lo).astype(np.uint8),8);top=np.zeros(n,np.float32);np.maximum.at(top,l.ravel(),m.ravel());ok=(top>hi)&(s[:,4]>=k)&(np.maximum(s[:,2],s[:,3])>=14);ok[0]=False;return np.where(ok[l],m,0)
def shapes(o,box,F8):# colour first: flat hard-edged shapes from our own pot of paints. Then the line work on its own layer. Drawn double size
    x0,y0,x1,y1=box;c=o[y0:y1,x0:x1].astype(np.float32);G=cv2.resize(cv2.bilateralFilter(F8.astype(np.float32)/255,5,.05,1.5),(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1)[y0:y1,x0:x1];L=cv2.cvtColor(G,cv2.COLOR_BGR2GRAY);da,ba=ridge(L,1.7);db,bb=ridge(L,2.6);md=cv2.resize(cv2.medianBlur((cv2.resize(L,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)*255).astype(np.uint8),13),(L.shape[1],L.shape[0])).astype(np.float32)/255;real=np.clip(((md-L)/(md+.08)-.05)/.10,0,1);dk=whole_lines(np.maximum(da,.75*db)*real,.035,.10,30);br=whole_lines(np.maximum(ba,bb),.045,.12,30)
    e=np.ones((5,5),np.uint8);wd=np.clip((br-.045)/.03,0,1)[...,None];hot=cv2.dilate(G,e);c=c*(1-wd)+(RD.cel(hot) if CF['gem'] else hot)*wd
    q=lab(c);P=lab(PAINT)[0];h,w=q.shape[:2];lb=np.zeros((h,w),np.uint8);bd=np.full((h,w),1e9,np.float32)
    for k,p in enumerate(P):d=(q[...,0]-p[0])**2+1.7*(q[...,1]-p[1])**2+1.7*(q[...,2]-p[2])**2;m=d<bd;bd[m]=d[m];lb[m]=k
    best=np.zeros((h*2,w*2),np.float32);out=np.zeros((h*2,w*2),np.uint8)
    for k in np.unique(lb):
        m=(lb==k).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(m,8);sm_=s[:,4]<34;sm_[0]=False;m=m.astype(np.float32);m[sm_[l]]*=.35
        a=cv2.resize(cv2.GaussianBlur(m,(0,0),1.5),(w*2,h*2),interpolation=cv2.INTER_CUBIC);t=a>best;best[t]=a[t];out[t]=k
    r=PAINT[out];lum=PAINT@np.array([.114,.587,.299],np.float32);inkc=PAINT[lum.argmin()]*.8;a=cv2.resize(cv2.GaussianBlur(dk,(0,0),.7),(w*2,h*2),interpolation=cv2.INTER_CUBIC);a=np.clip((a-.058)/.016,0,1)*np.clip((lum[out]-lum.min())/.03,0,1);r=r*(1-a[...,None])+inkc*a[...,None]
    o=np.zeros((H*2,W*2,3),np.float32);o[y0*2:y1*2,x0*2:x1*2]=cv2.GaussianBlur(r.astype(np.float32),(0,0),.7);return o
def gem(F,i):# where the lock's stone sits in this drawing
    if i in GEM:return GEM[i]
    return None
def drop(o,x,y,r,c=('1b0f12','8a4a20','c8782e','2a1208','ffb01e','fff3b0')):# ours: a drop of still water, two ripples round it
    T=8;pt=lambda P:[(np.array(P)*T).astype(np.int32)];col=lambda h:tuple(int(h[j:j+2],16)/255 for j in(4,2,0));e=lambda R,h,w:cv2.ellipse(o,(int(x*T),int(y*T)),(int(R*T),int(R*T)),0,0,360,col(h),w,cv2.LINE_AA,3)
    e(r*1.62,c[0],-1);e(r*1.44,c[1],max(2,int(r*.13)));e(r*1.13,c[2],max(2,int(r*.12)))
    def tear(k,dx=0,dy=0):t=np.linspace(0,2*np.pi,60);return np.stack([x+dx+r*k*.72*np.sin(t)*np.sin(t/2)**1.3,y+dy-r*k*.98*np.cos(t)*1+r*.02],1)
    cv2.fillPoly(o,pt(tear(1.04)),col(c[3]),cv2.LINE_AA,3);cv2.fillPoly(o,pt(tear(.86)),col(c[4]),cv2.LINE_AA,3);cv2.fillPoly(o,pt(tear(.52,r*.08,r*.22)),col(c[5]),cv2.LINE_AA,3)
def emblem(i):e=CF.get('emblem');return e and e['at'].get(str(i))
def ripples(B,i,cx,cy):# ours: the landing sends clean ripples over the ground, like a stone in still water
    for n,(t0,c) in enumerate(((87,(.36,.66,1.)),(89.5,(.22,.50,.95)),(92,(.16,.36,.80)))):
        t=(i-t0)/24
        if not 0<=t<.62:continue
        R=(250+950*(1-np.exp(-4.2*t)));w=26*(1-t/.62)**.8+1;d=np.abs(np.hypot((X-cx)/1.0,(Y-cy)/.27)-R);a=(sm(w,w-3,d)*sm(cy-190,cy-120,Y)*(1-.25*n))[...,None];B=B*(1-a)+np.array(c,np.float32)*a
    return B
def big(m,k):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),8);return np.isin(l,[j for j in range(1,n) if s[j,4]>=k])
GF=CD+'/gem.json';GEM={int(k):v for k,v in json.load(open(GF)).items()} if os.path.exists(GF) else {}
if mode=='gem':# follow the round bright stone in the lock through the clip
    n=len(os.listdir(GD));last=(265,508);R={}
    for i in range(n):
        F8=guide(i)
        if 70<=i<OPEN:continue
        v=F8.max(2);m=((v>205)&(F8[...,2]>200)).astype(np.uint8);c,l,s,ce=cv2.connectedComponentsWithStats(m,8);b=[(np.hypot(ce[j][0]-last[0],ce[j][1]-last[1]),j) for j in range(1,c) if 60<s[j,4]<1500 and .6<s[j,2]/s[j,3]<1.5 and s[j,4]/(s[j,2]*s[j,3])>.62]
        if b and min(b)[0]<64:j=min(b)[1];last=tuple(ce[j]);R[i]=[float(last[0]),float(last[1]),float(np.sqrt(s[j,4]/np.pi))]
    k=sorted(R);rr=float(np.median([R[j][2] for j in k if 100>j or 1]));out={i:[float(np.interp(i,k,[R[j][0] for j in k])),float(np.interp(i,k,[R[j][1] for j in k])),rr] for i in range(n) if not 70<=i<OPEN};json.dump(out,open(GF,'w'));print(len(k),'found, size',round(rr,1));sys.exit()
if mode=='paints':# mix the paints once for the whole film
    Z=[]
    for i in map(int,sys.argv[5].split()):o=RD.redraw(guide(i));Z.append(o[int(.2*H):int(.84*H):5,40:1040:5].reshape(-1,3))
    Z=np.concatenate(Z).astype(np.float32);q=lab(Z)[0]*np.array([1,1.4,1.4],np.float32);cv2.setRNGSeed(4);hot=(Z[:,2]>.8)&(Z[:,1]>.2);w=np.concatenate([q[~hot],q[hot][::2]]);_,L,C=cv2.kmeans(w,44,None,(3,60,.1),3,cv2.KMEANS_PP_CENTERS);C=cv2.cvtColor((C/np.array([1,1.4,1.4],np.float32))[None].astype(np.float32),cv2.COLOR_Lab2BGR)[0].clip(0,1);json.dump([[round(float(v),3) for v in c] for c in C],open(PF,'w'));print(len(C),'paints');sys.exit()
for i in map(int,sys.argv[5].split()):
    F8=guide(i);F=F8.astype(np.float32)/255;ink=cv2.cvtColor(F8,cv2.COLOR_BGR2HSV)[...,1].mean()<25
    if ink:# pure ink, drawn whole; loose specks away from the drawing are left out
        o=RD.redraw(F8);lum=F.mean(2);paper=lum[600:].mean()>.5;hard=(o[...,0]<.5) if paper else (o[...,0]>.5);d=cv2.dilate(hard.astype(np.uint8),np.ones((3,3)));mk=cv2.resize(marks.astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST)>0;n,l,s,c=cv2.connectedComponentsWithStats(d,8);kill=np.zeros(n,bool);ins=np.bincount(l[mk],minlength=n);kill[1:]=ins[1:]>.8*s[1:,4];o=np.where(kill[l][...,None],1. if paper else 0.,o)
    elif str(i) not in AL:o=np.zeros((H,W,3),np.float32)+(np.array([.22,.92,1.],np.float32) if CF['gem'] else 1)
    else:
        B=plate(i);ok=~marks;ok[int(gh*.40):int(gh*.74),20:460]=0;ok[:int(gh*.45),120:400]&=(i<OPEN);B=fit(B,F,ok);b=cv2.resize(B,(gw,gh),interpolation=cv2.INTER_AREA);d=np.abs(F-b).max(2)
        z=CF['zone'];near=np.zeros((gh,gw),np.float32);near[int(gh*z[2]):int(gh*z[3]),z[0]:z[1]]=1;thr=np.where(near>0,.07 if i<OPEN else .13,.13)*(3 if i in CF['star'] else 1);m=(d>thr)&~marks;m=big(m,5)
        c=cv2.morphologyEx((m&(near>0)).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));c=big(c,400);n_,l_=cv2.connectedComponents((~c).astype(np.uint8),connectivity=4);ed=np.unique(np.concatenate([l_[0],l_[-1],l_[:,0],l_[:,-1]]));c=c|~np.isin(l_,ed);m=m|c;a=cv2.dilate(m.astype(np.uint8),np.ones((3,3))).astype(np.float32)
        G_=gem(F,i);B=ripples(B,i,(G_[0]-8)*K,(G_[1]+112)*K) if CF['ripples'] and i>=CF['ripples'] else B;ys,xs=np.where(a>0);bx=(max(0,int(xs.min()*K)-6),max(0,int(ys.min()*K)-6),min(W,int(xs.max()*K)+8),min(H,int(ys.max()*K)+8))
        whole=CF.get('whole') and i>=OPEN# the whole place has changed: the background is drawn new as well
        if whole:a[:]=1;bx=(0,0,W,H)
        a=cv2.GaussianBlur(cv2.resize(a,(W,H),interpolation=cv2.INTER_LINEAR),(0,0),2.5);a=sm(.35,.75,a);fz=cv2.GaussianBlur(cv2.resize(cv2.dilate(marks.astype(np.uint8),np.ones((9,9))).astype(np.float32),(W,H)),(0,0),9);a=(a*(1-sm(.1,.9,fz)))[...,None];big2=lambda x:cv2.resize(x,(W*2,H*2),interpolation=cv2.INTER_CUBIC).clip(0,1);a2=big2(a[...,0].astype(np.float32))[...,None];o=big2(B.astype(np.float32))*(1-a2)+(D_:=shapes(RD.redraw(F8,*CF.get('pen',[3,4,2.2])),bx,F8))*a2
        if whole:o=D_*a2+D_[:,::-1]*(1-a2)# the corner is drawn from our own opposite corner
        o=np.ascontiguousarray(o.astype(np.float32))
        if CF['gem'] and i not in(69,70):drop(o,G_[0]*K*2,G_[1]*K*2,G_[2]*K*2.3)
        if '--mask' in sys.argv:cv2.imwrite(f'{OD}/m{i:03d}.png',(a*255).astype('uint8'))
    if o.shape[1]==W:# ink and flat colour: grown to double size and cut hard again
        o=cv2.resize(o.astype(np.float32),(W*2,H*2),interpolation=cv2.INTER_CUBIC);o=np.clip((cv2.GaussianBlur(o,(0,0),1.6)-.5)/.3+.5,0,1) if ink else o
    if not ink and emblem(i):drop(o:=np.ascontiguousarray(o.astype(np.float32)),emblem(i)[0]*K*2,emblem(i)[1]*K*2,CF['emblem']['size']*K*2,('102a55','8fb4dc','e6f6ff','0a1a3c','4fc3ff','f2ffff'))
    cv2.imwrite(f'{OD}/{i:03d}.jpg',(o.clip(0,1)*255+.5).astype('uint8'),[cv2.IMWRITE_JPEG_QUALITY,96])
