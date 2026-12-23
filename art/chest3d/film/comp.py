# Puts one finished frame together: painted sky, ground in true perspective, inked chest lit by the fire, flame, sparks, glow.
# python comp.py framesdir fire.npz outdir "f f f" [width]      frames numbered at the fire's rate
import sys,os,cv2,numpy as np,time
from math import sin,cos,pi,exp
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);import motion;from motion import HIT,OUT,HUSH,ss
cv2.setNumThreads(1);FR,FN,OD=sys.argv[1:4];LIST=[int(x) for x in sys.argv[4].split()] if ':' not in sys.argv[4] else list(range(*map(int,sys.argv[4].split(':'))));W=int(sys.argv[5]) if len(sys.argv)>5 else 720;H=W*16//9
FD=np.load(FN);FT,FP,FO,FPS=FD['T'],FD['parts'],FD['off'],int(FD['fps']);WX,WZ=FD['ext'];IMP=HERE+'/../../impact/out/film/'
# the same pen as the still drawing, fed from memory
SRC=open(HERE+'/../ink.py').read();SRC=SRC[:SRC.index('# --- the ink impact version')].replace("def load(t):","def load_(t):");INK=compile(SRC,'ink','exec')
srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,1e-6,None)**(1/2.4)-.055)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
blur=lambda a,r:cv2.GaussianBlur(a.astype(np.float32),(0,0),r)
def bl(a,r):# wide glow, cheaply
    k=max(1,int(r/3));s=cv2.resize(a.astype(np.float32),(max(2,a.shape[1]//k),max(2,a.shape[0]//k)),interpolation=cv2.INTER_AREA);return cv2.resize(cv2.GaussianBlur(s,(0,0),r/k),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
def drawn(d,up):
    box=d['box'];wz,hz=box[2]-box[0],box[3]-box[1];C=d['Combined'].astype(np.float32);al=np.clip(C[...,3:],0,1);m=np.maximum(al,1e-3);fix={}
    fix['-lit']=np.dstack([srgb(np.clip(C[...,:3]/m,0,1)),al])
    for t,n in(('-nrm','nrm'),('-mat','mat'),('-id','pid')):fix[t]=np.dstack([np.clip(d[n][...,:3].astype(np.float32)/m,0,1),al])
    pos=np.dstack([d['pos'][...,:3].astype(np.float32)/m,al])
    w2,h2=int(round(wz*up))//2*2,int(round(hz*up))//2*2;pad=16;z=lambda a,i=cv2.INTER_CUBIC:np.pad(cv2.resize(a.astype(np.float32),(w2,h2),interpolation=i),((pad,pad),(pad,pad),(0,0)))
    fx={k:z(v,cv2.INTER_LINEAR if k in('-mat','-id') else cv2.INTER_CUBIC).clip(0,1) for k,v in fix.items()};got={}
    # hard ids: a blend of two parts at an edge must not look like a third
    fx['-id'][...,:3]=np.pad(cv2.resize(fix['-id'],(w2,h2),interpolation=cv2.INTER_NEAREST),((pad,pad),(pad,pad),(0,0)))[...,:3]
    src=INK;g=dict(__name__='ink');sys_argv=sys.argv;sys.argv=['ink','p','o.png'];
    try:
        import types;code=SRC.replace("N,I,M=load('-nrm'),load('-id'),load('-mat')[...,:3]","N,I,M=_f['-nrm'],_f['-id'],_f['-mat'][...,:3]").replace("s=W/1600","s=_s").replace("load('-lit')","_f['-lit']").replace("save(F,np.clip(oa,0,1),out);save(","_got['F']=F;_got['oa']=np.clip(oa,0,1);_got['parts']=dict(stone=stone,iron=iron,bronze=bronze,lining=lining,crack=crack,gem=gem,pool=pool,ink=ink,al=al,N=Nn,l1=l1,l2=l2,press=press);_no=lambda *a:0;_no(")
        exec(compile(code,'ink','exec'),dict(_f=fx,_got=got,_s=up*960/1600*1.02,__name__='ink'))
    finally:sys.argv=sys_argv
    P=np.pad(cv2.resize(pos,(w2,h2),interpolation=cv2.INTER_LINEAR),((pad,pad),(pad,pad),(0,0)))
    half=lambda a:cv2.resize(a.astype(np.float32),(a.shape[1]//2,a.shape[0]//2),interpolation=cv2.INTER_AREA)
    return got['F'],got['oa'],got['parts'],(P[...,:3]-.5)*10,pad,half
R0=np.random.RandomState(3);NZ=lambda n:cv2.resize(np.pad(R0.rand(n,n).astype(np.float32),2,mode='wrap'),None,fx=512/n,fy=512/n,interpolation=cv2.INTER_CUBIC)
def tile(n):a=NZ(n);k=int(512/n*2);return a[k:k+512,k:k+512]
T1,T2,T3=tile(8),tile(32),tile(64)
def samp(T,u,v):return cv2.remap(T,((u%1)*511).astype(np.float32),((v%1)*511).astype(np.float32),cv2.INTER_LINEAR)
# slabs of dark rock: distance to the nearest crack, tiled
def cells(n=9,N=768):
    p=(np.stack(np.meshgrid(np.arange(n),np.arange(n)),-1).reshape(-1,2)+R0.uniform(.12,.88,(n*n,2)))/n;q=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]);from scipy.spatial import cKDTree;y,x=np.mgrid[0:N,0:N]/N;d,i=cKDTree(q).query(np.stack([x,y],-1).reshape(-1,2),k=2);a,b=q[i[:,0]],q[i[:,1]];m=np.stack([x,y],-1).reshape(-1,2)-(a+b)/2;e=np.abs((m*(a-b)).sum(1))/np.linalg.norm(a-b,axis=1);return e.reshape(N,N).astype(np.float32)*n,((i[:,0]%(n*n))*7919%97/97).reshape(N,N).astype(np.float32)
CE,CI=cells()
CA={};CAP=None;PLATE=bool(os.environ.get('PLATE')) # PLATE=1: only the painted place, no chest, no fire
PAL=dict(stone=((.105,.060,.082),(.255,.165,.180),(.86,.40,.12)),iron=((.150,.080,.085),(.420,.285,.250),(1.0,.56,.17)),bronze=((.33,.135,.045),(.86,.50,.155),(1.0,.84,.36)),lining=((.14,.030,.040),(.40,.070,.045),(.86,.22,.05)))
def mb(a,m,q):w=cv2.GaussianBlur(m,(0,0),q)+1e-3;return cv2.GaussianBlur(a*m[...,None],(0,0),q)/w[...,None]
def cel(pt,P,k,t,p,Lp,glow,rf):
    # animation-cel paint: shadow, light, and firelight, each one flat colour with a torn edge. Nothing is blended.
    h,w=P.shape[:2];q=k*2;N=pt['N'];S=np.zeros_like(N)
    for n,rad in(('stone',9),('iron',3.2),('bronze',1.5),('lining',14)):m=(pt[n]*(1-pt['crack'])).astype(np.float32);S+=m[...,None]*mb(N,m,rad*q)
    S/=np.linalg.norm(S,axis=2,keepdims=True)+1e-3
    # teeth along every shadow edge, fixed to the chest itself so they do not swim
    d1=P[...,0]*.80+P[...,2]*1.0+P[...,1]*.6;d2=P[...,0]*.6-P[...,2]*.8;saw=np.abs((d1*7.5)%1-.5)*2;big=np.abs((d1*2.3+.2)%1-.5)*2;teeth=(saw-.5)*.17+(big-.5)*.10+(samp(T2,d1*.35,d2*.35)-.5)*.30
    key=np.array([-.55,-.42,.72]);key/=np.linalg.norm(key);kl=S@key+teeth*(pt['stone']+.55*pt['iron']+.25*pt['bronze']+pt['lining'])
    # shade thrown by the lid rim and the chains' height: simple bands, drawn not computed
    if t<HIT:
        shade=((P[...,1]<-.70)&(P[...,2]>.60+teeth*.35)&(P[...,2]<.80)&(pt['stone']>.5)).astype(np.float32);low=(P[...,2]<.16+teeth*.5)*pt['stone'];kl=kl-1.0*shade-1.0*low;lt=sm(.60,.62,kl)
        up=S[...,2]*sm(1.0,1.25,P[...,2])+teeth*.9;fi=sm(.78,.80,up)*(Lp>.10);fi=fi*min(1,Lp*3.2)*pt['stone']+sm(.80,.82,S[...,2])*pt['iron']*(P[...,2]>1.1)*min(1,Lp*2.4)
    else:
        # the flame is behind the front wall: the front falls into deep shadow, every edge that sees the flame burns
        front=(P[...,1]<-.60)&(P[...,2]<1.02);b=min(1,Lp);lt=sm(.60+.16*b,.62+.16*b,kl)*np.where(front,1,.6)
        L=0
        for c,a in(((0,.05,1.7+p['hop']),1.),((-.5,.05,2.7),.45),((.5,.05,2.4),.45)):
            D=np.array(c)-P;rr=np.sqrt((D*D).sum(-1))+.05;L=L+a*np.clip((S*D).sum(-1)/rr,0,1)*2.0/(1+rr*rr*.75)
        fi=sm(.30,.32,L*b+teeth*.55-.04*(1-b)-np.where(front&(S[...,2]<.55),.55,0));rim=(P[...,2]>.80)&(S[...,2]>.6);fi=np.maximum(fi,sm(.5,.52,S[...,2]+teeth*.3)*rim)
    X=np.zeros((h,w,3),np.float32);warm=.16*min(1,Lp)*(t>=HIT)
    for n,(a,b_,c) in PAL.items():
        a,b_,c=[np.array(v,np.float32) for v in(a,b_,c)];a=a*(1+warm*np.array([1.6,.5,0]));m=pt[n][...,None];X+=m*((a*(1-lt[...,None])+b_*lt[...,None])*(1-fi[...,None])+c*fi[...,None])
    # pen ticks riding just inside the shadow
    edge=lt if t<HIT else np.maximum(lt,fi);e1=cv2.GaussianBlur(edge.astype(np.float32),(0,0),7*q);near=sm(.10,.16,e1)*(1-edge)*sm(.0,.02,.45-e1);tick=sm(.80,.90,np.abs((d2*11)%1-.5)*2)*sm(.52,.56,samp(T2,d2*.5+.3,d1*.5));X*=(1-.85*(near*tick*(pt['stone']+pt['iron']*.7))[...,None])
    # cracks: a bright flat core with one darker edge
    c=cv2.GaussianBlur(pt['crack'].astype(np.float32),(0,0),.9*q);co=sm(.30,.34,c);ci=sm(.66-.10*glow,.70-.10*glow,c);g=min(1.1,.30+.75*glow);cc=(np.array([.93,.26,.03])*(1-ci[...,None])+np.array([1,.80,.22])*ci[...,None])*g;st=np.clip(pt['stone']+pt['crack'],0,1)*co;X=X*(1-st[...,None])+cc*st[...,None]
    up=N@np.array([-.45,-.55,.70],np.float32);X=X*(1-pt['gem'][...,None])+pt['gem'][...,None]*np.where((up>.55)[...,None],np.array([1,.93,.55]),np.where((up>.05)[...,None],np.array([1,.55,.08]),np.array([.75,.14,.03])));X=X*(1-pt['pool'][...,None])+pt['pool'][...,None]*np.array([1,.86,.35])
    ln=np.clip(np.maximum(pt['l1']*.95,pt['l2']),0,1);ln=sm(.30,.62,ln)*(1-co*.8*pt['stone']);X=X*(1-ln[...,None])+np.array([.045,.018,.030])*ln[...,None];a1=np.clip(al_(pt),0,1)[...,None];X=X*a1+np.array([.040,.016,.028])*(1-a1);return X.astype(np.float32),st
al_=lambda pt:sm(.35,.65,pt['al'])
def cam(fp,t):
    M=np.eye(4);from math import radians
    return fp
def frame(f):
    t=f/FPS;p=motion.pose(t)
    if HIT<=t<OUT:return impact(t)
    rf=int(round(t*30));fn=f'{FR}/{rf:04d}.npz'
    if not os.path.exists(fn):return None
    d=np.load(fn);cM=d['cam'];rw=int(d['size'][0]);k=W/rw;fpx=float(d['f'])*k;Rt=cM[:3,:3];eye=cM[:3,3]
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);ray=np.stack([(xx+.5-W/2)/fpx,-(yy+.5-H/2)/fpx,-np.ones_like(xx)],-1)@Rt.T.astype(np.float32)
    def proj(Q):q=(np.asarray(Q,np.float32)-eye)@Rt;return W/2+fpx*q[...,0]/-q[...,2],H/2-fpx*q[...,1]/-q[...,2],-q[...,2]
    # how much light the fire gives now, and where its heart is
    F=FT[f].astype(np.float32)/255*1.5-.25;on=(F>0);heat=float(np.clip(F,0,1).sum())/F.size*30;fl=1+.07*sin(t*23)+.05*sin(t*37+1);Lp=(min(1.7,heat*.42) if t>=OUT else min(.42,heat*.8))*fl;glow=p['glow']
    # ---- sky: long flat bands of dusk, far ridges that slide with the camera
    el=ray[...,2]/np.sqrt(ray[...,0]**2+ray[...,1]**2);az=np.arctan2(ray[...,0],ray[...,1])
    g=np.clip(el/.75,0,1)[...,None];S=(1-g)*np.array([.36,.17,.30])+g*np.array([.055,.065,.165]);S=np.where(g>.45,S,S*(1)+0)
    for i,(e0,th,c,a,sp) in enumerate(((.60,.020,(.15,.13,.29),.8,.010),(.47,.026,(.20,.14,.31),.9,.014),(.36,.020,(.28,.16,.33),.9,.018),(.27,.026,(.40,.19,.33),.9,.022),(.18,.018,(.52,.24,.32),.9,.026),(.11,.013,(.62,.30,.31),.9,.03))):
        n=samp(T1,az*.55+i*.23+t*sp*.35,el*0+i*.17)*.75+samp(T2,az*.55+i*.31+t*sp*.35,el*.3+i*.1)*.25;b=sm(-.0025,.0025,th*(n-.36)*2.2-np.abs(el-e0-.02*np.sin(az*2+i)));S=S*(1-a*b[...,None])+np.array(c)*a*b[...,None]
    for i,(b0,am,c) in enumerate(((.060,.085,(.215,.115,.225)),(.022,.060,(.135,.075,.165)))):
        n=samp(T1,az*.42+i*.37+.1,az*0+.2+i*.3)*.7+samp(T2,az*.42+i*.2,az*0+.6)*.3;rg=b0+am*(n*1.6-.45);m=sm(-.002,.002,rg-el)[...,None];S=S*(1-m)+np.array(c)*m
        lit=m*sm(-.012,-.002,el-rg)[...,None];S+=lit*np.array([.20,.075,.05])*min(1,Lp)*.8
    C=S.astype(np.float32)
    cx,cy,_=proj([0,0,1.7]);ax,ay=(xx-cx)/W,(yy-cy)/W;an=np.arctan2(ay,ax);rr=np.hypot(ax*1.15,ay*.80);v0=t-OUT
    if v0>=0:
        k_=(1-ss(.16,.62,v0));C=C*(1-k_)+(np.array([.96,.43,.05],np.float32)*(1-.10*ss(.1,.5,v0)))*k_ # the whole sky goes flat orange, then sinks back to dusk
    # ---- ground: slabs seen in true perspective, lit in flat steps from the chest
    dn=-ray[...,2];gr=dn>1e-3;tt=np.where(gr,np.minimum(eye[2]/np.maximum(dn,1e-3),90),90);gx,gy=eye[0]+ray[...,0]*tt,eye[1]+ray[...,1]*tt;dist=np.sqrt(gx*gx+gy*gy);u,v=gx/7.5+.13,gy/7.5+.41
    wb=(samp(T2,u*1.3,v*1.3)-.5)*.030;u,v=u+wb,v-wb;pick=lambda T:cv2.remap(T,((u%1)*767).astype(np.float32),((v%1)*767).astype(np.float32),cv2.INTER_LINEAR);e=pick(CE);ci=cv2.remap(CI,((u%1)*767).astype(np.float32),((v%1)*767).astype(np.float32),cv2.INTER_NEAREST)
    foot=tt/fpx*1.2;ck=1-sm(.028-foot*.25,.040+foot*.9,e);ck*=np.clip(1.4-dist/9,0,1);nt=samp(T3,gx*.21,gy*.21)
    base=np.array([.100,.058,.118],np.float32)*(.88+.22*np.round(ci*2)/2)[...,None];hz=np.clip((dist-5)/14,0,1)[...,None];base=base*(1-hz)+np.array([.135,.075,.165])*hz
    tg=(np.round(ci*4)/4-.5)*1.7+(np.abs((np.arctan2(gy,gx)*5)%1-.5)-.25)*.35;R_=(1.55+1.9*Lp)*(1 if t>=OUT else .75);l1=sm(-.03,.03,R_*1.5-dist-tg);l2=sm(-.03,.03,R_*.86-dist-tg*.8);G=base*(1-l1[...,None])+np.array([.30,.105,.095],np.float32)*l1[...,None]
    if t>=OUT:G=G*(1-l2[...,None])+np.array([.62,.235,.070],np.float32)*l2[...,None]
    G=G*(1-ck[...,None])+np.array([.045,.018,.034])*ck[...,None]
    hotc=ck*np.clip(1.15-dist/2.7,0,1)*glow*sm(.40,.55,samp(T1,gx*.3+.2,gy*.3));G+=hotc[...,None]*np.array([.95,.30,.05])
    u_=t-OUT-.13
    if 0<u_<.62:# the box lands: a flat torn ring races out along the ground
        an_=np.arctan2(gy,gx)/6.2832;e_=1-exp(-4.0*u_);z_=1-u_/.62;Rr=1.2+6.2*e_
        nz=samp(T1,an_*2,dist*0+.3)*.6+samp(T2,an_*3,dist*.10-u_)*.4;q_=(Rr*(1+.10*(nz-.5))-dist)/(1.5*z_+.05)
        for lo,c in((0.,(.70,.33,.17)),(.10,(.98,.62,.26))):
            m=sm(-.03,.03,q_-lo)*sm(-.05,.05,(nz-.25-.55*(1-z_))-np.clip(q_,0,3)*(.55+lo*3));G=G*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
    # shadow under the box, sharp near it
    qx,qy=np.abs(gx)-1.16,np.abs(gy+.02)-.74;sd=np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2)+np.minimum(np.maximum(qx,qy),0);sh=(1-sm(-.015,.015,sd-.10-p['hop']*.6-.03*np.sin(np.arctan2(gy,gx)*13)))*(not PLATE);G=G*(1-sh[...,None])+np.array([.050,.020,.040])*sh[...,None];gm=sm(-.0008,.0012,-el)[...,None];C=C*(1-gm)+G.astype(np.float32)*gm
    hu=ss(HUSH-.03,HUSH+.10,t) if t<HIT else 0;C=C*(1-.42*hu) # the hush: every light goes out but the gem
    if PLATE:return C
    # ---- fire behind everything on the box front: heat sheet projected through the camera
    fyw=-.05 if t>=OUT else -.12;yaw=np.arctan2(eye[0],-eye[1]);n_=np.array([np.sin(yaw)*.55,-1+0*yaw,0]);n_/=np.linalg.norm(n_);sx=np.array([-n_[1],n_[0],0]) # the sheet leans a little to face us
    o=np.array([0,fyw,0]);den=ray@n_;tq=((o-eye)@n_)/den;Q=eye+ray*tq[...,None]-o;fu=Q@sx;fz=Q[...,2]-p['hop'];h_=WX/FT.shape[2]
    V=cv2.remap(F,((fu+WX/2)/h_-.5).astype(np.float32),(fz/h_-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=-.25)
    aa=1.6*float(eye@eye)**.5/fpx/ (.55 if t>=OUT else .16)*1.1+.012;z=np.clip((fz-.8)/5.5,0,1)
    a2=aa*.55;st4=[sm(q-a2,q+a2,V) for q in(.02,.10,.33,.62)];cols=[np.array(c,np.float32) for c in((.56,.070,.030),(.98,.345,.025),(1.0,.735,.085),(1.0,.965,.62))]
    fire=np.zeros((H,W,3),np.float32)+cols[0]
    for a,c in zip(st4[1:],cols[1:]):fire=fire*(1-a[...,None])+c*a[...,None]
    fa=st4[0][...,None]
    # ---- the chest, inked, then lit by the flame in hard steps
    if CA.get('k')!=rf:CA.clear();CA['v']=drawn(d,2*k);CA['k']=rf
    F_,oa,pt,P,pad,half=CA['v'];al=pt['al'];X,crk=cel(pt,P,k,t,p,min(1.6,Lp),glow,rf)
    X=half(X*oa[...,None]);A=half(oa);fr=half(cv2.morphologyEx(((P[...,1]<-.62)|(P[...,2]<.55)).astype(np.float32)*(al>.5),cv2.MORPH_OPEN,np.ones((9,9)))) if t>=OUT else half((P[...,1]<fyw-.10).astype(np.float32)*(al>.5)*(P[...,2]<1.30));cr=half((crk*.9+pt['gem'])*glow+pt['gem']*hu*.9)
    def put(a,fill=0):
        out=np.zeros((H,W)+a.shape[2:],np.float32)+fill;h2,w2=a.shape[:2];x0=d['box'][0]*k-pad/2;y0=d['box'][1]*k-pad/2;return cv2.warpAffine(a,np.array([[1,0,x0],[0,1,y0]],np.float32),(W,H),flags=cv2.INTER_LINEAR)
    X,A,fr,cr=put(X),put(A)[...,None],put(fr)[...,None],put(cr)
    X=X*(1-.38*hu*(1-np.clip(cr*2.5,0,1)[...,None]));C=C*(1-A)+X
    if CAP is not None:CAP.update(X=X/np.maximum(A,.05),A=A[...,0],fr=fr[...,0],V=V,seam=(proj([.35,-.74,.93+p['hop']])[0]/W,proj([.35,-.74,.93+p['hop']])[1]/H),cr=cr)
    # soft light the flame throws on the air, behind and around it
    gl=bl((st4[1]*.55+st4[3]*.45),W*.035)+.8*bl(st4[1],W*.12);C+=gl[...,None]*np.array([.42,.115,.03])*(.16)
    C=C*(1-fa*(1-fr))+fire*fa*(1-fr)
    C+=(bl(cr,W*.008)*.38+bl(cr,W*.03)*.16)[...,None]*np.array([.75,.22,.04])
    C+=bl(st4[3]*(1-fr[...,0]*.8),W*.018)[...,None]*np.array([.05,.03,.0])
    # ---- sparks: short bright strokes along their path
    lay=np.zeros((H,W,3),np.float32)
    for a in FP[FO[f]:FO[f+1]]:
        Zp=a[1];q0=o+sx*a[0]+np.array([0,(a[5]-.9)*-1.1,Zp]);dv=(sx*a[2]+np.array([0,0,a[3]]))*.030;(x0,y0,z0),(x1,y1,_)=proj(q0),proj(q0-dv);b=(1-a[4])**.6*(1-ss(0,.04,.04-a[4]));wd=max(1,a[5]*.020*fpx/z0*(1-.6*a[4]));cl=np.array([1,.72,.30])*(1-a[4])+np.array([.95,.22,.04])*a[4]
        cv2.line(lay,(int(x0*8),int(y0*8)),(int(x1*8),int(y1*8)),tuple(float(v) for v in cl*b),int(round(wd)),cv2.LINE_AA,3)
    la=lay.max(2,keepdims=True);C=C*(1-la)+lay+bl(lay,W*.008)*.8
    if t>=OUT:C=flecks(C,t-OUT)
    else:gx_,gy_,_=proj([0,-.80,.93+p['hop']]);C=star(C,gx_,gy_,t)
    return C
# black on white, white on black that grows, brush slabs, and last a thin open drawing so the colour comes back with full force
CUTS=[('1a',.083),('2a',.083),('2b',.050),('3a',.083),('3b',.067),('4a',.084)]
def impact(t):
    u=t-HIT;i=a=0
    while i<len(CUTS)-1 and u>=a+CUTS[i][1]-1e-6:a+=CUTS[i][1];i+=1
    z=(1.0,1.0,1.07,1.02,1.02,1.0)[i]+.25*(u-a);im=cv2.imread(IMP+CUTS[i][0]+'.webp',0);kk=W/im.shape[1]*z;M=np.array([[kk,0,W*.52*(1-z)],[0,kk,H*.5*(1-z)]],np.float32)
    return np.repeat((cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_AREA if kk<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255)[...,None],3,2)
_r=np.random.RandomState(12);FLK=[(_r.normal(.25,.75),_r.uniform(.6,1.9),_r.uniform(.012,.042),_r.uniform(2,6),_r.uniform(0,6),_r.uniform(.5,1.3)) for _ in range(54)]
def flecks(C,v):# torn bits of black ink still flying
    if not 0<=v<.42:return C
    m=np.zeros((H,W),np.float32);e=1-exp(-4.2*(v+.10))
    for a,d,sz,asp,sp,vv in FLK:
        L=d*vv*e*.95;x,y=.5+sin(a)*L*.75,.50-cos(a)*L*.72;s_=sz*(1-v/.42)**.7*W
        if s_<.6:continue
        th=a+.5*sin(sp+v*9);ux,uy=sin(th),-cos(th);P=np.array([[x*W+ux*s_,y*H+uy*s_],[x*W-uy*s_/asp,y*H+ux*s_/asp],[x*W-ux*s_*.8,y*H-uy*s_*.8],[x*W+uy*s_/asp*.6,y*H-ux*s_/asp*.6]]);cv2.fillPoly(m,[(P*8).astype(np.int32)],1.,cv2.LINE_AA,3)
    return C*(1-m[...,None])+np.array([.03,.012,.02],np.float32)*m[...,None]
def star(C,x,y,t):# the gem bursts: one hard star, then a flat yellow screen
    u=HIT-t
    if u>.117:return C
    if u<=.034:return np.zeros_like(C)+np.array([1.,.87,.16],np.float32)
    k=1-(u-.034)/.083;m=np.zeros((H,W),np.float32);h=m.copy();P=[];Q=[]
    for i in range(22):
        a=i/22*2*pi+.12;R=((.20,.62,.30,.46,.85,.26,.52,.34,.95,.24,.40)[i//2] if i%2==0 else .085)*W*(.12+.75*k*k);P.append([x+cos(a)*R,y+sin(a)*R]);Q.append([x+cos(a)*R*.55,y+sin(a)*R*.55])
    for a,mm in((P,m),(Q,h)):cv2.fillPoly(mm,[(np.array(a)*8).astype(np.int32)],1.,cv2.LINE_AA,3)
    return (C*(1-m[...,None])+np.array([1.,.78,.10],np.float32)*m[...,None])*(1-h[...,None])+np.array([1.,.97,.70],np.float32)*h[...,None]
if __name__!='__main__':LIST=[]
os.makedirs(OD,exist_ok=True)
for f in LIST:
    T0=time.time();C=frame(f)
    if C is None:print('no render for',f);continue
    cv2.imwrite(f'{OD}/{f:04d}.png',(C[...,::-1].clip(0,1)*255+.5).astype('uint8'));print(f,round(time.time()-T0,1),flush=True)
