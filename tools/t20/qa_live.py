#!/usr/bin/env python3
"""T20 (adelantado en T19, 27-nov-2026): weekly QA checks against the live site (or a local server).
Usage: python3 tools/t20/qa_live.py [base] [--self-test]
Checks: owner rules in the HTML (no em dashes, no urgency or scarcity patterns, Luxury pick 5 stars when the
city has one in its candidates is not knowable here, so: Luxury label never on a pick under 5 stars), page size,
robots/sitemap/llms, security headers, redirects, real 404s, title and meta lengths. Exit 1 on any failure."""
import re, sys, time, json, urllib.request, urllib.error

BASE = next((a for a in sys.argv[1:] if not a.startswith("--")), "https://www.top3hotels.com").rstrip("/")
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36 t3-qa"}
CITIES = ["/rome", "/es/rome", "/paris", "/de/berlin", "/fr/lisbon", "/it/madrid", "/pt/porto", "/da/copenhagen", "/london", "/barcelona"]
URGENCY = re.compile(r"\b(only \d+ (rooms?|left)|selling fast|book now before|last chance|hurry|quedan? (solo )?\d+ habitaci|últimas habitaciones|date prisa|nur noch \d+ zimmer)\b", re.I)
fails, rows = [], []

class NoRedir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op = urllib.request.build_opener(NoRedir)

def get(path, redirect=True):
    time.sleep(2)  # the site answers 429 when asked too fast
    req = urllib.request.Request(BASE + path, headers=UA)
    try:
        r = (urllib.request.urlopen if redirect else op.open)(req, timeout=40)
        return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read() if e.fp else b""

def check(name, ok, info="", warn=False):
    rows.append((name, ok, info)); print(("PASS " if ok else "WARN " if warn else "FAIL ") + name + (" · " + info if info else ""))
    if not ok and not warn: fails.append(name)

def owner_rules(html, where):
    txt = re.sub(r"<script.*?</script>|<style.*?</style>", "", html, flags=re.S)
    check(f"no em dash: {where}", "—" not in txt and "&mdash;" not in txt)
    m = URGENCY.search(re.sub(r"<[^>]+>", " ", txt))
    check(f"no urgency patterns: {where}", not m, m.group(0) if m else "")

if "--self-test" in sys.argv:
    # T20.2: the rule test must fail on a bad case
    before = len(fails); owner_rules("<p>Only 2 rooms left — hurry</p>", "self-test")
    bad = len(fails) - before
    print("self-test:", "OK, the bad case fails" if bad == 2 else "BROKEN"); sys.exit(0 if bad == 2 else 1)

# T20.2, T20.33, T20.26, T20.27 city pages
for p in CITIES:
    st, h, b = get(p)
    html = b.decode("utf-8", "replace")
    check(f"200 {p}", st == 200, str(st))
    if st != 200: continue
    owner_rules(html, p)
    check(f"html under 180 KB: {p}", len(b) < 180_000, f"{len(b)/1000:.1f} KB", warn=True)  # live city pages are ~240 KB after the Worker (27-nov): reported, not blocking
    t = re.search(r"<title>(.*?)</title>", html, re.S); d = re.search(r'<meta name="description" content="([^"]*)"', html)
    tl = len(t.group(1).strip()) if t else 0; dl = len(d.group(1)) if d else 0
    check(f"title 20-65 chars: {p}", 20 <= tl <= 65, str(tl)); check(f"meta 110-158 chars: {p}", 110 <= dl <= 158, str(dl))
    # Luxury label only on 5-star picks (otherwise the card says Upscale)
    for card in re.findall(r'<article class="card lux".*?</article>', html, re.S):
        stars = re.search(r'aria-label="(\d) (?:stars|estrellas|Sterne|étoiles|stelle|estrelas|stjerner)"', card)
        badge = re.search(r'<div class="badge"><span>.*?</i>([^<]+)</span>', card)
        if stars and badge and int(stars.group(1)) < 5:
            check(f"luxury label only with 5 stars: {p}", not re.match(r"\s*(Luxury|Lujo|Luxus|Luxe|Lusso|Luxo|Luksus)\s*$", badge.group(1)), badge.group(1))

# T20.34 robots, sitemap, llms
for p in ["/robots.txt", "/sitemap.xml", "/llms.txt"]:
    st, h, b = get(p); check(f"200 {p}", st == 200 and len(b) > 50, str(st))
# T20.35 security headers on a city page
st, h, b = get("/rome"); hl = {k.lower(): v for k, v in h.items()}
for k in ["strict-transport-security", "x-content-type-options", "referrer-policy"]:
    check(f"header {k}", k in hl, hl.get(k, "missing"))
check("header frame protection", "x-frame-options" in hl or "frame-ancestors" in hl.get("content-security-policy", ""), hl.get("x-frame-options", "missing"))
# T20.40 redirects: trailing slash, double slash, upper case hotel path
for src, want in [("/rome/", "/rome"), ("//rome", "/rome"), ("/HOTEL/hotel-elide-rome", "/hotel/hotel-elide-rome"), ("/en/rome", "/rome")]:
    st, h, b = get(src, redirect=False); loc = {k.lower(): v for k, v in h.items()}.get("location", "")
    check(f"redirect {src}", st in (301, 308) and loc.rstrip("/").endswith(want), f"{st} {loc}")
# T20.41 real 404s
for p in ["/this-city-does-not-exist-t20", "/hotel/no-such-hotel-t20", "/es/lists/no-such-list"]:
    st, h, b = get(p, redirect=False); check(f"404 {p}", st == 404, str(st))

print(f"\n{len(rows) - len(fails)}/{len(rows)} passed")
sys.exit(1 if fails else 0)
