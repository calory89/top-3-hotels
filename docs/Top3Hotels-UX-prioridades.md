# Top3Hotels: prioridades de UX · 21 septiembre 2026

Una puntuación 100/100 no se puede demostrar por apariencia. La calidad se comprueba con viajeros que encuentran, comparan y eligen una opción sin errores ni sorpresas. Orden recomendado por impacto en la decisión y la confianza.

| Prioridad | Mejora concreta | Cómo comprobar que está resuelta |
|---|---|---|
| 1 | Fotos reales de habitación, baño y zonas comunes para cada hotel | Cada tarjeta tiene una galería atribuida del hotel correcto, sin fotos genéricas ni enlaces rotos. |
| 2 | Precio actual para fechas y huéspedes elegidos | Al cambiar fechas se actualiza la cotización, con hora de consulta y proveedor. |
| 3 | Precio total transparente | Total de la estancia, moneda, impuestos y suplementos identificados antes de continuar. |
| 4 | Disponibilidad real y alternativa cuando se agota | Los tres hoteles admiten la estancia; una opción agotada se sustituye con explicación. |
| 5 | Cancelación y pago de la tarifa concreta | Se entiende hasta cuándo cancelar, qué se paga y cuándo, sin inferirlo del hotel. |
| 6 | Habitación concreta y ocupación | Tipo de cama, habitación, desayuno y fotos corresponden a la tarifa ofertada. |
| 7 | Niños y accesibilidad verificados | Los requisitos afectan a opciones compatibles, con edades y necesidades confirmadas, no simples notas. |
| 8 | Selección editorial explicable | Por qué está entre los tres, para quién es adecuada y qué compromisos tiene; muestra, fecha y fuentes visibles. |
| 9 | Ubicación útil | Barrio, playa/transporte y tiempos de trayecto verificados, no distancias inventadas. |
| 10 | Comparación móvil sin memorizar tarjetas | Vista compacta simultánea de precio total, ubicación, ventajas y cancelación; lectura completa opcional. |
| 11 | Home con una jerarquía clara | En cinco segundos el viajero identifica qué ofrece la web y dónde elegir destino. |
| 12 | Buscador tolerante | Reconoce nombres locales, acentos, regiones, errores comunes y ciudades homónimas; muestra país. |
| 13 | Mapa real de tres hoteles | Pines sobre calles, barrios y transporte, sincronizados con las tarjetas; no solo esquema. |
| 14 | Enlace compartible del viaje | Abre la misma ciudad, fechas y ocupación; compartir no exige copiar todo el texto. |
| 15 | Favoritos recuperables | Conserva el viaje al volver y permite recuperación voluntaria entre dispositivos, sin exigir registro para buscar. |
| 16 | Idioma y moneda consistentes | Español e inglés completos y monedas con conversión fechada; nunca una conversión inventada. |
| 17 | Accesibilidad comprobada | Navegación completa con teclado y lector de pantalla, foco visible, contraste y controles táctiles cómodos. |
| 18 | Rapidez medida en móviles reales | Medir LCP, INP y CLS en percentil 75; fotos dimensionadas y carga estable, no solo tamaño del HTML. |
| 19 | Continuidad al reservar | Fechas, ocupación y hotel se conservan al abrir el proveedor; el retorno no borra el viaje. |
| 20 | Pruebas con viajeros y corrección de errores | Medir tiempo hasta elegir, errores y abandonos; opción sencilla para reportar datos incorrectos. |

## Cambios de esta entrega

La raíz / sirve la página directamente con HTTP 200; /top3hotels.html pasa a ser una ruta antigua que redirige hacia /. Se preservan los parámetros. Canonical en https://www.top3hotels.com/.

Home renovada: titular editorial, azul y coral consistentes, búsqueda con destino/fechas/huéspedes agrupados, fotos mayores, tarjetas más legibles, precio destacado y explicación desplegable. Se conservan 1.283 destinos, 3.849 hoteles y las funciones existentes. En móvil se añade un resumen simultáneo de los tres hoteles, precio de referencia y puntuación, con acceso a cada ficha.

Los puntos 1–7 necesitan información real del proveedor y verificación de condiciones. No se han activado APIs de pago, backend ni IA de Lovable. No presentar los precios de referencia como actuales ni el catálogo como revisión editorial presencial.

## Fuentes técnicas

- Vite permite importar HTML como texto mediante ?raw: https://vite.dev/guide/assets.html#importing-asset-as-string
- Métricas de experiencia: https://web.dev/articles/vitals
- Tamaño de controles y excepciones en WCAG 2.2: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html

## Validación realizada

La raíz devuelve HTTP 200 sin Location. La ruta antigua devuelve HTTP 301 hacia / y conserva los parámetros. Se probaron 1.283 destinos contra la fuente completa, sin pérdida de datos. En el navegador se verificaron la carga de Bali, el resumen móvil de los tres hoteles y el cambio de 2 habitaciones a 4 adultos. En la vista móvil probada no hubo desbordamiento horizontal (375 píxeles de contenido y de anchura). El ajuste final elimina la animación de entrada para que las tarjetas aparezcan sin desvanecimiento.
