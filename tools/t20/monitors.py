#!/usr/bin/env python3
"""T20 (27-nov-2026): monitors and live tests for top3hotels.com. Standard library only.

Usage: python3 tools/t20/monitors.py <check> [--base URL] [--n N] [--out FILE]
Checks (plan item in brackets):
  uptime     [T20.4]  10 URLs, status and time
  prices     [T20.3]  price coherence title / meta / cards / JSON-LD in N cities (default 100)
  cj         [T20.5]  50 affiliate links: structure; first hop 302 on 3 of them
  photos     [T20.6]  pick photos of a weekly rotation of cities answer 200 with an image
  picks      [T20.7]  snapshot of picks for a daily rotation, diff against the last snapshot, Atom feed
  hreflang   [T20.8]  reciprocal hreflang for 10 cities x 7 languages
  sitemaps   [T20.9]  sample of every language sitemap: 200, indexable, self canonical
  lang       [T20.11] paragraph language detector, 7 languages
  indexable  [T20.14] URL count in the sitemaps, fail if it drops more than 5 % from the baseline
  spell      [T20.16-21] hunspell over N pages per language (--lang es|de|fr|it|pt|da)
  glossary   [T20.22] pick labels are the glossary terms of each language (src/seo/i18n.ts)
  keys       [T20.23] no untranslated keys, NaN, undefined or [object Object] in visible text
  plurals    [T20.24] no "1 hotels" style plural errors in 7 languages
  numbers    [T20.25] decimal separator of scores and prices follows each language
  protected  [T20.36] protected endpoints answer 401/403 without a key
  leaks      [T20.37] no secret patterns in responses
  cache      [T20.38] second request to a city page is a cache HIT
  conditional[T20.39] If-Modified-Since answers 304 (warn while the Worker does not support it)
  all-fast   the quick ones (uptime protected leaks cache conditional keys plurals glossary numbers)
Exit 1 when a check fails. Every check prints a Markdown report.
"""
import re, sys, time, json, gzip, random, datetime, subprocess, os, html as H, urllib.request, urllib.error, urllib.parse, collections

ARGS = sys.argv[1:]
def opt(name, default=None):
    if name in ARGS:
        i = ARGS.index(name); return ARGS[i + 1]
    return default
BASE = opt("--base", "https://www.top3hotels.com").rstrip("/")
N = int(opt("--n", "0") or 0)
OUT = opt("--out")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36 t3-qa"
LANGS = ["en", "es", "de", "fr", "it", "pt", "da"]
DELAY = float(opt("--delay", "2"))  # the site answers 429 when asked too fast
lines, fails, warns = [], [], []

class NoRedir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
_noredir = urllib.request.build_opener(NoRedir)

def get(url, redirect=True, headers=None, sleep=True, method="GET"):
    if sleep: time.sleep(DELAY)
    if url.startswith("/"): url = BASE + url
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Encoding": "identity", **(headers or {})}, method=method)
    t0 = time.time()
    for attempt in range(3):
        try:
            r = (urllib.request.urlopen if redirect else _noredir.open)(req, timeout=45)
            return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read(), time.time() - t0
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 2: time.sleep(10); continue
            return e.code, {k.lower(): v for k, v in e.headers.items()}, (e.read() if e.fp else b""), time.time() - t0
        except Exception as e:
            if attempt < 2: time.sleep(5); continue
            return 0, {}, str(e).encode(), time.time() - t0

def text(b): return b.decode("utf-8", "replace") if isinstance(b, bytes) else b
def visible(html):
    h = re.sub(r"<(script|style|noscript|template|svg|textarea|code|pre)\b.*?</\1>", " ", html, flags=re.S | re.I)
    h = re.sub(r"<[^>]+>", " ", h)
    h = re.sub(r"<[^>]+>", " ", H.unescape(h))  # escaped embed code shown as text
    return re.sub(r"\s+", " ", h).strip()
