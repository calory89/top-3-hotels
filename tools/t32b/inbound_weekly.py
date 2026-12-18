"""T32.29 (8-dic-2026): informe semanal de enlaces entrantes (en vivo, sin rastrear las 30.000 páginas).
Lee los hubs en inglés (destinations, regiones, países, continentes, listas, rankings),
cuenta desde cuántos hubs se enlaza cada ciudad y escribe en el resumen del job las ciudades de las 300 con más demanda
(docs/tandas/t23-ciudades.txt) que reciben menos enlaces. Uso: python3 tools/t32b/inbound_weekly.py [base]

18-dic-2026: con 400 hubs y 2 s de espera por petición, una detrás de otra, el paso necesitaba más de 13 minutos y el workflow
lo cortaba a los 12 sin dejar informe (falló así el 14-dic). Ahora: dos peticiones a la vez con un ritmo común de una cada
DELAY segundos (1,2 por defecto; Cloudflare devuelve 429 por encima de 1-2 por segundo desde una IP), pausa común de 20 s si
llega un 429 y un tope de MAX_SECONDS (600). Si el tope llega antes de leer todos los hubs, el informe sale con los leídos
y lo dice, en vez de no salir."""
import re, sys, os, time, json, threading, urllib.request, urllib.error, collections
from concurrent.futures import ThreadPoolExecutor
B = sys.argv[1] if len(sys.argv) > 1 else "https://www.top3hotels.com"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/124 Safari/537.36 top3-inbound-report"}
LIVE = not B.startswith("http://localhost")
PACE = float(os.environ.get("DELAY", "1.2"))
DEADLINE = time.time() + float(os.environ.get("MAX_SECONDS", "600"))
_lock, _next = threading.Lock(), [0.0]


def get(p):
    """Texto de la página; "" si falla tres veces; None si se acabó el tiempo antes de pedirla."""
    for _ in range(3):
        if time.time() > DEADLINE:
            return None
        if LIVE:
            with _lock:
                now = time.time(); wait = max(0.0, _next[0] - now); _next[0] = max(now, _next[0]) + PACE
            if wait:
                time.sleep(wait)
        try:
            return urllib.request.urlopen(urllib.request.Request(B + p, headers=UA), timeout=60).read().decode("utf8", "replace")
        except urllib.error.HTTPError as e:
            if e.code == 429:
                with _lock:
                    _next[0] = max(_next[0], time.time() + 20)
            else:
                time.sleep(3)
        except Exception:
            time.sleep(3)
    return ""


locs = [re.sub(r"^https://www\.top3hotels\.com", "", x) for x in re.findall(r"<loc>([^<]+)", get("/sitemap-en.xml") or "")]
cities = {x for x in locs if re.fullmatch(r"/[a-z0-9-]+", x)}
hubs = [x for x in locs if re.match(r"^/(country|continent|regions|lists|coastal-cities|islands|hotels-by-price|best-value)(/|$)", x)] + ["/destinations", "/cheap-cities", "/awards", "/budget"]
here = os.path.dirname(os.path.abspath(__file__))
top = [l.strip() for l in open(os.path.join(here, "..", "..", "docs", "tandas", "t23-ciudades.txt")) if l.strip()]
inb = collections.Counter()
read = failed = 0
with ThreadPoolExecutor(max_workers=2 if LIVE else 8) as ex:
    for html in ex.map(get, hubs):
        if not html:
            failed += html == ""
            continue
        read += 1
        m = html.split("<main", 1)[-1].split("</main>")[0]
        for c in set(re.findall(r'href="(/[a-z0-9-]+)"', m)) & cities: inb[c] += 1
rows = sorted(((inb["/" + c], c) for c in top if "/" + c in cities))
low = rows[:25]
part = "" if read == len(hubs) else f" **Informe parcial: leídos {read} de {len(hubs)} hubs ({failed} con error, {len(hubs) - read - failed} sin tiempo); los recuentos se quedan cortos.**"
md = [f"## Enlaces entrantes desde hubs ({len(hubs)} hubs en inglés, {len(cities)} ciudades)", ""] + ([part.strip(), ""] if part else []) + [
      f"- Mediana de las 300 con más demanda: {rows[len(rows)//2][0] if rows else 0} hubs; ciudades sin ningún hub: {sum(1 for c in cities if inb[c] == 0)}", "",
      "| Ciudad (top 300) | Hubs que la enlazan |", "|---|---|"] + [f"| {c} | {n} |" for n, c in low]
txt = "\n".join(md) + "\n"
print(txt)
if os.environ.get("GITHUB_STEP_SUMMARY"): open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(txt)
json.dump({"hubs": len(hubs), "read": read, "failed": failed, "low": low, "zero": sorted(c for c in cities if inb[c] == 0)[:100]}, open("inbound.json", "w"))
# sin sitemap o sin ningún hub leído no hay informe que valga: que se vea en rojo
sys.exit(0 if read and cities else 1)
