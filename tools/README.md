# tools/

Índice generado por `python3 tools/t40/tools_index.py` (T40.45, 8-dic-2026). Cada carpeta `tNN` es de la tanda NN; las demás son de una familia de páginas o de datos.

"CI" = lo ejecuta un workflow de `.github/workflows`. "Refs" = cuántos archivos (workflows, docs, otros scripts, package.json) lo nombran. Un script con 0 refs fue de un solo uso: se conserva por trazabilidad de la tanda, pero no forma parte de ninguna comprobación.

| Script | CI | Refs | Qué hace |
|---|:-:|--:|---|
| `tools/ai_citation_check.py` | sí | 7 | Monthly AI-citation check for Top3Hotels (crawl item 65). Asks Claude (with web search) a fixed set of hotel |
| `tools/check-all.sh` |  | 4 | T39.43 (adelantado en T38, 8-dic-2026): every local check of a session in one command. |
| `tools/guides_lint.py` |  | 3 | T8.17 / T8.42: checks for the hotel guides in every language. |
| `tools/minify-worker.mjs` |  | 7 | 7-dic-2026 (T23 retoma 2): el deploy de Pages "web-lovable" falla si el _worker.js de TODAS las webs |
| `tools/social-cards.mjs` |  | 0 | Social cards (1080x1350) for the top cities, data only (no hotel photos), plus caption queues. |
| `tools/brand/og.mjs` |  | 1 | Brand images for top3hotels.com: share cards (1200x630, one per language) and the icon set. |
| `tools/city-names/build.py` |  | 2 | Localized city names for top3hotels (14-nov-2026). |
| `tools/city-names/ll.py` |  | 0 |  |
| `tools/city-names/search.py` |  | 1 | Cities without a usable Wikipedia link: wbsearchentities by English name, accepted only when the |
| `tools/city-names/sp.py` |  | 0 | SELECT ?name ?cc ?item ?pop (SAMPLE(?l) AS ?x) WHERE { VALUES (?name ?cc) { %s } |
| `tools/city-names/wd.py` |  | 0 |  |
| `tools/crawl/t3_schema_check.py` |  | 3 | Weekly Top3Hotels check (items 54 and 79): JSON-LD validation on a page sample per template and language, |
| `tools/filters_i18n/build.py` |  | 3 | T7.2-T7.5: packs the translated gym and pool texts (data/filters_i18n/<lang>.json, faithful translations |
| `tools/grow100/assemble_v18.py` |  | 0 | '<link rel="canonical" href="'+canon+'"><link rel="alternate" hreflang="en" href="'+canon+'"><link rel="alternate" hreflang="x-default" href="'+canon+ |
| `tools/grow100/build_data.py` |  | 1 | bangkok paris london dubai singapore new-york istanbul tokyo antalya seoul osaka phuket pattaya milan barcelona bali hong-kong rome prague amsterdam v |
| `tools/grow100/deploy_job.py` |  | 1 | claude-ops job: deploy top3-live (g100) + KV data + cron, then verify. Old script kept in out/g100/worker_raw.bin for rollback. |
| `tools/grow100/dump.mjs` |  | 0 |  |
| `tools/grow100/grow2.js` |  | 1 | ===== g100 batch 2 (2026-11-21): translations, ES families, ES guides, price rebuild, link dates ===== |
| `tools/guides_i18n/build.py` |  | 2 | T7.9: pack the guide translations (data/guides_i18n/<lang>.json) into src/generated/guides-i18n.json. |
| `tools/gyms/build.py` |  | 0 | Pack data/gyms/<slug>.json (status ok) into src/generated/gyms.json for the site. |
| `tools/gyms/photos.py` |  | 1 | Photo pass helper for data/gyms. |
| `tools/home3/build_local.mjs` |  | 0 |  |
| `tools/home3/functional_check.mjs` |  | 0 | near-you / unknown city via renderCity |
| `tools/home3/home3.js` |  | 1 | replace the big literals (last first so offsets stay valid) |
| `tools/home3/proxy.mjs` |  | 0 |  |
| `tools/hotel-pages/cycle.py` |  | 0 | usage: python3 cycle.py [claimN K0] |
| `tools/hotel-pages/lint.py` |  | 0 | .json')): |
| `tools/hotel-pages/opswait.sh` |  | 1 | usage: opswait.sh <jobname> <sha7> ; waits until out/<job>.txt is from that commit |
| `tools/near_i18n/fetch.py` |  | 1 | T7.6: local names of the sights used by /near/* pages, from Wikidata (CC0). |
| `tools/pools/build.py` |  | 0 | Pack data/pools/<slug>.json (status ok) into src/generated/pools.json for the site. |
| `tools/pools/photos.py` |  | 1 | Photo pass helper for data/pools. |
| `tools/research/clean_text.py` |  | 0 | Remove research meta-talk from summaries in data/<kind>/*.json (missing-info notes, source names).""" |
| `tools/research/run.py` | sí | 1 | Research "best hotel <feature>" per city with the Claude API (web search + web fetch). |
| `tools/spa/fetch_slugs.py` |  | 2 | T6.12/T6.28: list of cities that have a spa page (/<city>/spa-hotels, made by the top3-live Worker). |
| `tools/t11/climate_fetch.py` |  | 1 | T11: monthly climate normals 1991-2020 for every origin city from NASA POWER (same source as the Worker's KV cl/* v:2). |
| `tools/t11/event-og.mjs` |  | 2 | T11.40: og:image (1200x630 PNG) per event: name, dates (official, or usual season) and city. Output: public/og/events/<slug>.png |
| `tools/t11/events_check.py` | sí | 3 | T11.38/T11.49: events check (run by .github/workflows/events-check.yml, or by hand). |
| `tools/t12/geo_extra.py` |  | 2 | T12 (26-nov-2026, programada 19:15): altitude, GeoNames population, distance to the coast and land neighbours for every origin city. |
| `tools/t12/regions_build.py` |  | 3 | T12 (adelantado en T11): region (GeoNames admin1) and continent for every origin city. |
| `tools/t13/ld13.test.mjs` |  | 3 | T13.46: unit tests for the shared JSON-LD step (src/seo/t13.ts). Run: npm run test:ld13 |
| `tools/t13/llms_check.py` |  | 2 | T14.48/T14.49/T14.3 (adelantados en T13, 26-nov-2026): llms.txt checks. |
| `tools/t13/validator.py` |  | 1 | T13.40 (26-nov-2026): validate live pages with validator.schema.org (public, no account). Counts errors and warnings per page. |
| `tools/t13/wikidata.py` |  | 2 | T13.25/T13.26 (26-nov-2026): Wikidata QIDs for cities and countries, verified. |
| `tools/t13/wikidata_sights.py` |  | 1 | T13.24 (26-nov-2026): Wikidata QIDs for the sights in city-extras (used by /near/* pages). |
| `tools/t14/geo_check.py` |  | 3 | Tanda 14 (26-nov-2026): GEO checks on a running server (default http://localhost:8787). |
| `tools/t16/budget_check.py` | sí | 7 | T17.39: performance budget for the origin pages (local server on :8787 or any base URL). |
| `tools/t16/hero_contrast.py` |  | 1 | T16.40: checks the per-city hero tint (src/seo/t17.ts heroTint16) for every city slug of the local or live sitemap. |
| `tools/t17/a11y_audit.cjs` | sí | 4 | T18.1/T18.7/T18.9/T18.25/T18.29/T18.30/T18.38 (adelantados en T16 retoma 2): axe-core and structural checks with Playwright. |
| `tools/t17/inp_check.cjs` |  | 2 | T17.5: interaction latency (Event Timing, the data behind INP) on city and hotel pages with 4x CPU slowdown. |
| `tools/t17/lh_report.py` | sí | 2 | T17.40/T17.15/T17.31-33: Lighthouse (mobile, simulated throttling) for a list of URLs; writes a Markdown table. |
| `tools/t17/redirect_links.py` |  | 1 | T17.37: internal links that answer with a redirect (3xx) on a sample of pages. Usage: python3 tools/t17/redirect_links.py [base]""" |
| `tools/t18/a18_check.cjs` |  | 2 | Tanda 18 (27-nov-2026): checks for T18.6, T18.14, T18.16, T18.17, T18.19, T18.21, T18.26-28, T18.33, T18.39, T18.41, T18.43, T18.46 and a keyboard wal |
| `tools/t18/contrast_photo.cjs` |  | 2 | T18.6 (27-nov-2026): contrast of category labels, prices and score rings that sit on top of photos (light and dark). |
| `tools/t19/search_check.cjs` |  | 2 | T19.1 (adelantado en T17, 27-nov-2026): 30 queries in the header search (accents, local names, one-letter typos); prints the first result. |
| `tools/t19/tools_test.cjs` |  | 4 | T19.48: Playwright checks of every travel tool. Usage: node tools/t19/tools_test.cjs [base]   (default http://localhost:8787) |
| `tools/t20/cpu_origin.mjs` |  | 2 | T20.46 (27-nov-2026): CPU time per request of the origin Worker (dist/_worker.js), measured with process.cpuUsage |
| `tools/t20/eslint.worker.config.mjs` | sí | 3 | T20.47 (27-nov-2026): lint for the edge Worker source. Only rules that find real bugs; style is not checked. |
| `tools/t20/format.test.mjs` |  | 3 | T20.48 and T20.25 (27-nov-2026): unit tests for the shared format helpers and the Intl formats of the 7 languages. |
| `tools/t20/monitors.py` | sí | 8 | T20 (27-nov-2026): monitors and live tests for top3hotels.com. Standard library only. |
| `tools/t20/qa_live.py` | sí | 6 | T20 (adelantado en T19, 27-nov-2026): weekly QA checks against the live site (or a local server). |
| `tools/t20/reports.py` | sí | 4 | T20.29 and T20.30 (27-nov-2026): weekly 404 report with 301 proposals and weekly bot report. |
| `tools/t20/rollback_table.py` |  | 3 | T20.42 (27-nov-2026): writes docs/rollback.md, the rollback table per release, from docs/tandas/estado.json. |
| `tools/t20/smoke30.cjs` | sí | 4 | T20.1 (27-nov-2026): Playwright smoke test of 30 live URLs (every template, 7 languages). |
| `tools/t20/visual.py` | sí | 4 | T20.12 (27-nov-2026), T39.8 (8-dic-2026, 10 templates): visual regression of 10 templates (desktop 1280x900 and iPhone 13, first screen). |
| `tools/t20/worker_size.py` | sí | 3 | T20.45 (27-nov-2026): the Worker scripts must stay well under Cloudflare's size limit. |
| `tools/t21/gsc_cities.py` |  | 1 | T21.6/T21.25 (ronda 2): city slugs that had Google impressions in the weekly GSC reports (docs/gsc-weekly/*.md), |
| `tools/t22/check22.py` |  | 2 | T22 (ronda 2, 7-dic): checks on every hero city page (src/generated/gsc-cities.json) in the 7 languages on a local |
| `tools/t22/heroes.py` |  | 6 | T22.1/T22.31 (ronda 2): "héroe" cities = cities that appear in Google Search Console (docs/gsc-weekly/*.md), either as |
| `tools/t22/links22.py` |  | 1 | T22.48: outbound links of the hero pages (EN), checked once each (GET, browser user agent, 1 s apart). |
| `tools/t22/og22.cjs` |  | 1 | T22.28: OG image for each hero city: the 3 picks' first photos with their category and name (Booking.com photos, as on the cards) |
| `tools/t22/spell22.py` |  | 1 | T22.34/T22.35: spelling of the hero pages (EN and ES) with pyspellchecker. Only lowercase words of the visible text |
| `tools/t23/check23.py` |  | 2 | T23 (adelantado en T22, 7-dic): what the 300 most populous cities already show, checked on a local server. |
| `tools/t23/check23b.py` |  | 1 | T23 (7-dic 12:15): checks of the new city blocks on a local server. |
| `tools/t23/fcdo23.py` |  | 3 | T23.13: official travel advice link per country (UK government, FCDO), only where the GOV.UK page exists. |
| `tools/t23/official23.py` |  | 1 | T23.10 (adelantado en T22, 7-dic): official website of each city (Wikidata P856, CC0) for the cities in |
| `tools/t24/usab.cjs` |  | 3 | T24.35: prueba de usabilidad de la portada en 5 tareas (Playwright, móvil iPhone 13). |
| `tools/t24/visual.cjs` |  | 4 | T24.44 / T24.34: prueba visual de la portada. Captura (solo la primera pantalla) a 320, 375, 768, 1024 y 1440 px |
| `tools/t26/check.cjs` |  | 11 | T26.40 / T26.46-T26.48 / T26.36 / T26.50: hotel page v2 checks with Playwright. |
| `tools/t26/repeat.py` |  | 2 | T26.32 / T26.33: (1) qué parte del texto de una ficha repite el de su página de ciudad (secuencias de 8 palabras), |
| `tools/t26/review50.py` |  | 1 | T26.26: revisión de 50 fichas al azar (datos coherentes) con los datos que publica top3-seo-agent. |
| `tools/t26/t27.cjs` |  | 0 | T27 (adelantados en T26): prueba en navegador de favoritos, CSV, deshacer, contador, búsqueda con "/" y enlace #value. |
| `tools/t27/tools.cjs` | sí | 8 | T27.32, T27.15, T27.39, T27.48, T27.49, T27.50: automatic tests of the travel tools with Playwright. |
| `tools/t28/mobile.cjs` |  | 4 | T28.1, T28.4, T28.5, T28.13, T28.15, T28.35, T28.37, T28.46: mobile review of 10 templates on iPhone SE, iPhone 13, Pixel 7 |
| `tools/t28/t28.cjs` | sí | 5 | T28 (ronda 2, 8-dic-2026): pruebas móviles del origen. |
| `tools/t30/axe.cjs` |  | 1 | T30.14: axe (contrast, link and button names, target size) on city, pools, gyms and hotel page, light and dark, after animations. BASE=http://localhos |
| `tools/t30/links_audit.py` | sí | 5 | T30 (ronda 2): audit of every Booking.com / affiliate link on a sample of pages (all families, 7 languages). |
| `tools/t30/load.mjs` |  | 1 | T29.38: light load test of the local origin (Node, no k6 in this environment): N requests, C at a time |
| `tools/t30/sw.cjs` |  | 1 | T29.49: register the SW, visit 45 pages, the page cache stays at <= 41 entries (40 + /offline) |
| `tools/t30/t30.cjs` |  | 2 | T29/T30 checks (ronda 2): console errors, currency on Booking links, button press state, content-visibility, |
| `tools/t31/city_names_rest.py` |  | 2 | T31.4: nombres locales (Wikidata, SPARQL público y gratuito) de las ciudades que build.py no había enlazado. |
| `tools/t31/courtesy.py` |  | 3 | T31.14: formas de cortesía por idioma en una muestra de páginas (du/Sie, tu/vous, tu/você, du/De).""" |
| `tools/t31/i18n_check.py` | sí | 5 | T31: comprobaciones de idioma sobre una muestra fija de páginas por idioma. |
| `tools/t31/lang_residue.py` | sí | 5 | T31.1: inventario de restos en inglés en páginas DE/FR/IT/PT/DA (y ES). |
| `tools/t31/retoma.py` |  | 2 | T31 retoma (8-dic 06:15): comprobaciones de idioma que faltaban. |
| `tools/t31/shots.cjs` |  | 1 | T31.27, T31.41-43, T31.46, T31.50: capturas por idioma (iPhone 13 y escritorio), sin scroll horizontal ni errores, |
| `tools/t32/linkmap.py` |  | 3 | T32: mapa de enlaces internos del origen (rastreo local de los 7 sitemaps + muestra de fichas). |
| `tools/t32b/extlinks.py` | sí | 3 | T32.42 (8-dic-2026): enlaces externos rotos. Recoge los href externos de una muestra de páginas |
| `tools/t32b/graph.py` |  | 3 | T32.41 (8-dic-2026): grafo de enlaces internos por familia de páginas (sin prefijo de idioma) a partir de |
| `tools/t32b/inbound_weekly.py` | sí | 3 | T32.29 (8-dic-2026): informe semanal de enlaces entrantes (en vivo, sin rastrear las 30.000 páginas). |
| `tools/t32b/lk.py` |  | 1 | T32 (8-dic 07:15): cuenta enlaces de una página a ciudades y fichas. Uso: lk.py BASE path...""" |
| `tools/t32b/shots.cjs` |  | 1 | T32 (8-dic 07:15): capturas iPhone 13 y escritorio de las páginas tocadas; sin scroll horizontal ni errores de consola. |
| `tools/t32b/vermas.py` |  | 2 | T32.37 (8-dic-2026): enlaces "ver más" sin contexto. Busca anclas cuyo texto visible sea solo una fórmula genérica |
| `tools/t33/ld33.py` | sí | 6 | T33 (8-dic-2026, ronda 2): comprobaciones de JSON-LD que schema13.py no hace. |
| `tools/t35/trust_check.py` |  | 3 | T35: confianza en una muestra de páginas (servidor local o en vivo). |
| `tools/t36/guides_gsc.py` | sí | 4 | T36.40 (8-dic-2026): Google impressions and clicks of the data guides, from the weekly GSC reports (docs/gsc-weekly/*.md). |
| `tools/t36/lint36.py` | sí | 5 | T36.31/T36.45/T36.46 (8-dic-2026): editorial lint of the data guides, every language. |
| `tools/t36/members.mjs` |  | 3 | T36.25: which cities appear in which data guide (EN pages of the local server on :8787) -> src/generated/guides36.json |
| `tools/t36/og36.cjs` |  | 2 | T36.30: OG image per data guide (1200x630, text only: title, lead and the date). Reads the local /data-guides index (server on :8787). |
| `tools/t37/a11y37.cjs` | sí | 5 | Tanda 37 (8-dic-2026): accessibility checks in a real browser on 10 templates x 3 languages (en, es, de). |
| `tools/t37/a11y_lint.py` |  | 3 | T37 (adelantado en T36, 8-dic-2026): static accessibility and text lint on a sample of templates in 7 languages. |
| `tools/t37/budget37.py` | sí | 4 | T37.32 (8-dic-2026): error budget for the weekly accessibility run (a11y-weekly). Reads the JSON of tools/t37/a11y37.cjs. |
| `tools/t37/kbflow37.cjs` |  | 3 | T37.3 (8-dic-2026): keyboard-only tasks on the origin. 1) "/" opens search, type a city, Enter goes there; Escape closes it. |
| `tools/t37/mediakit_pdf.cjs` |  | 3 | T37.34 (8-dic-2026): the media kit PDF was untagged (Tagged: no) and carried an old text with a long dash. |
| `tools/t37/order37.cjs` |  | 3 | T37.33 (8-dic-2026): what a screen reader reads, in order. Takes the accessibility tree of <main> (Playwright ariaSnapshot, |
| `tools/t37/spell37.py` |  | 3 | T37.25-27 (8-dic-2026): hunspell over 100 pages per language (en, es, de, fr, it, pt, da) of the origin build. |
| `tools/t38/og38.cjs` |  | 1 | T38.29 (adelantado en T37, 8-dic-2026): OG image per travel tool and language (1200x630, text only: tool name, lead, site). |
| `tools/t38/shots38.cjs` |  | 2 | T38.49 (8-dic): captures of the T38 tools, iPhone 13 and desktop, plus the route plan printed to PDF (T38.9, T38.44). Checks horizontal scroll and pag |
| `tools/t38/tools_check.cjs` |  | 3 | T38 (adelantado en T37, 8-dic-2026): checks on the 14 travel tools of the origin. |
| `tools/t39/audit_report.py` | sí | 2 | T39.29 (8-dic-2026): npm audit JSON -> markdown table (package, severity, advisory, fixed in, direct?). |
| `tools/t39/backup_data.sh` |  | 1 | T39.27 (8-dic-2026): dated copy of the data the site generates and serves (open data JSON/CSV, llms.txt, feeds, sitemap index) |
| `tools/t39/origin_changelog.py` |  | 3 | T39.25 (8-dic-2026): docs/origin-changelog.md, one line per publication of the origin (pub/_lovable of webs-estaticas), |
| `tools/t39/rollback_origin.sh` |  | 7 | T39.26 (8-dic-2026): roll back one publication of the origin (branch pub/_lovable of calory89/webs-estaticas). |
| `tools/t39/site39.py` | sí | 7 | T39 (adelantado en T38, 8-dic-2026): one weekly script for the live-site checks that were not covered by the T20 monitors. |
| `tools/t39/weekly39.py` | sí | 3 | T39.9, T39.10, T39.21, T39.44, T39.48 (8-dic-2026): one weekly report for the whole site. |
| `tools/t4/gen_city4.py` |  | 2 | T4.37 / T4.42: nearest large airport per city (OurAirports, public domain) and ECB reference rates. |
| `tools/t4/gen_stations.py` |  | 1 | T4.36: nearest railway station to each pick (OpenStreetMap via Overpass, ODbL). Top N cities by popularity. |
| `tools/t40/dead_code.py` |  | 0 | T40.4 (8-dic-2026): dead-code report for src/. |
| `tools/t40/helpers.test.mjs` |  | 5 | T40.9, T40.35-T40.38 (adelantados en T39, 8-dic-2026): unit tests of small helpers. |
| `tools/t40/html_snapshot.py` |  | 0 | T40.2 (8-dic-2026): HTML snapshot of 200 local URLs to prove a refactor changes nothing. |
| `tools/t40/repo_audit.py` |  | 3 | T40.12, T40.21, T40.22, T40.27, T40.46, T40.47, T40.48 (adelantados en T39, 8-dic-2026): repository audit in one report. |
| `tools/t40/tools_index.py` |  | 0 | T40.45 (8-dic-2026): index of tools/ with where each script is used. |
| `tools/t40/tsc_budget.sh` | sí | 1 | T40.3 (8-dic-2026): TypeScript errors may only go down. 150 errors before T40, 44 after the |
| `tools/t40/xss_scan.py` |  | 4 | T40.19 / T40.20 (adelantados en T39, 8-dic-2026): reflected-XSS probe and security-header check. |
| `tools/t5/gen_stations_wd.py` |  | 3 | T4.36 / T5.9 / T5.24: railway stations near each city (Wikidata, CC0), because Overpass is blocked from the cloud session. |
| `tools/t9/airports_rule.py` |  | 2 | T9.1: main airport per city with large AND medium airports (OurAirports, public domain, scheduled service, IATA). |
| `tools/t9/check_airports.py` |  | 1 | T9.49: check the nearest-airport data (src/generated/city4.json) against OurAirports. |

Total: 136 scripts; 29 en CI; 18 sin ninguna referencia.
