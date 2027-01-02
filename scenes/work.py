import sys; sys.path.insert(0,'.')
import kit; from kit import *
from hero import R,CH,posts,helix
def img_mat(name,path,strength=1.0,rough=.12):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(path)); t.extension='EXTEND'
    b.inputs['Base Color'].default_value=(.005,.005,.005,1); n.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=strength; b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=0; b.inputs['Specular IOR Level'].default_value=.15; return m
import os
def rrect(w,h,r,n=12):
    o=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for a in np.radians(np.linspace(a0,a0+90,n)): o.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return np.array(o)
def slab(w,h,d,r,m,bev=.02,name='slab'):
    p=rrect(w,h,r); n=len(p); V=[(x,y,-d/2) for x,y in p]+[(x,y,d/2) for x,y in p]; F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=mesh(name,V,F,m,True); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=.9; b.harden_normals=True; return o
def screen(w,h,r,m,z):
    p=rrect(w,h,r); o=mesh('screen',[(x,y,z) for x,y in p],[tuple(range(len(p)))],m,False); uv=o.data.uv_layers.new()
    for l in o.data.loops: x,y=p[l.vertex_index]; uv.data[l.index].uv=(x/w+.5,y/h+.5)
    return o
def parent(objs,loc,rot):
    e=link(bpy.data.objects.new('e',None)); 
    for o in objs: o.parent=e
    e.location=loc; e.rotation_euler=rot; return e
def base(transparent=False,wall=True):
    S=kit.reset(); M=mats(); g=M['green'].node_tree.nodes['Principled BSDF']; g.inputs['Coat Weight'].default_value=0; pass
    M['alu']=mat('alu',(.10,.13,.12),.32,1); M['key']=mat('key',(.006,.009,.008),.45); M['glass']=mat('glass',(.002,.003,.003),.05,0,coat=1)
    if wall: sweep(M['green'],back=10,width=90,h=26,r=7)
    S.render.film_transparent=transparent; return S,M
def cogs(M,spec):
    for (x,y,z,r,n,mm,a) in spec:
        e=gear(r,n,.5,M[mm],hole=.72,spokes=6 if r>2 else 5,hm=M['brass'] if mm=='enamel' else M['brassd']); e.location=(x,y,z); e.rotation_euler.y=a
def lit(x=0):
    area((x-7,-10,9),(x,0,1),4.5,3400,(1,.87,.68)); area((x+9,-7,5),(x+1,0,1),4,320,(.7,1,.86)); area((x,8.5,13),(x,0,1.2),12,1600,(1,.88,.66),sy=1.4); area((x-12,2,4),(x-3,0,1.5),3,600,(.6,1,.78)); pool((x+.5,-3,9.5),(x+.5,10,3.2),8500,66)
def run(M,pts,D=.95,phase=.4,sup=()):
    from hero import machine
    P,s,tt,up,balls,pos,n=machine(M,pts,D,phase); 
    for X in sup: posts(M,P,up,[int(((P[:,:2]-np.array(X))**2).sum(1).argmin())])
def laptop(M):
    W,Dp=6.6,4.4; b=slab(W,Dp,.13,.22,M['alu'],.025); parts=[b]
    for r in range(6):
        n=[14,14,13,12,11,8][r]; y=1.62-r*.37; tot=W-.9; 
        for c in range(n):
            w=tot/n-.05
            if r==5 and c==3: pass
            k=slab(w,.31,.03,.045,M['key'],.006); k.location=(-tot/2+(c+.5)*tot/n,y,.075); parts.append(k)
    tp=slab(2.3,1.3,.01,.08,mat('tp',(.07,.095,.088),.28,1),.003); tp.location=(0,-1.36,.066); parts.append(tp)
    parent(parts,(0,0,.065),(0,0,0))
    lid=slab(W,Dp*.965,.07,.2,M['alu'],.02); bez=slab(W-.06,Dp*.965-.06,.012,.18,M['glass'],.003); bez.location.z=.036
    sc=screen(W-.34,(W-.34)*.625,.07,img_mat('g','greenlit2x.png',2.6),.0435); sc.location.y=.03
    a=math.radians(106); h=Dp*.965/2; e=parent([lid,bez,sc],(0,Dp/2-.05+ -math.cos(a)*-1*0+math.cos(math.pi-a)*h*1.0,.13+math.sin(a)*h),(a-0*math.pi,0,0))
    return e
