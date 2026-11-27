# Top3Hotels monitor `all-fast` · https://www.top3hotels.com · 2026-11-27 03:20 UTC

## Uptime (T20.4)
- PASS /: 200 in 453 ms
- PASS /rome: 200 in 259 ms
- PASS /es/paris: 200 in 192 ms
- PASS /de/berlin: 200 in 247 ms
- PASS /hotel/hotel-elide-rome: 200 in 151 ms
- PASS /destinations: 200 in 256 ms
- PASS /api/cities.json: 200 in 797 ms
- PASS /sitemap.xml: 200 in 79 ms
- PASS /robots.txt: 200 in 106 ms
- PASS /llms.txt: 200 in 85 ms

## Protected endpoints without key (T20.36)
- PASS /api/404s: 403 {"error":"key"}
- PASS /api/bot-log: 403 {}
- PASS /api/404s?key=wrong: 403 {"error":"key"}
- PASS /api/bot-log?key=wrong: 403 {}

## No secrets in responses (T20.37)
- PASS 15 responses without secret patterns: 0 with matches

## Edge cache (T20.38)
- WARN /rome second request HIT: DYNAMIC
- PASS /es/paris second request HIT: HIT

## Conditional requests (T20.39)
- PASS /rome sends Last-Modified: Fri, 27 Nov 2026 00:00:00 GMT
- PASS /rome If-Modified-Since answers 304: 304, 0 bytes

## Untranslated keys and broken values in visible text (T20.23, T20.1)
- PASS 21 pages without raw keys, NaN or undefined: 0 pages

## Plurals in 7 languages (T20.24)
- PASS plural forms right on 28 pages: 0 pages

## Glossary of pick labels (T20.22)
- PASS glossary read for 7 languages: en:4, es:4, de:4, fr:4, it:4, pt:4, da:4
- PASS /rome labels from the glossary: 3
- PASS /berlin labels from the glossary: 3
- PASS /es/rome labels from the glossary: 3
- PASS /es/berlin labels from the glossary: 3
- PASS /de/rome labels from the glossary: 3
- PASS /de/berlin labels from the glossary: 3
- PASS /fr/rome labels from the glossary: 3
- PASS /fr/berlin labels from the glossary: 3
- PASS /it/rome labels from the glossary: 3
- PASS /it/berlin labels from the glossary: 3
- PASS /pt/rome labels from the glossary: 3
- PASS /pt/berlin labels from the glossary: 3
- PASS /da/rome labels from the glossary: 3
- PASS /da/berlin labels from the glossary: 3

## Decimal separator of scores (T20.25)
- PASS /rome scores use '.': {'.': 25}
- FAIL /es/rome scores use ',': {',': 24, '.': 1}
- FAIL /de/rome scores use ',': {',': 24, '.': 1}
- FAIL /fr/rome scores use ',': {',': 24, '.': 1}
- FAIL /it/rome scores use ',': {',': 24, '.': 1}
- FAIL /pt/rome scores use ',': {',': 24, '.': 1}
- FAIL /da/rome scores use ',': {',': 24, '.': 1}
- FAIL 7 languages: 6 languages mixed

**7 failures, 1 warnings**
