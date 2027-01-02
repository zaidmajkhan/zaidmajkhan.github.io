import sys,time; sys.path.insert(0,'.')
import kit; from kit import *
q=sys.argv[1]; t0=time.time()
if q in('hd','hm'):
    import hero; N=28; port=q=='hm'; C=hero.setup(port); w,h=(1920,1080) if not port else (900,1600)
    ls=[o for o in kit.S.collection.objects if o.type=='LIGHT']; e0=[o.data.energy for o in ls]
    for k,b in enumerate(C['balls']): b.location=C['pos'](k*C['D'])
    for o,m in zip(ls,(.0,.06,.16,.10,.30,.05)): o.data.energy*=m
    render(f'out/{q}_dark.jpg',w,h,24,95,'JPEG')
    for o,e in zip(ls,e0): o.data.energy=e
    for f in range(N):
        hero.turn(C['gs'],f/N)
        for k,b in enumerate(C['balls']): b.location=C['pos']((k+f/N)*C['D'])
        render(f'out/{q}/{f:03d}.jpg',w,h,13,95,'JPEG'); print(q,f,round(time.time()-t0),flush=True)
if q=='lad':
    import ladder; put=ladder.setup(); N=120
    for f in range(N): put(-1+7.35*f/(N-1)); render(f'out/lad/{f:03d}.jpg',1440,810,11,95,'JPEG'); print(q,f,round(time.time()-t0),flush=True)
if q=='gap':
    import gap; put=gap.setup(); N=64
    for f in range(N): put(f/(N-1)); render(f'out/gap/{f:03d}.jpg',1440,810,11,95,'JPEG'); print(q,f,round(time.time()-t0),flush=True)
