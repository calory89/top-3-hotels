# T8: guías "Dónde alojarse" (estado al 26-nov-2026, adelantado en T7 retoma 2)

## Lo que existe
- 10 guías por idioma en 7 idiomas (70 páginas): 3 de ciudad (Odense, Hamburgo, Copenhague) y 7 generales. Fuente: `src/generated/blog.json` (en, es) y `src/generated/guides-i18n.json` (de, fr, it, pt, da; traducción fiel desde el inglés, `data/guides_i18n/<idioma>.json`, empaquetado con `tools/guides_i18n/build.py`).
- Plantilla (`guidePage` en el servidor de origen): migas con ciudad (visible y JSON-LD), índice "En esta página" con más de 4 secciones, botón para copiar el enlace a cada sección, bloque "Más sobre <ciudad>" (página de ciudad, país, páginas /near indexables), hreflang de 7 idiomas, estilos de impresión, fecha de actualización.
- Índice /guides por idioma agrupado por país (nombre local) y "Guías generales". Sitemaps con lastmod = fecha de actualización de la guía.
- Control de calidad: `npm run lint:guides` (tools/guides_lint.py): palabras prohibidas por idioma (seguro/peligroso/auténtico/"el mejor barrio" y equivalentes), sin rayas largas, similitud entre guías del mismo idioma por debajo del 40 % (hoy máximo 7,7 %).

## Barrios (T8.1 a T8.8, pendiente)
- Fuente prevista: nombres y centroides de barrio de OpenStreetMap (place=neighbourhood/suburb) o, si Overpass sigue bloqueado desde la sesión, de Wikidata (P31 barrio + P625 coordenadas, CC0), como ya se hizo con las estaciones (T4.36).
- Hoteles: la muestra guardada de 15 hoteles por ciudad está solo en KV (nc/c/*); el repo tiene únicamente las 3 elecciones. Sin exportar esa muestra no se puede aplicar la regla de publicación (3 barrios con hoteles de la muestra y 1 elección), así que no se ha creado ninguna guía de barrios.
- Pasos cuando haya acceso: exportar nc/c/* a data/sample/<ciudad>.json, asignar cada hotel al barrio más cercano por coordenadas (sin inventar barrios), calcular por barrio hoteles, precio mediano, nota media y distancia al centro, y pintar la sección con atribución de la fuente.
