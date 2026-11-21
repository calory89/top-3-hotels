# Builds the compact data file (g/data in KV) used by the top3-live worker for the
# new page families. Input: catalogue dump (/api/catalogue/<id> for every city),
# seo-data cities, city-extras (sights) and the hotel-pages sitemap. No invented data.
import json,re,unicodedata,math,sys
IN=sys.argv[1] if len(sys.argv)>1 else 'in'
C=json.load(open(f'{IN}/cat_all.json')); S=json.load(open(f'{IN}/seo_cities.json')); CE=json.load(open(f'{IN}/city_extras.json'))
locs=set(re.findall(r'<loc>https://www\.top3hotels\.com/hotel/([^<]+)</loc>',open(f'{IN}/../smh.xml').read()))
def slug(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower().replace('&',' and ')
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
HLMAP=[('air condition','ac'),('family','family'),('parking','parking'),('pet','pets'),('spa','spa'),('wellness','spa'),('fitness','gym'),('gym','gym'),('pool','pool'),('breakfast','breakfast'),('beach','beach')]
def tagset(tags,hl,attrs):
    s=list(tags or [])
    for x in (hl or [])+(attrs or []):
        lx=x.lower()
        for k,v in HLMAP:
            if k in lx and v not in s: s.append(v)
    return s
CAT={'Budget':'b','Best Value':'v','Luxury':'l'}
out={'v':1,'built':'','cities':{}}
for sc in S:
    cid=sc['id']; c=C.get(cid)
    if not c or c.get('err'): continue
    picks={}
    for h in c['hotels']:
        k=CAT.get(h['category']); 
        if not k: continue
        b=h.get('booking') or {}; o=h.get('offer') or {}; ex=h.get('extras') or {}; co=h.get('coordinates') or {}
        u=(b.get('url') or '').split('?')[0]
        m=re.match(r'https://www\.booking\.com(/hotel/[a-z]{2}/[^/]+\.html)',u)
        hs=slug(h['name'])+'-'+sc['slug']
        g=[x.get('src') for x in (h.get('gallery') or []) if x.get('src')]
        picks[k]={'n':h['name'],'s':slug(h['name']),'hp':hs if hs in locs else None,'st':b.get('stars'),'stt':b.get('starsType'),
            'sc':b.get('score'),'rc':b.get('count'),'eur':o.get('nightly'),'ar':h.get('area'),'ad':h.get('address'),
            'la':co.get('latitude'),'lo':co.get('longitude'),'tg':tagset(ex.get('tags'),(h.get('evidence') or {}).get('highlights'),h.get('attributes')),'tgs':'x' if ex.get('tags') else 'h','loc':ex.get('loc'),
            'pr':(ex.get('pros') or [])[:2],'cn':(ex.get('cons') or [])[:1],'bk':m.group(1) if m else None,
            'hl':(h.get('evidence') or {}).get('highlights') or [], 'ph':g[0] if g else None,'ck':b.get('checked')}
    if len(picks)<3: continue
    sights=[{'n':x['name'],'la':x['lat'],'lo':x['lng']} for x in (CE.get(cid) or {}).get('sights',[]) if x.get('lat') is not None]
    out['cities'][sc['slug']]={'n':sc['city'],'co':sc['country'],'cs':sc['cslug'],'cc':sc.get('cc'),'la':sc['lat'],'lo':sc['lng'],'pop':sc.get('pop',0),
        'near':sc.get('near',[]),'sg':sights,'p':picks,'ref':[ (c['hotels'][0].get('offer') or {}).get('checkin'),(c['hotels'][0].get('offer') or {}).get('checkout')]}
MAJOR='''bangkok paris london dubai singapore new-york istanbul tokyo antalya seoul osaka phuket pattaya milan barcelona bali hong-kong rome prague amsterdam vienna madrid lisbon berlin munich florence venice athens budapest dublin-ireland edinburgh copenhagen stockholm oslo helsinki brussels zurich geneva warsaw krakow porto seville valencia-spain malaga nice lyon marseille hamburg frankfurt cologne naples bologna verona dubrovnik split-croatia zagreb ljubljana bratislava tallinn riga vilnius reykjavik sofia bucharest belgrade sarajevo tirana valletta nicosia limassol larnaca paphos thessaloniki heraklion rhodes corfu cancun mexico-city playa-del-carmen tulum los-angeles las-vegas miami orlando san-francisco chicago boston seattle new-orleans honolulu san-diego toronto montreal quebec-city sydney melbourne-australia brisbane perth gold-coast auckland queenstown cairns rio-de-janeiro sao-paulo buenos-aires lima cusco santiago bogota cartagena medellin cairo cape-town johannesburg nairobi zanzibar-city tel-aviv doha abu-dhabi muscat amman beirut new-delhi jaipur agra kathmandu colombo male hanoi ho-chi-minh-city da-nang hoi-an siem-reap phnom-penh chiang-mai manila taipei shanghai beijing guangzhou shenzhen kyoto hiroshima sapporo fukuoka nara busan jakarta yogyakarta ubud seminyak kuta tbilisi baku yerevan almaty salzburg innsbruck interlaken lucerne bern basel strasbourg bordeaux cannes bruges ghent antwerp rotterdam the-hague utrecht liverpool manchester glasgow bath york oxford cambridge belfast cardiff ibiza bilbao san-sebastian cordoba-spain toledo salamanca funchal faro lagos-portugal sintra cascais gdansk wroclaw poznan dresden leipzig nuremberg heidelberg dusseldorf stuttgart como sorrento amalfi palermo catania turin genoa pisa siena lucca bergen tromso gothenburg malmo aarhus odense aalborg billund'''.split()
out['top']=[s for s in dict.fromkeys(MAJOR) if s in out['cities']][:200]
import datetime; out['built']=datetime.date.today().isoformat()
json.dump(out,open('gdata.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(out['cities']), round(len(json.dumps(out,ensure_ascii=False,separators=(',',':')).encode())/1e6,2),'MB')
print(sum(1 for c in out['cities'].values() for p in c['p'].values() if p['hp']), 'picks with /hotel page')
print(sum(1 for c in out['cities'].values() for p in c['p'].values() if not p['bk']), 'picks without booking path')
