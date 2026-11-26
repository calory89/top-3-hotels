# Ficha de hotel (/hotel/*): esquema de datos y umbral de calidad

Fuente: función de Supabase `top3-seo-agent` (`?action=list` y `?action=get&slug=`). Plantilla: `hotelPage()` en `src/seo/site.ts` y bloques de `src/seo/hotel5.ts`.

## Campos que usa la ficha (`facts`)
| Campo | Uso | Si falta |
|---|---|---|
| name, area, address, lat, lng | H1, migas, dirección, mapa SVG, distancias | sin bloque |
| category (cat), stars, score, reviews | insignia, "En resumen", título, meta, Datos clave | se omite la parte |
| nightly_eur | precio de referencia (`.hp-px`, el Worker lo pone al día) | sin precio |
| facilities | "Servicios confirmados", `amenityFeature` en JSON-LD, "Mejor para" | sin bloque |
| nearby | (texto de Supabase) | - |
| other_picks | comparación, "Si este hotel no tiene fechas" | sin bloque |
| booking_url | botón a Booking.com (sid t3hotel), coincidencia con la tarjeta de ciudad | sin botón |
| photo + galería de la ciudad | foto principal y miniaturas (hasta 8) | foto de la ciudad |
| checkin_time, checkout_time | JSON-LD solo si constan (hoy no vienen) | nada |

Datos abiertos añadidos: aeropuerto grande más cercano (OurAirports, dominio público, `src/generated/city4.json`) y estación de tren más cercana (Wikidata CC0, `src/generated/stations.json`, generado con `tools/t5/gen_stations_wd.py`; solo estaciones a 5 km o menos). Todas las distancias son en línea recta.

## Reglas de "Mejor para" (máximo 2, en este orden)
1. A 1,2 km o menos del centro: "Ver la ciudad a pie".
2. "parking" en facilities o etiqueta parking: "Viajar en coche".
3. "family room" en facilities o etiqueta family: "Familias".
4. "pets allowed" o etiqueta pets: "Viajar con mascota".
5. "pool", "spa" o "wellness" en facilities: "Piscina o spa".
6. Estación de tren a 600 m o menos: "Trenes a primera hora".

## Lo que no se muestra (a propósito)
- "Puntos a comprobar antes de reservar" por ausencia de servicios: la lista de facilities trae 3 a 10 elementos, no es completa; decir "no tiene ascensor" sería inventar.
- Mediana de la muestra y precio de una estancia pasada (quitados en T1).
- Número de habitaciones y año de construcción: no vienen en los datos.

## Umbral de calidad y fichas antiguas
- Una ficha cuyo hotel ya no es una de las 3 elecciones actuales de la ciudad (ni por enlace de Booking ni por nombre) muestra el aviso "ya no es una de nuestras tres elecciones actuales", lleva `noindex,follow` y sale del sitemap de hoteles (T5.43, 26-nov: unas 415 de 3.458).
- Fichas nuevas para ciudades nuevas (Worker): solo con 8 servicios, 3 fotos, check-in y dirección (pendiente, necesita el Worker).
