# Análisis de citas de IA, diciembre 2026 (T34.1, T34.10, T34.35, T34.36, T34.40)

Fuente: `docs/ai-citations/2026-11.md` y `2026-12.md` (claude-haiku-5-5 con búsqueda web, 2 búsquedas como máximo por pregunta). Sin datos inventados: solo lo que dicen esos dos informes y pruebas propias del 8-dic.

## Antes y después (T34.40)

| Mes | Preguntas | Respondidas | Citan top3hotels.com | Nombran una pick nuestra |
|---|---|---|---|---|
| 2026-11 | 24 (solo inglés) | 24 | 1 (Budapest) | 0 |
| 2026-12 | 48 (inglés + 1 idioma por ciudad) | 46 (2 saltadas por tope de gasto) | 1 (Budapest, en) | 1 (B&B HOTEL Madrid Centro Puerta del Sol, pt, sin citarnos) |

Los cambios de T34 (resúmenes por ciudad en /answers en 7 idiomas, /about-data, llms.txt con las 300 ciudades) se publican el 8-dic: el informe de enero (workflow ai-citations-monthly, día 3) es la primera medida "después".

## Por idioma (T34.36), diciembre

| Idioma | Respuestas | Nos citan |
|---|---|---|
| en | 24 | 1 |
| es | 4 | 0 |
| de | 4 | 0 |
| fr | 4 | 0 |
| it | 4 | 0 |
| pt | 4 | 0 |
| da | 2 (+2 saltadas) | 0 |

## Qué fuentes citan las IA (T34.1)

Los informes de nov y dic no guardaban los dominios citados (solo sí/no). Desde el 8-dic `tools/ai_citation_check.py` guarda los dominios citados en cada respuesta y los que vio en los resultados de búsqueda, más dos tablas nuevas ("By language" y "Domains cited"). El informe de enero dirá qué webs ganan cada pregunta. Lo que sí se ve ya: con 1 o 2 búsquedas, la IA se queda con los primeros resultados; quien no sale en la primera página de la búsqueda no entra en la respuesta, así que la palanca principal sigue siendo posicionar (T21-T23) y tener una frase directa citable al principio.

Observaciones de las preguntas: usan el nombre inglés de la ciudad en todos los idiomas ("Lisbon" en francés, "Vienna" en danés). Por eso /answers en de/fr/it/pt/da pone el nombre local y el inglés entre paréntesis cuando son distintos (T34.9).

## Bots de IA (T34.10), prueba en vivo 8-dic

14 agentes (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, Amazonbot, CCBot, Meta-ExternalAgent, DuckAssistBot) × 3 URL (/lisbon, /answers, /llms.txt) con 2 s entre peticiones: 42 de 42 en 200, ningún 403 ni 429. robots.txt los permite de forma explícita.

## Lector simple sin JavaScript (T34.22, T34.35)

HTML de /lisbon leído con urllib y quitando etiquetas (sin ejecutar JS): 3.871 palabras; la frase "In short: According to Top3Hotels (December 2026), the three best hotels in Lisbon..." aparece en la palabra 237; los nombres de las 3 picks están en el texto. No hay contenido que dependa de JS para verse.
