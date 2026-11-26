"""T13.24 (26-nov-2026): Wikidata QIDs for the sights in city-extras (used by /near/* pages).
Match: an item whose English label is exactly the sight name and whose coordinates are within 1.5 km of the sight;
if several, the one with most sitelinks. Adds "sight": {"lat,lng" (4 decimals): QID} to src/generated/wd13.json."""
import json,urllib.request,urllib.parse,math,time
UA={'User-Agent':'Top3HotelsBot/1.0 (https://top3hotels.com/about)','Content-Type':'application/x-www-form-urlencoded'}
def sparql(q):
    for i in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql?format=json',data=('query='+urllib.parse.quote(q)).encode(),headers=UA),timeout=120))
        except Exception as e: err=e; time.sleep(5*(i+1))
    raise err
def km(a,b,c,d):
    p=math.pi/180; return 12742*math.asin(math.sqrt(math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2))
ex=json.load(open('src/generated/city-extras.json'))
S=[s for v in ex.values() for s in (v.get('sights') or []) if s.get('name') and s.get('lat') is not None]
names=sorted({s['name'] for s in S}); cand={}
for i in range(0,len(names),80):
    vals=' '.join(json.dumps(n,ensure_ascii=False)+'@en' for n in names[i:i+80])
    r=sparql(f'SELECT ?l ?i ?c ?n WHERE {{ VALUES ?l {{ {vals} }} ?i rdfs:label ?l; wdt:P625 ?c; wikibase:sitelinks ?n }}')
    for b in r['results']['bindings']:
        try: lng,lat=map(float,b['c']['value'].split('(')[1].rstrip(')').split())
        except Exception: continue
        cand.setdefault(b['l']['value'],[]).append((b['i']['value'].rsplit('/',1)[1],lat,lng,int(b['n']['value'])))
    time.sleep(1)
out={}
for s in S:
    best=[c for c in cand.get(s['name'],[]) if km(s['lat'],s['lng'],c[1],c[2])<=1.5]
    if best: out[f"{s['lat']:.4f},{s['lng']:.4f}"]=max(best,key=lambda c:c[3])[0]
d=json.load(open('src/generated/wd13.json')); d['sight']=out; d['_src']+='; sights: exact English label and coordinates within 1.5 km'
json.dump(d,open('src/generated/wd13.json','w'),separators=(',',':'),sort_keys=True)
print('sights',len(S),'names',len(names),'matched',len(out))
