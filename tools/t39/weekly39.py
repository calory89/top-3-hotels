#!/usr/bin/env python3
"""T39.9, T39.10, T39.21, T39.44, T39.48 (8-dic-2026): one weekly report for the whole site.

Sections:
  a. Search (copied from the last GSC report in docs/gsc-weekly/latest.md, written by the GSC session; nothing is estimated)
  b. GitHub Actions: runs, minutes and failures per workflow over the last DAYS days, with the failing step of the last failure
     (monthly review of broken tests = this table; CI time of ci-tests against the 10 min budget)
  c. Response time of the origin and of the Worker: TTFB of 12 URLs, 3 tries each (median), with an alert over the budget
  d. Alerts: everything above its threshold, listed once. Alerts only go to this report (no mail, chat or third party).

Usage: python3 tools/t39/weekly39.py [out.md] [--days 7] [--no-net]
Env: GITHUB_TOKEN (optional, raises the API limit), REPO (default calory89/top-3-hotels), BASE (default https://www.top3hotels.com)
"""
import json, os, re, statistics, sys, time, urllib.request, datetime as dt

REPO = os.environ.get("REPO", "calory89/top-3-hotels")
BASE = os.environ.get("BASE", "https://www.top3hotels.com").rstrip("/")
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 top3hotels-weekly"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TTFB_BUDGET_MS = 1500     # median TTFB per URL; over it = alert
COLD_BUDGET_MS = 3000    # uncached try (cache-busting query) = origin or Worker render time
CI_BUDGET_MIN = 10        # ci-tests must stay under 10 min (T39.44)
URLS = ["/", "/rome", "/es/rome", "/de/berlin", "/hotel/hotel-elide-rome", "/es/accessibility", "/es/open-data",
        "/city-prices", "/es/price-map", "/de/trip-cost", "/es/pools/quarteira", "/tools"]

args = [a for a in sys.argv[1:] if not a.startswith("--")]
OUT = args[0] if args else None
DAYS = int(sys.argv[sys.argv.index("--days") + 1]) if "--days" in sys.argv else 7
NONET = "--no-net" in sys.argv
if "--days" in sys.argv and OUT == str(DAYS):
    OUT = None


def gh(path):
    req = urllib.request.Request("https://api.github.com/" + path, headers={"Accept": "application/vnd.github+json", "User-Agent": "t39"})
    tok = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if tok:
        req.add_header("Authorization", "Bearer " + tok)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def actions_section(alerts):
    since = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=DAYS)).strftime("%Y-%m-%d")
    runs, page = [], 1
    while page <= 5:
        d = gh(f"repos/{REPO}/actions/runs?per_page=100&page={page}&created=%3E%3D{since}")
        runs += d.get("workflow_runs", [])
        if len(d.get("workflow_runs", [])) < 100:
            break
        page += 1
    agg = {}
    for r in runs:
        if r.get("status") != "completed":
            continue
        name = r["name"].split("/")[-1].replace(".yml", "")
        mins = max(0.0, (ts(r["updated_at"]) - ts(r["run_started_at"])).total_seconds() / 60)
        a = agg.setdefault(name, {"n": 0, "min": 0.0, "max": 0.0, "fail": 0, "last": None, "lastfail": None})
        a["n"] += 1; a["min"] += mins; a["max"] = max(a["max"], mins)
        if a["last"] is None:
            a["last"] = r
        if r.get("conclusion") not in ("success", "skipped", "cancelled"):
            a["fail"] += 1
            if a["lastfail"] is None:
                a["lastfail"] = r
    lines = [f"## b. GitHub Actions (last {DAYS} days)", "",
             "The repository is public, so Actions minutes are free; minutes are shown to keep runs short and polite with the site.", "",
             "| Workflow | Runs | Minutes | Longest | Failed | Last result | Failing step (last failure) |", "|---|---:|---:|---:|---:|---|---|"]
    total = 0.0
    for name, a in sorted(agg.items(), key=lambda kv: -kv[1]["min"]):
        total += a["min"]
        step = ""
        if a["lastfail"] is not None:
            try:
                jobs = gh(f"repos/{REPO}/actions/runs/{a['lastfail']['id']}/jobs").get("jobs", [])
                bad = [f"{j['name']}: {s['name']}" for j in jobs for s in j.get("steps", []) if s.get("conclusion") == "failure"]
                step = "; ".join(bad)[:140].replace("|", "/")
            except Exception as e:
                step = f"(jobs not readable: {str(e)[:40]})"
        last = a["last"].get("conclusion") or "?"
        lines.append(f"| {name} | {a['n']} | {a['min']:.1f} | {a['max']:.1f} | {a['fail']} | {last} | {step} |")
        if last == "failure":
            alerts.append(f"Workflow **{name}** failed on its last run ({a['last']['created_at'][:10]}): {step or 'see the run'}")
        if name == "ci-tests" and a["max"] > CI_BUDGET_MIN:
            alerts.append(f"ci-tests took {a['max']:.1f} min (budget {CI_BUDGET_MIN} min)")
    lines += ["", f"Total: {len(runs)} runs, {total:.1f} minutes."]
    return lines


