"""The three 3D pieces: the name (hd wide, hm tall), the cradle, and the shelf."""
import sys,time; sys.path.insert(0,'.')
import kit; from kit import *
import studio
from studio import *
class Quiet:
    def __setattr__(self,k,v): pass
quiet=lambda *a,**k: Quiet()
M_={}
def base(transparent=False,wall=True):
    S=kit.reset(); M=mats(); studio.look(M); M['steel'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.04
    if wall: sweep(M['green'],back=10,width=90,h=44,r=7)
    M_.clear(); M_.update(M); return S,M
def name(port,D=.85):
    S,M=base(); face,side=M['ivory'],M['brass']
    if not port:
        for w,x,al in (('ZAID',-.60,'RIGHT'),('KHAN',.80,'LEFT')):
            o=letters(w,'stix-bold.ttf',3.05,.95,face,side,(x,0,0),bev=.045,align=al); o.scale.x*=.86; o.scale.y*=1.2
        P=[(18,7.4,9.6),(11.5,6.1,8.5)]+helix(7.3,4.2,1.45,7.9,4.3,3,math.pi/2)+[(5.0,5.1,3.98),(3.1,3.9,3.62),(1.5,2.5,3.24),(.5,1.1,2.8),(.16,-.6,2.15),(.1,-2.1,1.42),(-.15,-3.4,.92),(-1.1,-4.5,.74),(-2.3,-5.1,.66),(-2.7,-5.9,.58),(-1.8,-6.5,.51),(.2,-6.35,.44),(2.6,-6.0,.36),(5.6,-5.9,.26),(9,-6.2,.16),(13,-6.9,.08)]
    else:
        for w,x,y,z in (('ZAID',-.25,1.6,3.05),('KHAN',.1,0,0)):
            o=letters(w,'stix-bold.ttf',2.62,.9,face,side,(x,y,z),bev=.04); o.scale.x*=.84; o.scale.y*=1.2
        box((-.25,1.6,2.95),(6.0,1.3,.2),M['lacq'],bev=.06)
        for x in (-2.9,2.4): cyl((x,1.6,0),(x,1.6,2.9),.09,M['brassd'])
        P=[(12,8.4,11.9),(5.5,6.6,10.7)]+helix(1.3,4.6,1.15,9.9,6.6,3,math.pi/2)+[(-.9,5.1,6.2),(-2.6,3.6,5.7),(-3.5,1.6,5.1),(-3.45,.0,4.3),(-2.4,-.9,3.55),(-.6,-.55,2.95),(1.4,-.35,2.62),(2.95,-.7,2.1),(3.45,-2.3,1.5),(2.7,-4.0,.98),(.8,-4.7,.8),(-1.5,-5.0,.68),(-2.3,-5.8,.58),(-1.2,-6.5,.48),(1.2,-6.4,.36),(4.2,-6.5,.22),(8,-7.0,.1)]
    P,s,tt,up,balls,pos,n=machine(M,P,D); dress(M,P,up,port); gs=gears(M,port); turn(gs,0); lights()
    if not port: camera((-.6,-19.5,4.0),(.3,0,2.15),47,1.6,(0,-.4,1.2))
    else: camera((-.2,-21,5.2),(0,0,3.3),47,1.8,(0,-.2,2))
    return dict(gs=gs,balls=balls,pos=pos,D=D)
def cradle_scene():
    import cradle as c; c.base=base; c.area=quiet; c.pool=quiet; r=c.scene(); lights(-1.5); r[2][0].id_data; return c,r
def shelf_scene():
    import shelf as s; s.base=base; s.area=quiet; s.pool=quiet; S,M=s.scene()
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.dimensions.x>50: o.data.materials.clear(); o.data.materials.append(M['green'])
    area((-8,-9,8),(0,0,.8),5,3000,(1,.88,.70)); area((9,-8,5),(1,0,.8),4,900,(.8,1,.9)); b=area((0,1.9,5.6),(0,0,.5),12,420,(1,.9,.72),sy=.5); b.visible_glossy=False
    for x in (-5.2,0,5.2): q=pool((x,-.6,6.5),(x,2.3,1.6),2600,78,(1,.86,.6)); q.visible_glossy=False
    q=pool((-2.9,.9,4.6),(-2.9,2.3,.9),900,60,(1,.86,.62),size=.4); S.cycles.max_bounces=12; S.cycles.transmission_bounces=10; studio.world_gradient((.006,.04,.025),(.05,.14,.10),(.18,.18,.12),.7); kit.S.view_settings.look='AgX - Punchy'; kit.S.view_settings.exposure=.25; return S
if __name__=='__main__':
    q=sys.argv[1]; t0=time.time()
    if q=='test':
        C=name(True); [setattr(b,'location',C['pos'](k*C['D'])) for k,b in enumerate(C['balls'])]; render('f3_tall.png',338,600,14)
        c,(S,M,balls,cam)=cradle_scene()
        for n,a in (('rest',(0,0)),('l',(34,0)),('r',(0,34))): c.pose(balls,*a); render(f'f3_{n}.png',960,540,14)
        shelf_scene(); render('f3_shelf.png',1200,400,18)
    if q in ('hd','hm'):
        C=name(q=='hm'); w,h=(1760,990) if q=='hd' else (810,1440)
        for f in range(28):
            turn(C['gs'],f/28)
            for k,b in enumerate(C['balls']): b.location=C['pos']((k+f/28)*C['D'])
            render(f'out/{q}/{f:03d}.jpg',w,h,11,95,'JPEG'); print(q,f,round(time.time()-t0),flush=True)
    if q=='shelf': shelf_scene(); render('sh_f.png',2400,800,44)
    if q=='cr':
        c,(S,M,balls,cam)=cradle_scene(); W,H=1920,1080; c.pose(balls,0,0); render('out/cr/rest.png',W,H,64); S.render.use_border=True; S.render.use_crop_to_border=True
        for side,(x0,x1,y0,y1) in c.REG.items():
            S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=x0,x1,1-y1,1-y0
            for d in range(34,0,-1): c.pose(balls,*((d,0) if side=='l' else (0,d))); render(f'out/cr/{side}{d:02d}.png',W,H,26)
    print('DONE',q,round(time.time()-t0),flush=True)
