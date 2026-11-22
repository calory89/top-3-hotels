# Top3Hotels: 1,092 new destinations and 300 UX, functionality and error items (22 Nov 2026)

Worker `top3-live` v22a to v22o. Everything is generated in the Worker from KV; no files were added to Pages.

## Summary

| | Before | After |
|---|---|---|
| Destinations | 1,295 | 2,387 (+1,092) |
| Hotels (3 per destination) | 3,885 | 7,161 (+3,276) |
| Countries | 121 | 127 |
| Languages per new destination | | 7 (EN, ES, DE, FR, IT, PT, DA) |
| New URLs | | 7,644 (1,092 x 7) |

300 items: **DONE 270**, PARTIAL 4, SKIPPED 21, NEEDS CARLOS 5.

## Part 1: new destinations

How they were built:

- Candidates (2,101): the "apúntalo" search log first (real place names only; spam and bot paths dropped), then 669 well-known tourist towns, then the largest towns per country with country quotas (GeoNames). Towns within 7 to 10 km of an existing city were skipped.
- Builder: a key-protected endpoint in the Worker (`/_t3/nc`) calls LiteAPI live rates for a winter and a summer stay around the town centre (radius 2, then 4, then 6.5 km). The LiteAPI key stays a Worker secret; the endpoint reuses the existing Worker key, so no new key or token was created.
- Rules applied: hotels only (no hostels, apartments, campsites, guest houses, pubs, airport or terminal hotels); within 5 km of the centre; guest rating at least 3.8/5 with 15+ reviews; a real photo for every hotel; luxury = best-rated 5-star when one qualifies (370 of 1,092 towns), otherwise the best 4-star rated 8.2/10 or more.
- Quality pass: 6,994 photo URLs fetched (3 broken, removed); 73 towns dropped because two or more picks were over 4 km from the centre; 2 towns dropped for sharing hotels with a neighbour. 1,167 towns built, 1,092 published.
- Booking links: CJ deep links (`sid=t3nc`) with dates and language, centred on the hotel coordinates with the hotel name. Sample checked: CJ answers 302 into Booking.com. **dest_id is missing for new towns**: Booking.com blocks automated destination lookups (HTTP 403 from the sandbox and from the Worker). Existing cities keep their dest_id.
- Prices are reference rates from LiteAPI for a stated stay; ratings are guest ratings out of 5 (not presented as Booking.com scores).
- Pages: 7 languages, data-based intro, SVG map, compare table, FAQ (5 answers from data), nearby towns, schema (BreadcrumbList, WebPage, TouristDestination, ItemList of Hotel), hreflang x 7 + x-default, 7 sitemaps with lastmod, IndexNow queue (1,400 towns a night), edge cache, ETag/Last-Modified, security headers.
- Discovery: header search palette, home and search-bar suggestions, /find redirect, country pages, /destinations, existing city and hotel pages (nearby), home strip, footer, /map, /api/city JSON, /api/new-towns.json, Atom feed, llms-full.txt.
- Crons: photo self-check (8 towns per run) and price refresh (3 towns per run).

Top countries added: United States 111, Germany 62, France 56, Japan 50, Italy 45, Brazil 44, India 44, Mexico 42, United Kingdom 38, Indonesia 29, Romania 27, Turkiye 27, Spain 26, Greece 26, Thailand 25.

## Lighthouse (mobile, lab, from the build sandbox, cache bypassed)

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home / | 93 | 100 | 100 | 100 |
| City /rome | 95 | 100 | 100 | 100 |
| City /fr/rome | 95 | 100 | 100 | 100 |
| Hotel /hotel/hotel-elide-rome | 96 | 100 | 100 | 100 |
| New town /positano | 97 | 100 | 100 | 100 |
| New town /de/maribor | 99 | 100 | 100 | 100 |

Before this round (same method): home 90, city 94, hotel 97, new town 94 (performance); 100 on the other three.

## Deploys and rollback

claude-ops commits (each purged zone bf8241246cd3c20bc44724eba3aba45b): v22a 94fa2a5, v22b 5fefc8c, v22c fba7d8f, v22d 053a55e, v22e b12d1c1, v22f 842babd, v22g 16c132d, v22h adb2428, v22i 5164a9c, v22j 28ea35f, v22k 795dc9d, v22l 2ff393d, v22m 8cab9d4, v22n 8a72118, v22o ca92e36.

Rollback:
- Hide every new town at once without a deploy: delete KV key `nc/idx` (pages fall back to /find).
- Full rollback: restore `data/g100/worker.js` from claude-ops `ac4725a` (v21c) and push a change to `jobs/t3g_deploy.py`.
- KV keys added: `nc/q`, `nc/c/<slug>` (1,167), `nc/idx`, `nc/inq`, `nc/px`, `nc/phc`, `nc/pxc`, `nc/inq_last`. Job: `jobs/t3nc_kv.py`.

