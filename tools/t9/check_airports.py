"""T9.49: check the nearest-airport data (src/generated/city4.json) against OurAirports.
For 30 random cities (seed 9) plus the whole set: IATA exists in OurAirports, name matches, distance from the city centre,
and whether a medium airport with scheduled service is much closer (a hint that the 'large only' rule picks a far airport).
Usage: python3 tools/t9/check_airports.py /path/to/ourairports/airports.csv > docs/tandas/t9-aeropuertos.md"""
import csv, json, math, random, sys

c4 = json.load(open("src/generated/city4.json"))["airports"]
cities = {c["id"]: c for c in json.load(open("src/generated/seo-data.json"))["cities"]}
oa = {}
med = []
for r in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    if r["iata_code"]:
        oa[r["iata_code"]] = r
        if r["type"] == "medium_airport" and r["scheduled_service"] == "yes":
            med.append((float(r["latitude_deg"]), float(r["longitude_deg"]), r["iata_code"], r["name"]))


def km(a, b, c, d):
    r = math.radians
    x = math.sin(r(c - a) / 2) ** 2 + math.cos(r(a)) * math.cos(r(c)) * math.sin(r(d - b) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(x))


rows, far, closer, bad = [], 0, [], []
for cid, a in c4.items():
    c = cities.get(cid)
    if not c:
        continue
    o = oa.get(a["i"])
    if not o or o["name"] != a["n"]:
        bad.append((cid, a["i"]))
    d = km(c["lat"], c["lng"], a["la"], a["lo"])
    far += d > 60
    m = min(med, key=lambda p: km(c["lat"], c["lng"], p[0], p[1]))
    dm = km(c["lat"], c["lng"], m[0], m[1])
    if dm < d / 2 and d > 40:
        closer.append((cid, a["i"], round(d), m[2], round(dm)))
    rows.append((cid, a["i"], a["n"], round(d)))
random.seed(9)
print("# T9.49: comprobación de aeropuertos (26-nov-2026)\n")
print(f"Fuente: OurAirports (dominio público), regla T9.1 (grande a 50 km o menos; si no, el más cercano grande o mediano con vuelos regulares a 120 km o menos); {len(c4)} ciudades con aeropuerto. Antes de T9.1 eran 1.153 ciudades, solo aeropuertos grandes.\n")
print(f"- IATA inexistente o nombre distinto en OurAirports: {len(bad)}")
print(f"- Aeropuerto principal a más de 60 km del centro: {far}")
print(f"- Ciudades con un aeropuerto mediano con vuelos regulares a menos de la mitad de distancia (y el grande a más de 40 km): {len(closer)}\n")
print("## Muestra de 30 ciudades al azar\n\n| Ciudad | IATA | Aeropuerto | km en línea recta |\n|---|---|---|---|")
for cid, i, n, d in random.sample(rows, 30):
    print(f"| {cid} | {i} | {n} | {d} |")
print("\n## Ciudades con un aeropuerto mediano mucho más cerca (primeras 40)\n\n| Ciudad | Grande | km | Mediano | km |\n|---|---|---|---|---|")
for x in sorted(closer, key=lambda x: -x[2])[:40]:
    print("| " + " | ".join(map(str, x)) + " |")
print("\nDecisión: en estos casos el aeropuerto grande está a 50 km o menos y la regla lo mantiene a propósito (más vuelos); el mediano más cercano queda para las futuras páginas de aeropuerto de la tanda 9.")
