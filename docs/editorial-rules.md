# Top3Hotels: reglas editoriales permanentes (T15.50, 26-nov-2026)

Valen para todo el sitio, en los 7 idiomas, y para cualquier sesión que toque textos o datos.

1. **Tres hoteles por ciudad, siempre las mismas reglas.** Económico, calidad-precio y lujo, en ese orden. Fórmulas en /methodology-data; reglas en /how-we-choose. El lujo es un cinco estrellas si la ciudad lo tiene; si no, un cuatro estrellas con 8,5 o más, señalado como alternativa.
2. **Nada inventado.** Ni datos, ni estancias, ni reseñas, ni testimonios. Las notas, reseñas, estrellas y precios salen de Booking.com con su fecha. Las citas de huéspedes llevan su fuente (Booking.com).
3. **No nos hemos alojado** (salvo la estancia grabada de Odense). Ningún texto dice "probamos", "dormimos" ni "nuestra opinión sincera". La palabra "review" solo para reseñas de huéspedes.
4. **Precios de referencia, no ofertas.** Siempre con unidades (por noche, 2 adultos, 1 habitación) y la fecha del chequeo. Nunca "precio de hoy", "mejor precio garantizado" ni escasez ("quedan 2 habitaciones", "reserva ya").
5. **Independencia.** Las comisiones nunca cambian la elección, el orden ni el texto. Ningún hotel paga por entrar o subir. Los contenidos patrocinados se marcan.
6. **IA.** Las elecciones las hacen las reglas, no una IA. Los textos redactados con IA pasan el filtro (hpCleanContent) y nunca llevan cifras que no salgan de los datos.
7. **Tono neutro.** Sin superlativos sin dato ("increíble", "perfecto"); si hay adjetivo, que vaya con su cifra.
8. **Formato.** Sin rayas largas; números y fechas en el formato del idioma; ciudad siempre con país en las respuestas citables.
9. **Errores.** Se corrigen y se anotan en /corrections (fecha, página, qué cambió) y, si afectan al método o a los datos, en /changelog.
10. **Privacidad y contacto.** Nunca el teléfono de Carlos ni credenciales en textos o commits.

## Plantilla de contenido de una ciudad (T23.41, 7-dic-2026)
Orden de los bloques de la página de ciudad (función cityPage del origen) y de dónde sale cada dato. Ningún bloque se pinta si falta su dato.
1. Migas, homónimas, cabecera con foto de Wikimedia Commons (alt "Ciudad, País (Wikimedia Commons)"), H1 y respuesta. En las ciudades héroe con una consulta de GSC usable, la respuesta empieza con las palabras del buscador y nombra la elección calidad-precio y las otras dos en 2 frases (src/seo/t22.ts).
2. Línea de fecha ("Actualizado <fecha>", igual al lastmod del sitemap) y tiempo de lectura (220 palabras por minuto).
3. Párrafo citable "En pocas palabras", "De un vistazo" (en héroes "Respuesta rápida", justo tras la cabecera) y cómo elegimos (cuántos hoteles devolvió Booking.com).
4. Tarjetas: nota y reseñas de Booking.com, precio de referencia con su fecha, distancia al centro en línea recta, aeropuerto (OurAirports), estación (Wikidata), minutos a pie a lugares de la ciudad.
5. Dónde alojarse (barrio de cada hotel según Booking.com), para quién es cada una, precio por tipo con fecha, "<ciudad> en contexto" (src/seo/t23.ts: media de las 3 frente a la mediana de las ciudades del país, ciudad a menos de 100 km cuyo Económico cuesta al menos un 15 % menos, web oficial de Wikidata P856 comprobada), servicios solo con etiquetas de Booking.com, coche y familias solo si alguna elección lo lista.
6. Mapa (en héroes también un SVG estático con las 3 y el centro), tabla comparativa con gráfico, FAQ con datos (en héroes, la pregunta del buscador primero), eventos, ciudades parecidas, siguiente paso, método y fuentes.
Comprobación: tools/t23/check23.py (300 ciudades) y tools/t22/check22.py (héroes, 7 idiomas). Párrafos de menos de 90 palabras y listas con ul.
