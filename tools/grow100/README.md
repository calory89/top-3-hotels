# grow100

1. `node dump.mjs` against the live `_worker.js/top3/_ssr/` bundle (calls `/api/catalogue/<id>` for every city) to get
   `cat_all.json`, `seo_cities.json`, `city_extras.json`; fetch `/sitemap-hotels.xml` as `smh.xml`.
2. `python3 build_data.py in` -> `gdata.json` (compact, ~3.7 MB). Only catalogue data, nothing invented.
3. Put `gdata.json` and the worker into calory89/claude-ops `data/g100/` and run `deploy_job.py` as a job: it writes
   KV `g/data`, uploads top3-live with `keep_bindings`, sets the cron and checks live URLs.
Rebuild the data whenever the catalogue changes (new picks, replaced hotels).
