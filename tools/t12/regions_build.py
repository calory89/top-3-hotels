"""T12 (adelantado en T11): region (GeoNames admin1) and continent for every origin city.
Inputs (GeoNames, CC BY 4.0, downloaded to /tmp/gn): cities1000.txt, admin1CodesASCII.txt, countryInfo.txt.
Match: nearest GeoNames place of the same country within 15 km, preferring the same name (ASCII, lower case).
Output: src/generated/regions.json {"c": {slug: [admin1_key]}, "r": {admin1_key: {"n": name, "cc": cc}}, "k": {cc: continent}, "_src": ...}"""
import json, math, unicodedata, collections, sys, datetime
G = sys.argv[1] if len(sys.argv) > 1 else "/tmp/gn"
norm = lambda s: unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().replace("-", " ").strip()
cont = {}
for l in open(f"{G}/countryInfo.txt", encoding="utf-8"):
    if l.startswith("#"): continue
    f = l.rstrip("\n").split("\t")
    if len(f) > 8: cont[f[0]] = f[8]
adm = {}
for l in open(f"{G}/admin1CodesASCII.txt", encoding="utf-8"):
    f = l.rstrip("\n").split("\t")
    adm[f[0]] = f[1]
by = collections.defaultdict(list)
for l in open(f"{G}/cities1000.txt", encoding="utf-8"):
    f = l.rstrip("\n").split("\t")
    by[f[8]].append((float(f[4]), float(f[5]), norm(f[1]), norm(f[2]), {norm(x) for x in f[3].split(",") if x}, f"{f[8]}.{f[10]}", int(f[14] or 0)))
def km(a, b, c, d):
    r = math.pi / 180
    x = math.sin((c - a) * r / 2) ** 2 + math.cos(a * r) * math.cos(c * r) * math.sin((d - b) * r / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))
cities = json.load(open("src/generated/seo-data.json"))["cities"]
out, regs, miss = {}, {}, []
for c in cities:
    cc = c.get("cc")
    if not cc: miss.append(c["slug"]); continue
    n = norm(c["city"])
    best = None
    for la, lo, nm, asc, alts, key, pop in by.get(cc, []):
        d = km(c["lat"], c["lng"], la, lo)
        if d > 15: continue
        score = d - (20 if n in (nm, asc) or n in alts else 0) - min(pop, 5_000_000) / 1_000_000
        if best is None or score < best[0]: best = (score, key)
    if best and best[1] in adm:
        out[c["slug"]] = best[1]
        regs[best[1]] = {"n": adm[best[1]], "cc": cc}
    else:
        miss.append(c["slug"])
json.dump({"c": out, "r": regs, "k": {cc: cont.get(cc, "") for cc in {c.get("cc") for c in cities if c.get("cc")}}, "_src": "GeoNames (CC BY 4.0): cities1000, admin1CodesASCII, countryInfo", "_built": datetime.date.today().isoformat()}, open("src/generated/regions.json", "w"), ensure_ascii=False, separators=(",", ":"))
cnt = collections.Counter(out.values())
print("matched", len(out), "missing", len(miss), miss[:20])
print("regions with >=3 cities", sum(1 for v in cnt.values() if v >= 3))
print([(regs[k]["n"], v) for k, v in cnt.most_common(25)])
