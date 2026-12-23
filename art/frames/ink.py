# Extra impact drawings made from our own drawings. python ink.py drawing.png mask.png out.png kind [cx cy]
# kind: burst (heavy, whole object, strokes round it) | night (the same, white on black) | shape (black shape on flat colour, lit lines) | thin | heavy (pen lines on white) | rush (heavy, torn outward from cx,cy)
import sys,cv2,numpy as np
A,M,O,kind=sys.argv[1:5];T=2;im=cv2.imread(A);im=(cv2.resize(im,(1080,1908),interpolation=cv2.INTER_AREA) if im.shape[1]>1080 else im).astype(np.float32)/255;GR=cv2.cvtColor((im*255).astype(np.uint8),cv2.COLOR_BGR2GRAY);H,W=im.shape[:2];m=(cv2.imread(M,0)>127).astype(np.uint8) if M!='-' else (GR<127).astype(np.uint8);sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
n,l,s,_=cv2.connectedComponentsWithStats(m,8);m=(l==1+s[1:,4].argmax()).astype(np.uint8) if M!='-' else m
if M!='-':m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)));c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=cv2.contourArea);m[:]=0;cv2.drawContours(m,[c],-1,1,-1)
up=lambda x:cv2.resize(x.astype(np.float32),(W*T,H*T),interpolation=cv2.INTER_CUBIC);v=up(im.max(2)).clip(0,1);INK=cv2.cvtColor((im*255).astype(np.uint8),cv2.COLOR_BGR2HSV)[...,1].mean()<5;G=lambda x,k:cv2.GaussianBlur(x,(0,0),k*T);body=G(up(m),1.2)>.5;edge=lambda w:cv2.dilate(body.astype(np.uint8),cv2.getStructuringElement(2,(w,w)))>body
v=np.log(v+.06);line=(G(v,5)-G(v,1.4));lit=G(v,1.4)-G(v,9)
Y,X=np.mgrid[0:H*T,0:W*T].astype(np.float32);cx,cy=(float(sys.argv[5])*T,float(sys.argv[6])*T) if len(sys.argv)>5 else (W*T/2,H*T*.6);R=np.hypot(X-cx,Y-cy);th=np.arctan2(Y-cy,X-cx)
rng=np.random.default_rng(7)
def rays(n,inner,seed,wide):# tapering pen strokes flying outward
    g=np.random.default_rng(seed);o=np.zeros((H*T,W*T),np.uint8)
    for _ in range(n):
        t=g.uniform(-np.pi,np.pi);r0=inner*T*g.uniform(.8,1.7);r1=r0+T*g.uniform(120,900)*(.5+abs(np.sin(t)));w=wide*T*g.uniform(.3,1)**2;d=np.array([np.cos(t),np.sin(t)]);p=np.array([-d[1],d[0]]);b=g.uniform(-.04,.04)
        q=[d*r0,d*(r0+(r1-r0)*.6)+p*(w+b*r1),d*r1+p*b*r1*1.6,d*(r0+(r1-r0)*.6)-p*(w-b*r1)];cv2.fillPoly(o,[(np.array(q)*8+[cx*8,cy*8]).astype(np.int32)],255,cv2.LINE_AA,3)
    return o>127
def clean(b,k):n,l,s,_=cv2.connectedComponentsWithStats(b.astype(np.uint8),8);keep=s[:,4]>=k;keep[0]=False;return keep[l]
if kind=='shape':
    COL=sys.argv[7] if len(sys.argv)>7 else 'ffcc21';col=np.array([int(COL[j:j+2],16)/255 for j in(4,2,0)],np.float32);hz=H*T*.553;gnd=(Y>hz+T*(6*np.sin(X/(90*T))+4*np.sin(X/(37*T))));blk=body|gnd;L=(clean((lit>.30)&body,60*T*T)|clean((lit>.42)&gnd&~body&(Y>hz+12*T),160*T*T))|(cv2.dilate(body.astype(np.uint8),np.ones((9,9)))>body)&gnd;o=np.where((blk&~L)[...,None],np.array([.03,.02,.05],np.float32),col)
    if len(sys.argv)>8:# our drop, glowing where the lock's stone is
        r=float(sys.argv[8])*T;t=np.linspace(0,2*np.pi,90);o=np.ascontiguousarray(o);dk=(.03,.02,.05);cv2.circle(o,(int(cx),int(cy)),int(r*2.1),dk,-1,16);[cv2.circle(o,(int(cx),int(cy)),int(r*k),col.tolist(),max(2,int(r*w)),16) for k,w in((1.9,.12),(1.45,.09))];cv2.fillPoly(o,[np.stack([cx+r*.78*np.sin(t)*np.sin(t/2)**1.3,cy-r*np.cos(t)],1).astype(np.int32)],col.tolist(),16)
else:
    if kind=='thin':b=clean((line>.17)&body,22*T*T)|edge(5)
    else:b=clean((line>.10)&body,30*T*T)|((G(v,2.2)<np.quantile(v[body],float(sys.argv[10]) if len(sys.argv)>10 else .36))&body)|edge(13)
    if INK:b=v<np.log(.56)
    if kind=='rush':
        q=cv2.warpPolar(b.astype(np.float32),(1400,2880),(cx,cy),float(R.max()),cv2.WARP_POLAR_LINEAR);nz=cv2.GaussianBlur(rng.random((2880,1400)).astype(np.float32),(0,0),sigmaX=26,sigmaY=2.2);nz=(nz-nz.mean())/nz.std();k=np.zeros((1,121),np.float32);k[0,60:]=np.linspace(0,1,61);k/=k.sum();s_=cv2.filter2D(q,-1,k[:,::-1]);q=((s_+.13*nz)>.40).astype(np.float32);b=cv2.warpPolar(q,(W*T,H*T),(cx,cy),float(R.max()),cv2.WARP_POLAR_LINEAR|cv2.WARP_INVERSE_MAP)>.5;b=clean(b,40*T*T)|(rays(120,300,3,11)&~(body|b))
    if kind in('burst','night'):b=b|(rays(150,float(sys.argv[9])/T if len(sys.argv)>9 else 430,5,13)&~body)# the object stays whole, strokes fly in from the edges
    o=np.where(b[...,None],0.,1.)*np.ones(3)
    if kind=='night':o=1-o
cv2.imwrite(O,(cv2.GaussianBlur(o.astype(np.float32),(0,0),.6)*255).round().astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96])# double size, like every drawing
