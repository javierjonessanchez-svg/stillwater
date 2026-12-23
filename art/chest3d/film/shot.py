# Renders the moving chest. python shot.py outdir fps width samples from to [step offset]   (one Blender, every picture in one go)
import sys,os,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);A=sys.argv[:];OUTD=A[1];FPS,W_,SPP_,F0,F1=int(A[2]),int(A[3]),int(A[4]),int(A[5]),int(A[6]);STEP,OFF=(int(A[7]),int(A[8])) if len(A)>8 else (1,0)
import motion,numpy as np,cv2
src=open(HERE+'/../model.py').read();sys.argv=['model.py','x','0',str(W_),str(SPP_)];exec(compile(src[:src.index('def shoot(tag)')],'model','exec'))
from bpy_extras.object_utils import world_to_camera_view as w2c
import OpenEXR
os.makedirs(OUTD,exist_ok=True);H_=W_*16//9;r.resolution_x,r.resolution_y,r.resolution_percentage=W_,H_,100;r.use_persistent_data=True;r.threads=4 if STEP==1 else max(1,4//STEP) if STEP<5 else 4;cy.use_denoising=False;cy.max_bounces=0;cy.use_adaptive_sampling=False;cy.pixel_filter_type='BLACKMAN_HARRIS'
VL=sc.view_layers[0]
for o in [o for o in sc.objects if o.type=='LIGHT']:D.objects.remove(o) # the paint pass lights it, so no lamps are needed
for n in('nrm','mat','pid','pos'):a=VL.aovs.add();a.name=n;a.type='COLOR'
flat={ST:(.31,.275,.285),IR:(.40,.335,.32),BR:(.56,.44,.27),DARK:(.0,.0,.30),LAVA:(1,1,.24),GEM:(1,.9,.09)}
for mt,cn in flat.items():
    tt=mt.node_tree;N=tt.nodes.new;L=tt.links.new
    def out_(n,s):o=N('ShaderNodeOutputAOV');o.aov_name=n;(L(s,o.inputs[0]) if not isinstance(s,tuple) else setattr(o.inputs[0],'default_value',(*s,1)))
    g=N('ShaderNodeNewGeometry')
    def enc(s,k,b):v=N('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';v.inputs[1].default_value=(k,)*3;v.inputs[2].default_value=(b,)*3;L(s,v.inputs[0]);return v.outputs[0]
    out_('nrm',enc(g.outputs['Normal'],.5,.5));out_('pos',enc(g.outputs['Position'],.1,.5))
    if mt is ST:mi=N('ShaderNodeMixRGB');mi.inputs[1].default_value=(*cn,1);mi.inputs[2].default_value=(.31,0,.86,1);L(tt.nodes['HOT'].outputs[0],mi.inputs[0]);out_('mat',mi.outputs[0])
    else:out_('mat',cn)
    oi=N('ShaderNodeObjectInfo');wn=N('ShaderNodeTexWhiteNoise');wn.noise_dimensions='1D';L(oi.outputs['Random'],wn.inputs['W']);out_('pid',wn.outputs['Color'])
links=[(o,o.location.copy(),max(0,.62-o.location.z)*1.6) for o in sc.objects if o.type=='MESH' and o.name.startswith('Torus') and o.parent is root and len(o.data.vertices)==160]
r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else 'IMAGE';r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='16'
c.sensor_fit='HORIZONTAL';c.sensor_width=20.25
for f in range(F0+OFF,F1,STEP):
    fn=f'{OUTD}/{f:04d}.npz'
    if os.path.exists(fn):continue
    T0=time.time();t=f/FPS;p=motion.pose(t);hinge.rotation_euler=(radians(-p['lid']),0,0);root.location=(0,0,p['hop']);root.rotation_euler=(p['pitch'],p['roll'],0)
    for i,(o,b,w_) in enumerate(links):o.location=b+Vector((.10*w_*p['chain']*sin(t*15+b.x*2),-.05*w_*p['chain']*(1+sin(t*19+b.x*3)),.05*w_*p['chain']*sin(t*23+b.x*2.4)))
    co.location=p['cam'];co.rotation_euler=(Vector(p['to'])-Vector(p['cam'])).to_track_quat('-Z','Y').to_euler();c.lens=p['lens']
    k=p['shake'];co.rotation_euler.x+=k*.55*motion.wob(t*1.5,2);co.rotation_euler.z+=k*.55*motion.wob(t*1.5,5);co.rotation_euler.rotate_axis('Z',k*.5*motion.wob(t*1.2,8))
    bpy.context.view_layer.update();q=[w2c(sc,co,o.matrix_world@Vector(v)) for o in sc.objects if o.type=='MESH' for v in o.bound_box]
    x0,x1,y0,y1=[max(0,min(1,v)) for v in(min(a.x for a in q)-.01,max(a.x for a in q)+.01,min(a.y for a in q)-.01,max(a.y for a in q)+.01)]
    r.use_border=True;r.use_crop_to_border=False;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=x0,x1,y0,y1
    e=f'{OUTD}/{f:04d}.exr';r.filepath=e;bpy.ops.render.render(write_still=True)
    C_={k_:v for q_ in OpenEXR.File(e,separate_channels=False).parts for k_,v in q_.channels.items()};d={}
    X0,X1,Y0,Y1=int(x0*W_),int(np.ceil(x1*W_)),int((1-y1)*H_),int(np.ceil((1-y0)*H_))
    for k_,v in C_.items():
        for n in('Combined','nrm','mat','pid','pos'):
            if n in k_:d[n]=v.pixels[Y0:Y1,X0:X1].astype(np.float16)
    M_=co.matrix_world;fpx=c.lens/20.25*W_;np.savez(fn,box=(X0,Y0,X1,Y1),cam=np.array(M_),f=fpx,size=(W_,H_),t=t,**d);os.remove(e);print(f,round(time.time()-T0,1),sorted(d),flush=True)
