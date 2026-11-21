# Top3Hotels: 100 crawl, indexing and AI-visibility items (22 Nov 2026)

Worker `top3-live` v20 to v20c. All changes are in the Worker, in the `grow3` block of `edge/top3-live.worker.js`. Data comes only from KV `g/data` (1,295 cities, 3 picks each). No Pages files were added.

Deploys (claude-ops, each one purged zone bf8241246cd3c20bc44724eba3aba45b):
- `a3352e2` (v20)
- `372a947` (v20b)
- `784358c` (v20c)

Rollback: restore `data/g100/worker.js` from claude-ops `7465156` (v19) and push a change to `jobs/t3g_deploy.py`.

Status key: DONE · PARTIAL · EXISTING (already live before this batch, checked) · SKIPPED (reason) · NEEDS CARLOS

## New URLs (all generated in the Worker)
- `/feed.xml`: Atom feed of the 60 cities with the most recent price checks (real check dates from the data)
- `/sitemap-images.xml`: 1,295 city URLs with 3,885 hotel photos; added to `/sitemap.xml`
- `/api/city/{slug}.json`: 1,295 public JSON files (CC BY 4.0, attribution, CJ book links). `X-Robots-Tag: noindex` plus a canonical Link header to the city page; allowed in robots.txt
- `/facts/{slug}.txt`: 1,295 plain-text key-fact pages, with a canonical Link header to the city page
- `/es|de|fr|it|pt|da/llms.txt`: 6 per-language AI summaries (top 100 cities)
- `/api/bot-log?key=…`: sampled bot-visit counters (2% sample) by bot and page type

That is 3,898 new URLs. Changed: every HTML page (citation line, security headers, Last-Modified/304, edge cache), 1,295 × 7 city pages (TouristDestination and WebPage JSON-LD), 6 language homes (SearchAction), and `robots.txt`.

## Items

