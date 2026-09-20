# Top3Hotels — carga rápida · 20 septiembre 2026

La portada provisional se eliminó mediante una redirección HTTP previa al arranque de React. Conserva los parámetros del enlace y no devuelve contenido intermedio. Commit: e4d6f0ccf64c6c3df3081c3573c416824d064bfc.

La publicación optimizada es c14aad883148dbef14f9853b37848f7dfb160918. El archivo web incorpora Roma, el buscador de todos los destinos y un índice ligero de favoritos. Los detalles restantes están en 64 archivos JSON estáticos con nombres derivados del contenido. Se descargan por grupo solo al elegir otro destino. Las visitas repetidas usan la memoria de la página y la caché HTTP disponible. No hay backend nuevo ni llamadas a la IA de Lovable.

El HTML independiente conserva todo el catálogo y sigue funcionando localmente. No sustituirlo por outputs/hosted/top3hotels.html para uso sin servidor: esa variante necesita sus archivos /data.

## Tamaños

- HTML independiente actualizado: 9.459.327 bytes.
- Entrada web optimizada: 498.194 bytes; gzip local: 127.691 bytes.
- Archivo de grupo más grande: 17.779 bytes con gzip local.
- Anterior entrada pública: 3.877.105 bytes; descarga observada con compresión: 356.194 bytes.
- No equivalen a una puntuación Lighthouse ni garantizan el mismo tiempo en todos los dispositivos.

Verificación pública: descarga inicial comprimida de 127.718 bytes frente a 356.194 bytes anteriores (64,1 % menos). Se comprobó la redirección de www y el marcador de la versión rápida en producción. El dominio sin www continúa mostrando «Coming Soon» y «under construction».

## Cobertura y límites

1.283 destinos y 3.849 hoteles distintos. Incluye Bali y 283 destinos adicionales respecto de la publicación anterior. Sigue pendiente completar los 1.500 destinos adicionales pedidos (objetivo 2.500); no se anuncia como completo. Puntuaciones y precios siguen siendo referencias fechadas, no cotizaciones en vivo. Solo 18 hoteles disponen de galerías integradas; los demás enlazan a sus fotos en Booking.com.

## Validación

- verify-catalogue.cjs: los 1.283 destinos, tres hoteles y tres pines, precios, enlaces, huéspedes, fechas, favoritos persistentes, comparador.
- verify-fast.cjs: todos los destinos cargan desde los archivos publicados; cero peticiones al catálogo para Roma; caché; selección rápida sin respuestas obsoletas; recuperación ante fallo de red y reintento; favoritos.
- verify-root-redirect.mjs: GET/HEAD, parámetros conservados y cuerpo vacío.

## Dominio

www.top3hotels.com responde en Lovable. El dominio sin www tenía el registro A 91.134.186.54 y requería cambiarlo a 185.158.133.1, según la configuración comprobada de Lovable. No se ha modificado el DNS ni se dispone del proveedor del dominio. No atribuir esta portada de otro alojamiento a caché sin comprobar DNS.

## Reproducción

Ejecutar work/release-2500.py, work/build-catalogue-ui.py, work/build-fast-hosted.py y las tres pruebas. Publicar outputs/hosted/top3hotels.html en public/top3hotels.html y todos los archivos de outputs/hosted/data en public/data. Conservar los archivos antiguos con nombres de contenido para que pestañas abiertas antes de una actualización sigan funcionando. Subir por GitHub y usar exclusivamente Publish en Lovable.