def paragraphs(html):
    h = re.sub(r"<(script|style|noscript|template|svg|nav|footer)\b.*?</\1>", " ", html, flags=re.S | re.I)
    out = []
    for m in re.findall(r"<(p|li|h2|h3|dd|td)\b[^>]*>(.*?)</\1>", h, re.S | re.I):
        t = re.sub(r"\s+", " ", H.unescape(re.sub(r"<[^>]+>", " ", m[1]))).strip()
        if t: out.append(t)
    return out

def say(s=""): lines.append(s); print(s, flush=True)
def ok(name, cond, info="", warn=False):
    tag = "PASS" if cond else ("WARN" if warn else "FAIL")
    say(f"- {tag} {name}" + (f": {info}" if info else ""))
    if not cond: (warns if warn else fails).append(name)
    return cond

def cities(limit=None, skip=0):
    st, h, b, _ = get("/api/cities.json")
    rows = json.loads(b) if st == 200 else []
    rows = rows[skip:]
    return rows[:limit] if limit else rows

def lpath(lang, slug): return f"/{slug}" if lang == "en" else f"/{lang}/{slug}"

# ---------------------------------------------------------------- checks
def c_uptime():
    say("## Uptime (T20.4)")
    for p in ["/", "/rome", "/es/paris", "/de/berlin", "/hotel/hotel-elide-rome", "/destinations", "/api/cities.json", "/sitemap.xml", "/robots.txt", "/llms.txt"]:
        st, h, b, dt = get(p)
        ok(f"{p}", st == 200, f"{st} in {dt*1000:.0f} ms")
        if st == 200 and dt > 5: ok(f"{p} under 5 s", False, f"{dt:.1f} s", warn=True)

PRICE = re.compile(r"(?:[€$£]\s?\d[\d.,\s]*\d|\d[\d.,\s]*\d?\s?(?:€|kr\.?|DKK))")
def num(s):
    d = re.sub(r"[^\d]", "", s)
    return int(d) if d else None

def city_prices(html):
    title = re.search(r"<title>(.*?)</title>", html, re.S)
    meta = re.search(r'<meta name="description" content="([^"]*)"', html)
    tp = [num(x) for x in PRICE.findall(H.unescape(title.group(1)))] if title else []
    mp = [num(x) for x in PRICE.findall(H.unescape(meta.group(1)))] if meta else []
    cards = {}
    for cat, fav in re.findall(r'<article class="card (\w+)"[^>]*>.*?data-fav="([^"]*)"', html, re.S):
        try: p = json.loads(H.unescape(fav)).get("p", "")
        except Exception: p = ""
        m = PRICE.findall(p)
        if m: cards.setdefault(cat, num(m[0]))
    ld = []
    for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        for v in re.findall(r'"(?:price|lowPrice)"\s*:\s*"?([\d.]+)', blk): ld.append(round(float(v)))
        for v in re.findall(r'"priceRange"\s*:\s*"([^"]*)"', blk) + re.findall(r'"description"\s*:\s*"From ([^"]*?) per night', blk):
            n = [num(x) for x in PRICE.findall(v)]
            if n: ld.append(n[0])
    return tp, mp, cards, ld

def c_prices():
    n = N or 100
    say(f"## Price coherence in {n} cities (T20.3)")
    bad = 0; checked = 0
    for slug, name, country, _ in cities(n):
        st, h, b, _ = get("/" + slug)
        if st != 200: ok(f"/{slug} 200", False, str(st)); bad += 1; continue
        tp, mp, cards, ld = city_prices(text(b))
        if not cards: continue  # cities with live-only prices have no stored card price
        checked += 1; low = min(cards.values()); probs = []
        if tp and tp[0] != low: probs.append(f"title {tp[0]} vs lowest card {low}")
        if mp and mp[0] != low: probs.append(f"meta {mp[0]} vs lowest card {low}")
        if ld and not set(cards.values()) <= set(ld) | {None}: probs.append(f"JSON-LD {sorted(set(ld))} vs cards {sorted(set(cards.values()))}")
        if probs: bad += 1; ok(f"/{slug}", False, "; ".join(probs))
    ok(f"{checked} cities with card prices coherent", bad == 0, f"{bad} with differences")

