# Top3Hotels — entrega de revisión

Actualización: 20 de septiembre de 2026. Trabajo realizado sin utilizar Lovable.

## Qué contiene esta entrega

Un HTML independiente, un catálogo de 1.000 ciudades con tres hoteles preseleccionados por ciudad y una auditoría de las 3.000 fichas. Los nombres, puntuaciones, reseñas, categorías de estrellas, ubicaciones y tarifas proceden de respuestas de Booking.com guardadas durante esta sesión. No son datos ficticios.

**Esto es una preselección reproducible sobre una muestra del proveedor. No acredita que se hayan comparado todos los hoteles de cada ciudad ni que estos sean los tres mejores en términos absolutos. La revisión editorial final de las 1.000 selecciones está pendiente.**

La web funciona localmente sin servidor. Las consultas externas, las reservas y los mapas de calles requieren conexión. Cambiar de ciudad muestra tres fichas precargadas sin pulsar buscar.

## Archivos

- `top3hotels-index.html`: interfaz para abrir y revisar en el navegador.
- `top3hotels-catalogue.json`: catálogo estructurado, con fuente y condiciones del precio.
- `top3hotels-source-audit.csv`: 3.000 filas para revisar en una hoja de cálculo.
- `top3hotels-reference-snapshots.jsonl`: respuestas originales del proveedor para las ciudades incluidas; permite contrastar las selecciones con la muestra recibida.
- `Top3Hotels-documentacion.md`: criterios, alcance, prioridades y pendientes.
- `top3hotels-validation.txt`: comprobaciones ejecutadas y cobertura final de fotografías.

## Condiciones de todas las tarifas

Referencia común: entrada el **10 de noviembre de 2026**, salida el **12 de noviembre de 2026**, **dos adultos, una habitación, dos noches**, moneda **EUR**, mercado de consulta **España**. Es un supuesto editorial para comparar; no representa un viaje ni una localización del usuario.

La tarifa por noche se calcula dividiendo el importe `price.book` devuelto por Booking.com entre dos. La tarjeta redondea esa media al euro y conserva el total con dos decimales. No es una cotización independiente para cada noche: ambas noches pueden tener tarifas diferentes. No se inventa un desglose que el proveedor no ha entregado.

El importe mostrado por el proveedor incorpora los cargos que debe incluir para el mercado consultado. Pueden existir otros impuestos o cargos pagaderos en destino; el usuario debe comprobar el desglose final, las condiciones y la habitación antes de reservar. No se afirma que incluya desayuno, cancelación gratuita o una habitación específica cuando la respuesta no lo demuestra.

Puntuaciones y reseñas son **instantáneas consultadas el 19 o el 20 de septiembre de 2026, según la ficha**. No se actualizan mientras el HTML permanece abierto. Elegir nuevas fechas no recalcula ni transforma una tarifa de referencia en una oferta para esas fechas. El enlace a Booking.com transmite las dos fechas elegidas; sin fechas completas, no envía las fechas editoriales como si fueran la elección del usuario.

## Cómo se seleccionaron los tres hoteles

1. Consultas por destino con valoración mínima de 8. En la ampliación, si la primera muestra no contiene un cinco estrellas elegible, se hace una segunda consulta de cuatro y cinco estrellas con las mismas condiciones de estancia. Se conservan las respuestas originales y los filtros de cada consulta.
2. Se combinan los resultados, se eliminan duplicados por identificador de Booking.com y se comprueba ciudad y país. Se admiten equivalencias de nombre explícitas, como Heraklio/Heraklion; no se añaden automáticamente municipios cercanos.
3. Para ser elegible, una ficha necesita identificador, enlace, coordenadas, precio positivo en EUR, puntuación de al menos 8/10, al menos 50 reseñas y recepción de 24 horas declarada por el proveedor. Se excluyen nombres que identifican hostels, hostales, guesthouses, homestays, campings o dormitorios. El filtro del proveedor y estos controles no sustituyen una auditoría individual de la tipología del alojamiento.
4. **Luxury:** se prioriza un cinco estrellas y se elige el de mayor puntuación ajustada por volumen de reseñas. Si no hay uno elegible, se admite un cuatro estrellas con nota mínima de 8,5; la tarjeta lo identifica como alternativa superior de cuatro estrellas. No se le atribuyen cinco estrellas. Esta excepción se aplica a 364 de las 1.000 ciudades.
5. **Budget:** el precio total más bajo entre los candidatos restantes de hasta cuatro estrellas.
6. **Best Value:** entre las opciones restantes de hasta cuatro estrellas, se equilibra la puntuación ajustada y el precio. Las tres fichas siempre corresponden a hoteles distintos.

