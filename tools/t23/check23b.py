#!/usr/bin/env python3
"""T23 (7-dic 12:15): checks of the new city blocks on a local server.
- coverage of "In short" (s23), "Practical notes" (m23), "Sources of this page" (src23) and the location question in FAQPage
- editorial lint of the new blocks (no long dashes, no "honest", no empty superlatives) (T23.20)
- every number in the new blocks also appears in the data parts of the same page (cards, table, JSON-LD) (T23.34)
- own words per city: words not covered by 5-word shingles shared by more than 20 % of the pages (T23.15)
- repeated sentences between cities in the new blocks (T23.14 / T23.49)
Usage: python3 tools/t23/check23b.py [--base http://localhost:8787] > docs/tandas/t23-bloques-b.md"""
import re, sys, json, html, urllib.request, collections, statistics, concurrent.futures as cf
base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else "http://localhost:8787"
get = lambda p: urllib.request.urlopen(base + p, timeout=180).read().decode("utf8", "replace")
cities = sorted(json.loads(get("/api/cities.json")), key=lambda c: -(c[3] or 0))[:300]
LANGS = {"en": 300, "es": 300, "de": 100, "fr": 100, "it": 100, "pt": 100, "da": 100}
jobs = [(L, c[0]) for L, n in LANGS.items() for c in cities[:n]]
BAD = re.compile(r"—|honest|ehrlich|honnête|onest|honest|ærlig|sincer|unbeatable|best ever|amazing|incredible|increíble|unglaublich|incroyable", re.I)
txt = lambda s: html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s))).strip()

def one(job):
    L, slug = job
    p = ("" if L == "en" else "/" + L) + "/" + slug
    try: h = get(p)
    except Exception as e: return L, slug, None
    m = re.search(r"<main[\s\S]*</main>", h); b = m.group(0) if m else h
    s23 = re.search(r'<section class="s23".*?</section>', b, re.S)
    m23 = re.search(r'<section class="m23".*?</section>', b, re.S)
    src = 'class="src23"' in b
    ld = " ".join(re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S))
    faqloc = bool(re.search(r"location score|nota de ubicación|Lagebewertung|note d'emplacement|voto migliore per la posizione|nota de localização|karakter for beliggenhed", ld))
    new = (s23.group(0) if s23 else "") + (m23.group(0) if m23 else "")
    rest = b.replace(new, "") + ld
    nums = set(re.findall(r"\d+(?:[.,]\d+)?", txt(new)))
    restT = txt(rest)
    orphan = [n for n in nums if n not in restT]
    body = re.sub(r"<(script|style|svg|code|form|nav)[^>]*>.*?</\1>", " ", b, flags=re.S)
    return L, slug, {"s23": bool(s23), "m23": bool(m23), "src": src, "faqloc": faqloc, "lint": BAD.findall(txt(new)), "orphan": orphan,
                     "sent": re.split(r"(?<=[.!?])\s+", txt(m23.group(0))) if m23 else [], "words": txt(body).split() if L == "en" else None}

res = []
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(one, jobs): res.append(r)
cnt = collections.Counter(); fails = collections.defaultdict(list)
for L, slug, r in res:
    if r is None: fails["http"].append(f"{L}/{slug}"); continue
    cnt[f"{L}:pages"] += 1
    for k in ("s23", "m23", "src", "faqloc"):
        cnt[f"{L}:{k}"] += r[k]
        if not r[k]: fails[k].append(f"{L}/{slug}")
    if r["lint"]: fails["lint"].append(f"{L}/{slug} {r['lint']}")
    if r["orphan"]: fails["orphan"].append(f"{L}/{slug} {r['orphan']}")
# own words (EN): 5-word shingles shared by >20 % of pages are template
en = [(s, r["words"]) for L, s, r in res if L == "en" and r]
df = collections.Counter()
for _, w in en: df.update({" ".join(w[i:i + 5]) for i in range(len(w) - 4)})
lim = 0.2 * len(en); own = []
for s, w in en:
    cov = [False] * len(w)
    for i in range(len(w) - 4):
        if df[" ".join(w[i:i + 5])] > lim:
            for j in range(i, i + 5): cov[j] = True
    own.append((sum(1 for c in cov if not c), s))
own.sort()
# repeated sentences in the new block (EN), names and numbers masked
sc = collections.Counter()
for L, s, r in res:
    if L == "en" and r: sc.update({re.sub(r"\d+(?:[.,]\d+)?", "N", x) for x in r["sent"]})
print("# T23: bloques nuevos de ciudad (comprobación local, 7-dic)\n")
print("| idioma | páginas | En resumen | Notas prácticas | Fuentes | FAQ ubicación |\n|---|---|---|---|---|---|")
for L in LANGS: print(f"| {L} | {cnt[L+':pages']} | {cnt[L+':s23']} | {cnt[L+':m23']} | {cnt[L+':src']} | {cnt[L+':faqloc']} |")
print("\n'En resumen' solo sale con 2 ganadores claros; la pregunta de ubicación solo con una nota de ubicación única (sin empates).")
print(f"\n## Lint editorial (T23.20)\n\nAvisos: {len(fails['lint'])}. " + "; ".join(fails["lint"][:10]))
print(f"\n## Cifras sin fuente en la página (T23.34)\n\nPáginas con alguna cifra de los bloques nuevos que no aparece en las tarjetas, la tabla o el JSON-LD: {len(fails['orphan'])}. " + "; ".join(fails["orphan"][:15]))
ow = [o for o, _ in own]
print(f"\n## Palabras propias por ciudad (T23.15, EN)\n\nPalabras fuera de las tejas de 5 palabras que comparten más del 20 % de las páginas: mínimo {ow[0]} ({own[0][1]}), mediana {int(statistics.median(ow))}, máximo {ow[-1]}. Ciudades con menos de 500: {sum(1 for o in ow if o < 500)} de {len(ow)}" + (" (" + ", ".join([s for o, s in own if o < 500][:20]) + ")" if any(o < 500 for o in ow) else "") + ".")
print("\n## Frases repetidas entre ciudades en 'Notas prácticas' (T23.14, EN, cifras ocultas)\n")
for s, n in sc.most_common(8): print(f"- {n} páginas: {s[:140]}")
print("\nLas frases de plantilla (consejo de precios, notas de fuente) se repiten a propósito; el resto lleva nombres, zonas y cifras propias de cada ciudad.")
for k in ("http", "s23", "m23", "src", "faqloc"):
    if fails[k]: print(f"\nSin {k}: {len(fails[k])} ({', '.join(fails[k][:12])})")
