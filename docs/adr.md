# Decisiones técnicas (ADR) (T40.40, adelantado en T39, 8-dic-2026)

Formato corto: contexto, decisión, consecuencias. Solo decisiones que ya están en el código o en los documentos del proyecto; las fechas son las de su primera aparición en el repositorio o en `docs/tandas/log.md`.

## ADR-1. Páginas SEO renderizadas en el servidor como HTML plano
- Contexto: miles de ciudades y fichas en 7 idiomas que tienen que indexarse rápido y pesar poco.
- Decisión: `src/seo/*` genera HTML con plantillas de texto (`page()`, `html()`), sin React; la app TanStack Start solo responde lo que `handleSeo` no reconoce.
- Consecuencias: páginas ligeras y rápidas; todo texto dinámico debe pasar por `esc()` (lo vigila `tools/t40/xss_scan.py`).

## ADR-2. Worker de borde delante del origen
- Contexto: precios actuales, clima y familias nuevas cambian más a menudo que el código del origen.
- Decisión: el Worker `top3-live` (claude-ops) recibe todo el tráfico, pinta lo que depende de KV y cachea el origen.
- Consecuencias: una página rara en vivo puede ser del Worker (`x-t3-vid`); las tareas sin acceso a claude-ops lo anotan como "W" en el plan.

## ADR-3. Publicación por la rama pub/_lovable de webs-estaticas
- Contexto: varias webs comparten un despliegue de Cloudflare Pages con un límite de 25 MiB para `_worker.js`.
- Decisión: el build del origen se copia a `_worker.js/top3/` y se mide antes de publicar; `tools/minify-worker.mjs` quita espacios del SSR.
- Consecuencias: cada publicación sustituye la carpeta entera, así que deshacer es un `git revert` (`tools/t39/rollback_origin.sh`).

## ADR-4. Datos empaquetados en el repositorio
- Contexto: el catálogo (1.000+ ciudades, 3 picks cada una) se consulta en cada página.
- Decisión: `src/generated/catalogue-packed.json` con diccionario de cadenas y esquemas (`unpack()`), más índices separados.
- Consecuencias: build reproducible y sin llamadas a bases de datos por página; cambiar picks es cambiar archivos generados (con historial público en `overrides.json`).

## ADR-5. Nada inventado
- Contexto: la confianza del sitio depende de que cada cifra se pueda comprobar.
- Decisión: solo datos de fuentes citadas (Booking.com, NASA POWER, GeoNames, OpenStreetMap, organizadores oficiales); sin reseñas ni estancias propias, sin escasez falsa, sin rayas largas en textos.
- Consecuencias: si falta un dato, la página lo dice o no se indexa (ciudades sin 3 picks: noindex). Lo vigilan qa-weekly y site-checks-weekly.

## ADR-6. Pruebas sobre el sitio en vivo, en serie y sin avisos a terceros
- Contexto: el sitio responde 429 a clientes rápidos y el proyecto no quiere enviar datos fuera.
- Decisión (T39.22): un solo calendario semanal (`weekly.yml`) que lanza cada comprobación una detrás de otra; las alertas solo viven en el resumen de cada ejecución y en el informe semanal.
- Consecuencias: una ejecución larga los lunes; cada comprobación sigue pudiéndose lanzar sola.

## ADR-7. Sin package-lock en el repositorio
- Contexto: Lovable gestiona dependencias con `bun.lock`.
- Decisión: `package-lock.json` está en `.gitignore`; los workflows usan `cache-dependency-path: package.json` (T39) y `audit-monthly.yml` resuelve un lock temporal para `npm audit`.
- Consecuencias: subir versiones se decide en Lovable para que `bun.lock` siga coherente.

## ADR-8. Módulos nuevos por familia y refactor sin cambiar el HTML (T40, 8-dic-2026)
- Contexto: el enrutador principal pasaba de 3.400 líneas y cada tanda añadía un `tNN.ts`.
- Decisión: el código nuevo o movido va a módulos con nombre de familia (`guides.ts`, `fmt.ts`, `constants.ts`, `lib/log.ts`), pasa `eslint` limpio (`tools/t40/lint-clean.txt`) y se mueve solo si `tools/t40/html_snapshot.py` da 0 diferencias en 281 URL. Los nombres antiguos se reexportan.
- Consecuencias: el enrutador se va vaciando por partes sin riesgo para el SEO; los módulos `tNN.ts` antiguos no se renombran.
