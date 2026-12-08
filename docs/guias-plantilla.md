# Plantilla de guía con datos (T36.36, 8-dic-2026)

Código: `src/seo/t36.ts`. Cada guía es una entrada de `GUIDES36` con:
- `s` (slug, URL `/data-guides/<s>` y `/<lang>/data-guides/<s>`), `topic` (price, quality, season, events, country, travel), `langs` (las [A] en los 7 idiomas, el resto en en/es), `date` (fecha de revisión), `t` (título) y `d` (entradilla con la regla en una frase).
- `b(L)`: función que filtra `rows36()` (las selecciones guardadas con nota, opiniones, estrellas, precio, fecha de comprobación, servicios y coordenadas) y devuelve `n` (ciudades que cumplen la regla), `list` (para ItemList y enlaces), `secs` (secciones con tabla) y `extraSrc` (fuente extra: nasa, events, nye, geo, stations, air).

Lo que pinta `guidePage` en todas: migas, h1, entradilla, "Revisada el" + tiempo de lectura, botones Compartir e Imprimir, índice, aviso de tabla ordenable, tablas (`tbl`, con `data-v` para ordenar), gráfico SVG (`bars`, con role="img" y texto alternativo), "Fuentes y método" con el rango real de fechas de comprobación, Article + ItemList, imagen OG `/og/g36/<s>.jpg` y hreflang entre idiomas.

Reglas editoriales:
1. Solo datos guardados o páginas oficiales leídas con fecha. Si falta un dato, la fila no sale (nunca "n/a" ni cifras estimadas).
2. La regla de la guía va en la entradilla, con sus umbrales (por ejemplo "nota 8 o más", "de 150 a 800 km").
3. Precios: siempre "precio de referencia por noche", con el enlace a Cómo comprobamos los precios. Nada de "oferta", "últimas plazas" ni urgencia.
4. Eventos: solo fechas publicadas por el organizador, la ciudad o la oficina de turismo, con enlace en cada fila. Cuando la edición termina, la guía lo dice y se actualiza o se retira (T36.39).
5. Sin rayas largas. Títulos de 70 caracteres como mucho y descripciones de 50 a 170.

Después de cambiar guías:
1. `npm run build`, servidor local (`docs/tandas/serve.mjs`).
2. `python3 tools/t36/lint36.py` (0 avisos) y `node tools/t36/members.mjs` (enlaces desde las ciudades), y otra vez `npm run build`.
3. `node tools/t36/og36.cjs <carpeta og/g36 de pub/_lovable>` si cambia un título.
4. Publicar, IndexNow de las URL nuevas.