La puntuación ajustada es `(nota × reseñas + 8 × 100) / (reseñas + 100)`. El criterio de Best Value es esa puntuación menos `0,35 × ln(precio / precio_budget)`. El peso de 100 reseñas y el coeficiente 0,35 son decisiones de esta primera versión, no estándares de Booking.com ni resultados de un estudio con viajeros.

Se muestra cuántos candidatos elegibles sustentan cada selección. La búsqueda no es exhaustiva, está condicionada por la disponibilidad de una estancia concreta y puede favorecer opciones económicas o con más reseñas. No se ha realizado una comparación independiente de limpieza, ruido, ubicación para cada tipo de viaje, accesibilidad física de cada habitación ni calidad del servicio.

Las estrellas se muestran con el tipo de clasificación recibido: oficial, declarada por el alojamiento o estimada por el proveedor. Las estrellas no son la puntuación de los huéspedes.

## Fotografías y fuentes

Roma, París, Londres, Barcelona, Tokio y Dubái tienen tres fotos de referencia por hotel: 54 fotos en 18 fichas, con sus fuentes accesibles desde la ficha. Las otras 2.982 fichas todavía no tienen galería integrada. La cobertura exacta se registra en el CSV y en el informe de validación. **Las galerías de los otros hoteles no están completadas:** las fichas sin imágenes ofrecen un enlace explícito a las fotos del hotel en Booking.com. No utilizan fotografías de otro hotel para rellenar el espacio.

Las fotografías incorporadas se descargan en el HTML para la revisión local, con atribución de origen. La atribución no acredita una licencia de reutilización comercial. Antes de publicar, deben sustituirse o confirmarse mediante un contrato de imágenes del proveedor o autorización de los titulares. La fotografía de inspiración de la cabecera identifica Hotel de Russie, Roma, y no se presenta como uno de los tres hoteles seleccionados.

