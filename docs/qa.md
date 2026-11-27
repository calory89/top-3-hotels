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
