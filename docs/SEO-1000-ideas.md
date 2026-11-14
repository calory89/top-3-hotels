# Top3Hotels: 1.000 ideas para crecer en tráfico orgánico

Documento de trabajo para https://www.top3hotels.com. Fecha: 14-nov-2026. Ámbito: Google, Bing, búsqueda con IA (ChatGPT, Perplexity, Gemini, Copilot), Google Images y Discover.

## Resumen

- La base técnica ya es sólida (1.295 ciudades, 7 idiomas, schema, hreflang, sitemaps con lastmod real); el mayor freno ahora es la falta de enlaces externos y de autoridad.
- La palanca número uno son los datos propios: Hotel Price Index, dataset CC BY 4.0 y estudios por país para conseguir enlaces de prensa, universidades y oficinas de turismo.
- La segunda palanca son los 3.459 hoteles pick: cada uno puede enlazar su badge, y es la fuente de enlaces más directa y honesta.
- Las páginas delgadas (países con 1 o 2 ciudades, eventos, fichas de hotel cortas) deben ampliarse con datos verificables o salir del índice.
- El crecimiento long-tail está en barrios, aeropuertos, estaciones, eventos, tipos de viajero y presupuesto, siempre con mínimo 3 hoteles reales por página.
- Los idiomas DE, FR, IT, PT y DA solo tienen páginas de ciudad completas: llevarles guías, gyms, pools, near y listas multiplica las URLs útiles.
- La búsqueda con IA premia párrafos citables con cifras, fechas y fuentes; llms.txt, Bing e IndexNow son la vía de entrada a ChatGPT y Copilot.
- La confianza (E-E-A-T) se gana con transparencia: autores reales, método público, correcciones, y decir claramente que no se ha dormido en los hoteles.
- Imágenes y vídeo propios basados en datos (mapas, gráficos, vídeos de 45 s) abren Google Images, Discover, YouTube y Pinterest sin inventar estancias.
- Reglas fijas en todo el plan: sin datos inventados, sin estancias ni opiniones falsas, sin falsa escasez, sin em dashes y sin gasto en scraping sin aprobación.

## Leyenda de prioridad

[A] Alto impacto: hacer primero.
[M] Impacto medio: hacer cuando lo [A] de esa sección esté en marcha.
[B] Impacto bajo: mejoras de mantenimiento o detalle.

## Ya hecho el 14-nov-2026

- Títulos de ciudad con la palabra clave primero en ES, DE, FR, IT, PT y DA.
- Títulos de país con singular y plural y año en los 7 idiomas.
- Meta descriptions de país con picks reales y "desde X €".
- Home de cada idioma (es, de, fr, it, pt, da) con títulos y descripciones con palabra clave, top 36 ciudades, top 24 países, método y FAQ, con schema FAQPage y Organization.
- Páginas de comparar picks en noindex y fuera del sitemap (duplicaban la página de ciudad).
- Páginas near indexadas solo si hay un pick a menos de 2,5 km, con títulos y descripciones nuevos (hotel más cercano y minutos a pie), migas de pan, schema ItemList y TouristAttraction y enlaces solo a otras near indexables.
- Páginas best-value con nombres de país localizados, schema ItemList y enlace a la página de país.
- Sitemaps con lastmod real, hreflang x-default, pares hreflang de gyms y pools y sin páginas legales.
- Redirecciones 302 cambiadas a 301 en los fallbacks de idioma.
- Páginas de eventos ampliadas con texto de dónde alojarse, enlaces a otros eventos y schema ItemList y BreadcrumbList.
- Meta descriptions de listas temáticas con hoteles de ejemplo.

## Las 1.000 ideas

### 1. Indexación y rastreo
1. [A] Revisa cada semana en Search Console el informe "Rastreada, actualmente sin indexar" filtrado por /hotel/ y prioriza mejorar las 100 fichas con más impresiones potenciales.
2. [A] Crea sitemaps separados por tipo (city, hotel, country, gyms, pools, near, lists, best-value, guides) y por idioma para ver en Search Console la tasa de indexación de cada uno.
3. [A] Envía por IndexNow solo las URLs que cambian de verdad (nuevo pick, nuevo precio de referencia) en lugar de reenviar el sitemap completo.
4. [A] Comprueba con la herramienta de inspección de URL una muestra de 20 páginas por tipo y anota cuáles Google elige como canónica distinta a la declarada.
5. [M] Divide los sitemaps de hoteles en bloques de 1.000 URLs ordenadas por país para detectar qué países tienen peor indexación.
6. [M] Añade un sitemap de imágenes con las fotos de los 3.459 hoteles y de las 1.295 ciudades con su título y licencia.
7. [M] Analiza los logs de Cloudflare (o Workers Logpush si se aprueba) para medir cuántas veces Googlebot rastrea /hotel/ frente a /gyms/ y /pools/.
8. [M] Devuelve 304 Not Modified con ETag y Last-Modified reales en páginas estáticas para ahorrar presupuesto de rastreo.
9. [A] Verifica que ninguna página de ciudad con picks válidos devuelva noindex por error tras los cambios del 14-nov-2026 con un script que recorra el sitemap.
10. [M] Revisa robots.txt para que no bloquee CSS, JS ni imágenes necesarias para renderizar las páginas de ciudad.
11. [M] Bloquea en robots.txt parámetros de seguimiento (utm_, ref, aid) y declara canónica sin parámetros en todas las plantillas.
12. [M] Marca con noindex,follow las páginas de paginación internas que solo repiten listas sin texto propio.
13. [A] Devuelve 410 Gone a las URLs de hoteles retirados de los picks en vez de 404 y redirige con 301 solo si existe sustituto claro en la misma ciudad.
14. [M] Mantén un registro (CSV en /data) de todas las URLs retiradas con fecha y destino para no romper enlaces externos.
15. [M] Revisa en Search Console el informe de páginas con redirección para eliminar cadenas de 2 o más saltos entre idiomas.
16. [B] Asegura que /feed.json se sirve con Content-Type correcto y aparece enlazado en el head de la home.
17. [M] Comprueba que las páginas /from/<aeropuerto danés> tienen enlaces entrantes internos o déjalas fuera del sitemap hasta reforzarlas.
18. [A] Monitoriza el informe de Soft 404 y amplía o desindexa las páginas de país con 1 ciudad que Google trate como vacías.
19. [M] Fuerza barra final o sin barra de forma coherente en las 7 versiones de idioma y redirige la variante contraria con 301.
20. [M] Normaliza mayúsculas en slugs (/Rome a /rome) con redirección 301 en el edge.
21. [M] Revisa que las URLs con acentos o caracteres especiales en slugs de ciudades (por ejemplo São Paulo, Zürich) usen un slug ASCII único y redirijan las variantes.
22. [B] Publica un sitemap HTML por idioma (/sitemap, /es/mapa-del-sitio) con todas las ciudades agrupadas por país.
23. [M] Prioriza en el orden del sitemap las ciudades con más demanda de búsqueda para que se rastreen antes tras cada despliegue.
24. [M] Registra en Bing Webmaster Tools los mismos sitemaps segmentados y compara tasas de indexación con Google.
25. [B] Comprueba mensualmente que llms.txt y llms-full.txt devuelven 200 y no están bloqueados por reglas de bot de Cloudflare.
26. [A] Revisa la configuración de Cloudflare Bot Fight Mode para que no sirva desafíos a Googlebot, Bingbot, GPTBot, PerplexityBot ni OAI-SearchBot.
27. [M] Comprueba que el límite de 1 petición por segundo no devuelve 429 a rastreadores verificados; crea una excepción por ASN o por bot verificado.
28. [M] Añade cabecera X-Robots-Tag noindex a los CSV y JSON de datos abiertos si compiten con las páginas HTML, o enlázalos desde una página de dataset indexable.
29. [B] Revisa que /embed y /badge tengan noindex para no generar páginas casi vacías indexadas.
30. [M] Comprueba que la página de prensa y la de método son accesibles en 1 clic desde el pie para que se rastreen con frecuencia.
31. [M] Programa un rastreo mensual propio (Screaming Frog o script) de una muestra de 5.000 URLs con pausa de 1 s para detectar 404, bucles y canónicas rotas.
32. [B] Revisa que el HTML inicial contiene el texto completo sin depender de JavaScript para mostrar los 3 picks.
33. [M] Verifica que las páginas /gyms/ y /pools/ de ciudades con 0 hoteles con gimnasio o piscina reales queden en noindex.
34. [M] Elimina del sitemap las páginas near con más de 2,5 km de distancia que ya están en noindex para no enviar señales contradictorias.
35. [B] Añade un campo "changefreq" realista o elimínalo y confía solo en lastmod real.
36. [M] Prueba la API de indexación de Bing (URL Submission) para las 50 páginas nuevas de cada semana.
37. [M] Controla en Search Console las URLs descubiertas desde enlaces externos rotos (por ejemplo widgets embebidos con URL antigua) y redirígelas.
38. [B] Revisa que los enlaces de afiliado a Booking.com usen rel="sponsored nofollow" en todas las plantillas y en los 7 idiomas.
39. [M] Pide reindexación manual de las 20 páginas de ciudad con más impresiones tras cada mejora importante de contenido.
40. [B] Documenta en docs/ el proceso de despliegue + IndexNow + ping de sitemap para que se repita igual cada vez.

### 2. Arquitectura y enlazado interno
41. [A] Enlaza desde cada página de ciudad a sus páginas /gyms/<city>, /pools/<city> y a las near indexables de esa ciudad con anclas descriptivas.
42. [A] Añade en cada ficha /hotel/<slug> un bloque "Los otros 2 picks en <ciudad>" con enlaces a las dos fichas hermanas.
43. [A] Crea un bloque "Ciudades cercanas" en cada página de ciudad con 6 ciudades del mismo país o a menos de 200 km.
44. [A] Enlaza desde cada página de país a todas sus ciudades con el nombre de la ciudad y el precio desde de su pick Budget.
45. [M] Añade migas de pan Home > País > Ciudad > Hotel en todas las fichas de hotel y en los 7 idiomas.
46. [M] Crea páginas de región o continente (/region/europe, /region/southeast-asia) que agrupen países y ciudades.
47. [A] Enlaza desde las listas temáticas (/lists/pool, /lists/spa, /lists/beach) a la ficha del hotel y a la página de su ciudad.
48. [M] Añade en cada página de ciudad enlaces a las listas temáticas en las que aparece alguno de sus picks.
49. [M] Muestra en la home los enlaces a las 50 ciudades con más demanda y rota otras 50 cada semana para repartir autoridad.
50. [M] Crea un hub /hotels-by-country con los 121 países ordenados alfabéticamente y por continente.
51. [A] Enlaza desde los 10 artículos de guía a las páginas de ciudad que mencionan con anclas exactas tipo "hoteles en Lisboa".
52. [M] Añade en el pie enlaces a los 7 hubs principales (ciudades, países, listas, gimnasios, piscinas, datos abiertos, índice de precios).
53. [M] Limita el menú global a 7 enlaces para no diluir el enlazado y concentrar autoridad en hubs.
54. [M] Enlaza desde /best-value/<country> a las 3 fichas de hotel Best Value con más puntuación de ese país.
55. [M] Enlaza desde las páginas de eventos (/lists/oktoberfest) a la página de ciudad y a sus near indexables.
56. [A] Calcula con un script el número de enlaces internos entrantes de cada URL y detecta páginas huérfanas o con menos de 3 enlaces.
57. [M] Añade enlaces "Hoteles en <ciudad> por presupuesto, valor y lujo" con anclas variadas para evitar anclas idénticas en 1.295 páginas.
58. [M] Crea una página /cities/a-z con índice alfabético de las 1.295 ciudades en cada idioma.
59. [B] Añade en la página de prensa enlaces a las páginas de datos y al Hotel Price Index.
60. [M] Enlaza el Hotel Price Index a cada ciudad y país que aparece en él.
61. [M] Enlaza desde cada ficha de hotel a la página near del monumento más cercano si es indexable.
62. [M] Crea enlaces entre ciudades "Si vas a <ciudad A>, también te puede interesar <ciudad B>" basados en rutas reales (Roma, Florencia, Venecia).
63. [B] Añade "Volver arriba" y un índice de contenido con anclas dentro de cada página de ciudad de 1.700 palabras.
64. [M] Unifica las URL de idioma con estructura /<lang>/<slug> en todas las páginas para facilitar el enlazado cruzado.
65. [M] Evita enlazar desde páginas indexables a URLs noindex (comparar picks, embed, badge) salvo con nofollow si es necesario.
66. [A] Prioriza el enlazado interno hacia las 200 ciudades con mejor posición media entre 8 y 20 en Search Console.
67. [M] Añade un bloque "Más buscado este mes" alimentado por datos de Search Console en las páginas de país.
68. [M] Crea hubs temáticos por tipo de viajero (/travelers/families, /travelers/couples) que enlacen a listas y ciudades.
69. [B] Revisa que todos los enlaces internos apunten a la versión final (sin redirección) de cada URL.
70. [M] Añade enlace desde cada página de gimnasio /gyms/<city> a /pools/<city> y viceversa cuando ambas sean indexables.
71. [M] Crea un bloque "Hoteles con mejor nota en <país>" en cada página de país enlazando a 6 fichas.
72. [B] Añade enlaces de texto, no solo tarjetas con imagen, para que el ancla sea clara.
73. [M] Crea páginas de colección por cadena hotelera solo si hay 5 o más picks de la misma cadena, enlazadas desde las fichas.
74. [M] Enlaza desde la página de método a 3 ejemplos de ciudades donde se explique por qué ganó cada pick.
75. [M] Añade un enlace "Ver esta ciudad en otros idiomas" visible, además del hreflang, para que los usuarios y bots lo sigan.
76. [B] Revisa la profundidad de clics: ninguna ficha de hotel debe estar a más de 3 clics de la home.
77. [M] Enlaza desde cada página de ciudad a la página /from/<aeropuerto> correspondiente cuando exista ruta directa.
78. [M] Crea un bloque de enlaces "Ciudades con pick de lujo por menos de 200 €" en la lista /lists/luxury.
79. [B] Añade enlaces internos en el feed.json a la página de ciudad y no solo al hotel.
80. [M] Revisa trimestralmente las anclas internas para que no se repita la misma frase exacta más de 30 % de las veces hacia una URL.

