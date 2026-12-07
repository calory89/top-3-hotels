# Página de ciudad: plantilla actual (7-dic-2026)

Orden real de bloques en /rome (EN) tras T23 (T25.49). "Origen" = `src/seo/*.ts` (pub/_lovable); "Worker" = top3-live lo añade en el borde.

| # | Bloque | Selector | Quién lo pinta |
|---|---|---|---|
| 1 | Menú y migas | `nav[aria-label=Main]`, `nav[aria-label=Breadcrumb]` | Origen |
| 2 | En resumen (3 viñetas con ganadores claros) | `section.s23` | Origen (t23b.ts) |
| 3 | Saltos | `nav.jump` | Origen |
| 4 | Las 3 elecciones | `article.card#budget`, `#value`, `#lux` | Origen; precio actual en la tarjeta: Worker (g5HpPx) |
| 5 | Sobre la ciudad y mapa | `section.g4-intro`, `figure.g4-map` | Origen |
| 6 | Afina la búsqueda | `section.c4ref` | Origen |
| 7 | Dónde dormir | `section[aria-labelledby=where]` | Origen |
| 8 | Para quién es cada una | `section.c4fw` | Origen |
| 9 | Precio por tipo | `section[aria-labelledby=c4pr]` | Origen |
| 10 | La ciudad en contexto | `section[aria-labelledby=c23]` | Origen (t23.ts) |
| 11 | Notas prácticas (etiqueta "Datos"), fuentes de la página | `section.m23` | Origen (t23b.ts) |
| 12 | Servicios, familias, mapa, comparativa y gráficos | `c4fac`, `c4kid`, `maph`, `cmp`, `figure.t16ch` | Origen |
| 13 | Respuestas cortas | `section.t14qa` | Origen (t14.ts) |
| 14 | Comparar elecciones | `section#g3more` | Worker |
| 15 | Preguntas frecuentes (`dt#faq-1`, `#faq-2`... enlazables desde T25.22) | `section[aria-labelledby=faq]` | Origen |
| 16 | Ciudades parecidas, siguiente paso, región, cómo elegimos, fuentes, cerca | `c4sim`, `c4nx`, `how`, `src`, `near` | Origen |
| 17 | Reserva rápida y barra fija | `section.qbk`, `nav.sticky3` | Origen |
| 18 | Mejor época (tabla de clima KV v:2) | `section#best-time` | Worker |
| 19 | Más destinos cerca, mejor zona, más preguntas, explora | `#ncnear`, `#where-to-stay-guide`, `.u14faq`, `#explore` | Worker |

## Reglas de la plantilla
- Texto: docs/editorial-rules.md (sin rayas largas, sin superlativos vacíos, cifras solo de los datos de la página).
- Tarjeta: un solo enlace principal a Booking.com sin fechas; guardar y compartir son botones aparte (0 enlaces anidados en 5 ciudades).
- Distintivos de tipo con icono y texto (€ Budget, ★ Best Value, ♛ Luxury), no solo color.

## Revisado el 7-dic (Playwright, 5 ciudades: /prague, /es/dubai, /rome, /de/vienna, /lisbon)
- CLS 0 a 0,001; LCP 2,1 a 3,0 s sin limitar red (en vivo pesa el TTFB del borde).
- axe wcag2a/aa: 1 aviso por página, `scrollable-region-focusable` en `#best-time > .tablewrap` (tabla del Worker: le falta `tabindex="0"`).
- Orden de tabulación: 60 pasos sin saltos hacia atrás ni elementos invisibles (escritorio).
- Prueba visual: `tools/t24/visual.cjs --cities` (10 capturas de referencia en docs/tandas/t24-ref).

## Pendiente (Worker)
- El anillo de nota sale con `role` y `aria-label` repetidos (el Worker añade los suyos delante de los del origen).
- Dos secciones de fuentes (`src` del origen y "Sources of this page" de T23) y dos bloques titulados "In short" (`s23` y `t14qa`): unificar en un rediseño.
