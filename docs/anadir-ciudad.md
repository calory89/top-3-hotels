# Añadir una ciudad nueva al origen (T40.10, adelantado en T39, 8-dic-2026)

Una ciudad del origen existe cuando está en los datos empaquetados; las páginas se generan solas a partir de ellos. Nada se escribe a mano.

## 1. Datos obligatorios (sin ellos, la ciudad no se publica)
- **Índice**: una entrada en `src/generated/seo-data.json` (`cities[]`: `id`, `slug`, `city`, `country`, `cslug`, coordenadas, población).
- **Picks**: la ciudad en `src/generated/catalogue-packed.json` (`cities[id]`) con sus tres hoteles: Económico, Calidad-precio y Lujo (5 estrellas si la ciudad lo tiene). Las reglas de selección están en `docs/top3hotels-catalogue.md`: nota mínima 8, al menos 50 reseñas, precio positivo, recepción 24 h, sin hostels.
- Estos dos archivos los genera la canalización del catálogo (respuestas de Booking.com guardadas); en este repositorio no hay un script que los cree desde cero. Una ciudad con menos de 3 picks sale como `noindex` y fuera del sitemap.
- Si el slug choca con una herramienta (`split`, `budget`, `find`...), la ciudad usa su id como URL (`RESERVED_CITY_SLUGS`).

## 2. Datos que enriquecen la página (cada uno con su script y su fuente)
| Dato | Script | Fuente | Archivo |
|---|---|---|---|
| Nombres locales en 6 idiomas | `tools/city-names/build.py` (con `ll.py`, `sp.py`, `wd.py`) | Wikidata | `src/generated/city-names.json` |
| Wikidata de ciudad y país | `tools/t13/wikidata.py` | Wikidata (verificado a 40 km) | `src/generated/wd13.json` |
| Aeropuerto cercano y tipos de cambio | `tools/t4/gen_city4.py airports.csv eurofxref-daily.xml` | OurAirports, BCE | `src/generated/city4.json` |
| Estaciones de tren | `tools/t5/gen_stations_wd.py lista.json` | Wikidata | `src/generated/stations.json` |
| Aviso oficial de viaje | `tools/t23/fcdo23.py` | GOV.UK (FCDO) | `src/generated/fcdo.json` |
| Clima (máximas y mínimas medias) | `jobs/t3_climate_fix.py` en claude-ops | NASA POWER | KV del Worker `cl/<ciudad>` con `v:2` |
| Precio actual | cron del Worker | LiteAPI | KV del Worker `px/<slug>` |

Sin clima `v:2` el Worker no pinta la tabla de clima; sin precio actual la tarjeta muestra el precio de referencia con su fecha.

## 3. Comprobar
1. `NITRO_PRESET=cloudflare-pages npm run build` y `node docs/tandas/serve.mjs`.
2. `curl -s localhost:8787/<slug>` en 200, y `/es/<slug>` ... `/da/<slug>` también.
3. `python3 docs/tandas/crawl.py`: la ciudad aparece en los 7 sitemaps, con canonical propio y sin títulos duplicados.
4. `python3 tools/t39/site39.py http://localhost:8787 /tmp/s.json` sin FAIL nuevos.
5. Publicar con `docs/publicar-origen.md` y enviar las 7 URL a IndexNow.