def phone(M,img,w=2.0,h=4.33):
    b=slab(w,h,.2,.33,M['brass'],.05); f=slab(w-.05,h-.05,.205,.31,M['glass'],.02); s=screen(w-.17,(w-.17)*844/390,.25,img_mat('p',img,1.9,.3),.1045); isl=slab(.52,.15,.004,.07,M['glass'],.001); isl.location=(0,h/2-.24,.107)
    return parent([b,f,s,isl],(0,0,0),(math.pi/2,0,0))
def greenlit(port):
    S,M=base(); e=laptop(M)
    for o in list(S.collection.objects):
        if o.type=='EMPTY': o.rotation_euler.rotate_axis('Z',0)
    world=parent([o for o in S.collection.objects if o.type=='EMPTY'],(0,0,0),(0,0,math.radians(13)))
    run(M,[(16,8,8.4),(9,6.8,7.2),(4.5,5.6,6.5),(0,5.0,5.9),(-3.3,3.9,5.0),(-4.1,1.7,3.7),(-3.9,-.6,2.3),(-3.0,-2.9,1.2),(-.9,-4.3,.7),(2.0,-4.6,.5),(6,-4.9,.34),(14,-5.6,.1)],sup=[(4.5,5.6),(-4.1,1.7),(-.9,-4.3)])
    lit()
    cogs(M,[(-9.4,4.5,5.6,2.6,30,'enamel',.1),(-6.1,4.5,3.0,1.5,17,'brassd',.2),(-10.2,3.6,.9,1.9,22,'enamel',0)] if not port else [(-3.6,6.5,8.2,2.4,27,'enamel',0),(.6,6.5,9.6,1.6,18,'brassd',.1)])
    c=camera((-1.0,-16.5,5.0),(.25,0,2.0),45,3.2,(0,-.2,1.8)); c.data.shift_x=-.2 if not port else 0
    if port: aim(c,(-1.0,-22,5.8),(.1,0,2.1)); c.data.lens=66
def plate(port):
    S,M=base(); run(M,[(16,8,8.6),(9,6.5,7.4),(4.5,5.4,6.6),(0,5.2,6.0),(-3.6,4.6,5.3),(-4.6,2.6,4.3),(-3.4,1.2,3.4),(0,1.5,2.7),(4,2.0,2.1),(9,2.2,1.5),(18,2.0,.8)],sup=[(4.5,5.4),(-4.6,2.6),(4,2.0)]); lit()
    cogs(M,[(-9.4,4.5,5.6,2.6,30,'enamel',.1),(-6.1,4.5,3.0,1.5,17,'brassd',.2),(-10.2,3.6,.9,1.9,22,'enamel',0),(1.2,7.5,7.2,2.2,25,'enamel',0)] if not port else [(-3.2,7,7.6,2.4,27,'enamel',0),(3.8,7,1.2,1.8,20,'brassd',.1)])
    c=camera((0,-17,4.4),(0,0,3.0),46,1.5,(0,0,2.4)); c.data.shift_x=-.205 if not port else 0
def onephone(img,rot):
    S,M=base(True,False); e=phone(M,img); e.location=(0,0,0); e.rotation_euler=(math.pi/2,0,math.radians(rot)); lit(); camera((0,-17,0),(0,0,0),128)
