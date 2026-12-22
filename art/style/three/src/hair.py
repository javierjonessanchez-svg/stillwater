from lib import *
from head import ss
class Scalp:
    def __init__(s,h):
        s.h=h;s.az=np.append(h['az'],np.pi);s.R=np.hstack([h['R'],h['R'][:,:1]]);s.pol=h['pol'];s.c=h['c'];s.ye=h['ye']
    def r(s,a,p):
        a=(np.asarray(a)+np.pi)%(2*np.pi)-np.pi;p=np.clip(p,0,s.pol[-1]);i=np.interp(a,s.az,np.arange(len(s.az)));j=p/s.pol[1]
        i0=np.clip(np.floor(i).astype(int),0,len(s.az)-2);j0=np.clip(np.floor(j).astype(int),0,len(s.pol)-2);u=i-i0;v=j-j0
        return (s.R[j0,i0]*(1-u)+s.R[j0,i0+1]*u)*(1-v)+(s.R[j0+1,i0]*(1-u)+s.R[j0+1,i0+1]*u)*v
    def at(s,a,p,off=0):
        a=np.asarray(a,float);p=np.asarray(p,float);d=np.stack([np.sin(p)*np.sin(a),np.cos(p),np.sin(p)*np.cos(a)],-1);return s.c+d*(s.r(a,p)+off)[...,None]
    def polar_y(s,a,y):
        q=np.linspace(.05,2.5,200);yy=s.at(np.full(200,a),q)[:,1]-s.ye;return q[np.argmax(yy<y)]
def smooth_path(P,n):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,d[-1],n)
    # Catmull-Rom through points
    k=np.clip(np.searchsorted(d,t,'right')-1,0,len(P)-2);u=((t-d[k])/(d[k+1]-d[k]))[:,None];Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);a,b,c,e=Q[k],Q[k+1],Q[k+2],Q[k+3]
    return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-e)*u**2+(-a+3*b-3*c+e)*u**3)
