# Lights and renders the tree. python paint.py g.npz w.npz outprefix scale samples awake|asleep|id
import sys,bpy,numpy as np,math,time
gf,wf,out,sc,sp,mode=sys.argv[1:7];sc=float(sc);sp=int(sp);g=np.load(gf);w=np.load(wf);t0=time.time();AW=mode=='awake';ID=mode in('id','z')
COL=np.array([[1,.62,.16],[.16,.52,1],[1,.17,.07],[.18,.85,.42],[.56,.30,1],[1,.33,.55],[1,.80,.45],[1,.55,.18],[1,.52,.15]])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=sp;c.use_adaptive_sampling=not ID;c.adaptive_threshold=.03;c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=3;c.transmission_bounces=2;c.sample_clamp_indirect=4;c.use_denoising=not ID;c.denoiser='OPENIMAGEDENOISE'
S.render.threads_mode='AUTO';S.render.resolution_x=int(393*sc);S.render.resolution_y=int(852*sc);S.render.image_settings.file_format='OPEN_EXR';S.render.image_settings.color_mode='RGBA';S.render.image_settings.color_depth='16';S.view_settings.view_transform='Standard'
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;co.location=(0,0,4.7);co.rotation_euler=(math.pi/2,0,0);cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=24*600/852;cam.shift_y=(665-426)/852;cam.clip_end=900
def mk(name,V,Q,at={},smooth=True):
    m=bpy.data.meshes.new(name);m.vertices.add(len(V));m.vertices.foreach_set('co',V.astype(np.float32).ravel());Q=Q.astype(np.int32);m.loops.add(Q.size);m.loops.foreach_set('vertex_index',Q.ravel());m.polygons.add(len(Q));m.polygons.foreach_set('loop_start',np.arange(0,Q.size,Q.shape[1],dtype=np.int32));m.update(calc_edges=True)
    for k,v in at.items():
        if v.ndim==2 and v.shape[1]==4:a=m.attributes.new(k,'FLOAT_COLOR','POINT');a.data.foreach_set('color',v.astype(np.float32).ravel())
        elif v.ndim==2:a=m.attributes.new(k,'FLOAT_VECTOR','POINT');a.data.foreach_set('vector',v.astype(np.float32).ravel())
        else:a=m.attributes.new(k,'FLOAT','POINT');a.data.foreach_set('value',v.astype(np.float32))
    if smooth:m.polygons.foreach_set('use_smooth',np.ones(len(Q),bool))
    o=bpy.data.objects.new(name,m);S.collection.objects.link(o);return o
def mat(name):m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();return m,t.nodes,t.links
class N:
    def __init__(s,n,l):s.n,s.l=n,l
    def __call__(s,ty,inp={},**k):
        x=s.n.new('ShaderNode'+ty)
        for a,b in k.items():setattr(x,a,b)
        for a,b in inp.items():
            if hasattr(b,'is_output') or isinstance(b,bpy.types.NodeSocket):s.l.new(b,x.inputs[a])
            else:x.inputs[a].default_value=b
        return x
    def at(s,k,o='Fac'):return s('Attribute',attribute_name=k).outputs[o]
    def m(s,op,a,b=0.,c=0.):return s('Math',{0:a,1:b,2:c},operation=op).outputs[0]
    def ramp(s,f,st):
        x=s('ValToRGB',{0:f});e=x.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for i,(p,c) in enumerate(st):e[i].position=p;e[i].color=(*c,1) if len(c)==3 else c
        return x.outputs[0]
    def mix(s,f,a,b,bt='MIX'):x=s('Mix',data_type='RGBA',blend_type=bt);[(s.l.new(v,x.inputs[i]) if isinstance(v,bpy.types.NodeSocket) else setattr(x.inputs[i],'default_value',v if i==0 else (*v,1))) for i,v in((0,f),(6,a),(7,b))];return x.outputs[2]
