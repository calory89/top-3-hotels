#!/usr/bin/env python3
"""T22.48: outbound links of the hero pages (EN), checked once each (GET, browser user agent, 1 s apart).
Booking.com/CJ affiliate links, share buttons and mailto are left out (they are redirects built per click).
Usage: python3 tools/t22/links22.py [--base http://localhost:8787] > docs/tandas/t22-enlaces.md"""
import re, sys, json, html, time, pathlib, urllib.request, collections, subprocess
R = pathlib.Path(__file__).resolve().parents[2]
base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else "http://localhost:8787"
heroes = json.load(open(R / "src/generated/gsc-cities.json"))
SKIP = re.compile(r"bstatic\.com$|booking\.com|anrdoezrs|dpbolvw|kqzyfj|jdoqocy|tkqlhce|wa\.me|facebook\.com/sharer|x\.com/intent|mailto:|top3hotels\.com|google\.com/maps")
urls = collections.defaultdict(set)
for s in heroes:
    h = urllib.request.urlopen(f"{base}/{s}", timeout=120).read().decode("utf8", "replace")
    h = re.sub(r"<(script|code)[^>]*>.*?</\1>", " ", h, flags=re.S)
    for u in re.findall(r'href="(https?://[^"]+)"', h):
        u = html.unescape(u)
        if not SKIP.search(u): urls[u].add(s)
rows, bad = [], 0
for u in sorted(urls):
    r = subprocess.run(["curl", "-s", "-o", "/dev/null", "-L", "-m", "20", "-A", "Mozilla/5.0 (X11; Linux x86_64) Chrome/124", "-w", "%{http_code}", u], capture_output=True, text=True)
    code = r.stdout.strip() or "000"
    ok = code.startswith(("2", "3")) or code in ("401", "403", "429", "405")  # 401/403/429: the site blocks robots, not a dead link
    bad += not ok
    rows.append(f"| {u} | {code} | {'ok' if ok else 'ROTO'} | {', '.join(sorted(urls[u])[:3])} |")
    time.sleep(1)
print(f"# Enlaces salientes de las ciudades héroe (T22.48)\n\n{len(urls)} URL únicas en {len(heroes)} páginas EN; rotos: {bad}.\n\n| URL | HTTP | Estado | Páginas |\n|---|---|---|---|\n" + "\n".join(rows))
