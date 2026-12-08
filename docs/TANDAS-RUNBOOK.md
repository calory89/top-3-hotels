# Top3Hotels: cómo ejecutar una tanda de 50 mejoras (desde el 26-nov-2026)

Plan: tandas 1-20 en `docs/MEJORAS-1000-TANDAS.md` (ronda 1, cerrada) y tandas 21-40 en `docs/MEJORAS-1000-RONDA2.md` (ronda 2, desde el 7-dic); casillas `[ ]`/`[x]`/`[~]`/`[-]`. La sección "Pendiente de acceso al Worker" de la ronda 2 (puntos W.*) se trabaja en cada tanda que tenga claude-ops, salvo si `estado.json` tiene `W.estado = "en_curso"` (una sesión interactiva los está haciendo: no toques el Worker ni los W.*) (prioridad [A] primero, unos 10 por tanda además de los 50);  si add_repo de claude-ops falla, no se intenta por otro camino.
Estado: `docs/tandas/estado.json`. Bitácora: `docs/tandas/log.md`.
Cada ejecución programada hace UNA tanda: la de número más bajo con `estado` "parcial" o "pendiente". En una tanda "parcial" se trabajan solo sus puntos `[ ]` y `[~]`. Una tanda se retoma como máximo 2 veces; a la tercera, lo que quede pasa a `[-]` con motivo (o a "Necesita a Carlos") y la tanda queda "hecha". Al cerrar: "hecha" si no queda ningún `[ ]`, si no "parcial" con `retomas` +1.

## 0. Antes de empezar (5 min)
1. Añade a la sesión con escritura `calory89/top-3-hotels`, `calory89/webs-estaticas` y `calory89/claude-ops`.
   - top-3-hotels: `git clone --depth 50 https://github.com/calory89/top-3-hotels /home/claude/top-3-hotels`
   - claude-ops: clon completo en `/home/claude/claude-ops`
   - webs-estaticas: SOLO `git clone --depth 1 --filter=blob:none --sparse --branch pub/_lovable ... /home/claude/webs-estaticas` y `git sparse-checkout set --no-cone '/_worker.js/top3/' '/robots.txt'` (el repo es enorme; nunca checkout completo).
2. Cerrojo: lee `docs/tandas/estado.json`. Si una tanda está `en_curso` con `inicio` de hace menos de 100 min, otra sesión está trabajando: termina sin hacer nada. Si no, marca esa tanda como `en_curso` (guarda su estado anterior en `antes`) con `inicio` (UTC, ISO), commit y push a main ("tandas: T<n> en curso"). Si el push falla por conflicto, `git pull --rebase` y vuelve a comprobar el cerrojo.
3. Coordinación con la otra cuenta: en claude-ops `bash coord/c.sh ver`; `bash coord/c.sh coger B top3hotels.com "tanda <n>"`. Si dice OCUPADA, pon la tanda otra vez en `pendiente`, push y termina.
4. Si ya no queda ninguna tanda pendiente ni parcial: desactiva la tarea programada "Top3Hotels: tandas de 50 mejoras" con update_trigger (enabled=false) y termina.

## Regla de Carlos (26-nov): cada ejecución hace unas 50 cosas que NO le necesiten
- Nunca te pares en un punto que necesite a Carlos (cuentas, dinero, accesos, decisiones suyas, datos que solo tiene él): márcalo `[-]` con el motivo, cópialo a "Necesita a Carlos" y sigue.
- Si la tanda en curso se queda sin puntos posibles antes de llegar a ~50 hechos, sigue con los `[ ]` de la siguiente tanda (márcalos con "(adelantado en T<n>)") hasta completar unos 50 o agotar el tiempo.
- Si sobra tiempo, añade contenido real y verificable (más ciudades traducidas, FAQ con datos, guías por barrio con datos de KV) antes que retoques menores.

## Worker: constructor automático (desde 7-dic)
- El cron del Worker top3-live (cada 30 min) ejecuta `bqCron`: 10 páginas por turno, ciudades por demanda, rotando familias (aeropuerto, guías de zonas, estación, familias, mascotas, accesibles, gimnasio, piscina, spa). Índices en KV `<pre>/idx`; sitemap-fx.xml; estado en `/_t3/nc?a=status`.
- Al editar `data/g100/worker.js` no rompas `bqCron`, `fxBuildOne`, `apBuildOne`, `nbBuildOne` ni sus rutas. Jobs de claude-ops: máximo 12 min y solo con la cola run-job libre (un job largo cancela los pendientes de otras webs).

## 1. Trabajo
- Lee los 50 puntos de la tanda. Hazlos por orden de impacto ([A] primero). Si un punto ya está hecho en vivo, márcalo `[x]` con "(ya estaba)". Si es imposible sin Carlos, dinero o datos inventados, `[-]` con el motivo y pásalo a "Necesita a Carlos".
- Dónde está cada cosa:
  - Páginas del servidor de origen: `src/seo/*.ts` (site.ts, growth.ts, organic.ts, gyms.ts, pools.ts, i18n.ts, v6.ts, plus.ts, more.ts). Build: `NITRO_PRESET=cloudflare-pages npm run build` (npm install la primera vez).
  - Worker de borde `top3-live` (portada, destinos nuevos, /find, precios, sitemaps grow): fuente en este repo `edge/top3-live.worker.js`; se publica copiándolo a claude-ops `data/g100/worker.js` y empujando un cambio (línea de comentario) a `jobs/t3g_deploy.py`; resultado en `out/` de claude-ops (`# exit=0`). Antes de tocarlo, compara con claude-ops `data/g100/worker.js` (la verdad es la de claude-ops) y trabaja sobre esa.
