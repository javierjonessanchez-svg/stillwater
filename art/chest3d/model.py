# Volcanic chest, built from nothing in Blender. python model.py out_prefix lid_degrees width samples [cam]
import bpy,sys,math,random
from math import sin,cos,pi,radians
from mathutils import Vector,Matrix,Euler
out,deg,W,SPP=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);cam_name=sys.argv[5] if len(sys.argv)>5 else 'hero'
random.seed(7);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
def link(o,parent=None):
    sc.collection.objects.link(o)
    if parent:o.parent=parent
    return o
def mesh(name,V,F,mat,parent=None,bevel=0,smooth=False,seg=2):
    m=D.meshes.new(name);m.from_pydata(V,[],F);m.validate();m.update();o=link(D.objects.new(name,m),parent);m.materials.append(mat)
    if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE'
    if smooth:
        for p in m.polygons:p.use_smooth=True
    return o
# ---- materials
def nodes(name):
    m=D.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();return m,t,lambda k,**a:(lambda n:[setattr(n,x,y) for x,y in a.items()] and n or n)(t.nodes.new(k)),t.links.new
def ramp(n,stops):
    r=n.color_ramp;r.elements[0].position,r.elements[0].color=stops[0][0],(*stops[0][1],1);r.elements[1].position,r.elements[1].color=stops[-1][0],(*stops[-1][1],1)
    for p,c in stops[1:-1]:e=r.elements.new(p);e.color=(*c,1)