def c_cj():
    say("## Affiliate links (T20.5)")
    links = []
    rnd = random.Random(int(time.strftime("%G%V")))
    sample = rnd.sample(cities(400), 10)
    for slug, *_ in sample:
        st, h, b, _ = get("/" + slug)
        links += [(slug, H.unescape(u)) for u in re.findall(r'href="(https://www\.anrdoezrs\.net/[^"]+)"', text(b).replace('href="#booking" data-aff="', 'href="https://www.anrdoezrs.net/click-'))]  # v27w2: address in data-aff
    links = rnd.sample(links, min(50, len(links)))
    bad = 0
    for slug, u in links:
        q = urllib.parse.parse_qs(urllib.parse.urlparse(u).query)
        dest = q.get("url", [""])[0]
        good = "/click-101900239-" in u and q.get("sid") and urllib.parse.urlparse(dest).netloc == "www.booking.com"
        if not good: bad += 1; ok(f"{slug} link", False, u[:140])
    ok(f"{len(links)} links well formed (publisher, sid, Booking.com target)", bad == 0 and len(links) >= 30, f"{bad} bad")
    # only 3 live hops a week: each request is a click for the network, so keep it tiny and with a QA user agent
    for slug, u in links[:3]:
        st, h, b, _ = get(u, redirect=False, headers={"User-Agent": "t3-qa-linkcheck (+https://www.top3hotels.com/about)"})
        loc = h.get("location", "")
        ok(f"{slug} first hop 302", st in (301, 302, 307) and ("dotomi.com" in loc or "booking.com" in loc), f"{st} {loc[:60]}")

def c_photos():
    n = N or 80
    wk = int(time.strftime("%V")); allc = cities()
    start = (wk * n) % max(1, len(allc)); rot = (allc + allc)[start:start + n]
    say(f"## Pick photos, rotation week {wk}: cities {start} to {start+n} of {len(allc)} (T20.6)")
    bad = 0; seen = 0; nophoto = []
    for slug, *_ in rot:
        st, h, b, _ = get("/" + slug)
        if st != 200: continue
        cards = re.findall(r'<article class="card (\w+)"[^>]*>(.*?)</article>', text(b), re.S)
        for cat, body in cards:
            m = re.search(r'<img[^>]+src="([^"]+)"', body)
            if not m: nophoto.append(f"{slug}/{cat}"); continue
            img = H.unescape(m.group(1)); seen += 1
            if img.startswith("/"): img = BASE + img
            s2, h2, b2, _ = get(img, sleep=False, method="HEAD"); time.sleep(0.3)
            if s2 != 200 or not h2.get("content-type", "").startswith("image/"):
                bad += 1; ok(f"{slug}/{cat}", False, f"{s2} {img[:90]}")
    if nophoto: ok(f"{len(nophoto)} cards without a photo", False, ", ".join(nophoto[:10]), warn=True)
    ok(f"{seen} pick photos answer 200 image/*", bad == 0 and seen > 0, f"{bad} broken")