def rack(port):
    S,M=base(); M['kraft']=mat('kraft',(.42,.27,.13),.7); rng=np.random.default_rng(7); W,DD,LV=7.4,1.7,4; hh=1.28
    for x in (-W/2,-W/6,W/6,W/2):
        for y in (-DD/2,DD/2): cyl((x,y,0),(x,y,LV*hh+.45),.075,M['brass'])
    for l in range(LV): box((0,0,.28+l*hh),(W+.1,DD+.1,.09),M['lacq'],bev=.03)
    fill=[1,.86,.52,.14]
    for l in range(LV):
        x=-W/2+.14
        while x<-W/2+W*fill[l]-.5:
            w=rng.uniform(.5,1.05); h=rng.uniform(.5,1.0); d=rng.uniform(.9,1.3)
            if x+w>W/2-.1: break
            m=[M['ivory'],M['kraft'],M['ivory'],M['brass'],M['lacq'],M['kraft']][rng.integers(6)]; box((x+w/2,rng.uniform(-.12,.05),.28+l*hh+.045+h/2),(w,d,h),m,bev=.035); x+=w+rng.uniform(.05,.16)
    for o in S.collection.objects:
        pass
    run(M,[(-22,5,7.6),(-10,3.9,6.6),(-4,3.3,6.2),(2,3.0,5.85),(4.9,2.2,5.3),(5.6,0,4.4),(5.2,-2,3.3),(5.8,-3.6,2.3),(8,-4.6,1.5),(14,-5.6,.6)],sup=[(-4,3.3),(5.2,-2)]); lit()
    cogs(M,[(-9.4,4.5,5.6,2.6,30,'enamel',.1),(-6.1,4.5,3.0,1.5,17,'brassd',.2),(-10.2,3.6,.9,1.9,22,'enamel',0)] if not port else [(-4.4,6.5,7.9,2.2,25,'enamel',0),(3.6,6.5,8.4,1.6,18,'brassd',.1)])
    c=camera((-2.2,-17,4.6),(.2,0,2.6),46,2.0,(0,-.6,2.4)); c.data.shift_x=-.2 if not port else 0
    if port: aim(c,(-2.4,-21,5),(.2,0,2.9)); c.data.lens=64
def bowl(port):
    S,M=base(); rng=np.random.default_rng(3)
    a=np.linspace(0,math.pi*.46,24); prof=[(2.2*math.sin(t),2.2-2.2*math.cos(t)) for t in a]; inn=[(x*.955,z*.955+.1) for x,z in prof][::-1]; pr=prof+inn; n=64
    V=[(x*math.cos(t),x*math.sin(t),z+.1) for t in np.linspace(0,2*math.pi,n,endpoint=False) for x,z in pr]; k=len(pr); F=[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)]; bw=mesh('bowl',V,F,M['enamel']); bw.data.materials.append(M['brass']); bw.data.polygons.foreach_set('material_index',[1 if j>=22 else 0 for i in range(n) for j in range(k-1)]); cyl((0,0,0),(0,0,.12),.9,M['brassd'])
    pts=[]; 
    for z,rad,cnt in ((.50,.5,3),(1.86,.55,6),(1.84,1.35,14),(2.1,.0,1),(.78,1.02,8),(.86,.28,1),(1.12,1.42,13),(1.16,.72,7),(1.42,.35,3),(1.50,1.62,15),(1.52,1.02,9)):
        for q in range(cnt):
            t=2*math.pi*q/cnt+rng.uniform(0,.1)+z*3; pts.append((rad*math.cos(t),rad*math.sin(t),z))
    for p in pts: sphere(R*1.15,M['steel'],p)
    run(M,[(-22,6,7.2),(-10,5,6.0),(-4.2,4.0,5.3),(-.2,3.2,4.7),(3.0,2.2,4.1),(3.9,.7,3.5),(2.9,-.3,3.0),(1.5,-.35,2.65)],sup=[(-4.2,4.0),(3.0,2.2)]); lit(); sphere(R,M['steel'],(.55,-.1,2.35))
    cogs(M,[(-4.6,6.8,2.9,2.3,26,'enamel',0),(-.9,6.8,1.3,1.5,17,'brassd',.1),(3.2,7.5,6.9,1.9,21,'enamel',.1)] if not port else [(-3.6,6.8,2.6,2.0,23,'enamel',0),(3.4,7,7.4,1.9,21,'enamel',.1)])
    c=camera((0,-17,4.8),(0,0,2.0),46,1.8,(0,-.5,1.5)); c.data.shift_x=.235 if not port else 0
    if port: c.data.lens=60
