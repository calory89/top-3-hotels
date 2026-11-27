# Proceso de QA de Top3Hotels (T20.50, 27-nov-2026)

Antes de publicar (cada tanda, en local con `docs/tandas/serve.mjs` en el puerto 8787):
1. Build: `NITRO_PRESET=cloudflare-pages npm run build` sin errores.
2. Rastreo de los 7 sitemaps y 800 fichas: `python3 docs/tandas/crawl.py` (todas 200, indexables, canonical propio, 0 títulos duplicados).
3. Herramientas: `NODE_PATH=$(npm root -g) node tools/t19/tools_test.cjs` (29 comprobaciones y 0 errores de consola).
4. Capturas móvil (iPhone 13) y escritorio de las páginas tocadas, sin scroll horizontal (docs/tandas/t*-capturas/).
5. Accesibilidad cuando se toca plantilla: tools/t18 (axe) y presupuesto de rendimiento tools/t16/budget_check.py.
6. Esquema: docs/tandas/schema13.py.

Después de publicar (en vivo, 2 s entre peticiones porque el sitio da 429):
1. `python3 tools/t20/qa_live.py`: reglas de Carlos (sin rayas largas, sin urgencia, Lujo solo con 5 estrellas), títulos de 20 a 65 caracteres y metas de 110 a 158, robots/sitemap/llms en 200, cabeceras de seguridad, redirecciones (barra final, doble barra, mayúsculas, /en/) y 404 reales. `--self-test` comprueba que la regla falla con un caso malo.
2. 10 URL tocadas y realhunt.co, jurimatch.com, kolaboro.com en 200.
3. IndexNow de las URL cambiadas.
4. Si algo se rompe: revert del commit de pub/_lovable (anotado en docs/tandas/log.md).

Automático en GitHub Actions: qa-weekly.yml (lunes, qa_live.py), perf-weekly.yml, a11y-weekly.yml, schema-weekly.yml, events-check.yml.

Aviso abierto: las páginas de ciudad en vivo pesan unos 240 KB sin comprimir tras el Worker (el origen solo, unos 155 KB); qa_live.py lo marca como WARN. Bajarlo es trabajo del Worker (claude-ops).

## Monitores y pruebas de la tanda 20 (27-nov-2026)

| qué | herramienta | cuándo |
|---|---|---|
| 10 URL en 200 y tiempo (T20.4) | `tools/t20/monitors.py uptime` | monitor-uptime.yml, cada 15 min |
| Coherencia de precios título/meta/tarjetas/JSON-LD en 100 ciudades (T20.3) | `monitors.py prices` | monitors-weekly.yml, martes |
| 50 enlaces de afiliado bien formados, 3 primeros saltos 302 (T20.5) | `monitors.py cj` | semanal |
| Fotos de las picks, rotación semanal (T20.6) | `monitors.py photos` | semanal |
| hreflang recíproco 10 ciudades x 7 idiomas (T20.8) | `monitors.py hreflang` | semanal |
| Sitemaps: 200, indexable, canonical propio (T20.9) | `monitors.py sitemaps` | semanal |
| Idioma por párrafo (T20.11) | `monitors.py lang` | semanal |
| Ortografía con hunspell en es, de, fr, it, pt, da (T20.16-21) | `monitors.py spell --lang xx` | semanal |
| Glosario, claves sin traducir, plurales, separador decimal (T20.22-25) | `monitors.py all-fast` | semanal |
| Endpoints protegidos, secretos, caché HIT, 304 (T20.36-39) | `monitors.py all-fast` | semanal |
| Cambios de picks con feed Atom e historial (T20.7) | `monitors.py picks` | monitor-data.yml, diario, rama monitor-data |
| Caída de URL indexables > 5 % (T20.14) | `monitors.py indexable` | diario, rama monitor-data |
| Humo con Playwright en 30 URL (T20.1) | `tools/t20/smoke30.cjs` | smoke-browser.yml, cada 6 h o `repository_dispatch: deployed` |
| Regresión visual de 8 plantillas (T20.12) | `tools/t20/visual.py` | smoke-browser.yml, diferencias como artefacto |
| Tests de formato e Intl (T20.48, T20.25) | `npm run test:format` | ci-tests.yml, cada push |
| Lint y tamaño del Worker (T20.45, T20.47) | `tools/t20/eslint.worker.config.mjs`, `worker_size.py` | ci-tests.yml |
| CPU por petición del origen (T20.46) | `node tools/t20/cpu_origin.mjs` tras el build | a mano en cada tanda |
| 404 con propuestas de 301 y bots (T20.29, T20.30) | `tools/t20/reports.py` | reports-weekly.yml, necesita el secreto T3_KEY |
| Rollback por versión (T20.42) | `python3 tools/t20/rollback_table.py` escribe docs/rollback.md | al cerrar cada tanda |

`python3 tools/t20/monitors.py self-test` comprueba que las reglas fallan con casos malos. Resultados de la primera pasada: docs/tandas/t20/.
