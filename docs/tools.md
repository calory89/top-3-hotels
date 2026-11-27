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
