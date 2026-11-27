# Changelog técnico del Worker top3-live (T20.43, 27-nov-2026)

La fuente de verdad del Worker está en claude-ops (`data/g100/worker.js`); este registro vive aquí porque las tareas
programadas no pueden escribir en claude-ops. La versión en vivo se lee en la cabecera `x-t3-live`.
Rollback de cada versión: `docs/rollback.md`.

| versión | fecha | qué cambió | commit claude-ops |
|---|---|---|---|
| v17 (g100) | 2026-11-21 | Familias de crecimiento desde KV `g/data` (/vs, /day-trips, /stats, /rankings, /widget, /badge, /embed, /press/data-report-2026, /sitemap-grow.xml), cron de precios LiteAPI cada 30 min a `px/<slug>`, /api/price-history, /api/404s, /api/pick-health, línea "Latest price check" y barra fija en móvil. Copia en `edge/top3-live.worker.js`. | ver edge/README.md |
| v25t1 | 2026-11-26 | Tanda 1: clima con `v:2` (media de máximas), cambios de la tanda 1 en el Worker. | 0969bf40 (rollback: out/g100/worker_raw.bin) |

## Pendiente en el Worker (anotado por las tandas, lo publica quien tenga claude-ops)
- Barra fija de móvil: nota con punto ("9.0/10") y etiqueta "Calidad-precio" en todos los idiomas; debería usar la coma y el glosario ("Mejor calidad-precio", "Bestes Preis-Leistungs-Verhältnis"...). Detectado por `tools/t20/monitors.py numbers` (T20.25).
- Cabecera `x-t3` con la versión en cada release (T20.44) y registro de excepciones en KV (T20.13).
- Ver "Necesita a Carlos" en docs/MEJORAS-1000-TANDAS.md.
