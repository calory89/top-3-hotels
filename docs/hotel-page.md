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

## Plantilla de ficha v2 (T26, 7-dic 23:15; código en src/seo/t26.ts y site.ts `hotelPage`)
Orden de arriba abajo: migas › etiqueta de tipo (color + icono € ★ ◆ + texto) › H1 nombre y ciudad › autoría y fecha › Guardar / Copiar enlace › En resumen › ¿Merece la pena? (T14) › botón Booking › foto principal (srcset 500/1024 de Booking; sin foto: inicial + "Sin foto por ahora") › miniaturas › datos (nota, estrellas, precio de referencia, barrio, hoteles comparados) › nota explicada (escala 0-10 de Booking y número de reseñas) › dirección con copiar y Google Maps › **En tres líneas** › veredicto › Mejor para › Datos clave › servicios › niños, mascotas, accesibilidad › **mapa SVG** (H hotel, C centro, 1-3 lugares, A y B las otras elegidas si tienen coordenadas) › cómo llegar › **Mejor época** › texto propio del agente › botón Booking › preguntas › comparación › otras elegidas › alternativas › parecidos en el país › **Dónde aparece este hotel** › **Fuentes de esta página** › insignia › informar de un error.

Reglas nuevas:
- **En tres líneas**: (1) Para quién = las etiquetas "Mejor para" o, si no hay, la regla del tipo; (2) Top 3 = tipo + hoteles comparados + nota y reseñas; (3) precio de referencia + fecha del dato (`updated_at` de la ficha). Se pinta solo con 2 líneas o más.
- **Mejor época**: medias NASA POWER de la ciudad (`src/generated/climate.json`, v2). Meses buenos = máxima media de 18 a 28 °C y 90 mm de lluvia o menos. Sin datos, no hay bloque.
- **Título**: siempre de datos, 60 caracteres como máximo (58 en francés): "Nombre, Ciudad: tipo, nota/10 | Top3Hotels" y se van quitando partes; la ciudad no se repite si ya está en el nombre; con nombres largos se recorta el nombre y se mantienen ciudad y tipo (rastreo de 11.398 fichas: 0 títulos duplicados, 0 de más de 60). Nunca "honest review" ni sus traducciones (`noHonest26`).
- **Meta**: 160 caracteres como máximo, cortada en frase o palabra.
- **Indexación**: `noindex` si el texto propio (veredicto, secciones y preguntas) tiene menos de 300 palabras (hoy ninguna: mínimo 528 en una muestra de 451 versiones) o si el hotel ya no es una elección actual. DE/FR/IT/PT/DA solo existen (y se indexan) cuando el agente escribió texto propio en ese idioma (1.108 fichas en 7 idiomas, 8 con alemán); no se traducen a máquina.
- **priceValidUntil**: no se emite; el dato no trae validez (ref_dates son fechas de estancia, no de validez).
- **Enlaces desde la ciudad**: texto distinto por tipo (económica "Ficha completa de X", calidad-precio "X: ubicación, servicios y nota", lujo "Qué saber antes de reservar X"), con "(en inglés)" solo si la ficha no existe en el idioma de la página.
- **Imprimir**: 2 páginas A4 (cabecera, foto pequeña, datos, tres líneas, veredicto, datos clave y texto propio).
- Comprobaciones: `tools/t26/check.cjs` (5 fichas, 390 y 1280 px, axe, objetivos táctiles, tabulación, páginas al imprimir), `tools/t26/review50.py` (coherencia de datos), `tools/t26/repeat.py` (repetición con la ciudad y textos de enlace).
