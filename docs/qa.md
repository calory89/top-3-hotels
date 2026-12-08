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

## Todas las pruebas (T39.40, 8-dic-2026)

Estado en GitHub Actions (la ejecución en rojo es la alerta; nada se envía a terceros):

![ci-tests](https://github.com/calory89/top-3-hotels/actions/workflows/ci-tests.yml/badge.svg) ![site-checks](https://github.com/calory89/top-3-hotels/actions/workflows/site-checks-weekly.yml/badge.svg) ![tools](https://github.com/calory89/top-3-hotels/actions/workflows/tools-browsers.yml/badge.svg) ![smoke](https://github.com/calory89/top-3-hotels/actions/workflows/smoke-browser.yml/badge.svg) ![qa](https://github.com/calory89/top-3-hotels/actions/workflows/qa-weekly.yml/badge.svg) ![a11y](https://github.com/calory89/top-3-hotels/actions/workflows/a11y-weekly.yml/badge.svg) ![i18n](https://github.com/calory89/top-3-hotels/actions/workflows/i18n-weekly.yml/badge.svg) ![links](https://github.com/calory89/top-3-hotels/actions/workflows/links-weekly.yml/badge.svg)

| Qué | Script | Workflow y frecuencia | Punto |
|---|---|---|---|
| 50 URL clave: 200, título, canonical, sin NaN/undefined | tools/t39/site39.py | site-checks-weekly.yml, lunes | T39.1 |
| Humo Playwright de 30 URL y regresión visual de 8 plantillas | tools/t20/smoke30.cjs, tools/t20/visual.py | smoke-browser.yml, cada 6 h | T20.1, T20.12 |
| Enlaces de afiliado (sponsored, sid, sin fechas, idioma) y CJ | tools/t30/links_audit.py, monitors.py cj | links-weekly.yml, monitors-weekly.yml | T39.2 |
| Ciudades sin 3 picks en los datos abiertos (aviso) y su noindex | site39.py | site-checks-weekly.yml | T39.3 |
| Precios de referencia de más de 60 días y comprobaciones de Booking de más de 90 (aviso) | site39.py | site-checks-weekly.yml | T39.4 |
| Títulos y H1 duplicados (muestra en vivo) y 0 títulos duplicados en el rastreo local | site39.py, docs/tandas/crawl.py | site-checks-weekly.yml y cada tanda | T39.5 |
| hreflang recíproco, selector de idioma, formatos locales | tools/t31/i18n_check.py, monitors.py hreflang | i18n-weekly.yml | T39.6, T39.31 |
| JSON-LD (tipos, propiedades, FAQ visible, inLanguage, fechas ISO) | docs/tandas/schema13.py, tools/t33/ld33.py | schema-weekly.yml | T39.7 |
| axe WCAG 2.2 AA en 24 páginas | tools/t18 | a11y-weekly.yml | T39.11 |
| Presupuesto de rendimiento del build y Lighthouse móvil de 10 URL | tools/t16/budget_check.py, lighthouse | perf-weekly.yml | T39.12 |
| Reglas editoriales de Carlos (sin rayas largas, sin urgencia, Lujo solo con 5 estrellas) | tools/t20/qa_live.py | qa-weekly.yml | T39.13 |
| Sitemaps: 200, indexable, canonical propio | monitors.py sitemaps | monitors-weekly.yml | T39.14 |
| robots.txt, sitemap y llms.txt en 200, cabeceras de seguridad, redirecciones, 404 reales | tools/t20/qa_live.py | qa-weekly.yml | T39.15-T39.18 |
| Tamaño del HTML por plantilla (aviso por encima del presupuesto) | site39.py | site-checks-weekly.yml | T39.19 |
| Herramientas en Chromium, WebKit y Firefox (124 comprobaciones, axe en Chromium) | tools/t27/tools.cjs, tools/t28/t28.cjs | tools-browsers.yml, lunes | T39.20, T38.22 |
| Idioma por párrafo y restos de inglés | monitors.py lang, tools/t31/lang_residue.py | monitors-weekly.yml, i18n-weekly.yml | T39.32 |
| Formato de precios (sin €NaN ni €0, separador decimal del idioma) | site39.py | site-checks-weekly.yml | T39.33 |
| Muestra de 120 enlaces internos y 60 imágenes | site39.py | site-checks-weekly.yml | T39.34, T39.35 |
| Esquema de /data/top3hotels.json y cabecera del CSV | site39.py | site-checks-weekly.yml | T39.36 |
| Enlaces de llms.txt (muestra de 40) | site39.py | site-checks-weekly.yml | T39.37 |
| events.atom (Atom con entradas) y feed.json (JSON Feed 1.1) | site39.py | site-checks-weekly.yml | T39.38 |
| Manifest (nombre, start_url, iconos que cargan) y sw.js | site39.py | site-checks-weekly.yml | T39.39 |
| Formato e Intl, lint y tamaño del Worker | npm run test:format, tools/t20 | ci-tests.yml, cada push | T20.45-T20.48 |

En local, todo de una vez: `bash tools/check-all.sh` (build, servidor en :8787, rastreo, herramientas y site39). Errores de la web: plantilla `.github/ISSUE_TEMPLATE/error.md`.
