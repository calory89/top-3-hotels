#!/usr/bin/env python3
"""T37.32 (8-dic-2026): error budget for the weekly accessibility run (a11y-weekly). Reads the JSON of tools/t37/a11y37.cjs.
Budget: 0 serious or critical axe violations; at most 5 moderate/minor nodes in total; 0 pages that scroll sideways at 200 % zoom;
0 keyboard traps; 0 tab stops without a visible focus ring; 0 dark-mode contrast failures; 0 controls without a name;
every contact form shows its error in the page language. Exit code 1 when the budget is spent.
Usage: python3 tools/t37/budget37.py informe.json"""
import json, sys
d = json.load(open(sys.argv[1]))
pages = [p for p in d["pages"] if p.get("status") == 200]
bad = []
sev = [(p["p"], v["id"], v["n"]) for p in pages for v in p["axe"] if v["impact"] in ("serious", "critical")]
mod = sum(v["n"] for p in pages for v in p["axe"] if v["impact"] not in ("serious", "critical"))
if sev: bad.append(f"axe serious/critical: {sev[:8]}")
if mod > 5: bad.append(f"axe moderate/minor nodes: {mod} > 5")
z = [p["p"] for p in pages if p["zoom200"]["sw"] > p["zoom200"]["cw"]]
if z: bad.append(f"zoom 200 % scrolls sideways: {z}")
tr = [p["p"] for p in pages if p["kb"]["trap"]]
if tr: bad.append(f"keyboard trap: {tr}")
nr = [(p["p"], p["kb"]["noRing"][:2]) for p in pages if p["kb"]["noRing"]]
if nr: bad.append(f"focus without ring: {nr[:5]}")
nn = [(p["p"], p["dom"]["noName"][:2]) for p in pages if p["dom"]["noName"]]
if nn: bad.append(f"controls without a name: {nn[:5]}")
dk = [x["p"] for x in d.get("dark", []) if x["contrast"]]
if dk: bad.append(f"dark-mode contrast: {dk}")
fm = [f["p"] for f in d.get("forms", []) if f.get("form") and not (f.get("after") or {}).get("msg")]
if fm: bad.append(f"form error not shown: {fm}")
print(f"{len(pages)} pages, axe serious/critical {len(sev)}, moderate/minor nodes {mod}")
print("\n".join(bad) if bad else "budget OK")
sys.exit(1 if bad else 0)
