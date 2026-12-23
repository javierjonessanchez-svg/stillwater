# The Great Tree, draft 1: grows the wood and leaves to fit the app's 23 steps. python grow.py out.npz
# Screen is 393 x 852 (phone). Camera at height H looks along +Y; a screen point at a chosen depth gives a 3D point, so steps always land under their buttons.
import sys,numpy as np
R=np.random.default_rng(11);F,H,Y0,CX=600,4.7,665,196.5
P=lambda x,y,d:np.array([(x-CX)/F*d,d,H-(y-Y0)/F*d])
LIMB={'wis':([[160,446],[140,382],[106,334],[116,262]],64),'kno':([[134,506],[78,486],[34,436],[46,364]],54),'cou':([[234,414],[262,352],[246,284],[290,228]],65),'per':([[250,476],[306,446],[322,384],[338,322]],55),'sel':([[126,566],[80,580],[32,552]],47),'kin':([[262,536],[312,552],[352,510]],47),'lov':([[214,430],[184,330],[204,250],[176,172]],61)}
def curve(p,n):
    p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);t=np.linspace(0,len(p)-1-1e-6,n);i=t.astype(int);u=(t-i)[:,None];a,b,c,d=q[i],q[i+1],q[i+2],q[i+3]
    return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u**2+(3*b-a-3*c+d)*u**3)
def frames(c):
    T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];N=np.zeros_like(c);v=np.cross(T[0],[.3,1,.2]);N[0]=v/np.linalg.norm(v)
    for i in range(1,len(c)):v=N[i-1]-T[i]*(N[i-1]@T[i]);N[i]=v/np.linalg.norm(v)
    return T,N,np.cross(T,N)
thick,thin,tips,knots=[],[],[],[]
wob=lambda n,a,f:np.stack([a*np.sin(np.linspace(0,f*R.uniform(.7,1.3),n)+R.uniform(0,6.3)) for _ in range(3)],1)
names=list(LIMB)
def branch(o,d,L,r,li,lev):
    n=14;t=np.linspace(0,1,n)[:,None];up=np.array([0,0,1.]);side=R.normal(size=3)*.35;c=o+L*(d*t+(up*.32+side)*t**2*.7)+wob(n,.05*L,5)*t;rr=r*(1-.85*t[:,0])
    (thick if r>.34 else thin).append((c,rr,li))
    if lev==0:tips.extend((c[k],li,L) for k in(8,11,13));return
    for k in R.integers(4,14,6 if lev==2 else 5):
        e=c[min(k+1,13)]-c[k-1];e/=np.linalg.norm(e);v=e*.7+R.normal(size=3)*.55+up*.12;branch(c[k],v/np.linalg.norm(v),L*R.uniform(.38,.62),rr[k]*.6,li,lev-1)
