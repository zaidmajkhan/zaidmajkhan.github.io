"""Background shots with no objects in them, one per section, like cuts in a trailer."""
import sys,time; sys.path.insert(0,'.')
import vista as vmod; from vista import *
from scipy.ndimage import gaussian_filter
def sky(k,C,stars=0,mist=.34,seed=5,w=4096,band=None):
    h=w//2; el=np.degrees(((np.arange(h)+.5)/h-.5)*math.pi); b=np.stack([np.interp(el,k,np.array(C)[:,c]) for c in range(3)],1)[:,None,:].repeat(w,1); E=el[:,None]; n=fbm(h,w,9,6,seed,ay=6.5); b=b*(1+mist*np.clip(n,-1.6,1.6)*np.exp(-((E-10)/12)**2))[...,None]
    rng=np.random.default_rng(seed)
    if band:
        u=np.linspace(-180,180,w)[None,:]; m=fbm(h,w,22,6,seed+3,ay=1.6); d=(E-(22+.20*(u-90)+5*np.sin(u/24))); g=np.exp(-(d/8)**2)*np.clip(.55+.5*m,0,2); b+=g[...,None]*np.array(band)
    if stars: star_field(stars,seed)
    if False:
        s=np.zeros((h,w)); y=rng.integers(int(h*.52),int(h*.80),stars); x=rng.integers(0,w,stars); s[y,x]=rng.pareto(2.2,stars)*.5+.15; s=gaussian_filter(np.clip(s,0,9),.62)*3.2; f=np.clip((E-3)/16,0,1); b+=(s*f)[...,None]*np.array([1,.93,.78])
    P=np.clip(b,0,None).astype('float32'); im=bpy.data.images.new('sky',w,h,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(np.concatenate([P,np.ones((h,w,1),'float32')],2).ravel()); im.update()
    t=kit.S.world.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputWorld'); g=t.nodes.new('ShaderNodeBackground'); e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=im; t.links.new(e.outputs[0],g.inputs[0]); t.links.new(g.outputs[0],o.inputs[0])
def star_field(n,seed):
    """crisp points far behind everything"""
    rng=np.random.default_rng(seed); D=880
    for name,share,lo,hi,e in (('a',.80,.00030,.00050,.9),('b',.16,.00045,.0007,2.2),('c',.04,.0007,.0011,4.5)):
        V=[];F=[]
        for _ in range(int(n*share)):
            az=rng.uniform(-.62,.62); el=rng.uniform(.03,.72); r=D*rng.uniform(lo,hi); x,y,z=D*math.sin(az)*math.cos(el),D*math.cos(az)*math.cos(el),D*math.sin(el); i=len(V); V+=[(x+r*math.cos(t),y,z+r*math.sin(t)) for t in np.linspace(0,2*math.pi,8,endpoint=False)]; F.append(tuple(range(i,i+8)))
        m=mat('star'+name,(1,.94,.80),.5,emit=e); mesh('stars'+name,V,F,m,False)
def start(ex=.25):
    S,M=base(); kit.S.view_settings.view_transform='AgX'; kit.S.view_settings.look='AgX - Punchy'; kit.S.view_settings.exposure=ex; return S,M
def sun(d,e,c=(1,.86,.64)):
    l=bpy.data.lights.new('sun','SUN'); l.energy=e; l.color=c; l.angle=.05; q=link(bpy.data.objects.new('sun',l)); q.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler()
def moon(x,y,z,r,mix=.2,haze=(.7,.62,.44),rings=(1.34,1.62),tilt=((74,16),(80,-12)),bump=True,thin=.13,c=(.98,.90,.74)):
    m=fog('moon',c,mix,haze,.85)
    if bump:
        t=m.node_tree; b=t.nodes['Principled BSDF']; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.085*25/r*2; n.inputs['Detail'].default_value=9; u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.5; u.inputs['Distance'].default_value=r*.02; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],n.inputs['Vector']); t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal'])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=r,location=(x,y,z)); o=bpy.context.object; o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    g=fog('ring',(.9,.62,.25),.8,(1.0,.72,.34))
    for k,(a,b) in zip(rings,tilt): bpy.ops.mesh.primitive_torus_add(major_radius=r*k,minor_radius=thin,major_segments=400,minor_segments=8,location=(x,y,z),rotation=(math.radians(a),math.radians(b),0)); bpy.context.object.data.materials.append(g)
