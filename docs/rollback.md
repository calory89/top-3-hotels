# Rollback por versión (T20.42)

Generado por `tools/t20/rollback_table.py` desde `docs/tandas/estado.json`. Cada publicación del origen reemplaza `_worker.js/top3/` entero,
así que deshacer una tanda es revertir su commit de pub/_lovable (y los posteriores si dependen de él). Nunca push --force.

## Worker top3-live (claude-ops)

| versión (cabecera x-t3-live) | fecha | commit claude-ops | rollback |
|---|---|---|---|
| v17 (g100) | 2026-11-21 | ver edge/README.md | copia en edge/top3-live.worker.js de este repo |
| v25t1 | 2026-11-26 | 0969bf40 | out/g100/worker_raw.bin en claude-ops (copia de la versión anterior) |

La versión en vivo se ve con `curl -sI https://www.top3hotels.com/rome | grep x-t3-live`.

## Origen y repositorio por tanda

| tanda | cierre | repo | commit | cómo deshacer |
|---|---|---|---|---|
| T1 | 2026-11-26T11:20:00Z | pub/_lovable | `6ab079df` | `git revert 6ab079df` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T1 | 2026-11-26T11:20:00Z | top-3-hotels | `7e95339` | `git revert 7e95339` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T1 | 2026-11-26T11:20:00Z | claude-ops | `83aafc7d` | Worker: volver a publicar out/g100/worker_raw.bin (copia previa) con el job de claude-ops; commit 83aafc7d |
| T1 | 2026-11-26T11:20:00Z | claude-ops | `0969bf40` | Worker: volver a publicar out/g100/worker_raw.bin (copia previa) con el job de claude-ops; commit 0969bf40 |
| T1 | 2026-11-26T11:20:00Z | claude-ops | `8789d7ff` | Worker: volver a publicar out/g100/worker_raw.bin (copia previa) con el job de claude-ops; commit 8789d7ff |
| T1 | 2026-11-26T11:20:00Z | retoma1 pub/_lovable | `758fe34` | `git revert 758fe34` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T1 | 2026-11-26T11:20:00Z | retoma1 top-3-hotels | `0733778` | `git revert 0733778` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T1 | 2026-11-26T11:20:00Z | retoma2 pub/_lovable | `c5b640118` | `git revert c5b640118` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T1 | 2026-11-26T11:20:00Z | retoma2 top-3-hotels | `2c1b9cc` | `git revert 2c1b9cc` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T2 | 2026-11-26T12:40:00Z | pub/_lovable | `9c0ce08` | `git revert 9c0ce08` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T2 | 2026-11-26T12:40:00Z | pub/_lovable | `3698e89` | `git revert 3698e89` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T2 | 2026-11-26T12:40:00Z | top-3-hotels | `ca5300d` | `git revert ca5300d` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T2 | 2026-11-26T12:40:00Z | top-3-hotels | `44ef7d8` | `git revert 44ef7d8` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T4 | 2026-11-26T13:58:00Z | pub/_lovable | `51f70e4` | `git revert 51f70e4` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T4 | 2026-11-26T13:58:00Z | pub/_lovable | `f9ce87f` | `git revert f9ce87f` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T4 | 2026-11-26T13:58:00Z | retoma2 pub/_lovable | `3333450` | `git revert 3333450` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T4 | 2026-11-26T13:58:00Z | retoma2 top-3-hotels | `bdc1bfa` | `git revert bdc1bfa` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T6 | 2026-11-26T14:42:00Z | pub/_lovable | `06b9cd2` | `git revert 06b9cd2` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T6 | 2026-11-26T14:42:00Z | pub/_lovable | `8c48e49` | `git revert 8c48e49` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T6 | 2026-11-26T14:42:00Z | pub/_lovable | `a624267` | `git revert a624267` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T7 | 2026-11-26T17:20:00Z | pub/_lovable | `e1df6ab` | `git revert e1df6ab` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T7 | 2026-11-26T17:20:00Z | pub/_lovable | `7a880e9` | `git revert 7a880e9` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T7 | 2026-11-26T17:20:00Z | top-3-hotels | `0003e47` | `git revert 0003e47` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T7 | 2026-11-26T17:20:00Z | top-3-hotels | `077acdd` | `git revert 077acdd` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T7 | 2026-11-26T17:20:00Z | retoma2 pub/_lovable | `d8bcb15` | `git revert d8bcb15` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T7 | 2026-11-26T17:20:00Z | retoma2 top-3-hotels | `137a27c` | `git revert 137a27c` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T8 | 2026-11-26T17:40:00Z | pub/_lovable | `da41405` | `git revert da41405` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T8 | 2026-11-26T17:40:00Z | pub/_lovable | `b1bd190` | `git revert b1bd190` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T8 | 2026-11-26T17:40:00Z | top-3-hotels | `d84992d` | `git revert d84992d` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T11 | 2026-11-26T18:55:00Z | pub/_lovable | `477e533` | `git revert 477e533` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T11 | 2026-11-26T18:55:00Z | top-3-hotels | `32e99e2` | `git revert 32e99e2` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T12 | 2026-11-26T20:30:00Z | pub/_lovable | `a9683ba` | `git revert a9683ba` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T12 | 2026-11-26T20:30:00Z | top-3-hotels | `91c4c83` | `git revert 91c4c83` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T13 | 2026-11-26T21:05:00Z | pub/_lovable | `ed5a249` | `git revert ed5a249` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T13 | 2026-11-26T21:05:00Z | top-3-hotels | `a5aed0b` | `git revert a5aed0b` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T13 | 2026-11-26T21:05:00Z | top-3-hotels | `57ef0ec` | `git revert 57ef0ec` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T14 | 2026-11-26T21:55:00Z | pub/_lovable | `3e17e64` | `git revert 3e17e64` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T14 | 2026-11-26T21:55:00Z | top-3-hotels | `7ce6167` | `git revert 7ce6167` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T15 | 2026-11-26T23:05:00Z | pub/_lovable | `8eb5c65` | `git revert 8eb5c65` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T15 | 2026-11-26T23:05:00Z | pub/_lovable | `d173d9b` | `git revert d173d9b` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T15 | 2026-11-26T23:05:00Z | top-3-hotels | `dd2777c` | `git revert dd2777c` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T15 | 2026-11-26T23:05:00Z | top-3-hotels | `1954cda` | `git revert 1954cda` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T16 | 2026-11-27T01:00:00Z | top-3-hotels | `480b764` | `git revert 480b764` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T16 | 2026-11-27T01:00:00Z | pub/_lovable | `1127bc2` | `git revert 1127bc2` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T16 | 2026-11-27T01:00:00Z | retoma2 top-3-hotels | `aa5ee26` | `git revert aa5ee26` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T16 | 2026-11-27T01:00:00Z | retoma2 pub/_lovable | `667b760` | `git revert 667b760` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T17 | 2026-11-27T02:20:00Z | pub/_lovable | `41e4703` | `git revert 41e4703` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T17 | 2026-11-27T02:20:00Z | pub/_lovable | `006801f` | `git revert 006801f` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T17 | 2026-11-27T02:20:00Z | top-3-hotels | `6e98994` | `git revert 6e98994` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T17 | 2026-11-27T02:20:00Z | top-3-hotels | `281aa80` | `git revert 281aa80` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T19 | 2026-11-27T03:00:00Z | top-3-hotels | `cbcb07e` | `git revert cbcb07e` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T19 | 2026-11-27T03:00:00Z | pub/_lovable | `417f10f` | `git revert 417f10f` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T20 | 2026-11-27T04:35:00Z | pub/_lovable | `df6291c` | `git revert df6291c` en la rama pub/_lovable de webs-estaticas y push (en vivo en ~2 min) |
| T20 | 2026-11-27T04:35:00Z | top-3-hotels | `195fe89` | `git revert 195fe89` en main (solo código y documentos; lo que está en vivo sale de pub/_lovable) |
| T20 | 2026-11-27T04:35:00Z | monitor-data | `e7fedbe` | e7fedbe |
