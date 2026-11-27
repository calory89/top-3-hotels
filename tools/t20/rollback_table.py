#!/usr/bin/env python3
"""T20.42 (27-nov-2026): writes docs/rollback.md, the rollback table per release, from docs/tandas/estado.json.
Run after closing each tanda: python3 tools/t20/rollback_table.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(ROOT, "docs", "tandas", "estado.json")))
def flat(c, tag=""):
    out = []
    for k, v in (c or {}).items():
        if isinstance(v, dict): out += flat(v, k + " ")
        else: out += [(tag + k, x) for x in (v if isinstance(v, list) else [v])]
    return out
rows = []
for t in d["tandas"]:
    for repo, sha in flat(t.get("commits")):
        r = repo.split()[-1]
        how = {"pub/_lovable": f"`git revert {sha}` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min)",
               "top-3-hotels": f"`git revert {sha}` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable)",
               "claude-ops": f"Worker: volver a publicar out/g100/worker_raw.bin (copia previa) con el job de claude-ops; commit {sha}"}.get(r, sha)
        rows.append(f"| T{t['n']} | {t.get('fin') or 'en curso'} | {repo} | `{sha}` | {how} |")
md = ["# Rollback por versión (T20.42)", "",
      "Generado por `tools/t20/rollback_table.py` desde `docs/tandas/estado.json`. Cada publicación del origen reemplaza `_worker.js/top3/` entero,",
      "así que deshacer una tanda es revertir su commit de pub/_lovable (y los posteriores si dependen de él). Nunca push --force.", "",
      "## Worker top3-live (claude-ops)", "",
      "| versión (cabecera x-t3-live) | fecha | commit claude-ops | rollback |", "|---|---|---|---|",
      "| v17 (g100) | 2026-11-21 | ver edge/README.md | copia en edge/top3-live.worker.js de este repo |",
      "| v25t1 | 2026-11-26 | 0969bf40 | out/g100/worker_raw.bin en claude-ops (copia de la versión anterior) |", "",
      "La versión en vivo se ve con `curl -sI https://www.top3hotels.com/rome | grep x-t3-live`.", "",
      "## Origen y repositorio por tanda", "", "| tanda | cierre | repo | commit | cómo deshacer |", "|---|---|---|---|---|"] + rows
open(os.path.join(ROOT, "docs", "rollback.md"), "w").write("\n".join(md) + "\n")
print(len(rows), "rows")
