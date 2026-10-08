"""Enrichment for Top3Hotels (run after build-seo.py).

  python3 work/build-extras.py <apify_dataset_id> [...]
- merges Booking.com gallery photos into catalogue-packed.json (hotels without photos)
- writes hotel-extras.json (guest pros/cons, facility tags, location score) keyed by Booking hotel path
- adds ISO country codes to seo-data.json
- precomputes lists.json for themed best-of pages
city-extras.json (hero photos + sights) is produced by work/city_extras.py in GitHub Actions.
"""
import json, re, sys, urllib.request
from pathlib import Path
import pycountry
GEN = Path(__file__).resolve().parent.parent / 'src' / 'generated'
TAGS = {'pool': r'swimming pool|outdoor pool|indoor pool|infinity pool|rooftop pool', 'beach': r'beachfront|private beach area|private beach',
        'pets': r'pets allowed', 'family': r'family rooms', 'spa': r'\bspa\b|spa and wellness|sauna|hot tub', 'parking': r'free parking|free private parking|free public parking',
        'gym': r'fitness', 'ac': r'air conditioning', 'breakfast': r'breakfast in the room|good breakfast'}
strip = lambda s: re.sub(r'<[^>]+>', '', s or '').strip()
hx_path = GEN / 'hotel-extras.json'
hx = json.loads(hx_path.read_text()) if hx_path.exists() else {}
photos = {}
for ds in sys.argv[1:]:
    off = 0
    while True:
        cache = Path('/tmp') / f'apify-x-{ds}-{off}.json'
        if cache.exists(): items = json.loads(cache.read_text())
        else:
            for attempt in range(5):
                try:
                    items = json.load(urllib.request.urlopen(f"https://api.apify.com/v2/datasets/{ds}/items?offset={off}&limit=300&fields=startUrlOrQuery,url,reviewSummary,facilities,breakfast,categoryReviews,images&clean=1", timeout=60)); break
                except Exception:
                    if attempt == 4: raise
            cache.write_text(json.dumps(items))
        if not items: break
        off += len(items)
        for x in items:
            u = (x.get('startUrlOrQuery') or '').split('?')[0]
            if '/hotel/' not in u:  # search result: key by the property URL
                mm = re.match(r'https://www\.booking\.com(/hotel/[a-z]{2}/[^.?]+)', x.get('url') or '')
                u = f'https://www.booking.com{mm[1]}.html' if mm else ''
            k = u.replace('https://www.booking.com', '')
            if not k: continue
            imgs = [i for i in (x.get('images') or []) if 'bstatic.com' in i][:5]
            if imgs: photos[u] = imgs
            rs = x.get('reviewSummary') or {}
            fac = ' | '.join(i.get('name', '') for g in (x.get('facilities') or []) for i in (g.get('facilities') or []))
            tags = [t for t, rx in TAGS.items() if re.search(rx, fac, re.I)]
            if x.get('breakfast') and 'breakfast' not in tags: tags.append('breakfast')
            loc = next((c.get('score') for c in x.get('categoryReviews') or [] if (c.get('title') or '').lower().startswith('location')), None)
            hx[k] = {'pros': [strip(p['description']) for p in (rs.get('pros') or [])][:2],
                     'cons': [strip(p['description']) for p in (rs.get('cons') or []) if p.get('sentiment') != 'POSITIVE'][:1],
                     'tags': tags, 'loc': loc, 'bf': x.get('breakfast') or None}
hx_path.write_text(json.dumps(hx, ensure_ascii=False, separators=(',', ':')))
# photos into the packed catalogue
P = json.loads((GEN / 'catalogue-packed.json').read_text()); S, SC = P['dictionary']
gs = next(i for i, s in enumerate(SC) if list(s) == ['src', 'source', 'credit', 'imageUrl', 'rights'])
unref = lambda v: S[v['s']] if isinstance(v, dict) and 's' in v else v
added = 0; total = 0; withp = 0; index = []
for cid, city in P['cities'].items():
    hotels = city[2 + SC[city[1]].index('hotels')][1:]
    for hi, h in enumerate(hotels):
        k = SC[h[1]]; gi = 2 + k.index('gallery'); b = h[2 + k.index('booking')]
        url = (unref(b[2 + SC[b[1]].index('url')]) or '').split('?')[0]
        cur = h[gi] if isinstance(h[gi], list) else []
        has_booking = any(isinstance(g, list) and any(isinstance(v, str) and 'bstatic.com' in v for v in g) for g in cur[1:])
        if url in photos and (len(cur) <= 1 or not has_booking):  # no photos, or only third-party photos (often hotlink-blocked)
            h[gi] = [-1] + [[-2, gs, im, url, 'www.booking.com', im, 'Booking.com property photo'] for im in photos[url]]; added += 1
        total += 1; withp += isinstance(h[gi], list) and len(h[gi]) > 1
        score = unref(b[2 + SC[b[1]].index('score')]); count = unref(b[2 + SC[b[1]].index('count')])
        cat = unref(h[2 + k.index('category')])
        index.append((cid, hi, cat, score or 0, count or 0, isinstance(h[gi], list) and len(h[gi]) > 1, url.replace('https://www.booking.com', '')))
