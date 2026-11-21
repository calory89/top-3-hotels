# Top3Hotels home: performance rebuild (21 Nov 2026)

Worker `top3-live` v19 (script etag 2d6c2bf0..., claude-ops commit 7465156). Code: `edge/top3-live.worker.js` (full worker) and `tools/home3/home3.js` (the home module on its own, inlined into the worker before the `end g100` marker).

## What changed (home pages only)

EN home `/`:
- The app bundle `/assets/t3-home-<hash>.js` (517 KB) is no longer loaded as is. The Worker serves `/_t3/h/<hash>.h3c.js` (98 KB, 30 KB gz): the same code, with the four big literals (DESTINATIONS, hotelIndex, SLUGS, T3DEST) taken out. A seed of 62 cities (the hero cities plus the most popular ones) ships inside it.
- The full city and hotel index (434 KB) is `/_t3/h/<hash>.h3c.json`. It loads on the first focus or pointerdown on any text input, on Enter in an input, on a click on the hero "go" button, on a city that is not in the seed (for example "near you" or a saved city), when saved hotels exist in localStorage, and for deep links.
- Deep links (`?city=` or `?q=`) still get the original full bundle, so behaviour there is unchanged.
- The bundle and the inline app scripts that follow it run after the first paint, in their original order. A small loader marks them `type="t3/later"` and re-inserts them once the bundle has loaded. If the slim bundle fails, it falls back to the original asset.
- Card photos use a responsive srcset (`max600` / `max1024x768` on cf.bstatic.com), both in the server HTML and in the client template, so a re-render hits the cache. The LCP preload uses `imagesrcset`.
- The non-LCP gallery photos (cards 2 and 3, and slides 2 and 3) get a 1x1 placeholder plus `data-t3src`. They are filled in at window load (desktop) or load + 1.5 s (mobile), or on the first pointerdown, touch, key or wheel. Fallback handling (`bindGalleries`) still works because the placeholder loads.
- Below-the-fold sections get `content-visibility:auto`.
- The `preconnect` to cf.bstatic.com no longer has `crossorigin`; images are no-cors, so the old hint opened an unused connection. A `Link` response header now carries the preconnect and the LCP preload.
- CJ links: any past check-in is moved to the weekend three weeks ahead and `lang` is added. This happens in the server HTML (gFixCJ now also runs on home pages and replaces past dates) and after every client render. Image-fallback links rendered by the client are wrapped in CJ (`sid=t3home`), the same as the server version.

All 7 home pages:
- Every `<style>` layer is merged, in order, into one block in `<head>`. On repeat visits the existing gCss cookie mechanism serves it as the cached `/_t3/css/<hash>.css`.
- Fraunces uses `font-display:optional`, so the heading font no longer repaints late. The metric-matched "Fraunces Fallback" is used if the font is not ready.
- First visits (no query, no `t3css` cookie) are cached at the edge for 5 minutes per colo, keyed by date and H3V. The cookie is still set on cache hits.

Not changed: search, the language select, analytics (it still waits for the first interaction), JSON-LD, the city and hotel pages, and Pages files (0 files added).

## Results (Lighthouse 12.6.1, mobile, simulated throttling)

| | before | after |
|---|---|---|
| Local harness (same origin HTML served from localhost), median of 3 | 69-73 | 96 (95/97/96 with the final build) |
| Live `https://www.top3hotels.com/` from the build sandbox, median of 3 | 68-81 (last 80) | 92 (93/89/92) |
| Live desktop | n/a | 98 |

The live runs go through the sandbox's egress proxy, which adds about 400 ms before the HTML arrives (doc end ~460 ms even on an edge-cache hit, versus ~70 ms TTFB from a direct host). That latency drives the remaining LCP (TTFB 610 ms plus image load delay 830 ms in the breakdown). PageSpeed Insights (quota exhausted today) or a run from a normal connection should be used to confirm the 95.

## Rollback

- Fast: in claude-ops, restore `data/g100/worker.js` from commit `3ef0173` (v18) and push a change to `jobs/t3g_deploy.py`. The job redeploys and purges zone bf8241246cd3c20bc44724eba3aba45b.
- Partial: set `H3HOME` to a regex that never matches (for example `/^$x/`) to switch off every home change while keeping the rest of v19.
- The KV keys `h3/<hash>.h3c.js|json` are a disposable cache.
- `data/g100/gdata.json` was removed from claude-ops in 7465156's parent chain (d51fcef) so worker deploys no longer overwrite KV `g/data`; the file is still in history (ff40d00) if a KV reload is needed.