def stone():
    m,t,N,L=nodes('stone');o=N('ShaderNodeOutputMaterial');tc=N('ShaderNodeTexCoord');wn=N('ShaderNodeTexNoise');wn.inputs['Scale'].default_value=2.2;wn.inputs['Detail'].default_value=6
    mx=N('ShaderNodeVectorMath',operation='MULTIPLY_ADD');mx.inputs[1].default_value=(.2,.2,.2);L(tc.outputs['Object'],wn.inputs['Vector']);L(wn.outputs['Color'],mx.inputs[0]);L(tc.outputs['Object'],mx.inputs[2])
    def vor(sc,feat='DISTANCE_TO_EDGE'):v=N('ShaderNodeTexVoronoi',feature=feat);v.inputs['Scale'].default_value=sc;L(mx.outputs[0],v.inputs['Vector']);return v
    big,small,cell=vor(2.3),vor(7.5),vor(2.3,'F1')
    # plates: wide flat tops, steep cracks
    def edge(v,a,b):r=N('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');r.inputs['From Min'].default_value=a;r.inputs['From Max'].default_value=b;L(v.outputs['Distance'],r.inputs['Value']);return r
    eb,es=edge(big,.0,.075),edge(small,0,.05)
    fine=N('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=16;fine.inputs['Detail'].default_value=9;fine.inputs['Roughness'].default_value=.66;L(tc.outputs['Object'],fine.inputs['Vector'])
    ridge=N('ShaderNodeTexNoise');ridge.inputs['Scale'].default_value=4.5;ridge.inputs['Detail'].default_value=7;L(mx.outputs[0],ridge.inputs['Vector'])
    def math_(op,a,b=None,c=None):
        n=N('ShaderNodeMath',operation=op)
        for i,x in enumerate((a,b,c)):
            if x is None:continue
            if isinstance(x,(int,float)):n.inputs[i].default_value=x
            else:L(x,n.inputs[i])
        return n.outputs[0]
    sep=N('ShaderNodeSeparateColor');L(cell.outputs['Color'],sep.inputs[0])
    h=math_('ADD',math_('MULTIPLY',eb.outputs[0],math_('MULTIPLY_ADD',sep.outputs[0],.045,.035)),math_('ADD',math_('MULTIPLY',es.outputs[0],.004),math_('ADD',math_('MULTIPLY',fine.outputs[0],.0),math_('MULTIPLY',ridge.outputs[0],.014))))
    dp=N('ShaderNodeDisplacement');dp.inputs['Midlevel'].default_value=.09;dp.inputs['Scale'].default_value=1;L(h,dp.inputs['Height']);L(dp.outputs[0],o.inputs['Displacement'])
    # lava only in some cracks
    lm=N('ShaderNodeTexNoise');lm.inputs['Scale'].default_value=1.15;lm.inputs['Detail'].default_value=2;L(tc.outputs['Object'],lm.inputs['Vector'])
    hot=math_('MULTIPLY',math_('SUBTRACT',1,math_('SMOOTHSTEP',big.outputs['Distance'],.004,.05) if False else edge(big,.004,.036).outputs[0]),math_('MULTIPLY',edge2(N,L,lm.outputs[0],.40,.52),1))
    hc=N('ShaderNodeValToRGB');L(hot,hc.inputs[0]);ramp(hc,[(0,(0,0,0)),(.18,(.35,.02,0)),(.5,(1,.16,.01)),(.82,(1,.45,.06)),(1,(1,.82,.4))])
    col=N('ShaderNodeValToRGB');L(math_('ADD',math_('MULTIPLY',ridge.outputs[0],.75),math_('MULTIPLY',sep.outputs[1],.3)),col.inputs[0]);ramp(col,[(.3,(.012,.011,.015)),(.55,(.035,.031,.037)),(.8,(.085,.07,.074))])
    b=N('ShaderNodeBsdfPrincipled');L(col.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62;L(hc.outputs[0],b.inputs['Emission Color']);L(math_('MULTIPLY',hot,4.2),b.inputs['Emission Strength']);L(b.outputs[0],o.inputs['Surface']);m.displacement_method='BOTH';return m
def edge2(N,L,v,a,b):r=N('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');r.inputs['From Min'].default_value=a;r.inputs['From Max'].default_value=b;L(v,r.inputs['Value']);return r.outputs[0]
def metal(name,c0,c1,rough=.38,bump=.12,scale=9):
    m,t,N,L=nodes(name);o=N('ShaderNodeOutputMaterial');tc=N('ShaderNodeTexCoord');n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;L(tc.outputs['Object'],n.inputs['Vector'])
    ge=N('ShaderNodeNewGeometry');add=N('ShaderNodeMath',operation='MULTIPLY_ADD');add.inputs[1].default_value=2.2;add.inputs[2].default_value=-.62;L(ge.outputs['Pointiness'],add.inputs[0]);a2=N('ShaderNodeMath',operation='ADD');L(add.outputs[0],a2.inputs[0]);mu=N('ShaderNodeMath',operation='MULTIPLY');mu.inputs[1].default_value=.75;L(n.outputs[0],mu.inputs[0]);L(mu.outputs[0],a2.inputs[1])
    r=N('ShaderNodeValToRGB');L(a2.outputs[0],r.inputs[0]);ramp(r,[(.5,c0),(.86,c1),(1,tuple(min(1,x*2.3) for x in c1))])
    b=N('ShaderNodeBsdfPrincipled');L(r.outputs[0],b.inputs['Base Color']);b.inputs['Metallic'].default_value=.85;b.inputs['Roughness'].default_value=rough;bp=N('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;vo=N('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=scale*1.9;L(tc.outputs['Object'],vo.inputs['Vector']);wv=N('ShaderNodeTexNoise');wv.inputs['Scale'].default_value=scale*3;wv.inputs['Detail'].default_value=4;mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,.12);mp.inputs['Rotation'].default_value=(.4,.9,.3);L(tc.outputs['Object'],mp.inputs['Vector']);L(mp.outputs[0],wv.inputs['Vector']);s1=N('ShaderNodeMath',operation='MULTIPLY_ADD');s1.inputs[1].default_value=.55;L(vo.outputs['Distance'],s1.inputs[0]);L(n.outputs[0],s1.inputs[2]);s2=N('ShaderNodeMath',operation='MULTIPLY_ADD');s2.inputs[1].default_value=.7;L(wv.outputs[0],s2.inputs[0]);L(s1.outputs[0],s2.inputs[2]);L(s2.outputs[0],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal']);L(b.outputs[0],o.inputs['Surface']);return m
def glow(name,c,s):
    m,t,N,L=nodes(name);o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=s;L(e.outputs[0],o.inputs['Surface']);return m
ST,IR,BR=stone(),metal('iron',(.03,.024,.024),(.105,.085,.08)),metal('bronze',(.12,.055,.024),(.40,.21,.085),.42)
LAVA=glow('lava',(1,.3,.04),6);DARK=metal('lining',(.01,.006,.006),(.05,.022,.016),.7)
# ---- shapes
X,Y,Z=1.18,.74,.92 # half width, half depth, body height
root=link(D.objects.new('root',None));hinge=link(D.objects.new('hinge',None),root);hinge.location=(0,Y,Z)
def grid(f,nu,nv,name,mat,parent=None,flip=False):
    V=[f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)];F=[]
    for j in range(nv):
        for i in range(nu):
            a=j*(nu+1)+i;q=(a,a+1,a+nu+2,a+nu+1);F.append(q[::-1] if flip else q)
    return mesh(name,V,F,mat,parent,smooth=True)
Q=150 if W<700 else 330
def taper(z):return .93+.07*z/Z
mx=lambda a,b,t:a+(b-a)*t
grid(lambda u,v:(mx(-X,X,u)*taper(v*Z),-Y*taper(v*Z),v*Z),Q,int(Q*.42),'front',ST,root)
grid(lambda u,v:(mx(X,-X,u)*taper(v*Z),Y*taper(v*Z),v*Z),60,30,'back',ST,root)
grid(lambda u,v:(X*taper(v*Z),mx(-Y,Y,u)*taper(v*Z),v*Z),int(Q*.62),int(Q*.42),'right',ST,root)
grid(lambda u,v:(-X*taper(v*Z),mx(Y,-Y,u)*taper(v*Z),v*Z),int(Q*.62),int(Q*.42),'left',ST,root)
grid(lambda u,v:(mx(-X+.1,X-.1,u),-Y+.12,v*(Z-.1)+.1),4,4,'in1',DARK,root,True);grid(lambda u,v:(mx(-X+.1,X-.1,u),Y-.12,v*(Z-.1)+.1),4,4,'in2',DARK,root)
for s in(-1,1):grid(lambda u,v:(s*(X-.12),mx(-Y+.1,Y-.1,u),v*(Z-.1)+.1),4,4,'in3',DARK,root)
grid(lambda u,v:(mx(-X+.1,X-.1,u),mx(-Y+.1,Y-.1,v),Z*.48+.09*sin(u*17)*cos(v*11)),50,30,'pool',LAVA,root)
# lid: faceted arch, measured from the hinge
LH=.5
def arch(v,k=1):a=pi*v;c=cos(a);s=sin(a);return(-Y+(-abs(c)**.72*(1 if c>0 else -1))*Y*k,abs(s)**.78*LH*k+.0)
grid(lambda u,v:(mx(-X,X,u),*arch(v)),Q,int(Q*.8),'lid',ST,hinge)
grid(lambda u,v:(mx(-X+.08,X-.08,u),*arch(v,.86)),20,20,'lidin',DARK,hinge,True)
for s in(-1,1):grid(lambda u,v:(s*X,-Y+(arch(u)[0]+Y)*v,arch(u)[1]*v),int(Q*.6),int(Q*.3),'lidside',ST,hinge,s<0)
def bar(a,b,w,h,mat,parent,up=(0,0,1),bev=.014,n=1,notch=0):
    a,b=Vector(a),Vector(b);d=(b-a);l=d.length;d.normalize();u=Vector(up);r=d.cross(u).normalized();u=r.cross(d).normalized();V=[];F=[];N=max(1,n)
    for i in range(N+1):
        k=1-(notch*(i%2) if 0<i<N else 0);c=a+d*l*i/N;V+=[c+r*w*k+u*h*k,c-r*w*k+u*h*k,c-r*w*k-u*h*k,c+r*w*k-u*h*k]
    for i in range(N):
        for j in range(4):F.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    F+=[(3,2,1,0),tuple(N*4+j for j in range(4))];return mesh('bar',V,F,mat,parent,bev)
t0=taper(0)
for sx in(-1,1):
    for sy in(-1,1):bar((sx*X*t0,sy*Y*t0,0),(sx*X,sy*Y,Z),.075,.075,IR,root,(0,1,0))
for z,k in((.05,t0),(Z-.05,1)):
    for sy in(-1,1):bar((-X*k-.03,sy*Y*k,z),(X*k+.03,sy*Y*k,z),.06,.07,IR,root)
    for sx in(-1,1):bar((sx*X*k,-Y*k-.03,z),(sx*X*k,Y*k+.03,z),.06,.07,IR,root)
for sy in(0,-2*Y):bar((-X-.04,sy,.055),(X+.04,sy,.055),.07,.06,IR,hinge)
for sx in(-1,1):bar((sx*X,0,.055),(sx*X,-2*Y,.055),.07,.06,IR,hinge)
def band(x,w,mat,k=1.035,nseg=26):
    V=[];F=[]
    for i in range(nseg+1):
        y,z=arch(i/nseg,k-.09);y2,z2=arch(i/nseg,k+.03);V+=[(x-w,y,z),(x+w,y,z),(x+w*.8,y2,z2),(x-w*.8,y2,z2)]
    for i in range(nseg):
        for j in range(4):F.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    F+=[(3,2,1,0),tuple(nseg*4+j for j in range(4))];return mesh('band',V,F,mat,hinge,.012)
for x in(-X,X):band(x,.085,IR)
for x in(-.62,.62):band(x,.065,IR,1.05)
for x in(-.62,.62):bar((x*t0,-Y*t0-.075,.04),(x,-Y-.075,Z),.065,.035,IR,root,(0,1,0))
def rivet(p,r,parent,mat=IR):bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=14,ring_count=8,location=(0,0,0));o=bpy.context.object;o.data.materials.append(mat);o.parent=parent;o.location=p;o.scale=(1,.7,1);bpy.ops.object.shade_smooth()
for x in(-X,X):
    for q in(-.085,.085):band(x+q,.014,BR,1.05)
for x in(-.62,.62):
    for q in(-.065,.065):band(x+q,.013,BR,1.065)
    for q in(-.065,.065):bar(((x+q)*t0,-Y*t0-.108,.04),(x+q,-Y-.108,Z),.012,.012,BR,root,(0,1,0),.004)
for z,yy,par,k in((Z-.05,-Y,root,1),(.05,-Y*t0,root,t0),(.055,-2*Y,hinge,1)):
    for q in(-.055,.055):bar((-X*k-.03,yy-.062,z+q),(X*k+.03,yy-.062,z+q),.012,.012,BR,par,(0,0,1),.004)
def carve(c,ux,uy,nn,sz,parent):
    # one link of the running pattern: a small diamond held between two curls
    c,ux,uy,nn=map(Vector,(c,ux,uy,nn))
    d=[c+ux*sz*.42,c+uy*sz*.5,c-ux*sz*.42,c-uy*sz*.5];mesh('car',[*[p+nn*.006 for p in d],c+nn*.03],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],BR,parent)
    for s_ in(-1,1):
        V=[];F=[];n=14
        for i in range(n+1):
            t=i/n;an=t*4.4-.6;rr=sz*(.42-.26*t);p=c+ux*(s_*(sz*.95-rr*cos(an)))+uy*(rr*sin(an)*s_);w=sz*.075*(1-t*.6);dr=ux*(-s_*cos(an))+uy*(s_*sin(an));V+=[p+dr*w+nn*.004,p+nn*.02,p-dr*w+nn*.004]
        for i in range(n):F+=[(i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)]
        mesh('car',V,F,BR,parent)
