import sys,time;S='/tmp/claude-0/s/939525370805/scratchpad';sys.path.insert(0,S);from one import *
out=sys.argv[1];t=float(sys.argv[2]) if len(sys.argv)>2 else 60.
sys.argv=['x',S+'/bare',S+'/L',''];import os;os.chdir('/home/user/stillwater-art/art/frames');exec(open('lake.py').read().replace('__file__',"'./lake.py'").rsplit('for t in FR:',1)[0])
T0=time.time();KEY[:]=[[0,-14,-9,7.0,-.25,2.35,0,-4],[200,-14,-9,7.0,-.25,2.35,0,-4]];c=Cam(60)
rs=np.random.default_rng(8);PP=[];RR=[]
def tube(P,r):# pour a tapering stream
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];L=d[-1];n=max(3,int(L/max(np.mean(r)*.38,.012)));u=np.linspace(0,L,n);PP.append(np.stack([np.interp(u,d,P[:,j]) for j in range(3)],1));RR.append(np.interp(u,d,r))
# the fish: a body, a jaw, long fins, all poured
def body(head):
    s=np.linspace(0,1,120);at=(head-s*FLEN)/FL*399;i=np.clip(at,0,399);P=np.stack([np.interp(i,range(400),FP[:,j]) for j in range(3)],1);d=-np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];R_=np.stack([d[:,1],-d[:,0],0*s],1);R_/=np.linalg.norm(R_,axis=1)[:,None] # back direction (outside of the leap)
    r=np.interp(s,[0,.04,.12,.25,.4,.55,.7,.85,1],[.13,.26,.42,.56,.58,.47,.31,.18,.12]);tube(P+R_*(.05*r)[:,None],r);tube((P-R_*(r*.42)[:,None])[4:62],(r*np.interp(s,[0,.1,.25,.4,.5],[.75,.85,.86,.75,.5]))[4:62])
    side=np.cross(d,R_)
    for sg in(-1,1):# side fins
        a=int(.33*119);q=np.linspace(0,1,22);o=P[a]-R_[a]*r[a]*.35+side[a]*sg*r[a]*.8;dr=side[a]*sg*.75-d[a]*.75-R_[a]*.35;dr/=np.linalg.norm(dr);C_=o+np.outer(q*1.65,dr)-np.outer(q**2*.55,d[a])-np.outer(q**2*.20,R_[a])
        for w in np.linspace(-1,1,5):tube(C_+np.outer(w*.17*(1-.65*q),d[a]),.085*(1-q*.8)+.015)
    e=P[-1]
    for sg in(-1,1):# tail
        q=np.linspace(0,1,18);dr=(R_[-1]*.25+side[-1]*sg)*1.;C_=e-np.outer(.35*np.sin(q*1.5),d[-1])*1+np.outer(q*.95,dr)-np.outer(q**2*.25,d[-1])
        for w in np.linspace(-1,1,4):tube(C_+np.outer(w*.14*(1-.6*q),d[-1]),.08*(1-q*.75)+.015)
    return P,d,R_,r,side
B,Bd,Bk,Br,Bs=body(HD(t))
a=t-50
# the crown: fingers that leave the box, spread, thin out and break. They share one root, so they join
for ring,(n,v0,v1,o0,o1,rr) in enumerate(((15,.17,.27,.045,.085,.17),(13,.24,.36,.012,.045,.20))):
    for k in range(n):
        th=2*np.pi*(k+rs.uniform(-.3,.3))/n;vy=rs.uniform(v0,v1);vo=rs.uniform(o0,o1);R0=rs.uniform(.7,1.2)*rr;q=np.linspace(0,1,40);b=a*q**.8;y=.75+vy*b-.0115*b*b;ro=.45+vo*b;sw=.30*q**2*rs.uniform(-1,1);P=np.stack([np.cos(th+sw)*ro*1.15,y,np.sin(th+sw)*ro*.85],1);k_=P[:,1]>-.1;r=R0*(1-q)**.55*(1+.5*np.sin(q*13+k)*q*.5)+.020
        if k_.sum()>4:tube(P[k_],r[k_])
        for m in range(rs.integers(2,6)):# drops that broke off its end, stretched along the flight
            f=1+.07*(m+1)*rs.uniform(.7,1.6);b=a*f;pt=np.array([np.cos(th+sw[-1]+rs.normal()*.05)*(.45+vo*b)*1.15,.75+vy*b-.0115*b*b,np.sin(th+sw[-1])*(.45+vo*b)*.85]);vl=np.array([np.cos(th)*vo,vy-.023*b,np.sin(th)*vo]);z=rs.uniform(.018,.06)*(1-.1*m);tube(np.stack([pt-vl*.35,pt,pt+vl*.35]),np.array([z*.35,z,z*.7])) if pt[1]>0 else 0
# streams that climb with the fish and peel away from its back
for k in range(16):
    ph=rs.uniform(0,6.28);i0=rs.integers(26,100);q=np.linspace(0,1,34);ii=np.clip(i0+q*rs.uniform(24,60),0,119).astype(int);w=ph+q*2.6;of=Br[ii]*(.96+.75*q**1.7);P=B[ii]+Bk[ii]*(np.cos(w)*of)[:,None]+Bs[ii]*(np.sin(w)*of)[:,None]-np.outer(.35*q**2,[0,1,0]);tube(P,(.12*np.sin(np.pi*np.clip(q*.9+.06,0,1))**.7*rs.uniform(.6,1.2)+.016))
# the pool: a boiling mound in the box and rolling water round it
for k in range(80):th=rs.uniform(0,6.28);q=np.sqrt(rs.random());PP.append(np.array([[np.cos(th)*q*.85,.80+rs.uniform(0,.35)*(1-q),np.sin(th)*q*.55]]));RR.append(np.array([rs.uniform(.12,.26)]))
for k in range(150):th=rs.uniform(0,6.28);q=1.25+.035*a+rs.normal()*.10;PP.append(np.array([[np.cos(th)*q*1.2,rs.uniform(-.06,.16)*(.5+.5*np.sin(th*5+1)),np.sin(th)*q]]));RR.append(np.array([rs.uniform(.08,.20)]))
P=np.concatenate(PP);R=np.concatenate(RR);
# pull everything along a turning flow so nothing stays a clean tube
n=lambda s,f:np.stack([nz_(P[:,0]*f+s,P[:,1]*f+P[:,2]*f*.7,3,90+j)-.5 for j in range(3)],1).reshape(-1,3);am=np.where(np.arange(len(P))<sum(map(len,PP[:2])),.0,1.)[:,None];P=P+n(0,1.3)*.30*am+n(5,3.2)*.09*am
lo=np.array([-3.2,-.2,-2.6]);h=.021;hi=np.array([3.0,5.6,2.2]);V=np.zeros(tuple(((hi-lo)/h).astype(int)),np.float32);pour(V,P,R,lo,h);print('poured',len(P),V.shape,time.time()-T0)
w,hh=W//2,H//2;D,N,Th=look(V,lo,h,c.C,c.R,c.U,c.f,w,hh,F/2,.55,1.,14.,0);print('seen',time.time()-T0);np.savez(S+'/one.npz',D=D,N=N,Th=Th,B=B,Bk=Bk,Br=Br,Bs=Bs,Bd=Bd)
