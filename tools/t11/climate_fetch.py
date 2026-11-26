"""T11: monthly climate normals 1991-2020 for every origin city from NASA POWER (same source as the Worker's KV cl/* v:2).
avg high = T2M + T2M_RANGE/2, avg low = T2M - T2M_RANGE/2, rain mm = PRECTOTCORR (mm/day) * days in month.
Output: src/generated/climate.json  {slug: {"hi":[12], "lo":[12], "mm":[12]}, "_src":..., "_fetched":...}"""
import json, sys, time, urllib.request, concurrent.futures as cf, datetime
D=[31,28.25,31,30,31,30,31,31,30,31,30,31]
M=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"]
cities=json.load(open('src/generated/seo-data.json'))['cities']
out_p='src/generated/climate.json'
try: out=json.load(open(out_p))
except Exception: out={}
def get(c):
    u=f"https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,T2M_RANGE,PRECTOTCORR&community=RE&longitude={c['lng']}&latitude={c['lat']}&format=JSON&start=1991&end=2020"
    for a in range(4):
        try:
            p=json.load(urllib.request.urlopen(u,timeout=60))['properties']['parameter']
            t,r,pr=p['T2M'],p['T2M_RANGE'],p['PRECTOTCORR']
            if any(t[m]<-900 or r[m]<-900 or pr[m]<-900 for m in M): return c['slug'],None
            return c['slug'],{"hi":[round(t[m]+r[m]/2,1) for m in M],"lo":[round(t[m]-r[m]/2,1) for m in M],"mm":[round(pr[m]*D[i]) for i,m in enumerate(M)]}
        except Exception as e:
            time.sleep(3*(a+1))
    return c['slug'],None
todo=[c for c in cities if c['slug'] not in out]
with cf.ThreadPoolExecutor(6) as ex:
    for i,(s,v) in enumerate(ex.map(get,todo)):
        if v: out[s]=v
        if i%100==0: print(i,len(out),flush=True)
out['_src']="NASA POWER climatology API v2, MERRA-2, January 1991 - December 2020, grid about 50 km"
out['_fetched']=datetime.date.today().isoformat()
json.dump(out,open(out_p,'w'),separators=(',',':'))
print('done',len(out)-2)
