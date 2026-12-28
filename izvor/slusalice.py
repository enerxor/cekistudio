# Crne bežične slušalice: oblik iz matematičkih tijela spojenih glatko, render u Cyclesu. Mjere su u mm.
import numpy as np, bpy, sys, math, os
from skimage.measure import marching_cubes
from mathutils import Matrix, Vector
arg=dict(a.split('=') for a in sys.argv[1:]); OUT=arg.get('out','o'); RES=int(arg.get('res',500)); SPP=int(arg.get('spp',48)); H=float(arg.get('h',.16)); SHOTS=arg.get('shots','bud').split(',')
smin=lambda a,b,k:np.minimum(a,b)-np.maximum(k-np.abs(a-b),0)**3/(6*k*k)
smax=lambda a,b,k:-smin(-a,-b,k)
def capsule(p,a,b,r1,r2=None):
    a=np.array(a,float);b=np.array(b,float);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(r1+((r2 if r2 is not None else r1)-r1)*t)
def elips(p,c,r):
    q=(p-np.array(c))/np.array(r);k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/np.array(r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
N0=np.array([7.5,2.4,6.6]);ND=np.array([.84,.50,.20]);ND/=np.linalg.norm(ND)      # smjer prema uhu
GC=np.array([-1.6,-2.6,9.2])                                                       # rešetka na vanjskoj strani
def resetka(p):  # ovalni otvor gledan sa strane (y,z)
    q=p-GC;c,s=math.cos(.55),math.sin(.55);u=q[...,1]*c+q[...,2]*s;v=-q[...,1]*s+q[...,2]*c
    return np.sqrt((np.maximum(np.abs(u)-2.0,0))**2+v**2)-1.25
def senzor(p):
    q=p-np.array([1.3,-6.6,4.6]);u=q[...,0]*.8+q[...,2]*.6;v=-q[...,0]*.6+q[...,2]*.8
    return np.where(p[...,1]<-3,np.sqrt(np.maximum(np.abs(u)-.9,0)**2+v**2)-.95,9.)
def bud(p):
    st=p*np.array([1,.92,1]);
    stem=smax(capsule(st,(0,0,-30),(0.6,0,6),2.95,3.5),-(p[...,2]+16.2),1.0)
    glava=elips(p,(5.0,1.0,7.0),(7.9,8.6,7.7))
    d=smin(stem,glava,5.5)
    d=smin(d,capsule(p,N0,N0+ND*6.2,5.4,3.9),3.2)
    d=smax(d,(p-N0)@ND-7.6,.5)                                          # ravan kraj ispod silikona
    # udubljenje senzora sprijeda na dršku
    q=p-np.array([-.2,3.75,-6.2]);ud=np.sqrt(q[...,0]**2+(np.maximum(np.abs(q[...,2])-4.3,0))**2+(q[...,1]*1.0)**2)-1.15
    d=smax(d,-ud,.5)
    g=resetka(p);van=p[...,0]<1.5
    d=np.where(van,d+.30*np.clip(-g/.3+.5,0,1),d)
    d=d+.10*np.exp(-(senzor(p)/.12)**2)
    # tanki spojevi kućišta
    sp=np.abs((p-np.array([4.6,0,0]))@np.array([.93,.33,.12])/1.0)
    d=d+.13*np.exp(-(sp/.13)**2)*np.clip((p[...,2]+3)/4,0,1)
    d=d+.14*np.exp(-((p[...,2]+13.7)/.12)**2)+.14*np.exp(-((p[...,2]+14.7)/.12)**2)
    return d
def kutija(p,b,r):
    q=np.abs(p)-(np.array(b)-r);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def case(p):
    # zaobljeni oblutak: spljošteni superelipsoid
    b=np.array([30.3,10.9,22.6]);q=np.abs(p)/b;n=(q[...,0]**3.4+q[...,2]**3.4)**(2.35/3.4)+q[...,1]**2.35;f=n**(1/2.35)
    d=(f-1)*np.minimum(np.linalg.norm(p,axis=-1)/np.maximum(f,1e-6),30)*.9
    d=d+.22*np.exp(-((p[...,2]-7.6)/.17)**2)
    return d
def mreza(f,lo,hi,h,ime):
    ax=[np.arange(a,b,h) for a,b in zip(lo,hi)];v=np.empty([len(a) for a in ax],np.float32)
    yz=np.stack(np.meshgrid(ax[1],ax[2],indexing='ij'),-1)
    for i,x in enumerate(ax[0]): v[i]=f(np.concatenate([np.full(yz.shape[:2]+(1,),x),yz],-1))
    V,F,_,_=marching_cubes(v,0,spacing=(h,)*3);V=V+np.array(lo)
    # projekcija na plohu uklanja stepenice
    e=.03
    for _ in range(2):
        g=np.stack([f(V+e*np.eye(3)[k])-f(V-e*np.eye(3)[k]) for k in range(3)],-1)/(2*e);V=V-(f(V)/np.maximum((g*g).sum(-1),.2))[:,None]*g*.8
    m=bpy.data.meshes.new(ime);m.from_pydata([],[],[]) ;m.vertices.add(len(V));m.vertices.foreach_set('co',V.astype(np.float32).ravel())
    F=F[:,::-1];m.loops.add(F.size);m.loops.foreach_set('vertex_index',F.ravel().astype(np.int32));m.polygons.add(len(F));m.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype=np.int32));m.update(calc_edges=True);m.validate()
    m.polygons.foreach_set('use_smooth',np.ones(len(F),bool));return m,V
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(ime,boja,hrap,metal=0,coat=0,coat_r=.03,zrno=0):
    m=bpy.data.materials.new(ime);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*boja,1);b.inputs['Roughness'].default_value=hrap;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=coat_r
    if zrno:
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=zrno;t.inputs['Detail'].default_value=3;c=n.nodes.new('ShaderNodeTexCoord');n.links.new(c.outputs['Object'],t.inputs['Vector']);r=n.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=hrap*.75;r.inputs['To Max'].default_value=hrap*1.35;n.links.new(t.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],b.inputs['Roughness'])
    return m
