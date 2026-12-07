#!/usr/bin/env python3
"""T21.3 y comprobaciones de la tanda 21 (ronda 2).

Rastrea las URL de los sitemaps del origen servido en local (docs/tandas/serve.mjs, puerto 8787)
y mide, por URL: estado, meta robots, X-Robots-Tag, canonical, título, H1, palabras del <main>,
cifras del <main>, hreflang, enlaces internos y de afiliado, charset y comentarios HTML.

Uso: python3 docs/tandas/t21-calidad.py [--base http://localhost:8787] [--hotels 800] [--out docs/tandas/t21]
Salida: <out>/calidad.json (resumen) y <out>/paginas.tsv (una fila por URL).

Regla de calidad mínima (T21.3) para una página indexable:
  - >= 350 palabras en <main> (sin nav, pie, scripts ni estilos),
  - >= 3 cifras (precios, notas, distancias, fechas) en <main>,
  - ningún párrafo de >= 25 palabras repetido literalmente en otra URL del mismo idioma.
Lo que no llega queda listado como candidato a noindex (no se aplica a ciegas: ver docs/seo-reglas.md).
"""
import re, sys, json, random, hashlib, collections, argparse, urllib.request, concurrent.futures as cf

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8787")
ap.add_argument("--hotels", type=int, default=800)
ap.add_argument("--out", default="docs/tandas/t21")
ap.add_argument("--threads", type=int, default=8)
A = ap.parse_args()
SITE = "https://www.top3hotels.com"


class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


op = urllib.request.build_opener(NR)


def get(p, method="GET"):
    try:
        r = op.open(urllib.request.Request(A.base + p, method=method), timeout=120)
        return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), b""
    except Exception as e:
        return 0, {}, str(e).encode()


def locs(xml):
    return [u.split(".com", 1)[1] or "/" for u in re.findall(r"<loc>([^<]+)</loc>", xml)]


urls = []
for L in ["en", "es", "de", "fr", "it", "pt", "da"]:
    urls += locs(get(f"/sitemap-{L}.xml")[2].decode())
hu = locs(get("/sitemap-hotels.xml")[2].decode())
random.seed(1)
urls += random.sample(hu, min(A.hotels, len(hu)))
urls = list(dict.fromkeys(urls))
print("urls", len(urls), flush=True)

TAG = re.compile(r"<[^>]+>")
WS = re.compile(r"\s+")
NUM = re.compile(r"\d[\d.,]*")


def main_text(h):
    m = re.search(r"<main[^>]*>(.*)</main>", h, re.S)
    t = m.group(1) if m else h
    t = re.sub(r"<(script|style|nav|footer|header|svg|noscript)\b.*?</\1>", " ", t, flags=re.S)
    return t


def lang_of(p):
    m = re.match(r"^/(es|de|fr|it|pt|da)(/|$)", p)
    return m.group(1) if m else "en"


rows = {}


def chk(p):
    st, hd, b = get(p)
    hd = {k.lower(): v for k, v in hd.items()}
    h = b.decode("utf8", "replace")
    r = {"p": p, "st": st, "xrt": hd.get("x-robots-tag", ""), "clang": hd.get("content-language", ""), "etag": hd.get("etag", ""), "bytes": len(b)}
    if st != 200:
        return r
    rm = re.search(r'name="robots" content="([^"]*)"', h)
    r["robots"] = rm.group(1) if rm else ""
    c = re.search(r'rel="canonical" href="([^"]*)"', h)
    r["canon"] = c.group(1).replace(SITE, "") if c else ""
    t = re.search(r"<title>(.*?)</title>", h, re.S)
    r["title"] = t.group(1).strip() if t else ""
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", h, re.S)
    r["h1"] = WS.sub(" ", TAG.sub(" ", h1.group(1))).strip() if h1 else ""
    mt = main_text(h)
    paras = [WS.sub(" ", TAG.sub(" ", x)).strip() for x in re.findall(r"<p[^>]*>(.*?)</p>", mt, re.S)]
    txt = WS.sub(" ", TAG.sub(" ", mt))
    r["words"] = len(re.findall(r"[^\W\d_]{2,}", txt))
    r["nums"] = len(NUM.findall(txt))
    r["paras"] = [hashlib.md5(x.encode()).hexdigest()[:12] for x in paras if len(x.split()) >= 25]
    r["hreflang"] = re.findall(r'hreflang="([^"]+)" href="([^"]+)"', h)
    hrefs = re.findall(r'<a\b[^>]*href="([^"]+)"[^>]*>', h)
    r["links"] = sorted({x.split("#")[0] for x in hrefs if x.startswith("/") and not x.startswith("//")})
    aff = re.findall(r'<a\b([^>]*href="https?://[^"]*(?:booking\.com|awin|agoda|expedia)[^"]*"[^>]*)>', h)
    r["aff"] = len(aff)
    r["aff_bad"] = sum(1 for a in aff if not (re.search(r'rel="[^"]*nofollow', a) and re.search(r'rel="[^"]*sponsored', a)))
    r["charset_pos"] = h.lower().find("charset")
    r["comments"] = sum(len(x) for x in re.findall(r"<!--(?!\[).*?-->", h, re.S))
    return r


