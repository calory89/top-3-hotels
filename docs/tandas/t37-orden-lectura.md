# T37.33: orden de lectura con el árbol de accesibilidad (8-dic-2026)

Árbol de accesibilidad de `<main>` (Playwright ariaSnapshot: lo que leen NVDA y VoiceOver). Comprobaciones: el h1 es lo primero, las tres picks se leen en el orden Económico, Mejor calidad-precio, Lujo, cada enlace a Booking lleva el nombre del hotel y no hay encabezados vacíos.

| Página | Nodos | h1 primero | Orden de picks | Booking con nombre | Encabezados vacíos |
|---|---|---|---|---|---|
| /rome | 870 | sí | sí | 12/12 | 0 |
| /es/rome | 873 | sí | sí | 12/12 | 0 |
| /hotel/hotel-elide-rome | 359 | sí | n/a | 2/2 | 0 |
| /es/hotel/hotel-elide-rome | 361 | sí | n/a | 2/2 | 0 |
| /data-guides/winter-in-europe | 464 | sí | n/a | n/a | 0 |
| /es/data-guides/winter-in-europe | 467 | sí | n/a | n/a | 0 |
| /contact | 40 | sí | n/a | n/a | 0 |
| /es/contact | 43 | sí | n/a | n/a | 0 |

## Primeras 40 líneas de /rome

```
- main:
  - paragraph:
    - link "Home":
      - /url: /
    - text: ›
    - link "Italy":
      - /url: /country/italy
    - text: ›
    - link "Lazio":
      - /url: /regions/lazio
    - text: › Rome
  - img "Rome, Italy (Wikimedia Commons)"
  - paragraph: Italy · Top 3
  - heading "The 3 best hotels in Rome." [level=1]:
    - text: The 3 best hotels in Rome
    - emphasis: .
  - paragraph: "One Budget, one Best Value, one Luxury, chosen from 15 hotels Booking.com returned for the same stay. No endless list: pick your style and book."
  - paragraph: "From €40 a night: the 3 best hotels in Rome. Budget Hotel Elide, best value Hotel Emona Aquaeductus (9.0/10) and a luxury pick. Real guest scores, no paid rankings."
  - text: "Photo:"
  - link "Wikimedia Commons":
    - /url: https://en.wikipedia.org/wiki/Rome
  - paragraph:
    - text: "Also nearby:"
    - link "best hotels in Latina":
      - /url: /latina
    - text: (61 km) and
    - link "where to stay in Viterbo":
      - /url: /viterbo
    - text: (66 km).
  - link "Leggi in italiano":
    - /url: /it/rome
  - paragraph:
    - text: ✓ Selected with the Top3Hotels method · Updated October 14, 2026 ✓ 10 min read ✓ Independent ✓ No paid rankings
    - link "✓ Public method →":
      - /url: /how-we-choose
  - region "In short":
    - paragraph: In short
    - list:
      - listitem:
        - text: "Lowest price:"
```
