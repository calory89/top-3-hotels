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

## Tanda 1, retoma 2 (26-nov 10:15, programada) · hecha: 32 hechos, 18 descartados; T2 adelantada: 26 hechos, 7 parciales, 8 descartados
- Origen: enlaces a Booking.com con sid por plantilla y posición y lang de la página (docs/booking-links.md); botón "Ver precio en Booking.com" unificado en 7 idiomas con aria-label (hotel, estrellas, tipo, pestaña nueva); foto y nombre de la tarjeta llevan a Booking (la foto ya no abre la galería); "Ver disponibilidad" cuando no hay precio.
- Ciudad: botones bajo "De un vistazo", nombres de la tabla enlazados, "Reserva rápida" al final, "¿Ninguna te encaja?" con gimnasios y piscinas, "Ver en el mapa" que abre el marcador, tarjeta compartida resaltada, fecha "Precio comprobado" local. Ficha: botón antes de la foto (464 px en iPhone 13) y tecla B. Listas, país, near, best-value, rated-9, top 100, budget y compare-picks con botón de Booking por fila; compare-picks con "Elige X si..." con cifras de su tabla.
- Comprobado: build, 20.239 URL locales 200/indexables/canonical/0 títulos duplicados, 0 scroll horizontal y 0 errores de consola (móvil y escritorio), 885 enlaces CJ con noopener, 0 textos de urgencia, todos los botones nuevos de 44 px o más.
- Commits: pub/_lovable c5b640118 (rollback: revert de c5b640118), top-3-hotels 2c1b9cc. En vivo: /es/rome, /it/rome (sid t3city-*, reserva rápida), /es/near/rome/trevi-fountain (t3near), /best-value/spain (t3bv), /hotel/hotel-elide-rome; realhunt, jurimatch y kolaboro 200. IndexNow 31.903 URL (4 lotes, 200).
- Sin Worker ni coord/c.sh: claude-ops no está en el alcance de la tarea programada; 18 puntos de T1 y 8 de T2 pasan a "Necesita a Carlos". Fallo menor: el primer rebase de pub/_lovable chocó con commits de kolaboro por el clon superficial; se resolvió con cherry-pick sobre origin.

## Tanda 2 (26-nov 11:15, programada) · hecha: 8 hechos, 8 descartados; T3 adelantada entera: 30 hechos, 20 descartados
- Origen (conversión): "Todos los hoteles de <ciudad> en Booking.com" por dest_id (sid t3city-all), aviso de fechas encima de las tarjetas solo con fechas elegidas, adultos/habitaciones/fechas guardados aplicados a Booking en todas las plantillas del origen, /saved con botón de Booking (sid t3saved), "Por qué pagar más" en Lujo con estrellas, nota y servicios reales, distintivo "También en el top 3" en gimnasios y piscinas, botones .bkb con colores de categoría, boletín sin la promesa falsa de "cada viernes".
- Origen (SEO técnico): Content-Language, X-Robots-Tag noindex,follow con ?checkin/?hl/..., noindex en /api /facts /_t3 del origen, 301 único para barra final y barras dobles, 301 de erratas de una letra (/barcelonna), Link alternate JSON en ciudades, ciudad anterior/siguiente del país, A-Z en /destinations, metas cortas de 3.023 a 757 en la muestra, títulos de ficha <= 65, "(2026)" en gimnasios y piscinas, og:image de Booking en 1280 px. Auditoría local de 20.239 URL (docs/tandas/audit_seo.py, resultados en docs/tandas/t3-seo-resultados.md): 0 canonicals, robots, hreflang, x-default o enlaces no canónicos con fallo.
- Commits: top-3-hotels ca5300d y 44ef7d8; pub/_lovable 9c0ce08 y 3698e89 (rollback: revert de ambos). En vivo: /rome, /de/rome?checkin=... (noindex,follow), /harbin (meta nueva), /destinations (A-Z), /gyms/madrid y /es/gyms/madrid (distintivo), /saved, /barcelonna (301), /hotel/toyoko-inn-daegu-dongseongro-daegu (título); realhunt, jurimatch y kolaboro 200. IndexNow: 14.045 URL (ciudades 7 idiomas, gimnasios, piscinas, destinos), 200 y 200.
- Sin Worker ni coord/c.sh: claude-ops sigue fuera del alcance (add_repo no disponible); 8 puntos de T2 y 17 de T3 pasan a "Necesita a Carlos". Disco: se borró un clon completo antiguo de webs-estaticas (28 GB) que llenaba el disco; se usa el clon disperso we-pub.
- En vivo el Worker sigue sirviendo /rome/ y /lists/pool/ con 200 (canonical correcto) y su robots.txt no bloquea /_t3/nc para Googlebot.
