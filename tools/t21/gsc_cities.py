#!/usr/bin/env python3
"""T21.6/T21.25 (ronda 2): city slugs that had Google impressions in the weekly GSC reports (docs/gsc-weekly/*.md),
most impressions first. Output: src/generated/gsc-cities.json (used to order the language sitemaps)."""
import re, json, glob, collections, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
cities = {r[0] for r in json.load(open(R / "public/api-cities.json"))} if (R / "public/api-cities.json").exists() else None
imp = collections.Counter()
for f in sorted(glob.glob(str(R / "docs/gsc-weekly/2026-*.md"))):
    for m in re.finditer(r"^\| (/[a-z0-9/-]*) \| (\d+) \|", open(f).read(), re.M):
        p = re.sub(r"^/(es|de|fr|it|pt|da)(?=/|$)", "", m.group(1)) or "/"
        if p.count("/") == 1 and len(p) > 1:
            imp[p[1:]] += int(m.group(2))
out = [s for s, _ in imp.most_common()]
(R / "src/generated/gsc-cities.json").write_text(json.dumps(out))
print(len(out), out[:15])