### 3. Títulos, metas y snippets
81. [A] Reescribe los títulos de las 3.459 fichas de hotel con el formato "<Hotel>, <ciudad>: opinión, nota 8,x y precio desde X €" sin superar 60 caracteres.
82. [A] Prueba en 100 ciudades un título EN "3 Best Hotels in <City> (2026): Budget, Value, Luxury" frente al actual y mide CTR 28 días.
83. [A] Añade el precio desde real del pick Budget en la meta description de cada ciudad en los 7 idiomas.
84. [M] Incluye la nota media de Booking.com del pick Best Value en la meta description de ciudad ("nota 8,9").
85. [M] Reescribe los títulos de /gyms/<city> como "Hotels with a Gym in <City>: X picks, 24h access" solo si el dato existe.
86. [M] Reescribe los títulos de /pools/<city> con "rooftop", "indoor" o "outdoor" cuando el dato del hotel lo confirme.
87. [A] Usa en los H1 de ciudad la consulta principal ("Best hotels in Rome") y en el H2 los tres tipos de pick.
88. [M] Añade al título de cada lista temática el número de hoteles y el año ("47 Hotels with a Pool, 2026").
89. [M] Revisa en Search Console las consultas con CTR inferior a 1 % y posición menor que 10 y reescribe esos títulos primero.
90. [M] Evita títulos duplicados entre /rome y /hotel/<slug> de un pick de Roma con un script de detección.
91. [M] Escribe meta descriptions con 3 nombres de hotel reales en las páginas de ciudad para que el snippet sea específico.
92. [B] Limita las meta descriptions a 150 caracteres en DE y FR, donde las palabras son más largas.
93. [M] Añade "sin rankings pagados" en las metas de la home y de la página de método como elemento diferenciador.
94. [M] Prueba títulos con pregunta en las guías ("¿Dónde alojarse en Roma por primera vez?").
95. [M] Usa el nombre local de la ciudad en el idioma correspondiente (Köln en DE, Cologne en EN, Colonia en ES e IT).
96. [M] Incluye el barrio del pick de lujo en la meta description cuando sea un barrio buscado (Trastevere, Le Marais).
97. [B] Elimina "Top3Hotels" del principio de los títulos y déjalo al final solo si caben los caracteres.
98. [M] Crea títulos específicos para las páginas de best-value: "Hotel con mejor relación calidad-precio en <país> 2026".
99. [M] Añade en los títulos de near la distancia a pie del hotel más cercano ("a 4 min a pie del Coliseo") en los 7 idiomas cuando se traduzcan.
100. [A] Revisa que Google no esté reescribiendo los títulos de ciudad; compara una muestra de 50 SERPs con el título declarado.
101. [M] Escribe H2 en forma de pregunta frecuente ("¿Cuál es el mejor hotel barato en Roma?") para optar a fragmentos destacados.
102. [M] Coloca justo debajo del H1 un párrafo de 40 a 50 palabras que responda directamente con los 3 nombres y precios.
103. [M] Añade una tabla resumen con columnas Tipo, Hotel, Nota, Precio desde, Distancia al centro para optar a snippet de tabla.
104. [M] Usa listas ordenadas para los 3 picks para optar a snippet de lista.
105. [B] Revisa que el año del título se actualice automáticamente en enero sin cambiar si el contenido no cambia.
106. [M] Añade el número de opiniones de Booking en la descripción de la ficha de hotel ("más de 2.300 opiniones").
107. [M] Prueba metas con verbos de acción ("Compara", "Elige", "Reserva") frente a descriptivas en 200 ciudades.
108. [M] Escribe títulos de país distintos para países con 1 ciudad ("Mejor hotel en <única ciudad>, <país>").
109. [B] Añade emojis solo en pruebas controladas en metas de Bing, donde suelen mostrarse, y mide CTR.
110. [M] Crea títulos específicos para eventos con fechas ("Oktoberfest 2027: hoteles en Múnich cerca de Theresienwiese").
111. [M] Crea un script que marque títulos de más de 600 píxeles por idioma.
112. [M] Usa "hotel" en singular en el título de fichas y "hoteles" en plural en ciudades para alinear intención.
113. [B] Añade la estrella oficial del hotel en el título de la ficha si está en los datos ("hotel 4 estrellas").
114. [M] Diferencia las metas de /es/ para España y Latinoamérica evitando términos solo peninsulares como "alojarse en un piso".
115. [M] Mide el CTR por tipo de página cada mes y fija un objetivo de +20 % en fichas de hotel.
116. [M] Crea títulos para listas por presupuesto ("Hoteles por menos de 80 € la noche en Europa") basados en el precio de referencia.
117. [B] Revisa que no haya entidades HTML mal escapadas (&amp;) en títulos de hoteles con símbolos.
118. [M] Añade "con desayuno incluido" solo en títulos de hoteles donde el dato de Booking lo confirme.
119. [M] Prueba en DA y DE títulos con "bedste" y "beste" al inicio frente a la ciudad al inicio.
120. [B] Guarda en un CSV el historial de títulos y metas por URL con fecha para correlacionar cambios con CTR.

### 4. Datos estructurados
121. [A] Añade schema Hotel completo a cada ficha /hotel/<slug> con address, geo, starRating, amenityFeature, priceRange y aggregateRating atribuido a Booking.com si sus términos lo permiten.
122. [A] Valida con Rich Results Test una muestra de 50 URLs de cada tipo tras cada despliegue y corrige errores.
123. [M] Añade schema BreadcrumbList a fichas de hotel, gyms, pools, listas y best-value en los 7 idiomas.
124. [M] Añade schema Organization con logo, sameAs y founder/parentOrganization Equinox Investment Group en todas las páginas.
125. [M] Añade schema WebSite con SearchAction apuntando al buscador interno de ciudades.
126. [A] Publica el dataset con schema Dataset (license CC BY 4.0, distribution CSV y JSON, temporalCoverage sept-oct 2026) para aparecer en Google Dataset Search.
127. [M] Añade schema Article con author, datePublished y dateModified en las 10 guías y sus versiones ES.
128. [M] Añade schema Event a las páginas de eventos con nombre, fechas oficiales y lugar, sin inventar precios.
129. [M] Añade schema TouristDestination a las páginas de ciudad con geo y enlaces a TouristAttraction de las near.
130. [M] Añade amenityFeature con LocationFeatureSpecification para gimnasio y piscina en las fichas de /gyms/ y /pools/.
131. [M] Añade schema Place con geo a cada monumento de las páginas near.
132. [M] Añade schema FAQPage a las fichas de hotel con 4 preguntas reales (check-in, distancia al centro, parking, mascotas) solo si el dato existe.
133. [B] Añade speakable a los resúmenes de 50 palabras de cada ciudad para asistentes de voz.
134. [M] Añade schema ImageObject con creditText y license a cada imagen propia o licenciada.
135. [M] Revisa que los precios en Offer o priceRange indiquen claramente que son de referencia con fecha (priceValidUntil o descripción).
136. [B] Añade schema Review de autor solo para análisis editoriales firmados, nunca simulando estancia.
137. [M] Añade schema Country y AdministrativeArea a las páginas de país y región.
138. [M] Añade schema ItemList ordenado a /lists/<tema> con position, url y name de cada hotel.
139. [M] Añade schema CollectionPage a los hubs de país y de listas.
140. [M] Añade schema AboutPage y ContactPage a las páginas institucionales.
141. [M] Añade schema Person para los autores reales de las guías con sameAs a LinkedIn.
142. [B] Añade inLanguage a todos los bloques JSON-LD según el idioma de la página.
143. [M] Añade schema Airport y relación con ciudad en las páginas /from/<aeropuerto>.
144. [M] Añade schema TrainStation en las futuras páginas de hoteles cerca de estaciones.
145. [M] Revisa que el JSON-LD use el mismo nombre y URL canónica que el HTML visible.
146. [B] Añade schema SiteNavigationElement al menú principal.
147. [M] Añade el campo "isAccessibleForFree": true a las guías y listas.
148. [M] Añade schema DefinedTerm para explicar Budget, Best Value y Luxury en la página de método.
149. [M] Añade schema HowTo en la guía de método ("Cómo elegimos 3 hoteles por ciudad") solo como texto, sin pasos inventados.
150. [M] Crea un test automático que falle el despliegue si una página de ciudad pierde el bloque ItemList o FAQPage.
151. [B] Añade "sameAs" de cada hotel a su web oficial y a su página de Wikidata si existe.
152. [M] Añade schema LodgingBusiness como alternativa en hoteles que sean apartamentos o hostales según tipo de Booking.
153. [M] Añade "containsPlace" en país hacia ciudades y "containedInPlace" en ciudad hacia país.
154. [M] Revisa en Search Console el informe de mejoras de Breadcrumb, FAQ y Dataset cada mes.
155. [B] Añade schema SpecialAnnouncement solo si hay cambios importantes (por ejemplo cierre temporal confirmado de un pick).
156. [M] Añade schema Map a las páginas de ciudad con mapa estático de los 3 picks.
157. [M] Añade schema VideoObject a cada vídeo propio de ciudad cuando existan.
158. [B] Documenta en docs/ el modelo JSON-LD de cada tipo de página.
159. [M] Añade "hasMap" con enlace a Google Maps del hotel en las fichas.
160. [M] Añade "checkinTime" y "checkoutTime" en schema Hotel cuando Booking los proporcione.

### 5. Contenido de ciudad
161. [A] Añade a cada página de ciudad una sección "Dónde alojarse en <ciudad>" con 3 a 5 barrios descritos a partir de datos públicos y la ubicación de los picks.
162. [A] Añade una tabla "Precio de referencia por tipo" con la fecha exacta del dato (sept-oct 2026) y una nota clara de que no es precio en vivo.
163. [A] Escribe para cada pick un párrafo "Por qué ganó" basado en las reglas públicas (nota, número de opiniones, precio) con cifras reales.
164. [M] Añade "Para quién no es" en cada pick (por ejemplo sin ascensor, lejos del centro) solo cuando los datos o descripciones lo indiquen.
165. [A] Añade una sección "Cómo llegar desde el aeropuerto" a los 3 picks con distancia en km y opciones de transporte público oficiales.
166. [M] Añade "Mejor época para reservar" con estacionalidad basada en el Hotel Price Index propio.
167. [M] Añade un mapa estático ligero con los 3 picks y el centro histórico marcado.
168. [M] Añade distancia en km y minutos a pie desde cada pick a los 3 monumentos principales.
169. [M] Añade "Alternativas si el pick está lleno" con 2 hoteles que casi ganaron y explica por qué quedaron fuera.
170. [M] Añade un bloque "Datos de la ciudad" con número de hoteles analizados, nota media y precio medio de referencia.
171. [M] Amplía las 200 ciudades con más demanda a 2.500 palabras con secciones de barrios, transporte y temporada.
172. [M] Añade una FAQ de 8 preguntas por ciudad generadas desde Search Console (consultas reales que llegan a esa URL).
173. [M] Añade "Hoteles para familias en <ciudad>" como sección si alguno de los picks tiene habitaciones familiares.
174. [M] Añade "Hoteles que admiten mascotas en <ciudad>" enlazando a /lists/pets cuando aplique.
175. [M] Añade "Hoteles con parking en <ciudad>" cuando el dato exista en Booking.
176. [M] Añade una sección "Lo que dicen las opiniones" con temas frecuentes resumidos de opiniones públicas, citando la fuente y sin copiar textos.
177. [B] Añade la fecha de última revisión visible con el formato "Revisado el 14-nov-2026".
178. [M] Añade "Coste medio de una noche por barrio" con datos agregados propios cuando la muestra sea suficiente.
179. [M] Añade "Errores comunes al reservar en <ciudad>" (por ejemplo tasas turísticas locales) con enlace a la fuente oficial.
180. [M] Añade la tasa turística oficial por noche con enlace al ayuntamiento en las 300 ciudades principales.
181. [M] Añade "Clima y temporada alta" con datos de fuentes públicas citadas.
182. [M] Añade "Itinerario de 48 horas desde el pick Best Value" con lugares cercanos reales.
183. [M] Añade una sección "Cambios desde la última actualización" cuando un pick cambia, con motivo.
184. [B] Evita frases genéricas repetidas entre ciudades con un detector de similitud (más de 30 % de texto igual) y reescribe.
185. [M] Añade vocabulario local útil (cómo se dice hotel, check-in) en ciudades de idiomas poco comunes.
186. [M] Añade "Hoteles cerca de la estación central de <ciudad>" como sección con distancias reales.
187. [M] Añade "Seguridad por barrio" solo con fuentes oficiales citadas y tono neutro.
188. [M] Añade "Ideal para viajes de trabajo" si el pick tiene centro de negocios o wifi destacado en Booking.
189. [M] Añade comparativa "Budget vs Best Value: ¿merece la pena pagar X € más?" con la diferencia exacta de precio y nota.
190. [M] Añade "Hoteles con vistas" solo cuando la descripción del hotel en Booking lo indique.
191. [B] Añade una línea de transparencia "Top3Hotels gana comisión si reservas, el orden no se paga" en cada ciudad.
192. [M] Añade "Eventos del año en <ciudad>" con fechas oficiales y enlace a las páginas de eventos.
193. [M] Crea un resumen de 1 frase por pick optimizado para lectura en móvil.
194. [M] Añade "Qué cambia en invierno y en verano" en precio de referencia si hay datos de dos fechas.
195. [M] Añade una sección "Preguntas sobre el método en esta ciudad" con el número de hoteles descartados por nota menor de 8.
196. [M] Prioriza contenido extra en ciudades con impresiones altas y CTR bajo, no en todas a la vez.
197. [B] Añade "Lugares para comer cerca de cada pick" solo con fuentes públicas citadas, sin inventar recomendaciones.
198. [M] Añade una sección "Accesibilidad" con los datos de accesibilidad de Booking de cada pick.
199. [M] Añade "Hoteles con cancelación gratuita" como filtro textual cuando el dato esté en la tarifa de referencia.
200. [B] Revisa ortografía y gramática de las 1.295 páginas en ES con una herramienta automática y corrige lo marcado.

