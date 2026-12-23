# Inks and paints the geode's opening picture in flat anime cel. python paint.py prefix out.png
import os,sys,json,cv2,numpy as np,OpenEXR
P,O=sys.argv[1:3]
def rd(n):
    c=list(OpenEXR.File(P+n+'.exr').parts[0].channels.values())[0].pixels.astype(np.float32);a=c[...,3:];return c[...,:3]/np.maximum(a,1e-3),a[...,0]
N,A=rd('nrm');I,_=rd('id');Q,_=rd('pos');H,W=A.shape;up=2
z=lambda a,i=cv2.INTER_NEAREST:cv2.resize(a,(W*up,H*up),interpolation=i)
N,A,I,Q=z(N),z(A),z(I),z(Q,cv2.INTER_LINEAR);H*=up;W*=up;N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-3);al=(A>.5)&(not os.environ.get('PLATE'));k=np.round(I[...,0]*8).astype(int)*al;C=json.load(open(P+'cam.json'));M=np.array(C['cam']);eye=M[:3,3];R=M[:3,:3];f=C['f']*W
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));rng=np.random.RandomState(3)
def noise(n,s,m=0):g=np.random.RandomState(s).rand(n*H//W+3,n+3).astype(np.float32);return cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);D=np.stack([(xx-W/2)/f,-(yy-H/2)/f,-np.ones_like(xx)],-1)@R.T.astype(np.float32);el=D[...,2]/np.hypot(D[...,0],D[...,1]);az=np.arctan2(D[...,0],D[...,1]);u=xx/W;v=yy/W
hx=lambda s:np.array([int(s[i:i+2],16) for i in(4,2,0)],np.float32)/255
# ---- night sky, flat ribbons of northern light, far ice peaks
C_=np.zeros((H,W,3),np.float32)+hx('0b1430');g=ss(.05,.62,el)[...,None];C_=hx('1b2f5c')*(1-g)+hx('0a1029')*g
for y0,am,th,c,s in((.285,.030,.040,'1f5a7d',1),(.36,.035,.030,'254a86',5),(.315,.030,.014,'3f9aa6',9),(.43,.030,.022,'3a3581',13)):
    n=noise(5,s)-.5;e=np.abs(el-y0-am*np.sin(az*4+s)-n*.05)-th*(.35+noise(4,s+2));C_=C_*(1-ss(.003,-.003,e)[...,None]*.75)+hx(c)*ss(.003,-.003,e)[...,None]*.75
r=np.random.RandomState(8)
for _ in range(70):x,y=r.rand()*W,r.rand()*H*.40;cv2.circle(C_,(int(x),int(y)),int(r.choice([2,2,3,5])),tuple(float(q) for q in hx('cfe9ff')),-1,cv2.LINE_AA)
def peaks(b,h,c,cl,s,n):
    r=np.random.RandomState(s);a=np.linspace(-1.2,1.2,n)+r.uniform(-.5,.5,n)*2.4/n;hh=np.where(np.arange(n)%2,b+h*r.uniform(.45,1,n),b+h*r.uniform(0,.3,n));L=np.interp(az,a,hh).astype(np.float32);m=ss(-.0005,.0005,L-el)[...,None];q=az-(L.max()-el)*0-.35*(np.interp(az,a,np.maximum(hh,np.roll(hh,1)))-el)*1+.03*np.sin(el*70+s);sl=(np.interp(q+.01,a,hh)<np.interp(q-.01,a,hh))&(el<L)
    return m,c,cl,sl
for a_ in((.045,.16,'1d3560','2b4f80',4,17),(.01,.09,'14264a','20406c',6,23)):m,c,cl,sl=peaks(*a_);C_=C_*(1-m)+(np.where(sl[...,None],hx(cl),hx(c)))*m
# ---- ice floor in big flat slabs, true perspective
dn=-D[...,2];t=np.where(dn>1e-3,eye[2]/np.maximum(dn,1e-3),200);gx,gy=eye[0]+D[...,0]*t,eye[1]+D[...,1]*t;r=np.random.RandomState(21);S=np.concatenate([np.stack([r.uniform(-7,7,150),r.uniform(-7,12,150)],1)]);d1=np.full((H,W),1e9,np.float32);d2=d1.copy();ix=np.zeros((H,W),np.int32)
wx=gx+.16*np.sin(gy*3.1)+.09*np.sin(gx*5.3+gy*2);wy=gy+.16*np.sin(gx*2.7)
for i,(a,b) in enumerate(S):d=np.hypot(wx-a,(wy-b));m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));ix=np.where(m,i,ix);d1=np.where(m,d,d1)
pal=np.stack([hx(q) for q in('1c3a63','21436f','183259','284e7c')]);G=pal[r.randint(0,4,len(S))[ix]];dist=np.hypot(gx,gy);hl=(np.abs(np.sin(gx*1.3+gy*2.9+ix*2.1))>.985)&(d2-d1>.22)&(dist<9);G=np.where(hl[...,None],hx('4f86bd'),G)
an=np.arctan2(gy,gx);lt=2.1+.35*np.sin(an*7+1)+.25*np.sin(an*13);m=ss(.03,-.03,dist-lt)[...,None];G=G*(1-m)+(G*.55+hx('3f79b4')*.55)*m
ed=(d2-d1);fw=t/f;G=G*(1-ss(.030+fw*1.5,.018,ed)[...,None])+hx('0a1530')*ss(.030+fw*1.5,.018,ed)[...,None];hz=.85*ss(12,60,dist)[...,None];G=G*(1-hz)+hx('1a3055')*hz
s_=ss(.03,-.03,np.hypot(gx/1.45-.10,(gy+.05)/1.15)-1-.03*np.sin(an*11));s_=s_*(not os.environ.get('PLATE'));G=G*(1-s_[...,None])+hx('091126')*s_[...,None];m=ss(0,.0015,-el)[...,None];C_=C_*(1-m)+G*m
# ---- paint: two tones and a hard edge, light from upper left, cold rim from behind right
L=np.array([-.55,-.55,.63]);L/=np.linalg.norm(L);nl=(N@L)+(noise(60,41)-.5)*.045;B=np.array([.80,.35,.35]);B/=np.linalg.norm(B);rb=N@B;V=eye-Q;V/=np.linalg.norm(V,axis=2,keepdims=True);nv=(N*V).sum(2);ob=np.round(I[...,1]*97).astype(int)
def tone(c,a,b):o=np.zeros((H,W,3),np.float32)+hx(c[0]);o=np.where((nl>a)[...,None],hx(c[1]),o);return np.where((nl>b)[...,None],hx(c[2]),o)
T=np.zeros((H,W,3),np.float32);rock=tone(('1a1a36','2e2d56','4a487a'),.18,.66);vein=(np.abs(noise(9,51)-.5+.25*(noise(24,52)-.5))<.018)&(nl>-.1);rock=np.where(vein[...,None],hx('6a62a6'),rock)
sil=tone(('2c3c5c','7f97b8','e6f3ff'),.12,.70);dk=tone(('1d2a48','4c6590','a9c4e2'),.15,.74);cry=tone(('5a3fb4','4f8fe6','b4f0ff'),.05,.60);h2=(np.round(I[...,2]*89).astype(int)%3==0);cry=np.where(h2[...,None],tone(('6a34a8','a066e6','f0c8ff'),.05,.60),cry);gem=tone(('2f9ae0','6fe0ff','f2ffff'),-.1,.55)
for i,c in((1,rock),(2,dk),(3,sil),(4,cry),(5,gem)):T=np.where((k==i)[...,None],c,T)
T=np.where(((rb>.72)&(nv<.62)&(k>0)&(k<4))[...,None],hx('79b6ee'),T)
# crystals: a long inner streak of light
# seam: the crack that will open, burning blue between the claws
zc=1.05+.10*np.sin(Q[...,0]*5.2+1)+.07*np.sin(Q[...,0]*11.3);w=.026+.018*np.sin(Q[...,0]*7);sd=np.abs(Q[...,2]-zc)-w;zig=(k==1)
def br(x0,z0,dx,dz,n,s):# branch cracks, jagged
    r=np.random.RandomState(s);p=[(x0,z0)]
    for i in range(n):p.append((p[-1][0]+dx/n+r.uniform(-.06,.06),p[-1][1]+dz/n+r.uniform(-.06,.06)))
    d=np.full((H,W),9.,np.float32)
    for i,((a,b),(c,e)) in enumerate(zip(p,p[1:])):
        vx,vz=c-a,e-b;q=np.clip(((Q[...,0]-a)*vx+(Q[...,2]-b)*vz)/(vx*vx+vz*vz),0,1);d=np.minimum(d,np.hypot(Q[...,0]-a-q*vx,Q[...,2]-b-q*vz)-.020*(1-(i+q)/n))
    return d
