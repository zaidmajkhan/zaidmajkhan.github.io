import bpy, math, sys, os, numpy as np
from mathutils import Vector, Matrix
S=bpy.context.scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global S; S=bpy.context.scene
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(0.004,0.02,0.013,1); w.node_tree.nodes['Background'].inputs[1].default_value=1
    S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.use_adaptive_sampling=True; c.adaptive_threshold=0.03; c.max_bounces=5; c.glossy_bounces=4; c.diffuse_bounces=2; c.transmission_bounces=2
    c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    S.view_settings.view_transform='AgX'; 
    try: S.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    S.render.threads_mode='AUTO'; S.render.use_persistent_data=True
    return S
def mat(name,color,rough=.3,metal=0,coat=0,emit=0,spec=.5,coat_rough=.05,bump=0,bscale=80):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=coat_rough; b.inputs['Specular IOR Level'].default_value=spec
    if emit: b.inputs['Emission Color'].default_value=(*color,1); b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=4
        u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.02
        n.links.new(t.outputs[0],u.inputs['Height']); n.links.new(u.outputs[0],b.inputs['Normal'])
    return m
WALLS=dict(green=((.004,.060,.036),(.012,.11,.066)),black=((.0095,.0105,.0100),(.002,.036,.0165)),maroon=((.060,.0045,.009),(.16,.012,.022)),navy=((.006,.016,.050),(.014,.035,.10)),sand=((.50,.40,.28),(.42,.20,.07)))
WALL=os.environ.get('WALL','black')
def mats():
    return dict(
      brass=mat('brass',(.86,.56,.20),.17,1), brassd=mat('brassd',(.62,.38,.13),.3,1),
      steel=mat('steel',(.86,.88,.88),.06,1),
      green=mat('green',WALLS[WALL][0],.42,0,spec=.22),
      lacq=mat('lacq',WALLS[WALL][1],.22,0,coat=1),
      enamel=mat('enamel',(.0020,.036,.0165),.14,0,coat=1,coat_rough=.03,spec=.6),
      ivory=mat('ivory',(.95,.88,.72),.32,0,coat=.5,coat_rough=.12), dark=mat('dark',(.008,.02,.014),.25,0,coat=.8))
def link(o): S.collection.objects.link(o); return o
def mesh(name,v,f,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,x)) for x in v],[],f); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.materials.append(m); return link(bpy.data.objects.new(name,me))
def catmull(P,n=40):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for i in range(1,len(Q)-2):
        p0,p1,p2,p3=Q[i-1:i+3]
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    out.append(Q[-2]); return np.array(out)
def resample(P,step):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(2,int(d[-1]/step)); s=np.linspace(0,d[-1],n)
    return np.stack([np.interp(s,d,P[:,k]) for k in range(3)],1), s
def smooth(P,n=31):
    k=np.hanning(n+2)[1:-1]; k/=k.sum(); h=n//2
    Q=np.vstack([2*P[0]-P[h:0:-1],P,2*P[-1]-P[-2:-h-2:-1]]); return np.stack([np.convolve(Q[:,j],k,'valid') for j in range(3)],1)
def frames(P,bank=.0):
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
    side=np.cross(T,[0,0,1]); side/=np.linalg.norm(side,axis=1,keepdims=True); up=np.cross(side,T)
    if bank:
        K=np.gradient(T,axis=0)/np.linalg.norm(np.gradient(P,axis=0),axis=1,keepdims=True); k=(K*side).sum(1)
        ker=np.hanning(41); ker/=ker.sum(); k=np.convolve(np.pad(k,20,'edge'),ker,'valid'); a=np.clip(k*bank,-.55,.55)[:,None]
        s2=side*np.cos(a)-up*np.sin(a); up=side*np.sin(a)+up*np.cos(a); side=s2
    return T,side,up
