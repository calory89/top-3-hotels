# Enlaces a Booking.com: formato y sid por plantilla

Actualizado 26-nov-2026 (tanda 2 adelantada en la retoma 2 de T1).

## Formato
Todos los enlaces salen por el deep link de CJ (programa Booking.com North America):

`https://www.anrdoezrs.net/click-101900239-17293132?sid=<sid>&url=<url de Booking codificada>`

- Ciudades del origen (las 1.295 de `src/seo/site.ts`): `url` es la ficha del hotel en Booking (`/hotel/<cc>/<slug>.html`) con `no_rooms=1`, `group_adults=2`, `selected_currency=EUR` y, desde esta tanda, `lang=<idioma>` (en-gb, es, de, fr, it, pt-pt, da). Nunca lleva fechas: la tarjeta no muestra fechas y las fechas se eligen en Booking.
- Búsqueda alternativa ("¿Sin disponibilidad?"): `searchresults.html` con `dest_id` de `src/generated/booking-dest.json`, `dest_type=city`, filtros de nota y precio (sid `t3alt`).
- Ciudades nuevas y páginas del Worker `top3-live`: las construye `gcj()` del Worker con la ruta de Booking guardada en KV; sids `t3nc`, `t3vs`, `t3sticky`, `t3home`, etc. (fuente en claude-ops `data/g100/worker.js`).
- Se quitan siempre `aid` y `label` de la URL original.

## sid por plantilla y posición (origen)
| sid | Dónde |
|---|---|
| t3city-b / t3city-v / t3city-l | Botón, foto y nombre de la tarjeta Económico / Calidad-precio / Lujo en la página de ciudad |
| t3city-g | Botones bajo "De un vistazo" |
| t3city-t | Nombre del hotel en la tabla comparativa de la ciudad |
| t3city-q | Bloque "Reserva rápida" al final de la ciudad |
| t3city-s | Botón fijo de móvil (Best Value); el Worker lo reescribe a t3sticky |
| t3city-s3 | Barra fija de tres botones |
| t3alt | Búsqueda alternativa por dest_id |
| t3hotel | Fichas /hotel/* |
| t3list | Tarjetas de /lists/*, país y eventos (tileFor) |
| t3near | /near/<ciudad>/<lugar> |
| t3cmp | /compare-picks/<ciudad> |
| t3bv | /best-value/<país> y /hotel-price-index |
| t3nine | /rated-9-under-60 |
| t3rank | /best-value-hotels-2026 y /budget |
| t3gym / t3pool | Tarjetas de /gyms/* y /pools/* |
| t3gymsrc / t3poolsrc | Enlace "fuente" de gyms y pools |
| t3seo | Valor por defecto (enlaces de comparación antiguos) |

## Muestra comprobada (26-nov, servidor local)
Roma en 7 idiomas: 28 enlaces CJ por página, todos con `target="_blank"` y `rel="sponsored nofollow noopener"`; 885 enlaces CJ en 24 páginas de 10 plantillas, 0 sin `noopener`. Ejemplo de URL interna: `https://www.booking.com/hotel/it/eliderome.html?no_rooms=1&group_adults=2&selected_currency=EUR&lang=es`.