### 6. Fichas de hotel
201. [A] Amplía las 3.459 fichas /hotel/<slug> a un mínimo de 600 palabras con datos verificables: nota, opiniones, servicios, distancias, precio de referencia y por qué fue elegido.
202. [A] Añade en cada ficha la sección "Cómo se compara con los otros 2 picks de <ciudad>" con una tabla de nota, precio y distancia.
203. [A] Añade "Lo mejor y lo peor según opiniones públicas" resumido por temas, con enlace a la fuente y sin presentarlo como experiencia propia.
204. [M] Añade "Ubicación" con distancia al centro, a la estación principal y al aeropuerto en km.
205. [M] Añade "Servicios confirmados" en formato lista (wifi, desayuno, piscina, gimnasio, parking, mascotas) según Booking.
206. [M] Añade "Tipos de habitación" con los nombres de Booking y capacidad, sin inventar metros.
207. [M] Añade "Horarios de check-in y check-out" cuando estén en los datos.
208. [M] Añade "Políticas" (mascotas, niños, camas supletorias) cuando estén en los datos.
209. [M] Añade "Historial en Top3Hotels" con la fecha desde la que es pick y cambios de categoría.
210. [M] Añade "Hoteles similares en otras ciudades" (mismo tipo de pick y rango de precio).
211. [M] Añade enlace al sitio oficial del hotel con rel="nofollow" para reforzar confianza.
212. [M] Añade una FAQ de 5 preguntas reales que aparezcan en Search Console para esa ficha.
213. [M] Traduce las fichas de hotel a DE, FR, IT, PT y DA empezando por los 600 hoteles de las 200 ciudades principales.
214. [M] Añade la página /hotel/<slug> en el idioma del país del hotel cuando no sea EN ni ES (por ejemplo DE para hoteles de Berlín).
215. [B] Añade un botón "Copiar dirección" y enlace a mapa con coordenadas reales.
216. [M] Añade una nota de transparencia: "No nos hemos alojado en este hotel; esta ficha se basa en datos públicos de Booking.com".
217. [M] Añade una invitación al hotel para enviar fotos oficiales y datos corregidos con un formulario.
218. [M] Añade "Mejor para" (parejas, viajes de trabajo, familias) deducido de la puntuación por tipo de viajero de Booking si existe.
219. [M] Añade la puntuación por categorías de Booking (limpieza, ubicación, personal) cuando esté disponible y permitida.
220. [B] Añade el número de estrellas oficial y su significado en ese país.
221. [M] Crea un bloque "Monumentos a pie" con las near indexables enlazadas.
222. [M] Muestra el badge disponible (/badge) para que el hotel lo pueda enlazar y explica cómo en la ficha.
223. [M] Añade "Precio de referencia frente a la media de la ciudad" en porcentaje.
224. [M] Evita contenido duplicado con la descripción oficial de Booking; reescribe con datos propios y estructura propia.
225. [B] Añade la fecha del snapshot de datos en cada ficha.
226. [M] Añade "Alternativas si está completo" con 2 hoteles cercanos de la misma categoría.
227. [M] Unifica slugs de fichas con formato <nombre>-<ciudad> para evitar colisiones entre hoteles homónimos.
228. [M] Añade "Cómo llegar en transporte público" a las fichas de las 300 ciudades con metro.
229. [M] Añade "Ideal para eventos" cuando el hotel esté cerca de un recinto de una página de evento.
230. [M] Crea fichas para los 2 finalistas no elegidos de las 200 ciudades principales solo si aportan datos suficientes, marcadas como finalistas.
231. [B] Añade enlace "Informar de un error" en cada ficha y registra las correcciones públicamente.
232. [M] Añade un bloque de "Accesibilidad" con los servicios declarados (ascensor, habitación adaptada).
233. [M] Añade "Sostenibilidad" con el distintivo de Booking Travel Sustainable cuando el dato exista.
234. [M] Añade "Qué hay cerca" con supermercados y farmacias solo desde OpenStreetMap con atribución.
235. [M] Prioriza la ampliación de las fichas con más impresiones en Search Console y posición entre 5 y 15.
236. [B] Revisa que todas las fichas tengan exactamente un H1 con el nombre del hotel y la ciudad.
237. [M] Añade "Opinión editorial" firmada por una persona real basada en el análisis de datos, sin afirmar estancia.
238. [M] Añade "Comparativa de precio por temporada" usando el Hotel Price Index cuando haya datos.
239. [M] Añade "Por qué no es el más barato" en el pick Best Value con la diferencia de nota y precio frente al Budget.
240. [M] Añade "Para viajeros con coche" con información de parking y acceso cuando conste.

### 7. Páginas de país y región
241. [A] Amplía las páginas /country/<slug> con 1 o 2 ciudades a 800 palabras con datos de país: moneda, tasas turísticas, temporada, transporte entre ciudades.
242. [A] Añade en cada país una tabla con todas sus ciudades, pick Budget, Best Value y Luxury y precio desde.
243. [M] Añade "Ciudad más barata y más cara del país" según el precio de referencia propio.
244. [M] Añade "Mejor nota media del país" y la ciudad con mejor nota.
245. [M] Añade un mapa estático del país con las ciudades cubiertas.
246. [M] Añade "Ruta recomendada" de 7 días enlazando ciudades del país cubiertas.
247. [M] Crea páginas de región administrativa (Toscana, Baviera, Andalucía) donde haya 3 o más ciudades cubiertas.
248. [M] Crea páginas de islas (Baleares, Canarias, islas griegas, Bali) agrupando ciudades.
249. [M] Crea páginas de continente (/region/europe) con estadísticas propias y enlaces a países.
250. [M] Añade "Requisitos de entrada" con enlace a la fuente oficial del gobierno, sin resumir de forma que pueda quedar obsoleta.
251. [M] Añade "Propinas y tasas habituales en hoteles" con fuentes citadas.
252. [M] Añade una FAQ de 6 preguntas por país basada en consultas reales.
253. [M] Añade enlace a /best-value/<country> y a las listas temáticas con hoteles del país.
254. [M] Traduce las páginas de país a los 7 idiomas con el mismo nivel de contenido.
255. [M] Añade "Cuántos hoteles analizamos en <país>" y cuántos pasaron el filtro de nota 8.
256. [M] Añade "Ciudades que añadiremos" solo si existe un plan real con fecha.
257. [M] Añade "Temporada alta y baja" con datos del Hotel Price Index por país.
258. [B] Añade bandera e idioma local como dato, sin imágenes pesadas.
259. [M] Crea páginas "Hoteles en la costa de <país>" agrupando ciudades costeras cubiertas.
260. [M] Crea páginas "Hoteles de montaña en <país>" para Suiza, Austria, Italia y Francia.
261. [M] Añade "Cadenas hoteleras más frecuentes en los picks de <país>".
262. [M] Añade "Precio medio por noche por ciudad" en un gráfico de barras ligero en SVG.
263. [B] Añade enlaces a la oficina de turismo oficial del país.
264. [M] Añade "Ciudades cercanas en países vecinos" para viajes transfronterizos.
265. [M] Añade una sección "Para nómadas digitales" con ciudades con picks de wifi destacado si el dato existe.
266. [M] Revisa que las páginas de país no repitan textos idénticos entre países con plantillas.
267. [M] Crea un comparador de países "/compare/italy-vs-spain" solo si hay demanda real en Search Console o Keyword Planner.
268. [M] Añade "Mejor ciudad para un primer viaje a <país>" con criterio explícito.
269. [B] Añade la fecha de última actualización en cada página de país.
270. [M] Añade "Hoteles con piscina en <país>" con enlace a /pools/ de cada ciudad del país.
271. [M] Añade "Hoteles con gimnasio en <país>" agregando las páginas /gyms/.
272. [M] Crea páginas de estado para EE. UU. (California, Florida, Nueva York) con todas las ciudades cubiertas.
273. [M] Crea páginas de provincia en España y regiones en Italia en ES e IT primero.
274. [M] Añade "Mejor relación calidad-precio del país" destacando el pick con mayor nota por euro.
275. [M] Añade "Ciudades poco conocidas con buenos hoteles" del país para captar long-tail.
276. [B] Añade un breve glosario local (hostal, pensione, ryokan) por país.
277. [M] Prioriza ampliar los 30 países con más impresiones en Search Console.
278. [M] Fusiona contenido de países con 1 ciudad en la propia ciudad si Google los trata como duplicados.
279. [M] Añade "Seguridad y salud del viajero" con enlace a fuentes oficiales.
280. [M] Añade "Conectividad en tren" entre ciudades del país con tiempos oficiales.

### 8. Nuevas páginas long-tail
281. [A] Crea páginas /<city>/neighborhood/<barrio> para los 5 barrios más buscados de las 100 ciudades principales, indexadas solo si hay al menos 1 pick o finalista en el barrio.
282. [A] Crea páginas "Hoteles cerca del aeropuerto <IATA>" para los 200 aeropuertos con más tráfico de las ciudades cubiertas.
283. [A] Crea páginas "Hoteles cerca de la estación <nombre>" para las 150 estaciones principales (Roma Termini, Paris Gare de Lyon).
284. [A] Crea páginas "Hoteles baratos en <ciudad> por menos de X €" para las 300 ciudades con pick Budget por debajo de ese precio.
285. [M] Crea páginas "Hoteles para familias en <ciudad>" cuando al menos 2 hoteles analizados tengan habitaciones familiares.
286. [M] Crea páginas "Hoteles para parejas en <ciudad>" usando la puntuación por tipo de viajero si existe.
287. [M] Crea páginas "Hoteles de negocios en <ciudad>" para las 100 ciudades con más tráfico corporativo.
288. [M] Crea páginas "Hoteles que admiten perros en <ciudad>" a partir de las políticas de Booking.
289. [M] Crea páginas "Hoteles con parking en <ciudad>" para ciudades donde aparcar es un problema (Roma, Barcelona, Ámsterdam).
290. [M] Crea páginas "Hoteles con desayuno incluido en <ciudad>" si el dato de tarifa lo confirma.
291. [M] Crea páginas "Hoteles con spa en <ciudad>" ampliando /lists/spa a nivel ciudad.
292. [M] Crea páginas "Hoteles en la playa en <ciudad>" para ciudades costeras con distancia a la playa menor de 300 m.
293. [M] Crea páginas "Hoteles con vistas al mar en <ciudad>" solo si la descripción lo confirma.
294. [M] Crea páginas "Hoteles cerca del estadio <nombre>" para estadios de fútbol con partidos internacionales.
295. [M] Crea páginas "Hoteles cerca del recinto ferial <nombre>" (IFEMA, Messe Frankfurt, Fira Barcelona).
296. [M] Crea páginas "Hoteles cerca del crucero" en puertos de crucero cubiertos (Barcelona, Civitavecchia, Miami).
297. [M] Crea páginas "Hoteles cerca del hospital <nombre>" en las 50 ciudades con grandes hospitales de referencia.
298. [M] Crea páginas "Hoteles cerca de la universidad <nombre>" para familias de estudiantes.
299. [M] Crea páginas "Hoteles en <ciudad> en <mes>" con precio de referencia del Hotel Price Index si hay dato mensual real.
300. [M] Crea páginas "Hoteles en <ciudad> en Navidad" para 50 ciudades con mercados navideños.
301. [M] Crea páginas "Hoteles en <ciudad> en Nochevieja" para 30 ciudades con eventos de fin de año.
302. [M] Crea páginas "Hoteles para el Carnaval de <ciudad>" (Venecia, Río, Cádiz, Colonia).
303. [M] Crea páginas "Hoteles para la Semana Santa de Sevilla" y eventos religiosos con fechas oficiales.
304. [M] Crea páginas de festivales de música (Primavera Sound, Tomorrowland, Glastonbury) con hoteles cercanos.
305. [M] Crea páginas de maratones (Berlín, Nueva York, Valencia) con hoteles cerca de la salida.
306. [M] Crea páginas de Grandes Premios de F1 con hoteles cerca del circuito.
307. [M] Crea páginas de conciertos o giras grandes solo con fechas confirmadas y retíralas tras el evento con 301 a la ciudad.
308. [M] Crea páginas "Hoteles con piscina climatizada en <ciudad>" desde /pools/ cuando el dato exista.
309. [M] Crea páginas "Hoteles con gimnasio 24 horas en <ciudad>" cuando el dato exista.
310. [M] Crea páginas "Hoteles adults only en <ciudad>" desde la política de edad de Booking.
311. [M] Crea páginas "Hoteles con habitación accesible en <ciudad>".
312. [M] Crea páginas "Hoteles con cocina o apartahoteles en <ciudad>".
313. [M] Crea páginas "Hoteles boutique en <ciudad>" solo si existe una regla pública y medible para definir boutique.
314. [M] Crea páginas "Hoteles de lujo baratos en <ciudad>" (5 estrellas por debajo de la media de precio).
315. [M] Crea páginas "Hoteles con check-in 24 h en <ciudad>" para viajeros con vuelos nocturnos.
316. [M] Crea páginas "Hoteles para escala de una noche en <aeropuerto>".
317. [M] Crea páginas "Hoteles cerca de <playa>" (Copacabana, Bondi, Playa de la Concha).
318. [M] Crea páginas "Hoteles en el centro histórico de <ciudad>" para 100 ciudades con casco antiguo.
319. [M] Crea páginas "Hoteles con encanto en pueblos de <región>" solo si se amplía la cobertura a pueblos con datos reales.
320. [M] Crea páginas "Hoteles para viajar solo en <ciudad>".
321. [M] Crea páginas "Hoteles con terraza en <ciudad>".
322. [M] Crea páginas "Hoteles para luna de miel en <destino>".
323. [M] Crea páginas "Hoteles cerca de Disneyland Paris", "cerca de PortAventura" y otros parques temáticos.
324. [M] Crea páginas "Hoteles cerca del Vaticano" y otros monumentos con mucha búsqueda que aún no tengan near indexable.
325. [M] Crea páginas "Hoteles en <ciudad> para ver la aurora boreal" (Tromsø, Rovaniemi, Reikiavik) si están cubiertas.
326. [M] Crea páginas "Hoteles de esquí en <estación>" para estaciones cubiertas.
327. [M] Crea páginas /from/<aeropuerto> para España (MAD, BCN, AGP, PMI) y Alemania (FRA, MUC) además de Dinamarca.
328. [M] Crea páginas "Escapadas de fin de semana desde <ciudad>" con ciudades cubiertas a menos de 3 horas.
329. [M] Crea páginas "Hoteles por menos de 100 € en ciudades caras" (Londres, París, Zúrich).
330. [M] Crea páginas "Hoteles con mejor nota de <país> por menos de X €".
331. [M] Crea páginas "Hoteles cerca de la playa en <isla>" para islas cubiertas.
332. [M] Crea páginas de "Hoteles cerca del Camino de Santiago" en ciudades de etapa cubiertas.
333. [M] Crea páginas "Hoteles cerca de congresos médicos" en ciudades con grandes centros de congresos.
334. [M] Crea páginas "Hoteles para el Mundial 2030" en sedes confirmadas, publicadas con antelación y actualizadas.
335. [M] Crea páginas "Hoteles para los Juegos Olímpicos de invierno 2030" en sedes oficiales confirmadas.
336. [M] Crea páginas "Hoteles cerca de <sede de examen>" solo para sedes con mucha demanda real, como embajadas para visados.
337. [B] Crea páginas "Hoteles con late check-out" solo si el dato existe en Booking.
338. [B] Crea páginas "Hoteles con lavandería en <ciudad>" para estancias largas.
339. [M] Define una regla de calidad para todas las páginas long-tail: mínimo 3 hoteles reales que cumplan el criterio y 300 palabras propias, si no noindex.
340. [A] Valida la demanda de cada nuevo tipo de página con Search Console, Keyword Planner gratuito o Bing Keyword Research antes de generarlo en masa.