rgba=lambda c:np.c_[c,np.ones(len(c))]
idc=np.array([[1,0,0],[0,1,0],[0,0,1],[1,1,0],[0,1,1],[1,0,1],[1,1,1],[.0,.0,.0],[0,0,0]])
v=w['v'];lid=w['l'];gl=g['leafl'];L=g['leaf'];nl=len(L)
if ID:
    MATID=1;m,n,l=mat('id');X=N(n,l);l.new(X('Emission',{0:X.m('MULTIPLY',X('CameraData').outputs[1],.005) if mode=='z' else X.at('col','Color')}).outputs[0],X('OutputMaterial').inputs[0]);wood=twig=leaf=m
    mk('w',v,w['q'],{'col':rgba(idc[lid])}).data.materials.append(m);mk('t',w['tv'],w['tq'],{'col':rgba(idc[w['tl']])}).data.materials.append(m);mk('l',L.reshape(-1,3),np.arange(nl*4).reshape(-1,4),{'col':rgba(np.repeat(idc[gl],4,0))}).data.materials.append(m)
else:
    m,n,l=mat('wood');X=N(n,l);G=X.at('g','Vector');geo=X('NewGeometry');sepN=X('SeparateXYZ',{0:geo.outputs['Normal']}).outputs[2];pz=X('SeparateXYZ',{0:geo.outputs['Position']}).outputs[2]
    map1=X('Mapping',{0:G,3:(2.2,2.2,.42)}).outputs[0];map2=X('Mapping',{0:G,3:(7,7,1.3)}).outputs[0]
    no=X('TexNoise',{'Vector':map1,'Scale':1.6,'Detail':8,'Roughness':.62,'Distortion':.5}).outputs[0];fi=X('TexNoise',{'Vector':map2,'Scale':1.5,'Detail':6,'Roughness':.7}).outputs[0]
    warp=X('VectorMath',{0:map1,1:X('VectorMath',{0:X('TexNoise',{'Vector':map1,'Scale':1.2,'Detail':3}).outputs[1],3:.8},operation='SCALE').outputs[0]},operation='ADD').outputs[0]
    vo=X('TexVoronoi',{'Vector':warp,'Scale':.8},feature='DISTANCE_TO_EDGE').outputs[0]
    bark=X.ramp(no,[(.28,(.012,.010,.009)),(.47,(.055,.040,.030)),(.62,(.125,.092,.066)),(.80,(.26,.205,.150))]);groove=X.ramp(vo,[(0,(.10,.10,.10)),(.16,(1,1,1))]);bark=X.mix(1.,bark,groove,'MULTIPLY')
    big=X('TexNoise',{'Vector':geo.outputs['Position'],'Scale':.32,'Detail':5}).outputs[0]
    mo=X.m('MULTIPLY',X.ramp(X.m('ADD',sepN,X.m('MULTIPLY',X.m('SUBTRACT',big,.5),2.4)),[(.42,(0,0,0)),(.72,(1,1,1))]),X.ramp(X.m('MULTIPLY',pz,.028),[(.02,(1,1,1)),(.75,(.15,.15,.15))]))
    mossc=X.ramp(fi,[(.3,(.018,.026,.010)),(.7,(.085,.098,.034))]);col=X.mix(X.m('MULTIPLY',mo,.85),bark,mossc);wet=X.ramp(X.m('ADD',pz,X.m('MULTIPLY',fi,.5)),[(.55,(1,1,1)),(1.,(0,0,0))]);col=X.mix(wet,col,(.012,.011,.010));rough=X.m('SUBTRACT',.86,X.m('MULTIPLY',wet,.66))
    hh=X.m('ADD',X.m('ADD',X.m('MULTIPLY',no,.55),X.m('MULTIPLY',fi,.28)),X.m('MULTIPLY',X.m('MINIMUM',vo,.2),1.6));bu=X('Bump',{'Strength':.95,'Distance':.42,'Height':hh}).outputs[0]
    # ember light lives in the deepest cracks only, in broken patches
    pat=X.ramp(X('TexNoise',{'Vector':X('Mapping',{0:G,3:(.5,.5,.13)}).outputs[0],'Scale':1.,'Detail':3}).outputs[0],[(.585,(0,0,0)),(.72,(1,1,1))]);line=X.ramp(vo,[(0,(1,1,1)),(.022,(.12,.12,.12)),(.05,(0,0,0))]);amt=X.m('MULTIPLY',X.m('MULTIPLY',pat,line),X.at('glow'))
    hol=X.at('e');lc=X.at('col','Color');knot=X.mix(X.ramp(hol,[(.35,(0,0,0)),(1,(1,1,1))]),lc,X.mix(.30,lc,(1,.78,.45)))
    emC=X.mix(X.m('GREATER_THAN',hol,.02),X.mix(.30,(1,.36,.07),lc),knot);emS=X.m('ADD',X.m('MULTIPLY',amt,5. if AW else 0.),X.m('MULTIPLY',X.m('MULTIPLY',X.m('POWER',hol,3.),X.at('kon')),.95))
    col=X.mix(X.ramp(X.at('e'),[(.05,(0,0,0)),(.5,(1,1,1))]),col,(.010,.007,.005));b=X('BsdfPrincipled',{'Base Color':col,'Roughness':rough,'Normal':bu,'Emission Color':emC,'Emission Strength':emS});l.new(b.outputs[0],X('OutputMaterial').inputs[0]);wood=m
    faith=np.zeros(len(v));k=g['knots'][-1];faith[np.linalg.norm(v-k[:3],axis=1)<4]=1;glow=np.where(lid==7,.35,1.)*np.clip(1.25-v[:,2]/70,.35,1.2);cc=COL[lid];cc[faith>0]=COL[8]
    mk('w',v,w['q'],{'g':w['g'],'e':w['e'],'glow':glow,'kon':np.ones(len(v)) if AW else faith,'col':rgba(cc)}).data.materials.append(m)
    m,n,l=mat('twig');X=N(n,l);b=X('BsdfPrincipled',{'Base Color':(.05,.038,.028,1),'Roughness':.9});l.new(b.outputs[0],X('OutputMaterial').inputs[0]);mk('t',w['tv'],w['tq']).data.materials.append(m)
    if AW:
        rg=np.random.default_rng(1);base=np.array([[.42,.27,.055],[.10,.17,.24],[.36,.075,.030],[.10,.18,.085],[.17,.105,.25],[.42,.19,.20],[.50,.35,.13]])[gl];base=base*(.55+.75*g['leafc'][:,None])*rg.uniform(.8,1.2,(nl,1));m,n,l=mat('leaf');X=N(n,l);cl=X.at('col','Color');d=X('BsdfDiffuse',{0:cl}).outputs[0];tr=X('BsdfTranslucent',{0:X.mix(1.,cl,(1.6,1.35,1.),'MULTIPLY')}).outputs[0];mx=X('MixShader',{0:.55,1:d,2:tr}).outputs[0]
        em=X('Emission',{0:cl,1:.10}).outputs[0];l.new(X('AddShader',{0:mx,1:em}).outputs[0],X('OutputMaterial').inputs[0]);mk('l',L.reshape(-1,3),np.arange(nl*4).reshape(-1,4),{'col':rgba(np.repeat(base,4,0))},False).data.materials.append(m)
