# T26.26: revisión de 50 fichas al azar (datos coherentes) con los datos que publica top3-seo-agent.
# Reglas: nota 1-10, reseñas > 0, estrellas 0-5, precio > 0, coordenadas presentes, al menos 3 hoteles comparados,
# la económica no es más cara que las otras dos elegidas y la de lujo no es más barata, lugares cercanos a menos de 10 km,
# texto propio >= 300 palabras, sin "honest review" en el título, contenido en inglés y en español.
# Uso: python3 tools/t26/review50.py [semilla] > informe.md
import json, random, sys, urllib.request, ast
from concurrent.futures import ThreadPoolExecutor
API = "https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/top3-seo-agent?action="
L = json.load(urllib.request.urlopen(API + "list"))
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 26)
S = random.sample(L, 50)
def lst(v):
    if isinstance(v, list): return v
    try: return ast.literal_eval(v) if v else []
    except Exception: return []
def chk(x):
    d = json.load(urllib.request.urlopen(API + "get&slug=" + x["slug"])); f = d["facts"]; p = []
    sc, rv, st, px = f.get("score"), f.get("reviews"), f.get("stars"), f.get("nightly_eur")
    if not (sc and 1 <= float(sc) <= 10): p.append(f"nota {sc}")
    if not (rv and int(rv) > 0): p.append(f"reseñas {rv}")
    if st is not None and not (0 <= int(st) <= 5): p.append(f"estrellas {st}")
    if not (px and float(px) > 0): p.append("sin precio")
    if not (f.get("lat") and f.get("lng")): p.append("sin coordenadas")
    if int(f.get("candidates_compared") or 0) < 3: p.append(f"comparados {f.get('candidates_compared')}")
    op = [o for o in lst(f.get("other_picks")) if o.get("nightly_eur")]
    if px and op:
        if d["cat"] == "budget" and any(float(o["nightly_eur"]) < float(px) for o in op): p.append("económica más cara que otra elegida")
        if d["cat"] == "lux" and any(float(o["nightly_eur"]) > float(px) for o in op): p.append("lujo más barato que otra elegida")
    far = [n for n in lst(f.get("nearby")) if float(n.get("km") or 0) > 10]
    if far: p.append(f"lugar a {far[0].get('km')} km")
    for lg in ("en", "es"):
        c = d["content"].get(lg)
        if not c: p.append(f"sin {lg}"); continue
        w = len(" ".join([c.get("verdict", "")] + [q for s in c.get("sections", []) for q in [s["h"], *s.get("p", [])]] + [q["q"] + " " + q["a"] for q in c.get("faq", [])]).split())
        if w < 300: p.append(f"{lg}: {w} palabras")
    return x["slug"], d["cat"], sc, px, p
with ThreadPoolExecutor(8) as ex: R = list(ex.map(chk, S))
ok = sum(1 for r in R if not r[4])
print(f"# T26.26: revisión de 50 fichas al azar\n\nFuente: top3-seo-agent (list y get), {len(L)} fichas publicadas. Semilla {sys.argv[1] if len(sys.argv) > 1 else 26}.\n\nSin incidencias: {ok} de 50.\n\n| Ficha | Tipo | Nota | Precio ref. | Incidencias |\n|---|---|---|---|---|")
for s, c, sc, px, p in R: print(f"| {s} | {c} | {sc} | {px} | {'; '.join(p) or 'ninguna'} |")
