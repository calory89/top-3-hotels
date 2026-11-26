# Bitácora de tandas Top3Hotels


## Tanda 1 (26-nov, sesión manual) · parcial: 13 hechos, 7 parciales, 30 sin empezar
- Clima de fichas: se mostraban extremos del mes (Roma 41° / -5°); ahora medias reales (Roma 11-32°), 2.627 ciudades rehechas en KV, el resto oculto hasta tener datos.
- Fichas /hotel/*: fuera precios congelados, estancias pasadas, mediana y "ahorras X"; precio actual en tarjeta, tabla y otras picks; título sin "honest review"; un solo "Skip to content".
- Ciudad DE/FR/IT/PT/DA: FAQ con formato local y sin citas inglesas; portada DE ya no dice 1.295 ciudades. Meta descripciones cortadas en fin de frase.
- Commits: pub/_lovable 6ab079df, top-3-hotels 7e95339, claude-ops 83aafc7d (clima), 0969bf40 (Worker v25t1), 8789d7ff (clima 2ª pasada). Rollback Worker: out/g100/worker_raw.bin.
- Fallo: el primer deploy del Worker salió sin cambios por un stash; redeploy 0969bf40. Ver trampa en el runbook.
- IndexNow: 18.954 URL (fichas de hotel y ciudades DE/FR/IT/PT/DA), 200. En vivo comprobado: /hotel/hotel-elide-rome (precio de la tarjeta 40 € → precio actual 71 €, sin estancias pasadas, un solo enlace de salto, clima 11-32°), /de/rome (9,0/10 · 1.857 · 154 €); realhunt, jurimatch, kolaboro 200.
