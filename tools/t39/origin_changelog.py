#!/usr/bin/env python3
"""T39.25 (8-dic-2026): docs/origin-changelog.md, one line per publication of the origin (pub/_lovable of webs-estaticas),
built from docs/tandas/log.md (title of each tanda, its first bullet and the pub/_lovable commits it names).
The Worker has its own docs/worker-changelog.md. Rollback of any line: tools/t39/rollback_origin.sh <commit>.
Usage: python3 tools/t39/origin_changelog.py   (rewrites docs/origin-changelog.md)"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
log = open(os.path.join(ROOT, "docs", "tandas", "log.md"), encoding="utf-8").read()
rows = []
for sec in re.split(r"\n(?=## )", log):
    if not sec.startswith("## "):
        continue
    title = sec.splitlines()[0][3:].strip()
    commits = list(dict.fromkeys(re.findall(r"pub/_lovable[^0-9a-f\n]{0,12}`?([0-9a-f]{7,12})`?", sec)))
    if not commits:
        continue
    first = next((l[2:].strip() for l in sec.splitlines() if l.startswith("- ")), "")
    first = re.sub(r"\s+", " ", first)
    if len(first) > 260:
        first = first[:257].rsplit(" ", 1)[0] + "..."
    rows.append((title.replace("|", "/"), first.replace("|", "/"), ", ".join(f"`{c}`" for c in commits)))
out = ["# Changelog del origen (pub/_lovable)", "",
       "Generado por `tools/t39/origin_changelog.py` desde `docs/tandas/log.md` (T39.25). Cada publicación reemplaza `_worker.js/top3/` entero en la rama",
       "pub/_lovable de webs-estaticas; deshacer una es `bash tools/t39/rollback_origin.sh <commit>` (prueba en seco por defecto).",
       "El Worker top3-live tiene su propio registro en `docs/worker-changelog.md`.", "",
       "| Tanda | Qué cambió (resumen) | Commits pub/_lovable |", "|---|---|---|"]
out += [f"| {t} | {f} | {c} |" for t, f, c in rows]
open(os.path.join(ROOT, "docs", "origin-changelog.md"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print(len(rows), "publications")
