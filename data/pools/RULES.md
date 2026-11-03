# Top3Hotels · Best hotel pools per city (research rules)

Goal: for each city, the hotel with the BEST POOL in three tiers. One JSON file per city:
`data/pools/<slug>.json` (slug from `_cities.json`). Judge the POOL, not the hotel.

## Tiers (official star rating)
- `luxury`: 5-star hotels. If the city has no 5-star with a pool, use the best 4-star and set `luxuryNote` ("No 5-star hotel with a pool in the city").
- `standard`: 4-star hotels.
- `budget`: 3-star or lower, hostels, aparthotels.
A hotel can appear in one tier only. If no hotel in a tier has a pool you can confirm, set that tier to `null`. Never fill a tier just to have three.
US hotels: star labels on Booking are sometimes wrong (economy brands shown as 4-star). Cross-check with Expedia or Hotels.com and use the more conservative sourced rating.

## How to judge the pool (in this order)
1. What it is: rooftop / infinity / lap pool / large outdoor pool beats a small plunge pool. Length in metres if published.
2. Indoor or heated (usable all year) beats outdoor-only seasonal, unless the city is warm all year.
3. Views, setting (beach, rooftop, garden), extras (jacuzzi, sauna, kids pool, cabanas, pool bar), hours, access (free for guests or fee, adults only).
4. Guest reviews that talk about the pool specifically.
5. Only "has a pool" and nothing else = `confidence: "low"`.

## Sources
Hotel official site (pool / spa page), Booking.com star-category pages, Expedia / Hotels.com / Trip.com "hotels with pool" pages, Travelmyth pool pages, Condé Nast, Time Out, Telegraph, travel blogs. Every fact needs a URL in `sources`.
- Booking star pages give stars and the hotel URL: `https://www.booking.com/fivestars/city/<cc>/<city>.html` (also `fourstars`, `threestars`).
- Travelmyth: `https://www.travelmyth.co.uk/<City>/Hotels/pool` (also `rooftop_pool`, `indoor_pool`, `infinity_pool`) with star filters like `/pool-five_star`. Multi-word cities use hyphens. Watch for same-name cities in other countries.
- `bookingUrl` must be a `https://www.booking.com/hotel/<cc>/<name>.html` URL seen in a source (drop query strings and `.en-gb`). If none found, `null`.

## Hard rules
- NO invented facts. Every number or claim must come from a source in `sources`. If unsure, leave the field `null`.
- Stars must come from a source. If unknown, `stars: null`.
- Hotel name exactly as the hotel calls itself. Check it is in THIS city (same name exists in other cities); hotels in nearby towns do not count.
- Check the pool is open (closed / renovating → do not pick).
- Summaries: facts only, 1-2 short sentences, no em dashes, no hype ("amazing", "best in the world").
- Spanish summary is a natural translation, not word by word.
- Small cities with no confirmable pool in any tier: write all tiers `null` and `"status": "no_data"`.

## JSON format
```json
{
  "slug": "madrid-spain",
  "city": "Madrid",
  "country": "Spain",
  "checked": "2026-11-03",
  "status": "ok",
  "best": "luxury",
  "bestReason_en": "Rooftop pool with views over the Gran Via, open to guests all year.",
  "bestReason_es": "Piscina en la azotea con vistas a la Gran Vía, abierta todo el año para huéspedes.",
  "luxuryNote": null,
  "tiers": {
    "luxury": {
      "hotel": "Example Hotel Madrid",
      "stars": 5,
      "area": "Centro",
      "bookingUrl": "https://www.booking.com/hotel/es/example.html",
      "website": "https://www.example.com/",
      "pool": {
        "kind": ["rooftop", "outdoor"],
        "lengthM": null,
        "heated": true,
        "hours": "08:00-21:00",
        "seasonal": "May to September",
        "extras": ["Pool bar", "Sun loungers"],
        "access": "Free for guests"
      },
      "summary_en": "...",
      "summary_es": "...",
      "sources": ["https://..."],
      "confidence": "medium",
      "photo": null
    },
    "standard": null,
    "budget": null
  }
}
```
`status`: `ok` (at least one tier) or `no_data`. `best`: tier key of the overall best pool, or `null`. `pool.kind` uses only: `outdoor`, `indoor`, `rooftop`, `infinity`, `lap`, `beach`, `plunge`. `photo` stays `null` (filled later from Booking).
