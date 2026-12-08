"""T33 (8-dic-2026, ronda 2): comprobaciones de JSON-LD que schema13.py no hace.
Uso: python3 tools/t33/ld33.py [base] [n_muestra]   -> docs/tandas/t33-ld.json
Por página: tipos presentes por familia, inLanguage (BCP 47), fechas ISO 8601, monedas ISO 4217, países ISO 3166,
mainEntityOfPage = canonical, @id duplicado con contenido distinto, texto en inglés en JSON-LD de páginas no inglesas,
escapes (&amp; o etiquetas HTML dentro de textos), GeoCoordinates y sameAs Wikidata en ciudades, ItemList de las 3 picks."""
import re, json, sys, random, html, collections, urllib.request, concurrent.futures as cf, time, os
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
N = int(sys.argv[2]) if len(sys.argv) > 2 else 600
LIVE = not B.startswith("http://localhost")
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/124 Safari/537.36"}
LANGS = ["en", "es", "de", "fr", "it", "pt", "da"]
ISO4217 = {"EUR", "USD", "GBP", "DKK", "SEK", "NOK", "CHF", "JPY", "AUD", "CAD", "PLN", "CZK", "HUF", "MXN", "BRL", "THB", "AED", "TRY", "INR", "CNY", "HKD", "SGD", "NZD", "ZAR", "ISK", "RON", "BGN", "KRW", "MAD", "EGP", "ILS", "IDR", "MYR", "PHP", "VND", "ARS", "CLP", "COP", "PEN", "QAR", "SAR"}
DATEK = {"datePublished", "dateModified", "dateCreated", "startDate", "endDate", "validFrom", "validThrough", "uploadDate", "temporalCoverage"}
ISO = re.compile(r"^\d{4}(-\d{2}(-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?)?)?$")
BCP = re.compile(r"^[a-z]{2,3}(-[A-Z]{2})?$")
EN_WORDS = re.compile(r"\b(the|best|cheapest|per night|reviews|guest score|where to stay)\b", re.I)

def get(p):
    for _ in range(3):
        try:
            if LIVE: time.sleep(2)
            return urllib.request.urlopen(urllib.request.Request(B + p, headers=UA), timeout=120).read().decode("utf8", "replace")
        except Exception:
            time.sleep(2)
    return ""

def locs(sm):
    return [re.sub(r"^https://www\.top3hotels\.com", "", x) for x in re.findall(r"<loc>([^<]+)", get(sm))]

def fam(p):
    if p.rstrip("/") in ("", "/es", "/de", "/fr", "/it", "/pt", "/da"): return "home"
    q = re.sub(r"^/(es|de|fr|it|pt|da)(?=/|$)", "", p) or "/"
    s = q.strip("/").split("/")
    if q == "/": return "home"
    if len(s) == 1 and s[0] in CITIES: return "city"
    return s[0]

def walk(o, f, path=()):
    if isinstance(o, dict):
        f(o, path)
        for k, v in o.items(): walk(v, f, path + (k,))
    elif isinstance(o, list):
        for v in o: walk(v, f, path)

