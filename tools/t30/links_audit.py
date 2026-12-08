#!/usr/bin/env python3
"""T30 (ronda 2): audit of every Booking.com / affiliate link on a sample of pages (all families, 7 languages).
Checks: rel="sponsored", sid present (template and position), no dates in the Booking URL (Carlos' rule),
Booking language matches the page language, accessible name on buttons, no "best price" promises, no false
scarcity, no affiliate links on legal pages. Usage: python3 tools/t30/links_audit.py [base] [per_sitemap] > report.json"""
import json, os, re, sys, time, random, urllib.request, urllib.parse, collections, html as H
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
PER = int(sys.argv[2]) if len(sys.argv) > 2 else 60
UA = {"user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36 t30-audit"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r:
        return r.status, r.read().decode("utf-8", "replace")
LANG_BK = {"en": "en-gb", "es": "es", "de": "de", "fr": "fr", "it": "it", "pt": "pt-pt", "da": "da"}
# phrases that promise a price or invent urgency (7 languages); matched on visible text only
BAD_PRICE = r"best price guarantee|lowest price guaranteed|guaranteed lowest|mejor precio garantizado|precio más bajo garantizado|bestpreisgarantie|meilleur prix garanti|miglior prezzo garantito|melhor preço garantido|laveste pris garanti"
SCARCITY = r"only \d+ (rooms? )?left|selling fast|book now before|últimas? habitaciones|quedan solo|nur noch \d+|plus que \d+ chambres?|solo \d+ camere|apenas \d+ quartos?|kun \d+ værelser tilbage|hurry|¡date prisa|beeil dich"
LEGAL = re.compile(r"/(privacy|terms|cookies|imprint|legal|accessibility|disclosure|affiliate-disclosure)(\?|$)")
random.seed(29)
urls = []
_, idx = get(BASE + "/sitemap.xml")
for sm in re.findall(r"<loc>([^<]+)</loc>", idx):
    _, x = get(BASE + urllib.parse.urlparse(sm).path)
    locs = [urllib.parse.urlparse(u).path for u in re.findall(r"<loc>([^<]+)</loc>", x)]
    urls += random.sample(locs, min(PER, len(locs)))
for p in ["/privacy", "/terms", "/cookies", "/how-we-earn-money", "/about", "/contact", "/es/privacy", "/de/terms"]:
    urls.append(p)
out = collections.Counter(); bad = collections.defaultdict(list); sids = collections.Counter()
DELAY = float(os.environ.get("DELAY", "0"))  # seconds between pages (the live site answers 429 when asked too fast)
for p in urls:
    time.sleep(DELAY)
    try:
        st, h = get(BASE + p)
    except Exception as e:
        bad["fetch"].append(f"{p} {e}"); continue
    if st != 200: continue
    out["pages"] += 1
    lang = (re.search(r'<html lang="([a-z]{2})', h) or [None, "en"])[1]
    vis = re.sub(r"<(script|style)\b.*?</\1>", " ", h, flags=re.S)
    vis = H.unescape(re.sub(r"<[^>]+>", " ", vis))
    if re.search(BAD_PRICE, vis, re.I): bad["best_price"].append(p)
    m = re.search(SCARCITY, vis, re.I)
    if m: bad["scarcity"].append(f"{p}: {m.group(0)}")
    for a in re.findall(r"<a\b[^>]*>", h):
        href = H.unescape((re.search(r'href="([^"]*)"', a) or [None, ""])[1])
        if not re.search(r"anrdoezrs\.net|booking\.com|/go/", href): continue
        out["links"] += 1
        if LEGAL.search(p): bad["legal_affiliate"].append(p)
        rel = (re.search(r'rel="([^"]*)"', a) or [None, ""])[1]
        if "sponsored" not in rel: bad["no_sponsored"].append(f"{p} {href[:90]}")
        q = urllib.parse.parse_qs(urllib.parse.urlparse(href).query)
        sid = (q.get("sid") or [""])[0]
        if "anrdoezrs" in href:
            if not sid: bad["no_sid"].append(f"{p} {href[:90]}")
            sids[re.sub(r"\d+", "N", sid)] += 1
            inner = urllib.parse.unquote((q.get("url") or [""])[0])
        else:
            inner = href
        if re.search(r"[?&](checkin|checkout|checkin_monthday|checkin_year_month)=", inner): bad["dates"].append(f"{p} {inner[:120]}")
        bl = (urllib.parse.parse_qs(urllib.parse.urlparse(inner).query).get("lang") or [""])[0]
        if bl and bl != LANG_BK.get(lang, bl): bad["lang_mismatch"].append(f"{p} page={lang} booking={bl}")
        if 'class="btn' in a and "aria-label" not in a: bad["btn_no_name"].append(f"{p} {href[:80]}")
rep = {"base": BASE, "counts": dict(out), "problems": {k: len(v) for k, v in bad.items()}, "examples": {k: v[:15] for k, v in bad.items()}, "sid_patterns": dict(sids.most_common(60))}
print(json.dumps(rep, ensure_ascii=False, indent=1))
# exit 1 on any rule problem (fetch errors alone do not fail: the live site can rate-limit)
sys.exit(1 if any(v for k, v in bad.items() if k != "fetch") else 0)