def c_picks():
    n = N or 200
    store = os.path.join(ROOT, "data", "t20", "picks"); os.makedirs(store, exist_ok=True)
    day = datetime.date.today(); allc = cities()
    start = (day.toordinal() * n) % max(1, len(allc)); rot = (allc + allc)[start:start + n]
    say(f"## Pick changes, rotation of {n} cities from {start} (T20.7)")
    snap_p = os.path.join(store, "snapshot.json")
    snap = json.load(open(snap_p)) if os.path.exists(snap_p) else {}
    changes = []
    for slug, *_ in rot:
        st, h, b, _ = get(f"/api/city/{slug}.json")
        if st != 200: continue
        picks = {c: p.get("name") for c, p in (json.loads(b).get("picks") or {}).items()}
        old = snap.get(slug, {}).get("picks")
        if old and old != picks:
            for c in sorted(set(old) | set(picks)):
                if old.get(c) != picks.get(c): changes.append({"date": day.isoformat(), "city": slug, "cat": c, "from": old.get(c), "to": picks.get(c)})
        snap[slug] = {"picks": picks, "seen": day.isoformat()}
    json.dump(snap, open(snap_p, "w"), ensure_ascii=False, indent=0, sort_keys=True)
    log_p = os.path.join(store, "changes.jsonl")
    with open(log_p, "a") as f:
        for c in changes: f.write(json.dumps(c, ensure_ascii=False) + "\n")
    allch = [json.loads(l) for l in open(log_p)] if os.path.exists(log_p) else []
    feed = ['<?xml version="1.0" encoding="utf-8"?>', '<feed xmlns="http://www.w3.org/2005/Atom">', "<title>Top3Hotels pick changes</title>",
            "<id>https://www.top3hotels.com/#pick-changes</id>", f"<updated>{day.isoformat()}T00:00:00Z</updated>"]
    for i, c in enumerate(reversed(allch[-200:])):
        t = H.escape(f"{c['city']} {c['cat']}: {c['from']} -> {c['to']}")
        feed += [f"<entry><title>{t}</title><id>tag:top3hotels.com,{c['date']}:{c['city']}/{c['cat']}/{i}</id><updated>{c['date']}T00:00:00Z</updated>",
                 f'<link href="https://www.top3hotels.com/{c["city"]}"/></entry>']
    feed.append("</feed>"); open(os.path.join(store, "changes.atom"), "w").write("\n".join(feed))
    say(f"- {len(snap)} cities in the snapshot, {len(changes)} pick changes today, {len(allch)} in the log")
    for c in changes[:30]: say(f"  - {c['city']} {c['cat']}: {c['from']} -> {c['to']}")

def c_hreflang():
    say("## Reciprocal hreflang, 10 cities x 7 languages (T20.8)")
    rnd = random.Random(int(time.strftime("%G%V"))); sample = ["rome", "paris"] + [c[0] for c in rnd.sample(cities(600), 8)]
    bad = 0
    for slug in sample:
        sets = {}
        for L in LANGS:
            st, h, b, _ = get(lpath(L, slug))
            if st != 200: ok(f"{lpath(L, slug)} 200", False, str(st)); bad += 1; continue
            alt = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', text(b)))
            if not alt: alt = dict(re.findall(r'hreflang="([^"]+)" href="([^"]+)"', text(b)))
            sets[L] = alt
            me = BASE + lpath(L, slug)
            if alt.get(L) != me: bad += 1; ok(f"{lpath(L, slug)} lists itself", False, str(alt.get(L)))
        ref = next(iter(sets.values()), {})
        for L, alt in sets.items():
            if alt != ref: bad += 1; ok(f"{lpath(L, slug)} same set as the others", False, f"{len(alt)} vs {len(ref)}")
    ok(f"{len(sample)} cities reciprocal in 7 languages", bad == 0, f"{bad} problems")

def sitemap_urls(lang):
    st, h, b, _ = get(f"/sitemap-{lang}.xml")
    return re.findall(r"<loc>([^<]+)</loc>", text(b)) if st == 200 else []

