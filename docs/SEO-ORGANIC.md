# Top3Hotels: tráfico orgánico, cambios del 14-nov-2026

Lista completa de ideas: `docs/SEO-1000-ideas.md`. Aquí, lo que ya está implementado (código en `src/seo/organic.ts`, `growth.ts`, `i18n.ts`, `site.ts`).

## Títulos y descripciones
1. Título de ciudad en español con la búsqueda real: "Mejores hoteles en X (2026): económico, calidad-precio y lujo" (≈1.310 páginas).
2. Ídem en alemán ("Beste Hotels in X (2026)…").
3. Ídem en francés ("Meilleurs hôtels à X (2026)…").
4. Ídem en italiano ("Migliori hotel a X (2026)…").
5. Ídem en portugués ("Melhores hotéis em X (2026)…").
6. Ídem en danés ("Bedste hoteller i X (2026)…"). Todos sin el sufijo de marca que los cortaba en Google.
7. Títulos de país en 7 idiomas con año y singular/plural ("1 Cities" → "Our 3 Picks").
8. Entradilla de país en singular cuando solo hay una ciudad (7 idiomas).
9. Meta descripción de país con hoteles reales, ciudades y "desde X € la noche" (7 idiomas).
10. Portada en español: título y descripción con "Los 3 mejores hoteles de cada ciudad".
11. Portada en alemán: ídem.
12. Portada en francés: ídem.
13. Portada en italiano: ídem.
14. Portada en portugués: ídem.
15. Portada en danés: ídem.
16. "Hoteles cerca de…" (EN): título corto, sin ciudad repetida.
17. "Hoteles cerca de…" (ES): ídem.
18. "Hoteles cerca de…" (EN): descripción con el hotel más cercano, distancia y minutos a pie.
19. "Hoteles cerca de…" (ES): ídem.
20. Mejor calidad-precio por país: nombre del país traducido (Romania → Rumanía, Croatia → Croacia…).
21. Mejor calidad-precio por país: título español más corto ("Hoteles con mejor calidad-precio en X").
22. Mejor calidad-precio por país: año en el título.
23. Mejor calidad-precio por país: descripción con la ciudad más barata y su precio.
24. Listas temáticas (piscina, spa, playa, mascotas, familias, económicos, lujo; 7 idiomas): descripción con 3 hoteles reales de ejemplo.
25. og:locale en formato correcto (es_ES, de_DE…), antes "es".

