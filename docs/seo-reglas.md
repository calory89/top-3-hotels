# Top3Hotels: qué se indexa y por qué (reglas SEO, desde la tanda 21, 7-dic-2026)

Este documento dice, familia por familia, si una URL va al índice de Google (meta robots `index` y en el sitemap) o no
(`noindex,follow`, fuera del sitemap, cabecera `X-Robots-Tag` igual). La comprobación automática es
`docs/tandas/t21-calidad.py` (sobre el servidor local de `docs/tandas/serve.mjs`).

## Regla general de calidad (T21.3)
Una página indexable debe tener, en su `<main>` (sin menú, pie, scripts ni estilos):
- 350 palabras o más,
- 3 cifras reales o más (precio de referencia, nota de huéspedes, distancia, fecha de comprobación),
- ningún párrafo largo (25 palabras o más) copiado literalmente en otra URL del mismo idioma.

Lo que no llega queda listado en `docs/tandas/t21/calidad.json` (`calidad_por_familia`, `bajo_minimo_muestra`).
No se aplica a ciegas: las páginas índice (países, regiones, listas) son tablas y enlaces con datos reales y sirven de
camino de rastreo; se revisan con los datos de Search Console de 4 semanas o más (T21.50, al final de la ronda 2).

## Familias del servidor de origen (src/seo)
| Familia | Indexa | Por qué |
|---|---|---|
| `/` y portadas de idioma | sí | entrada del sitio |
| `/{ciudad}` (1.295 en 7 idiomas) | sí | página principal: 3 hoteles, precio, nota, clima, FAQ; ~3.000 palabras |
| `/country/{país}` | sí | índice con tabla de ciudades y precios (el Worker añade sus destinos nuevos en vivo) |
| `/regions/{región}` | sí, solo con 3 ciudades o más | índice regional (GeoNames) |
| `/hotel/{ficha}` | sí si el hotel es una elección actual; si no, `noindex` | T5.43 |
| `/near/{ciudad}/{lugar}` | sí solo si 2 de nuestros hoteles están a 1,5 km o menos (T21.13); el resto `noindex` | con un solo hotel a 2,5 km la página era casi vacía (2.133 URL por idioma; ahora 1.336) |
| `/gyms/*`, `/pools/*` | sí si la ciudad tiene 2 hoteles con el servicio o más (T6.44) | datos propios comprobados |
| `/lists/*`, `/best-value/*`, `/from/*`, guías | sí | tablas con datos reales |
| `/map`, `/saved`, `/compare/a/b`, `/search` | no | utilidades sin texto propio; fuera del menú principal (T21.27) |
| URL con `?checkin=`, `?adults=`… | no (`X-Robots-Tag: noindex, follow`) | vistas de la URL limpia (T3.8) |
| URL con `?sort=`, `?ref=`, `?utm_…` | bloqueadas en robots.txt (T21.16) | no gastan rastreo; el canonical nunca lleva parámetros |
| `/api/*`, `/_t3/*` | no | datos y archivos internos |

## Familias del Worker top3-live (claude-ops, no editable desde las tareas sin acceso)
`/vs/*`, `/day-trips/*`, `/stats/*`, `/rankings/*`, `/glossary`, ciudades nuevas, `/amenities`, `/landmarks`,
`sitemap-grow`, `sitemap-near-*`, `sitemap-nc-*`, `sitemap-l4-*`, `sitemap-images`, `sitemap-hotels-l5`. Search Console
marca `/stats`, `/rankings` y `/day-trips` como "Discovered - currently not indexed": la decisión (contenido propio o
`noindex`) está en "Necesita a Carlos" de docs/MEJORAS-1000-RONDA2.md.

## Cabeceras
- `X-Robots-Tag` repite la meta robots en toda página `noindex` y en toda respuesta de error (T21.15, src/server.ts).
- `Content-Language` en todas las respuestas HTML (T3.26).
- Sin `ETag` ni 304 en el origen: el Worker reescribe el HTML, así que un ETag del origen describiría otro cuerpo (T21.42/T21.43).

## Sitemaps
- Índice `/sitemap.xml`: 7 sitemaps de idioma + fichas (origen) y los del Worker.
- En cada sitemap de idioma van primero la portada y las ciudades: antes las que tienen impresiones en Search Console
  (`src/generated/gsc-cities.json`, de `tools/t21/gsc_cities.py`), luego por demanda (T21.6).
- `lastmod` de cada ciudad = fecha de la última comprobación de sus hoteles, la misma que la línea "Actualizado" de la
  página (T21.7/T21.36). El resto usa la fecha del último cambio de contenido (`CONTENT_DATE`).
- Un archivo de datos que no carga nunca tumba el sitemap (T21.8): esa familia sale vacía y el resto se sirve.
- Sin sitemap de noticias (T21.31): Top3Hotels no es un medio de noticias; Google News exige artículos de actualidad
  con autor y fecha de publicación, y nuestras páginas son fichas de datos que se actualizan. Un sitemap de noticias
  con fichas sería spam para Google News.

## Sitemap corto (1-ene-2027, Worker v27w3)
El índice `/sitemap.xml` solo lista `sitemap-core.xml` (3.495 páginas; antes unas 98.000 en 42 sitemaps). Motivo: muestra de Search Console del 1-ene, 0 de 88 páginas indexadas fuera de las ciudades principales (20 de 32 en estas).
- Entran: páginas con impresiones en Google (90 días), ciudades del sitemap EN, las 200 con más demanda en 7 idiomas, sus /spa-hotels, listas y eventos, países, rankings y datos, y lo que visita ChatGPT.
- Nada se borra ni pasa a noindex; los sitemaps viejos siguen respondiendo.
- Regenerar: `claude-ops/scripts/t3_sitemap_core.py` y `jobs/t3g_deploy.py`. Deshacer: borrar la clave KV `sm/core`.
- Ampliar por tandas solo cuando Google haya indexado la mayoría de estas.