def rupice(m,korak,r,os):  # šesterokutna mrežica rupica kao na zvučniku
    n=m.node_tree;b=n.nodes['Principled BSDF'];c=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=os;n.links.new(c.outputs['Object'],mp.inputs['Vector']);s=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(mp.outputs[0],s.inputs[0])
    def M(op,a,bb=None):
        k=n.nodes.new('ShaderNodeMath');k.operation=op
        for i,x in enumerate((a,bb)):
            if x is None: continue
            if isinstance(x,(int,float)): k.inputs[i].default_value=x
            else: n.links.new(x,k.inputs[i])
        return k.outputs[0]
    def sl(ox,oy):
        u=M('SUBTRACT',M('FLOORED_MODULO',M('ADD',M('DIVIDE',s.outputs[0],korak),ox),1.),.5);v=M('SUBTRACT',M('FLOORED_MODULO',M('ADD',M('DIVIDE',s.outputs[1],korak*1.732),oy),1.),.5);return M('SQRT',M('ADD',M('MULTIPLY',u,u),M('MULTIPLY',M('MULTIPLY',v,v),3.)))
    d=M('MINIMUM',sl(0,0),sl(.5,.5));mr=n.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=r*.8;mr.inputs['From Max'].default_value=r*1.15;n.links.new(d,mr.inputs[0])
    mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(0,0,0,1);mx.inputs[7].default_value=b.inputs['Base Color'].default_value;n.links.new(mr.outputs[0],mx.inputs[0]);n.links.new(mx.outputs[2],b.inputs['Base Color'])
    bu=n.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.6;bu.inputs['Distance'].default_value=.12;n.links.new(mr.outputs[0],bu.inputs['Height']);n.links.new(bu.outputs[0],b.inputs['Normal']);n.links.new(M('MULTIPLY',mr.outputs[0],.5),b.inputs['Specular IOR Level']);n.links.new(M('MULTIPLY',mr.outputs[0],b.inputs['Metallic'].default_value),b.inputs['Metallic'])
