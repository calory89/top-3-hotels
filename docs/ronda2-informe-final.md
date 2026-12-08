# Ronda 2 de Top3Hotels: informe final (T40.49, 8-dic-2026)

Ronda 2 = tandas 21 a 40 de `docs/MEJORAS-1000-RONDA2.md` (1.000 puntos), del 7 al 8 de diciembre de 2026, en tareas programadas de unos 50 puntos. Cifras sacadas de las casillas del plan y de comprobaciones hechas hoy; lo que no se pudo medir se dice.

## Resultado de los 1.000 puntos

| | Puntos | % |
|---|--:|--:|
| Hechos `[x]` | 843 | 84.3 % |
| Parciales `[~]` | 79 | 7.9 % |
| Descartados `[-]` (con motivo; la mayoría necesitan a Carlos o el Worker) | 78 | 7.8 % |

| Tanda | Tema | Hechos | Parciales | Descartados |
|---|---|--:|--:|--:|
| 21 | Calidad del sitio e indexación (Google solo muestra ~123 páginas por semana) | 35 | 5 | 10 |
| 22 | Las ciudades que ya tienen impresiones en Google (páginas héroe) | 34 | 14 | 2 |
| 23 | Contenido útil y propio en las 300 ciudades con más demanda | 44 | 3 | 3 |
| 24 | Diseño "alucinante" de la portada | 14 | 4 | 32 |
| 25 | Diseño de la página de ciudad v2 | 39 | 10 | 1 |
| 26 | Fichas de hotel v2 | 48 | 2 | 0 |
| 27 | Funcionalidades interactivas | 48 | 2 | 0 |
| 28 | Móvil y app instalable | 48 | 1 | 1 |
| 29 | Velocidad v2 | 42 | 5 | 3 |
| 30 | Conversión y confianza en el clic | 42 | 1 | 7 |
| 31 | Idiomas v2 | 42 | 7 | 1 |
| 32 | Enlazado interno guiado por datos | 46 | 1 | 3 |
| 33 | Datos estructurados y resultados enriquecidos v2 | 46 | 1 | 3 |
| 34 | Que la IA nos cite (hoy 1 de 48 respuestas) | 47 | 2 | 1 |
| 35 | Autoridad y confianza (E-E-A-T) | 40 | 5 | 5 |
| 36 | Guías editoriales con datos reales | 46 | 1 | 3 |
| 37 | Accesibilidad y calidad de texto v2 | 48 | 2 | 0 |
| 38 | Herramientas para viajeros v2 | 46 | 4 | 0 |
| 39 | Automatización, tests y monitorización v2 | 47 | 2 | 1 |
| 40 | Limpieza técnica y deuda | 41 | 7 | 2 |

La tanda con más descartes es la 24 (portada, 32): la portada en vivo la pinta el Worker top3-live, al que las tareas programadas no llegan.

## Antes y después

| Medida | Antes (base de la ronda) | Ahora (8-dic) | Fuente |
|---|---|---|---|
| Impresiones en Google por semana | 283 (informe GSC del 30-nov) | sin dato nuevo: el último informe GSC del repo es del 30-nov | docs/gsc-weekly |
| Posición media en Google | 63,8 | sin dato nuevo | docs/gsc-weekly |
| Respuestas de IA que citan top3hotels.com | 1 de 48 (nov) | 1 de 48 (informe de dic, hecho al empezar la ronda; el próximo es mensual) | docs/ai-citations |
| URL de los 7 sitemaps de idioma + 800 fichas en 200, indexables, canonical propio | 30.003 URL sin canonicals cruzados (T21.5) | 30.169 de 30.169 en 200, indexables y con canonical propio | docs/tandas/crawl.py, local |
| Títulos duplicados en esas URL | sin medida común | 0 | docs/tandas/crawl.py |
| Errores de TypeScript (`tsc --noEmit`) | 150 | 44, con presupuesto en CI | tools/t40/tsc_budget.sh |
| Pruebas unitarias en CI | 23 (formatos y JSON-LD) | 44 (formatos 10, ayudantes 21, JSON-LD 13) + lint de módulos limpios + presupuesto de tsc | .github/workflows/ci-tests.yml |
| Tamaño del Worker de todas las webs (límite de Pages 25.600 KiB) | 25 MiB y deploy fallido (7-dic) | 24.190 KiB | wrangler --dry-run |

Lo que falta para cerrar la comparación: el informe GSC de diciembre (impresiones, posición y páginas con impresiones) y el siguiente informe mensual de citas de IA. Ver "Necesita a Carlos (ronda 2)" al final del plan.

## Pendiente de acceso al Worker

Los puntos W.* de la ronda 1 que solo se pueden hacer en el Worker top3-live: 69 hechos, 19 parciales y 158 sin empezar. Las tareas programadas no tienen acceso a claude-ops, y una sesión interactiva tiene el Worker marcado "en curso" desde el 7-dic; se hacen en esa sesión o cuando Carlos dé acceso.

## Qué dejó la ronda para trabajar mejor

- Red de seguridad para refactorizar: `tools/t40/html_snapshot.py` (281 URL byte a byte).
- Módulos por familia (`guides.ts`, `fmt.ts`, `constants.ts`, `lib/log.ts`) y regla en ADR-8.
- CI en cada push: formatos, ayudantes, JSON-LD, lint de módulos limpios, presupuesto de tsc, lint y tamaño del Worker.
- Informe semanal único (`docs/gsc-weekly/informe-*.md`) con búsqueda, workflows y velocidad.
- Documentación: README, arquitectura, ADR, publicar el origen, añadir una ciudad, índice de tools/.
