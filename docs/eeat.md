# E-E-A-T en Top3Hotels (T35, 8-dic-2026)

Qué hace que el sitio sea de fiar y dónde está cada cosa. Regla general: solo hechos comprobables; nada de testimonios, menciones o premios inventados.

## Páginas de confianza (todas enlazadas desde /trust, y /trust desde el pie de cada página del origen)
| Página | Qué demuestra |
|---|---|
| /about, /about/carlos-de-ory | Quién está detrás (Equinox Investment Group LLC, fundador) |
| /how-we-choose, /methodology-data | Reglas y fórmulas públicas, ejemplo con Roma |
| /why-not-listed | Por qué un hotel no sale, regla del Lujo (5 estrellas; si no hay, 4 estrellas 8,5+ etiquetado), frecuencia |
| /how-we-check-prices | Precio de referencia fechado (2 adultos, 2 noches), tipos BCE, por qué cambia |
| /data-quality (+ /data/data-quality.json) | Hoteles comparados por ciudad y antigüedad de las comprobaciones (aviso >60 días) |
| /sources, /licenses, /photo-policy | Fuentes de datos, licencias de software y fuentes tipográficas, fotos |
| /affiliate-disclosure, /editorial-policy | Cómo se gana dinero y que no cambia la elección |
| /corrections, /known-issues, /picks-changes, /changelog | Errores corregidos, errores conocidos, cambios de hoteles y de método |
| /for-hotels, /contact | Cómo pide un hotel una corrección |
| /privacy, /cookies, /terms, /imprint, /accessibility | Legales y accesibilidad |
| /reports/hotel-prices-by-country | Estudio trimestral propio (Q4 2026; siguiente Q1 2027) |

## Reglas
- Testimonios (T35.16): no se publican. Solo se podrían citar opiniones reales, con permiso escrito y fecha; hoy no hay ninguna.
- Premios y menciones (T35.15): no hay página porque no hay menciones reales verificadas. Si sale una, va con enlace a la fuente y fecha.
- Logos de fuentes (T35.41): sin permiso no se usan logos; las fuentes se nombran en texto.
- Checkout (T35.19): no aplica; la reserva ocurre en Booking.com. Las tarjetas llevan a Booking.com sin fechas y lo dicen.
- Autoría (T35.27): guías firmadas por la marca (Top3Hotels), no por personas inventadas. Firma personal solo la de Carlos y solo donde él lo apruebe.
- Afirmaciones absolutas (T35.28): "el mejor" solo como nombre de categoría con regla pública (Best Value) o con el dato al lado. tools/t35/trust_check.py busca "guaranteed lowest", "#1 hotel", etc.
- Marca (T35.44): "Top3Hotels" en textos; "Top 3 Hotels" solo como frase descriptiva ("Top 3 Hotels in Every City"). "Booking.com" con mayúscula en textos; dominios en minúscula solo en listas de fuentes.
- Datos antiguos (T35.34): si la comprobación guardada tiene más de 60 días, se muestra la fecha y nunca se presenta como precio actual; /data-quality cuenta cuántas ciudades lo están.
- Fotos (T35.35): fotos de hotel servidas desde Booking.com, fotos de ciudad de Wikimedia Commons con crédito (/photo-policy).

## Comprobación
`python3 tools/t35/trust_check.py http://localhost:8787 150 out.json`: divulgación de afiliación, fecha del pie, enlace a accesibilidad y a /trust, favicon, año del copyright, marca, Booking.com, afirmaciones absolutas y rayas largas.

## Lo que depende del Worker top3-live (W)
- Organization JSON-LD sin `contactPoint` (añadir `{"@type":"ContactPoint","contactType":"customer support","url":"https://www.top3hotels.com/contact"}`), y su descripción dice "live rates".
- /faq en vivo dice "more than 1,000 destinations in 147 countries" (el origen tiene 1.295 ciudades y la portada cuenta 2.788 en 121 países).
- Resumen de /how-we-choose en vivo dice "LiteAPI live rates" mientras el resto dice precios de referencia de Booking.com: unificar.
- Portada sin enlace a /trust ni a /accessibility en el pie (la sirve el Worker).
- HSTS `max-age=15552000` sin `includeSubDomains`: decisión de Carlos (afecta a todos los subdominios).
