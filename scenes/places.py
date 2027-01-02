"""Locations built as real terrain: sculpted ground, sunlight, cast shadows, and haze that thickens with distance."""
import sys,time; sys.path.insert(0,'.')
import vista as vmod, shots, planets; from planets import *
from world import fbm
def paint(fn,w=4096):
    """sky from a function of azimuth (0 = ahead, degrees) and elevation"""
    h=w//2; el=((np.arange(h)+.5)/h-.5)*180; u=(np.arange(w)+.5)/w; az=(u*360-90+180)%360-180; A,E=np.meshgrid(az,el); P=np.clip(fn(A,E,h,w),0,None).astype('float32')
    im=bpy.data.images.new('sky',w,h,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(np.concatenate([P,np.ones((h,w,1),'float32')],2).ravel()); im.update()
    t=kit.S.world.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputWorld'); g=t.nodes.new('ShaderNodeBackground'); e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=im; t.links.new(e.outputs[0],g.inputs[0]); t.links.new(g.outputs[0],o.inputs[0])
def ramp(E,k,C): return np.stack([np.interp(E,k,np.array(C)[:,c]) for c in range(3)],-1)
def clouds(h,w,seed,cells,warp=14,ay=3.,oct=7):
    from scipy.ndimage import map_coordinates
    n=fbm(h,w,cells,oct,seed,ay=ay); a=fbm(h,w,cells*2,4,seed+1,ay=ay*.7); b=fbm(h,w,cells*2,4,seed+2,ay=ay*.7); ii=np.meshgrid(np.arange(h),np.arange(w),indexing='ij'); return map_coordinates(n,[ii[0]+a*warp,(ii[1]+b*warp*2)%w],order=1,mode='wrap')
def rock(name,steep,flat,haze,dist,rough=.9,lo=.45,hi=.82,vary=.35,nscale=.12,top=None,bump=.5,spec=.2,emit=None):
    """ground material: one color on cliffs, one on flats, fading into haze with distance (and below a height, for mist)"""
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; N=t.nodes.new; L=t.links.new; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec
    g=N('ShaderNodeNewGeometry'); s=N('ShaderNodeSeparateXYZ'); L(g.outputs['Normal'],s.inputs[0]); mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=lo; mr.inputs[2].default_value=hi; L(s.outputs['Z'],mr.inputs[0])
    n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=nscale; n.inputs['Detail'].default_value=10; L(g.outputs['Position'],n.inputs['Vector']); add=N('ShaderNodeMath'); add.operation='MULTIPLY_ADD'; add.inputs[1].default_value=vary*2; add.inputs[2].default_value=-vary; L(n.outputs[0],add.inputs[0]); sm=N('ShaderNodeMath'); sm.use_clamp=True; L(mr.outputs[0],sm.inputs[0]); L(add.outputs[0],sm.inputs[1])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*steep,1); mx.inputs[7].default_value=(*flat,1); L(sm.outputs[0],mx.inputs[0]); hv=N('ShaderNodeHueSaturation'); mv=N('ShaderNodeMapRange'); mv.inputs[1].default_value=.3; mv.inputs[2].default_value=.7; mv.inputs[3].default_value=.68; mv.inputs[4].default_value=1.3; L(n.outputs[0],mv.inputs[0]); L(mv.outputs[0],hv.inputs['Value']); L(mx.outputs[2],hv.inputs['Color']); L(hv.outputs[0],b.inputs['Base Color'])
    u=N('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.6; n2=N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=nscale*9; n2.inputs['Detail'].default_value=8; L(g.outputs['Position'],n2.inputs['Vector']); L(n2.outputs[0],u.inputs['Height']); L(u.outputs[0],b.inputs['Normal'])
    c=N('ShaderNodeCameraData'); d=N('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[1].default_value=-dist; L(c.outputs['View Distance'],d.inputs[0]); ex=N('ShaderNodeMath'); ex.operation='EXPONENT'; L(d.outputs[0],ex.inputs[0]); inv=N('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; L(ex.outputs[0],inv.inputs[1]); f=inv.outputs[0]
    if top:   # mist pooling below a height
        p=N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'],p.inputs[0]); mm=N('ShaderNodeMapRange'); mm.inputs[1].default_value=top[0]; mm.inputs[2].default_value=top[1]; mm.inputs[3].default_value=1; mm.inputs[4].default_value=0; L(p.outputs['Z'],mm.inputs[0]); mxx=N('ShaderNodeMath'); mxx.operation='MAXIMUM'; L(f,mxx.inputs[0]); L(mm.outputs[0],mxx.inputs[1]); f=mxx.outputs[0]
    e=N('ShaderNodeEmission'); e.inputs[0].default_value=(*haze,1); x=N('ShaderNodeMixShader'); L(f,x.inputs[0]); L(b.outputs[0],x.inputs[1]); L(e.outputs[0],x.inputs[2]); o=[q for q in t.nodes if q.type=='OUTPUT_MATERIAL'][0]; L(x.outputs[0],o.inputs[0]); return m
def grid(X,Y,Z,m,name='ridge'):
    h,w=Z.shape; V=np.stack([X,Y,Z],-1).reshape(-1,3).astype('float32'); i=np.arange(h*w).reshape(h,w); Q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4).astype('int32'); me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(Q.size); me.loops.foreach_set('vertex_index',Q.ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start',np.arange(0,Q.size,4,dtype='int32')); me.polygons.foreach_set('use_smooth',np.ones(len(Q),bool)); me.materials.append(m); me.update(calc_edges=True); return link(bpy.data.objects.new(name,me))
def field(x0,x1,y0,y1,nx,ny,p=1.7):
    """rows bunch up near the camera"""
    y=y0+(y1-y0)*np.linspace(0,1,ny)**p; x=np.linspace(-1,1,nx); s=np.interp(y,[y0,y1],[.34,1]); X=((x[None,:]+1)/2*(x1-x0)+x0)*s[:,None]; return X,np.repeat(y[:,None],nx,1)
def noise(X,Y,scale,oct=6,seed=1,ridged=False):
    from scipy.ndimage import map_coordinates
    rng=np.random.default_rng(seed); G=rng.standard_normal((256,256)); o=np.zeros_like(X); a=1; t=0; f=1/scale
    for k in range(oct):
        v=map_coordinates(G,[(Y*f+31*k)%256,(X*f+17*k)%256],order=3,mode='grid-wrap')*.62; v=(1-np.abs(v)*1.6) if ridged else v; o+=a*v; t+=a; a*=.5; f*=2.03
    return o/t
def sunlight(az,el,e,c,ang=.6):
    a,b=math.radians(az),math.radians(el); sun((math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b)),e,c)
def look(ex=.2,l='AgX - Punchy'): kit.S.view_settings.view_transform='AgX'; kit.S.view_settings.look=l; kit.S.view_settings.exposure=ex; kit.S.cycles.max_bounces=5
def eye(z,tz,lens=34,x=0,tx=0): camera((x,-19,z),(tx,0,tz),lens).data.dof.use_dof=False
# ---------- Europa: ice split by canyons, Jupiter filling the sky
def europa():
    start(); look(.05); hz=(.155,.165,.315)
    def sk(A,E,h,w):
        b=ramp(E,[-90,-2,0,2,7,16,34,90],[(.03,.035,.08),(.13,.14,.28),(.34,.29,.38),(.235,.235,.39),(.140,.150,.300),(.082,.090,.205),(.034,.040,.110),(.012,.015,.05)]); c=clouds(h,w,7,12,24,ay=6); return b*(1+.38*np.clip(c,-1,1.4)*np.exp(-((E-10)/12)**2))[...,None]
    paint(sk); star_field(420,7); X,Y=field(-420,420,-16,420,760,760); n=noise(X,Y,60,6,3); path=20*np.sin(Y*.026+.3)*(1+Y*.006)+9-Y*.02+9*noise(X,Y,20,5,5); c1=np.abs(X-path); wd=4.6+Y*.030+3.5*noise(X,Y,26,3,17); c2=np.abs(X+46-26*np.sin(Y*.019+2)+Y*.24+8*noise(X,Y,17,5,6)); gap=np.minimum(np.clip((c1-wd)/1.5,0,1),np.clip((c2-(2.2+Y*.012))/1.6,0,1)); Z=n*1.7+noise(X,Y,8,5,8)*.50+.30*noise(X,Y,2.4,4,18)-(1-gap)*(13+5*noise(X,Y,9,4,9)); floor=(1-np.clip((c1-wd*.45)/2.5,0,1))*noise(X,Y,7,5,21,True)*5.5; Z+=floor
    edge=-34-Y*.16+13*noise(X,Y,30,5,11); wall=np.clip((edge-X)/4.5,0,1)**.7*np.clip((Y-20)/22,0,1); Z+=wall*(34+13*noise(X,Y,60,4,12)+7*np.round(noise(X,Y,20,3,13)*3)/3)+(wall*(1-wall)*4)*noise(X,Y*.4,5,5,14,True)*7
    d=np.clip((Y-120)/50,0,1)*np.clip((X-30)/40,0,1); Z+=d*np.clip(noise(X,Y,44,7,15,True)-.36,0,1)*44
    grid(X,Y,Z-.4,rock('ice',(.022,.040,.165),(.62,.70,.95),hz,300,.5,.42,.86,.30,.16,bump=.9,spec=.45)); banded(96,430,58,150,[(.34,.25,.19),(.56,.47,.36),(.74,.66,.52),(.44,.34,.26),(.68,.58,.44)],.34,(.155,.165,.30),tilt=(4,-11),scale=2.0); sunlight(-118,21,4.6,(.90,.92,1)); sunlight(20,24,.5,(1,.62,.66)); eye(6.4,6.2,30)
# ---------- Titan: emerald murk, a pale half-lit Saturn, and the drowned city
def tower(x,y,w,h,m,lit,rng,z=-2):
    box((x,y,z+h/2),(w,w*.8,h),m,.02); box((x,y,z+h+.3),(w*.6,w*.5,.8+h*.05),m,.02)
    for _ in range(int(1+h*.28)): box((x+rng.uniform(-.42,.42)*w,y-w*.41,z+rng.uniform(.15,.95)*h),(w*.045,.04,w*.035),lit,.001)
def titan(level=0):
    rng=np.random.default_rng(5); look(.05); hz=(.055,.170,.128)
    def sk(A,E,h,w):
        b=ramp(E,[-90,-2,0,3,9,20,42,90],[(.003,.016,.013),(.03,.10,.076),(.185,.37,.245),(.110,.285,.205),(.044,.165,.128),(.014,.078,.066),(.005,.032,.030),(.002,.014,.014)]); c=clouds(h,w,23,10,26,ay=4.5); d=clouds(h,w,29,20,18,ay=6); k=np.clip(c+.45*d,-1.2,1.6)*np.exp(-((E-14)/16)**2); return b*(1+.95*k)[...,None]
    paint(sk); X,Y=field(-360,360,-30,420,620,700,2.1); Z=noise(X+Y*.5,Y*2.4,30,6,31,True)*2.3-1.25+noise(X,Y*2,7,5,33)*.42+noise(X,Y*1.6,2.2,4,35)*.10; near=np.clip((np.hypot(X/6.5,(Y+1)/4.2)-1)*.55,.10,1); grid(X,Y,Z*near-.30+level,rock('sea',(.002,.026,.021),(.003,.034,.027),hz,230,.16,.2,.9,.1,.3,bump=.4,spec=.45),'water')
    st=rock('st',(.008,.022,.018),(.030,.060,.048),hz,190,.7,bump=.3); rust=rock('ru',(.10,.045,.018),(.13,.06,.024),hz,190,.8); lit=mat('lit',(1,.94,.66),.5,emit=6); glow_=mat('glw',(.80,1,.90),.5,emit=5.5)
    for cx,cy,n,sc in ((-70,190,16,1.1),(-16,240,18,1.2),(40,200,18,1.0),(92,165,13,.95),(-140,260,14,1.4),(140,250,16,1.4)):
        box((cx,cy,4.2*sc),(54*sc,18,2.0*sc),st,.1); box((cx,cy-8.8,5.6*sc),(54*sc,.5,.5*sc),st,.01)
        for q in np.linspace(-25,25,10)*sc: cyl((cx+q,cy-rng.uniform(0,7),-3),(cx+q,cy-rng.uniform(0,7),4*sc),.65*sc,rust if rng.random()<.35 else st,10); box((cx+q,cy-6,2.6*sc),(.3,.3,2.6*sc),st,.01)
        for _ in range(n): h=rng.uniform(3,10)*sc*(2.3 if rng.random()<.22 else 1); tower(cx+rng.uniform(-24,24)*sc,cy+rng.uniform(-6,6),rng.uniform(1.8,6)*sc,h,st,lit,rng,5*sc)
        for _ in range(3): x=cx+rng.uniform(-22,22)*sc; cyl((x,cy,5*sc),(x,cy,5*sc+rng.uniform(9,19)*sc),.18*sc,st,6); cyl((x-3*sc,cy,13*sc),(x+6*sc,cy,16*sc),.16*sc,st,6)
    for x,y,h,a in ((20,92,9.5,8),(33,112,8.6,-6),(47,104,9.2,11),(60,126,8.4,-4),(74,118,8.8,7)):
        cyl((x,y,-2),(x,y,3.2),.34,st,10); cyl((x,y,-.2),(x,y,.5),1.5,st,20); box((x,y,3.2+h/2),(2.1,.5,h),glow_,.05,rot=(0,math.radians(a),0)); box((x,y+.35,3.2+h/2),(2.5,.4,h+.5),st,.03,rot=(0,math.radians(a),0))
    banded(84,400,92,33,[(.78,.74,.46),(.95,.93,.66),(1,1,.84),(.86,.82,.56)],.10,(.10,.26,.19),tilt=(12,-9),scale=3.2); discs(84,400,92,33,[(.80,.84,.58),(.50,.56,.38),(.92,.95,.70)],.34,(.10,.25,.18),(8,-9,0)); sunlight(64,26,5.0,(1,1,.78)); sunlight(-60,34,.8,(.7,1,.86))
# ---------- Mercury: the sun fills the sky behind dark pillars
def mercury(level=-.34):
    rng=np.random.default_rng(9); look(-.1)
    def s(A,E,h,w):
        x=(A-9)*np.cos(np.radians(E)); y=E-3.5; r=np.hypot(x,y); a=np.arctan2(y,x); R=21.5; f1,f2,f3=(fbm(4,2880,c,6,q)[0] for c,q in ((14,43),(46,44),(130,45))); at=lambda f: np.interp((a+np.pi)/(2*np.pi)*2880,np.arange(2880),f,period=2880); ray=np.clip(.45*at(f1)+.55*at(f2)+.30*at(f3)+.05,0,2)**1.5; n=clouds(h,w,41,30,20,ay=1); m=clouds(h,w,46,70,8,ay=1)
        b=ramp(r,[0,R,R+5,R+14,R+28,60,110,180],[(1.5,.85,.3),(1.5,.80,.27),(1.05,.50,.17),(.60,.33,.14),(.33,.27,.155),(.145,.165,.125),(.045,.065,.058),(.02,.03,.03)]); low=np.exp(-np.clip(E,0,90)/7)[...,None]; b=b*(1-.5*low)+low*np.array([.95,.46,.15])*.75; d=np.clip(r-R,0,None)
        b=b+((ray*np.exp(-d/15)*2.5+.9*np.exp(-d/2.6)))[...,None]*np.array([1.9,1.12,.46])*(r>R)[...,None]; face=np.clip((R-r)/.5,0,1)[...,None]; t=(1+.42*np.clip(n,-1.4,1.5)+.22*np.clip(m,-1.4,1.5)+.55*np.clip((r-R*.80)/(R*.2),0,1)**2)[...,None]; fc=np.array([2.7,1.50,.50])*t; fc[...,1]*=(.82+.24*np.clip(n,-1,1.4)); fc[...,2]*=(.6+.6*np.clip(n,-.8,1.4)); return b*(1-face)+fc*face
    paint(s); X,Y=field(-420,420,-16,430,520,540); Z=noise(X,Y,48,6,51)*2.2+np.clip(np.abs(X)/120-.35,0,2)*13*np.clip(noise(X,Y,40,5,53,True),0,1)*np.clip((Y-60)/80,0,1); Z=Z*np.clip((np.hypot(X/12,Y/9)-1)*.5,0,1); hz=(.95,.42,.13); grid(X,Y,Z+level-.05,rock('dune',(.030,.012,.006),(.095,.040,.016),hz,420,.62,.5,.9,.2,.09,spec=.5))
    dk=rock('dk',(.012,.006,.004),(.035,.015,.008),(.80,.34,.10),1100,.7,bump=.8)
    for x,y,w,h in ((-74,150,11,40),(-56,190,8,24),(-34,260,9,46),(-10,330,8,26),(30,290,8,30),(50,200,8,44),(70,150,9,34),(104,230,15,46),(150,200,17,64),(-128,210,19,52),(18,380,9,20),(84,300,10,26)):
        z=-1
        for q in range(8): hh=h*rng.uniform(.08,.19); ww=w*rng.uniform(.55,1.0)*(1-.055*q); box((x+rng.uniform(-.14,.14)*w,y+rng.uniform(-1,1),z+hh/2),(ww,ww*.9,hh*1.01),dk,.15); z+=hh*.96
        for q in range(4): box((x+rng.uniform(-.6,.6)*w,y-w*.5,rng.uniform(.2,.8)*z),(w*rng.uniform(.1,.35),w*.3,z*rng.uniform(.06,.22)),dk,.1)
    sunlight(8,9,4.2,(1,.62,.28))
# ---------- The Moon, with the Earth rising
def luna():
    rng=np.random.default_rng(12); start(); look(.15)
    paint(lambda A,E,h,w: ramp(E,[-90,0,4,20,90],[(.01,.011,.012),(.020,.024,.028),(.008,.010,.013),(.003,.004,.006),(.002,.003,.005)])); star_field(1500,12); X,Y=field(-420,420,-16,430,700,720); Z=noise(X,Y,90,6,61)*7+noise(X,Y,12,5,62)*.55
    for _ in range(190):
        cy=rng.uniform(-6,1)**2*0+rng.uniform(0,1)**1.8*390-8; cx=rng.uniform(-1,1)*(60+cy*.75); R=rng.pareto(1.6)*1.5+.9; R=min(R,34); d=np.hypot(X-cx,Y-cy)/R; Z+=np.where(d<1,(d**2-1)*R*.26,0)+np.exp(-((d-1.02)/.17)**2)*R*.085
    far=np.clip((Y-190)/90,0,1); Z+=far*np.clip(noise(X,Y,80,6,65,True)-.30,0,1)*95; grid(X,Y,Z-1.5,rock('reg',(.15,.15,.148),(.37,.362,.345),(.02,.024,.028),2600,.95,.35,.9,.25,.16,bump=.7,spec=.1)); moon(78,520,112,58,.0,(0,0,0),rings=(),tilt=(),c=(.16,.32,.55)); sunlight(-62,27,5.6,(1,.95,.86)); eye(4.6,7.4,31)
# ---------- Dreaming City: arches and rock spires out of a sea of cloud
def sea(color,haze,level,seed,dist=240,amp=5.5):
    X,Y=field(-460,460,-18,460,560,560); Z=(1-np.abs(noise(X,Y,46,6,seed))*1.5)*amp+noise(X,Y,11,4,seed+1)*.8; m=rock('cloud',tuple(.72*c for c in color),color,haze,dist,1,.3,.9,.12,.05,bump=.15,spec=0); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value=.35; b.inputs['Emission Color'].default_value=(*haze,1); b.inputs['Emission Strength'].default_value=.16; return grid(X,Y,Z+level,m,'cloud')
def spire(cx,cy,R,H,m,seed,z=-7):
    """a weathered stack of rock: fluted sides, ledges, a broken top"""
    t=np.linspace(0,2*math.pi,220); k=np.linspace(0,1,170); T,K=np.meshgrid(t,k); ux,uy=np.cos(T),np.sin(T); lean=noise(K*2.2+seed*7,K*0+seed*3,1,3,seed)*R*.35
    body=(1-K**4.2)**.55*(.66+.34*(1-K)**.8); fl=noise(ux*3.1+20+seed*9,uy*3.1+K*1.3+20,1.0,6,seed,True); ch=noise(ux*6+40+seed,uy*6+K*9+40,1.0,5,seed+3,True); led=np.abs(((K*(7+seed%4)+.25*noise(ux*2+9,uy*2+9,1,3,seed+4))%1)-.5)*2
    r_=R*body*(.60+.55*fl+.22*ch-.10*led)+.05; r_[:,-1]=r_[:,0]; top=1+.16*noise(ux*2.4+60,uy*2.4+60,1,4,seed+5); top[:,-1]=top[:,0]; grid(cx+lean+r_*ux,cy+r_*uy,z+H*K*top,m)
def arch_tower(x,y,H,Wd,m,m2,rot=0,z=-8):
    parts=[]
    for s,th in ((1,1),(.80,.55)):
        for g in (-1,1):
            t=np.linspace(0,1,70); px=g*Wd*s*.5*np.sqrt(np.clip(1-t**2.3,0,1)); pz=H*s*t; w=Wd*.085*th*(1-.55*t); d=Wd*.16*th; V=[];
            for a,b,q in zip(px,pz,w): V+=[(a-q,-d,b),(a+q,-d,b),(a+q,d,b),(a-q,d,b)]
            n=70; F=[(4*i+j,4*i+(j+1)%4,4*i+4+(j+1)%4,4*i+4+j) for i in range(n-1) for j in range(4)]; o=mesh('ridge',V,F,m,False); parts.append(o)
    for q in np.linspace(.12,.72,9): w=Wd*.5*math.sqrt(1-q**2.3); parts.append(box((0,0,H*q),(w*2,.5,H*.006),m,.01))
    for q in (.30,.52): bpy.ops.mesh.primitive_torus_add(major_radius=Wd*.17,minor_radius=Wd*.012,major_segments=80,location=(0,0,H*q),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(m2); parts.append(o)
    e=parent(parts,(x,y,z),(0,0,math.radians(rot))); return e
def parent(objs,loc,rot):
    e=link(bpy.data.objects.new('e',None)); [setattr(o,'parent',e) for o in objs]; e.location=loc; e.rotation_euler=rot; return e
def sail(x,y,H,W,D,m,inner,trim,rot,z=-8):
    """a tower shaped like a pointed sail: a white shell, hollow on its front, with ribs inside"""
    v,u=np.meshgrid(np.linspace(0,1,90),np.linspace(-1,1,90)); wv_=np.sqrt(np.clip(1-v**2.15,0,1)); P=[]
    def put(Xa,Ya,Za,mm): o=grid(Xa,Ya,Za,mm); P.append(o)
    put(u*W*.5*wv_,D*(1-u**2)*wv_*1.0,H*v,m)
    for sg in (-1,1):   # the thick white edge
        t=np.linspace(0,1,90); q=np.linspace(-1,1,7); T,Q=np.meshgrid(t,q); w_=np.sqrt(np.clip(1-T**2.15,0,1)); th=W*(.060+.05*(1-T)); put(sg*(W*.5*w_)+Q*th*.5*(1 if sg>0 else -1),-np.sqrt(np.clip(1-Q**2,0,1))*th*.55,H*T*(1+.015*(1-np.abs(Q))),m)
    put(u*W*.47*wv_,D*.52*(1-u**2)*wv_-.2,H*v*.985,inner)
    for h_ in np.linspace(.10,.80,12): k=W*.47*math.sqrt(1-h_**2.15); t=np.linspace(-1,1,40); V=[]; [V.extend([(a*k,D*.50*(1-a*a)*k/(W*.47)-.5,H*h_-H*.0035),(a*k,D*.50*(1-a*a)*k/(W*.47)-.5,H*h_+H*.0035)]) for a in t]; P.append(mesh('ridge',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(39)],m,False))
    for h_,r in ((.30,.20),(.30,.14),(.56,.10)): bpy.ops.mesh.primitive_torus_add(major_radius=W*r,minor_radius=W*.010,major_segments=96,location=(0,-.9,H*h_),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(trim); P.append(o)
    return parent(P,(x,y,z),(0,0,math.radians(rot)))
def boulders(cx,cy,R,H,protos,rng,z=-8):
    """a stack of worn boulders, wide at the foot"""
    for q in range(int(9+H*.55)):
        k=rng.random()**1.25; h=H*k; s_=R*(1-.62*k)*rng.uniform(.42,.70); a=rng.uniform(0,2*math.pi); d=R*(1-k)*rng.uniform(.15,.62); o=link(bpy.data.objects.new('ridge_b',protos[rng.integers(len(protos))])); o.scale=(s_,s_,s_*rng.uniform(.9,1.45)); o.location=(cx+d*math.cos(a),cy+d*math.sin(a)*.7,z+h*.92); o.rotation_euler=(rng.uniform(-.5,.5),rng.uniform(-.5,.5),rng.uniform(0,6.28))
def rockblob(seed,m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1); o=bpy.context.object; v=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',v); v=v.reshape(-1,3); a=v[:,0:1]*1.1+v[:,2:3]*.8+9; b=v[:,1:2]*1.1-v[:,2:3]*.5+9; n=noise(a,b,1.0,3,seed)[:,0]; c=noise(v[:,0:1]*1.3+v[:,1:2]*.7+19,v[:,2:3]*1.5+19,.55,5,seed+1,True)[:,0]; f=noise(v[:,0:1]*3+v[:,1:2]*2+29,v[:,2:3]*3+v[:,1:2]+29,.5,5,seed+2)[:,0]; v*=(.82+.30*n+.30*c+.055*f)[:,None]; o.data.vertices.foreach_set('co',v.ravel()); o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; o.hide_render=True; return o.data
def dreaming():
    start(); look(.0); rng=np.random.default_rng(71); hz=(.215,.205,.43)
    def sk(A,E,h,w):
        b=ramp(E,[-90,-2,0,4,11,24,48,90],[(.1,.1,.2),(.26,.25,.47),(.50,.46,.68),(.31,.30,.56),(.125,.135,.36),(.046,.050,.175),(.016,.016,.07),(.008,.008,.04)]); c=clouds(h,w,71,9,54,ay=2.6); d=clouds(h,w,75,19,40,ay=3.4); k=np.clip(c*.8+d*.55-.12,0,1.5)*np.exp(-((E-15)/18)**2); dk=np.clip(-c*.7-d*.3-.15,0,1)*np.exp(-((E-16)/20)**2); gx,gy=(A-13.5)*np.cos(np.radians(E)),E-20.5; r=np.hypot(gx,gy); gl=np.exp(-(r/5.5)**2); hal=np.exp(-r/15); return b*(1-.62*dk)[...,None]+k[...,None]*(np.array([.50,.47,.74])+hal[...,None]*np.array([.75,.55,.85]))+gl[...,None]*np.array([1.9,1.15,2.1])+(np.exp(-((gx+.6)/1.9)**2-((gy+1.6)/1.9)**2))[...,None]*np.array([2.4,.9,1.9])
    paint(sk); star_field(500,71); sea((.60,.62,.86),hz,-6.0,73,210,6.5); br=rock('br',(.075,.046,.040),(.235,.165,.135),hz,420,.92,.10,.85,.35,.55,top=(-5.2,5.5),bump=1.0); pr=[rockblob(200+7*k,br) for k in range(6)]; wh=rock('wh',(.90,.86,.88),(.97,.94,.95),hz,560,.42,bump=.02); inn=rock('inn',(.055,.085,.19),(.07,.11,.24),hz,560,.4,bump=.05); gd=rock('gd',(.80,.62,.40),(.9,.7,.42),hz,560,.3,bump=.02)
    for x,y,R,H in ((-66,112,17,30),(-44,140,12,20),(-88,150,18,34),(-22,165,9,13),(6,130,7,9),(20,112,10,16),(36,120,15,25),(54,112,17,31),(74,128,18,38),(100,150,22,46),(-6,210,13,18),(30,225,15,20),(-60,230,18,26),(-118,190,22,40)): boulders(x,y,R,H,pr,rng)
    sail(40,160,62,34,15,wh,inn,gd,-16); sail(-72,235,58,30,13,wh,inn,gd,24); sail(104,240,70,36,15,wh,inn,gd,-26)
    gm=mat('pg',(.92,.80,1),.4,emit=1.5)
    for R,t_ in ((40,.55),(44,.25),(36.5,.22)): bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=t_,major_segments=300,location=(95,390,153),rotation=(math.radians(74),math.radians(10),0)); bpy.context.object.data.materials.append(gm)
    sunlight(-128,36,3.6,(.98,.86,.86)); sunlight(22,34,2.2,(.80,.66,1)); eye(5.0,9.3,30)
# ---------- Neomuna: neon towers over the clouds of Neptune
def windows(name,haze,dist):
    m=rock(name,(.030,.024,.062),(.055,.045,.10),haze,dist,.35,bump=.05,spec=.5); t=m.node_tree; N=t.nodes.new; L=t.links.new; b=t.nodes['Principled BSDF']; g=N('ShaderNodeNewGeometry'); v=N('ShaderNodeVectorMath'); v.operation='MULTIPLY'; v.inputs[1].default_value=(1.5,0.0,1.05); L(g.outputs['Position'],v.inputs[0]); f=N('ShaderNodeVectorMath'); f.operation='FLOOR'; L(v.outputs[0],f.inputs[0]); w=N('ShaderNodeTexWhiteNoise'); w.noise_dimensions='3D'; L(f.outputs[0],w.inputs[0]); c=N('ShaderNodeValToRGB'); c.color_ramp.interpolation='CONSTANT'; e=c.color_ramp; e.elements[0].color=(0,0,0,1); e.elements[1].position=.80; e.elements[1].color=(1.0,.62,.30,1)
    for p,q in ((.88,(.10,.85,1,1)),(.945,(1,.12,.62,1))): x=e.elements.new(p); x.color=q
    L(w.outputs[0],c.inputs[0]); fr=N('ShaderNodeVectorMath'); fr.operation='FRACTION'; L(v.outputs[0],fr.inputs[0]); sp=N('ShaderNodeSeparateXYZ'); L(fr.outputs[0],sp.inputs[0]); q1=N('ShaderNodeMath'); q1.operation='GREATER_THAN'; q1.inputs[1].default_value=.42; L(sp.outputs['Z'],q1.inputs[0]); q2=N('ShaderNodeMath'); q2.operation='GREATER_THAN'; q2.inputs[1].default_value=.25; L(sp.outputs['X'],q2.inputs[0]); q3=N('ShaderNodeMath'); q3.operation='MULTIPLY'; L(q1.outputs[0],q3.inputs[0]); L(q2.outputs[0],q3.inputs[1]); q4=N('ShaderNodeMath'); q4.operation='MULTIPLY'; q4.inputs[1].default_value=3.4; L(q3.outputs[0],q4.inputs[0]); L(c.outputs[0],b.inputs['Emission Color']); L(q4.outputs[0],b.inputs['Emission Strength']); return m
def neomuna(level=-.34):
    rng=np.random.default_rng(21); look(.2); hz=(.30,.135,.42)
    def s(A,E,h,w):
        b=ramp(E,[-90,-2,0,4,11,24,46,90],[(.05,.03,.10),(.24,.12,.34),(.95,.42,.62),(.62,.25,.58),(.24,.13,.44),(.075,.075,.29),(.022,.035,.13),(.008,.014,.06)]); c=clouds(h,w,91,12,22,ay=5); d=clouds(h,w,95,20,18,ay=6); k=np.clip(c+.4*d,-1,1.5)*np.exp(-((E-14)/16)**2); return b*(1+.7*k)[...,None]+np.clip(k-.3,0,1)[...,None]*np.array([.18,.22,.42])
    paint(s); star_field(500,91); water(M_,size=700,rough=.05,bump=.06,level=level); bpy.data.materials['water'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.012,.010,.035,1)
    wm=windows('win',hz,330); dk=rock('ndk',(.02,.018,.045),(.04,.035,.08),hz,330,.4,bump=.05); neon=[mat('n%d'%k,c,.5,emit=e) for k,(c,e) in enumerate((((.10,.85,1),6),((1,.14,.62),6),((1,.72,.20),5)))]
    for row,(y,n,lo,hi,wd) in enumerate(((130,20,5,17,5.5),(180,26,8,30,7.5),(245,30,12,48,10),(330,30,18,66,13))):
        for k in range(n):
            x=(k/(n-1)*2-1)*(95+y*.52)+rng.uniform(-4,4); d=math.exp(-((x-y*.16)/(y*.42))**2); h=rng.uniform(lo,hi)*(.42+.85*d); w=wd*rng.uniform(.55,1.15); box((x,y,h/2-2),(w,w*.9,h+4),wm,.05)
            if rng.random()<.55: box((x,y,h+h*.07),(w*.62,w*.6,h*.16),wm,.05)
            if rng.random()<.30: cyl((x,y,h),(x,y,h*1.34),w*.05,dk,8)
            if rng.random()<.42: q=neon[rng.integers(3)]; box((x+rng.choice((-1,1))*w*.47,y-w*.47,h*rng.uniform(.45,.62)),(w*.05,.2,h*rng.uniform(.35,.7)),q,.01)
            if rng.random()<.16: box((x,y-w*.47,h*rng.uniform(.55,.85)),(w*.96,.2,w*.06),neon[rng.integers(3)],.01)
    for x,y,h,w in ((22,200,74,8),(52,245,98,10),(-16,270,70,9),(96,300,84,10)):   # the landmark spires, drawn to a point
        t=np.linspace(0,2*math.pi,40); k=np.linspace(0,1,60); T,K=np.meshgrid(t,k); rr=w*(1-K)**.62*(.8+.2*np.cos(K*9)); grid(x+rr*np.cos(T),y+rr*np.sin(T),h*K-2,wm); cyl((x,y,h*.9),(x,y,h*1.18),.35,neon[0],8)
    sunlight(-60,22,1.5,(1,.62,.78))
# ---------- The Pale Heart: falls off green cliffs under a turning sky
def blob(seed,m):
    rng=np.random.default_rng(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1); o=bpy.context.object; v=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',v); v=v.reshape(-1,3); n=noise(v[:,0:1]*2+v[:,2:3]*1.7+9,v[:,1:2]*2+v[:,2:3]*.9+9,.9,5,seed)[:,0]; n2=noise(v[:,0:1]*7+v[:,2:3]*5+9,v[:,1:2]*7+9,1,3,seed+1)[:,0]; v*=(1+.34*n+.13*n2)[:,None]; v[:,2]*=.72; o.data.vertices.foreach_set('co',v.ravel()); o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; o.name='ridge_t'; return o.data,o
def paleheart(level=-.34):
    rng=np.random.default_rng(31); look(.2); hz=(.40,.46,.64)
    def s(A,E,h,w):
        b=ramp(E,[-90,-2,0,4,12,26,50,90],[(.1,.13,.18),(.42,.48,.62),(.98,.84,.80),(.70,.66,.80),(.30,.38,.64),(.095,.155,.40),(.030,.055,.18),(.012,.02,.09)]); u=clouds(h,w,101,9,46,ay=2.2); v=clouds(h,w,105,15,34,ay=3); k=np.exp(-((E-22)/17)**2); return b+(np.clip(u-.05,0,1.2)*k)[...,None]*np.array([.95,.50,.62])*.72+(np.clip(-u-.1,0,1)*k)[...,None]*np.array([.05,.34,.46])*.55+(np.clip(v-.4,0,1)*k)[...,None]*np.array([.85,.86,1])*.55
    paint(s); star_field(900,101); water(M_,size=700,rough=.05,bump=.10,level=level); bpy.data.materials['water'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.010,.045,.055,1)
    X,Y=field(-330,330,26,360,760,620,1.35); edge=74+13*np.sin(X*.045+.6)+9*noise(X,Y*0,26,4,111)-46*np.exp(-((X+62)/26)**2)-34*np.exp(-((X-70)/30)**2); wall=np.clip((Y-edge+5*noise(X,Y,9,5,112))/5.5,0,1); wall=wall**.8; gapv=1-.86*np.exp(-((X-14)/15)**2); Hh=(31+11*noise(X,Y,70,4,113)+4*noise(X,Y,16,4,114))*gapv; ter=Hh*(wall*.72+.28*np.round(wall*3)/3); cr=noise(X*1.0,Y*.35+ter*.3,7,5,115,True)*2.6*wall*(1-wall)*4; far=np.clip((Y-215)/70,0,1)*np.clip(noise(X,Y,90,7,116,True)-.28,0,1)*135; Z=ter+cr+far-2.2+noise(X,Y,5,4,117)*.4*wall; hz2=hz
    grid(X,Y,Z,rock('cliff',(.165,.150,.140),(.095,.225,.045),hz2,900,.9,.52,.80,.30,.13,bump=1.0))
    fm=bpy.data.materials.new('fall'); fm.use_nodes=True; t=fm.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.9,.95,1,1); b.inputs['Roughness'].default_value=.6; b.inputs['Emission Color'].default_value=(.75,.86,1,1); b.inputs['Emission Strength'].default_value=.55; g=t.nodes.new('ShaderNodeNewGeometry'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.9,.2,.045); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.6; n.inputs['Detail'].default_value=8; rmp=t.nodes.new('ShaderNodeMapRange'); rmp.inputs[1].default_value=.40; rmp.inputs[2].default_value=.60; rmp.inputs[3].default_value=.25; t.links.new(g.outputs['Position'],mp.inputs[0]); t.links.new(mp.outputs[0],n.inputs['Vector']); t.links.new(n.outputs[0],rmp.inputs[0]); t.links.new(rmp.outputs[0],b.inputs['Alpha'])
    from scipy.ndimage import map_coordinates
    def top(x):   # the lip of the cliff at this x
        j=np.abs(X-x).argmin(1); col=Z[np.arange(len(Z)),j]; y=Y[:,0]; i=int(np.argmax((col>14)&(y>28))); k=min(i+3,len(col)-1); return y[i],col[k]
    for x,wd in ((-58,5.5),(-50,2.2),(-26,3.4),(44,4.2),(72,6),(80,2.4)):
        y,z=top(x); V=[];F=[]; nz=26
        for k in range(nz): q=k/(nz-1); zz=z*(1-q)+level*q+.4; yy=y-.8-3.6*q**.5; ww=wd*(.82+.5*q); V+=[(x-ww/2,yy,zz),(x+ww/2,yy,zz)]
        mesh('fall',V,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(nz-1)],fm,False)
        for _ in range(6): o=sphere(rng.uniform(1.0,2.1),rock('sp%d'%rng.integers(1e6),(.9,.95,1),(.9,.95,1),(.74,.82,.96),9,bump=0),(x+rng.uniform(-wd,wd),y-5-rng.uniform(0,2),level+rng.uniform(-.8,.5))); o.scale=(1.9,1,.34)
    lf=[rock('lf%d'%k,c,tuple(q*1.9 for q in c),hz2,900,.8,.0,.8,.3,.6,bump=.8) for k,c in enumerate(((.035,.095,.022),(.055,.115,.020),(.115,.085,.045)))]; protos=[blob(120+k,lf[k%3]) for k in range(6)]; bark=rock('bk',(.07,.05,.035),(.07,.05,.035),hz2,900)
    for _,o in protos: o.hide_render=True
    for _ in range(260):
        x=rng.uniform(-1,1); yy=rng.uniform(60,170); i=int(np.abs(Y[:,0]-yy).argmin()); j=rng.integers(4,X.shape[1]-4); z=Z[i,j]
        if z<17 or abs(Z[i,j]-Z[max(i-3,0),j])>6 and rng.random()<.6: continue
        sc=rng.uniform(1.6,4.2); xx=X[i,j]; h=sc*rng.uniform(.9,1.9); cyl((xx,yy,z-1),(xx+rng.uniform(-.4,.4)*sc*.3,yy,z+h),sc*.09,bark,8)
        for q in range(rng.integers(2,5)): d=protos[rng.integers(6)][0]; o=link(bpy.data.objects.new('ridge_t',d)); s_=sc*rng.uniform(.55,1.0); o.scale=(s_,s_,s_); o.location=(xx+rng.uniform(-.7,.7)*sc,yy+rng.uniform(-.5,.5)*sc,z+h+rng.uniform(-.25,.5)*sc); o.rotation_euler=(rng.uniform(-.3,.3),0,rng.uniform(0,6))
    sunlight(-128,38,5.0,(1,.88,.72)); sunlight(40,30,1.1,(.75,.85,1))
