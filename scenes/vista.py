"""A misty green horizon with a huge pale sphere and hairline rings. The project pieces stand in front of it."""
import sys,time; sys.path.insert(0,'.')
import kit; from kit import *
import studio, work, final3
from final3 import quiet
from world import fbm, water, deck
from day import posts
work.posts=posts
os.environ['LOOK']='forest'; studio.LOOK='forest'
M_={}
def mist_pixels(w=2048):
    h=w//2; el=np.degrees(((np.arange(h)+.5)/h-.5)*math.pi); k=np.array([-90,-20,-3,0,2.5,7,14,26,48,90])
    C=np.array([(.006,.022,.016),(.012,.040,.030),(.13,.15,.105),(.92,.72,.44),(.68,.58,.38),(.31,.345,.245),(.105,.185,.135),(.036,.092,.068),(.014,.048,.036),(.007,.026,.020)])
    b=np.stack([np.interp(el,k,C[:,c]) for c in range(3)],1)[:,None,:].repeat(w,1); n=fbm(h,w,9,6,5,ay=6.5); E=el[:,None]; band=np.exp(-((E-8)/9)**2)
    b=b*(1+.34*np.clip(n,-1.6,1.6)*band)[...,None]; return np.clip(b,0,None).astype('float32')
def mist_world():
    P=mist_pixels(); h,w,_=P.shape; im=bpy.data.images.new('mist',w,h,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(np.concatenate([P,np.ones((h,w,1),'float32')],2).ravel()); im.update()
    t=kit.S.world.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputWorld'); b=t.nodes.new('ShaderNodeBackground'); e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=im; t.links.new(e.outputs[0],b.inputs[0]); t.links.new(b.outputs[0],o.inputs[0])
def fog(name,color,mix,haze,rough=.9):
    m=mat(name,color,rough); t=m.node_tree; b=t.nodes['Principled BSDF']; e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*haze,1); x=t.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value=mix; o=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0]; t.links.new(b.outputs[0],x.inputs[1]); t.links.new(e.outputs[0],x.inputs[2]); t.links.new(x.outputs[0],o.inputs[0]); return m
def ridge(seed,y,height,color,mix,haze,width=300):
    rng=np.random.default_rng(seed); x=np.linspace(-width,width,1400); f=sum(np.abs(np.sin(x*k+rng.uniform(0,6)))*a for k,a in ((.012,1),(.031,.55),(.07,.30),(.19,.13),(.5,.06),(1.4,.03))); f=(f-f.min())/(f.max()-f.min()); top=height*(.12+.88*f**1.5)
    V=[(a,y,-.5) for a in x]+[(a,y,b) for a,b in zip(x,top)]; n=len(x); return mesh('ridge',V,[(i,i+1,n+i+1,n+i) for i in range(n-1)],fog('rg%d'%seed,color,mix,haze),False)
def vista(sx=24,sz=25,r=25,y=150,key=1.0,x=0,level=0):
    """sx, sz, r place the sphere; x shifts the foreground lights"""
    M=M_; mist_world(); water(M,size=700,rough=.06,bump=.055,level=level); w=bpy.data.materials['water'].node_tree.nodes['Principled BSDF']; w.inputs['Base Color'].default_value=(.004,.022,.016,1)
    ridge(4,300,17,(.05,.11,.08),.80,(.46,.42,.29)); ridge(9,225,10.5,(.03,.08,.055),.62,(.245,.27,.19)); ridge(12,175,5,(.015,.05,.034),.40,(.095,.135,.10))
    p=sphere(r,fog('moon',(.98,.90,.74),.26,(.74,.66,.47),.8),(sx,y+60,sz)); p.scale=(1,1,1)
    ring=fog('ring',(.9,.62,.25),.75,(1.0,.72,.34))
    for R,rx,ry in ((r*1.34,74,16),(r*1.62,80,-12)):
        bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=.13,major_segments=300,minor_segments=8,location=(sx,y+60,sz),rotation=(math.radians(rx),math.radians(ry),0)); bpy.context.object.data.materials.append(ring)
    l=bpy.data.lights.new('sun','SUN'); l.energy=3.0; l.color=(1,.86,.64); l.angle=math.radians(3); q=link(bpy.data.objects.new('sun',l)); d=Vector((-.80,-.10,.42)); q.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    area((x-7,-10,9),(x,0,1),4.5,2500*key,(1,.88,.70)); area((x+9,-7,6),(x+1,0,1),4,420*key,(.8,1,.9)); b=area((x,8.5,12),(x,0,1.2),12,1300*key,(1,.86,.62),sy=1.4); b.visible_glossy=False; b.visible_camera=False
    kit.S.view_settings.view_transform='AgX'; kit.S.view_settings.look='AgX - Punchy'; kit.S.view_settings.exposure=.25
