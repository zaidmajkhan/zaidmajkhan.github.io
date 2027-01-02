import sys; sys.path.insert(0,'.')
import kit; from kit import *
from work import base,slab,parent
from cradle import tube
def lathe(prof,m,n=96):
    k=len(prof); V=[(r*math.cos(t),r*math.sin(t),z) for t in np.linspace(0,2*math.pi,n,endpoint=False) for r,z in prof]
    return mesh('lathe',V,[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)],m)
def leather(name,color,scale,depth,rough=.5):
    m=mat(name,color,rough,0,coat=.25,coat_rough=.35,spec=.4); n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value=scale; c=n.nodes.new('ShaderNodeTexCoord'); u=n.nodes.new('ShaderNodeBump'); u.invert=True; u.inputs['Strength'].default_value=.55; u.inputs['Distance'].default_value=depth
    n.links.new(c.outputs['Object'],t.inputs['Vector']); n.links.new(t.outputs['Distance'],u.inputs['Height']); n.links.new(u.outputs[0],b.inputs['Normal']); return m
def glass(name,color,rough=0,ior=1.45):
    m=mat(name,color,rough,0); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=ior; return m
def basketball(M,r=.98):
    o=[sphere(r,leather('ball',(.44,.105,.015),46,.016),(0,0,0))]; dk=mat('seam',(.006,.005,.004),.55); a=np.linspace(0,2*math.pi,200); q=r*1.000
    o.append(tube([(0,-q*math.cos(t),q*math.sin(t)) for t in a],.021,dk)); o.append(tube([(q*math.sin(t),-q*math.cos(t),0) for t in a],.021,dk))
    for s in (-1,1):
        P=[]
        for t in a: x=.44+.38*math.sin(t)**2; rho=math.sqrt(1-x*x); P.append((s*q*x,-q*rho*math.cos(t),q*rho*math.sin(t)))
        o.append(tube(P,.021,dk))
    return parent(o,(0,0,r),(math.radians(-14),math.radians(17),math.radians(24)))
def cologne(M):
    def block(w,d,h,r,m,z,bev): s=slab(w,d,h,r,m,bev=bev); s.location=(0,0,z+h/2); return s
    clear=glass('clear',(.96,.98,.97)); amber=glass('amber',(1,.72,.34),0,1.36); b=amber.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(.85,.34,.05,1); b.inputs['Emission Strength'].default_value=.07; green=glass('gglass',(.05,.42,.24)); 
    a=[block(1.12,.52,1.42,.09,clear,0,.05),block(.94,.34,1.08,.05,amber,.17,.03)]
    a+=[cyl((0,0,1.42),(0,0,1.52),.17,M['brass'],48),block(.44,.44,.50,.05,M['enamel'],1.52,.035),block(.46,.46,.05,.05,M['brass'],1.52,.012)]
    pl=slab(.52,.34,.02,.03,M['brass'],bev=.006); pl.rotation_euler.x=math.pi/2; pl.location=(0,-.272,.72); a.append(pl)
    a.append(text('ZK','stix-bold.ttf',.27,.012,M['dark'],(0,-.288,.64),bev=.002))
    A=parent(a,(-.42,.05,0),(0,0,math.radians(-12)))
    b=[lathe([(0,0),(.36,0),(.40,.04),(.40,.78),(.34,.90),(.16,.95),(.15,1.02),(0,1.02)],green),lathe([(0,.08),(.33,.08),(.33,.60),(0,.60)],glass('juice',(.10,.60,.36),0,1.36)),cyl((0,0,1.0),(0,0,1.10),.17,M['brass'],48),sphere(.235,M['brass'],(0,0,1.30))]
    B=parent(b,(.62,-.28,0),(0,0,0)); return [A,B]
def books(M):
    z=0; page=mat('page',(.80,.72,.56),.8); cols=[('bk1',(.0035,.055,.027)),('bk2',(.82,.74,.58)),('bk3',(.05,.006,.008)),('bk4',(.010,.012,.011))]
    for k,((n,c),(w,d,h),rot,dx) in enumerate(zip(cols,((2.05,1.45,.34),(1.86,1.36,.26),(1.94,1.30,.36),(1.62,1.18,.24)),(3,-5,6,-9),(0,.04,-.05,.03))):
        m=mat(n,c,.42,0,coat=.3,coat_rough=.3); y=-d/2; o=[]
        o.append(box((0,.04,h/2),(w-.10,d-.10,h-.07),page,.01)); 
        for zz in (.018,h-.018): o.append(box((0,0,zz),(w,d,.036),m,.012))
        o.append(box((0,y+.02,h/2),(w,.045,h),m,.018))
        for s in (-1,1): o.append(box((s*w*.36,y-.004,h/2),(.035,.012,h*.84),M['brass'],.004))
        o.append(box((0,y-.004,h/2),(w*.34,.010,h*.30),M['brass'] if k!=1 else m,.004))
        parent(o,(dx,0,z),(0,0,math.radians(rot))); z+=h+.002