with cf.ThreadPoolExecutor(A.threads) as ex:
    for i, r in enumerate(ex.map(chk, urls)):
        rows[r["p"]] = r
        if i % 5000 == 0:
            print(i, flush=True)

ok = [r for r in rows.values() if r["st"] == 200]
idx = [r for r in ok if "noindex" not in r.get("robots", "")]
S = collections.OrderedDict()
S["urls"] = len(urls)
S["status"] = dict(collections.Counter(r["st"] for r in rows.values()))
S["indexables"] = len(idx)
S["noindex_en_sitemap"] = [r["p"] for r in ok if "noindex" in r.get("robots", "")][:50]
S["canonical_no_propio"] = [(r["p"], r["canon"]) for r in idx if r["canon"] != r["p"]][:50]
S["canonical_con_parametros"] = [r["p"] for r in ok if "?" in r.get("canon", "")][:50]
# T21.15: X-Robots-Tag coherente con la meta robots
S["xrobots_incoherente"] = [(r["p"], r["xrt"], r["robots"]) for r in ok if ("noindex" in r["xrt"]) != ("noindex" in r["robots"])][:50]
# T21.19/T21.20: títulos y H1 duplicados entre URL indexables
tt = collections.defaultdict(list)
hh = collections.defaultdict(list)
for r in idx:
    tt[r["title"]].append(r["p"])
    hh[(lang_of(r["p"]), r["h1"])].append(r["p"])
S["titulos_dup"] = [(t, v[:4]) for t, v in tt.items() if len(v) > 1]
S["h1_dup"] = [(k[1], v[:4]) for k, v in hh.items() if len(v) > 1]
S["h1_vacio"] = [r["p"] for r in idx if not r["h1"]][:30]
# T21.3: calidad mínima
pc = collections.defaultdict(set)
for r in idx:
    for x in r["paras"]:
        pc[(lang_of(r["p"]), x)].add(r["p"])
rep = {r["p"]: sum(1 for x in r["paras"] if len(pc[(lang_of(r["p"]), x)]) > 1) for r in idx}


def fam(p):
    q = re.sub(r"^/(es|de|fr|it|pt|da)(?=/|$)", "", p) or "/"
    parts = q.strip("/").split("/")
    if q == "/":
        return "/"
    if len(parts) == 1:
        return "/{city}" if parts[0] not in ("destinations", "lists", "cheap-cities", "guides", "press", "contact", "about", "tools") else "/" + parts[0]
    return "/" + parts[0] + "/*"


low = []
famc = collections.defaultdict(lambda: [0, 0, 0, 0])
for r in idx:
    f = fam(r["p"])
    w_ok, n_ok, d_ok = r["words"] >= 350, r["nums"] >= 3, rep[r["p"]] == 0
    famc[f][0] += 1
    famc[f][1] += not w_ok
    famc[f][2] += not n_ok
    famc[f][3] += not d_ok
    if not (w_ok and n_ok):
        low.append((r["p"], r["words"], r["nums"], rep[r["p"]]))
S["calidad_por_familia"] = {f: {"indexables": v[0], "menos_350_palabras": v[1], "menos_3_cifras": v[2], "con_parrafo_repetido": v[3]} for f, v in sorted(famc.items(), key=lambda x: -x[1][0])}
S["bajo_minimo"] = len(low)
S["bajo_minimo_muestra"] = low[:60]
S["parrafos_repetidos_top"] = sorted(((len(v), k[0], sorted(v)[:3]) for k, v in pc.items() if len(v) > 1), reverse=True)[:20]
# T21.28: hreflang solo hacia URL indexables conocidas
known = {r["p"]: ("noindex" not in r.get("robots", "")) for r in ok}
bad_hl = []
for r in idx:
    for l, u in r["hreflang"]:
        q = u.replace(SITE, "")
        if q in known and not known[q]:
            bad_hl.append((r["p"], l, q))