for i in range(12):
    x=mx(-X+.16,X-.16,i/11)
    if abs(abs(x)-.62)>.09 and abs(x)>.27:
        carve((x,-Y-.075,Z-.05),(1,0,0),(0,0,1),(0,-1,0),.062,root);carve((x,-2*Y-.075,.055),(1,0,0),(0,0,1),(0,-1,0),.062,hinge)
    if abs(abs(x)-.62)>.09:carve((x,-Y*t0-.075,.05),(1,0,0),(0,0,1),(0,-1,0),.062,root)
for x in(-.62,.62):
    for z in(.17,.36,.56,.74):rivet((x*(.93+.07*z/Z),-Y*(.93+.07*z/Z)-.112,z),.024,root,BR)
    for v in(.10,.2,.3,.4,.5):y,z=arch(v,1.09);rivet((x,y,z),.024,hinge,BR)
# corner guards: layered broken blades
def blade(base,tip,w,th,parent,mat=IR,side=(1,0,0)):
    base,tip=Vector(base),Vector(tip);d=tip-base;s=Vector(side).normalized();n=d.cross(s).normalized();V=[base-s*w,base-n*th,base+s*w,base+n*th];m1=base+d*.38;V+=[m1-s*w*1.25,m1-n*th*1.1,m1+s*w*1.25,m1+n*th*1.1,tip];F=[(3,2,1,0)]+[(j,(j+1)%4,4+(j+1)%4,4+j) for j in range(4)]+[(4+j,4+(j+1)%4,8) for j in range(4)];return mesh('blade',V,F,mat,parent,.008)
