#!/usr/bin/env python3
"""T22.1/T22.31 (ronda 2): "héroe" cities = cities that appear in Google Search Console (docs/gsc-weekly/*.md), either as
a page with impressions or inside a query ("hotel nuuk", "los mejores hoteles de viena"). Re-run every week after the
GSC report: it rebuilds docs/tandas/t22-ciudades-heroe.md and src/generated/gsc-cities.json (sitemap order, T21.6).

With --check it also audits each hero page on a local server (docs/tandas/serve.mjs): breadcrumb (visible and JSON-LD),
country link in the page language, "price checked" date, links to the 3 hotel pages, #budget/#value/#luxury anchors,
title length, visible "Updated" line (T22.27, T22.29, T22.32, T22.37, T22.38, T22.43, T22.44).
Usage: python3 tools/t22/heroes.py [--base http://localhost:8787] [--check]"""
import re, sys, json, glob, unicodedata, collections, pathlib, argparse, urllib.request

R = pathlib.Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8787")
ap.add_argument("--check", action="store_true")
A = ap.parse_args()
get = lambda p: urllib.request.urlopen(A.base + p, timeout=120).read().decode("utf8", "replace")
norm = lambda s: re.sub(r"[^a-z0-9 ]", " ", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()).split()

cities = json.loads(get("/api/cities.json"))  # [slug, name, country, pop]
names = collections.defaultdict(list)
for slug, name, country, *_ in cities:
    names[" ".join(norm(name))].append((slug, country))
# local spellings seen in queries
ALIAS = {"viena": "vienna", "katmandu": "kathmandu", "bahrein": "manama", "nouvelle zelande": "", "casablanca": "casablanca", "reykjavik": "reykjavik"}
LANGW = {"es": {"hoteles", "hotel", "hospedaje", "alojamiento", "mejores", "en", "de"}, "fr": {"hotels", "hôtels", "a"}, "de": {"günstig", "in", "der"}, "da": {"ophold"}}

pages, queries = collections.Counter(), collections.defaultdict(list)
for f in sorted(glob.glob(str(R / "docs/gsc-weekly/2026-*.md"))):
    wk = pathlib.Path(f).stem
    for line in open(f):
        m = re.match(r"^\| (/[a-z0-9/-]*) \| (\d+) \|", line)
        if m:
            p = re.sub(r"^/(es|de|fr|it|pt|da)(?=/|$)", "", m.group(1)) or "/"
            if p.count("/") == 1 and len(p) > 1:
                pages[p[1:]] += int(m.group(2))
            continue
        m = re.match(r"^\| ([^|/]+?) \| (\d+)/(\d+) \| (\d+)/(\d+) \| [^|]* \| ([0-9.–-]+) \|", line)  # 30-nov format
        q = None
        if m:
            q, imp, pos, clk = m.group(1), int(m.group(4)) + int(m.group(5)), m.group(6), int(m.group(2)) + int(m.group(3))
        else:
            m = re.match(r"^\| ([^|/]+?) \| (\d+) \| (\d+) \| [^|]* \| (\d+) \| (\d+) \| ([0-9.–-]+) \| ([0-9.–-]+) \|", line)  # 23-nov format
            if m:
                q, imp, pos, clk = m.group(1), int(m.group(2)) + int(m.group(3)), m.group(6) if m.group(6) not in "–-" else m.group(7), int(m.group(4)) + int(m.group(5))
        if not q or q.lower() in ("consulta", "query"):
            continue
        w = norm(q)
        txt = " ".join(w)
        for a, b in ALIAS.items():
            txt = re.sub(rf"\b{a}\b", b, txt)
        hit = None
        for n in sorted(names, key=len, reverse=True):
            if n and re.search(rf"\b{re.escape(n)}\b", txt):
                hit = n
                break
        if hit:
            lang = "es" if {"hoteles", "hospedaje", "alojamiento", "mejores"} & set(w) else "fr" if "hôtels" in q.lower() or "à" in q else "da" if "ophold" in w else "de" if "günstig" in w else "ar" if re.search(r"[؀-ۿ]", q) else "en"
            for slug, country in names[hit]:
                queries[slug].append({"q": q, "impr": imp, "pos": pos, "lang": lang, "week": wk, "clicks": clk})
