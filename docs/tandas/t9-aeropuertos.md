# T9.49: comprobación de aeropuertos (26-nov-2026)

Fuente: OurAirports (dominio público), regla T9.1 (grande a 50 km o menos; si no, el más cercano grande o mediano con vuelos regulares a 120 km o menos); 1286 ciudades con aeropuerto. Antes de T9.1 eran 1.153 ciudades, solo aeropuertos grandes.

- IATA inexistente o nombre distinto en OurAirports: 0
- Aeropuerto principal a más de 60 km del centro: 144
- Ciudades con un aeropuerto mediano con vuelos regulares a menos de la mitad de distancia (y el grande a más de 40 km): 12

## Muestra de 30 ciudades al azar

| Ciudad | IATA | Aeropuerto | km en línea recta |
|---|---|---|---|
| locarno-switzerland | LUG | Lugano Airport | 20 |
| ventura-united-states | SBA | Santa Barbara Municipal Airport | 54 |
| guimaraes-portugal | OPO | Francisco de Sá Carneiro Airport | 39 |
| trento-italy | BZO | Bolzano Airport | 46 |
| rennes-france | RNS | Rennes-Saint-Jacques Airport | 6 |
| hersonissos-greece | HER | Heraklion International Nikos Kazantzakis Airport | 17 |
| mendoza-argentina | MDZ | Governor Francisco Gabrielli International Airport | 8 |
| bitola-north-macedonia | OHD | Ohrid St. Paul the Apostle Airport | 51 |
| dundee-united-kingdom | DND | Dundee Airport | 4 |
| lucerne-switzerland | ZRH | Zürich Airport | 49 |
| san-jose-united-states | SJC | Mineta San Jose International Airport | 2 |
| santa-marta-colombia | SMR | Simón Bolívar International Airport | 10 |
| dunedin-newzealand | DUD | Dunedin International Airport | 25 |
| bossier-city-united-states | SHV | Shreveport Regional Airport | 16 |
| valencia-venezuela | VLN | Arturo Michelena International Airport | 11 |
| campo-grande-brazil | CGR | Campo Grande Airport | 7 |
| porto-portugal | OPO | Francisco de Sá Carneiro Airport | 12 |
| koblenz-germany | HHN | Frankfurt-Hahn Airport | 51 |
| vigo-spain | VGO | Vigo Airport | 9 |
| granada-spain | GRX | F.G.L. Airport Granada-Jaén Airport | 16 |
| cologne-germany | CGN | Cologne Bonn Airport | 16 |
| karlsruhe-germany | FKB | Karlsruhe Baden-Baden Airport | 32 |
| gallipoli-italy | BDS | Brindisi Airport | 67 |
| battambang-cambodia | BBM | Battambang Airport | 3 |
| beaune-france | DLE | Dole Tavaux Airport | 44 |
| nantes-france | NTE | Nantes Atlantique Airport | 8 |
| farnborough-united-kingdom | LHR | London Heathrow Airport | 31 |
| minneapolis-united-states | MSP | Minneapolis–Saint Paul International Airport / Wold–Chamberlain Field | 11 |
| regina-canada | YQR | Regina International Airport | 3 |
| vila-real-portugal | VRL | Vila Real Airport | 3 |

## Ciudades con un aeropuerto mediano mucho más cerca (primeras 40)

| Ciudad | Grande | km | Mediano | km |
|---|---|---|---|---|
| salerno-italy | NAP | 49 | QSR | 11 |
| miedzyzdroje-poland | SZZ | 49 | HDF | 19 |
| akron-united-states | CLE | 49 | CAK | 16 |
| alpharetta-united-states | ATL | 49 | PDK | 21 |
| lugano-switzerland | MXP | 45 | LUG | 3 |
| nimes-france | MPL | 43 | FNI | 9 |
| arusha-tanzania | JRO | 43 | ARK | 7 |
| sapporo-japan | CTS | 42 | OKD | 7 |
| kotor-montenegro | DBV | 42 | TIV | 6 |
| brescia-italy | BGY | 41 | VBS | 16 |
| windhoek-namibia | WDH | 41 | ERS | 3 |
| stamford-united-states | LGA | 41 | HPN | 14 |

Decisión: en estos casos el aeropuerto grande está a 50 km o menos y la regla lo mantiene a propósito (más vuelos); el mediano más cercano queda para las futuras páginas de aeropuerto de la tanda 9.

## Pipeline de aeropuertos y estaciones (T9.50, 26-nov-2026)
1. Aeropuertos: descargar `airports.csv` de OurAirports (dominio público, davidmegginson.github.io/ourairports-data) y ejecutar `python3 tools/t9/airports_rule.py /ruta/airports.csv`. Regla: grande con vuelos regulares a 50 km o menos del centro; si no, el grande o mediano con vuelos regulares más cercano a 120 km o menos. Escribe `airports` en `src/generated/city4.json` (nombre, IATA, lat, lon). Comprobación: `python3 tools/t9/check_airports.py`.
2. Webs oficiales (T9.28): de la misma descarga, `home_link` de cada IATA usado en `src/generated/airport-web.json` (591 de 768 aeropuertos tienen enlace). La ciudad lo enlaza con `rel="nofollow noopener"` junto a la nota de fuentes.
3. Estaciones: extracto de Wikidata (CC0, estaciones de tren con coordenadas por ciudad) en `src/generated/stations.json`; la más cercana se calcula en la ficha y en la tarjeta (máximo 5 km). Overpass (OSM) sigue bloqueado desde la sesión.
4. Distancias: siempre en línea recta (Haversine), nunca tiempos de viaje inventados; en inglés se añaden millas en las tarjetas (T9.43).
5. Salidas: tarjetas de ciudad, ficha (Datos clave, Cómo llegar), `/api/airport/<IATA>.json`, llms-full.txt ("Main airport per city").
6. Pendiente: páginas /<ciudad>/airport-hotels y de estación, que necesitan la muestra guardada (KV nc/c/*) para tener 3 hoteles a menos de 5 km (aeropuerto) o 1 km (estación).
