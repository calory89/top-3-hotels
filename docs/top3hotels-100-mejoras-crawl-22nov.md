# Top3Hotels: 100 crawl, indexing and AI-visibility items (22 Nov 2026, final status, updated round 4)

Worker `top3-live` v20 to v21b. All changes are in the Worker, in the `grow3` and `grow4` blocks of `edge/top3-live.worker.js`. Data comes only from KV `g/data`; no Pages files were added.

Deploys (claude-ops, each one purged zone bf8241246cd3c20bc44724eba3aba45b):
- `a3352e2` (v20)
- `372a947` (v20b)
- `784358c` (v20c)
- `22848a0` (v21)
- v21b: localised decimal distances (see the claude-ops log)

Weekly check job: `jobs/t3_schema_check.py` with workflow `top3-schema-weekly.yml`, in its own concurrency group `top3-schema`, every Tuesday at 04:37 UTC.

Rollback: restore `data/g100/worker.js` from claude-ops `784358c` (v20c) or `7465156` (v19), then push a change to `jobs/t3g_deploy.py`.

Rollback: restore `data/g100/worker.js` from claude-ops `7465156` (v19) and push a change to `jobs/t3g_deploy.py`.

Status key: DONE · PARTIAL · EXISTING (already live before this batch, checked) · SKIPPED (reason) · NEEDS CARLOS

## New URLs (all generated in the Worker)
- `/feed.xml`: Atom feed of the 60 cities with the most recent price checks (real check dates from the data)
- `/sitemap-images.xml`: 1,295 city URLs with 3,885 hotel photos; added to `/sitemap.xml`
- `/api/city/{slug}.json`: 1,295 public JSON files (CC BY 4.0, attribution, CJ book links). `X-Robots-Tag: noindex` plus a canonical Link header to the city page; allowed in robots.txt
- `/facts/{slug}.txt`: 1,295 plain-text key-fact pages, with a canonical Link header to the city page
- `/es|de|fr|it|pt|da/llms.txt`: 6 per-language AI summaries (top 100 cities)
- `/api/bot-log?key=…`: sampled bot-visit counters (2% sample) by bot and page type

v21 adds:
- DE/FR/IT/PT/DA versions of A-vs-B (600 per language), day trips (128 per language), the vs and day-trips indexes, the rankings index and 2 rankings: 738 URLs per language, 3,690 in total
- `/glossary`
- `/sitemap-l4-{de,fr,it,pt,da}.xml`, listed in the sitemap index

That is 3,898 (v20) + 3,696 (v21) = 7,594 new URLs. Changed: every HTML page (citation line, security headers, Last-Modified/304, edge cache), 1,295 × 7 city pages (TouristDestination and WebPage JSON-LD), 6 language homes (SearchAction), and `robots.txt`.

## Items