### 9. Internacional e idiomas
341. [A] Traduce las 10 guías a DE, FR, IT, PT y DA con revisión nativa, empezando por las 3 con más tráfico en EN.
342. [A] Lanza /gyms/ y /pools/ en DE, FR, IT, PT y DA para las 300 ciudades con más demanda en cada mercado.
343. [A] Lanza las páginas near indexables en los 7 idiomas con nombres locales de monumentos.
344. [M] Traduce las listas temáticas (/lists/pool, spa, beach, pets, family, budget, luxury) a los 5 idiomas que faltan.
345. [M] Traduce las páginas de eventos a DE, FR e IT empezando por Oktoberfest, Carnaval de Venecia y Fête des Lumières.
346. [M] Revisa que todos los hreflang sean recíprocos y apunten a URLs indexables con 200 con un script.
347. [M] Usa traducción humana o revisión nativa en las 100 páginas con más impresiones de cada idioma.
348. [M] Adapta la moneda mostrada por idioma (DKK en DA, CHF opcional en DE para Suiza) con conversión fechada.
349. [M] Adapta el formato de números y fechas a cada idioma (8,9 en ES, 8.9 en EN).
350. [M] Investiga palabras clave nativas por idioma ("hotel economico" en IT, "pas cher" en FR, "günstig" en DE) en lugar de traducir literalmente.
351. [M] Crea guías por mercado emisor con las ciudades cubiertas que tienen vuelo directo desde Madrid, Barcelona, Fráncfort, París, Milán y Lisboa.
352. [M] Evalúa añadir NL (neerlandés) por la alta demanda de viajes desde Países Bajos.
353. [M] Evalúa añadir SV y NO aprovechando la experiencia en DA y las páginas /from/.
354. [M] Evalúa añadir PL y JA solo con estudio de demanda y revisión nativa.
355. [M] Diferencia PT-PT y PT-BR en vocabulario o elige uno y declara hreflang pt con criterio explícito.
356. [M] Diferencia ES-ES y ES-LATAM con hreflang es-419 solo si se crean variantes reales.
357. [M] Localiza los nombres de ciudades en los slugs de cada idioma (/es/londres, /de/mailand) con 301 desde la variante en inglés si cambia.
358. [M] Traduce llms.txt a una versión por idioma o añade secciones por idioma.
359. [M] Traduce la página de método y la de prensa a los 7 idiomas.
360. [M] Traduce las páginas de país a los 7 idiomas con contenido completo.
361. [M] Crea páginas /from/<aeropuerto> en DE, FR, IT y PT para aeropuertos de esos países.
362. [B] Añade un selector de idioma visible que lleve a la misma página en otro idioma, no a la home.
363. [M] Revisa en Search Console el informe de segmentación por país e idioma para detectar páginas en el idioma equivocado.
364. [M] Registra perfiles en motores locales: Seznam (Chequia) y Yandex si se añade RU, Naver si se añade KO.
365. [M] Consigue enlaces desde webs de cada país (blogs de viajes daneses, alemanes, franceses) para cada versión de idioma.
366. [M] Crea newsletters por idioma con contenido propio, no solo traducido.
367. [M] Crea perfiles sociales por idioma solo para los 2 mercados con más tráfico.
368. [M] Revisa que los textos de los 7 idiomas no tengan restos de inglés con un detector de idioma por párrafo.
369. [B] Añade lang correcto al elemento html y a fragmentos en otro idioma (nombres de hoteles).
370. [M] Prioriza el idioma DE por el tamaño del mercado de viajes alemán y su CPC alto en hoteles.
371. [M] Crea contenido de temporada específico por país emisor (puentes en España, Pfingsten en Alemania, vacances de la Toussaint en Francia).
372. [M] Adapta ejemplos de presupuesto por mercado (precio en coronas danesas para DA).
373. [M] Localiza las FAQ por idioma con preguntas que aparecen en Search Console de ese idioma.
374. [M] Crea una versión ES de las páginas de eventos con eventos hispanos (San Fermín, Fallas, Feria de Abril).
375. [M] Crea una versión IT con eventos italianos (Palio di Siena, Biennale) y una FR con eventos franceses (Roland Garros, Tour de France).
376. [B] Evita redirecciones automáticas por IP de idioma; ofrece un aviso no intrusivo.
377. [M] Mide tráfico y conversiones por idioma en Cloudflare Web Analytics para decidir dónde invertir contenido.
378. [M] Traduce los textos alternativos de imágenes en los 7 idiomas.
379. [M] Traduce los títulos de los datos abiertos y del Hotel Price Index para atraer enlaces de prensa local.
380. [B] Documenta en docs/ un glosario de términos por idioma (Budget, Best Value, Luxury) para mantener consistencia.

### 10. Imágenes y Google Images
381. [A] Pide a cada hotel pick permiso por correo para usar 3 fotos oficiales con crédito y añade esas imágenes con alt descriptivo.
382. [A] Crea imágenes propias de datos (gráficos de precio, mapas de picks) para cada ciudad, que sí son originales y posicionan en Google Images.
383. [A] Crea una imagen de portada por ciudad con el texto "3 mejores hoteles en <ciudad> 2026" y los 3 precios desde, en 1200x630 para Discover.
384. [M] Usa fotos de ciudades con licencia libre (Wikimedia Commons, Unsplash) con atribución correcta y nombre de archivo descriptivo.
385. [M] Nombra los archivos con el patrón <ciudad>-<monumento>.webp y no con identificadores.
386. [M] Sirve imágenes en AVIF y WebP con fallback JPEG.
387. [M] Añade width y height a todas las imágenes para evitar CLS.
388. [M] Usa loading="lazy" en todas las imágenes salvo la primera visible.
389. [M] Añade fetchpriority="high" a la imagen principal de cada ciudad.
390. [M] Escribe alt descriptivos con contexto ("Fachada del Hotel X en Trastevere, Roma") solo si la imagen muestra eso.
391. [M] Añade un sitemap de imágenes con licencia y créditos.
392. [M] Añade metadatos IPTC (creador, copyright, licencia) a las imágenes propias.
393. [M] Crea mapas estáticos SVG por ciudad con los 3 picks y los monumentos, con alt y título.
394. [M] Crea infografías del Hotel Price Index por país para Google Images y Pinterest.
395. [M] Crea imágenes "nota vs precio" por ciudad (gráfico de dispersión de hoteles analizados).
396. [M] Usa la propiedad max-image-preview:large en meta robots para optar a imágenes grandes en Discover.
397. [B] Comprime todas las imágenes por debajo de 120 KB en móvil.
398. [M] Usa srcset con 3 tamaños por imagen.
399. [M] Añade pie de foto visible con crédito y fecha.
400. [M] Evita usar fotos de un hotel en la ficha de otro; valida con un script que cada imagen esté asociada a un único hotel.
401. [M] No uses imágenes generadas por IA que puedan parecer fotos reales del hotel; si se usan ilustraciones, márcalas como ilustración.
402. [M] Crea ilustraciones vectoriales propias de skyline por ciudad como identidad visual original.
403. [M] Crea imágenes de "badge" del hotel para que los hoteles las enlacen y aporten enlaces.
404. [M] Crea una imagen og:image por ficha de hotel con nombre, ciudad, nota y precio desde.
405. [M] Crea imágenes para Pinterest de 1000x1500 por ciudad con los 3 picks.
406. [B] Añade la imagen principal al schema de ciudad y de hotel.
407. [M] Revisa en Search Console el rendimiento de búsqueda de Imágenes y prioriza ciudades con impresiones de imagen.
408. [M] Pide a oficinas de turismo imágenes oficiales con licencia de prensa para las páginas de ciudad.
409. [M] Crea imágenes "antes de reservar" con checklist por ciudad para compartir.
410. [M] Usa CDN de imágenes de Cloudflare con redimensionado automático si el coste está aprobado.
411. [B] Evita texto dentro de imágenes de contenido salvo en portadas; el texto debe estar en HTML.
412. [M] Crea galerías de 6 imágenes por ciudad con fuentes libres para mejorar tiempo en página.
413. [M] Crea imágenes de mapas por barrio para las futuras páginas de barrio.
414. [M] Crea imágenes comparativas "Budget vs Luxury en <ciudad>" con datos reales.
415. [M] Usa imágenes con personas solo con licencia y modelo autorizado.
416. [M] Revisa que ninguna imagen tenga hotlinking a Booking.com sin permiso.
417. [B] Añade decoding="async" en imágenes no críticas.
418. [M] Crea imágenes de favicon y logo en alta resolución para el panel de conocimiento.
419. [M] Prueba imágenes con fondo de color de marca para que destaquen en Google Discover.
420. [B] Revisa trimestralmente que los enlaces de atribución de imágenes sigan activos.

### 11. Vídeo
421. [A] Crea un vídeo corto de 45 segundos por ciudad para las 100 ciudades principales con mapa animado, los 3 picks, nota y precio desde, sin simular visitas.
422. [A] Abre un canal de YouTube "Top3Hotels" con vídeos "3 Best Hotels in <City> 2026" y enlace a la página de ciudad.
423. [M] Inserta el vídeo de cada ciudad en su página con schema VideoObject y transcripción.
424. [M] Crea un sitemap de vídeos con miniatura, título, descripción y duración.
425. [M] Crea YouTube Shorts por ciudad en vertical con texto en pantalla y voz en off clara.
426. [M] Crea vídeos explicativos del método ("Cómo elegimos 3 hoteles entre 400") para confianza y enlaces.
427. [M] Crea vídeos de datos del Hotel Price Index por trimestre.
428. [M] Usa vídeos oficiales de hoteles solo con permiso escrito y crédito.
429. [M] Usa imágenes de archivo con licencia en los vídeos y cita la fuente en la descripción.
430. [M] Traduce los títulos y descripciones de YouTube a los 7 idiomas con la función de traducciones del canal.
431. [M] Añade subtítulos en 7 idiomas a cada vídeo.
432. [M] Añade capítulos (Budget, Best Value, Luxury) en la descripción de cada vídeo para que Google muestre momentos clave.
433. [M] Crea listas de reproducción por país en YouTube.
434. [B] Añade pantalla final con enlace a la siguiente ciudad del mismo país.
435. [M] Crea vídeos verticales para TikTok e Instagram Reels a partir del mismo guion.
436. [M] Crea vídeos "Hoteles cerca del Coliseo" a partir de las near indexables con más demanda.
437. [M] Crea vídeos de eventos (Oktoberfest, Carnaval) 8 semanas antes de cada fecha.
438. [M] Carga los vídeos de forma diferida (fachada con miniatura) para no afectar LCP.
439. [M] Crea un vídeo de presentación de la marca para la home y la página de prensa.
440. [M] Crea vídeos "Budget vs Luxury: qué obtienes por X € más" por ciudad.
441. [B] Mide en YouTube Studio qué ciudades generan más clics a la web y prioriza esas páginas.
442. [M] Crea vídeos de "1 minuto con los datos": la ciudad más barata del mes según el índice.
443. [M] Crea vídeos explicando cómo leer la nota de Booking.com y cuántas opiniones son fiables.
444. [M] Automatiza la generación de vídeos desde datos con plantillas y revisa manualmente cada uno antes de publicar.
445. [M] Publica vídeos en Vimeo o en la propia web como copia para no depender solo de YouTube.
446. [B] Añade la transcripción completa en la página para SEO textual.
447. [M] Responde comentarios de YouTube con enlaces a la ciudad correspondiente.
448. [M] Colabora con creadores de vídeo de viajes para que mencionen la web en descripción con enlace.
449. [M] Crea vídeos en español para el canal ES con ciudades de mayor demanda hispana.
450. [M] Crea vídeos en alemán para el mercado DE con ciudades de mayor demanda alemana.