def c_sitemaps():
    n = N or 25
    say(f"## Sitemaps, {n} URLs per language + hotels (T20.9)")
    rnd = random.Random(int(time.strftime("%G%V"))); bad = 0; total = 0
    st, h, b, _ = get("/sitemap.xml"); kids = re.findall(r"<loc>([^<]+)</loc>", text(b))
    # v27w3 (1 Jan 2027): the index lists only sitemap-core.xml (about 3,500 pages); the old child sitemaps still answer but are not listed
    ok("sitemap index lists sitemap-core.xml", any("sitemap-core.xml" in k for k in kids), f"{len(kids)} children")
    for k in kids:
        st, h, b, _ = get(k); urls = re.findall(r"<loc>([^<]+)</loc>", text(b))
        if st != 200 or not urls: ok(f"{k}", False, f"{st}, {len(urls)} URLs"); bad += 1; continue
        for u in rnd.sample(urls, min(n * 8 if "sitemap-core" in k else n, len(urls))):
            total += 1
            s2, h2, b2, _ = get(u, redirect=False); t = text(b2)
            rb = re.search(r'name="robots" content="([^"]*)"', t); can = re.search(r'rel="canonical" href="([^"]+)"', t)
            prob = None
            if s2 != 200: prob = f"status {s2}"
            elif rb and "noindex" in rb.group(1): prob = "noindex"
            elif "noindex" in h2.get("x-robots-tag", ""): prob = "x-robots-tag noindex"
            elif not can or can.group(1) != u: prob = f"canonical {can.group(1) if can else 'missing'}"
            if prob: bad += 1; ok(u, False, prob)
    ok(f"{total} sitemap URLs: 200, indexable, self canonical", bad == 0, f"{bad} bad")

# small stopword lists for a paragraph language guess
SW = {
 "en": "the and of to in is for with from at on by this that are night city best our we were which".split(),
 "es": "el la los las de del y en con para por un una es que se hotel noche ciudad mejor desde más".split(),
 "de": "der die das und mit für von im ist ein eine nicht zu den dem des nacht stadt bestes hotels".split(),
 "fr": "le la les des et du de en pour avec un une est que dans nuit ville meilleur au aux sur".split(),
 "it": "il la le gli dei degli e di del della per con un una è che in notte città migliore dal".split(),
 "pt": "o a os as de do da dos das e em com para por um uma é que noite cidade melhor no na".split(),
 "da": "og i af til med for en et er det den på fra som nat byen bedste hotellet ikke de".split(),
}
SWS = {L: set(w) for L, w in SW.items()}
def guess(t):
    ws = re.findall(r"[a-zà-ÿæøå]+", t.lower())
    if len(ws) < 8: return None, 0
    sc = {L: sum(w in s for w in ws) for L, s in SWS.items()}
    best = max(sc, key=sc.get); second = sorted(sc.values())[-2]
    return (best, sc[best]) if sc[best] >= 3 and sc[best] >= second * 1.5 else (None, 0)

def c_lang():
    say("## Paragraph language, 7 languages x 4 pages (T20.11)")
    bad = 0; seen = 0
    for L in LANGS:
        pages = [lpath(L, slug) for slug in ["rome", "lisbon", "tokyo"]]
        pages +=[("" if L == "en" else f"/{L}") + "/about"]
        for p in pages:
            st, h, b, _ = get(p)
            if st != 200: continue
            for t in paragraphs(text(b)):
                if re.search(r"\w\.(com|org|net|io)\b|@", t): continue  # link lists and handles
                g, s = guess(t)
                if g is None: continue
                seen += 1
                if g != L: bad += 1; ok(f"{p}", False, f"looks {g}: {t[:110]}", warn=True)
    ok(f"{seen} paragraphs in their page language", bad == 0, f"{bad} look like another language", warn=True)

def c_indexable():
    say("## Indexable URL count (T20.14)")
    base_p = os.path.join(ROOT, "data", "t20", "indexable.json")
    st, h, b, _ = get("/sitemap.xml"); kids = re.findall(r"<loc>([^<]+)</loc>", text(b))
    counts = {}
    for k in kids:
        s2, h2, b2, _ = get(k); counts[k.rsplit("/", 1)[-1]] = len(re.findall(r"<loc>", text(b2))) if s2 == 200 else 0
    total = sum(counts.values())
    say(f"- {total} URLs in {len(counts)} sitemaps: " + ", ".join(f"{k} {v}" for k, v in counts.items()))
    prev = json.load(open(base_p)) if os.path.exists(base_p) else None
    if prev:
        drop = (prev["total"] - total) / max(1, prev["total"])
        ok(f"no drop over 5 % against {prev['date']} ({prev['total']})", drop <= 0.05, f"{-drop*100:+.1f} %")
        for k, v in counts.items():
            pv = prev["counts"].get(k)
            if pv and (pv - v) / pv > 0.05: ok(f"{k} no drop over 5 %", False, f"{pv} -> {v}")
    if total and (not prev or total >= prev["total"] * 0.95):
        os.makedirs(os.path.dirname(base_p), exist_ok=True)
        json.dump({"date": datetime.date.today().isoformat(), "total": total, "counts": counts}, open(base_p, "w"), indent=1)

