# Herramientas de viaje de Top3Hotels (T19, 27-nov-2026)

Todas usan solo el catálogo guardado (precios de referencia por noche para 2 noches y 2 adultos, 10 a 12 de noviembre de 2026; notas y reseñas de Booking.com). Nada se envía a terceros; lo que guarda el usuario se queda en su navegador (localStorage). Índice: `/tools` y `/<idioma>/tools`.

| Ruta | Qué hace | Dónde | Sin JS |
|---|---|---|---|
| `/compare-hotels?h=rome.v,paris.v` | 2 o 3 picks de cualquier ciudad lado a lado; la URL es compartible (`slug.b/v/l`) | src/seo/t19b.ts | sí |
| `/trip-cost?city=&n=` | noches × precio de las 3 picks, diferencia con la económica, gráfico SVG de 1 a 7 noches con tabla oculta | t19b.ts | sí |
| `/cities-by-budget?max=&cc=&cat=v\|l5` | ciudades cuya pick calidad-precio (o la de 5 estrellas) cuesta menos que el máximo, por país | t19b.ts | sí |
| `/getaway?from=&km=` | ciudades cubiertas a menos de N km (línea recta) del origen | t19b.ts | sí |
| `/which-hotel?city=&max=&prio=price\|score\|loc&car=0\|1` | elige una pick con reglas fijas que se muestran debajo | t19b.ts | sí |
| `/distance?city=&sight=` | las 3 picks ordenadas por distancia a un lugar guardado | t19b.ts | sí |
| `/itinerary?city=` | lugares guardados en dos días por distancia al hotel calidad-precio, sin horarios | t19b.ts | sí |
| `/currency?eur=` | euros a 9 monedas con tipos del BCE (Frankfurter) y su fecha | t19b.ts | sí |
| `/random?continent=&max=&lang=` | ciudad al azar con filtros (formulario en /tools#random) | t19b.ts | sí |
| `/offline` | página que sirve el service worker sin conexión, con los guardados del dispositivo | t19b.ts + more.ts (SW_JS) | no |
| Buscador (`/`, Ctrl+K) | además de ciudades, hoteles por nombre (ficha si existe, si no la ciudad) | src/seo/t19-client.js | no |
| `/saved` | compartir por URL (`#s=rome.b,paris.v`), texto, recordatorio .ics, imprimir, control de precio guardado frente al actual | t19-client.js | no |
| Ciudad | casillas "Comparar" en dos tarjetas, tarjetas compactas, copiar enlace de Booking.com | t19-client.js | no |
| Ficha de hotel | botón "Copiar enlace de Booking.com" | t19-client.js | no |
| `/map` | filtros de precio, nota mínima, 5 estrellas, piscina y spa | t19-client.js + `/api/map.json` | no |
| `/near-me` | además del GPS, ubicación aproximada de Cloudflare (`/api/near-ip`, sin guardar) | t19b.ts + t19-client.js | no |
| `/destinations`, `/lists` | filtro por país o ciudad y orden por nombre, precio o nota; búsqueda en listas | t19-client.js | no |
| Idioma | aviso discreto una sola vez si el navegador está en otro de los 7 idiomas y la página existe en él; nunca redirige | t19-client.js | no |

Datos para el cliente: `/api/tools19.json` (ciudad, país, coordenadas, continente, spa, piscina y las 3 picks con nombre, estrellas, nota, reseñas, precio, ruta de Booking y ficha). Se rehace cada 30 min como mucho.

Pruebas: `NODE_PATH=$(npm root -g) node tools/t19/tools_test.cjs [base]` (29 comprobaciones; sale con 1 si falla alguna o hay errores de consola).

Pendiente en el Worker (claude-ops): /widget de ciudades nuevas, Web Push, sugerencias desde /api/wanted y contador de uso en el informe.

## Ronda 2, tanda 27 (8-dic-2026): herramientas nuevas y comportamiento en cliente

| Ruta | Qué hace | Dónde | Sin JS |
|---|---|---|---|
| `/compare-cities?c=rome,lisbon,prague&m=4` (o `a`, `b`, `x`) | hasta 3 ciudades: precio más bajo guardado, nota media de las 3 picks, máxima, mínima y lluvia del mes elegido (NASA POWER), las 3 picks y enlaces a `/compare/a/b` | src/seo/t27.ts | sí |
| `/best-month?city=` | máximas, mínimas y lluvia de los 12 meses (NASA POWER) y los meses que cumplen la regla: máxima media de 18 a 28 °C y 90 mm de lluvia o menos | t27.ts | sí |
| País (`/country/*`) | filtros sin recargar: pick (económica, calidad-precio, lujo), precio máximo, piscina y spa (si alguna ciudad los tiene); orden por nombre, precio o nota (estable: empate = orden original); contador con aria-live; botón "Ver todas" | t27-client.js (datos en `data-*` de cada fila) | la tabla completa sí |
| Mapa del país | zoom con botones + / − / ⟲, Ctrl+rueda y arrastre cuando está ampliado | t27-client.js | mapa fijo |
| Ciudad | "Copiar resumen" y "Enviar por WhatsApp" (wa.me con texto: lo envía el lector, no nosotros); chips de servicios que atenúan las tarjetas sin ese servicio (solo servicios que tienen unas tarjetas y otras no) | t27-client.js | no |
| `/saved` | estado vacío con 6 ciudades populares, "Sorpréndeme" y /tools; "Mis viajes": guardados agrupados por ciudad con enlaces a coste del viaje y mejor mes; aviso `<noscript>` | t27.ts + t27-client.js | aviso |
| `/destinations` | "Último país que miraste" (localStorage `t3-lastc`, solo del mismo idioma) | t27-client.js | no |
| Moneda | la elección (`t3-cur`) ya se guardaba; ahora también se aplica en las otras pestañas abiertas (evento `storage`). El idioma va en la URL y todos los enlaces internos lo conservan; nunca se redirige | t27-client.js | no |
| Móvil | en pantallas táctiles de hasta 820 px, los enlaces a Booking.com se abren en la misma pestaña | t27-client.js | n/a |

Pruebas: `node tools/t27/tools.cjs [base] [--browser=chromium|webkit|firefox] [--axe] [--shots=/dir]` (69 comprobaciones: 200, sin errores, sin scroll horizontal, axe WCAG 2.2 AA, contraste en modo oscuro, cada herramienta, buscador con foco atrapado y Esc, reduced-motion, tooltips con nombre). Resultado del 8-dic en `docs/tandas/t27-tools.json` (69/0). CI: `.github/workflows/tools-browsers.yml` (Chromium, WebKit y Firefox contra el sitio en vivo).

Peso (esbuild --minify, 8-dic): t19-client.js 27,0 KB (10,1 KB gzip); t27-client.js 13,0 KB (5,1 KB gzip). Las dos por debajo de 30 KB.

Eventos: no hay analítica cargada. Los botones nuevos llevan `data-t` (`tool_compare_cities`, `tool_best_month`, `share_summary`, `share_whatsapp`, `city_chip_filter`) y `t3track` solo los empuja a `dataLayer` en la página: sin cookies ni peticiones.

## Revisión de privacidad (T27.38, 8-dic)
- Peticiones que hacen los scripts de herramientas: `/api/tools19.json` y `/api/map.json` (datos públicos del catálogo, sin parámetros del usuario) y `/api/near-ip` (solo al pulsar el botón; el servidor usa la ubicación aproximada de la conexión de Cloudflare y no la guarda).
- `navigator.geolocation` solo en /near-me, tras pulsar y con permiso; la posición no sale del navegador.
- localStorage: `t3-fav`, `t3-recent`, `t3-plan`, `t3-cur`, `t3-rates`, `t3-lang19`, `t3-compact19`, `t3-lastc`. Nada de esto se envía.
- Compartir: enlaces con la lista en el fragmento `#s=` (no llega al servidor), copiar al portapapeles, wa.me (lo abre el lector).
- Sin cookies propias de las herramientas, sin terceros salvo Booking.com al hacer clic y Frankfurter en el servidor para los tipos de cambio.

## Guía móvil (T28.40, 8-dic)
- Revisión: `node tools/t28/mobile.cjs [base] --shots=/dir` en iPhone SE, iPhone 13, Pixel 7 (10 plantillas) más iPad Mini y iPhone 13 en horizontal. Resultado en `docs/tandas/t28-movil.json`, capturas en `docs/tandas/t28-capturas`.
- Reglas: sin scroll horizontal; `meta viewport` en todas; campos de formulario a 16 px en pantallas de hasta 820 px (evita el zoom de iOS); objetivos táctiles de al menos 24 px (44 px en botones nuevos); casillas de 24 px; Booking.com en la misma pestaña en móvil; safe areas con `env()`; manifest con iconos 192/512 y maskable, atajos, colores; service worker con caché de CSS, fuentes y /offline con los guardados.
- Pendiente del Worker: la portada (campos a 13 px, texto de 8 a 12 px en algunos bloques).
