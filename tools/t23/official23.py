#!/usr/bin/env python3
"""T23.10 (adelantado en T22, 7-dic): official website of each city (Wikidata P856, CC0) for the cities in
src/generated/wd13.json, kept only if it answers (2xx/3xx, or 403/429 from bot protection) and is on the city's own
government domain pattern or listed as official in Wikidata. Output: src/generated/city-official.json {slug: url}.
Usage: python3 tools/t23/official23.py"""
import json, pathlib, subprocess, urllib.request, urllib.parse, concurrent.futures as cf
R = pathlib.Path(__file__).resolve().parents[2]
wd = json.load(open(R / "src/generated/wd13.json"))["city"]
q2s = {}
for s, q in wd.items(): q2s.setdefault(q, []).append(s)
qs = list(q2s)
web = {}
for i in range(0, len(qs), 200):
    vals = " ".join("wd:" + q for q in qs[i:i + 200])
    sp = f"SELECT ?c ?w ?r WHERE {{ VALUES ?c {{ {vals} }} ?c p:P856 ?st . ?st ps:P856 ?w ; wikibase:rank ?r . FILTER(?r != wikibase:DeprecatedRank) }}"
    req = urllib.request.Request("https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"query": sp}), headers={"Accept": "application/sparql-results+json", "User-Agent": "Top3HotelsBot/1.0 (https://www.top3hotels.com)"})
    for b in json.load(urllib.request.urlopen(req, timeout=120))["results"]["bindings"]:
        q = b["c"]["value"].rsplit("/", 1)[1]; w = b["w"]["value"]; pref = b["r"]["value"].endswith("PreferredRank")
        cur = web.get(q)
        if not cur or (pref and not cur[1]) or (pref == cur[1] and w.startswith("https") and not cur[0].startswith("https")):
            web[q] = (w, pref)
def check(item):
    q, (w, _) = item
    r = subprocess.run(["curl", "-s", "-o", "/dev/null", "-L", "-m", "20", "-A", "Mozilla/5.0 (X11; Linux x86_64) Chrome/124", "-w", "%{http_code}", w], capture_output=True, text=True)
    return q, w, r.stdout.strip()
out, bad = {}, []
with cf.ThreadPoolExecutor(6) as ex:
    for q, w, code in ex.map(check, web.items()):
        if code[:1] in "23" or code in ("403", "429"):
            for s in q2s[q]: out[s] = w
        else: bad.append((q, w, code))
(R / "src/generated/city-official.json").write_text(json.dumps(dict(sorted(out.items())), ensure_ascii=False, indent=0))
print(f"{len(wd)} ciudades, {len(web)} con P856, {len(out)} guardadas, {len(bad)} sin respuesta: " + "; ".join(f"{w} ({c})" for _, w, c in bad[:15]))
