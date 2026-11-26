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
