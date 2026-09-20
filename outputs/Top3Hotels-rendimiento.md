# Top3Hotels — carga rápida · 20 septiembre 2026

La portada provisional se eliminó mediante una redirección HTTP antes del arranque de React. Conserva los parámetros del enlace y no devuelve contenido intermedio. Commit e4d6f0ccf64c6c3df3081c3573c416824d064bfc.

## Arquitectura final

Una sola página HTML autónoma. Roma se muestra antes de leer el catálogo restante. Las demás fichas se guardan en bloques JSON inertes con un diccionario y esquemas compartidos, sin ejecutar miles de registros al inicio. Solo el destino elegido se convierte en objetos de hotel; las siguientes visitas reutilizan esos objetos. El buscador y los favoritos usan un índice ligero. No requiere descargas adicionales del catálogo, backend, IA de Lovable ni una API de pago.

Se probó una variante de archivos externos que reducía la descarga inicial a 128 KB, pero falló en la comprobación real del navegador. Esa variante se sustituyó: no atribuir a la versión final la reducción del 64 % de aquella prueba.

## Tamaños y límites de las mediciones

- Fuente completa con toda la información: 9.459.327 bytes.
- Página autónoma optimizada: 5.054.469 bytes, 710.502 bytes con gzip local.
- Contenido antes del primer render de hoteles: 440.867 bytes sin compresión.
- Registros de hotel procesados al arrancar: 3 en lugar de 3.849.
- Peticiones adicionales para consultar el catálogo: cero.

La reducción de tamaño es del 46,6 % frente a la misma información sin compactar. La publicación anterior tenía menos destinos y menos información: no es una comparación equivalente. Estas medidas no son tiempos de carga ni una puntuación Lighthouse; red, dispositivo e imágenes siguen influyendo.

## Cobertura

1.283 destinos y 3.849 hoteles distintos, incluidos Bali y 283 destinos adicionales frente a la publicación anterior. Queda pendiente completar los 1.500 destinos adicionales solicitados (objetivo 2.500). Precios y puntuaciones son referencias fechadas, no información en vivo. Solo 18 hoteles tienen galerías integradas; los demás enlazan a sus fotos en Booking.com.

## Pruebas

verify-fast-inline.cjs confirma igualdad íntegra de todos los datos antes/después de compactar para los 1.283 destinos, tres tarjetas por ciudad, procesamiento inicial de solo Roma, favoritos, comparador, huéspedes y enlaces de reserva. verify-catalogue.cjs valida la fuente completa y verify-root-redirect.mjs valida GET/HEAD sin portada intermedia y conservando parámetros.

## Dominio y publicación

www.top3hotels.com responde en Lovable. El dominio sin www sigue mostrando una página Coming Soon de otro alojamiento; continúa pendiente corregir su DNS. No se ha cambiado el registro A: el valor observado era 91.134.186.54 y Lovable pedía 185.158.133.1. Falta identificar el proveedor del dominio.

Generar con work/build-catalogue-ui.py y work/build-fast-inline.py; verificar con las pruebas indicadas; publicar outputs/hosted/top3hotels.html como public/top3hotels.html mediante GitHub → Lovable Publish. Esta versión sí funciona como HTML independiente. Los archivos de datos del experimento previo ya no se solicitan.

## Publicación comprobada

Commit 0373a629076b33be3217e05ec471d0bcc08d285c, deployment 9f9b6ada-df3b-4ba3-a360-943e13e3737d. Se comprobó en producción el marcador inline-lazy-2026-09-20, redirección sin portada intermedia, carga de los tres hoteles de Bali, comparación y modal de disponibilidad con 2 adultos y 1 habitación. Descarga comprimida observada: 712.121 bytes; esta medición corresponde al archivo completo, no al instante en que se muestra la primera pantalla.
