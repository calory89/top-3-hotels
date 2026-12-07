# T21 · Indexación y calidad del sitio (7-dic-2026)

Fuentes: informes de Search Console de docs/gsc-weekly (23-nov y 30-nov; solo hay 2 semanas, no 4), sitemaps en vivo
(41 en el índice) y rastreo local del origen con `docs/tandas/t21-calidad.py` (30.003 URL de los 7 sitemaps de idioma
y 800 fichas al azar). Datos completos: `docs/tandas/t21/antes-calidad.json` (antes) y `docs/tandas/t21/calidad.json` (después).

## Incidente encontrado y arreglado (T21.8)
- `/sitemap-en.xml` y `/sitemap-es.xml` daban **500** en vivo, y también todas las páginas `/gyms`, `/es/gyms/*`,
  `/de/gyms/*` y `/fr/pools/*`… Causa: los archivos de datos `/assets/t3d/gyms.*.json` y `filters-{de,fr,it,pt,da}.*.json`
  estaban en la rama pub/_lovable pero el despliegue de Pages respondía 404 (solo `pools.*.json` llegaba).
- Arreglo: los 7 archivos pasan a `/data/t3d/` (carpeta propia de top3hotels, fuera de la poda de `/assets`); y un
  archivo de datos que no carga ya no tumba el sitemap entero (esa familia sale vacía). En vivo desde las 09:45 UTC:
  `/gyms`, `/de/gyms/rome`, `/fr/pools/rome` y los dos sitemaps en 200.
- Search Console leyó por última vez sitemap-en el 26-nov; conviene volver a enviarlo (Necesita a Carlos: acceso GSC de escritura).

## T21.1 · Familias del sitemap frente a lo que GSC muestra
Páginas con impresiones en las 2 semanas (123 y 146 páginas): ciudades (279 de 283 impresiones), `/country/*` (14),
portada (3), `/vs/*` (2), `/hotel/*` (1). **Familias con 0 impresiones** en las 2 semanas:

| Familia | Sitemap | URL enviadas (GSC 30-nov) | Quién la sirve |
|---|---|---:|---|
| `/near/*` | sitemap-{idioma} y sitemap-near-* | 14.931 origen + 12.712 Worker | origen y Worker |
| `/gyms/*`, `/pools/*` | sitemap-{idioma} | ~7.600 | origen |
| `/regions/*`, `/continent/*` | sitemap-{idioma} | ~850 | origen |
| `/best-value/*`, `/from/*`, `/routes/*`, `/coastal-cities/*`, `/islands/*` | sitemap-{idioma} | ~1.700 | origen |
| `/lists/*`, `/guides/*` | sitemap-{idioma}, sitemap-guides | ~1.300 | origen y Worker |
| landmarks, amenities, l4, nc, hotels-l5, spa | sitemaps del Worker | ~45.000 | Worker |
| `/stats`, `/rankings`, `/day-trips` | sitemap-grow | 1.660 | Worker ("Discovered - currently not indexed") |

Con 283 impresiones por semana el muestreo es pequeño: 0 impresiones en 2 semanas no prueba que la familia sea inútil,
pero sí que Google aún no la muestra. Se repite con 4 semanas o más en T21.50.

## T21.3 · Regla de calidad mínima (script)
`docs/tandas/t21-calidad.py`: ≥350 palabras propias en `<main>`, ≥3 cifras, 0 párrafos largos repetidos. Resultado
(después de esta tanda): ver `calidad_por_familia` en calidad.json. Las páginas de ciudad cumplen (mediana ~3.000
palabras; 84 de 9.257 bajo 350). Las `/near/*` nunca llegan a 350 palabras (son una tabla de distancias): la tanda
reduce las indexables a las que tienen 2 hoteles a 1,5 km o menos (T21.13). Índices (países, regiones, listas) quedan
indexables: son tablas con datos reales y caminos de rastreo; decisión documentada en docs/seo-reglas.md.

## T21.4 · Casi duplicados entre ciudades del mismo país
`docs/tandas/t21-duplicados.py` (tejas de 5 palabras, Jaccard) sobre 1.254 ciudades y 42.592 pares del mismo país:
mediana 0,416, percentil 95 0,462, máximo 0,524. **0 pares por encima de 0,8**: no hace falta reescribir bloques.
Datos: docs/tandas/t21/duplicados.json.

## T21.13 · Páginas "cerca de"
Antes: 2.133 URL indexables por idioma (un hotel a ≤2,5 km bastaba), 14.931 en 7 idiomas.
Después: 1.336 por idioma (2 hoteles a ≤1,5 km), 9.352 en total. Las demás siguen vivas con `noindex,follow`.

## T21.22 · Páginas que perdieron impresiones (informe 30-nov, 30 de 96)
Comprobadas en vivo el 7-dic: las 30 responden 200, son indexables y tienen entre 261 y 3.536 palabras.

