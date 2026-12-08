#!/usr/bin/env python3
"""T17.39: performance budget for the origin pages (local server on :8787 or any base URL).
Fails (exit 1) when an HTML page goes over its budget. Usage: python3 tools/t16/budget_check.py [base]"""
import sys, urllib.request, re
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
# path -> max HTML bytes (uncompressed). Tightened on 27-nov after T17 (shared JS to cached files): city 170 KB, country 340 KB until T17.1 paginates it.
# 8-dic (T28/T29.2): city 182 KB and country 345 KB after the T23-T27 blocks (summary, sources, FAQ accordion, filters); the Worker serves the 55 KB of CSS as a cached file on repeat visits (gCss).
BUDGET = {"/rome": 182_000, "/es/rome": 182_000, "/hotel/hotel-elide-rome": 125_000, "/country/italy": 345_000,
          "/lists/spa": 200_000, "/faq": 100_000, "/winter-sun": 120_000}
LD_MAX = 15_000
bad = 0
for p, mx in BUDGET.items():
    h = urllib.request.urlopen(BASE + p, timeout=60).read().decode("utf-8", "replace")
    ld = max([len(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S)] or [0])
    ok = len(h) <= mx and ld <= LD_MAX
    bad += not ok
    print(f"{'OK ' if ok else 'BAD'} {p:28} {len(h)/1024:7.1f} KB (max {mx/1024:.0f})  JSON-LD max block {ld/1024:.1f} KB")
sys.exit(1 if bad else 0)