1. Bot logs (what Googlebot/Bingbot/GPTBot/ClaudeBot crawl): **PARTIAL**. A 2% sample by bot and page type is stored in KV, readable at `/api/bot-log`. "What they skip" needs Cloudflare Logpush, which **NEEDS CARLOS** (plan feature).
2. Weekly GSC coverage review: **NEEDS CARLOS** (GSC service account or API access).
3. Sitemaps by type with real lastmod: **PARTIAL**. They are already split by language, hotels and generated pages. Lastmod is still one date per file (Pages sitemaps from 14 Nov and 24 Oct). Per-page lastmod needs per-page change dates, which the data does not have.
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
15. 429 never blocks verified bots: **NEEDS CARLOS**. The 429 limit is a zone rule, not in the Worker. The API token returns 403 on the rate-limit and WAF rulesets, so it cannot be read or changed.
16. Verify bots by rDNS/IP: **PARTIAL / NEEDS CARLOS**. The Worker cannot do reverse DNS. Cloudflare's verified-bot flag is read when present, but it needs Bot Management or a WAF rule using `cf.client.bot` in the zone (Carlos).
17. No noindex or redirected URLs in sitemaps: **DONE (checked)**. A random sample of 120 of the 25,779 sitemap URLs gave 120 × 200 and 0 noindex.
18. Redirect chains from renamed cities: **EXISTING** (batch 1). Not re-audited.
19. 301 near-miss slugs: **EXISTING**, for example /rom → /rome (301).
20. Near-duplicate small cities: **SKIPPED**. Every one of the 1,295 cities has 3 distinct picks, and no clear duplicate set was found without GSC data.
21. Crawlable pagination: **EXISTING**. Rankings and lists render in HTML without JS.
22. Same HTML for bots and users: **DONE (checked)**. Googlebot, GPTBot and Chrome UAs get identical HTML. The only difference is Cloudflare's per-request email-obfuscation token.
23. TTFB under 200 ms for bots: **DONE**. Edge-cache hits measure ~0.15 s from the test box, including its proxy.
24. Edge-cache worker pages: **DONE**. Every HTML page without a query string or cookie is cached per colo for 30 minutes (homes 5 minutes), keyed by day.
25. A–Z HTML sitemap: **EXISTING** (`/sitemap`, by country).
26. Unique 150–250-word data intro per city: **SKIPPED this round**. It needs the neighbourhood and distance data assembled per city. Writing intros without real data would break the rules.
27. "Why we changed the pick" note: **SKIPPED**. There is no pick-change history in the data yet.
28. Per-hotel reviewed date: **EXISTING / PARTIAL**. Each pick carries its check date (`ck`), shown on cards and now in the JSON and facts files.
29. noindex cities with fewer than 3 hotels: **DONE (n/a)**. 0 cities have fewer than 3 valid picks.
30. Merge competing pages: **NEEDS CARLOS** (GSC query data).
31. Headings from real GSC queries: **NEEDS CARLOS** (GSC).
32. Table of contents on long pages: **SKIPPED** (not done this round).
33. Descriptive alt text: **EXISTING** ("Hotel X, photo 1, from www.booking.com").
34. Descriptive image filenames via our domain: **SKIPPED**. Hotel photos are Booking's CDN, and re-hosting them is a terms risk.
35. WebP/AVIF via our image proxy: **SKIPPED** (same reason). City photos already go through /api/img.
36. One-line verdict on /hotel: **SKIPPED** (not done this round).
37. Downsides block from real reviews: **EXISTING / PARTIAL**. The data has `cn` (guest cons) for many picks, and it is shown where present.
38. Average price by month: **SKIPPED**. Not enough price history yet (needs months of weekly data).
39. Walking distance to 3 sights on /hotel: **EXISTING** (batch 1; `sg` per city).
40. Static map per city: **SKIPPED** (not done this round).
41. ItemList on rankings: **EXISTING**.
42. Place schema with geo: **DONE** (TouristDestination with GeoCoordinates and TouristAttraction with geo on all city pages).
43. TouristDestination on city pages: **DONE** (EN plus 6 languages).
44. TouristTrip on day trips: **SKIPPED** (not done this round).
45. Dataset on stats pages: **EXISTING** (Dataset is already in the batch 1/2 templates).
46. Table markup on comparisons: **EXISTING** (HTML tables).
47. Review schema only for stayed hotels: **SKIPPED**. Hosted stays need Carlos to confirm which; none added.
48. Offer schema only with a live-checked price: **SKIPPED**. Live prices come from /api/avail on the client only.
49. Organization with 512 px logo and sameAs: **EXISTING** (Organization on home). /brand/icon-512.png exists; sameAs not changed.
50. WebPage dateModified: **DONE** on city pages (data build date). datePublished is omitted because it is unknown.
51. speakable on verdicts: **EXISTING** (1 template).
52. SiteNavigationElement: **SKIPPED** (low value).
53. SearchAction in ES: **DONE** (WebSite plus SearchAction on /es, /de, /fr, /it, /pt and /da).
54. Weekly schema validation script: **SKIPPED** this round.
55. Alert on GSC structured-data errors: **NEEDS CARLOS** (GSC).
56. llms.txt per language: **DONE** (6 files).
57. Plain-text key facts per city: **DONE** (`/facts/{slug}.txt`, 1,295).
58. Public city JSON, CC BY: **DONE** (`/api/city/{slug}.json`, 1,295).
59. One-sentence answers on city pages: **EXISTING** (FAQPage answers on city pages).
60. Plain HTML tables without JS: **EXISTING**.
61. Visible attribution on each data point: **EXISTING / PARTIAL** (Booking.com credits on scores and photos).
62. Citation line on every page: **DONE** ("Source: Top3Hotels, November 2026. Cite with a link to this page.", in 7 languages).
63. Method page with worked examples: **EXISTING** (/how-we-choose in 7 languages).
64. Glossary: **SKIPPED** this round.
65. Monthly AI-citation check: **NEEDS CARLOS** (API credit). Not built.
66. Track pages AIs cite: **PARTIAL**. The bot log counts ChatGPT-User, Perplexity-User and Claude-User hits by page type.
67. Real-time AI fetchers never rate-limited: **NEEDS CARLOS** (zone rule, see 15).
68. Wikidata draft: **SKIPPED** this round. Draft only, from Carlos's account.
69. Brand "Top3Hotels" everywhere: **PARTIAL**. New content all uses "Top3Hotels". Some home titles say "Top 3 Hotels in Every City" as a phrase; left as is.
70. Press and data page: **EXISTING** (/press/data-report-2026).
71. to 80. Internal links: **EXISTING** for 72–75 and 78 (batches 1–2). 71, 76, 77 and 79 were not done this round.
81. to 85. DE/FR/IT/PT/DA versions of rankings, A-vs-B and day trips: **SKIPPED** this round (ES exists). This is the biggest remaining piece.
86. Guest quotes in page language: **SKIPPED**. Booking quotes are only in English in our data.
87. Market pages: **SKIPPED**. No data supports them.
88. GSC performance by country: **NEEDS CARLOS** (GSC).
89. 95+ on real PageSpeed: **NEEDS CARLOS**. The PageSpeed API quota is exhausted. Sandbox Lighthouse is in the report.
90. CrUX per template: **NEEDS CARLOS** (CrUX API key).
91. Prefetch the likely next page: **EXISTING** (speculation rules, moderate).
92. Exact-size images: **DONE on home** (srcset 600/1024, batch "home3").
93. Font subsetting: **SKIPPED** (needs a font build pipeline).
94. Remove unused CSS/JS per template: **PARTIAL** (home only: lazy index, one CSS block).
95. Security headers: **DONE**. X-Content-Type-Options, Referrer-Policy, Permissions-Policy and X-Frame-Options SAMEORIGIN (the widget is excluded). CSP is report-only. HSTS is already set by the zone (6 months). Tested on 7 homes, mobile and desktop: 0 JS errors.
96. Weekly dashboard: **NEEDS CARLOS** (GSC).
97. Alert when a template drops: **NEEDS CARLOS** (GSC).
98. Bot-visit log by page type: **DONE (sampled)** (`/api/bot-log`).
99. Before/after per change: **PARTIAL** (Lighthouse before/after recorded in the report).
100. Monthly rising/falling queries: **NEEDS CARLOS** (GSC).