def ttfb(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html"})
    t = time.perf_counter()
    with urllib.request.urlopen(req, timeout=30) as r:
        r.read(1)
        ms = (time.perf_counter() - t) * 1000
        by = "Worker" if r.headers.get("x-t3-vid") else "origin"
        cache = r.headers.get("x-t3-h3c") or r.headers.get("cf-cache-status") or "-"
        code = r.status
    return ms, by, code, cache


def speed_section(alerts):
    lines = ["## c. Response time (TTFB, median of 3, from the runner)", "",
             f"Budget: {TTFB_BUDGET_MS} ms for the median and {COLD_BUDGET_MS} ms for the uncached try. Every page passes through the Worker; \"Worker\" = rendered by it (`x-t3-vid` header), \"origin\" = passed through from the origin server. The uncached try adds `?t39=<time>` so the edge cache cannot answer.", "",
             "| URL | Served by | Status | Cache (1st try) | TTFB median (ms) | Uncached (ms) | Tries (ms) |", "|---|---|---:|---|---:|---:|---|"]
    by_kind = {}
    for p in URLS:
        tries, by, code, first = [], "?", 0, None
        for _ in range(3):
            try:
                ms, by, code, cache = ttfb(BASE + p); tries.append(ms)
                first = first or cache
            except Exception as e:
                code = getattr(e, "code", 0) or 0
            time.sleep(2)
        try:
            cold = ttfb(BASE + p + ("&" if "?" in p else "?") + f"t39={int(time.time())}")[0]
        except Exception:
            cold = 0
        time.sleep(2)
        med = statistics.median(tries) if tries else 0
        by_kind.setdefault(by, []).append((med, cold))
        lines.append(f"| {p} | {by} | {code} | {first or '-'} | {med:.0f} | {cold:.0f} | {', '.join(f'{x:.0f}' for x in tries)} |")
        if code != 200:
            alerts.append(f"{p} answered {code}")
        elif med > TTFB_BUDGET_MS:
            alerts.append(f"{p} ({by}) TTFB {med:.0f} ms over {TTFB_BUDGET_MS} ms")
        if cold > COLD_BUDGET_MS:
            alerts.append(f"{p} ({by}) uncached TTFB {cold:.0f} ms over {COLD_BUDGET_MS} ms")
    lines.append("")
    for k, v in by_kind.items():
        lines.append(f"- {k}: median {statistics.median([a for a, b in v]):.0f} ms, uncached median {statistics.median([b for a, b in v]):.0f} ms over {len(v)} URLs")
    return lines


def gsc_section():
    p = os.path.join(ROOT, "docs", "gsc-weekly", "latest.md")
    if not os.path.exists(p):
        return ["## a. Search (GSC)", "", "No GSC report in docs/gsc-weekly yet."]
    txt = open(p, encoding="utf-8").read()
    head = txt.splitlines()[0].lstrip("# ").strip()
    m = re.search(r"## a\. Totals\s*\n(.*?)\n\n", txt, re.S)
    out = ["## a. Search (GSC)", "", f"From `docs/gsc-weekly/latest.md` ({head}). Numbers come from the GSC API; nothing is estimated here.", ""]
    out += (m.group(1).strip().splitlines() if m else ["(totals table not found)"])
    return out


def main():
    alerts, body = [], []
    now = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    body += gsc_section() + [""]
    if not NONET:
        try:
            body += actions_section(alerts) + [""]
        except Exception as e:
            body += ["## b. GitHub Actions", "", f"API not reachable: {str(e)[:120]}", ""]
        body += speed_section(alerts) + [""]
    head = [f"# Weekly site report: top3hotels.com, {now}", "",
            "One report for search, tests and speed (T39.10). Alerts are only written here: nothing is sent to anyone.", "",
            "## d. Alerts", ""] + ([f"- {a}" for a in alerts] or ["- None."]) + [""]
    md = "\n".join(head + body) + "\n"
    if OUT:
        open(OUT, "w", encoding="utf-8").write(md)
    print(md)
    summ = os.environ.get("GITHUB_STEP_SUMMARY")
    if summ:
        open(summ, "a", encoding="utf-8").write(md)


if __name__ == "__main__":
    main()