## Needs Carlos

- /saved page: sync between devices: Needs accounts or an email login, which Carlos has ruled out for now.
- Price alerts by email: Would mean sending emails to users; email sending is off-limits and needs Carlos’s decision on a provider.
- Exact live Booking.com prices on every card: Needs Booking.com Demand API access (Carlos has applied); LiteAPI prices are used as reference meanwhile.
- Booking dest_id for new towns via the Booking affiliate API: Needs Booking affiliate API credentials in Carlos’s account.
- Hotel reviews written from our own stays (beyond Odense): Needs real stays and notes from Carlos; no invented reviews.
- Review the wording of the new /accessibility page.
- Search Console "Request indexing" ran out of daily quota after /vs; the rest can be requested tomorrow (or left to sitemaps and IndexNow).

## The 300 items

| # | Area | Item | Status | Note |
|---|---|---|---|---|
| 1 | New towns | Worker-side new-city builder from live LiteAPI rates (key-protected admin endpoint, no new keys) | DONE |  |
| 2 | New towns | Candidate queue: search demand log first, then 669 curated tourist towns, then top cities per country by population with country quotas | DONE |  |
| 3 | New towns | Seasonal coverage: rates checked for a winter and a summer stay so beach and mountain resorts are not empty in November | DONE |  |
| 4 | New towns | Centre rule: hotels must be within 5 km of the town centre (search radius steps of 2, 4 and 6.5 km) | DONE |  |
| 5 | New towns | Name filter removes hostels, apartments, aparthotels, campsites, guest houses, pubs, airport and terminal hotels | DONE |  |
| 6 | New towns | Luxury pick is the best-rated 5-star whenever one qualifies (391 of 1,092 towns) | DONE |  |
| 7 | New towns | Quality floor: guest rating at least 3.8/5 with 15+ reviews; 4.0/5 preferred for every pick | DONE |  |
| 8 | New towns | Budget pick = cheapest well-rated hotel; Best Value = rating, review volume and price balance; Luxury = premium quality | DONE |  |
| 9 | New towns | Real photo for every hotel (up to 5 per hotel); 6,994 photo URLs fetched and checked, 3 broken ones removed | DONE |  |
| 10 | New towns | Towns sharing hotels with a neighbour removed (Wengen vs Lauterbrunnen, Cappadocia vs Göreme) | DONE |  |
| 11 | New towns | Towns where two or more picks were over 4 km from the centre removed (73 towns) | DONE |  |
| 12 | New towns | 1,092 new towns and cities live, 3,276 hotels, coverage 1,295 to 2,387 destinations | DONE |  |
| 13 | New towns | Every new town in 7 languages (EN, ES, DE, FR, IT, PT, DA) | DONE |  |
| 14 | New towns | hreflang alternates for all 7 languages plus x-default on every new page | DONE |  |
| 15 | New towns | BreadcrumbList, WebPage and ItemList of Hotel schema (address, geo, star rating, image) on new pages | DONE |  |
| 16 | New towns | Localised, data-driven intro paragraph (distances, price range, rating range, review count, stars, facilities, nearby towns) | DONE |  |
| 17 | New towns | SVG map of the three hotels with a centre marker and scale bar | DONE |  |
| 18 | New towns | Localised FAQ with three data-based answers | DONE |  |
| 19 | New towns | Nearby destinations block (within 150 km) linking old and new towns | DONE |  |
| 20 | New towns | Date picker on new pages rewrites the Booking links to the chosen dates | DONE |  |
| 21 | New towns | Booking links via CJ with dates and language, centred on the hotel coordinates and named hotel | DONE |  |
| 22 | New towns | Booking dest_id on new-town links | PARTIAL | Booking.com blocks automated destination lookups (HTTP 403 from both the sandbox and the Worker), so links search by hotel coordinates plus hotel name instead of dest_id. Existing 1,295 cities keep their dest_id. |
| 23 | New towns | Small thumbnails (400 px) with a 1,600 px srcset instead of 3,000 px originals on new pages | DONE |  |
| 24 | New towns | Image fallback chain: if a photo fails the next photo of the same hotel loads | DONE |  |
| 25 | New towns | Each price shows the stay it was seen for (dates, 2 adults, 1 room) | DONE |  |
| 26 | New towns | Each card says how many hotels it was chosen from, distance and walking time to the centre | DONE |  |
| 27 | New towns | Facility chips (pool, spa, gym, parking, breakfast and more) in 7 languages | DONE |  |
| 28 | New towns | Star rating shown when known | DONE |  |
| 29 | New towns | Ratings shown as guest rating out of 5, without claiming they are Booking.com scores | DONE |  |
| 30 | New towns | Per-language sitemaps for new towns (7) with lastmod, hreflang and image entries | DONE |  |
| 31 | New towns | New sitemaps added to the sitemap index | DONE |  |
| 32 | New towns | IndexNow queue: 7,644 new URLs submitted by the nightly cron (1,400 towns per night) | DONE |  |
| 33 | New towns | Search: /find redirects straight to the new town page | DONE |  |
| 34 | New towns | Header search palette (/api/cities.json) now includes all 1,092 new towns | DONE |  |
| 35 | New towns | Home and search-bar suggestions include new towns first, labelled Top 3 and linking straight to the guide | DONE |  |
| 36 | New towns | Country pages list the new towns of that country (7 languages) | DONE |  |
| 37 | New towns | Existing city pages link to new towns within 80 km | DONE |  |
| 38 | New towns | /destinations gets a "New destinations" section grouped by country, with a jump link | DONE |  |
| 39 | New towns | Home gets a small "New in our guide" strip linking 10 new destinations | DONE |  |
| 40 | New towns | Interactive map (/api/map.json) now plots the new towns | DONE |  |
| 41 | New towns | New pages are edge-cached (same daily cache as city pages) | DONE |  |
| 42 | New towns | Security headers (HSTS, nosniff, referrer, permissions, frame) on new pages | DONE |  |
| 43 | New towns | og:image and twitter:image on new pages use the best-value hotel photo | DONE |  |
| 44 | New towns | ETag and Last-Modified on new pages, with 304 Not Modified support | DONE |  |
| 45 | New towns | Photo self-check cron: 8 towns per run, swaps to the next working photo if the first one breaks | DONE |  |
| 46 | New towns | Price refresh cron: 3 towns per run re-priced from live rates (full cycle about 6 days) | DONE |  |
| 47 | New towns | Titles follow the existing city format ("Best Hotels in X (2026): Budget, Best Value & Luxury") | DONE |  |
| 48 | New towns | Meta descriptions capped at 158 characters | DONE |  |
| 49 | New towns | Trailing-slash URLs on new pages 301 to the clean URL | DONE |  |
| 50 | New towns | Save (heart) and share buttons on new-town hotel cards, same as existing cards | DONE |  |
| 51 | New towns | Prices on new pages use the site price markup so the currency switcher can convert them | DONE |  |
| 52 | New towns | "Something wrong? Tell us" link to /contact on new pages (7 languages) | DONE |  |
| 53 | New towns | Preconnect to the photo CDN on new pages | DONE |  |
| 54 | New towns | Web Share button on new pages where the browser supports it (7 languages) | DONE |  |
| 55 | New towns | Hotel detail pages for the 3,276 new hotels | SKIPPED | Would add 3,276 pages with little unique content beyond the city page (thin-page risk under the no-doorway rule). Better done later with real review content. |
| 56 | New towns | Hotel A vs B comparison pages for new towns | SKIPPED | Same thin-page risk; the existing 600 comparisons cover the top 200 destinations. |
| 57 | New towns | Day-trip pages for new towns | SKIPPED | New towns already link to nearby towns from the page itself; separate day-trip pages would duplicate that. |
| 58 | Accessibility | Skip-to-content link on every page, localised in 7 languages | DONE |  |
| 59 | Accessibility | Visible focus ring (3 px, high contrast) on links, buttons, inputs and summaries | DONE |  |
| 60 | Accessibility | prefers-reduced-motion: animations, transitions and smooth scroll switched off | DONE |  |
| 61 | Accessibility | Content hidden by the scroll-reveal effect is shown when JavaScript is off | DONE |  |
| 62 | Accessibility | Breadcrumbs wrapped in a nav landmark with a localised label | DONE |  |
| 63 | Accessibility | Current breadcrumb marked aria-current="page" | DONE |  |
| 64 | Accessibility | Header navigation marks the current section with aria-current | DONE |  |
| 65 | Accessibility | Language switcher links get lang and hreflang attributes so screen readers switch voice | DONE |  |
| 66 | Accessibility | Table headers get scope="col" | DONE |  |
| 67 | Accessibility | Rating rings get role="img" and a spoken label (score and review count) | DONE |  |
| 68 | Accessibility | Google Maps icon links get a spoken name ("Open Hotel X in Google Maps"), 7 languages | DONE |  |
| 69 | Accessibility | Any link with no text gets a name from its image alt, title or URL | DONE |  |
| 70 | Accessibility | Icon buttons without a name get one from their title | DONE |  |
| 71 | Accessibility | Unlabelled inputs and selects get an aria-label from placeholder or name | DONE |  |
| 72 | Accessibility | Breadcrumb links at least 24 px tall (WCAG 2.5.8 target size) | DONE |  |
| 73 | Accessibility | Jump-menu links (Hotels, Map, Compare, FAQ) at least 24 px tall | DONE |  |
| 74 | Accessibility | City and country link lists at least 24 px tall | DONE |  |
| 75 | Accessibility | Footer links at least 24 px tall | DONE |  |
| 76 | Accessibility | Table links at least 24 px tall | DONE |  |
| 77 | Accessibility | Cookie banner "Cookie policy" link at least 24 px tall | DONE |  |
| 78 | Accessibility | In-page nav links on hotel pages at least 24 px tall | DONE |  |
| 79 | Accessibility | FAQ summaries: larger click area and hover state | DONE |  |
| 80 | Accessibility | Back-to-top button: keyboard reachable, labelled, returns focus to main content | DONE |  |
| 81 | Accessibility | "Read more" toggle on long city intros uses aria-expanded | DONE |  |
| 82 | Accessibility | Windows high-contrast mode: buttons keep a visible border | DONE |  |
| 83 | Accessibility | 404 search field has a label | DONE |  |
| 84 | Accessibility | Search suggestions on new towns are announced with the guide label | DONE |  |
| 85 | Accessibility | Save and share buttons on new cards have labels and aria-pressed | DONE |  |
| 86 | Accessibility | Language of /find and 404 pages set in the html lang attribute | DONE |  |
| 87 | Accessibility | Colour contrast and landmarks re-checked with Lighthouse (100 on audited pages) | DONE |  |
| 88 | Accessibility | Live region for search suggestions in the header palette | DONE | Done in the Worker layer: the result count is announced in a polite live region when the palette list changes. |
| 89 | Accessibility | Visible text alternative for the interactive map | DONE | A collapsible list of all 2,387 destinations is added under the map. |
| 90 | Performance | Speculation rules: internal links prefetch on hover (moderate eagerness), API and search excluded | DONE |  |
| 91 | Performance | Booking photos without srcset get a 500 px variant for small cards (country pages, language homes, lists) | DONE |  |
| 92 | Performance | decoding="async" added to every image that lacked it | DONE |  |
| 93 | Performance | iframes lazy-loaded | DONE |  |
| 94 | Performance | Small partner logos get width and height (no layout shift) | DONE |  |
| 95 | Performance | /find result photos use 400 px thumbnails instead of 3,000 px originals | DONE |  |
| 96 | Performance | Long new-town lists use content-visibility so they cost nothing until scrolled to | DONE |  |
| 97 | Performance | New-town pages render from KV in the Worker with no origin round trip for data | DONE |  |
| 98 | Performance | Lighthouse mobile kept at 90+ performance on home, city, hotel and new-town pages | DONE |  |
| 99 | Performance | Country pages over 250 KB HTML | SKIPPED | The bulk is the compiled city list rendered by the Pages build; trimming it needs a Pages rebuild. |
| 100 | Performance | Cold-cache first view of language homes (3 to 4 s once per day per data centre) | SKIPPED | Edge cache warms on first visit; a warming cron would only warm the cron data centre, so it would not help real visitors. |
| 101 | SEO and metadata | Meta description rewritten: /contact (was 59 characters) | DONE |  |
| 102 | SEO and metadata | Meta description rewritten: /cookies | DONE |  |
| 103 | SEO and metadata | Meta description rewritten: /imprint | DONE |  |
| 104 | SEO and metadata | Meta description rewritten: /lists | DONE |  |
| 105 | SEO and metadata | Meta description rewritten: /map | DONE |  |
| 106 | SEO and metadata | Meta description rewritten: /privacy | DONE |  |
| 107 | SEO and metadata | Meta description rewritten: /saved | DONE |  |
| 108 | SEO and metadata | Meta description rewritten: /es/lists | DONE |  |
| 109 | SEO and metadata | og:description and twitter:description kept in sync with the new descriptions | DONE |  |
| 110 | SEO and metadata | Canonical added to /map | DONE |  |
| 111 | SEO and metadata | Canonical added to /saved | DONE |  |
| 112 | SEO and metadata | /saved set to noindex (device-only content) | DONE |  |
| 113 | SEO and metadata | color-scheme meta (stops forced dark-mode inverting photos and badges) | DONE |  |
| 114 | SEO and metadata | format-detection meta (stops iOS turning prices and years into phone links) | DONE |  |
| 115 | SEO and metadata | Uppercase URLs 301 to lowercase (/Rome to /rome) | DONE |  |
| 116 | SEO and metadata | Double slashes 301 to single (//paris to /paris) | DONE |  |
| 117 | SEO and metadata | /index.html 301 to / | DONE |  |
| 118 | SEO and metadata | /blog 301 to /guides (was a soft redirect to search) | DONE |  |
| 119 | SEO and metadata | /es/blog 301 to /es/guias | DONE |  |
| 120 | SEO and metadata | /media-kit 301 to /partners | DONE |  |
| 121 | SEO and metadata | llms.txt and llms-full.txt coverage numbers updated to 2,387 cities | DONE |  |
| 122 | SEO and metadata | Long titles on index pages (66 to 77 characters) shortened at a natural break | DONE | Titles over 65 characters on vs, day-trips, stats and rankings pages are cut at the last natural break (colon or comma), in every language. |
| 123 | Performance | New-town pages with dates in the URL skip the edge cache so links always carry the chosen dates | DONE |  |
| 124 | Rules and compliance | Hotels.com / Expedia gallery slides removed from home shortlist cards | DONE |  |
| 125 | Rules and compliance | Hotels.com / Expedia photo URLs removed from city-card gallery data | DONE |  |
| 126 | Rules and compliance | Hotels.com / Expedia photos removed from image fallback chains | DONE |  |
| 127 | Rules and compliance | Any remaining Expedia image source replaced by an empty placeholder | DONE |  |
| 128 | Rules and compliance | Photo alt text no longer says "from www.hotels.com" | DONE |  |
| 129 | Rules and compliance | Every CJ / Booking.com link carries rel="sponsored nofollow" | DONE |  |
| 130 | Rules and compliance | Email links marked email_off so Cloudflare no longer rewrites them to a 404 /cdn-cgi link | DONE |  |
| 131 | Coverage numbers | Home meta description: 1,295 to 2,387 cities | DONE |  |
| 132 | Coverage numbers | Home og and twitter descriptions: 2,387 cities | DONE |  |
| 133 | Coverage numbers | Home WebSite schema description: 2,387 cities | DONE |  |
| 134 | Coverage numbers | Home "snapshot" badge: 2,387 destinations | DONE |  |
| 135 | Coverage numbers | Home stats band: 2,387 destinations | DONE |  |
| 136 | Coverage numbers | Home end note: 2,387 destinations, 7,161 hotels | DONE |  |
| 137 | Coverage numbers | Home directory heading: 2,387 cities | DONE |  |
| 138 | Coverage numbers | /about coverage numbers | DONE |  |
| 139 | Coverage numbers | /partners: 2,387 destinations and 7,161 picks | DONE |  |
| 140 | Coverage numbers | /destinations title and heading: 2,387 destinations | DONE |  |
| 141 | Coverage numbers | /destinations: 127 countries | DONE |  |
| 142 | Coverage numbers | /how-hotels-get-listed: picks cover 2,387 cities | DONE |  |
| 143 | Coverage numbers | /pt home FAQ: 2,387 cities (two places) | DONE |  |
| 144 | Coverage numbers | /es, /de, /it, /da homes: 2.387 destinations | DONE |  |
| 145 | Coverage numbers | /fr home: 2 387 destinations | DONE |  |
| 146 | Coverage numbers | 404 page: see all 2,387 destinations | DONE |  |
| 147 | Coverage numbers | Data report and stats pages keep 1,295 (their medians were computed on those cities) | DONE |  |
| 148 | Search and /find | /find page in Spanish | DONE |  |
| 149 | Search and /find | /find page in German | DONE |  |
| 150 | Search and /find | /find page in French | DONE |  |
| 151 | Search and /find | /find page in Italian | DONE |  |
| 152 | Search and /find | /find page in Portuguese | DONE |  |
| 153 | Search and /find | /find page in Danish | DONE |  |
| 154 | Search and /find | /find language follows the page the search came from (hl parameter) or the browser language | DONE |  |
| 155 | Search and /find | /find only shows hotels within 6 km of the centre (was up to 25 km) | DONE |  |
| 156 | Search and /find | /find drops hotels rated under 3.8/5 | DONE |  |
| 157 | Search and /find | /find example text no longer names a private small town | DONE |  |
| 158 | Search and /find | /find gets the site accessibility layer (skip link, focus ring, labels) | DONE |  |
| 159 | Search and /find | /find shows recently viewed cities | DONE |  |
| 160 | Search and /find | /find gets a proper site header and footer | PARTIAL | Added links to all destinations, how we choose and saved hotels; the full site header stays out to keep the page fast. |
| 161 | 404 page | 404 page in Spanish | DONE |  |
| 162 | 404 page | 404 page in German | DONE |  |
| 163 | 404 page | 404 page in French | DONE |  |
| 164 | 404 page | 404 page in Italian | DONE |  |
| 165 | 404 page | 404 page in Portuguese | DONE |  |
| 166 | 404 page | 404 page in Danish | DONE |  |
| 167 | 404 page | 404 page search box | DONE |  |
| 168 | 404 page | 404 page suggests matching new towns from the broken URL | DONE |  |
| 169 | 404 page | 404 page shows recently viewed cities | DONE |  |
| 170 | 404 page | 404 city shortcuts point to the language version | DONE |  |
| 171 | Dates and forms | Chosen dates remembered across pages (this device only) | DONE |  |
| 172 | Dates and forms | New-town date form pre-filled with remembered dates | DONE |  |
| 173 | Dates and forms | New-town Booking links use remembered dates | DONE |  |
| 174 | Dates and forms | Check-out moves to the day after check-in when needed | DONE |  |
| 175 | Dates and forms | Past dates blocked in all date inputs | DONE |  |
| 176 | Dates and forms | Inputs use 16 px text so iOS does not zoom in | DONE |  |
| 177 | Visual and mobile | Headings use balanced line wrapping | DONE |  |
| 178 | Visual and mobile | Paragraphs avoid single-word last lines | SKIPPED | Tried and removed: text-wrap:pretty added up to 1 second of layout work on long pages in Lighthouse. |
| 179 | Visual and mobile | Prices and scores use tabular figures (no jumping digits) | DONE |  |
| 180 | Visual and mobile | Long hotel names and URLs wrap instead of overflowing | DONE |  |
| 181 | Visual and mobile | Wide tables scroll sideways on phones | DONE |  |
| 182 | Visual and mobile | Sticky booking bar respects the iPhone home-indicator area | DONE |  |
| 183 | Visual and mobile | Anchor links land below the header (scroll padding) | DONE |  |
| 184 | Visual and mobile | Readable text selection colour | DONE |  |
| 185 | Visual and mobile | Link underlines sit below descenders | DONE |  |
| 186 | Visual and mobile | Broken images are hidden instead of showing an icon | DONE |  |
| 187 | Visual and mobile | Print: header, footer, cookie bar and sticky bars hidden | DONE |  |
| 188 | Visual and mobile | Print: external link URLs printed after the link text | DONE |  |
| 189 | Visual and mobile | Print: scroll-reveal content always visible | DONE |  |
| 190 | Visual and mobile | Long city intros collapse to 5 lines on phones with a Read more button | DONE |  |
| 191 | Visual and mobile | Recently viewed now records every city page, old and new | DONE |  |
| 192 | Visual and mobile | Back-to-top button after two screens of scrolling | DONE |  |
| 193 | Translations | City pages: "Guest feedback" reason line translated (6 languages) | DONE |  |
| 194 | Translations | City pages: "Budget choice" reason translated (6 languages) | DONE |  |
| 195 | Translations | City pages: "Price context" reason translated (6 languages) | DONE |  |
| 196 | Translations | City pages: "Location / Address" reason translated (6 languages) | DONE |  |
| 197 | Translations | City pages: "Useful facilities" reason translated, facility names included (6 languages) | DONE |  |
| 198 | Translations | City pages: "Best Value choice" reason translated (6 languages) | DONE |  |
| 199 | Translations | City pages: "Luxury choice" reason translated (6 languages) | DONE |  |
| 200 | Translations | Reason lines use local number and euro formats (1 491, 39,80 €) | DONE |  |
| 201 | Translations | "Compare the three hotels side by side" link translated | DONE |  |
| 202 | Translations | "Hotels near:" label translated | DONE |  |
| 203 | Translations | "The best hotel gyms / pools in X" links translated | DONE |  |
| 204 | Translations | Weekly price-check line: Budget / Best Value / Luxury labels translated | DONE |  |
| 205 | Translations | Sticky booking bar: label, button and Close translated | DONE |  |
| 206 | Performance | New-town search API, cities list and map data cached at the edge for an hour | DONE |  |
| 207 | Translations | Guest quotes inside FAQ answers stay in the original English | SKIPPED | They are quotes from hotel data; translating them would put words in guests’ mouths. |
| 208 | New towns | New-town pages: compare table (price, rating, stars, distance) | DONE |  |
| 209 | New towns | New-town pages: jump menu (Hotels, Compare, Map, FAQ, Nearby) | DONE |  |
| 210 | New towns | New-town cards: hotel address | DONE |  |
| 211 | New towns | New-town cards: check-in and check-out times when the hotel publishes them | DONE |  |
| 212 | New towns | New-town cards: open-in-Google-Maps link with a spoken label | DONE |  |
| 213 | New towns | New-town cards: approximate total for 2 nights | DONE |  |
| 214 | New towns | Hotel pages link to new towns within 60 km | DONE |  |
| 215 | New towns | Footer link to the new destinations on every page | DONE |  |
| 216 | New towns | robots.txt lists the 7 new-town sitemaps | DONE |  |
| 217 | New towns | New-town search matches inside names and by country name | DONE |  |
| 218 | New towns | Admin stats endpoint for the new-town crons (cities, IndexNow, photo and price cursors) | DONE |  |
| 219 | Robustness | Every page transform is wrapped so a failure falls back to the original page | DONE |  |
| 220 | Robustness | New-town render errors return 503 with Retry-After instead of a broken page | DONE |  |
| 221 | Robustness | Builder and admin endpoint reuse the existing Worker key (no new token) | DONE |  |
| 222 | Robustness | KV writes run as a separate short claude-ops job | DONE |  |
| 223 | Robustness | Builder is idempotent: re-running a town overwrites only that town | DONE |  |
| 224 | New towns | Open data: /api/city/<slug>.json now answers for the 1,092 new towns (picks, prices, ratings, coordinates) | DONE |  |
| 225 | New towns | Open data: /api/new-towns.json lists every new town with coordinates and URL | DONE |  |
| 226 | New towns | Atom feed of new destinations (/feed-new.xml) | DONE |  |
| 227 | New towns | llms-full.txt gets a "New destinations" section grouped by country, so AI assistants can cite them | DONE |  |
| 228 | New towns | New-town cards: "Good for" tags derived only from listed facilities (families, wellness, swimming, road trips, pets) | DONE |  |
| 229 | New towns | New-town cards: swipeable photo gallery using the site gallery markup | DONE |  |
| 230 | New towns | New-town FAQ: "Is there a 5-star hotel?" answered from the data | DONE |  |
| 231 | New towns | New-town FAQ: "How far from the centre?" answered from the data | DONE |  |
| 232 | New towns | New-town byline shows the latest price-refresh date | DONE |  |
| 233 | New towns | TouristDestination schema on new-town pages | DONE |  |
| 234 | New towns | Distances also shown in miles and feet for US English visitors on new-town pages | DONE |  |
| 235 | New towns | Country pages: new-town heading shows the count | DONE |  |
| 236 | New towns | /destinations new-town section uses country names in the page language and sorts them locally | DONE |  |
| 237 | New towns | Header search ranks new towns by review volume instead of putting them last | DONE |  |
| 238 | New towns | Interactive map shows a starting price for new towns | DONE |  |
| 239 | New towns | New-town FAQ: which of the three lists a pool or spa (from listed facilities) | DONE |  |
| 240 | Not done in this round | Header search palette: keyboard focus trap and Esc return focus | PARTIAL | Esc now returns focus to the search button (Worker layer); the focus trap inside the dialog lives in the Pages bundle. |
| 241 | Not done in this round | Hero search on the home page: show "New town" badge in suggestions | DONE | Done through the Worker suggestion layer: new towns are listed first and labelled "Top 3". |
| 242 | Not done in this round | Card galleries: lazy-load slides 2 to 5 only on swipe | SKIPPED | Already the case: slides after the first load from data-t3src placeholders. |
| 243 | Not done in this round | Card galleries: announce "photo 2 of 5" to screen readers on swipe | DONE | Worker layer announces the photo position in a live region after each swipe. |
| 244 | Not done in this round | City pages: intro and map moved below the hotel cards (hotels first) | DONE | The Worker now moves the intro and the map below the three hotel cards on every city page (all languages), so hotels come first. |
| 245 | Not done in this round | City pages: hotel cards as a vertical list on phones instead of a sideways carousel | SKIPPED | Pages layout; a design decision for Carlos as well. |
| 246 | Not done in this round | City pages: show "sold out" state from the weekly price check on the card itself | SKIPPED | Price check data is per city, not per date; showing sold out could mislead for other dates. |
| 247 | Not done in this round | Hotel pages: translate body text into Spanish where still English | SKIPPED | Spanish hotel pages are generated by the Pages build from the hotel-pages-i18n data; regenerating needs a Pages build. |
| 248 | Not done in this round | Hotel pages: photo gallery with thumbnails | SKIPPED | Pages bundle. |
| 249 | Not done in this round | Country pages: reduce HTML size with a "show all cities" toggle | SKIPPED | Pages SSR. |
| 250 | Not done in this round | Country pages: map of all cities in the country | SKIPPED | Needs the MapLibre bundle on country pages (Pages build) and would hurt performance. |
| 251 | New towns | Print button on new-town pages (uses the print layout) | DONE |  |
| 252 | Not done in this round | /map page: cluster markers at low zoom | SKIPPED | Pages bundle. |
| 253 | Not done in this round | /saved page: share a saved list by link | SKIPPED | Needs a backend to store lists or very long URLs; out of scope without accounts. |
| 254 | Not done in this round | /saved page: sync between devices | NEEDS CARLOS | Needs accounts or an email login, which Carlos has ruled out for now. |
| 255 | Not done in this round | Price alerts by email | NEEDS CARLOS | Would mean sending emails to users; email sending is off-limits and needs Carlos’s decision on a provider. |
| 256 | Not done in this round | Exact live Booking.com prices on every card | NEEDS CARLOS | Needs Booking.com Demand API access (Carlos has applied); LiteAPI prices are used as reference meanwhile. |
| 257 | Not done in this round | Booking dest_id for new towns via the Booking affiliate API | NEEDS CARLOS | Needs Booking affiliate API credentials in Carlos’s account. |
| 258 | Not done in this round | Hotel reviews written from our own stays (beyond Odense) | NEEDS CARLOS | Needs real stays and notes from Carlos; no invented reviews. |
| 259 | Robustness | robots.txt blocks the admin endpoint | DONE |  |
| 260 | New towns | New-town FAQ: when the prices were checked; first FAQ opens by default | DONE |  |
| 261 | Visual and mobile | The hotel card you jump to (for example #value) is highlighted | DONE |  |
| 262 | Accessibility | Booking buttons on every card name their hotel for screen readers ("Check price: Hotel X") | DONE |  |
| 263 | Accessibility | Save and share buttons on every card name their hotel | DONE |  |
| 264 | SEO and metadata | apple-mobile-web-app-title and application-name meta added | DONE |  |
| 265 | Robustness | 404 and other Worker pages send security headers and are not cached | DONE |  |
| 266 | Robustness | Admin endpoint responses are no-store and noindex | DONE |  |
| 267 | Not done in this round | Stats and data report numbers including new towns | SKIPPED | The published medians were computed on the 1,295-city Booking.com catalogue; changing them would mix two data sources. |
| 268 | Not done in this round | Widgets (/widget) for new towns | SKIPPED | The widget reads the Booking.com catalogue format; new towns can be added after a data-format merge. |
| 269 | New towns | New-town Booking links carry their own CJ tracking id (sid=t3nc) so their bookings can be measured separately | DONE |  |
| 270 | Not done in this round | Search Console "Request indexing" round (/vs, /stats, /rankings and others) | PARTIAL | Requested in the Search Console web UI today: /vs accepted, then the daily quota ran out (Google limit). Sitemaps and IndexNow cover the rest. |
| 271 | New towns | Duplicate photos removed from each hotel gallery | DONE |  |
| 272 | Accessibility | German pages: first breadcrumb reads "Top3Hotels" instead of the generic "Start" (Lighthouse link-text) | DONE |  |
| 273 | Not done in this round | Real-user Core Web Vitals per template (CrUX) | SKIPPED | Needs a CrUX API key; Lighthouse lab scores are reported instead. |
| 274 | Not done in this round | Lighthouse 100 performance on the home page | SKIPPED | Home is held at 90+; the remaining gap is the hero image and font loading inside the Pages bundle. |
| 275 | Not done in this round | Accessibility statement page | DONE | New /accessibility page: what we do, known limits, how to report a problem. Carlos may want to review the wording. |
| 276 | Not done in this round | Cookie banner: per-purpose toggles | SKIPPED | Banner is in the Pages bundle; the current Accept/Reject meets the policy. |
| 277 | New towns | Ratings, prices and distances on new pages use local number formats (comma decimals, euro after the number) | DONE |  |
| 278 | New towns | Copy-link button on new-town pages | DONE |  |
| 279 | New towns | Ambiguous town names show the country in the title and heading (for example "Victoria, Canada") | DONE |  |
| 280 | New towns | New-town meta descriptions include the starting price | DONE |  |
| 281 | SEO and metadata | Last-Modified header on the new-town sitemaps | DONE |  |
| 282 | SEO and metadata | Atom feed linked from the home and /destinations head | DONE |  |
| 283 | New towns | og:locale set per language on new pages | DONE |  |
| 284 | New towns | Self-referencing canonical on every new page | DONE |  |
| 285 | New towns | robots index,follow with large image previews on new pages | DONE |  |
| 286 | New towns | Breadcrumb links to the country page only when that country page exists | DONE |  |
| 287 | New towns | "At a glance" strip with the three picks at the top of new pages | DONE |  |
| 288 | New towns | Hero colour varies per town, like existing city pages | DONE |  |
| 289 | New towns | New pages use the site template: same header, language switcher, footer and styles | DONE |  |
| 290 | New towns | Hotel photo alt text names the hotel and the town | DONE |  |
| 291 | New towns | Booking buttons open in a new tab with noopener | DONE |  |
| 292 | New towns | Luxury fallback when no 5-star qualifies: best 4-star rated 8.2/10 or more and priced above the town median | DONE |  |
| 293 | New towns | Towns missing from GeoNames found through the place search (Hallstatt, Kotor area villages, Ubud area and others) | DONE |  |
| 294 | New towns | Six countries covered for the first time: Aruba, Bangladesh, Bhutan, Puerto Rico, Turks and Caicos, Uzbekistan | DONE |  |
| 295 | Robustness | Admin list and dump endpoints to audit every new-town record | DONE |  |
| 296 | Search and /find | Enter on a new-town suggestion opens the guide page directly (no search step) | DONE |  |
| 297 | Robustness | CSS and scripts added by the Worker are inserted once per page (guards against double insertion on cached pages) | DONE |  |
| 298 | Robustness | Worker version header bumped on every release for debugging (v22a to v22j) | DONE |  |
| 299 | Robustness | Every deploy committed separately with its rollback commit noted | DONE |  |
| 300 | SEO and metadata | llms-full.txt title and summary counts updated (2,387 cities) | DONE |  |
