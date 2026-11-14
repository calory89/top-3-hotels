import json,urllib.request,urllib.parse,time,sys,unicodedata
UA={'user-agent':'Top3HotelsNames/1.0 (https://www.top3hotels.com/contact)','accept':'application/sparql-results+json'}
cs=json.load(open('/home/claude/top-3-hotels/src/generated/seo-data.json'))['cities']
wd=json.load(open('wd.json'))
miss=[c for c in cs if c['id'] not in wd]
print('missing',len(miss))
res={}
for i in range(0,len(miss),40):
    b=miss[i:i+40]
    vals=' '.join('("%s"@en "%s")'%(c['city'].replace('"','').replace('’',"'"),c['cc']) for c in b)
    q='''SELECT ?name ?cc ?item ?pop (SAMPLE(?l) AS ?x) WHERE { VALUES (?name ?cc) { %s }
      ?item rdfs:label ?name; wdt:P17 ?country. ?country wdt:P297 ?cc. ?item wdt:P31/wdt:P279* wd:Q486972.
      OPTIONAL { ?item wdt:P1082 ?pop } } GROUP BY ?name ?cc ?item ?pop'''%vals
    url='https://query.wikidata.org/sparql?'+urllib.parse.urlencode({'query':q,'format':'json'})
    for a in range(5):
        try: j=json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=120)); break
        except Exception as e: print('retry',i,e,file=sys.stderr); time.sleep(8*(a+1))
    else: continue
    best={}
    for r in j['results']['bindings']:
        k=(r['name']['value'],r['cc']['value']); pop=float(r.get('pop',{}).get('value',0) or 0)
        qid=r['item']['value'].rsplit('/',1)[1]
        if k not in best or pop>best[k][1]: best[k]=(qid,pop)
    for c in b:
        k=(c['city'].replace('"','').replace('’',"'"),c['cc'])
        if k in best: res[c['id']]=best[k][0]
    time.sleep(2)
json.dump(res,open('sp.json','w')); print('found',len(res))
