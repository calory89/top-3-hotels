#!/usr/bin/env python3
"""T30 (ronda 2): audit of every Booking.com / affiliate link on a sample of pages (all families, 7 languages).
Checks: rel="sponsored", sid present (template and position), no wrong dates in the Booking URL (see below),
Booking language matches the page language, accessible name on buttons, no "best price" promises, no false
scarcity, no affiliate links on legal pages. Usage: python3 tools/t30/links_audit.py [base] [per_sitemap] > report.json

Dates (19 Dec 2026): the origin sends no dates, but on the live site the edge worker top3-live (gFixCJ, since
21 Nov) adds a weekend three weeks ahead to every Booking link that has none, so Booking opens with a price.
Carlos' rule is that the cards do not SHOW dates; a date inside the link is allowed. What fails here is a date
that is wrong: a check-in before today, a malformed date, or a check-out that is not after the check-in.
The number of links that carry dates is reported in counts.links_with_dates as information."""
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
TODAY = time.strftime("%Y-%m-%d", time.gmtime())
def is_booking(href):
    """Affiliate click, internal /go/ redirect, or a link whose host is booking.com (ebooking.com is another site)."""
    if "anrdoezrs.net" in href or "/go/" in href: return True
    host = (urllib.parse.urlparse(href).hostname or "").lower()
    return host == "booking.com" or host.endswith(".booking.com")
random.seed(29)
urls = []
_, idx = get(BASE + "/sitemap.xml")
for sm in re.findall(r"<loc>([^<]+)</loc>", idx):
    _, x = get(BASE + urllib.parse.urlparse(sm).path)
    locs = [urllib.parse.urlparse(u).path for u in re.findall(r"<loc>([^<]+)</loc>", x)]
    urls += random.sample(locs, min(PER, len(locs)))
for p in ["/privacy", "/terms", "/cookies", "/affiliate-disclosure", "/about", "/contact", "/es/privacy", "/de/terms"]:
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
    # v27w2 (1 Jan 2027): top3-live serves the affiliate address in data-aff; the browser puts it back in href
    h = h.replace('href="#booking" data-aff="', 'href="https://www.anrdoezrs.net/click-')
    for a in re.findall(r"<a\b[^>]*>", h):
        href = H.unescape((re.search(r'href="([^"]*)"', a) or [None, ""])[1])
        if not is_booking(href): continue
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
        qi = urllib.parse.parse_qs(urllib.parse.urlparse(inner).query)
        if re.search(r"[?&](checkin|checkout|checkin_monthday|checkin_year_month)=", inner):
            out["links_with_dates"] += 1
            ci, co = (qi.get("checkin") or [""])[0], (qi.get("checkout") or [""])[0]
            iso = r"\d{4}-\d{2}-\d{2}"
            if not re.fullmatch(iso, ci) or not re.fullmatch(iso, co) or ci < TODAY or co <= ci:
                bad["dates_wrong"].append(f"{p} checkin={ci} checkout={co} {inner[:90]}")
        bl = (qi.get("lang") or [""])[0]
        if bl and bl != LANG_BK.get(lang, bl): bad["lang_mismatch"].append(f"{p} page={lang} booking={bl}")
        if 'class="btn' in a and "aria-label" not in a: bad["btn_no_name"].append(f"{p} {href[:80]}")
rep = {"base": BASE, "counts": dict(out), "problems": {k: len(v) for k, v in bad.items()}, "examples": {k: v[:15] for k, v in bad.items()}, "sid_patterns": dict(sids.most_common(60))}
print(json.dumps(rep, ensure_ascii=False, indent=1))
# exit 1 on any rule problem (fetch errors alone do not fail: the live site can rate-limit)
sys.exit(1 if any(v for k, v in bad.items() if k != "fetch") else 0)
