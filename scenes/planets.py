"""One world per section. Each has its own sky, ground, and something huge overhead."""
import sys,time; sys.path.insert(0,'.')
import vista as vmod, shots; from vista import *
from shots import sky, star_field, sun, moon, start, pines
E_=[-90,-4,0,4,11,22,42,90]
def banded(x,y,z,r,cols,mix,haze,tilt=(0,14),scale=3.2):
    """a striped gas giant"""
    m=fog('giant',(1,1,1),mix,haze,.9); t=m.node_tree; b=t.nodes['Principled BSDF']; tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.05/r*4,.05/r*4,scale*.62/r*4); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.0; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.56; n.inputs['Distortion'].default_value=.10; c=t.nodes.new('ShaderNodeValToRGB'); e=c.color_ramp; e.elements[0].position=.30; e.elements[0].color=(*cols[0],1); e.elements[1].position=.72; e.elements[1].color=(*cols[-1],1)
    for k,q in enumerate(cols[1:-1]): x_=e.elements.new(.30+.42*(k+1)/(len(cols)-1)); x_.color=(*q,1)
    t.links.new(tc.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],n.inputs['Vector']); t.links.new(n.outputs[0],c.inputs[0]); t.links.new(c.outputs[0],b.inputs['Base Color'])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=r,location=(x,y,z),rotation=(math.radians(tilt[0]),math.radians(tilt[1]),0)); o=bpy.context.object; o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def discs(x,y,z,r,cols,mix,haze,rot):
    """flat rings, drawn as many thin bands"""
    rng=np.random.default_rng(4); R=r*1.28
    while R<r*2.35:
        w=r*rng.uniform(.018,.085); 
        if not (1.90<R/r<1.99):
            a=np.linspace(0,2*math.pi,361); V=[(R*math.cos(t),R*math.sin(t),0) for t in a]+[((R+w)*math.cos(t),(R+w)*math.sin(t),0) for t in a]; n=361; c=cols[rng.integers(len(cols))]; k=rng.uniform(.65,1.1); m=fog('disc',tuple(min(1,q*k) for q in c),mix,haze,.9); o=mesh('disc',V,[(i,i+1,n+i+1,n+i) for i in range(n-1)],m,False); o.location=(x,y,z); o.rotation_euler=tuple(math.radians(q) for q in rot)
        R+=w+r*rng.uniform(.002,.016)
def ground(color,rough,bump,scale=(.05,.16,1),level=0,detail=5,spec=.4,dist=1.2):
    m=mat('ground',color,rough,0,spec=spec); n=m.node_tree; b=n.nodes['Principled BSDF']; c=n.nodes.new('ShaderNodeTexCoord'); g=n.nodes.new('ShaderNodeMapping'); g.inputs['Scale'].default_value=scale; t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; t.inputs['Detail'].default_value=detail; u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=dist
    n.links.new(c.outputs['Object'],g.inputs[0]); n.links.new(g.outputs[0],t.inputs['Vector']); n.links.new(t.outputs[0],u.inputs['Height']); n.links.new(u.outputs[0],b.inputs['Normal']); return mesh('water',[(-700,-60,level),(700,-60,level),(700,700,level),(-700,700,level)],[(0,1,2,3)],m,False)
def spires(seed,y,n,hmin,hmax,color,mix,haze,width,lean=.25):
    """tall leaning rock or ice blades"""
    rng=np.random.default_rng(seed); V=[];F=[]
    for _ in range(n):
        x=rng.uniform(-width,width); h=rng.uniform(hmin,hmax); w=h*rng.uniform(.10,.24); l=h*rng.uniform(-lean,lean); i=len(V); V+=[(x-w,y,-3),(x+w,y,-3),(x+w*.72+l*.45,y,h*.48),(x+l,y,h),(x-w*.55+l*.5,y,h*.62)]; F.append((i,i+1,i+2,i+3,i+4))
    mesh('ridge',V,F,fog('sp%d'%seed,color,mix,haze),False)
def rocks(x=0,key=1.0,warm=(1,.88,.70),cool=(.8,1,.9)):
    area((x-7,-10,9),(x,0,1),4.5,2500*key,warm); area((x+9,-7,6),(x+1,0,1),4,460*key,cool); b=area((x,8.5,12),(x,0,1.2),12,1300*key,warm,sy=1.4); b.visible_glossy=False; b.visible_camera=False
    kit.S.view_settings.view_transform='AgX'; kit.S.view_settings.look='AgX - Punchy'; kit.S.view_settings.exposure=.25
