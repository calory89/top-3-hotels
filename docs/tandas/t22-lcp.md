# LCP móvil de ciudades héroe en vivo (T22.16, 7-dic-2026 11:07 UTC)

Playwright con Moto G4, CPU 4× más lenta, 1,6 Mbps y 150 ms (como el perfil móvil de Lighthouse), URL con parámetro único (sin caché del borde).

| Página | LCP | TTFB |
|---|---:|---:|
| /guildford | 3,12 s | 2,55 s |
| /nuuk | 4,93 s | 1,29 s |
| /kathmandu | 4,56 s | 1,52 s |
| /medellin | 4,02 s | 1,18 s |
| /valletta | 3,94 s | 0,75 s |
| /bath | 2,20 s | 1,59 s |

Por debajo de 2,5 s: 1 de 6. La mayor parte es el tiempo hasta el primer byte del borde sin caché (Worker top3-live + origen); con la caché de 30 min del borde el TTFB baja, pero mejorarlo de verdad es trabajo del Worker (W.*).
