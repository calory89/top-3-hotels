# Regiones y continentes (T12, adelantado en la ejecución de T11, 26-nov-2026)

## Datos
- `tools/t12/regions_build.py` con GeoNames (CC BY 4.0): `cities1000.txt`, `admin1CodesASCII.txt`, `countryInfo.txt` (descargados en /tmp/gn).
- Cada ciudad del origen se asigna al lugar GeoNames más cercano del mismo país a menos de 15 km, prefiriendo el mismo nombre; de ahí su región (primer nivel administrativo, admin1) y su continente.
- Resultado 26-nov: 1.290 de 1.295 ciudades con región (sin región: Hong Kong, Macao, Singapur, Incheon, Sälen); 121 regiones con 3 o más ciudades. Salida: `src/generated/regions.json`.
- Los nombres de región son los de GeoNames (en inglés), también en las páginas en español.

## Arquitectura de hubs (texto)
```
/ (portada)
└── /destinations ── bloque "Por continente" ──► /continent/<europe|asia|north-america|south-america|africa|oceania>
        │                                              └── tabla de países: ciudades, mediana del precio "desde", regiones
        └── /country/<país> ── bloque "Por región" ──► /regions/<región>  (3 o más ciudades)
                                                        ├── mapa SVG de las ciudades (por coordenadas)
                                                        ├── tabla: ciudad, precio desde, 3 elecciones, mejor nota
                                                        └── otras regiones del país
/<ciudad> ── migas Inicio › País › Región › Ciudad (en/es) y bloque "Más ciudades en <región>" ──► /regions/<región>
/regions (índice por país) · /api/region/<slug>.json (datos abiertos) · llms-full.txt (sección de regiones)
```
- Idiomas: /regions, /regions/* y /continent/* en inglés y español (hreflang en/es); en de/fr/it/pt/da los enlaces van a la versión inglesa y /de/regions... da 301 a inglés.
- Precio "desde": el precio de referencia por noche más bajo de las tres elecciones (10-12 nov 2026, 2 adultos).
