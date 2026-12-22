from lib import *
import sys
sys.path.insert(0,SC+'../ven/lib/python3.13/site-packages')
def bvh(P,T):
    import bpy
    from mathutils.bvhtree import BVHTree
    return BVHTree.FromPolygons([tuple(p) for p in P],[tuple(int(i) for i in t) for t in T])
def blur(a,k,wrap=True):
    ker=np.exp(-.5*(np.arange(-3*int(k+1),3*int(k+1)+1)/max(k,1e-6))**2);ker/=ker.sum();r=len(ker)//2
    b=np.concatenate([a[:,-r:],a,a[:,:r]],1);b=np.apply_along_axis(lambda x:np.convolve(x,ker,'valid'),1,b)
    c=np.concatenate([np.repeat(b[:1],r,0),b,np.repeat(b[-1:],r,0)]);return np.apply_along_axis(lambda x:np.convolve(x,ker,'valid'),0,c)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def build_head(g,who):
    """clean, re-sculpted head: radial height field fitted to the CC0 head, eyes closed over, then stylised. Rest pose, metres at scale 1.8."""
    man=who=='man';t=g.tri['Skin'];P0=g.P+g.T['eyeBlinkLeft']+g.T['eyeBlinkRight'];ymin=g.P[t.ravel(),1].min();H=g.P[t.ravel(),1].max()-ymin;s=1.8/H
    P=(P0-[0,ymin,0])*s;hi=g.idx['Head'];ni=g.idx['Neck'];hw=((g.J==hi)*g.W).sum(1);nw=((g.J==ni)*g.W).sum(1)
    ey=P[np.unique(g.tri['Eyes'])];ye=ey[:,1].mean();ze=ey[ey[:,0]>0][:,2].mean()
    ht=t[(hw+nw)[t].min(1)>.5]
    c=np.array([0,ye-.012,.055])
    # source without ears
    ear=lambda q:(np.abs(q[:,0])>.066)&(q[:,1]>ye-.062)&(q[:,1]<ye+.03)&(q[:,2]<.078)&(q[:,2]>-.02)
    ctr=P[ht].mean(1);keep=~ear(ctr);tr=bvh(P,ht[keep]);
    nu,nv=76,60
    # azimuth denser in front
    a=np.linspace(-1,1,nu,endpoint=False);az=np.pi*(.52*a+.48*a**3)
    b=np.linspace(0,1,nv);pol=np.radians(150)*b
    AZ,PO=np.meshgrid(az,pol);D=np.stack([np.sin(PO)*np.sin(AZ),np.cos(PO),np.sin(PO)*np.cos(AZ)],-1)
    R=np.full(AZ.shape,np.nan)
    from mathutils import Vector
    for i in range(nv):
        for j in range(nu):
            o=Vector(c+D[i,j]*.30);h=tr.ray_cast(o,Vector(-D[i,j]),.29)
            if h[0] is not None:R[i,j]=np.linalg.norm(np.array(h[0])-c)
    bad=np.isnan(R)
    R0=R.copy();R0[bad]=np.nanmean(R)
    for _ in range(400):
        q=(np.roll(R0,1,1)+np.roll(R0,-1,1)+np.vstack([R0[:1],R0[:-1]])+np.vstack([R0[1:],R0[-1:]]))/4;R0[bad]=q[bad]
    R=R0;Rraw=R.copy()
    pos=lambda R:c+D*R[...,None]
    p=pos(R);yy=p[...,1]-ye;xx=p[...,0];front=ss(.4,.8,np.cos(AZ))
    # mirror symmetric
    m=blur(R,1.2);mm=blur(R,5.);big=blur(R,3.)
    ax=np.abs(xx)
    eye=np.exp(-((ax-.031)/.021)**2-((yy+.001)/.019)**2)*front
    mouthc=-.074;mth=np.exp(-(xx/.034)**2-((yy-mouthc)/.017)**2)*front
    nose=np.exp(-(xx/.019)**2-((yy+.038)/.022)**2)*front
    R=m+(big-m)*np.clip(1.15*eye+.95*mth+.9*nose,0,1);R=blur(R,.8)
    # nose: slim bridge to a small crisp tip
    yt=-.040;tip=.0165 if man else .0145;w=.0062 if man else .0052
    up=np.clip((yy-yt)/(.052),0,1);h=np.where(yy>=yt,tip*(1-up)**1.25+(.0030 if man else .0012)*np.exp(-((yy+.005)/.02)**2),tip*np.exp(-((yy-yt)/.0052)**2))
    wid=w*(1+.55*np.exp(-((yy-yt+.002)/.008)**2)+.3*up)
    R+=front*h*np.exp(-np.abs(xx/wid)**2.2)
    # lips, chin, cheek
    R+=front*(.0028*np.exp(-(xx/.014)**2-((yy-mouthc-.0045)/.0042)**2)+.0036*np.exp(-(xx/.013)**2-((yy-mouthc+.006)/.0050)**2)-.0016*np.exp(-(xx/.02)**2-((yy-mouthc)/.0022)**2)-.002*np.exp(-(xx/.018)**2-((yy-mouthc+.0165)/.005)**2))
    R+=front*(.0035 if man else .0022)*np.exp(-(xx/(.016 if man else .010))**2-((yy+.108)/.011)**2)
    R-=eye*.0030   # shallow socket so the painted eye sits under the brow
    R+=front*(.0022 if man else .0006)*np.exp(-((yy-.020)/.007)**2)*ss(.055,.035,ax)*ss(.004,.014,ax)
    side=np.exp(-((np.abs(AZ)-.95)/.28)**2);R+=side*np.exp(-((yy+.030)/.016)**2)*(.0022 if man else .0008)      # cheekbone
    R-=side*np.exp(-((yy+.066)/.020)**2)*(.0046 if man else .0040)                                  # hollow below it
    jaw=np.exp(-((np.abs(AZ)-1.15)/.25)**2)*np.exp(-((yy+.085)/.014)**2);R+=jaw*(.0050 if man else -.0050)
    if not man:
        q=ss(-.045,-.115,yy)*front;R-=q*.0045*ss(.012,.045,ax)   # finer chin
    V=pos(R).reshape(-1,3);T=[]
    for i in range(nv-1):
        for j in range(nu):
            A,B,C_,E=i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j
            T+= [[A,E,C_],[A,C_,B]] if i else [[A,E,C_]]
    T=np.array(T)
    # drop faces deep inside the neck
    N=vnormals(V,T)
    if ((V-c)*N).sum(1).mean()<0:T=T[:,::-1];N=-N
    # shading normals: from a strongly smoothed face so the shadow is one clean shape; a little nose and jaw stays
    Rs=blur(R,6.);Rs2=blur(R,1.1);Ns=vnormals(pos(Rs).reshape(-1,3),T);N2=vnormals(pos(Rs2).reshape(-1,3),T)
    fr=(front*ss(-.125,-.095,yy)).reshape(-1,1);NS=norm(N2*(1-.92*fr)+Ns*.92*fr);NS=norm(NS*np.array([1,1-.45*1,1])*fr+NS*(1-fr))
    UV=np.stack([(AZ*.1).ravel(),V[:,1]-ye],1)
    # ears from the source mesh
    et=ht[(ear(ctr))&(np.abs(ctr[:,0])>.070)];ep,et2,en=compact(P,et,g.N)
    ep=c+(ep-c)*np.array([.985,1,1]);
    for _ in range(2):
        n2=np.zeros_like(ep);cnt=np.zeros(len(ep))
        for a_,b_ in((0,1),(1,2),(2,0)):np.add.at(n2,et2[:,a_],ep[et2[:,b_]]);np.add.at(cnt,et2[:,a_],1)
        ep=ep*.6+.4*n2/np.maximum(cnt,1)[:,None]
    ear_=dict(P=ep,N=vnormals(ep,et2),T=et2)
    J=(g.pos('Head')-[0,ymin,0])*s
    return dict(P=V,N=NS,NO=N,T=T,UV=UV,ye=ye,c=c,ear=ear_,ymin=ymin,s=s,J=J,grid=(nu,nv),R=R,az=az,pol=pol)
