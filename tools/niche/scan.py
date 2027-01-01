import json,re,sys,time,urllib.request,concurrent.futures as cf,os,threading
UA={'User-Agent':'Mozilla/5.0 claude-ops check'}
S=open('/home/claude/claude-ops/data/g100/sitemap-core.xml').read()
core=set(re.findall(r'top3hotels\.com/([a-z0-9-]+)<',S))
C=[c for c in json.load(open('/home/claude/top-3-hotels/src/generated/seo-data.json'))['cities']]
def ll(c): return (c.get('lat') or c.get('la') or (c.get('coordinates') or {}).get('latitude')),(c.get('lng') or c.get('lon') or c.get('lo') or (c.get('coordinates') or {}).get('longitude'))
lock=threading.Lock();last=[0]
def get(u):
    for k in range(5):
        with lock:
            w=last[0]+.15-time.time()
            if w>0: time.sleep(w)
            last[0]=time.time()
        try:
            r=json.loads(urllib.request.urlopen(urllib.request.Request('https://www.top3hotels.com/api/hphoto?'+u,headers=UA),timeout=40).read())
            if 'h' in r or 'id' in r or 'c' in r: return r
        except Exception as e: pass
        time.sleep(2+3*k)
    return None
def run(out,jobs):
    D=json.load(open(out)) if os.path.exists(out) else {}
    J=[(k,u) for k,u in jobs if k not in D]
    with cf.ThreadPoolExecutor(8) as ex:
        for (k,u),r in zip(J,ex.map(lambda j:get(j[1]),J)):
            if r is not None: D[k]=r.get('h',r)
    json.dump(D,open(out,'w'));print(out,len(D),'de',len(jobs));return D
if __name__=='__main__':
    print(C[0].keys()); cc=[c for c in C if c['slug'] in core and ll(c)[0] is not None];print('ciudades',len(cc))
    D=run('base.json',[(c['slug'],f"near=1&la={ll(c)[0]:.3f}&lo={ll(c)[1]:.3f}") for c in cc])
