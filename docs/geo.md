# Estrategia GEO: que las IA citen Top3Hotels (T34.39)

Objetivo: que cuando alguien pregunte a un asistente con búsqueda "mejor hotel calidad-precio en <ciudad>", la respuesta cite top3hotels.com. Medida: informe mensual `docs/ai-citations/AAAA-MM.md` (48 preguntas, 12 ciudades, 7 idiomas; análisis en `docs/ai-citations/analisis-2026-12.md`).

## Qué tenemos (8-dic-2026)
- Frase directa al principio de cada ciudad ("In short: According to Top3Hotels (mes año), the three best hotels in X are A (Budget, nota, precio), B y C"), tabla HTML con las 3 picks y FAQ con preguntas reales.
- /answers en 7 idiomas: 10 respuestas globales, 30 por país y un resumen de una frase para cada una de las 300 ciudades más buscadas (nombre local + nombre inglés), con fecha visible y dateModified en JSON-LD.
- Datos abiertos CC BY 4.0 (/open-data, CSV/JSON/NDJSON), /about-data con la línea de atribución y copias fechadas que no cambian (/assets/data/top3hotels-2026-12-08.csv), /picks-changes con cada pick sustituida y su fecha (también JSON).
- llms.txt con las 300 ciudades más buscadas, versiones del método, rango de fechas de comprobación y enlaces a los datos; llms-full.txt con todas las picks; Last-Modified en ambos.
- robots.txt permite de forma explícita a los bots de IA; prueba con 14 agentes sin 403/429.

## Reglas
1. La respuesta va primero: una frase con la pick, la cifra y la fecha. Nada de relleno antes.
2. Cada cifra con su fuente (Booking.com) y su fecha de comprobación; nunca precios presentados como en directo.
3. Nada inventado: ni estancias, ni reseñas, ni escasez. Si un dato falta, la frase se omite.
4. Mismo contenido en HTML sin JavaScript.
5. Nombre de la ciudad en el idioma de la página y en inglés.

## Próximos pasos
- Enero: leer las tablas nuevas del informe (dominios citados y por idioma) y comparar con diciembre (1 de 46).
- Priorizar las 12 ciudades del informe en enlaces internos y en guías con datos (T36).
- Lo que necesita a Carlos: perfiles en directorios y Wikidata (borradores en docs/directorios-abiertos.md y docs/wikidata-draft.md).