def base(transparent=False,wall=True):
    S,M=final3.base(transparent,False); M['alu']=mat('alu',(.16,.20,.18),.30,1); M['key']=mat('key',(.006,.012,.010),.45); M['glass']=mat('glass',(.002,.003,.003),.05,0,coat=1); S.render.film_transparent=transparent; M_.clear(); M_.update(M); return S,M
work.base=base; work.lit=quiet; work.cogs=quiet
def cam(loc,target,lens=None):
    c=kit.S.camera; aim(c,loc,target); 
    if lens: c.data.lens=lens
def greenlit(port):
    work.greenlit(port); deck(M_,8.8,6.8,0,-.1); vista(sx=34 if not port else 14,sz=33,r=24,level=-.34); cam((-1.0,-17,2.9) if not port else (-1.0,-23,3.4),(.25,0,2.55) if not port else (.1,0,3.0))
def plate(port):
    work.plate(port); vista(sx=10 if not port else -6,sz=30,r=27,level=-.34); cam((0,-17,2.0),(0,0,3.2))
def bowl(port):
    work.bowl(port); deck(M_,6.2,5.2,0,0); vista(sx=-30 if not port else 4,sz=27,r=22,level=-.34); cam((0,-17,3.0) if not port else (0,-20,3.2),(0,0,2.5))
def gap_scene():
    import gap as g
    g.mats=lambda:(M_.update(base(False,False)[1]) or M_); g.sweep=quiet; g.posts=posts; g.area=quiet; g.pool=quiet; real=aim; g.aim=lambda o,loc,t: real(o,(loc[0],loc[1],2.3),(t[0],t[1],3.35)); 
    import kit as k; old=k.reset; g.reset=old; g.kit=type('K',(),{'reset':staticmethod(lambda:kit.S)}); base(); g.mats=lambda:M_; put=g.setup()
    for o in bpy.data.objects:
        if o.parent and o.parent.name.startswith('ge'): o.hide_render=True
    deck(M_,9.6,5.6,1.9,-.5); vista(sx=20,sz=30,r=24,level=-.34); return put
def cradle_scene():
    import cradle as c; c.base=base; c.area=quiet; c.pool=quiet; c.cogs=quiet; r=c.scene(); vista(sx=-20,sz=33,r=23,x=-1.5); aim(r[3],(6.0,-16.4,3.3),(0,0,2.55)); return c,r
def shelf_scene():
    import shelf as s; s.base=base; s.area=quiet; s.pool=quiet; S,M=s.scene()
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.dimensions.x>50: bpy.data.objects.remove(o)
    vista(sx=2,sz=17,r=17,level=-1.7); area((-9,-9,8),(0,0,.8),6,2100,(1,.88,.70)); area((10,-8,5),(2,0,.8),4,700,(.82,1,.9)); S.cycles.max_bounces=12; S.cycles.transmission_bounces=10; S.camera.data.lens=37.5; aim(S.camera,(0,-17,2.0),(0,0,1.22)); return S,M
