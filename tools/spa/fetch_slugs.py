"""T6.12/T6.28: list of cities that have a spa page (/<city>/spa-hotels, made by the top3-live Worker).

The origin has no spa data, so it reads the Worker's own sitemap and keeps the slugs; the city page,
the gym/pool pages, /lists and the country page link to the spa page only when the slug is here.
Run from the repo root: python3 tools/spa/fetch_slugs.py
"""
import json, pathlib, re, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
req = urllib.request.Request("https://www.top3hotels.com/sitemap-spa.xml", headers={"User-Agent": "Mozilla/5.0 Top3Hotels-build"})
xml = urllib.request.urlopen(req, timeout=60).read().decode()
slugs = sorted(set(re.findall(r"<loc>https://www\.top3hotels\.com/([a-z0-9-]+)/spa-hotels</loc>", xml)))
assert len(slugs) > 500, len(slugs)
(ROOT / "src" / "generated" / "spa-cities.json").write_text(json.dumps(slugs, separators=(",", ":")))
print(len(slugs), "spa cities")
