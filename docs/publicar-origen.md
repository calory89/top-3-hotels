# Publicar el origen (T40.24, adelantado en T39, 8-dic-2026)

Resumen operativo de la sección 3 de `docs/TANDAS-RUNBOOK.md`, con los atajos de T39/T40.

## 1. Construir y comprobar
```bash
npm install --no-audit --no-fund            # la primera vez
bash tools/check-all.sh                     # build, servidor :8787, rastreo, herramientas, site39
node tools/t40/helpers.test.mjs             # pruebas unitarias (también en ci-tests)
python3 tools/t40/xss_scan.py               # 0 reflejos y cabeceras de seguridad en 28 páginas
```
El build tarda unos 7 s con la caché de Vite caliente (8-dic-2026). Antes de publicar, actualiza `SITE_UPDATED` en `src/seo/constants.ts` (T40.17; `SITE_UPDATED15` la reexporta).

## 2. Medir el límite de Pages
El `_worker.js` de todas las webs de webs-estaticas no puede pasar de 25 MiB sin comprimir: copia la rama preparada a una carpeta con `wrangler.toml` (`main="_worker.js/index.js"`, `no_bundle=true`, regla ESModule) y `npx wrangler@4 deploy --dry-run --outdir x`; la línea `Total Upload` debe quedar por debajo de 25.600 KiB.

## 3. Publicar
```bash
git clone --depth 3 --filter=blob:none --sparse --branch pub/_lovable https://github.com/calory89/webs-estaticas /home/claude/webs-estaticas
cd /home/claude/webs-estaticas && git sparse-checkout set --no-cone '/_worker.js/top3/' '/robots.txt'
git rm -rq --sparse _worker.js/top3 && mkdir -p _worker.js/top3 && cp -r ../top-3-hotels/dist/_worker.js/. _worker.js/top3/ && rm -f _worker.js/top3/wrangler.json
# assets nuevas: las de dist/assets que no existan en la rama, con git add --sparse
git add --sparse -A _worker.js/top3 && git commit -m "top3hotels.com: <tanda>" && git push origin HEAD:pub/_lovable
```
El diff solo puede tocar `_worker.js/top3/`, `assets/`, `robots.txt`, `brand/` y `og/`. En vivo en unos 2 minutos.

**Obligatorio:** cambia también `T3_BUNDLE` en `_worker.js/index.js` (única línea de ese archivo que se toca) o las páginas viejas siguen guardadas 6 h. Espera a que el despliegue esté en vivo (hasta 7 min) y purga con el job `t3g_deploy.py` de claude-ops.

## 4. Verificar y avisar a buscadores
- 10 URL tocadas + realhunt.co, jurimatch.com y kolaboro.com en 200 (curl con User-Agent de navegador, 2 s entre peticiones).
- IndexNow de las URL cambiadas (clave en el runbook, lotes de 9.500).
- Anota el commit en `docs/tandas/log.md` y regenera `docs/origin-changelog.md` con `python3 tools/t39/origin_changelog.py`.

## 5. Deshacer
`bash tools/t39/rollback_origin.sh <commit>` hace la prueba en seco (clon parcial, revert, resumen); con `--push` publica el revert. Nunca push --force.
