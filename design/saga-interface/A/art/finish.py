# painterly pass: 8-sector Kuwahara, soft bloom, fine grain
import sys,numpy as np
from PIL import Image,ImageFilter
def box(a,r):
    p=np.pad(a,((r+1,r),(r+1,r))+((0,0),)*(a.ndim-2),mode='edge').cumsum(0).cumsum(1)
    n=2*r+1;return (p[n:,n:]-p[:-n,n:]-p[n:,:-n]+p[:-n,:-n])/(n*n)
def paint(im,r=2,amt=.85):
    a=np.asarray(im,float)/255;L=a.mean(2);m=box(a,r);v=np.maximum(box(L*L,r)-box(L,r)**2,0)
    num=0;den=0
    for dy,dx in ((-r,-r),(-r,r),(r,-r),(r,r),(-r,0),(r,0),(0,-r),(0,r)):
        w=1/(1e-5+np.roll(v,(dy,dx),(0,1)))**2;num=num+np.roll(m,(dy,dx),(0,1))*w[...,None];den=den+w
    k=num/den[...,None];out=a*(1-amt)+k*amt;out[:6]=a[:6];out[-6:]=a[-6:];out[:,:6]=a[:,:6];out[:,-6:]=a[:,-6:];return out
def finish(src,dst,bloom=.22,r=2,contrast=1.0,q=90):
    im=Image.open(src);o=paint(im,r);i8=Image.fromarray((o.clip(0,1)*255).astype('uint8'))
    if bloom:
        hi=np.asarray(i8,float)/255;hi=np.clip(hi-.55,0,1)/.45;b=np.asarray(Image.fromarray((hi*255).astype('uint8')).filter(ImageFilter.GaussianBlur(18)),float)/255
        o=1-(1-o)*(1-b*bloom*np.array([1,.72,.42]))
    if contrast!=1:
        o=o.clip(0,1);L=o.mean(2,keepdims=True);sat=.74+.42*np.clip(L*1.5-.1,0,1) if contrast>1.5 else 1.25;o=(L+(o-L)*sat).clip(0,1)
        o=o**np.array([contrast,contrast*(1.0 if contrast>1.5 else 1.09),contrast*(.985 if contrast>1.5 else 1.02)])*(1.42 if contrast>1.5 else 1.15)
        o=np.where(o>.72,.72+.28*(1-np.exp(-(o-.72)/.28)),o)
    if 'path' in dst:
        h,w=o.shape[:2];yy,xx=np.mgrid[:h,:w]/2.;g=np.exp(-((xx-215)/125)**2-((yy-322)/(62+0*yy))**2)*np.clip((345-yy)/14,0,1)
        o=1-(1-o.clip(0,1))*(1-g[...,None]*np.array([.62,.40,.23]))
    o=o+np.random.default_rng(3).normal(0,.008,o.shape[:2])[...,None]
    Image.fromarray((o.clip(0,1)*255).astype('uint8')).save(dst,quality=q,subsampling=0)
if __name__=='__main__':
    finish(sys.argv[1],sys.argv[2],float(sys.argv[3]),2,float(sys.argv[4]))
