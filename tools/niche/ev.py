import json,re,collections,glob,unicodedata
from pickc import *
D=json.load(open('det.json'))
nk=lambda n:re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFD',n or '').encode('ascii','ignore').decode().lower()).strip()
OWN={}
for fam in('pools','gyms'):
    for f in glob.glob(f'/home/claude/top-3-hotels/data/{fam}/*.json'):
        j=json.load(open(f))
        for j in(j if isinstance(j,list) else [j]):
            if isinstance(j,dict):
                for h in (j.get('tiers') or {}).values():
                    if isinstance(h,dict) and h.get('hotel'): OWN.setdefault(nk(h['hotel']),[]).append((fam,j['slug'],h))
RX={'sauna':r'\bsauna','indoor':r'indoor (swimming )?pool|hallenbad','roof':r'roof ?top (swimming )?pool|pool.{0,25}roof|roof.{0,25}pool','tub':r'hot tub|jacuzzi|whirlpool','adults':r'adults?[- ]only|only adults|adults? \+?1[68]|1[68]\+','yoga':r'\byoga|pilates','thermal':r'thermal|hot spring|onsen|mineral (water|spring|pool)'}
def evid(f,i):
    d=D.get(i) or {};e=[]
    fac=' | '.join(x if isinstance(x,str) else (x or {}).get('name','') for x in d.get('fac',[]))
    cap=' | '.join(c[1] for c in d.get('caps',[]))
    if re.search(RX[f],fac,re.I): e.append('fac')
    if re.search(RX[f],cap,re.I): e.append('foto')
    if re.search(RX[f],d.get('name') or '',re.I): e.append('nombre')
    for fam,sl,h in OWN.get(nk(d.get('name')),[]):
        if re.search(RX[f],json.dumps({k:v for k,v in h.items() if k!='summary_es'}),re.I): e.append('propio')
    return sorted(set(e))
if __name__=='__main__':
    for f in RX:
        c=collections.Counter()
        F=json.load(open(f'f_{f}.json'));ids=set()
        for s in json.load(open(f'c_{f}.json')):
            for v in tiers(F,s)[0].values(): ids|={h[0] for h in v[:5]}
        for i in ids: c['+'.join(evid(f,i)) or 'nada']+=1
        print(f,len(ids),c.most_common(8))
    x=next(iter(D.values()));print(json.dumps(x)[:1800])
    cc=collections.Counter();[cc.update(c[1].lower() for c in d.get('caps',[])) for d in D.values()];print(cc.most_common(60));print([k for k in cc if re.search('sauna|yoga|roof|jacuzzi',k)][:40])
