#!/usr/bin/env python3
"""T37 (adelantado en T36, 8-dic-2026): static accessibility and text lint on a sample of templates in 7 languages.
Checks per page: <html lang> matches the URL language (T37.9), exactly one skip link (T37.8), heading levels never jump
(h1 then h3 without h2) and one h1 (T37.5), header/main/footer/nav landmarks (T37.42), no positive tabindex (T37.45),
no autoplay media (T37.46), tables with <th> (T37.14), no long dashes (T37.28), no banned words (T37.29), no double spaces
in visible text (T37.30), unique titles (T37.41).
Usage: python3 tools/t37/a11y_lint.py [base]   (default http://localhost:8787)"""
import re, sys, html, time, urllib.request, collections
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
UA = {"User-Agent": "Mozilla/5.0 Chrome/126 t3-a11y37"}
PATHS = ["/", "/rome", "/paris", "/london", "/barcelona", "/destinations", "/country/italy", "/data-guides", "/data-guides/winter-in-europe", "/events", "/answers", "/how-we-choose", "/trust", "/lists", "/guides", "/compare/rome/paris"]
LANGS = ["", "/es", "/de", "/fr", "/it", "/pt", "/da"]
BANNED = re.compile(r"\b(honest(ly)?|guaranteed|best price guaranteed|el mejor precio|garantizad[oa]|honesto|garantiert|garanti|garantito|garantido)\b", re.I)
def get(p):
    if not BASE.startswith("http://localhost"): time.sleep(2)
    try:
        r = urllib.request.urlopen(urllib.request.Request(BASE + p, headers=UA), timeout=60); return r.status, r.read().decode("utf8", "replace")
    except urllib.error.HTTPError as e: return e.code, ""
issues = collections.defaultdict(list); titles = collections.defaultdict(list); n = 0
for L in LANGS:
    for p in PATHS:
        u = (L + p) if p != "/" else (L or "/")
        st, h = get(u)
        if st != 200: continue
        n += 1; add = lambda k, m="": issues[k].append(f"{u} {m}".strip())
        lang = (re.search(r'<html[^>]*lang="([a-z]{2})', h) or [None, ""])[1]
        if lang != (L[1:] or "en"): add("T37.9 lang", lang)
        if len(re.findall(r'<a[^>]+href="#(main|content)[^"]*"[^>]*class="[^"]*skip|class="[^"]*skip[^"]*"[^>]*href="#', h)) != 1: add("T37.8 skip link", str(len(re.findall(r"skip", h))))
        body = re.sub(r"<(script|style|svg|template|noscript)[^>]*>.*?</\1>", " ", h, flags=re.S)
        lv = [int(x) for x in re.findall(r"<h([1-6])[\s>]", body)]
        if lv.count(1) != 1: add("T37.5 h1 count", str(lv.count(1)))
        for a, b in zip(lv, lv[1:]):
            if b > a + 1: add("T37.5 heading jump", f"h{a}->h{b}"); break
        for lm in ["<header", "<main", "<footer", "<nav"]:
            if lm not in body: add("T37.42 landmark", lm)
        if re.search(r'tabindex="[1-9]', body): add("T37.45 tabindex>0")
        if re.search(r"<(video|audio)[^>]*autoplay", h): add("T37.46 autoplay")
        for t in re.findall(r"<table[^>]*>.*?</table>", body, re.S):
            if "<th" not in t: add("T37.14 table without th"); break
        txt = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(code|pre)[^>]*>.*?</\1>", " ", body, flags=re.S)))
        if "—" in txt: add("T37.28 long dash", repr(txt[max(0, txt.index("—") - 40): txt.index("—") + 20]))
        m = BANNED.search(txt)
        if m: add("T37.29 banned word", repr(txt[max(0, m.start() - 40): m.end() + 20]))
        vis = re.sub(r"<[^>]+>", "\n", re.sub(r"<(code|pre|textarea)[^>]*>.*?</\1>", " ", body, flags=re.S))
        if re.search(r"\S  +\S", html.unescape(vis)): add("T37.30 double space", repr(re.search(r".{0,30}\S  +\S.{0,20}", html.unescape(vis)).group(0)))
        if re.search(r"\s[,.;:](?=\s)", html.unescape(re.sub(r"<[^>]+>", "", vis))): pass
        titles[(re.search(r"<title>([^<]*)", h) or [None, ""])[1]].append(u)
for t, us in titles.items():
    if len(us) > 1: issues["T37.41 duplicate title"].append(f"{t}: {us}")
print(f"{n} pages")
for k in sorted(issues): print(f"{k}: {len(issues[k])}"); [print("   ", x) for x in issues[k][:6]]
