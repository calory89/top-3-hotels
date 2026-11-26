"""T7.9: pack the guide translations (data/guides_i18n/<lang>.json) into src/generated/guides-i18n.json.
Internal links get the language prefix (city pages, countries, lists and /destinations exist in every language);
links to other guides point to that guide's slug in the same language. Translations: faithful, made from the
English guides (data/guides_i18n/_en.json), no facts added."""
import json, re, pathlib

R = pathlib.Path(__file__).resolve().parents[2]
blog = json.load(open(R / "src/generated/blog.json"))
en = {p["slug"]: p for p in blog if p.get("lang", "en") == "en"}
KEEP = {"/how-we-choose", "/about", "/partners", "/random", "/terms", "/privacy", "/cookies", "/imprint", "/sitemap.xml"}
out = []
for L in ["de", "fr", "it", "pt", "da"]:
    arr = json.load(open(R / f"data/guides_i18n/{L}.json"))
    m = {x["alt"]: x["slug"] for x in arr}

    def fix(h, L=L, m=m):
        if h.startswith("/guides/"):
            s = h[len("/guides/"):]
            return f"/{L}/guides/{m[s]}" if s in m else h
        if h == "/guides":
            return f"/{L}/guides"
        if h in KEEP:
            return h
        if re.fullmatch(r"/[a-z0-9-]+", h) or re.fullmatch(r"/(country|lists|compare)/[a-z0-9/-]+", h):
            return f"/{L}{h}"
        return h

    for x in arr:
        e = en[x["alt"]]
        body = re.sub(r'href="(/[^"]*)"', lambda mo: f'href="{fix(mo.group(1))}"', x["body"])
        assert "—" not in json.dumps(x, ensure_ascii=False)
        words = len(re.sub(r"<[^>]+>", " ", body).split())
        out.append({"lang": L, "alt": x["alt"], "slug": x["slug"], "city": x["city"], "title": x["title"],
                    "description": x["description"], "h1": x["h1"], "dek": x["dek"], "tags": x["tags"], "body": body,
                    "date": e["date"], "updated": e["updated"], "author": e["author"], "words": words,
                    "mins": max(1, round(words / 200))})
json.dump(out, open(R / "src/generated/guides-i18n.json", "w"), ensure_ascii=False)
print(len(out), "guides")
