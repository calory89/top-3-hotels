#!/usr/bin/env python3
"""T31 retoma (8-dic 06:15): comprobaciones de idioma que faltaban.
  - T31.18 alt de imágenes en inglés en páginas de otros idiomas
  - T31.19 JSON-LD (name, description, headline, text) en inglés
  - T31.13 sustantivos alemanes en minúscula tras artículo (-ung, -heit, -keit, -schaft, -tion, -tät)
  - T31.15 plurales: "1 hoteles", "2 Hotel", "1 nights"...
  - T31.25 FAQ visibles en inglés
  - T31.33 compuestos daneses partidos ("hotel værelse", "gæste karakter")
Uso: retoma.py [base] [salida.json] [n_por_familia]"""
import os, re, sys, json, random, collections, urllib.request, html as H, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(__file__))
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
OUT = sys.argv[2] if len(sys.argv) > 2 else None
N = int(sys.argv[3]) if len(sys.argv) > 3 else 3
LANGS = ["es", "de", "fr", "it", "pt", "da"]
EN = set("the and with for from of to in is are this that these your you our we best hotels hotel city near price prices night per stay view see all more show only top which what when where why how about guide nearby rooms room cheapest under within each other book booking free get find check".split())
SW = {
    "es": set("el la los las de del y con para en es un una que por más su sus ver al lo como mejor hoteles noche precio desde cerca cada".split()),
    "de": set("der die das und mit für von zu im ist ein eine den dem des nicht auf bei aus nach mehr ihr sie es wie oder hotels nacht preis alle beste stadt".split()),
    "fr": set("le la les de des du et avec pour en est un une que par plus sur au aux dans ce cette vos votre hôtels nuit prix tous meilleur ville".split()),
    "it": set("il lo la gli le di del della e con per in è un una che da più su al alla nei dei questo tutti hotel notte prezzo migliori città".split()),
    "pt": set("o a os as de do da e com para em é um uma que por mais no na dos das seu sua ao hotéis noite preço todos melhor cidade".split()),
    "da": set("og med for fra til i er en et det den de på af som ikke alle mere hoteller nat pris bedste by eller".split()),
}
op = urllib.request.build_opener()
op.addheaders = [("User-Agent", "t31-retoma")]


def get(p):
    try:
        return op.open(BASE + p, timeout=90).read().decode("utf8", "replace")
    except Exception:
        return ""


def is_en(t, L):
    w = re.findall(r"[A-Za-zà-ÿÀ-ÝæøåÆØÅß']+", t)
    if len(w) < 4:
        return False
    lw = [x for x in w if x.islower()]
    e = sum(x in EN for x in lw)
    l = sum(x.lower() in SW[L] for x in w)
    return e >= 3 and e > l * 1.5 and e / len(w) >= 0.25


PL = {
    "es": (r"\b1 (hoteles|noches|reseñas|ciudades|opiniones)\b", r"\b([2-9]|\d{2,}) (hotel|noche|reseña|ciudad)\b"),
    "de": (r"\b1 (Hotels|Nächte|Bewertungen|Städte)\b", r"\b([2-9]|\d{2,}) (Nacht|Bewertung|Stadt)\b"),
    "fr": (r"\b1 (hôtels|nuits|avis clients|villes)\b", r"\b([2-9]|\d{2,}) (hôtel|nuit|ville)\b(?! [a-zé])"),
    "it": (r"\b1 (notti|recensioni)\b", r"\b([2-9]|\d{2,}) (notte|recensione)\b"),
    "pt": (r"\b1 (hotéis|noites|avaliações|cidades)\b", r"\b([2-9]|\d{2,}) (hotel|noite|avaliação|cidade)\b"),
    "da": (r"\b1 (hoteller|nætter|anmeldelser|byer)\b", r"\b([2-9]|\d{2,}) (nat|anmeldelse)\b"),
}
DE_NOUN = re.compile(r"\b(der|die|das|den|dem|des|ein|eine|einer|einen)\s+([a-zäöü]+(?:ung|heit|keit|schaft|tion|tät))\b")
DA_SPLIT = re.compile(r"\b(hotel værelse|gæste karakter|gæste anmeldelse|pris niveau|fem stjernet|luksus hotel|budget hotel|by centrum|lufthavns hotel|reference pris|morgen mad|swimming pool)\b")


