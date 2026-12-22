"""Renders the Christmas decorations in 3D (Blender's Cycles): python render.py OUT NAME [quality], NAME being bulb/glow + gold/red/green/blue, bauble, star, bell, cane, hat, holly, cap0 or cap1
Needs `pip install bpy`. finish.py then saves the small files the app uses."""
import bpy,sys,math,random
from mathutils import Vector,Euler,noise
out,what=sys.argv[1:3];q=float(sys.argv[3]) if len(sys.argv)>3 else 1
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;R=random.Random(7)
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=int(160*q);cy.use_denoising=True;cy.device='CPU';sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
def mat(name,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def obj(name,me,loc=(0,0,0),rot=(0,0,0),s=1,m=None):
    o=bpy.data.objects.new(name,me);o.location=loc;o.rotation_euler=rot;o.scale=(s,)*3 if not hasattr(s,'__len__') else s;sc.collection.objects.link(o)
    if m and not me.materials:me.materials.append(m)
    return o
def mesh(name,v,f,smooth=True):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return me
def prim(op,m=None,smooth=True,**k):
    op(**k);o=bpy.context.object
    if smooth:o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if m:o.data.materials.append(m)
    return o
def light(loc,size,power,col,aim=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size,l.size_y=size;l.energy=power;l.color=col;o=obj('a',l,loc);o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camera(scale,W,H,z=0,x=0):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=scale;o=obj('c',c,(x,-12,z),(math.pi/2,0,0));sc.camera=o;sc.render.resolution_x,sc.render.resolution_y=int(W*min(1,q**.5)),int(H*min(1,q**.5))
def snowmat():
    m,t,b=mat('snow',Base_Color=(.86,.91,.97,1),Roughness=.62,Subsurface_Weight=.55,Subsurface_Scale=.12);b.inputs['Subsurface Radius'].default_value=(.6,.8,1)
    n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=60;n.inputs['Detail'].default_value=8;c=t.nodes.new('ShaderNodeTexCoord');u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.12;u.inputs['Distance'].default_value=.02
    t.links.new(c.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return m

def lathe(name,prof,n=96,rib=0,k=0): # turn a profile [(z,r)] round, with optional soft flutes
    v,f=[],[]
    for z,r in prof:
        for j in range(n):a=j/n*2*math.pi;c=r*(1+rib*math.cos(a*k)*min(1,r*1.6));v.append((math.cos(a)*c,math.sin(a)*c,z))
    for i in range(len(prof)-1):
        for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    return mesh(name,v,f)
def smooth(ps,n=12): # a smooth curve through a few points
    o=[]
    for i in range(len(ps)-1):
        p=[ps[max(0,i-1)],ps[i],ps[i+1],ps[min(len(ps)-1,i+2)]]
        for j in range(n):t=j/n;o.append(tuple(.5*(2*p[1][d]+(p[2][d]-p[0][d])*t+(2*p[0][d]-5*p[1][d]+4*p[2][d]-p[3][d])*t*t+(3*p[1][d]-p[0][d]-3*p[2][d]+p[3][d])*t**3) for d in(0,1)))
    return o+[ps[-1]]
def studio(warm=1): # one big soft window, a warm fill and a cool edge: smooth, toy-like highlights
    bg.inputs[0].default_value=(.75,.8,.95,1);bg.inputs[1].default_value=.55;light((-3.4,-6,4.4),(2.6,2.6),620,(1,.96,.9));light((5,-3,-2),(3,3),190*warm,(1,.7,.5));light((4.5,3.5,4),(2,4),420,(.8,.88,1));sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.28
BULB={'gold':(1,.50,.08),'red':(.85,.03,.03),'green':(.04,.42,.16),'blue':(.05,.24,.85)}
if what[:4]in('bulb','glow'): # a fat glass bulb, resting or lit
    c=BULB[what[4:]];lit=what[0]=='g';gl,t,b=mat('glass',Base_Color=(*c,1),Roughness=.14,Coat_Weight=1,Coat_Roughness=.03,Subsurface_Weight=.5,Subsurface_Scale=.5)
    if lit:
        L=t.links.new;N=t.nodes.new;lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.42;r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;hot=[min(1,x*.8+.3) for x in c];e[0].color=(*hot,1);e[0].position=0;e[1].color=(*[x*.8 for x in c],1);e[1].position=.6;L(lw.outputs['Facing'],r.inputs[0]);L(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.62
    obj('b',lathe('b',smooth([(-1.42,0),(-1.36,.16),(-1.05,.42),(-.5,.62),(0,.6),(.4,.4),(.62,.3)])),m=gl)
    so,_,_=mat('socket',Base_Color=(.015,.06,.035,1),Roughness=.4,Coat_Weight=.5);obj('s',lathe('s',smooth([(.5,.0),(.5,.36),(.58,.4),(1.0,.36),(1.1,.28),(1.12,0)],8)),m=so)
    studio();camera(2.9,120,240,z=-.15)
elif what in('bauble','star','bell','cane','hat','holly'):
    br,_,_=mat('brass',Base_Color=(.86,.50,.13,1),Metallic=.85,Roughness=.3,Coat_Weight=.6,Coat_Roughness=.1)
    def hang(z,s=1):obj('cap',lathe('cap',[(z-.06,.0),(z-.06,.24*s),(z,.27*s),(z+.12*s,.25*s),(z+.18*s,.17*s),(z+.2*s,0)]),m=br);prim(bpy.ops.mesh.primitive_torus_add,br,major_radius=.12*s,minor_radius=.032*s,major_segments=48,minor_segments=16,location=(0,0,z+.3*s),rotation=(math.pi/2,0,.35))
    studio()
    if what=='bauble':
        gl,_,_=mat('glass',Base_Color=(.62,.012,.03,1),Metallic=.35,Roughness=.2,Coat_Weight=1,Coat_Roughness=.04)
        obj('b',lathe('b',[(math.sin(a)*1,math.cos(a)*1) for a in[(i/64-.5)*math.pi for i in range(65)]],128,.028,14),m=gl)
        for z in(-.16,.16):prim(bpy.ops.mesh.primitive_torus_add,br,major_radius=.985,minor_radius=.03,major_segments=96,location=(0,0,z))
        hang(1.0);camera(2.8,300,300,z=.2)
    elif what=='bell':
        pr=smooth([(-.92,.98),(-.98,1.03),(-.9,1.02),(-.6,.8),(0,.62),(.5,.54),(.8,.34),(.9,0)]);obj('b',lathe('b',pr),m=br);obj('i',lathe('i',[(z,r*.93) for z,r in pr[14:]]),m=br);prim(bpy.ops.mesh.primitive_uv_sphere_add,br,segments=48,ring_count=24,radius=.24,location=(0,0,-1.02));prim(bpy.ops.mesh.primitive_torus_add,br,major_radius=.73,minor_radius=.03,major_segments=96,location=(0,0,-.42));hang(.88,.9);camera(2.8,300,300,z=0)
    elif what=='star':
        v=[(0,-.5,0),(0,.5,0)];f=[]
        for i in range(10):a=math.pi/2+i*math.pi/5;r=.72 if i%2 else 1.5;v.append((math.cos(a)*r,0,math.sin(a)*r))
        for i in range(10):j=2+i;k=2+(i+1)%10;f+=[(0,k,j),(1,j,k)]
        o=obj('b',mesh('b',v,f),m=br);x=o.modifiers.new('w','BEVEL');x.width=.16;x.segments=5;x.limit_method='NONE';y=o.modifiers.new('s','SUBSURF');y.render_levels=3;hang(1.05,.8);camera(2.8,300,300,z=.17)
    elif what=='cane':
        cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=.235;cu.bevel_resolution=16;cu.resolution_u=64;cu.use_fill_caps=True;sp=cu.splines.new('POLY');pt=[(.5,-1.25+.05*i) for i in range(37)]+[(.5-.52+.52*math.cos(a),.55+.52*math.sin(a)) for a in[i*math.pi/40 for i in range(1,41)]]+[(-.54,.5-.05*i) for i in range(6)];sp.points.add(len(pt)-1)
        for a,(x,z) in zip(sp.points,pt):a.co=(x,0,z,1)
        cn,t,b=mat('candy',Roughness=.18,Coat_Weight=1,Subsurface_Weight=.25,Subsurface_Scale=.2);L=t.links.new;N=t.nodes.new;uv=N('ShaderNodeTexCoord');se=N('ShaderNodeSeparateXYZ');L(uv.outputs['UV'],se.inputs[0]);m1=N('ShaderNodeMath');m1.operation='MULTIPLY_ADD';m1.inputs[1].default_value=7;L(se.outputs[0],m1.inputs[0]);L(se.outputs[1],m1.inputs[2]);fr=N('ShaderNodeMath');fr.operation='FRACT';L(m1.outputs[0],fr.inputs[0]);ra=N('ShaderNodeValToRGB');e=ra.color_ramp.elements;ra.color_ramp.interpolation='CONSTANT';e[0].color=(.68,.012,.025,1);e[1].color=(.93,.9,.87,1);e[1].position=.5;L(fr.outputs[0],ra.inputs[0]);L(ra.outputs[0],b.inputs['Base Color'])
        obj('c',cu,m=cn)
        for x,z in((.5,-1.25),(-.54,.25)):
            o=prim(bpy.ops.mesh.primitive_uv_sphere_add,mat('end',Base_Color=(.68,.012,.025,1),Roughness=.18,Coat_Weight=1)[0],segments=48,ring_count=24,radius=.235,location=(x,0,z))
        camera(3.1,300,300,z=-.18)
    elif what=='hat': # felt, a fluffy brim and a pompom, the tip flopped to one side
        fe,_,_=mat('felt',Base_Color=(.62,.012,.025,1),Roughness=.75,Sheen_Weight=.6,Sheen_Roughness=.4);fu=snowmat();v,f=[],[];n,k=64,40
        for i in range(k+1):
            u=i/k;a=u*2.0;ax=.95*(1-math.cos(a))*.75;az=math.sin(a)*1.05;r=.92*(1-u)**.8+.09;t=Vector((math.sin(a)*.75,0,math.cos(a)*1.05)).normalized();sd=Vector((t.z,0,-t.x))
            for j in range(n):b=j/n*2*math.pi;w=1+.035*math.sin(b*3+u*9)*(u>.05);v.append(Vector((ax,0,az))+sd*math.cos(b)*r*w+Vector((0,1,0))*math.sin(b)*r*w)
        for i in range(k):
            for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
        obj('h',mesh('h',v,f),m=fe);end=(.95*(1-math.cos(2))*.75+.1,-.02,math.sin(2)*1.05-.1)
        def fluff(o):
            for p in o.data.vertices:p.co=p.co+p.co.normalized()*0+Vector([noise.noise(p.co*3.2+Vector((d*9,0,0))) for d in range(3)])*.09
        fluff(prim(bpy.ops.mesh.primitive_uv_sphere_add,fu,segments=64,ring_count=40,radius=.33,location=end));o=prim(bpy.ops.mesh.primitive_torus_add,fu,major_radius=.93,minor_radius=.25,major_segments=120,minor_segments=32);fluff(o);o.scale=(1,1,.95)
        camera(3.0,300,300,z=.38,x=.22)
    else: # three plump leaves and berries
        lf,t,b=mat('leaf',Base_Color=(.012,.17,.07,1),Roughness=.28,Coat_Weight=.6,Coat_Roughness=.12);bm,_,_=mat('berry',Base_Color=(.72,.012,.02,1),Roughness=.16,Coat_Weight=1,Subsurface_Weight=.2,Subsurface_Scale=.2)
        def leaf():
            n,m=44,14;v,f=[],[]
            for i in range(n+1):
                u=i/n;wd=.46*math.sin(math.pi*min(1,u*1.0))**.6*(1-.22*u);wd*=1-.34*(.5-.5*math.cos(u*2*math.pi*3))**1.0 if .06<u<.94 else 1
                for j in range(m+1):s=j/m*2-1;v.append((u*1.75,-.16*(1-s*s)-.10*math.sin(u*3.1)+.07*math.exp(-(s*7)**2),s*wd))
            for i in range(n):
                for j in range(m):a=i*(m+1)+j;f.append((a,a+1,a+m+2,a+m+1))
            return mesh('leaf',v,f)
        for r in(.32,math.pi-.32,-math.pi/2):o=obj('l',leaf(),(0,0,0),(0,-r,0),m=lf);x=o.modifiers.new('t','SOLIDIFY');x.thickness=.07;y=o.modifiers.new('s','SUBSURF');y.render_levels=2
        for x,z in((-.24,.06),(.26,.1),(.02,.42)):prim(bpy.ops.mesh.primitive_uv_sphere_add,bm,segments=64,ring_count=32,radius=.29,location=(x,-.42,z))
        camera(3.7,300,240,z=-.35);sc.camera.data.ortho_scale=3.7
else: # snow lying along the top of a card, thin at both ends
    sd=int(what[3]);LEN=14;nx,ny=900,70;v,f=[],[]
    def h(x,y):
        u=abs(x)/(LEN/2);e=max(0,1-u**(5 if sd==0 else 7))**.62;b=.6+.3*noise.noise(Vector((x*.4+sd*31,0,1)))+.2*noise.noise(Vector((x*.95+sd*17,0,2)));return max(.03,b)*e*max(0,1-(abs(y)/1.0)**2.6)**.55
    for i in range(nx+1):
        for j in range(ny+1):x=(i/nx-.5)*LEN;y=j/ny*2-1;z=h(x,y);v.append((x,y*(.72+.1*noise.noise(Vector((x*.9,sd,5)))),z))
    for i in range(nx):
        for j in range(ny):a=i*(ny+1)+j;f.append((a,a+ny+1,a+ny+2,a+1))
    # the front hangs over the edge a little, lower in some places than others
    for i in range(nx+1):
        x=(i/nx-.5)*LEN;u=abs(x)/(LEN/2);l=(.26+.42*noise.noise(Vector((x*.7+sd*9,3,3)))+.16*noise.noise(Vector((x*1.6+sd*5,3,9))));l=max(.1*max(0,1-u**6)**.5,l)*max(0,1-u**6)**.5
        for j in range(0,int(ny*.3)):p=v[i*(ny+1)+j];k=1-j/(ny*.3);v[i*(ny+1)+j]=(p[0],p[1],p[2]-l*k*k)
    obj('snow',mesh('snow',v,f),m=snowmat())
    bg.inputs[0].default_value=(.52,.66,.92,1);bg.inputs[1].default_value=.62;light((-3,-6,8),(10,4),1500,(1,.96,.9));sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.3;camera(LEN+.1,1400,170,z=.22)
sc.render.filepath=out+'/'+what+'.png';bpy.ops.render.render(write_still=True)
