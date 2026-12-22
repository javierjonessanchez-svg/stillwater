from lib import *
from head import ss,bvh
from hair import smooth_path,lock,join
import bpy
from mathutils import Vector
def crease(P,T,ang,*attrs):
    """split normals where faces meet at more than ang degrees; S = smooth normal for the outline"""
    fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);fa=fn;fu=norm(fn);k=np.round(P*2e4).astype(np.int64);_,wid=np.unique(k,axis=0,return_inverse=True);wid=wid.ravel()
    S=np.zeros((wid.max()+1,3))
    for c in range(3):np.add.at(S,wid[T[:,c]],fa)
    S=norm(S);inc={}
    for f in range(len(T)):
        for c in range(3):inc.setdefault(wid[T[f,c]],[]).append(f)
    ca=math.cos(math.radians(ang));key={};oP=[];oN=[];oS=[];src=[];oT=np.zeros_like(T)
    for f in range(len(T)):
        for c in range(3):
            v=T[f,c];w=wid[v];n=np.zeros(3)
            for g in inc[w]:
                if fu[g]@fu[f]>ca:n=n+fa[g]
            n=n/(np.linalg.norm(n)+1e-15);q=(v,)+tuple(np.round(n*40).astype(int))
            if q not in key:key[q]=len(src);src.append(v);oN.append(n);oS.append(S[w])
            oT[f,c]=key[q]
    src=np.array(src);return (P[src],np.array(oN),np.array(oS),oT)+tuple(a[src] for a in attrs)
class Dress:
    def __init__(s,who,b):
        s.who=who;s.g,s.h,s.f,s.P,s.N,s.t,s.zone,s.rest=b;g=s.g;h=s.h
        s.J=lambda n:(g.pos(n)-[0,h['lo'],0])*h['s']
        W=lambda pre:sum((((g.J==i)*g.W).sum(1) for n,i in g.idx.items() if any(k in n for k in pre)),np.zeros(len(s.P)))
        body=s.t[(s.zone!=9)&(s.zone!=2)];ta=body
        def arm(S):return W([S+'ForeArm',S+'Hand'])+((g.J==g.idx[S+'Arm'])*g.W).sum(1)
        aL,aR=arm('Left'),arm('Right');a=np.maximum(aL,aR)[body].min(1)
        s.neckb=bvh(*s.cp(s.t[s.zone==2]));tq=np.vstack([body[a<.80],s.t[s.zone==2]])
        s.torso=bvh(*s.cp(tq));s.arm={'Left':bvh(*s.cp(body[aL[body].min(1)>.25])),'Right':bvh(*s.cp(body[aR[body].min(1)>.25]))}
        lw={S:W([S+'UpLeg',S+'Leg',S+'Foot',S+'Toe'])[body].min(1) for S in('Left','Right')};s.leg={S:bvh(*s.cp(body[lw[S]>.45])) for S in lw}
        s.foot={S:s.cp(body[W([S+'Foot',S+'Toe'])[body].min(1)>.5]) for S in lw}
        hp=W(['Hand'])[body].min(1);s.nohand=bvh(*s.cp(np.vstack([body[hp<.3],s.t[s.zone==2]])))
        s.ny=s.J('Neck')[1];s.parts=[]
    def cp(s,t):
        p,t2=compact(s.P,t)[:2];return p,t2
    def add(s,name,mat,P,T,UV=None,C=None,ang=None,**x):
        n=len(P);CC=np.zeros((n,4));CC[:,0]=1;CC[:,3]=1
        if C is not None:CC[:,1:1+C.shape[1]]=C
        UV=np.zeros((n,2)) if UV is None else UV
        if ang:P,N,S,T,UV,CC=crease(P,T,ang,UV,CC)
        else:N=weldN(P,vnormals(P,T));S=None
        s.parts.append(dict(name=name,mat=mat,P=P,N=N,S=S,T=T,UV=UV,C=CC,x=x))
    def rad(s,B,o,d,mx=.7):
        h=B.ray_cast(Vector(o+d*mx),Vector(-d),mx)
        return np.nan if h[0] is None else mx-h[3]
def fill(R,wrap=True):
    R=R.copy();bad=np.isnan(R)
    if not bad.any():return R
    R[bad]=np.nanmean(R)
    for _ in range(300):
        l=np.roll(R,1,1) if wrap else np.hstack([R[:,:1],R[:,:-1]]);r=np.roll(R,-1,1) if wrap else np.hstack([R[:,1:],R[:,-1:]])
        q=(l+r+np.vstack([R[:1],R[:-1]])+np.vstack([R[1:],R[-1:]]))/4;R[bad]=q[bad]
    return R
def blr(R,a,b,wrap=True):
    def k(s):r=max(1,int(3*s));x=np.exp(-.5*(np.arange(-r,r+1)/max(s,1e-3))**2);return x/x.sum(),r
    if a>0:
        w,r=k(a);X=np.concatenate([R[:,-r:],R,R[:,:r]],1) if wrap else np.pad(R,((0,0),(r,r)),'edge');R=np.apply_along_axis(lambda x:np.convolve(x,w,'valid'),1,X)
    if b>0:w,r=k(b);X=np.pad(R,((r,r),(0,0)),'edge');R=np.apply_along_axis(lambda x:np.convolve(x,w,'valid'),0,X)
    return R
def mx(R,r,wrap=True):return np.max([np.roll(R,i,1) for i in range(-r,r+1)],0)
def grid(nu,nv,closed):
    F=[];m=nu if closed else nu-1
    for j in range(nv-1):
        for i in range(m):a=j*nu+i;b=j*nu+(i+1)%nu;F+=[[a,a+nu,b+nu],[a,b+nu,b]]
    return np.array(F)
