"""Cities without a usable Wikipedia link: wbsearchentities by English name, accepted only when the
Wikidata item has the exact English label AND its country (P17) has our country's English name."""
import json, re, sys, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent.parent; RAW = ROOT / "data/city-names"
UA = {"user-agent": "Top3HotelsNames/1.0 (https://www.top3hotels.com/contact)"}
def norm(s): return re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()).strip()
def api(params):
    q = urllib.parse.urlencode({**params, "format": "json"})
    for a in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request("https://www.wikidata.org/w/api.php?" + q, headers=UA), timeout=60))
        except Exception as e: print("retry", e, file=sys.stderr); time.sleep(5 * (a + 1))
    return {}
cities = json.load(open(ROOT / "src/generated/seo-data.json"))["cities"]
wd = json.load(open(RAW / "wd.json"))
names = json.load(open(ROOT / "src/generated/city-names.json"))
todo = [c for c in cities if c["id"] not in wd or c["id"] not in names and norm((wd.get(c["id"], {}).get("labels") or {}).get("en", "")) != norm(c["city"])]
print("todo", len(todo), file=sys.stderr)
CACHE = RAW / "search-cache.json"
cand = json.load(open(CACHE)) if CACHE.exists() else {}
todo.sort(key=lambda c: -c.get("pop", 0))  # most important cities first
for n, c in enumerate(todo):
    if c["id"] in cand: continue
    j = api({"action": "wbsearchentities", "search": c["city"].replace("’", "'"), "language": "en", "type": "item", "limit": "5"})
    cand[c["id"]] = [r["id"] for r in j.get("search", [])]
    if n % 10 == 0:
        json.dump(cand, open(CACHE, "w")); print("searched", n, flush=True)
    time.sleep(1.2)
json.dump(cand, open(CACHE, "w"))
allq = sorted({q for v in cand.values() for q in v}); ent = {}
for i in range(0, len(allq), 50):
    j = api({"action": "wbgetentities", "ids": "|".join(allq[i:i + 50]), "props": "labels|claims", "languages": "en|es|de|fr|it|pt|da"})
    for q, e in j.get("entities", {}).items():
        ent[q] = {"labels": {l: x["value"] for l, x in e.get("labels", {}).items()}, "p17": [s["mainsnak"].get("datavalue", {}).get("value", {}).get("id") for s in e.get("claims", {}).get("P17", [])]}
    time.sleep(1)
cq = sorted({p for e in ent.values() for p in e["p17"] if p}); cl = {}
for i in range(0, len(cq), 50):
    j = api({"action": "wbgetentities", "ids": "|".join(cq[i:i + 50]), "props": "labels", "languages": "en"})
    for q, e in j.get("entities", {}).items(): cl[q] = e.get("labels", {}).get("en", {}).get("value", "")
ALIAS = {"united states": "united states of america", "czechia": "czech republic", "trkiye": "turkey", "turkiye": "turkey", "hongkong": "people s republic of china", "macau": "people s republic of china", "south korea": "south korea", "russia": "russia", "vietnam": "vietnam", "uk": "united kingdom"}
out = {}
for c in todo:
    want = norm(c["country"]); want2 = ALIAS.get(want, want)
    for q in cand[c["id"]]:
        e = ent.get(q)
        if not e or norm(e["labels"].get("en", "")) != norm(c["city"]): continue
        cs = {norm(cl.get(p, "")) for p in e["p17"]}
        if want in cs or want2 in cs or (want == "czech republic" and "czech republic" in cs) :
            out[c["id"]] = {"qid": q, "labels": e["labels"]}; break
prev = json.load(open(RAW / "search.json")) if (RAW / "search.json").exists() else {}
out = {**prev, **out}  # keep earlier matches when a run loses some to rate limits
json.dump(out, open(RAW / "search.json", "w"), ensure_ascii=False)
print("found", len(out), "of", len(todo))
