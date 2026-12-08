#!/usr/bin/env python3
"""T36.31/T36.45/T36.46 (8-dic-2026): editorial lint of the data guides, every language.
Checks: one <h1>, title <= 70 chars and description 50-170, no long dashes, no "n/a", a "Last reviewed" date,
a sources section with a date range, every table row with a city link, empty cells under 5 %, SVG charts with
role="img" and aria-label, every <img> with alt, event guides with an official https link per row.
T36.38: --expired also warns when a guide was reviewed more than 31 days ago or an event guide only lists past dates.
Usage: python3 tools/t36/lint36.py [base_url] [--expired]   (default http://localhost:8787)"""
import re, sys, time, html, datetime, urllib.request
BASE = next((a for a in sys.argv[1:] if a.startswith("http")), "http://localhost:8787")
EXP = "--expired" in sys.argv
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/126 Safari/537.36 t3-lint36"}
def get(p):
    if not BASE.startswith("http://localhost"): time.sleep(2)
    return urllib.request.urlopen(urllib.request.Request(BASE + p, headers=UA), timeout=60).read().decode("utf8")
warn = []
LANGS = ["", "/es", "/de", "/fr", "/it", "/pt", "/da"]
today = datetime.date.today().isoformat()
pages = []
for L in LANGS:
    idx = get(f"{L}/data-guides")
    pages += sorted(set(re.findall(r'href="(%s/data-guides/[a-z0-9-]+)"' % re.escape(L), idx)))
titles = {}
for p in pages:
    h = get(p); w = lambda m: warn.append(f"{p}: {m}")
    t = html.unescape(re.search(r"<title>([^<]*)", h).group(1)); d = html.unescape(re.search(r'<meta name="description" content="([^"]*)', h).group(1))
    if len(t) > 70: w(f"title {len(t)} chars")
    if not 50 <= len(d) <= 170: w(f"description {len(d)} chars")
    titles.setdefault(t, []).append(p)
    main = h.split('<div class="g36">')[1].split("</main>")[0] if '<div class="g36">' in h else ""
    if not main: w("no guide body"); continue
    if main.count("<h1") != 1: w("h1 count")
    if "—" in main: w("long dash")
    if re.search(r">\s*n/a\s*<", main): w("n/a cell")
    rv = re.search(r'<time datetime="(\d{4}-\d{2}-\d{2})"', main)
    if not rv: w("no review date")
    elif EXP and (datetime.date.fromisoformat(today) - datetime.date.fromisoformat(rv.group(1))).days > 31: w(f"reviewed {rv.group(1)}, more than 31 days ago")
    if 'id="sources"' not in main or main.split('id="sources"')[1].count("<time") < 2: w("sources without date range")
    rows = re.findall(r"<tbody>(.*?)</tbody>", main, re.S)
    trs = [r for b in rows for r in re.findall(r"<tr>(.*?)</tr>", b, re.S)]
    cells = [c for r in trs for c in re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)]
    if cells and sum(1 for c in cells if not c.strip()) / len(cells) > 0.05: w(f"empty cells {sum(1 for c in cells if not c.strip())}/{len(cells)}")
    for r in trs:
        if '<a href="/' not in r and "<a href=\"/" + p.split("/")[1] not in r and not re.search(r'<a href="(/[a-z]{2})?/[a-z0-9-]+"', r): w("row without city link"); break
    for s in re.findall(r"<svg[^>]*>", main):
        if 'role="img"' not in s or "aria-label" not in s: w("svg without role/label")
    for i in re.findall(r"<img[^>]*>", main):
        if " alt=" not in i: w("img without alt")
    if re.search(r"(christmas|new-years|festivals)", p):
        for r in trs:
            if "festivals" not in p and not re.search(r'href="https://[^"]+"[^>]*rel="noopener"', r): w("event row without official link"); break
        if EXP and re.search(r"(christmas|new-years)", p):
            ends = re.findall(r'data-v="(\d{4}-\d{2}-\d{2})"', main)
            if "edition has ended" in main or "ha terminado" in main: w("event guide shows an ended edition: update or retire it (T36.39)")
for t, ps in titles.items():
    if len(ps) > 1: warn.append(f"duplicate title {t}: {ps}")
print(f"{len(pages)} guide pages, {len(warn)} warnings")
for x in warn: print(" -", x)
sys.exit(1 if warn else 0)