Durante la investigación también se consultaron guías de Wikivoyage. Su texto no se utiliza como fuente de las puntuaciones ni de las tarifas de este catálogo y sus candidatos no se presentan como hoteles verificados. Las peticiones se detuvieron cuando esa fuente limitó el acceso. Su material textual tiene [licencia CC BY-SA 4.0](https://en.wikivoyage.org/wiki/Wikivoyage:Copyleft); una futura reutilización requeriría conservar la atribución y cumplir esa licencia.

## Diseño y funcionamiento

Dirección editorial: fondo claro, azul profundo para acciones y puntuaciones, coral como acento, títulos con serif, más espacio y tarjetas con jerarquía legible. Las fotografías disponibles tienen deslizamiento táctil y controles de teclado. Se evita simular urgencia, disponibilidad en directo o comparaciones de precio no demostradas.

La búsqueda admite nombres de ciudad y país, acentos, navegación con flechas, selección con Intro y cierre con Escape. Se incluyen etiquetas de campos, estado anunciado para lectores de pantalla, validación de fechas, foco visible, movimiento reducido y adaptación a pantallas pequeñas. Las tres ubicaciones se dibujan con sus coordenadas en un esquema; no es un mapa de calles y no permite inferir tiempos o distancias. Cada ubicación abre un mapa externo.

## Diez mejoras, por prioridad

| Prioridad | Mejora | Qué cambia para el viajero |
|---|---|---|
| 1 | Completar y autorizar las galerías de los 3.000 hoteles | Tres o más fotos reales, distintas y actualizadas por ficha, incluyendo habitación y baño. |
| 2 | Cotizar según fechas, adultos, niños y habitaciones | Ver el precio de su estancia y su disponibilidad, con total e impuestos claramente desglosados. |
| 3 | Revisión editorial de cada selección y sustitución de hoteles | Recibir tres recomendaciones defendibles, con ubicación, limpieza y servicio comprobados. |
| 4 | Mostrar cancelación, desayuno, prepago y habitación cotizada | Comparar lo que realmente se reserva y evitar sorpresas al salir de la web. |
| 5 | Elegir propósito de viaje y requisitos esenciales | Afinar los tres resultados para familias, parejas, trabajo o movilidad reducida sin abrir una lista interminable. |
| 6 | Mapa de calles, barrios y trayectos verificados | Entender dónde se alojará y cuánto tardará en llegar a los lugares que le interesan. |
| 7 | Guardar y compartir una selección | Favoritos locales ya disponibles; pendiente compartir y sincronizar entre dispositivos. |
| 8 | Idioma y moneda elegibles | Leer y comparar cómodamente, indicando si existe conversión y su fecha. |
| 9 | Resumen compacto para móvil y comparación de los tres | Comparador básico ya disponible para precio, reseñas, zona y atributos; faltan condiciones de oferta en directo. |
| 10 | Rendimiento y seguimiento de errores del recorrido | Cargar rápido, detectar enlaces rotos y medir abandonos antes de ampliar tráfico. |

## Antes de publicar para una audiencia grande

Este archivo no ha pasado una prueba de carga de diez millones de usuarios. La cifra de usuarios tampoco se ha verificado. El catálogo estático puede distribuirse con una CDN, pero las cotizaciones requieren una integración autorizada, caché y controles de disponibilidad y errores. Las credenciales deben permanecer en el servidor, nunca dentro del HTML.

Para una integración propia con Booking.com deben comprobarse los [requisitos de acceso a Demand API](https://developers.booking.com/demand/docs/getting-started/prerequisites) y el contrato aplicable a contenido, imágenes y enlaces. El conector empleado para esta investigación no convierte automáticamente el archivo local en una integración de producción. Se conservan los enlaces entregados por el proveedor; no se ha comprobado que sus parámetros de afiliación estén asociados a una cuenta del usuario.

Pendientes de lanzamiento: derechos de imágenes y datos, revisión editorial de todas las fichas, cotización real por estancia, prueba visual en navegadores y dispositivos, prueba con lectores de pantalla, pruebas de rendimiento y carga, caducidad de tarifas y puntuaciones, y seguimiento de errores. No se declara esta entrega lista para producción.

## Ampliación y herramientas de decisión

Esta actualización pasa de 500 a 560 ciudades y de 1.500 a 1.680 hoteles. Se consultaron 67 destinos adicionales y se incorporaron también cuatro selecciones válidas que quedaban fuera del límite anterior. De 635 destinos investigados, 75 siguen sin una selección que cumpla los criterios.

Se añaden un comparador de tres hoteles y favoritos locales. Los favoritos se guardan solo en este navegador cuando permite almacenamiento; si no, se avisa de que duran únicamente durante la sesión. No requieren cuenta ni se envían a un servidor. El comparador muestra referencias para la misma estancia y no inventa nuevas cotizaciones.

La valoración razonada y las diez prioridades de funcionalidad y diseño están en `Top3Hotels-plan-10-de-10.md`.

## Actualización del 20 de septiembre

La versión actual contiene 1.000 ciudades y 3.000 hoteles distintos. Se incorporan ocupación con edades infantiles, habitaciones, resumen para compartir y recorrido externo entre los tres hoteles. Los requisitos se registran como notas para confirmar, no como filtros certificados. Ver `Top3Hotels-criterios-100.md` para el alcance y las pruebas pendientes. Las galerías integradas siguen cubriendo 18 hoteles y faltan en 2.982 fichas.

## Entrega de 1.000 ciudades

Se añaden 415 ciudades y 1.245 hoteles. La entrega contiene exactamente 1.000 ciudades y 3.000 hoteles distintos, conservando las 585 ciudades de la versión anterior. El manifiesto `work/release-1000-city-ids.json` permite reproducir la selección. Hay 364 alternativas superiores de cuatro estrellas en la categoría Luxury, identificadas como tales. La cobertura fotográfica integrada sigue siendo de 54 imágenes en 18 hoteles; 2982 fichas enlazan a fotografías externas. Las nuevas consultas son del 20 de septiembre de 2026. Esta ampliación no convierte las tarifas guardadas en precios en directo.
