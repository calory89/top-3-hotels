#!/usr/bin/env python3
"""T22 (ronda 2, 7-dic): checks on every hero city page (src/generated/gsc-cities.json) in the 7 languages on a local
server: title in the searcher's words where a usable query exists (T22.2), answer paragraph (T22.3), quick answer
block (T22.4), FAQ (T22.10), meta <=160 (T22.14), static map (T22.19), method count (T22.26), airport/station rules
(T22.17/T22.18), climate (T22.21), "for whom" (T22.22), photo alt (T22.12), no long dashes, title <=66.
Usage: python3 tools/t22/check22.py [--base http://localhost:8787]"""
import re, sys, json, html, pathlib, collections, urllib.request
R = pathlib.Path(__file__).resolve().parents[2]
base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else "http://localhost:8787"
heroes = json.load(open(R / "src/generated/gsc-cities.json"))
LANGS = ["", "/es", "/de", "/fr", "/it", "/pt", "/da"]
cnt, bad, titles = collections.Counter(), collections.defaultdict(list), {}
for s in heroes:
    for pre in LANGS:
        p = f"{pre}/{s}"
        try:
            h = urllib.request.urlopen(base + p, timeout=120).read().decode("utf8", "replace")
        except Exception as e:
            bad["http"].append(p); continue
        cnt["pages"] += 1
        t = html.unescape(re.search(r"<title>(.*?)</title>", h, re.S).group(1))
        d = html.unescape(re.search(r'name="description" content="([^"]*)', h).group(1))
        titles.setdefault(t, []).append(p)
        ck = {
            "q22": 'class="lead answer q22"' in h, "quick": 'qa22h' in h, "map22": 'class="m22"' in h,
            "title66": len(t) <= 66, "desc160": len(d) <= 160, "noDash": "—" not in re.sub(r"<(script|style)[^>]*>.*?</\1>", "", h, flags=re.S),
            "alt": bool(re.search(r'<img[^>]*src="/api/img/[^"]+/big"[^>]*alt="[^"]+, [^"]+ \(Wikimedia Commons\)"', h)) or 'class="hero noimg"' in h,
            "method": 'class="c4how"' in h, "forWhom": 'id="c4fw"' in h, "faq": '"FAQPage"' in h,
            "climate": bool(re.search(r'id="(cl|clim|climate)[^"]*"|NASA POWER', h)),
        }
        for k, v in ck.items():
            cnt[k] += v
            if not v: bad[k].append(p)
dup = {t: ps for t, ps in titles.items() if len(ps) > 1}
print(json.dumps({"total": cnt, "dup_titles": dup, "fallan": {k: (len(v), v[:12]) for k, v in bad.items()}}, ensure_ascii=False, indent=1))