def contact(): start(); paleheart(); eye(4.2,8.2,29)
# ---------- The Last City, under the sphere, with the train coming in
def city_scene(port,part):
    S,M=base(); rng=np.random.default_rng(41); look(.25); hz=(.215,.170,.200)
    def sk(A,E,h,w):
        b=ramp(E,[-90,-20,-3,0,2.5,7,14,26,48,90],[(.006,.010,.014),(.014,.020,.030),(.10,.085,.10),(.62,.37,.33),(.42,.27,.285),(.215,.180,.225),(.118,.126,.182),(.066,.080,.128),(.026,.034,.062),(.010,.014,.030)]); c=clouds(h,w,131,11,24,ay=5); d=clouds(h,w,137,24,18,ay=7); k=np.clip(c*.9+d*.45,-.2,1.4)*np.exp(-((E-9)/10)**2); up=np.clip(E/12,0,1); return b*(1-.42*np.clip(k,0,1))[...,None]+np.clip(k,0,1)[...,None]*((1-up)[...,None]*np.array([.20,.105,.13])+up[...,None]*np.array([.155,.160,.215]))
    paint(sk); water(M_,size=700,rough=.05,bump=.07); bpy.data.materials['water'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.006,.012,.018,1)
    sx,sz,r_=(6,36,33) if not port else (0,42,27); m=bpy.data.materials.new('moon'); m.use_nodes=True; t=m.node_tree; N=t.nodes.new; L=t.links.new; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.62,.56,.66,1); b.inputs['Roughness'].default_value=.30; tc=N('ShaderNodeTexCoord'); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.6; n.inputs['Detail'].default_value=10; L(tc.outputs['Generated'],n.inputs['Vector']); cr=N('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.34; cr.color_ramp.elements[0].color=(.40,.37,.47,1); cr.color_ramp.elements[1].position=.68; cr.color_ramp.elements[1].color=(.80,.72,.78,1); L(n.outputs[0],cr.inputs[0]); L(cr.outputs[0],b.inputs['Base Color']); lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.22; e=N('ShaderNodeEmission'); e.inputs[0].default_value=(.66,.50,.56,1); e.inputs[1].default_value=.85; tr=N('ShaderNodeBsdfTransparent'); m1=N('ShaderNodeMixShader'); m1.inputs[0].default_value=.34; L(b.outputs[0],m1.inputs[1]); L(tr.outputs[0],m1.inputs[2]); m2=N('ShaderNodeMixShader'); L(lw.outputs['Facing'],m2.inputs[0]); L(m1.outputs[0],m2.inputs[1]); L(e.outputs[0],m2.inputs[2]); o=[q for q in t.nodes if q.type=='OUTPUT_MATERIAL'][0]; L(m2.outputs[0],o.inputs[0])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=r_,location=(sx,210,sz)); o=bpy.context.object; o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; far=[o]
    X,Y=field(-300,300,150,330,900,420,1.2); mid=np.exp(-(X/95)**2); Z=(np.clip(noise(X,Y,58,7,141,True)-.20,0,1)**1.25*62*(1-.84*mid)+noise(X,Y,12,5,142)*1.3)*np.clip((Y-172)/46,0,1)-.8; grid(X,Y,Z,rock('mt',(.030,.032,.042),(.34,.33,.38),hz,560,.9,.45,.85,.35,.10,bump=.9))
    cm=rock('ct',(.055,.055,.070),(.10,.10,.12),hz,520,.7,bump=.05); lt=mat('cl',(1,.80,.42),.5,emit=11)
    for _ in range(430):
        x=rng.normal(0,62); y=rng.uniform(150,176); d=math.exp(-(x/58)**2); h=rng.uniform(.8,3.0)+rng.pareto(2.8)*2.0*d; h=min(h,7.5); w=rng.uniform(.7,2.1); box((x,y,h/2-.3),(w,w,h+.6),cm,.01)
        for _ in range(rng.integers(1,4)): box((x+rng.uniform(-.4,.4)*w,y-w*.52,rng.uniform(.2,.95)*h),(.15,.03,.13),lt,.001)
    sunlight(-74,13,2.6,(1,.66,.54)); sunlight(150,40,.5,(.6,.7,1)); look(.15); c=camera((0,-19,3.2),(0,0,3.2+(1.55 if not port else 2.0)),47 if not port else 40); c.data.dof.use_dof=False
    if part=='back':
        for o in bpy.data.objects:
            if o.type=='MESH' and o not in far: o.visible_camera=False
        return
    vmod.bridge(); S.render.film_transparent=True; [setattr(o,'visible_camera',False) for o in far]
def setup(j):
    """builds a place and returns what moves in it, if anything"""
    if j=='cradle':
        old=vmod.vista; vmod.vista=lambda *a,**k: (titan(),rocks(-1.5,.8,(1,.98,.82),(.6,1,.85)),look(.3)); r=vmod.cradle_scene(); vmod.vista=old; aim(r[1][3],(6.0,-16.4,3.1),(0,0,3.3)); return r
    if j=='gap':
        old=vmod.vista; vmod.vista=lambda *a,**k: (mercury(),rocks(0,.55,(1,.80,.55),(1,.75,.5)),look(-.1)); p=vmod.gap_scene(); vmod.vista=old; return p
    if j.startswith('greenlit'):
        keep=work.run; work.run=lambda *a,**k: None; work.greenlit(False); work.run=keep; deck(M_,8.8,6.8,0,-.1); neomuna(); rocks(0,.95,(1,.80,.86),(.45,.75,1)); look(.2); cam((-1.0,-17,2.9),(.25,0,2.9))
        if j.endswith('tall'): cd=kit.S.camera.data; cam((-1.0,-23,3.6),(.1,0,3.0)); cd.lens=39; cd.shift_x=0; cd.shift_y=-.115
        return
    globals()[j]()
if __name__=='__main__':
    q=sys.argv[1]; t0=time.time()
    for j in sys.argv[2].split(','):
        if j.startswith('hero'):
            p=j.endswith('tall')
            for part in ('back','front'): city_scene(p,part); render((f'q_{part}.png' if q=='t' else f'out/vs_{part}{"-tall" if p else ""}.png'),*(((640,360) if not p else (270,480)) if q=='t' else ((2400,1350) if not p else (1080,1920))),14 if q=='t' else 34)
            continue
        v=setup(j)
        if j=='gap' and q=='f':
            os.makedirs('out/gp',exist_ok=True)
            for f in range(64): v(f/63); render(f'out/gp/{f:03d}.jpg',1440,810,8,95,'JPEG')
            continue
        if j=='gap': v(.3)
        if j=='cradle':
            c,(S,M,b,cm)=v; c.pose(b,0,0)
            if q=='f':
                import json; from PIL import Image,ImageChops
                reg={}; rest=None
                for n,a in (('rest',(0,0)),('l',(34,0)),('r',(0,34))):
                    c.pose(b,*a); render(f'out/cr_{n}.png',960,540,16); im=Image.open(f'out/cr_{n}.png').convert('L')
                    if n=='rest': rest=im; continue
                    d=np.asarray(ImageChops.difference(rest,im))>34; ys=np.where(d.sum(1)>5)[0]; xs=np.where(d.sum(0)>5)[0]; reg[n]=[max(0,xs[0]/960-.02),min(1,xs[-1]/960+.02),max(0,ys[0]/540-.03),min(1,ys[-1]/540+.03)]
                reg={k:[float(x) for x in u] for k,u in reg.items()}; json.dump(reg,open('out/cr/reg.json','w')); print('REG',reg,flush=True); c.pose(b,0,0); render('out/cr/rest.png',1920,1080,40); S.render.use_border=True; S.render.use_crop_to_border=True
                for side,(x0,x1,y0,y1) in reg.items():
                    S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=x0,x1,1-y1,1-y0
                    for d in range(34,0,-1): c.pose(b,*((d,0) if side=='l' else (0,d))); render(f'out/cr/{side}{d:02d}.png',1920,1080,16)
                continue
        render((f'q_{j}.png' if q=='t' else f'out/pl_{j}.png'),*(((640,360) if not j.endswith('tall') else (270,540)) if q=='t' else ((2048,1152) if not j.endswith('tall') else (1080,2160))),14 if q=='t' else 36)
    print('DONE',q,round(time.time()-t0),flush=True)
