import sys; sys.path.insert(0,'.')
import kit; from kit import *
from work import slab
from scipy.ndimage import gaussian_filter, map_coordinates
SUN=(-52,24)     # azimuth from straight ahead is 180+; this is the light's side and height in degrees
def fbm(h,w,cells,oct,seed,ay=1.):
    rng=np.random.default_rng(seed); o=np.zeros((h,w)); amp=1; tot=0
    for k in range(oct):
        cx=cells*2**k; cy=max(2,int(cx*ay*h/w)); g=rng.standard_normal((cy+3,cx)); g=np.hstack([g,g[:,:3]])
        y=np.linspace(0,cy,h); x=np.linspace(0,cx,w,endpoint=False); o+=amp*map_coordinates(g,np.meshgrid(y,x,indexing='ij'),order=3,mode='nearest'); tot+=amp*amp; amp*=.53
    return o/math.sqrt(tot)
def sky_pixels(w=4096,seed=11,cover=-.10):
    """a painted morning: warm at the horizon, clear blue above, flat-bottomed clouds lit from the left"""
    h=w//2; v=(np.arange(h)+.5)/h; el=np.degrees((v-.5)*math.pi); u=(np.arange(w)+.5)/w
    k=np.array([-90,-12,-.5,1.5,5,11,20,38,90]); C=np.array([(.20,.33,.34),(.42,.55,.56),(1.15,.82,.52),(1.12,.88,.62),(.90,.92,.86),(.46,.74,.98),(.20,.52,.93),(.10,.36,.80),(.06,.24,.62)])
    base=np.stack([np.interp(el,k,C[:,c]) for c in range(3)],1)[:,None,:].repeat(w,1)
    E=el[:,None]; lo=(E>-2)
    n=fbm(h,w,26,7,seed,ay=2.3); warp=fbm(h,w,60,4,seed+1,ay=1.5); ii=np.meshgrid(np.arange(h),np.arange(w),indexing='ij'); n=map_coordinates(n,[ii[0]+warp*9,(ii[1]+warp*16)%w],order=1,mode='wrap')
    big=fbm(h,w,7,3,seed+2,ay=1.6); band=np.exp(-((E-9.5)/6.5)**2)*1.15+np.exp(-((E-27)/12)**2)*.45
    d=n*.62+big*.62+band*1.25-1.25+cover; a=np.clip(d/.55,0,1); a=a*a*(3-2*a)*np.clip((E-1.2)/3.5,0,1)
    s=8; lit=np.clip((d-np.roll(np.roll(d,-s*2,0),-s,1))*.9+.62,0,1)[...,None]; lit=gaussian_filter(lit,(2,2,0))
    cl=np.array([.66,.70,.76])*(1-lit)+np.array([1.45,1.36,1.24])*lit; hz=np.clip((7-E)/7,0,1)[...,None]*.55; cl=cl*(1-hz)+np.array([1.06,.90,.76])*hz
    A=(a*.93)[...,None]; return base*(1-A)+cl*A
_cache='sky.npy'
def sky_image():
    if not os.path.exists(_cache): np.save(_cache,sky_pixels().astype('float32'))
    P=np.load(_cache); h,w,_=P.shape; im=bpy.data.images.new('sky',w,h,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(np.concatenate([P,np.ones((h,w,1),'float32')],2).ravel()); im.update(); return im
def hazy(name,color,mix,haze=(.66,.76,.80)):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=.9
    e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*haze,1); x=t.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value=mix; o=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0]
    t.links.new(b.outputs[0],x.inputs[1]); t.links.new(e.outputs[0],x.inputs[2]); t.links.new(x.outputs[0],o.inputs[0]); return m
def water(M,size=900,rough=.02,bump=.10,level=0):
    m=mat('water',(.008,.050,.044),rough,0,spec=.5); n=m.node_tree; b=n.nodes['Principled BSDF']; b.inputs['IOR'].default_value=1.5; c=n.nodes.new('ShaderNodeTexCoord'); g=n.nodes.new('ShaderNodeMapping'); g.inputs['Scale'].default_value=(.32,1.15,1); t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.1; t.inputs['Detail'].default_value=3; u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.10
    n.links.new(c.outputs['Object'],g.inputs[0]); n.links.new(g.outputs[0],t.inputs['Vector']); n.links.new(t.outputs[0],u.inputs['Height']); n.links.new(u.outputs[0],b.inputs['Normal'])
    return mesh('water',[(-size,-60,level),(size,-60,level),(size,size,level),(-size,size,level)],[(0,1,2,3)],m,False)
def deck(M,w,d,x=0,y=0,h=.34,top=0):
    """a low green dock with a brass line, so things stand on something"""
    a=slab(w,d,h,.16,M['enamel'],bev=.05); a.location=(x,y,top-h/2); b=slab(w-.34,d-.34,.02,.10,M['brass'],bev=.004); b.location=(x,y,top+.001); c=slab(w-.42,d-.42,.03,.08,M['enamel'],bev=.004); c.location=(x,y,top+.002)
    for i in (-1,1):
        for j in (-1,1): cyl((x+i*(w/2-.5),y+j*(d/2-.4),top-h-1),(x+i*(w/2-.5),y+j*(d/2-.4),top-h+.02),.13,M['brassd'])
    return a
