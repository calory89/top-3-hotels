#!/usr/bin/env python3
"""T32: mapa de enlaces internos del origen (rastreo local de los 7 sitemaps + muestra de fichas).
Mide por URL: enlaces entrantes, salientes, profundidad desde la portada (BFS por enlaces), y por página:
nofollow internos, enlaces a noindex, a 301, rotos, con parámetros, target=_blank sin noopener,
imágenes enlazadas sin alt, anclas genéricas y duplicadas, URL relativas en JSON-LD.
Uso: linkmap.py [base] [salida.json] [n_fichas]   (WORKERS=12 por defecto)"""
import os, re, sys, json, random, collections, urllib.request, urllib.error, html as H, concurrent.futures as cf
from urllib.parse import urlsplit

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
OUT = sys.argv[2] if len(sys.argv) > 2 else None
NH = int(sys.argv[3]) if len(sys.argv) > 3 else 800
SITE = "https://www.top3hotels.com"
LANGS = ["en", "es", "de", "fr", "it", "pt", "da"]
GENERIC = re.compile(r"^(click here|here|more|read more|aquí|haz clic aquí|más|leer más|hier|mehr|ici|plus|qui|altro|aqui|mais|her|mere|link)$", re.I)


class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


op = urllib.request.build_opener(NR)
op.addheaders = [("User-Agent", "t32-linkmap")]


def get(p):
    try:
        r = op.open(BASE + p, timeout=120)
        return r.status, r.read().decode("utf8", "replace"), r.headers.get("location")
    except urllib.error.HTTPError as e:
        return e.code, "", e.headers.get("location")
    except Exception as e:
        return 0, str(e), None


def norm(href, here):
    href = H.unescape(href.strip())
    if href.startswith(SITE):
        href = href[len(SITE):] or "/"
    if not href.startswith("/") or href.startswith("//"):
        return None
    return href.split("#")[0] or None


urls = []
for L in LANGS:
    s = get(f"/sitemap-{L}.xml")[1]
    urls += [u.split(".com", 1)[1] for u in re.findall(r"<loc>([^<]+)</loc>", s)]
hs = [u.split(".com", 1)[1] for u in re.findall(r"<loc>([^<]+)</loc>", get("/sitemap-hotels.xml")[1])]
random.seed(32)
urls += random.sample(hs, min(NH, len(hs)))
urls = list(dict.fromkeys(urls))
if os.environ.get("SAMPLE"):
    random.seed(3249)
    urls = random.sample(urls, min(int(os.environ["SAMPLE"]), len(urls)))
SM = set(urls)
print("urls", len(urls), flush=True)

pages = {}


