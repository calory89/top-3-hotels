# Tanda 11: eventos, temporada y clima (26-nov-2026)

## Fuentes de eventos
- Datos en `src/seo/events.ts`: cada evento tiene su temporada habitual en palabras y, solo si hay fuente oficial, su próxima edición (`ed`: inicio, fin, lugar, enlace oficial, fecha de comprobación).
- Regla: una fecha solo aparece si la publica el organizador, la ciudad o la oficina de turismo oficial. Todas las fechas se comprobaron el 26-nov-2026 en la página enlazada.
- Ediciones pasadas: `nextEd()` ignora las ediciones cuyo fin ya pasó; la página vuelve a la temporada en palabras ("las fechas oficiales de la próxima edición aún no se han publicado"). Ningún evento pasado se muestra como futuro.
- Sin fecha oficial localizada (26-nov): Fallas 2027 (solo la Crida, 28-feb-2027 "sujeta a cambios"), San Fermín 2027, Nochevieja en Sídney y Nueva York 2026, temporada LEGOLAND 2027, maratón de Nueva York 2027, cerezos 2027 (solo previsiones, enero), Semana Santa de Málaga (solo los festivos: Jueves Santo 25 y Viernes Santo 26 de marzo de 2027, malaga.eu).
- Mundial 2030: FIFA solo confirma los países (Marruecos, Portugal, España); las ciudades sede siguen en visitas de inspección (nov-dic 2026). No se crea página.
- Juegos de invierno 2030: plan de sedes del COI (16-sep-2026): hockey en Lyon (Décines-Charpieu y Halle Tony Garnier); página `/lists/winter-olympics-2030` con las picks de Lyon.

## Recintos y distancias
- Coordenadas de recintos: OpenStreetMap vía Nominatim (`tools/t11/venues.json`, con el id OSM). Salone del Mobile (Fiera Milano Rho) quedó sin coordenadas (Nominatim devolvió 629), así que esa página no da distancias.
- Distancias: línea recta entre las coordenadas del hotel y el recinto; se dice en la página. "walkable" solo si es 2 km o menos.

## Calendario y feeds
- `/events` (7 idiomas, hreflang), `/events.ics` (todos los eventos con fecha en los próximos 12 meses), `/events/<slug>.ics` (uno), `/events.atom`, `/api/events.json`.
- Zona horaria: los eventos son de día completo (`DTSTART;VALUE=DATE`), que en iCalendar son "flotantes": salen en los mismos días del calendario en cualquier zona horaria, así que no llevan TZID. `DTEND` es exclusivo (día siguiente al último).
- og:image por evento: `public/og/events/<slug>.png` (1200x630) con nombre, fechas y ciudad, generado con `tools/t11/event-og.mjs` (necesita el servidor local en 8787). Hay que regenerarlo cuando cambian las fechas.
- Enlace de Booking con las fechas del evento: un botón aparte (no en las tarjetas, que siguen sin fechas): entrada el día antes del inicio (o mañana si ya ha empezado) y 2 noches.

## Clima
- `src/generated/climate.json`: normales mensuales 1991-2020 de NASA POWER (MERRA-2, malla de unos 50 km) para las 1.295 ciudades del origen; máxima media = T2M + T2M_RANGE/2, mínima = T2M - T2M_RANGE/2, lluvia = PRECTOTCORR (mm/día) × días del mes. Script: `tools/t11/climate_fetch.py`. Es la misma fuente que el KV `cl/*` v:2 del Worker (que pinta la tabla "Mejor época" de la ciudad).
- Open-Meteo Climate API: el 26-nov devolvió "Daily API request limit exceeded"; además sus datos son modelos CMIP6, no normales observadas. Se usó NASA POWER.
- Páginas con regla visible (EN y ES): `/winter-sun` (máxima media de enero > 18 °C), `/cool-summer` (hemisferio norte, máxima media de julio < 25 °C), `/northern-lights` (centro de la ciudad al norte de 65° N).

## Vigilancia
- `.github/workflows/events-check.yml` (lunes 06:17 UTC) ejecuta `tools/t11/events_check.py`: avisa (ejecución en rojo y resumen) cuando una edición termina en menos de 30 días o ya terminó, y cuando un enlace oficial no responde. No envía nada a nadie.
