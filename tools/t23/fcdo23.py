"""T23.13: official travel advice link per country (UK government, FCDO), only where the GOV.UK page exists.
Source: https://www.gov.uk/api/content/foreign-travel-advice (Open Government Licence). Each URL is checked (200)."""
import json, sys, time, unicodedata, urllib.request, re
cat = json.load(open('src/generated/catalogue-packed.json'))['cities']
names = sorted({v[4] for v in cat.values() if isinstance(v, list) and isinstance(v[4], str)})
idx = json.load(open(sys.argv[1]))
def norm(s): return re.sub(r'[^a-z]', '', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower())
m = {}
for ch in idx['links']['children']:
    c = ch['details']['country']
    for n in [c['name'], *c.get('synonyms', [])]: m.setdefault(norm(n), ch['base_path'])
ALIAS = {'unitedstates': 'usa', 'czechrepublic': 'czechia', 'turkiye': 'turkey', 'southkorea': 'southkorea', 'vietnam': 'vietnam'}
out, miss = {}, []
for n in names:
    k = norm(n); bp = m.get(k) or m.get(ALIAS.get(k, '#'))
    if not bp:
        cand = [v for kk, v in m.items() if kk.startswith(k) or k.startswith(kk)]
        bp = cand[0] if len(cand) == 1 else None
    if bp and n != 'United Kingdom':
        u = 'https://www.gov.uk' + bp
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=20)
            if r.status == 200: out[n] = u
        except Exception as e: miss.append((n, str(e)[:40]))
        time.sleep(0.3)
    else: miss.append((n, 'sin página'))
json.dump(dict(sorted(out.items())), open('src/generated/fcdo.json', 'w'), indent=0, ensure_ascii=False)
print(len(names), 'países', len(out), 'con enlace'); print(miss)
