"""T32.41 (8-dic-2026): grafo de enlaces internos por familia de páginas (sin prefijo de idioma) a partir de
docs/tandas/t32/linkmap-despues.json (family_edges). Dibuja las 18 familias con más páginas; grosor = enlaces.
Uso: python3 tools/t32b/graph.py -> docs/tandas/t32/grafo-enlaces.png (y .dot)"""
import json, math, subprocess
d = json.load(open("docs/tandas/t32/linkmap-despues.json"))
fp = d["family_pages"]
keep = [f for f, _ in sorted(fp.items(), key=lambda x: -x[1])[:18]]
E = [(a, b, n) for a, b, n in d["family_edges"] if a in keep and b in keep and a != b]
mx = max(n for _, _, n in E)
L = ["digraph G {", 'graph [rankdir=LR, bgcolor="white", fontname="Helvetica", label="top3hotels.com: enlaces internos entre familias (rastreo local 8-dic-2026, 30.008 URL, 7 idiomas)", labelloc=t, fontsize=18];',
     'node [shape=box, style="rounded,filled", fillcolor="#eef3f8", color="#46566a", fontname="Helvetica"];', 'edge [color="#8a1730"];']
for f in keep: L.append(f'"{f}" [label="{f}\\n{fp[f]:,} páginas".replace(",", ".")];'.replace('.replace(",", ".")', "") if False else f'"{f}" [label="{f}\\n{fp[f]:,} páginas"];'.replace(",", "."))
for a, b, n in sorted(E, key=lambda x: -x[2])[:60]:
    L.append(f'"{a}" -> "{b}" [penwidth={0.4 + 6 * math.sqrt(n / mx):.2f}, tooltip="{n}"];')
L.append("}")
open("docs/tandas/t32/grafo-enlaces.dot", "w").write("\n".join(L))
subprocess.run(["dot", "-Tpng", "-Gdpi=110", "docs/tandas/t32/grafo-enlaces.dot", "-o", "docs/tandas/t32/grafo-enlaces.png"], check=True)
print(len(keep), "familias,", len(E), "aristas")
