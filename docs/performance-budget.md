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
