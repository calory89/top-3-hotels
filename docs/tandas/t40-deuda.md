# T40: limpieza técnica y deuda (8-dic-2026, tanda programada)

Medidas y decisiones de los puntos de la tanda 40 que no acaban en un cambio de código. Lo que sí cambió el código está en `docs/origin-changelog.md`.

## Red de seguridad para refactorizar (T40.2)
`tools/t40/html_snapshot.py` guarda el HTML de 281 URL locales (170 de los 7 sitemaps de idioma, 30 fichas, las 77 guías, 404 y herramientas) y compara byte a byte antes y después. Antes de esta tanda se comprobó que dos capturas seguidas del mismo build salen idénticas (0 diferencias), así que cualquier diferencia es un cambio real.

Resultado de la tanda: 281 URL comparadas, 0 diferencias tras mover las guías a `src/seo/guides.ts`, los formatos a `src/seo/fmt.ts`, las fechas y umbrales a `src/seo/constants.ts`, y tras los arreglos de tipos. (Una ficha salió una vez con 301 por el límite de 5 s de Supabase; repetida, idéntica.)

## T40.2 Partir el enrutador principal
Hecho en esta tanda: familia de guías (unas 100 líneas: `/guides`, `/guides/<slug>` en 7 idiomas) y ayudantes de formato (unas 35). Siguientes candidatos, por tamaño y por lo poco que comparten con el resto:
1. Fichas de hotel (`hotelPage`, `hotelSitemap`, `hpCleanContent` y su CSS, unas 370 líneas).
2. Páginas de información (about, método, partners, media kit, contacto, legales, unas 200 líneas). Ojo: contienen el email de contacto, solo con Read/Edit.
3. Página de ciudad (`cityPage`, `card`, unas 450 líneas): la más usada, la última.
Regla: mover sin tocar el HTML, comprobar con `html_snapshot.py` y dejar reexportados los nombres antiguos.

## T40.3 Tipos estrictos
`tsc --noEmit` pasaba de 150 errores a 44 con cambios solo de tipos (sin efecto en el JavaScript generado): 101 accesos a índices escritos como `obj["x"]` (regla `noPropertyAccessFromIndexSignature`) y tipos opcionales con `| undefined` (regla `exactOptionalPropertyTypes`). `tools/t40/tsc_budget.sh` en CI falla si vuelven a subir. Los 44 que quedan están en gyms.ts y pools.ts (20, mismos tipos `FxPick` y `Price`), el enrutador principal (16) y 8 sueltos; arreglarlos pide tocar tipos compartidos de ciudad y ficha, mejor en una tanda con tiempo para revisarlos uno a uno.

## T40.4 Código muerto
Informe en `docs/tandas/t40-codigo-muerto.md` (`tools/t40/dead_code.py`). Borradas 5 exportaciones que nadie usaba (`t12bTx`, `ccOfCountry`, `ED_LANGS`, `TOOLS_LANGS19`, `T36_DAY`) y la función `fmtPostDate`. Se dejan:
- 37 componentes de `src/components/ui/` sin importar: vienen de la plantilla de Lovable y el editor los ofrece; no entran en el bundle.
- `src/lib/ranking.ts` (`selectTopThree`, `explainScore`): es la interfaz de puntuación que pide el prompt original de Lovable.
- `ownReviewLd` (lo usa la prueba `tools/t13/ld13.test.mjs`), `PATHS19`, `PATHS38` y `gal31` (listas y textos documentales de sus tandas).

## T40.5 Formatos
`src/seo/fmt.ts`: `esc`, `money`, `moneyL`, `intL`, `scoreL`, `fmtInt`, `range`, `json` y la tabla de locales `NLOC`. Usan el módulo: el enrutador principal, t11, t14, t36, filterx y t39. Se dejan con su propia copia los `esc` de filters.ts, t13b.ts, t23.ts y t23b.ts porque no escapan la comilla simple: cambiarlos cambiaría el HTML (`'` pasaría a `&#39;`), sin fallo de seguridad porque solo escriben atributos con comillas dobles.