S["hreflang_a_noindex"] = bad_hl[:50]
S["hreflang_a_noindex_total"] = len(bad_hl)
# T21.32/T21.33/T21.37: enlaces internos
alll = collections.Counter()
for r in ok:
    alll.update(r["links"])
S["enlaces_internos_distintos"] = len(alll)
S["enlaces_mayusculas_o_acentos"] = [u for u in alll if re.search(r"[A-Z]|[^\x00-\x7f]|%[0-9A-F]{2}", u.split("?")[0])][:40]
S["enlaces_barra_final"] = [u for u in alll if len(u.split("?")[0]) > 1 and u.split("?")[0].endswith("/")][:40]
S["enlaces_parametro_cache"] = [u for u in alll if re.search(r"[?&](cb|v|_)=", u)][:40]
# T21.27: enlaces a URL noindex conocidas
S["enlaces_a_noindex"] = sorted(((alll[u], u) for u in alll if u in known and not known[u]), reverse=True)[:30]
# T21.24: profundidad de clic desde la portada (BFS sobre las páginas rastreadas)
graph = {r["p"]: r["links"] for r in ok}
dep = {"/": 0}
q = collections.deque(["/"])
while q:
    u = q.popleft()
    for v in graph.get(u, []):
        v = v.split("?")[0]
        if v not in dep and v in graph:
            dep[v] = dep[u] + 1
            q.append(v)
S["profundidad"] = dict(sorted(collections.Counter(dep.values()).items()))
# profundidad de las ciudades desde la portada de su propio idioma (T21.21: cada ciudad a <=3 clics)
city_depth = collections.Counter()
for Lx in ["en", "es", "de", "fr", "it", "pt", "da"]:
    root = "/" if Lx == "en" else f"/{Lx}"
    dl = {root: 0}
    qq = collections.deque([root])
    while qq:
        u = qq.popleft()
        for v in graph.get(u, []):
            v = v.split("?")[0]
            if v not in dl and v in graph:
                dl[v] = dl[u] + 1
                qq.append(v)
    for pth in graph:
        if lang_of(pth) == Lx and re.fullmatch(r"(/(es|de|fr|it|pt|da))?/[a-z0-9-]+", pth) and pth != root:
            city_depth[dl.get(pth, -1)] += 1
S["profundidad_ciudades_desde_su_portada"] = dict(sorted(city_depth.items()))
S["no_alcanzables_desde_portada"] = len([p for p in graph if p not in dep])
S["no_alcanzables_muestra"] = [p for p in graph if p not in dep][:30]
# T21.34: afiliados
S["afiliado_enlaces"] = sum(r["aff"] for r in ok)
S["afiliado_sin_nofollow_sponsored"] = sum(r["aff_bad"] for r in ok)
# T21.47/T21.49/T21.44/T21.48/T21.43
S["url_mas_2048"] = [p for p in urls if len(SITE + p) > 2048]
S["charset_despues_1024"] = [r["p"] for r in ok if r["charset_pos"] < 0 or r["charset_pos"] > 1024][:30]
S["comentarios_html_bytes"] = sum(r["comments"] for r in ok)
S["sin_content_language"] = len([r for r in ok if not r["clang"]])
S["sin_etag"] = len([r for r in ok if not r["etag"]])
pie = collections.Counter(len(r["links"]) for r in ok)
S["enlaces_por_pagina_mediana"] = sorted(len(r["links"]) for r in ok)[len(ok) // 2] if ok else 0

import os
os.makedirs(A.out, exist_ok=True)
json.dump(S, open(f"{A.out}/calidad.json", "w"), ensure_ascii=False, indent=1)
with open(f"{A.out}/paginas.tsv", "w") as f:
    f.write("url\testado\trobots\tpalabras\tcifras\tparrafos_repetidos\tprofundidad\tafiliado_sin_rel\n")
    for r in rows.values():
        f.write(f'{r["p"]}\t{r["st"]}\t{r.get("robots","")[:8]}\t{r.get("words","")}\t{r.get("nums","")}\t{rep.get(r["p"],"")}\t{dep.get(r["p"],"")}\t{r.get("aff_bad","")}\n')
for k, v in S.items():
    s = json.dumps(v, ensure_ascii=False)
    print(k, ":", s[:400])
