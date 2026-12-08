#!/usr/bin/env python3
"""T31: comprobaciones de idioma sobre una muestra fija de páginas por idioma.
  - hreflang completo y recíproco (T31.7)
  - selector de idioma sin enlaces a 301/404 (T31.8)
  - títulos ≤60 caracteres (T31.26)
  - números, monedas y fechas con formato local (T31.6, T31.36)
  - comillas tipográficas por idioma (T31.12)
  - espacios finos antes de : ; ? ! en francés (T31.35)
  - apóstrofos y artículos con ciudades en italiano (T31.34)
  - nombres de mes y de país en inglés en páginas de otros idiomas (T31.29)
Uso: i18n_check.py [base] [salida.json] [n_por_familia]
Sale con código 1 si hay fallos de las comprobaciones marcadas como bloqueantes (hreflang, selector, formato)."""
import os, time, re, sys, json, random, collections, urllib.request, urllib.error, html as H, concurrent.futures as cf

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
OUT = sys.argv[2] if len(sys.argv) > 2 else None
N = int(sys.argv[3]) if len(sys.argv) > 3 else 4
LANGS = ["en", "es", "de", "fr", "it", "pt", "da"]
UA = "Mozilla/5.0 (t31-i18n-check)"


class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


op = urllib.request.build_opener(NR)
op.addheaders = [("User-Agent", UA)]
_cache = {}


def get(p):
    if os.environ.get("DELAY"): time.sleep(float(os.environ["DELAY"]))
    if p in _cache:
        return _cache[p]
    try:
        r = op.open(BASE + p, timeout=90)
        v = (r.status, r.read().decode("utf8", "replace"))
    except urllib.error.HTTPError as e:
        v = (e.code, "")
    except Exception as e:
        v = (0, str(e))
    _cache[p] = v
    return v


def status(p):
    try:
        req = urllib.request.Request(BASE + p, method="HEAD", headers={"User-Agent": UA})
        return op.open(req, timeout=60).status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return 0


def visible(b):
    b = re.sub(r"(?is)<(script|style|noscript|svg|code|pre)\b.*?</\1>", " ", b)
    b = re.sub(r"(?is)<head\b.*?</head>", " ", b)
    b = re.sub(r'(?is)<(span|li|p|q|blockquote)\b[^>]*\blang="en"[^>]*>.*?</\1>', " ", b)
    return [H.unescape(t).strip() for t in re.split(r"<[^>]+>", b) if len(H.unescape(t).strip()) >= 2]


MONTHS_EN = r"\b(January|February|March|April|June|July|August|September|October|November|December)\b"
COUNTRIES_EN = r"\b(Germany|Spain|Italy|Denmark|Netherlands|Switzerland|Austria|Greece|Croatia|Hungary|Czechia|Poland|Sweden|Norway|Finland|Belgium|Ireland|Turkey|Morocco|Egypt|Japan|Mexico|Brazil|United States|United Kingdom)\b"


def sample():
    pick = {}
    random.seed(31)
    hotels = re.findall(r"<loc>https://www.top3hotels.com([^<]+)</loc>", get("/sitemap-hotels.xml")[1])
    for L in LANGS:
        us = re.findall(r"<loc>https://www.top3hotels.com([^<]+)</loc>", get(f"/sitemap-{L}.xml")[1])
        fam = collections.defaultdict(list)
        for u in us:
            parts = u.strip("/").split("/")
            if L != "en":
                parts = parts[1:]
            fam[parts[0] if len(parts) > 1 else "city"].append(u)
        p = []
        for k, v in sorted(fam.items()):
            p += random.sample(v, min(len(v), N * 5 if k == "city" else N))
        hs = [h for h in hotels if (h.startswith(f"/{L}/hotel/") if L != "en" else h.startswith("/hotel/"))]
        p += random.sample(hs, min(len(hs), N * 2))
        pick[L] = p
    return pick


