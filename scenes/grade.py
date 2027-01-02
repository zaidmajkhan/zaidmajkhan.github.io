"""Warm, slightly richer grade for every vista render, then web sizes."""
from PIL import Image, ImageEnhance
import numpy as np, glob, os, sys, math
F='out/'; P='../public/'
os.makedirs(P+'scenes',exist_ok=True); os.makedirs(P+'film/cradle',exist_ok=True)
def grade(i,cool=False):
    a=i.getchannel('A') if i.mode=='RGBA' else None; x=np.asarray(i.convert('RGB'),float)/255; l=(x*[.2126,.7152,.0722]).sum(2,keepdims=True)
    x=l+(x-l)*1.38; x=x*([1.06,1.065,1.075] if cool else [1.10,1.065,.985]); x=x+.10*x*(1-x); o=Image.fromarray(np.uint8(np.clip(x,0,1)*255+.5))
    if a is not None: o.putalpha(a)
    return o
COOL=('greenlit','plate','bowl','violet')
def web(src,dst,w=None,q=84):
    i=grade(Image.open(F+src),any(c in src for c in COOL)); 
    if w: i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(P+dst,quality=q,method=6); print(dst,i.size,os.path.getsize(P+dst)//1024,'KB'); return i
what=sys.argv[1:]
if 'hero' in what:
    for n in ('','-tall'): web(f'vs_back{n}.png',f'scenes/vista-back{n}.webp',q=84); web(f'vs_front{n}.png',f'scenes/vista-front{n}.webp',q=84)
    t=grade(Image.open(F+'vs_train.png')); b=t.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); W,H=t.size; t.crop(b).save(P+'scenes/train.webp',quality=90,method=6); print('train box',b,'w',round((b[2]-b[0])/W,4),'top',round(b[1]/H,4),'bottom',round(b[3]/H,4))
    D=77; ang=lambda f,half,c: math.atan((.5-f)*2*half); hv=18/47*9/16; pw=math.atan(1.55/19); z=3.2+D*math.tan(pw+math.atan((.5-b[1]/H)*2*hv)); pt=math.atan(2/19); print('tall w',round((b[2]-b[0])/W*(D*36/47)/(D*36/40*9/16),4),'top',round(.5-math.tan(math.atan((z-3.2)/D)-pt)*40/36,4))
if 'stills' in what:
    for n in ('greenlit','plate','bowl','violet'): web(f'vs_{n}.png',f'scenes/{n}.webp')
if 'tall' in what:
    for n in ('greenlit','plate','bowl'): web(f'vs_{n}-tall.png',f'scenes/{n}-tall.webp')
if 'globes' in what:
    os.makedirs(P+'globes',exist_ok=True)
    for f in glob.glob(F+'globe_*.png'): n=os.path.basename(f)[6:-4]; grade(Image.open(f),n in ('europa','neptune','nessus','io')).resize((280,280),Image.LANCZOS).save(P+f'globes/{n}.webp',quality=86,method=6)
if 'shots' in what:
    for n in ('forest','shore','limb'): web(f'vs_{n}.png',f'scenes/{n}.webp')
if 'shelf' in what:
    i=grade(Image.open(F+'vs_shelf.png')); y=int(np.where(np.asarray(i)[:,:,3].mean(1)>245)[0].max()); i.crop((0,0,i.width,y-1)).save(P+'scenes/shelf.webp',quality=86,method=6)   # trim the shadow under the shelf
if 'gap' in what:
    for d,w,q in (('gap',1440,70),('gap-small',960,54)):
        os.makedirs(P+'film/'+d,exist_ok=True)
        for f in sorted(glob.glob(F+'gp/*.jpg')): i=grade(Image.open(f)); i.resize((w,round(w*9/16)),Image.LANCZOS).save(P+f'film/{d}/'+os.path.basename(f)[:-4]+'.webp',quality=q,method=5)
if 'cradle' in what:
    import json; reg=json.load(open(F+'cr/reg.json')); rest=grade(Image.open(F+'cr/rest.png').convert('RGB')); R=np.asarray(rest,float); rest.save(P+'film/cradle/rest.webp',quality=82,method=6); tot=0
    for side,(x0,x1,y0,y1) in reg.items():
        x,y=round(x0*1920),round(y0*1080); best=None
        for f in sorted(glob.glob(F+'cr/'+side+'[0-9]*.png')):
            A=np.asarray(grade(Image.open(f).convert('RGB')),float); h,w=A.shape[:2]
            if best is None: best=min(((np.abs(R[y+b:y+b+h,x+a:x+a+w]-A)[:40].mean(),a,b) for a in (-1,0,1) for b in (-1,0,1) if 0<=x+a and x+a+w<=1920 and 0<=y+b and y+b+h<=1080))
            X,Y=x+best[1],y+best[2]; mx=np.minimum(np.arange(w) if X>2 else np.full(w,99),np.arange(w)[::-1]); my=np.minimum(np.arange(h) if Y>2 else np.full(h,99),np.arange(h)[::-1] if Y+h<1078 else np.full(h,99)); m=np.clip(np.minimum(my[:,None],mx[None,:])/26,0,1)[...,None]; m=m*m*(3-2*m); o=A*m+R[Y:Y+h,X:X+w]*(1-m); d=P+'film/cradle/'+os.path.basename(f)[:-4]+'.webp'; Image.fromarray(np.uint8(np.round(o))).save(d,quality=72,method=5); tot+=os.path.getsize(d)
        print(side,'crop',X,Y,(w,h),best)
    print(round(tot/1e6,2),'MB')
