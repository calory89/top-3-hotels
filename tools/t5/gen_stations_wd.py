"""T4.36 / T5.9 / T5.24: railway stations near each city (Wikidata, CC0), because Overpass is blocked from the cloud session.
Keeps up to 14 stations within 7 km of the city centre (direct P31 railway station or central station, not closed).
Usage: python3 tools/t5/gen_stations_wd.py citylist.json  -> src/generated/stations.json {cityId: [[name, lat, lng], ...]}"""
import json, math, sys, time, urllib.request, urllib.parse, concurrent.futures as cf
ids = set(json.load(open(sys.argv[1])))
idx = [c for c in json.load(open('src/generated/seo-data.json'))['cities'] if c['id'] in ids]
idx.sort(key=lambda c: -(c.get('pop') or 0))
OUT = 'src/generated/stations.json'
try: out = json.load(open(OUT))
except Exception: out = {}
def km(a, b, c, d):
    r = math.radians
    x = math.sin(r(c - a) / 2) ** 2 + math.cos(r(a)) * math.cos(r(c)) * math.sin(r(d - b) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(x))
Q = '''SELECT ?s ?sLabel ?loc WHERE { SERVICE wikibase:around { ?s wdt:P625 ?loc . bd:serviceParam wikibase:center "Point(%f %f)"^^geo:wktLiteral . bd:serviceParam wikibase:radius "7" . }
VALUES ?t { wd:Q55488 wd:Q18543139 } ?s wdt:P31 ?t . FILTER NOT EXISTS { ?s wdt:P576 [] } FILTER NOT EXISTS { ?s wdt:P3999 [] }
SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul,es,fr,de,it,pt,da,nl,pl,cs,ja,zh,ko,ru,tr,ar,th". } }'''
def one(c):
    q = Q % (c['lng'], c['lat'])
    u = 'https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': q, 'format': 'json'})
    for a in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'top3hotels-data/1.0 (open data build)'}), timeout=40)
            b = json.load(r)['results']['bindings']
            seen, st = set(), []
            for x in b:
                nm = x['sLabel']['value']
                if nm.startswith('Q') and nm[1:].isdigit(): continue
                lo, la = map(float, x['loc']['value'][6:-1].split())
                if nm in seen: continue
                seen.add(nm); st.append([nm, round(la, 5), round(lo, 5), km(c['lat'], c['lng'], la, lo)])
            st.sort(key=lambda s: s[3])
            return c['id'], [s[:3] for s in st[:14]]
        except Exception as e:
            time.sleep(3 + a * 5)
    return c['id'], None
todo = [c for c in idx if c['id'] not in out]
with cf.ThreadPoolExecutor(2) as ex:
    for n, (cid, st) in enumerate(ex.map(one, todo)):
        if st is not None: out[cid] = st
        if n % 50 == 0:
            json.dump(out, open(OUT, 'w'), separators=(',', ':'), ensure_ascii=False); print(n, len(out), flush=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'), ensure_ascii=False)
print('done', len(out), 'cities,', sum(1 for v in out.values() if v), 'with stations')