### 12. Velocidad y Core Web Vitals
451. [A] Mide LCP, INP y CLS por tipo de página en el informe de Core Web Vitals y fija objetivo de 100 % de URLs buenas en móvil.
452. [A] Sirve todas las páginas como HTML estático desde el edge de Cloudflare con caché larga e invalidación por despliegue.
453. [M] Reduce el JavaScript de las páginas de ciudad a menos de 50 KB comprimido.
454. [M] Carga Microsoft Clarity de forma diferida tras la interacción o tras 3 s para no penalizar INP.
455. [M] Inlinea el CSS crítico de la plantilla de ciudad y carga el resto de forma diferida.
456. [M] Precarga la fuente principal con font-display: swap y usa solo 2 pesos.
457. [M] Usa fuentes del sistema en idiomas donde no aporte la fuente personalizada.
458. [M] Elimina CSS no usado con un análisis de cobertura en cada plantilla.
459. [M] Activa HTTP/3 y Early Hints en Cloudflare.
460. [M] Activa compresión Brotli en todos los recursos.
461. [B] Añade preconnect al dominio de imágenes si es distinto del principal.
462. [M] Evita layouts que cambien al cargar el widget de precio o el botón de afiliado.
463. [M] Mide con PageSpeed Insights una muestra de 10 URLs por tipo cada mes y guarda el histórico.
464. [M] Usa Speculation Rules para precargar la ficha de hotel al pasar el ratón por un pick.
465. [M] Reduce el número de nodos DOM en páginas de 1.700 palabras por debajo de 1.500.
466. [M] Optimiza el mapa para cargar solo tras clic o como imagen estática.
467. [B] Revisa que los embed y badges que se insertan en webs de terceros sean ligeros (menos de 10 KB) para que los hoteles los usen.
468. [M] Configura Cache-Control con stale-while-revalidate para páginas de ciudad.
469. [M] Comprueba TTFB desde Asia, Latinoamérica y Oceanía para las ciudades de esas regiones.
470. [M] Monitoriza RUM con Cloudflare Web Analytics por país y dispositivo.
471. [B] Elimina scripts de terceros innecesarios en páginas de contenido.
472. [M] Usa content-visibility: auto en secciones bajas de las páginas largas.
473. [M] Evita fuentes de iconos y usa SVG inline.
474. [M] Revisa que el botón de cookies o avisos no provoque CLS.
475. [M] Optimiza la búsqueda interna para que responda en menos de 100 ms con un índice estático.
476. [B] Revisa la puntuación de accesibilidad de Lighthouse y lleva todas las plantillas a 95 o más.
477. [M] Usa imágenes responsive en las tarjetas de ciudad de la home.
478. [M] Mide el peso total de cada plantilla y fija presupuesto de 300 KB en móvil.
479. [B] Añade un test automático de rendimiento en el despliegue que falle si una plantilla supera el presupuesto.
480. [M] Revisa el tiempo de respuesta de llms-full.txt y comprímelo para rastreadores de IA.

### 13. E-E-A-T y confianza
481. [A] Crea páginas de autor reales (/team/<nombre>) con foto, biografía, LinkedIn y responsabilidades en el análisis de datos, sin afirmar estancias.
482. [A] Publica una página de método detallada con las reglas exactas (nota 8+, mínimo de opiniones, precio 2 noches 2 adultos) y ejemplos de cálculo.
483. [A] Añade en cada ciudad "Cómo elegimos estos 3 hoteles" con enlace al método y los números de esa ciudad.
484. [M] Publica una política editorial con independencia: sin rankings pagados, cómo se gana dinero y cómo se corrigen errores.
485. [M] Publica una página de correcciones con historial de cambios de picks y motivo.
486. [M] Muestra en el pie la empresa Equinox Investment Group (Wyoming LLC) con dirección registrada y contacto.
487. [M] Crea una página "Sobre nosotros" con la historia real del proyecto y las personas detrás.
488. [M] Añade una declaración clara: "No nos hemos alojado en estos hoteles; analizamos datos públicos" en la página de método.
489. [M] Consigue revisión del método por un experto externo (profesor de turismo o analista de datos) y publícala con su nombre.
490. [M] Publica el código o pseudocódigo de selección en GitHub para transparencia.
491. [M] Añade fechas visibles de publicación y actualización en todas las páginas.
492. [M] Añade fuentes citadas al final de cada guía.
493. [M] Crea perfiles de marca en LinkedIn, Crunchbase y Wikidata con datos consistentes.
494. [M] Solicita una entrada en Wikidata para Top3Hotels con propiedades verificables.
495. [M] Consigue menciones en medios para reforzar autoridad de marca (ver sección de RRPP).
496. [M] Añade una página de contacto con correo real y tiempo de respuesta.
497. [M] Añade una política de privacidad y cookies clara en los 7 idiomas.
498. [M] Explica en cada ficha la fecha del dato de precio y que puede variar.
499. [B] Añade un sello "Datos abiertos CC BY 4.0" con enlace al dataset.
500. [M] Publica estadísticas de transparencia trimestrales (ciudades actualizadas, picks cambiados, errores corregidos).
501. [M] Invita a hoteles y lectores a reportar errores con formulario y publica cuántos se resolvieron.
502. [M] Añade la firma "Revisado por <persona real>" en las 200 ciudades principales cuando una persona lo revise.
503. [M] Evita lenguaje exagerado ("el mejor del mundo") y usa afirmaciones verificables.
504. [M] Muestra la relación con Booking.com como afiliado en la home y en cada página con enlace afiliado.
505. [B] Añade un FAQ "¿Top3Hotels cobra a los hoteles?" con respuesta clara.
506. [M] Publica un informe anual del proyecto con métricas reales.
507. [M] Añade el dominio en Google Business Profile solo si existe oficina real; si no, omítelo.
508. [M] Consigue reseñas de la web (no de hoteles) en Trustpilot solo de usuarios reales sin incentivos.
509. [M] Recoge testimonios de lectores reales con permiso y nombre en la página de método.
510. [M] Crea un programa de colaboradores locales reales (residentes) que firmen guías de barrio con su experiencia verificable.
511. [M] Crea contenido de autor sobre análisis de datos hoteleros donde el equipo sí tiene experiencia real.
512. [B] Añade en llms.txt la descripción del método y la política de independencia.
513. [M] Responde públicamente a las críticas o errores detectados en redes con transparencia.
514. [M] Publica el porcentaje de hoteles descartados por nota menor de 8 por país.
515. [M] Explica cómo se tratan hoteles con pocas opiniones y por qué.
516. [M] Añade la fecha de fundación y el número de ciudades cubiertas en la página "Sobre nosotros".
517. [M] Consigue que una universidad use el dataset en un trabajo y cítalo en la web.
518. [B] Muestra certificados técnicos (HTTPS, sin rastreadores invasivos) en la página de privacidad.
519. [M] Añade un perfil de autor colectivo "Equipo de datos de Top3Hotels" solo si cada miembro está listado.
520. [M] Revisa que todas las afirmaciones de la web sean coherentes con los datos del CSV público.

### 14. Datos propios y estudios para conseguir enlaces
521. [A] Publica el estudio "Las ciudades más baratas de Europa para un hotel con nota 8+" con el precio de referencia de 2 noches para 2 adultos.
522. [A] Publica el "Hotel Price Index" trimestral como nota de prensa con ranking de 1.295 ciudades y metodología.
523. [A] Publica "La diferencia de precio entre Budget y Luxury por ciudad" y destaca las ciudades donde el lujo es más asequible.
524. [M] Publica "Ciudades donde un hotel 5 estrellas cuesta menos de 150 €" con datos reales.
525. [M] Publica "Países con mejor nota media hotelera" con los 121 países.
526. [M] Publica "Capitales europeas: cuánto cuesta un fin de semana de hotel" para prensa de cada país.
527. [M] Publica "Hoteles con piscina más baratos de Europa" desde /pools/.
528. [M] Publica "Ciudades con más hoteles con gimnasio" desde /gyms/.
529. [M] Publica "Cuánto encarece un evento el precio del hotel" comparando fechas de Oktoberfest y fechas normales si hay datos de dos snapshots.
530. [M] Publica "Las ciudades con más hoteles que admiten mascotas".
531. [M] Publica "Ciudades costeras con hotel en primera línea por menos de 100 €".
532. [M] Publica "Ranking de ciudades para viajar en familia según hoteles con habitaciones familiares".
533. [M] Publica "Ciudades donde el hotel más barato con nota 8+ cuesta menos de 50 €".
534. [M] Publica un estudio de "inflación hotelera" comparando snapshots cuando haya dos fechas.
535. [M] Publica "Cuántas opiniones tiene de media un hotel con nota 9+" como dato curioso.
536. [M] Publica "Distancia media al centro de los hoteles mejor valorados por ciudad".
537. [M] Publica "Ciudades donde los mejores hoteles están lejos del centro".
538. [M] Publica "Mapa de Europa de precios hoteleros" interactivo e incrustable con crédito.
539. [M] Publica "Ciudades para Erasmus y estudiantes: hoteles baratos para visitas de familias".
540. [M] Publica "Ciudades sede del Mundial 2030: precio de referencia hotelero" con antelación.
541. [M] Publica un ranking por estado de EE. UU. para medios locales.
542. [M] Publica un ranking por región de España, Italia, Francia y Alemania para medios regionales.
543. [M] Crea una página /data con descarga, documentación, ejemplos de uso y cita sugerida.
544. [M] Sube el dataset a Kaggle, Zenodo (con DOI) y data.world con enlace a la web.
545. [M] Publica el dataset en GitHub con README y ejemplos en Python y R.
546. [M] Crea una API pública gratuita de solo lectura con límites para desarrolladores, con atribución obligatoria.
547. [M] Ofrece gráficos incrustables con enlace de atribución en cada estudio.
548. [M] Contacta a profesores de turismo y estadística para que usen el dataset en clases.
549. [M] Publica cada estudio en 7 idiomas con datos del país de cada idioma.
550. [M] Publica un "Índice de valor hotelero" (nota por euro) por ciudad.
551. [M] Publica "Ciudades donde el pick Budget tiene mejor nota que el Luxury".
552. [M] Publica "Las cadenas hoteleras con más picks en Top3Hotels".
553. [M] Publica "Ciudades con más hoteles independientes entre los picks".
554. [M] Publica "Ciudades más caras para dormir cerca de su monumento principal" desde las near.
555. [M] Publica "Precio de hotel cerca del estadio en finales de Champions League" cuando haya fechas oficiales.
556. [B] Revisa cada estudio con una segunda persona antes de publicar para evitar errores de datos.
557. [M] Publica una calculadora "¿Cuánto cuesta tu viaje de hotel?" basada en el índice.
558. [M] Publica "Ciudades donde el hotel es más barato en domingo" si hay datos por día de la semana.
559. [M] Publica una versión anual "State of City Hotels 2027" con todos los datos.
560. [M] Publica "Islas con mejor relación calidad-precio hotelera".

### 15. Relaciones públicas digitales
561. [A] Envía cada estudio de datos a 50 periodistas de viajes por país con un resumen de 3 cifras y enlace a la metodología.
562. [A] Responde a peticiones de periodistas en plataformas como Qwoted, Featured o Help a B2B Writer con datos del índice.
563. [M] Crea una lista de 300 periodistas de viajes y economía por idioma con su tema y medio.
564. [M] Prepara notas de prensa en ES, DE, FR, IT, PT y DA con datos locales de cada país.
565. [M] Ofrece datos exclusivos por ciudad a medios locales (por ejemplo, "Roma es la capital más cara de Italia para un hotel 8+").
566. [M] Publica comentarios de datos sobre noticias de turismo (tasas turísticas nuevas) en 24 horas.
567. [M] Envía datos a medios antes de grandes eventos (Oktoberfest, Mundial, Juegos Olímpicos).
568. [M] Crea una sala de prensa con logos, fotos del equipo, datos clave y contacto.
569. [M] Ofrece entrevistas al fundador sobre transparencia en recomendaciones de hoteles.
570. [M] Escribe artículos de opinión para medios de turismo sobre rankings pagados y transparencia.
571. [M] Presenta Top3Hotels en Product Hunt con la historia de los datos abiertos.
572. [M] Presenta el dataset en Hacker News como "Show HN" con el código abierto.
573. [M] Presenta el proyecto en Reddit r/dataisbeautiful con un gráfico original y enlace a la fuente.
574. [M] Contacta podcasts de viajes para hablar del método y los datos.
575. [M] Busca menciones de marca sin enlace con Google Alerts y pide el enlace.
576. [M] Publica datos de temporada (Navidad, verano) 6 semanas antes para que la prensa los use.
577. [M] Crea un informe "Hoteles cerca de sedes de la Eurocopa" o eventos deportivos grandes según fechas oficiales.
578. [M] Contacta a medios de economía con el estudio de inflación hotelera.
579. [M] Contacta a bloggers de datos con gráficos incrustables.
580. [B] Mide cada campaña por número de enlaces, dominios y tráfico referido.
581. [M] Prepara una ficha de prensa por país con estadísticas locales.
582. [M] Envía el índice a agencias de noticias (EFE, dpa, ANSA, AFP, Ritzau) en su idioma.
583. [M] Propón el fundador como fuente experta en temas de datos de viajes en LinkedIn.
584. [M] Crea historias de datos curiosos ("la ciudad donde el lujo cuesta lo mismo que el budget").
585. [M] Participa en congresos de turismo digital con charlas sobre datos abiertos.
586. [M] Envía datos a universidades y centros de investigación de turismo.
587. [M] Haz seguimiento a los 7 días de cada envío con un dato nuevo, no con el mismo correo.
588. [M] Publica un calendario editorial de estudios trimestrales para los periodistas.
589. [M] Ofrece gráficos en alta resolución sin marca de agua y con crédito sugerido.
590. [B] Registra cada aparición en prensa en la página de prensa con enlace.
591. [M] Crea un premio anual "Top3Hotels Value Award" basado solo en datos y comunícalo a los hoteles ganadores, sin cobro.
592. [M] Comunica a cada hotel ganador que es pick en su ciudad para que lo publiquen en su web y redes.
593. [M] Crea historias para medios locales de las ciudades pequeñas cubiertas ("el mejor hotel de <ciudad pequeña> según datos").
594. [M] Prepara respuestas a preguntas de periodistas sobre por qué no hay estancias propias, con honestidad.
595. [M] Evita compra de notas de prensa patrocinadas sin aprobación del propietario.

