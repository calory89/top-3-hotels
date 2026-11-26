"""T9.1: main airport per city with large AND medium airports (OurAirports, public domain, scheduled service, IATA).
Rule: the nearest large airport if it is within 50 km of the centre; otherwise the nearest airport (large or medium)
within 120 km. Updates only the "airports" part of src/generated/city4.json (the ECB rates are left as they are).
Usage: python3 tools/t9/airports_rule.py /path/to/ourairports/airports.csv"""
import csv, json, math, sys

p = "src/generated/city4.json"
c4 = json.load(open(p))
idx = json.load(open("src/generated/seo-data.json"))["cities"]
large, anyap = [], []
for r in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    if r["scheduled_service"] == "yes" and r["iata_code"] and r["type"] in ("large_airport", "medium_airport"):
        x = (float(r["latitude_deg"]), float(r["longitude_deg"]), r["iata_code"], r["name"])
        anyap.append(x)
        if r["type"] == "large_airport":
            large.append(x)


def km(a, b, c, d):
    r = math.radians
    x = math.sin(r(c - a) / 2) ** 2 + math.cos(r(a)) * math.cos(r(c)) * math.sin(r(d - b) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(x))


out, changed = {}, 0
for c in idx:
    bl = min(large, key=lambda q: km(c["lat"], c["lng"], q[0], q[1]))
    best = bl if km(c["lat"], c["lng"], bl[0], bl[1]) <= 50 else min(anyap, key=lambda q: km(c["lat"], c["lng"], q[0], q[1]))
    if km(c["lat"], c["lng"], best[0], best[1]) <= 120:
        out[c["id"]] = {"i": best[2], "n": best[3], "la": round(best[0], 5), "lo": round(best[1], 5)}
        changed += (c4["airports"].get(c["id"]) or {}).get("i") != best[2]
c4["airports"] = out
c4["src"]["airports"] = "OurAirports (public domain): nearest large airport within 50 km, otherwise nearest large or medium airport with scheduled service within 120 km"
json.dump(c4, open(p, "w"), separators=(",", ":"))
print(len(out), "cities with an airport,", changed, "changed")
