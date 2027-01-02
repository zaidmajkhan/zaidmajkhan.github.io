import sys; sys.path.insert(0,'.')
import kit; from kit import *
import hero
from scipy.ndimage import distance_transform_edt as edt
from PIL import Image
def em(n,v):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(v,v,v,1); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0]); return m
for port,name,W,H in ((False,'wide',1920,1080),(True,'tall',900,1600)):
    C=hero.setup(port); S=kit.S; S.view_settings.view_transform='Standard'; S.view_settings.look='None'; bk,wh=em('b',0),em('w',1); S.cycles.use_denoising=False
    S.world.node_tree.nodes['Background'].inputs[1].default_value=0; S.camera.data.dof.use_dof=False
    for o in S.collection.objects:
        if o.type!='MESH': continue
        keep=o.name.startswith(('ZAID','KHAN')); tr=o.name.startswith('track'); me=o.data
        if o in C['balls'] : o.location=(0,0,-99); continue
        me.materials.clear(); me.materials.append(wh if keep else bk); me.materials.append(wh)
        if tr:
            for p in me.polygons: p.material_index=1 if p.center.y<(-.55 if not port else -.3) else 0
        else:
            for p in me.polygons: p.material_index=0
    render(f'mask_{name}.png',W//2,H//2,6)
    a=np.asarray(Image.open(f'mask_{name}.png').convert('L'))>100
    d=(edt(~a)-edt(a))*2; k=(480,270) if not port else (270,480)
    im=Image.fromarray(np.clip(d+128,0,255).astype('uint8')).resize(k,Image.BILINEAR); im.save(f'../../../../../home/user/zaidmajkhan.github.io/public/film/hero-{name}-map.png') if False else im.save(f'map_{name}.png')