def slabs(seed,y,n,xs,hmin,hmax,color,mix,haze,tilt=32):
    """broken plates of rock, thrown up at angles"""
    rng=np.random.default_rng(seed); m=fog('slab%d'%seed,color,mix,haze,.85)
    for _ in range(n):
        x=rng.uniform(*xs); h=rng.uniform(hmin,hmax); o=box((x,y+rng.uniform(-9,9),h*.18),(h*rng.uniform(.13,.24),h*rng.uniform(.25,.5),h*1.15),m,.04,rot=(math.radians(rng.uniform(-16,16)),math.radians(rng.uniform(-tilt,tilt)),math.radians(rng.uniform(-40,40)))); o.name='ridge_s'
def io(level=-.34,px=46,pz=47):
    sky(E_,[(.01,.03,.03),(.15,.27,.25),(.62,.80,.66),(.36,.62,.58),(.105,.315,.335),(.026,.125,.155),(.009,.046,.064),(.004,.018,.028)],mist=.62,seed=61); star_field(500,61); ground((.115,.150,.020),.70,1.0,(.16,.42,1),level,10,.2,1.9)
    ridge(62,310,34,(.07,.13,.14),.66,(.20,.37,.385)); cliff(65,250,-230,-30,78,14,(.075,.14,.165),.44,(.135,.28,.305)); cliff(66,240,40,230,12,66,(.085,.15,.17),.42,(.14,.285,.305)); cliff(67,165,-150,-58,34,7,(.055,.10,.12),.26,(.09,.19,.205)); cliff(68,150,70,150,6,26,(.05,.09,.11),.24,(.085,.18,.19)); slabs(69,118,5,(-80,90),9,20,(.05,.07,.075),.14,(.08,.16,.165),48); ridge(64,104,4.2,(.115,.15,.022),.14,(.17,.25,.15))
    banded(px,290,pz,30,[(.34,.12,.045),(.80,.52,.26),(.97,.86,.62),(.46,.19,.07),(.90,.72,.44)],.20,(.20,.42,.42)); sun((-.75,-.25,.42),3.4,(1,.92,.70)); rocks(0,1.0,(1,.92,.72),(.6,1,.95))
def cliff(seed,y,x0,x1,h0,h1,color,mix,haze):
    """a sheer wall of ice with a stepped top"""
    rng=np.random.default_rng(seed); n=46; x=np.linspace(x0,x1,n); t=np.interp(np.linspace(0,1,n),np.sort(np.r_[0,rng.uniform(0,1,7),1]),np.r_[h0,rng.uniform(min(h0,h1)*.7,max(h0,h1)*1.1,7),h1]); t=t*(1+.10*rng.uniform(-1,1,n)); V=[];F=[]
    for k in range(n): d=rng.uniform(-7,7); V+=[(x[k],y+d-5,-3),(x[k],y+d,t[k]*.55),(x[k]+rng.uniform(-1,1),y+d+rng.uniform(1,8),t[k])]
    for k in range(n-1): a=3*k; F+=[(a,a+3,a+4,a+1),(a+1,a+4,a+5,a+2)]
    mesh('ridge',V,F,fog('cl%d'%seed,color,mix,haze,.5),False)
def europa(level=-.34,px=20,pz=34):
    sky(E_,[(.02,.04,.05),(.16,.24,.27),(.40,.55,.57),(.235,.37,.40),(.085,.165,.19),(.026,.062,.080),(.008,.020,.030),(.004,.009,.014)],mist=.55,seed=71); star_field(1100,71); ground((.42,.58,.62),.30,.42,(.055,.16,1),level,9,.45,.55)
    ridge(74,330,13,(.26,.40,.44),.60,(.20,.32,.35)); cliff(75,255,-210,-22,62,20,(.34,.52,.57),.34,(.14,.235,.26)); cliff(76,215,62,200,16,74,(.27,.43,.48),.28,(.115,.20,.225)); cliff(77,170,-190,-74,42,9,(.17,.29,.335),.16,(.08,.15,.17))
    banded(px,310,pz,33,[(.22,.15,.11),(.70,.56,.42),(.97,.92,.82),(.38,.27,.20),(.90,.81,.68)],.07,(.15,.25,.28),tilt=(8,-20)); sun((.86,-.10,.30),4.4,(1,.97,.90)); rocks(0,.9,(1,.96,.88),(.66,.92,1))
def mars(level=-.34):
    sky(E_,[(.05,.02,.01),(.36,.19,.11),(1.10,.70,.42),(.88,.60,.40),(.46,.36,.275),(.165,.185,.165),(.060,.088,.088),(.025,.042,.046)],mist=.55,seed=81); ground((.32,.088,.034),.85,1.0,(.035,.13,1),level,6,.2,2.6)
    ridge(82,310,30,(.34,.13,.06),.74,(.66,.33,.165)); ridge(86,230,16,(.24,.085,.04),.52,(.40,.19,.10)); ridge(84,150,4.5,(.16,.055,.026),.28,(.20,.09,.05)); moon(34,290,52,11,.22,(.9,.55,.3),rings=(1.9,2.5),tilt=((74,16),(80,-12)),thin=.10,c=(1,.86,.66)); sun((-.80,-.20,.34),3.6,(1,.74,.46)); rocks(0,1.0,(1,.82,.60),(1,.86,.72))
