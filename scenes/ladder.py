import sys; sys.path.insert(0,'.')
import kit; from kit import *
N=6; H=1.75; X=1.75; BR=.47; CR=.60
Z0=N*H-.5*H-.45          # height of the first rung, where the camera rests
def lathe(prof,m,n=96,name='lathe',mats_=None):
    V=[(r*math.cos(t),r*math.sin(t),z) for t in np.linspace(0,2*math.pi,n,endpoint=False) for r,z in prof]; k=len(prof)
    o=mesh(name,V,[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)],m); return o
def rocket(M):
    """enamel rocket, nose up, origin at the nozzle mouth"""
    P=[]
    L=5.6; zz=np.linspace(0,1,60); body=[(1.12*(math.sin(math.pi*min(1,(.20+.80*t)))**.62 if t<.999 else 0)*(1-.16*(1-t)**3),.55+t*L) for t in zz]
    cut=int(.79*len(body)); P.append(lathe(body[:cut+1],M['enamel'])); P.append(lathe(body[cut:],M['brass']))
    for t in (.06,.30,.765):
        r,z=body[int(t*59)]; bpy.ops.mesh.primitive_torus_add(major_radius=r+.005,minor_radius=.05,major_segments=128,minor_segments=16,location=(0,0,z)); o=bpy.context.object; o.data.materials.append(M['brass']); P.append(o); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    P.append(lathe([(.42,.62),(.40,.45),(.50,.2),(.66,0),(.60,0),(.44,.2),(.3,.5)],M['brassd']))
    r,z=body[int(.55*59)]
    bpy.ops.mesh.primitive_torus_add(major_radius=.40,minor_radius=.085,major_segments=96,minor_segments=20,location=(0,-r+.02,z),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(M['brass']); P.append(o); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    gl=sphere(.37,mat('win',(.55,.72,.66),.05,0,coat=1,emit=.35),(0,-r+.16,z)); gl.scale=(1,.45,1); P.append(gl)
    out=[(.55,1.9),(1.15,1.35),(1.72,.45),(1.86,-.55),(1.66,-.62),(1.35,.05),(1.0,.42),(.55,.62)]; c=[]
    Q=np.array(out); 
    for a in (math.radians(-28),math.radians(208),math.radians(90)):
        V=[];F=[]; n=len(out)
        for s_ in (-.07,.07):
            for x,z in out: V.append((x*math.cos(a)-s_*math.sin(a),x*math.sin(a)+s_*math.cos(a),z))
        F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
        o=mesh('fin',V,F,M['brassd'],False); b=o.modifiers.new('b','BEVEL'); b.width=.05; b.segments=4; su=None; P.append(o)
    return parent_(P)
def parent_(objs):
    e=link(bpy.data.objects.new('e',None))
    for o in objs: o.parent=e
    return e
def glow(name,color,strength):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); e=n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*color,1); e.inputs[1].default_value=strength; o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0],o.inputs[0]); return m
def setup():
    S=kit.reset(); M=mats(); g=M['green'].node_tree.nodes['Principled BSDF']; g.inputs['Coat Weight'].default_value=0
    V=[(-40,5,-30),(40,5,-30),(40,5,40),(-40,5,40)]; mesh('wall',V,[(0,1,2,3)],M['green'])
    top=N*H; rig=[]
    for x in (-X-.42,X+.42): rig+=[cyl((x,0,-1.6),(x,0,top+.55),.17,M['brass'],48),sphere(.3,M['brass'],(x,0,top+.55))]
    L=[]
    for i in range(N):
        z=top-(i+.5)*H; d=1 if i%2==0 else -1; a=np.array([-d*(X+.30),0,z+.30]); b=np.array([d*(X+.30),0,z-.30])
        p=resample(np.array([a,b]),.1)[0]; rig.append(chute(f'r{i}',p,M['brass'],R=CR,arc=112,th=.085,bank=0,shell=M['enamel'])[0])
        for q in (a,b): rig.append(sphere(.24,M['brassd'],(np.sign(q[0])*(X+.42),0,q[2])))
        L.append((i,a,b))
    hook=top+.55; rb=top+2.9
    for x in (-X-.42,X+.42): rig.append(cyl((x,0,hook),(x*.27,0,rb+1.15),.045,M['steel'],16))
    rk=rocket(M); rk.location=(0,0,rb); rig.append(rk)
    fl=[lathe([(.02,0),(.50,-.25),(.56,-.9),(.36,-2.1),(.0,-3.6)],glow('f1',(1,.17,.015),1.5),48),lathe([(.02,0),(.30,-.2),(.34,-.7),(.2,-1.5),(.0,-2.3)],glow('f2',(1,.50,.10),4),48)]
    for o in fl: o.location=(0,0,rb+.05); rig.append(o)
    root=parent_(rig)
    spark=[sphere(1,(M['steel'],M['brass'],M['ivory'],M['brass'])[k%4]) for k in range(70)]; rng=np.random.default_rng(5); SP=[(rng.uniform(0,1),rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(.07,.2),rng.uniform(.6,1.4)) for _ in spark]
    fire=bpy.data.lights.new('fire','POINT'); fire.color=(1,.55,.22); fire.shadow_soft_size=.7; fo=link(bpy.data.objects.new('fire',fire))
    ball=sphere(BR,M['steel']); GS=[]
    for (x,z,r,n,mm,d) in ((5.9,3.0,2.9,32,'enamel',1),(2.4,.3,1.45,16,'brassd',-2),(8.2,-1.3,1.8,20,'brassd',-1.6),(4.6,-3.5,2.5,28,'enamel',1),(-6.0,2.6,2.3,26,'enamel',-1),(-6.3,-2.0,2.0,22,'brassd',1.2)):
        e=gear(r,n,.45,M[mm],hole=.72,spokes=6 if r>2 else 5,hm=M['brass'] if mm=='enamel' else M['brassd']); e.location=(x,3.6,Z0+z); GS.append((e,d*2.3/r))
    c=Z0
    area((-6,-8,c+2.2),(0,0,c),5,3000,(1,.87,.68)); area((7,-7,c+3),(4,2,c),4,900,(.8,1,.9)); area((0,4.4,c+2.5),(0,-3,c),6,620,(1,.88,.66),sy=7); area((9,-3,c-2),(7,3.6,c),3,500,(1,.86,.62)); pool((3.5,-7,c+3),(3.5,5,c),5200,70,(.74,1,.82))
    cam=camera((0,-15,c),(0,0,c),31.5,1.3,(0,0,c)); cam.data.shift_x=.215
    def put(u):
        """u from -1 (on the pad) through 0..6 (jobs) to 6.35 (gone)"""
        if u<0: lift=-8.1*(1-max(0,(u+1-.22)/.78)**1.9) ; 
        else: lift=min(u,N+.35)*H*.97+max(0,u-(N-.4))**2*6
        lift+= 0; root.location.z=lift
        pw=np.clip((u+1)/.16,0,1)*(1-np.clip((u-.35)/.3,0,1)); fk=1+.10*math.sin(u*190)+.06*math.sin(u*77)
        for o,w in zip(fl,(1,1)): o.scale=(max(pw,.001)*(.95+.05*fk),max(pw,.001)*(.95+.05*fk),max(pw,.001)*fk*1.05)
        zn=rb+lift; fo.location=(0,-.5,zn-1.2); fire.energy=2600*pw*fk
        for o,(ph,sx,sy,r,v) in zip(spark,SP):
            tau=((u+1)*3.1*v+ph)%1; on= u>-.93+ph*.2 and u<.42; 
            if not on: o.location=(0,0,-90); continue
            o.scale=(r,)*3; sp=.25+2.1*tau**.8; o.location=(sx*sp,sy*sp*.6-.2,zn-.5-6.8*tau*(.5+.5*tau))
        w=max(u,0); i=min(int(w),N); f=w-i
        if i<N:
            _,a,b=L[i]; roll=.80
            if f<roll or i==N-1:
                k=min(f/roll,1) if i<N-1 else f; k=k*k*.55+k*.45; q=a+(b-a)*(.07+.86*k); nrm=np.array([-(b-a)[2],0,(b-a)[0]])*np.sign((b-a)[0]); nrm/=np.linalg.norm(nrm); q=q+nrm*BR
            else:
                k=(f-roll)/(1-roll); _,a2,b2=L[i+1]; q0=a+(b-a)*.93; q1=a2+(b2-a2)*.07; q=np.array([q0[0]+(q1[0]-q0[0])*k,0,q0[2]+BR+(q1[2]-q0[2])*k*k])
            q=q+np.array([0,0,lift])
        else:
            _,a,b=L[N-1]; q0=a+(b-a)*.93; l0=N*H*.97+.16*6; q=np.array([q0[0]+np.sign(b[0])*1.3*f*1.4,-1.8*f,q0[2]+BR+l0-62*f*f])
        ball.location=q
        for e,d in GS: e.rotation_euler.y=d*(u+1)*.62
        ang=(u-2.5)*.035; aim(cam,(math.sin(ang)*15,-math.cos(ang)*15,Z0+.9),(0,0,Z0-.15)); cam.data.dof.focus_distance=14.4
    return put
if __name__=='__main__':
    put=setup()
    for i,u in enumerate((-.97,-.45,.0,3.4,6.1)): put(u); render(f'l{i}.png',560,315,11)
