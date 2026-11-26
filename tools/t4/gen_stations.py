"""T4.36: nearest railway station to each pick (OpenStreetMap via Overpass, ODbL). Top N cities by popularity.
Writes src/generated/stations.json {cityId: {hotelName: [stationName, km]}}"""
import json, math, sys, time, urllib.request, urllib.parse, subprocess
N = int(sys.argv[1]) if len(sys.argv) > 1 else 100
idx = json.load(open('src/generated/seo-data.json'))['cities']
idx = sorted(idx, key=lambda c: -(c.get('pop') or 0))[:N]
# hotel coordinates from the built catalogue (dumped by node helper)
hot = json.load(open(sys.argv[2]))
def km(a, b, c, d):
    r = math.radians
    x = math.sin(r(c - a) / 2) ** 2 + math.cos(r(a)) * math.cos(r(c)) * math.sin(r(d - b) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(x))
out = {}
try: out = json.load(open('src/generated/stations.json'))
except Exception: pass
for c in idx:
    if c['id'] in out or c['id'] not in hot: continue
    pts = hot[c['id']]
    q = '[out:json][timeout:60];(' + ''.join(f'node["railway"="station"]["name"](around:4000,{p[1]},{p[2]});' for p in pts) + ');out tags center;'
    for attempt in range(3):
        try:
            req = urllib.request.Request('https://overpass-api.de/api/interpreter', data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'top3hotels-data/1.0'})
            els = json.load(urllib.request.urlopen(req, timeout=90))['elements']; break
        except Exception as e:
            print('retry', c['id'], e, flush=True); time.sleep(10); els = None
    if els is None: continue
    res = {}
    for name, la, lo in pts:
        best = min(((e['tags'].get('name'), km(la, lo, e['lat'], e['lon'])) for e in els if 'lat' in e), key=lambda x: x[1], default=None)
        if best and best[1] <= 4: res[name] = [best[0], round(best[1], 1)]
    out[c['id']] = res
    json.dump(out, open('src/generated/stations.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(c['id'], len(els), flush=True); time.sleep(2)
print('cities', len(out), 'with data', sum(1 for v in out.values() if v))