for li,(nm,(at,dep)) in enumerate(LIMB.items()):
    n=150;th0=li*2*np.pi/7+.5;base=[P(196,712,60),P(194,650,60),P(200,590,60)] if nm not in('sel','kin') else [P(196,712,60),P(196,655,59)]
    k0=len(base);pts=base+[P(x,y,60+(dep-60)*min(1,(i+1)/2)) for i,(x,y) in enumerate(at)];v=pts[-1]-pts[-2];pts+=[pts[-1]+v*.55+np.array([0,0,.8]),pts[-1]+v*1.0+np.array([0,0,2.6])]
    c=curve(pts,n);s=np.linspace(0,1,n);tk=(k0-.6)/(len(pts)-1);w=1/(1+np.exp((s-tk)*22));ang=th0+s/tk*1.5;ring=3.35*w*(1+.45*np.exp(-s/tk*4));c=c+np.stack([np.cos(ang)*ring,np.sin(ang)*ring,0*ang],1)
    r0=2.75 if nm!='lov' else 3.1;end=.42 if nm!='lov' else 1.0;u=np.clip((s-tk*.8)/(1-tk*.8),0,1);rad=r0*(1-u)**.95*(1-w*0)+end*u;T,N,B=frames(c)
    for j in range(8):
        a=j*2*np.pi/8+s*(6+2.5*(j%3))+R.uniform(0,.7);rr=rad*(.40+.09*np.sin(s*19+j*2))*R.uniform(.72,1.2);q=c+(N*np.cos(a)[:,None]+B*np.sin(a)[:,None])*(rad*R.uniform(.58,.80))[:,None]+wob(n,.12,20);thick.append((q,rr,li))
        # each strand carries on into a root
        out=np.array([q[0][0]-0,q[0][1]-60]);aa=np.arctan2(out[1],out[0])+R.uniform(-.35,.35);Lr=R.uniform(10,30)*(1.3 if np.sin(aa)<0 else .8);m=60;t=np.linspace(0,1,m);bend=R.uniform(-.7,.7);A=aa+bend*t**1.4;D=np.hypot(*out)+Lr*t
        z=q[0][2]+3.0*(1-t)**4.2-.35+2.1*np.sin(t*np.pi*R.uniform(2.,4.6))*(1-t*.75)*R.uniform(.1,1.2)-1.2*t**1.5;root=np.stack([D*np.cos(A),60+D*np.sin(A),z],1)+wob(m,.35,9)*t[:,None]
        lift=np.linspace(1,0,14)[:,None]**1.5;thick.append((root,(1.05*(1-t)**.9+.20)*R.uniform(.75,1.15),7))
        if R.random()<.7:k=R.integers(16,36);m2=36;t2=np.linspace(0,1,m2);A2=A[k]+R.choice([-1,1])*(.25+.9*t2);g=root[k]+np.stack([np.cumsum(np.cos(A2)),np.cumsum(np.sin(A2)),0*t2],1)*Lr*.5/m2;g[:,2]=root[k][2]*(1-t2)-.7*t2+.5*np.sin(t2*6)*(1-t2);thick.append((g,.7*(1-t2)**.8+.18,7))
    K=[int(np.argmin(np.linalg.norm(c-P(x,y,60+(dep-60)*min(1,(i+1)/2)),axis=1))) for i,(x,y) in enumerate(at)]
    for i,k in enumerate(K):
        if nm!='lov' or i==3:
            x,y=at[i];view=c[k]-np.array([0,0,H]);view/=np.linalg.norm(view);knots.append(np.r_[P(x,y,c[k][1])-view*rad[k]*1.1,1.15 if nm!='lov' else 1.55,li])
    for k in np.linspace(K[0]*.35+K[-1]*.65,n-1,11 if nm!='lov' else 24).astype(int):
        e=T[k]*.55+R.normal(size=3)*.6+np.array([0,.15,.35]);e/=np.linalg.norm(e);far=(k-K[0])/(n-K[0]);branch(c[k],e,(R.uniform(3.6,6) if nm!='lov' else R.uniform(6,12)),max(.36,rad[k]*.42),li,2)
# thin roots hang from the great limbs like ropes: small things next to big ones make the size
for li,(nm,(at,dep)) in enumerate(LIMB.items()):
    L=[x for x in thick if x[2]==li][:8]
    for _ in range(16):
        c,r,_l=L[R.integers(8)];i=R.integers(int(len(c)*.35),int(len(c)*.92)) if len(c)>100 else 0
        if i:
            n=16;t=np.linspace(0,1,n);D=min(c[i][2]-.2,R.uniform(1.5,9));g=c[i]+np.stack([.35*np.sin(t*5+i)*t,.2*np.cos(t*4)*t,-D*t],1);thin.append((g,(.075+.05*R.random())*(1-.6*t),li))
knots.append(np.r_[P(192,592,54.6),1.9,8])
# leaves: soft pads round the twig ends, flat on the underside
LV,LL,LC=[],[],[]
for c,li,L in tips:
    m=int(R.integers(34,58));o=R.normal(size=(m,3))*np.array([.66,.66,.24])*(1.25 if li==6 else 1);LV.append(c+o);LL.append(np.full(m,li));LC.append(np.full(m,R.uniform()))
LV,LL,LC=np.vstack(LV),np.concatenate(LL),np.concatenate(LC);m=len(LV);a=R.normal(size=(m,3));a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(a,R.normal(size=(m,3)));b/=np.linalg.norm(b,axis=1)[:,None];sz=R.uniform(.075,.15,m)[:,None]
quad=np.stack([LV-a*sz,LV+b*sz*.42,LV+a*sz,LV-b*sz*.42],1)
def pack(L):return dict(c=np.vstack([x[0] for x in L]),r=np.concatenate([x[1] for x in L]),l=np.array([x[2] for x in L]),n=np.array([len(x[0]) for x in L]))
A,B=pack(thick),pack(thin);np.savez(sys.argv[1],leaf=quad.astype(np.float32),leafl=LL,leafc=LC,knots=np.array(knots),**{'A'+k:v for k,v in A.items()},**{'B'+k:v for k,v in B.items()})
print(len(thick),'thick',len(thin),'thin',m,'leaves',len(knots),'knots')
