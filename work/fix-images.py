"""Drop gallery images that no longer load (Booking.com removes photos over time). Run after build-extras.py."""
import json, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
GEN = Path(__file__).resolve().parent.parent / 'src' / 'generated'
P = json.loads((GEN / 'catalogue-packed.json').read_text()); S, SC = P['dictionary']
gs = next(i for i, s in enumerate(SC) if list(s) == ['src', 'source', 'credit', 'imageUrl', 'rights'])
unref = lambda v: S[v['s']] if isinstance(v, dict) and 's' in v else v
srcs = set(); refs = []
for city in P['cities'].values():
    for h in city[2 + SC[city[1]].index('hotels')][1:]:
        gi = 2 + SC[h[1]].index('gallery')
        if isinstance(h[gi], list):
            refs.append((h, gi))
            for g in h[gi][1:]:
                if isinstance(g, list) and g[:2] == [-2, gs]: srcs.add(unref(g[2]))
def ok(u):
    for _ in range(3):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Range': 'bytes=0-0'}), timeout=25)
            return u, r.status in (200, 206) and (r.headers.get('content-type') or '').startswith('image')
        except urllib.error.HTTPError as e:
            if e.code in (404, 410, 403): return u, False
        except Exception: pass
    return u, True  # network trouble: keep the image
cache = Path('/tmp/top3-imgcheck.json')
res = json.loads(cache.read_text()) if cache.exists() else {}
with ThreadPoolExecutor(48) as ex: res.update(dict(ex.map(ok, sorted(srcs - set(res)))))
cache.write_text(json.dumps(res))
bad = {u for u, good in res.items() if not good}
dropped = 0
for h, gi in refs:
    keep = [g for g in h[gi][1:] if not (isinstance(g, list) and g[:2] == [-2, gs] and unref(g[2]) in bad)]
    if len(keep) != len(h[gi]) - 1: dropped += len(h[gi]) - 1 - len(keep); h[gi] = [-1] + keep
(GEN / 'catalogue-packed.json').write_text(json.dumps(P, ensure_ascii=False, separators=(',', ':')))
print('images checked', len(srcs), 'broken', len(bad), 'dropped', dropped)
if len(bad) > len(srcs) * 0.3: sys.exit('too many broken images: network problem?')
