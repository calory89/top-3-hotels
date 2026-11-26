# Tanda 14: búsqueda con IA (GEO), llms.txt y datos abiertos (26-nov-2026, programada 21:15)

## Estrategia GEO (T14.50)

Objetivo: que ChatGPT, Perplexity, Claude, Copilot y Google (AI Overviews) puedan citar Top3Hotels con una frase correcta y un enlace.

1. **Una respuesta citable por página, en el HTML.** Ciudad: párrafo "En pocas palabras" (#answer) con las 3 picks, categoría, nota, precio, país y unidades ("por noche para 2 adultos en 1 habitación"), mes actual y fuente Booking.com, en 7 idiomas. País: 3 frases (ciudades cubiertas, calidad-precio más barato y más caro, cinco estrellas y mediana). Listas: frase con número de hoteles, rango de precio y mejor nota. Ficha: "¿Merece la pena X?" con sí/no y cifras (sin precio, porque el Worker lo refresca).
2. **Preguntas como H2 y respuesta en la primera frase** (menos de 25 palabras sin contar el nombre del hotel): "¿Cuál es el mejor hotel económico de Roma?" → "Hotel Elide es el mejor hotel económico de Roma (Italia) según las reglas de Top3Hotels." Las cifras van en la segunda frase. La FAQ restante también empieza por el nombre del hotel.
3. **Sin ambigüedad:** ciudad siempre con país; unidades explícitas (€ por noche, 2 adultos, 1 habitación); "precio de referencia", nunca "precio de hoy".
4. **Páginas de respuesta y de método:** /answers (y /es/answers): 10 respuestas globales y 30 países, cada una en una frase, con FAQPage. /methodology-data: fórmulas en texto plano (versión 1 y 2) y ejemplo. /changelog con fechas reales. /reports/hotel-prices-europe: informe mensual con mediana por país.
5. **Datos abiertos que se pueden enlazar:** /data/top3hotels.csv, .json, cities.ndjson y ahora /data/hotels.csv (fichas), todos con Link rel=license (CC BY 4.0) y rel=describedby (/open-data); "Cómo citar" en /open-data e índice.
6. **Rastreo:** robots.txt permite a los bots de IA todo el HTML y ahora también /api/region/, /api/airport/, /api/events.json y /api/cities.json (antes bloqueados por Disallow: /api/). llms.txt con sección "Answers and method".
7. **Medir:** comprobación mensual de citas (tools/ai_citation_check.py, 48 preguntas en 7 idiomas con tope de 4,50 $), bot-log del Worker (muestra del 2 %), tools/t14/geo_check.py en cada tanda.
8. **Qué no hacemos:** ni reseñas ni estancias inventadas, ni AggregateRating, ni "mejor precio garantizado", ni textos que digan que nos alojamos.

## Bot-log (T14.11), 20 a 26 de noviembre, muestra del 2 %

| Bot | Peticiones por tipo de página |
|---|---|
| Claude-User | city-or-page 18 |
| ChatGPT-User | home 3, city-or-page 2 |
| Perplexity-User | 0 |
| PerplexityBot | other 37, city-or-page 35, hotel 24, api 5, near 3 |
| OAI-SearchBot | fonts 180, brand 81, other 41, city-or-page 29, api 4 |
| GPTBot | other 324, city-or-page 195, vs 62, hotel 39 |
| ClaudeBot | city-or-page 235, vs 53, other 39, sitemap 16 |

El bot-log solo guarda el tipo de página, no la URL, así que no se puede sacar la lista de las 20 URL más pedidas. Lo que más piden los asistentes en nombre de usuarios son páginas de ciudad: todas llevan ya el párrafo citable y las preguntas H2. Para una lista por URL haría falta que el Worker guarde la ruta (Necesita a Carlos: Worker).

## Prueba con Bing sin cuenta (T14.33)

10 consultas desde el servidor (bing.com, en-US, 3 s entre peticiones). Bing devuelve resultados que no tienen relación con la consulta (whatsapp.com para "site:top3hotels.com", bankofamerica.com para "top3hotels"): es la respuesta que da a peticiones automáticas, no un índice real. Ninguna URL de top3hotels.com en los 10 primeros resultados de ninguna consulta. Conclusión: la prueba no sirve hecha desde aquí; hay que repetirla desde un navegador normal.

| Consulta | Resultados | Dominios de los primeros |
|---|---|---|
| site:top3hotels.com | 10 | whatsapp.com whatsapp.com whatsapp.com whatsapp.com  |
| site:top3hotels.com rome | 10 | wikipedia.org romesite.com britannica.com wikipedia.org  |
| site:top3hotels.com paris hotels | 10 | tripadvisor.com booking.com cntraveler.com expedia.com  |
| top3hotels | 10 | bankofamerica.com bankofamerica.com bankofamerica.com bankofamerica.com  |
| top3hotels.com | 10 | allrecipes.com allrecipes.com allrecipes.com allrecipes.com  |
| top 3 hotels rome budget best value luxury | 10 | tophat.com cambridge.org merriam-webster.com topgames.gg  |
| best value hotel lisbon top3hotels | 10 | bestbuy.com merriam-webster.com bestbuy.com thefreedictionary.com  |
| site:top3hotels.com hotel | 10 | hotels.com booking.com booking.com expedia.com  |
| site:top3hotels.com open data | 10 | openevidence.com openai.com open.ac.uk opentable.com  |
| top3hotels hotel price index | 10 | wikipedia.org unitedforequity.org aaregistry.org pbs.org  |