for a_ in((-.45,1.1,-.25,.55,5,1),(.42,1.05,.20,.60,5,2),(.55,1.0,.25,-.55,5,3),(-.55,.95,-.05,-.55,5,4),(-.95,1.05,-.10,.35,4,5),(.98,1.0,.08,.35,4,6)):sd=np.minimum(sd,np.where(Q[...,1]<.2,br(*a_),9))
hot=ss(.004,-.004,sd)*zig;core=ss(.002,-.006,sd+.012)*zig;T=T*(1-hot[...,None])+hx('3fb6ff')*hot[...,None];T=T*(1-core[...,None])+hx('d8fbff')*core[...,None]
# ---- ink lines: outside thick, inside thinner, with a living width
idd=(k*1000+ob*97+np.round(I[...,2]*89).astype(int)).astype(np.float32)
def edges(a,th):gx_=np.abs(a[:,1:]-a[:,:-1]);gy_=np.abs(a[1:]-a[:-1]);e=np.zeros((H,W),np.uint8);e[:,1:]|=(gx_>th);e[1:]|=(gy_>th);return e
eo=edges(idd,.5);dpt=((Q-eye)@R[:,2]*-1).astype(np.float32);es=edges(k.astype(np.float32)*(al),.5)|edges(np.where(al,dpt,99),.35);en=np.zeros((H,W),np.uint8)
for c in range(3):en|=edges(N[...,c],.16)
en&=al.astype(np.uint8);wv=.55+.9*noise(38,61)
def ink(e,w):d=cv2.distanceTransform(1-e,cv2.DIST_L2,5);return ss(w*1.0+.9,w*1.0-.9,d/np.maximum(wv,.4))
ln=np.maximum(np.maximum(ink(es,5.2),ink(eo,3.6)),ink(en,1.7)*.92*(k!=5));T_=np.where(al[...,None],T,C_);mk=al.astype(np.float32);ln*=np.maximum(mk,cv2.GaussianBlur(mk,(0,0),2)>.02);X=T_*(1-ln[...,None])+hx('0a0c1e')*ln[...,None]
# soft light only right at the crack and gem
gl=np.maximum(hot,(k==5)*.8*ss(0,.5,nl+.3));X+=(cv2.GaussianBlur(gl,(0,0),16)*.45+cv2.GaussianBlur(gl,(0,0),60)*.35)[...,None]*hx('2a78c8')*(1-.4*hot[...,None])
r=np.random.RandomState(5)
for _ in range(0 if os.environ.get('PLATE') else 46):
    x,y,s=r.rand()*W,H*r.uniform(.12,.80),r.uniform(3,9);cv2.fillPoly(X,[np.array([[x,y-s*1.6],[x+s*.6,y],[x,y+s*1.6],[x-s*.6,y]],np.int32)],tuple(float(q) for q in hx(r.choice(['a9e6ff','cdb4ff','6fc4ff']))),cv2.LINE_AA)
o=cv2.resize(X.clip(0,1),(1080,1920),interpolation=cv2.INTER_AREA);cv2.imwrite(O,(o*255+.5).astype('uint8'))
