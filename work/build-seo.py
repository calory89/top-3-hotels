"""Builds the SEO layer from the real catalogue inside src/generated/home.html.

Outputs
  src/generated/catalogue-packed.json  full packed catalogue, served lazily at /api/catalogue/<id>
  src/generated/seo-data.json          compact per-city data for server-rendered city/country pages
  src/generated/home.html              homepage without the 4.5 MB inline catalogue + SEO/UX upgrades
Re-runnable: if the inline blocks are already gone it reads catalogue-packed.json instead.
"""
from pathlib import Path
import json, re, math, unicodedata, collections

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / 'src' / 'generated'
home = (GEN / 'home.html').read_text()

# ---------- 1. catalogue (packed) ----------
blocks = re.findall(r'<script type="application/json" id="catalogue-([^"]+)">(.*?)</script>', home, re.S)
if blocks and not (GEN / 'catalogue-packed.json').exists():
    d = dict(blocks)
    packed = {'dictionary': json.loads(d.pop('dictionary')), 'cities': {k: json.loads(v) for k, v in d.items()}}
    # Rome is also kept decoded in the page (const HOTELS) for the instant first paint; keep a packed copy too.
    (GEN / 'catalogue-packed.json').write_text(json.dumps(packed, ensure_ascii=False, separators=(',', ':')))
if (GEN / 'catalogue-packed.json').exists():
    packed = json.loads((GEN / 'catalogue-packed.json').read_text())
strings, schemas = packed['dictionary']

def un(v):
    if isinstance(v, dict) and set(v) == {'s'}: return strings[v['s']]
    if isinstance(v, list):
        if v and v[0] == -1: return [un(x) for x in v[1:]]
        if v and v[0] == -2: return {k: un(x) for k, x in zip(schemas[v[1]], v[2:])}
        return [un(x) for x in v]
    if isinstance(v, dict): return {k: un(x) for k, x in v.items()}
    return v

m = re.search(r'const HOTELS=', home); rome, _ = json.JSONDecoder().raw_decode(home[m.end():])
cat = {k: un(v) for k, v in packed['cities'].items()}
cat.update({k: v for k, v in rome.items() if k not in cat})
if 'rome' not in packed['cities']:
    raise SystemExit('rome missing from packed catalogue')
m = re.search(r'const DESTINATIONS=', home); dest, _ = json.JSONDecoder().raw_decode(home[m.end():])
assert len(cat) == len(dest), (len(cat), len(dest))

# ---------- 2. clean slugs ----------
TRANSLIT = str.maketrans({'ø': 'o', 'Ø': 'O', 'æ': 'ae', 'Æ': 'Ae', 'ł': 'l', 'Ł': 'L', 'ß': 'ss', 'đ': 'd', 'Đ': 'D', 'ı': 'i', 'þ': 'th', 'ð': 'd'})
def slugify_v1(s):  # first version (dropped ø, ł, ı …); kept to redirect old URLs
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
def slugify(s): return slugify_v1(s.translate(TRANSLIT))

groups = collections.defaultdict(list)
for c in dest: groups[slugify(c['city'])].append(c)
slug_of = {}
for base, cs in groups.items():
    if len(cs) == 1: slug_of[cs[0]['id']] = base; continue
    for c in cs:
        slug_of[c['id']] = base if c['id'] == base else base + '-' + slugify(c['country'])
assert len(set(slug_of.values())) == len(slug_of)
RESERVED = {'api', 'country', 'destinations', 'sitemap', 'about', 'assets', 'data'}
assert not RESERVED & set(slug_of.values())

# ---------- 3. compact SEO index (hotel details are unpacked from catalogue-packed.json at request time) ----------
def centre(c):
    pts = [h['coordinates'] for h in c['hotels'] if h.get('coordinates')]
    return (sum(p['latitude'] for p in pts) / len(pts), sum(p['longitude'] for p in pts) / len(pts))

def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (*a, *b))
    x = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(x))

centres = {k: centre(v) for k, v in cat.items()}
cities = []
for c in dest:
    k = c['id']; v = cat[k]
    near = sorted((x for x in cat if x != k), key=lambda x: km(centres[k], centres[x]))[:8]
    cities.append({'id': k, 'slug': slug_of[k], 'city': v['city'], 'country': v['country'],
                   'cslug': slugify(v['country']),
                   'lat': round(centres[k][0], 4), 'lng': round(centres[k][1], 4),
                   'near': [slug_of[x] for x in near], 'pop': sum(int((h.get('booking') or {}).get('count') or 0) for h in v['hotels'])})
    v1 = slugify_v1(v['city']) if slug_of[k] == slugify(v['city']) else None
    if v1 and v1 != slug_of[k]: cities[-1]['alias'] = v1
