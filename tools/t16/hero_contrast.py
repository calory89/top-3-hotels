#!/usr/bin/env python3
"""T16.40: checks the per-city hero tint (src/seo/t17.ts heroTint16) for every city slug of the local or live sitemap.
Usage: python3 tools/t16/hero_contrast.py [base]   (default http://localhost:8787). Exit 1 if any tint gives white text under 4.5:1."""
import sys, re, urllib.request, colorsys

def fnv(s):
    h = 0x811c9dc5
    for ch in s:
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return format(h, "08x")

def lum(r, g, b):
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def tint(slug):
    h = int(fnv(slug)[:4], 16) % 360
    l = 32
    while l >= 10:
        r, g, b = colorsys.hls_to_rgb(h / 360, l / 100, 0.35)
        ratio = 1.05 / (lum(r, g, b) + 0.05)
        if ratio >= 4.5: break
        l -= 2
    return h, l, ratio

base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
xml = urllib.request.urlopen(urllib.request.Request(base + "/sitemap-en.xml", headers={"User-Agent": "Mozilla/5.0"})).read().decode()
slugs = sorted(set(re.findall(r"<loc>https://www\.top3hotels\.com/([a-z0-9-]+)</loc>", xml)))
bad = [(s, *tint(s)) for s in slugs if tint(s)[2] < 4.5]
worst = min((tint(s)[2], s) for s in slugs) if slugs else (0, "")
print(f"{len(slugs)} ciudades; contraste mínimo blanco sobre el tono: {worst[0]:.2f}:1 ({worst[1]}); por debajo de 4,5: {len(bad)}")
sys.exit(1 if bad or not slugs else 0)
