#!/usr/bin/env python3
"""T36.40 (8-dic-2026): Google impressions and clicks of the data guides, from the weekly GSC reports (docs/gsc-weekly/*.md).
Adds a "Data guides" section to the weekly output: one line per week with the guide pages that had impressions."""
import re, glob, pathlib, collections
R = pathlib.Path(__file__).resolve().parents[2]
print("## Data guides in Google (weekly GSC reports)")
seen = False
for f in sorted(glob.glob(str(R / "docs/gsc-weekly/2026-*.md")) + glob.glob(str(R / "docs/gsc-weekly/2027-*.md"))):
    imp = collections.Counter()
    for m in re.finditer(r"^\| ((?:/[a-z]{2})?/(?:data-guides|reports)[a-z0-9/-]*) \| (\d+) \|", open(f).read(), re.M):
        imp[m.group(1)] += int(m.group(2))
    if imp: seen = True; print(f"- {pathlib.Path(f).stem}: " + ", ".join(f"{p} {n}" for p, n in imp.most_common(10)))
if not seen: print("- No data guide page with impressions yet (guides published 8-dic-2026).")
