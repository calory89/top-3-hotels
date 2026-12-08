"""T32.37 (8-dic-2026): enlaces "ver más" sin contexto. Busca anclas cuyo texto visible sea solo una fórmula genérica
(ver más, see all, mehr, voir plus, leggi di più, ver mais, se mere, →...) en una muestra de páginas de los 7 idiomas."""
import re, sys, random, urllib.request, collections, concurrent.futures as cf, html
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
GEN = re.compile(r"^(see (all|more)|view (all|more)|more|read more|show (all|more)|ver (más|todo|todos|mais)|leer más|mehr|alle anzeigen|mehr lesen|weiterlesen|voir (plus|tout)|lire la suite|vedi (tutto|tutti|altro)|leggi di più|altro|saiba mais|ler mais|se (mere|alle)|læs mere|→|›|»|\.\.\.|…)\W*$", re.I)
def get(p): return urllib.request.urlopen(B + p, timeout=60).read().decode("utf8", "replace")
pages = []
for L in ["en", "es", "de", "fr", "it", "pt", "da"]: pages += [re.sub(r"^https://www\.top3hotels\.com", "", x) for x in re.findall(r"<loc>([^<]+)", get(f"/sitemap-{L}.xml"))]
random.seed(7); sample = random.sample(pages, 500)
hits = collections.Counter(); ex = {}
def scan(p):
    h = get(p)
    for attrs, inner in re.findall(r"<a\b([^>]*)>(.*?)</a>", h, re.S):
        t = html.unescape(re.sub(r"<[^>]+>", " ", inner)).strip()
        t = re.sub(r"\s+", " ", t)
        if t and GEN.match(t) and "aria-label" not in attrs:
            hits[t] += 1; ex.setdefault(t, p)
with cf.ThreadPoolExecutor(12) as e: list(e.map(scan, sample))
print(len(sample), dict(hits), ex)