def lock(path,w,th,up,n=10,seed=0,taper=None,round_=False):
    """solid tapered clump: ridge on top, flat underneath"""
    P=smooth_path(path,n);t=np.linspace(0,1,n);T=norm(np.gradient(P,axis=0));U=up(P) if callable(up) else np.tile(up,(n,1));B=norm(np.cross(T,U));U=norm(np.cross(B,T))
    f=taper(t) if taper else np.minimum(1,(t*5+.35))*np.sqrt(np.clip(1-t**2.4,0,1))
    sec=[(-1,0,0),(-.62,.62,.2),(0,1,.5),(.62,.62,.8),(1,0,1)] if not round_ else [(-1,0,0),(-.7,.75,.2),(0,1,.5),(.7,.75,.8),(1,0,1),(0,-.8,.5)]
    m=len(sec);V=[];UV=[]
    for i in range(n):
        for a,b,u in sec:V.append(P[i]+B[i]*a*w*f[i]+U[i]*b*th*f[i]);UV.append((u,t[i]))
    F=[]
    for i in range(n-1):
        for j in range(m):a=i*m+j;b=i*m+(j+1)%m;F+=[[a,b,b+m],[a,b+m,a+m]]
    F+=[[0,k+1,k] for k in range(1,m-1)]+[[(n-1)*m,(n-1)*m+k,(n-1)*m+k+1] for k in range(1,m-1)]
    V=np.array(V);F=np.array(F)
    if (np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*(V[F].mean(1)-P[np.clip(F[:,0]//m,0,n-1)])).sum()<0:F=F[:,::-1]
    C=np.zeros((len(V),2));C[:,0]=1;C[:,1]=(seed*.37)%1
    return V,F,np.array(UV),C
def join(L):
    o=0;V=[];F=[];U=[];C=[]
    for v,f,u,c in L:V.append(v);F.append(f+o);U.append(u);C.append(c);o+=len(v)
    return np.vstack(V),np.vstack(F),np.vstack(U),np.vstack(C)
def cap(s,line,off,nu=72,nv=16):
    A=np.linspace(-np.pi,np.pi,nu,endpoint=False);V=[];U=[]
    for j in range(nv):
        for a in A:
            pe=s.polar_y(a,line(a));q=pe*j/(nv-1);k=j/(nv-1);V.append(s.at(a,q,off(a,k)));U.append((.5,.02+.0*k))
    F=[]
    for j in range(nv-1):
        for i in range(nu):a=j*nu+i;b=j*nu+(i+1)%nu;F+=[[a,a+nu,b+nu],[a,b+nu,b]] if j else [[a,a+nu,b+nu]]
    V=np.array(V);F=np.array(F);N=vnormals(V,F)
    if ((V-s.c)*N).sum()<0:F=F[:,::-1]
    return V,F,np.array(U),np.tile([1,.5],(len(V),1))
def hair_man(h):
    s=Scalp(h);r=np.random.default_rng(11)
    kn=np.array([[0,.060],[.35,.061],[.62,.054],[.80,.040],[.98,.030],[1.12,.012],[1.22,-.030],[1.42,-.030],[1.50,.004],[1.85,.010],[2.0,-.030],[2.5,-.062],[3.15,-.068]])
    line=lambda a:np.interp(abs((a+np.pi)%(2*np.pi)-np.pi),kn[:,0],kn[:,1])
    vol=lambda a,p:np.interp(p,[0,.7,1.1,1.5,2.0],[.66,.64,.40,.16,.08])*(1+.12*np.cos(a))
    L=[cap(s,line,lambda a,k:.0045+.008*vol(a,k*1.6)*(1-k**3))]
    # golden-angle scatter over the scalp
    n=300;up=lambda P:norm(P-s.c)
    for i in range(n):
        z=1-(i+.5)/n*1.62;p=np.arccos(z);a=(i*2.39996)%(2*np.pi)-np.pi;pe=s.polar_y(a,line(a))
        if p>pe-.035:continue
        v=vol(a,p);sz=.0078+.0085*v;ln=.011+.030*v
        c0=s.at(a,p,.002);nn=norm(c0-s.c);down=norm(np.array([.55*np.sin(a*1.0+i),-.75,.35])-nn*(np.array([.55*np.sin(a+i),-.75,.35])@nn));side=np.cross(nn,down)*(1 if r.random()<.5 else -1)
        th=r.uniform(-.7,.7);d=down*np.cos(th)+side*np.sin(th);e=np.cross(nn,d)*(1 if (i%2) else -1);R=ln*.42
        q=[c0,c0+nn*ln*.55+d*R*.35,c0+nn*ln*.85+d*R*1.2+e*R*.35,c0+nn*ln*.70+d*R*1.75+e*R*1.25,c0+nn*ln*.40+d*R*1.25+e*R*1.95]
        L.append(lock(q,sz*.80,sz*.55,up,n=6,seed=i,taper=lambda t:np.minimum(1,.55+t*2)*np.sqrt(np.clip(1-t**2.2,0.0,1))))
    # deliberate front curls falling on the forehead
    for i,(a,l,k) in enumerate([(-.62,.016,1),(-.42,.024,1),(-.20,.028,-1),(.02,.020,1),(.22,.027,-1),(.44,.024,-1),(.64,.015,-1)]):
        pe=s.polar_y(a,line(a));c0=s.at(a,pe-.18,.008);c1=s.at(a+.01*k,pe-.08,.021);c2=s.at(a+.08*k,pe+l*4.2,.018);c3=s.at(a+.18*k,pe+l*5.6,.010);c4=s.at(a+.23*k,pe+l*3.4,.009)
        L.append(lock([c0,c1,c2,c3,c4],.0125,.0085,up,n=10,seed=i*3+1))
    return join(L)
def hair_woman(h,nape,shoulder):
    s=Scalp(h);up=lambda P:norm((P-s.c)*np.stack([np.ones(len(P)),ss(-.03,.05,(P-s.c)[:,1]),np.ones(len(P))],1));L=[];r=np.random.default_rng(3)
    kn=np.array([[0,.061],[.4,.058],[.75,.046],[1.0,.026],[1.2,.004],[1.45,.0],[1.8,-.02],[2.2,-.05],[3.15,-.075]])
    line=lambda a:np.interp(abs((a+np.pi)%(2*np.pi)-np.pi),kn[:,0],kn[:,1]);L.append(cap(s,line,lambda a,k:.0265*(1-k**5)+.003,nv=16))
    pa=.16;pl=lambda a:s.polar_y(a,line(a))
    tw=2*np.pi
    for sd in(-1,1):
        ae=2.80 if sd>0 else 2.80-tw
        for i,(k,w,o) in enumerate([(.985,.017,.014),(.86,.021,.021),(.70,.023,.025),(.53,.024,.027),(.36,.024,.027),(.18,.024,.025)]):
            t=np.linspace(0,1,9);a0=pa-sd*.02;a=a0+(ae-a0)*t**1.05;p=np.array([pl(x) for x in a])*k;e=ss(.45,1,t);p=p*(1-e)+(1.90+.035*(5-i))*e;p=np.minimum(p,2.2);oo=o*(1-.38*np.exp(-((np.abs(a)-1.35)/.55)**2))+.014*ss(.7,1,t)
            L.append(lock(s.at(a,p,oo),w,.0085,up,n=17,seed=i+7*(sd>0),taper=lambda t:np.minimum(1,.62+t*3.4)*(1-.35*t**3)))
    def Y(a,y,o):
        if y>=-.055:return s.at(a,s.polar_y(a,y),o)
        q=s.at(a,s.polar_y(a,-.055),o);k=1-(-.055-y)*2.2;return np.array([q[0]*k,s.ye+y,s.c[2]+(q[2]-s.c[2])*k])
    for i,(sd,w,sh,dy) in enumerate([(-1,.0130,0,0),(1,.0130,0,-.006),(-1,.0085,.13,.022),(1,.0085,.12,.016),(-1,.0045,-.10,.030),(1,.0045,-.09,.034)]):
        q=[s.at(pa+sd*.02,pl(pa)*.88,.016),s.at(pa+sd*(.28+sh*.4),pl(.35)*(.95-sh*.3),.026),Y(sd*(.72+sh),.040+sh*.05,.021),Y(sd*(.98+sh),.006,.014),Y(sd*(1.10+sh*.9),-.036,.012),Y(sd*(1.08+sh*.8),-.074+dy,.014),Y(sd*(.96+sh*.8),-.104+dy,.020),Y(sd*(.99+sh*.8),-.128+dy,.026)]
        L.append(lock(q,w,.0055,up,n=20,seed=30+i,taper=lambda t:np.minimum(1,.5+t*3)*np.sqrt(np.clip(1-t**2.6,0,1))))
    H=join(L);return H
def braid(P,w0=.030,n=13):
    """three-strand look: overlapping teardrops left and right along a path; P posed-space points, returns mesh"""
    q=smooth_path(P,n*2+3);T=norm(np.gradient(q,axis=0));L=[]
    for i in range(n*2):
        k=i/(n*2);w=w0*(1-.45*k)*(1 if k>.04 else .9);t=T[i+1];out=norm(np.array([.15,.12,1.])-t*(np.array([.15,.12,1.])@t));sd=np.cross(t,out)*(1 if i%2 else -1);c=q[i+1];ln=np.linalg.norm(q[1]-q[0])
        L.append(lock([c+sd*w*.85-t*ln*1.1+out*w*.05,c+sd*w*.62-t*ln*.1+out*w*.42,c+sd*w*.05+t*ln*1.0+out*w*.46,c-sd*w*.42+t*ln*1.9+out*w*.12],w*.60,w*.52,np.array(out),n=7,seed=i,round_=True,taper=lambda t:np.sqrt(np.clip(1-(2*t-.9)**2*.8,0.02,1))))
        L.append(lock([c-t*ln*1.0-out*w*.35,c-out*w*.45,c+t*ln*1.3-out*w*.35],w*.75,w*.4,-np.array(out),n=4,seed=i,round_=True))
    e=q[-1];t=T[-1]
    for i,(x,z) in enumerate([(-.5,.2),(0,.45),(.5,.2),(.15,-.3)]):L.append(lock([q[-4],q[-2]+np.array([x*.02,-.005,z*.02]),e+t*.03+np.array([x*.030,0,z*.02]),e+t*.085+np.array([x*.012,0,z*.01])],.012,.009,np.array([0,.1,1.]),n=8,seed=i))
    return join(L),(q[-3],T[-3])

def hair_shade(P,N,c,k=.55):return norm(N*(1-k)+norm(P-c)*k)
