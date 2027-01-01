import json
from pickc import *;from scan import get,lock;import scan,os,concurrent.futures as cf
CAP={'sauna':60,'tub':45,'roof':45,'indoor':40,'yoga':45,'adults':40,'thermal':30}
ids=[]
for f,c in CAP.items():
    F=json.load(open(f'f_{f}.json'))
    for s in json.load(open(f'c_{f}.json'))[:c]:
        for v in tiers(F,s)[0].values(): ids+=[h[0] for h in v[:4]]
ids=list(dict.fromkeys(ids));out='rv.json';D=json.load(open(out)) if os.path.exists(out) else {}
import urllib.request,time
def g(i):
    for k in range(3):
        with lock:
            w=scan.last[0]+.13-time.time()
            if w>0: time.sleep(w)
            scan.last[0]=time.time()
        try:
            r=json.loads(urllib.request.urlopen(urllib.request.Request('https://www.top3hotels.com/api/hphoto?rv='+i,headers=scan.UA),timeout=30).read())
            if 'n' in r: return r
        except Exception: pass
        time.sleep(1.5+2*k)
t0=time.time();J=[i for i in ids if i not in D];print(len(ids),'faltan',len(J))
with cf.ThreadPoolExecutor(14) as ex:
    fs={}
    for a in range(0,len(J),140):
        if time.time()-t0>520: break
        for i,r in zip(J[a:a+140],ex.map(g,J[a:a+140])):
            if r: D[i]=r
json.dump(D,open(out,'w'));print('hechas',len(D))
