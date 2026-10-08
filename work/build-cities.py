"""Add new destinations to the catalogue from Booking.com search results (Apify voyager/booking-scraper datasets).

  python3 work/build-cities.py <dataset_id> [...]
Run FIRST, on the original home.html (before build-seo.py). Idempotent: cities already present are skipped.
Selection follows the existing rules: Budget = lowest eligible reference rate; Luxury = best-reviewed 5-star
(or a 4-star rated 8.5+ shown as upscale alternative); Best Value = best guest score at or below the sample median price.
"""
import json, re, sys, statistics, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / 'src' / 'generated'
AID = '2438770'
CI, CO = '2026-11-10', '2026-11-12'
NEW = {  # search query (as sent to Booking) -> (id, city, country)
    'Chania, Crete, Greece': ('chania-greece', 'Chania', 'Greece'),
    'Corfu Town, Greece': ('corfu-greece', 'Corfu', 'Greece'),
    'Zakynthos Town, Greece': ('zakynthos-greece', 'Zakynthos', 'Greece'),
    'Lefkada Town, Greece': ('lefkada-greece', 'Lefkada', 'Greece'),
    'Mytilene, Greece': ('mytilene-greece', 'Mytilene', 'Greece'),
    'Ioannina, Greece': ('ioannina-greece', 'Ioannina', 'Greece'),
    'Iasi, Romania': ('iasi-romania', 'Iași', 'Romania'),
    'Torshavn, Faroe Islands': ('torshavn-faroe-islands', 'Tórshavn', 'Faroe Islands'),
    'Ronne, Bornholm, Denmark': ('ronne-denmark', 'Rønne', 'Denmark'),
    'Nuuk, Greenland': ('nuuk-greenland', 'Nuuk', 'Greenland'),
    'Sälen, Sweden': ('salen-sweden', 'Sälen', 'Sweden'),
    'Salen, Sweden': ('salen-sweden', 'Sälen', 'Sweden'),
    'Billund, Denmark': ('billund-denmark', 'Billund', 'Denmark'),
}
ALIASES = {'ronne-denmark': ['Bornholm', 'Ronne'], 'mytilene-greece': ['Lesbos', 'Lesvos'], 'corfu-greece': ['Kerkyra'], 'zakynthos-greece': ['Zante'],
           'salen-sweden': ['Salen'], 'torshavn-faroe-islands': ['Torshavn', 'Faroe Islands'], 'iasi-romania': ['Iasi'], 'nuuk-greenland': ['Greenland'],
           'billund-denmark': ['Legoland', 'LEGO House'], 'chania-greece': ['Hania', 'Crete'], 'lefkada-greece': ['Lefkas']}
REPICK = {q: tuple(v) for q, v in json.loads((ROOT / 'work' / 'repick.json').read_text()).items()} if (ROOT / 'work' / 'repick.json').exists() else {}
KEEP = {'antalya-trkiye'}  # thin/odd central sample: keep the existing picks
REGION = {'Greece': 'Europe', 'Romania': 'Europe', 'Faroe Islands': 'Europe', 'Denmark': 'Europe', 'Greenland': 'North America', 'Sweden': 'Europe'}
TAGS = [('free parking', 'Free parking'), ('family rooms', 'Family rooms'), ('swimming pool', 'Swimming pool'), ('spa', 'Spa'),
        ('fitness', 'Gym'), ('restaurant', 'Restaurant'), ('free wifi', 'Free Wi-Fi'), ('air conditioning', 'Air conditioning'),
        ('terrace', 'Terrace'), ('pets allowed', 'Pets allowed'), ('beachfront', 'Beachfront'), ('airport shuttle', 'Airport shuttle')]

def items(ds):
    out, off = [], 0
    while True:
        cache = Path('/tmp') / f'apify-c2-{ds}-{off}.json'
        if cache.exists(): xs = json.loads(cache.read_text())
        else:
            xs = json.load(urllib.request.urlopen(f'https://api.apify.com/v2/datasets/{ds}/items?offset={off}&limit=300&clean=1&fields=startUrlOrQuery,hotelId,name,url,price,rating,reviews,stars,type,address,location,images,facilities,breakfast,categoryReviews,breadcrumbs', timeout=120))
            cache.write_text(json.dumps(xs))
        if not xs: break
        out += xs; off += len(xs)
        if len(xs) < 300: break
    return out