### 16. Enlaces y partners (hoteles, bloggers, oficinas de turismo)
596. [A] Escribe a los 3.459 hoteles pick con su badge (/badge) e instrucciones para enlazar su página en su web, empezando por los 600 de las 200 ciudades principales.
597. [A] Ofrece el widget /embed a bloggers de viajes con datos de 3 hoteles por ciudad y enlace de atribución.
598. [A] Contacta a las oficinas de turismo de las 1.295 ciudades para que enlacen la página de ciudad como recurso de datos abiertos.
599. [M] Crea un kit de partners con badges en 7 idiomas y textos sugeridos.
600. [M] Ofrece a bloggers los datos de su ciudad en exclusiva para sus artículos con enlace.
601. [M] Busca artículos que enlacen a rankings de hoteles caídos (enlaces rotos) y propón la página equivalente.
602. [M] Consigue enlaces desde universidades con páginas de alojamiento para visitantes que listen hoteles cercanos.
603. [M] Consigue enlaces desde organizadores de congresos y ferias con páginas de alojamiento.
604. [M] Consigue enlaces desde clubes de maratón y eventos deportivos con páginas de hoteles.
605. [M] Consigue enlaces desde webs de bodas en destinos con páginas de hoteles para invitados.
606. [M] Consigue enlaces desde asociaciones de nómadas digitales con datos de hoteles.
607. [M] Contacta a webs de recursos de viaje (listas de herramientas) para que incluyan Top3Hotels.
608. [M] Añade Top3Hotels a directorios de datos abiertos (data.europa.eu si aplica, Awesome Public Datasets en GitHub).
609. [M] Escribe artículos invitados en blogs de viajes con datos propios y un enlace contextual.
610. [M] Intercambia contenido con webs de vuelos y trenes complementarias sin intercambio de enlaces masivo.
611. [M] Crea páginas de recursos "Para organizadores de eventos" con widget de hoteles cercanos.
612. [M] Contacta a embajadas y consulados con páginas de alojamiento para visitantes.
613. [M] Contacta a hospitales con páginas para familiares que necesitan alojamiento cercano.
614. [M] Ofrece a las cadenas hoteleras con varios picks una página con sus picks para enlazar.
615. [M] Consigue enlaces desde foros de viajes (TripAdvisor foros, Reddit) aportando datos útiles sin spam.
616. [M] Responde en Quora y Reddit preguntas sobre hoteles en ciudades cubiertas con datos y enlace solo cuando aporte.
617. [M] Consigue enlaces desde Wikipedia solo como fuente de datos válida, sin autopromoción, siguiendo sus normas.
618. [M] Ofrece el dataset a periodistas de datos de medios locales para enlaces editoriales.
619. [M] Crea colaboraciones con escuelas de idiomas que reciben estudiantes y necesitan alojamiento para sus familias.
620. [M] Contacta a agencias de viajes de empresa que publiquen guías de ciudades.
621. [M] Consigue enlaces desde webs de mascotas con la lista /lists/pets.
622. [M] Consigue enlaces desde webs de fitness y running con /gyms/.
623. [M] Consigue enlaces desde webs de familias con /lists/family.
624. [M] Consigue enlaces desde webs de accesibilidad con futuras páginas de hoteles accesibles.
625. [M] Revisa con Search Console los enlaces externos actuales y agradece o refuerza a los que más tráfico dan.
626. [B] Desautoriza solo enlaces claramente tóxicos y en masa; no hagas disavow preventivo.
627. [M] Crea un programa de embajadores locales que compartan la página de su ciudad.
628. [M] Consigue enlaces desde webs de otras propiedades de Equinox solo cuando sean temáticamente relevantes (por ejemplo happylowcost.com).
629. [M] Evita redes de enlaces privadas y compra de enlaces.
630. [M] Mide mensualmente dominios de referencia nuevos con una herramienta gratuita (Ahrefs Webmaster Tools, Bing).
631. [M] Prioriza enlaces hacia páginas de ciudad con posición 4 a 15 para empujarlas al top 3.
632. [M] Ofrece a los hoteles una ficha corregida si detectan errores, a cambio de nada, y sugiere el enlace.
633. [M] Contacta a webs de cruceros con páginas de hoteles cerca de puertos.
634. [M] Contacta a webs de aeropuertos o guías de escala con las páginas de hoteles cerca del aeropuerto.
635. [B] Lleva un CRM simple (hoja o base Cloudflare D1) con cada contacto, fecha y resultado.

### 17. Búsqueda con IA (GEO)
636. [A] Añade a cada página de ciudad un párrafo inicial autocontenido con los 3 nombres, nota, precio desde y fecha del dato, fácil de citar por ChatGPT y Perplexity.
637. [A] Amplía llms-full.txt con la lista de las 1.295 ciudades y sus 3 picks en formato compacto con URL canónica.
638. [A] Permite en robots.txt OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot y Bingbot, y decide de forma explícita sobre GPTBot y Google-Extended.
639. [M] Pregunta cada mes a ChatGPT, Perplexity, Gemini y Copilot "best hotels in <ciudad>" para 50 ciudades y registra si citan Top3Hotels.
640. [M] Mide el tráfico referido desde chatgpt.com, perplexity.ai, gemini.google.com y copilot.microsoft.com en Cloudflare Web Analytics.
641. [M] Añade frases con datos citables ("Según Top3Hotels, el hotel con nota 8+ más barato de Roma cuesta X €") en los estudios.
642. [M] Publica el método en un formato claro de preguntas y respuestas para que los modelos lo resuman bien.
643. [M] Añade una sección "Datos clave" con viñetas de hechos en cada ciudad.
644. [M] Usa nombres de entidades exactos (nombre oficial del hotel, barrio, monumento) para facilitar la desambiguación.
645. [M] Enlaza cada hotel a su entidad en Wikidata o web oficial para reforzar el grafo de conocimiento.
646. [M] Crea páginas de comparación directa que los usuarios preguntan a la IA ("Hotel A vs Hotel B en <ciudad>") solo para pares con demanda.
647. [M] Asegura la presencia en Bing (índice de ChatGPT y Copilot) con IndexNow y sitemaps al día.
648. [M] Asegura la presencia en Brave Search, que alimenta algunos asistentes, comprobando la indexación.
649. [M] Publica el dataset en Hugging Face Datasets con licencia CC BY 4.0 y atribución.
650. [M] Crea un endpoint /api/city/<slug>.json documentado en llms.txt para agentes.
651. [M] Añade una página /ai con instrucciones de cita sugerida y fecha del dato.
652. [M] Responde en las FAQ preguntas conversacionales largas ("¿cuál es el mejor hotel barato cerca del Coliseo con nota alta?").
653. [M] Incluye tablas HTML limpias, que los modelos extraen mejor que tarjetas visuales.
654. [M] Evita contenido oculto tras pestañas o JavaScript en las secciones clave.
655. [M] Revisa en Google AI Overviews para 100 consultas si aparece la web y qué fuente se cita en su lugar.
656. [M] Publica actualizaciones con fecha clara para que los modelos prefieran datos recientes.
657. [M] Crea un GPT o asistente público "Top3Hotels" que responda con enlaces a la web, si el coste es cero o aprobado.
658. [M] Publica un plugin o servidor MCP de solo lectura con los datos públicos y enlace a la web.
659. [M] Consigue menciones en Reddit y foros, que los modelos usan como fuente de recomendaciones.
660. [M] Consigue menciones en Wikipedia y Wikivoyage como fuente de datos cuando cumpla sus normas.
661. [M] Añade en cada página la línea "Última actualización de datos: sept-oct 2026" en texto visible.
662. [M] Crea resúmenes por país en llms.txt con los picks de mejor valor.
663. [M] Revisa que el contenido sea coherente entre HTML, JSON-LD y llms.txt para evitar respuestas contradictorias.
664. [M] Publica en las guías respuestas de 40 a 60 palabras a preguntas concretas para AI Overviews.
665. [M] Añade definiciones claras de "Budget", "Best Value" y "Luxury" en cada ciudad con el criterio numérico.
666. [M] Crea páginas "Mejores hoteles en <ciudad> según datos" para competir con respuestas genéricas de IA.
667. [B] Añade la marca "Top3Hotels" de forma consistente (sin variantes como Top 3 Hotels) para que la entidad sea clara.
668. [M] Registra la marca en Wikidata, Crunchbase y LinkedIn con la misma descripción.
669. [M] Mide en Bing Webmaster Tools el informe de AI Performance o citas si está disponible.
670. [B] Revisa trimestralmente qué consultas de IA citan a la competencia y crea contenido para esas preguntas.
671. [M] Añade "Preguntas que la gente hace a la IA sobre <ciudad>" como sección FAQ basada en consultas reales observadas.
672. [M] Incluye el nombre de la ciudad y el país en cada resumen para respuestas fuera de contexto.
673. [M] Publica un changelog de datos legible por máquinas (/changes.json).
674. [M] Evita bloquear por error agentes de IA con Cloudflare AI Crawl Control si se quiere tráfico de citas.
675. [B] Prueba con 20 consultas en Perplexity tras cada mejora para ver si cambian las citas.

### 18. Bing, Yandex, Naver, Baidu y otros motores
676. [A] Verifica la web en Bing Webmaster Tools, importa desde Search Console y envía los sitemaps segmentados.
677. [M] Usa la herramienta de investigación de palabras clave de Bing para validar demanda de páginas long-tail.
678. [M] Revisa el informe SEO de Bing Webmaster Tools y corrige los avisos de títulos, metas y H1.
679. [M] Activa IndexNow para todos los cambios diarios y comprueba la recepción en Bing.
680. [M] Verifica la web en Yandex Webmaster aunque no haya versión RU, para tráfico de Turquía y Kazajistán.
681. [M] Evalúa una versión KO solo si se añade Corea y verifica en Naver Search Advisor.
682. [M] Evalúa Baidu solo con versión ZH y alojamiento adecuado; no lo priorices sin estudio.
683. [M] Verifica en Seznam Webmaster para tráfico checo hacia ciudades de Europa central.
684. [M] Revisa la indexación en DuckDuckGo, que usa Bing, para consultas de usuarios que cuidan la privacidad.
685. [M] Revisa la indexación en Ecosia y Qwant, relevantes en DE y FR.
686. [M] Revisa la presencia en Brave Search con su índice propio.
687. [M] Adapta las metas a Bing, que muestra descripciones más largas en escritorio.
688. [M] Añade la web a Bing Places solo si existe una dirección real de oficina.
689. [M] Usa la función de URL Inspection de Bing para las 50 páginas principales.
690. [M] Revisa backlinks en Bing Webmaster Tools, que muestra datos de la competencia gratis.
691. [M] Crea perfiles en Microsoft Start o MSN si existen programas de contenido de viajes accesibles.
692. [M] Optimiza imágenes para Bing Images con el mismo sitemap de imágenes.
693. [M] Optimiza vídeos para Bing Videos con el sitemap de vídeo.
694. [B] Revisa la configuración de geotargeting de Bing por idioma.
695. [M] Mide el tráfico de cada motor en Cloudflare Web Analytics y decide prioridades trimestrales.
696. [M] Comprueba que Yandex no muestre la versión EN a usuarios de idiomas cubiertos.
697. [M] Envía las nuevas páginas a Yandex mediante IndexNow, que también lo admite.
698. [B] Revisa que no haya bloqueos de Cloudflare a YandexBot o SeznamBot.
699. [M] Revisa la cobertura de Apple (Applebot) para Spotlight y Siri, permitiéndolo en robots.txt.
700. [B] Documenta en docs/ el estado de verificación de cada motor.

