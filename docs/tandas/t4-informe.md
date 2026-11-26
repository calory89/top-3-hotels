# Tanda 4 (26-nov-2026): informe

## Plantilla de ciudad (origen, 1.295 ciudades × 7 idiomas)
Bloques nuevos, todos calculados del catálogo (src/seo/city4.ts y cityPage en src/seo/site.ts):
resumen de 2 frases, "Cómo elegimos estas 3", etiquetas "La más céntrica" y "Mejor nota de las 3",
distancia al centro (min a pie o km), aeropuerto grande más cercano, precio aproximado de 2 noches,
botón "N fotos" con galería (teclado, swipe, Escape, foco de vuelta), "Afina la búsqueda",
"Para quién es cada una", "Precio por tipo", "Qué incluye cada hotel", "Si viajas en coche", "Con niños",
ruta en Google Maps, columna "Al centro" con celdas ganadoras, nota de escala, FAQ de datos (hasta 11),
eventos de la ciudad, ciudades del mismo país con precio calidad-precio parecido, "Siguiente paso",
moneda local con tipo del BCE, aviso de homónimos, bandera en migas, aria-live del corazón, velo del hero
más oscuro (texto blanco >= 4,5:1 sobre cualquier foto).

## Fuentes nuevas
- OurAirports (dominio público): aeropuertos `large_airport` con vuelos regulares, el más cercano a menos de 120 km del centro (1.153 ciudades). Es el grande más cercano, no siempre el principal (en Roma sale Ciampino). Script: tools/t4/gen_city4.py.
- BCE, tipos de referencia del euro del 25-nov-2026 (29 monedas), en src/generated/city4.json. Se rehace con el mismo script.
- OSM Overpass (estaciones, T4.36, T5.9 y T5.24): tools/t4/gen_stations.py está listo, pero overpass-api.de corta la conexión desde la sesión en la nube. Pendiente.

## Similitud entre ciudades (T4.35)
120 ciudades EN al azar, 5-gramas del contenido principal con ciudad, país y cifras normalizados:
mediana 65,5 %, p90 69,7 %, máximo 77,3 %; el 100 % de los pares supera el 40 %.
Casi todo es texto fijo de plantilla (método, fuentes, insignias, boletín, enlaces). Lo propio de cada ciudad
son nombres, cifras y bloques de datos. Siguiente paso: mover el texto fijo largo a /how-we-choose y dejar
en cada ciudad solo frases con datos.

## Glosario de categorías (T4.49)
| | EN | ES | DE | FR | IT | PT | DA |
|---|---|---|---|---|---|---|---|
| Budget | Budget | Económico | Günstig | Petit budget | Economico | Económico | Budget |
| Best Value | Best Value | Mejor calidad-precio | Bestes Preis-Leistungs-Verhältnis | Meilleur rapport qualité-prix | Miglior rapporto qualità-prezzo | Melhor qualidade-preço | Mest for pengene |
| Luxury | Luxury | Lujo | Luxus | Luxe | Lusso | Luxo | Luksus |
| Luxury 4* | Upscale alternative | Alternativa superior | Gehobene Alternative | Alternative haut de gamme | Alternativa di pregio | Alternativa superior | Eksklusivt alternativ |

Regla: como etiqueta, mayúscula inicial (y "Best Value" con dos mayúsculas en EN); dentro de una frase, en minúscula.
"Best Value" en páginas no inglesas solo queda en el código de la insignia para webs de hoteles (en inglés a propósito)
y en las razones en inglés del catálogo.

## Capturas
docs/tandas/t4-capturas/: antes y después de /rome y /es/london (móvil y escritorio), /it/florence, /es/rome completa en móvil, galería abierta y ficha ES.
