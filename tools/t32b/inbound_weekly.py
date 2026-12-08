"""T32.29 (8-dic-2026): informe semanal de enlaces entrantes (en vivo, sin rastrear las 30.000 páginas).
Lee los hubs en inglés (destinations, regiones, países, continentes, listas, rankings) con 2 s entre peticiones,
cuenta desde cuántos hubs se enlaza cada ciudad y escribe en el resumen del job las ciudades de las 300 con más demanda
(docs/tandas/t23-ciudades.txt) que reciben menos enlaces. Uso: python3 tools/t32b/inbound_weekly.py [base]"""
import re, sys, os, time, json, urllib.request, collections
B = sys.argv[1] if len(sys.argv) > 1 else "https://www.top3hotels.com"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/124 Safari/537.36 top3-inbound-report"}
LIVE = not B.startswith("http://localhost")
def get(p):
    for _ in range(3):
        try:
            if LIVE: time.sleep(2)
            return urllib.request.urlopen(urllib.request.Request(B + p, headers=UA), timeout=60).read().decode("utf8", "replace")
        except Exception: time.sleep(5)
    return ""
locs = [re.sub(r"^https://www\.top3hotels\.com", "", x) for x in re.findall(r"<loc>([^<]+)", get("/sitemap-en.xml"))]
cities = {x for x in locs if re.fullmatch(r"/[a-z0-9-]+", x)}
hubs = [x for x in locs if re.match(r"^/(country|continent|regions|lists|coastal-cities|islands|hotels-by-price|best-value)(/|$)", x)] + ["/destinations", "/cheap-cities", "/awards", "/budget"]
here = os.path.dirname(os.path.abspath(__file__))
top = [l.strip() for l in open(os.path.join(here, "..", "..", "docs", "tandas", "t23-ciudades.txt")) if l.strip()]
inb = collections.Counter()
for h in hubs:
    html = get(h)
    m = html.split("<main", 1)[-1].split("</main>")[0]
    for c in set(re.findall(r'href="(/[a-z0-9-]+)"', m)) & cities: inb[c] += 1
rows = sorted(((inb["/" + c], c) for c in top if "/" + c in cities))
low = rows[:25]
md = [f"## Enlaces entrantes desde hubs ({len(hubs)} hubs en inglés, {len(cities)} ciudades)", "",
      f"- Mediana de las 300 con más demanda: {rows[len(rows)//2][0] if rows else 0} hubs; ciudades sin ningún hub: {sum(1 for c in cities if inb[c] == 0)}", "",
      "| Ciudad (top 300) | Hubs que la enlazan |", "|---|---|"] + [f"| {c} | {n} |" for n, c in low]
txt = "\n".join(md) + "\n"
print(txt)
if os.environ.get("GITHUB_STEP_SUMMARY"): open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(txt)
json.dump({"hubs": len(hubs), "low": low, "zero": sorted(c for c in cities if inb[c] == 0)[:100]}, open("inbound.json", "w"))
