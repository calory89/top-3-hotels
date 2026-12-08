#!/usr/bin/env python3
"""T39 (adelantado en T38, 8-dic-2026): one weekly script for the live-site checks that were not covered by the T20 monitors.

Checks (name in brackets = point of docs/MEJORAS-1000-RONDA2.md):
  [T39.1]  50 key URLs: 200, <title>, canonical on the site, no "NaN"/"undefined"/"null €" in the text
  [T39.3]  every city in the open data has its 3 picks; a city page whose data lacks them must be noindex (WARN only: data, not code)
  [T39.4]  price date: reference prices older than 60 days and Booking.com checks older than 90 days give a WARN with the count
  [T39.5]  duplicate <title> and duplicate <h1> across the sampled indexable pages
  [T39.19] HTML size per template (home, city, hotel, list, tool, guide, legal) under a budget (WARN over it)
  [T39.33] price format: no "€NaN", no "€0" prices, euro amounts with the separators of the page language
  [T39.34] internal links of the sampled pages (sample of 120): 200 or a redirect to a 200
  [T39.35] images of the sampled pages (sample of 60): 200 with an image content type
  [T39.36] open data schema: /data/top3hotels.json rows with the documented fields and types; CSV header
  [T39.37] llms.txt: every link on the site answers 200 (sample of 40)
  [T39.38] feeds: /events.atom parses as Atom with entries, /feed.json is JSON Feed 1.1 with items
  [T39.39] manifest and service worker: /manifest.webmanifest has name, start_url and icons that load; /sw.js is JavaScript
Nothing is written to the site. Requests are serial with DELAY seconds between them (the site answers 429 to fast clients).
Usage: DELAY=1.5 python3 tools/t39/site39.py [base] [report.json]   (exit 1 on FAIL; WARN never fails)
"""
import json, os, re, sys, time, random, urllib.request, urllib.error, datetime, html as H
from xml.etree import ElementTree as ET

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://www.top3hotels.com").rstrip("/")
OUT = sys.argv[2] if len(sys.argv) > 2 else ""
DELAY = float(os.environ.get("DELAY", "1.5" if "localhost" not in BASE else "0"))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36 top3-site39"
TODAY = datetime.date.fromisoformat(os.environ.get("TODAY", datetime.date.today().isoformat()))
rows, cache = [], {}

class NoRedir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op_noredir = urllib.request.build_opener(NoRedir)
op = urllib.request.build_opener()

def get(path, redirect=True, method="GET"):
    url = path if path.startswith("http") else BASE + path
    key = (url, redirect, method)
    if key in cache: return cache[key]
    time.sleep(DELAY)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en"}, method=method)
    for attempt in range(3):
        try:
            r = (op if redirect else op_noredir).open(req, timeout=60)
            res = (r.status, {k.lower(): v for k, v in r.headers.items()}, r.read() if method == "GET" else b"")
            break
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 2: time.sleep(8); continue
            res = (e.code, {k.lower(): v for k, v in e.headers.items()}, e.read() if method == "GET" else b""); break
        except Exception as e:
            res = (0, {}, str(e).encode()); break
    cache[key] = res
    return res

def check(code, name, ok, info="", warn=False):
    lvl = "PASS" if ok else ("WARN" if warn else "FAIL")
    rows.append({"code": code, "name": name, "level": lvl, "info": str(info)[:300]})
    if lvl != "PASS": print(f"{lvl} [{code}] {name}: {info}", flush=True)

def text(b): return b.decode("utf-8", "replace")
def visible(h):
    h = re.sub(r"<(script|style|template)[^>]*>.*?</\1>", " ", h, flags=re.S)
    return H.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h)))

KEY = ["/", "/es", "/de", "/fr", "/it", "/pt", "/da", "/destinations", "/lists", "/rome", "/paris", "/london", "/lisbon", "/barcelona",
       "/es/madrid", "/de/berlin", "/fr/lyon", "/it/milan", "/pt/porto", "/da/copenhagen", "/new-york", "/tokyo", "/hotel-price-index",
       "/open-data", "/how-we-choose", "/tools", "/es/tools", "/compare-cities", "/best-month", "/trip-cost", "/city-prices", "/price-map",
       "/route-planner", "/widget", "/events", "/data-guides", "/es/data-guides", "/accessibility", "/contact", "/press", "/faq",
       "/affiliate-disclosure", "/imprint", "/map", "/near-me", "/budget", "/awards", "/rated-9-under-60", "/photo-policy", "/trust"]
LANGS = {"es": ",", "de": ",", "fr": ",", "it": ",", "pt": ",", "da": ",", "en": "."}

