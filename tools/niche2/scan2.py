import json,sys,time,urllib.request,concurrent.futures as cf,threading
sys.path.insert(0,'/tmp/ni');from scan import C as CAT,ll
from places import P,C
by={c['slug']:c for c in CAT};lock=threading.Lock();last=[0]
def get(u,n=3):
    for k in range(n):
        with lock:
            w=last[0]+.065-time.time()
            if w>0: time.sleep(w)
            last[0]=time.time()
        try: return json.loads(urllib.request.urlopen(urllib.request.Request('https://www.top3hotels.com'+u,headers={'User-Agent':'Mozilla/5.0 claude-ops check'}),timeout=45).read())
        except Exception: time.sleep(1.5+2*k)
if __name__=='__main__':
    print('sin catálogo',[c for c in C if c not in by]);J=[]
    for s,v in P.items():
        for p in v[4]: J.append((s,p))
    for c in C:
        if c in by: J.append(('c:'+c,ll(by[c])))
    B={}
    with cf.ThreadPoolExecutor(8) as ex:
        for (s,p),r in zip(J,ex.map(lambda j:get(f'/api/hphoto?near=1&la={float(j[1][0]):.4f}&lo={float(j[1][1]):.4f}'),J)):
            L=B.setdefault(s,{})
            for h in (r or {}).get('h',[]): L[h[0]]=h
    B={s:sorted(L.values(),key=lambda h:-h[4]) for s,L in B.items()};json.dump(B,open('base2.json','w'))
    print({s:len(L) for s,L in B.items()})
