# Redraws one guide frame at a time as a clean full-size drawing: flat colour areas with sharp smooth edges, ink kept dark and crisp.
# python redraw.py guidedir outdir "i i i" [scale]
import sys,cv2,numpy as np
cv2.setNumThreads(1);K=2.25
def shock(im,n=9,s=2.2,ss_=3.2,w=.55):# sweep every edge to its middle, along the direction it runs, so lines stay whole
    k=int(ss_*4)|1
    for _ in range(n):
        g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);e=cv2.cornerEigenValsAndVecs(g,k,3);x,y=e[...,2],e[...,3];gb=cv2.GaussianBlur(g,(0,0),s)
        xx=cv2.Sobel(gb,cv2.CV_32F,2,0,ksize=3);xy=cv2.Sobel(gb,cv2.CV_32F,1,1,ksize=3);yy=cv2.Sobel(gb,cv2.CV_32F,0,2,ksize=3);v=(x*x*xx+2*x*y*xy+y*y*yy)[...,None]
        q=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3));a=np.clip(np.abs(v)*220,0,1)*w;im=im*(1-a)+np.where(v<0,cv2.dilate(im,q),cv2.erode(im,q))*a
    return im
def cel(b):# fire painted in flat steps: pale heart, yellow, orange
    B,G,R=b[...,0],b[...,1],b[...,2];st=lambda a,c,x:np.clip((x-a)/(c-a),0,1);m=(st(.84,.93,R)*st(.50,.57,G)*st(.10,.20,R-B))[...,None]
    y=np.array([.07,.75,1.],np.float32);p=np.array([.60,.98,1.],np.float32);o=np.array([.03,.47,1.],np.float32)
    k=st(.62,.66,cv2.GaussianBlur(G,(0,0),1.2))[...,None];h=st(.33,.38,cv2.GaussianBlur(B,(0,0),1.2))[...,None];c=o*(1-k)+y*k;c=c*(1-h)+p*h;return b*(1-m)+c*m
def redraw(im,n1=5,n2=6,reach=3.2):
    ink=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)[...,1].mean()<25;im=im.astype(np.float32)/255;h,w=im.shape[:2];W,H=int(round(w*K/2))*2,int(round(h*K/2))*2
    if ink:# pure ink: grow it, smooth the edge, cut it hard
        g=cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(W*2,H*2),interpolation=cv2.INTER_CUBIC);g=cv2.GaussianBlur(g,(0,0),1.5);t=np.clip((g-.5)/.06+.5,0,1);return cv2.cvtColor(cv2.resize(t,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_GRAY2BGR)
    im=cv2.bilateralFilter(im,5,.07,2);b=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1);b=shock(cel(shock(b,n1,ss_=reach)),n2,ss_=reach);b=cv2.bilateralFilter(b.astype(np.float32),7,.06,3);return cv2.GaussianBlur(b,(0,0),.55)
if __name__=='__main__':
    GD,OD=sys.argv[1:3]
    for i in sys.argv[3].split():
        o=redraw(cv2.imread(f'{GD}/{int(i)+1:03d}.png'));cv2.imwrite(f'{OD}/{int(i):03d}.png',(o.clip(0,1)*255+.5).astype('uint8'))
