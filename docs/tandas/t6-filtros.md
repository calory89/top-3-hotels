# T6: auditoría de páginas filtro (spa, gimnasio, piscina), 26-nov-2026

## Spa (/<ciudad>/spa-hotels, Worker top3-live)
- En los sitemaps en vivo: 1.209 URL en inglés y 1.202 en cada uno de es, de, fr, it, pt y da (8.421 en total, contando los índices /spa-hotels).
- Muestra /rome/spa-hotels: 200, hreflang recíproco en 7 idiomas + x-default, JSON-LD ItemList de Hotel, BreadcrumbList, FAQPage (4 preguntas), título con el año ("Best Spa Hotels in Rome (2026)").
- Lo genera el Worker; el origen no tiene esos datos, así que la ficha de hotel no puede enlazar al spa donde gana (queda para el Worker).

## Gimnasios (/gyms/<ciudad>) y piscinas (/pools/<ciudad>), origen, en y es
- Gimnasios: 1.229 ciudades; 497 con 3 elegidos, 445 con 2, 287 con 1.
- Piscinas: 1.261 ciudades; 791 con 3, 336 con 2, 134 con 1.
- Regla nueva (T6.44): con un solo hotel la página es `noindex,follow` y sale del sitemap (287 + 134 páginas por idioma).
- Lujo de 4 estrellas: 398 ciudades en gimnasios y 457 en piscinas tienen el nivel "luxury" con un hotel de 4 estrellas. La nota de la ciudad (`luxuryNote`) lo explica cuando existe; comprobar si hay un 5 estrellas con gimnasio o piscina en esas ciudades necesita una nueva búsqueda de datos.

## Regla común de filtros (escrita en /how-we-choose#filters)
- Las 3 elecciones de la ciudad son siempre la respuesta principal; arriba de cada página de gimnasio y piscina va el recuadro "Nuestro top 3 de <ciudad>" con las 3 y su tipo.
- Un ganador de filtro que también está en el top 3 lleva el distintivo "También en el top 3 de <ciudad> · <tipo>".
- Un nivel por presupuesto: lujo = 5 estrellas, medio = 4, económico = 3 o menos, juzgado solo por el servicio.
- Enlace cruzado entre filtros de la misma ciudad (gimnasios ↔ piscinas) solo si la otra página existe.

## Patrones de URL
| Familia | EN | ES | Otros idiomas |
|---|---|---|---|
| Spa | /<ciudad>/spa-hotels | /es/<ciudad>/spa-hotels | /de, /fr, /it, /pt, /da |
| Gimnasios | /gyms/<ciudad> | /es/gyms/<ciudad> | 301 a EN (tanda 7) |
| Piscinas | /pools/<ciudad> | /es/pools/<ciudad> | 301 a EN (tanda 7) |

## Tanda 6 (26-nov, 14:15): lo nuevo
- Duplicados (T6.11): una página de gimnasio o piscina cuyas elecciones son exactamente los 3 hoteles del top 3 de la ciudad pasa a `noindex,follow` y sale del sitemap. Resultado: 3 ciudades en gimnasios (942 → 939 indexables) y 1 en piscinas (1.127 → 1.126).
- Páginas por país (T6.24, T6.25): `/gyms/in/<país>` y `/pools/in/<país>` (EN y ES) solo con 3 o más ciudades indexables: 49 países en gimnasios y 55 en piscinas. Spa por país (T6.23) queda para el Worker.
- Tipos de piscina (T6.18, T6.19), decisión: los datos de piscinas guardan `kind` (outdoor 1.890, indoor 1.655, rooftop 456, infinity 319, lap 93, plunge 43, beach 7) y `heated` (1.524). Se crean `/pools/rooftop` (338 ciudades) y `/pools/indoor` (837 ciudades, con la marca "climatizada"); no se crea una página solo de "climatizada" porque `heated` no distingue cubierta de exterior.
- En cada página de gimnasio y piscina: migas Top3Hotels › País › Ciudad › Filtro (también en JSON-LD), tabla comparativa (presupuesto, hotel, estrellas, precio de referencia con fecha, dato clave, distancia al centro si el hotel está en nuestros datos de ciudad, si está en el top 3), FAQ de datos (más barato con precio, si alguno del top 3 gana, el mejor, el más céntrico solo si hay distancia para todos) con FAQPage, "También gana en" cuando el hotel gana en el otro filtro, "Spa y piscina en el mismo hotel" si los extras de la piscina nombran un spa, enlace a la página spa si existe.
- Ciudad (7 idiomas): chips "Filtrar por servicio" (spa, piscinas, gimnasios) solo con páginas que existen; la lista de ciudades con spa sale del sitemap del Worker (`tools/spa/fetch_slugs.py` → `src/generated/spa-cities.json`, 1.139 ciudades).
- País: bloque "Por servicio" con enlaces a las páginas por país y a las páginas spa de sus ciudades. /lists: contadores reales por filtro. /lists/spa: enlaces a la página spa de cada ciudad. llms-full.txt: ganadores de gimnasios (942 ciudades) y piscinas (1.127).
- 301 de variantes (T6.31): /gym/<c>, /hotel-gyms/<c>, /gym-hotels/<c>, /<c>/gyms, /<c>/gym-hotels, /<c>/hotels-with-gym → /gyms/<c>; lo mismo para piscinas; con /es delante → /es/...
- Iconos (T6.45): sprite SVG propio (spa, piscina, gimnasio) en `src/seo/filters.ts`; sustituye a los emoji de los enlaces.
- Lighthouse 12 local, móvil: /gyms/rome 92/100/100 (rendimiento/accesibilidad/SEO), /es/pools/madrid 92/100/100, /pools/in/spain 97/98/100.
- No se puede con los datos actuales: mapa SVG de filtros (T6.26, los hoteles del filtro no tienen coordenadas salvo los del top 3), parking y desayuno (T6.29, T6.30), nota mínima (T6.36, el filtro no guarda nota de huéspedes), número de hoteles revisados por filtro (T6.40), 5 estrellas con el servicio (T6.37), ciudades nuevas (T6.13, piden una búsqueda nueva por ciudad).
