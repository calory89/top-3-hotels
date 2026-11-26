"""T12 (26-nov-2026, programada 19:15): altitude, GeoNames population, distance to the coast and land neighbours for every origin city.
Inputs: GeoNames (CC BY 4.0) cities1000.txt + countryInfo.txt in /tmp/gn; Natural Earth 1:10m coastline (public domain) in /tmp/ne.
Match: same rule as regions_build.py (nearest GeoNames place of the same country within 15 km, preferring the same name).
Output: src/generated/geo12.json {"c": {slug: [elevation_m, geonames_population, coast_km]}, "nb": {cc: [neighbour ccs]}, "_src", "_built"}
elevation_m: GeoNames 'elevation' if given, else 'dem' (SRTM3/GTOPO30). coast_km: straight-line distance to the nearest Natural Earth coastline vertex (densified to <= 1 km), one decimal."""
import json, math, unicodedata, collections, datetime, shapefile
norm = lambda s: unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().replace("-", " ").strip()
def km(a, b, c, d):
    r = math.pi / 180
    x = math.sin((c - a) * r / 2) ** 2 + math.cos(a * r) * math.cos(c * r) * math.sin((d - b) * r / 2) ** 2
    return 12742 * math.asin(math.sqrt(min(1, x)))
nb = {}
for l in open("/tmp/gn/countryInfo.txt", encoding="utf-8"):
    if l.startswith("#"): continue
    f = l.rstrip("\n").split("\t")
    if len(f) > 17: nb[f[0]] = [x for x in f[17].split(",") if x]
by = collections.defaultdict(list)
for l in open("/tmp/gn/cities1000.txt", encoding="utf-8"):
    f = l.rstrip("\n").split("\t")
    el = f[15].strip(); dem = f[16].strip()
    elev = int(el) if el.lstrip("-").isdigit() else (int(dem) if dem.lstrip("-").isdigit() and int(dem) > -1000 else None)
    by[f[8]].append((float(f[4]), float(f[5]), norm(f[1]), norm(f[2]), {norm(x) for x in f[3].split(",") if x}, int(f[14] or 0), elev))
# coastline vertices on a 0.5 degree grid
grid = collections.defaultdict(list)
for shp in shapefile.Reader("/tmp/ne/ne_10m_coastline.shp").shapes():
    pts = shp.points
    for i in range(len(pts)):
        x0, y0 = pts[i]
        grid[(int(math.floor(y0 * 2)), int(math.floor(x0 * 2)))].append((y0, x0))
        if i + 1 < len(pts):
            x1, y1 = pts[i + 1]
            n = int(km(y0, x0, y1, x1)) + 1
            for k in range(1, n):
                y, x = y0 + (y1 - y0) * k / n, x0 + (x1 - x0) * k / n
                grid[(int(math.floor(y * 2)), int(math.floor(x * 2)))].append((y, x))
def coast(la, lo):
    gy, gx = int(math.floor(la * 2)), int(math.floor(lo * 2))
    for R in (1, 2, 4, 8):
        best = None
        for dy in range(-R, R + 1):
            for dx in range(-R, R + 1):
                for y, x in grid.get((gy + dy, gx + dx), ()):
                    d = km(la, lo, y, x)
                    if best is None or d < best: best = d
        if best is not None and best <= R * 25: return round(best, 1)
    return None
cities = json.load(open("src/generated/seo-data.json"))["cities"]
out = {}
for c in cities:
    cc = c.get("cc"); n = norm(c["city"]); best = None
    for la, lo, nm, asc, alts, pop, elev in by.get(cc or "", []):
        d = km(c["lat"], c["lng"], la, lo)
        if d > 15: continue
        s = d - (20 if n in (nm, asc) or n in alts else 0) - min(pop, 5_000_000) / 1_000_000
        if best is None or s < best[0]: best = (s, pop, elev)
    out[c["slug"]] = [best[2] if best else None, best[1] if best else None, coast(c["lat"], c["lng"])]
json.dump({"c": out, "nb": {cc: nb.get(cc, []) for cc in {c.get("cc") for c in cities if c.get("cc")}}, "_src": "GeoNames (CC BY 4.0): cities1000 elevation/dem/population, countryInfo neighbours; Natural Earth 1:10m coastline (public domain)", "_built": datetime.date.today().isoformat()}, open("src/generated/geo12.json", "w"), separators=(",", ":"))
print("cities", len(out), "with elev", sum(1 for v in out.values() if v[0] is not None), ">800m", sum(1 for v in out.values() if (v[0] or 0) > 800), "coast<2km", sum(1 for v in out.values() if v[2] is not None and v[2] < 2))
