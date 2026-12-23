# Woodblock water: stripes that follow the flow, claw foam, the great fish (Jonah 1:17) and the great wave. Used by lake.py (read into it).
TD=['06182e','0c3357','14608a','2a9bb8','8fe0e2','f6fffb'] # ink, deep, prussian, bright, pale, foam
def nz_(x,y,n=3,seed=0):# like noise, but round: brush edges, not splinters
    x,y=np.asarray(x,np.float32),np.asarray(y,np.float32);sh=np.broadcast(x,y).shape;x,y=[np.broadcast_to(v,sh).reshape(sh if len(sh)==2 else(1,-1)) for v in(x,y)]
    if ('c',seed) not in _T:_T['c',seed]=cv2.copyMakeBorder(np.random.default_rng(seed).random((64,64)).astype(np.float32),4,4,4,4,3)
    o=0;a=1;t=0
    for k in range(n):u,v=(x*2**k)%64,(y*2**k)%64;iu,iv=np.floor(u),np.floor(v);fu,fv=u-iu,v-iv;o=o+a*cv2.remap(_T['c',seed],(iu+fu*fu*(3-2*fu)+4).astype(np.float32),(iv+fv*fv*(3-2*fv)+4).astype(np.float32),1);t+=a;a*=.5
    return(o/t).reshape(sh)
