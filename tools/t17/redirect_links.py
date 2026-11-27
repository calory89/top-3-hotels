#!/usr/bin/env python3
"""T17.37: internal links that answer with a redirect (3xx) on a sample of pages. Usage: python3 tools/t17/redirect_links.py [base]"""
import sys, re, urllib.request, urllib.error, concurrent.futures as cf, collections
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op = urllib.request.build_opener(NR)
def st(p):
    try: return op.open(BASE + p, timeout=60).status
    except urllib.error.HTTPError as e: return e.code
    except Exception: return 0
PAGES = ["/rome", "/es/rome", "/de/rome", "/hotel/hotel-elide-rome", "/country/italy", "/lists/spa", "/faq", "/winter-sun", "/gyms/rome", "/pools/rome",
         "/hotel-price-index", "/guides", "/how-we-choose", "/destinations", "/regions", "/es/faq", "/fr/paris", "/it/rome", "/da/rome", "/pt/lisbon"]
links = collections.defaultdict(set)
for p in PAGES:
    h = urllib.request.urlopen(BASE + p, timeout=60).read().decode("utf-8", "replace")
    for u in re.findall(r'href="(/[^"#?]*)', h):
        if not u.startswith("//"): links[u].add(p)
res = dict(zip(links, cf.ThreadPoolExecutor(8).map(st, list(links))))
bad = {u: s for u, s in res.items() if 300 <= s < 400}
print(f"{len(links)} enlaces internos únicos en {len(PAGES)} páginas; redirecciones: {len(bad)}; otros no 200: {sum(1 for s in res.values() if s != 200 and not 300 <= s < 400)}")
for u, s in sorted(bad.items()): print(s, u, "en", ", ".join(sorted(links[u])[:3]))
for u, s in sorted(res.items()):
    if s != 200 and not 300 <= s < 400: print("NO200", s, u, "en", ", ".join(sorted(links[u])[:3]))
