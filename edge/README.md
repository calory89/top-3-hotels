# top3-live (Cloudflare Worker, route on top3hotels.com)

Read-only copy of the `top3-live` Worker as deployed on 2026-11-08 (last change 2026-11-05). It sits in front of the
Pages origin (web-lovable, `_worker.js/top3/`) and: answers /find, /api/avail, /api/places, /api/hphoto, /api/click,
/_t3/*, /brand (old brand page), /favicon.ico, /icon.svg, /apple-touch-icon.png; and rewrites origin HTML (adds the
t3x-* CSS/JS layers, analytics, old logo swap).

Since v6 (2026-11-08) the origin no longer depends on it for branding: new icons live under /brand/*, the logo markup
(`a.t3-brand`) is not matched by its logo regex, and the v6 CSS is placed after its head styles.
Deploying a new version of this Worker needs the Cloudflare token (claude-ops) or the dashboard.

## g100 (2026-11-21, x-t3-live v17)
`edge/top3-live.worker.js` is now the deployed v17 source. The block between `g100: organic-growth page families` and
`end g100` adds, rendered from KV `g/data` (built by `tools/grow100/build_data.py` from the live catalogue):
/vs/<city>/<a>-vs-<b> (600, top-200 destinations), /day-trips/<city>, /stats/<country>, /rankings/*, /sitemap/<country>
(noindex), /widget + /_t3/widget/<city>, /badge, /embed/price-index + /_t3/chart/price-index.svg, /how-hotels-get-listed,
/press/data-report-2026, /sitemap-grow.xml (added to /sitemap.xml), /api/price-history, /api/404s, /api/pick-health.
Cron `*/30 * * * *`: 4 cities per run get a LiteAPI price check (next Tuesday 21+ days ahead, 2 nights, 2 adults) into
px/<slug>, history in ph/<slug> (last 60), changed cities pinged to IndexNow at 03:00 UTC; picks with no price in 3
checks go to g/flags. City pages get a "Latest price check" line, a compare/day-trips block and a mobile sticky CTA.
Deploy: claude-ops job (see tools/grow100/deploy_job.py), keeps LITEAPI_KEY. No files are added to Pages.
