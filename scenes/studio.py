"""The studio in richer, brighter color. LOOK=cream or forest."""
import sys; sys.path.insert(0,'.')
import kit; from kit import *
import hero
from hero import *
LOOK=os.environ.get('LOOK','forest')
def world_gradient(lo,hi,mid,strength=1):
    w=kit.S.world.node_tree; b=w.nodes['Background']; tc=w.nodes.new('ShaderNodeTexCoord'); sp=w.nodes.new('ShaderNodeSeparateXYZ'); mp=w.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1; cr=w.nodes.new('ShaderNodeValToRGB')
    w.links.new(tc.outputs['Generated'],sp.inputs[0]); w.links.new(sp.outputs['Z'],mp.inputs[0]); w.links.new(mp.outputs[0],cr.inputs[0]); w.links.new(cr.outputs[0],b.inputs[0]); e=cr.color_ramp; e.elements[0].color=(*lo,1); e.elements[1].color=(*hi,1); x=e.elements.new(.52); x.color=(*mid,1); b.inputs[1].default_value=strength
def look(M):
    """recolor the shared materials; returns letter face and side"""
    def set_(m,c,r=None,coat=None):
        b=M[m].node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1)
        if r is not None: b.inputs['Roughness'].default_value=r
        if coat is not None: b.inputs['Coat Weight'].default_value=coat
    if LOOK=='cream':
        set_('green',(.84,.69,.47),.34,0); set_('enamel',(.0022,.048,.023),.12); set_('lacq',(.0035,.060,.030),.15); M['letter']=mat('letter',(.0026,.072,.033),.12,0,coat=1,coat_rough=.03); return M['letter'],M['brass']
    set_('green',(.0058,.0235,.0155),.27,0); set_('enamel',(.0026,.052,.025),.12); set_('lacq',(.004,.062,.032),.15); M['letter']=M['ivory']; return M['ivory'],M['brass']
def lights(x=0):
    if LOOK=='cream':
        world_gradient((.50,.41,.28),(.85,.80,.70),(1.0,.88,.68),.50); area((x-8,-10,10),(x,0,1),6,3300,(1,.92,.80)); area((x+10,-8,7),(x,0,1),5,1100,(.95,.98,1)); b=area((x,8.3,14),(x,0,1),13,2000,(1,.94,.84),sy=2); b.visible_glossy=False; q=pool((x+2,-3,9),(x+2,10,4),12000,84,(1,.93,.80)); q.visible_glossy=False
        kit.S.view_settings.look='AgX - Punchy'; kit.S.view_settings.exposure=.86
    else:
        world_gradient((.006,.05,.03),(.03,.15,.10),(.16,.17,.10),.7); area((x-7,-10,9),(x,0,1),4.5,4300,(1,.88,.70)); area((x+9,-7,6),(x+1,0,1),4,1100,(.80,1,.88)); b=area((x,8.5,13),(x,0,1.2),12,2200,(1,.88,.66),sy=1.4); b.visible_glossy=False
        for q in (pool((x+1,-3,8.5),(x+1,10,2.2),42000,84,(1,.82,.55)),pool((x-9,-2,8),(x-9,10,5),9000,72,(.8,1,.85))): q.visible_glossy=False
        kit.S.view_settings.look='AgX - Punchy'; kit.S.view_settings.exposure=.25
def test():
    S=kit.reset(); M=mats(); face,side=look(M); M['steel'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.04
    sweep(M['green'],back=10,width=90,h=44,r=7)
    for w,x,al in (('ZAID',-.60,'RIGHT'),('KHAN',.80,'LEFT')):
        o=letters(w,'stix-bold.ttf',3.05,.95,face,side,(x,0,0),bev=.045,align=al); o.scale.x*=.86; o.scale.y*=1.2
    P=[(18,7.4,9.6),(11.5,6.1,8.5)]+helix(7.3,4.2,1.45,7.9,4.3,3,math.pi/2)+[(5.0,5.1,3.98),(3.1,3.9,3.62),(1.5,2.5,3.24),(.5,1.1,2.8),(.16,-.6,2.15),(.1,-2.1,1.42),(-.15,-3.4,.92),(-1.1,-4.5,.74),(-2.3,-5.1,.66),(-2.7,-5.9,.58),(-1.8,-6.5,.51),(.2,-6.35,.44),(2.6,-6.0,.36),(5.6,-5.9,.26),(9,-6.2,.16),(13,-6.9,.08)]
    P,s,tt,up,balls,pos,n=machine(M,P,.85); dress(M,P,up,False); gs=gears(M,False); turn(gs,0)
    for k,b in enumerate(balls): b.location=pos(k*.85)
    lights(); camera((-.6,-19.5,4.0),(.3,0,2.15),47,1.6,(0,-.4,1.2)); render(f'st_{LOOK}.png',960,540,16)
if __name__=='__main__': test()
