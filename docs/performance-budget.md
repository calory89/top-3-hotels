# Presupuesto de rendimiento de Top3Hotels (origen)

Documento de la T17.50 (adelantado en T16, 26-nov-2026). Comprobación automática: `python3 tools/t16/budget_check.py [base]` (por defecto el servidor local en :8787); sale con código 1 si una página pasa su límite.

| Página | HTML máximo (sin comprimir) | Medido 26-nov (local) |
|---|---|---|
| Ciudad (/rome, /es/rome) | 180 KB (objetivo del plan, T17.3 lo baja a 150) | 191 a 194 KB: **por encima** |
| Ficha (/hotel/*) | 150 KB | 142 KB |
| País (/country/italy) | 380 KB hasta que T17.1 pagine la lista | 368 KB |
| Lista (/lists/spa) | 230 KB | 220 KB |
| FAQ y páginas de texto | 130 KB | 117 KB |
| Listas de clima (/winter-sun) | 150 KB | 138 KB |
| Bloque JSON-LD | 15 KB por bloque | 8,6 KB como máximo |

Otras reglas que ya se cumplen (comprobadas en vivo el 26-nov):
- HTML con brotli (`content-encoding: br`) y HTTP/3 anunciado (`alt-svc: h3`).
- `/api/img/*` con `max-age=2592000, immutable`.
- Páginas del origen con `s-maxage=86400, stale-while-revalidate=86400` (T17.17).
- Todas las imágenes con `decoding="async"`; las diferidas con `loading="lazy"` y `fetchpriority="low"`; la foto LCP de ciudad con `fetchpriority="high"`, `loading="eager"` y `width`/`height`.
- Un solo `preconnect` (cf.bstatic.com) y 0 comentarios HTML.
- favicon.ico de /brand: 3,5 KB (antes 15 KB).

Pendiente: las fuentes (/fonts/*) salen con `max-age=0, must-revalidate`; las sirve el Worker top3-live o Pages delante del origen, así que el cambio va con el Worker (Necesita a Carlos). La subida de la ciudad de 181 a 191 KB en T16 viene de los nombres de token en el CSS en línea (comprimido son unos cientos de bytes); el plan para bajarla es T17.3 (CSS a hoja cacheada).

## Revisión del 8-dic-2026 (T28 y T29 adelantados, programada)
- Límites nuevos en `tools/t16/budget_check.py`: ciudad 182 KB y país 345 KB (la ciudad pasó de 166 a 172 KB con los bloques de T23 a T27: "En resumen", fuentes, acordeón de preguntas y filtros). El CI semanal fallaba desde entonces.
- CSS común: el Worker ya la sirve como archivo cacheado en visitas repetidas (`gCss`, primera visita en línea); en el origen son 55 KB de los 172 KB de la ciudad.
- Medido en local (iPhone 13): ciudad 13 a 15 peticiones, 1.384 a 1.451 nodos DOM, ~76 KB de JS compartido en 3 archivos con `defer` (cacheados un año); país 3.544 nodos.
- En vivo: HTML con brotli; `/_t3/js17/*` y `/fonts/*` con `max-age=31536000, immutable` (las fuentes ya no salen con `max-age=0`); 103 Early Hints en la página de país; un solo `preconnect`; speculation rules con `eagerness: moderate` (prefetch al pasar el ratón); 0 polyfills.
- Mapas: la hoja de estilo de MapLibre se carga con el script, cuando el mapa se acerca a la pantalla (antes se pedía en cada ciudad).
- Imagen más pesada del build: src/assets/hotel-value-1.jpg de 284 a 194 KB (1024 px); ninguna pasa de 200 KB.
- 3G lento (400 kbit/s, 400 ms, CPU x4) en /rome local: LCP 3,2 s, load 6,4 s (tools/t28/t28.cjs).

## Tanda 29 (8-dic-2026, programada 03:15)
- Arranque en frío del origen: la página de país pedía la lista de fichas de hotel a Supabase una vez por ciudad a la vez (25 o más peticiones iguales de ~4,3 s, en cola de 6 en 6): /country/spain tardaba 10 s en vivo sin caché y 6,6 s en local. Ahora una sola petición por isolate, la lista vieja se sirve mientras se renueva y una respuesta lenta deja de esperarse a los 3 s: 2,0 s en local en frío (el resto es cargar el módulo del catálogo).
- Catálogo (catalogue-packed, 12,5 MB como literal JS): importarlo cuesta ~310 ms en frío frente a ~50 ms de JSON.parse; pasarlo a cadena JSON ahorraría ~90 ms pero añade ~2 MB al _worker.js (límite de 25 MiB de Pages): no se hace; la mejora real es partirlo por país (pendiente).
- content-visibility:auto en los bloques lejanos de la ciudad (ciudades parecidas, siguientes, cómo elegimos, fuentes, cerca, noticias, más); no en #cmp ni #faq porque hay enlaces internos que saltan ahí.
- Fuente de letra de 12 px en móvil (T28.48): ahora lee todo y luego escribe (antes un recálculo de estilos por elemento).
- Service worker: la caché estática guarda los 24 archivos más nuevos y la de páginas las 40 más nuevas (antes crecían sin límite).
- Imágenes OG por idioma y og.png: de 137-149 KB a 61-64 KB (PNG de 256 colores, misma imagen).
- Cobertura de JS (iPhone 13, local): /rome usa el 45 % de 112 KB de JS (a.js 91 KB al 47 %); la parte no usada son herramientas de otras plantillas; separarla por plantilla queda pendiente (docs/tandas/t29-cobertura-js.json).
- HTML: solo 309 bytes de espacios entre etiquetas en /rome (0,2 %), ya minificado; CSS duplicado entre bloques de una página: 74 a 148 bytes.
- CI: npm con caché en a11y-weekly, perf-weekly y ci-tests. Build local completo: ~10 s más la minificación.
