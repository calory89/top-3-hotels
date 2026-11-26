# Tanda 3 (SEO técnico): resultados (26-nov-2026, adelantada en la ejecución de T2)

Rastreo local del origen con `docs/tandas/audit_seo.py` (servidor docs/tandas/serve.mjs) sobre los sitemaps del origen más 800 fichas al azar, y comprobaciones en vivo con curl.

## URLs indexables por familia (origen, local)

| Familia | URLs en sitemap | 200 e indexables |
|---|---|---|
| Ciudades (7 idiomas) | 9.105 | 9.105 |
| Near (cerca de) | 4.266 | 4.266 |
| Gimnasios | 2.460 | 2.460 |
| Piscinas | 2.524 | 2.524 |
| País | 847 | 847 |
| Best value por país | 114 | 114 |
| Listas | 80 | 80 |
| Guías | 22 | 22 |
| Desde aeropuerto (DA) | 21 | 21 |
| Fichas de hotel (muestra) | 800 de 12.464 | 800 |
| **Total revisado** | **20.239** | **20.239** |

## En vivo (sitemaps del Worker)

| Sitemap | URLs | Tamaño |
|---|---|---|
| sitemap-en / es | 5.842 / 5.813 | 3,1 MB |
| sitemap-de, fr, it, pt, da | 1.430 cada uno | 1,3 MB |
| sitemap-hotels | 12.464 (en 3.458, es 3.458, de 1.116, fr/it/pt/da 1.108) | 9,3 MB |
| sitemap-grow | 1.660 | 1,9 MB |
| sitemap-guides | 1.204 | 1,1 MB |
| sitemap-spa | 8.421 | 7,6 MB |
| sitemap-images | 1.295 páginas, 3.884 imágenes | 0,8 MB |
| sitemap-l4-* (5) | 738 cada uno | 0,9 MB |
| sitemap-nc-* (7) | 1.493 cada uno | 1,4 MB |

## Resultado de las comprobaciones (origen)

| Comprobación | Resultado |
|---|---|
| Canonical, title y description únicos por página | 0 fallos |
| Canonicals cruzados | 0 |
| Robots duplicado o contradictorio | 0 |
| Páginas noindex en sitemaps | 0 |
| hreflang (500 páginas): alternativa sin 200, a noindex o sin retorno | 0 |
| hreflang sin x-default | 0 |
| Enlaces internos no canónicos (http, sin www, barra final) | 0 |
| amphtml | 0 |
| Títulos de ficha > 65 caracteres | 0 (antes 12 de 800) |
| Metas < 110 caracteres | 757 (antes 3.023) |
| Metas duplicadas | 0 |

## Pendiente (Worker o claude-ops)
Lastmod real, spa, imágenes, glossary en sitemap, /facts de ciudades nuevas, robots.txt (Googlebot sin Disallow /_t3/nc), /rome/ con 200 en el Worker, rastreo de profundidad de clic y test semanal de sitemaps.