def leaf(base,ang,L_,w,lift,parent,face,mat,edge=True):
    # a pointed plate lying on a face: base point, direction in the face, length, half width, height off the face
    o,ux,uz,nn=face;d=ux*cos(ang)+uz*sin(ang);p=-ux*sin(ang)+uz*cos(ang)
    def ring(k,off):
        P=[]
        for i in range(15):t=i/14;ww=w*k*(1-t)**.62*(1+.30*sin(pi*min(1,t*1.5)));P.append((t,ww))
        L1=[base+d*L_*(t*(k+.0)-.0)+p*ww+nn*(lift+off+.05*sin(pi*t*.9)) for t,ww in P];L2=[base+d*L_*(t*k)-p*ww+nn*(lift+off+.05*sin(pi*t*.9)) for t,ww in P];M=[base+d*L_*(t*k)+nn*(lift+off+.032*(1-t)+.05*sin(pi*t*.9)) for t,ww in P];return L1,M,L2
    def sheet(k,off,m,nm):
        a_,b_,c_=ring(k,off);V=a_+b_+c_;n=len(a_);F=[(i,i+1,n+i+1,n+i) for i in range(n-1)]+[(n+i,n+i+1,2*n+i+1,2*n+i) for i in range(n-1)];o_=mesh(nm,V,F,m,parent);so=o_.modifiers.new('s','SOLIDIFY');so.thickness=.03;so.offset=0
    if edge:sheet(1.0,0,BR,'leafedge');sheet(.86,.022,mat,'leaf')
    else:sheet(1,0,mat,'leaf')