SJAJ=mat('sjaj',(.012,.012,.013),.2,coat=1,coat_r=.035,zrno=.35);MREZA=mat('mreza',(.05,.05,.055),.38,metal=.9);rupice(MREZA,.42,.30,(0,math.radians(90),.55))
METAL=mat('metal',(.32,.32,.34),.24,metal=1);SIL=mat('silikon',(.03,.03,.033),.42);SIL.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=0;ZV=mat('zvucnik',(.09,.09,.1),.36,metal=1);rupice(ZV,.5,.30,(0,0,0))
STAKLO=mat('senzor',(.002,.002,.003),.05,coat=1);LED=mat('led',(.9,.9,.9),.4);LED.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1);LED.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2
def lathe(prof,n=128,ov=1.):
    P=np.array(prof,float);a=np.arange(n)/n*2*np.pi;V=np.stack([np.outer(P[:,0],np.cos(a)),np.outer(P[:,0],np.sin(a))*ov,np.repeat(P[:,1:2],n,1)],-1).reshape(-1,3);F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(P)-1) for k in range(n)]
    m=bpy.data.meshes.new('l');m.from_pydata(V.tolist(),[],F);m.polygons.foreach_set('use_smooth',np.ones(len(F),bool));m.update();return m
def glatko(pts,n=70):
    from scipy.interpolate import splprep,splev
    t,_=splprep(np.array(pts,float).T,s=0,k=3);return np.array(splev(np.linspace(0,1,n),t)).T
def obj(m,ma,par=None):
    o=bpy.data.objects.new(m.name,m)
    if ma and not m.materials: m.materials.append(ma)
    sc.collection.objects.link(o);o.parent=par;return o
def napravi_bud():
    m,V=mreza(bud,(-6,-11,-21),(19,13,17),H,'bud')
    for x in (SJAJ,MREZA,METAL,STAKLO): m.materials.append(x)
    nf=len(m.polygons);c=np.empty(nf*3);m.polygons.foreach_get('center',c);c=c.reshape(-1,3);no=np.empty(nf*3);m.polygons.foreach_get('normal',no);no=no.reshape(-1,3)
    i=np.zeros(nf,np.int32);i[(resetka(c)<-.08)&(c[:,0]<1.5)]=1;i[(c[:,2]>-14.68)&(c[:,2]<-13.72)]=2;i[(c[:,2]<-15.95)&(np.hypot(c[:,0],c[:,1])<1.5)]=1
    i[senzor(c)<0]=3
    m.polygons.foreach_set('material_index',i);m.update();return m
def silikon():
    pr=glatko([[2.3,4.6],[2.45,6.6],[2.9,7.35],[3.7,7.2],[4.7,6.1],[5.65,4.2],[6.15,2.0],[6.2,.3],[6.05,-.5],[5.85,-.35],[5.75,.5],[5.4,2.2],[4.4,4.0]]);return lathe(pr,160,.86)
def par_bud(m,sl,zr,ime):
    e=bpy.data.objects.new(ime,None);sc.collection.objects.link(e);obj(m,None,e)
    q=Vector(ND).to_track_quat('Z','Y').to_matrix().to_4x4();T=Matrix.Translation(Vector(N0+ND*5.4))@q
    for me,ma in ((sl,SIL),(zr,ZV)):
        o=obj(me,ma,e);o.matrix_local=T
    return e
