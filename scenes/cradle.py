import sys; sys.path.insert(0,'.')
import kit; from kit import *
from work import base,slab,parent,cogs
N,R0,L,H,HW,DY=6,.5,3.5,5.15,3.75,1.15      # balls, radius, string drop, rail height, half width, half depth
def scene():
    S,M=base(); M['steel'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.045
    b=slab(2*HW+1.5,2*DY+1.5,.42,.5,M['enamel'],bev=.1); b.location=(0,0,.21)
    t=slab(2*HW+1.06,2*DY+1.06,.05,.36,M['brass'],bev=.02); t.location=(0,0,.43)
    u=slab(2*HW+.94,2*DY+.94,.06,.32,M['enamel'],bev=.02); u.location=(0,0,.445)
    for y in (-DY,DY):
        P=[(-HW,y,.4)]+[(-HW,y,z) for z in np.linspace(.8,H-.7,8)]; c=.55
        P+=[(-HW+c-c*math.cos(a),y,H-c+c*math.sin(a)) for a in np.linspace(0,math.pi/2,14)]; P+=[(x,y,H) for x in np.linspace(-HW+c+.4,HW-c-.4,12)]
        P+=[(HW-c+c*math.sin(a),y,H-c+c*math.cos(a)) for a in np.linspace(0,math.pi/2,14)]; P+=[(HW,y,z) for z in np.linspace(H-.7,.8,8)]+[(HW,y,.4)]
        tube(P,.088,M['brass'])
        for x in (-HW,HW): cyl((x,y,.44),(x,y,.56),.2,M['brass'],48)
    balls=[]
    for k in range(N):
        x=(k-(N-1)/2)*2*R0*1.004; m=M['brass'] if k==N-1 else M['steel']; o=sphere(R0,m,(0,0,-L)); cap=cyl((0,0,-L+R0*.96),(0,0,-L+R0+.09),.085,M['brassd'])
        ps=[o,cap]
        for s in (-1,1): ps.append(cyl((0,0,-L+R0+.05),(0,s*DY,0),.0105,M['steel'],10)); 
        e=parent(ps,(x,0,H),(0,0,0)); balls.append(e)
        for s in (-1,1): cyl((x-.05,s*DY,H),(x+.05,s*DY,H),.108,M['brassd'],32)
    area((-7,-10,9),(0,0,2),4.5,3900,(1,.88,.70)); area((9,-7,6),(0,0,2),4,520,(.72,1,.87)); area((0,6.5,11),(0,0,2.4),10,1500,(1,.9,.7),sy=1.2); g=area((-9,4,7),(-2,0,2.5),3,420,(.6,1,.78)); g.visible_glossy=False; cogs(M,[(-7.6,6.5,7.6,2.7,30,'enamel',.1),(-3.7,6.8,9.3,1.5,17,'brassd',0),(2.7,7.8,7.4,1.9,21,'enamel',.12)]); pool((-1.5,-1,9.5),(-1.5,10,3.9),5200,58)
    cam=camera((6.2,-16.2,5.0),(0,0,2.62),30.5,1.3,(0,-.4,2)); cam.data.shift_x=.205; cam.data.shift_y=-.012; return S,M,balls,cam
def tube(P,r,m,n=20):
    P=resample(np.array(P,float),.05)[0]; T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); a=np.linspace(0,2*math.pi,n,endpoint=False)
    side=np.tile([0,1.,0],(len(P),1)); up=np.cross(T,side); V=(P[:,None,:]+r*(side[:,None,:]*np.cos(a)[None,:,None]+up[:,None,:]*np.sin(a)[None,:,None])).reshape(-1,3)
    return mesh('tube',V,[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(len(P)-1) for j in range(n)],m)
def pose(balls,left,right):
    for k,e in enumerate(balls): e.rotation_euler=(0,0,0)
    balls[0].rotation_euler.y=math.radians(left); balls[-1].rotation_euler.y=-math.radians(right)
REG=dict(l=(.055,.335,.20,.80),r=(.33,.60,.19,.82))   # x0,x1,y0,y1 from the top left, as shares of the frame
if __name__=='__main__':
    S,M,balls,cam=scene(); W,Hh=1920,1080
    if sys.argv[1]=='t':
        for a in ((0,0),(0,34)): pose(balls,*a); render(f'cr_t{a[1]}.png',960,540,20)
    else:
        os.makedirs('out/cr',exist_ok=True); pose(balls,0,0)
        if not os.path.exists('out/cr/rest.png'): render('out/cr/rest.png',W,Hh,72)
        S.render.use_border=True; S.render.use_crop_to_border=True
        for side,(x0,x1,y0,y1) in REG.items():
            S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=x0,x1,1-y1,1-y0
            for d in range(34,0,-1):
                f=f'out/cr/{side}{d:02d}.png'
                if os.path.exists(f): continue
                pose(balls,*((d,0) if side=='l' else (0,d))); render(f,W,Hh,26)
        print('CRDONE')
