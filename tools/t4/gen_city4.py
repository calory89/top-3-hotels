"""T4.37 / T4.42: nearest large airport per city (OurAirports, public domain) and ECB reference rates.
Usage: python3 tools/t4/gen_city4.py airports.csv eurofxref-daily.xml"""
import csv, json, math, re, sys
ap_csv, ecb_xml = sys.argv[1], sys.argv[2]
idx = json.load(open('src/generated/seo-data.json'))['cities']
aps = []
for r in csv.DictReader(open(ap_csv, encoding='utf-8')):
    if r['type'] == 'large_airport' and r['scheduled_service'] == 'yes' and r['iata_code']:
        aps.append((float(r['latitude_deg']), float(r['longitude_deg']), r['iata_code'], r['name']))
def km(a, b, c, d):
    r = math.radians
    x = math.sin(r(c - a) / 2) ** 2 + math.cos(r(a)) * math.cos(r(c)) * math.sin(r(d - b) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(x))
out = {}
for c in idx:
    best = min(aps, key=lambda p: km(c['lat'], c['lng'], p[0], p[1]))
    d = km(c['lat'], c['lng'], best[0], best[1])
    if d <= 120:
        out[c['id']] = {'i': best[2], 'n': best[3], 'la': round(best[0], 5), 'lo': round(best[1], 5)}
x = open(ecb_xml).read()
day = re.search(r"time='(\d{4}-\d{2}-\d{2})'", x).group(1)
rates = {m[0]: float(m[1]) for m in re.findall(r"currency='([A-Z]{3})' rate='([0-9.]+)'", x)}
json.dump({'airports': out, 'ecb': {'date': day, 'rates': rates}, 'src': {'airports': 'OurAirports (public domain), large airports with scheduled service', 'ecb': 'European Central Bank euro foreign exchange reference rates'}}, open('src/generated/city4.json', 'w'), separators=(',', ':'))
print(len(out), 'cities with airport;', day, len(rates), 'rates')