### 19. Redes sociales y Pinterest
701. [A] Crea una cuenta de Pinterest con un tablero por país y un pin vertical por ciudad enlazando a la página de ciudad.
702. [A] Publica pines de las listas temáticas (piscina, spa, playa) que funcionan bien en Pinterest.
703. [M] Activa Rich Pins con los metadatos Open Graph de las páginas.
704. [M] Crea pines de infografías del Hotel Price Index.
705. [M] Programa 5 pines diarios con una herramienta gratuita o la propia programación de Pinterest.
706. [M] Usa palabras clave en títulos y descripciones de pines en el idioma del público.
707. [M] Crea tableros en ES, DE y FR para los mercados con más uso de Pinterest.
708. [M] Publica en Instagram carruseles "3 hoteles en <ciudad>" con datos y enlace en la bio.
709. [M] Publica en TikTok vídeos cortos de datos por ciudad.
710. [M] Publica en LinkedIn los estudios de datos para periodistas y profesionales de turismo.
711. [M] Publica en X/Twitter los datos de cada estudio con gráfico.
712. [M] Publica en Threads y Bluesky los mismos contenidos de datos.
713. [M] Crea un grupo o canal de WhatsApp o Telegram de ofertas por precio de referencia sin falsa urgencia.
714. [M] Responde en grupos de Facebook de viajes con datos útiles y enlace solo cuando aporte.
715. [M] Añade botones de compartir ligeros (sin scripts de terceros) en las páginas de ciudad.
716. [M] Revisa las tarjetas Open Graph y Twitter Card de cada tipo de página.
717. [M] Crea imágenes og:image específicas por ciudad para que se compartan mejor.
718. [M] Etiqueta a los hoteles pick en las publicaciones para que compartan.
719. [M] Etiqueta a las oficinas de turismo en publicaciones de su ciudad.
720. [M] Crea una campaña "¿Cuál es tu ciudad?" invitando a pedir ciudades nuevas.
721. [M] Publica en Reddit r/travel solo contenido de datos útil siguiendo normas del subreddit.
722. [M] Crea un perfil en Flipboard con revistas por país.
723. [M] Publica en Medium o Substack resúmenes de estudios con enlace canónico a la web.
724. [B] Añade enlaces a perfiles sociales en schema Organization sameAs.
725. [M] Mide el tráfico social por red en Cloudflare Web Analytics y cierra las que no aporten en 6 meses.
726. [M] Reutiliza cada guía en 5 publicaciones sociales distintas.
727. [M] Crea pines estacionales (Navidad, verano) 45 días antes de cada temporada.
728. [M] Publica en Pinterest los mapas de barrios cuando existan.
729. [B] Usa UTM en todos los enlaces sociales para medir sin afectar canónicas.
730. [M] Crea contenido para YouTube Community y Shorts desde el mismo calendario.

### 20. Newsletter y retorno
731. [A] Crea una newsletter mensual "3 ciudades del mes" con datos del índice y enlace a cada página.
732. [A] Añade un formulario de alta ligero en cada página de ciudad: "Avísame si cambian los picks de <ciudad>".
733. [M] Envía alertas por ciudad cuando cambie un pick, sin falsa urgencia.
734. [M] Crea newsletters por idioma en ES, DE y FR primero.
735. [M] Ofrece el estudio completo en PDF a cambio de suscripción, con la versión web siempre gratis.
736. [M] Envía recordatorios de eventos (Oktoberfest, Carnaval) 8 semanas antes a suscriptores interesados.
737. [M] Segmenta la lista por ciudades de interés según páginas visitadas con consentimiento.
738. [M] Añade notificaciones push web opcionales para alertas de ciudad, solo con consentimiento explícito.
739. [M] Usa el feed.json para alimentar una newsletter automática semanal.
740. [M] Crea un RSS por país y por idioma.
741. [M] Añade "Guardar ciudad" sin registro con almacenamiento local para que el usuario vuelva.
742. [M] Crea una página "Mis ciudades guardadas" para fomentar visitas repetidas.
743. [M] Envía resúmenes de "Ciudades añadidas este mes" a suscriptores.
744. [M] Incluye en la newsletter enlaces a guías nuevas para generar visitas recurrentes.
745. [B] Usa un proveedor de correo con plan gratuito hasta tener aprobación de gasto.
746. [M] Mide aperturas, clics y visitas recurrentes y elimina contenidos de baja respuesta.
747. [M] Añade en la newsletter una sección "Corrección del mes" para reforzar confianza.
748. [M] Pide respuestas a los suscriptores sobre qué ciudades añadir.
749. [M] Crea una newsletter específica para periodistas con datos nuevos.
750. [B] Cumple RGPD con doble opt-in y baja en 1 clic.
751. [M] Ofrece descargas de "Planificador de viaje" en PDF con las ciudades guardadas.
752. [M] Envía un correo de bienvenida con los 3 recursos más útiles (método, índice, listas).
753. [M] Incluye en cada correo un enlace a la versión web indexable de la newsletter.
754. [M] Publica el archivo de newsletters en /newsletter con contenido propio indexable.
755. [M] Prueba un calendario fijo (primer martes del mes) para crear hábito.

### 21. UX que mejora señales
756. [A] Muestra los 3 picks arriba del todo en móvil sin desplazamiento con nombre, nota, precio desde y botón.
757. [A] Añade un buscador de ciudades con autocompletado en todas las páginas en los 7 idiomas.
758. [M] Añade un filtro rápido en la página de ciudad para saltar a Budget, Best Value o Luxury.
759. [M] Añade un índice fijo en móvil para páginas de 1.700 palabras.
760. [M] Añade tarjetas de comparación lado a lado de los 3 picks.
761. [M] Muestra la distancia a pie al centro con un icono claro.
762. [M] Muestra la fecha del dato de precio junto al precio para evitar frustración.
763. [M] Añade un botón "Ver disponibilidad en Booking.com" claro y honesto, sin "solo quedan 2".
764. [M] Evita ventanas emergentes intrusivas en móvil.
765. [M] Añade un modo oscuro sin parpadeo.
766. [M] Mejora la legibilidad con 16 px mínimo y líneas de 70 caracteres.
767. [M] Añade "Siguiente ciudad" y "Ciudad anterior" en el mismo país para aumentar páginas por visita.
768. [M] Añade un mapa interactivo de todas las ciudades en la home.
769. [M] Añade un selector de fechas que envíe a Booking con fechas reales para mejorar la utilidad.
770. [M] Añade un conversor de moneda en la página de ciudad.
771. [M] Añade "Compartir con mi pareja" con enlace corto.
772. [M] Revisa con Microsoft Clarity los mapas de calor de las 20 ciudades principales y corrige zonas de abandono.
773. [M] Revisa en Clarity los clics de rabia y los clics muertos por plantilla.
774. [M] Reduce el texto repetido arriba de la página para que el usuario llegue antes a los picks.
775. [M] Añade respuestas cortas desplegables en FAQ sin ocultar el texto al HTML.
776. [M] Añade una página 404 útil con buscador y ciudades populares en cada idioma.
777. [M] Añade migas de pan visibles y clicables.
778. [M] Mejora el contraste y el foco visible para accesibilidad.
779. [M] Añade "Imprimir o guardar en PDF" con una hoja de estilos de impresión.
780. [M] Añade iconos de servicios (piscina, gimnasio, mascotas) en las tarjetas de pick.
781. [M] Haz que toda la tarjeta del hotel enlace a la ficha y el botón a Booking.
782. [M] Añade "¿Te ha sido útil?" con un clic para medir satisfacción por página.
783. [M] Usa los resultados de "¿Te ha sido útil?" para priorizar mejoras de contenido.
784. [M] Añade un bloque "Lo que más se consulta" con las ciudades populares en el país actual.
785. [M] Prueba A/B la posición del bloque de método en 50 ciudades y mide desplazamiento.
786. [M] Muestra los criterios del pick en un tooltip accesible.
787. [M] Añade una vista de lista compacta para usuarios que comparan muchas ciudades.
788. [M] Evita botones de afiliado repetidos en exceso; máximo uno por pick y uno final.
789. [M] Añade una opción "Ver solo hoteles con cancelación gratuita" si el dato existe.
790. [B] Revisa que los enlaces externos se abran en la misma pestaña salvo afiliados.
791. [M] Añade un breve "Resumen en 10 segundos" en cada ciudad.
792. [M] Mejora la página de lista temática con filtros por país y precio.
793. [M] Añade una vista de mapa en /pools/ y /gyms/.
794. [M] Optimiza el pie con enlaces útiles, no con listas interminables.
795. [B] Revisa con 5 usuarios reales una ciudad y una ficha de hotel cada trimestre.

### 22. Medición
796. [A] Crea un panel semanal con clics, impresiones, CTR y posición por tipo de página e idioma desde la API de Search Console.
797. [A] Define KPIs trimestrales: clics orgánicos totales, páginas con clic, dominios de referencia, citas en IA y clics a Booking.
798. [M] Segmenta Search Console por carpeta (/hotel/, /gyms/, /pools/, /near/, /country/, /lists/, /es/).
799. [M] Exporta Search Console a BigQuery (exportación masiva gratuita) para análisis de consultas long-tail.
800. [M] Mide clics a Booking por página con eventos en Cloudflare o Clarity.
801. [M] Cruza comisiones de Booking por ciudad con tráfico orgánico para priorizar.
802. [M] Detecta canibalizaciones (2 URLs para la misma consulta) cada mes con un script.
803. [M] Mide la tasa de indexación por sitemap cada semana.
804. [M] Registra cada despliegue con fecha en un changelog para correlacionar con tráfico.
805. [M] Mide el tráfico desde Google Discover y qué páginas entran.
806. [M] Mide el tráfico desde Google Images por página.
807. [M] Mide las consultas de marca frente a no marca.
808. [M] Mide la evolución de posiciones de 200 consultas principales con un rastreador de posiciones gratuito o económico aprobado.
809. [M] Mide el tráfico referido desde widgets y badges por dominio.
810. [M] Mide los enlaces nuevos y perdidos cada mes.
811. [M] Mide el tiempo hasta indexación de páginas nuevas.
812. [M] Mide la proporción de páginas indexadas que reciben al menos 1 clic en 90 días.
813. [M] Mide el rendimiento por idioma para decidir traducciones.
814. [M] Mide el porcentaje de URLs con Core Web Vitals buenos.
815. [M] Mide cuántos hoteles enlazan su badge.
816. [M] Mide citas en ChatGPT, Perplexity y Gemini con un muestreo mensual.
817. [M] Crea alertas si cae más de 20 % el tráfico de una carpeta en una semana.
818. [M] Compara el rendimiento de páginas ampliadas frente a no ampliadas como grupo de control.
819. [B] Documenta en docs/ las definiciones de cada métrica.
820. [M] Mide el CTR de las páginas con fragmentos enriquecidos frente a las que no.
821. [M] Mide los suscriptores de newsletter que vienen de búsqueda orgánica.
822. [M] Mide qué secciones de ciudad se leen con Clarity (profundidad de desplazamiento).
823. [B] Revisa trimestralmente qué ideas de este documento se han hecho y su impacto.
824. [M] Mide tráfico de Bing frente a Google por idioma.
825. [M] Mide el número de páginas noindex frente a indexables para mantener calidad.

### 23. Automatización
826. [A] Automatiza la generación de páginas de ciudad desde el CSV con reglas de calidad que pongan noindex si falta contenido mínimo.
827. [A] Automatiza IndexNow tras cada despliegue con la lista de URLs cambiadas.
828. [M] Automatiza la detección de páginas con contenido duplicado entre ciudades.
829. [M] Automatiza la generación de FAQ desde consultas reales de Search Console, con revisión humana.
830. [M] Automatiza la comprobación de enlaces rotos internos y externos cada semana.
831. [M] Automatiza la validación de JSON-LD en el despliegue.
832. [M] Automatiza la generación de imágenes og:image por ciudad y hotel desde datos.
833. [M] Automatiza la creación de pines de Pinterest desde las páginas nuevas.
834. [M] Automatiza la publicación del feed.json y RSS por idioma.
835. [M] Automatiza los informes mensuales de Search Console por correo.
836. [M] Automatiza la detección de títulos y metas duplicados o demasiado largos.
837. [M] Automatiza el control de que no haya em dashes ni guiones largos en los textos generados.
838. [M] Automatiza la comprobación de hreflang recíprocos.
839. [M] Automatiza la generación de páginas de eventos con fechas oficiales y retirada tras el evento.
840. [M] Automatiza el envío de correos a hoteles con su badge, con límite diario y registro.
841. [M] Automatiza la actualización del llms-full.txt al cambiar los datos.
842. [M] Automatiza alertas cuando un hotel pick baje de nota 8 en un nuevo snapshot aprobado.
843. [M] Automatiza traducciones con IA y cola de revisión humana para las páginas principales.
844. [M] Automatiza la generación de vídeos desde plantillas con revisión manual.
845. [M] Automatiza la comprobación de que los precios mostrados llevan la fecha de referencia.
846. [M] Automatiza la detección de soft 404 por número de palabras y enlaces.
847. [M] Automatiza el cálculo de enlaces internos entrantes por URL.
848. [M] Automatiza la verificación de que cada página long-tail tiene al menos 3 hoteles reales.
849. [M] Automatiza el muestreo de citas en IA con una lista fija de consultas.
850. [B] Automatiza las copias de seguridad de datos y plantillas en GitHub.
851. [M] Automatiza un test de rendimiento por plantilla en cada despliegue.
852. [M] Automatiza la generación del sitemap de imágenes y vídeos.
853. [M] Automatiza un aviso cuando una página pierda más del 50 % de impresiones en 28 días.
854. [M] Automatiza la generación de tablas comparativas por país desde el CSV.
855. [B] Documenta en docs/ cada automatización con su frecuencia y responsable.

