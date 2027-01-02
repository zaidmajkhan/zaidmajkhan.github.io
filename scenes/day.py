"""Every still on the site, outdoors: the same pieces on low docks over still water."""
import sys; sys.path.insert(0,'.')
import kit; from kit import *
import work, world
from world import deck, open_sky, daymats
M_={}
def base(transparent=False,wall=True):
    S=kit.reset(); M=daymats(mats()); M['alu']=mat('alu',(.30,.34,.33),.28,1); M['key']=mat('key',(.010,.016,.014),.45); M['glass']=mat('glass',(.002,.003,.003),.05,0,coat=1); S.render.film_transparent=transparent; M_.clear(); M_.update(M); return S,M
def cogs(M,spec,level=-.34):
    for (x,y,z,r,n,mm,a) in spec:
        e=gear(r,n,.5,M[mm],hole=.72,spokes=6 if r>2 else 5,hm=M['brass'] if mm=='enamel' else M['brassd']); e.location=(x,y,z); e.rotation_euler.y=a; cyl((x,y+.3,level-.3),(x,y+.3,z),.09,M['brassd'])
work.base=base; work.lit=lambda x=0:None; work.cogs=lambda M,spec:None
def finish(port,loc,target,lens,shift,turn,f=2.6,focus=None,marks=False,sky_y=0,**k):
    k.setdefault('level',-.34); open_sky(M_,landmarks=marks,turn=turn,**k); c=camera(loc,target,lens,f,focus or (0,-.4,1.8)); c.data.shift_x=shift if not port else 0; c.data.shift_y=sky_y; return c
def greenlit(port):
    work.greenlit(port); deck(M_,8.6,6.6,0,-.1)
    cogs(M_,[(7.6,7.5,7.4,2.5,28,'enamel',.1),(11.3,7.5,5.4,1.5,17,'brassd',.1)] if not port else [(-3.4,7,8.4,2.2,25,'enamel',0)])
    finish(port,(-1.2,-17,3.1) if not port else (-1.0,-23,3.8),(.25,0,2.35) if not port else (.1,0,2.6),45 if not port else 62,-.2,25)
def plate(port):
    work.plate(port); cogs(M_,[(8.8,7.5,8.0,2.4,27,'enamel',0),(-7.6,7,6.4,2.2,25,'enamel',.1)] if not port else [(-3.2,7,8.4,2.2,25,'enamel',0)])
    finish(port,(0,-17,2.2),(0,0,3.1),46,-.205,70)
def rack(port):
    work.rack(port); deck(M_,9.2,3.6,0,0); cogs(M_,[(-7.4,6,5.6,2.3,26,'enamel',.1),(8.4,7,8.2,1.9,21,'brassd',.1)] if not port else [(-4.4,6.5,8.4,2.0,23,'enamel',0)])
    finish(port,(-2.2,-17.5,2.3) if not port else (-2.2,-22,2.8),(.2,0,2.85) if not port else (.2,0,3.1),45 if not port else 62,-.2,140)
def bowl(port):
    work.bowl(port); deck(M_,6.4,5.4,0,0); cogs(M_,[(-5.4,6.8,6.2,2.3,26,'enamel',0),(-1.6,7.4,3.2,1.4,16,'brassd',.1)] if not port else [(-3.4,6.8,5.6,2.0,23,'enamel',0)])
    finish(port,(0,-17,3.3),(0,0,2.25),46 if not port else 58,.235,205,focus=(0,-.5,1.5),marks=not port,dx=-52)
def pulse(port):
    work.pulse(port); cogs(M_,[(8.8,6.5,7.2,2.2,25,'enamel',0),(12.2,6.5,5.1,1.4,16,'brassd',.1)] if not port else [(3.6,6.5,8.2,2.1,24,'enamel',0)])
    finish(port,(1.5,-17,2.3),(.6,0,3.3),50,0,265,focus=(0,-.3,3),level=0)
class Quiet:   # stands in for the studio lamps
    def __setattr__(self,k,v): pass
quiet=lambda *a,**k: Quiet()
LOW=-.34
def posts(M,P,up,pts,r=.06):
    for i in pts:
        p=P[i]-up[i]*.05; cyl((p[0],p[1],LOW-.4),p,r,M['brassd']); cyl((p[0],p[1],LOW-.02),(p[0],p[1],LOW+.05),.2,M['brassd'])
