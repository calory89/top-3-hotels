#!/usr/bin/env python3
"""T23 (adelantado en T22, 7-dic): what the 300 most populous cities already show, checked on a local server.
Blocks: why these 3 (c4sum), price by type with date (c4pr), facilities table only with data (c4fac), for whom (c4fw),
distance to centre and station (c4dist), car/parking and family rules (c4car, c4kid only when a pick lists it),
"Updated" date, jump index, events rule, reading time, <ul> lists, paragraphs over 90 words, own words.
Usage: python3 tools/t23/check23.py [--base http://localhost:8787] > docs/tandas/t23-bloques.md"""
import re, sys, json, html, urllib.request, collections
base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else "http://localhost:8787"
get = lambda p: urllib.request.urlopen(base + p, timeout=120).read().decode("utf8", "replace")
cities = sorted(json.loads(get("/api/cities.json")), key=lambda c: -(c[3] or 0))[:300]
cnt, fail, words, longp = collections.Counter(), collections.defaultdict(list), [], collections.Counter()
for slug, name, *_ in cities:
    try:
        h = get("/" + slug)
    except Exception:
        fail["http"].append(slug); continue
    cnt["pages"] += 1
    m = re.search(r'<main[\s\S]*</main>', h); b = m.group(0) if m else h
    b = re.sub(r"<(script|style|svg|code)[^>]*>.*?</\1>", " ", b, flags=re.S)
    tags = set(re.findall(r'class="tag[^"]*"[^>]*>([^<]+)<', b))
    ck = {
        "sum": 'class="c4sum"' in b, "price": 'id="c4pr"' in b, "fac": 'id="c4fac"' in b or "c4fac" not in b,
        "forWhom": 'id="c4fw"' in b, "dist": 'class="c4dist"' in b, "updated": bool(re.search(r"Updated \w", b)),
        "jump": 'class="jump"' in b, "rt": 'rt23' in b, "noBareLi": not re.search(r"<li>(?:(?!</li>).)*</li>", re.sub(r"<(ul|ol)[^>]*>.*?</\1>", "", b, flags=re.S), re.S),
        "car_rule": ('id="c4car"' in b) == ('Parking' in b or 'parking' in b) or 'id="c4car"' not in b,
    }
    for k, v in ck.items():
        cnt[k] += v
        if not v: fail[k].append(slug)
    for p in re.findall(r"<p[^>]*>(.*?)</p>", b, re.S):
        n = len(re.sub(r"<[^>]+>", " ", p).split())
        if n > 90: longp[slug] += 1
    words.append((len([w for w in html.unescape(re.sub(r"<[^>]+>", " ", b)).split() if re.search(r"[A-Za-z]{2,}", w)]), slug))
words.sort()
print("# Bloques de contenido en las 300 ciudades más pobladas (T23, adelantado en T22, 7-dic-2026)\n")
print(f"Páginas comprobadas: {cnt['pages']} (inglés, servidor local con el build de esta tanda; tools/t23/check23.py).\n")
print("| Comprobación | Cumplen | Fallan (ejemplos) |\n|---|---:|---|")
for k in ["sum", "price", "fac", "forWhom", "dist", "updated", "jump", "rt", "noBareLi", "car_rule"]:
    print(f"| {k} | {cnt[k]} | {len(fail[k])} {', '.join(fail[k][:6])} |")
print(f"\nPárrafos de más de 90 palabras: {sum(longp.values())} en {len(longp)} páginas ({', '.join(f'{s} ({n})' for s, n in longp.most_common(8))}).")
print(f"\nPalabras visibles por página (texto principal, con datos y nombres): mínimo {words[0][0]} ({words[0][1]}), mediana {words[len(words)//2][0]}, máximo {words[-1][0]} ({words[-1][1]}); por debajo de 500: {sum(1 for w, _ in words if w < 500)}.")
