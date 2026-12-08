## npm audit

Totals: info 0, low 1, moderate 0, high 2, critical 5 (total 8)

| Package | Severity | Direct | Advisory | Affected | Fix |
|---|---|---|---|---|---|
| @tanstack/react-start | critical | yes | [TanStack Router: Unauthenticated reflected XSS in TanStack Start server-function responses](https://github.com/advisories/GHSA-qx66-fv34-fjm8) | >=1.143.12 <1.168.60 | @tanstack/react-start 1.170.1 |
| @tanstack/start-server-core | critical | no | [TanStack Router: Unauthenticated reflected XSS in TanStack Start server-function responses](https://github.com/advisories/GHSA-qx66-fv34-fjm8) | >=1.143.12 <1.169.39 | @tanstack/react-start 1.170.1 |
| vite | high | yes | [launch-editor: escapeCmdArgs() omits % escaping on Windows](https://github.com/advisories/GHSA-698v-4r3x-3vcv) | >=8.0.0 <=8.1.5 | vite 8.4.2 |
| vite | high | yes | [launch-editor: Editor CLI flag misinterpretation causing arbitrary command execution for some editors](https://github.com/advisories/GHSA-r825-w8mm-5pxw) | >=8.0.0 <=8.1.5 | vite 8.4.2 |
| vite | high | yes | [launch-editor: `fs.existsSync()` existence check can be bypassed on Windows](https://github.com/advisories/GHSA-587h-7wmj-h5pm) | >=8.0.0 <=8.1.5 | vite 8.4.2 |
| vite | high | yes | [Vite: Cross origin script execution through Vite custom middleware](https://github.com/advisories/GHSA-9jrq-w75r-8gcw) | >=8.0.0 <=8.1.5 | vite 8.4.2 |
| vite | high | yes | [Vite: Files outside `server.fs.allow` could be served when project paths match system paths on non-Windows machine](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) | >=8.0.0 <=8.1.5 | vite 8.4.2 |
| zod | high | yes | [Zod can exhaust memory while validating oversized constrained collections](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) | <4.6.6 | zod 4.6.7 (major) |
| esbuild | low | yes | [esbuild allows arbitrary file read when running the development server on Windows](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr) | >=0.27.3 <0.28.1 | True |

### Lectura (8-dic-2026, T39.29/T39.30)
- La alerta crítica (GHSA-qx66-fv34-fjm8) es un XSS reflejado en las respuestas de *server functions* de TanStack Start. El origen no define ninguna (`createServerFn` no aparece en `src/`; solo `src/start.ts` filtra el tipo en un middleware) y `/_serverFn/...` en vivo responde 301, así que la vía no está expuesta hoy. Arreglo: `@tanstack/react-start` 1.168.60 o superior, que arrastra `@tanstack/react-router` 1.170.41 (hoy fijado a 1.170.18 en package.json).
- vite 8.1.5 y esbuild: avisos del servidor de desarrollo (Windows, middleware de dev); no llegan a producción (el sitio sirve el build). Arreglo: vite 8.4.2.
- zod 3.x: agotamiento de memoria con colecciones enormes; el sitio no valida entradas de usuarios con zod en el servidor.
- No subo versiones en esta tanda: el proyecto lo edita Lovable con `bun.lock` y cambiar package.json sin regenerar ese lock puede romper el editor. Queda en "Necesita a Carlos" (decidir si se actualiza desde Lovable).
