# Bitácora de tandas Top3Hotels


## Tanda 1 (26-nov, sesión manual) · parcial: 13 hechos, 7 parciales, 30 sin empezar
- Clima de fichas: se mostraban extremos del mes (Roma 41° / -5°); ahora medias reales (Roma 11-32°), 2.627 ciudades rehechas en KV, el resto oculto hasta tener datos.
- Fichas /hotel/*: fuera precios congelados, estancias pasadas, mediana y "ahorras X"; precio actual en tarjeta, tabla y otras picks; título sin "honest review"; un solo "Skip to content".
- Ciudad DE/FR/IT/PT/DA: FAQ con formato local y sin citas inglesas; portada DE ya no dice 1.295 ciudades. Meta descripciones cortadas en fin de frase.
- Commits: pub/_lovable 6ab079df, top-3-hotels 7e95339, claude-ops 83aafc7d (clima), 0969bf40 (Worker v25t1), 8789d7ff (clima 2ª pasada). Rollback Worker: out/g100/worker_raw.bin.
- Fallo: el primer deploy del Worker salió sin cambios por un stash; redeploy 0969bf40. Ver trampa en el runbook.
- IndexNow: 18.954 URL (fichas de hotel y ciudades DE/FR/IT/PT/DA), 200. En vivo comprobado: /hotel/hotel-elide-rome (precio de la tarjeta 40 € → precio actual 71 €, sin estancias pasadas, un solo enlace de salto, clima 11-32°), /de/rome (9,0/10 · 1.857 · 154 €); realhunt, jurimatch, kolaboro 200.

## Tanda 1, retoma 1 (26-nov 09:16, programada) · parcial: 31 hechos, 8 parciales, 11 sin hacer
- Origen: metas de ciudad sin nombres cortados ("und ein Luxushotel"), tarjetas/tabla/"De un vistazo" con formato local, fechas de referencia locales, fuera mediana y precio congelado en "Budget choice", aviso Luxury 4* (513 ciudades), muestra coherente "of N", 90 fotos 404 saltadas (0 rotas), emojis aria-hidden.
- Auditorías: 292 enlaces internos en vivo (291 OK, el otro es de Cloudflare), 0 errores de consola en 28 cargas, sin scroll a 320 px, 200/200 enlaces CJ a ficha de hotel, /saved y migas OK, 20.239 URL locales OK y 0 títulos duplicados.
- Commits: top-3-hotels 0733778, pub/_lovable 758fe34 (rollback: revert de 758fe34). Sin Worker: claude-ops no estaba en la sesión (add_repo no disponible) y no se pudo usar coord/c.sh.
- En vivo: /fr/rome, /da/rome, /de/nicosia (metas nuevas, "10.–12. Nov. 2026"), /tartu y /fr/tartu (aviso 4*). Algunas URL siguen en caché del borde (s-maxage 24 h).
- IndexNow: 11.633 URL (ciudades en 7 idiomas y /pools/*), 200 y 200.
