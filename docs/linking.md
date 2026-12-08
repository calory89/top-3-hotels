# Enlazado interno de top3hotels.com (reglas, T32, 8-dic-2026)

Mapa medido con `tools/t32/linkmap.py` (rastreo local del origen: 7 sitemaps + 800 fichas, 30.008 URL). Informe completo en `docs/tandas/t32/linkmap-antes.json` (y `-inbound.json`, enlaces entrantes por URL).

## Lo que mide el rastreo (8-dic, antes de T32)
- 30.008 páginas, 1 huérfana (una ficha DE de Split que solo enlaza otra ficha fuera de la muestra), 3 a más de 3 clics (fichas de Split).
- Profundidad desde la portada de cada idioma: 667 a 1 clic, 17.767 a 2, 11.564 a 3.
- Ciudades: ninguna ciudad indexable con menos de 5 enlaces entrantes (la mayoría entre 15 y 50).
- Páginas temáticas con menos de 5 entrantes: /budget, /awards, /near-me, /events, /best-value-hotels-2026, /rated-9-under-60, /five-star-under-150/200/300, /cool-summer, /northern-lights, /winter-sun. Desde T32 salen en el bloque "Rankings y datos" de /destinations, /regions y los 6 continentes en cada idioma (8 entrantes más por idioma).
- 0 enlaces internos a páginas noindex del sitemap; 0 anclas genéricas ("click aquí", "más"); 0 URL relativas en JSON-LD; 0 imágenes enlazadas sin texto alternativo.
- Falsos positivos del rastreo local: /glossary y /day-trips/* dan 404 en local porque los sirve el Worker top3-live (en vivo 200); varias fichas /it|de|fr|da/hotel/* dan 301 en local y 200 en vivo (datos de Supabase).

## Reglas
1. Cada ciudad indexable recibe al menos 5 enlaces internos (país, región, ciudades cercanas, ciudades de precio parecido, A-Z de /destinations). Se comprueba con linkmap.py (`cities_under5_n` = 0).
2. Ninguna página indexable a más de 3 clics de la portada de su idioma (`deeper_than3_n`).
3. Sin nofollow interno. Antes de T32 había 60.014 (botón "Guardados" de la cabecera y "Avisar de un error" con ?page=); quitados. Las páginas de utilidad (/saved, /contact) se enlazan sin nofollow y se controlan con su propio robots.
4. Anclas descriptivas con el nombre local de la ciudad ("mejores hoteles de X", "dónde dormir en X"), nunca "click aquí". En la frase de ciudades cercanas el ancla es un sintagma completo (T32 corrigió "hoteles en mejores hoteles de X").
5. Enlaces solo a páginas que existen en ese idioma; si una familia solo existe en inglés, el enlace lleva `hreflang="en"` (glosario, fórmulas).
6. Enlaces externos: target=_blank siempre con noopener. Afiliados con `sponsored nofollow noopener`. Fuentes de datos y oficiales (Wikidata, NASA POWER, OpenStreetMap, GeoNames, gov.uk, ayuntamientos) sin nofollow; Booking.com y LiteAPI (comerciales) con nofollow. Perfiles del autor con `me`.
7. Enlaces con parámetros: solo /contact?hotel= y /contact?page= (formulario con contexto) y /go/ (salida a Booking); no se indexan (canonical de /contact).
8. /random es una redirección a una ciudad al azar a propósito: es el único enlace interno a una redirección que se admite.
9. Límite de enlaces: el antiguo "máximo 100-150 por página" ya no es una regla de Google. Las páginas de ciudad tienen unos 230 enlaces (cabecera, pie, país, región, cercanas) y /destinations unos 1.500 (el A-Z de las 1.295 ciudades, que es su función). No se recortan; las listas largas nuevas van agrupadas (details o rejilla) y por encima del pie.
10. Breadcrumbs visibles y BreadcrumbList con la misma jerarquía padre-hijo (portada › país o región › ciudad).
11. llms.txt por idioma enlaza método, datos, ciudades más visitadas, destinos, regiones y herramientas.

## Cómo comprobarlo
```
node docs/tandas/serve.mjs &                      # servidor local en :8787
python3 tools/t32/linkmap.py http://localhost:8787 /tmp/linkmap.json 800   # ~30 min
SAMPLE=3000 python3 tools/t32/linkmap.py ...      # muestra rápida (entrantes y profundidad no valen en muestra)
```
