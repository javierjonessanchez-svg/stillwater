s=open('art.py').read()
def R(a,b,n=1):
    global s; assert a in s,a[:60]; s=s.replace(a,b)
# softer rims, warmer mist
R("e=np.clip(m-blur(sh,1.6),0,1)\n            c=c+(e*rim*(.25+s.g))","e=np.clip(m-blur(sh,1.6),0,1)*(.25+1.1*s.tex)\n            c=c+(e*rim*.62*(.12+s.g))")
R("Scene('#17110e','#7b6350','#f0cf9d',262,236,215,seed=11,cloud=.34)","Scene('#18110f','#7a5f52','#f6cfa0',256,250,205,seed=11,cloud=.34)")
R("hz(.34,.56),(170,320),.92,rim=.9,rd=(1.6,-.4),tex=.10","hz(.13,.5),(150,330),.8,rim=.55,rd=(1.6,-.4),tex=.045")
R("hz(.26,.5),(190,350),.9,rim=.9,rd=(-1.6,-.4),tex=.10","hz(.09,.45),(170,360),.8,rim=.55,rd=(-1.6,-.4),tex=.045")
R("(118,-9),(126,30),(108,72),(131,104),(122,150),(143,196),(136,236),(158,280),(176,330),(184,420)","(176,-9),(168,24),(150,58),(163,92),(146,132),(158,176),(143,222),(158,276),(178,330),(186,420)")
R("Scene('#4a3829','#b39470','#f7dfb2'","Scene('#4b362b','#b8927a','#fbdfb6'")
R("(116,84),(140,92),(156,118),(170,158)","(118,96),(142,104),(158,126),(172,160)")
R("Scene('#1a1310','#8a6d55','#f2cd98'","Scene('#1a1210','#8b6858','#f8cf9c'")
R("(8+(Y-650)*.10)","(8+np.clip(Y-650,0,None)*.10)")
R("Scene('#1d1511','#8d6f55','#f8d9a6'","Scene('#1e1411','#8f6a58','#fbd8a8'")
R("Scene('#1d1014','#8c5562','#f6cda6',206,214,235","Scene('#1c0e10','#7f4650','#f7c49c',212,206,215")
# staff knots grow out of the wood
i=s.index("    for x,y,q in((166.5,352"); j=s.index("\n",i); s=s[:i]+"    for x,y,q in((169.5,352,9),(168.6,268,8.7),(166.4,186,7.8)):\n        for t in range(-16,17): m.disc(x+(1.5 if y==268 else -1.4)*math.cos(t/16*1.57),y+t*.8,q*(.72+.28*math.cos(t/16*1.57)))"+s[j:]
# cedar tiers instead of round balls
i=s.index("def leafy("); j=s.index("def leaf(")
s=s[:i]+'''def pad(m,x,y,w,h,r):   # one cedar tier: domed above, nearly flat and ragged below
    P=[]; n=22; bump=[r.uniform(.72,1.12) for _ in range(n+1)]
    for i in range(n+1): t=i/n; P.append((x-w/2+w*t,y-h*math.sin(math.pi*t)**.62*bump[i]))
    for i in range(1,12): t=1-i/12; P.append((x-w/2+w*t,y+h*.16*r.uniform(-.4,1.2)*math.sin(math.pi*t)))
    P=spline(P,1,True); m.poly(P)
    for _ in range(int(w*3.0)):
        q=r.choice(P); up=q[1]<y-h*.1; a=(-math.pi/2+r.gauss(0,.8)) if up else r.gauss(0,.9)+(0 if q[0]>x else math.pi); L=r.uniform(1.3,3.3)
        leaf(m,q[0]+math.cos(a)*L*.55,q[1]+math.sin(a)*L*.55,L,a)
def leafy(m,x,y,rx,ry,n,seed,size=None):
    r=random.Random(seed)
    for dx,dy,w,h in[(-.05,.42,1.75,.62),(-.62,.12,.95,.55),(.60,.20,1.0,.6),(.08,-.02,1.5,.75),(-.34,-.34,.95,.55),(.42,-.30,.92,.55),(.02,-.62,.95,.55)]:
        pad(m,x+(dx+r.uniform(-.09,.09))*rx,y+(dy+.12+r.uniform(-.07,.07))*ry,w*rx*r.uniform(.9,1.1),h*ry*r.uniform(.9,1.15),r)
'''+s[j:]
for a,b in(("34,13,(58,478,60,37)","46,14,(58,474,64,42)"),("34,13,(334,474,58,37)","46,14,(336,468,62,42)"),("33,13,(62,322,62,39)","44,14,(58,322,68,46)"),("33,13,(322,322,66,39)","44,14,(326,318,70,46)"),("35,13,(98,204,62,41)","46,14,(94,196,68,46)"),("33,13,(296,204,62,41)","44,14,(300,200,68,46)"),("40,17,(196,128,74,50)","56,20,(197,122,84,58)")): R(a,b)
R("[(168,540),(160,580),(162,620),(152,654)","[(158,535),(148,580),(150,620),(142,654)"); R("(244,656),(234,620),(236,580),(226,540)]","(254,656),(246,620),(248,580),(236,535)]")
R("w=38+(13-38)*t**.8","w=46+(14-46)*t**.8")
# one main vein that branches, not parallel wires
i=s.index("    for j in range(7):\n        o=(j-3)*.115"); j=s.index("    for a,b in(((196,642)",i)
s=s[:i]+'''    def path(a,b,o0,o1,j):
        L=[]
        for i in range(a,b,2):
            t=i/len(P); w=46+(14-46)*t**.8; dx,dy=P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]; d=math.hypot(dx,dy) or 1; u=(i-a)/(b-a); oo=o0+(o1-o0)*u**.7+.05*math.sin(i*.075+j*2.1)+.022*math.sin(i*.27+j); L.append((P[i][0]-dy/d*w*oo,P[i][1]+dx/d*w*oo))
        return L
    v.tube(path(0,int(end*1.13),0,.02,0),5.2,.6,wob=.35,seed=1,pw=1.2)
    for j,(a,b,o,w) in enumerate([(.10,.42,-.36,2.2),(.16,.55,.34,2.4),(.30,.62,-.3,1.9),(.42,.80,.36,1.9),(.55,.86,-.34,1.6),(.70,1.02,.32,1.4),(.24,.40,.42,1.2),(.62,.76,-.42,1.0)]): v.tube(path(int(a*end),int(b*end),0,o,0 if j<0 else 0),w,.3,wob=.4,seed=j+5)
'''+s[j:]
R("[a,((a[0]+b[0])/2+5,(a[1]+b[1])/2-3),b],1),2.0,.3","[a,((a[0]*1.3+b[0]*.7)/2,(a[1]+b[1])/2+5),((a[0]*.5+b[0]*1.5)/2,(a[1]*.4+b[1]*1.6)/2-2),b],1),3.0,.3")
# glow in Wisdom's leaves, on the undersides
R("d=r.uniform(.72,1.08); px,py=x+math.cos(a)*rx*d,y+math.sin(a)*ry*d","d=r.uniform(.35,.98); px,py=x+math.cos(a)*rx*d,y+math.sin(a)*ry*.62*d+8")
R("if r.random()<.25+.75*(math.sin(a)+1)/2: leaf(lv,","if math.hypot(px-x,(py-y)*1.6)>34 and r.random()<.2+.8*(math.sin(a)+1)/2: leaf(lv,")
R("L=lv.a(); s.add(blur(L,7)","L=lv.a()*tm; s.add(blur(L,7)")
# light mode: more day in it
R("f1=(np.clip(ss(-4,66,d+(s.fn-.5)*34),0,1)*near)[...,None]; s.im=s.im*(1-f1)+hexc('#fff7e8')*f1","f1=(np.clip(ss(-4,66,d+(s.fn-.5)*34),0,1)*near)[...,None]; s.im=s.im*(1-f1)+hexc('#fff7e8')*f1\n        e4=rough([(-12,716),(60,738),(150,752),(240,744),(320,726),(402,700)],.06,51); m4=M().poly(e4+[(402,850),(-12,850)]).a()[...,None]; g4=(1-ss(705,800,Y)*.35)[...,None]; s.im=s.im*(1-m4)+(hexc('#f3d9b4')*g4+hexc('#fff3dd')*(1-g4))*m4")
R("Scene('#eac79b','#f8dfb6','#fff6dc'","Scene('#f0b98a','#fbd9ab','#fff8e2'")
R("if __name__=='__main__':","if __name__=='__main__':\n    import json; json.dump({k:[[round(a,1) for a in p] for p in v] for k,v in step_pts().items()},open('steps.json','w'))")
open('art.py','w').write(s)
