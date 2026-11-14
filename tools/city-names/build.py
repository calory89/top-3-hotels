"""Localized city names for top3hotels (14-nov-2026).

Sources (no paid data, nothing invented):
  1. ll.py: each city's English Wikipedia page (city-extras hero.page) -> Wikidata id
  2. sp.py: cities without that page -> Wikidata SPARQL by English label + ISO country (human settlements only)
  3. wd.py / this script: Wikidata labels in es, de, fr, it, pt, da
Safety: a label is kept only when the Wikidata English label matches our English city name
(accents and punctuation ignored, or one contains the other), so a wrong article never renames a city.
Output: src/generated/city-names.json {id: {lang: name}} with only names that differ from English.
Run from tools/city-names/ after the three fetch scripts: python3 build.py
"""
import json, re, sys, unicodedata, urllib.parse, urllib.request, time
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
RAW = ROOT / "data/city-names"
LANGS = ["es", "de", "fr", "it", "pt", "da"]
ADMIN = re.compile(r"(?i)pr[aäé]fe(c|k|t)tur|prefe(c|i)t|provin|county|kommune|landkreis|district|distrito|gouvernement|governorate|regione|region\b|municip")
UA = {"user-agent": "Top3HotelsNames/1.0 (https://www.top3hotels.com/contact)"}

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def fetch_labels(qids):
    out = {}
    for i in range(0, len(qids), 50):
        q = urllib.parse.urlencode({"action": "wbgetentities", "ids": "|".join(qids[i:i + 50]), "props": "labels", "languages": "en|" + "|".join(LANGS), "format": "json"})
        for a in range(6):
            try:
                j = json.load(urllib.request.urlopen(urllib.request.Request("https://www.wikidata.org/w/api.php?" + q, headers=UA), timeout=60)); break
            except Exception as e:
                print("retry", e, file=sys.stderr); time.sleep(6 * (a + 1))
        for qid, e in j.get("entities", {}).items():
            out[qid] = {l: x["value"] for l, x in e.get("labels", {}).items()}
        time.sleep(1.2)
    return out

cities = json.load(open(ROOT / "src/generated/seo-data.json"))["cities"]
wd = json.load(open(RAW / "wd.json"))
sp = json.load(open(RAW / "sp.json")) if (RAW / "sp.json").exists() else {}
extra = fetch_labels(sorted(set(sp.values()) - {v["qid"] for v in wd.values()})) if sp else {}
labels = {cid: v.get("labels", {}) for cid, v in wd.items()}
for cid, qid in sp.items():
    if cid not in labels and qid in extra:
        labels[cid] = extra[qid]

# search.py results (exact English label + same country) replace missing or mismatching links
srch = json.load(open(RAW / "search.json")) if (RAW / "search.json").exists() else {}
for cid, v in srch.items():
    lab = labels.get(cid)
    if not lab or norm(lab.get("en", "")) != norm(next((c["city"] for c in cities if c["id"] == cid), "")):
        labels[cid] = v["labels"]
result, skipped = {}, []
for c in cities:
    lab = labels.get(c["id"])
    if not lab:
        continue
    en, ours = norm(lab.get("en", "")), norm(c["city"])
    # exact match, or the same name plus a disambiguation ("Cordoba, Veracruz"); "Fukuoka Prefecture" is rejected
    if not en or not (en == ours or en.split(" ")[: len(ours.split(" "))] == ours.split(" ") and lab.get("en", "").startswith(lab.get("en", "").split(",")[0]) and "," in lab.get("en", "") or ours.startswith(en + " ")):
        skipped.append((c["id"], c["city"], lab.get("en")))
        continue
    names = {}
    for L in LANGS:
        v = lab.get(L)
        if v and v != c["city"] and len(v) <= 40 and "(" not in v and v[:1].isupper() and not ADMIN.search(v):
            names[L] = v
    if names:
        result[c["id"]] = names
json.dump(result, open(ROOT / "src/generated/city-names.json", "w"), ensure_ascii=False, sort_keys=True, indent=0)
print("cities with labels", len(labels), "localized", len(result), "skipped (name mismatch)", len(skipped))
for s in skipped[:40]:
    print("  skip", s)