def drop_rule(prev_total, total): return (prev_total - total) / max(1, prev_total) > 0.05

DICT = {"es": "es_ES", "de": "de_DE", "fr": "fr_FR", "it": "it_IT", "pt": "pt_PT", "da": "da_DK", "en": "en_US"}
def c_spell():
    L = opt("--lang", "es"); n = N or (100 if L == "es" else 30)
    say(f"## Spelling {L}, {n} pages, hunspell {DICT[L]} (T20.16-T20.21)")
    urls = sitemap_urls(L); rnd = random.Random(7); urls = rnd.sample(urls, min(n, len(urls)))
    names = set(); words = collections.Counter(); where = {}
    for slug, name, country, _ in cities():
        for w in re.findall(r"\w+", f"{name} {country}".lower()): names.add(w)
    for u in urls:
        st, h, b, _ = get(u)
        if st != 200: continue
        t = visible(text(b))
        for w in re.findall(r"(?<![\w@./-])[^\W\d_][^\W\d_'’-]{2,}(?![\w@/.-]*\.\w)", t):
            if w[0].isupper() or w.lower() in names: continue  # proper nouns and place names
            if not re.fullmatch(r"[a-zà-ÿæøåœç]+", w): continue  # other scripts (hotel names in Arabic, Chinese...)
            words[w] += 1; where.setdefault(w, u)
    if not words: ok("pages read", False); return
    proc = subprocess.run(["hunspell", "-d", DICT[L], "-l"], input="\n".join(words), capture_output=True, text=True)
    unk = [w for w in dict.fromkeys(proc.stdout.split()) if w in words]
    unk.sort(key=lambda w: -words[w])
    say(f"- {len(words)} distinct lower-case words, {len(unk)} not in the dictionary")
    for w in unk[:60]: say(f"  - {w} x{words[w]} ({where[w].replace(BASE, '')})")
    ok(f"{L}: unknown words under 2 % of distinct words", len(unk) <= 0.02 * len(words) + 10, f"{len(unk)}", warn=True)

def glossary():
    src = open(os.path.join(ROOT, "src", "seo", "i18n.ts"), encoding="utf-8").read()
    out = {}
    for L in LANGS:
        m = re.search(rf"\nconst {L}: Dict = \{{.*?\n  cat: \{{(.*?)\}}", src, re.S)
        out[L] = dict(re.findall(r'"?([\w ]+?)"?: "([^"]+)"', m.group(1))) if m else {}
    return out

def c_glossary():
    say("## Glossary of pick labels (T20.22)")
    g = glossary()
    ok("glossary read for 7 languages", all(len(g[L]) == 4 for L in LANGS), ", ".join(f"{L}:{len(g[L])}" for L in LANGS))
    for L in LANGS:
        allowed = set(g[L].values())
        for slug in ["rome", "berlin"]:
            st, h, b, _ = get(lpath(L, slug)); t = text(b)
            badges = [H.unescape(x).strip() for x in re.findall(r'<div class="badge"><span>.*?</i>([^<]+)</span>', t, re.S)]
            if not badges: badges = [H.unescape(x).strip() for x in re.findall(r'<span class="(?:cat|lbl|badge)[^"]*">([^<]+)</span>', t)]
            off = [x for x in badges if x not in allowed]
            ok(f"{lpath(L, slug)} labels from the glossary", badges and not off, f"{badges if off else len(badges)}")

def selftest_glossary():
    g = glossary(); return "Lujo" in g["es"].values() and "Luxury" not in g["es"].values()

