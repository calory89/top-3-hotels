# T29.10 / T29.50: Lighthouse móvil antes y después (8-dic-2026)

Lighthouse 12 en modo móvil (Moto G emulado, 4G lento simulado, CPU x4) contra el sitio en vivo, una pasada por página: antes a las 03:40 UTC (antes de publicar T29/T30) y después a las 04:35 UTC. Una sola pasada tiene ruido de ±5 puntos y el tiempo de servidor depende de si la página estaba en la caché de borde.

| Página | Rendimiento antes | después | LCP antes (ms) | después | TBT antes (ms) | después | Servidor antes (ms) | después |
|---|---|---|---|---|---|---|---|---|
| / | fallo | 88 | fallo | 3488 | fallo | 66 | 88 | 64 |
| /rome | 90 | 91 | 2702 | 2139 | 282 | 305 | 74 | 61 |
| /es/paris | fallo | 88 | fallo | 3377 | fallo | 64 | 54 | 63 |
| /de/vienna | 67 | 91 | 2657 | 3042 | 1312 | 87 | 2004 | 68 |
| /country/italy | 82 | 92 | 1847 | 1532 | 681 | 318 | 44 | 37 |
| /hotel/hotel-elide-rome | 95 | 84 | 2501 | 3121 | 32 | 298 | 61 | 2207 |
| /lists/spa | 88 | 95 | 1719 | 2551 | 482 | 38 | 54 | 54 |
| /pools/bordeaux | 94 | 90 | 2821 | 3036 | 74 | 18 | 1489 | 1822 |
| /gyms/pau | 92 | 100 | 3247 | 1566 | 50 | 63 | 167 | 39 |
| /compare-cities | 93 | 100 | 1609 | 1516 | 176 | 88 | 48 | 40 |

- "fallo": Lighthouse no llegó a pintar la página en esa pasada (sin FCP).
- 0 recursos que bloquean el render en las 10 páginas, antes y después; buenas prácticas 100 en todas.
- Por debajo de 90 después: la ficha (84: el servidor tardó 2,2 s, página fuera de la caché de borde), /es/paris y la portada (88; la portada es del Worker). El TBT alto de antes en /de/vienna y /country/italy bajó en esta pasada, pero no hay un cambio de JS que lo explique entero: parte es ruido.
- La mejora medible del lado del servidor es el arranque en frío del país (lista de fichas): /country/portugal 2,5 s, /country/greece 4,7 s, /country/austria 2,2 s sin caché tras publicar, frente a ~10 s antes en /country/spain y /country/italy.
