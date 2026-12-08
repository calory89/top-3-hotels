"""Tanda 13 (26-nov-2026): JSON-LD check for every template (replaces jobs/t3_schema_check.py, which lives in claude-ops).
Usage: python3 docs/tandas/schema13.py [base] [n]   (base default http://localhost:8787, n = random pages from the sitemaps, default 1500)
Checks, per page:
  parse              every <script type="application/ld+json"> parses (T13.36)
  type / property    every @type is a schema.org type and every property is a schema.org property valid for that type
                     or one of its parents (T13.44, vocabulary in tools/t13/schema-vocab.json)
  rating             no AggregateRating / Review anywhere (T13.6)
  empty              no "" / null / [] values (T13.39)
  dup                no two top-level BreadcrumbList, Organization, WebSite, WebPage or FAQPage (T13.21)
  breadcrumb         every indexable page has a BreadcrumbList, except the home pages (T13.9)
  itemlist           ListItem positions are 1..n and each item has a url or an item (T13.10)
  faq                every FAQPage question (and the start of its answer) is visible on the page (T13.11)
  org                one Organization with @id /#organization and a logo (T13.7)
  ids                the same @id never carries two different names across pages of the same language (T13.33)
  size               JSON-LD under 15 KB per page (T13.48)
  minified           no line breaks or ": " in the JSON-LD (T13.49)
Writes docs/tandas/schema13-informe.md."""
import re, json, random, sys, html, collections, urllib.request, concurrent.futures as cf, time, os

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
N = int(sys.argv[2]) if len(sys.argv) > 2 else 1500
HERE = os.path.dirname(os.path.abspath(__file__))
V = json.load(open(os.path.join(HERE, "..", "..", "tools", "t13", "schema-vocab.json")))
TYPES, PROPS = V["types"], V["props"]
ENUMS = {"EventScheduled", "OfflineEventAttendanceMode", "ItemListOrderAscending", "ItemListOrderDescending", "ItemListUnordered"}
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
LIVE = not BASE.startswith("http://localhost")


def get(p):
    for i in range(3):
        try:
            if LIVE: time.sleep(2)
            return urllib.request.urlopen(urllib.request.Request(BASE + p, headers=UA), timeout=120).read().decode("utf8", "replace")
        except Exception:
            time.sleep(3)
    return ""


def ancestors(t, seen=None):
    seen = seen or set()
    if t in seen: return seen
    seen.add(t)
    for s in TYPES.get(t, []): ancestors(s, seen)
    return seen


def norm(s):
    # T33 (8-dic): no space before , . ) or after ( either (inline tags such as <abbr> leave one in the visible text)
    return re.sub(r"([(¿¡])\s+", r"\1", re.sub(r"\s+([,.)])", r"\1", re.sub(r"\s*([;:!?])", r"\1", re.sub(r"\s+", " ", html.unescape(s).replace(" ", " ").replace("\xa0", " "))).strip().lower()))


def visible(b):
    b = re.sub(r"<(script|style|template)[\s\S]*?</\1>", " ", b, flags=re.I)
    return norm(re.sub(r"<[^>]+>", " ", b))


def walk(o, issues, ids, path=""):
    if isinstance(o, list):
        if not o: issues.append(("empty", path))
        for i, x in enumerate(o): walk(x, issues, ids, f"{path}[{i}]")
        return
    if isinstance(o, dict):
        ts = o.get("@type"); ts = ts if isinstance(ts, list) else ([ts] if ts else [])
        anc = set()
        for t in ts:
            if t in ("AggregateRating", "Review"): issues.append(("rating", path))
            if t not in TYPES: issues.append(("type", f"{path} {t}"))
            anc |= ancestors(t)
        if o.get("@id") and o.get("name") and len(o) > 2: ids.append((o["@id"], o["name"]))
        for k, v in o.items():
            if k.startswith("@"): continue
            if k == "query-input": continue  # Google's SearchAction extension
            if k not in PROPS: issues.append(("property", f"{k}"))
            elif anc and PROPS[k] and not (set(PROPS[k]) & anc): issues.append(("property", f"{'/'.join(ts)}.{k}"))
            if v == "" or v is None: issues.append(("empty", f"{path}.{k}"))
            if k == "itemListElement" and isinstance(v, list):
                pos = [x.get("position") for x in v if isinstance(x, dict)]
                if pos != list(range(1, len(v) + 1)): issues.append(("itemlist", f"{path} positions"))
                if any(isinstance(x, dict) and not (x.get("url") or x.get("item")) for x in v): issues.append(("itemlist", f"{path} no url/item"))
            walk(v, issues, ids, f"{path}.{k}")


