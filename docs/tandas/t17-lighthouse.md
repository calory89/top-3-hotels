# T17 y T18 adelantados en la retoma 2 de la T16 (27-nov-2026)

## Lighthouse móvil (simulado), servidor local del origen tras los cambios

| URL | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| http://localhost:8787/rome | 84 | 100 | 100 | 100 | 4.1 s | 140 ms | 0 |
| http://localhost:8787/hotel/hotel-elide-rome | 91 | 100 | 100 | 100 | 3.5 s | 40 ms | 0 |
| http://localhost:8787/country/italy | 79 | 100 | 100 | 100 | 4.1 s | 70 ms | 0 |
| http://localhost:8787/winter-sun | 96 | 100 | 96 | 100 | 2.4 s | 20 ms | 0 |
| http://localhost:8787/hotel-price-index | 91 | 100 | 100 | 100 | 3.0 s | 30 ms | 0 |

Con CPU 6x (T17.33):

| URL | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| http://localhost:8787/rome | 72 | 100 | 100 | 100 | 4.0 s | 550 ms | 0 |
| http://localhost:8787/hotel/hotel-elide-rome | 90 | 100 | 100 | 100 | 3.5 s | 80 ms | 0 |

## Lighthouse móvil en vivo (páginas del Worker, T17.31 y T17.32)

| URL | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| https://www.top3hotels.com/vs/bangkok/new-siam-palace-ville-hotel-vs-red-door-samsen-hotel-bangkok | 98 | 100 | 100 | 100 | 1.9 s | 120 ms | 0 |
| https://www.top3hotels.com/day-trips/paris | 99 | 100 | 100 | 100 | 2.1 s | 60 ms | 0 |
| https://www.top3hotels.com/destinations | 89 | 100 | 100 | 100 | 2.4 s | 270 ms | 0 |

## Interacciones (T17.5)

tools/t17/inp_check.cjs con CPU 4x y Pixel 7: interacción más lenta 96 ms en /rome (guardar, fotos, FAQ, buscador) y 80 ms en /hotel/hotel-elide-rome (miniatura, FAQ, buscador). Objetivo: menos de 200 ms.

## Peso del HTML del origen (budget_check.py, sin comprimir)

| Página | Antes (26-nov) | Ahora |
|---|---|---|
| /rome | 196,6 KB | 154,7 KB |
| /hotel/hotel-elide-rome | 145,8 KB | 106,4 KB |
| /country/italy | 378,8 KB | 319,0 KB |
| /lists/spa | 226,3 KB | 178,4 KB |
| /faq | 119,9 KB | 81,1 KB |
| /winter-sun | 142,1 KB | 102,6 KB |

El JS compartido (unos 40 KB) va ahora a /_t3/js17/a|b|c.<hash>.js con caché de un año; un hash antiguo recibe el fichero actual con caché de 5 minutos.

## Accesibilidad (T18.1 y siguientes)

tools/t17/a11y_audit.cjs (axe-core 4.10, etiquetas wcag2a, wcag2aa, wcag21, wcag22aa y best-practice) sobre 24 páginas en 6 idiomas: 0 violaciones tras las correcciones. Antes: nested-interactive en el mapa de país y en /map, main dentro de main en las páginas de datos, aside dentro del article de la ficha, la píldora social fuera de landmarks y el pie con h3 tras el h1. Los 386 avisos de contraste del primer pase eran del fundido de entrada (.reveal) medido a medias; con movimiento reducido y todo visible, 0.

Comprobaciones estructurales en las 24 páginas: 0 saltos de encabezado, 0 tablas sin caption, 0 th sin scope, 0 imágenes sin alt, skip link presente, header/nav/main/footer presentes, 0 textos justificados, 0 meta refresh.

Regla (T18.36): el sitio no tiene vídeo; si se añade uno, lleva subtítulos y no se reproduce solo.
