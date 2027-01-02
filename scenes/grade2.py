"""The film look: glow off the highlights, deeper shadows, darker corners, a little grain."""
from PIL import Image; import numpy as np
from scipy.ndimage import gaussian_filter
def g2(i,sat=1.18,con=.42,lift=1.0,tint=(1,1,1),bloom=.55,thr=.62,vig=.42,grain=.010,black=.012):
    a=i.getchannel('A') if i.mode=='RGBA' else None; x=np.asarray(i.convert('RGB'),float)/255; h,w=x.shape[:2]
    if bloom and a is None:
        hi=np.clip(x-thr,0,1)/(1-thr); k=w/2048; g=sum(np.stack([gaussian_filter(hi[...,c],s*k) for c in range(3)],-1)*q for s,q in ((10,.45),(34,.34),(95,.30))); x=1-(1-x)*(1-np.clip(g*bloom,0,1))
    l=(x*[.2126,.7152,.0722]).sum(2,keepdims=True); x=np.clip(l+(x-l)*sat,0,1)*np.array(tint)*lift; x=np.clip(x,0,1); x=x*(1-con)+con*(x*x*(3-2*x)); x=np.clip((x-black)/(1-black),0,1)
    if vig and a is None: Y,X=np.mgrid[0:h,0:w]; r=np.hypot((X/w-.5)*1.05,(Y/h-.5)*.95)/.72; x=x*(1-vig*np.clip(r,0,1.2)**2.6)[...,None]
    if grain: x=x+np.random.default_rng(1).normal(0,grain,(h,w,1))
    o=Image.fromarray(np.uint8(np.clip(x,0,1)*255+.5)); 
    if a is not None: o.putalpha(a)
    return o
