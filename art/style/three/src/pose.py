from lib import *
X,Y,Z=np.eye(3)
def posed(who):
    g=Glb(SC+f'gen/out/{who}.glb');man=who=='man'
    g.rot('Hips',axis(Z,3.5)@axis(Y,-4));g.move('Hips',np.array([.018,0,0]))
    g.rot('Spine',axis(Z,-3)@axis(X,-1));g.rot('Spine1',axis(Z,-3)@axis(Y,-2));g.rot('Spine2',axis(Z,-1)@axis(X,-2)@axis(Y,-3))
    g.rot('Neck',axis(X,3)@axis(Y,-6)@axis(Z,1.5));g.rot('Head',axis(Y,-9)@axis(Z,3.0)@axis(X,1))
    w=1 if man else .55;snap=g.M.copy()
    def legs(bend):
        for S in('Left','Right'):
            if S=='Left': up=np.array([.05*w,-1,.0]);lo=np.array([.03,-1,-.05]);ft=np.array([.42,0,1])
            else: up=np.array([-.20*w-.02,-1,bend]);lo=np.array([-.10*w,-1,-.06-bend*.4]);ft=np.array([-.55,0,1])
            g.aim(S+'UpLeg',S+'Leg',up);g.aim(S+'Leg',S+'Foot',lo)
            rest=g.R0[g.idx[S+'ToeBase']][:3,3]-g.R0[g.idx[S+'Foot']][:3,3];pit=rest[1]/np.linalg.norm(rest);h=norm(ft)*math.sqrt(1-pit*pit)
            g.aim(S+'Foot',S+'ToeBase',np.array([h[0],pit,h[2]]));g.aim(S+'ToeBase',S+'Toe_End',np.array([ft[0],-.02,ft[2]]))
        return g.pos('RightToeBase')[1]-g.pos('LeftToeBase')[1]
    r=[]
    for b in np.linspace(.02,.40,20):g.M[:]=snap;r.append((abs(legs(b)),b))
    g.M[:]=snap;b=min(r)[1];legs(b);print(who,'relaxed knee bend',round(b,2),'foot height gap mm',round(min(r)[0]*1000,1))
    def frame(S):
        k=norm(g.pos(S+'HandMiddle1')-g.pos(S+'Hand'));side=norm(g.pos(S+'HandIndex1')-g.pos(S+'HandPinky1'));n=np.cross(k,side)*(1 if S=='Left' else -1);return k,side,norm(n-k*(n@k))
    def twist(S,palm):
        k,_,n=frame(S);t=norm(palm-k*(palm@k));return k,math.degrees(math.atan2(np.cross(n,t)@k,n@t))
    def hand(S,d,palm):
        g.aim(S+'Hand',S+'HandMiddle1',d);k,a=twist(S,palm);g.rot(S+'ForeArm',axis(g.pos(S+'Hand')-g.pos(S+'ForeArm'),a*.55))
        g.aim(S+'Hand',S+'HandMiddle1',d);k,a=twist(S,palm);g.rot(S+'Hand',axis(k,a))
    # palm sign check: fingertips of the relaxed rest hand lie on the palm side
    def curl(S,f,a):
        _,side,n=frame(S)
        sg=1 if np.cross(side,g.pos(S+'HandMiddle1')-g.pos(S+'Hand'))@n>0 else -1
        for i,x in enumerate(a):g.rot(f'{S}Hand{f}{i+1}',axis(side,sg*x))
    g.rot('RightShoulder',axis(Z,2)@axis(Y,4));g.rot('LeftShoulder',axis(Z,2))
    out=.34 if man else .22
    g.aim('RightArm','RightForeArm',np.array([-out-.08,-1,-.10]));g.aim('RightForeArm','RightHand',np.array([-.52,-.30,.86]))
    hand('Right',np.array([-.42,-.12,.9]),np.array([1,0,.35]))
    g.aim('LeftArm','LeftForeArm',np.array([out,-1,-.12]));g.aim('LeftForeArm','LeftHand',np.array([.10,-1,.26]))
    hand('Left',np.array([.0,-1,.22]),np.array([-1,0,-.35]))
    for f,a in(('Index',(10,14,8)),('Middle',(15,18,10)),('Ring',(19,22,12)),('Pinky',(22,24,12))):curl('Left',f,a)
    for f,a in(('Index',(58,82,40)),('Middle',(64,84,42)),('Ring',(68,84,42)),('Pinky',(70,82,42))):curl('Right',f,a)
    def thumb(S,seq):
        for i,(an,sw) in enumerate(seq):
            k,side,n=frame(S);sg=1 if np.cross(side,k)@n>0 else -1;g.rot(f'{S}HandThumb{i+1}',axis(side,sg*an)@axis(n,(1 if S=='Left' else -1)*sw))
    thumb('Right',((38,6),(12,26),(10,34)));thumb('Left',((6,20),(4,6),(4,6)))
    return g
