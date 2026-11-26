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