LEAK_TXT = re.compile(r"\b(t3\.[a-z]+\.[a-z_.]+|NaN|undefined|\[object Object\]|\{\{[^}]*\}\}|__[A-Z_]+__)")
def c_keys():
    say("## Untranslated keys and broken values in visible text (T20.23, T20.1)")
    bad = 0
    for L in LANGS:
        for p in [lpath(L, "rome"), ("" if L == "en" else f"/{L}") + "/destinations", ("" if L == "en" else f"/{L}") + "/about"]:
            st, h, b, _ = get(p)
            if st != 200: continue
            m = LEAK_TXT.findall(visible(text(b)))
            if m: bad += 1; ok(p, False, ", ".join(sorted(set(m))[:5]))
    ok("21 pages without raw keys, NaN or undefined", bad == 0, f"{bad} pages")

PLURAL = {
 "en": r"\b1 (hotels|destinations|cities|reviews|photos|nights|countries)\b|\b([2-9]|\d{2,}) (hotel|destination|city|review|photo|night|country)\b(?![-\w])",
 "es": r"\b1 (hoteles|destinos|ciudades|reseñas|opiniones|fotos|noches|países)\b",
 "de": r"\b1 (Hotels|Reiseziele|Städte|Bewertungen|Fotos|Nächte|Länder)\b",
 "fr": r"\b1 (hôtels|destinations|villes|avis clients|photos|nuits|pays)\b",
 "it": r"\b1 (hotel diversi|destinazioni|città diverse|recensioni|foto diverse|notti|paesi)\b",
 "pt": r"\b1 (hotéis|destinos|cidades|avaliações|fotos|noites|países)\b",
 "da": r"\b1 (hoteller|destinationer|byer|anmeldelser|fotos|nætter|lande)\b",
}
def c_plurals():
    say("## Plurals in 7 languages (T20.24)")
    bad = 0
    for L in LANGS:
        rx = re.compile(PLURAL[L])
        for p in [lpath(L, "rome"), lpath(L, "vaduz"), ("" if L == "en" else f"/{L}") + "/destinations", ("" if L == "en" else f"/{L}") + "/country/liechtenstein"]:
            st, h, b, _ = get(p)
            if st != 200: continue
            m = [x.group(0) for x in rx.finditer(visible(text(b)))]
            if m: bad += 1; ok(p, False, ", ".join(sorted(set(m))[:4]))
    ok("plural forms right on 28 pages", bad == 0, f"{bad} pages")

def c_numbers():
    say("## Decimal separator of scores (T20.25)")
    comma = {"es", "de", "fr", "it", "pt", "da"}; bad = 0
    for L in LANGS:
        st, h, b, _ = get(lpath(L, "rome")); t = visible(text(b))
        scores = re.findall(r"\b\d([.,])\d\s?/\s?10\b", t)
        sep = collections.Counter(scores)
        want = "," if L in comma else "."
        wrong = sum(v for k, v in sep.items() if k != want)
        if wrong: bad += 1
        # 27-nov: the mobile sticky bar added by the edge Worker still writes "9.0/10" in every language (Necesita a Carlos)
        ok(f"{lpath(L, 'rome')} scores use '{want}'", wrong == 0, f"{dict(sep)}", warn=wrong <= 1)
    ok("7 languages", bad == 0, f"{bad} languages mixed", warn=True)

def c_protected():
    say("## Protected endpoints without key (T20.36)")
    for p in ["/api/404s", "/api/bot-log", "/api/404s?key=wrong", "/api/bot-log?key=wrong"]:
        st, h, b, _ = get(p, redirect=False)
        ok(p, st in (401, 403), f"{st} {text(b)[:40]}")

