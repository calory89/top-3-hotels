"""Small generated datasets for the map, press page and airport-code search (run after build-seo/extras)."""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; GEN = ROOT / 'src' / 'generated'
d = json.loads((GEN / 'catalogue-packed.json').read_text()); S, K = d['dictionary']
def w(v):
    if isinstance(v, list):
        if v and v[0] == -1: return [w(x) for x in v[1:]]
        if v and v[0] == -2: return {k: w(v[i + 2]) for i, k in enumerate(K[v[1]])}
        return [w(x) for x in v]
    if isinstance(v, dict):
        if list(v) == ['s']: return S[v['s']]
        return {k: w(x) for k, x in v.items()}
    return v
LIVE = json.loads((GEN / 'live-prices.json').read_text()) if (GEN / 'live-prices.json').exists() else {}
mp = {}
for cid, raw in d['cities'].items():
    c = w(raw); vals = []
    for h in c['hotels']:
        n = (h.get('offer') or {}).get('nightly')
        pth = re.sub(r'^https://www\.booking\.com', '', ((h.get('booking') or {}).get('url') or '').split('?')[0]).replace('.html', '')
        lv = (LIVE.get(cid) or {}).get('hotels', {}).get(pth)
        if lv and lv.get('total'): n = round(lv['total'] / 2, 2)
        vals.append(n)
    mp[cid] = [vals[0] if vals else None, min([v for v in vals if v] or [0]) or None, 1 if cid in LIVE else 0]
(GEN / 'minprice.json').write_text(json.dumps(mp, separators=(',', ':')))
# airport codes → city id (verified against the catalogue ids)
ids = set(d['cities'])
seo = json.loads((GEN / 'seo-data.json').read_text())['cities']
slug2id = {}
for c in (seo if isinstance(seo, list) else seo.values()):
    if isinstance(c, dict): slug2id[c.get('slug')] = c.get('id')
IATA = {}
ap = json.loads((GEN / 'airports.json').read_text())
for k, a in (ap.items() if isinstance(ap, dict) else ap):
    for dest, codes in a['dest']:
        for code in re.findall(r'[A-Z]{3}', codes): IATA.setdefault(code.lower(), dest)
MAN = {'lhr':'london','lgw':'london','stn':'london','ltn':'london','lcy':'london','cdg':'paris','ory':'paris','fco':'rome','cia':'rome','bcn':'barcelona','ams':'amsterdam-netherlands','jfk':'new-york-unitedstates','lga':'new-york-unitedstates','ewr':'new-york-unitedstates','lis':'lisbon-portugal','cph':'copenhagen-denmark','dxb':'dubai','hnd':'tokyo','nrt':'tokyo','agp':'malaga-spain','prg':'prague-czechia','mad':'madrid-spain','ber':'berlin-germany','vie':'vienna-austria','bud':'budapest-hungary','ath':'athens-greece','dub':'dublin-ireland','edi':'edinburgh-unitedkingdom','mxp':'milan-italy','lin':'milan-italy','flr':'florence-italy','vce':'venice-italy','ist':'istanbul-trkiye','saw':'istanbul-trkiye','muc':'munich-germany','ham':'hamburg-germany','arn':'stockholm-sweden','osl':'oslo-norway','hel':'helsinki-finland','kef':'reykjavik-iceland','bru':'brussels-belgium','zrh':'zurich-switzerland','gva':'geneva-switzerland','krk':'krakow-poland','waw':'warsaw-poland','svq':'seville-spain','vlc':'valencia-spain','opo':'porto-portugal','pmi':'palma-spain','nce':'nice-france','sin':'singapore-singapore','bkk':'bangkok-thailand','dps':'bali-indonesia','hkg':'hong-kong-hongkong','syd':'sydney-australia','lax':'los-angeles-unitedstates','sfo':'san-francisco-unitedstates','mia':'miami-unitedstates','las':'las-vegas-unitedstates','ord':'chicago-unitedstates','yyz':'toronto-canada','mex':'mexico-city-mexico','cun':'cancun-mexico','gig':'rio-de-janeiro-brazil','eze':'buenos-aires-argentina','cpt':'cape-town-southafrica','aar':'aarhus-denmark','aal':'aalborg-denmark','bll':'billund-denmark','alc':'alicante-spain','ibz':'ibiza-spain','tfs':'tenerife-spain','lpa':'las-palmas-de-gran-canaria-spain','nap':'naples-italy','fra':'frankfurt-germany','ber ':'berlin-germany'}
for k, v in MAN.items(): IATA[k.strip()] = v
idx = json.loads((GEN / 'seo-data.json').read_text())
known = set()
def walk(o):
    if isinstance(o, dict):
        for kk in ('slug', 'id'):
            if isinstance(o.get(kk), str): known.add(o[kk])
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(idx); known |= ids
id2slug = {c['id']: c['slug'] for c in idx['cities']}
IATA = {k: id2slug.get(v, v) for k, v in IATA.items() if v in id2slug or v in set(id2slug.values())}
mp = {id2slug.get(k, k): v for k, v in mp.items()}
(GEN / 'minprice.json').write_text(json.dumps(mp, separators=(',', ':')))
(GEN / 'iata.json').write_text(json.dumps(IATA, separators=(',', ':')))
print('minprice', len(mp), 'iata', len(IATA))