def guard(C,sx,sy,up,parent,tall):
    C=Vector(C)
    for ux,nn in((Vector((-sx,0,0)),Vector((0,sy,0))),(Vector((0,-sy,0)),Vector((sx,0,0)))):
        fc=(C,ux,Vector((0,0,up)),nn);b=C+nn*.085-ux*.075-Vector((0,0,.06*up))
        for k,(an,ln,wd) in enumerate(((.10,.50,.052),(1.45,tall*1.0,.052),(.76,tall*.72,.075))):leaf(b,an,ln,wd,.012+.026*k,parent,fc,IR)
        rivet(tuple(b+ux*.09+Vector((0,0,.085*up))+nn*.105),.036,parent,BR)
for sx in(-1,1):
    for sy in(-1,1):
        guard((sx*X*t0,sy*Y*t0,.05),sx,sy,1,root,.5);guard((sx*X,sy*Y,Z-.06),sx,sy,-1,root,.3);guard((sx*X,0 if sy>0 else -2*Y,.05),sx,sy,1,hinge,.34)
# lock: stacked pointed plates with a molten heart
def plate(z0,pts,y,th,mat,parent,bev=.012):
    n=len(pts);V=[(x,y,z+z0) for x,z in pts]+[(x*.86,y-th,z*.9+z0) for x,z in pts];F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)];return mesh('plate',V,F,mat,parent,bev)