heroes = sorted(set(pages) | set(queries), key=lambda s: -(pages[s] + sum(x["impr"] for x in queries[s])))
slugset = {c[0] for c in cities}
heroes = [s for s in heroes if s in slugset]
(R / "src/generated/gsc-cities.json").write_text(json.dumps(heroes))
info = {c[0]: c for c in cities}
L = [f"# Ciudades héroe (T22.1), generado por tools/t22/heroes.py", "",
     f"{len(heroes)} ciudades con impresiones en Search Console en los informes de docs/gsc-weekly ({', '.join(pathlib.Path(f).stem for f in sorted(glob.glob(str(R / 'docs/gsc-weekly/2026-*.md'))))}).",
     "Los informes solo traen las páginas que perdieron o ganaron impresiones y las 20+20 consultas que más se movieron, así que la lista no llega a 150: crece cada semana al volver a ejecutar el script.", "",
     "| Ciudad | País | Impr. página | Impr. consultas | Clics | CTR | Consultas (idioma, posición) |", "|---|---|---:|---:|---:|---:|---|"]
for s in heroes:
    qs = "; ".join(f"{x['q']} ({x['lang']}, {x['pos']})" for x in queries[s][:4])
    qi = sum(x["impr"] for x in queries[s]); qc = sum(x["clicks"] for x in queries[s])
    L.append(f"| [{info[s][1]}](/{s}) | {info[s][2]} | {pages[s]} | {qi} | {qc} | {(f'{100*qc/qi:.1f} %' if qi else '–')} | {qs} |")
out = "\n".join(L) + "\n"
# T22.2/T22.3/T22.10/T22.14 (7-dic): real queries per hero for titles, first paragraph, meta and FAQ (src/seo/t22.ts).
# One entry per (language, query), best (lowest) position first; queries without a hotel word or with digits other than "3 star" are left out.
HW = re.compile(r"\b(hotels?|hoteles|hôtels?|hoteller|hospedaje|alojamiento|ophold|accommodation|unterkunft|wellnesshotel)\b", re.I)
hq = {}
for s in heroes:
    best = {}
    for x in queries[s]:
        ql = x["q"].strip().lower()
        if not HW.search(ql) or (re.search(r"\d", ql) and not re.search(r"\b[345] star", ql)):
            continue
        p = float(x["pos"]) if re.match(r"^[0-9.]+$", x["pos"]) else 999
        k = (x["lang"], ql)
        o = best.get(k, (999, 0))
        best[k] = (min(o[0], p), o[1] + x["impr"])
    if best:
        hq[s] = [{"l": l, "q": q, "p": p, "i": i} for (l, q), (p, i) in sorted(best.items(), key=lambda kv: (kv[1][0], -kv[1][1]))]
(R / "src/generated/gsc-hero-q.json").write_text(json.dumps(hq, ensure_ascii=False))
if A.check:
    rows, bad = [], collections.Counter()
    for s in heroes:
        for pre in ("", "/es"):
            h = get(f"{pre}/{s}")
            t = re.search(r"<title>(.*?)</title>", h, re.S).group(1)
            ck = {
                "migas": 'class="crumbs"' in h and '"BreadcrumbList"' in h,
                "pais_idioma": bool(re.search(rf'href="{pre}/country/[a-z-]+"', h)),
                "precio_fechado": bool(re.search(r"(checked|comprobado|revisado)[^<]{0,40}20\d\d", h, re.I)),
                "fichas_hotel": len(set(re.findall(rf'href="{pre}/hotel/([a-z0-9-]+)"', h))) >= 3,
                "anclas": all(f'id="{a}"' in h for a in ("budget", "value", "luxury")),
                "titulo_30": len(re.sub(r"&amp;", "&", t)) >= 30,
                "actualizado": bool(re.search(r"(Updated|Actualizado) ", h)),
            }
            for k, v in ck.items():
                bad[k] += not v
            rows.append((pre + "/" + s, ck))
    out += f"\n## Comprobación de las páginas (local, {len(rows)} páginas EN y ES)\n\n| Comprobación | Fallan |\n|---|---:|\n" + "".join(f"| {k} | {bad[k]} |\n" for k in rows[0][1]) + "\nFallos: " + ", ".join(f"{p} ({', '.join(k for k, v in ck.items() if not v)})" for p, ck in rows if not all(ck.values()))[:3000] + "\n"
(R / "docs/tandas/t22-ciudades-heroe.md").write_text(out)
print(out[-2500:])