work.posts=posts
def sky_only(turn=0):
    """light from the sky and sun, nothing else in frame"""
    for n in ('water','hills'): pass
    keep=set(bpy.data.objects); open_sky(M_,landmarks=False,turn=turn)
    for o in list(bpy.data.objects):
        if o not in keep and o.type=='MESH': bpy.data.objects.remove(o)
def cradle_scene():
    import cradle as c; c.base=base; c.area=quiet; c.pool=quiet; c.cogs=quiet; S,M,balls,cam=c.scene(); deck(M_,10.6,4.9,0,0)
    cogs(M_,[(-7.9,7,7.9,2.5,28,'enamel',.1),(3.4,7.8,8.6,1.8,21,'brassd',.1)]); open_sky(M_,landmarks=False,turn=318,level=LOW); aim(cam,(6.0,-16.4,3.5),(0,0,2.5)); cam.data.shift_y=.02; return S,M,balls,cam
def gap_scene():
    import gap as g; g.mats=lambda: (M_.update(daymats(mats())) or M_); g.sweep=quiet; g.area=quiet; g.pool=quiet; g.posts=posts; g.aim=lambda o,loc,t: aim(o,(loc[0],loc[1],2.5),(t[0],t[1],3.25)); put=g.setup(); deck(M_,9.6,5.6,1.9,-.5)
    for o in list(bpy.data.objects):
        if o.name.startswith('ge') and o.type=='EMPTY': cyl((o.location.x,o.location.y+.3,LOW-.3),(o.location.x,o.location.y+.3,o.location.z),.09,M_['brassd'])
    open_sky(M_,landmarks=False,turn=100,level=LOW); return put
def shelf_scene():
    import shelf as s; s.base=base; s.area=quiet; s.pool=quiet; S,M=s.scene()
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.dimensions.x>50: bpy.data.objects.remove(o)
    open_sky(M_,landmarks=True,turn=40,level=-1.5,scale=.62); S.cycles.max_bounces=12; S.cycles.transmission_bounces=10; aim(S.camera,(0,-17,1.75),(0,0,1.16)); return S,M
def cog(n,hole,mm,px,out,spp):
    S,M=base(True); Rp=n*.1; gear(Rp,n,.5,M[mm],hole=hole,hm=M['brass'] if mm=='enamel' else M['brassd'],bev=.03); sky_only(30); c=camera((0,-20,0),(0,0,0),50); c.data.type='ORTHO'; c.data.ortho_scale=2*(Rp+.24); render(out,px,px,spp)
def marble(n,mm):
    S,M=base(True); sphere(1,M[mm]); sky_only(60); camera((0,-20,0),(0,0,0),50); S.camera.data.type='ORTHO'; S.camera.data.ortho_scale=2.12; render(f'marble-{n}.png',200,200,48)
if __name__=='__main__':
    q=sys.argv[1]
    if q=='small':
        for n,(a,b,c,d) in dict(cogA=(36,.80,'enamel',1100),cogB=(20,.80,'brassd',640),cogC=(20,.80,'enamel',640)).items(): cog(a,b,c,d,f'{n}_f.png',40)
        for n,m in (('steel','steel'),('brass','brass'),('green','enamel')): marble(n,m)
        sys.exit()
    if q=='test2':
        S,M,balls,cam=cradle_scene(); import cradle as c
        for n,a in (('rest',(0,0)),('l',(34,0)),('r',(0,34))): c.pose(balls,*a); render(f'dc_{n}.png',960,540,14)
        put=gap_scene()
        for i,p in enumerate((.12,.95)): put(p); render(f'dg_{i}.png',560,315,10)
        shelf_scene(); render('ds_t.png',1200,400,18); sys.exit()
    for j in sys.argv[2].split(','):
        nm,port=(j[:-1],True) if j.endswith('P') else (j,False); globals()[nm](port)
        if q=='t': render(f'd_{j}_t.png',*((560,315) if not port else (300,375)),10)
        else: render(f'd_{j}_f.png',*((1920,1080) if not port else (1040,1300)),26)
