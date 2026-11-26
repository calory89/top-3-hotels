# T10: familias, mascotas y accesibilidad (adelantado en T8, 26-nov-2026)

## Fuente
- Servicios declarados por el hotel en Booking.com: lista `facilities` de cada ficha (Supabase, en inglés) y etiquetas `tags` de `src/generated/hotel-extras.json` (family, pets, parking, pool, spa, gym, beach, breakfast, ac).
- No hay ningún dato de accesibilidad en las etiquetas; solo aparece si la ficha lista "Facilities for disabled guests", "Lift"/"Elevator" o similares.
- Nada se deduce: "Habitaciones familiares" no se convierte en "ideal para niños". La etiqueta "Familias" de las tarjetas de ciudad ya exigía además que los huéspedes hablen de familias o niños (`bestFor` en site.ts).

## Diccionario único (T10.1), `KPA` en src/seo/hotel5.ts
| Grupo | Coincide con (facilities, minúsculas) | Etiqueta de respaldo | ES |
|---|---|---|---|
| Niños | family room(s) | family | Habitaciones familiares |
| Niños | kids club, children's club | | Club infantil |
| Niños | cot(s), crib(s), baby cot | | Cunas |
| Niños | babysitting, child care | | Servicio de canguro |
| Niños | playground, kids' pool, children's play area | | Zona de juegos o piscina infantil |
| Mascotas | pets allowed, pet friendly | pets | Se admiten mascotas |
| Accesibilidad | facilities for disabled guests, accessible room, wheelchair | | Instalaciones para personas con discapacidad |
| Accesibilidad | elevator, lift | | Ascensor |
| Accesibilidad | walk-in/roll-in shower, grab rails, lowered sink, emergency cord | | Baño con elementos adaptados |

Etiquetas en 7 idiomas en el mismo diccionario. Los nombres de LiteAPI no se han podido comprobar desde la sesión (las respuestas del builder están en el Worker/KV); si difieren, se añaden aquí.

## Dónde se usa
- Ficha de hotel (7 idiomas): sección "Con niños, mascotas y accesibilidad" (`kpaBlock`) con lo declarado, aviso de mascotas ("puede tener cargos o límites; confírmalo en Booking"), aviso de accesibilidad ("datos declarados por el hotel, no verificados por nosotros") y pie "Solo lo que el hotel declara en Booking.com". Entrada en el índice "En esta página".
- llms-full.txt: secciones "Picks that list family rooms" y "Picks that allow pets", una línea por ciudad con las elecciones que lo declaran.
- Ya existía: chips de servicios en las tarjetas del top 3, tabla de servicios de la ciudad, bloque "Con niños" de la ciudad, preguntas de mascotas y parking en la FAQ de la ficha.

## Cobertura (T10.40), elecciones actuales, 26-nov-2026
| Filtro | Ciudades con al menos 1 elección que lo declara | De |
|---|---|---|
| Habitaciones familiares | 1.170 | 1.295 |
| Mascotas | 840 | 1.295 |
| Accesibilidad (etiquetas) | 0 | 1.295 |
Hoteles con etiquetas: 5.632; family 3.810, pets 2.341, parking 1.561.

## Comprobaciones
- T10.39: grep de "ideal for kids/families", "perfect for families", "kid-friendly", "kinderfreundlich", "idéal pour les enfants", "ideal para niños/familias" en src/seo, guías y traducciones: 0 resultados.
- T10.49 (decisión): en títulos se usará "pet-friendly" (inglés) y "que admiten mascotas" (español), que es la forma del dato de Booking ("Pets allowed"); "dog friendly" solo si una fuente lo dice de forma explícita, porque el dato no distingue perros de otros animales.

## Lo que falta y por qué
- Páginas /<ciudad>/family-hotels, /pet-friendly-hotels y /accessible-hotels: la regla pide al menos 2 hoteles de la muestra guardada (15 por ciudad) con el servicio y un top 3 propio; la muestra solo está en KV (nc/c/*) y el repo tiene las 3 elecciones. Con 3 hoteles no se puede elegir un top 3 distinto sin inventar.
- Accesibilidad: sin datos en las etiquetas; solo en fichas cuya lista de servicios lo declare.

## T10.47: 20 fichas al azar (semilla 26), sección frente a la FAQ de mascotas
| Ficha | Sección | Mascotas en la sección | FAQ mascotas "sí" | Resultado |
|---|---|---|---|---|
| /it/hotel/hotel-myro-gijon | sí | no | no | OK |
| /es/hotel/hotel-boutique-la-casa-de-margarita-cochabamba | sí | no | no | OK |
| /es/hotel/hotel-rector-salamanca | sí | no | no | OK |
| /pt/hotel/hotel-villa-anna-uppsala | no | no | no | OK |
| /hotel/hyatt-regency-vilamoura-algarve-vilamoura | sí | no | no | OK |
| /es/hotel/arctic-light-hotel-rovaniemi | sí | sí | sí | OK |
| /da/hotel/atlantic-hotel-kiel-kiel | sí | sí | sí | OK |
| /fr/hotel/prize-by-radisson-rostock-city-rostock | sí | sí | - | OK |
| /es/hotel/the-opium-chiang-mai-chiang-mai | sí | no | no | OK |
| /pt/hotel/hotel-ambasador-split | sí | no | no | OK |
| /hotel/sofitel-cotonou-marina-hotel-and-spa-cotonou | no | no | no | OK |
| /es/hotel/motel-6-airdrie-airdrie | no | no | no | OK |
| /hotel/hotel-republica-boutique-hotel-tomar | sí | no | no | OK |
| /pt/hotel/sealife-family-resort-hotel-antalya | sí | no | no | OK |
| /es/hotel/fairfield-by-marriott-inn-and-suites-wilmington-wrightsville-beach-wilmington-north-carolina | sí | no | no | OK |
| /de/hotel/hotel-speicher-am-ziegelsee-schwerin | sí | no | no | OK |
| /it/hotel/b-and-b-hotel-lublin-centrum-lublin | sí | sí | sí | OK |
| /pt/hotel/coracao-de-fatima-boutique-hotel-fatima | sí | no | no | OK |
| /pt/hotel/hotel-kompas-bled | sí | sí | sí | OK |
| /es/hotel/padma-hotel-semarang-semarang | sí | no | no | OK |
20 de 20 coinciden.