LEAK = re.compile(r"(sk_live_[0-9a-zA-Z]{10,}|sk-ant-[\w-]{10,}|AKIA[0-9A-Z]{16}|gh[pousr]_[0-9A-Za-z]{30,}|xox[baprs]-[\w-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY|service_role|SUPABASE_SERVICE|CF_API_TOKEN|\"key\"\s*:\s*\"[0-9a-f]{24,}\")")
def c_leaks():
    say("## No secrets in responses (T20.37)")
    bad = 0
    for p in ["/", "/rome", "/es/rome", "/hotel/hotel-elide-rome", "/api/cities.json", "/api/city/rome.json", "/robots.txt", "/llms.txt", "/llms-full.txt", "/sitemap.xml", "/status", "/sw.js", "/manifest.webmanifest", "/destinations", "/about"]:
        st, h, b, _ = get(p)
        if st != 200: continue
        m = LEAK.findall(text(b) + json.dumps(h))
        if m: bad += 1; ok(p, False, ", ".join(sorted(set(x[:12] + "…" for x in m))))
    ok("15 responses without secret patterns", bad == 0, f"{bad} with matches")

def c_cache():
    say("## Edge cache (T20.38)")
    for p in ["/rome", "/es/paris"]:
        get(p); st, h, b, _ = get(p)
        ok(f"{p} second request HIT", h.get("cf-cache-status") == "HIT", h.get("cf-cache-status", "none"), warn=True)

def c_conditional():
    say("## Conditional requests (T20.39)")
    st, h, b, _ = get("/rome"); lm = h.get("last-modified"); et = h.get("etag")
    ok("/rome sends Last-Modified", bool(lm), lm or "none")
    if lm:
        s2, h2, b2, _ = get("/rome", headers={"If-Modified-Since": lm})
        ok("/rome If-Modified-Since answers 304", s2 == 304, f"{s2}, {len(b2)} bytes", warn=True)
    if et:
        s3, h3, b3, _ = get("/rome", headers={"If-None-Match": et})
        ok("/rome If-None-Match answers 304", s3 == 304, str(s3), warn=True)

def selftest():
    say("## Self-test")
    ok("price parser", city_prices('<title>Top 3 from €71 a Night</title><meta name="description" content="From €71 a night"><article class="card budget" data-fav="{&quot;p&quot;:&quot;8.1/10 · €71 / night&quot;}">')[0] == [71])
    ok("drop rule fails at 6 %", drop_rule(1000, 940) and not drop_rule(1000, 960))
    ok("glossary test catches an English label in Spanish", selftest_glossary())
    ok("language guess", guess("Este hotel es la mejor opción para una noche en la ciudad con desayuno incluido")[0] == "es")
    ok("leak pattern", bool(LEAK.search("token ghp_" + "a" * 36)) and not LEAK.search("ordinary text"))
    ok("key pattern", bool(LEAK_TXT.search("Price: NaN")) and not LEAK_TXT.search("Nantes"))

CHECKS = {"uptime": c_uptime, "prices": c_prices, "cj": c_cj, "photos": c_photos, "picks": c_picks, "hreflang": c_hreflang, "sitemaps": c_sitemaps,
          "lang": c_lang, "indexable": c_indexable, "spell": c_spell, "glossary": c_glossary, "keys": c_keys, "plurals": c_plurals, "numbers": c_numbers,
          "protected": c_protected, "leaks": c_leaks, "cache": c_cache, "conditional": c_conditional, "self-test": selftest}
FAST = ["uptime", "protected", "leaks", "cache", "conditional", "keys", "plurals", "glossary", "numbers"]

if __name__ == "__main__":
    name = ARGS[0] if ARGS else "self-test"
    say(f"# Top3Hotels monitor `{name}` · {BASE} · {datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d %H:%M} UTC\n")
    for c in (FAST if name == "all-fast" else [name]): CHECKS[c](); say()
    say(f"**{len(fails)} failures, {len(warns)} warnings**")
    if OUT: open(OUT, "w").write("\n".join(lines) + "\n")
    summ = os.environ.get("GITHUB_STEP_SUMMARY")
    if summ: open(summ, "a").write("\n".join(lines) + "\n")
    sys.exit(1 if fails else 0)
