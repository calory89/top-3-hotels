# top3hotels.com: organic-growth batch 2 (21 Nov 2026)

Carlos approved this batch: "toma control, continúa con todo". It follows batch 1, which is documented in `claude/top3hotels-100-mejoras-organicas-implementadas-21nov.md`.

## How it is built

- **Worker:** everything runs in the `top3-live` Worker, now v18 (`x-t3-grow: g100-2`). It is deployed by the claude-ops job `jobs/t3g_deploy.py`, and the `LITEAPI_KEY` binding was kept.
- **Pages:** no files were added to the Pages project. The ~710-file margin there is unchanged.
- **Source:** `calory89/top-3-hotels`. The `edge/top3-live.worker.js` file is v18 and `tools/grow100/grow2.js` holds the batch-2 code.
- **Rollback:** the batch-1 Worker is saved in claude-ops at `data/g100/worker.js@82184d9`.

## Done

- **#37: method and about pages in 6 more languages.**
  - Live: `/es`, `/de`, `/fr`, `/it`, `/pt` and `/da` versions of `/how-we-choose` and `/about`, served by the Worker inside each language's own page shell. Before this, they redirected to English.
  - hreflang covers all 7 languages on all 14 URLs, including the English pages.
  - The founder bio and the corrections contact (now `/contact`) are translated.
- **ES versions of the new page families, with en/es hreflang both ways:**

  | Family | Pages |
  |---|---|
  | `/es/vs` | 601 |
  | `/es/day-trips` | 134 |
  | `/es/stats` | 58 |
  | `/es/rankings` | 3 |

  - City names are in Spanish (270 from Wikidata, from the same data as the city pages). Country names come from Intl.
  - Hotel reviews (pros and cons) are English-only data, so they are left out of the ES pages rather than mixed in.
- **#7: 50 ES guides, `/es/guias/donde-alojarse-en-{city}`, plus the `/es/guias` index.**
  - Each guide has the area of each pick and a walking-distance matrix from each hotel to the city's 3 sights.
  - It also has "¿Qué zona elegir?" (closest to each sight, cheapest, best rated), nearby day trips and the latest price.
  - All of it is catalogue data. The guides are linked from the ES city pages through a new "Compara y planifica" block.
- **Reference prices rebuilt from the weekly LiteAPI check.**
  - Every city whose 3 picks all got a live rate now shows that rate everywhere on the page, in all 7 languages, with its own check date and stay dates. Pages no longer say "10–12 Nov 2026".
  - The rebuild covers: the price boxes, the at-a-glance strip, the comparison table, the lead and meta description, JSON-LD priceRange, the FAQ, and the footer note.
  - The price data comes from KV `g/pxall`, which the cron updates every 30 minutes. It is merged into the page data when the page data loads. Checks with past dates are ignored.
  - **Coverage on 21 Nov:** all 1,295 cities were checked; 1,282 returned data. 604 have a live rate for all three picks and now show it.
  - Cities where a pick had no live rate keep the catalogue rate with its honest "stay has passed" note. The weekly cron keeps retrying, and the pages update by themselves.
  - The selection evidence ("€39.80 was the lowest eligible price in the sample") is kept as it was, because it describes how the pick was chosen.
- **#95 / #96: Booking links carry dates and language.** Every CJ Booking link on city and /hotel pages, in all languages, now has:
  - `checkin`/`checkout` set to the first Friday to Sunday that is 21 or more days away;
  - `lang` set to the page language.
  - **Verified in Chrome:** CJ redirects to the right hotel with `aid=8133101` and `label=affnetcj-…Equinox Investment Group LLC`, and the dates and `lang` are kept.
- **#76: city titles over 60 characters trimmed in ES, DE, FR, IT, PT and DA.** The "(2026):" form becomes "2026:". If the title is still too long, it falls back to "…(2026): top 3". For example, "Mejores hoteles en Roma (2026): económico, calidad-precio y lujo" (64 characters) becomes "Mejores hoteles en Roma 2026: baratos, calidad-precio, lujo" (59).
- **#72: thin /near pages set to noindex,follow.** These are pages where the nearest pick is more than 1.5 km from the sight. That is 317 of 2,133 in EN, and the same in ES. They are also removed from `sitemap-en.xml` and `sitemap-es.xml`, where the Worker filters them out.
- **#67: one shared, cached stylesheet.**
  - On a first visit the main stylesheet stays inline, so the first paint stays fast.
  - The Worker sets a cookie with the stylesheet hash. Repeat visits then get `<link href="/_t3/css/{hash}.css">`, cached for a year and immutable, which saves about 39 KB of HTML per page view. The CSS is stored in KV under `css/{hash}`.
- **#70: hreflang on /hotel pages.** This already existed for the languages that have content (EN and ES). Other languages correctly 301 to EN, so nothing was changed.
- **Sitemaps:** `sitemap-grow.xml` now lists 1,660 URLs: 801 EN, 847 ES, and 12 translated method/about pages. All have hreflang pairs, it was resubmitted in Search Console, and IndexNow was pinged.

## Not done or partial

- **#66: home page at 95+ on mobile. Not reached.** Local Lighthouse mobile scores range from 68 to 81 across runs.
  - **What is slow:** the largest paint is held back by the 517 KB home app (`t3-home-*.js`). Its card photos only become visible after the JS re-renders the cards. TBT comes mostly from about 134 KB of layered inline CSS and the style/layout work.
  - **Experiments, all on a local copy:**
    - Deferring every script until after load made the largest paint worse, because the cards appear even later.
    - Converting the data literals to `JSON.parse` made no measurable difference.
    - Removing all scripts gave 91. That is the ceiling while keeping the current CSS.
  - **What it needs:** a rebuild of the home in the source repo: render the first city's cards on the server without the JS swap, load the search index (`DESTINATIONS`, `SLUGS`, `T3DEST`, hotelIndex, about 450 KB) from a JSON file on the first search focus, and merge the CSS layers. This is a front-end refactor of the home app, which a Worker patch cannot do safely.
- **Search Console "Request indexing"** for /vs, /stats, /rankings, /day-trips and /press/data-report-2026 is not done. Search Console still answered "Cuota superada" at 13:00 UTC, because the daily quota resets at 08:00 UTC. The sitemap with all new URLs was resubmitted and accepted.

## Check results (21 Nov, after the deploy and purge)

- **Pages:** the method/about pages in 6 languages, `/es/vs`, `/es/day-trips`, `/es/stats`, `/es/rankings`, `/es/guias` and their English counterparts return 200. City pages in EN, ES, DE and FR show the new rate and do not show "10–12 Nov 2026". The ES title is trimmed. Thin /near pages are noindex and gone from the sitemap.
- **Indexing:** 862 new URLs were pinged to IndexNow (HTTP 200).
- **Lighthouse mobile (local, Lighthouse 12.6):**

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| / | 80 (68–81 across runs) | 100 | 100 | 100 |
| /es/rome | 91 | 100 | 100 | 100 |
| /es/vs/rome/hotel-elide-vs-hotel-emona-aquaeductus | 99 | 100 | 100 | 100 |
| /es/guias/donde-alojarse-en-rome | 99 | 100 | 100 | 100 |
| /es/how-we-choose | 99 | 100 | 100 | 100 |
| /es/stats/italy | 99 | 100 | 100 | 100 |
| /es/day-trips/rome | 100 | 100 | 100 | 100 |

## New endpoints (protected with the `/api/wanted` key)

- `/api/px-run?n=12` runs a manual price-check batch.
- `/api/pxall-rebuild` rebuilds `g/pxall` from `px/*`.
- `/api/px-dump` dumps the stored price checks.