X2=lambda a,b:a[0]*b[1]-a[1]*b[0]
sml=lambda y,k=9:np.convolve(np.pad(y,k,mode='edge'),np.hanning(2*k+3)[1:-1]/np.hanning(2*k+3)[1:-1].sum(),'valid')
def meshmap(im,GL,A,B,col,al,keep=None,glow=.0,mask=None):
    """lay a painted strip (h x n) between the page curves A (row 0) and B (last row)"""
    h,n=al.shape;m=len(A);keep=np.ones(m,bool) if keep is None else keep;ii=np.flatnonzero(keep)
    if len(ii)<3:return
    g0,g1=ii[0],ii[-1];U=np.linspace(g0,g1,(g1-g0)*3+1);A_,B_=[np.stack([np.interp(U,range(m),Q[:,j]) for j in(0,1)],1) for Q in(A,B)];A_,B_=[np.stack([np.convolve(np.pad(Q[:,j],3,mode='reflect',reflect_type='odd'),np.ones(7)/7,'valid') for j in(0,1)],1) for Q in(A_,B_)];R=13;G=A_[None]+(B_-A_)[None]*np.linspace(0,1,R)[:,None,None]
    lo=np.maximum(np.floor(G.min((0,1))).astype(int)-2,0);hi=np.minimum(np.ceil(G.max((0,1))).astype(int)+3,[W,H])
    if (hi-lo).min()<3:return
    w_,h_=hi-lo;mx=np.full((h_,w_),-9,np.float32);my=mx.copy();G=G-lo;tu=U/(m-1)*(n-1);tv=np.linspace(0,h-1,R)
    for k in range(len(U)-1):
        for v in range(R-1):
            Q=np.array([G[v,k],G[v,k+1],G[v+1,k+1],G[v+1,k]]);a=np.maximum(np.floor(Q.min(0)).astype(int)-1,0);b=np.minimum(np.ceil(Q.max(0)).astype(int)+2,[w_,h_])
            if (b-a).min()<1:continue
            y,x=np.mgrid[a[1]:b[1],a[0]:b[0]].astype(np.float64);e1=(Q[1]-Q[0]+Q[2]-Q[3])/2;e2=(Q[3]-Q[0]+Q[2]-Q[1])/2;D=e1[0]*e2[1]-e1[1]*e2[0]
            if abs(D)<1e-6:continue
            o=Q.mean(0);dx,dy=x-o[0],y-o[1];p=(dx*e2[1]-dy*e2[0])/D+.5;q=(dy*e1[0]-dx*e1[1])/D+.5;t1,t2=.8/max(np.hypot(*e1),.5),.8/max(np.hypot(*e2),.5);ok=(p>-t1)&(p<1+t1)&(q>-t2)&(q<1+t2);sl=(slice(a[1],b[1]),slice(a[0],b[0]));mx[sl]=np.where(ok,tu[k]+p*(tu[k+1]-tu[k]),mx[sl]);my[sl]=np.where(ok,np.clip(tv[v]+q*(tv[1]),0,h-1),my[sl])
    a=cv2.remap(al.astype(np.float32),mx,my,1,borderMode=0,borderValue=0);c=cv2.remap(col.astype(np.float32),mx,my,1,borderMode=1);a=np.clip((cv2.GaussianBlur(a,(0,0),1.1)-.5)*2.2+.5,0,1)[...,None];x0,y0=lo;x1,y1=hi;im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-a)+c*a
    if mask is not None:mask[y0:y1,x0:x1]=np.maximum(mask[y0:y1,x0:x1],a[...,0])
    if glow and GL is not None:g=cv2.resize(a[...,0],(max(1,w_//8),max(1,h_//8)),interpolation=3)*glow;u=GL[y0//8:y0//8+g.shape[0],x0//8:x0//8+g.shape[1]];np.maximum(u,g[:u.shape[0],:u.shape[1]],out=u)
# ---- claw foam: hooks that split into smaller hooks, then drops
def hook(P0,a0,L,turn,w0,n=16):
    q=np.linspace(0,1,n);a=a0+turn*q**1.35;st=np.stack([np.cos(a),np.sin(a)],1)*L/n;c=P0+np.r_[[[0,0]],np.cumsum(st,0)[:-1]];N=np.stack([-np.sin(a),np.cos(a)],1);w=w0*(1-q)**.75*(1+.35*np.sin(q*np.pi))*np.clip(q/.22+.04,0,1)**.6;return c,np.r_[c+N*w[:,None],(c-N*w[:,None])[::-1]],a
def claws(im,P,out,flow,L,seed,t=0,every=.62,mask=None):
    """P: page curve of the crest, out: which way the foam leaves (+1/-1 side), flow: -1..1 lean along the curve"""
    r=np.random.default_rng(seed);d=np.gradient(P,axis=0);d/=np.maximum(np.hypot(*d.T),1e-6)[:,None];cum=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];x=0;H_=[]
    while x<cum[-1]:
        i=min(np.searchsorted(cum,x),len(P)-1);sz=L[i]*r.uniform(.55,1.25);jt=np.sin(t*.55+x*.01+seed);sd=1 if r.random()<.85 else -1;a=np.arctan2(d[i,1],d[i,0])+out*np.pi/2*(1-.55*abs(flow))-(0 if flow>0 else -out*np.pi*.27*0);a=np.arctan2(*(out*np.array([-d[i,1],d[i,0]])*(1-.5*abs(flow))+d[i]*flow)[::-1])+.10*jt+r.normal()*.16
        tn=np.sign(flow if flow else 1)*-out*r.uniform(1.5,2.5)*sd*(1+.08*jt)
        if sz>6:H_.append((P[i]-np.array([np.cos(a),np.sin(a)])*sz*.12,a,sz,tn,r.integers(1<<30)))
        x+=max(sz*every*.5,8)
    polys=[]
    for p,a,sz,tn,sd in H_:
        r=np.random.default_rng(sd);c,q,an=hook(p,a,sz,tn,sz*.17);polys.append((c,q,sz))
        for k in(5,9):
            if r.random()<.8:polys.append((*hook(c[k],an[k]-tn*.38,sz*r.uniform(.34,.52),tn*.9,sz*.075)[:2],sz*.45))
        for _ in range(3):
            if r.random()<.5:u=c[-1]+r.normal(size=2)*sz*.30+np.array([np.cos(a),np.sin(a)])*sz*.25;polys.append((None,u+np.stack([np.cos(np.linspace(0,6.28,14)),np.sin(np.linspace(0,6.28,14))],1)*sz*r.uniform(.025,.075),sz*.3))
    for c,q,sz in polys:cv2.polylines(im,[np.int32(q*8)],True,tuple(float(v) for v in fc(TD[0])),max(3,int(sz*.055)),16,3)
    for c,q,sz in polys:
        fill(im,q,TD[5])
        if c is not None and sz>30:m=len(c);fill(im,np.r_[c[1:-3],q[m:][::-1][1:-3][::-1]],TD[4])
    if mask is not None:[cv2.fillPoly(mask,[np.int32(q)],1.) for _,q,_ in polys]
# ---- the great fish
def prof(S,k,v):return np.interp(S,np.linspace(0,1,400),sml(np.interp(np.linspace(0,1,400),k,v),16))
KT=[0,.02,.06,.13,.25,.4,.55,.64,.68,.72,.85,1];VT=[.02,.14,.25,.38,.54,.60,.53,.45,.52,.34,.18,.09];KB=[0,.02,.06,.13,.25,.38,.52,.68,.85,1];VB=[.05,.22,.42,.68,.92,.92,.70,.40,.18,.09]
def fishtex(t,melt=0.,n=2600,h=1100):
    V,S_=np.mgrid[0:h,0:n].astype(np.float32);V=V/(h-1)*2-1;S_/=n-1;s1=np.linspace(0,1,n);tp,bt=prof(s1,KT,VT)[None],prof(s1,KB,VB)[None];q=(V+tp)/(tp+bt);fl=S_-t*.022;n1=nz_(fl*5,q*2.2,3,71)-.5;n2=nz_(fl*13,q*7,3,72);n3=nz_(S_*6,q*3,2,73)-.5
    tr=sm(.50,1.0,S_)+melt*sm(.15,.8,S_);e=np.minimum(V+tp,bt-V)-tr*.17*np.clip(nz_(fl*16,q*5,3,74)*1.6-.45,0,1);C=np.array([fc(c) for c in TD]);
    k=q+n1*.24;o=C[1+np.digitize(k,[.27,.47])]                                          # deep back, prussian side, bright low side
    ph=(q+n1*.10)*30;ln=np.abs((ph%1)-.5);th=.05+.17*np.clip(nz_(fl*4+3,np.floor(ph)*3.7,2,75)*2-.72,0,1);b=(ln<th)&(q>.04);o[b&(k<.27)]=C[2];o[b&(k>=.27)&(k<.47)]=C[1];o[b&(k>=.47)]=C[4]   # long strokes along the body
    mq=sml(np.interp(s1,[0,.05,.12,.19,.225,.25],[.38,.40,.45,.50,.57,.66]),50)[None];gz=(q>np.where(S_<.235,mq,.60+.30*np.clip(S_-.235,0,1))+n3*.03)&(S_<.66-.22*np.clip(1-q,0,1)*2+n3*.1);o[gz]=C[4];gp=(q-n3*.015)*21;gl=np.abs((gp%1)-.5);wd=.21*np.clip((S_-.015)/.06,.2,1)*np.clip((.64-S_)/.16,0,1);o[gz&(gl<wd+.07)]=C[3];o[gz&(gl<wd)]=C[1];lit=gz&(gl>.40)&(q<.80);o[lit]=C[5]   # throat pleats
    mo=(S_<.245-.10*np.abs(q-mq));md=(q-mq);o[mo&(np.abs(md)<.019*np.clip((.25-S_)/.05,.0,1)**.5)]=C[0];o[mo&(md<-.026)&(md>-.052)]=C[4]
    fo=(V+tp)<(.035+.17*np.clip(nz_(fl*9,S_*0+4,3,76)*1.9-.72,0,1)*sm(.20,.42,S_)+n2*.03);o[fo]=C[5];fo2=~fo&((V+tp)<(.06+.26*np.clip(nz_(fl*9,S_*0+4,3,76)*1.9-.72,0,1)*sm(.20,.42,S_)+n2*.05));o[fo2]=C[4]     # foam riding on the back
    fm=(n2>.70-.20*tr)&(n2>.70-.20*tr+.5*(1-sm(.40,.62,S_)));o[fm]=C[5];ed=(n2>.66-.20*tr)&~fm&(n2>.66-.20*tr+.5*(1-sm(.40,.62,S_)));o[ed]=C[4]
    e=np.where((n2<.33+.10*tr)&(tr>.30)&(e<.30),-1,e);r=np.random.default_rng(4)                                         # holes: it is only water
    for _ in range(26):a=r.uniform(.02,.20);y=r.uniform(.10,.36);i=int(a*(n-1));Y=int(((y*(tp[0,i]+bt[0,i])-tp[0,i])+1)/2*(h-1));cv2.circle(o_:=np.ascontiguousarray(o),(i,Y),int(r.uniform(5,12)),tuple(float(v) for v in C[4]),-1,16);o=o_
    i=int(.238*(n-1));Y=int(((.475*(tp[0,i]+bt[0,i])-tp[0,i])+1)/2*(h-1))
    for (rx,ry),c in(((62,42),0),((50,31),4),((36,25),1),((23,20),0)):cv2.ellipse(o,(i,Y),(rx,ry),6,0,360,tuple(float(v) for v in C[c]),-1,16)
    cv2.circle(o,(i-9,Y-8),9,(1.,1.,1.),-1,16);cv2.ellipse(o,(i,Y-10),(66,46),6,200,340,tuple(float(v) for v in C[0]),12,16)   # a calm eye
    o[e<.030]=C[0];return o,e>0
def fintex(t,seed,n=1100,h=420):
    V,S_=np.mgrid[0:h,0:n].astype(np.float32);V=V/(h-1)*2-1;S_/=n-1;w=np.interp(S_,[0,.15,.45,.8,.95,1],[.50,.70,.80,.52,.24,.02]);fl=S_-t*.05;n2=nz_(fl*8+seed,V*3,3,78);e=np.where(V<0,w+V+.014*np.sin(S_*44)*(S_>.2),w-V-.34*np.clip(nz_(fl*9+seed,V*0+2,3,79)*1.9-.7,0,1)*sm(.1,.5,S_));C=np.array([fc(c) for c in TD]);u=V/np.maximum(w,.05);o=C[1+np.digitize(u+(n2-.5)*.9,[-.35,.30])];ph=(u+(n2-.5)*.25)*6;ln=np.abs((ph%1)-.5);b=(ln<.10);o[b]=np.where((u<0)[b][:,None],C[3],C[4]);fo=(V>0)&(e<.20)&(n2>.40);o[fo]=C[5];o[(V<0)&(e<.10)]=C[4];o[e<.055]=C[0];return o,e>0
def path(kn,n=400):# smooth 3D path through knots, even steps
    k=np.array(kn,float);x=np.linspace(0,1,len(k));q=np.linspace(0,1,n);P=np.stack([sml(np.interp(q,x,k[:,j]),26) for j in range(3)],1);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];u=np.linspace(0,d[-1],n);return np.stack([np.interp(u,d,P[:,j]) for j in range(3)],1),d[-1]
FP,FL=path([(0,-7,.1),(0,-3,.1),(0,.6,.1),(.15,3.0,.1),(-.1,4.9,-.2),(-1.05,5.75,-.7),(-2.0,4.9,-1.3),(-2.5,3.0,-1.8),(-2.65,.2,-2.1),(-2.7,-4,-2.2),(-2.7,-8,-2.2)])
APX=int(np.argmax(FP[:,1]));FLEN=5.6;FH=1.02 # length, half height
def fish(im,GL,c,t,head,part,mask=None,melt=0.):
    """head: how far the nose has gone along the path. part 0: the rising side (before the chest front), 1: the diving side (after it)"""
    m=92;s=np.linspace(0,1,m);wv=.10*np.sin(t*.55-s*6)*s;at=head-s*FLEN;i=np.clip(at/FL*399,0,399);P=np.stack([np.interp(i,range(400),FP[:,j]) for j in range(3)],1);p,z=c.p(P);d=np.gradient(p,axis=0);d=np.stack([sml(d[:,j],5) for j in(0,1)],1);d/=np.maximum(np.hypot(*d.T),1e-6)[:,None];N=np.stack([-d[:,1],d[:,0]],1) # d runs nose->tail
    hw=(FH*F/z)[:,None];p=p+N*wv[:,None]*hw;fr=(i<=APX+6) if part==0 else (i>=APX);keep=fr&(at>0)&(P[:,1]>(.62 if part==0 else .02))
    if keep.sum()<3:return
    # which side is the back: away from the middle of the leap
    mid=c.p(np.array([[-1.25,2.4,-1.]]))[0][0];j=np.flatnonzero(keep)[len(np.flatnonzero(keep))//2];A,B=(p+N*hw,p-N*hw) if (N[j]@(p[j]-mid))>0 else(p-N*hw,p+N*hw);bk=(A-p)/hw
    def fin(s0,L,ang,wd,seed,v0,cv):# a long fin: strip bent backwards
        a=int(s0*(m-1))
        if not keep[a]:return
        q=np.linspace(0,1,26)[:,None];b=d[a]*np.cos(ang)-bk[a]*np.sin(ang);b2=d[a]*np.cos(ang-cv)-bk[a]*np.sin(ang-cv);h_=hw[a,0];o=p[a]-bk[a]*v0*h_;c_=o+(b*q+(b2-b)*q**2*.8)*L*h_;D=np.gradient(c_,axis=0);D/=np.hypot(*D.T)[:,None];M=np.stack([-D[:,1],D[:,0]],1);M=M if (M[5]@d[a])>0 else -M;co,al=fintex(t,seed);meshmap(im,GL,c_-M*wd*h_,c_+M*wd*h_,co,al,None,.25,mask);claws(im,c_[10:]+M[10:]*wd*h_*.62,1 if X2(D[12],M[12])>0 else -1,.55,np.full(16,h_*.17),seed+7,t,.9,mask)
    fl=np.sin(t*.42)
    fin(.36,1.35,.95+.30*fl,.30,5,.55,.9)                                               # far fin
    if keep[-1]:# tail
        for k,(an,L) in enumerate(((1.0,1.05),(-1.0,1.05))):fin(.992,L,an+.25*np.sin(t*.55-5),.34,8+k,0,.8*np.sign(an))
    co,al=fishtex(t,melt);meshmap(im,GL,A,B,co,al,keep,.30,mask)
    k0=int(.33*m);T_=A[k0:]*0+p[k0:]+bk[k0:]*hw[k0:]*prof(s,KT,VT)[k0:,None];kk=keep[k0:]
    if kk.sum()>6:j=np.flatnonzero(kk);T_=T_[j];cx=X2(np.gradient(T_,axis=0)[len(T_)//2],bk[k0+j[len(j)//2]]);claws(im,T_,1 if cx>0 else -1,.75,hw[k0:][j,0]*(.10+.16*s[k0:][j]),61+t//2%3,t,1.0,mask)
    fin(.33,1.75,1.05+.38*fl,.36,3,.42,1.0)                                              # near fin
# ---- the great wave: rises behind, curls over, hangs
def wavetex(t,n=1700,h=900):
    V,S_=np.mgrid[0:h,0:n].astype(np.float32);V/=h-1;S_/=n-1;fl=S_-t*.012;n1=nz_(fl*3,V*3,3,81)-.5;n2=nz_(fl*9,V*6,3,82);C=np.array([fc(c) for c in TD]);ph=(V+n1*.10*(1-.4*S_))*9;i=np.floor(ph);u=ph%1;wd=.30+.22*np.sin(i*2.4+1)+.12*n1;o=np.where((u<wd)[...,None],C[1],C[2]);o[(u>wd)&(u<wd+.13)]=C[3];o[(u>.94)]=C[4]
    fo=(S_>.80+.16*nz_(V*7,V*0+3,3,83)+.05*(n2-.5));f2=(S_>.74+.16*nz_(V*7,V*0+3,3,83)+.08*(n2-.5))&~fo;o[f2]=C[4];o[fo]=C[5];o[fo&(np.abs(n2-.5)<.022)]=C[3];ed=(V<.05+.05*n2);o[ed]=C[5];o[(V<.018)|(V>.985)]=C[0];ls=(n2>.71)&(S_<.75);o[ls]=C[4];return o,(S_<.90+.22*(nz_(V*8,V*0+7,3,85)-.35))
def greatwave(im,GL,c,t,rise,mask=None,x0=-1,seed=5,z=1.5,big=1.):
    """rise 0..1. x0=-1: stands on the left and falls to the right"""
    if rise<=.02:return
    q=np.linspace(0,1,64);sw=.05*np.sin(t*.11)
    def cur(r,a1,bx,hg):# base goes up, then curls round a centre
        a=np.interp(q,[0,.45,1],[0,0,1])**1.15*a1*(.45+.55*rise)+sw*q;y=np.minimum(q/.45,1)*hg*rise;return np.stack([bx-.35*np.sin(np.pi*np.minimum(q/.45,1)*.5)*rise*0+(1-np.cos(a))*r,y+np.sin(a)*r,0*q],1)
    O=cur(2.25*big,2.55,-2.75*big,2.75*big);I=cur(1.35*big,2.35,-1.15*big,2.35*big);I[:,0]-=.55*np.sin(np.pi*np.minimum(q/.5,1))*big;f_=lambda Q:c.p(np.stack([Q[:,0]*-x0*1.,Q[:,1]-.1,Q[:,2]+z],1))
    A,za=f_(O);B,_=f_(I);co,al=wavetex(t);meshmap(im,GL,A,B,co,al,None,.22,mask);un=F/za.mean()
    bs=np.stack([np.linspace(A[0,0]-.3*un,B[0,0]+.25*un,60),np.linspace(A[0,1],B[0,1],60)],1);
    e=np.linspace(0,1,40)[:,None];k_=58;C_=A[k_]*(1-e)+B[k_]*e;cr=X2(np.gradient(C_,axis=0)[20],(A[-1]+B[-1]-A[-4]-B[-4])/2);claws(im,C_,1 if cr>0 else -1,.25,np.full(40,.62*un*rise*big),seed,t,.62,mask)
    cr=X2(np.gradient(A,axis=0)[50],A[50]-B[50]);claws(im,A[30:],1 if cr>0 else -1,.8,np.linspace(.12,.42,34)*un*rise*big,seed+1,t,.8,mask)
    for k,(dy,l) in enumerate(((-.10,.42),(.06,.34))):claws(im,bs+[0,dy*un],-1,(.35,-.35)[k],np.full(60,l*un*rise),seed+4+k,t,.55,mask) # foam at its foot
