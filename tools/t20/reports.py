#!/usr/bin/env python3
"""T20.29 and T20.30 (27-nov-2026): weekly 404 report with 301 proposals and weekly bot report.
Both endpoints are protected: set the repository secret T3_KEY (the existing key of the Worker). Without it the
script says so and exits 0, so the workflow stays green until the secret exists.
Usage: T3_KEY=... python3 tools/t20/reports.py 404s|bots"""
import os, sys, json, difflib, collections, urllib.request, urllib.parse
BASE = "https://www.top3hotels.com"; KEY = os.environ.get("T3_KEY", "")
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/126 Safari/537.36 t3-qa"}
def get(p):
    return json.loads(urllib.request.urlopen(urllib.request.Request(BASE + p, headers=UA), timeout=60).read())
def rows(j):
    if isinstance(j, dict):
        for k in ("items", "rows", "top", "data", "list"):
            if isinstance(j.get(k), list): return j[k]
        return [{"path": k, "count": v} for k, v in j.items() if isinstance(v, (int, float))]
    return j if isinstance(j, list) else []
out = []
def say(s=""): out.append(s); print(s)
what = sys.argv[1] if len(sys.argv) > 1 else "404s"
if what == "indexables":
    # T21.39 (ronda 2): indexable URLs (all sitemaps) added and removed since last week's snapshot (no key needed)
    import re, time, gzip, pathlib
    def txt(p):
        time.sleep(2)  # the site answers 429 to fast clients
        return urllib.request.urlopen(urllib.request.Request(BASE + p, headers=UA), timeout=120).read().decode("utf8", "replace")
    def fam(u):
        q = re.sub(r"^/(es|de|fr|it|pt|da)(?=/|$)", "", u) or "/"
        parts = q.strip("/").split("/")
        return "/{city}" if len(parts) == 1 and parts[0] else "/" + parts[0] + "/*" if parts[0] else "/"
    maps = re.findall(r"<loc>https://www\.top3hotels\.com([^<]+)</loc>", txt("/sitemap.xml"))
    cur = set()
    for m in maps:
        try: cur |= {u for u in re.findall(r"<loc>https://www\.top3hotels\.com([^<]*)</loc>", txt(m))}
        except Exception as e: say(f"- {m}: {e}")
    snap = pathlib.Path(os.environ.get("T3_SNAP", "indexables.txt.gz"))
    prev = set(gzip.open(snap, "rt").read().split()) if snap.exists() else None
    say(f"# Indexable URLs in the sitemaps (T21.39)\n\n{len(maps)} sitemaps, {len(cur)} URLs this week" + (f", {len(prev)} last week." if prev is not None else ". No snapshot from last week yet."))
    if prev is not None:
        new, gone = cur - prev, prev - cur
        fc = collections.Counter(fam(u) for u in new); fg = collections.Counter(fam(u) for u in gone)
        say("\n| family | new | removed |\n|---|---:|---:|")
        for f in sorted(set(fc) | set(fg), key=lambda f: -(fc[f] + fg[f]))[:40]: say(f"| {f} | {fc[f]} | {fg[f]} |")
        say("\nExamples new: " + ", ".join(sorted(new)[:10])); say("Examples removed: " + ", ".join(sorted(gone)[:10]))
    gzip.open(snap, "wt").write("\n".join(sorted(cur)))
    if os.environ.get("GITHUB_STEP_SUMMARY"): open(os.environ["GITHUB_STEP_SUMMARY"], "a").write("\n".join(out) + "\n")
    sys.exit(0)
if not KEY:
    say(f"T3_KEY secret not set: the {what} report needs the protected endpoint key (Necesita a Carlos)."); sys.exit(0)
if what == "404s":
    data = rows(get("/api/404s?key=" + urllib.parse.quote(KEY)))
    slugs = [c[0] for c in get("/api/cities.json")]
    say("# 404s of the week with 301 proposals (T20.29)\n\n| path | hits | proposed 301 |\n|---|---|---|")
    for r in sorted(data, key=lambda r: -float(r.get("count", r.get("n", 0)) or 0))[:100]:
        p = str(r.get("path") or r.get("p") or r.get("url") or ""); n = r.get("count", r.get("n", ""))
        last = p.rstrip("/").rsplit("/", 1)[-1].lower()
        m = difflib.get_close_matches(last, slugs, n=1, cutoff=0.8)
        say(f"| {p} | {n} | {'/' + m[0] if m else ''} |")
else:
    data = rows(get("/api/bot-log?key=" + urllib.parse.quote(KEY)))
    by = collections.Counter(); pages = collections.Counter()
    for r in data:
        by[str(r.get("bot") or r.get("ua") or r.get("agent") or "?")[:40]] += int(r.get("count", 1) or 1)
        pages[str(r.get("path") or r.get("p") or "?")] += int(r.get("count", 1) or 1)
    say("# Bot visits of the week (T20.30)\n\n| bot | hits |\n|---|---|"); [say(f"| {b} | {n} |") for b, n in by.most_common(30)]
    say("\n| page | hits |\n|---|---|"); [say(f"| {p} | {n} |") for p, n in pages.most_common(30)]
if os.environ.get("GITHUB_STEP_SUMMARY"): open(os.environ["GITHUB_STEP_SUMMARY"], "a").write("\n".join(out) + "\n")
