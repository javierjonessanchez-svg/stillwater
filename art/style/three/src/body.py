import sys;sys.path.insert(0,'/tmp/claude-0/s/939525370805/scratchpad/three/src')
from lib import *
from head import *
from pose import *
from hair import *
from garments import *
HS=1.075
def headxf(g,h):
    """rest-pose canonical head point -> posed canonical space"""
    i=g.idx['Head'];X=g.M[i]@g.IB[i];s=h['s']
    def f(P,N=None):
        q=(h['J']+(P-h['J'])*HS)/s+[0,h['ymin'],0];p=(q@X[:3,:3].T+X[:3,3]);p=(p-[0,h['lo'],0])*s
        return p if N is None else (p,norm(N@X[:3,:3].T))
    return f
def build(who):
    g=posed(who);h=build_head(g,who);s=h['s'];P,N,A=g.skin(g.P,g.N);t=g.tri['Skin'];h['lo']=P[t.ravel(),1].min();P=(P-[0,h['lo'],0])*s;t=np.vstack([t,g.tri['Briefs']])  # the generator leaves a gap under the briefs; that piece becomes part of the suit
    f=headxf(g,h);W=lambda pre:sum((((g.J==i)*g.W).sum(1) for n,i in g.idx.items() if any(k in n for k in pre)),np.zeros(len(P)))
    hw=W(['Head','HeadTop']);hand=W(['LeftHand','RightHand']);foot=W(['Foot','Toe']);neck=W(['Neck'])
    rest=(g.P-[0,h['ymin'],0])*s
    zone=np.zeros(len(t),int)
    zone[hand[t].min(1)>.5]=1
    ny=rest[t].mean(1)[:,1];nc=h['J'][1]
    isn=(neck+hw)[t].min(1)>.62;zone[isn]=2
    zone[(hw[t].min(1)>.97)&(ny>h['ye']-.115)]=9 # replaced head
    zone[foot[t].min(1)>.5]=3
    return g,h,f,P,N,t,zone,rest
def decimate(P,T,r):
    me=bpy.data.meshes.new('m');u,inv=np.unique(np.round(P*1e5).astype(np.int64),axis=0,return_inverse=True);inv=inv.ravel();q=np.zeros((len(u),3));q[inv]=P;T=inv[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    me.from_pydata([tuple(x) for x in q],[],[tuple(int(i) for i in t) for t in T]);o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=r;m.use_collapse_triangulate=True
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;V=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',V);e.calc_loop_triangles();F=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('vertices',F);bpy.data.objects.remove(o);return V.reshape(-1,3),F.reshape(-1,3)
def parts_for(who,b=None):
    g,h,f,P,N,t,zone,rest=b or build(who);out=[]
    def sub(z,name,mat,infl=0,r=1,**k):
        p,t2=compact(P,t[zone==z])[:2]
        if r<1:p,t2=decimate(p,t2,r)
        n=weldN(p,vnormals(p,t2));d=dict(name=name,mat=mat,P=p+n*infl,N=n,T=t2);d.update(k);out.append(d);return d
    sub(1,'hands','skin',r=.6);s=h['s'];nq=sub(2,'neck','skin');J0=(g.pos('Neck')-[0,h['lo'],0])*s;J1=(g.pos('Head')-[0,h['lo'],0])*s;ax=norm(J1-J0);v=nq['P']-J0-[0,0,-.01];rd=norm(v-ax*(v@ax)[:,None]);nq['S']=nq['N'];nq['N']=norm(nq['N']*.2+rd*.8);sub(3,'feet','skin',r=.5);sub(0,'suit','suit',.002,r=.5)   # plain long-sleeved undersuit: always part of the body
    p,n=f(h['P'],h['N']);p2,no=f(h['P'],h['NO']);out.append(dict(name='head',mat='face',P=p,N=n,T=h['T'],UV=h['UV'],S=no))
    p,n=f(h['ear']['P'],h['ear']['N']);out.append(dict(name='ears',mat='skin',P=p,N=n,T=h['ear']['T']))
    return out
def hair_parts(who,b):
    g,h,f=b[:3];c=f(h['c'][None])[0];o=[]
    def put(M,k,cc):
        P,T,U,C=M;N=weldN(P,vnormals(P,T));C=np.hstack([C,np.zeros((len(C),1)),np.ones((len(C),1))*.72]);o.append(dict(name='hair',mat='hair',P=P,N=hair_shade(P,N,cc,k),S=N,T=T,UV=U,C=C))
    xf=lambda m:(f(m[0]),m[1],m[2],m[3])
    if who=='man':put(xf(hair_man(h)),.55,c)
    else:
        put(xf(hair_woman(h,None,None)),.45,c);J=lambda n:(g.pos(n)-[0,h['lo'],0])*h['s'];n=J('Neck');r=f(Scalp(h).at(2.80,2.02,.030)[None])[0]
        bp=[r+[.0,.02,.0],r*.45+(n+[.075,.050,-.055])*.55,n+[.098,.040,.005],n+[.102,.004,.094],n+[.090,-.080,.160],n+[.086,-.175,.196],n+[.090,-.275,.200]];B,_=braid(bp,.028);put(B,.0,c)
    return o
def collar(d):
    """plain high collar that finishes the undersuit; part of the body"""
    nk=d.J('Neck');ax=norm(d.J('Head')-nk);plate(d,'collar',bvh(*d.cp(d.t[(d.zone==2)|(d.zone==0)])),nk-ax*.030,nk+ax*.045,np.array([0,0,1.]),lambda x:0,lambda x:1.,-3.14159,3.14159,lambda x,s:.005,lambda x,s:0,nu=36,nv=5,sm=(2,1),maxr=.13,mat='suit',edge=0,t=.004)
def main(who,sets,tag):
    b=build(who);base=parts_for(who,b);hh=hair_parts(who,b);d=Dress(who,b);collar(d);base+=d.parts;d.parts=[]
    items={}
    for n,fs in sets.items():
        d.parts=[]
        for f in fs:f(d)
        items[n]=d.parts
    allp=[p for v in items.values() for p in v];big=[p for p in base if p['name']!='feet' or True]+hh
    fast='-q' in sys.argv
    bake_ao(allp+base+hh,[],rays=10 if fast else 36)
    for p in base:
        if p['mat']=='face':p['C'][:,0]=np.maximum(p['C'][:,0],.80)
        if p['mat']=='skin':p['C'][:,0]=np.maximum(p['C'][:,0],.62)
    if tag=='':items['body']=base;items['hair']=hh
    tot=0;nt=0
    for n,v in items.items():
        z,k=write_bin(SC+f'web/a/{who}-{n}{tag}.bin',v);tot+=z;nt+=k;print(who+tag,n,z,'B',k,'tris')
    print(who+tag,'total',tot,nt)
WOMAN=dict(tunic=[tunic],belt=[belt],cloak=[cloak],sandals=[sandals],staff=[staff]);MAN=dict(armour=[armour],cape=[cape],sword=[sword])
if __name__=='__main__':
    if 'man' in sys.argv:main('man',MAN,'')
    if 'woman' in sys.argv:main('woman',WOMAN,'')
    if 'mix' in sys.argv:main('man',dict(tunic=[tunic],belt=[belt],cloak=[cloak],sandals=[sandals]),'-w')
