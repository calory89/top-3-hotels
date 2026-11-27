#!/usr/bin/env python3
"""T20.45 (27-nov-2026): the Worker scripts must stay well under Cloudflare's size limit.
Cloudflare counts the compressed (gzip) script: 3 MB on the Free plan, 10 MB on paid plans. We fail at 2 MB
gzip so there is room left on Free. Checks the edge Worker copy in this repo and, if built, the origin bundle.
Usage: python3 tools/t20/worker_size.py [extra files...]"""
import gzip, os, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LIMIT = 2_000_000
files = [os.path.join(ROOT, "edge", "top3-live.worker.js")] + sys.argv[1:]
origin = os.path.join(ROOT, "dist", "_worker.js")
bad = 0
for f in files:
    if not os.path.exists(f): continue
    raw = open(f, "rb").read(); gz = len(gzip.compress(raw, 9))
    ok = gz < LIMIT; bad += not ok
    print(f"{'PASS' if ok else 'FAIL'} {os.path.relpath(f, ROOT)}: {len(raw)/1e6:.2f} MB raw, {gz/1e6:.2f} MB gzip (limit {LIMIT/1e6:.0f} MB)")
if os.path.isdir(origin):
    tot = 0; tz = 0
    for f in glob.glob(os.path.join(origin, "**", "*"), recursive=True):
        if os.path.isfile(f) and f.endswith((".js", ".mjs")):
            raw = open(f, "rb").read(); tot += len(raw); tz += len(gzip.compress(raw, 6))
    ok = tz < 9_000_000; bad += not ok
    print(f"{'PASS' if ok else 'FAIL'} origin bundle dist/_worker.js: {tot/1e6:.2f} MB raw, {tz/1e6:.2f} MB gzip (Pages Functions limit 10 MB)")
sys.exit(1 if bad else 0)
