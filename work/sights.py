"""Best-known sights near each destination (Wikipedia geosearch, ranked by number of language editions).
Runs in GitHub Actions (Wikipedia rate-limits the build container). Updates only `sights` in city-extras.json."""
import json, os, re, time, urllib.parse, urllib.request
UA = {'User-Agent': 'Top3HotelsBot/1.1 (https://www.top3hotels.com)'}
API = 'https://en.wikipedia.org/w/api.php?'
GOOD = re.compile(r'\b(church|cathedral|basilica|duomo|museum|palace|palazzo|square|plaza|piazza|pla[çc]a|platz|park|garden|gardens|monument|memorial|fountain|castle|fortress|fort|citadel|temple|shrine|mosque|synagogue|bridge|tower|landmark|gallery|market|amphitheatre|amphitheater|colosseum|theatre|theater|opera|beach|abbey|monastery|gate|arch|obelisk|ruins|archaeological|forum|tourist attraction|zoo|aquarium|viewpoint|promenade|harbou?r|lighthouse|pyramid|mausoleum|statue|old town|historic cent(er|re)|boulevard|waterfront|pier|cliff|waterfall|canal|wall|stupa|pagoda|palace complex|chapel|minster|kasbah|souk|medina)\b', re.I)
BAD = re.compile(r'\b(station|metro|railway|airport|school|university|college|institute|agency|ministry|office|headquarters|company|bank|hotel|hospital|embassy|consulate|district|neighbou?rhood|borough|ward|parish|municipality|suburb|street|road|avenue|former|demolished|olympics|championships?|constituency|electoral|census|diocese|prison|cemetery|restaurant|caf[eé]|shop|store|mall|office building|skyscraper under construction)\b', re.I)
def get(params, tries=6):
    for i in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(API + urllib.parse.urlencode(params), headers=UA), timeout=40))
        except urllib.error.HTTPError as e:
            time.sleep(5 * (i + 1) if e.code in (429, 503) else 2)
        except Exception:
            time.sleep(3)
    return None
def sights(lat, lng):
    d = get({'action': 'query', 'format': 'json', 'generator': 'geosearch', 'ggscoord': f'{lat}|{lng}', 'ggsradius': '10000', 'ggslimit': '500',
             'prop': 'coordinates|description', 'colimit': 'max'})
    pages = list(((d or {}).get('query') or {}).get('pages', {}).values())
    cand = [p for p in pages if p.get('coordinates') and GOOD.search(p['title'] + ' ' + p.get('description', '')) and not BAD.search(p['title'] + ' ' + p.get('description', ''))]
    if not cand: return []
    ll = {}
    for i in range(0, min(len(cand), 150), 50):
        titles = '|'.join(p['title'] for p in cand[i:i + 50]); cont = {}
        for _ in range(40):
            r = get({'action': 'query', 'format': 'json', 'titles': titles, 'prop': 'langlinks', 'lllimit': 'max', **cont})
            if not r: break
            for p in (r.get('query') or {}).get('pages', {}).values():
                ll[p.get('title')] = ll.get(p.get('title'), 0) + len(p.get('langlinks', []))
            if 'continue' in r: cont = r['continue']
            else: break
            time.sleep(0.1)
    cand.sort(key=lambda p: -ll.get(p['title'], 0))
    return [{'name': p['title'], 'lat': p['coordinates'][0]['lat'], 'lng': p['coordinates'][0]['lon']} for p in cand[:3] if ll.get(p['title'], 0) >= 3]
idx = json.load(open('src/generated/seo-data.json'))['cities']
path = 'src/generated/city-extras.json'
out = json.load(open(path)) if os.path.exists(path) else {}
t0 = time.time(); done = 0
for n, c in enumerate(idx):
    v = out.setdefault(c['id'], {})
    if v.get('sv') == 2: continue
    v['sights'] = sights(c['lat'], c['lng']); v['sv'] = 2; done += 1
    if n % 50 == 0:
        json.dump(out, open(path, 'w'), ensure_ascii=False, separators=(',', ':')); print(n, round(time.time() - t0), flush=True)
    if time.time() - t0 > 5.3 * 3600: break
json.dump(out, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
print('done', done, sum(1 for v in out.values() if v.get('sights')))
