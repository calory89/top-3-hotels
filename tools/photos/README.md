# Fotos de hoteles (1-ene-2027)
Regla: cada hotel lleva su propia foto. Nunca la foto de la ciudad en una tarjeta de hotel; sin foto, recuadro con la inicial (`noPhotoBox` en src/seo/site.ts).
- `get.py` / `get2.py`: buscan el hotel con `/api/hphoto` del Worker (LiteAPI, por nombre, ciudad y coordenadas) y validan el nombre. Máximo unas 6 peticiones por segundo: más rápido da 429.
- `head.py`: HEAD de las fotos para ver cuáles están muertas. `fin.py`, `apply.py`, `th.py`: eligen, descartan muertas y escriben en data/ y hotel-photos.json.
- `audit.py`: con el servidor local, cuenta tarjetas sin foto, repetidas o con foto de ciudad en piscinas, gimnasios y ciudades. Debe dar 0 repetidas y 0 FOTO_CIUDAD.
Son copias de los scripts de esa sesión (rutas /home/claude/ph); ajustarlas antes de reutilizar. Las fotos del Worker están en KV `g/data` (job t3_fotos_gdata.py en claude-ops).