(GEN / 'catalogue-packed.json').write_text(json.dumps(P, ensure_ascii=False, separators=(',', ':')))
# lists
lists = {}
for th in ['beach', 'pool', 'pets', 'family', 'spa', 'budget', 'luxury']:
    rows = [r for r in index if r[5] and ((th == 'budget' and r[2] == 'Budget') or (th == 'luxury' and r[2] == 'Luxury') or th in (hx.get(r[6], {}).get('tags') or []))]
    rows.sort(key=lambda r: (-float(r[3]), -int(r[4])))
    seen = set(); out = []
    for r in rows:
        if r[0] in seen: continue
        seen.add(r[0]); out.append([r[0], r[1]])
        if len(out) >= 60: break
    lists[th] = out
(GEN / 'lists.json').write_text(json.dumps(lists, separators=(',', ':')))
# ISO country codes
fix = {'United States': 'US', 'United Kingdom': 'GB', 'Russia': 'RU', 'South Korea': 'KR', 'Vietnam': 'VN', 'Turkey': 'TR', 'Türkiye': 'TR', 'Czech Republic': 'CZ', 'Ivory Coast': 'CI', 'Laos': 'LA', 'Iran': 'IR', 'Taiwan': 'TW', 'Bolivia': 'BO', 'Venezuela': 'VE', 'Tanzania': 'TZ', 'Moldova': 'MD', 'Palestine': 'PS', 'Kosovo': 'XK', 'Cape Verde': 'CV', 'Hong Kong': 'HK', 'Macau': 'MO', 'United Arab Emirates': 'AE'}
sd = json.loads((GEN / 'seo-data.json').read_text())
for c in sd['cities']:
    n = c['country']; cc = fix.get(n)
    if not cc:
        try: cc = pycountry.countries.lookup(n).alpha_2
        except LookupError:
            try: cc = pycountry.countries.search_fuzzy(n)[0].alpha_2
            except LookupError: cc = ''
    c['cc'] = cc
(GEN / 'seo-data.json').write_text(json.dumps(sd, ensure_ascii=False, separators=(',', ':')))
if not (GEN / 'city-extras.json').exists(): (GEN / 'city-extras.json').write_text('{}')
print(json.dumps({'photos_added': added, 'hotels': total, 'with_photos': withp, 'extras': len(hx), 'lists': {k: len(v) for k, v in lists.items()}}))
# normalise Wikimedia hero URLs: no tracking query, standard 1280px thumbnail as `img`, original kept as `orig`
cxp = GEN / 'city-extras.json'
cx = json.loads(cxp.read_text())
newcx = GEN.parent.parent / 'work' / 'city-extras-new.json'
if newcx.exists():
    for k, v in json.loads(newcx.read_text()).items():
        if not (cx.get(k) or {}).get('hero') or not (cx.get(k) or {}).get('sights'): cx[k] = v
SIGHT_BAD = re.compile(r'\b(institute|agency|ministry|office|headquarters|council|committee|court|consulate|embassy|bank|company|corporation|authority|police|prison|barracks|hospital|school|university|college|archive|cemetery|station|airport|hotel|building|federation|association|party|olympics|championships?|games|cup|tournament|television|studios?|centre for|center for|café|cafe|restaurant|sciences po|chongryon|district|ward|neighbourhood|neighborhood|fire|attack|bombing|riot|disaster|crash|day in|siege|massacre|shooting)\b', re.I)
def big(u):
    m = re.match(r'(https://[^/]+/wikipedia/commons)/thumb/(./../[^/]+)/\d+px-([^/]+)$', u)
    if m: return f'{m[1]}/thumb/{m[2]}/1280px-{m[3]}', None
    m = re.match(r'(https://[^/]+/wikipedia/commons)/(./..)/([^/]+)$', u)
    if m and not u.lower().endswith(('.svg', '.tif', '.tiff')): return f'{m[1]}/thumb/{m[2]}/{m[3]}/1280px-{m[3]}', u
    return u, None
hov = GEN.parent.parent / 'work' / 'hero-overrides.json'
if hov.exists():  # PNG heroes are too heavy: hand-picked JPEG replacements (None = no hero)
    for k, h in json.loads(hov.read_text()).items():
        if h is None: cx.setdefault(k, {}).pop('hero', None)
        else: cx.setdefault(k, {})['hero'] = h
CITYN = {c['id']: c['city'].lower() for c in sd['cities']}
for cid, v in cx.items():
    h = v.get('hero')
    if h:
        h.pop('desc', None)
        for k in ('img', 'thumb', 'orig'):
            if h.get(k): h[k] = h[k].split('?')[0]
        if 'orig' not in h:
            b, o = big(h['img']); h['img'] = b
            if o: h['orig'] = o
    v['sights'] = [s for s in (v.get('sights') or []) if not SIGHT_BAD.search(s['name'])]
    cn = CITYN.get(cid, '')
    v['sights'] = [s for s in v['sights'] if s['name'].split(',')[0].split('(')[0].strip().lower() != cn]
    v.pop('_city', None)
    for s in v['sights']: s.pop('sl', None)
cxp.write_text(json.dumps(cx, ensure_ascii=False, separators=(',', ':')))
print('city extras', len(cx), sum(1 for v in cx.values() if v.get('hero')))