# water
m,n,l=mat('water');X=N(n,l)
if ID:l.new(X('Emission',{0:X.m('MULTIPLY',X('CameraData').outputs[1],.005) if mode=='z' else (0,0,0,1)}).outputs[0],X('OutputMaterial').inputs[0])
else:
    ps=X('NewGeometry').outputs['Position'];r1=X('TexNoise',{'Vector':X('Mapping',{0:ps,3:(.55,1.5,1)}).outputs[0],'Scale':1.0,'Detail':4,'Roughness':.55}).outputs[0]
    b=X('BsdfPrincipled',{'Base Color':(.004,.004,.0045,1),'Roughness':.045,'IOR':1.33,'Normal':X('Bump',{'Strength':.10,'Distance':.5,'Height':r1}).outputs[0]});l.new(b.outputs[0],X('OutputMaterial').inputs[0])
mk('water',np.array([[-600,1,0],[600,1,0],[600,800,0],[-600,800,0]]),np.array([[0,1,2,3]])).data.materials.append(m)
# the traveller, back to us: a cloak, a hood, a staff
sx=v[:,0]/v[:,1]*600+196.5;root=v[(v[:,1]<43)&(v[:,1]>27)&(sx>45)&(sx<135)&(v[:,2]>.45)&(v[:,2]<1.9)];p=root[np.argmax(root[:,2]-.10*root[:,1]-.02*np.abs(root[:,0]/root[:,1]*600+88))] if len(root) else np.array([-5,37,.3]);print('traveller at',p)
prof=np.array([[.30,0],[.29,.25],[.23,.62],[.20,.92],[.23,1.08],[.13,1.17],[.13,1.24],[.155,1.34],[.11,1.47],[.0,1.52]])*1.0;a=np.linspace(0,2*np.pi,16,endpoint=False);V=np.stack([(prof[:,0:1]*np.cos(a)*(1+.10*np.sin(3*a)*(prof[:,1:2]<.7))),prof[:,0:1]*np.sin(a)*.8,np.repeat(prof[:,1:2],16,1)],-1).reshape(-1,3);j=np.arange(9)[:,None]*16+np.arange(16);j2=np.arange(9)[:,None]*16+(np.arange(16)+1)%16;Q=np.stack([j,j2,j2+16,j+16],-1).reshape(-1,4)
m,n,l=mat('cloak');X=N(n,l);l.new((X('Emission',{0:X.m('MULTIPLY',X('CameraData').outputs[1],.005) if mode=='z' else (0,0,0,1)}) if ID else X('BsdfPrincipled',{'Base Color':(.05,.030,.020,1),'Roughness':.9})).outputs[0],X('OutputMaterial').inputs[0]);mk('man',V+p-[0,0,.06],Q).data.materials.append(m)
st=np.array([[x,y,z] for z in(0,1.75) for x,y in((.40,0),(.43,0),(.43,.03),(.40,.03))]);mk('staff',st+p-[0,0,.06],np.array([[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]),{},False).data.materials.append(m)
if not ID: # the lantern on the staff
    q=p+np.array([.44,-.05,1.45]);m,n,l=mat('lamp');X=N(n,l);l.new(X('Emission',{0:(1,.62,.25,1),1:9.}).outputs[0],X('OutputMaterial').inputs[0]);u=.085;mk('lamp',np.array([[x,y,z] for x in(-u,u) for y in(-u,u) for z in(-u*1.4,u*1.4)])+q,np.array([[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]),{},False).data.materials.append(m)
# light: one strong warm opening above and behind the crown; a dim sky so shadows keep their shape
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wn=wd.node_tree;bg=wn.nodes['Background'];bg.inputs[0].default_value=(0,0,0,1) if ID else ((.050,.046,.043,1) if AW else (.034,.036,.040,1));bg.inputs[1].default_value=0 if ID else 1
if not ID: # the opening in the cloud, so the water mirrors it
    X=N(wn.nodes,wn.links);D=X('VectorMath',{0:X('NewGeometry').outputs['Incoming'],1:(.02,-.93,-.37)},operation='DOT_PRODUCT').outputs[1];ga=X.m('POWER',X.m('MAXIMUM',D,0.),70.);wn.links.new(X.mix(1.,tuple(bg.inputs[0].default_value)[:3],X.mix(ga,(0,0,0),(2.4,1.45,.62) if AW else (.30,.31,.34)),'ADD'),bg.inputs[0])
def light(ty,loc,to,e,col,size):
    from mathutils import Vector
    d=bpy.data.lights.new('l',ty);d.energy=e;d.color=col;o=bpy.data.objects.new('l',d);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ty=='AREA':d.size=size
    elif ty=='SUN':d.angle=size
    else:d.shadow_soft_size=size
    o.visible_glossy=ty!='AREA'
if not ID:
    light('SUN',(-22,96,78),(4,52,12),15. if AW else 2.4,(1,.76,.46) if AW else (.80,.86,.95),.05)
    light('AREA',(-44,16,40),(2,58,18),19000 if AW else 7000,(1,.80,.58) if AW else (.82,.87,.95),26)
    k=g['knots'][-1];light('POINT',tuple(k[:3]-np.array([0,2.6,.2])),(0,0,0),230 if AW else 210,(1,.55,.18),.6)
    light('POINT',tuple(p+np.array([.3,-.8,1.4])),(0,0,0),26,(1,.62,.28),.1)
    if AW:
        for x,y,z,r,li in g['knots'][:-1]:light('POINT',(x,y-1.6,z),(0,0,0),30,tuple(COL[int(li)]*.7+.3*np.array([1,.8,.5])),.4)
S.render.film_transparent=True;S.render.filepath=out+mode+'.exr';S.render.use_persistent_data=False;bpy.ops.render.render(write_still=True);print(mode,'done',round(time.time()-t0))