Y=58   # how far away the bridge is
def bridge():
    M=M_; st=fog('stone',(.16,.24,.19),.16,(.40,.40,.29),.8); box((0,Y,2.62),(200,1.5,.30),st,.02); box((0,Y-.72,2.86),(200,.06,.20),st,.01)
    for k in range(-16,17):
        x=k*6.2; box((x,Y,1.1),(.62,1.3,3.0),st,.03)
        a=np.linspace(0,math.pi,20); R=2.79; V=[(x+3.1+R*math.cos(t),Y-.55,.0+1.05+min(1.45,1.45*math.sin(t))) for t in a]; W=[(p[0],p[1],2.5) for p in V]; n=len(V); mesh('arch',V+W,[(i,i+1,n+i+1,n+i) for i in range(n-1)],st,False)
def train():
    """an engine and hopper cars with pale loads, like the one in the old opening"""
    red=fog('cab',(.38,.075,.035),.06,(.5,.42,.28),.45); gr=fog('car',(.045,.20,.12),.06,(.4,.4,.28),.45); br=fog('car2',(.30,.11,.05),.06,(.4,.4,.28),.5); load=fog('load',(.93,.88,.74),.05,(.8,.7,.5),.9); dk=fog('und',(.02,.03,.025),.10,(.4,.4,.28),.7); z=2.95; x=0
    def wheels(a,b):
        for q in (a+.45,a+.85,b-.85,b-.45): cyl((q,Y-.52,z+.16),(q,Y-.44,z+.16),.16,dk,16)
    box((x-1.9,Y,z+.34),(3.8,.95,.16),dk,.02); box((x-2.3,Y,z+.86),(2.7,.78,.90),red,.05); box((x-.72,Y,z+1.0),(.82,.92,1.2),red,.05); box((x-.16,Y,z+.70),(.55,.80,.60),red,.05); box((x-.72,Y-.47,z+1.24),(.56,.02,.34),dk,.01); box((x-2.3,Y-.40,z+.92),(2.5,.02,.13),M_['brass'],.005); wheels(x-3.7,x-.1); x-=4.15
    for k in range(13):
        m=(gr,br,gr,red,gr,br)[k%6]; L=3.35; c=x-L/2; box((c,Y,z+.34),(L,.85,.12),dk,.02)
        V=[(c-L/2+.28,Y-.36,z+.40),(c+L/2-.28,Y-.36,z+.40),(c+L/2-.28,Y+.36,z+.40),(c-L/2+.28,Y+.36,z+.40),(c-L/2,Y-.50,z+1.22),(c+L/2,Y-.50,z+1.22),(c+L/2,Y+.50,z+1.22),(c-L/2,Y+.50,z+1.22)]; mesh('hop',V,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(0,3,2,1)],m,False)
        for q in np.linspace(-L/2+.3,L/2-.3,7): box((c+q,Y-.47,z+.84),(.05,.06,.74),m,.005)
        u=sphere(1,load,(c,Y,z+1.16)); u.scale=(L/2-.14,.44,.30); wheels(c-L/2,c+L/2); x-=L+.28
    return -x
def hero(port,part):
    S,M=base(); vista(sx=6 if not port else 0,sz=36 if not port else 42,r=33 if not port else 27); 
    far=[o for o in bpy.data.objects if o.name.startswith('Sphere') or o.name.startswith('Torus')]
    c=camera((0,-19,3.2),(0,0,3.2+(1.55 if not port else 2.0)),47 if not port else 40); c.data.dof.use_dof=False
    for o in bpy.data.objects:
        if o.type=='LIGHT' and o.data.type=='AREA': o.hide_render=True
    if part=='back':
        for o in bpy.data.objects:
            if o.name.startswith(('ridge','water')): o.visible_camera=False
        return
    if part=='front': bridge(); S.render.film_transparent=True; [setattr(o,'visible_camera',False) for o in far]; return
    bridge(); before=set(bpy.data.objects); L=train(); S.render.film_transparent=True
    for o in set(bpy.data.objects)-before: o.location.x+=L/2
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); print('TRAIN',port,'len',round(L,2),[tuple(round(v,4) for v in wv(S,S.camera,Vector(p))[:2]) for p in ((-L/2,Y,2.95),(L/2,Y,2.95),(0,Y,5.2))],flush=True)
    for o in bpy.data.objects:
        if o.type=='MESH' and o.name.startswith(('ridge','water','Sphere','Torus')) and o in far+[x for x in bpy.data.objects if x.name.startswith(('ridge','water'))]: o.visible_camera=False
        if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('stone'): o.visible_camera=False
    return L
