#!/usr/bin/env python3
"""T37.25-27 (8-dic-2026): hunspell over 100 pages per language (en, es, de, fr, it, pt, da) of the origin build.
Takes the visible text of <main> (no scripts, styles, svg, code, hotel names in <h3>/<b> links are kept), runs
`hunspell -l -d <dict>` and counts unknown words. Capitalised words (place and hotel names), words with digits and
words shorter than 3 letters are left out, so what remains are lowercase words: real typos plus jargon.
Words in tools/t37/spell-allow.txt (one per line, any language) are accepted.
Usage: python3 tools/t37/spell37.py [base] [pages-per-lang]  -> prints a report (markdown) to stdout
Needs: apt-get install hunspell hunspell-en-us hunspell-es hunspell-de-de hunspell-fr hunspell-it hunspell-pt-pt hunspell-da"""
import re, sys, html, random, subprocess, collections, urllib.request, os
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787"
N = int(sys.argv[2]) if len(sys.argv) > 2 else 100
DICT = {"en": "en_US,en_GB" if os.path.exists("/usr/share/hunspell/en_GB.dic") else "en_US", "es": "es_ES", "de": "de_DE", "fr": "fr_FR", "it": "it_IT", "pt": "pt_PT", "da": "da_DK"}
ALLOW = set()
af = os.path.join(os.path.dirname(__file__), "spell-allow.txt")
if os.path.exists(af): ALLOW = {l.strip().lower() for l in open(af, encoding="utf8") if l.strip() and not l.startswith("#")}
def get(p):
    try: return urllib.request.urlopen(BASE + p, timeout=120).read().decode("utf8", "replace")
    except Exception: return ""
def text(h, L="en"):
    # fragments marked in another language (guest themes from Booking are lang="en" on translated pages) are not checked
    h = re.sub(r'<(span|li|p|q|blockquote|div|dd|dt|td|a|b|i|em|small)\b[^>]*\slang="(?!%s)[a-z]{2}[^"]*"[^>]*>.*?</\1>' % L, " ", h, flags=re.S)
    m = re.search(r"<main[^>]*>(.*)</main>", h, re.S); b = m.group(1) if m else h
    b = re.sub(r"<(script|style|svg|code|pre|template|noscript)[^>]*>.*?</\1>", " ", b, flags=re.S)
    b = re.sub(r'<[^>]+translate="no"[^>]*>.*?</[a-z0-9]+>', " ", b, flags=re.S)
    return html.unescape(re.sub(r"<[^>]+>", " ", b))
random.seed(37)
report = ["# T37.25-27: ortografía con hunspell (8-dic-2026)", "", f"Origen local, {N} páginas por idioma (sitemap del idioma, muestra fija con semilla 37). Se cuentan solo palabras en minúscula de 3 o más letras sin cifras; los nombres propios (mayúscula) se excluyen.", ""]
totals = {}
for L, D in DICT.items():
    sm = get(f"/sitemap-{L}.xml"); urls = [u.split(".com", 1)[1] for u in re.findall(r"<loc>([^<]+)</loc>", sm)]
    urls = sorted(set(urls)); sample = random.sample(urls, min(N, len(urls)))
    words = collections.Counter(); where = {}
    for u in sample:
        t = text(get(u), L)
        toks = re.findall(r"[^\W\d_][^\W\d_'’-]*[^\W\d_]", t)
        toks = [w for w in toks if w[0].islower() and len(w) >= 3]
        out = subprocess.run(["hunspell", "-l", "-d", D], input="\n".join(toks), capture_output=True, text=True).stdout.split()
        for w in out:
            if w.lower() in ALLOW: continue
            words[w] += 1; where.setdefault(w, u)
    totals[L] = (len(sample), sum(words.values()), len(words))
    report += [f"## {L} ({D}): {len(sample)} páginas, {len(words)} palabras desconocidas distintas, {sum(words.values())} apariciones", ""]
    for w, c in words.most_common(60): report.append(f"- `{w}` ×{c} (p. ej. {where[w]})")
    report.append("")
print("\n".join(report))
print("\n## Totales\n" + "\n".join(f"- {L}: {a} páginas, {c} distintas, {b} apariciones" for L, (a, b, c) in totals.items()), file=sys.stderr)
