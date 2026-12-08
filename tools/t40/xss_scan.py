#!/usr/bin/env python3
"""T40.19 / T40.20 (adelantados en T39, 8-dic-2026): reflected-XSS probe and security-header check.
Requests every tool and search page with a marker in each query parameter it reads (and in unknown ones) and fails if
the marker comes back unescaped in the HTML. Also checks that HTML answers carry the CSP and the other security headers.
Usage: python3 tools/t40/xss_scan.py [base]   (default http://localhost:8787; use DELAY=2 against the live site)"""
import os, sys, time, urllib.parse, urllib.request
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787").rstrip("/")
DELAY = float(os.environ.get("DELAY", "0"))
MARK = '"><svg/onload=t40x>'
PAGES = {
    "/hotel-search": ["q"], "/es/hotel-search": ["q"], "/find": ["q"], "/city-prices": ["country", "page"], "/price-map": ["region"],
    "/route-planner": ["s", "d"], "/city-distance": ["a", "b"], "/budget-finder": ["max", "month", "region"], "/which-area": ["city"],
    "/hotels-with": ["f", "country"], "/compare-hotels": ["a", "b"], "/trip-cost": ["city", "nights"], "/cities-by-budget": ["max"],
    "/getaway": ["from"], "/which-hotel": ["city"], "/distance": ["a", "b"], "/itinerary": ["c"], "/currency": ["to"],
    "/contact": ["topic", "page"], "/es/contact": ["topic", "page"], "/rome": ["checkin", "x"], "/de/rome": ["adults"], "/destinations": ["q"],
    "/missing-cities": ["q"], "/widget": ["city", "lang"], "/tools": ["x"], "/internal/status": ["x"], "/this-page-does-not-exist": ["q"],
}
NEED = {"content-security-policy": "frame-ancestors", "x-content-type-options": "nosniff", "referrer-policy": "", "x-frame-options": ""}
bad, hdr, n = [], [], 0
for path, params in PAGES.items():
    q = urllib.parse.urlencode({p: MARK for p in params})
    url = f"{BASE}{path}?{q}"
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 t40-xss"}), timeout=60)
        body, h, code = r.read().decode("utf-8", "ignore"), r.headers, r.status
    except urllib.error.HTTPError as e:
        body, h, code = e.read().decode("utf-8", "ignore"), e.headers, e.code
    n += 1
    if MARK in body or "<svg/onload=t40x" in body:
        bad.append(f"FAIL {path}: marker reflected unescaped ({code})")
    if "text/html" in (h.get("content-type") or ""):
        for k, must in NEED.items():
            v = h.get(k)
            if not v or (must and must not in v):
                hdr.append(f"WARN {path}: header {k} missing or without {must!r}")
    time.sleep(DELAY)
print("\n".join(bad + hdr) or "no reflection, headers present")
print(f"{n} pages probed, {len(bad)} reflected, {len(hdr)} header warnings")
sys.exit(1 if bad else 0)
