# Plantilla de ciudad "héroe" (T22.49, 7-dic-2026)

Una ciudad héroe es una página de ciudad que ya tiene impresiones en Google (lista en docs/tandas/t22-ciudades-heroe.md,
regenerada cada semana con `python3 tools/t22/heroes.py --check` tras el informe de docs/gsc-weekly). Usa la misma
plantilla que cualquier ciudad (`cityPage` en src/seo/site.ts); lo que la distingue es el orden en los sitemaps
(van primero, `src/generated/gsc-cities.json`) y las comprobaciones de abajo.

## Orden de la página (origen; el Worker añade "Latest price check", comparativas y barra fija en móvil)
1. Migas: Inicio › País (con bandera, en el idioma de la página) › Región › Ciudad. Visibles y en JSON-LD BreadcrumbList.
2. Homónimas: línea con las otras ciudades del mismo nombre; el H1 lleva el país ("London, Canada").
3. Cabecera: foto de Wikimedia Commons (con crédito), "País · Top 3", H1, entrada y respuesta en una frase con el precio "desde".
4. Línea de fecha: "Seleccionado con el método Top3Hotels · Actualizado <fecha>" (la misma fecha que el `lastmod` del sitemap).
5. Tres tarjetas con anclas `#budget`, `#value`, `#lux` (y `#luxury`): foto, nota de huéspedes, reseñas, precio de
   referencia por noche con la fecha de comprobación, enlace directo a Booking.com sin fechas, ficha del hotel si existe,
   y los botones del cliente (comparar, copiar enlace de Booking, copiar enlace a la elección).
6. Tabla comparativa, "Si buscas…", mapa, cerca de (lugares con 2 hoteles a ≤1,5 km), clima (NASA POWER), FAQ con datos.
7. Fuentes y método (cuántos hoteles devolvió Booking.com para la misma estancia).

## Comprobaciones automáticas (tools/t22/heroes.py --check, EN y ES)
| Comprobación | Regla |
|---|---|
| migas | `class="crumbs"` visible y `BreadcrumbList` en JSON-LD |
| pais_idioma | enlace a `/<idioma>/country/<país>` |
| precio_fechado | "checked/comprobado <fecha>" junto al precio |
| fichas_hotel | enlaces a las 3 fichas `/hotel/*` (solo existen las que escribió top3-seo-agent) |
| anclas | `#budget`, `#value`, `#luxury` |
| titulo_30 | título de 30 caracteres o más |
| actualizado | línea "Updated/Actualizado" visible |

Resultado del 7-dic (78 héroes × 2 idiomas): 0 fallos salvo 21 ciudades sin las 3 fichas de hotel (Salalah, Odense,
Montpellier, Bikaner, Leipzig, Heidelberg, Colima, Dubai, Darmstadt, Larnaca, Oslo, Muscat, Vodice, Durban…).
Capturas móvil, escritorio y modo oscuro: docs/tandas/t22-capturas/.

## Reglas de Carlos que aplican
Sin datos inventados (solo lo que dicen Booking.com, Wikimedia, NASA POWER, GeoNames y OurAirports); sin escasez
falsa; la tarjeta lleva a Booking.com sin fechas; el Lujo es 5 estrellas si la ciudad lo tiene; sin rayas largas.
