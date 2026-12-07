# T26.26: revisión de 50 fichas al azar

Fuente: top3-seo-agent (list y get), 3458 fichas publicadas. Semilla 26.

Sin incidencias: 41 de 50.

| Ficha | Tipo | Nota | Precio ref. | Incidencias |
|---|---|---|---|---|
| casa-de-la-audiencia-atlixco | value | 9.4 | 167.5 | ninguna |
| the-beechfield-hotel-blackpool | budget | 8.2 | 62.95 | ninguna |
| hamra-urban-gardens-beirut | budget | 8.5 | 52.73 | ninguna |
| vienna-house-by-wyndham-thuringer-hof-eisenach-eisenach | lux | 8.5 | 85.2 | lujo más barato que otra elegida |
| ibis-asuncion-asuncion | value | 9.1 | 64.17 | ninguna |
| cambridge-hotel-huddersfield | budget | 8.2 | 64.11 | lugar a 10.4 km |
| the-westin-saraya-aqaba-resort-and-spa-aqaba | lux | 9.3 | 201.47 | ninguna |
| hotel-hispania-zaragoza | budget | 8.1 | 68.4 | ninguna |
| east-five-hotel-frankfurt-offenbach-offenbach | value | 8.7 | 102.11 | ninguna |
| padre-hotel-bakersfield | lux | 8.8 | 140.62 | lujo más barato que otra elegida |
| hotel-quinta-los-laureles-atlixco | budget | 8.7 | 92.8 | ninguna |
| hotel-terrassa-confort-terrassa | budget | 8.5 | 146.89 | económica más cara que otra elegida |
| hotel-sacher-salzburg-salzburg | lux | 9.4 | 388 | ninguna |
| puerto-amarras-hotel-and-suites-santa-fe-argentina | value | 8.2 | 124.36 | ninguna |
| signia-by-hilton-san-jose-san-jose-united-states | lux | 8 | 368.92 | ninguna |
| ingleside-estate-hotel-and-bungalows-adults-only-palm-springs | lux | 9.3 | 433.08 | ninguna |
| boutique-splendid-hotel-varna | budget | 8.7 | 69.57 | ninguna |
| grand-hotel-brioni-pula-a-radisson-collection-hotel-pula | lux | 9.4 | 260 | ninguna |
| sky-tower-sweet-4-beppu-resort-love-hotel-beppu | value | 8.9 | 76.48 | lugar a 10.7 km |
| hotel-olympia-vodice | value | 8.7 | 189.6 | ninguna |
| onyado-nono-matsumoto-natural-hot-spring-matsumoto | lux | 9 | 250.72 | ninguna |
| central-hotel-cayenne-cayenne | budget | 8.2 | 98.4 | ninguna |
| royal-palm-tower-anhanguera-campinas | value | 9 | 123.92 | ninguna |
| hotel-gabarda-carpi | budget | 8.6 | 138 | ninguna |
| pokoje-goscinne-sw-anny-krakow | budget | 9 | 54.77 | ninguna |
| steigenberger-hotel-bielefelder-hof-bielefeld | value | 8.5 | 169.15 | ninguna |
| the-westin-cape-coral-resort-at-marina-village-cape-coral | lux | 8.7 | 201.64 | ninguna |
| xiknal-cozumel-cozumel | budget | 9.1 | 115.06 | ninguna |
| olyver-hotel-los-angeles | budget | 8.5 | 122.82 | ninguna |
| hotel-moderno-bari | value | 9.3 | 175.7 | ninguna |
| hotel-cano-torrevieja | budget | 8.2 | 60 | ninguna |
| new-world-beijing-hotel-beijing | lux | 9.2 | 142.8 | ninguna |
| evora-olive-hotel-evora | value | 9 | 72 | ninguna |
| gran-hotel-sardinero-santander | value | 8.9 | 71 | ninguna |
| artilla-inn-ahmedabad | value | 8.3 | 50.55 | ninguna |
| lough-erne-resort-enniskillen | lux | 8.7 | 275.11 | ninguna |
| sleep-inn-and-suites-ames-near-isu-campus-ames | lux | 8.6 | 104.41 | lujo más barato que otra elegida |
| hotel-saratz-pontresina-mountain-resort-and-spa-pontresina | budget | 8.7 | 334.77 | ninguna |
| plana-hotel-caserta | lux | 9 | 127.5 | lujo más barato que otra elegida |
| estimar-calpe-suitopia-calpe | lux | 9.3 | 204.1 | ninguna |
| park-inn-by-radisson-wismar-wismar | budget | 8.3 | 106.58 | económica más cara que otra elegida |
| field-and-stream-lodge-bozeman-bozeman | budget | 8 | 114.21 | ninguna |
| orfeo-suites-cordoba-cordoba-argentina | budget | 8.7 | 98.78 | ninguna |
| regent-ramkhamhaeng-22-bangkok | budget | 8.5 | 26.04 | lugar a 10.8 km |
| red-door-samsen-hotel-bangkok-bangkok | value | 8.8 | 136.84 | ninguna |
| the-originals-boutique-hotel-alize-evian-les-bains-evian-les-bains | budget | 8.3 | 97.4 | ninguna |
| petronilla-hotel-in-bergamo-bergamo | lux | 9.4 | 224 | ninguna |
| the-royal-duchy-hotel-falmouth | lux | 8.8 | 206.45 | ninguna |
| relais-metelli-foligno | lux | 9.2 | 152.9 | ninguna |
| best-western-hotel-wiesbaden-wiesbaden | value | 8.8 | 118 | ninguna |

## Lectura
- 4 "lujo más barato que otra elegida": no es error de datos; la de lujo se elige por categoría (5 estrellas si la ciudad las tiene), no por precio.
- 2 "económica más cara que otra elegida" (Terrassa, Wismar): el precio guardado de la ficha y el de las otras elegidas pueden ser de días distintos; lo corrige el agente de Supabase (top3-seo-agent) o el precio actual que pone el Worker. Pendiente de una sesión con acceso al agente o al Worker.
- 3 "lugar a más de 10 km": lugares conocidos de la ciudad a 10,4-10,8 km (ciudades extensas); el texto ya da distancias en línea recta.
- Ninguna ficha sin nota, precio, coordenadas, español o con menos de 300 palabras propias.