def pines(seed,y,base_h,color,mix,haze,n,hmin,hmax,width):
    rng=np.random.default_rng(seed); x=np.sort(rng.uniform(-width,width,n)); g=lambda a: base_h*(.55+.25*np.sin(a*.045+seed)+.20*np.sin(a*.11+seed*2)); V=[]; F=[]; xs=np.linspace(-width,width,400)
    for a in xs: V+= [(a,y,-60),(a,y,float(g(a)))]
    F+=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(399)]
    for a in x:
        h=rng.uniform(hmin,hmax); w=h*rng.uniform(.17,.24); z=float(g(a))-.3; L=7
        for q in range(L):
            t0=q/L; zz=z+h*(.10+.90*t0); ww=w*(1-t0)**.9*(1+.10*rng.uniform(-1,1)); hh=h*.235; i=len(V); V+=[(a-ww,y,zz),(a+ww,y,zz+.02*h*rng.uniform(-1,1)),(a,y,min(zz+hh,z+h*1.02))]; F.append((i,i+1,i+2))
        i=len(V); V+=[(a-.03*h,y,z-.5),(a+.03*h,y,z-.5),(a,y,z+h)]; F.append((i,i+1,i+2))
    mesh('pines',V,F,fog('pn%d'%seed,color,mix,haze),False)
def forest():
    start(); sky([-90,-3,0,4,12,25,50,90],[(.01,.03,.022),(.16,.19,.135),(.62,.54,.36),(.50,.47,.33),(.22,.29,.21),(.07,.135,.10),(.02,.05,.038),(.01,.03,.022)],mist=.42,seed=8)
    sun((-.7,-.3,.5),2.6); moon(40,240,50,34,.42,(.55,.51,.37))
    pines(3,170,15,(.05,.10,.075),.74,(.36,.37,.265),260,7,14,150); pines(5,110,8.5,(.03,.08,.055),.54,(.20,.245,.175),200,6,12,100); pines(8,66,4.2,(.018,.055,.038),.30,(.10,.15,.11),150,5,9.5,62); pines(13,38,.6,(.008,.028,.019),.08,(.05,.08,.06),110,4,7.6,38)
    camera((0,-19,5.2),(0,0,6.6),38).data.dof.use_dof=False
def shore():
    start(.3); sky([-90,-3,0,3,8,16,30,90],[(.01,.03,.022),(.20,.18,.12),(1.15,.80,.44),(.90,.66,.40),(.44,.42,.28),(.15,.22,.16),(.045,.10,.075),(.01,.03,.022)],mist=.5,seed=21)
    water(M_,size=700,rough=.07,bump=.10); w=bpy.data.materials['water'].node_tree.nodes['Principled BSDF']; w.inputs['Base Color'].default_value=(.004,.022,.016,1); sun((-.5,.75,.25),2.2); moon(-62,330,16,54,.50,(1.0,.76,.46),thin=.20)
    ridge(31,205,9,(.03,.08,.055),.55,(.34,.30,.19)); ridge(33,150,3.2,(.015,.05,.034),.32,(.11,.13,.09)); camera((0,-19,3.2),(0,0,4.6),40).data.dof.use_dof=False
def limb():
    start(.2); sky([-90,0,90],[(.010,.030,.022),(.022,.060,.044),(.008,.024,.018)],stars=1500,mist=.5,seed=33,band=(.030,.085,.060)); sun((-.85,-.25,.35),4.2); moon(38,120,-58,82,.03,(.1,.14,.1),rings=(1.16,1.24,1.25,1.36),tilt=((83,10),(83,10),(83,10),(83,10)),thin=.10); camera((0,-19,0),(0,0,3.2),36).data.dof.use_dof=False
def night():
    start(.35); sky([-90,-3,0,5,14,30,90],[(.01,.03,.022),(.06,.09,.065),(.27,.27,.18),(.125,.17,.12),(.04,.088,.064),(.014,.040,.030),(.006,.02,.015)],stars=1700,mist=.4,seed=44,band=(.085,.125,.085)); sun((-.6,-.3,.5),1.4); moon(-66,240,70,13,.10,(.3,.3,.22),rings=(1.7,2.1),tilt=((74,16),(80,-12)),thin=.09)
    ridge(41,260,24,(.04,.09,.065),.62,(.12,.145,.10)); ridge(43,190,12,(.02,.06,.042),.42,(.055,.085,.062)); pines(47,60,1.5,(.006,.022,.015),.08,(.03,.05,.038),170,3,7,60); camera((0,-19,4.0),(0,0,7.6),34).data.dof.use_dof=False
def shelf():
    vmod.shelf_scene(); S=kit.S; S.render.film_transparent=True; S.cycles.film_transparent_glass=True
    for o in bpy.data.objects:
        if o.type=='MESH' and (o.name.startswith(('ridge','water','Torus')) and o.dimensions.x>12 or o.dimensions.x>30 and not o.name.startswith('slab')): o.visible_camera=False
if __name__=='__main__':
    for j in sys.argv[2].split(','): globals()[j](); render(f'v_{j}.png' if sys.argv[1]=='t' else f'out/vs_{j}.png',*(((640,360) if sys.argv[1]=='t' else (2048,1152)) if j!='shelf' else ((1300,400) if sys.argv[1]=='t' else (2600,800))),16 if sys.argv[1]=='t' else (26 if j!='shelf' else 44))
    print('DONE')