def check_page(L, p):
    st, b = get(p)
    r = collections.defaultdict(list)
    if st != 200:
        r["status"].append(st)
        return r
    # hreflang
    alts = dict(re.findall(r'<link rel="alternate" hreflang="([a-zA-Z-]+)" href="https://www.top3hotels.com([^"]*)"', b))
    if L not in alts or alts.get(L) != p:
        r["hreflang_self"].append(alts.get(L))
    if "x-default" not in alts:
        r["hreflang_xdefault"].append(1)
    for l2, u2 in alts.items():
        if l2 == "x-default" or l2 == L:
            continue
        s2, b2 = get(u2)
        if s2 != 200:
            r["hreflang_target"].append(f"{l2}:{u2}:{s2}")
            continue
        back = dict(re.findall(r'<link rel="alternate" hreflang="([a-zA-Z-]+)" href="https://www.top3hotels.com([^"]*)"', b2))
        if back.get(L) != p:
            r["hreflang_reciprocal"].append(f"{l2}:{u2}->{back.get(L)}")
    # language selector
    m = re.search(r'<label class="lang">.*?</select>', b, re.S)
    if m:
        for v in re.findall(r'<option value="([^"]+)"', m.group(0)):
            s3 = get(v)[0] if v in _cache else status(v)
            if s3 != 200:
                r["selector"].append(f"{v}:{s3}")
    # title
    t = re.search(r"<title>(.*?)</title>", b, re.S)
    t = H.unescape(t.group(1)) if t else ""
    if len(t) > 60:
        r["title_long"].append(f"{len(t)}:{t}")
    if L == "en":
        return r
    txt = visible(b)
    for s in txt:
        if re.search(r"\b\d{1,2}\.\d/10\b", s):
            r["fmt_decimal"].append(s[:120])
        if re.search(r"€\s?\d", s) and not re.search(r"\d\s?€", s):
            r["fmt_currency_prefix"].append(s[:120])
        if re.search(r"\b\d{1,3},\d{3}\b(?!,\d)", s) and L in ("de", "it", "pt", "da", "es"):
            # "1,273" with thousands comma: only flag when not a decimal score like 9,0
            if not re.search(r"\d,\d{3}\s?(km|m)\b", s):
                r["fmt_thousands"].append(s[:120])
        mm = [m for m in re.findall(MONTHS_EN, s) if not (L == "de" and m in ("April", "August", "September", "November"))]
        if mm:
            r["month_en"].append(s[:120])
        cc = [m for m in re.findall(COUNTRIES_EN, s) if not (L in ("de", "da") and m == "Japan")]
        if cc and "LLC" not in s:
            r["country_en"].append(s[:120])
        if '"' in s and re.search(r'"\w[^"]{2,}"', s):
            r["quotes_straight"].append(s[:120])
        if L == "de" and re.search(r"“[^”„]+”", s):
            r["quotes_de"].append(s[:120])
        if L == "fr":
            if re.search(r"[a-zà-ÿ\d)»][:;?!](\s|$)", s) and not re.search(r"https?:", s):
                r["fr_space"].append(s[:120])
            if re.search(r"“[^”]+”", s):
                r["quotes_fr"].append(s[:120])
        if L == "it" and re.search(r"\b(lo|la|una) [AEIOUaeiou]\w", s):
            r["it_apostrophe"].append(s[:120])
    return r


def main():
    pick = sample()
    rep = {"base": BASE, "langs": {}}
    fails = 0
    BLOCK = {"status", "hreflang_self", "hreflang_target", "hreflang_reciprocal", "selector", "fmt_decimal", "fmt_currency_prefix"}
    for L, us in pick.items():
        agg = collections.defaultdict(list)
        with cf.ThreadPoolExecutor(int(os.environ.get("WORKERS", "6"))) as ex:
            for p, r in zip(us, ex.map(lambda u: check_page(L, u), us)):
                for k, v in r.items():
                    agg[k] += [(p, x) for x in v[:3]]
        summ = {k: len(v) for k, v in agg.items()}
        fails += sum(v for k, v in summ.items() if k in BLOCK)
        rep["langs"][L] = {"pages": len(us), "counts": summ, "examples": {k: v[:8] for k, v in agg.items()}}
        print(L, len(us), summ, flush=True)
    rep["blocking_fails"] = fails
    if OUT:
        json.dump(rep, open(OUT, "w"), ensure_ascii=False, indent=1)
    print("blocking", fails)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
