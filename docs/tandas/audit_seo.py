"""T3 audit on the local server (docs/tandas/serve.mjs on :8787).
Checks per URL: status, robots meta, one canonical/title/description, contradictions, meta length,
title length, hreflang reciprocity (sample), x-default, internal links in canonical form, amphtml.
Usage: python3 docs/tandas/audit_seo.py [sample_hotels] > report.txt"""
import re, urllib.request, concurrent.futures as cf, random, collections, sys

class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op = urllib.request.build_opener(NR)
B = 'https://www.top3hotels.com'

def get(p):
    try:
        r = op.open('http://localhost:8787' + p, timeout=120); return r.status, r.read().decode('utf8', 'replace')
    except urllib.error.HTTPError as e: return e.code, ''
    except Exception as e: return 0, str(e)

N = int(sys.argv[1]) if len(sys.argv) > 1 else 800
fam = collections.defaultdict(list)
for L in ['en', 'es', 'de', 'fr', 'it', 'pt', 'da']:
    for u in re.findall(r'<loc>([^<]+)</loc>', get(f'/sitemap-{L}.xml')[1]): fam[f'sitemap-{L}'].append(u.split('.com', 1)[1])
hu = [u.split('.com', 1)[1] for u in re.findall(r'<loc>([^<]+)</loc>', get('/sitemap-hotels.xml')[1])]
random.seed(7); fam['sitemap-hotels(sample)'] = random.sample(hu, min(N, len(hu)))
urls = sorted({u for v in fam.values() for u in v})
NOINDEX_TPL = ('/map', '/saved', '/escape', '/split', '/compare-picks')
res = {}
def chk(p):
    st, b = get(p)
    r = {'st': st}
    if st != 200: return p, r
    head = b.split('</head>', 1)[0]
    rob = re.findall(r'<meta name="robots" content="([^"]*)"', head)
    r['robots'] = rob
    r['noindex'] = any('noindex' in x for x in rob)
    r['contra'] = len(rob) > 1 or any('noindex' in x and re.search(r'(^|,)\s*index', x) for x in rob)
    r['canon'] = re.findall(r'<link rel="canonical" href="([^"]*)"', head)
    r['titles'] = re.findall(r'<title>(.*?)</title>', head, re.S)
    r['descs'] = re.findall(r'<meta name="description" content="([^"]*)"', head)
    r['alts'] = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', head))
    r['amp'] = 'amphtml' in head
    links = re.findall(r'<a [^>]*href="([^"#]*)', b)
    r['badlinks'] = [h for h in links if (h.startswith('http://www.top3hotels') or h.startswith('https://top3hotels') or h.startswith('http://top3hotels')
                     or (h.startswith('/') and len(h) > 1 and h.split('?')[0].endswith('/') ))]
    return p, r
with cf.ThreadPoolExecutor(8) as ex:
    for p, r in ex.map(chk, urls): res[p] = r
ok = {p: r for p, r in res.items() if r['st'] == 200}
c = collections.Counter()
ex = collections.defaultdict(list)
def bad(k, p):
    c[k] += 1
    if len(ex[k]) < 5: ex[k].append(p)
for p, r in res.items():
    if r['st'] != 200: bad(f"status {r['st']}", p); continue
    if r['noindex']: bad('noindex in sitemap', p)
    if r['contra']: bad('robots contradictorio/duplicado', p)
    if len(r['canon']) != 1: bad('canonical != 1', p)
    elif r['canon'][0] != B + p: bad('canonical cruzado', p)
    if len(r['titles']) != 1: bad('title != 1', p)
    if len(r['descs']) != 1: bad('description != 1', p)
    elif len(r['descs'][0]) < 110: bad('meta < 110', p)
    if '/hotel/' in p and r['titles'] and len(r['titles'][0]) > 65: bad('title hotel > 65', p)
    if r['amp']: bad('amphtml', p)
    if r['alts'] and 'x-default' not in r['alts']: bad('sin x-default', p)
    if r['badlinks']: bad('enlace interno no canónico', p + ' ' + r['badlinks'][0])
    if p.startswith(NOINDEX_TPL) or re.search(r'^/[a-z]{2}(/map|/saved|/escape|/split|/compare-picks)', p): bad('plantilla noindex en sitemap', p)
# hreflang reciprocity on a sample of 500 pages with alternates
withalts = [p for p, r in ok.items() if r['alts']]
random.seed(3); samp = random.sample(withalts, min(500, len(withalts)))
need = {h.split('.com', 1)[1] for p in samp for h in ok[p]['alts'].values()} - set(res)
with cf.ThreadPoolExecutor(8) as e2:
    for p, r in e2.map(chk, sorted(need)): res[p] = r
for p in samp:
    for lang, h in ok[p]['alts'].items():
        q = h.split('.com', 1)[1]
        r = res.get(q)
        if not r or r['st'] != 200: bad(f'hreflang a no-200 ({r["st"] if r else "?"})', f'{p} -> {q}'); continue
        if r['noindex']: bad('hreflang a noindex', f'{p} -> {q}')
        elif lang != 'x-default' and B + p not in r['alts'].values(): bad('hreflang sin retorno', f'{p} -> {q}')
print('urls', len(urls), 'por familia', {k: len(v) for k, v in fam.items()})
print('indexables 200', sum(1 for r in ok.values() if not r['noindex']))
print('hreflang muestra', len(samp))
for k, v in sorted(c.items()): print(f'{k}: {v}  ej: {ex[k][:3]}')
if not c: print('0 problemas')
