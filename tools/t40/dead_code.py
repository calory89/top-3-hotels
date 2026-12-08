#!/usr/bin/env python3
"""T40.4 (8-dic-2026): dead-code report for src/.

Lists (1) modules under src/ that no other module imports and that are not entry points,
(2) exported names that no other module imports or uses. Read-only; prints a Markdown report.
Usage: python3 tools/t40/dead_code.py > docs/tandas/t40-codigo-muerto.md
"""
import os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'src')
ENTRY = {'server.ts', 'router.tsx', 'routeTree.gen.ts', 'start.ts', 'client.tsx'}
files = []
for d, _, fs in os.walk(SRC):
    for f in fs:
        if f.endswith(('.ts', '.tsx', '.js')):
            files.append(os.path.relpath(os.path.join(d, f), SRC))
text = {f: open(os.path.join(SRC, f), encoding='utf8').read() for f in files}
IMP = re.compile(r'''(?:import|export)\s[^'"]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|import\s+["']([^"']+)["']''')


def resolve(src, spec):
    if spec.startswith('@/'):
        base = spec[2:]
    elif spec.startswith('.'):
        base = os.path.normpath(os.path.join(os.path.dirname(src), spec))
    else:
        return None
    for ext in ('', '.ts', '.tsx', '.js', '/index.ts', '/index.tsx'):
        if base + ext in text:
            return base + ext
    base2 = re.sub(r'\?raw$', '', base)
    return base2 if base2 in text else None


imported_by = {f: set() for f in files}
names_from = {f: set() for f in files}
for f, s in text.items():
    for m in IMP.finditer(s):
        spec = next(g for g in m.groups() if g)
        r = resolve(f, spec)
        if r:
            imported_by[r].add(f)
            head = m.group(0)
            for n in re.findall(r'\b([A-Za-z_$][\w$]*)\b(?:\s+as\s+\w+)?', head.split('from')[0].replace('import', '').replace('export', '').replace('type', '')):
                names_from[r].add(n)
            if 'import(' in head:
                names_from[r].add('*')

orphans = sorted(f for f in files if not imported_by[f] and os.path.basename(f) not in ENTRY and not f.startswith('routes/'))
EXP = re.compile(r'^export\s+(?:async\s+)?(?:const|let|function|class|type|interface)\s+([A-Za-z_$][\w$]*)', re.M)
unused = []
for f in sorted(files):
    if f.startswith('routes/') or os.path.basename(f) in ENTRY:
        continue
    for n in EXP.findall(text[f]):
        if n in names_from[f] or '*' in names_from[f]:
            continue
        used_inside = len(re.findall(r'\b%s\b' % re.escape(n), text[f])) > 1
        unused.append((f, n, used_inside))

print('# T40.4 Informe de código muerto (src/)\n')
print(f'Generado por `tools/t40/dead_code.py`. {len(files)} archivos analizados.\n')
print(f'## Módulos que nadie importa ({len(orphans)})\n')
print('Pueden ser entradas de Vite/TanStack (componentes de la vista previa de Lovable) o restos. No se borran sin revisar uno a uno.\n')
for f in orphans:
    print(f'- `src/{f}`')
only = [u for u in unused if not u[2]]
print(f'\n## Exportaciones que no usa nadie ({len(only)})\n')
print('Ni otro módulo las importa ni el propio archivo las usa: candidatas claras a borrar.\n')
for f, n, _ in only:
    print(f'- `src/{f}`: `{n}`')
inside = [u for u in unused if u[2]]
print(f'\n## Exportaciones que solo usa su propio archivo ({len(inside)})\n')
print('Se pueden dejar de exportar; no es código muerto.\n')
for f, n, _ in inside[:200]:
    print(f'- `src/{f}`: `{n}`')
