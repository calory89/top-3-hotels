# Top3Hotels

**www.top3hotels.com**: 1 city. 3 hotels. Done. For each destination the site shows three picks (Budget, Best Value, Luxury) chosen from guest scores, price against the city's market, location and review volume, in 7 languages (en, es, de, fr, it, pt, da). Every card links straight to the hotel on Booking.com.

The original Lovable prompt that started the project is kept in [`docs/lovable-prompt-original.md`](docs/lovable-prompt-original.md).

## How the site is served
1. **Edge Worker `top3-live`** (Cloudflare) answers every request to www.top3hotels.com. It renders the home page, many city and hotel pages, current prices and the "grow" sitemaps itself, and asks the origin for everything else. Source of truth: `data/g100/worker.js` in the private ops repo; copy in [`edge/top3-live.worker.js`](edge/top3-live.worker.js).
2. **Origin** (this repo): a TanStack Start app built for Cloudflare Pages. [`src/server.ts`](src/server.ts) adds security headers and hands almost every path to `handleSeo` in [`src/seo/`](src/seo/), which renders plain server-side HTML (no React on those pages). Published as `_worker.js/top3/` on the `pub/_lovable` branch of the static-sites repo.
3. **Data**: packed catalogue and enrichment JSON in `src/generated/`, long hotel texts from a Supabase function, prices and climate in the Worker's KV.

Full map of modules and caches: [`docs/arquitectura.md`](docs/arquitectura.md). Technical decisions: [`docs/adr.md`](docs/adr.md).

## Working on it
```bash
npm install
NITRO_PRESET=cloudflare-pages npm run build   # build the origin (dist/)
node docs/tandas/serve.mjs                    # serve dist/ on http://localhost:8787
bash tools/check-all.sh                       # build + crawl of the 7 sitemaps + tool and site checks
```

Tests that CI runs on every push to `main` ([`.github/workflows/ci-tests.yml`](.github/workflows/ci-tests.yml)):

| Command | What it checks |
|---|---|
| `npm run test:format` | money, score and date formats in 7 languages |
| `npm run test:helpers` | slugs, dates across time zones, rounding, locale sort, 500 page |
| `npm run test:ld13` | structured data (JSON-LD) builders |
| `bash tools/t40/tsc_budget.sh` | TypeScript errors only go down |
| `python3 tools/t20/worker_size.py` | Worker size budget |

Refactor safety net: `python3 tools/t40/html_snapshot.py snap|diff` saves 281 local pages before and after a change and compares them byte for byte.

## Guides for sessions
- [`CONTRIBUTING.md`](CONTRIBUTING.md): rules for commits (this repo syncs with Lovable: never rewrite pushed history).
- [`docs/publicar-origen.md`](docs/publicar-origen.md): how to publish the origin.
- [`docs/anadir-ciudad.md`](docs/anadir-ciudad.md): how to add a city.
- [`docs/TANDAS-RUNBOOK.md`](docs/TANDAS-RUNBOOK.md): how the scheduled improvement batches run; log in [`docs/tandas/log.md`](docs/tandas/log.md).
- [`tools/README.md`](tools/README.md): index of every script in `tools/` and whether CI runs it.
- [`docs/tools.md`](docs/tools.md): the travel tools on the site (/tools).

## Editorial rules
No invented data, stays or reviews; no fake scarcity; prices are indicative and dated; affiliate links are disclosed on every page ([`docs/editorial-rules.md`](docs/editorial-rules.md)).
