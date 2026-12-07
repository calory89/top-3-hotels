#!/usr/bin/env python3
"""T22.34/T22.35: spelling of the hero pages (EN and ES) with pyspellchecker. Only lowercase words of the visible text
are checked (hotel names, places and guest quotes in capitals are proper nouns); quotes from guests are skipped.
Usage: python3 tools/t22/spell22.py [--base http://localhost:8787]"""
import re, sys, json, html, pathlib, collections, urllib.request
from spellchecker import SpellChecker
R = pathlib.Path(__file__).resolve().parents[2]
base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else "http://localhost:8787"
heroes = json.load(open(R / "src/generated/gsc-cities.json"))
OK = set("booking.com top3hotels wifi km min mi airbnb spa hotels hoteles wikimedia commons wikidata geonames ourairports nasa".split())
out = {}
for L, pre in (("en", ""), ("es", "/es")):
    sp = SpellChecker(language=L)
    miss = collections.Counter(); where = collections.defaultdict(set)
    for s in heroes:
        h = urllib.request.urlopen(f"{base}{pre}/{s}", timeout=120).read().decode("utf8", "replace")
        b = re.sub(r"<(script|style|code|svg)[^>]*>.*?</\1>", " ", h, flags=re.S)
        b = re.sub(r'<div class="gs[^"]*".*?</div>|“[^”]*”|"[^"]*"', " ", b, flags=re.S)  # guest quotes are Booking.com text
        t = html.unescape(re.sub(r"<[^>]+>", " ", b))
        for w in re.findall(r"(?<![\w@./-])[a-záéíóúñü]{3,}(?![\w@./-])", t):
            if w in OK: continue
            if sp.unknown([w]):
                miss[w] += 1; where[w].add(pre + "/" + s)
    out[L] = [(w, n, sorted(where[w])[:3]) for w, n in miss.most_common(60)]
print(json.dumps(out, ensure_ascii=False, indent=0))