1. Bot logs (what Googlebot/Bingbot/GPTBot/ClaudeBot crawl): **PARTIAL**. A 2% sample by bot and page type is stored in KV, readable at `/api/bot-log`. "What they skip" needs Logpush of HTTP request logs, which is Enterprise only on Cloudflare (zone is on Free; custom price), so not enabled.
2. Weekly GSC coverage review: **DONE** (round 4). Weekly scheduled task "Top3Hotels weekly Search Console report" (Mondays 07:47 Madrid) uses the existing Composio Search Console connection: URL inspection on 10 key URLs plus sitemap status, written to `docs/gsc-weekly/`.
3. Sitemaps by type with real lastmod: **DONE for Worker sitemaps**. `/sitemap-grow.xml` and the 5 `/sitemap-l4-*.xml` get lastmod from a per-page content hash stored in KV `g/lmh`. The hash covers the hotel data that drives the page, and the date changes only when that hash changes. The static Pages sitemaps (`sitemap-en/es/…/hotels`) keep their file dates.
4. Image sitemap: **DONE** (`/sitemap-images.xml`, 3,885 photos).
5. Hubs so every page is 3 clicks or fewer from home: **EXISTING / PARTIAL**. Home links to /destinations and the /sitemap A–Z, then to each city. No crawl-depth audit run.
6. "Most viewed" footer from click data: **SKIPPED**. No reliable click data is available to the Worker. GA4 or Clarity export would **NEED CARLOS**.
7. Self-updating price mini-table: **EXISTING** (batch 2 weekly price rebuild).
8. IndexNow only for changed pages: **EXISTING** (batch 1 #80 pings on price change).
9. RSS/Atom what's new: **DONE** (`/feed.xml`).
10. Richer Hotel schema: **SKIPPED**. Check-in/out times and pets are not in our data, and we do not invent them.
11. Parameter variants never indexed: **DONE**. utm_*, ref, fbclid, gclid, msclkid, cb, source, city and q now send `X-Robots-Tag: noindex, follow`; the canonical tag was already in place.
12. /find never indexed: **DONE** (`X-Robots-Tag: noindex, follow` on /find; it 302s to the city).
13. ETag / Last-Modified with 304: **DONE, with a change**. Cloudflare drops the ETag header on these pages, likely because of email obfuscation. `Last-Modified` (start of the UTC day; pages change daily because of CJ dates) plus `If-Modified-Since` now return 304. Verified live.
14. robots crawl-delay for aggressive bots only: **DONE**. AhrefsBot, SemrushBot, MJ12bot, DotBot, PetalBot, BLEXBot, DataForSeoBot and Bytespider get Crawl-delay 10. Google and the AI bots are untouched.
15. 429 never blocks verified bots: **DONE** (round 4). New zone custom-firewall rule (skip phase `http_ratelimit` for `cf.client.bot`). See "Round 4" below for ids, test and rollback.
16. Verify bots by rDNS/IP: **PARTIAL**. The zone now uses `cf.client.bot` (Cloudflare-verified bots) in the rate-limit skip rule. Per-request bot scores in the Worker need Bot Management, which is Enterprise only (not available on the Free plan, custom price), so not enabled.
17. No noindex or redirected URLs in sitemaps: **DONE (checked)**. A random sample of 120 of the 25,779 sitemap URLs gave 120 × 200 and 0 noindex.
18. Redirect chains from renamed cities: **EXISTING** (batch 1). Not re-audited.
19. 301 near-miss slugs: **EXISTING**, for example /rom → /rome (301).
20. Near-duplicate small cities: **SKIPPED**. Every one of the 1,295 cities has 3 distinct picks, and no clear duplicate set was found without GSC data.
21. Crawlable pagination: **EXISTING**. Rankings and lists render in HTML without JS.
22. Same HTML for bots and users: **DONE (checked)**. Googlebot, GPTBot and Chrome UAs get identical HTML. The only difference is Cloudflare's per-request email-obfuscation token.
23. TTFB under 200 ms for bots: **DONE**. Edge-cache hits measure ~0.15 s from the test box, including its proxy.
24. Edge-cache worker pages: **DONE**. Every HTML page without a query string or cookie is cached per colo for 30 minutes (homes 5 minutes), keyed by day.
25. A–Z HTML sitemap: **EXISTING** (`/sitemap`, by country).
26. Data-driven intro per city: **DONE** on all 1,295 cities in 7 languages. It is built only from catalogue data: count of cities in the country, areas, price range, score range and total reviews, nearest pick to each of 3 sights with distance and walk, luxury stars, best-value price against the country median, and nearby towns with km. It is omitted if it would be under ~110 words. Most cities come out at 150–220 words.
27. "Why we changed the pick" note: **SKIPPED**. There is no pick-change history in the data yet.
28. Per-hotel reviewed date: **EXISTING / PARTIAL**. Each pick carries its check date (`ck`), shown on cards and now in the JSON and facts files.
29. noindex cities with fewer than 3 hotels: **DONE (n/a)**. 0 cities have fewer than 3 valid picks.
30. Merge competing pages: **NEEDS CARLOS** (GSC query data).
31. Headings from real GSC queries: **NEEDS CARLOS** (GSC).
32. Table of contents: **DONE** on hotel, vs, guides, stats and day-trip pages with 4 or more headings. Left off city pages, which already have an "At a glance" jump list and JS widgets with headings.
33. Descriptive alt text: **EXISTING** ("Hotel X, photo 1, from www.booking.com").
34. Descriptive image filenames via our domain: **SKIPPED**. Hotel photos are Booking's CDN, and re-hosting them is a terms risk.
35. WebP/AVIF via our image proxy: **SKIPPED** (same reason). City photos already go through /api/img.
36. One-line verdict on /hotel: **DONE** (EN and ES hotel pages; the hotel pages exist only in those 2 languages). Category, city, score, review count, reference price and walk to the first sight, all from data.
37. Downsides block from real reviews: **EXISTING / PARTIAL**. The data has `cn` (guest cons) for many picks, and it is shown where present.
38. Average price by month: **SKIPPED**. Not enough price history yet (needs months of weekly data).
39. Walking distance to 3 sights on /hotel: **EXISTING** (batch 1; `sg` per city).
40. Light static map per city: **DONE**. An inline SVG (no tiles, no extra request) of the 3 picks and 3 sights from coordinates, with an approximate scale bar, on all city pages in 7 languages.
41. ItemList on rankings: **EXISTING**.
42. Place schema with geo: **DONE** (TouristDestination with GeoCoordinates and TouristAttraction with geo on all city pages).
43. TouristDestination on city pages: **DONE** (EN plus 6 languages).
44. TouristTrip: **DONE** on day-trip pages in all 7 languages (itinerary ItemList of Places with geo).
45. Dataset on stats pages: **EXISTING** (Dataset is already in the batch 1/2 templates).
46. Table markup on comparisons: **EXISTING** (HTML tables).
47. Review schema only for stayed hotels: **PARTIAL** (round 4). Only Odense, City Hotel Nattergalen (hosted stay 25 Oct 2026): visible disclosure line on /odense in all 7 languages plus Review JSON-LD (author Top3Hotels, no rating). A rating or written notes from Carlos are needed for a full review. No other hotel.
48. Offer schema only with a live-checked price: **SKIPPED**. Live prices come from /api/avail on the client only.
49. Organization with 512 px logo and sameAs: **EXISTING** (Organization on home). /brand/icon-512.png exists; sameAs not changed.
50. WebPage dateModified: **DONE** on city pages (data build date). datePublished is omitted because it is unknown.
51. speakable on verdicts: **EXISTING** (1 template).
52. SiteNavigationElement: **SKIPPED** (low value).
53. SearchAction in ES: **DONE** (WebSite plus SearchAction on /es, /de, /fr, /it, /pt and /da).
54. Weekly schema validation: **DONE**. `jobs/t3_schema_check.py` runs weekly in its own queue: JSON-LD parse plus required properties per type on 33 sample pages across templates and languages. Report in `out/t3_schema.txt`.
55. Alert on GSC structured-data errors: **NEEDS CARLOS** (GSC).
56. llms.txt per language: **DONE** (6 files).
57. Plain-text key facts per city: **DONE** (`/facts/{slug}.txt`, 1,295).
58. Public city JSON, CC BY: **DONE** (`/api/city/{slug}.json`, 1,295).
59. One-sentence answers on city pages: **EXISTING** (FAQPage answers on city pages).
60. Plain HTML tables without JS: **EXISTING**.
61. Visible attribution on each data point: **EXISTING / PARTIAL** (Booking.com credits on scores and photos).
62. Citation line on every page: **DONE** ("Source: Top3Hotels, November 2026. Cite with a link to this page.", in 7 languages).
63. Method page with worked examples: **EXISTING** (/how-we-choose in 7 languages).
64. Glossary: **DONE** (`/glossary`, EN, with DefinedTermSet; definitions taken from the published method).
65. Monthly AI-citation check: **DONE** (round 4). `tools/ai_citation_check.py` with workflow `ai-citations-monthly.yml` (3rd of each month 05:23 UTC, own concurrency group), existing `ANTHROPIC_API_KEY` secret, hard cap $4.50 per run (cost estimated at Sonnet rates so it errs high), one run per month. Reports in `docs/ai-citations/`.
66. Track pages AIs cite: **PARTIAL**. The bot log counts ChatGPT-User, Perplexity-User and Claude-User hits by page type.
67. Real-time AI fetchers never rate-limited: **DONE** (round 4). Same skip rule as 15 also matches ChatGPT-User, OAI-SearchBot, Perplexity-User, Claude-User and Claude-SearchBot by user agent (rate limit only; all other protection unchanged).
68. Wikidata draft: **DONE (draft only)**. `docs/wikidata-draft.md`. Not published: creating it from Carlos's account would be a conflict-of-interest edit.
69. Brand "Top3Hotels" everywhere: **PARTIAL**. New content all uses "Top3Hotels". Some home titles say "Top 3 Hotels in Every City" as a phrase; left as is.
70. Press and data page: **EXISTING** (/press/data-report-2026).
71. to 80. Internal links:
- 71 **DONE**: "Similar prices in {country}", 4 cities with the closest best-value price, in 7 languages.
- 72 **DONE**: links from hotel pages to their A-vs-B pages.
- 73 **EXISTING**: day-trip rows link to their city pages.
- 74 **EXISTING**: stats pages link to their cities.
- 75 **EXISTING**: breadcrumbs with country.
- 76 **DONE**: anchors vary by block (city plus price, A / B names, "best hotels in X").
- 77 **SKIPPED**: there is no /api/click data (the endpoint returns 404).
- 78 **EXISTING**.
- 79 **DONE**: a weekly orphan check in the same job.
- 80 **EXISTING**: links are in HTML.
81. to 85. DE/FR/IT/PT/DA versions of rankings, A-vs-B and day trips: **DONE** (3,690 URLs). City names come from our own localised city pages for the top 200 cities; the rest fall back to the English name (82). Prices and dates use each locale's format, in EUR as in the data (83). Full 7-language hreflang on all these families, including the existing EN/ES pages and sitemap-grow (84). Per-language sitemaps `/sitemap-l4-*.xml` (85). Guest pros and cons (English-only data) are left out.
86. Guest quotes in page language: **SKIPPED**. Booking quotes are only in English in our data.
87. Market pages: **SKIPPED**. No data supports them.
88. GSC performance by country: **DONE** (weekly report, top 15 countries, week over week).
89. 95+ on real PageSpeed: **NEEDS CARLOS**. The PageSpeed API quota is exhausted. Sandbox Lighthouse is in the report.
90. CrUX per template: **NEEDS CARLOS** (CrUX API key).
91. Prefetch the likely next page: **EXISTING** (speculation rules, moderate).
92. Exact-size images: **DONE on home** (srcset 600/1024, batch "home3").
93. Font subsetting: **SKIPPED**. The fonts are already split into latin and latin-ext by unicode-range, and Fraunces now uses font-display:optional. Subsetting further would mean new font files (Pages files, against the rules) and could drop glyphs needed for DE/FR/IT/PT/DA/ES. The expected gain is small.
94. Remove unused CSS/JS per template: **PARTIAL** (home only: lazy index, one CSS block).
95. Security headers: **DONE**. X-Content-Type-Options, Referrer-Policy, Permissions-Policy and X-Frame-Options SAMEORIGIN (the widget is excluded). CSP is report-only. HSTS is already set by the zone (6 months). Tested on 7 homes, mobile and desktop: 0 JS errors.
96. Weekly dashboard: **DONE** (weekly scheduled report in `docs/gsc-weekly/`, also `latest.md`, push notification on each run).
97. Alert when a template drops: **PARTIAL**. The weekly report compares clicks, impressions and position by page type and lists pages that lost all impressions; there is no separate real-time alert.
98. Bot-visit log by page type: **DONE (sampled)** (`/api/bot-log`).
99. Before/after per change: **PARTIAL** (Lighthouse before/after recorded in the report).
100. Monthly rising/falling queries: **DONE** (weekly instead of monthly: top 20 rising and falling queries).

## Final count (main status per item)
- DONE: 47
- EXISTING: 27
- SKIPPED: 13
- NEEDS CARLOS: 5 (30, 31, 55, 89, 90)
- PARTIAL: 8

Lighthouse (mobile, from the build sandbox, after v21):
- /rome: 91 / 100 / 100 / 100
- /es/rome: 94 / 100 / 100 / 100
- /stats/italy: 100 / 100 / 100 / 100
- /day-trips/rome: 99 / 100 / 100 / 100

## Round 4 (22 Nov 2026): "needs Carlos" items done by Claude

### Cloudflare: never rate-limit good bots (items 15, 67)
State before (for rollback):
- `http_ratelimit` entrypoint `5618d217285043f08e825cfe17da6a91` (v2), one rule `f245cb63d02549fb82503073f4041c29` "anti-attack per-IP (budget)": block, 600 requests per 10 s per IP and colo, static files excluded. Not changed.
- `http_request_firewall_custom`: no entrypoint existed.
- Bot management: all off, Bot Fight Mode off. Logpush: 0 jobs.

Change: created the custom firewall entrypoint ruleset `b2763382d4d0417ab2fd26b3ca60d7c6` with one rule `39ba5f3ea72e4e28bc432fb6e122caaa`: action skip, phases `http_ratelimit` only, logging on. Expression:
`(cf.client.bot) or (http.user_agent contains "ChatGPT-User") or (http.user_agent contains "OAI-SearchBot") or (http.user_agent contains "Perplexity-User") or (http.user_agent contains "Claude-User") or (http.user_agent contains "Claude-SearchBot")`
The big crawlers (Googlebot, Bingbot, GPTBot, ClaudeBot) are matched only through `cf.client.bot`, not by user agent.

Test (2,400 requests in about 9.5 s to a 404 path): normal Chrome user agent got 1,028 x 429 (limit still works); Claude-User user agent got 0 x 429.

Rollback: delete rule `39ba5f3e...` from ruleset `b2763382...` (or delete that ruleset). Nothing else was changed.

### Plan features (items 1, 16)
Zone plan: Free. Bot Management and Logpush of HTTP request logs are Enterprise only (custom pricing), so neither was enabled. Bot Fight Mode is free but challenges bots, so it was left off on purpose.

### Odense hosted stay (item 47)
Worker v21c, claude-ops `ac4725a`, deployed and zone purged. Disclosure line and Review JSON-LD on `/odense` and the 6 language versions. Rollback: restore `data/g100/worker.js` from claude-ops `d58dc00` (v21b) and push a change to `jobs/t3g_deploy.py`.

### Search Console
- Sitemaps resubmitted through the existing Composio connection: sitemap.xml, sitemap-images.xml, sitemap-l4-de/fr/it/pt/da.xml, sitemap-grow.xml.
- URL inspection: /vs, /stats, /rankings, /press/data-report-2026, /es/guias, /es/vs are "Discovered - currently not indexed"; /day-trips, /glossary, /de/vs, /fr/day-trips are "URL is unknown to Google".
- "Request indexing" has no API; it needs the GSC web UI in Chrome. **Not done**: the Chrome extension was not reachable from this session.
- Weekly report: scheduled task `trig_01Q9YcNsht9Zt3gqoetYSizL` (Mondays 07:47 Madrid), read-only, writes `docs/gsc-weekly/YYYY-MM-DD.md`. Rollback: delete that scheduled task.

### Bing Webmaster (earlier list item 20)
**Not done**: needs Carlos's signed-in Chrome, which was not reachable. Next step when Chrome is on: Bing Webmaster > Import from Google Search Console, then submit https://www.top3hotels.com/sitemap.xml.

### AI-citation check (item 65)
Rollback: disable the workflow `ai-citations-monthly.yml` in GitHub Actions (or delete it).
First run (22 Nov 2026, claude-haiku-5-5 with web search, 24 questions on 12 cities): top3hotels.com cited in 1 of 24 answers (Budapest, best value); none of our picks named by name elsewhere. Estimated cost $1.91, counted at the higher Sonnet rates. Report: `docs/ai-citations/2026-11.md`.