- TRAMPA: `src/seo/site.ts` contiene el email de contacto; los comandos bash que lo nombran o leen se bloquean. Edítalo con las herramientas Read/Edit/Grep, nunca con sed/python/cat.
- Fichas /hotel/*: el texto largo lo escribe la función de Supabase top3-seo-agent (tabla en Supabase, solo en/es casi siempre); el origen lo limpia al pintar (`hpCleanContent` en site.ts: quita frases con precios, estancias pasadas y medianas) y el Worker (`g5HpPx`) pone el precio actual en la tarjeta, la tabla y la lista de otras picks.
- Clima: KV `cl/<ciudad>` con `v:2` (media de máximas = T2M + T2M_RANGE/2 de NASA POWER). El Worker no pinta tablas sin `v:2`. Rehacer: jobs/t3_climate_fix.py en claude-ops.
- TRAMPA claude-ops: nunca `git stash && git pull && git stash pop` encadenado; si el pull falla, los cambios se quedan en el stash y el deploy sale sin ellos. Usa `git fetch --depth=50 origin main && git rebase origin/main` con el árbol limpio (commit antes) y comprueba con `git show --stat HEAD` que el commit lleva `data/g100/worker.js`.
- Al publicar el origen, actualiza `SITE_UPDATED` en `src/seo/constants.ts` (fecha "Sitio actualizado" del pie de todas las páginas; desde T40 `SITE_UPDATED15` de t15b.ts la reexporta). Ahí están también las demás fechas y umbrales.
- Antes de mover código entre módulos: `python3 tools/t40/html_snapshot.py snap` con el build anterior y con el nuevo, y `diff` (0 diferencias). `bash tools/t40/tsc_budget.sh`: los errores de TypeScript solo bajan.
- Commits con `git -c user.name=Claude -c user.email=noreply@anthropic.com`. Nunca push --force.
- Reglas de Carlos: nada de datos inventados, estancias ni reseñas falsas; sin escasez falsa; sin rayas largas (—) en textos; tocar una tarjeta de hotel lleva directo a Booking sin fechas; el Lujo es 5 estrellas si la ciudad lo tiene; no gastar dinero; no enviar nada a terceros; nunca su teléfono.

## 2. Comprobar antes de publicar
- LÍMITE DE PAGES (7-dic): el deploy de web-lovable falla ("Build failed", sin más detalle) si el `_worker.js` de todas las webs pasa de 25 MiB sin comprimir. Mídelo antes de publicar: copia `_worker.js` de la rama ya preparada a una carpeta con un wrangler.toml (`main="_worker.js/index.js"`, `no_bundle=true`, regla ESModule para js/mjs) y `npx wrangler@4 deploy --dry-run --outdir x`: la línea `Total Upload` debe quedar por debajo de 25.600 KiB. `npm run build` ya quita espacios del SSR (tools/minify-worker.mjs, unos 1,9 MiB menos).
- Servidor local: `node` con `dist/_worker.js/index.js` + ASSETS desde `dist` (receta en memoria: puerto 8787; script ejemplo en docs/tandas/serve.mjs).
- Rastreo de los sitemaps locales (7 idiomas + muestra de 800 fichas): todas 200, indexables, canonical propio, 0 títulos duplicados (script docs/tandas/crawl.py).
- Capturas móvil (iPhone 13) y escritorio de las páginas tocadas con Playwright (`NODE_PATH=$(npm root -g)`), sin scroll horizontal ni errores de consola.

## 3. Publicar
- Origen (pub/_lovable de webs-estaticas): `git fetch --depth 3 origin pub/_lovable && git checkout -B tN origin/pub/_lovable`; `git rm -rq --sparse _worker.js/top3`; copia `dist/_worker.js/.` a `_worker.js/top3/` (sin wrangler.json); assets nuevas de `dist/assets` que no existan en la rama a `assets/` (con `git add --sparse`); `robots.txt` si cambió. Comprueba que el diff solo toca `_worker.js/top3/`, `assets/`, `robots.txt`, `brand/`, `og/`. Commit, rebase sobre origin y push. En vivo en ~2 min.
- Worker: ver arriba. Anota en la bitácora el commit de claude-ops y el de rollback.
- Verifica en vivo (curl con User-Agent de navegador, 2 s entre peticiones; el sitio da 429 si vas rápido) 10 URL tocadas + realhunt.co, jurimatch.com, kolaboro.com en 200.
- IndexNow de las URL cambiadas: clave `32dc9044fbd94643bf577cc240a9a384` (POST a https://api.indexnow.org/indexnow, lotes de 9.500).
- Si algo se rompe en producción: revert del commit de pub/_lovable o rollback del Worker y anótalo.

## 4. Cerrar la tanda
- Marca cada punto en `docs/MEJORAS-1000-TANDAS.md`; `estado.json`: tanda `hecha` con `fin`, `hechos`, `parciales`, `descartados`, commits.
- Añade 5 líneas a `docs/tandas/log.md` (qué cambió, URLs de ejemplo, commits, fallos).
- Actualiza el doc del proyecto `claude/top3hotels-1000-tandas.md` (ronda 1) o `claude/top3hotels-ronda2-1000.md` (ronda 2) con el plan de esa ronda; si Projects responde que el proyecto está lleno, sáltalo y anótalo en log.md (no borres docs para hacer sitio) (project_write con local_path) si la herramienta Projects está disponible.
- `bash coord/c.sh hecho B top3hotels.com "tanda <n>: <resumen>"`.
- Resumen final en castellano, 4 líneas: tanda, cuántos hechos/parciales/descartados, ejemplos en vivo, qué necesita a Carlos.
