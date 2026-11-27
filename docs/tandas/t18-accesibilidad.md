# Tanda 18: pruebas de accesibilidad (27-nov-2026, ejecución programada de las 01:15)

Servidor local del origen (dist/_worker.js) en :8787. Datos crudos: `docs/tandas/t18-a11y.json`. Capturas: `docs/tandas/t18-capturas/`.

## Cómo repetirlo
- `NODE_PATH=$(npm root -g):<carpeta con axe-core> node tools/t18/a18_check.cjs [base] > docs/tandas/t18-a11y.json`
- `NODE_PATH=$(npm root -g) node tools/t18/contrast_photo.cjs [base]` (contraste de etiquetas sobre foto, claro y oscuro)
- `NODE_PATH=$(npm root -g) node tools/t19/search_check.cjs [base]` (30 consultas del buscador)
- También sigue valiendo `tools/t17/a11y_audit.cjs` (24 páginas, axe con best-practice) y el CI semanal `.github/workflows/a11y-weekly.yml`.

## Resultados
| Prueba | Resultado |
|---|---|
| axe-core 4.10, reglas WCAG 2.0/2.1/2.2 A y AA con target-size, 27 páginas en 7 idiomas | 0 fallos (antes de la tanda: 1, nested-interactive en el mapa de /regions/tuscany) |
| axe con best-practice, 24 páginas (a11y_audit.cjs) | 0 fallos |
| Reflow a 320 px CSS (= 400 % de zoom a 1.280 px), 6 plantillas | sin scroll horizontal (antes /es/rome medía 377 px) |
| Espaciado de texto WCAG 1.4.12, 6 plantillas | sin scroll ni cortes (antes /rome 330, /es/rome 455, /contact 366 px) |
| Contenido que solo sale al pasar el ratón | 0 reglas en 27 páginas |
| Enlaces con texto genérico | 0 (se nombró el "→" de /accessibility) |
| Orden de lectura frente a orden visual (/rome, escritorio y móvil) | 0 inversiones en 32 encabezados |
| Foco en modo oscuro | contorno de 3 px rgb(255,77,100), 5,6:1 |
| Contraste sobre foto | Económico 5,26; Best Value 5,47; nota y precio 16,15; Lujo azul sobre dorado; etiqueta de ficha en oscuro corregida (de 1,01 a unos 11) |
| Errores de consola | 0 en 27 páginas y en 8 herramientas |

## Recorridos solo con teclado (T18.15)
1. Buscar: `/` abre el buscador con el foco en el campo; Tab y Shift+Tab se quedan dentro; Escape lo cierra; escribir "paris" y Enter lleva a /paris.
2. Elegir: el primer enlace a Booking de /rome ("See price on Booking.com: Hotel Elide, 3 stars, Budget") está a 24 Tab.
3. Guardar: Enter en el corazón deja aria-pressed=true y la región en vivo dice "Saved" (7 idiomas).
4. Comparar: el enlace "Compare" está a 32 Tab.
5. Ir a Booking desde la ficha: a 22 Tab; Enter abre Booking en pestaña nueva.
Selector de fechas: Enter lo abre con el foco dentro, Tab queda dentro, Escape lo cierra y el foco vuelve al botón.

## Qué cambió en el código
- `src/seo/t18.ts`: `a11y18()` en el cuerpo de todas las páginas del origen (precio "por noche", nota "8,1 de 10", estrellas en el idioma de la página, abbr de km y min, tabla oculta en cada gráfico, title y desc en mapas de país, mapas con enlaces como group, flechas del visor con nombre, fechas sin autocompletar); `JS18` (región role status, foco atrapado y devuelto en diálogos modales, Escape en el buscador, errores de formulario con aria-invalid y aria-describedby, banner de cookies como región tras el salto); `CSS18` (subrayado en párrafos, foco en oscuro, chips, notas a 14 px, reflow).
- `src/seo/t19.ts`: /tools en 7 idiomas y la sección de pruebas fechadas de /accessibility.
- `src/seo/plus.ts`: el buscador entiende ø, æ, ß y ł y los nombres Praha, Beograd y București.

## Pendiente
- Worker top3-live (portada, ciudades nuevas, aeropuertos, barrios): mismas comprobaciones cuando claude-ops esté al alcance.
- Media kit PDF sin etiquetar (Tagged: no).
- Lang en fragmentos en otro idioma: no se marcan nombres propios (exentos por WCAG 3.1.2).