(GEN / 'seo-data.json').write_text(json.dumps({'cities': cities}, ensure_ascii=False, separators=(',', ':')))
print('seo cities', len(cities), 'bytes', (GEN / 'seo-data.json').stat().st_size)
json.dump(slug_of, open('/tmp/slug_of.json', 'w'))

# ---------- 4. homepage upgrades ----------
MARK = 'seo-home-2026-09-21'
if MARK in home:
    print('home already upgraded'); raise SystemExit
SITE = 'https://www.top3hotels.com'
def js(v): return json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
def sub(old, new, count=1):
    global home
    assert old in home, old[:80]
    home = home.replace(old, new, count)

# 4a. drop the 4.5 MB inline catalogue; cities are fetched from /api/catalogue/<id> (~2 KB each)
home = re.sub(r'<script type="application/json" id="catalogue-[^"]+">.*?</script>', '', home, flags=re.S)
a = home.index('function readCatalogueCity(id){'); b = home.index('renderLoadedCity(id,announce);\n};') + len('renderLoadedCity(id,announce);\n};')
slugs = {k: v for k, v in slug_of.items() if k != v}
loader = r'''const SLUGS=__SLUGS__;
const cityPromises={};let deepLinked=false;
const fetchJSON=u=>fetch(u,{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();});
function loadCatalogueCity(id){
  if(HOTELS[id])return Promise.resolve();
  if(!cityPromises[id])cityPromises[id]=fetchJSON('/api/catalogue/'+encodeURIComponent(id)).then(data=>{
    if(!data||data.id!==id||!data.hotels||data.hotels.length!==3)throw Error('Invalid city catalogue');HOTELS[id]=data;
  }).catch(e=>{delete cityPromises[id];throw e;});
  return cityPromises[id];
}
function citySlug(id){return SLUGS[id]||id;}
function afterCity(id,announce){
  const c=destinationById(id);if(!c)return;const link=$('city-page-link');
  if(link){link.href='/'+citySlug(id);link.textContent='Open the '+c.city+' guide ↗';}
  if(announce||deepLinked){document.title='Best hotels in '+c.city+' — Budget, Best Value & Luxury | Top3Hotels';}
  if(announce){try{const u=new URL(location.href);u.searchParams.set('city',citySlug(id));history.replaceState(null,'',u.pathname+u.search+u.hash);}catch(e){}}
}
const renderLoadedCity=renderCity;
renderCity=function(id,announce=true){
  if(!destinationById(id))return;
  const selection=++catalogueSelection;
  if(HOTELS[id]){$('catalogue-status').hidden=true;renderLoadedCity(id,announce);afterCity(id,announce);return;}
  closeOptions();const c=destinationById(id);$('destination').value=c.city+', '+c.country;
  $('catalogue-status').hidden=false;$('catalogue-status').textContent='Finding the three best hotels in '+c.city+'…';
  loadCatalogueCity(id).then(()=>{if(selection!==catalogueSelection)return;$('catalogue-status').hidden=true;renderLoadedCity(id,announce);afterCity(id,announce);})
    .catch(()=>{if(selection!==catalogueSelection)return;$('catalogue-status').textContent='We couldn’t load '+c.city+'. Check your connection and try again.';});
};
// Warm the most-clicked cities once the page is idle.
(window.requestIdleCallback||(f=>setTimeout(f,1500)))(()=>{['paris','london','barcelona','tokyo','dubai','bali-indonesia'].forEach(id=>loadCatalogueCity(id).catch(()=>{}));});'''.replace('__SLUGS__', js(slugs))
home = home[:a] + loader + home[b:]

# 4b. deep links: /?city=<slug|id|name>&checkin=YYYY-MM-DD&checkout=YYYY-MM-DD
init = r'''(function(){
  let q;try{q=new URLSearchParams(location.search);}catch(e){q=new URLSearchParams();}
  const iso=/^\d{4}-\d{2}-\d{2}$/,ci=q.get('checkin')||'',co=q.get('checkout')||'';
  if(iso.test(ci)&&iso.test(co)&&co>ci){$('checkin').value=ci;$('checkout').value=co;}
  const want=(q.get('city')||q.get('q')||'').trim();let id=null;
  if(want){const w=want.toLowerCase(),n=normalize(want);
    const hit=DESTINATIONS.find(c=>c.id===w||citySlug(c.id)===w)||DESTINATIONS.find(c=>normalize(c.city)===n)||DESTINATIONS.find(c=>searchText.get(c.id).includes(n));
    if(hit)id=hit.id;}
  if(id&&id!=='rome'){deepLinked=true;renderCity(id,false);}else renderCity('rome',false);
  if($('checkin').value){try{validateDates();updateSearchLinks();document.querySelectorAll('.quote-change').forEach(n=>n.hidden=false);}catch(e){}}
})();'''
i = home.rindex("renderCity('rome',false);")
home = home[:i] + init + home[i + len("renderCity('rome',false);"):]

