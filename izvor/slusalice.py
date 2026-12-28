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
J=lambda *v:np.array(v,float)/np.linalg.norm(v)
ND=J(.86,.46,-.16);N0=np.array([8.2,1.6,6.0])      # smjer prema uhu
def oval(p,C,n,u,dug,sir,dub=4.):  # ovalna oznaka na plohi, gledana niz normalu n
    n=J(*n);u=np.array(u,float);u=J(*(u-n*(u@n)));w=np.cross(n,u);q=p-np.array(C)
    return np.where((q@n>-dub),np.hypot(np.maximum(np.abs(q@u)-(dug/2-sir/2),0),q@w)-sir/2,9.)
resetka=lambda p:np.minimum(oval(p,(-2.6,-2.6,3.6),(-.72,-.68,.12),(.22,0,1),7.6,2.9),oval(p,(4.4,-3.6,12.0),(-.10,-.62,.78),(.97,0,-.2),5.4,2.5))
def senzor(p):
    q=oval(p,(10.6,-4.4,3.0),(.40,-.9,-.16),(.3,0,.95),4.3,1.9,3.);return q
def donji(p): return oval(p,(0,-.1,-15),(.1,-.3,-1),(1,0,0),3.4,1.25,2.)
def _cijev():  # drška i glava su jedna cijev promjenjive debljine oko glatke krivulje: x, y, z, polumjer
    from scipy.interpolate import PchipInterpolator as I
    K=np.array([[.1,0,-20,2.62],[.0,0,-12,2.75],[-.05,0,-6,3.0],[.05,0,-1.5,3.45],[.75,0,2.0,4.25],[2.3,.05,4.6,5.35],[4.3,.15,6.1,6.3],[6.0,.5,6.5,6.65],[7.6,1.1,6.25,6.3],[9.2,1.9,5.9,5.4],[10.3,2.5,5.7,4.6]])
    t=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(K[:,:3],axis=0),axis=1))]);from scipy.ndimage import gaussian_filter1d as g
    u=np.linspace(0,t[-1],400);C=g(I(t,K)(u),14,axis=0,mode='nearest');return C[::2]
CIJEV=_cijev()
def bud(p):
    d=np.full(p.shape[:-1],99.)
    for q in CIJEV: d=np.minimum(d,np.sqrt((p[...,0]-q[0])**2+(p[...,1]-q[1])**2+(p[...,2]-q[2])**2)-q[3])
    d=smin(d,capsule(p,N0,N0+ND*6,4.2,3.3),1.2)
    d=smax(d,(p-N0)@ND-6.6,.4)
    d=smax(d,-(p@J(-.10,.30,1.)+14.3),1.3)
    q=oval(p,(1.0,-3,-7.6),(.42,-.9,0),(0,0,1),7.4,2.5,5.)                          # udubljenje za prst
    d=d+.22*(1/(1+np.exp(np.clip(q/.10,-40,40))))
    d=d+.16*np.clip(-resetka(p)/.22+.5,0,1)+.10*np.clip(-senzor(p)/.4+.5,0,1)+.35*np.clip(-donji(p)/.2+.5,0,1)
    sp=np.abs((p-np.array([7.4,0,0]))@J(.9,.42,-.12))                               # tanki spoj kućišta
    return d+.05*np.exp(-(sp/.09)**2)
VR=7.6   # visina spoja poklopca
def tijelo(p,m=0.):
    b=np.array([31.1-m,10.9-m,23.6-m]);q=np.abs(p)/b;n=(q[...,0]**3.5+q[...,2]**3.5)**(2.5/3.5)+q[...,1]**2.5;f=n**(1/2.5)
    return (f-1)*np.minimum(np.linalg.norm(p,axis=-1)/np.maximum(f,1e-6),30)*.9