CITIES = set()
def check(p):
    h = get(p)
    out = {"p": p, "fam": fam(p), "types": set(), "err": []}
    if not h: out["err"].append("fetch"); return out
    L = (re.match(r"^/(es|de|fr|it|pt|da)(/|$)", p) or [None, "en"])[1]
    can = (re.search(r'<link rel="canonical" href="([^"]+)"', h) or [None, ""])[1]
    blocks = re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S)
    ids = {}
    langs_seen = []
    for b in blocks:
        try: j = json.loads(b)
        except Exception: out["err"].append("parse"); continue
        def f(o, path):
            t = o.get("@type")
            for x in ([t] if isinstance(t, str) else (t or [])): out["types"].add(x)
            for k, v in o.items():
                if k in DATEK and isinstance(v, str) and not ISO.match(v) and not (("/" in v) and all(ISO.match(x) for x in v.split("/"))): out["err"].append(f"date:{k}={v}")
                if k == "priceCurrency" and isinstance(v, str) and v not in ISO4217: out["err"].append(f"currency:{v}")
                if k == "addressCountry" and isinstance(v, str) and not re.fullmatch(r"[A-Z]{2}", v): out["err"].append(f"country:{v}")
                if k == "inLanguage" and isinstance(v, str):
                    langs_seen.append(v)
                    if not BCP.match(v): out["err"].append(f"bcp47:{v}")
                if k == "mainEntityOfPage":
                    u = v if isinstance(v, str) else (v.get("@id") or v.get("url") if isinstance(v, dict) else None)
                    if u and can and u.split("#")[0].rstrip("/") != can.rstrip("/"): out["err"].append(f"mainEntity:{u}")
                if isinstance(v, str) and k in ("name", "description", "headline", "text") and (re.search(r"&amp;|&#\d+;|&quot;|<[a-z/][^>]*>", v)): out["err"].append(f"escape:{k}:{v[:60]}")
                if L != "en" and isinstance(v, str) and k in ("description", "headline") and not str(o.get("@type")) in ("Hotel", "LodgingBusiness", "Person") and EN_WORDS.search(v) and "Booking.com" not in v and not path[:1] == ("publisher",): out["err"].append(f"english:{k}:{v[:70]}")
            i = o.get("@id")
            if i and len(o) > 2:
                sig = json.dumps({k: o[k] for k in ("@type", "name") if k in o}, sort_keys=True)
                if i in ids and ids[i] != sig: out["err"].append(f"dupid:{i}")
                ids.setdefault(i, sig)
        walk(j, f)
    out["inlang"] = bool(langs_seen)
    if langs_seen and any(x.split("-")[0] != L for x in langs_seen if x): out["err"].append(f"inlang-mismatch:{set(langs_seen)}")
    if out["fam"] == "city":
        if "GeoCoordinates" not in out["types"]: out["err"].append("city:no-geo")
        if "wikidata.org" not in "".join(blocks): out["err"].append("city:no-wikidata")
        il = [b for b in blocks if '"ItemList"' in b and '"position":3' in b.replace(" ", "")]
        if not il: out["err"].append("city:no-itemlist3")
    out["types"] = sorted(out["types"])
    return out

if __name__ == "__main__":
    CITIES.update(x.strip("/") for x in re.findall(r'href="(/[a-z0-9-]+)"', get("/destinations").split('<section class="countries">', 1)[-1].split("</section>")[0]) if x != "/destinations")
    allp = []
    for L in LANGS: allp += locs(f"/sitemap-{L}.xml")
    hp = locs("/sitemap-hotels.xml")
    random.seed(33)
    byf = collections.defaultdict(list)
    for p in allp: byf[fam(p)].append(p)
    sample = []
    for k, v in byf.items(): sample += random.sample(v, min(len(v), 20 if len(byf) * 20 < N else 8))
    sample += random.sample(hp, min(len(hp), 60))
    extra = ["/about"] + [f"{'' if L == 'en' else '/' + L}{x}" for L in LANGS for x in ["/", "/contact", "/how-we-choose", "/open-data", "/tools", "/guides", "/events", "/country/spain", "/lists/beach"]]
    sample = sorted(set(sample + extra))
    with cf.ThreadPoolExecutor(4 if LIVE else 12) as ex: res = list(ex.map(check, sample))
    errs = collections.Counter(e.split(":")[0] for r in res for e in r["err"])
    tf = collections.defaultdict(collections.Counter)
    for r in res:
        for t in r["types"]: tf[r["fam"]][t] += 1
    rep = {"base": B, "pages": len(res), "errors": dict(errs), "no_inLanguage": sum(1 for r in res if not r["inlang"]),
           "examples": {k: [f"{r['p']} {e}" for r in res for e in r["err"] if e.split(':')[0] == k][:8] for k in errs},
           "types_by_family": {k: dict(v) for k, v in sorted(tf.items())}, "fam_counts": dict(collections.Counter(r["fam"] for r in res)),
           "no_inLanguage_examples": [r["p"] for r in res if not r["inlang"]][:20]}
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "tandas", "t33-ld.json")
    json.dump(rep, open(out, "w"), ensure_ascii=False, indent=1)
    print(json.dumps({k: rep[k] for k in ("pages", "errors", "no_inLanguage")}, ensure_ascii=False))
