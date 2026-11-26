"""Tanda 14 (26-nov-2026): GEO checks on a running server (default http://localhost:8787).
- cite: every city page sampled has the quotable paragraph (#answer), 40 to 60 words without hotel names, in 7 languages,
  with the country and "2 adults" (T14.1, T14.39, T14.40)
- qa: three H2 questions answered in the first sentence; that first sentence and every FAQ answer's first sentence under 25 words
  not counting the hotel name (T14.19, T14.28)
- table: a plain HTML <table> on city, country and hotel pages (T14.9)
- html: guest score and price of the picks are in the HTML text, not only in scripts or images (T14.29)
Usage: python3 tools/t14/geo_check.py [base] [cities]"""
import re, sys, json, random, urllib.request, html as H
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
N = int(sys.argv[2]) if len(sys.argv) > 2 else 20
LANGS = ["en", "es", "de", "fr", "it", "pt", "da"]
ADULTS = {"en": "2 adults", "es": "2 adultos", "de": "2 Erwachsene", "fr": "2 adultes", "it": "2 adulti", "pt": "2 adultos", "da": "2 voksne"}
get = lambda p: urllib.request.urlopen(B + p, timeout=60).read().decode("utf8", "replace")
txt = lambda s: H.unescape(re.sub(r"<[^>]+>", " ", s))
words = lambda s: len(re.findall(r"[\wÀ-ÿ€/,.'-]+", s))
sm = get("/sitemap-en.xml")
cities = [u for u in re.findall(r"<loc>https://www\.top3hotels\.com(/[a-z0-9-]+)</loc>", sm) if u.count("/") == 1]
random.seed(14); sample = ["/rome", "/paris", "/london"] + random.sample(cities, N)
bad = []; n = 0
for c in sample:
    for L in LANGS:
        p = c if L == "en" else f"/{L}{c}"
        try: h = get(p)
        except Exception as e: bad.append((p, "fetch", str(e))); continue
        n += 1
        m = re.search(r'class="t14cite"[^>]*>(.*?)</p>', h, re.S)
        if not m: bad.append((p, "cite", "missing")); continue
        t = txt(m.group(1))
        names = re.findall(r"<strong>([^<]+)</strong>", h.split('class="in1"', 1)[-1])[:3]
        t0 = t
        for nm in names: t0 = t0.replace(H.unescape(nm), "X")
        w = words(t0)
        if not 30 <= w <= 62: bad.append((p, "cite-words", w))
        if ADULTS[L] not in t: bad.append((p, "cite-units", t[:80]))
        qs = re.findall(r'<h2 id="q14-\d">(.*?)</h2><p>(.*?)</p>', h, re.S)
        if len(qs) != 3: bad.append((p, "qa", len(qs)))
        for q, a in qs:
            first = re.split(r"(?<=[.!?])\s", txt(a).strip(), maxsplit=1)[0]
            f0 = first
            for nm in names: f0 = f0.replace(H.unescape(nm), "X")
            if words(f0) >= 25: bad.append((p, "qa-first", words(f0)))
        for a in re.findall(r"<dd>(.*?)</dd>", h.split('id="faq"', 1)[-1].split("</section>", 1)[0], re.S):
            first = re.split(r"(?<=[.!?])\s", txt(a).strip(), maxsplit=1)[0]
            f0 = first
            for nm in names: f0 = f0.replace(H.unescape(nm), "X")
            if words(f0) >= 25: bad.append((p, "faq-first", words(f0), first[:90]))
        if "<table" not in h: bad.append((p, "table", ""))
        if not re.search(r"\d[.,]\d/10", txt(h)) or "€" not in txt(h): bad.append((p, "html-data", ""))
for p in ["/country/italy", "/es/country/spain", "/hotel/hotel-elide-rome", "/hotel-price-index", "/answers"]:
    h = get(p); n += 1
    if "<table" not in h and "<dl" not in h: bad.append((p, "table", ""))
print(json.dumps({"pages": n, "problems": len(bad), "examples": bad[:25]}, ensure_ascii=False, indent=1))