star=lambda R,r,n,sy,off=0:[((R if i%2==0 else r)*sin(pi*i/n+off),(R if i%2==0 else r)*cos(pi*i/n+off)*sy) for i in range(2*n)]
Lk=Z-.09;plate(Lk,[(0,.3),(.09,.17),(.26,.15),(.17,.02),(.2,-.16),(.09,-.2),(0,-.62),(-.09,-.2),(-.2,-.16),(-.17,.02),(-.26,.15),(-.09,.17)],-Y-.1,.05,IR,root)
plate(Lk,[(0,.2),(.11,.09),(.13,-.07),(0,-.4),(-.13,-.07),(-.11,.09)],-Y-.15,.045,BR,root);plate(Lk-.02,[(0,.125),(.075,0),(0,-.17),(-.075,0)],-Y-.19,.035,IR,root)
bpy.ops.mesh.primitive_ico_sphere_add(radius=.062,subdivisions=2);gem=bpy.context.object;gem.data.materials.append(glow('gem',(1,.3,.03),3));gem.parent=root;gem.location=(0,-Y-.235,Lk-.02);gem.scale=(.72,.55,1.15)
# chains: real links along hanging curves
def chain(P,parent,r=.05,mat=IR):
    pts=[Vector(p) for p in P];C=[]
    for i in range(len(pts)-1):
        a,b,c,d=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(len(pts)-1,i+2)]
        for k in range(30):t=k/30;C.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    acc=0;last=C[0];n=0
    for i in range(1,len(C)):
        acc+=(C[i]-C[i-1]).length
        if acc>=r*2.02:
            acc=0;dr=(C[i]-last).normalized();last=C[i];bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=r*.27,major_segments=20,minor_segments=8);o=bpy.context.object;o.data.materials.append(mat);bpy.ops.object.shade_smooth();q=dr.to_track_quat('X','Z');o.rotation_mode='QUATERNION';o.rotation_quaternion=q@Euler((pi/2*(n%2)+.35,0,0)).to_quaternion();o.scale=(1.45,.9,1);o.location=C[i];o.parent=parent;n+=1
f=-Y-.17
def ring(p):
    bpy.ops.mesh.primitive_torus_add(major_radius=.075,minor_radius=.02,major_segments=24,minor_segments=8,rotation=(pi/2,0,0));o=bpy.context.object;o.data.materials.append(BR);o.parent=root;o.location=p;bpy.ops.object.shade_smooth()
ring((-.62*.97,f-.0,.52));ring((.62*.97,f,.5))
chain([(-X-.1,-Y-.13,.72),(-1.02,f-.02,.4),(-.8,f-.05,.33),(-.61,f-.03,.47)],root);chain([(-.59,f-.03,.47),(-.4,f-.04,.22),(-.12,f-.05,.12),(.25,f-.05,.17),(.59,f-.03,.45)],root,.046);chain([(.61,f-.03,.45),(.8,f-.05,.27),(1.0,f-.03,.33),(X+.12,-Y-.12,.7)],root)
chain([(X+.14,-Y-.05,.72),(X+.17,-.35,.4),(X+.16,.1,.33),(X+.15,Y,.7)],root)
hinge.rotation_euler=(radians(-deg),0,0)
# ---- light and camera
def area(p,to,size,e,c):
    l=D.lights.new('a','AREA');l.size=size;l.energy=e;l.color=c;o=link(D.objects.new('a',l));o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
