# Weekly Top3Hotels check (items 54 and 79): JSON-LD validation on a page sample per template and language,
# plus an orphan check (sitemap URLs that no hub page links to). Read-only. Report: out/t3_schema.txt
import json, re, sys, time, urllib.request, random
O = 'https://www.top3hotels.com'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; Top3HotelsSchemaCheck/1.0)'}
def get(u, tries=3):
    for i in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
            return r.status, r.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code in (429, 503): time.sleep(5 * (i + 1)); continue
            return e.code, ''
        except Exception as e:
            time.sleep(3)
    return 0, ''
REQ = {'Hotel': ['name', 'address'], 'ItemList': ['itemListElement'], 'BreadcrumbList': ['itemListElement'], 'FAQPage': ['mainEntity'],
       'TouristDestination': ['name', 'geo'], 'TouristTrip': ['name', 'itinerary'], 'WebPage': ['name', 'url'], 'WebSite': ['name', 'url'],
       'Organization': ['name', 'url'], 'Dataset': ['name', 'description'], 'DefinedTermSet': ['hasDefinedTerm']}
def nodes(x):
    if isinstance(x, list):
        for y in x: yield from nodes(y)
    elif isinstance(x, dict):
        yield x
        for k in ('@graph', 'mainEntity', 'itemListElement'):
            if k in x: yield from nodes(x[k])
def check(path):
    st, h = get(O + path)
    if st != 200: return [f'{path}: HTTP {st}'], {}
    errs, types = [], {}
    for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S):
        try: d = json.loads(raw)
        except Exception as e: errs.append(f'{path}: invalid JSON-LD ({str(e)[:60]})'); continue
        for n in nodes(d):
            t = n.get('@type')
            if not isinstance(t, str): continue
            types[t] = types.get(t, 0) + 1
            for f in REQ.get(t, []):
                if not n.get(f): errs.append(f'{path}: {t} missing {f}')
            if t == 'ItemList':
                pos = [e.get('position') for e in n.get('itemListElement', []) if isinstance(e, dict)]
                if pos and pos != list(range(1, len(pos) + 1)): errs.append(f'{path}: ItemList positions not 1..n')
    return errs, types
pages = ['/', '/es', '/de', '/fr', '/it', '/pt', '/da', '/rome', '/es/rome', '/de/paris', '/fr/london', '/it/madrid', '/pt/lisbon', '/da/copenhagen',
         '/hotel/hotel-elide-rome', '/es/hotel/hotel-elide-rome', '/vs', '/es/vs', '/de/vs', '/vs/rome/hotel-elide-vs-hotel-emona-aquaeductus',
         '/fr/vs/rome/hotel-elide-vs-hotel-emona-aquaeductus', '/day-trips/rome', '/es/day-trips/rome', '/it/day-trips/rome', '/stats/italy',
         '/es/stats/italy', '/rankings', '/rankings/top-100-budget-hotels-in-europe', '/pt/rankings/top-100-budget-hotels-in-europe',
         '/da/rankings/best-rated-5-star-hotels-under-200', '/glossary', '/how-we-choose', '/press/data-report-2026']
out = ['# ' + time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()) + ' Top3Hotels weekly schema + orphan check', '', '## Structured data']
allerr = []
for p in pages:
    e, t = check(p); allerr += e
    out.append(f'{p}: ' + ', '.join(f'{k}×{v}' for k, v in sorted(t.items())))
    time.sleep(0.4)
out += ['', f'errors: {len(allerr)}'] + allerr[:200]
# orphan check
out += ['', '## Orphan check']
st, idx = get(O + '/sitemap.xml')
sm = re.findall(r'<loc>([^<]+)</loc>', idx)
urls = set()
for s in sm:
    if 'sitemap-images' in s: continue
    st, x = get(s); urls.update(u.replace('&amp;', '&') for u in re.findall(r'<loc>([^<]+)</loc>', x)); time.sleep(0.3)
hubs = ['/', '/destinations', '/sitemap', '/vs', '/day-trips', '/rankings', '/stats', '/guides', '/lists'] + [f'/{l}{h}' for l in ['es', 'de', 'fr', 'it', 'pt', 'da'] for h in ['', '/vs', '/day-trips', '/rankings']] + ['/es/stats', '/es/guias']
st, sh = get(O + '/sitemap')
hubs += sorted(set(re.findall(r'href="(/sitemap/[a-z0-9-]+)"', sh)))
linked = set()
for hb in hubs:
    st, h = get(O + hb)
    for a in re.findall(r'href="(/[^"#?]*)"', h): linked.add(O + a.rstrip('/') if a != '/' else O + '/')
    time.sleep(0.3)
# pages reachable in two clicks: also follow city pages linked from hubs for their internal links (sampled)
cities = [u for u in linked if re.match(O + r'/(?:(?:es|de|fr|it|pt|da)/)?[a-z0-9-]+$', u)]
for u in random.sample(cities, min(150, len(cities))):
    st, h = get(u)
    for a in re.findall(r'href="(/[^"#?]*)"', h): linked.add(O + a.rstrip('/') if a != '/' else O + '/')
    time.sleep(0.2)
norm = lambda u: u.rstrip('/') if u != O + '/' else u
orph = sorted(u for u in urls if norm(u) not in linked)
out += [f'sitemap URLs: {len(urls)} · linked from hubs (plus 150 sampled city pages): {len(linked)} · not found in those links: {len(orph)}',
        'Note: the sample covers hubs and 150 city pages, so pages linked only from other city or hotel pages can show up here. Treat this as a list to review, not a count of true orphans.'] + orph[:300]
open('out/t3_schema.txt', 'w').write('\n'.join(out) + '\n')
print('\n'.join(out[:80]))