def main():
    pages = {}
    # [T39.1] key URLs
    for p in KEY:
        st, h, b = get(p)
        check("T39.1", f"200 {p}", st == 200, st)
        if st != 200: continue
        s = text(b); pages[p] = s
        t = re.search(r"<title>(.*?)</title>", s, re.S)
        check("T39.1", f"title {p}", bool(t and t.group(1).strip()), "missing")
        c = re.search(r'<link rel="canonical" href="([^"]+)"', s)
        if re.search(r'name="robots" content="[^"]*noindex', s): c = c or re.match(r"(.*)", "https://www.top3hotels.com (noindex: canonical not required)")
        check("T39.1", f"canonical {p}", bool(c and c.group(1).startswith("https://www.top3hotels.com")), c.group(1) if c else "missing")
        v = visible(s)
        bad = re.findall(r".{0,30}\b(?:NaN|undefined)\b.{0,30}|.{0,20}null\s?€.{0,10}", v)
        check("T39.1", f"no NaN/undefined {p}", not bad, bad[:2])

    # [T39.5] duplicate titles and h1 among the indexable pages of the sample
    titles, h1s = {}, {}
    for p, s in pages.items():
        if re.search(r'name="robots" content="[^"]*noindex', s): continue
        t = re.search(r"<title>(.*?)</title>", s, re.S); h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
        if t: titles.setdefault(H.unescape(t.group(1).strip()), []).append(p)
        if h1: h1s.setdefault(visible(h1.group(1)).strip(), []).append(p)
    dt = {k: v for k, v in titles.items() if len(v) > 1}; dh = {k: v for k, v in h1s.items() if len(v) > 1}
    check("T39.5", "no duplicate titles", not dt, dt); check("T39.5", "no duplicate h1", not dh, dh, warn=True)

    # [T39.33] price format per language
    for p, s in pages.items():
        v = visible(s)
        zero = re.compile(r"€\s?(?:NaN|0(?:[.,]0+)?)(?![\d.,])|(?<![\d.,])(?:NaN|0(?:[.,]0+)?)\s?€(?!\s?\d)")
        check("T39.33", f"no €NaN or €0 {p}", not zero.search(v), [v[max(0, m.start() - 25):m.end() + 10] for m in zero.finditer(v)][:2])
        L = p.split("/")[1] if p.count("/") >= 1 and p.split("/")[1] in LANGS else "en"
        if L != "en":
            wrong = re.findall(r"\d{1,3}\.\d{2}\s?€", v)  # 12.50 € in a comma-decimal language
            check("T39.33", f"decimal separator {p}", not wrong, wrong[:3], warn=True)

    # [T39.19] size per template
    BUDGET = {"/": 260, "/rome": 330, "/lists": 260, "/tools": 200, "/data-guides": 260, "/imprint": 160, "/city-prices": 200}
    hot = re.findall(r'href="(/hotel/[a-z0-9-]+)"', pages.get("/rome", ""))
    if hot:
        st, h, b = get(hot[0]); check("T39.19", f"hotel page 200 {hot[0]}", st == 200, st)
        if st == 200: pages[hot[0]] = text(b); BUDGET[hot[0]] = 260
    for p, kb in BUDGET.items():
        if p in pages:
            n = len(pages[p].encode()) / 1024
            check("T39.19", f"html under {kb} KB {p}", n <= kb, f"{n:.0f} KB", warn=True)

    # [T39.34] internal links / [T39.35] images (fixed sample, seed 39)
    random.seed(39)
    links, imgs = set(), set()
    for p, s in pages.items():
        for u in re.findall(r'href="(/[^"#?]*)"', s):
            if not re.search(r"\.(ics|csv|json|xml|pdf|txt|atom)$|^/_t3/|^/cdn-cgi/", u): links.add(u)
        for u in re.findall(r'<img[^>]+src="([^"]+)"', s):
            if u.startswith("/") or u.startswith(BASE): imgs.add(u.replace(BASE, ""))
    for u in random.sample(sorted(links), min(120, len(links))):
        st, h, b = get(u, method="GET")
        check("T39.34", f"internal link {u}", st == 200, st)
    for u in random.sample(sorted(imgs), min(60, len(imgs))):
        st, h, b = get(u)
        check("T39.35", f"image {u}", st == 200 and h.get("content-type", "").startswith("image/"), f"{st} {h.get('content-type','')}")

    # [T39.36] open data schema / [T39.3] 3 picks per city / [T39.4] price age
    st, h, b = get("/data/top3hotels.json")
    check("T39.36", "open data 200 JSON", st == 200 and "json" in h.get("content-type", ""), st)
    if st == 200:
        d = json.loads(b)
        for k in ["name", "license", "attribution", "notes", "rows"]: check("T39.36", f"open data key {k}", k in d)
        F = {"city": str, "country": str, "slug": str, "cat": str, "name": str, "stars": (int, float, type(None)), "score": (int, float, type(None)), "reviews": (int, type(None)), "nightly": (int, float)}
        nocc = sum(1 for r in d.get("rows", []) if not isinstance(r.get("cc"), str))  # cities added by the Worker come without cc/id/booking (8-dic)
        check("T39.36", f"rows without country code: {nocc}", nocc == 0, f"{nocc} rows (cities added by the Worker)", warn=True)
        bad = [r.get("slug") for r in d.get("rows", []) if any(not isinstance(r.get(k), t) for k, t in F.items())]
        check("T39.36", f"rows with the documented fields ({len(d.get('rows', []))})", not bad, bad[:5])
        cats = {}
        for r in d.get("rows", []): cats.setdefault(r.get("slug"), set()).add(r.get("cat"))
        short = sorted(s for s, c in cats.items() if len(c) < 3)
        check("T39.3", f"cities with fewer than 3 picks in the open data: {len(short)} of {len(cats)}", not short, short[:10], warn=True)
        for s in short[:5]:
            st2, h2, b2 = get("/" + s)
            if st2 == 200: check("T39.3", f"city without 3 picks is noindex /{s}", 'noindex' in (re.search(r'name="robots" content="([^"]*)"', text(b2)) or [None, ""])[1], "indexable")
        m = re.search(r"(\d{1,2}) to (\d{1,2}) (\w{3}) (\d{4})", d.get("notes", ""))
        if m:
            ref = datetime.datetime.strptime(f"{m.group(1)} {m.group(3)} {m.group(4)}", "%d %b %Y").date()
            age = (TODAY - ref).days
            check("T39.4", f"reference prices of {ref.isoformat()} are {age} days old (limit 60)", age <= 60, f"{age} days: refresh the prices", warn=True)
        old = 0
        for r in d.get("rows", []):
            try:
                c = r.get("checked", "")
                dc = datetime.date.fromisoformat(c) if re.match(r"\d{4}-\d{2}-\d{2}$", c) else datetime.datetime.strptime(c, "%d %b %Y").date()
                if (TODAY - dc).days > 90: old += 1
            except Exception: pass
        check("T39.4", f"Booking.com checks older than 90 days: {old}", old == 0, f"{old} rows", warn=True)
    st, h, b = get("/data/top3hotels.csv")
    check("T39.36", "open data CSV header", st == 200 and text(b).splitlines()[0].count(",") >= 8 if st == 200 and b else False, st)

    # [T39.37] llms.txt
    st, h, b = get("/llms.txt")
    check("T39.37", "llms.txt 200", st == 200, st)
    if st == 200:
        ls = sorted(set(re.findall(r"\((https://www\.top3hotels\.com[^)\s]*)\)", text(b))))
        for u in random.sample(ls, min(40, len(ls))):
            st2, _, _ = get(u.replace("https://www.top3hotels.com", "") or "/")
            check("T39.37", f"llms link {u}", st2 == 200, st2)

    # [T39.38] feeds
    st, h, b = get("/events.atom")
    try:
        root = ET.fromstring(b); n = len(root.findall("{http://www.w3.org/2005/Atom}entry"))
        check("T39.38", f"events.atom is Atom with {n} entries", st == 200 and n > 0, st)
    except Exception as e: check("T39.38", "events.atom parses", False, e)
    st, h, b = get("/feed.json")
    try:
        j = json.loads(b); check("T39.38", f"feed.json JSON Feed with {len(j.get('items', []))} items", st == 200 and "jsonfeed.org" in j.get("version", "") and len(j.get("items", [])) > 0, st)
    except Exception as e: check("T39.38", "feed.json parses", False, e)

    # [T39.39] manifest and service worker
    st, h, b = get("/manifest.webmanifest")
    try:
        m = json.loads(b)
        check("T39.39", "manifest name, start_url, icons", st == 200 and m.get("name") and m.get("start_url") and m.get("icons"), st)
        for ic in (m.get("icons") or [])[:3]:
            st2, h2, _ = get(ic["src"]); check("T39.39", f"manifest icon {ic['src']}", st2 == 200 and h2.get("content-type", "").startswith("image/"), st2)
    except Exception as e: check("T39.39", "manifest parses", False, e)
    st, h, b = get("/sw.js")
    check("T39.39", "sw.js is JavaScript", st == 200 and "javascript" in h.get("content-type", "") and b"fetch" in b, f"{st} {h.get('content-type','')}")

    fails = [r for r in rows if r["level"] == "FAIL"]; warns = [r for r in rows if r["level"] == "WARN"]
    summ = f"{len(rows) - len(fails) - len(warns)} PASS, {len(warns)} WARN, {len(fails)} FAIL ({BASE}, {TODAY.isoformat()})"
    print(summ)
    if OUT: json.dump({"base": BASE, "date": TODAY.isoformat(), "summary": summ, "rows": rows}, open(OUT, "w"), ensure_ascii=False, indent=1)
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