def football(M):
    L=1.18; R=.66; t=np.linspace(0,math.pi,60); prof=[(R*math.sin(a)**1.18,-L*math.cos(a)) for a in t]; prof[0]=(0,-L); prof[-1]=(0,L); o=[lathe(prof,leather('foot',(.17,.040,.012),60,.012,.46))]; w=mat('lace',(.86,.82,.72),.6); dk=mat('seam2',(.03,.008,.004),.6)
    rr=lambda z: R*math.sin(math.acos(-z/L))**1.18
    for a in (0,math.pi/2,math.pi,1.5*math.pi): o.append(tube([((rr(z)+.001)*math.cos(a),(rr(z)+.001)*math.sin(a),z) for z in np.linspace(-L*.985,L*.985,80)],.009,dk))
    a0=-math.pi/2; o.append(tube([(.0,-(rr(z)+.022),z) for z in np.linspace(-.42,.42,24)],.024,w))
    for z in np.linspace(-.36,.36,7): o.append(tube([((rr(z)+.022)*math.cos(a0+q),(rr(z)+.022)*math.sin(a0+q),z) for q in np.linspace(-.21,.21,12)],.026,w))
    for s in (-1,1):
        z=s*.70; o.append(tube([((rr(z)+.004)*math.cos(q),(rr(z)+.004)*math.sin(q),z) for q in np.linspace(0,2*math.pi,90)],.03,w))
    e=parent(o,(0,0,1.02),(math.radians(-16),math.radians(62),0)); lathe([(0,0),(.40,0),(.42,.05),(.30,.10),(.17,.24),(.20,.38),(.27,.46),(.24,.46),(.16,.38),(0,.34)],M['brass']); return e
def candles(M):
    data=[(.30,.74,.16,.92,1),(.55,.95,.42,1.10,1),(.70,1.02,.52,1.16,0),(.78,1.30,.66,1.44,1),(1.02,1.36,.88,1.52,0),(1.10,1.74,.98,1.90,1),(1.52,2.02,1.38,2.20,1)]
    for k,(a,b,lo,hi,up) in enumerate(data):
        x=(k-3)*.30; cyl((x,0,lo),(x,0,hi),.016,M['brass'],16); box((x,0,(a+b)/2),(.20,.20,b-a),M['enamel'] if up else M['ivory'],.022); cyl((x,0,0),(x,0,lo+.02),.009,M['brassd'],12)
    s=slab(2.3,.62,.09,.08,M['brass'],bev=.02); s.location=(0,0,.045)
STEP=2.72
def scene():
    S,M=base(wall=False); S.cycles.max_bounces=12; S.cycles.transmission_bounces=10; S.cycles.glossy_bounces=6
    wall=box((0,2.4,3),(60,.4,24),mat('wall',(.0105,.0115,.0110),.5,spec=.2),.01)
    top=slab(STEP*5+1.0,2.9,.34,.12,M['enamel'],bev=.05); top.location=(0,0,-.17); box((0,-1.452,-.17),(STEP*5+.6,.03,.07),M['brass'],.012)
    at=lambda k:(k-2)*STEP; n0=set(bpy.data.objects)
    for k,f in enumerate((basketball,cologne,books,football,candles)):
        before=set(bpy.data.objects); f(M); new=[o for o in bpy.data.objects if o not in before and o.parent is None]
        g=link(bpy.data.objects.new('g',None)); 
        for o in new: o.parent=g
        g.location=(at(k),-.1,0)
    area((-8,-9,8),(0,0,.8),5,2700,(1,.88,.70)); area((9,-8,5),(1,0,.8),4,620,(.74,1,.87)); area((0,-3,8.5),(0,.2,.5),9,620,(1,.93,.8),sy=2); area((0,1.9,5.6),(0,0,.5),12,420,(1,.9,.72),sy=.5)
    for x in (-5.2,0,5.2): pool((x,-.6,6.5),(x,2.3,2.0),900,70,(1,.9,.72))
    pool((-2.9,.9,4.6),(-2.9,2.3,.9),520,60,(1,.86,.62),size=.4)
    c=camera((0,-17,2.6),(0,0,1.16),44); c.data.sensor_width=36; return S,M
if __name__=='__main__':
    S,M=scene()
    if sys.argv[1]=='t': render('sh_t.png',1200,400,16)
    else: render('sh_f.png',2400,800,44)