def clean_url(u):
    m = re.match(r'https://www\.booking\.com(/hotel/[a-z]{2}/[^.?]+)', u or '')
    return f'https://www.booking.com{m[1]}.html' if m else None

def facilities(x):
    names = ' | '.join((i.get('name') or '') for g in (x.get('facilities') or []) for i in (g.get('facilities') or [])).lower()
    names += ' | ' + ' | '.join((g.get('name') or '') for g in (x.get('facilities') or [])).lower()
    return [lab for k, lab in TAGS if k in names]

def money(n): return f'€{n:,.2f}'

def build(query, xs):
    cid, cname, country = NEW.get(query) or REPICK[query]
    cands = []
    for x in xs:
        u = clean_url(x.get('url'))
        if not u or not x.get('price') or not x.get('rating') or not x.get('reviews'): continue
        if (x.get('type') or 'hotel') not in ('hotel', 'resort', 'guest_house', 'bed_and_breakfast', 'apartment', 'inn', 'motel', 'hostel', 'lodge', 'aparthotel', 'holiday_park', 'villa', 'country_house', 'chalet'):
            continue
        loc = x.get('location') or {}
        try: lat, lng = float(loc.get('lat')), float(loc.get('lng'))
        except (TypeError, ValueError): continue
        imgs = [i for i in (x.get('images') or []) if 'bstatic.com' in i][:5]
        cands.append({'x': x, 'url': u, 'total': round(float(x['price']), 2), 'nightly': round(float(x['price']) / 2, 2),
                      'score': float(x['rating']), 'count': int(x['reviews']), 'stars': int(x.get('stars') or 0),
                      'lat': lat, 'lng': lng, 'imgs': imgs, 'fac': facilities(x)})
    seen = set(); cands = [c for c in cands if not (c['url'] in seen or seen.add(c['url']))]
    HOTELISH = {'hotel', 'resort', 'inn', 'guest_house', 'bed_and_breakfast', 'aparthotel', 'motel', 'lodge', 'country_house'}
    base = [c for c in cands if (c['x'].get('type') or 'hotel') in HOTELISH]
    APT = re.compile(r'\bapart(?:ment|amenty|amente|amentos|amenti)s?\b|\bflat\b|\bstudios?\b', re.I)
    base2 = [c for c in base if not APT.search(c['x'].get('name') or '')]
    if len([c for c in base2 if c['score'] >= 7.0]) >= 8: base = base2  # enough real hotels: leave apartments out
    if len([c for c in base if c['score'] >= 7.0]) < 3: base = cands  # too few hotels: allow apartments/holiday homes
    elig = [c for c in base if c['count'] >= 15 and c['score'] >= 7.0] or [c for c in base if c['score'] >= 6.5] or base
    if len(elig) < 3: raise SystemExit(f'{query}: only {len(elig)} eligible hotels')
    conf = lambda c: (c['score'] * c['count'] + 8.0 * 50) / (c['count'] + 50)  # review-confidence (Bayesian)
    med = statistics.median(c['nightly'] for c in elig)
    thr = 8.0 if len(elig) >= 25 else 7.5
    budget = min((c for c in elig if c['score'] >= thr), key=lambda c: c['nightly'], default=None) or min(elig, key=lambda c: c['nightly'])
    rest = [c for c in elig if c is not budget]
    five = [c for c in rest if c['stars'] == 5 and c['score'] >= 8.0]
    four = [c for c in rest if c['stars'] == 4 and c['score'] >= 8.5]
    if five or four:
        lux = max(five or four, key=conf); lux_kind = 'five' if five else 'four'
    else:  # no upscale hotel qualifies: the most premium well-rated stay (stars, then price)
        lux = max([c for c in rest if c['score'] >= 8.0] or rest, key=lambda c: (c['stars'], c['nightly'])); lux_kind = 'top'
    rest = [c for c in rest if c is not lux]
    under = [c for c in rest if budget['nightly'] <= c['nightly'] <= max(lux['nightly'], budget['nightly']) and c['nightly'] <= max(med * 1.15, budget['nightly'] * 1.2)] or rest
    value = max(under, key=lambda c: (round(conf(c), 2), -c['nightly']))
    ranks = {id(c): i + 1 for i, c in enumerate(sorted(elig, key=lambda c: -c['score']))}
    n = len(cands); checked_long, checked_short = '8 October 2026', '8 Oct 2026'
    def hotel(c, cat):
        x = c['x']; addr = (x.get('address') or {}).get('full') or ''
        parts = [x.strip() for x in addr.split(',') if x.strip()]
        cityn = ((x.get('address') or {}).get('city') or cname).lower()
        cand_area = [x2 for x2 in parts[1:] if not re.search(r'\d', x2) and x2.lower() not in (cityn, cname.lower(), country.lower()) and len(x2) < 40]
        crumbs = [b.get('name') or '' for b in (x.get('breadcrumbs') or [])][2:-1]
        district = crumbs[-1] if len(crumbs) >= 4 and crumbs[-1].lower() not in (cityn, cname.lower(), country.lower()) else ''
        area = district or (cand_area[0] if cand_area else (parts[0] if parts and not re.search(r'\d', parts[0]) else cname))
        area = area.replace(' Borough', '')
        pct = round(abs(c['nightly'] - med) / med * 100) if med else 0
        rel = f"{pct}% {'below' if c['nightly'] < med else 'above'} the median" if pct else 'at the median'
        hl = c['fac'][:5]
        if cat == 'Budget':
            tag, reason = 'Spend thoughtfully.', f'The lowest reference rate among the eligible hotels in our {n}-hotel sample.'
            short = 'Lowest eligible reference rate' + (' · ' + ', '.join(h.lower() for h in hl[:2]) if hl else '') + '.'
            why = f'Budget choice: {money(c["nightly"])} per night was the lowest eligible reference price after reserving the upscale choice.'
        elif cat == 'Best Value':
            tag, reason = 'A considered balance.', f'A balance of guest feedback and reference price within our {n}-hotel sample.'
            short = f'{c["score"]:.1f}/10 with a balanced reference price' + (' · ' + ', '.join(h.lower() for h in hl[:2]) if hl else '') + '.'
            why = f'Best Value choice: the strongest review-confidence score at or near the sample median price ({money(med)}/night).'
        else:
            tag = 'Make it exceptional.'
            reason = {'five': 'A 5-star stay with the strongest review-confidence score among the eligible upscale options.',
                      'four': 'No 5-star hotel qualified, so this is the best-reviewed 4-star stay (8.5+), shown as an upscale alternative.',
                      'top': 'The highest-rated, best-equipped stay in our sample; there is no 5-star hotel here.'}[lux_kind]
            short = ('Five-star stay' if c['stars'] == 5 else 'Highest-rated upscale option') + (' · ' + ', '.join(h.lower() for h in hl[:2]) if hl else '') + '.'
            why = 'Luxury choice: ' + reason
        b = f'{c["url"]}?aid={AID}&checkin={CI}&checkout={CO}&no_rooms=1&group_adults=2&selected_currency=EUR'
        return {
            'id': int(x.get('hotelId') or 0) or abs(hash(c['url'])) % 10**7, 'name': x['name'], 'category': cat, 'tag': tag,
            'area': area, 'address': addr, 'coordinates': {'latitude': c['lat'], 'longitude': c['lng']}, 'url': None,
            'reason': reason, 'attributes': hl[:3], 'checked': checked_long,
            'gallery': [{'src': i, 'source': c['url'], 'credit': 'www.booking.com', 'imageUrl': i, 'rights': 'Booking.com property photo'} for i in c['imgs']],
            'booking': {'score': c['score'], 'count': c['count'], 'stars': c['stars'], 'starsType': 'official' if c['stars'] else 'unrated',
                        'source': b, 'url': b, 'checked': checked_short, 'mode': 'provider_snapshot'},
            'offer': {'total': c['total'], 'nightly': c['nightly'], 'currency': 'EUR', 'checkin': CI, 'checkout': CO, 'adults': 2, 'rooms': 1,
                      'market': 'dk', 'checked': '2026-10-08'},
            'candidateCount': n, 'selectionStatus': 'provider_sample_selection',
            'evidence': {'shortReason': short,
                         'reasons': [f'Guest feedback: {c["score"]:.1f}/10 from {c["count"]:,} guest reviews; review-score position {ranks[id(c)]} of {len(elig)} eligible properties in the provider sample.',
                                     why, f'Price context: {money(c["nightly"])}/night versus a sample median of {money(med)}/night ({rel}).',
                                     f'Location: {cname}. Address: {addr}. Walking times are straight-line estimates.',
                                     'Useful facilities listed by the property: ' + (', '.join(hl) if hl else 'see the property page') + '. Availability, opening times and any fees must be checked for your dates.'],
                         'highlights': hl, 'reviewRank': ranks[id(c)], 'sampleMedianNightly': round(med, 2),
                         'tradeoffs': ['Prices refer to 10–12 Nov 2026, two adults and one room; they are not live quotes.',
                                       'Room size, noise, renovation condition, breakfast inclusion and cancellation terms have not been assessed.'],
                         'locationCity': cname},
        }
    return cid, {'id': cid, 'city': cname, 'country': country, 'curated': True,
                 'hotels': [hotel(budget, 'Budget'), hotel(value, 'Best Value'), hotel(lux, 'Luxury')]}

