import sys; sys.path.insert(0,'.')
import kit; from kit import *
import hero
from scipy.ndimage import distance_transform_edt as edt
from PIL import Image
def em(n,v):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(v,v,v,1); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0]); return m
for n,mm in (('steel','steel'),('brass','brass'),('green','enamel')):
    S=kit.reset(); M=mats(); S.render.film_transparent=True; sphere(1,M[mm])
    w=S.world.node_tree; tc=w.nodes.new('ShaderNodeTexCoord'); sp=w.nodes.new('ShaderNodeSeparateXYZ'); cr=w.nodes.new('ShaderNodeValToRGB'); mp=w.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1
    w.links.new(tc.outputs['Generated'],sp.inputs[0]); w.links.new(sp.outputs['Z'],mp.inputs[0]); w.links.new(mp.outputs[0],cr.inputs[0]); w.links.new(cr.outputs[0],w.nodes['Background'].inputs[0])
    e=cr.color_ramp; e.elements[0].color=(.012,.018,.015,1); e.elements[1].color=(.55,.56,.52,1); 
    for pos,c in ((.44,(.02,.03,.025,1)),(.50,(.16,.15,.12,1)),(.62,(.05,.06,.055,1)),(.80,(.30,.31,.29,1))): x=e.elements.new(pos); x.color=c
    area((-7,-9,8),(0,0,0),6,3000,(1,.93,.8)); area((9,-6,2),(0,0,0),3,500,(.8,1,.9)); camera((0,-20,0),(0,0,0),50); S.camera.data.type='ORTHO'; S.camera.data.ortho_scale=2.12; render(f'marble-{n}.png',200,200,64)