def orient(P,F,c):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);return F if (n*(P[F].mean(1)-c)).sum()>0 else F[:,::-1]
tri=lambda x:np.abs(((x/np.pi)%2)-1)*2-1   # crisp folds
# ------------------------------------------------------------------ cloth
def tunic(d,hem=.35,belt=None):
    J=d.J;yb=belt or (J('Spine')[1]+.045);d.yb=yb;hp=J('Hips');nk=J('Neck');nu=96
    ys=np.r_[np.linspace(d.ny+.012,d.ny-.13,14),np.linspace(d.ny-.15,yb+.03,14),[yb+.012,yb-.012],np.linspace(yb-.03,hem,24)]
    th=np.linspace(-np.pi,np.pi,nu,endpoint=False);D=np.stack([np.sin(th),0*th,np.cos(th)],1)
    lc=(J('LeftLeg')+J('RightLeg'))/2
    def cen(y):
        k=ss(hp[1],nk[1],y);c=hp*(1-k)+nk*k;c=c+np.array([0,0,.0]);q=ss(hp[1],.45,y);c=c*(1-q)+lc*q;return np.array([c[0],y,c[2]+.0])
    C=np.array([cen(y) for y in ys]);R=np.array([[d.rad(d.torso,C[j],D[i]) for i in range(nu)] for j in range(len(ys))]);R[R<.03]=np.nan;R=fill(R)
    sk=ys<yb-.02;R2=mx(R,5);R[sk]=blr(R2,3,0)[sk];R=blr(R,1.2,.7)
    ih=np.argmin(abs(ys-(hp[1]-.03)));rh=R[ih].copy()
    for j in range(len(ys)):
        y=ys[j]
        if y<ys[ih]:R[j]=np.maximum(R[j]+.012,rh+(ys[ih]-y)*np.interp(abs(th),[0,1.2,np.pi],[.10,.15,.12])+.008)
    ease=np.interp(ys,[hem,yb-.10,yb-.02,yb+.02,yb+.07,yb+.2,d.ny-.12,d.ny],[.012,.016,.006,.006,.024,.014,.010,.008]);R=R+ease[:,None]
    # folds: gathered at the belt, opening toward the hem
    a=np.interp(ys,[hem,yb-.35,yb-.08,yb,yb+.07,yb+.2,d.ny],[.034,.026,.011,.003,.006,.003,0]);ph=th[None]*11+np.sin(th*2)[None]*1.3+(yb-ys)[:,None]*.8;ph2=th[None]*17+2+np.cos(th*3)[None]
    R=R+a[:,None]*(tri(ph)*.62+tri(ph2)*.38)
    P=np.array([C[j]+D*R[j][:,None] for j in range(len(ys))]).reshape(-1,3)
    # hem dips and lifts
    q=ss(yb-.2,hem,P[:,1]);P[:,1]+=q*.014*np.sin(np.tile(th,len(ys))*3+1)
    F=grid(nu,len(ys),True);F=orient(P,F,np.array([0,1,0]));v=(ys-hem)
    e=np.clip(1-v/.085,0,1);UV=np.stack([np.tile(np.arange(nu)/nu,len(ys))*1.0,np.repeat(ys,nu)],1);cl=ss(yb-.05,hem,ys)*.75
    # thicken hem
    d.add('tunic','linen',P,F,UV*[2,1],np.stack([np.repeat(e,nu),np.repeat(cl,nu)],1),hem=24)
    d.TR=(ys,C,D,R,th)
    for S in('Left','Right'):sleeve(d,S)
def armpath(d,S,a0,a1,n):
    A,B,C=d.J(S+'Arm'),d.J(S+'ForeArm'),d.J(S+'Hand');P=smooth_path([A,A*.5+B*.5,A*.12+B*.88,B*.88+C*.12,B*.5+C*.5,C],60);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];l/=l[-1];t=np.linspace(a0,a1,n);Q=np.stack([np.interp(t,l,P[:,k]) for k in range(3)],1);T=norm(np.gradient(Q,axis=0));T=norm(blr(T.T,2,0,False).T);return t,Q,T
def frames(T,ref):
    U=norm(ref-T*(T@ref)[:,None]);return U,np.cross(T,U)
def sleeve(d,S,a0=-.02,a1=.955,mat='linen'):
    n=30;nu=32;t,Q,T=armpath(d,S,max(a0,0),a1,n);Q[0]+=(-T[0]*.03);U,V=frames(T,np.array([0,0,1.]));th=np.linspace(0,2*np.pi,nu,endpoint=False)
    D=np.cos(th)[None,:,None]*U[:,None]+np.sin(th)[None,:,None]*V[:,None]
    R=np.array([[d.rad(d.arm[S],Q[j],D[j,i],.22) for i in range(nu)] for j in range(n)]);R[(R<.015)|(R>.15)]=np.nan;R=blr(fill(R),1.5,1)
    dn=-D[...,1]                                                 # cloth hangs below the arm
    R=R+np.interp(t,[0,.2,.5,.95],[.012,.013,.012,.016])[:,None]+np.interp(t,[0,.5,.8,1],[0,.006,.018,.040])[:,None]*np.clip(dn,0,1)**1.5
    R=R*(.62+.38*ss(-.03,.16,t))[:,None]
    R=R+(.0035+.004*np.exp(-((t-.5)/.12)**2))[:,None]*tri(t[:,None]*46+np.sin(th)[None]*1.6)*ss(.1,.35,t)[:,None]
    P=(Q[:,None]+D*R[...,None]).reshape(-1,3);F=grid(nu,n,True);F=orient_tube(P,F,Q,nu)
    e=np.clip(1-(a1-t)/.115,0,1);e=np.where(e>.86,.86,e);UV=np.stack([np.tile(np.arange(nu)/nu,n)*.5,np.repeat(t*.55,nu)],1);d.add('sleeve'+S,mat,P,F,UV,np.stack([np.repeat(e,nu),np.repeat(ss(.7,1,t)*.25,nu)],1),hem=24)