## Qué entra en el índice (calidad del sitio)
26. /compare-picks/* en noindex: repetía la página de ciudad (2.590 URL en EN+ES).
27. /compare-picks/* fuera del sitemap.
28. "Hoteles cerca de…" solo se indexa si uno de los 3 hoteles está a 2,5 km o menos (≈1.940 páginas débiles fuera del índice en EN+ES).
29. Las débiles, fuera del sitemap (quedan 2.133 buenas por idioma).
30. Lugares repetidos con el mismo slug, eliminados.
31. /map en noindex y fuera de los 7 sitemaps (casi sin texto).
32. /escape en noindex y fuera del sitemap.
33. /split en noindex y fuera del sitemap.
34. /press quitada de los sitemaps de 6 idiomas donde daba 404 (6 URL rotas en sitemaps).
35. Páginas legales fuera del sitemap (privacidad, cookies, términos, aviso legal, afiliación).
36. Redirecciones de idioma 302 → 301 (near, compare, gimnasios, piscinas, páginas de datos).
37. Redirecciones de fichas de hotel sin traducción 302 → 301.

## Sitemaps
38. lastmod real (14-nov) en lugar del 8-oct congelado, en los 7 sitemaps.
39. lastmod también en el sitemap de hoteles dentro del índice.
40. x-default en cada URL del sitemap.
41. Gimnasios y piscinas con su pareja hreflang en/es en el sitemap.
42. Sitemap de imágenes: foto principal de cada ciudad (Google Imágenes).

## Datos estructurados
43. Portadas de 6 idiomas: Organization.
44. Portadas de 6 idiomas: FAQPage.
45. País: FAQPage con respuestas calculadas.
46. País: BreadcrumbList de 3 niveles (Inicio › Destinos › País).
47. "Cerca de": BreadcrumbList de 3 niveles.
48. "Cerca de": ItemList con distancias.
49. "Cerca de": TouristAttraction con coordenadas.
50. "Cerca de": FAQPage (más cercano, más barato).
51. Mejor calidad-precio por país: ItemList.
52. Eventos (Oktoberfest, mercados de Navidad…): ItemList.
53. Eventos: BreadcrumbList de 3 niveles.
54. Listas temáticas: BreadcrumbList de 3 niveles.
55. Fichas de hotel: BreadcrumbList con el país (Inicio › País › Ciudad › Hotel).
56. Etiqueta robots con max-snippet:-1 y max-video-preview:-1 (fragmentos largos y respuestas de IA).

## Contenido nuevo
57. Portadas de 6 idiomas: bloque con las 36 ciudades más buscadas.
58. Portadas de 6 idiomas: bloque con los 24 países con más ciudades.
59. Portadas de 6 idiomas: "Cómo elegimos los 3 hoteles" en 3 pasos.
60. Portadas de 6 idiomas: 4 preguntas frecuentes (≈390 → ≈800 palabras).
61. País: 3 respuestas rápidas en 7 idiomas (hotel bueno más barato, lujo mejor valorado, mejor calidad-precio), con datos reales.
62. País: decimales con coma en los idiomas que la usan.
63. "Cerca de": preguntas frecuentes visibles (EN/ES).
64. "Cerca de": enlace a Google Maps del lugar.
65. "Cerca de": distancia del más cercano en el texto.
66. Eventos: sección "Dónde dormir" con nota, zona y precio de los 3 hoteles.
67. Eventos: fechas y consejo de reserva.
68. 404 con "¿Quizás buscabas…?" (distancia de edición sobre las 1.315 ciudades).

## Enlazado interno
69. "Cerca de": enlaces solo a otros "cerca de" indexables, con texto "Hoteles cerca de X".
70. "Cerca de": migas de pan visibles hacia la ciudad.
71. "Cerca de": fuera el enlace a la comparativa (noindex).
72. Mejor calidad-precio → página de país (migas y botón).
73. País → mejor calidad-precio.
74. Eventos → otros 8 eventos.
75. Pie de todas las páginas: 6 países grandes (Italia, España, Francia, Alemania, Reino Unido, EE. UU.) en 7 idiomas.
76. Pie EN/ES: gimnasios y piscinas.
77. Fichas de hotel: migas visibles con el país.
78. Autodescubrimiento del feed (feed.json) en todas las páginas.
79. Ciudades con el mismo nombre (London UK/Canadá, Córdoba, Mérida, Granada…): el título lleva el país en ciudades, gimnasios y piscinas; antes había 218 títulos duplicados.
80. Aviso a Bing/Yandex/Seznam por IndexNow de todas las URL cambiadas tras publicar.

## Nombres de ciudad traducidos (15-nov-2026)
81. Títulos, H1, descripciones y textos de las páginas de ciudad con el nombre que se busca en cada idioma: Roma, Londres, München, Praga, Estambul, Copenhague, Lisbonne… (Wikidata, 6 idiomas, 467 ciudades).
82. Páginas de país: ciudades traducidas en tarjetas, tabla, lista y datos estructurados.
83. Portadas de idioma: "ciudades más buscadas" con el nombre traducido.
84. "Cerca de" y comparativas en español con la ciudad traducida.
85. Gimnasios y piscinas en español con la ciudad traducida (Londres, Reino Unido).
86. Control de calidad: la traducción solo se acepta si la etiqueta inglesa de Wikidata coincide con nuestro nombre; se descartan prefecturas japonesas, regiones, "Palacio de Versalles", etiquetas con paréntesis o en minúscula.
87. Proceso reproducible en tools/city-names (fuentes crudas en data/city-names), sin datos de pago.
88. IndexNow de las 8.524 URL de ciudad y país en los 6 idiomas.

## Tanda 19-nov-2026
89. Meta descripción de ciudad que empieza por el precio real ("Desde 40 € la noche: los 3 mejores hoteles de Roma…") con la nota del calidad-precio, en 7 idiomas; solo si el precio desde es de 150 € o menos (en ciudades cuyas fechas de referencia caen en feria, como Múnich, se mantiene la anterior).
90. Fichas de hotel: tabla "Cómo se compara con los otros elegidos de <ciudad>" con tipo, nota y precio de referencia (7 idiomas).
91. Tarjetas de listas temáticas, países y eventos enlazan a la ficha del hotel cuando existe en ese idioma (antes solo a la ciudad): más rutas de rastreo a las 3.459 fichas.
92. Esas tarjetas con texto alternativo "<hotel>, <ciudad>" y ciudad traducida.
93. robots.txt explícito para Googlebot, Googlebot-Image, Bingbot, OAI-SearchBot, ChatGPT-User, GPTBot, PerplexityBot, Claude-SearchBot, Google-Extended, Applebot y otros; permite /api/img/ (las fotos del sitemap de imágenes).
94. Homónimos tras traducir (San José, Monterrey/Monterey, Birmingham, Cambridge): título con país; 0 títulos duplicados en las 20.239 URL.
95. IndexNow de 22.502 URL (ciudades, países, listas y fichas de hotel).

## Comprobación
- Rastreo local de las 20.239 URL de los sitemaps (7 idiomas + 800 fichas de hotel): todas 200, indexables y con canonical propio.
- Pruebas en vivo tras publicar: ver bitácora de la sesión.