def visible(b):
    b2 = re.sub(r"(?is)<(script|style|noscript|svg)\b.*?</\1>", " ", b)
    b2 = re.sub(r"(?is)<head\b.*?</head>", " ", b2)
    b2 = re.sub(r'(?is)<(span|li|p|q|blockquote)\b[^>]*\blang="en"[^>]*>.*?</\1>', " ", b2)
    return H.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", b2)))


def ld_strings(b):
    out = []
    for m in re.finditer(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', b, re.S):
        try:
            j = json.loads(m.group(1))
        except Exception:
            out.append(("invalid", m.group(1)[:80]))
            continue

        def walk(x):
            if isinstance(x, dict):
                for k, v in x.items():
                    if k in ("name", "description", "headline", "text", "alternateName") and isinstance(v, str):
                        out.append((k, v))
                    else:
                        walk(v)
            elif isinstance(x, list):
                for v in x:
                    walk(v)

        walk(j)
    return out


def urls_for(L):
    s = get(f"/sitemap-{L}.xml")
    us = [u.split(".com", 1)[1] for u in re.findall(r"<loc>([^<]+)</loc>", s)]
    fam = collections.defaultdict(list)
    for u in us:
        parts = u.strip("/").split("/")
        k = parts[1] if len(parts) > 2 else ("home" if len(parts) == 1 else "city")
        fam[k].append(u)
    random.seed(3106)
    pick = []
    for k, v in fam.items():
        pick += random.sample(v, min(len(v), N if k != "city" else N * 4))
    return pick


def audit(L):
    rep = collections.defaultdict(list)
    us = urls_for(L)

    def one(p):
        b = get(p)
        r = collections.defaultdict(list)
        if not b:
            r["fetch"].append(p)
            return p, r
        for m in re.finditer(r'\balt="([^"]{6,})"', b):
            if is_en(H.unescape(m.group(1)), L):
                r["alt_en"].append(m.group(1))
        for m in re.finditer(r'"priceRange":"[^"]*per night[^"]*"|"name":"(?:Fitness cent(?:er|re)|Swimming pool|Air conditioning|Breakfast available|Family rooms|Pets allowed)"', b):
            r["ld_en"].append(m.group(0))
        for k, v in ld_strings(b):
            if k == "invalid" or is_en(v, L):
                r["ld_en"].append(f"{k}: {v[:120]}")
        v = visible(b)
        a, s = PL[L]
        for m in re.finditer(a, v):
            r["plural"].append(v[max(0, m.start() - 30) : m.end() + 20])
        for m in re.finditer(s, v):
            r["plural"].append(v[max(0, m.start() - 30) : m.end() + 20])
        if L == "de":
            for m in DE_NOUN.finditer(v):
                r["de_noun"].append(m.group(0))
        if L == "da":
            for m in DA_SPLIT.finditer(v):
                r["da_split"].append(m.group(0))
        for m in re.finditer(r'(?is)<(details|div)[^>]*class="[^"]*\bfaq\b[^"]*"[^>]*>(.*?)</\1>', b):
            t = visible(m.group(2))
            if is_en(t, L):
                r["faq_en"].append(t[:120])
        return p, r

    with cf.ThreadPoolExecutor(int(os.environ.get("WORKERS", "6"))) as ex:
        for p, r in ex.map(one, us):
            for k, v in r.items():
                for x in v:
                    rep[k].append((p, x))
    return len(us), rep


if __name__ == "__main__":
    full = {}
    for L in LANGS:
        n, rep = audit(L)
        full[L] = {"pages": n, **{k: v[:40] for k, v in rep.items()}, "counts": {k: len(v) for k, v in rep.items()}}
        print(L, n, full[L]["counts"], flush=True)
    if OUT:
        json.dump(full, open(OUT, "w"), ensure_ascii=False, indent=1)
