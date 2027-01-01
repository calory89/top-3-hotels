import json
from pickc import *
from scan import run
CAP={'sauna':75,'indoor':55,'roof':60,'tub':60,'adults':64,'yoga':61,'thermal':43}
J={}
for f,c in CAP.items():
    F=json.load(open(f'f_{f}.json'));R=sorted([(dem[s],s) for s in main if all(tiers(F,s)[0].values())],reverse=True)[:c]
    json.dump([s for _,s in R],open(f'c_{f}.json','w'))
    for _,s in R:
        for v in tiers(F,s)[0].values():
            for h in v[:5]: J[h[0]]='id='+h[0]
print('fichas',len(J));run('det.json',list(J.items()))