if __name__=='__main__':
    q=sys.argv[1]; t0=time.time()
    if q=='t':
        for j in sys.argv[2].split(','):
            if j=='gap': put=gap_scene(); put(.3); render('v_gap.png',640,360,14); continue
            if j=='cradle': c,(S,M,b,cm)=cradle_scene(); c.pose(b,34,0); render('v_cradle.png',640,360,14); continue
            if j=='shelf': shelf_scene(); kit.S.render.use_border=True; kit.S.render.use_crop_to_border=True; kit.S.render.border_min_x,kit.S.render.border_max_x,kit.S.render.border_min_y,kit.S.render.border_max_y=.49,.68,.18,.72; render('v_shelf.png',3200,985,40); continue
            if j=='hero':
                for p in ('back','front'): hero(False,p); render(f'v_h{p}.png',960,540,14)
                hero(False,'train'); render('v_htrain.png',960,540,14); continue
            p=j.endswith('P'); globals()[j[:-1] if p else j](p); render(f'v_{j}.png',*((640,360) if not p else (300,375)),14)
    if q=='hero':
        for port,(w,h),n in ((False,(2400,1350),''),(True,(1080,1920),'-tall')):
            for part,spp in (('back',36),('front',44),('train',48)):
                hero(port,part)
                sc=kit.S; sc.render.resolution_x,sc.render.resolution_y=w,h
                if part=='train' and port: continue
                render(f'out/vs_{part}{n}.png',w,h,spp)
    if q=='shelf': shelf_scene(); render('out/vs_shelf.png',2600,800,44)
    if q=='stills':
        for j in ('greenlit','plate','bowl','greenlitP','plateP','bowlP'):
            p=j.endswith('P'); nm=j[:-1] if p else j; globals()[nm](p); render(f'out/vs_{nm}{"-tall" if p else ""}.png',*((2048,1152) if not p else (1080,1350)),30)
    if q=='gap':
        put=gap_scene(); os.makedirs('out/gp',exist_ok=True)
        for f in range(64): put(f/63); render(f'out/gp/{f:03d}.jpg',1440,810,10,95,'JPEG')
    if q=='cradle':
        import json; from PIL import Image,ImageChops
        c,(S,M,b,cm)=cradle_scene(); reg={}; rest=None
        for n,a in (('rest',(0,0)),('l',(34,0)),('r',(0,34))):
            c.pose(b,*a); render(f'out/cr_{n}.png',960,540,20); i=Image.open(f'out/cr_{n}.png').convert('L')
            if n=='rest': rest=i; continue
            x0,y0,x1,y1=ImageChops.difference(rest,i).point(lambda v:255 if v>24 else 0).getbbox(); reg[n]=[max(0,x0/960-.02),min(1,x1/960+.02),max(0,y0/540-.03),min(1,y1/540+.03)]
        json.dump(reg,open('out/cr/reg.json','w')); print('REG',reg,flush=True); W,H=1920,1080; c.pose(b,0,0); render('out/cr/rest.png',W,H,48); S.render.use_border=True; S.render.use_crop_to_border=True
        for side,(x0,x1,y0,y1) in reg.items():
            S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=x0,x1,1-y1,1-y0
            for d in range(34,0,-1): c.pose(b,*((d,0) if side=='l' else (0,d))); render(f'out/cr/{side}{d:02d}.png',W,H,22)
    print('DONE',q,round(time.time()-t0),flush=True)