def hills(seed,y,height,color,mix,width=420,z=0):
    rng=np.random.default_rng(seed); x=np.linspace(-width,width,900); f=sum(np.sin(x*k+rng.uniform(0,6))*a for k,a in ((.011,1),(.027,.55),(.06,.25),(.16,.10),(.5,.05),(1.3,.045),(2.9,.03))); f=(f-f.min())/(f.max()-f.min()); top=height*(.25+.75*f)
    V=[(a,y,z-.5) for a in x]+[(a,y,b) for a,b in zip(x,top)]; n=len(x); return mesh('hill',V,[(i,i+1,n+i+1,n+i) for i in range(n-1)],hazy('h%d'%seed,color,mix),False)
def block(x,y,w,h,m,d=None,z=0): return box((x,y,z+h/2),(w,d or w*.8,h),m,.02)
def dallas(x0,y,s,m,m2):
    """stylised skyline: Reunion Tower, the slanted Fountain Place, Bank of America Plaza, and neighbours"""
    for dx,w,h in ((-15,3.0,7),(-11.4,2.6,11),(-8.2,2.8,9),(-2.2,3.0,17),(1.6,2.6,13.5),(5.2,3.1,21),(9.0,2.7,12),(12.2,3.2,15),(16,3.0,8.5),(19.4,2.6,6)): block(x0+dx*s,y,w*s,h*s,m if int(dx*7)%2 else m2)
    block(x0+5.2*s,y,2.0*s,1.6*s,m,z=21*s); cyl((x0+5.2*s,y,22*s),(x0+5.2*s,y,25.5*s),.14*s,m,8)
    a=x0-5.2*s; w=1.7*s; b=11*s; t=18.5*s; mesh('prism',[(a-w,y-w,0),(a+w,y-w,0),(a+w,y+w,0),(a-w,y+w,0),(a-w,y-w,b),(a+w,y-w,b),(a+w,y+w,b),(a-w,y+w,b),(a+w*.1,y-w,t),(a+w*.1,y+w,t)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(6,7,9),(5,6,9,8),(7,4,8,9)],m2,False)
    r=x0-22*s; cyl((r,y,0),(r,y,13*s),.55*s,m2,16)
    for q in (-1,1): cyl((r+q*1.25*s,y,0),(r+q*1.25*s,y,13*s),.22*s,m2,8)
    sphere(2.15*s,m,(r,y,14.6*s)); cyl((r,y,16*s),(r,y,19*s),.1*s,m,8)
def aggieland(x0,y,s,m,m2):
    """stylised Academic Building with its dome, and the water tower"""
    block(x0,y,20*s,5.2*s,m,6*s); block(x0,y-3.4*s,8*s,6.0*s,m2,2*s)
    for k in range(6): cyl((x0+(k-2.5)*1.35*s,y-5*s,.6*s),(x0+(k-2.5)*1.35*s,y-5*s,5.4*s),.26*s,m,12)
    mesh('ped',[(x0-4.4*s,y-5.3*s,5.9*s),(x0+4.4*s,y-5.3*s,5.9*s),(x0,y-5.3*s,7.7*s)],[(0,1,2)],m,False)
    cyl((x0,y,5*s),(x0,y,8.2*s),2.5*s,m2,32); d=sphere(2.55*s,m,(x0,y,8.1*s)); d.scale=(1,1,1.02); cyl((x0,y,10.4*s),(x0,y,12.4*s),.42*s,m2,12); cyl((x0,y,12.4*s),(x0,y,14.4*s),.07*s,m,6)
    w=x0+21*s; cyl((w,y,0),(w,y,10.5*s),.75*s,m2,16); b=sphere(3.1*s,m,(w,y,12.2*s)); b.scale=(1,1,.68); cyl((w,y,0),(w,y,1.6*s),1.3*s,m2,16)
def daymats(M):
    for n,c in (('enamel',(.0025,.075,.034)),('lacq',(.004,.085,.040))):
        b=M[n].node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.12
    M['steel'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.03; return M
def open_sky(M,landmarks=True,sun=3.6,turn=0,bump=.10,dx=0,scale=1.0,level=0,look=True):
    """swap the dark studio for water, sky and a far shore"""
    S=kit.S; w=S.world; t=w.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputWorld'); b=t.nodes.new('ShaderNodeBackground'); e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=sky_image(); c=t.nodes.new('ShaderNodeTexCoord'); g=t.nodes.new('ShaderNodeMapping'); g.inputs['Rotation'].default_value=(0,0,math.radians(turn)); t.links.new(c.outputs['Generated'],g.inputs[0]); t.links.new(g.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],b.inputs[0]); t.links.new(b.outputs[0],o.inputs[0])
    water(M,bump=bump,level=level); hills(3,330,10,(.08,.22,.12),.50); hills(5,260,5.5,(.05,.17,.07),.30); hills(8,205,2.6,(.025,.12,.04),.14)
    if landmarks:
        a,b2=hazy('lm',(.10,.17,.19),.34,(.62,.72,.80)),hazy('lm2',(.22,.27,.28),.36,(.74,.79,.82)); dallas(-58*scale+dx,235,1.25,a,b2); aggieland(44*scale+dx,235,1.35,b2,a)
    l=bpy.data.lights.new('sun','SUN'); l.energy=sun; l.color=(1,.87,.70); l.angle=math.radians(1.6); q=link(bpy.data.objects.new('sun',l)); az,el=math.radians(SUN[0]),math.radians(SUN[1]); d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); q.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    S.cycles.max_bounces=5; S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.look='None'; S.view_settings.exposure=.0
if __name__=='__main__':
    P=sky_pixels(2048); i=np.clip(P[::-1],0,None); i=i/(1+i*.18); i=np.clip(i,0,1)**(1/2.2); from PIL import Image; Image.fromarray(np.uint8(i*255)).crop((1000,290,2048,530)).save('sky_t.png')
