# tools/niche2 (1 Jan 2027)
Datos de las 325 páginas de nicho de `src/seo/niche2.ts` y de las 12 guías (EN/ES).
1. `places.py` destinos; `h2.py`/`h3.py` leen cada hotel con `/api/hphoto?nx=ID` (salida `nx.jsonl`, 18.855 hoteles; no se guarda en el repo por tamaño).
2. `dem.py` demanda (Google suggest), `pick2.py` reglas de evidencia, `exp2.py` exporta `data/niche2.json`; después `split.py` deja el índice en `src/generated/niche2-index.json` y los hoteles en `public/data/t3d/niche2.<hash>.json` (no cuentan para el límite del bundle).
3. `stats.py` calcula las cifras de las guías (`stats.json`) y `guides.py` las escribe en `blog.json`.
Las rutas apuntan a `/tmp/n2`. La nota es siempre `av` (media real), nunca `rating` (redondeada).
