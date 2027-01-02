# tools/niche3 (2-ene-2027)
Datos de `src/seo/niche3.ts`: castillos, cuevas, casas del árbol, iglús, burbujas, cápsulas, villas sobre el agua, puertos de crucero y golf.
1. `disc.py` busca hoteles por nombre y país (`/api/hphoto?hn=`); `gather.py` añade puertos (`near=1`), golf y agua; `g2.py` lee cada candidato (`sp=ID`: descripción, habitaciones, reseñas).
2. `sel.py` reglas por nicho (castillos elegidos a mano); `build.py` quita los descartados al mirar las fotos (`DROP`) y pone la foto que enseña el nicho (`LE`).
3. `export.py` nombres EN/ES, notas de iglús y burbujas, comprueba fotos y miniaturas, y escribe `public/data/t3d/niche3.<hash>.json` y `src/generated/niche3-index.json`.
4. `aud.py` revisa las 172 páginas en local. Las rutas apuntan a `/tmp/n3`.
En Matera la palabra "Sassi" sale en todas las reseñas: no cuenta como prueba de cueva.