# ---- packing helpers (same dictionary format as the original catalogue) ----
P = json.loads((GEN / 'catalogue-packed.json').read_text()); S, SC = P['dictionary']
def pack(v):
    if isinstance(v, dict):
        keys = list(v)
        try: sid = SC.index(keys)
        except ValueError: SC.append(keys); sid = len(SC) - 1
        return [-2, sid] + [pack(v[k]) for k in keys]
    if isinstance(v, list): return [-1] + [pack(x) for x in v]
    return v

home_p = GEN / 'home.html'; home = home_p.read_text()
m = re.search(r'const DESTINATIONS=', home); dest, dend = json.JSONDecoder().raw_decode(home[m.end():])
have = {d['id'] for d in dest}
by_q = {}
for ds in sys.argv[1:]:
    for x in items(ds):
        q = x.get('startUrlOrQuery') or ''
        if q in NEW: by_q.setdefault(NEW[q][0], (q, []))[1].append(x)
        elif q in REPICK: by_q.setdefault(REPICK[q][0], (q, []))[1].append(x)
added = []; repicked = []
for cid, (q, xs) in by_q.items():
    if q in REPICK:  # existing destination: re-pick the three from a larger, central sample
        if cid not in P['cities'] or len(xs) < 15 or cid in KEEP: print('repick skipped', cid, len(xs)); continue
        try: _, rec = build(q, xs)
        except SystemExit as e: print('skip', e); continue
        old = P['cities'][cid]; rec['city'] = old[2 + SC[old[1]].index('city')] if isinstance(old[2 + SC[old[1]].index('city')], str) else rec['city']
        P['cities'][cid] = pack(rec); repicked.append(cid)
        print('repick', cid, ' | '.join(f"{h['category']}: {h['name']} {h['booking']['score']} €{h['offer']['nightly']:.0f}" for h in rec['hotels']))
        continue
    if cid in have or cid in P['cities']: continue
    try: cid, rec = build(q, xs)
    except SystemExit as e: print('skip', e); continue
    P['cities'][cid] = pack(rec); have.add(cid); added.append(cid)
    dest.append({'id': cid, 'city': rec['city'], 'country': rec['country'], 'region': REGION.get(rec['country'], 'Europe'), 'aliases': ALIASES.get(cid, []), 'curated': True})
    print(cid, ' | '.join(f"{h['category']}: {h['name']} {h['booking']['score']} €{h['offer']['nightly']:.0f}" for h in rec['hotels']))
if added or repicked:
    (GEN / 'catalogue-packed.json').write_text(json.dumps(P, ensure_ascii=False, separators=(',', ':')))
    home = home[:m.end()] + json.dumps(dest, ensure_ascii=False, separators=(',', ':')) + home[m.end() + dend:]
    home_p.write_text(home)
print('added', len(added), 'repicked', len(repicked), 'total', len(dest))
