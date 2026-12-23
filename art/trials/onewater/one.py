# One body of water: every splash, finger and creature is poured into the same field, then drawn once with one light and one line.
import numpy as np,cv2,sys
from numba import njit,prange
@njit(parallel=True,fastmath=True,cache=True)
def pour(V,P,R,lo,h):# add round blobs (soft) to the field; slabs in parallel along x
    nx,ny,nz=V.shape
    for sl in prange(16):
        x0=sl*nx//16;x1=(sl+1)*nx//16
        for k in range(len(P)):
            r=R[k]*2.;cx=(P[k,0]-lo[0])/h;rr=r/h
            a=max(x0,int(cx-rr));b=min(x1,int(cx+rr)+2)
            if a>=b:continue
            cy=(P[k,1]-lo[1])/h;cz=(P[k,2]-lo[2])/h;y0=max(0,int(cy-rr));y1=min(ny,int(cy+rr)+2);z0=max(0,int(cz-rr));z1=min(nz,int(cz+rr)+2);q=1/(rr*rr)
            for i in range(a,b):
                for j in range(y0,y1):
                    d=(i-cx)**2+(j-cy)**2
                    if d*q>=1:continue
                    for l in range(z0,z1):
                        t=(d+(l-cz)**2)*q
                        if t<1:V[i,j,l]+=(1-t)**2*(1-t)
@njit(fastmath=True)
def tri(V,x,y,z):
    nx,ny,nz=V.shape
    if x<0 or y<0 or z<0 or x>=nx-1 or y>=ny-1 or z>=nz-1:return 0.
    i,j,k=int(x),int(y),int(z);a,b,c=x-i,y-j,z-k
    return ((V[i,j,k]*(1-c)+V[i,j,k+1]*c)*(1-b)+(V[i,j+1,k]*(1-c)+V[i,j+1,k+1]*c)*b)*(1-a)+((V[i+1,j,k]*(1-c)+V[i+1,j,k+1]*c)*(1-b)+(V[i+1,j+1,k]*(1-c)+V[i+1,j+1,k+1]*c)*b)*a
@njit(parallel=True,fastmath=True,cache=True)
def look(V,lo,h,C,cR,cU,cf,w,hh,F,iso,near,far,zmax):# depth of the first surface, its normal, how much water is behind it
    D=np.full((hh,w),1e6,np.float32);N=np.zeros((hh,w,3),np.float32);T=np.zeros((hh,w),np.float32);st=h*.9
    for y in prange(hh):
        for x in range(w):
            u=(x-w/2)/F;v=-(y-hh/2)/F;dx=cf[0]+u*cR[0]+v*cU[0];dy=cf[1]+u*cR[1]+v*cU[1];dz=cf[2]+u*cR[2]+v*cU[2];L=np.sqrt(dx*dx+dy*dy+dz*dz);t0=near;t1=far
            for a in range(3):
                d=(dx,dy,dz)[a];s=(V.shape[a]-1)*h
                if abs(d)<1e-9:continue
                p=(lo[a]-C[a])/d;q=(lo[a]+s-C[a])/d
                if p>q:p,q=q,p
                t0=max(t0,p);t1=min(t1,q)
            if t0>=t1:continue
            t=t0;dt=st/L;hit=False;pv=0.;th=0.
            while t<t1:
                g=tri(V,(C[0]+dx*t-lo[0])/h,(C[1]+dy*t-lo[1])/h,(C[2]+dz*t-lo[2])/h)
                if g>iso:
                    if not hit:
                        hit=True;tt=t-dt*(g-iso)/max(g-pv,1e-6);D[y,x]=tt;X=(C[0]+dx*tt-lo[0])/h;Y=(C[1]+dy*tt-lo[1])/h;Z=(C[2]+dz*tt-lo[2])/h;e=1.2
                        a=tri(V,X-e,Y,Z)-tri(V,X+e,Y,Z);b=tri(V,X,Y-e,Z)-tri(V,X,Y+e,Z);c=tri(V,X,Y,Z-e)-tri(V,X,Y,Z+e);m=np.sqrt(a*a+b*b+c*c)+1e-9;N[y,x,0]=a/m;N[y,x,1]=b/m;N[y,x,2]=c/m
                    th+=st
                    if th>1.2:break
                pv=g;t+=dt
            T[y,x]=th
    return D,N,T
