"""T8.17 / T8.42: checks for the hotel guides in every language.
1. Forbidden words (claims we cannot verify about an area): exit 1 if any appears in visible text.
2. Similarity between guides of the same language (5-word shingles, Jaccard): report, fail above 40 %.
3. No long dash (U+2014) in any field.
Run: python3 tools/guides_lint.py"""
import itertools, json, pathlib, re, sys

R = pathlib.Path(__file__).resolve().parents[1]
posts = json.load(open(R / "src/generated/blog.json")) + json.load(open(R / "src/generated/guides-i18n.json"))
BAN = {
    "en": [r"\bsafe (area|neighbou?rhood|district|part of town)\b", r"\bdangerous\b", r"\bunsafe\b", r"\bauthentic\b", r"\bbest neighbou?rhood\b", r"\bvibrant\b", r"\bsketchy\b"],
    "es": [r"\bseguro(s)? (para|de noche)\b", r"\bbarrio seguro\b", r"\bpeligros[oa]s?\b", r"\baut[ée]ntic[oa]s?\b", r"\bel mejor barrio\b", r"\bconflictiv[oa]\b"],
    "de": [r"\bsicher(e|en|er|es)? (Viertel|Gegend)\b", r"\bgefährlich", r"\bauthentisch", r"\bdas beste Viertel\b"],
    "fr": [r"\bquartier sûr\b", r"\bdangereu(x|se)\b", r"\bauthentique", r"\ble meilleur quartier\b", r"\bmal famé"],
    "it": [r"\bzona sicura\b", r"\bpericolos[oa]\b", r"\bautentic[oa]", r"\bil miglior quartiere\b"],
    "pt": [r"\bbairro seguro\b", r"\bperigos[oa]\b", r"\baut[êe]ntic[oa]", r"\bo melhor bairro\b"],
    "da": [r"\bsikkert kvarter\b", r"\bfarlig", r"\bautentisk", r"\bdet bedste kvarter\b"],
}
text = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))
bad = []
for p in posts:
    L = p.get("lang", "en")
    t = text(p["body"]) + " " + p["title"] + " " + p["description"] + " " + p["dek"]
    for rx in BAN[L]:
        for m in re.finditer(rx, t, flags=re.I):
            bad.append((L, p["slug"], m.group(0), t[max(0, m.start() - 60): m.end() + 40]))
    if "—" in json.dumps(p, ensure_ascii=False):
        bad.append((L, p["slug"], "em dash", ""))
for b in bad:
    print("BAN", *b)

def sh(t, n=5):
    w = re.findall(r"\w+", t.lower())
    return {" ".join(w[i:i + n]) for i in range(max(0, len(w) - n + 1))}

worst = []
for L in sorted({p.get("lang", "en") for p in posts}):
    ps = [p for p in posts if p.get("lang", "en") == L]
    S = {p["slug"]: sh(text(p["body"])) for p in ps}
    for a, b in itertools.combinations(S, 2):
        j = len(S[a] & S[b]) / max(1, len(S[a] | S[b]))
        worst.append((j, L, a, b))
worst.sort(reverse=True)
for j, L, a, b in worst[:5]:
    print(f"SIM {j:.1%} {L} {a} ~ {b}")
over = [w for w in worst if w[0] > 0.40]
print(f"{len(posts)} guides, {len(bad)} banned-word hits, max similarity {worst[0][0]:.1%}, {len(over)} pairs over 40 %")
sys.exit(1 if bad or over else 0)
