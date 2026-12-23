# The guide: real water. A stone box of water on a lake; something hits it from below. blender -b -P water.py -- 96 48 cachefolder
import bpy,sys,os,math,time
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];res,n,cd=int(A[0]),int(A[1]),os.path.abspath(A[2]);os.makedirs(cd,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=n;sc.render.fps=24
def box(name,c,s):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.name=name;o.scale=s;bpy.ops.object.transform_apply(scale=True,location=False);return o
D=box('domain',(0,0,2.35),(6.4,4.6,4.9));m=D.modifiers.new('f','FLUID');m.fluid_type='DOMAIN';d=m.domain_settings;d.domain_type='LIQUID';d.resolution_max=res;d.cache_directory=cd;d.cache_type='ALL';d.cache_frame_start=1;d.cache_frame_end=n;d.use_mesh=True;d.mesh_scale=2;d.mesh_particle_radius=1.6;d.mesh_concave_upper=3.5;d.mesh_concave_lower=.4;d.mesh_smoothen_pos=1;d.mesh_smoothen_neg=1;d.use_adaptive_timesteps=True;d.timesteps_max=4;d.timesteps_min=1;d.cfl_condition=3;d.particle_number=2;d.particle_radius=1.1;d.use_spray_particles=False
for a in('front','back','left','right','top'):setattr(d,'use_collision_border_'+a,False)
d.use_flip_particles=True if hasattr(d,'use_flip_particles') else None
def fl(o,ty,**k):
    m=o.modifiers.new('f','FLUID');m.fluid_type=ty;s=m.flow_settings if ty=='FLOW' else m.effector_settings
    for a,v in k.items():setattr(s,a,v)
    return s
# the chest: five slabs, open at the top
for nm,c,s in(('bottom',(0,0,.06),(2,1.3,.12)),('l',(-.93,0,.5),(.14,1.3,.95)),('r',(.93,0,.5),(.14,1.3,.95)),('f',(0,-.58,.5),(2,.14,.95)),('b',(0,.58,.5),(2,.14,.95))):fl(box(nm,c,s),'EFFECTOR',effector_type='COLLISION',surface_distance=.0)
fl(box('water',(0,0,.52),(1.70,1.00,.78)),'FLOW',flow_type='LIQUID',flow_behavior='GEOMETRY')
# the blow: jets of different strength, each on for a few frames, so the sheet is never even
import random;random.seed(4)
J=[((-.10,.02),.30,9.6,1,9),((.38,.10),.17,8.2,2,7),((-.52,-.12),.16,7.2,2,6),((.12,-.25),.13,6.6,3,8),((-.22,.26),.14,8.8,3,7),((.66,-.15),.10,5.4,1,5),((-.70,.18),.10,5.0,1,5)]
for i,((x,y),r,v,a,b) in enumerate(J):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,.45));o=bpy.context.object;s=fl(o,'FLOW',flow_type='LIQUID',flow_behavior='INFLOW',use_initial_velocity=True,use_inflow=True);s.velocity_coord=(x*3.4,y*3.4,v);s.use_inflow=False;s.keyframe_insert('use_inflow',frame=0);s.use_inflow=True;s.keyframe_insert('use_inflow',frame=a);s.use_inflow=False;s.keyframe_insert('use_inflow',frame=b)
t=time.time()
with bpy.context.temp_override(scene=sc,object=D,active_object=D,selected_objects=[D]):bpy.ops.fluid.bake_all()
print('baked',time.time()-t);bpy.ops.wm.save_as_mainfile(filepath=cd+'/s.blend')
for f in range(1,n+1):
    sc.frame_set(f);e=D.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();import numpy as np
    v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);me.calc_loop_triangles();tr=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',tr);np.savez(f'{cd}/w{f:03d}.npz',v=v.reshape(-1,3)+np.array(D.location,np.float32),t=tr.reshape(-1,3));e.to_mesh_clear()
    if f%6==0:print(f,len(v)//3,flush=True)