## T40.6 Textos i18n por idioma
Medido: unas 2.370 entradas de texto por idioma repartidas en 30 módulos (las que más: t19.ts 343, el enrutador 295, hotel5.ts 258, reasons-i18n.ts 192, t32.ts 174). Están junto a la plantilla que las usa, en objetos `{ en, es, de, fr, it, pt, da }`. Pasarlas a un archivo por idioma tocaría casi todos los módulos a la vez y rompería la regla de "un cambio comprobable por commit" que pide Lovable. Decisión: los módulos nuevos de familia (como `guides.ts`) llevan sus textos dentro; no se mueven los antiguos.

## T40.7 Datos generados duplicados
Medido con md5 sobre `src/generated` (19 MB), `public` (35 MB) y `data` (101 MB): solo 2 pares idénticos, `public/og.png` = `public/og/en.png` (la primera es la imagen por defecto que piden enlaces antiguos) y `data/gyms/_cities.json` = `data/pools/_cities.json` (cada proceso lee la suya). No hay catálogo ni blog duplicado: `catalogue-packed.json` es el único catálogo y `blog.json` (en/es) y `guides-i18n.json` (de/fr/it/pt/da) no se solapan.

## T40.8 Tamaño del bundle del origen
Medido: 20,46 MiB tras `minify-worker` (22,38 sin minificar). Reparto: catálogo empaquetado 12,5 MB (61 %), SSR 5,0 MB, `hotel-extras` 2,1 MB, `city-extras` 0,7 MB, router de TanStack 0,55 MB, portada 0,19 MB. El catálogo ya va sin espacios. Lo que bajaría de verdad es servir el catálogo desde KV o desde `/data/*.json` en vez de llevarlo dentro del Worker, que es un cambio de arquitectura del Worker (W) y de la carga de datos.

## T40.11 Linter y formateador
`eslint.config.js` (typescript-eslint + prettier, `.prettierrc` con 100 columnas) ya existía, pero pasarlo a todo `src/` daría miles de cambios de formato. Desde T40, `tools/t40/lint-clean.txt` lista los archivos que deben pasar `eslint` limpio y CI los comprueba: fmt.ts, guides.ts, lib/log.ts y lib/error-page.ts. Cada módulo nuevo entra en la lista.

## T40.12 y T40.13 Dependencias y versiones
- Sin uso en `src/`: `@hookform/resolvers`, `date-fns`, `zod` (ya medido en T39). No entran en el bundle; se quedan porque son de la plantilla de Lovable.
- Versiones fijadas por Lovable (`bun.lock`): TanStack Router 1.170.18 (hay 1.171.0), Start 1.168.32 (1.170.1), Vite 8.1.5 (8.4.2). Subirlas desde aquí deja `bun.lock` desfasado y el editor de Lovable instalaría otra cosa: se hace desde Lovable (Necesita a Carlos). Se añade `.nvmrc` con Node 22, la versión de CI.

## T40.15, T40.16 y T40.18 Nombres, comentarios y datos frente a plantillas
- Nombres: los módulos `tNN.ts` llevan el número de la tanda que los creó y sus funciones el sufijo (`toolsPage19`, `cite14`). Renombrarlos todos cambiaría cientos de imports sin ganar nada comprobable. Regla desde T40: los módulos nuevos se nombran por familia (`guides.ts`, `fmt.ts`, `constants.ts`, `lib/log.ts`) sin sufijo.
- Comentarios: 0 TODO, FIXME o HACK en `src/`. Corregida la cabecera del enrutador ("Six languages" cuando son 7) y añadida la nota de qué se movió.
- Datos y plantillas: fechas y umbrales sueltos pasan a `src/seo/constants.ts` (T40.17); los datos grandes ya viven en `src/generated/*.json`. Lo que sigue mezclado son los textos en 7 idiomas dentro de las plantillas (ver T40.6).

## T40.25 Compatibilidad con Lovable
Comprobado en esta tanda: sin reescribir historia (sin force push, sin amend de commits subidos), `package.json` y `bun.lock` sin tocar, el build de Lovable (`vite build`) pasa, las rutas de `src/routes/` (vista previa del editor) siguen igual. Los módulos nuevos son TypeScript normal que el editor abre sin más.