def pulse(port):
    S,M=base(); b=3.0; beat=[(0,0),(.9,0),(1.3,.34),(1.7,0),(2.1,0),(2.35,-.35),(2.75,2.9),(3.2,-1.15),(3.5,0),(4.1,0),(4.7,.62),(5.3,0),(5.9,0)]
    pts=[]
    for k in range(-3,4): pts+=[(x+k*5.9-1.6,0,b+z) for x,z in beat[:-1]]
    P=resample(catmull(pts,10),.04)[0]; P=smooth(P,9); T,side,up=frames(P)
    n=18; a=np.linspace(0,2*math.pi,n,endpoint=False); V=(P[:,None,:]+.075*(side[:,None,:]*np.cos(a)[None,:,None]+up[:,None,:]*np.sin(a)[None,:,None])).reshape(-1,3)
    mesh('rod',V,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(P)-1) for j in range(n)],M['brass'])
    Q=resample(P,.50)[0]
    for k,q in enumerate(Q): sphere(.215,M['enamel'] if k%7==3 else M['steel'],q)
    for x in np.arange(-19,20,5.9): 
        i=int(np.abs(P[:,0]-x-.0).argmin()); cyl((P[i,0],0,0),(P[i,0],0,P[i,2]),.06,M['brassd']); cyl((P[i,0],0,0),(P[i,0],0,.07),.2,M['brassd'])
    cogs(M,[(-9.0,5.5,5.4,2.5,28,'enamel',.1),(8.4,6.5,6.4,2.3,26,'enamel',0),(11.9,6.5,4.3,1.5,17,'brassd',.1)] if not port else [(3.6,6.5,7.6,2.3,26,'enamel',0)])
    lit(); c=camera((1.5,-17,4.0),(.6,0,3.35),50,2.0,(0,-.3,3))
def ring():
    S,M=base(True,False); bpy.ops.mesh.primitive_torus_add(major_radius=2.0,minor_radius=.16,major_segments=160,minor_segments=40,rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(M['brass'])
    for p in o.data.polygons: p.use_smooth=True
    lit(); camera((0,-17,0),(0,0,0),138)
def cog(n,hole,mm,lens):
    S,M=base(True,False); Rp=n*.1; gear(Rp,n,.5,M[mm],hole=hole,hm=M['brass'] if mm=='enamel' else M['brassd'],bev=.03)
    area((-9,-9,10),(0,0,0),7,2600,(1,.9,.75)); area((9,-9,-5),(0,0,0),6,900,(.8,1,.9)); area((0,-16,9),(0,0,0),5,1500 if mm=='brassd' else 2200,(1,.93,.8)); c=camera((0,-20,0),(0,0,0),50); c.data.type='ORTHO'; c.data.ortho_scale=2*(Rp+.24)
if __name__=='__main__':
    q=sys.argv[1]; jobs=sys.argv[2].split(','); 
    for j in jobs:
        nm,port=(j[:-1],True) if j.endswith('P') else (j,False)
        if nm.startswith('ph'): 
            i=int(nm[2]); onephone(['ps-list.png','ps-home.png','ps-drug.png'][i],[14,0,-14][i]); w,h,s=(300,540,16) if q=='t' else (700,1260,48); render(f'{j}_{q}.png',w,h,s); continue
        if nm.startswith('cog'):
            n,h,mm,px={'cogA':(36,.80,'enamel',1100),'cogB':(20,.80,'brassd',640),'cogC':(20,.80,'enamel',640)}[j]; cog(n,h,mm,0); render(f'{j}_f.png',px,px,24 if q=='t' else 70); continue
        if nm=='ring': ring(); render('ring_f.png',1000,1000,64); continue
        globals()[nm](port)
        if q=='t': render(f'{j}_t.png',*((560,315) if not port else (300,375)),12)
        else: render(f'{j}_f.png',*((2048,1152) if not port else (1120,1400)),34)
