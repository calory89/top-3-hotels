# Calendario editorial de las guías con datos (T36.37, 8-dic-2026)

Basado en las estaciones y en los eventos con fecha oficial. "Revisar" = volver a pasar `tools/t36/lint36.py --expired`, mirar las páginas oficiales y cambiar `date` en `GUIDES36`.

| Mes | Qué toca | Guías |
|---|---|---|
| Diciembre | Revisar Nochevieja (horas y entradas cambian a última hora) | new-years-eve-2026 |
| 2 de enero | Retirar o rehacer Nochevieja 2026 (edición terminada) y Mercados de Navidad 2026; preparar Nochevieja 2027 cuando haya páginas oficiales | new-years-eve-2026, christmas-markets-2026 |
| Enero | Primavera: comprobar que los precios siguen al día | spring-2027, winter-in-europe |
| Febrero y marzo | Festivales de verano: añadir las fechas oficiales 2027 que se publiquen (events.ts) | summer-festivals-2027 |
| Abril | Escapadas de playa (empieza la búsqueda de verano) | beach-escapes-europe |
| Mayo | Montaña (verano) | mountain-escapes |
| Septiembre | Mercados de Navidad 2027: fechas oficiales en events.ts | christmas-markets-2027 (nueva) |
| Octubre | Invierno en Europa 2027 | winter-in-europe |
| Cada mes | Guías de precio, nota, país, mascotas, familias, estaciones y negocios: rehacer al cambiar el catálogo | todas |

Medición: `tools/t36/guides_gsc.py` saca las impresiones de las guías de los informes semanales de Search Console (docs/gsc-weekly) en el resumen del workflow reports-weekly.