# 4b2. Enter picks the top suggestion straight away (1-second promise)
sub("else if(matches.length===1)renderCity(matches[0].id);","else if(matches.length)renderCity(matches[0].id);")

# 4b3. accessible names that start with the visible text
sub('aria-label="Find ${escapeHTML(h.name)} on Google Maps; opens in a new tab"','aria-label="${escapeHTML(h.name)}, ${escapeHTML(h.area)} · ${escapeHTML(data.city)}: open in Google Maps (new tab)"')
sub('aria-label="${escapeHTML(h.name)} on Google Maps"','aria-label="${i+1} ${escapeHTML(h.name)} on Google Maps"')

# 4b4. contrast + accessible names in the map list and mobile overview
sub('aria-label="${escapeHTML(h.name)}, ${escapeHTML(h.area)} · ${escapeHTML(data.city)}: open in Google Maps (new tab)"','')
# drop third-party gallery images that set cookies (hurts Best Practices)
m2 = re.search(r'const HOTELS=', home); hv, hend = json.JSONDecoder().raw_decode(home[m2.end():])
for cv in hv.values():
    for h in cv['hotels']:
        h['gallery'] = [g for g in h.get('gallery') or [] if 'onthebeach' not in (g.get('src') or '')]
home = home[:m2.end()] + js(hv) + home[m2.end() + hend:]

# 4c. head: title, description, social cards, structured data
TITLE = 'Top3Hotels — The best hotel in every city, picked in 1 second'
NCITY = f'{len(cities):,}'
DESC = f'Skip the endless lists. {NCITY} cities, 3 hotels each: one Budget, one Best Value, one Luxury. Real hotels, sourced guest scores and reference prices. Choose in 1 second.'
home = re.sub(r'<title>.*?</title>', '<title>' + TITLE + '</title>', home, count=1, flags=re.S)
home = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + DESC + '">', home, count=1)
home = re.sub(r'<meta (property|name)="(og|twitter):image" content="[^"]*">', '', home)
ld = [
    {'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Top3Hotels', 'url': SITE + '/',
     'description': DESC,
     'potentialAction': {'@type': 'SearchAction', 'target': {'@type': 'EntryPoint', 'urlTemplate': SITE + '/?city={search_term_string}'}, 'query-input': 'required name=search_term_string'}},
    {'@context': 'https://schema.org', '@type': 'Organization', 'name': 'Top3Hotels', 'url': SITE + '/', 'logo': SITE + '/og.png', 'slogan': '1 city. 3 hotels. Done.'},
]
headx = ('<meta name="robots" content="index,follow,max-image-preview:large">'
         '<meta property="og:site_name" content="Top3Hotels"><meta property="og:type" content="website">'
         f'<meta property="og:url" content="{SITE}/"><meta property="og:title" content="{TITLE}"><meta property="og:description" content="{DESC}">'
         f'<meta property="og:image" content="{SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
         f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{TITLE}"><meta name="twitter:description" content="{DESC}"><meta name="twitter:image" content="{SITE}/og.png">'
         '<link rel="icon" href="/favicon.ico"><link rel="preconnect" href="https://cf.bstatic.com" crossorigin>'
         + ''.join('<script type="application/ld+json">' + js(x) + '</script>' for x in ld)
         + f'<meta name="top3hotels-seo" content="{MARK}">')
sub('</head>', headx + '</head>')

# 4d. copy: the promise in one line
sub('<div class="eyebrow">A SHORTLIST. NOT AN ENDLESS LIST.</div><h1 id="headline">1 city. 3 hotels. <em>Done.</em></h1><p>Three considered stays for your next trip. Budget, Best Value or Luxury.</p>',
    '<div class="eyebrow">1 CITY. 3 HOTELS. DONE.</div><h1 id="headline">The best hotel. The right price. <em>In 1 second.</em></h1><p>Skip the 500 listings. Every city gets one Budget, one Best Value and one Luxury pick, with the source, the guest score and a reference price.</p>')
sub('<span class="edition-badge">1,000 DESTINATIONS</span>', f'<a href="/destinations">All destinations</a><span class="edition-badge">{NCITY} DESTINATIONS</span>')
home = home.replace('<a class="logo" href="#"', '<a class="logo" href="/"')
sub('<p id="result-subtitle">Three real stays. See why each made the shortlist.</p>',
    '<p id="result-subtitle">Three real stays. See why each made the shortlist.</p><a id="city-page-link" class="city-page-link" href="/rome">Open the Rome guide ↗</a>')
sub('Real hotels. Prices and availability are confirmed on each hotel’s official website.',
    'Real hotels. Prices and availability are confirmed on the booking page.')

