# Top3Hotels: comparación compacta y fotos remotas

20 de septiembre de 2026.

## Implementado

- Encabezado, buscador y tarjetas más compactos. Tipografía de sistema, azul propio y coral para la opción central.
- Orden visual: categoría, imagen, nombre, ubicación, puntuación, precio y disponibilidad. Justificación completa accesible en un desplegable.
- Dos adultos y una habitación al inicio. Cambiar habitaciones propone dos adultos por habitación; la cantidad de adultos sigue siendo editable.
- En móvil, fotos junto al contenido y tarjetas compactas sin desplazamiento horizontal. Tres fichas completas pueden requerir desplazamiento vertical: no se oculta información ni se impide ampliar texto.
- Las 54 imágenes ya identificadas se referencian por sus URL originales. No hay imágenes base64 dentro del HTML ni descargas de imágenes durante la generación. El navegador sí obtiene cada imagen cuando la muestra, como en cualquier web.
- Enlace a las fotos del hotel si una URL de imagen falla. Las 2.982 fichas sin imagen identificada siguen enlazando a sus fotos en Booking, sin sustituirlas por fotografías de otro hotel.
- El HTML pasa de aproximadamente 9,27 MB a 3,88 MB. La descarga de las fotos ahora se hace por separado desde los proveedores.

## Completar fotos de los 3.000 hoteles

La integración oficial de Booking es Demand API, endpoint `/accommodations/details`, lista de IDs de hoteles y `extras: ["photos"]`. Devuelve URL de fotos en distintos tamaños. Los 3.000 IDs de propiedad ya están guardados en el catálogo.

Se requiere acceso habilitado a Demand API, un token y el ID de afiliado. El conector de búsqueda disponible en esta sesión no proporciona imágenes ni acceso a ese endpoint. No se ha confirmado acceso a Demand API. La cobertura de todas las fotos sigue pendiente, no completada.

Flujo propuesto para conservar el alojamiento estático: consultar las URL de imágenes durante la preparación local del catálogo; guardar únicamente las URL y su correspondencia con cada hotel; generar HTML; GitHub; sincronización de Lovable; publicar. Ninguna clave se introduce en HTML o GitHub. Esto evita añadir una base de datos o servicio de backend en Lovable.

El generador ya admite `work/booking-remote-photos.json`: claves con la ruta Booking del hotel, valores como lista de objetos `src`, `source`, `credit`, `imageUrl` y `rights`. Debe contener únicamente URL verificadas para esa propiedad. No se inventan rutas de imágenes a partir de IDs de hotel.

Fuentes oficiales:
- https://developers.booking.com/demand/docs/accommodations/look-accommodation-details
- https://developers.booking.com/demand/docs/development-guide/authentication

## Comprobaciones

Validación de las 1.000 ciudades, tres fichas y tres posiciones por ciudad, enlaces Booking, fechas, niños, favoritos y comparación. Prueba añadida: tres habitaciones proponen seis adultos y la modificación manual continúa funcionando. La inspección local file:// fue bloqueada por la política del navegador; la revisión visual se realiza sobre la entrega web autorizada en Lovable.
