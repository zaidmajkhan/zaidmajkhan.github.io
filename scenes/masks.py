"""Where each planet sits in its picture, and what passes in front of it, so the live 3D planet can take its place."""
import sys,json; sys.path.insert(0,'.')
import planets, shots, places, vista as vmod; from planets import *; from places import *
from bpy_extras.object_utils import world_to_camera_view as wv
from PIL import Image
def em(n,v):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(v,v,v,1); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0]); return m
def measure(name,W,H,mask=True,pad=1.32):
    S=kit.S; S.render.resolution_x,S.render.resolution_y=W,H; S.render.resolution_percentage=100; bpy.context.view_layer.update(); cam=S.camera
    ps=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith(('giant','moon')) and o.dimensions.x>9]; p=max(ps,key=lambda o:o.dimensions.x); r=p.dimensions.x/2; c=p.location.copy(); right=cam.matrix_world.to_3x3()@Vector((1,0,0)); up=cam.matrix_world.to_3x3()@Vector((0,1,0))
    a=wv(S,cam,c); b=wv(S,cam,c+right*r); x,y=a.x,1-a.y; rad=abs(b.x-a.x); out=dict(x=round(x,5),y=round(y,5),r=round(rad,5))
    if mask:
        bk,wh=em('b',0),em('w',1)
        for o in bpy.data.objects:
            if o.type!='MESH' or not o.data.materials: continue
            n=o.data.materials[0].name; far=n.startswith(('giant','moon','ring','disc','star')); o.data.materials.clear(); o.data.materials.append(wh if far else bk)
            for f in o.data.polygons: f.material_index=0
        t=S.world.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputWorld'); g=t.nodes.new('ShaderNodeBackground'); g.inputs[0].default_value=(1,1,1,1); t.links.new(g.outputs[0],o.inputs[0])
        for o in bpy.data.objects:
            if o.type=='LIGHT': o.hide_render=True
        S.cycles.use_denoising=False; S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.view_settings.exposure=0; S.render.film_transparent=False; k=1400/max(W,H); render(f'out/mk_{name}.png',round(W*k),round(H*k),40)
        i=Image.open(f'out/mk_{name}.png').convert('L'); w,h=i.size; R=rad*w*pad; cx,cy=x*w,y*h; i=i.crop((round(cx-R),round(cy-R),round(cx+R),round(cy+R))); 
        big=Image.new('L',i.size,255); px0,py0=max(0,-round(cx-R)),max(0,-round(cy-R)); big.paste(i.crop((px0,py0,min(i.width,w-round(cx-R)),min(i.height,h-round(cy-R)))),(px0,py0)); out['mask']=min(big.getdata())<250; big.resize((512,512),Image.LANCZOS).save(f'out/mask_{name}.png')
    return out
R={}
jobs=sys.argv[1].split(',')
for j in jobs:
    tall=j.endswith('-tall'); n=j.replace('-tall','')
    if n=='hero': vmod.hero(tall,'back'); R[j]=measure(j,*((2400,1350) if not tall else (1080,1920)),mask=False); continue
    if n in ('greenlit','plate','bowl'):
        globals()[n](tall)
        if tall: cd=kit.S.camera.data; cd.lens*=.625; cd.shift_y=-.115
    elif n in ('cradle','europa','luna'): places.setup(n)
    elif n=='violet': violet()
    else: getattr(shots,n)()
    R[j]=measure(j,*((1920,1080) if not tall else (1080,2160)))
json.dump(R,open(f'out/mask_{jobs[0]}.json','w')); print('MASKS',json.dumps(R))
