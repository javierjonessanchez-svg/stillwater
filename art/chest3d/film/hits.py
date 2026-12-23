# The impact drawings, made from the very shot before and after the hit: same camera, same chest, torn into ink.
# python hits.py framesdir fire.npz before after [sheet.png]    -> impact/out/film/1a..4b.webp
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));FR,FN,B4,AF=sys.argv[1:5];SH=sys.argv[5] if len(sys.argv)>5 else None;W=720
sys.argv=['comp.py',FR,FN,'/tmp/none' if 0 else os.path.dirname(FN)+'/x','',str(W)];sys.path[:0]=[HERE,HERE+'/../../impact']
import comp,impact as I,cv2,numpy as np
from PIL import Image
def layers(f):
    comp.CAP={};fr=comp.frame(int(f));c=comp.CAP;z=lambda a:cv2.resize(a.astype(np.float32),(I.W,I.H),interpolation=cv2.INTER_CUBIC)
    lum=c['X']@np.array([.45,.45,.10],np.float32);return dict(L=z(lum),A=z(c['A']).clip(0,1),fr=z(c['fr']).clip(0,1),V=z(c['V']),f=c['seam'],cr=z(c['cr']))
ss=I.ss
def chest(l,cut):# big planes: only the brightest paint stays white, so half the chest is solid black
    t=ss(cut-.02,cut+.02,cv2.GaussianBlur(l['L'],(0,0),1.6));t=np.maximum(t,ss(.35,.5,l['cr']));return t,(l['A']>.5).astype(np.float32)
def fire(l,inv):# flame as nested flat shapes
    V=l['V'];c=(V>.02).astype(np.float32)*(1-l['fr']);t=np.where(V>.52,0. if inv else 1.,np.where(V>.40,1. if inv else 0.,np.where(V>.24,0. if inv else 1.,1. if inv else 0.)));return t.astype(np.float32),c
def rim(t,c,col,w=6):o=I.line(t,c,w);return np.where(o>0,col,t).astype(np.float32),np.maximum(c,o)
b,a=layers(B4),layers(AF);S={}
UP=[(-52,17,1),(-24,8,1),(-84,5,1),(-112,8,1),(-146,4,1),(12,5,1),(40,4,1),(118,9,1),(158,5,1)] # mostly up and to the right
for k in(0,1):
    n='ab'[k]
    t,c=rim(*chest(b,.23),0.);S['1'+n]=lambda t=t,c=c,k=k:I.ink(t,c,b['f'],111+k,UP,tear=.52,pull=.07,clear=.15)
    t2,c2=chest(a,.36);q=I.over((t2,c2),fire(a,True));q=rim(*q,1.);S['2'+n]=lambda q=q,k=k:I.ink(*q,a['f'],131+k,[(x+14,w*.8,v) for x,w,v in UP],invert=True,tear=.50,pull=.05,clear=.17)
    t3,c3=chest(a,.23);q3=I.over(rim(t3,c3,0.),fire(a,False));fx,fy=a['f'];r=I.rocks([(fx-.50,fy-.20,.060),(fx+.34,fy-.30,.050),(fx+.38,fy+.02,.034),(fx-.40,fy-.44,.036),(fx+.20,fy-.46,.026)],21+k);S['3'+n]=lambda q=I.over(q3,r),k=k:I.ink(*q,a['f'],151+k,[(-20,9,1),(-158,7,1),(-136,4,1),(28,5,1),(150,7,1),(90,8,1)],tear=.44,pull=.035,clear=.34)
def thin(l):# only a few open lines left on the paper
    g=lambda m,w:cv2.dilate(m,np.ones((w,w)))-cv2.erode(m,np.ones((5,5)));e=np.maximum(g((l['A']>.5).astype(np.float32),13),g(cv2.morphologyEx((cv2.GaussianBlur(l['L'],(0,0),3.0)>.27).astype(np.float32),cv2.MORPH_OPEN,np.ones((9,9))),7)*(l['A']>.5));V=l['V']
    e=np.maximum(e*(1-(1-l['fr'])*(V>.02)),(g((V>.02).astype(np.float32),13)+g((V>.40).astype(np.float32),7))*(1-l['fr']*(l['A']>.5)));n=cv2.resize(np.random.RandomState(4).rand(60,34).astype(np.float32),(I.W,I.H),interpolation=cv2.INTER_CUBIC);return 1-ss(.4,.6,cv2.GaussianBlur((e>.5)*(n>.20).astype(np.float32),(0,0),1.6))
S['4a']=lambda:np.minimum(thin(a),1-I.rocks([(a['f'][0]+x,a['f'][1]+y,s) for x,y,s in((-.42,-.30,.030),(.30,-.42,.036),(.40,-.16,.024),(-.30,-.52,.022),(.10,-.60,.028))],33)[1])
o=HERE+'/../../impact/out/film';os.makedirs(o,exist_ok=True);R={}
for k in sorted(S):
    v=cv2.resize(S[k]().astype(np.float32),(1080,1920),interpolation=cv2.INTER_AREA);im=Image.fromarray((v.clip(0,1)*255).astype('uint8'));im.convert('RGB').save(f'{o}/{k}.webp',quality=75,method=4);R[k]=im;print(k,round(float(v.mean()),2),flush=True)
if SH:
    s=Image.new('RGB',(3*550,960),'#777');[s.paste(R[k].resize((540,960)),(i*550,0)) for i,k in enumerate(('1a','2b','4a'))];s.save(SH)
