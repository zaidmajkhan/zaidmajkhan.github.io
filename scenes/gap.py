import sys; sys.path.insert(0,'.')
import kit; from kit import *
from hero import R,CH,posts
def setup():
    S=kit.reset(); M=mats(); g=M['green'].node_tree.nodes['Principled BSDF']; g.inputs['Coat Weight'].default_value=0; pass
    sweep(M['green'],back=9,width=90,h=24,r=7)
    L=resample(catmull([(-16,2.2,5.6),(-10,1.0,4.7),(-5.5,.2,4.05),(-1.25,0,3.6)],30),.05)[0]; Rr=resample(catmull([(1.25,0,3.34),(5.5,-.2,2.9),(10,-1,2.35),(16,-2.4,1.6)],30),.05)[0]
    G=resample(catmull([(-1.25,0,3.6),(-.4,0,3.5),(.4,0,3.42),(1.25,0,3.34)],20),.05)[0]
    objs=[]
    for n,p in (('L',L),('R',Rr)): o,up=chute(n,p,M['brass'],R=CH,arc=165,th=.05,bank=0,shell=M['enamel']); posts(M,p,up,[len(p)//3,len(p)-14 if n=='L' else 14],.065)
    g2=G[2:-2]; seg,_=chute('G',g2,M['brass'],R=CH,arc=165,th=.05,bank=0)
    hang=[cyl((x,0,3.47+CH),(x,0,14),.018,M['brassd']) for x in (-.8,.8)]
    P=np.vstack([L,G[1:-1],Rr]); P,s=resample(P,.05); T,side,up=frames(P); tt,v=timing(P,s,v0=1.35,g=3.2,drag=.22)
    xl=int(np.searchsorted(P[:,0],-1.2)); tl=tt[xl]; balls=[sphere(R,M['steel']) for _ in range(46)]
    area((-7,-10,10),(0,0,2),4.5,3600,(1,.87,.68)); area((9,-7,5),(2,0,1),4,300,(.7,1,.86)); area((0,8,13),(0,0,3),12,1700,(1,.88,.66),sy=1.4); area((-12,2,4),(-3,0,1.5),3,500,(.6,1,.78)); pool((0,-3,9.5),(0,9,2.8),9000,70)
    G1=gear(2.7,30,.5,M['enamel'],hole=.74,spokes=6,hm=M['brass']); G1.location=(7.6,5.2,6.7); G2=gear(1.44,16,.5,M['brassd'],hole=.62,spokes=5,hm=M['brass']); G2.location=(7.6-4.14*math.cos(.72),5.2,6.7-4.14*math.sin(.72)); G3=gear(2.25,25,.5,M['enamel'],hole=.72,spokes=6,hm=M['brass']); G3.location=(-7.4,4.6,1.7)
    cam=camera((0,-14,4.6),(0,0,3.0),39,1.6,(0,0,3.3))
    D=.72; T0=4*D; TS=T0+4.5*D   # segment seats between two arrivals
    def put(p):
        t=T0+p*12.5*D
        e=np.clip((t-(TS-2.6*D))/(2.6*D),0,1); e=1-(1-e)**3; dz=(1-e)*7
        seg.location.z=dz
        for h,x in zip(hang,(-.8,.8)): h.location=(x,0,(3.47+CH+14)/2+dz)
        up_=np.clip((t-TS-.5*D)/(2.2*D),0,1)**2*12
        for h in hang: h.location.z+=up_
        for k,b in enumerate(balls):
            ta=(k-20)*D; tau=t-ta   # arrival at gap edge at tau=0
            ti=tau+tl
            if ti<0 or ti>tt[-1]: b.location=(0,0,-50); continue
            fixed= ta>TS
            if tau>0 and not fixed:
                q=P[xl]+up[xl]*R; vx=T[xl,0]*v[xl]*.75; rr=np.random.default_rng(k*7+1); vy=rr.uniform(-1.3,.7); vx*=rr.uniform(.35,1.25); z=q[2]; vz=T[xl,2]*v[xl]; tt_=tau; gz=7.5; x0=0; 
                for _ in range(7):
                    th=(vz+math.sqrt(vz*vz+2*gz*max(z-R,0)))/gz
                    if tt_<=th: z=z+vz*tt_-.5*gz*tt_*tt_; break
                    tt_-=th; vz=(gz*th-vz)*.5; z=R
                else: z=R
                ease=(1-math.exp(-.55*tau))/.55; b.location=(q[0]+vx*ease*1.15,q[1]+vy*ease,max(z,R))
            else:
                i=min(max(int(np.searchsorted(tt,ti)),1),len(P)-1); f=(ti-tt[i-1])/(tt[i]-tt[i-1]); q=P[i-1]*(1-f)+P[i]*f+up[i]*R; b.location=q
        a=max(0,t-TS)*.55; G1.rotation_euler.y=a; G2.rotation_euler.y=-a*30/16+.12; G3.rotation_euler.y=-a*.9
        x=-1.1+p*2.2; aim(cam,(x,-14.5+p*1.2,4.5),(x*.35,0,3.42))
    return put
if __name__=='__main__':
    put=setup()
    for i,p in enumerate((.12,.5,.95)): put(p); render(f'g{i}.png',560,315,12)
