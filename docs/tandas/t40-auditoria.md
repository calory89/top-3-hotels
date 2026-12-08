# Auditoría del repositorio (T40, adelantada en T39)

Generado por `tools/t40/repo_audit.py`. Nunca imprime valores de secretos.

## Secretos

- 0 coincidencias en 13473 archivos versionados.

La clave pública de IndexNow y la clave anónima de Supabase (rol anon) son públicas por diseño y no cuentan como secreto.

## Dependencias sin uso en src/

3 de 52 dependencias de producción no aparecen en ningún import de src/ ni en la configuración:

- `@hookform/resolvers`
- `date-fns`
- `zod`

No las quito: vienen de la plantilla de Lovable (componentes shadcn que el editor puede usar) y el build las descarta (tree-shaking), así que no pesan en el Worker. Quitarlas es decisión del proyecto en Lovable.

## Licencias de las dependencias directas

MIT: 67, Apache-2.0: 2, ISC: 1

- Todas permisivas (MIT, ISC, Apache-2.0, BSD, MPL-2.0).

## Peso

- Árbol de trabajo (sin .git ni node_modules): 449.2 MB en 13473 archivos versionados
- .git (clon de profundidad 50): 370.4 MB

Archivos versionados más grandes:

- 11.9 MB src/generated/catalogue-packed.json
- 3.1 MB public/data/t3d/pools.df88d3bd9e.json
- 2.6 MB public/data/t3d/gyms.a31e866601.json
- 2.0 MB docs/tandas/t20/visual/base/city-mobile.png
- 2.0 MB src/generated/hotel-extras.json
- 2.0 MB docs/tandas/t5-capturas/_hotel_hotel-elide-rome-movil.jpg
- 2.0 MB docs/tandas/t28b-capturas/vivo/despues-rome.png
- 2.0 MB docs/tandas/t28b-capturas/mobile/iPad-Mini-.png
- 1.8 MB docs/tandas/t28b-capturas/mobile/iPad-Mini-rome.png
- 1.8 MB docs/tandas/t18-capturas/movil_de_rome.png
- 1.8 MB docs/tandas/t22-capturas/movil_baghdad.png
- 1.8 MB docs/tandas/t22-capturas/oscuro-movil_baghdad.png

docs/tandas: 311.8 MB, de ellos capturas 272.2 MB. Carpetas más pesadas:

- 37.4 MB docs/tandas/t22-capturas
- 35.2 MB docs/tandas/t20
- 23.9 MB docs/tandas/t28b-capturas
- 18.7 MB docs/tandas/t31-capturas
- 15.1 MB docs/tandas/t16-capturas
- 14.5 MB docs/tandas/t11-capturas
- 13.3 MB docs/tandas/t16r2-capturas
- 12.0 MB docs/tandas/t6-capturas
- 11.2 MB docs/tandas/t15-capturas
- 10.3 MB docs/tandas/t12-capturas

Imágenes de public/ de más de 150 KB: 1

- 155 KB public/og/h22/guildford.jpg

## .gitignore

- Cubre node_modules, dist, .wrangler, .output, .env, .DS_Store y logs.
- Versionados que no deberían: 0