def orient_tube(P,F,Q,nu):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);return F if (n*(P[F].mean(1)-Q[np.minimum(F[:,0]//nu,len(Q)-1)])).sum()>0 else F[:,::-1]
def belt(d):
    ys,C,Dv,R,th=d.TR;nu=len(th);yb=d.yb;rows=[(yb+.030,.004),(yb+.026,.011),(yb-.026,.011),(yb-.030,.004)];P=[]
    for y,o in rows:
        r=np.array([np.interp(-y,-ys,R[:,i]) for i in range(nu)]);r=np.maximum(r,blr(mx(r[None],2),2,0)[0]);c=np.array([np.interp(-y,-ys,C[:,k]) for k in range(3)]);P.append(c+Dv*(r+o)[:,None])
    P=np.vstack(P);F=orient(P,grid(nu,4,True),np.array([P[:,0].mean(),yb,P[:,2].mean()]));UV=np.stack([np.tile(np.arange(nu)/nu*36,4),np.repeat([1.,.93,.07,0.],nu)],1);d.add('belt','weave',P,F,UV,None,ang=50,hem=1)
    # knot and two hanging tails, front left
    def at(a,y,o):
        i=int(round((a+np.pi)/(2*np.pi)*nu))%nu;r=np.interp(-y,-ys,R[:,i]);c=np.array([np.interp(-y,-ys,C[:,k]) for k in range(3)]);return c+Dv[i]*(r+o)
    a=.30;up=norm(at(a,yb,.1)-at(a,yb,0))
    L=[lock([at(a,yb+.030,.012),at(a,yb+.012,.028),at(a,yb-.022,.026),at(a,yb-.036,.012)],.022,.010,up,n=6,taper=lambda t:.8+.2*np.sin(t*3.1))]
    for k,(da,l) in enumerate([(-.05,.34),(.09,.27)]):
        q=[at(a+da*j/6*1.2,yb-.015-l*j/6,.022+.006*np.sin(j+k)) for j in range(7)];L.append(lock(q,.017,.004,up,n=10,taper=lambda t:.72+.28*t))
    V,F,U,C_=join(L);d.add('beltends','weave',V,F,np.stack([U[:,1]*13,U[:,0]],1),np.stack([0*U[:,1],U[:,1]*.5],1),hem=1)
def drape(d,support,hem,top=.0,open0=2.0,open1=1.25,wind=0,foldn=9,amp=.045,flare=.16,ease=.02,nu=72,nv=40,neckr=(.095,.085),lift=.03,arc=.0):
    """a cloak: starts on the shoulders round the neck, falls behind the arms. u runs right front -> back -> left front"""
    nk=d.J('Neck');u=np.linspace(-1,1,nu);ysh=d.ny-.035
    def surf_y(x,z):
        h=support.ray_cast(Vector((x,2.2,z)),Vector((0,-1,0)),1.4);return None if h[0] is None else h[0][1]
    P=np.zeros((nv,nu,3));n0=11
    O=lambda o:np.where(u<0,o[0],o[1]) if isinstance(o,tuple) else np.full(nu,o)
    open0=O(open0);open1=O(open1);ph0=u*open0;S=np.array([d.J('LeftArm')[0]-nk[0],-(d.J('RightArm')[0]-nk[0])])
    for i in range(nu):
        a=ph0[i];dr=np.array([np.sin(a),0,-np.cos(a)]);sh=(S[0] if a>0 else S[1])+.030
        rx=sh*abs(np.sin(a))+.115*abs(np.cos(a))
        for j in range(n0):
            k=j/(n0-1);r0=neckr[0]*abs(np.sin(a))+neckr[1]*abs(np.cos(a));r=r0+(rx-r0)*k;q=nk+np.array([0,0,-.012])+dr*r;y=surf_y(q[0],q[2]);y0=ysh+.03-.11*k*k;y=max(y if y is not None else 0,y0-.02);P[j,i]=[q[0],y+ease*(.8+.4*k)+lift*np.exp(-(k/.16)**2),q[2]]
    P[:n0,:,1]=blr(P[:n0,:,1],0,1.2);P[:n0]=blr(P[:n0].transpose(2,0,1).reshape(3*n0,nu),2.6,0,False).reshape(3,n0,nu).transpose(1,2,0)
    for j in range(n0):
        for i in range(nu):
            y=surf_y(P[j,i,0],P[j,i,2])
            if y is not None and y<nk[1]+.05:P[j,i,1]=max(P[j,i,1],y+.013)
    P[:n0,:,1]=blr(P[:n0,:,1],.8,.5,False)
    # fall
    c0=np.array([nk[0],0,nk[2]-.02]);e0=P[n0-1];ytop=e0[:,1]
    for j in range(n0,nv):
        k=(j-n0+1)/(nv-n0);op=open0+(open1-open0)*ss(0,.35,k)
        for i in range(nu):
            y=ytop[i]*(1-k)+(hem+arc*abs(u[i])**2)*k;a=u[i]*op[i];dr=np.array([np.sin(a),0,-np.cos(a)]);r=d.rad(support,np.array([c0[0],y,c0[2]]),dr,.7);P[j,i]=[a,y,r if r==r and r>.05 else np.nan]
    R=fill(P[n0:,:,2].copy(),False);R=blr(np.max([np.pad(R,((0,0),(4,4)),'edge')[:,4+q:4+q+nu] for q in range(-4,5)],0),3,1.5,False)
    top_r=np.linalg.norm((e0-c0)[:,[0,2]],axis=1);kk=np.arange(1,nv-n0+1)/(nv-n0)
    R[0]=np.maximum(R[0],top_r);
    for j in range(1,len(R)):R[j]=np.maximum(R[j]+ease,R[j-1]-.004+flare*(1/(nv-n0)))
    raw=R.copy();R=top_r*(1-ss(0,.12,kk))[:,None]+R*ss(0,.12,kk)[:,None];R=np.maximum(R,raw*ss(-.02,.02,kk)[:,None]);R=blr(R,1.5,.8,False)
    A=P[n0:,:,0];am=amp*(.12+.88*ss(.02,.9,kk))[:,None];f=u[None]*foldn*np.pi*(1-.0*kk[:,None])+np.sin(u*5)[None]*.9;R=R+am*(tri(f)*.6+tri(f*1.63+1.2)*.4)*1.0
    Y=P[n0:,:,1];X=c0[0]+np.sin(A)*R;Zz=c0[2]-np.cos(A)*R
    X=X+wind*kk[:,None]**1.7*(1+.18*np.sin(u*4)[None]);Zz=Zz-abs(wind)*.35*kk[:,None]**1.6;Y=Y+abs(wind)*.18*kk[:,None]**2*(u[None]*np.sign(wind)*.5+.5)
    P[n0:]=np.stack([X,Y,Zz],-1);return P,u,n0,nv,nu
def cloth_part(d,name,mat,P,u,e,cl,uvs=(1.6,1),**x):
    nv,nu=P.shape[:2];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,nu//2],axis=0),axis=1))];Q=P.reshape(-1,3);F=grid(nu,nv,False);n=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]])
    ctr=np.array([d.J('Neck')[0],0,0]);m=Q[F].mean(1)-np.array([ctr[0],0,d.J('Neck')[2]-.0]);m[:,1]=.2
    if (n*m).sum()<0:F=F[:,::-1]
    UV=np.stack([np.tile(u*.5*uvs[0],nv),np.repeat(L*uvs[1],nu)],1)
    d.add(name,mat,Q,F,UV,np.stack([e.ravel(),cl.ravel()],1),**x)
def cloak(d):
    keepp=d.parts;d.parts=[];tunic(d);w=d.parts;d.parts=keepp;PP=[p['P'] for p in w];TT=[];o=0
    for p in w:TT.append(p['T']+o);o+=len(p['P'])
    b=d.t[d.zone==1];hl=b[d.P[b].mean(1)[:,0]>0];p2,t2=d.cp(hl);PP.append(p2);TT.append(t2+o);sup=bvh(np.vstack(PP),np.vstack(TT))
    P,u,n0,nv,nu=drape(d,sup,.17,open0=(1.75,2.0),open1=(1.25,1.62),foldn=8,amp=.036,flare=.15,ease=.026,lift=.006,neckr=(.105,.092))
    v=np.arange(nv)/(nv-1);side=np.minimum(np.abs(np.abs(u)-1)*9,1)[None].repeat(nv,0);e=np.maximum((1-side),np.clip((v-.90)/.10,0,1)[:,None])*.98;cl=ss(.35,1,v)[:,None]*np.ones(nu)
    cloth_part(d,'cloak','cloak',P,u,e*0+np.clip((v-.93)/.07,0,1)[:,None]*.86,cl,hem=26)
    # thrown-back hood: a soft roll of cloth round the neck, deepest at the back
    nk=d.J('Neck');nu2=40;a=np.linspace(-2.25,2.25,nu2);rows=[]
    prof=[(.012,.030),(.030,.052),(.058,.044),(.078,.010),(.082,-.035),(.070,-.075)]
    for k,(o,y) in enumerate(prof):
        b=np.cos(a/2.25*1.57)**.8;r=(.080*abs(np.sin(a))+.078*abs(np.cos(a)))+o*(.10+1.35*b);yy=d.ny-.030+y*(.18+1.0*b)-.052*(1-b)+.004*np.sin(a*9+k);rows.append(np.stack([nk[0]+np.sin(a)*r,yy,nk[2]-.012-np.cos(a)*r],1))
    for r in rows:
        for q in range(len(r)):
            h=sup.ray_cast(Vector((r[q][0],2.2,r[q][2])),Vector((0,-1,0)),1.4)
            if h[0] is not None and h[0][1]<nk[1]+.06:r[q][1]=max(r[q][1],h[0][1]+.024)
    H=np.array(rows);H[:,:,1]=np.maximum(H[:,:,1],blr(H[:,:,1],1.,1.6,False));cloth_part(d,'hood','cloak',H,a/2.25,np.zeros((len(rows),nu2)),np.zeros((len(rows),nu2)),hem=26)
    # clasp cord
    p1=H[3,1]+[0,.010,.012];p2=H[3,-2]+[0,.010,.012];hz=d.J('Neck')[2]+.125;md=np.array([(p1[0]+p2[0])/2,d.ny-.095,hz]);V,F,U,C=join([lock([p1,p1*.5+md*.5+[0,-.012,.022],md,p2*.5+md*.5+[0,-.012,.022],p2],.0055,.0055,np.array([0,.2,1.]),n=14,round_=True,taper=lambda t:np.ones_like(t))]+[lock([p+[0,.012,.004],p+[0,.004,.012],p+[0,-.012,.006]],.014,.009,np.array([0,.2,1.]),n=5,round_=True) for p in(p1,p2)]);d.add('cord','leather',V,F,U*[.1,.3],None)
def cape(d):
    P,u,n0,nv,nu=drape(d,d.nohand,.055,open0=1.50,open1=1.12,wind=.30,foldn=7,amp=.058,flare=.24,ease=.050,nu=84,nv=44,neckr=(.125,.10),lift=.0,arc=.10)
    r=np.random.default_rng(4);v=np.arange(nv)/(nv-1)
    # ragged burnt hem: pull the last rows up in crisp bites
    x=np.linspace(0,1,nu);bite=np.abs(((x*13+.35*np.sin(x*21))%1)-.5)*2;bite=.02+.10*bite**1.4+.03*r.random(nu)
    for j in range(nv):P[j,:,1]+=bite*ss(.72,1,v[j])
    e=np.clip((v[:,None]-.70)/.30,0,1)*np.ones(nu);cl=ss(.25,1,v)[:,None]*np.ones(nu);cloth_part(d,'cape','cape',P,u,e,cl)
def sandals(d):
    for S in('Left','Right'):
        p,t=d.foot[S];A=d.J(S+'Foot');B=d.J(S+'ToeBase');f=norm((B-A)*[1,0,1]);sd=np.array([f[2],0,-f[0]]);lo=p[p[:,1]<.05];x=lo@sd;z=lo@f
        zs=np.linspace(z.min()-.006,z.max()+.010,18);L=[];R=[]
        for q in zs:
            m=np.abs(z-q)<.018;L.append(x[m].min()-.005);R.append(x[m].max()+.005)
        L=np.array(L);R=np.array(R);k=np.sqrt(np.clip(1-np.abs(np.linspace(-1,1,18))**6,0.02,1));mid=(L+R)/2;L=mid+(L-mid)*k;R=mid+(R-mid)*k
        ring=np.vstack([sd*L[:,None]+f*zs[:,None],(sd*R[:,None]+f*zs[:,None])[::-1]]);V=np.vstack([ring+[0,-.014,0],ring*1+[0,-.012,0],ring+[0,.004,0]]);n=len(ring);F=grid(n,3,True).tolist()
        for i in range(17):F+=[[2*n+i,2*n+i+1,2*n+n-1-i],[2*n+i+1,2*n+n-2-i,2*n+n-1-i]]
        F=np.array(F);F=orient(V,F,V.mean(0));d.add('sole'+S,'leather',V,F,V[:,[0,2]]*3,None,ang=40)
        # straps wrap the real foot
        TB=bvh(p,t);lg=d.leg[S];Ls=[]
        def strap(c,ax,w,o,B_,n=40):
            ax=norm(ax);u=norm(np.array([0,1,0])-ax*ax[1]) if abs(ax[1])<.8 else norm(f-ax*(ax@f));vv=np.cross(ax,u);P=[]
            for s_,oo in((-w,o*.3),(-w*.85,o),(w*.85,o),(w,o*.3)):
                for a in np.linspace(0,2*np.pi,n,endpoint=False):
                    dr=u*np.cos(a)+vv*np.sin(a);r=d.rad(B_,c+ax*s_,dr,.15);P.append((r if r==r else np.nan,oo,s_,dr))
            R_=fill(np.array([q[0] for q in P]).reshape(4,n));R_=blr(R_,.8,0).ravel();V=np.array([c+ax*q[2]+q[3]*(r+q[1]) for q,r in zip(P,R_)]);V[:,1]=np.maximum(V[:,1],-.010);F=grid(n,4,True);F=orient(V,F,c);d.add('strap'+S,'leather',V,F,np.stack([np.tile(np.arange(n)/n,4),np.repeat([0,.02,.06,.08],n)],1),None,ang=60)
        strap(B+f*-.012+[0,.012,0],f*1+[0,0,0],.011,.006,TB);strap(A*.45+B*.55+[0,.018,0],f+[0,.35,0],.009,.006,TB);strap(A+[0,.030,0],np.array([0,1,0])-f*.15,.010,.006,lg)
def staff(d,top=1.80):
    c,ax=grip(d);c=c.copy();n=26;ys=np.linspace(-.012,top-.16,18);r=np.random.default_rng(2);P=[[c[0]+.006*np.sin(y*7),y,c[2]+.005*np.cos(y*5)] for y in ys];x,z=c[0],c[2];o=norm(np.array([1,0,.35]))
    for a in np.linspace(.2,3.95,12):P.append([x+o[0]*.060*(1-math.cos(a)),top-.155+.135*math.sin(a)*(1 if a<1.6 else 1),z+o[2]*.060*(1-math.cos(a))])
    V,F,U,C=lock(P,.0165,.0165,np.array([.2,0,1.]),n=64,round_=True,taper=lambda t:np.where(t<.8,1,1-.35*(t-.8)/.2)*(1+.10*np.sin(t*41)+.05*np.sin(t*97)));d.add('staff','wood',V,F,U*[.12,1.8],None)
    L=[lock([[x-.02,y,z+.0],[x,y+.004,z+.022],[x+.022,y,z],[x,y-.004,z-.022],[x-.022,y+.002,z]],.007,.005,np.array([0,1.,0]),n=12,round_=True,taper=lambda t:np.ones_like(t)) for y in np.linspace(c[1]+.10,c[1]+.17,6)];V,F,U,C=join(L);d.add('wrap','leather',V,F,U*[.1,.3],None)
def grip(d):
    J=d.J;S='RightHand';p=np.mean([J(S+f+'2')*.5+J(S+f+'3')*.5 for f in('Index','Middle','Ring','Pinky')],0);k=np.mean([J(S+f+'1') for f in('Index','Middle','Ring','Pinky')],0);ax=norm(J(S+'Index2')-J(S+'Pinky2'));return p*.55+k*.45,ax
# ------------------------------------------------------------------ plate
def plate(d,name,B,c0,c1,ref,s0,s1,a0,a1,off,glow,nu=24,nv=9,trim=.011,t=.007,sm=(1.2,.8),maxr=.3,mat='basalt',ang=24,minr=.0,edge=1.):
    """armour plate fitted to body B round the axis c0->c1. s0/s1/off/glow: functions of the angle x in [-1,1] (and s). a0/a1: angle limits (rad, 0 = ref)."""
    Lx=np.linalg.norm(c1-c0);ax=(c1-c0)/Lx;U=norm(ref-ax*(ref@ax));V=np.cross(ax,U)
    lin=lambda n,tr:np.r_[0,np.linspace(tr,1-tr,n-2),1]
    xs=lin(nu,.03)*2-1;vs=lin(nv,.05);P=np.zeros((nv,nu,3));Rr=np.zeros((nv,nu));SS=np.zeros((nv,nu));AA=np.zeros((nv,nu));DD=np.zeros((nv,nu,3))
    for i,x in enumerate(xs):
        lo,hi=s0(x),s1(x);wd=(hi-lo)*Lx;tv=min(.3,trim/max(wd,.02));vv=lin(nv,tv)
        for j in range(nv):
            s=lo+(hi-lo)*vv[j];am=(a0(s) if callable(a0) else a0),(a1(s) if callable(a1) else a1);a=(am[0]+am[1])/2+(am[1]-am[0])/2*x;D_=U*math.cos(a)+V*math.sin(a);r=d.rad(B,c0+ax*Lx*s,D_,maxr);Rr[j,i]=r if r==r and r>.01 else np.nan;SS[j,i]=s;AA[j,i]=a;DD[j,i]=D_
    Rr=blr(fill(Rr,False),sm[0],sm[1],False);Rr=np.maximum(Rr,minr);O=np.array([[off(xs[i],SS[j,i]) for i in range(nu)] for j in range(nv)]);R=Rr+O;P=c0+ax*(SS*Lx)[...,None]+DD*R[...,None];Pi=c0+ax*(SS*Lx)[...,None]+DD*(R-t)[...,None]
    E=np.zeros((nv,nu));E[0]=E[-1]=1;E[:,0]=E[:,-1]=1;G=np.array([[glow(xs[i],SS[j,i]) for i in range(nu)] for j in range(nv)])
    Q=P.reshape(-1,3);F=grid(nu,nv,False);cc=(c0+ax*(SS*Lx)[...,None]).reshape(-1,3);n=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]);flip=(n*DD.reshape(-1,3)[F[:,0]]).sum()<0
    if flip:F=F[:,::-1]
    b=[j*nu for j in range(nv)]+[(nv-1)*nu+i for i in range(1,nu)]+[j*nu+nu-1 for j in range(nv-2,-1,-1)]+[i for i in range(nu-2,0,-1)];m=len(b);o=len(Q);Q2=np.vstack([Q,Q[b],Pi.reshape(-1,3)[b]]);F2=[]
    for i in range(m):a,c=o+i,o+(i+1)%m;F2+=[[a,a+m,c+m],[a,c+m,c]]
    F2=np.array(F2);nn=np.cross(Q2[F2[:,1]]-Q2[F2[:,0]],Q2[F2[:,2]]-Q2[F2[:,0]]);inw=Q2[F2].mean(1)-Q.mean(0)
    F2=F2 if (nn*inw).sum()>0 else F2[:,::-1]
    arc=(AA*np.nanmean(R));UV=np.stack([arc,SS*Lx],-1).reshape(-1,2)+np.array([hash(name)%97/97.,(hash(name)//97)%89/89.]) if False else np.stack([arc,SS*Lx],-1).reshape(-1,2)+np.array([sum(map(ord,name))%13/13.,sum(map(ord,name))%7/7.])
    C=np.stack([E*edge,G],-1).reshape(-1,2);d.add(name,mat,Q2,np.vstack([F,F2]),np.vstack([UV,UV[b],UV[b]]),np.vstack([C,C[b]*[1,0],C[b]*[1,0]]),ang=ang)
def armour(d):
    J=d.J;nk=J('Neck');hp=J('Hips');sp=J('Spine2');Zf=np.array([0,0,1.]);T=d.torso
    ax0=np.array([hp[0]*.6+nk[0]*.4,hp[1]+.08,hp[2]*.5+nk[2]*.5]);ax1=np.array([nk[0],nk[1]+.02,nk[2]-.005]);L=ax1[1]-ax0[1];fw=norm(np.array([-.05,0,1]))
    keel=lambda x,w=.35:np.clip(1-abs(x)/w,0,1)
    # breastplate: keel, chest shelf, scooped neck, pointed lower edge
    pec=lambda x,s:.012*np.exp(-((s-.70)/.10)**2)*np.exp(-((abs(x)-.36)/.24)**2)
    plate(d,'breast',T,ax0,ax1,fw,lambda x:.40-.10*keel(x,.55)**1.0+.02*abs(x),lambda x:.80+.10*min(1,abs(x)*1.5)-.0*x,-1.30,1.30,lambda x,s:.020+.020*keel(x,.28)*ss(.95,.55,s)+pec(x,s)-.006*np.exp(-((s-.54)/.035)**2)*ss(.05,.3,abs(x)),lambda x,s:.30+.62*keel(x,.65)*np.exp(-((s-.60)/.2)**2),nu=34,nv=15,sm=(1.6,1.2),ang=20)
    plate(d,'back',T,ax0,ax1,-fw,lambda x:.34-.06*keel(x,.5),lambda x:.90,-1.55,1.55,lambda x,s:.018+.012*keel(x,.25),lambda x,s:.35,nu=20,nv=10,sm=(1.6,1.2))
    # molten heart: a faceted gem set where the keel meets the chest shelf
    # overlapping waist lames, each kicking out at its lower edge
    for k in range(3):
        b=.30-.105*k;plate(d,f'lame{k}',T,ax0,ax1,fw,lambda x,b=b:b-.075-.055*keel(x,.5),lambda x,b=b:b+.07-.05*keel(x,.5),-1.72,1.72,lambda x,s,b=b:.012+.004*k+.016*ss(b+.05,b-.09,s)+.010*keel(x,.22),lambda x,s:.28+.42*keel(x,.8),nu=30,nv=5,sm=(2.5,1),trim=.009)
    # gorget
    plate(d,'gorget',T,nk+[0,-.045,-.004],nk+[0,.060,.008],fw,lambda x:-.05,lambda x:.95-.42*np.exp(-(x/.34)**2),-3.1,3.1,lambda x,s:.018+.022*ss(.35,1,s)+.030*ss(.45,-.05,s),lambda x,s:.0,nu=36,nv=6,sm=(2.5,1),trim=.008,maxr=.14)
    # shoulders: three stacked lames and a raised blade-like crest
    for S,sg in(('Left',1),('Right',-1)):
        A,B_=J(S+'Arm'),J(S+'ForeArm');H=J(S+'Hand');am=d.arm[S];dirn=norm(B_-A);out=norm(np.array([sg*1.0,.35,.10]));big=1.0 if S=='Left' else .9
        c0=A-dirn*.075;c1=A+dirn*.20
        for k,(lo,hi,o,wd) in enumerate([(.52,.98,.018,1.50),(.30,.74,.027,1.62),(-.08,.52,.038,1.72)]):
            plate(d,f'pauld{S}{k}',am,c0,c1,out,lambda x,lo=lo:lo+(.10*abs(x)**2 if lo>0 else .12*abs(x)**2),lambda x,hi=hi:hi-.16*abs(x)**1.5+.07*keel(x,.3),-wd,wd,lambda x,s,o=o,k=k,hi=hi:(o+.010+(.012 if k==2 else 0)+.022*ss(hi-.22,hi,s)+(.036 if k==2 else .012)*keel(x,.24)*ss(-.1,.3,s))*big,lambda x,s,k=k:.35+.5*keel(x,.7)*(1 if k==2 else .6),nu=24,nv=8,sm=(2,1.2),minr=.052,trim=.010)
        # crest
        U=norm(out-dirn*(out@dirn));base=[c0+dirn*(.275*s)+U*(.052+.070) for s in(.02,.18,.34,.50)];tip=[U*q for q in(.014,.062,.056,.006)]
        crest(d,'crest'+S,base,tip,np.cross(dirn,U)*.007)
        el=norm(H-B_);ref=norm(np.array([sg*.8,.25,-.2])-dirn*(np.array([sg*.8,.25,-.2])@dirn))
        plate(d,'upper'+S,am,A+dirn*.10,B_,ref,lambda x:.18,lambda x:.86,-2.5,2.5,lambda x,s:.010,lambda x,s:.25,nu=22,nv=5,sm=(2,1),maxr=.16)
        back=norm(-(norm(A-B_)+norm(H-B_)));m0=B_-dirn*.055;m1=B_+el*.055
        plate(d,'elbow'+S,am,m0,m1,norm(back+np.array([sg*.5,0,0])),lambda x:.08+.10*abs(x),lambda x:.92-.10*abs(x),-1.5,1.5,lambda x,s:.014+.034*keel(x,.45)*np.exp(-((s-.5)/.22)**2),lambda x,s:.5*keel(x,.8),nu=18,nv=9,sm=(2,1.5),minr=.045,maxr=.16)
        r2=norm(np.array([sg*.6,.75,-.1])-el*(np.array([sg*.6,.75,-.1])@el))
        k1=J(S+'HandMiddle1');ih=norm(J(S+'HandIndex1')-J(S+'HandPinky1'));bk=np.cross(k1-H,ih);bk=bk if (d.J(S+'HandMiddle3')-k1)@bk<0 else -bk
        plate(d,'gaunt'+S,am,H-norm(k1-H)*.012,k1+norm(k1-H)*.006,norm(bk),lambda x:.0,lambda x:1.-.12*abs(x)+.10*keel(x,.5),-1.25,1.25,lambda x,s:.009+.007*keel(x,.4)+.005*ss(.8,1,s),lambda x,s:.35,nu=12,nv=6,sm=(1.2,1),trim=.006,maxr=.12,t=.004)
        plate(d,'vamb'+S,am,B_+el*.03,H,r2,lambda x:.06+.20*ss(.45,1,abs(x))-.10*keel(x,.3),lambda x:.97,-3.0,3.0,lambda x,s:.011+.018*ss(.45,.0,s)+.010*keel(x,.18)+.006*ss(.85,1,s),lambda x,s:.35+.5*keel(x,.45),nu=28,nv=9,sm=(2,1),maxr=.16)
    # hips
    c0=np.array([hp[0],hp[1]+.10,hp[2]]);c1=np.array([hp[0]-.005,hp[1]-.26,hp[2]+.02])
    plate(d,'hipband',T,c0,c1,fw,lambda x:.02,lambda x:.19+.05*keel(x,.25),-3.12,3.12,lambda x,s:.030,lambda x,s:.0,nu=40,nv=4,sm=(3,1),trim=.008,mat='boot',edge=0)
    for nm,a,w,l,o in(('tasF',0,.30,.62,.045),('tasL',.86,.42,.86,.050),('tasR',-.86,.42,.86,.050),('tasLB',1.86,.44,.80,.050),('tasRB',-1.86,.44,.80,.050)):
        plate(d,nm,T,c0,c1,norm(np.array([math.sin(a),0,math.cos(a)])),lambda x:.17,lambda x,l=l:l+.16*keel(x,1.)-.03*abs(x),-w,w,lambda x,s,o=o,l=l:o+.030*ss(.2,l+.1,s)+.012*keel(x,.45),lambda x,s:.35+.55*keel(x,.8)*ss(.1,.6,s),nu=12,nv=8,sm=(1.5,2),trim=.010)
    for S,sg in(('Left',1),('Right',-1)):
        A,K,Ft=J(S+'UpLeg'),J(S+'Leg'),J(S+'Foot');lg=d.leg[S];fd=norm(J(S+'ToeBase')-Ft);r=norm(fd*[1,0,1]+np.array([sg*.25,0,0]))
        plate(d,'cuisse'+S,lg,A,K,r,lambda x:.24+.08*abs(x),lambda x:.90,-1.9,1.9,lambda x,s:.012+.012*keel(x,.22)+.010*ss(.45,.2,s),lambda x,s:.35+.45*keel(x,.6),nu=24,nv=10,sm=(1.8,1.2))
        dk=norm(Ft-K);plate(d,'knee'+S,lg,K-norm(K-A)*.085,K+dk*.10,r,lambda x:.05+.22*abs(x)**1.5,lambda x:1.02-.30*abs(x)**1.2,-1.35,1.35,lambda x,s:.022+.036*keel(x,.5)*np.exp(-((s-.45)/.26)**2),lambda x,s:.8*keel(x,.7)*np.exp(-((s-.5)/.3)**2),nu=20,nv=10,sm=(1.8,1.6),trim=.009)
        plate(d,'greave'+S,lg,K,Ft,r,lambda x:.13+.10*keel(x,.4)*0+.07*abs(x),lambda x:.97-.06*keel(x,.5),-2.95,2.95,lambda x,s:.012+.020*keel(x,.16)*ss(1.05,.5,s)+.010*ss(.3,.1,s),lambda x,s:.30+.60*keel(x,.4)*ss(1,.4,s),nu=32,nv=11,sm=(1.6,1.2))
        # boots: overlapping foot lames over a leather boot
        p,t=d.foot[S];fh=norm((J(S+'ToeBase')-Ft)*[1,0,1]);sd=np.array([fh[2],0,-fh[0]]);z=p@fh;x=p@sd;zs=np.linspace(z.min()-.010,z.max()+.022,16);W=[];zc=np.clip(zs,z.min()+.012,z.max()-.012)
        for zq in zs:
            m=np.abs(z-np.clip(zq,z.min()+.012,z.max()-.012))<.020;W.append((x[m].min()-.008,x[m].max()+.008,min(p[m,1].max(),.115)+.010))
        W=blr(np.array(W),0,1.0);xk=np.linspace(-1,1,16);ke=np.sqrt(np.clip(1-np.abs(xk)**np.where(xk>0,3.6,8),.0,1));zs=np.sign(xk)*(1-(1-np.abs(xk))**1.35)*(zs[-1]-zs[0])/2+(zs[0]+zs[-1])/2;th_=np.linspace(0,2*np.pi,20,endpoint=False);q=[];cq=[]
        for i,zq in enumerate(zs):
            l_,r_,tp=W[i];mm=(l_+r_)/2;hw_=(r_-l_)/2*max(ke[i],.02);tp=tp*max(ke[i],.08)
            cq.append(sd*mm+fh*zq+[0,tp/2,0])
            for a in th_:ca,sa=math.cos(a),math.sin(a);q.append(sd*(mm+hw_*np.sign(ca)*abs(ca)**.7)+fh*zq+[0,max(-.008,tp/2+(tp/2+.008)*np.sign(sa)*abs(sa)**.75),0])
        q=np.array(q);t=orient_tube(q,grid(20,16,True),np.array(cq),20);d.add('boot'+S,'boot',q,t,q[:,[0,2]]*2,None)
        FB=bvh(q,t);B2=J(S+'ToeBase');fh=norm((B2-Ft)*[1,0,1]);h0=Ft*[1,0,1]+[0,.020,0]+fh*-.01;h1=B2*[1,0,1]+[0,.020,0]+fh*.095;up=np.array([0,1.,0])
        for k,(lo,hi) in enumerate([(.62,1.03),(.40,.72),(.16,.50),(-.02,.26)]):
            plate(d,f'sab{S}{k}',FB,h0,h1,up,lambda x,lo=lo:lo,lambda x,hi=hi:hi-(.10 if hi<1 else .22)*abs(x)**2+.05*keel(x,.4),-1.62,1.62,lambda x,s,k=k,hi=hi:.006+.004*k+.006*ss(hi-.12,hi,s)+.006*keel(x,.35),lambda x,s:.30,nu=14,nv=5,sm=(1.4,.8),trim=.006,maxr=.16,t=.004)
def crest(d,name,base,tip,w):
    n=len(base);k=17;t=np.linspace(0,1,k);B=smooth_path(base,k);T=np.stack([np.interp(t,np.linspace(0,1,n),np.array(tip)[:,i]) for i in range(3)],1);V=[];C=[]
    for i in range(k):V+= [B[i]+w,B[i]+T[i]*.8+w*.45,B[i]+T[i],B[i]+T[i]*.8-w*.45,B[i]-w];C+=[[0,.5],[.2,.2],[1,0],[.2,.2],[0,.5]]
    V=np.array(V);F=grid(5,k,False);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=V[F].mean(1)-B[np.minimum(F[:,0]//5,k-1)]
    F=F if (nn*o).sum()>0 else F[:,::-1];d.add(name,'basalt',V,F,V[:,[1,2]],np.array(C),ang=22)
def sword(d,ln=.61):
    c,ax=grip(d);tgt=norm(np.array([-.30,1,.10]));u=norm(ax*.10+tgt*.90);fl=norm(np.cross(u,np.array([0,0,1.]))) ;fl=norm(fl-u*(fl@u));th=np.cross(u,fl);b0=c+u*.095
    n=26;t=np.linspace(0,1,n);w=.030*(1+.30*np.exp(-((t-.05)/.06)**2)-.18*np.sin(t*3.3)+.16*np.exp(-((t-.80)/.13)**2))*np.sqrt(np.clip((1-t)/.17,0,1)**1.2*(t>.83)+(t<=.83));V=[];C=[];UV=[]
    for i in range(n):
        o=b0+u*ln*t[i]
        for x,z,g in((-1,0,1),(-.45,.0055,.35),(0,.0085,0),(.45,.0055,.35),(1,0,1),(.45,-.0055,.35),(0,-.0085,0),(-.45,-.0055,.35)):V.append(o+fl*x*w[i]+th*z*(1-.6*t[i]));C.append([g,.0]);UV.append([x*w[i],ln*t[i]])
    V=np.array(V);F=grid(8,n,True);F=orient_tube(V,F,b0+u*ln*t[:,None],8);d.add('blade','emit',V,F,np.array(UV),np.array(C),ang=30)
    # hilt: swept guard, wrapped grip, faceted pommel
    L=[lock([b0+fl*s*.004-u*.004,b0+fl*s*.045+u*.000,b0+fl*s*.088+u*.018,b0+fl*s*.108+u*.052],.013,.011,th,n=9,round_=True,taper=lambda t:1.05-.85*t**1.5) for s in(-1,1)]
    L.append(lock([b0-u*.016,b0+u*.012,b0+u*.034],.030,.017,th,n=6,round_=True,taper=lambda t:1-.75*t**2));pm=c-u*.092
    L.append(lock([pm-u*.022,pm-u*.004,pm+u*.022],.019,.019,th,n=6,round_=True,taper=lambda t:np.sin(np.clip(t*.86+.12,0,1)*np.pi)**.6));V,F,U,C=join(L);V,N,S_,F,U,C=crease(V,F,35,U,C);CC=np.zeros((len(V),4));CC[:,0]=1;CC[:,3]=1;d.parts.append(dict(name='guard',mat='gold',P=V,N=N,S=S_,T=F,UV=U,C=CC,x={}))
    V,F,U,C=lock([c-u*.085,c-u*.03,c+u*.03,c+u*.085],.0145,.0125,th,n=14,round_=True,taper=lambda t:1+.07*np.sin(t*44));d.add('grip','leather',V,F,U*[.1,.4],None)
    d.parts[-3 if False else -1]['x']['fire']=dict(A=[round(float(x),4) for x in b0],B=[round(float(x),4) for x in b0+u*ln],L=round(ln,3))
def bake_ao(parts,extra,rays=40,dist=.22):
    P=[];T=[];o=0
    for p in parts+extra:
        P.append(p['P']);T.append(p['T']+o);o+=len(p['P'])
    B=bvh(np.vstack(P),np.vstack(T));i=np.arange(rays)+.5;ph=np.arccos(1-i/rays);t=np.pi*(1+5**.5)*i;H=np.stack([np.cos(t)*np.sin(ph),np.sin(t)*np.sin(ph),np.cos(ph)],1)
    for p in parts:
        S=p.get('S') if p.get('S') is not None else p['N'];k,ix,inv=np.unique(np.round(p['P']*3e3).astype(np.int64),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();a=np.zeros(len(ix))
        for q,v in enumerate(ix):
            n=norm(S[v]*.6+p['N'][v]*.4);u=norm(np.cross(n,[.31,.77,.55]));w=np.cross(n,u);o_=Vector(p['P'][v]+n*.0025);s=0;m=0
            for h in H:
                D=u*h[0]+w*h[1]+n*h[2];r=B.ray_cast(o_,Vector(D),dist);s+=h[2]*(1 if r[0] is None else min(1,r[3]/dist)**.7);m+=h[2]
            a[q]=s/m
        if p.get('C') is None:p['C']=np.tile([1.,0,0,1],(len(p['P']),1))
        p['C'][:,0]=a[inv]
