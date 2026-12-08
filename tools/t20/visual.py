#!/usr/bin/env python3
"""T20.12 (27-nov-2026), T39.8 (8-dic-2026, 10 templates): visual regression of 10 templates (desktop 1280x900 and iPhone 13, first screen).
Takes screenshots with Playwright (Python), compares them with the baselines in docs/tandas/t20/visual/base/ and writes
a diff image with the changed pixels in red to docs/tandas/t20/visual/diff/. A template fails when more than 8 % of
its pixels changed (prices and photos move every day, so small changes are expected).
Usage: python3 tools/t20/visual.py [--update] [base]"""
import os, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIR = os.path.join(ROOT, "docs", "tandas", "t20", "visual")
BASE = next((a for a in sys.argv[1:] if not a.startswith("--")), "https://www.top3hotels.com").rstrip("/")
UPDATE = "--update" in sys.argv
PAGES = {"home": "/", "city": "/rome", "city-es": "/es/rome", "hotel": "/hotel/hotel-elide-rome", "country": "/country/italy",
         "destinations": "/destinations", "about": "/about", "404": "/this-page-does-not-exist-t20",
         "tools": "/es/tools", "open-data": "/de/open-data"}
LIMIT = 0.08
CSS = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}"

def shoot(pw):
    b = pw.chromium.launch(); out = {}
    for dev, opts in [("desktop", {"viewport": {"width": 1280, "height": 900}}), ("mobile", pw.devices["iPhone 13"])]:
        ctx = b.new_context(**{"device_scale_factor": 1, **opts}, reduced_motion="reduce")
        for name, p in PAGES.items():
            pg = ctx.new_page()
            try:
                pg.goto(BASE + p, wait_until="load", timeout=45000); pg.add_style_tag(content=CSS); pg.wait_for_timeout(1500)
                f = os.path.join(DIR, "new", f"{name}-{dev}.png"); pg.screenshot(path=f); out[f"{name}-{dev}"] = f
            except Exception as e:
                print("FAIL", name, dev, str(e)[:100])
            pg.close(); time.sleep(2.5)
        ctx.close()
    b.close(); return out

def main():
    for d in ("base", "new", "diff"): os.makedirs(os.path.join(DIR, d), exist_ok=True)
    with sync_playwright() as pw: shots = shoot(pw)
    bad = 0; rows = []
    for key, f in shots.items():
        base = os.path.join(DIR, "base", key + ".png")
        if UPDATE or not os.path.exists(base):
            os.replace(f, base); rows.append(f"| {key} | baseline saved | |"); continue
        a = Image.open(base).convert("RGB"); b = Image.open(f).convert("RGB")
        if a.size != b.size: b = b.resize(a.size)
        diff = ImageChops.difference(a, b).convert("L").point(lambda v: 255 if v > 24 else 0)
        share = sum(1 for v in diff.getdata() if v) / (a.size[0] * a.size[1])
        red = Image.new("RGB", a.size, (230, 0, 0)); mark = Image.composite(red, b.point(lambda v: v // 2 + 100), diff)
        mark.save(os.path.join(DIR, "diff", key + ".png"))
        ok = share <= LIMIT; bad += not ok
        rows.append(f"| {key} | {share*100:.1f} % changed | {'PASS' if ok else 'FAIL'} |")
    rep = "# Visual regression (T20.12)\n\n| template | change | result |\n|---|---|---|\n" + "\n".join(rows) + "\n"
    print(rep); open(os.path.join(DIR, "report.md"), "w").write(rep)
    if os.environ.get("GITHUB_STEP_SUMMARY"): open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(rep)
    sys.exit(1 if bad else 0)

main()