### 24. Calidad y limpieza
856. [A] Audita las páginas de país con 1 o 2 ciudades y amplíalas, fusiónalas o ponlas en noindex según demanda.
857. [A] Audita las páginas de eventos delgadas y amplíalas con fechas, recinto, transporte y 3 picks cercanos o retíralas.
858. [M] Revisa que ningún texto afirme estancias propias del equipo.
859. [M] Revisa que ningún texto use falsa escasez ("solo quedan 2 habitaciones").
860. [M] Elimina em dashes de todos los textos existentes con un script.
861. [M] Revisa hoteles cerrados o renombrados y actualiza o retira la ficha.
862. [M] Revisa hoteles con coordenadas erróneas que generan distancias incorrectas en near.
863. [M] Revisa traducciones automáticas mal hechas en DA, PT e IT con hablantes nativos.
864. [M] Unifica nombres de ciudades con variantes (New York, New York City) para evitar duplicados.
865. [M] Revisa que /gyms/ y /pools/ no repitan exactamente el texto de la ciudad.
866. [M] Revisa que las listas temáticas no incluyan hoteles que no cumplen el criterio.
867. [M] Revisa la coherencia de precios entre ciudad, ficha, lista y CSV.
868. [M] Elimina páginas sin tráfico ni enlaces en 12 meses o mejóralas.
869. [M] Revisa enlaces de afiliado caducados o con parámetros incorrectos.
870. [M] Revisa que los textos legales estén actualizados y en los 7 idiomas.
871. [M] Revisa que las páginas /from/ tengan datos de rutas reales y actualizados.
872. [M] Revisa la ortografía de nombres propios de hoteles con la fuente oficial.
873. [M] Revisa que no haya contenido generado con frases vacías tipo "en el corazón de la ciudad" repetidas.
874. [M] Revisa el uso de mayúsculas en títulos según las normas de cada idioma.
875. [M] Revisa que las páginas near con distancia menor de 2,5 km tengan monumentos reales y bien geolocalizados.
876. [M] Revisa que el contenido de guías siga vigente y actualízalo cada 6 meses.
877. [M] Revisa que las imágenes tengan licencia válida y crédito.
878. [M] Revisa la accesibilidad de las tablas (encabezados th y caption).
879. [M] Revisa que no haya páginas indexables con menos de 150 palabras.
880. [B] Revisa el HTML con un validador para errores graves.
881. [M] Revisa que las FAQ no se repitan idénticas en todas las ciudades.
882. [M] Revisa que los textos de las 7 versiones digan lo mismo sobre el método.
883. [M] Revisa la política de datos abiertos y su atribución en terceros.
884. [M] Revisa que los badges en webs de hoteles apunten a la URL correcta tras cambios de slug.
885. [B] Mantén una lista de comprobación de calidad en docs/ para cada nuevo tipo de página.

### 25. Monetización compatible con SEO
886. [A] Mantén un único enlace de afiliado claro por pick y evita llenar la página de botones que empeoren la experiencia.
887. [M] Explica en cada página que la comisión no altera el orden y enlaza a la política editorial.
888. [M] Usa rel="sponsored" en todos los enlaces de afiliado.
889. [M] Evita anuncios display intrusivos que empeoren Core Web Vitals.
890. [M] Prueba afiliados complementarios (seguros de viaje, traslados) solo en secciones útiles y marcados como patrocinados.
891. [M] Ofrece informes de datos premium a empresas solo si la versión pública sigue siendo útil.
892. [M] Ofrece licencias comerciales del dataset manteniendo CC BY 4.0 para uso público.
893. [M] Ofrece el widget /embed gratis con enlace de atribución en lugar de cobrar por él.
894. [M] No vendas posiciones en las listas; documenta esta regla en la página de método.
895. [M] Mide los ingresos por página para decidir qué contenido ampliar.
896. [M] Prueba enlaces profundos a Booking con fechas reales para aumentar conversión sin cambiar contenido.
897. [M] Ofrece a hoteles un servicio de "corrección de datos" gratuito y nunca de pago por aparecer.
898. [M] Crea una página de "Cómo ganamos dinero" en 7 idiomas.
899. [M] Evita redirecciones de afiliado a través de dominios intermedios que confundan a los rastreadores.
900. [M] Prueba un programa de patrocinio de estudios de datos solo con patrocinador claramente identificado y sin influir en resultados.
901. [M] Prueba afiliados de otras OTA solo si cumplen las mismas reglas de transparencia y sin cambiar picks.
902. [B] Revisa trimestralmente que la monetización no reduzca el tiempo en página ni el CTR.
903. [M] Ofrece descargas premium (PDF de planificador) sin bloquear el contenido indexable.
904. [M] Usa la newsletter para contenidos útiles con afiliados marcados, no solo promociones.
905. [B] Documenta en docs/ las reglas de monetización compatibles con SEO y con las normas del propietario.

### 26. Guías y blog
906. [A] Pasa de 10 a 100 guías en 12 meses priorizando "Dónde alojarse en <ciudad>" para las 90 ciudades con más demanda sin guía.
907. [A] Escribe guías de barrio por ciudad ("Dónde alojarse en Roma: Trastevere, Monti, Prati") con los picks y finalistas situados en cada barrio.
908. [M] Escribe la guía "Cómo leer la nota de Booking.com: qué significa un 8,0 frente a un 9,0" con datos del dataset.
909. [M] Escribe la guía "Cuántas opiniones necesita un hotel para ser fiable" con el umbral del método explicado.
910. [M] Escribe la guía "Budget, Best Value o Luxury: cuál elegir según tu viaje" con ejemplos de 5 ciudades.
911. [M] Escribe la guía "Tasas turísticas en Europa 2026" con tabla por ciudad y enlace a la fuente oficial.
912. [M] Escribe la guía "Cómo reservar hotel para un evento grande sin pagar de más" con datos de las páginas de eventos.
913. [M] Escribe la guía "Hoteles cerca del aeropuerto o en el centro: qué conviene" con distancias reales.
914. [M] Escribe la guía "Primer viaje a Europa: 10 ciudades con hotel 8+ por menos de 80 €".
915. [M] Escribe la guía "Escapadas de fin de semana desde Madrid, Barcelona, Berlín y Copenhague" con ciudades cubiertas.
916. [M] Escribe la guía "Cómo viajar con perro y encontrar hotel" enlazando a /lists/pets.
917. [M] Escribe la guía "Viajar con niños: qué buscar en un hotel" enlazando a /lists/family.
918. [M] Escribe la guía "Hoteles con gimnasio: qué esperar realmente" enlazando a /gyms/.
919. [M] Escribe la guía "Piscinas de hotel: interior, exterior y rooftop" enlazando a /pools/.
920. [M] Escribe la guía "Cuándo es más barato reservar hotel en <país>" con el Hotel Price Index.
921. [M] Escribe la guía "Cómo funciona la comisión de afiliado y por qué no influye en nuestros picks".
922. [M] Escribe la guía "Itinerario de 7 días por Italia con 3 hoteles por ciudad" enlazando a 5 ciudades.
923. [M] Escribe la guía "Ruta por Andalucía" con Sevilla, Granada, Córdoba y Málaga.
924. [M] Escribe la guía "Ruta por la costa portuguesa" con Lisboa, Oporto y el Algarve si están cubiertas.
925. [M] Escribe la guía "Ruta por Escandinavia" para el mercado danés con enlaces a /from/.
926. [M] Escribe guías de interrail con ciudades cubiertas y estaciones principales.
927. [M] Escribe guías de viaje de negocios por ciudad para los 20 hubs de ferias.
928. [M] Escribe la guía "Hoteles cerca de estaciones de tren en Europa" enlazando a las futuras páginas de estación.
929. [M] Escribe la guía "Diferencias entre hotel, hostal, aparthotel y B&B" con criterios de Booking.
930. [M] Escribe la guía "Cómo detectar opiniones falsas en webs de hoteles" con un enfoque honesto.
931. [M] Escribe la guía "Qué significan las estrellas de hotel en cada país".
932. [M] Escribe la guía "Cancelación gratuita: cómo funciona y qué revisar".
933. [M] Escribe la guía "Check-in tardío: qué hacer si llegas de noche".
934. [M] Escribe la guía "Accesibilidad en hoteles: qué preguntar antes de reservar".
935. [M] Escribe la guía "Cómo elegimos 1.295 ciudades" con criterios de cobertura.
936. [M] Traduce cada guía nueva a ES el mismo día que se publica en EN.
937. [M] Firma cada guía con un autor real y fecha de revisión.
938. [M] Añade a cada guía una tabla de datos propia, no solo texto.
939. [M] Enlaza cada guía a 5 a 10 páginas de ciudad o ficha con anclas descriptivas.
940. [M] Actualiza cada guía cada 6 meses y muestra el registro de cambios.
941. [M] Crea una página /guides con filtros por país, tema e idioma.
942. [M] Evita escribir guías de ciudades sin datos propios o sin conocimiento real; usa siempre fuentes citadas.
943. [M] Prioriza guías que respondan consultas informativas con alto volumen y relación directa con reservas.
944. [B] Añade una caja "En resumen" de 3 líneas al inicio de cada guía.
945. [B] Añade "Lectura relacionada" con 3 guías al final de cada artículo.
946. [M] Escribe la guía "Mejores ciudades para un viaje de chicas o chicos con presupuesto" con datos de precio.
947. [M] Escribe la guía "Hoteles para ver partidos de fútbol en Europa" enlazando a futuras páginas de estadio.
948. [M] Escribe la guía "Viajar en temporada baja: ciudades donde el hotel baja más" si hay dos snapshots.
949. [M] Escribe la guía "Hoteles para escalas largas" enlazando a páginas de aeropuerto.
950. [M] Escribe la guía "Cómo usar nuestros datos abiertos" para desarrolladores y periodistas.

### 27. Google Discover y actualidad
951. [A] Publica cada semana 2 artículos de actualidad con datos propios (nuevas tasas turísticas, eventos confirmados) con imagen de 1200 px.
952. [A] Sigue Discover en Search Console por URL y amplía con datos los 20 artículos que más aparecen para alargar su vida.
953. [M] Usa títulos de Discover con una cifra concreta y sin clickbait ("Roma sube su tasa turística: cuánto pagarás por noche").
954. [M] Publica artículos de temporada 30 días antes (puentes, vacaciones escolares por país).
955. [M] Publica artículos sobre eventos nuevos en cuanto se confirman fechas oficiales.
956. [M] Crea una sección /news con artículos datados y autor real.
957. [M] Añade schema NewsArticle solo a artículos de actualidad reales.
958. [M] Revisa en Search Console el informe de Discover por idioma y repite formatos que funcionen.
959. [M] Publica en DE y FR, donde Discover genera mucho tráfico de viajes.
960. [M] Usa imágenes propias o con licencia, nunca imágenes de baja calidad o con marca de agua.
961. [M] Evita títulos engañosos que Discover penaliza.
962. [M] Publica artículos sobre aperturas de hoteles relevantes en ciudades cubiertas citando la fuente oficial.
963. [M] Publica artículos de "datos del mes" del Hotel Price Index.
964. [M] Publica artículos de festivales y ferias con 6 semanas de antelación.
965. [M] Mantén coherencia temática en viajes y hoteles para que Discover entienda la especialidad.
966. [M] Enlaza cada artículo de actualidad a la página de ciudad y a 1 ficha de hotel.
967. [M] Mide qué temas de actualidad generan enlaces y repite el formato.
968. [M] Publica artículos sobre cambios de normativa de alquiler turístico que afectan a la oferta hotelera, con fuentes oficiales.
969. [M] Publica artículos de "ciudades nuevas en Top3Hotels" cuando se añadan.
970. [B] Añade la fecha de publicación visible y en schema en todos los artículos.
971. [M] Publica artículos de datos de eventos deportivos (finales, grandes premios) con fechas confirmadas.
972. [M] Publica artículos de "qué ha cambiado este trimestre" en los picks.
973. [M] Crea una web story o formato visual corto por ciudad para Discover si el formato sigue activo.
974. [M] Publica artículos de viaje con datos para el mercado danés aprovechando /from/.
975. [B] Revisa que los artículos de actualidad caducados enlacen a la versión actualizada.
976. [M] Publica artículos sobre huelgas de transporte confirmadas que afecten a viajeros, con alternativas de hotel cerca de la estación.
977. [M] Prueba una portada por artículo con colores de marca y texto mínimo.
978. [M] Evita publicar actualidad sin datos propios que no aporte nada frente a medios.
979. [M] Conecta Google News Publisher Center si la sección /news cumple las normas.
980. [M] Revisa que los artículos de actualidad tengan al menos 400 palabras originales.

### 28. Temporada y eventos
981. [A] Crea un calendario anual de 100 eventos con fecha oficial y publica la página de cada evento 12 semanas antes.
982. [A] Mantén las URL de eventos estables año a año (/lists/oktoberfest) y actualiza el año en el contenido en lugar de crear URLs nuevas.
983. [M] Añade a cada evento el recinto, transporte desde los picks y horarios oficiales.
984. [M] Añade a cada evento una nota de que los precios suben en esas fechas con dato propio si existe, sin falsa urgencia.
985. [M] Traduce los eventos al idioma del país del evento como prioridad.
986. [M] Añade eventos de ferias profesionales (MWC, ITB, Salone del Mobile, Web Summit).
987. [M] Añade eventos culturales (Bienal de Venecia, Festival de Cannes, Fiestas de San Fermín).
988. [M] Añade eventos religiosos y populares (Semana Santa, Fallas, Feria de Abril, Kings Day).
989. [M] Añade eventos deportivos anuales (Roland Garros, Wimbledon, Tour de France, maratones).
990. [M] Añade mercados de Navidad (Estrasburgo, Viena, Núremberg, Copenhague).
991. [M] Añade eventos de verano (Fiesta de la Música, Notting Hill Carnival, Festival de Edimburgo).
992. [M] Añade fenómenos naturales con fecha aproximada solo con fuente oficial (floración de cerezos en Japón si está cubierto).
993. [M] Enlaza cada evento a otros eventos de la misma ciudad y del mismo mes.
994. [M] Crea una página /events/<mes> con todos los eventos de ese mes.
995. [M] Añade a cada evento una sección "Alternativas más baratas" con ciudades cubiertas a menos de 1 hora en tren.
996. [M] Crea pines y vídeos por evento con antelación.
997. [M] Ofrece a organizadores de eventos el widget /embed con los hoteles cercanos.
998. [M] Revisa cada evento al terminar y actualiza fechas del año siguiente cuando se publiquen.
999. [B] Muestra "Fechas confirmadas" o "Fechas por confirmar" en cada evento.
1000. [B] Añade FAQ por evento (cuándo es, cómo llegar, dónde alojarse) con respuestas reales.
