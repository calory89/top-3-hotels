"""T31.4: nombres locales (Wikidata, SPARQL público y gratuito) de las ciudades que build.py no había enlazado.
Misma regla de seguridad: solo se guarda si la etiqueta inglesa de Wikidata coincide con nuestro nombre y el país coincide.
Caché en data/city-names/t31-sparql.json. Fusiona en src/generated/city-names.json solo nombres distintos del inglés."""
import json,urllib.request,urllib.parse,time,sys,os,re
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UA={'user-agent':'Top3HotelsNames/1.0 (https://www.top3hotels.com/contact)','accept':'application/sparql-results+json'}
LANGS=['es','de','fr','it','pt','da']
ADMIN=re.compile(r"(?i)pr[aäé]fe(c|k|t)tur|prefe(c|i)t|provin|county|kommune|landkreis|district|distrito|gouvernement|governorate|regione|region\b|municip")
cs=json.load(open(f'{ROOT}/src/generated/seo-data.json'))['cities']
R=f'{ROOT}/data/city-names'
have=set(json.load(open(f'{R}/wd.json')))|set(json.load(open(f'{R}/search.json')))|(set(json.load(open(f'{R}/sp.json'))) if os.path.exists(f'{R}/sp.json') else set())
miss=[c for c in cs if c['id'] not in have]
cache_p=f'{R}/t31-sparql.json'; cache=json.load(open(cache_p)) if os.path.exists(cache_p) else {}
print('sin enlace',len(miss))
for c in miss:
    if c['id'] in cache or os.environ.get('MERGE_ONLY'): continue
    name=c['city'].replace('"','').replace('’',"'")
    q='''SELECT ?item ?pop ?lang ?l WHERE { ?item rdfs:label "%s"@en; wdt:P17 ?country. ?country wdt:P297 "%s".
      ?item wdt:P31/wdt:P279* wd:Q486972. OPTIONAL { ?item wdt:P1082 ?pop }
      ?item rdfs:label ?l. BIND(lang(?l) AS ?lang) FILTER(?lang IN ("en","es","de","fr","it","pt","da")) }'''%(name,c['cc'])
    url='https://query.wikidata.org/sparql?'+urllib.parse.urlencode({'query':q,'format':'json'})
    j=None
    for a in range(4):
        try: j=json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=90)); break
        except Exception as e: print('retry',c['id'],e,file=sys.stderr); time.sleep(65)
    if j is None: continue
    items={}
    for r in j['results']['bindings']:
        qid=r['item']['value'].rsplit('/',1)[1]; it=items.setdefault(qid,{'pop':0,'labels':{}})
        it['pop']=max(it['pop'],float(r.get('pop',{}).get('value',0) or 0)); it['labels'][r['lang']['value']]=r['l']['value']
    best=max(items.items(),key=lambda kv:kv[1]['pop']) if items else None
    cache[c['id']]={'qid':best[0],'labels':best[1]['labels']} if best else None
    json.dump(cache,open(cache_p,'w'),ensure_ascii=False,indent=0); time.sleep(62)
cn_p=f'{ROOT}/src/generated/city-names.json'; cn=json.load(open(cn_p)); added=0; linked=0
for c in miss:
    v=cache.get(c['id'])
    if not v: continue
    linked+=1; lab=v['labels']
    if lab.get('en')!=c['city'].replace('’',"'"): continue
    names={L:lab[L] for L in LANGS if lab.get(L) and lab[L]!=c['city'] and len(lab[L])<=40 and '(' not in lab[L] and lab[L][:1].isupper() and not ADMIN.search(lab[L])}
    if names: cn[c['id']]={**cn.get(c['id'],{}),**names}; added+=1
json.dump(cn,open(cn_p,'w'),ensure_ascii=False,sort_keys=True,indent=0)
print('enlazadas ahora',linked,'con nombre local distinto',added,'total city-names',len(cn))
