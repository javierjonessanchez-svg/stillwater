import numpy as np, json, struct, gzip, math
SC='/tmp/claude-0/s/939525370805/scratchpad/three/'
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def norm(v,ax=-1):
    v=np.asarray(v,float);return v/np.maximum(np.linalg.norm(v,axis=ax,keepdims=True),1e-12)
class Glb:
    def __init__(s,f):
        b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+l]);s.b=b[28+l:]
        m=s.j['meshes'][0];pr=m['primitives'];a=pr[0]['attributes']
        s.P=s.acc(a['POSITION']).astype(float);s.N=s.acc(a['NORMAL']).astype(float);s.UV=s.acc(a['TEXCOORD_0']).astype(float);s.J=s.acc(a['JOINTS_0']).astype(int);w=s.acc(a['WEIGHTS_0']).astype(float)
        s.W=w/w.sum(1,keepdims=True)
        s.names=m['extras']['targetNames'];s.T={n:s.acc(t['POSITION']).astype(float) for n,t in zip(s.names,pr[0]['targets'])}
        s.tri={s.j['materials'][p['material']]['name']:s.acc(p['indices']).reshape(-1,3).astype(int) for p in pr}
        s.mat={x['name']:x for x in s.j['materials']}
        sk=s.j['skins'][0];s.joints=sk['joints'];s.IB=s.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float)
        nd=s.j['nodes'];s.bn=[nd[i]['name'] for i in s.joints];s.idx={n:i for i,n in enumerate(s.bn)}
        par={c:i for i,n in enumerate(nd) for c in n.get('children',[])};inv={n:i for i,n in enumerate(s.joints)}
        s.par=[inv.get(par.get(n),-1) for n in s.joints]
        s.M=np.linalg.inv(s.IB);s.R0=s.M.copy()
    def acc(s,i):
        a=s.j['accessors'][i];n=NC[a['type']];d=CT[a['componentType']];c=a['count']
        def rd(bv,off,d,c,n):
            v=s.j['bufferViews'][bv];st=v.get('byteStride',0);o=v.get('byteOffset',0)+off;sz=np.dtype(d).itemsize*n
            if st and st!=sz:
                r=np.frombuffer(s.b,np.uint8,st*(c-1)+sz,o);return np.lib.stride_tricks.as_strided(r,(c,sz),(st,1)).copy().view(d).reshape(c,n)
            return np.frombuffer(s.b,d,c*n,o).reshape(c,n).copy()
        r=rd(a['bufferView'],a.get('byteOffset',0),d,c,n) if 'bufferView' in a else np.zeros((c,n),d)
        if 'sparse' in a:
            q=a['sparse'];ix=rd(q['indices']['bufferView'],q['indices'].get('byteOffset',0),CT[q['indices']['componentType']],q['count'],1)[:,0]
            r[ix]=rd(q['values']['bufferView'],q['values'].get('byteOffset',0),d,q['count'],n)
        if a.get('normalized'): r=r/np.iinfo(d).max
        return r if n>1 else r[:,0]
    def img(s,mat,key='baseColorTexture'):
        import io;from PIL import Image
        m=s.mat[mat];t=(m['pbrMetallicRoughness'].get(key) or m.get(key))['index'];im=s.j['images'][s.j['textures'][t]['source']];v=s.j['bufferViews'][im['bufferView']]
        return Image.open(io.BytesIO(s.b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))
    def pos(s,n): return s.M[s.idx[n]][:3,3].copy()
    def kids(s,i): return [k for k in range(len(s.par)) if s.par[k]==i]
    def sub(s,i):
        o=[i]
        for k in s.kids(i):o+=s.sub(k)
        return o
    def rot(s,n,R,piv=None):
        i=s.idx[n];p=s.M[i][:3,3].copy() if piv is None else piv
        A=np.eye(4);A[:3,:3]=R;A[:3,3]=p-R@p
        for k in s.sub(i):s.M[k]=A@s.M[k]
    def move(s,n,d):
        for k in s.sub(s.idx[n]):s.M[k][:3,3]+=d
    def aim(s,n,child,d,amt=1):
        a=norm(s.pos(child)-s.pos(n));b=norm(d);s.rot(n,between(a,b))
    def skin(s,P,N,J=None,W=None):
        J=s.J if J is None else J;W=s.W if W is None else W
        X=s.M@s.IB;A=(X[J]*W[...,None,None]).sum(1)
        p=(A[:,:3,:3]@P[...,None])[...,0]+A[:,:3,3];n=norm((A[:,:3,:3]@N[...,None])[...,0]);return p,n,A[:,:3,:3]