def parse(p):
    st, b, loc = get(p)
    r = {"st": st, "out": [], "nofollow": [], "blank": [], "imgnoalt": 0, "generic": [], "dupanchor": 0, "ldrel": [], "params": [], "noindex": False}
    if st != 200:
        return p, r
    r["noindex"] = bool(re.search(r'name="robots" content="[^"]*noindex', b))
    body = re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>", " ", b)
    seen_text = collections.Counter()
    for m in re.finditer(r"(?is)<a\b([^>]*)>(.*?)</a>", body):
        attrs, inner = m.group(1), m.group(2)
        hm = re.search(r'\bhref="([^"]*)"', attrs)
        if not hm:
            continue
        raw = hm.group(1)
        if 'target="_blank"' in attrs and "noopener" not in attrs and "noreferrer" not in attrs:
            r["blank"].append(raw)
        u = norm(raw, p)
        if u is None:
            continue
        if re.search(r'rel="[^"]*nofollow', attrs):
            r["nofollow"].append(u)
        if "?" in u and not u.startswith("/go") and not u.startswith("/api"):
            r["params"].append(u)
        text = H.unescape(re.sub(r"<[^>]+>", " ", inner)).strip()
        text = re.sub(r"\s+", " ", text)
        if re.search(r"<img\b", inner) and not text and not re.search(r'\balt="[^"]+"', inner) and "aria-label" not in attrs:
            r["imgnoalt"] += 1
        if text and GENERIC.match(text):
            r["generic"].append(text)
        r["out"].append(u.split("?")[0])
    ids = re.findall(r'\bid="([^"]+)"', b)
    r["dupanchor"] = sum(v - 1 for v in collections.Counter(ids).values() if v > 1)
    for m in re.finditer(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', b, re.S):
        for k, v in re.findall(r'"(url|@id|item|logo|image|sameAs)":"([^"]*)"', m.group(1)):
            if v and not v.startswith("http"):
                r["ldrel"].append(f"{k}:{v}")
    return p, r


with cf.ThreadPoolExecutor(int(os.environ.get("WORKERS", "12"))) as ex:
    for i, (p, r) in enumerate(ex.map(parse, urls)):
        pages[p] = r
        if i % 3000 == 0:
            print(i, flush=True)

# status of link targets not in the crawl
targets = collections.Counter(u for r in pages.values() for u in set(r["out"]))
unknown = [u for u in targets if u not in pages]
tstat = {}


def head(u):
    st, _, loc = get(u)
    return u, st, loc


with cf.ThreadPoolExecutor(12) as ex:
    for u, st, loc in ex.map(head, unknown):
        tstat[u] = (st, loc)
for p, r in pages.items():
    tstat[p] = (r["st"], None)

inb = collections.Counter()
for p, r in pages.items():
    for u in set(r["out"]):
        if u != p:
            inb[u] += 1

# BFS depth from each language home
depth = {}
q = collections.deque()
for L in LANGS:
    h = "/" if L == "en" else f"/{L}"
    depth[h] = 0
    q.append(h)
while q:
    p = q.popleft()
    for u in set(pages.get(p, {}).get("out", [])):
        if u in pages and u not in depth:
            depth[u] = depth[p] + 1
            q.append(u)

indexable = [p for p, r in pages.items() if r["st"] == 200 and not r["noindex"]]
isnoidx = {p for p, r in pages.items() if r["noindex"]}
city_re = re.compile(r"^(?:/(?:es|de|fr|it|pt|da))?/[a-z0-9-]+$")
cities = [p for p in indexable if city_re.match(p) and p in SM]

rep = {
    "pages": len(pages),
    "indexable": len(indexable),
    "links_total": sum(len(r["out"]) for r in pages.values()),
    "orphans": sorted(p for p in indexable if inb[p] == 0)[:200],
    "orphans_n": sum(1 for p in indexable if inb[p] == 0),
    "cities_under5": sorted([p for p in cities if inb[p] < 5], key=lambda p: inb[p])[:200],
    "cities_under5_n": sum(1 for p in cities if inb[p] < 5),
    "depth_hist": dict(collections.Counter(min(depth.get(p, 99), 99) for p in indexable)),
    "deeper_than3": sorted((p for p in indexable if depth.get(p, 99) > 3), key=lambda p: -depth.get(p, 99))[:200],
    "deeper_than3_n": sum(1 for p in indexable if depth.get(p, 99) > 3),
    "over150": sorted(((p, len(r["out"])) for p, r in pages.items() if len(r["out"]) >= 150), key=lambda x: -x[1])[:100],
    "over150_n": sum(1 for r in pages.values() if len(r["out"]) >= 150),
    "nofollow_internal": [(p, u) for p, r in pages.items() for u in r["nofollow"]][:100],
    "nofollow_internal_n": sum(len(r["nofollow"]) for r in pages.values()),
    "to_noindex": collections.Counter(u for r in pages.values() for u in r["out"] if u in isnoidx).most_common(60),
    "to_noindex_n": sum(1 for r in pages.values() for u in r["out"] if u in isnoidx),
    "to_redirect": collections.Counter(u for r in pages.values() for u in r["out"] if tstat.get(u, (0,))[0] in (301, 302, 307, 308)).most_common(60),
    "to_redirect_n": sum(1 for r in pages.values() for u in r["out"] if tstat.get(u, (0,))[0] in (301, 302, 307, 308)),
    "broken": collections.Counter(u for r in pages.values() for u in r["out"] if tstat.get(u, (0,))[0] >= 400 or tstat.get(u, (0,))[0] == 0).most_common(60),
    "broken_n": sum(1 for r in pages.values() for u in r["out"] if tstat.get(u, (0,))[0] >= 400 or tstat.get(u, (0,))[0] == 0),
    "params": collections.Counter(u for r in pages.values() for u in r["params"]).most_common(40),
    "params_n": sum(len(r["params"]) for r in pages.values()),
    "blank_no_noopener": [(p, u) for p, r in pages.items() for u in r["blank"]][:60],
    "blank_no_noopener_n": sum(len(r["blank"]) for r in pages.values()),
    "img_link_no_alt_n": sum(r["imgnoalt"] for r in pages.values()),
    "generic_anchor": collections.Counter(t for r in pages.values() for t in r["generic"]).most_common(20),
    "dup_ids_pages": sum(1 for r in pages.values() if r["dupanchor"]),
    "dup_ids_examples": [p for p, r in pages.items() if r["dupanchor"]][:30],
    "ld_relative": [(p, x) for p, r in pages.items() for x in r["ldrel"]][:40],
    "ld_relative_n": sum(len(r["ldrel"]) for r in pages.values()),
    "inbound_top": inb.most_common(30),
    "inbound_cities_hist": dict(collections.Counter(min(inb[p], 50) // 5 * 5 for p in cities)),
}
# T32.41: links between page families (language prefix removed), for the graph in tools/t32b/graph.py
def famof(u):
    q = re.sub(r"^/(es|de|fr|it|pt|da)(?=/|$)", "", u) or "/"
    if q == "/": return "home"
    if city_re.match(q) and u in SM and q.count("/") == 1 and q[1:] not in ("destinations", "regions", "guides", "tools", "events", "lists", "about", "contact", "privacy", "terms", "cookies", "faq", "glossary", "status", "partners", "press", "map", "saved", "random"): return "city"
    return q.strip("/").split("/")[0]
fe = collections.Counter()
for p0, r in pages.items():
    for u in set(r["out"]):
        if u in pages: fe[(famof(p0), famof(u))] += 1
rep["family_edges"] = [[a, b, n] for (a, b), n in fe.most_common(400)]
rep["family_pages"] = dict(collections.Counter(famof(p0) for p0 in pages))
for k in ["orphans_n", "cities_under5_n", "deeper_than3_n", "over150_n", "nofollow_internal_n", "to_noindex_n", "to_redirect_n", "broken_n", "params_n", "blank_no_noopener_n", "img_link_no_alt_n", "dup_ids_pages", "ld_relative_n"]:
    print(k, rep[k])
print("depth", rep["depth_hist"])
if OUT:
    json.dump(rep, open(OUT, "w"), ensure_ascii=False, indent=1)
    json.dump({p: inb[p] for p in indexable}, open(OUT.replace(".json", "-inbound.json"), "w"))
