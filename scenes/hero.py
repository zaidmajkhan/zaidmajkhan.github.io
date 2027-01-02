import sys; sys.path.insert(0,'.')
import kit; from kit import *
import time
def helix(cx,cy,r,z0,z1,turns,a0,n=10):
    N=int(turns*n); return [(cx+r*math.cos(a0+2*math.pi*turns*i/N),cy+r*math.sin(a0+2*math.pi*turns*i/N),z0+(z1-z0)*i/N) for i in range(N+1)]
R=.205; CH=.235
def build(portrait=False):
    S=kit.reset(); M=mats()
    M['green'].node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=0
    
    sweep(M['green'],back=10 if not portrait else 12,width=90,h=44,r=7)
    if not portrait:
        for w,x,al in (('ZAID',-.60,'RIGHT'),('KHAN',.80,'LEFT')):
            o=letters(w,'stix-bold.ttf',3.05,.95,M['ivory'],M['enamel'],(x,0,0),bev=.035,align=al); o.scale.x*=.86; o.scale.y*=1.12
        H=helix(7.3,4.2,1.45,7.9,4.3,3,math.pi/2)
        P=[(18,7.4,9.6),(11.5,6.1,8.5)]+H+[(5.0,5.1,3.98),(3.1,3.9,3.62),(1.5,2.5,3.24),(.5,1.1,2.8),(.16,-.6,2.15),(.1,-2.1,1.42),(-.15,-3.4,.92),(-1.1,-4.5,.74),(-2.3,-5.1,.66),(-2.7,-5.9,.58),(-1.8,-6.5,.51),(.2,-6.35,.44),(2.6,-6.0,.36),(5.6,-5.9,.26),(9,-6.2,.16),(13,-6.9,.08)]
    else:
        for w,x,y,z in (('ZAID',-.25,1.6,3.05),('KHAN',.1,0,0)):
            o=letters(w,'stix-bold.ttf',2.62,.9,M['ivory'],M['enamel'],(x,y,z),bev=.035); o.scale.x*=.84; o.scale.y*=1.14
        box((-.25,1.6,2.95),(6.0,1.3,.2),M['lacq'],bev=.06)
        for x in (-2.9,2.4): cyl((x,1.6,0),(x,1.6,2.9),.09,M['brassd'])
        H=helix(1.3,4.6,1.15,9.9,6.6,3,math.pi/2)
        P=[(12,8.4,11.9),(5.5,6.6,10.7)]+H+[(-.9,5.1,6.2),(-2.6,3.6,5.7),(-3.5,1.6,5.1),(-3.45,.0,4.3),(-2.4,-.9,3.55),(-.6,-.55,2.95),(1.4,-.35,2.62),(2.95,-.7,2.1),(3.45,-2.3,1.5),(2.7,-4.0,.98),(.8,-4.7,.8),(-1.5,-5.0,.68),(-2.3,-5.8,.58),(-1.2,-6.5,.48),(1.2,-6.4,.36),(4.2,-6.5,.22),(8,-7.0,.1)]
    return S,M,P
def machine(M,P,D=.62,phase=0.):
    P=catmull(P,24); P,s=resample(P,.05); P=smooth(smooth(P,25),25); P,s=resample(P,.05); tr,up=chute('track',P,M['brass'],R=CH,arc=165,th=.05,bank=.5,shell=M['enamel'])
    tt,v=timing(P,s,v0=1.1,g=2.8,drag=.27); balls=[]
    n=int((tt[-1])/D)
    def pos(t):
        i=np.searchsorted(tt,t); i=min(max(i,1),len(P)-1); f=(t-tt[i-1])/(tt[i]-tt[i-1]); return (P[i-1]+up[i-1]*R)*(1-f)+(P[i]+up[i]*R)*f
    for k in range(n): balls.append(sphere(R,M['steel'],pos((k+phase)*D)))
    return P,s,tt,up,balls,pos,n
def posts(M,P,up,pts,r=.06):
    for i in pts:
        p=P[i]-up[i]*.05; cyl((p[0],p[1],0),p,r,M['brassd']); cyl((p[0],p[1],0),(p[0],p[1],.07),.2,M['brassd'])
def dress(M,P,up,portrait):
    if not portrait:
        cyl((7.3,4.2,0),(7.3,4.2,9.6),.11,M['brassd']); cx,cy,zs,sup=7.3,4.2,np.linspace(4.6,7.7,7),[(3.1,3.9),(-1.1,-4.5),(.2,-6.35),(5.6,-5.9)]
    else:
        cyl((1.3,4.6,0),(1.3,4.6,10.9),.1,M['brassd']); cx,cy,zs,sup=1.3,4.6,np.linspace(6.9,9.7,7),[(-3.5,1.6),(3.45,-2.3),(.8,-4.7),(1.2,-6.4)]
    for z in zs:
        i=int(((P[:,2]-z)**2).argmin()); cyl((cx,cy,P[i,2]-.06),P[i]-up[i]*.05,.05,M['brassd'])
    for X in sup: posts(M,P,up,[int(((P[:,:2]-np.array(X))**2).sum(1).argmin())])
def gears(M,portrait):
    if not portrait:
        A=gear(3.3,36,.5,M['enamel'],hole=.74,spokes=6,hm=M['brass']); A.location=(-5.6,5.6,6.1); B=gear(1.65,18,.5,M['brassd'],hole=.62,spokes=5,hm=M['brass']); B.location=(-5.6+4.95*math.cos(-.35),5.6,6.1+4.95*math.sin(-.35)); C=gear(2.2,24,.5,M['enamel'],hole=.68,spokes=5,hm=M['brass']); C.location=(13.2,6.5,1.9)
        return [(A,36,1,0),(B,18,-1,math.pi/18),(C,24,1,0)]
    A=gear(2.9,32,.5,M['enamel'],hole=.74,spokes=6,hm=M['brass']); A.location=(-4.2,7.2,8.6); B=gear(1.45,16,.5,M['brassd'],hole=.62,spokes=5,hm=M['brass']); B.location=(-4.2+4.35*math.cos(.95),7.2,8.6+4.35*math.sin(.95))
    return [(A,32,1,0),(B,16,-1,math.pi/16)]
def turn(gs,f):
    for e,n,d,o in gs: e.rotation_euler.y=d*2*math.pi/n*f+o
def setup(portrait,D=.85):
    S,M,P=build(portrait); P,s,tt,up,balls,pos,n=machine(M,P,D); dress(M,P,up,portrait); gs=gears(M,portrait); turn(gs,0)
    area((-7,-10,9),(0,0,1),4.5,3600,(1,.87,.68)); area((9,-7,5),(2,0,1),4,260,(.7,1,.86)); area((1,8.5,13),(0,0,1.2),12,1500,(1,.88,.66),sy=1.4); area((-12,2,4),(-3,0,1.5),3,700,(.6,1,.78)); area((13,1,6),(7,3.5,5),2.5,900,(1,.85,.6))
    pool((.5,-3,9.5),(.5,10,3.6) if not portrait else (0,12,5),9000,70)
    if not portrait: camera((-.6,-19.5,4.3),(.3,0,2.0),47,1.6,(0,-.4,1.2))
    else: camera((-.2,-21,5.2),(.0,0,3.3),47,1.8,(0,-.2,2))
    return dict(gs=gs,M=M,P=P,tt=tt,up=up,balls=balls,pos=pos,n=n,D=D)
