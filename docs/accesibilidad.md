# Accesibilidad de Top3Hotels (origen)

Última revisión: 8-dic-2026 (tanda 37). Declaración pública: /accessibility (7 idiomas, con las pruebas fechadas).

## Qué se comprueba y cómo repetirlo
| Qué | Herramienta | Resultado 8-dic |
|---|---|---|
| axe-core 4.10 (WCAG 2.0/2.1/2.2 A y AA + best practice, target-size) en 10 plantillas × en/es/de | `node tools/t37/a11y37.cjs [base] [capturas] > informe.json` | 0 incumplimientos en 30 páginas |
| Contraste en modo oscuro (axe color-contrast) | a11y37.cjs (`dark`) | 0 (la copia de la portada del origen tenía 54 nodos: corregido con `#t37dark`) |
| Teclado: 40 paradas de Tab por página, visibles, con foco y sin trampas | a11y37.cjs (`kb`) | 30 páginas sin fallos |
| Tareas solo con teclado (buscar, Booking, guardar, ficha) | `node tools/t37/kbflow37.cjs` | ok en en/es/de (docs/tandas/t37-teclado.json) |
| Zoom 200 % (640 px CSS) | a11y37.cjs (`zoom200`) | sin scroll horizontal (la portada tenía 2 px de más) |
| Movimiento reducido | a11y37.cjs (`reducedMotion`) | 0 animaciones largas con `prefers-reduced-motion` |
| Alto contraste de Windows (forced-colors) | a11y37.cjs + capturas | foco de 3 px con color del sistema |
| Orden de lectura (árbol de accesibilidad) | `node tools/t37/order37.cjs` | h1 primero, picks en orden, enlaces a Booking con nombre del hotel |
| Estático: lang, saltar al contenido, encabezados, landmarks, tablas, tabindex, autoplay, rayas, dobles espacios, títulos | `python3 tools/t37/a11y_lint.py` | 106 páginas, solo queda el nombre real de un hotel con "guaranteed" |
| Ortografía (hunspell, 7 idiomas, 100 páginas por idioma) | `python3 tools/t37/spell37.py` | docs/tandas/t37-ortografia.md |
| Presupuesto de errores semanal | `.github/workflows/a11y-weekly.yml` + `tools/t37/budget37.py` | falla si hay serio/crítico, >5 moderados, zoom, trampa, foco sin anillo, contraste oscuro o error de formulario sin texto |

## Reglas para código nuevo
- Cada página: un `h1`, sin saltos de nivel, `header/main/footer/nav`, un solo enlace "saltar al contenido" a `#main`.
- Objetivos táctiles de 24 px como mínimo (44 px si están solos en móvil); los enlaces dentro de un párrafo quedan exentos.
- Iconos decorativos con `aria-hidden="true"`; botones de icono con `aria-label` que nombre el objeto ("Mapa: Hotel Elide", "Copiar enlace de Booking.com: Hotel Elide").
- Dos landmarks no comparten nombre (las tablas desplazables se llaman como su sección).
- Texto de otra lengua dentro de la página con `lang` (temas de huéspedes de Booking, datos de piscinas y gimnasios, guías solo en inglés).
- Errores de formulario: JS37 (src/seo/t37.ts) pone el mensaje en el idioma de la página bajo el campo, con `aria-invalid` y `aria-describedby`.
- Animaciones solo dentro de `@media (prefers-reduced-motion:no-preference)`; nada parpadea más de 3 veces por segundo.
- PDF públicos etiquetados: el media kit se rehace con `node tools/t37/mediakit_pdf.cjs` (PDF etiquetado de Chromium con idioma y esquema).

## Pendiente (Worker top3-live, W)
La portada, las ciudades nuevas, aeropuertos y barrios las pinta el Worker: mismas comprobaciones cuando claude-ops esté al alcance (contraste en modo oscuro de la portada, "Honest about stays", objetivos de 24 px).