# ---- svjetlo: studijske trake s mekim prijelazom, bijele; rub se renderira odvojeno
def svj(ime,loc,w,h,e,meko=1,kol=None):
    m=bpy.data.materials.new(ime);m.use_nodes=True;n=m.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');em=n.nodes.new('ShaderNodeEmission');c=n.nodes.new('ShaderNodeTexCoord');s=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(c.outputs['Generated'],s.inputs[0])
    def M(op,a,b):
        k=n.nodes.new('ShaderNodeMath');k.operation=op
        for i,x in enumerate((a,b)):
            if isinstance(x,(int,float)): k.inputs[i].default_value=x
            else: n.links.new(x,k.inputs[i])
        return k.outputs[0]
    f=lambda x:M('POWER',M('MULTIPLY',M('MULTIPLY',x,M('SUBTRACT',1.,x)),4.),meko)
    n.links.new(M('MULTIPLY',M('MULTIPLY',f(s.outputs[0]),f(s.outputs[1])),e),em.inputs['Strength']);n.links.new(em.outputs[0],o.inputs[0])
    me=bpy.data.meshes.new(ime);me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)]);ob=obj(me,m);ob.location=loc;ob.rotation_mode='QUATERNION';ob.rotation_quaternion=(-Vector(loc)).to_track_quat('Z','Y');ob.visible_camera=False;return ob
# kamera gleda niz +y (prema -y stoji), x desno, z gore
KLJUC=[svj('gore',(-25,-45,90),120,60,13,.45),svj('lijevo',(-95,-55,10),46,150,11,.6),svj('desno',(100,-30,20),16,140,20,.3),svj('naprijed',(45,-120,-30),60,60,.7,1)]
RUB=[svj('rubL',(-80,75,10),50,150,16,.7),svj('rubD',(85,70,-5),50,150,16,.7),svj('rubG',(0,75,85),140,40,8,.8)]
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=8;cy.sample_clamp_indirect=6;sc.render.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.012,.012,.014,1)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=95;cam.data.clip_end=1000
im=sc.render.image_settings;im.file_format='PNG';im.color_mode='RGBA';im.color_depth='8'
def kadar(ime,okreti,sir,vis,D=170,dof=None,cz=0,cx=0):
    cam.location=(cx,-D,cz);cam.rotation_euler=(math.pi/2,0,0);cam.data.sensor_width=36;cam.data.sensor_fit='HORIZONTAL';cam.data.lens=36*D/sir
    cam.data.dof.use_dof=dof is not None
    if dof is not None: cam.data.dof.focus_distance=D+dof[0];cam.data.dof.aperture_fstop=dof[1]
    sc.render.resolution_x=RES;sc.render.resolution_y=int(RES*vis/sir)
    for o in SVI: o.hide_render=True;[setattr(c,'hide_render',True) for c in o.children_recursive]
    for o,mtx in okreti:
        o.matrix_world=mtx;o.hide_render=False;[setattr(c,'hide_render',False) for c in o.children_recursive]
    for pas,a,b in (('',KLJUC,RUB),('_r',RUB,KLJUC)):
        if pas and arg.get('rub','1')=='0': continue
        for o in a:o.hide_render=False
        for o in b:o.hide_render=True
        sc.world.node_tree.nodes['Background'].inputs[1].default_value=0 if pas else 1
        sc.render.filepath=os.path.abspath(f'{OUT}/{ime}{pas}.png');bpy.ops.render.render(write_still=True)
R=lambda x,y,z:Matrix.Rotation(math.radians(z),4,'Y')@Matrix.Rotation(math.radians(x),4,'X')@Matrix.Rotation(math.radians(y),4,'Z')   # y=okret oko drška, x=nagib, z=naginjanje u slici
CEN=Matrix.Translation((-4,0,0)) ; ZR=Matrix.Diagonal((-1,1,1,1))
def napravi_case():
    m,V=mreza(case,(-31,-12,-24),(31,12,24),max(H,.14),'case');m.materials.append(SJAJ);e=bpy.data.objects.new('kut',None);sc.collection.objects.link(e);obj(m,None,e)
    l=obj(lathe([[0,.05],[.55,.05],[.6,-.3]],48),LED,e);l.rotation_euler=(math.pi/2,0,0);l.location=(0,-10.82,1.5);return e
exec(open(arg.get('kadrovi','kadrovi.py')).read())
