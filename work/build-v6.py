"""v6 layer for the homepage (8-nov-2026). Idempotent: run after build-home-v5.py (pipeline.sh).

- new logo (podium mark) in header and footer, new icons under /brand/, localized share card
- v6 CSS/JS from src/seo/v6.ts (the same layer every server-rendered page gets)
- the 500 KB inline app script moves to a hashed, immutable /assets file (cached across visits)
- honest copy: no "we stay and film" claim, no past filming date
"""
import hashlib, json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
H = ROOT / "src/generated/home.html"
ASSETS = ROOT / "public/assets"
h = H.read_text()

v6 = json.loads(subprocess.check_output(
    ["npx", "--yes", "tsx", "-e",
     "import * as v from './src/seo/v6.ts';console.log(JSON.stringify({css:v.V6_CSS,js:v.V6_JS,brand:v.BRAND_LINK('/','Top3Hotels, home'),foot:v.BRAND_LINK('/','Top3Hotels',30),icons:v.ICON_LINKS,og:v.ogImage('en')}))"],
    cwd=ROOT, text=True))

def sub1(pat, rep, s, flags=0, need=True):
    n = len(re.findall(pat, s, flags))
    if need and n == 0:
        raise SystemExit(f"pattern not found: {pat[:90]}")
    return re.sub(pat, rep, s, flags=flags)

# 1. logos (header has the old SVG, footer has text only)
h = sub1(r'<a class="logo" href="/" aria-label="Top3Hotels home"><svg[^>]*>(?:<rect[^>]*>)*</svg><span>top3hotels<em>\.</em></span></a>',
         lambda m: v6["brand"], h, need=False)
h = sub1(r'<a class="logo" href="/"><span>top3hotels<em>\.</em></span></a>', lambda m: v6["foot"], h, need=False)
assert v6["brand"] in h, "header logo not replaced"

# 2. head: icons, share image, theme colour
h = re.sub(r'<link rel="icon" href="/favicon\.ico">\s*', "", h)
h = re.sub(r'<link rel="icon" href="/icon\.svg" type="image/svg\+xml">\s*', "", h)
h = re.sub(r'<link rel="apple-touch-icon" href="/apple-touch-icon\.png">\s*', "", h)
h = re.sub(r'<link rel="icon" href="/brand/[^"]*"[^>]*>|<link rel="apple-touch-icon" href="/brand/[^"]*">', "", h)
h = h.replace('<link rel="manifest" href="/manifest.webmanifest">', v6["icons"] + '<link rel="manifest" href="/manifest.webmanifest">', 1)
h = re.sub(r'(<meta property="og:image" content=")[^"]*(")', lambda m: m.group(1) + v6["og"] + m.group(2), h)
h = re.sub(r'(<meta name="twitter:image" content=")[^"]*(")', lambda m: m.group(1) + v6["og"] + m.group(2), h)
if 'og:image:type' not in h:
    h = h.replace('<meta property="og:image:height" content="630">', '<meta property="og:image:height" content="630">\n<meta property="og:image:type" content="image/png">\n<meta property="og:image:alt" content="Top3Hotels: the 3 best hotels in any city">\n<meta name="twitter:image:alt" content="Top3Hotels: the 3 best hotels in any city">', 1)
h = h.replace('<meta name="theme-color" content="#f7f8fa">', '<meta name="theme-color" content="#faf9f5" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b1122" media="(prefers-color-scheme: dark)">')

if 'apple-mobile-web-app-title' not in h:
    h = h.replace('<link rel="manifest"', '<meta name="application-name" content="Top3Hotels"><meta name="apple-mobile-web-app-title" content="Top3Hotels"><meta name="format-detection" content="telephone=no"><link rel="manifest"', 1)

# 3. v6 CSS right after <body> (after the edge Worker's head styles, so it wins), JS before </body>
h = re.sub(r'<style id="t3-v6">.*?</style>', "", h, flags=re.S)
h = re.sub(r'<script id="t3-v6js">.*?</script>', "", h, flags=re.S)
h = h.replace("<body>", '<body><style id="t3-v6">' + v6["css"] + "</style>", 1)
i = h.rfind("</body>")
h = h[:i] + '<script id="t3-v6js">' + v6["js"] + "</script>" + h[i:]

# 4. honest copy
h = h.replace("<b>We stay and film</b><p>We visit and film our picks in person, city by city. Hosted stays are always labelled.</p>",
              "<b>Honest about stays</b><p>We say so when we have not stayed at a hotel. Partner features are always labelled and never change the picks.</p>")
h = h.replace("We are filming our London picks in late October 2026. Hotels can get",
              "Hotels can get")

# 5. the big inline app script -> hashed immutable asset (same position, so execution order is unchanged)
m = re.search(r"<script>('use strict';\n// Real hotel records.*?)</script>", h, flags=re.S)
if m:
    code = m.group(1)
    # the edge Worker used to patch this text inside the HTML; bake the same patch into the file
    code = code.replace("if(bg){const ids=", "if(false&&bg){const ids=")
    digest = hashlib.sha256(code.encode()).hexdigest()[:10]
    ASSETS.mkdir(parents=True, exist_ok=True)
    for old in ASSETS.glob("t3-home-*.js"):
        old.unlink()
    (ASSETS / f"t3-home-{digest}.js").write_text(code)
    h = h[: m.start()] + f'<script src="/assets/t3-home-{digest}.js"></script>' + h[m.end():]

H.write_text(h)
print("home v6 ok", len(h))
