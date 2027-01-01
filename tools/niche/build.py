import json,re,collections,sys
from sel import *
T={
'inroom':r'(saun\w*|jacu\w+|hot ?tub|whirlpool|hidromasaje|idromassaggio)[^.]{0,30}(in (the|our|my|your) (hotel )?(room|suite|bath)|in-?room|im (hotel)?zimmer|en (la|nuestra|mi) (habitaci|suite)|in camera|dans (la|notre) (chambre|suite)|no quarto)|(room|suite|zimmer|habitaci[oó]n|chambre|camera|quarto)[^.]{0,25}(with|mit|con|avec|com|had|has|incl\w*)[^.]{0,25}(saun|jacu|hot ?tub|whirl|hidromasaje|idromass)|private (saun|jacu|hot ?tub)|jacuzzi privad|own (saun|jacu|hot ?tub)|eigene\w* (saun|whirl)',
'fee':r'extra (charge|cost|fee|pay)|additional (charge|cost|fee)|surcharge|\bfee\b|pay (extra|for)|paid extra|aufpreis|kostenpflichtig|gegen gebühr|de pago|coste (extra|adicional)|payant|a pagamento|not (included|free)|nicht inklusive|supplement',
'free':r'free (access|use|of charge|entry|sauna|pool|spa)|included|kostenlos|gratis|inklusive|incluid|gratuit|incluso|compresa|complimentary',
'book':r'(book|reserv|slot|appointment|timeslot|réserver|prenot|buchen|anmeld)',
'small':r'\b(small|tiny|little|klein\w*|pequeñ\w*|petit\w*|piccol\w*|pequen\w*|compact)\b',
'view':r'\b(views?|ausblick|aussicht|vistas?|vue|panoram\w*|skyline|blick)\b',
'cold':r'\b(cold|kalt\w*|fr[ií]a|froid\w*|fredd\w*|freezing|chilly|not heated|unheated|lukewarm|helad\w*)\b',
'warm':r'\b(warm\w*|heated|caliente|chaud\w*|calda|climatizad\w*|beheizt\w*)\b',
'busy':r'\b(crowded|busy|überfüllt|voll|full of people|abarrotad\w*|bondé\w*|affollat\w*|lleno)\b',
'clean':r'\b(clean|sauber\w*|limpi\w*|propre|pulit\w*)\b'}
T={k:re.compile(v,re.I) for k,v in T.items()}
CAPN={'sauna':42,'tub':30,'roof':30,'indoor':22,'yoga':9,'adults':10,'thermal':8}
BK={}
for n,L in OWN.items():
    for _,sl,h in L:
        if re.match(r'https://www\.booking\.com/hotel/',h.get('bookingUrl') or ''): BK.setdefault(n,h['bookingUrl'].split('?')[0])
cat=json.load(open('/home/claude/top-3-hotels/src/generated/catalogue-packed.json'))
def walk(x):
    if isinstance(x,list):
        if len(x)>6 and isinstance(x[3] if len(x)>3 else None,str):
            m=re.search(r'https://www\.booking\.com/hotel/[a-z]{2}/[^"?]+\.html',json.dumps(x))
            if m and isinstance(x[2],int): BK.setdefault(nk(x[3]),m[0])
        for y in x: walk(y)
for v in cat['cities'].values(): walk(v)
def tags(f,a):
    o={}
    for k,r in T.items():
        if k=='inroom' and f not in('sauna','tub'): continue
        kw={'sauna':r'saun','tub':r'hot ?tub|jacu|whirl|hidromas|idromas','yoga':r'yoga','thermal':r'therm|terme|onsen|spring|bath','adults':r'adult'}.get(f,r'pool|piscin|schwimm|basen|zwemb')
        n=sum(bool(r.search(x[1])) if k=='inroom' else any(abs(m.start()-q.start())<45 for m in r.finditer(x[1]) for q in re.finditer(kw,x[1],re.I)) for x in a['X'])
        if n: o[k]=n
    return o
CP={'indoor':r'indoor pool|swimming pool','roof':r'swimming pool|roof','tub':r'jacuzzi|hot tub|spa','sauna':r'sauna|spa\b|wellness','yoga':r'yoga|garden|spa|swimming','adults':r'swimming pool|building','thermal':r'thermal|spa|swimming pool|onsen'}
def hot(f,h,a):
    d=DET.get(h[0]) or {};ph=d.get('photos') or [h[6]]
    c=[u for u,t in d.get('caps',[]) if u and re.search(CP[f],t,re.I)][:2]
    L=list(dict.fromkeys(c+ph))[:5]
    fac=[x if isinstance(x,str) else x.get('name','') for x in d.get('fac',[])]
    return dict(i=h[0],n=h[1].strip(),st=h[2],r=h[3],rc=h[4],km=h[5],la=d.get('la'),lo=d.get('lo'),ad=d.get('ad'),ph=L,cap=bool(c),m=a['n'],of=a['tot'],neg=a['neg'],seen=a['seen'],tg=tags(f,a),fac=fac,bk=BK.get(nk(h[1])))
if __name__=='__main__':
    O={}
    for f in K:
        P={}
        for s in json.load(open(f'c_{f}.json')):
            b=best(f,s)
            if len(b)<3: continue
            pk={k:hot(f,*v) for k,v in b.items()};used={v['i'] for v in pk.values()}
            more=[]
            for k,v in tiers(FF[f],s)[0].items():
                for h in v[:9]:
                    if h[0] not in used and (a:=ok(f,h)): more.append((sc(h),hot(f,h,a)))
            more=[{k:m[k] for k in('i','n','st','r','rc','km','m','of','la','lo','bk')} for _,m in sorted(more,key=lambda z:-z[0])[:4]]
            if f=='yoga' and sum(v['m']>=2 for v in pk.values())<2: continue
            P[s]={'picks':pk,'more':more}
            if len(P)>=CAPN[f]: break
        O[f]=P
    json.dump(O,open('niche.json','w'),ensure_ascii=False)
    for f,P in O.items():
        h=[x for p in P.values() for x in p['picks'].values()];print(f,len(P),'hoteles',len(h),'con enlace directo',sum(bool(x['bk']) for x in h),'foto temática',sum(x['cap'] for x in h),collections.Counter(k for x in h for k in x['tg']))
