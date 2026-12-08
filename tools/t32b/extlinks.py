"""T32.42 (8-dic-2026): enlaces externos rotos. Recoge los href externos de una muestra de páginas
(plantillas de las 7 lenguas + sitemaps) y comprueba cada URL única (HEAD, si falla GET).
Uso: python3 tools/t32b/extlinks.py [base] [n] -> docs/tandas/t32/extlinks.json
Ignora Booking.com/afiliados (/go/), mailto, tel y los perfiles que bloquean robots (403/429 se anotan aparte)."""
import re, sys, json, random, urllib.request, concurrent.futures as cf, collections, os, ssl, time
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
N = int(sys.argv[2]) if len(sys.argv) > 2 else 400
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36", "Accept": "text/html,*/*"}
SKIP = re.compile(r"booking\.com|liteapi|/go/|^mailto:|^tel:|top3hotels\.com|localhost|tiles\.openfreemap|cdn\.jsdelivr|fonts\.g")
def get(u, t=60):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read().decode("utf8", "replace")
def locs(p): return [re.sub(r"^https://www\.top3hotels\.com", "", x) for x in re.findall(r"<loc>([^<]+)", get(B + p))]
pages = []
for L in ["en", "es", "de", "fr", "it", "pt", "da"]: pages += locs(f"/sitemap-{L}.xml")
random.seed(42)
must = ([] if B.startswith("http://localhost") else []) + ["/events", "/sources", "/about", "/open-data", "/how-we-choose", "/press", "/guides"] + [p for p in pages if p.startswith("/lists/")][:60] + [p for p in pages if "/guides/" in p]
sample = sorted(set(must + random.sample(pages, min(N, len(pages)))))
found = collections.defaultdict(set)
LIVE = not B.startswith("http://localhost")
def scan(p):
    if LIVE: time.sleep(2)
    try: h = get(B + p)
    except Exception: return
    for u in re.findall(r'<a\b[^>]*href="(https?://[^"]+)"', h):
        u = u.replace("&amp;", "&")
        if not SKIP.search(u): found[u].add(p)
with cf.ThreadPoolExecutor(1 if LIVE else 12) as ex: list(ex.map(scan, sample))
def check(u):
    for m in ("HEAD", "GET"):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers=UA, method=m), timeout=25)
            return u, r.status, r.geturl()
        except urllib.error.HTTPError as e:
            if m == "GET": return u, e.code, ""
        except Exception as e:
            if m == "GET": return u, 0, type(e).__name__
    return u, 0, ""
with cf.ThreadPoolExecutor(16) as ex: res = list(ex.map(check, sorted(found)))
bad = [{"url": u, "status": s, "info": i, "on": sorted(found[u])[:5]} for u, s, i in res if s == 0 or s >= 400]
out = {"pages": len(sample), "unique_external": len(found), "ok": sum(1 for _, s, _ in res if 200 <= s < 400),
       "blocked_403_429": [b for b in bad if b["status"] in (401, 403, 429)], "broken": [b for b in bad if b["status"] not in (401, 403, 429)]}
os.makedirs("docs/tandas/t32", exist_ok=True)
json.dump(out, open("docs/tandas/t32/extlinks.json", "w"), ensure_ascii=False, indent=1)
print(out["pages"], out["unique_external"], out["ok"], len(out["blocked_403_429"]), len(out["broken"]))
for b in out["broken"]: print(b["status"], b["url"], b["info"], b["on"][:2])
