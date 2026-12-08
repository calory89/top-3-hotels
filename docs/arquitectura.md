# Arquitectura del origen (T40.1, adelantado en T39, 8-dic-2026)

## Cómo llega una petición
1. **Worker de borde `top3-live`** (Cloudflare; fuente en claude-ops `data/g100/worker.js`, copia en `edge/top3-live.worker.js`). Recibe todas las peticiones de www.top3hotels.com. Pinta él mismo la portada nueva, muchas ciudades y fichas (cabecera `x-t3-vid`), los precios actuales, los sitemaps "grow" y las familias del constructor `bqCron`; el resto lo pide al origen y lo guarda en su caché (`x-t3-h3c`).
2. **Origen** (este repo, publicado como `_worker.js/top3/` en la rama pub/_lovable de webs-estaticas): `src/server.ts` añade cabeceras de seguridad y `X-Robots-Tag`, sirve `/` desde `src/generated/home.html` y pasa lo demás a `handleSeo` (el enrutador principal de `src/seo/`). Si no reconoce la ruta, responde la app TanStack Start (`src/routes/`). Un error no controlado da la página 500 de `src/lib/error-page.ts` (7 idiomas, sin caché).
3. **Datos**: el catálogo de ciudades y picks va empaquetado en `src/generated/catalogue-packed.json` + `seo-data.json` (índice) + `hotel-extras.json` / `city-extras.json`; los textos largos de las fichas los da la función de Supabase `top3-seo-agent`; precios actuales y clima viven en el KV del Worker.

## Quién hace qué en `src/seo/`
El enrutador principal (el archivo más grande de la carpeta, no listado abajo) es también la caja de herramientas común (`page()`, `html()`, `esc()`, `P()`, `money`/`moneyL`, `data()`, `cityData()`). Cada tanda añadió un módulo `tNN.ts` con sus páginas y un gancho en ese enrutador o en `t19b.ts` (`handleT19`, que llama también a `handleT27`, `handleT38` y a `/internal/status`). Los `*-client.js` / `*-client.ts` son scripts del navegador que se incrustan con `?raw`; los `*-i18n.ts` guardan textos en 7 idiomas.

