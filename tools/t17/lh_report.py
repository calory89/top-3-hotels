#!/usr/bin/env python3
"""T17.40/T17.15/T17.31-33: Lighthouse (mobile, simulated throttling) for a list of URLs; writes a Markdown table.
Usage: python3 tools/t17/lh_report.py out.md [--cpu 6] URL...   (needs `lighthouse` and CHROME_PATH)"""
import sys, json, subprocess, tempfile, os
args = sys.argv[1:]
out = args.pop(0)
cpu = None
if args and args[0] == "--cpu":
    args.pop(0); cpu = args.pop(0)
rows = []
for u in args:
    f = tempfile.mktemp(suffix=".json")
    cmd = ["lighthouse", u, "--quiet", "--chrome-flags=--headless=new --no-sandbox", "--only-categories=performance,accessibility,best-practices,seo", "--output=json", f"--output-path={f}"]
    if cpu: cmd.append(f"--throttling.cpuSlowdownMultiplier={cpu}")
    subprocess.run(cmd, timeout=240, capture_output=True)
    try:
        d = json.load(open(f)); a = d["audits"]; c = d["categories"]
        sc = lambda k: round((c[k]["score"] or 0) * 100)
        rows.append(f"| {u} | {sc('performance')} | {sc('accessibility')} | {sc('best-practices')} | {sc('seo')} | {a['largest-contentful-paint']['displayValue']} | {a['total-blocking-time']['displayValue']} | {a['cumulative-layout-shift']['displayValue']} |")
        os.remove(f)
    except Exception as e:
        rows.append(f"| {u} | error: {e} | | | | | | |")
md = "| URL | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |\n|---|---|---|---|---|---|---|---|\n" + "\n".join(rows) + "\n"
open(out, "w").write(md)
print(md)
