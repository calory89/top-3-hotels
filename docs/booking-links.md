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


## Reglas y revisión de la T30 (ronda 2, 8-dic-2026)

Documento de la T30.31 (ronda 2, 8-dic-2026). Comprobación automática: `python3 tools/t30/links_audit.py [base] [páginas por sitemap]` (sale con código 1 si una regla falla) y el workflow semanal `links-weekly.yml` contra el sitio en vivo.

### Forma del enlace
- Todos pasan por CJ: `https://www.anrdoezrs.net/click-101900239-17293132?sid=<sid>&url=<URL de Booking codificada>`.
- `sid` dice plantilla y posición: `t3city-g` (resumen de las 3 picks), `t3city-b`/`-v`/`-l` (tarjetas), `t3city-t` (tabla), `t3city-q` (respuestas rápidas), `t3city-s` y `t3city-s3` (barras fijas), `t3city-all` (todos los hoteles de la ciudad), `t3alt` (alternativas si no hay disponibilidad), `t3near`, `t3list`, `t3hotel`, `t3gym`, `t3gymsrc`, `t3pool`, `t3poolsrc`, `t3guide`, `t3bv`, `t3web` (enlaces de Booking que el cliente envuelve al pulsar).
- URL de Booking: página del hotel (`/hotel/<pais>/<slug>.html`) con `no_rooms=1&group_adults=2`, `lang` del idioma de la página (en-gb, es, de, fr, it, pt-pt, da) y `selected_currency`.
- Moneda: el origen pone EUR; desde la T30 el cliente cambia `selected_currency` a la moneda que el visitante eligió en la página (o la que la página dedujo del idioma del navegador, la misma en que pinta los precios) justo al pulsar.
- Sin fechas: ninguna tarjeta manda `checkin`/`checkout` (regla de Carlos). Solo el formulario "Planifica" de la ciudad añade fechas cuando el visitante las escribe.
- Gimnasios y piscinas: solo hay botón de Booking si el hotel tiene página real en Booking; si no, enlace a la web del hotel o nada (Booking ya no resuelve búsquedas de texto libre).

### Atributos
- `rel="sponsored nofollow noopener"` y `target="_blank"` en todos.
- Los botones llevan nombre accesible con el hotel: `aria-label="Ver precio en Booking.com: <hotel>, <estrellas>, <tipo> (se abre en una pestaña nueva)"`.
- `data-t`, `data-city`, `data-cat` y `data-p` para medir clics por plantilla y posición (los recoge `t3track` en el dataLayer, y en gtag o Plausible si están cargados; no hay contador propio en el origen).
- Al pulsar, el botón pasa a `aria-busy="true"` con un indicador de carga hasta que se abre Booking (T30.42).

### Textos
- Botón principal: "Ver precio en Booking.com" (7 idiomas). Debajo: "Podemos ganar una comisión si reservas. Nunca cambia nuestra elección." con enlace a /affiliate-disclosure.
- El precio es "Precio de referencia · por noche, 2 adultos", con la fecha en que se vio y la nota de impuestos y tasas (Booking.com muestra el total final antes de pagar).
- Prohibido: "mejor precio", "precio garantizado", urgencia o escasez ("solo quedan 2", "date prisa"), presentar el precio de referencia como oferta.
- Páginas legales (privacidad, términos, cookies, aviso legal, accesibilidad, divulgación de afiliación): sin enlaces de afiliado.

### Resultado del 8-dic-2026 (local, 327 páginas, 3.470 enlaces)
- 0 sin `sponsored`, 0 sin `sid`, 0 con fechas, 0 con idioma distinto de la página, 0 promesas de precio, 0 textos de escasez, 0 enlaces de afiliado en páginas legales.
- Antes de la T30, en la misma muestra: 195 botones de gimnasios, piscinas y barra fija sin el nombre del hotel en su nombre accesible; ahora 0.