def chute(name,P,m,R=.17,arc=150,th=.028,bank=.35,shell=None):
    """solid brass channel swept along P (P = ball contact line)"""
    T,side,up=frames(P,bank); a=np.radians(np.linspace(-arc/2,arc/2,17)); prof=[]
    for x in a: prof.append((R*math.sin(x),R-R*math.cos(x)))
    lip=R+th/2; e=a[-1]
    for k in np.linspace(0,math.pi,7)[1:-1]:
        cx,cy=lip*math.sin(e),R-lip*math.cos(e); ang=e-math.pi/2+math.pi-k+0
        dx,dy=math.sin(e),-math.cos(e); tx,ty=math.cos(e),math.sin(e)
        prof.append((cx-dx*math.cos(k)*th/2+tx*math.sin(k)*th/2, cy-dy*math.cos(k)*th/2+ty*math.sin(k)*th/2))
    for x in a[::-1]: prof.append(((R+th)*math.sin(x),R-(R+th)*math.cos(x)))
    e=a[0]
    for k in np.linspace(0,math.pi,7)[1:-1]:
        cx,cy=lip*math.sin(e),R-lip*math.cos(e); dx,dy=math.sin(e),-math.cos(e); tx,ty=-math.cos(e),-math.sin(e)
        prof.append((cx+dx*math.cos(k)*th/2+tx*math.sin(k)*th/2, cy+dy*math.cos(k)*th/2+ty*math.sin(k)*th/2))
    prof=np.array(prof); n=len(prof); V=(P[:,None,:]+side[:,None,:]*prof[None,:,0:1]+up[:,None,:]*prof[None,:,1:2]).reshape(-1,3)
    F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(P)-1) for j in range(n)]
    F+= [tuple(range(n))[::-1], tuple((len(P)-1)*n+j for j in range(n))]
    o=mesh(name,V,F,m)
    if shell:
        o.data.materials.append(shell); idx=np.zeros(len(F),int); lo,hi=17+5+1,17+5+17-2
        for q in range(len(F)-2):
            if lo<=q%n<=hi: idx[q]=1
        o.data.polygons.foreach_set('material_index',idx)
    return o, up
def timing(P,s,v0=.9,g=2.2,drag=.35):
    """time at each arc length for a rolling ball"""
    v=np.zeros(len(P)); v[0]=v0; ds=s[1]-s[0]
    for i in range(1,len(P)):
        a=g*(P[i-1,2]-P[i,2])/ds-drag*v[i-1]; v[i]=max(.45,math.sqrt(max(.04,v[i-1]**2+2*a*ds)))
    t=np.r_[0,np.cumsum(ds/((v[1:]+v[:-1])/2))]; return t,v
def sphere(r,m,loc=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=loc); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    o.data.materials.append(m); return o
def cyl(a,b,r,m,seg=32):
    a,b=Vector(a),Vector(b); d=b-a; bpy.ops.mesh.primitive_cylinder_add(vertices=seg,radius=r,depth=d.length,location=(a+b)/2); o=bpy.context.object
    o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    md=o.modifiers.new('b','BEVEL'); md.width=min(r*.25,.02); md.segments=3; md.limit_method='ANGLE'; return o
