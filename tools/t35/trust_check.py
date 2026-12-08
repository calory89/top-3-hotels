#!/usr/bin/env python3
"""T35: confianza en una muestra de páginas (servidor local o en vivo).
Comprueba en cada página: enlace a divulgación de afiliación, fecha "actualizado" en el pie, enlace a accesibilidad,
enlace a /trust, favicon, año del copyright, nombre de marca coherente, "Booking.com" bien escrito,
afirmaciones absolutas sin base y rayas largas. Uso: trust_check.py [base] [n] [salida.json]"""
import re, sys, json, random, html, time, urllib.request
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
N = int(sys.argv[2]) if len(sys.argv) > 2 else 150
OUT = sys.argv[3] if len(sys.argv) > 3 else None
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36"}
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode("utf-8", "ignore")
    except Exception as e: return ""
def locs(x): return re.findall(r"<loc>([^<]+)</loc>", x)
idx = get(BASE + "/sitemap.xml"); urls = []
for sm in locs(idx):
    for u in locs(get(sm.replace("https://www.top3hotels.com", BASE))): urls.append(u)
random.seed(35)
must = ["/", "/about", "/trust", "/how-we-check-prices", "/why-not-listed", "/known-issues", "/licenses", "/data-quality", "/reports/hotel-prices-by-country", "/corrections", "/es/answers", "/de/destinations"]
sample = must + random.sample([u.replace("https://www.top3hotels.com", "") for u in urls if "/hotel/" not in u], min(N, len(urls))) + random.sample([u.replace("https://www.top3hotels.com", "") for u in urls if "/hotel/" in u], min(30, len(urls)))
ABS = re.compile(r"\b(the best hotels? in the world|best hotel ever|guaranteed (?:best|lowest)|lowest price guaranteed|cheapest (?:price )?guaranteed|#1 hotel|number one hotel)\b", re.I)
BRAND = re.compile(r"\bTop 3 ?Hotels\b|\bTop3hotels\b|\bTOP3HOTELS\b|\btop3Hotels\b")
BK = re.compile(r"\bBooking\.Com\b|\bBooking com\b|\bbooking\.com(?![/\w])")
res = {"base": BASE, "pages": 0, "fails": {}}
def bad(k, p): res["fails"].setdefault(k, []).append(p)
for p in sample:
    s = get(BASE + p)
    if not s: bad("sin_respuesta", p); continue
    if "http" in BASE and "localhost" not in BASE: time.sleep(2)
    res["pages"] += 1
    body = re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S)
    vis = html.unescape(re.sub(r"<[^>]+>", " ", body))
    if "affiliate-disclosure" not in s and "/affiliate" not in s: bad("sin_divulgacion", p)
    if 't15foot' not in s: bad("sin_fecha_pie", p)
    if '/accessibility"' not in s: bad("sin_accesibilidad", p)
    if '"/trust"' not in s: bad("sin_trust", p)
    if 'rel="icon"' not in s and "rel='icon'" not in s: bad("sin_favicon", p)
    m = re.search(r"©\s*(\d{4})", s)
    if m and m.group(1) != "2026": bad("copyright_" + m.group(1), p)
    if BRAND.search(vis): bad("marca:" + BRAND.search(vis).group(0), p)
    if BK.search(vis): bad("booking:" + BK.search(vis).group(0), p)
    if ABS.search(vis): bad("absoluta:" + ABS.search(vis).group(0), p)
    if "—" in vis: bad("raya_larga", p)
res["resumen"] = {k: len(v) for k, v in res["fails"].items()}
res["fails"] = {k: v[:10] for k, v in res["fails"].items()}
print(json.dumps(res["resumen"], ensure_ascii=False), res["pages"], "páginas")
if OUT: json.dump(res, open(OUT, "w"), ensure_ascii=False, indent=1)
