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
