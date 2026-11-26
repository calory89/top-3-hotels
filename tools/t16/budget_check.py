#!/usr/bin/env python3
"""T17.39: performance budget for the origin pages (local server on :8787 or any base URL).
Fails (exit 1) when an HTML page goes over its budget. Usage: python3 tools/t16/budget_check.py [base]"""
import sys, urllib.request, re
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
# path -> max HTML bytes (uncompressed). City budget from the plan (180 KB); country 380 KB until T17.1 paginates it.
BUDGET = {"/rome": 180_000, "/es/rome": 180_000, "/hotel/hotel-elide-rome": 150_000, "/country/italy": 380_000,
          "/lists/spa": 230_000, "/faq": 130_000, "/winter-sun": 150_000}
LD_MAX = 15_000
bad = 0
for p, mx in BUDGET.items():
    h = urllib.request.urlopen(BASE + p, timeout=60).read().decode("utf-8", "replace")
    ld = max([len(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S)] or [0])
    ok = len(h) <= mx and ld <= LD_MAX
    bad += not ok
    print(f"{'OK ' if ok else 'BAD'} {p:28} {len(h)/1024:7.1f} KB (max {mx/1024:.0f})  JSON-LD max block {ld/1024:.1f} KB")
sys.exit(1 if bad else 0)