| Página | Impr. antes | Pos. antes | Estado hoy | Palabras | Causa probable |
|---|---:|---:|---|---:|---|
| /baghdad | 10 | 71,1 | 200 index | 2.931 | volumen bajo, posición >70 (ruido) |
| /bratislava | 10 | 27,0 | 200 index | 3.074 | consulta "hotels in bratislava" cayó a 0 impresiones |
| /johor-bahru | 8 | 71,9 | 200 index | 3.463 | posición >70 (ruido) |
| /geneva | 5 | 84,2 | 200 index | 3.088 | posición >80 (ruido) |
| /ahmedabad | 4 | 70,2 | 200 index | 3.327 | ruido |
| /montpellier | 4 | 35,5 | 200 index | 3.492 | consulta "recommend hotels in montpellier" sin impresiones |
| /colima | 3 | 83,0 | 200 index | 3.311 | ruido |
| /de/knokke-heist | 3 | 60,7 | 200 index | 2.964 | ruido |
| /dubai | 3 | 69,7 | 200 index | 2.941 | competencia muy alta |
| /es/country/albania | 3 | 96,7 | 200 index | 354 | página de país corta en español |
| /es/country/bahrain | 3 | 2,7 | 200 index | 261 | página de país corta; 1 ciudad en el origen |
| /paris | 3 | 5,0 | 200 index | 3.236 | consulta de marca/larga cola puntual |
| /bremerhaven | 2 | 40,5 | 200 index | 3.393 | ruido |
| /da/odense | 2 | 91,0 | 200 index | 2.874 | ruido |
| /de/colombo | 2 | 85,5 | 200 index | 3.077 | ruido |
| /de/travemunde | 2 | 69,5 | 200 index | 2.872 | ruido |
| /dusseldorf | 2 | 36,0 | 200 index | 3.536 | ruido |
| /es/asti | 2 | 53,5 | 200 index | 3.278 | ruido |
| /es/oslo | 2 | 80,5 | 200 index | 3.013 | ruido |
| /es/santa-fe-argentina | 2 | 43,5 | 200 index | 3.392 | H1 igual al de Santa Fe (EE. UU.): corregido en T21.19 |
| /fr/cork | 2 | 61,0 | 200 index | 3.297 | ruido |
| /muscat | 2 | 91,0 | 200 index | 2.930 | ruido |
| /salzburg | 2 | 91,0 | 200 index | 3.371 | ruido |
| /tallinn | 2 | 8,5 | 200 index | 3.228 | consulta puntual |
| /wismar | 2 | 79,5 | 200 index | 3.469 | ruido |
| /aqaba | 1 | 82,0 | 200 index | 3.317 | ruido |
| /beziers | 1 | 8,0 | 200 index | 3.316 | consulta puntual |
| /boston | 1 | 6,0 | 200 index | 3.298 | consulta puntual |
| /bristol | 1 | 2,0 | 200 index | 3.295 | consulta puntual |
| /bytom | 1 | 1,0 | 200 index | 3.143 | consulta puntual |

Ninguna se perdió por un error técnico de la página. Las otras 66 no vienen en el informe (solo da las 30 primeras).
El sitemap-en/es en 500 (arreglado hoy) sí pudo pesar: Google no pudo releer esas listas.

## T21.24 · Profundidad de clic (rastreo local del origen)
Desde la portada inglesa: 0 → 1, 1 → 32, 2 → 1.587, 3 → 4.760, 4 → 15.811, 5 → 7.811 URL. Ciudades desde la portada de
su idioma: 417 a 1 clic, 8.883 a 2 y 7 a 3 (todas a ≤3, T21.21). Antes había 26 URL a las que no llegaba ningún enlace
(/budget, /awards, /best-value-hotels-2026, /answers, /reports/hotel-prices-europe en 7 idiomas): ahora salen en /lists
("Rankings y datos"); queda 1 ficha de hotel huérfana (/it/hotel/heritage-hotel-antique-split-split).

## Otras comprobaciones (después)
- 0 títulos duplicados, 0 canonical que no sea la propia URL, 0 canonical con parámetros, 0 hreflang hacia noindex.
- H1 duplicados: 228+ (ciudades homónimas en 7 idiomas y gimnasios/piscinas) → 0 en ciudades, gimnasios y piscinas.
- 0 enlaces internos con mayúsculas, acentos, barra final o parámetros de caché.
- Charset en los primeros 1.024 bytes en todas; 0 bytes de comentarios HTML; Content-Language en todas; URL <2.048.
- HEAD responde 200 en vivo en 13 familias (origen y Worker).
- Imágenes de sitemap-images (Worker): 201 de 203 en 200 (2 fotos de Booking dan 404; necesitan el Worker para quitarlas).
