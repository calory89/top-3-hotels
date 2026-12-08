<!-- T40.43 (adelantado en T39, 8-dic-2026). Borra lo que no aplique. -->
## Qué cambia
- Puntos del plan: T__.__
- Quién pinta las páginas tocadas: origen / Worker (cabecera `x-t3-vid`)

## Comprobado
- [ ] `bash tools/check-all.sh` (build, rastreo, herramientas, site39)
- [ ] `node tools/t40/helpers.test.mjs` y `python3 tools/t40/xss_scan.py`
- [ ] Capturas móvil y escritorio sin scroll horizontal ni errores de consola
- [ ] `_worker.js` total por debajo de 25.600 KiB (wrangler --dry-run)

## Reglas del sitio
- [ ] Sin datos, estancias ni reseñas inventadas; sin escasez falsa; sin rayas largas (—)
- [ ] Textos en los 7 idiomas
- [ ] Sin datos personales ni credenciales

## Cómo deshacer
`bash tools/t39/rollback_origin.sh <commit>` o `git revert <commit>` en main.