def donjica(p):
    d=smax(tijelo(p),p[...,2]-VR,.5)
    q=np.abs(p[...,0])-13.5;jama=np.maximum(np.sqrt((q/11.)**2+(p[...,1]/6.4)**2)-1,0)*6.4-.6+np.where(p[...,2]<-9,9,0);d=smax(d,-jama,.8)
    d=d+.8*np.clip(-oval(p,(3,0,-23.6),(0,0,-1),(1,0,0),8.6,2.9,3.)/.25+.5,0,1)      # utičnica
    for x in (13.6,15.6,17.6): d=d+.5*np.clip(-oval(p,(x,0,-22),(0,0,-1),(1,0,0),1.05,1.,5.)/.2+.5,0,1)
    return d
def poklopac(p):
    d=smax(tijelo(p),-(p[...,2]-VR-.12),.5);u=tijelo(p,2.0)
    pr=.9-np.abs(p[...,0]);u=smax(u,pr,1.6)                                          # pregrada između dvije jame
    return smax(d,-u,.7)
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
SJAJ=mat('mat',(.014,.014,.0148),.46);MREZA=mat('mreza',(.05,.05,.055),.38,metal=.9);rupice(MREZA,.36,.30,(0,math.radians(90),0))
METAL=mat('metal',(.32,.32,.34),.24,metal=1);SIL=mat('silikon',(.028,.028,.03),.55);SIL.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=0;ZV=mat('zvucnik',(.09,.09,.1),.36,metal=1);rupice(ZV,.5,.30,(0,0,0))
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
MREZA2=mat('mreza2',(.05,.05,.055),.38,metal=.9);rupice(MREZA2,.36,.30,(0,0,0))
def napravi_bud():
    m,V=mreza(bud,(-6,-9,-17),(17,12,15),H,'bud')
    for x in (SJAJ,MREZA,METAL,STAKLO,MREZA2): m.materials.append(x)
    nf=len(m.polygons);c=np.empty(nf*3);m.polygons.foreach_get('center',c);c=c.reshape(-1,3);no=np.empty(nf*3);m.polygons.foreach_get('normal',no);no=no.reshape(-1,3)
    i=np.zeros(nf,np.int32);i[resetka(c)<-.05]=1;i[(i==1)&(c[:,2]>9)]=4;i[donji(c)<0]=3
    i[senzor(c)<0]=3
    m.polygons.foreach_set('material_index',i);m.update();return m
def silikon():
    pr=glatko([[1.9,5.2],[2.1,6.6],[2.7,7.3],[3.7,7.0],[4.7,5.9],[5.35,4.2],[5.6,2.4],[5.45,.8],[5.0,-.3],[4.4,-.75],[4.0,-.5],[4.1,.6]]);return lathe(pr,160,.93)
def par_bud(m,sl,zr,ime):
    e=bpy.data.objects.new(ime,None);sc.collection.objects.link(e);obj(m,None,e)
    q=Vector(ND).to_track_quat('Z','Y').to_matrix().to_4x4();T=Matrix.Translation(Vector(N0+ND*3.9))@q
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
    e=bpy.data.objects.new('kut',None);sc.collection.objects.link(e);h=max(H,.13)
    a,_=mreza(donjica,(-32,-12,-25),(32,12,9),h,'d');nf=len(a.polygons);c=np.empty(nf*3);a.polygons.foreach_get('center',c);c=c.reshape(-1,3)
    for x in (SJAJ,METAL): a.materials.append(x)
    i=np.zeros(nf,np.int32);i[oval(c,(3,0,-23.6),(0,0,-1),(1,0,0),8.6,2.9,3.)<.02]=1;a.polygons.foreach_set('material_index',i);obj(a,None,e)
    b,_=mreza(poklopac,(-32,-12,VR-1),(32,12,25),h,'p');b.materials.append(SJAJ);b.transform(Matrix.Translation((0,-9.6,-VR)))
    l=obj(b,None,e);l.location=(0,9.6,VR);l.name='poklopac'
    k=obj(lathe([[0,.05],[.42,.05],[.46,-.3]],48),LED,e);k.rotation_euler=(math.pi/2,0,0);k.location=(-10,-10.72,2.5);return e
exec(open(arg.get('kadrovi','kadrovi.py')).read())