area((-3.2,-3.6,4.2),(0,0,.7),1.2,420,(1,.93,.84));area((3.8,1.6,3),(0,0,.8),1.4,620,(.42,.62,1));area((-3.6,2.4,1.6),(0,0,.8),1.2,230,(1,.45,.2));area((0,-4.5,.6),(0,0,.5),3,38,(.6,.7,1))
if deg>2:area((0,-.05,Z*.6),(0,-.3,3),1.0,95*min(1,deg/40),(1,.42,.1))
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.065,.11,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
CAM={'hero':((-2.9,-6.6,2.35),(0,-.02,.7),80,.84),'front':((0,-7.4,1.5),(0,0,.74),62,.9),'low':((-2.0,-4.4,.25),(0,0,.95),38,1.0),'lock':((-.55,-2.55,1.15),(0,-Y,Lk-.08),62,1.0),'open':((-2.9,-6.6,2.35),(0,-.02,1.08),80,1.18)}[cam_name]
c=D.cameras.new('c');c.lens=CAM[2];co=link(D.objects.new('c',c));co.location=CAM[0];co.rotation_euler=(Vector(CAM[1])-Vector(CAM[0])).to_track_quat('-Z','Y').to_euler();sc.camera=co
r=sc.render;r.engine='CYCLES';r.resolution_x=W;r.resolution_y=int(W*CAM[3]);r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.threads_mode='FIXED';r.threads=4;sc.view_settings.view_transform='AgX' if False else 'Standard'
cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_denoising=True;cy.max_bounces=5;cy.sample_clamp_indirect=4
def shoot(tag):r.filepath=out+tag+'.png';bpy.ops.render.render(write_still=True)
shoot('-lit')
# helper pictures for the ink pass: normals and material/part ids
cy.samples=6;cy.use_denoising=False;sc.view_settings.view_transform='Raw'
m,t,N,L=nodes('nrm');o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');g=N('ShaderNodeNewGeometry');v=N('ShaderNodeVectorMath',operation='MULTIPLY_ADD');v.inputs[1].default_value=(.5,.5,.5);v.inputs[2].default_value=(.5,.5,.5);L(g.outputs['Normal'],v.inputs[0]);L(v.outputs[0],e.inputs[0]);L(e.outputs[0],o.inputs['Surface'])
for ob in list(sc.objects):
    if ob.type!='MESH':continue
    base=ob.data.materials[0]
    if base is ST: # keep the real relief of the stone, show its normal
        pass
for mt in(ST,IR,BR,DARK):
    tt=mt.node_tree;ou=[n for n in tt.nodes if n.type=='OUTPUT_MATERIAL'][0];e=tt.nodes.new('ShaderNodeEmission');g=tt.nodes.new('ShaderNodeNewGeometry');v=tt.nodes.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';v.inputs[1].default_value=(.5,.5,.5);v.inputs[2].default_value=(.5,.5,.5);tt.links.new(g.outputs['Normal'],v.inputs[0]);tt.links.new(v.outputs[0],e.inputs[0]);tt.links.new(e.outputs[0],ou.inputs['Surface'])
shoot('-nrm')
flat={ST:(.31,.275,.285),IR:(.40,.335,.32),BR:(.70,.47,.27),DARK:(.13,.09,.09)}
for mt,cn in flat.items():
    tt=mt.node_tree;ou=[n for n in tt.nodes if n.type=='OUTPUT_MATERIAL'][0];e=tt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*cn,1);tt.links.new(e.outputs[0],ou.inputs['Surface'])
shoot('-mat')
for mt,cn in((ST,None),(IR,None),(BR,None),(DARK,None)):
    tt=mt.node_tree;ou=[n for n in tt.nodes if n.type=='OUTPUT_MATERIAL'][0];e=tt.nodes.new('ShaderNodeEmission');oi=tt.nodes.new('ShaderNodeObjectInfo');wn=tt.nodes.new('ShaderNodeTexWhiteNoise');wn.noise_dimensions='1D';tt.links.new(oi.outputs['Random'],wn.inputs['W']);tt.links.new(wn.outputs['Color'],e.inputs[0]);tt.links.new(e.outputs[0],ou.inputs['Surface'])
shoot('-id')
