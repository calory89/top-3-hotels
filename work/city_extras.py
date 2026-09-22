"""Fetch a hero photo (Wikipedia/Wikimedia Commons) and the 3 best-known sights for every destination.
Runs in GitHub Actions; writes src/generated/city-extras.json."""
import json, time, re, urllib.request, urllib.parse, os
UA = {'User-Agent': 'Top3HotelsBot/1.0 (https://www.top3hotels.com; carlos@ecobeachcity.com)'}
BADIMG = re.compile(r'(flag|coat_of_arms|wappen|escudo|stemma|map|locator|location|\.svg|logo|seal|blason|herb|montage|collage)', re.I)
BAD = re.compile(r'\b(station|district|neighbou?rhood|quarter|borough|municipality|comune|river|street|road|avenue|metro|railway|suburb|ward|parish|frazione|village|town|city|province|region|school|university|college|hospital|company|airport|stadium|arena|bank|embassy|hotel|diocese|constituency|electoral|former|demolished|county|state|island|lake|mountain|census|capital)\b', re.I)
def get(url, tries=6):
    for i in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))
        except urllib.error.HTTPError as e:
            if e.code in (429, 503): time.sleep(5 * (i + 1)); continue
            if e.code == 404: return None
            time.sleep(2)
        except Exception:
            time.sleep(3)
    return None
def hero(title, country):
    d = get('https://en.wikipedia.org/api/rest_v1/page/summary/' + urllib.parse.quote(title.replace(' ', '_')))
    if not d or d.get('type') == 'disambiguation': return None
    img = (d.get('originalimage') or {}).get('source') or ''
    if not img or BADIMG.search(img): return None
    text = ((d.get('description') or '') + ' ' + (d.get('extract') or '')).lower()
    if country.split()[0].lower() not in text: return None
    th = (d.get('thumbnail') or {}).get('source') or ''
    return {'img': img, 'thumb': th, 'page': (d.get('content_urls') or {}).get('desktop', {}).get('page'), 'desc': d.get('description')}
def sights(lat, lng):
    p = {'action': 'query', 'format': 'json', 'generator': 'geosearch', 'ggscoord': f'{lat}|{lng}', 'ggsradius': '6000', 'ggslimit': '50',
         'prop': 'coordinates|description|langlinks', 'lllimit': '500', 'colimit': '50'}
    out, cont = {}, {}
    for _ in range(10):
        d = get('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode({**p, **cont}))
        if not d: break
        for pid, pg in (d.get('query') or {}).get('pages', {}).items():
            o = out.setdefault(pid, {'name': pg['title'], 'desc': pg.get('description', ''), 'll': 0, 'co': None})
            o['ll'] += len(pg.get('langlinks', []))
            if pg.get('coordinates'): o['co'] = pg['coordinates'][0]
        if 'continue' in d: cont = d['continue']
        else: break
        time.sleep(0.2)
    res = [o for o in out.values() if o['co'] and not BAD.search(o['desc'] + ' ' + o['name']) and o['ll'] >= 5]
    res.sort(key=lambda o: -o['ll'])
    return [{'name': o['name'], 'lat': o['co']['lat'], 'lng': o['co']['lon'], 'sl': o['ll']} for o in res[:3]]
idx = json.load(open('src/generated/seo-data.json'))['cities']
path = 'src/generated/city-extras.json'
out = json.load(open(path)) if os.path.exists(path) else {}
t0 = time.time()
for n, c in enumerate(idx):
    k = c['id']
    if k in out and 'sights' in out[k]: continue
    r = {}
    for t in (f"{c['city']}, {c['country']}", c['city']):
        h = hero(t, c['country'])
        if h: r['hero'] = h; break
        time.sleep(0.2)
    r['sights'] = sights(c['lat'], c['lng'])
    out[k] = r
    if n % 50 == 0:
        json.dump(out, open(path, 'w'), ensure_ascii=False, separators=(',', ':')); print(n, round(time.time() - t0), flush=True)
    if time.time() - t0 > 5.2 * 3600: break
json.dump(out, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
print('done', len(out), sum(1 for v in out.values() if v.get('hero')), sum(1 for v in out.values() if v.get('sights')))
