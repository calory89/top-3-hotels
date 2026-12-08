# T13: modelo de entidades y datos estructurados (26-nov-2026)

Todo el JSON-LD del servidor de origen pasa al final por una sola función, `ld13()` en `src/seo/t13.ts`, llamada desde `page()` en `site.ts`. Cada plantilla sigue creando sus nodos; `ld13()` aplica las reglas comunes. Pruebas: `npm run test:ld13` (12 pruebas). Comprobación de todas las plantillas: `npm run check:schema` (docs/tandas/schema13.py, informe en docs/tandas/schema13-informe.md); cada martes la ejecuta el workflow `schema-weekly` contra el sitio en vivo.

## Entidades y @id estables (iguales en los 7 idiomas)

| Entidad | @id | Dónde aparece | Enlaces |
|---|---|---|---|
| Organization | `https://www.top3hotels.com/#organization` | todas las páginas indexables | logo 512 px (`/icon-512.png`); sin sameAs propio: no consta ningún perfil social de la marca. El fundador (Person `/about#founder`) lleva sus perfiles reales en /about |
| WebSite | `/#website` | todas | publisher → Organization; SearchAction solo en la portada |
| WebPage | `<url de la página>#webpage` | todas | isPartOf → WebSite, publisher → Organization, inLanguage |
| City | `/<slug>#city` | ciudad (about de la WebPage), ficha (containedInPlace), regiones, rutas | sameAs Wikidata en 1.010 de 1.295 ciudades (QID del artículo de Wikipedia ya enlazado, aceptado solo si las coordenadas del elemento están a 40 km o menos) |
| Country | `/country/<slug>#country` | país (about), ciudad, ficha, región | sameAs Wikidata por código ISO (P297): 120 de 121 países (falta Guayana Francesa, que no es país en Wikidata) |
| AdministrativeArea | `/regions/<slug>#place` | región, ciudad | containedInPlace → Country |
| Hotel | `/hotel/<slug>#hotel` | ficha (mainEntity) y lista de la ciudad cuando la ficha existe | containedInPlace → City |
| ItemList de picks | `<url ciudad>#picks` | ciudad (mainEntity de la WebPage) | |
| TouristAttraction | sin @id | /near/* (about de la WebPage) | sameAs Wikidata en 1.976 de 3.102 lugares (etiqueta inglesa exacta y coordenadas a 1,5 km o menos) |
| Airport / TrainStation | sin @id | ciudad y ficha (mentions), solo los que se ven en la página | OurAirports (IATA) y Wikidata |
| TouristTrip | sin @id | /routes/<país> | itinerary: ItemList de City |
| Event | sin @id | /lists/<evento> | eventStatus EventScheduled, OfflineEventAttendanceMode |
| Dataset | sin @id | /open-data y /hotel-price-index | CC BY 4.0, CSV, JSON y NDJSON, creator → Organization |

## Reglas (decisiones)
- Notas de Booking.com: nunca AggregateRating ni Review. La nota se ve en texto con su fuente. `ld13()` borra cualquier AggregateRating o Review que llegue.
- Review propio: solo con una estancia real de Carlos, con autor (Person /about#founder), fecha real y texto suyo. No hay ninguno publicado; falta que Carlos dé fecha y valoración de la estancia en Odense (Necesita a Carlos).
- Precio: sin `priceRange` ni `Offer` en JSON-LD. El precio visible lo actualiza el Worker en el borde, así que un precio fijo en JSON-LD podría no coincidir con el que se ve, y un Offer sin fechas sería engañoso. El precio de referencia queda en texto, marcado como referencia.
- HowTo: no se usa. Google dejó de mostrar resultados enriquecidos de HowTo en 2023 y "Cómo elegimos" es una explicación, no pasos.
- VideoObject: solo cuando haya vídeo real (no hay).
- FAQPage: solo las preguntas cuyo texto (y el principio de la respuesta) se ve en la página; si no queda ninguna, no hay FAQPage.
- Fotos de hotel de Booking.com: ImageObject con creditText "Booking.com" y copyrightNotice.
- petsAllowed: solo `true` cuando la ficha lista "Pets allowed"; si no consta, no se pone nada (no se deduce un "no").
- checkinTime y checkoutTime: solo en formato HH:MM.
- ItemList: posiciones 1..n; sin inLanguage, author ni fechas (no son propiedades de ItemList; van en la WebPage). Listas largas: si el JSON-LD de la página pasa de 15 KB, la lista se queda con posición y url, y como mucho 100 elementos (numberOfItems con el total).
- Sin valores vacíos ("", null, []).
- dateModified solo donde hay fecha real (ciudad: fecha de comprobación de las picks; ficha: updated_at; guías: fecha de la guía). En el resto no se pone una fecha inventada.

## Fuera del origen (Worker top3-live)
Portada (WebSite con SearchAction a `/?city=`), /glossary, /facts, robots.txt y los destinos que sirve el Worker no pasan por `ld13()`.

## Ronda 2, T33 (8-dic-2026, adelantada en T32)
- Tipo del WebPage genérico por familia (`wpType33()` en `src/seo/t33.ts`): CollectionPage en países, continentes, regiones, listas, rangos de precio, best-value, costas, islas, rutas, piscinas, gimnasios, /destinations, /guides, /events, /tools y rankings; AboutPage en /about; ContactPage en /contact; WebPage en el resto. Fichas (WebPage con mainEntity Hotel), guías (Article) y herramientas (WebApplication) tienen su propio nodo.
- /events: el ItemList lleva cada evento como Event (nombre con el año, fechas oficiales, EventScheduled, OfflineEventAttendanceMode, Place con la ciudad y el país ISO). Sin precio, sin organizador inventado.
- PostalAddress de gimnasios y piscinas con `addressCountry` en ISO 3166-1 alfa-2 (antes el nombre en inglés: "United Kingdom").
- Un solo bloque `@graph` por página: no se hace. Google y schema.org aceptan varios bloques; las entidades ya se unen por `@id` estables, y reescribir las 48 familias no mejora ningún resultado enriquecido.
- SiteNavigationElement: no se usa (no da ningún resultado enriquecido y duplica la navegación visible).
- HowTo: sigue sin usarse (ver arriba). priceRange: sigue sin publicarse en JSON-LD (ver "Precio"); `priceRange32()` admite fecha por si un día se publica.
- Comprobaciones nuevas: `tools/t33/ld33.py` (inLanguage BCP 47, fechas ISO 8601 incluidos intervalos, monedas ISO 4217, países ISO 3166, mainEntityOfPage = canonical, @id repetido con otro contenido, texto inglés en JSON-LD de páginas no inglesas, escapes HTML, ciudades con GeoCoordinates, Wikidata e ItemList de 3). Informe en `docs/tandas/t33-ld.json`; corre cada martes en `schema-weekly`. `schema13.py` normaliza ahora los espacios que dejan etiquetas en línea (`<abbr>`) antes de comparar la FAQ visible.
- Resultado local 8-dic (406 páginas de 25 familias y 7 idiomas): 0 errores salvo la descripción inglesa del WebSite en las portadas no inglesas del origen (en vivo la portada la pinta el Worker top3-live). schema13.py en 1.205 páginas: 0 en todo salvo `org` 1 (la portada de la app).
