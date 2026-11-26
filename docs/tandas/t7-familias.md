# T7: familias de páginas por idioma (inventario del 26-nov-2026, en vivo)

Muestra: una URL por familia, con `/<idioma>` delante. 200 = existe en ese idioma; 301 = redirige a la versión inglesa; 404 = no existe con ese patrón.

| Familia | Ejemplo | en | es | de | fr | it | pt | da |
|---|---|---|---|---|---|---|---|---|
| Ciudad | /rome | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Ficha de hotel | /hotel/hotel-elide-rome | 200 | 200 | 301 | 301 | 301 | 301 | 301 |
| Gimnasios | /gyms/rome | 200 | 200 | 301 | 301 | 301 | 301 | 301 |
| Piscinas | /pools/rome | 200 | 200 | 301 | 301 | 301 | 301 | 301 |
| Spa (Worker) | /rome/spa-hotels | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Cerca de (near) | /near/rome/colosseum | 200 | 200 | 301 | 301 | 301 | 301 | 301 |
| Listas | /lists/pool | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Guías | /guides/where-to-stay-in-hamburg | 200 | 404* | 404 | 404 | 404 | 404 | 404 |
| Mejor relación por país | /best-value/italy | 200 | 200 | 301 | 301 | 301 | 301 | 301 |
| Eventos | /lists/oktoberfest | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Ciudades baratas | /cheap-cities | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Índice de precios | /hotel-price-index | 200 | 200 | 301 | 301 | 301 | 301 | 301 |
| Datos abiertos | /open-data | 200 | 200 | 301 | 301 | 301 | 301 | 301 |
| Comparar ciudades | /compare/rome/london | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Guardados | /saved | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Mapa | /map | 200 | 200 | 200 | 200 | 200 | 200 | 200 |
| Gimnasios/piscinas por país (nuevo T6) | /gyms/in/italy | 200 | 200 | no | no | no | no | no |
| Tipos de piscina (nuevo T6) | /pools/rooftop | 200 | 200 | no | no | no | no | no |

\* Las guías en castellano existen con su propio slug (/es/guides/...), no con el inglés; en de, fr, it, pt y da no hay guías.

## Lo que falta traducir (pendiente de T7)
- Fichas de hotel, gimnasios, piscinas, near, best-value, índice de precios y datos abiertos: hoy 301 a inglés en de, fr, it, pt y da.
- Obstáculo de datos: los resúmenes de gimnasios y piscinas (`summary_en`, `summary_es`), los extras ("Pool bar", "City views") y las razones de las fichas solo existen en inglés y castellano; traducir esas familias sin dejar párrafos en inglés pide generar los textos en 5 idiomas (trabajo de datos, no de plantilla).
- Guías: solo en y es.

## Glosario por idioma (T7.21), fuente: src/seo/i18n.ts
| Término | en | es | de | fr | it | pt | da |
|---|---|---|---|---|---|---|---|
| Budget | Budget | Económico | Günstig | Petit budget | Economico | Económico | Budget |
| Best Value | Best Value | Mejor calidad-precio | Bestes Preis-Leistungs-Verhältnis | Meilleur rapport qualité-prix | Miglior rapporto qualità-prezzo | Melhor qualidade-preço | Mest for pengene |
| Luxury | Luxury | Lujo | Luxus | Luxe | Lusso | Luxo | Luksus |
| reviews | reviews | opiniones | Bewertungen | avis | recensioni | avaliações | anmeldelser |
| reference price | Reference rate | Precio de referencia | Referenzpreis | Prix de référence | Prezzo di riferimento | Preço de referência | Referencepris |
| per night | / night | / noche | / Nacht | / nuit | / notte | / noite | / nat |
| Spa hotels | Spa hotels | Hoteles con spa | Spa-Hotels | Hôtels avec spa | Hotel con spa | Hotéis com spa | Spahoteller |
| Hotel pools | Hotel pools | Piscinas de hotel | Hotelpools | Piscines d'hôtel | Piscine d'hotel | Piscinas de hotel | Hotelpools |
| Hotel gyms | Hotel gyms | Gimnasios de hotel | Hotel-Fitnessräume | Salles de sport d'hôtel | Palestre d'hotel | Ginásios de hotel | Hotelfitness |

Aplicado el 26-nov: "Calidad-precio" pasa a "Mejor calidad-precio" en gimnasios, piscinas, índice de precios y datos abiertos (grep: 0 apariciones de `"Calidad-precio"` en src/seo).

## Comprobaciones de idioma (26-nov)
- T7.41 Nombres de país: /<idioma>/destinations usa Intl.DisplayNames en los 6 idiomas (121 países); los nombres que coinciden con el inglés son los correctos en ese idioma (Japan en alemán, Portugal, Austria en italiano...).
- T7.47 Mayúsculas en alemán: muestra de 5 páginas DE, 0 sustantivos alemanes en minúscula; las minúsculas encontradas eran restos en inglés ("Compare the three hotels side by side", "The best hotel gyms in Rome"), ya traducidos en la ciudad.
- T7.48 Francés: antes 38 signos `: ; ? !` con espacio normal y 37 sin espacio en /fr/rome; ahora el servidor pone espacio fino insecable antes de `; ! ?` y espacio insecable antes de `:` en el texto visible de las páginas /fr (no en scripts, estilos, atributos ni bloques de código); 0 casos sin espacio en /fr/rome, /fr/paris y /fr/country/france.
- T7.49 Comillas: 0 comillas rectas en el texto visible de las ciudades en de, fr, it, pt, da y es (las 30 que aparecen están dentro del código del distintivo para hoteles, que debe ir con comillas rectas); no hay textos de plantilla con citas que necesiten « » o „ ".