def titan(level=0,px=-4,pz=48):
    sky(E_,[(.006,.035,.028),(.08,.20,.145),(.50,.66,.38),(.32,.52,.33),(.095,.305,.225),(.024,.140,.108),(.008,.056,.046),(.004,.026,.024)],mist=.62,seed=91); ground((.002,.050,.036),.08,.62,(.16,.52,1),level,5,.5,.35)
    ridge(92,310,9,(.05,.10,.085),.66,(.26,.31,.215)); ridge(94,230,4,(.02,.06,.05),.44,(.115,.165,.125)); banded(px,300,pz,25,[(.60,.44,.22),(.88,.74,.48),(.97,.88,.66),(.76,.58,.32)],.24,(.38,.42,.28),tilt=(18,-16),scale=5); discs(px,300,pz,25,[(.92,.78,.50),(.70,.56,.34),(.97,.90,.70),(.52,.42,.27)],.30,(.34,.38,.26),(72,-16,0)); sun((-.75,-.35,.45),3.0,(1,.90,.66)); rocks(-1.5,.95)
def nessus(level=-.34):
    sky(E_,[(.03,.02,.02),(.34,.26,.235),(1.02,.84,.70),(.84,.72,.63),(.48,.47,.45),(.17,.225,.235),(.05,.085,.098),(.02,.038,.050)],mist=.5,seed=101); ground((.10,.20,.20),.10,.12,(.3,1.1,1),level,3,.5,.14)
    pines_=lambda *a: pines(*a); red=(.34,.030,.022)
    ridge(102,310,24,(.30,.20,.19),.74,(.62,.50,.44)); canopy(103,210,7,(.40,.06,.045),.50,(.46,.29,.255),110,7,15,200); canopy(104,140,4,red,.26,(.28,.12,.10),90,5,11,130); moon(-44,290,44,24,.34,(.70,.60,.52),rings=(1.34,1.62),c=(.80,.90,.92)); sun((-.7,-.3,.45),3.0,(1,.90,.78)); rocks(0,1.0,(1,.90,.78),(.8,.96,1))
def canopy(seed,y,base_h,color,mix,haze,n,hmin,hmax,width):
    """flat-topped red trees"""
    rng=np.random.default_rng(seed); V=[];F=[]; xs=np.linspace(-width,width,300); g=lambda a: base_h*(.5+.3*np.sin(a*.04+seed)+.2*np.sin(a*.1+seed*2))
    for a in xs: V+=[(a,y,-60),(a,y,float(g(a)))]
    F+=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(299)]
    for x in np.sort(rng.uniform(-width,width,n)):
        h=rng.uniform(hmin,hmax); z=float(g(x))-.4; i=len(V); V+=[(x-.035*h,y,z),(x+.035*h,y,z),(x+.02*h,y,z+h*.8),(x-.02*h,y,z+h*.8)]; F.append((i,i+1,i+2,i+3))
        for q in range(5):
            cx=x+h*rng.uniform(-.30,.30); cz=z+h*rng.uniform(.66,.98); rx=h*rng.uniform(.22,.40); rz=h*rng.uniform(.07,.13); i=len(V); V+=[(cx+rx*math.cos(t),y,cz+rz*math.sin(t)) for t in np.linspace(0,2*math.pi,18,endpoint=False)]; F.append(tuple(range(i,i+18)))
    mesh('pines',V,F,fog('cn%d'%seed,color,mix,haze),False)
def arch(x,y,h,w,m,lean=0):
    """a tall pointed arch, like a needle's eye"""
    for sgn in (-1,1):
        t=np.linspace(0,1,40); X=x+sgn*w*(1-t**2.1)*.5+lean*t*h; Z=h*(t**.82)-3; W=w*.15*(1-t*.70)+.14; V=[(a-sgn*q,y,b) for a,b,q in zip(X,Z,W)]+[(a+sgn*q*.35,y,b) for a,b,q in zip(X,Z,W)]; n=40; mesh('ridge',V,[(i,i+1,n+i+1,n+i) for i in range(n-1)],m,False)
