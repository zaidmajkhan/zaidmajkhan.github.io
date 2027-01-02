"""Small planets for the star map."""
import sys; sys.path.insert(0,'.')
import planets; from planets import *
def globe(name,cols,scale=(1.6,1.6,1.6),detail=9,dist=.6,bump=.5,lo=.34,hi=.66,rings=None,rough=.8,glow=None,tilt=16):
    S,M=base(); kit.S.render.film_transparent=True; kit.S.view_settings.view_transform='AgX'; kit.S.view_settings.look='AgX - Punchy'; kit.S.view_settings.exposure=.35
    w=kit.S.world.node_tree; w.nodes.clear(); o=w.nodes.new('ShaderNodeOutputWorld'); b=w.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(.05,.08,.07,1); w.links.new(b.outputs[0],o.inputs[0])
    m=mat('gl',(1,1,1),rough); t=m.node_tree; p=t.nodes['Principled BSDF']; tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=detail; n.inputs['Distortion'].default_value=dist; c=t.nodes.new('ShaderNodeValToRGB'); e=c.color_ramp; e.elements[0].position=lo; e.elements[0].color=(*cols[0],1); e.elements[1].position=hi; e.elements[1].color=(*cols[-1],1)
    for k,q in enumerate(cols[1:-1]): x=e.elements.new(lo+(hi-lo)*(k+1)/(len(cols)-1)); x.color=(*q,1)
    u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.06
    for a,b_ in ((tc.outputs['Object'],mp.inputs[0]),(mp.outputs[0],n.inputs['Vector']),(n.outputs[0],c.inputs[0]),(c.outputs[0],p.inputs['Base Color']),(n.outputs[0],u.inputs['Height']),(u.outputs[0],p.inputs['Normal'])): t.links.new(a,b_)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160,ring_count=80,radius=1,rotation=(0,math.radians(tilt),0)); s=bpy.context.object; s.data.materials.append(m); [setattr(f,'use_smooth',True) for f in s.data.polygons]
    if rings:
        rng=np.random.default_rng(3); R=1.3
        while R<2.05:
            d=rng.uniform(.02,.07); a=np.linspace(0,2*math.pi,241); V=[(R*math.cos(q),R*math.sin(q),0) for q in a]+[((R+d)*math.cos(q),(R+d)*math.sin(q),0) for q in a]; rr=mesh('r',V,[(i,i+1,241+i+1,241+i) for i in range(240)],mat('rm%f'%R,rings[rng.integers(len(rings))],.8),False); rr.rotation_euler=(math.radians(72),math.radians(-16),0); R+=d+rng.uniform(.004,.02)
    sun((-.8,-.55,.45),4.4,(1,.93,.82)); c_=camera((0,-20,0),(0,0,0),50); c_.data.type='ORTHO'; c_.data.ortho_scale=2.12 if not rings else 4.2; render(f'out/globe_{name}.png',360,360,36)
G=dict(
 earth=dict(cols=[(.012,.07,.085),(.014,.10,.10),(.05,.20,.09),(.16,.24,.10),(.75,.72,.62)],scale=(1.5,1.5,2.0),lo=.40,hi=.72),
 io=dict(cols=[(.05,.13,.15),(.10,.20,.17),(.34,.38,.05),(.62,.60,.12),(.18,.24,.20)],scale=(1.8,1.8,1.8)),
 europa=dict(cols=[(.30,.17,.12),(.62,.68,.70),(.78,.86,.90),(.86,.92,.95),(.45,.55,.60)],scale=(1.0,3.2,1.2),dist=2.2,lo=.30,hi=.74),
 mars=dict(cols=[(.13,.035,.015),(.34,.10,.035),(.52,.19,.07),(.66,.33,.16),(.86,.70,.56)],scale=(1.4,1.4,2.2)),
 titan=dict(cols=[(.02,.16,.12),(.05,.30,.20),(.16,.46,.28),(.34,.58,.32)],scale=(.5,.5,3.0),bump=.05,rings=[(.80,.66,.40),(.55,.44,.26),(.92,.84,.62)]),
 orbit=dict(cols=[(.60,.50,.34),(.80,.70,.50),(.92,.84,.66)],scale=(.9,.9,.9),bump=.25),
 mercury=dict(cols=[(.16,.07,.02),(.55,.28,.07),(.92,.56,.18),(1,.80,.42)],scale=(2.2,2.2,2.2),bump=.8),
 neptune=dict(cols=[(.05,.05,.20),(.13,.12,.40),(.30,.27,.60),(.66,.60,.86)],scale=(.6,.6,2.6),bump=.08),
 nessus=dict(cols=[(.10,.20,.21),(.28,.38,.38),(.46,.06,.04),(.62,.10,.06),(.70,.72,.68)],scale=(1.7,1.7,1.7)))
for k in (sys.argv[1].split(',') if len(sys.argv)>1 else G): globe(k,**G[k])
print('DONE')