## Ejecución T7 (26-nov 15:15, programada)

### Gimnasios y piscinas en de, fr, it, pt y da (T7.2, T7.3, T7.5)
- Ciudades: las 300 con más reseñas de huéspedes en nuestras elecciones (aproximación a la demanda) más 25 (gimnasios) y 30 (piscinas) destinos grandes que esa aproximación dejaba fuera (Roma, París, Milán, Ámsterdam, Viena, Tokio...): 325 ciudades de gimnasios y 330 de piscinas, lista en `data/filters_i18n/top300.json`.
- Textos de hotel: traducción fiel de los textos ingleses guardados (resumen, por qué gana, nota de lujo, equipamiento, extras, acceso, horario y temporada), sin añadir datos. 2.725 textos y 1.733 términos por idioma en `data/filters_i18n/<idioma>.json`; `tools/filters_i18n/build.py` los empaqueta en `public/assets/t3d/filters-<idioma>.<hash>.json` (uno por idioma, se descarga solo al pintar ese idioma).
- La zona de cada hotel se mantiene si es un nombre de lugar; si es una descripción en inglés ("Near Piazza del Popolo") se muestra el nombre local de la ciudad.
- Las ciudades sin traducir siguen con 301 a la versión inglesa. Índices /de/gyms, /fr/pools...: solo ciudades traducidas, con nombres locales de ciudad y país y enlace al índice completo en inglés.
- Hreflang: 7 idiomas + x-default en las ciudades traducidas y en los índices; en y es en el resto. Sitemaps por idioma con 650 URL nuevas cada uno (de, fr, it, pt, da).

### Páginas de datos en 7 idiomas (T7.8, T7.12, T7.13, T7.31, T7.32, T7.33, T7.34)
- /hotel-price-index, /open-data, /rated-9-under-60, /best-value/<país>, /budget, /awards, /near-me, /best-value-hotels-2026 (y /escape y /split, noindex) ahora existen en de, fr, it, pt y da con textos traducidos (src/seo/growth-i18n.ts), números en formato local y país con nombre local.
- /near/* y /compare-picks/* siguen en en y es: faltan los nombres locales de los lugares (Wikidata) y los textos de la FAQ.

### Decisión T7.40: slugs
- No se cambian slugs a nombres locales (/de/gyms/rome, no /de/gyms/rom): todas las familias usan el slug de la ciudad en inglés en los 7 idiomas, ya enlazado e indexado; cambiarlo rompería enlaces y obligaría a 301 masivos sin beneficio claro. Las guías ES conservan su slug propio porque ya existían así.

### Comprobaciones
- Idioma (T7.39, langdetect sin red, 50 páginas por idioma de gimnasios y piscinas, párrafos de 60+ caracteres): de 1,7 %, fr 0,8 %, it 0,5 %, pt 1,5 % marcados; todos son nombres de hotel o de servicio, ningún párrafo en inglés. En da, 13 % marcado como noruego (confusión del detector entre danés y noruego), 0 en inglés.
- Restos de inglés en las ciudades: las líneas de "Por qué esta elección" venían del catálogo en inglés; ahora se rehacen en el idioma de la página con las mismas cifras (src/seo/reasons-i18n.ts, unos 98 % de las líneas siguen patrones fijos; el resto se deja tal cual). Afecta también a es.
- Hreflang recíproco (T7.18): 20 URL de muestra en 5 idiomas, 0 fallos. JSON-LD con inLanguage (T7.24) en ItemList, CollectionPage, Dataset, FAQPage, Article y WebPage.
- Selector de idioma (T7.20): las páginas con lista propia de idiomas (gimnasios, piscinas, datos) muestran el selector con esa lista y llevan a la misma página.
- Ortografía (T7.46, pyspellchecker sin red sobre los textos traducidos, palabras en minúscula): de 37 desconocidas de 1.051, todas compuestos alemanes correctos (familiengeführte, wetterunabhängig...) y "All-inclusive"; fr 91, it 274, pt 75 desconocidas, todas préstamos (fitness, cardio, jacuzzi, padel, rooftop) o elisiones (dell', jusqu'). 0 errores reales. Danés sin diccionario en la herramienta.
- Interfaz (T7.37): las etiquetas que quedaban en inglés en los scripts compartidos (mes anterior y siguiente del calendario, cerrar el visor de fotos) salen en el idioma de la página; guardar, compartir, moneda e informar de un error ya estaban traducidos.
- Alt de fotos (T7.38): en las páginas traducidas de gimnasios y piscinas el alt lleva el nombre local de la ciudad ("Hotel Locarno, Rom").