def check(p):
    b = get(p)
    if not b: return p, [("fetch", "")], [], 0
    idx = 'name="robots" content="noindex' not in b
    bl = re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', b)
    issues, ids, top = [], [], collections.Counter()
    size = sum(len(x.encode()) for x in bl)
    vis = visible(b)
    org_ok = False
    for x in bl:
        if "\n" in x or '": ' in x: issues.append(("minified", ""))
        try: o = json.loads(x)
        except Exception as e:
            issues.append(("parse", str(e)[:60])); continue
        for it in (o if isinstance(o, list) else [o]):
            t = it.get("@type"); top[t if isinstance(t, str) else "/".join(t)] += 1
            if t == "Organization" and it.get("@id", "").endswith("/#organization") and it.get("logo"): org_ok = True
            if t == "FAQPage":
                for q in it.get("mainEntity", []):
                    if norm(q.get("name", "")) not in vis or norm(q.get("acceptedAnswer", {}).get("text", ""))[:60] not in vis:
                        issues.append(("faq", q.get("name", "")[:60]))
            walk(it, issues, ids)
    for t in ("BreadcrumbList", "Organization", "WebSite", "WebPage", "FAQPage"):
        if top[t] > 1: issues.append(("dup", t))
    home = re.fullmatch(r"(/(es|de|fr|it|pt|da))?/?", p) is not None
    if idx and not home and not top["BreadcrumbList"]: issues.append(("breadcrumb", ""))
    if idx and not org_ok: issues.append(("org", ""))
    if size > 15000: issues.append(("size", str(size)))
    return p, issues, ids, size


def main():
    langs = ["en", "es", "de", "fr", "it", "pt", "da"]
    urls = []
    for L in langs: urls += [u.split(".com", 1)[1] or "/" for u in re.findall(r"<loc>([^<]+)</loc>", get(f"/sitemap-{L}.xml"))]
    hot = [u.split(".com", 1)[1] for u in re.findall(r"<loc>([^<]+)</loc>", get("/sitemap-hotels.xml"))]
    random.seed(13)
    # one page per template prefix in every language first, then a random sample
    seen, tpl = set(), []
    for u in urls + hot:
        m = re.match(r"^/(es|de|fr|it|pt|da)(?=/|$)", u)
        r = u[len(m.group(0)):] if m else u
        seg = r.split("/")[1] if r.count("/") > 1 else ("city" if r not in ("", "/") else "home")
        k = seg + ":" + (m.group(1) if m else "en")
        if k not in seen: seen.add(k); tpl.append(u)
    sample = list(dict.fromkeys(tpl + random.sample(urls, min(N, len(urls))) + random.sample(hot, min(N // 5, len(hot)))))
    res, ex, sizes, idmap = collections.Counter(), collections.defaultdict(list), [], collections.defaultdict(set)
    with cf.ThreadPoolExecutor(1 if LIVE else 8) as e:
        for p, issues, ids, size in e.map(check, sample):
            sizes.append((size, p))
            L = (re.match(r"^/(es|de|fr|it|pt|da)(?=/|$)", p) or [None, "en"])[1]
            for i, n in ids: idmap[(L, i)].add(n if isinstance(n, str) else json.dumps(n))
            for k, v in issues:
                res[k] += 1
                if len(ex[k]) < 6 and f"{v}" not in " ".join(ex[k]): ex[k].append(f"{p} {v}".strip())
    idc = [(k, v) for k, v in idmap.items() if len(v) > 1 and "#city" not in k[1]]
    res["ids"] = len(idc)
    sizes.sort()
    out = [f"# Informe de JSON-LD ({time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())})", "",
           f"Base: {BASE}. Páginas: {len(sample)} ({len(tpl)} plantillas por idioma + muestra aleatoria de sitemaps y fichas).",
           f"Tamaño: mediana {sizes[len(sizes)//2][0]/1024:.1f} KB, máximo {sizes[-1][0]/1024:.1f} KB ({sizes[-1][1]}).", "",
           "| Comprobación | Fallos |", "|---|---|"]
    for k in ["parse", "type", "property", "rating", "empty", "dup", "breadcrumb", "itemlist", "faq", "org", "ids", "size", "minified", "fetch"]:
        out.append(f"| {k} | {res[k]} |")
    out.append("")
    for k, v in ex.items(): out += [f"- {k}: " + "; ".join(v)]
    for k, v in idc[:6]: out.append(f"- ids: {k[1]} ({k[0]}) con nombres {sorted(v)[:3]}")
    txt = "\n".join(out) + "\n"
    print(txt)
    open(os.path.join(HERE, "schema13-informe.md"), "w").write(txt)
    sys.exit(1 if any(res[k] for k in ["parse", "type", "rating", "dup", "faq", "minified"]) else 0)


main()