# 4e. crawlable directory of every city page
popular = ['paris', 'london', 'rome', 'barcelona', 'new-york', 'tokyo', 'dubai', 'bali', 'amsterdam', 'lisbon', 'madrid', 'istanbul',
           'bangkok', 'singapore', 'berlin', 'prague', 'vienna', 'florence', 'venice', 'milan', 'athens', 'seville', 'malaga', 'copenhagen']
by_slug = {c['slug']: c for c in cities}
pop = [by_slug[s] for s in popular if s in by_slug][:24]
groups = collections.defaultdict(list)
for c in cities: groups[(c['country'], c['cslug'])].append(c)
esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
dir_html = ('<section class="directory" id="destinations" aria-labelledby="dir-title"><div class="kicker">Every destination</div>'
            f'<h2 id="dir-title">{NCITY} cities. Three hotels in each.</h2>'
            '<ul class="dir-popular">' + ''.join(f'<li><a href="/{c["slug"]}">Best hotels in {esc(c["city"])}</a></li>' for c in pop) + '</ul>'
            f'<details class="dir-all"><summary>Browse all {NCITY} destinations by country</summary><div class="dir-countries">'
            + ''.join(f'<div><h3><a href="/country/{cs}">{esc(cn)}</a></h3><p>' + ' · '.join(f'<a href="/{c["slug"]}">{esc(c["city"])}</a>' for c in sorted(v, key=lambda x: x['city'])) + '</p></div>'
                      for (cn, cs), v in sorted(groups.items()))
            + '</div></details><p class="dir-more"><a href="/destinations">See every destination →</a></p></section>')
sub('</section></main><footer>', '</section>' + dir_html + '</main><footer>')

# 4f. one typographic system: serif display headings everywhere, system sans for UI
css = '''
/* seo-home 2026-09-21 */
.result-heading h2,#city-title{font:400 clamp(30px,3.4vw,40px)/1.1 Georgia,'Times New Roman',serif!important;letter-spacing:-1.2px!important;max-width:none!important}
.city-page-link{display:inline-flex;align-items:center;min-height:36px;font-size:13px;font-weight:600;color:#164982;margin-top:4px}
.edition-badge{white-space:nowrap}
.directory{margin:56px 0 8px;padding-top:34px;border-top:1px solid #e2e7ed}
.directory h2{font:400 clamp(28px,3.2vw,38px)/1.1 Georgia,serif;letter-spacing:-1.2px;margin:6px 0 18px}
.dir-popular{list-style:none;padding:0;margin:0 0 18px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0 18px}
.dir-popular a{display:block;padding:10px 0;border-bottom:1px solid #e2e7ed;color:#142d4e;text-decoration:none;font-size:14px}
.dir-popular a:hover{color:#d83b51}
.dir-all summary{cursor:pointer;font-weight:600;font-size:14px;min-height:44px;display:flex;align-items:center;color:#164982}
.dir-countries{columns:3 260px;column-gap:28px;font-size:13px;line-height:1.7}
.dir-countries>div{break-inside:avoid;margin:0 0 14px}.dir-countries h3{font:600 14px/1.3 system-ui,sans-serif;margin:0 0 2px}
.dir-countries a{color:#3d5169}.dir-more a{font-weight:600;font-size:14px}
/* readable, WCAG AA contrast for the small print */
.hero>.eyebrow,.eyebrow,.kicker,.popular>span,.snapshot-badge span,.snapshot-badge .trust-item,.decision-toolbar p,#listing-note,.disclosure,.card .category span,.hotel-stars span,.price-context,.price-note,.location-link small,footer span,footer a,.hero-foot{color:#4a5a6e!important}
.hero>.eyebrow,.kicker,.snapshot-badge span,.card .category span,.price-context,.price-note,#listing-note,.location-link small{font-size:11px!important}
.hotel-stars span,footer span,footer a{font-size:11px!important}
#cards:empty{min-height:600px}
.mobile-overview p,#mobile-shortlist small{color:#4a5a6e!important;font-size:11px!important}
@media (max-width:900px){#cards:empty{min-height:1400px}}
@media (max-width:700px){.hero h1{font-size:34px!important;max-width:none!important}.hero>p{display:none!important}.snapshot-badge{display:none!important}.popular{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none}.popular>span{display:none}.city-chip{flex:0 0 auto}}
'''
i = home.rindex('</style>', 0, home.index('</head>'))
home = home[:i] + css + home[i:]
home = home.replace('<meta name="top3hotels-release" content="inline-lazy-2026-09-20">', '<meta name="top3hotels-release" content="api-lazy-2026-09-21">')
(GEN / 'home.html').write_text(home)
print('home bytes', len(home.encode()))
