# Fuses the strands into one piece of wood, then carves bark that follows the grain. python wood.py grown.npz wood.npz voxel
import sys,bpy,numpy as np,time
from scipy.spatial import cKDTree
g=np.load(sys.argv[1]);vox=float(sys.argv[3]);t0=time.time()
def frames(c):
    T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;N=np.zeros_like(c);v=np.cross(T[0],[.3,1,.2]);N[0]=v/np.linalg.norm(v)
    for i in range(1,len(c)):v=N[i-1]-T[i]*(N[i-1]@T[i]);N[i]=v/(np.linalg.norm(v)+1e-9)
    return T,N,np.cross(T,N)
def tubes(k,S):
    V,Q,I,SM=[],[],[],[];o=0;b=0;a=np.arange(S)*2*np.pi/S
    for i,n in enumerate(g[k+'n']):
        c,r=g[k+'c'][o:o+n],g[k+'r'][o:o+n];o+=n;T,N,B=frames(c);v=c[:,None]+(N[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None])*r[:,None,None];V+=[v.reshape(-1,3),c[[0,-1]]]
        j=np.arange(n-1)[:,None]*S+np.arange(S)[None];j2=np.arange(n-1)[:,None]*S+(np.arange(S)+1)[None]%S;Q.append(np.stack([j,j2,j2+S,j+S],-1).reshape(-1,4)+b)
        e=np.arange(S);f=(e+1)%S;m=n*S;Q+=[np.stack([f,e,np.full(S,m),np.full(S,m)],1)+b,np.stack([e+m-S,f+m-S,np.full(S,m+1),np.full(S,m+1)],1)+b];b+=m+2;I.append(np.full(m+2,g[k+'l'][i]))
        SM.append((c,r,N,B,np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]+i*37.7,np.full(n,g[k+'l'][i])))
    return np.vstack(V),np.vstack(Q),np.concatenate(I),SM
def mesh(V,Q):
    m=bpy.data.meshes.new('m');m.from_pydata(V.tolist(),[],[[x for x in dict.fromkeys(q)] for q in Q.tolist()]);m.update();o=bpy.data.objects.new('o',m);bpy.context.scene.collection.objects.link(o);return o
bpy.ops.wm.read_factory_settings(use_empty=True);V,Q,_,SM=tubes('A',10);o=mesh(V,Q);md=o.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=vox;md.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.iterations=3;s.factor=.5
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();n=len(e.vertices);v=np.empty(n*3,np.float32);e.vertices.foreach_get('co',v);v=v.reshape(-1,3);nr=np.empty(n*3,np.float32);e.vertex_normals.foreach_get('vector',nr);nr=nr.reshape(-1,3);q=np.empty(len(e.loops),np.int32);e.loops.foreach_get('vertex_index',q);assert len(q)==4*len(e.polygons);q=q.reshape(-1,4);print('fused',n,round(time.time()-t0),flush=True)
# finer samples along each strand, so the grain has no steps
C,Rr,N,B,S,I=[],[],[],[],[],[]
for c,r,a,b,s,i in SM:
    m=max(len(c),int((s[-1]-s[0])/.12));t=np.linspace(0,len(c)-1,m);f=lambda y:np.stack([np.interp(t,np.arange(len(c)),y[:,k]) for k in range(y.shape[1])],1) if y.ndim>1 else np.interp(t,np.arange(len(c)),y);C.append(f(c));Rr.append(f(r));N.append(f(a));B.append(f(b));S.append(f(s));I.append(np.full(m,i[0]))
C,Rr,N,B,S,I=map(np.concatenate,(C,Rr,N,B,S,I));d,ix=cKDTree(C).query(v,k=8,workers=4);best=np.argmin(d-Rr[ix],1);ix=ix[np.arange(n),best];D=v-C[ix];G=np.stack([(D*N[ix]).sum(1),(D*B[ix]).sum(1),S[ix]],1);r=Rr[ix];lid=I[ix]
# gradient noise
rg=np.random.default_rng(3);pm=rg.permutation(4096);gr=rg.normal(size=(4096,3));gr/=np.linalg.norm(gr,axis=1)[:,None]
def noise(p):
    i=np.floor(p).astype(int);f=p-i;w=f*f*f*(f*(f*6-15)+10);o=0
    for c in range(8):
        k=np.array([c&1,c>>1&1,c>>2&1]);j=i+k;h=pm[(pm[(pm[j[:,0]&4095]+j[:,1])&4095]+j[:,2])&4095];o=o+(gr[h]*(f-k)).sum(1)*np.prod(np.where(k,w,1-w),1)
    return o*1.6
q1=G*np.array([1.5,1.5,.26]);rid=1-np.abs(noise(q1+.6*noise(q1*.7)[:,None]))*2;rid2=1-np.abs(noise(G*np.array([3.6,3.6,.75])+9))*2;lump=noise(v*.33)
amp=np.clip(r/1.3,.12,1);h=amp*(.24*(rid-.55)+.09*(rid2-.5)+.38*lump);crack=np.clip(1-rid,0,1)
v2=v+nr*h[:,None];E=np.zeros(n,np.float32)
for x,y,z,R,l in g['knots']:
    c=np.array([x,y,z]);view=c-np.array([0,0,4.7]);view/=np.linalg.norm(view);D=v-c;al=D@view;ra=np.linalg.norm(D-al[:,None]*view,axis=1)/R;m=(ra<1.6)&(al>-R*2)&(al<R*1.8)&(nr@view<.25);x=ra[m];ang=noise(np.stack([x*2,v[m,0]*1.3,v[m,2]*1.3],1))*.12
    x=x+ang;rim=.34*R*np.exp(-((x-.80)/.24)**2);hol=np.clip((.62-x)/.25,0,1);hol=hol*hol*(3-2*hol);v2[m]+=-view*rim[:,None]+view*(hol*.75*R)[:,None];E[m]=np.maximum(E[m],hol)
V,Q,I,SM=tubes('B',5);np.savez(sys.argv[2],v=v2.astype(np.float32),q=q,g=G.astype(np.float32),l=lid,e=E,k=crack.astype(np.float32),r=r.astype(np.float32),tv=V.astype(np.float32),tq=Q,tl=I);print(len(V),'twig verts; done',round(time.time()-t0))
