#!/usr/bin/env python3
"""T40.45 (8-dic-2026): index of tools/ with where each script is used.

For every script under tools/ prints its first comment/docstring line and whether a workflow,
package.json, another script or a doc names it. Writes tools/README.md.
Usage: python3 tools/t40/tools_index.py
"""
import os, re, subprocess

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
os.chdir(ROOT)
refs_src = {}
for d in ['.github/workflows', 'docs', 'tools']:
    for dp, _, fs in os.walk(d):
        if 'capturas' in dp or 'node_modules' in dp:
            continue
        for f in fs:
            if f.endswith(('.yml', '.md', '.py', '.sh', '.mjs', '.cjs', '.js', '.json', '.ts')):
                p = os.path.join(dp, f)
                try:
                    refs_src[p] = open(p, encoding='utf8', errors='replace').read()
                except OSError:
                    pass
refs_src['package.json'] = open('package.json').read()


def first_line(p):
    try:
        s = open(p, encoding='utf8', errors='replace').read(4000)
    except OSError:
        return ''
    for rx in [r'"""\s*(.+)', r"'''\s*(.+)", r'^\s*(?://|#(?!!))\s*(.+)', r'/\*\*?\s*(.+)']:
        m = re.search(rx, s, re.M)
        if m:
            return m.group(1).strip().rstrip('*/').strip()[:150]
    return ''


rows = []
for dp, _, fs in sorted(os.walk('tools')):
    for f in sorted(fs):
        if not f.endswith(('.py', '.sh', '.mjs', '.cjs', '.js', '.ts')):
            continue
        p = os.path.join(dp, f)
        used = sorted({os.path.basename(os.path.dirname(k)) if k.startswith('.github') else k for k, s in refs_src.items() if k != p and (p in s or (f in s and len(f) > 8))})
        wf = any(k.startswith('.github') for k, s in refs_src.items() if p in s or f in s)
        rows.append((p, first_line(p), wf, len(used)))

out = ['# tools/', '', 'Índice generado por `python3 tools/t40/tools_index.py` (T40.45, 8-dic-2026). Cada carpeta `tNN` es de la tanda NN; las demás son de una familia de páginas o de datos.', '',
       '"CI" = lo ejecuta un workflow de `.github/workflows`. "Refs" = cuántos archivos (workflows, docs, otros scripts, package.json) lo nombran. Un script con 0 refs fue de un solo uso: se conserva por trazabilidad de la tanda, pero no forma parte de ninguna comprobación.', '',
       '| Script | CI | Refs | Qué hace |', '|---|:-:|--:|---|']
for p, d, wf, n in rows:
    out.append(f'| `{p}` | {"sí" if wf else ""} | {n} | {d.replace("|", "/")} |')
ci = sum(1 for r in rows if r[2]); zero = sum(1 for r in rows if r[3] == 0)
out += ['', f'Total: {len(rows)} scripts; {ci} en CI; {zero} sin ninguna referencia.', '']
open('tools/README.md', 'w').write('\n'.join(out))
print(f'{len(rows)} scripts, {ci} en CI, {zero} sin refs')