def box(loc,dim,m,bev=.03,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=dim; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(m); md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=5; md.limit_method='ANGLE'
    for p in o.data.polygons: p.use_smooth=True
    return o
def text(s,font,size,depth,m,loc,rot=(math.pi/2,0,0),bev=.02,align='CENTER',space=1):
    c=bpy.data.curves.new(s,'FONT'); c.body=s; c.font=bpy.data.fonts.load(font); c.size=size; c.extrude=depth/2; c.bevel_depth=bev; c.bevel_resolution=5; c.offset=-bev; c.align_x=align; c.space_character=space; c.resolution_u=16
    o=link(bpy.data.objects.new(s,c)); o.location=loc; o.rotation_euler=rot; c.materials.append(m); return o
def sweep(m,width=60,back=9,front=14,h=16,r=5):
    """studio cyclorama"""
    pr=[(-front,0)]+[(back-r+r*math.sin(a),r-r*math.cos(a)) for a in np.linspace(0,math.pi/2,24)]+[(back,h)]
    V=[(x,y,z) for x in (-width/2,width/2) for y,z in pr]; n=len(pr); return mesh('sweep',V,[(i,i+1,n+i+1,n+i) for i in range(n-1)],m)
def area(loc,target,size,power,color=(1,1,1),sy=None,spread=math.pi):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=color; l.size=size; l.spread=spread
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(loc,target,lens=50,f=None,focus=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=link(bpy.data.objects.new('c',c)); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    return o
def aim(o,loc,target): o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def render(path,w,h,spp,quality=92,fmt='PNG'):
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.resolution_percentage=100; S.cycles.samples=spp; S.render.filepath=path
    S.render.image_settings.file_format=fmt
    if fmt=='JPEG': S.render.image_settings.quality=quality
    bpy.ops.render.render(write_still=True)

def pool(loc,target,power,angle=75,color=(.74,1,.82),blend=1,size=1.5):
    l=bpy.data.lights.new('s','SPOT'); l.energy=power*.7; l.color=color; l.spot_size=math.radians(angle); l.spot_blend=blend; l.shadow_soft_size=size
    o=link(bpy.data.objects.new('s',l)); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o

def gear(Rp,N,depth,m,hole=.62,spokes=0,hub=.2,hm=None,bev=.035,name='gear'):
    """involute-ish gear in the XZ plane facing -Y; returns an empty to rotate about Y"""
    md=2*Rp/N; ro,rr=Rp+md*.95,Rp-md*1.15; pts=[]
    for k in range(N):
        a0=2*math.pi*k/N; p=2*math.pi/N
        for f,r in ((-.5,rr),(-.31,rr),(-.25,rr+md*.25),(-.115,ro),(.115,ro),(.25,rr+md*.25),(.31,rr)): pts.append((r,a0+f*p))
    n=len(pts); ri=Rp*hole; V=[]
    for y in (-depth/2,depth/2):
        V+=[(r*math.cos(a),y,r*math.sin(a)) for r,a in pts]; V+=[(ri*math.cos(a),y,ri*math.sin(a)) for r,a in pts]
    F=[]
    for i in range(n):
        j=(i+1)%n; F+=[(i,j,n+j,n+i),(2*n+j,2*n+i,3*n+i,3*n+j),(j,i,2*n+i,2*n+j),(n+i,n+j,3*n+j,3*n+i)]
    g=mesh(name,V,F,m,False); b=g.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(28)
    e=link(bpy.data.objects.new('ge',None)); parts=[g]
    bpy.ops.mesh.primitive_torus_add(major_radius=ri+(rr-ri)*.5,minor_radius=min(.07,(rr-ri)*.16),major_segments=128,minor_segments=16,location=(0,-depth/2,0),rotation=(math.pi/2,0,0)); t=bpy.context.object; t.data.materials.append(hm or m)
    for p in t.data.polygons: p.use_smooth=True
    parts.append(t)
    if spokes:
        h=sphere(Rp*hub*.8,hm or m,(0,-depth*.3,0)); h.scale=(1,.55,1); parts.append(h); parts.append(cyl((0,-depth*.62,0),(0,depth*.6,0),Rp*hub*1.05,m,64))
        for k in range(spokes):
            a=2*math.pi*k/spokes; L=ri*1.04; b=box((math.cos(a)*L/2,0,math.sin(a)*L/2),(L,depth*.55,Rp*.13),m,bev=.04,rot=(0,-a,0)); parts.append(b)
    for o in parts: o.parent=e
    return e

def letters(s,font,size,depth,face,side,loc,bev=.03,align='CENTER'):
    o=text(s,font,size,depth,face,loc,bev=bev,align=align); bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n=link(bpy.data.objects.new(s+'m',me)); n.matrix_world=o.matrix_world.copy(); bpy.data.objects.remove(o)
    me.materials.clear(); me.materials.append(face); me.materials.append(side)
    for p in me.polygons: p.material_index=0 if p.normal.z>.25 else 1
    return n
