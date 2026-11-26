# Sistema de diseño de Top3Hotels (origen)

Documento de la T16.50 (adelantado en T15, 26-nov-2026). Extraído del CSS que pinta /rome en local; la fuente está en src/seo (CSS de la plantilla principal, V6_CSS en v6.ts, plus.ts, city4.ts, hotel5.ts y CSS15 en t15b.ts). La página /_t3/styleguide (noindex) muestra los componentes.

## Tokens de color (`:root`)

| Token | Claro | Oscuro |
|---|---|---|
| `--paper` | `#faf8f4` | `#0c121b` |
| `--ink` | `#10213a` | `#ecf1f7` |
| `--muted` | `#525d6b` | `#a8b3c1` |
| `--blue` | `#13417a` | `#8db8ff` |
| `--coral` | `#d83b51` | `(igual)` |
| `--line` | `#e6e1d8` | `#233041` |
| `--card` | `#fff` | `#131b27` |
| `--soft` | `#f2eee7` | `#1a2432` |
| `--budget` | `#1f7a5a` | `(igual)` |
| `--value` | `#d83b51` | `(igual)` |
| `--lux` | `#9a6b00` | `#e0b441` |
| `--shadow` | `0 1px 2px #10213a0d,0 14px 40px #10213a12` | `0 14px 40px #0008` |
| `--serif` | `Fraunces,"Fraunces Fallback",Georgia,serif` | `(igual)` |
| `--sans` | `Inter,"Inter Fallback",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif` | `(igual)` |

El modo oscuro se activa con `prefers-color-scheme: dark` y redefine los tokens; las fotos no se invierten.

## Tipografía

- Títulos (H1, H2): Fraunces (`--serif`), autoalojada en /fonts, con `text-wrap: balance`.
- Texto: Inter (`--sans`), 16 a 18 px; párrafos con `text-wrap: pretty`.
- Cifras en tablas, precios y resúmenes: `font-variant-numeric: tabular-nums` (CSS15).

## Colores de categoría

- Económico: `--budget` (verde), Calidad-precio: `--value` (coral), Lujo: `--lux` (dorado). Los mismos colores marcan los puntos del mapa y la ilustración del 404.

## Radios y sombras (inventario, sin tokens todavía)

- border-radius usados: 999px (20), 12px (16), 18px (11), 10px (7), 16px (7), 14px (6), 22px (5), 6px (3), 20px (3), 26px (1), 5px (1), 3px (1).
- Declaraciones box-shadow: 27; token `--shadow` para tarjetas.
- Colores hex escritos a mano en el CSS: 228 usos de 95 valores distintos (T16.1 pide bajarlo a menos de 10 fuera de tokens: pendiente).

## Estados

- Foco: `:focus-visible` con contorno coral de 3 px en todas las plantillas (v6.ts).
- Cursor de mano en botones, `summary`, selectores y controles con `data-*` (CSS15).
- Selección de texto con el coral de marca (`::selection`).
- Enlaces visitados en textos largos (`.prose`, `.faq`) en morado suave, también en oscuro (CSS15).
- Movimiento reducido: `prefers-reduced-motion: reduce` anula animaciones y transiciones (v6.ts).

## Impresión

- Se ocultan cabecera, pie, barras fijas de reserva, formularios, compartir y el aviso de cookies; las tarjetas no se parten (v6.ts, plus.ts, hotel5.ts, CSS15). /how-we-choose tiene botón Imprimir.

## Emojis que quedan en las plantillas (T16.45, inventario)

Sustituirlos por iconos SVG de un sprite es la T16.10; hasta entonces van con `aria-hidden` cuando son decorativos.

- /rome: ★×16 ♛×1 ♡×5 ⚑×1 ✈×3 ✉×1 ✓×11 🎲×1 👍×1 👎×1 👧×1 👨×1 👩×1 📋×1 📍×1 📷×3 📸×1 🔍×1 🗺×3 🚆×3
- /hotel/hotel-elide-rome: ★×3 ♡×1 ⚑×2 ❄×1 🎲×1 📋×1 📍×1 📶×1 🔍×1 🗺×2 🛎×1
- /country/italy: ♡×1 ⚑×1 ✈×1 🎲×1 🔍×1 🗺×2
- /lists/spa: ♡×1 ⚑×1 🎲×1 🔍×1 🗺×2
- /how-we-choose: ♡×1 ⚑×1 🎲×1 🔍×1 🖨×1 🗺×2
- /gyms/rome: ★×11 ♡×1 ⚑×1 🎲×1 🔍×1 🗺×2
- /: ★×18 ♡×4 🎲×1
- /faq: ♡×1 ⚑×1 🎲×1 🔍×1 🗺×2

## Tokens desde la T16 (26-nov-2026, src/seo/t16.ts)

- Color: 84 tokens `--c-*` (familia y luminosidad, por ejemplo `--c-navy`, `--c-coral`, `--c-gray-95`, `--c-black-a20`) con el mismo valor en claro y oscuro; el tema oscuro sigue redefiniendo `--ink`, `--paper`, etc. `tok16()` reescribe el CSS compartido y los bloques `<style>` de cada página: 0 colores hex sueltos en el CSS compartido (antes 206 usos en /rome). Se fundieron 5 tintes casi iguales (#eef2f7 y #eef1f5 en #eef2f8, #9a6f0a en #9a6b00, #0b1122 en #0b1220, #131b27 en #141c28).
- Radios: `--r-1` (3px) a `--r-11` (26px) y `--r-pill` (999px).
- Espaciado (escala 4/8): `--s-1` 4px, `--s-2` 8px, `--s-3` 12px, `--s-4` 16px, `--s-6` 24px, `--s-8` 32px (los `gap` ya usan los tokens).
- Sombras: `--sh-1` a `--sh-4` sustituyen 11 sombras casi iguales; `--shadow` sigue en tarjetas.
- Iconos: un sprite SVG por página (`<symbol id="t3i-*">`, solo los usados) generado en el servidor desde los emojis; mismos dibujos que los iconos t3x del Worker. Quedan ★ y ✓ como tipografía.
- Etiquetas de categoría: Económico blanco sobre verde 5,3:1; Calidad-precio blanco sobre `--c-coral-aa` (#c3304a) 5,5:1; Lujo azul marino sobre dorado claro (más de 8:1).
- Tipografía: Fraunces solo en H1, H2 y el logotipo (h3.serif y las preguntas de FAQ pasan a Inter); H3 fluido 17 a 20 px; párrafos 16 a 17,5 px.
- Estados: hover con brillo, active con 1 px hacia abajo en botones, chips y tarjetas; foco igual que antes.
- Tablas: cabecera fija en escritorio dentro de `.tablewrap` (máximo 78vh); barras de temperatura en las listas de clima.