def violet():
    start(.35); sky(E_,[(.02,.018,.04),(.24,.215,.34),(.60,.50,.66),(.40,.345,.53),(.165,.155,.315),(.060,.064,.165),(.020,.026,.078),(.008,.012,.038)],mist=.85,seed=44,band=(.10,.075,.17)); star_field(1700,44); sun((-.6,-.3,.5),2.4,(.95,.92,1)); moon(-66,300,78,15,.14,(.3,.26,.4),rings=(1.7,2.1),tilt=((74,16),(80,-12)),thin=.12,c=(.95,.90,1))
    a1,a2=fog('ar1',(.72,.68,.84),.52,(.36,.315,.48),.6),fog('ar2',(.84,.80,.95),.30,(.27,.24,.39),.55); arch(58,290,92,40,a1,.05); arch(104,300,60,27,a1,-.04); arch(-8,300,48,21,a1,.03); arch(44,225,40,18,a2,-.05); arch(86,215,58,25,a2,.04)
    ridge(114,330,15,(.20,.17,.30),.66,(.38,.33,.50)); cliff(115,200,-190,-40,26,6,(.12,.10,.19),.46,(.25,.22,.36)); cliff(118,205,10,190,6,22,(.12,.10,.19),.46,(.25,.22,.36)); cliff(116,125,-110,110,6.5,5,(.05,.045,.095),.24,(.13,.115,.20)); pines(117,55,.6,(.010,.011,.026),.05,(.05,.045,.08),60,2.5,5.5,58); camera((0,-19,4.0),(0,0,7.6),34).data.dof.use_dof=False
def greenlit(port): work.greenlit(port); deck(M_,8.8,6.8,0,-.1); io(px=44 if not port else 14); cam((-1.0,-17,2.9) if not port else (-1.0,-23,3.4),(.25,0,2.55) if not port else (.1,0,3.0))
def plate(port): work.plate(port); europa(px=8 if not port else -6); cam((0,-17,2.0),(0,0,3.2))
def bowl(port): work.bowl(port); deck(M_,6.2,5.2,0,0); nessus(); cam((0,-17,3.0) if not port else (0,-20,3.2),(0,0,2.5))
def gap_scene():
    old=vmod.vista; vmod.vista=lambda *a,**k: mars(); put=vmod.gap_scene(); vmod.vista=old; return put
def cradle_scene():
    old=vmod.vista; vmod.vista=lambda *a,**k: titan(); r=vmod.cradle_scene(); vmod.vista=old; return r
if __name__=='__main__':
    q=sys.argv[1]; t0=time.time(); js=sys.argv[2].split(',') if len(sys.argv)>2 else []
    if q=='t':
        for j in js:
            if j=='gap': put=gap_scene(); put(.3)
            elif j=='cradle': c,(S,M,b,cm)=cradle_scene(); c.pose(b,34,0)
            elif j=='violet': violet()
            else: globals()[j](False)
            render(f'z_{j}.png',640,360,14)
    if q=='stills':
        for j in js:
            p=j.endswith('P'); nm=j[:-1] if p else j
            if nm=='violet': violet()
            else: globals()[nm](p)
            render(f'out/vs_{nm}{"-tall" if p else ""}.png',*((2048,1152) if not p else (1080,1350)),30)
    if q=='tall':   # phone framing: twice as tall as wide, with the piece in the upper part
        for j in js:
            globals()[j](True); cd=kit.S.camera.data; cd.lens*=.625; cd.shift_y=-.115; render(f'out/vs_{j}-tall.png',1080,2160,26)
    if q=='gap':
        put=gap_scene(); os.makedirs('out/gp',exist_ok=True)
        for f in range(64): put(f/63); render(f'out/gp/{f:03d}.jpg',1440,810,9,95,'JPEG')
    if q=='cradle':
        import json; from PIL import Image,ImageChops
        c,(S,M,b,cm)=cradle_scene(); reg={}; rest=None
        for n,a in (('rest',(0,0)),('l',(34,0)),('r',(0,34))):
            c.pose(b,*a); render(f'out/cr_{n}.png',960,540,20); i=Image.open(f'out/cr_{n}.png').convert('L')
            if n=='rest': rest=i; continue
            x0,y0,x1,y1=ImageChops.difference(rest,i).point(lambda v:255 if v>34 else 0).getbbox(); reg[n]=[max(0,x0/960-.02),min(1,x1/960+.02),max(0,y0/540-.03),min(1,y1/540+.03)]
        json.dump(reg,open('out/cr/reg.json','w')); print('REG',reg,flush=True); W,H=1920,1080; c.pose(b,0,0); render('out/cr/rest.png',W,H,40); S.render.use_border=True; S.render.use_crop_to_border=True
        for side,(x0,x1,y0,y1) in reg.items():
            S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=x0,x1,1-y1,1-y0
            for d in range(34,0,-1): c.pose(b,*((d,0) if side=='l' else (0,d))); render(f'out/cr/{side}{d:02d}.png',W,H,18)
    print('DONE',q,round(time.time()-t0),flush=True)
