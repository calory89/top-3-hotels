# Portada: componentes (estado en vivo, 7-dic-2026, Worker top3-live v26w24)

Inventario de la portada tal como se sirve hoy (T24.42). La base es `src/generated/home.html` del origen; el Worker de borde la reescribe (cifras de cobertura, vídeos, pie, "Novedades"). Cualquier rediseño de T24 se hace en el Worker (claude-ops `data/g100/worker.js`), no en el origen.

| Orden | Elemento | Selector | Qué hace | Fuente de datos |
|---|---|---|---|---|
| 1 | Cabecera y menú | `header`, `nav[aria-label="Main navigation"]` | Logo, menú, selector de idioma `#v3-lang-sel` (nombres nativos) | fija |
| 2 | Héroe con buscador | `section.hero` (`aria-labelledby=headline`) | H1, combobox `#destination` (lista `#city-options`), fechas `#checkin`/`#checkout`, huéspedes en `<details>` | catálogo de ciudades (Worker) |
| 3 | Resultados de la ciudad del héroe | `section#results` | Las 3 elecciones de la ciudad (Roma por defecto) con "Por qué esta elección" en `<details>` | catálogo |
| 4 | Comparar / Guardadas / Compartir | `section.decision-panel` (x3) | Paneles de decisión | navegador del visitante |
| 5 | Resumen móvil | `nav.mobile-shortlist` | Las 3 estancias de un vistazo | catálogo |
| 6 | Vídeos | `section.u22` | Miniaturas de YouTube en botones con `aria-label` ("Watch the video tour of ...") y `alt=""` | Worker |
| 7 | Confianza | `section.why` | Por qué fiarse | fija |
| 8 | Mapa | `section#map` | "Three addresses. A whole city." | catálogo |
| 9 | Cómo elegimos | `section#how` | "The thinking behind your stay." | fija |
| 10 | Directorio | `section#destinations` | "N cities. Three hotels in each." (cifra del Worker) | Worker |
| 11 | Banda destacada | `section.v3-band` | Ciudad destacada | Worker |
| 12 | Prensa / hoteleros | `section.press` | "Run a hotel? Work with Top3Hotels." | fija |
| 13 | Novedades | `section#u3new` | Últimas ciudades añadidas | Worker |
| 14 | Pie | `footer.v3`, `nav.u12ft` | Enlaces (listas, índice de precios, datos abiertos...) | Worker |

## Comprobaciones (7-dic, en vivo)
- axe (wcag2a/aa) en móvil: 0 infracciones. CLS 0. LCP 0,8 s medido con Playwright sin limitar red ni CPU (no es Lighthouse).
- Sin scroll horizontal a 320, 375, 768, 1024 y 1440 px; capturas de referencia en `docs/tandas/t24-ref/` (`tools/t24/visual.cjs`).
- Modo oscuro (`prefers-color-scheme`) y `prefers-reduced-motion` presentes: con movimiento reducido no queda ninguna animación activa.
- 38 imágenes: 0 sin `alt`; 14 con `alt=""` son miniaturas de vídeo dentro de botones con nombre accesible.
- Usabilidad: `tools/t24/usab.cjs` (buscar ciudad con teclado, cambiar idioma, abrir un desplegable con teclado, tarjeta a Booking.com sin fechas, llegar a datos abiertos): 5/5.

## Pendiente en el Worker (no se puede hacer desde el origen)
- La primera imagen (`/api/img/rome/small` del héroe) lleva `loading="lazy"`; debería ser `eager` con `fetchpriority="high"`.
- Se descargan dos archivos de Inter (`inter-latin.v4l.woff2` 36 KB e `inter-latin.woff2` 48 KB) además de Fraunces (67 KB).
- El buscador no tiene `<form action>`: sin JavaScript no hace nada.
- El pie no enlaza a `/tools` (sí a `/open-data`).
- Si se escribe en el buscador antes de que termine de cargar la página, el texto se mezcla con el "Rome, Italy" que pone el script al cargar (visto en la prueba automática; con la página cargada funciona bien).