| Archivo | Líneas | Qué hace (primera línea de su cabecera) |
|---|---:|---|
| `src/seo/bk.ts` | 171 | Tanda 2: una sola forma de construir enlaces y botones de Booking.com |
| `src/seo/city4.ts` | 597 | Tanda 4: bloques de ciudad hechos solo con datos del catálogo |
| `src/seo/events.ts` | 130 | Tanda 11: eventos y su próxima edición |
| `src/seo/filter-i18n.ts` | 384 | Filtros (gimnasio, piscina...) en 7 idiomas |
| `src/seo/filterpages.ts` | 207 | Páginas de filtro y su JSON-LD |
| `src/seo/filters.ts` | 82 | Enlaces a gimnasios y piscinas en el idioma de la página |
| `src/seo/filterx.ts` | 134 | Familias extra de filtros |
| `src/seo/growth-i18n.ts` | 182 | Textos de las páginas de crecimiento en de, fr, it, pt, da |
| `src/seo/growth.ts` | 714 | Datos abiertos, llms.txt, índice de precios, páginas de prensa |
| `src/seo/gyms.ts` | 407 | Gimnasios (ciudades con una sola pick: noindex) |
| `src/seo/hotel5.ts` | 280 | Bloques de ficha con datos guardados |
| `src/seo/i18n-extra.ts` | 365 | Textos extra en 7 idiomas |
| `src/seo/i18n.ts` | 1059 | Diccionario principal de 7 idiomas |
| `src/seo/info-i18n.ts` | 56 | Prensa, contacto y aviso de afiliación en 7 idiomas |
| `src/seo/more.ts` | 223 | Fechas y huéspedes recordados entre ciudades |
| `src/seo/organic.ts` | 149 | Fechas, umbrales y reglas de redacción para búsqueda orgánica |
| `src/seo/plus.ts` | 802 | Exónimos ("Londres", "Múnich") y búsqueda |
| `src/seo/pools.ts` | 411 | Piscinas (ciudades con una sola pick: noindex) |
| `src/seo/reasons-i18n.ts` | 180 | Motivos de los cambios de pick en 6 idiomas |
| `src/seo/t11.ts` | 145 | /events, .ics, atom, api/events.json |
| `src/seo/t12.ts` | 173 | Regiones (GeoNames admin1) y continentes |
| `src/seo/t12b.ts` | 445 | Más hubs y enlaces internos |
| `src/seo/t13.ts` | 209 | Remate del JSON-LD de todas las páginas de `page()` |
| `src/seo/t13b.ts` | 32 | Extras de datos abiertos |
| `src/seo/t14.ts` | 500 | Búsqueda con IA (GEO), respuestas y datos abiertos |
| `src/seo/t15.ts` | 81 | Páginas de confianza (fuentes, correcciones, política editorial) |
| `src/seo/t15b.ts` | 365 | Confianza y E-E-A-T; reexporta `SITE_UPDATED15` (fecha del pie, en constants.ts) |
| `src/seo/t16.ts` | 216 | Sistema de diseño |
| `src/seo/t18.ts` | 82 | Accesibilidad WCAG 2.2 AA común a todo el origen |
| `src/seo/t19.ts` | 106 | Hub /tools y resultados de pruebas en /accessibility |
| `src/seo/t19b.ts` | 431 | Herramientas para viajeros y enrutador `handleT19` |
| `src/seo/t22.ts` | 181 | Ciudades "héroe" con impresiones en GSC |
| `src/seo/t23.ts` | 48 | Bloques de contexto de ciudad |
| `src/seo/t23b.ts` | 128 | Más bloques de ciudad con datos del sitio |
| `src/seo/t25.ts` | 83 | Ciudad v2 (lado del origen) |
| `src/seo/t26.ts` | 230 | Ficha v2 (lado del origen) |
| `src/seo/t27.ts` | 171 | Funcionalidades interactivas |
| `src/seo/t28.ts` | 26 | Móvil (`mob28`), aplica también t37 |
| `src/seo/t29.ts` | 17 | Velocidad (lado del origen) |
| `src/seo/t30.ts` | 54 | Conversión y confianza en el clic |
| `src/seo/t31.ts` | 97 | Idiomas v2, nombres locales en la URL (`localAlias31`) |
| `src/seo/t32.ts` | 142 | Enlazado interno guiado por datos |
| `src/seo/t33.ts` | 13 | Datos estructurados v2 |
| `src/seo/t34.ts` | 50 | Que la IA nos cite |
| `src/seo/t34p.ts` | 62 | Historial público de cambios de picks |
| `src/seo/t35.ts` | 316 | Autoridad y confianza (/trust) |
| `src/seo/t36.ts` | 389 | Guías editoriales con datos |
| `src/seo/t37.ts` | 44 | Accesibilidad y texto v2 |
| `src/seo/t38-client.ts` | 18 | Ayudas de navegador de las herramientas v2 |
| `src/seo/t38.ts` | 359 | Herramientas para viajeros v2 |
| `src/seo/t39.ts` | 59 | /internal/status (panel interno, noindex) |
| `src/seo/ux.ts` | 3 | Generado por work/build-ux.py |
| `src/seo/v6.ts` | 105 | Marca, cabecera común, pulido móvil |
| `src/seo/guides.ts` | 380 | (T40.2) Guías largas `/guides` y `/guides/<slug>` en 7 idiomas, sacadas del enrutador |
| `src/seo/fmt.ts` | 80 | (T40.5) Formatos comunes: esc, money, moneyL, intL, scoreL, range, json, locales |
| `src/seo/constants.ts` | 30 | (T40.17) Fechas y umbrales: CONTENT_DATE, SITE_UPDATED, LLMS_UPDATED, NEAR_MAX_KM... |
| `src/lib/log.ts` | 35 | (T40.32) Logs en JSON de una línea (`event`, `path`, error), sin datos personales |
| `src/seo/t19-client.js` | 94 | Navegador: herramientas (todo en localStorage) |
| `src/seo/t27-client.js` | 85 | Navegador: filtros de país, mapa, viajes |
| `src/seo/t28-client.js` | 85 | Navegador: menú móvil, puntos de deslizamiento |
| `src/seo/t30-client.js` | 17 | Navegador: confianza en el clic |
| `src/server.ts` | 136 | Entrada del Worker del origen, cabeceras, 500 |
| `src/start.ts` | 29 | Middleware de TanStack Start |
| `src/lib/error-capture.ts` | 81 | Guarda el error original para el registro |
| `src/lib/error-page.ts` | 58 | Página 500 en 7 idiomas |
| `src/lib/format.ts` | 32 | Formatos de la app React |
| `src/lib/lovable-error-reporting.ts` | 59 | Errores de la app hacia el editor de Lovable |
| `src/lib/ranking.ts` | 208 | Reglas de clasificación (calidad antes que precio) |
| `src/lib/utils.ts` | 6 | `cn()` de shadcn |

