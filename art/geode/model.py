# The geode chest: a faceted rock held shut by silver claws. python model.py out_prefix width
import bpy,sys,random
from math import *
from mathutils import Vector
import bmesh
out,W=sys.argv[1],int(sys.argv[2]);random.seed(11);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data;IDS={}
def add(name,V,F,kind):
    m=D.meshes.new(name);m.from_pydata(V,[],F);m.update();o=D.objects.new(name,m);sc.collection.objects.link(o);o['kind']=kind;return o
def hull(P,kind):
    bm=bmesh.new();[bm.verts.new(p) for p in P];r=bmesh.ops.convex_hull(bm,input=bm.verts);bmesh.ops.delete(bm,geom=[g for g in r['geom_interior'] if isinstance(g,bmesh.types.BMVert)],context='VERTS');bmesh.ops.dissolve_limit(bm,angle_limit=radians(7),verts=bm.verts,edges=bm.edges);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);m=D.meshes.new('h');bm.to_mesh(m);o=D.objects.new('h',m);sc.collection.objects.link(o);o['kind']=kind;return o
A,B,C,ZC=1.22,1.0,1.0,1.02
# rock: a chunky many-sided stone, flat underneath
P=[];n=44
for i in range(n):
    z=1-2*(i+.5)/n;r=sqrt(1-z*z);a=i*2.39996+random.uniform(-.25,.25);k=random.uniform(.86,1.07);p=Vector((A*r*cos(a)*k,B*r*sin(a)*k,ZC+C*z*k));p.z=max(p.z,.10);P.append(p)
hull(P,1)
def surf(az,el,k):return Vector((A*k*cos(el)*sin(az),-B*k*cos(el)*cos(az),ZC+C*k*sin(el)))
def rib(az,e0,e1,w0,w1,k,th,kind,bend=0):# a tapering claw lying on the rock
    N=9;V=[];F=[]
    for i in range(N+1):
        t=i/N;el=e0+(e1-e0)*t;aa=az+bend*sin(t*pi);w=w0+(w1-w0)*t;lift=k+.05*sin(t*pi);c=surf(aa,el,lift);s=Vector((cos(aa),sin(aa),0));nn=(c-Vector((0,0,ZC))).normalized();V+=[c-s*w,c+nn*th*(1-.5*t),c+s*w,c-nn*.12]
    for i in range(N):
        for j in range(4):F.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    F+=[(3,2,1,0),(N*4,N*4+1,N*4+2,N*4+3)];return add('rib',V,F,kind)
for az in(-1.42,-.78,.0,.78,1.42,2.3,-2.3,3.14):
    f=1.25 if az==0 else 1
    rib(az,-1.15,-.10,.17*f,.105*f,1.07,.085,2,.05);rib(az,1.25,.22,.13*f,.105*f,1.07,.085,2,-.05)
    rib(az,-1.15,-.16,.085*f,.05*f,1.125,.06,3,.05);rib(az,1.25,.28,.065*f,.05*f,1.125,.06,3,-.05)
# crown where the top claws meet, foot ring where the lower ones do
def ring(z,r0,r1,h,kind,m=8,off=0):
    V=[];F=[]
    for i in range(m):
        a=2*pi*i/m+off
        for r,zz in((r1,z),(r1*.9,z+h),(r0,z+h),(r0,z)):V.append((r*cos(a)*A,r*sin(a)*B,zz))
    for i in range(m):
        for j in range(4):F.append((i*4+j,((i+1)%m)*4+j,((i+1)%m)*4+(j+1)%4,i*4+(j+1)%4))
    add('ring',V,F,kind)
ring(ZC+C*.98,.02,.42,.13,2,8,pi/8);ring(ZC+C*.98+.12,.02,.26,.09,3,8,pi/8);ring(0,.3,.92,.17,2,16);ring(.15,.3,.80,.07,3,16)
# lock: a tall six-sided plate and gem on the seam
def plate(k,y,th,kind,zc=ZC+.07):
    pts=[(0,.40),(.17,.20),(.20,-.12),(0,-.44),(-.20,-.12),(-.17,.20)];n=6;V=[(x*k,y,z*k+zc) for x,z in pts]+[(x*k*.84,y-th,z*k*.86+zc) for x,z in pts];F=[tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)];add('plate',V,F,kind)
plate(1.15,-1.08,.08,3);plate(1.0,-1.15,.07,2);plate(.64,-1.215,.03,3);plate(.50,-1.235,.09,5)
# crystals
def crystal(p,d,r,h,kind=4,tip=.34):
    d=Vector(d).normalized();u=d.cross(Vector((.3,.9,.2))).normalized();v=d.cross(u);n=6;q=random.random()*6;V=[];b=Vector(p)
    for t,k in((0,.82),(1-tip,1)):
        for i in range(n):a=2*pi*i/n+q;V.append(b+d*h*t+(u*cos(a)+v*sin(a))*r*k*(1 if i%2 else .88))
    V.append(b+d*h+u*r*.18);F=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[(i+n,(i+1)%n+n,2*n) for i in range(n)];add('crys',V,F,kind)
def cluster(p,d,s,m):
    d=Vector(d).normalized()
    for i in range(m):
        o=Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.3,1)));k=1 if i==0 else random.uniform(.35,.75);crystal(Vector(p)+o*s*.22*(i>0),d+o*(.55 if i else 0),s*.17*(.6+.5*k),s*k)
cluster(surf(-.42,.95,.98),(-.35,-.35,1),.62,6);cluster(surf(1.05,.62,.98),(.9,-.35,.75),.66,6);cluster(surf(-1.1,.45,.98),(-1,-.3,.45),.46,5)
cluster((-1.55,.1,0),(-.35,-.1,1),1.05,7);cluster((1.75,.45,0),(.38,0,1),1.35,8);cluster((-2.35,1.5,0),(-.1,0,1),1.9,7);cluster((2.7,1.9,0),(.1,0,1),2.1,7);cluster((1.35,-1.05,0),(.5,-.5,.8),.50,6);cluster((-1.28,-1.05,0),(-.6,-.4,.8),.42,5)
c=D.cameras.new('c');c.lens=71;c.sensor_fit='HORIZONTAL';co=D.objects.new('c',c);sc.collection.objects.link(co);co.location=(-1.5,-8.6,2.3);co.rotation_euler=(Vector((0.05,0,1.30))-co.location).to_track_quat('-Z','Y').to_euler();sc.camera=co
r=sc.render;r.engine='CYCLES';r.resolution_x=W;r.resolution_y=W*16//9;r.film_transparent=True;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_mode='RGBA';r.image_settings.color_depth='32';sc.view_settings.view_transform='Raw';sc.cycles.samples=6;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.cycles.filter_width=.6;r.threads_mode='FIXED';r.threads=4
def mat(kind,mode,i):
    m=D.materials.new('m');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new;o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');L(e.outputs[0],o.inputs[0])
    if mode=='id':e.inputs[0].default_value=(kind/8,(i%97)/97,((i*37)%89)/89,1)
    else:g=N('ShaderNodeNewGeometry');L(g.outputs['True Normal' if mode=='nrm' else 'Position'],e.inputs[0])
    return m
obs=[o for o in sc.objects if o.type=='MESH']
for mode in('nrm','id','pos'):
    for i,o in enumerate(obs):o.data.materials.clear();o.data.materials.append(mat(o['kind'],mode,i+1))
    r.filepath=out+mode+'.exr';bpy.ops.render.render(write_still=True)
import json;M=co.matrix_world;json.dump(dict(cam=[list(x) for x in M],f=c.lens/36),open(out+'cam.json','w'))
