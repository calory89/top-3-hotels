"""T13.25/T13.26 (26-nov-2026): Wikidata QIDs for cities and countries, verified.
City: en.wikipedia article already linked in city-extras (hero.page) -> pageprops.wikibase_item;
kept only if the Wikidata item has coordinates within 40 km of the city and is not a person/building.
Country: ISO 3166-1 alpha-2 (P297) -> QID.  Output src/generated/wd13.json."""
import json,urllib.request,urllib.parse,math,time,sys
UA={'User-Agent':'Top3HotelsBot/1.0 (https://top3hotels.com/about)'}
def get(u):
    for i in range(4):
        try:
            if u.startswith('https://query.wikidata.org/sparql?format=json&query='):
                body=('query='+u.split('&query=',1)[1]).encode()
                return json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql?format=json',data=body,headers={**UA,'Content-Type':'application/x-www-form-urlencoded'}),timeout=90))
            return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except Exception as e: err=e; time.sleep(3*(i+1))
    raise err
cities=json.load(open('src/generated/seo-data.json'))['cities']; ex=json.load(open('src/generated/city-extras.json'))
title={}
for c in cities:
    p=((ex.get(c['id']) or {}).get('hero') or {}).get('page') or ''
    if p.startswith('https://en.wikipedia.org/wiki/'): title[c['slug']]=urllib.parse.unquote(p.split('/wiki/',1)[1]).replace('_',' ')
q={}
ts=sorted(set(title.values()))
for i in range(0,len(ts),150):
    vals=' '.join('<https://en.wikipedia.org/wiki/'+urllib.parse.quote(t.replace(' ','_'),safe="(),'!*-._~:")+'>' for t in ts[i:i+150])
    r=get('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(f'SELECT ?a ?i WHERE {{ VALUES ?a {{ {vals} }} ?a schema:about ?i }}'))
    for b in r['results']['bindings']:
        q[urllib.parse.unquote(b['a']['value'].split('/wiki/',1)[1]).replace('_',' ')]=b['i']['value'].rsplit('/',1)[1]
    time.sleep(1)
qids=sorted({v for v in q.values() if v})
coord={}
for i in range(0,len(qids),200):
    vals=' '.join('wd:'+x for x in qids[i:i+200])
    s=f'SELECT ?i ?c WHERE {{ VALUES ?i {{ {vals} }} ?i wdt:P625 ?c . FILTER NOT EXISTS {{ ?i wdt:P31 wd:Q5 }} }}'
    r=get('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(s))
    for b in r['results']['bindings']:
        lng,lat=map(float,b['c']['value'][6:-1].split()); coord.setdefault(b['i']['value'].rsplit('/',1)[1],(lat,lng))
    time.sleep(1)
def km(a,b,c,d):
    p=math.pi/180; return 12742*math.asin(math.sqrt(math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2))
city={};rej=[]
for c in cities:
    t=title.get(c['slug']); x=q.get(t) if t else None
    if not x: continue
    if x in coord and km(c['lat'],c['lng'],*coord[x])<=40: city[c['slug']]=x
    else: rej.append((c['slug'],x))
ccs=sorted({c['cc'] for c in cities if c.get('cc')})
vals=' '.join(f'"{x}"' for x in ccs)
r=get('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(f'SELECT ?i ?cc WHERE {{ VALUES ?cc {{ {vals} }} ?i wdt:P297 ?cc . ?i wdt:P31 ?t . VALUES ?t {{ wd:Q6256 wd:Q3624078 wd:Q15634554 wd:Q112099 wd:Q161243 wd:Q46395 wd:Q1763527 wd:Q26934845 }} }}'))
country={}
for b in r['results']['bindings']: country.setdefault(b['cc']['value'],b['i']['value'].rsplit('/',1)[1])
json.dump({'city':city,'country':country,'_src':'Wikidata (CC0) via en.wikipedia sitelinks; city kept if item coordinates within 40 km','_built':time.strftime('%Y-%m-%d')},open('src/generated/wd13.json','w'),separators=(',',':'),sort_keys=True)
print('cities',len(cities),'with article',len(title),'qid ok',len(city),'rejected',len(rej),rej[:8]); print('countries',len(ccs),'qid',len(country),sorted(set(ccs)-set(country)))
