# Top 3 Hotels

Build a production-quality MVP called Top3Hotels.

PRODUCT PROMISE
Top3Hotels should make hotel choice radically simple: "1 city. 3 hotels. Done."
The user searches a destination and immediately gets exactly 3 hotel recommendations:
1) Budget — best affordable hotel for the money
2) Best Value — best overall quality/price balance
3) Luxury — best premium experience with strong value

CORE UX
- Light, premium, minimalist design. Think Apple / Linear / Airbnb quality, not a cluttered OTA.
- Mobile-first, extremely fast, accessible, SEO-friendly.
- Homepage hero with brand TOP3HOTELS, headline "Find your hotel in 10 seconds.", subhead "1 city. 3 hotels. Done."
- Main search control should have Destination + Dates. No giant search form.
- Destination input must support instant predictive autocomplete UI. Seed a useful list of major global cities locally so interactions feel instant.
- As soon as a destination suggestion is selected, navigate/show that destination's 3 preloaded hotels immediately without requiring a Search button. Dates are optional at first and refine price/availability.
- Destination result page should show exactly 3 hero cards, never a long hotel list.
- Categories: Budget, Best Value, Luxury.
- Each card: large high-quality photo, category label, hotel name, city/neighborhood, review score /10, review count, stars when available, indicative nightly price, concise "Why we picked it", 2-3 useful trust/value attributes, CTA "Check availability".
- Make Best Value visually slightly emphasized but not gaudy.
- Add a compact "See all 3 on map" section below. The map can be a polished placeholder/component for now with only 3 pins; architect for MapLibre later.
- Include "How we choose": review quality, price relative to market, central location, review volume, hotel quality.
- Avoid filters, carousels of dozens of hotels, sidebar complexity, or account/login in this MVP.
- Footer copy: "We search. You choose from 3."

DESIGN
- Warm off-white background around #FAFAF8, white cards, near-black typography, restrained accent color.
- Use generous whitespace, crisp typography, subtle borders/shadows, rounded corners.
- Strong visual hierarchy. No generic SaaS gradient blobs.
- Make it look credible enough to become a consumer travel brand.
- Add tasteful microinteractions and hover states.
- Performance-oriented; avoid unnecessary dependencies.

DATA / ARCHITECTURE
Create clean reusable TypeScript data models so this can later plug into Supabase and Booking data without redesigning the frontend.
Use entities along these lines:
City: id, name, slug, country, countryCode, latitude, longitude, heroImage, active.
Hotel: id, bookingId, cityId, name, slug, category ('budget'|'best_value'|'luxury'), affiliateUrl, imageUrl, latitude, longitude, priceFrom, currency, rating, reviewCount, stars, neighborhood, shortReason, attributes, lastChecked, active.
Each destination should have exactly one active hotel per category.
Seed at least 8 recognizable global destinations and 3 realistic demo hotels for Rome so the product can be fully experienced without a backend. Clearly treat pricing as demo/indicative in code/data, not as live Booking data.

SELECTION LOGIC PLACEHOLDER
Create a separate scoring utility/service interface for future Booking-backed ranking:
- target rating >= 9.0 when possible
- fallback gradually if a destination has insufficient supply, but prefer a hard quality floor around 8.5
- account for review score, relative price, centrality/location, review volume, star quality/facilities
- Budget should optimize best quality among affordable options, not simply cheapest
- Best Value should optimize total quality/price/location balance
- Luxury should optimize premium quality while avoiding obviously poor value
Keep ranking logic modular and documented for future server-side use.

ROUTES
- /
- /:citySlug destination page
Use clean slugs and metadata/SEO structure suitable for scaling to 500+ cities.

COPY
Use English throughout. Keep copy direct, premium, helpful, never hypey.
Primary CTA language should be "Check availability", not "Book now" until real booking integration exists.

TECH
Use Lovable's standard full-stack TypeScript/Tailwind/shadcn stack. Keep code clean and production-oriented.
Do not set up auth yet.
Do not add Supabase yet unless necessary; structure types/services for easy migration later.
Do not publish automatically.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ece649d2-7da9-4a19-a0ec-bab2ce29ad8f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