## Solapes detectados (para unificar sin cambiar el HTML)
- **Formatos**: `money`/`moneyL` del enrutador, `formatPrice` (src/lib/format.ts, solo la app React) e `Intl.NumberFormat` sueltos en t19b, t27 y t38. La regla común está en `docs/i18n.md`; la prueban `tools/t20/format.test.mjs` y `tools/t40/helpers.test.mjs`.
- **Textos i18n**: `i18n.ts`, `i18n-extra.ts`, `growth-i18n.ts`, `info-i18n.ts`, `filter-i18n.ts`, `reasons-i18n.ts` y diccionarios dentro de cada `tNN.ts`.
- **Accesibilidad y móvil**: t18.ts, t28.ts (`mob28`) y t37.ts se aplican en cadena a todas las páginas.
- **Confianza (E-E-A-T)**: t15.ts, t15b.ts y t35.ts.
- Unificarlos de verdad (T40.2, T40.5, T40.6) exige comprobar que el HTML de 200 URL no cambia; queda para una sesión con tiempo para ese diff completo.

## Cachés y tiempos de espera de datos externos (T40.33, T40.34)
| Llamada | Caché | Límite de espera | Si falla |
|---|---|---|---|
| Supabase `top3-seo-agent?action=list` (lista de fichas) | borde 30 min (`cacheTtl: 1800`) + memoria del isolate 30 min, se sirve la lista vieja mientras se refresca | 3 s | se queda la última lista |
| Supabase `top3-seo-agent?action=get` (texto de una ficha) | borde 1 h (`cacheTtl: 3600`) | 5 s (desde T39) | la ficha sale sin el texto largo |
| Frankfurter (tipos de cambio del BCE) | borde 12 h (`cacheTtl: 43200`) | 4 s (desde T39) | tipos de respaldo sin fecha |
| Fotos de hoteles (proxy de imágenes) | borde 30 días | sin límite propio | la imagen siguiente de `data-fb` |

## Rutas de la app React (T40.29)
`src/routes/index.tsx` (`/`) y `src/routes/$citySlug.tsx` (`/<ciudad>`) existen para el editor de Lovable, pero en producción no se llegan a usar: `/` lo sirve `src/server.ts` desde `src/generated/home.html` y las ciudades las responde `handleSeo` antes que TanStack Start. No se borran porque el editor de Lovable las necesita para su vista previa.

## Navegadores (T40.39)
No hay `browserslist`: el objetivo de compilación lo pone `@lovable.dev/vite-tanstack-config` (Vite 8). El HTML del origen funciona sin JavaScript y los scripts de las herramientas se prueban cada semana en Chromium, WebKit (Safari) y Firefox (`tools-browsers.yml`).

## Dónde mirar primero
- ¿Una página rara en vivo lleva `x-t3-vid`? Entonces la pinta el Worker y no se arregla aquí.
- Estado de los tests: `/internal/status` y `docs/qa.md`. Informe semanal: `docs/gsc-weekly/informe-*.md`.
- Publicar el origen: `docs/publicar-origen.md`. Deshacer: `bash tools/t39/rollback_origin.sh <commit>`.
- Decisiones técnicas: `docs/adr.md`. Añadir una ciudad: `docs/anadir-ciudad.md`.
