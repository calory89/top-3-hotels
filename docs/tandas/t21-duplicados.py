#!/usr/bin/env python3
"""T21.4 (ronda 2): casi duplicados entre ciudades del mismo país.

Para cada país, compara el texto del <main> de sus páginas de ciudad (inglés) con tejas de 5 palabras
(similitud de Jaccard) y lista los pares por encima del umbral, y las frases que más se repiten entre ciudades.
Uso: python3 docs/tandas/t21-duplicados.py [--base http://localhost:8787] [--umbral 0.8] [--out docs/tandas/t21/duplicados.json]
"""
import re, json, argparse, itertools, collections, urllib.request, concurrent.futures as cf

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8787")
ap.add_argument("--umbral", type=float, default=0.8)
ap.add_argument("--out", default="docs/tandas/t21/duplicados.json")
A = ap.parse_args()
get = lambda p: urllib.request.urlopen(A.base + p, timeout=120).read().decode("utf8", "replace")
cities = json.loads(get("/api/cities.json"))
by = collections.defaultdict(list)
for slug, name, country, *_ in cities:
    by[country].append(slug)


def text(slug):
    h = get("/" + slug)
    m = re.search(r"<main[^>]*>(.*)</main>", h, re.S)
    t = re.sub(r"<(script|style|svg|nav)\b.*?</\1>", " ", m.group(1) if m else h, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    return slug, re.findall(r"[^\W\d_]+", t.lower())


with cf.ThreadPoolExecutor(8) as ex:
    T = dict(ex.map(text, [s for v in by.values() if len(v) > 1 for s in v]))
sh = {s: {" ".join(w[i : i + 5]) for i in range(len(w) - 4)} for s, w in T.items()}
pairs, sims = [], []
for country, v in by.items():
    for a, b in itertools.combinations([x for x in v if x in sh], 2):
        j = len(sh[a] & sh[b]) / max(1, len(sh[a] | sh[b]))
        sims.append(j)
        if j >= A.umbral:
            pairs.append((round(j, 3), country, a, b))
# shingles shared by most cities = template blocks
cnt = collections.Counter(x for s in sh.values() for x in s)
common = [x for x, n in cnt.most_common(40)]
sims.sort()
out = {
    "ciudades": len(sh),
    "pares_mismo_pais": len(sims),
    "similitud_mediana": round(sims[len(sims) // 2], 3) if sims else 0,
    "similitud_p95": round(sims[int(len(sims) * 0.95)], 3) if sims else 0,
    "similitud_max": round(sims[-1], 3) if sims else 0,
    "pares_sobre_umbral": sorted(pairs, reverse=True)[:100],
    "n_pares_sobre_umbral": len(pairs),
    "tejas_mas_comunes": common,
}
json.dump(out, open(A.out, "w"), ensure_ascii=False, indent=1)
print({k: v for k, v in out.items() if k != "tejas_mas_comunes"})
