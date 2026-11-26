"""T7.6: local names of the sights used by /near/* pages, from Wikidata (CC0).
Sight names in city-extras.json are English Wikipedia titles; Wikidata maps each enwiki title to its item
and the item's label in de, fr, it, pt and da. No label -> the page keeps the stored name.
Output: src/generated/sights-i18n.json  {"Colosseum": {"de": "Kolosseum", ...}, ...}"""
import json, pathlib, time, urllib.parse, urllib.request

R = pathlib.Path(__file__).resolve().parents[2]
ex = json.load(open(R / "src/generated/city-extras.json"))
names = sorted({s["name"] for c in ex.values() for s in (c.get("sights") or []) if s.get("name")})
LS = ["de", "fr", "it", "pt", "da"]
out = {}
UA = "Top3HotelsBot/1.1 (https://www.top3hotels.com)"
for i in range(0, len(names), 50):
    chunk = names[i:i + 50]
    q = urllib.parse.urlencode({"action": "wbgetentities", "sites": "enwiki", "titles": "|".join(chunk), "props": "labels|sitelinks", "languages": "|".join(LS), "sitefilter": "enwiki", "format": "json"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request("https://www.wikidata.org/w/api.php?" + q, headers={"user-agent": UA}), timeout=60) as r:
                d = json.load(r)
            break
        except Exception as e:  # noqa
            time.sleep(3)
    else:
        continue
    for ent in (d.get("entities") or {}).values():
        t = ((ent.get("sitelinks") or {}).get("enwiki") or {}).get("title")
        if not t or t not in chunk:
            continue
        lab = {l: v["value"] for l, v in (ent.get("labels") or {}).items() if l in LS and v.get("value") and v["value"] != t}
        if lab:
            out[t] = lab
    time.sleep(0.5)
json.dump(out, open(R / "src/generated/sights-i18n.json", "w"), ensure_ascii=False, sort_keys=True)
print(len(names), "names,", len(out), "with at least one local label")
