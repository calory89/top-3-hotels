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

## T32 (8-dic 07:15, programada): cierre
Rastreo local completo después (`docs/tandas/t32/linkmap-despues.json`, 30.008 URL): 0 nofollow interno, 0 target=_blank sin noopener, 0 ids duplicados, 0 enlaces a noindex, 0 URL relativas en JSON-LD, 0 imágenes enlazadas sin alt; profundidad 667 a 1 clic, 17.771 a 2, 11.560 a 3 y 3 fichas de Split a más de 3; páginas con menos de 5 entrantes: de 76 a 7 (/changelog y /for-hotels, ahora en el mapa del sitio, y Ulán Bator en 5 idiomas: único destino de Mongolia, 4 entrantes). Huérfanas: 1 (ficha DE de Split, enlazada desde otra ficha fuera de la muestra de 800). Las 300 con más demanda pasan de una mediana de 29,5 entrantes a 33 en inglés (31 a 35 en español). Grafo por familias: `docs/tandas/t32/grafo-enlaces.png` (tools/t32b/graph.py).

12. Guías de ciudad: enlazan la ciudad, el país, las fichas de las 3 picks actuales (si existen) y los /near/*.
13. Eventos: cada evento de /events enlaza su página de ciudad en el mismo idioma.
14. Fichas: línea "Destinos más buscados en <país>" con hasta 6 ciudades del mismo país de las 300 con más demanda (orden de demanda, docs/tandas/t23-ciudades.txt).
15. Texto de contexto de la ciudad (T23): el país enlaza su página dentro de la frase.
16. "Cómo elegimos" (7 idiomas): además de Roma, 8 ciudades de ejemplo (París, Londres, Barcelona, Lisboa, Berlín, Nueva York, Tokio, Praga).
17. Mapa del sitio en HTML: bloque `details` "Mapa del sitio: todas las secciones" en /destinations, /regions, /guides, /tools y /lists, en 7 idiomas; solo secciones que existen en los 7 idiomas (en inglés también changelog, fuentes, para hoteles y respuestas). /destinations sigue siendo el A-Z de todas las ciudades.
18. Listas largas: las nuevas van en `details` (mapa del sitio); el A-Z de /destinations y las tablas de país se quedan abiertas porque son la función de la página.
19. Flechas sueltas ("→") con nombre: texto visible ("Redaktionelle Richtlinien →") o aria-label (países de /answers, "Cómo elegimos", destinos). tools/t32b/vermas.py: 0 anclas genéricas sin nombre en 500 páginas.
20. Enlaces externos: tools/t32b/extlinks.py (semanal en links-weekly). 8-dic: 948 URL externas únicas en 418 páginas; 12 muertas (404 o dominio sin DNS, comprobadas dos veces: webs de aeropuertos de Wikidata y webs de hoteles) se muestran como texto (`unlinkDead32` en t32.ts); los 5xx y tiempos agotados no se tocan (suelen ser temporales); 199 dan 403/429 a robots (no son roturas).
21. Impresión y PDF: al imprimir, guías y ciudades ocultan menús y no añaden la URL tras cada enlace (el navegador imprime la URL de la página); el PDF del kit de prensa solo tiene un enlace (el de contacto), sin URL web que pueda romperse.
22. Informe semanal: `reports-weekly` añade "Enlaces entrantes desde hubs" (tools/t32b/inbound_weekly.py, en vivo, 2 s entre peticiones) con las ciudades de las 300 con más demanda que menos enlaces reciben.