def axis(a,deg):
    a=norm(a);t=math.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K
def between(a,b):
    v=np.cross(a,b);c=a@b;s=np.linalg.norm(v)
    return np.eye(3) if s<1e-8 else axis(v,math.degrees(math.atan2(s,c)))
def vnormals(P,T):
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);n=np.zeros_like(P)
    for k in range(3):np.add.at(n,T[:,k],f)
    return norm(n)
def compact(P,T,*attrs):
    u,inv=np.unique(T,return_inverse=True);return (P[u],inv.reshape(-1,3))+tuple(a[u] if a is not None else None for a in attrs)
def weldN(P,N):
    """average normals over coincident verts"""
    k=np.round(P*1e5).astype(np.int64);_,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel();a=np.zeros((inv.max()+1,3));np.add.at(a,inv,N);return norm(a[inv])
def reorder(T,nv):
    """vertex order by first use, for better deltas"""
    f=T.ravel();u,i=np.unique(f,return_index=True);o=u[np.argsort(i)];m=np.zeros(nv,int);m[o]=np.arange(len(o));return o,m[T]
def tristrip_sort(T): # simple locality: greedy by min index
    return T
def write_bin(fn,parts):
    """parts: list of dict(name,mat,P,N,T,UV?,C?(0..1,n x k),M?(morph delta))"""
    head=[];blob=b''
    def put(a,filt=True):
        nonlocal blob
        a=np.ascontiguousarray(a);w=a.dtype.itemsize
        if filt:
            d=np.diff(a.astype(np.int64),axis=0,prepend=0)
            if w>1:d=(d<<1)^(d>>63) # zigzag
            d=d.astype({1:np.uint8,2:np.uint16,4:np.uint32}[w]) if w>1 else (d&255).astype(np.uint8)
            a=d.T
        by=a.astype(a.dtype.newbyteorder('<')).tobytes();by=np.frombuffer(by,np.uint8).reshape(-1,w).T.tobytes() # byte planes
        o=len(blob);blob+=by;return [o,len(by)]
    for p in parts:
        P,N,T=p['P'],norm(p['N']),p['T'];o,T=reorder(T,len(P));P=P[o];N=N[o]
        lo=P.min(0);sz=float((P.max(0)-lo).max())or 1;h=dict(n=p['name'],m=p['mat'],nv=len(P),nt=len(T),lo=[round(float(x),5) for x in lo],sz=round(sz,5))
        h.update(p.get('x',{}))
        
        def octn(N):
            a=np.abs(N).sum(1,keepdims=True);q=(N/a);xy=q[:,:2].copy();neg=q[:,2]<0;s2=np.where(xy>=0,1.,-1.);xy[neg]=((1-np.abs(q[:,1::-1]))*s2)[neg]
            return np.clip(np.round(xy*127)+127,0,254).astype(np.uint8)
        if p.get('S') is not None:h['S']=put(octn(norm(p['S'][o])))
        h['P']=put(np.round((P-lo)/sz*16383).astype(np.uint16));
        h['N']=put(octn(N))
        if p.get('UV') is not None:
            U=p['UV'][o];ul=U.min(0);us=float((U.max(0)-ul).max()) or 1;h['ul']=[round(float(x),5) for x in ul];h['us']=round(us,5);h['U']=put(np.round((U-ul)/us*4095).astype(np.uint16))
        if p.get('C') is not None:
            C=np.asarray(p['C'])[o].reshape(len(o),-1);h['ck']=C.shape[1];h['C']=put(np.round(np.clip(C,0,1)*63).astype(np.uint8))
        if p.get('M') is not None:
            M=p['M'][o];ix=np.where(np.abs(M).max(1)>5e-5)[0];ms=float(np.abs(M).max());h['ms']=ms;h['mk']=len(ix);h['MI']=put(ix.astype(np.uint16));h['MV']=put(np.round(M[ix]/ms*127+127).astype(np.uint8))
        h['I']=put(T.reshape(-1,1).astype(np.uint16) if len(P)<32768 else T.reshape(-1,1).astype(np.uint32)) ;h['iw']=2 if len(P)<32768 else 4
        head.append(h)
    H=json.dumps(head,separators=(',',':')).encode();H+=b' '*(-len(H)%4)
    raw=struct.pack('<I',len(H))+H+blob;z=gzip.compress(raw,9);open(fn,'wb').write(z);return len(z),sum(h['nt'] for h in head)
