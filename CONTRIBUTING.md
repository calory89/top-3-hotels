# Cómo trabajar en este repositorio (sesiones de Claude y personas)

Proyecto conectado a Lovable: lo que se empuja a `main` aparece en el editor. Nunca reescribas historia publicada (sin `push --force`, sin rebase ni amend de commits ya empujados).

## Antes de tocar nada
- Lee `docs/TANDAS-RUNBOOK.md` (tandas de mejoras, cerrojo en `docs/tandas/estado.json`) y `docs/arquitectura.md` (quién pinta cada página: Worker u origen).
- Reglas del sitio: nada de datos, estancias ni reseñas inventadas; sin escasez falsa; sin rayas largas (—) en los textos; las tarjetas llevan directo a Booking.com sin fechas; nunca datos personales del propietario en commits o textos.

## Mientras trabajas
- Un módulo nuevo por bloque de trabajo (`src/seo/tNN.ts`) enganchado en el enrutador; textos en los 7 idiomas (en, es, de, fr, it, pt, da).
- Todo texto dinámico en HTML pasa por `esc()`.
- Commits con `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`, mensaje con el número de punto (`T39.24: ...`).

## Antes de publicar
`bash tools/check-all.sh`, `node tools/t40/helpers.test.mjs` y `python3 tools/t40/xss_scan.py`; luego `docs/publicar-origen.md`. Deshacer: `bash tools/t39/rollback_origin.sh <commit>`.

## Después
Marca los puntos en el plan, actualiza `docs/tandas/estado.json` y `docs/tandas/log.md`, y regenera `docs/origin-changelog.md`.
