# Deploy (no Lovable)

Top3Hotels is NOT published through Lovable any more. Never use Lovable to publish or edit.

Live hosting: Cloudflare Pages project `web-lovable` (Carlos's Cloudflare account), production branch `pub/_lovable` of `calory89/webs-estaticas`. DNS for top3hotels.com is on Cloudflare.

1. Edit code here (calory89/top-3-hotels) and commit.
2. Build: `NITRO_PRESET=cloudflare-pages npm run build` -> output in `dist/`.
3. In `webs-estaticas` branch `pub/_lovable`:
   - replace `_worker.js/top3/` with the contents of `dist/_worker.js/` (drop `wrangler.json`);
   - copy the static files from `dist/` (assets, data, social, fonts, icons, og.png, robots.txt, media kit pdf) to the branch root. Do not touch `__l5e/`, `_s/`, `_worker.js/index.js` or `_routes.json` (they serve other sites).
4. Commit and push `pub/_lovable`; Cloudflare Pages deploys automatically (~2-5 min).
5. Note: `_worker.js/index.js` caches top3 HTML at the edge for 1 hour.
