# Top3Hotels · Best hotel gyms per city (research rules)

Goal: for each city, the hotel with the BEST GYM in three tiers. One JSON file per city:
`data/gyms/<slug>.json` (slug from `_cities.json`). Judge the GYM, not the hotel.

## Tiers (official star rating)
- `luxury`: 5-star hotels. If the city has no 5-star with a gym, use the best 4-star and set `luxuryNote` ("No 5-star hotel with a gym in the city").
- `standard`: 4-star hotels.
- `budget`: 3-star or lower, hostels, aparthotels.
A hotel can appear in one tier only. If no hotel in a tier has a gym you can confirm, set that tier to `null`. Never fill a tier just to have three.

## How to judge the gym (in this order)
1. Size (m2), equipment (free weights, max dumbbell, racks, brands), hours (24h?), extras (pool, sauna, classes, trainers).
2. A full health club inside or attached (e.g. a club with its own brand) beats a small fitness room.
3. Guest reviews that talk about the gym specifically.
4. Only "has a fitness centre" and nothing else = `confidence: "low"`.

## Sources (free only)
WebSearch / WebFetch: hotel official site (fitness/spa page), HotelGyms.com (GymFactor), Hotels.com / Expedia / Trip.com "hotels with gym" pages, Fodor's, Oyster, Condé Nast, Business Traveller, travel blogs, gym club websites. Booking.com cannot be fetched: search the Booking URL instead (query: `"<hotel name>" site:booking.com`) and copy the URL from results.

## Round 2 additions (2-nov-2026)
- Stars must come from a source (Booking/Expedia/official page or search snippet). Never from memory. If unknown, `stars: null` and say so in the report.
- For every picked hotel, run one search `"<hotel name>" <city> site:booking.com` and copy the `booking.com/hotel/...html` URL into `bookingUrl` (drop query strings and language suffixes like `.en-gb`).
- Only write `no_data` after you actually searched the city. If the search budget runs out, write NO file for the remaining cities.

## Hard rules
- NO invented facts. Every number or claim must come from a source in `sources`. If unsure, leave the field `null`.
- Hotel name exactly as the hotel calls itself. Check it is in THIS city (same name exists in other cities).
- Check the gym still exists (closed / renovating → do not pick).
- Summaries: facts only, 1-2 short sentences, no em dashes (—), no hype ("amazing", "best in the world").
- Spanish summary is a natural translation, not word by word.
- Small cities with no confirmable gym in any tier: write the file with all tiers `null` and `"status": "no_data"`. That is a valid result.
- Max ~4 searches per city. Do not spend more on small cities.

## JSON format
```json
{
  "slug": "madrid-spain",
  "city": "Madrid",
  "country": "Spain",
  "checked": "2026-11-02",
  "status": "ok",
  "best": "luxury",
  "bestReason_en": "Biggest free-weight section of any Madrid hotel.",
  "bestReason_es": "La zona de peso libre más grande de los hoteles de Madrid.",
  "luxuryNote": null,
  "tiers": {
    "luxury": {
      "hotel": "Four Seasons Hotel Madrid",
      "stars": 5,
      "area": "Centro",
      "bookingUrl": "https://www.booking.com/hotel/es/four-seasons-madrid.html",
      "website": "https://www.fourseasons.com/madrid/",
      "gym": {
        "sizeM2": null,
        "hours": "24h",
        "equipment": ["Dumbbells up to 50 kg", "Several bench press stations"],
        "extras": ["Indoor pool", "Spa"],
        "access": "Free for guests"
      },
      "summary_en": "...",
      "summary_es": "...",
      "sources": ["https://..."],
      "confidence": "medium",
      "photo": null
    },
    "standard": { },
    "budget": null
  }
}
```
`status`: `ok` (at least one tier) or `no_data`. `best`: tier key of the overall best gym, or `null`. `photo` stays `null` (filled later from Booking).

## Round 4 tip (2-nov-2026): save searches
- Booking star-category pages can be fetched with WebFetch: `https://www.booking.com/fivestars/city/<cc>/<city>.html` (also `fourstars`, `threestars`; cc = 2-letter country code, city slug as Booking writes it, e.g. `frankfurt-am-main`). They give the official star class AND the `booking.com/hotel/...html` URL for each hotel. Use them first; then you only need WebSearch for hotels missing there. List the page in `sources`.
- Travelmyth gym pages are fetchable and free: /<City>/Hotels/gym and star filters /<City>/Hotels/gym-three_star (also -four_star, -five_star); multi-word cities use hyphens (New-Delhi).

## No permission prompts (2-nov-2026, from Carlos)
- Use only WebSearch and WebFetch on sources that already work (booking.com star pages, travelmyth, expedia, hotels.com, hotelgyms.com, priceline, trip.com, official hotel pages that load). If a fetch or tool would need an approval, skip that source; never ask for access.
- Helper scripts in the shared scratchpad must have a unique name (prefix with your batch, e.g. `r6_03_gen.py`); other agents run at the same time.
- WebFetch has an hourly limit shared by all agents. Fetch only the pages you need (one Booking star page per tier, one Travelmyth gym page per city).
