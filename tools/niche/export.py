import json,re,urllib.request,concurrent.futures as cf,collections
O=json.load(open('niche.json'))
ROOM={'sauna':'lp655b60b3 lpcf495 lp1befc lpc7175 lp1ce9ed lp657e0194 lp656b5f9f lp41a0d lp2f627'.split(),'tub':'lpb9688 lp7c16a lp65798b86 lp44745 lp19e8da lp53c39 lp6574bfff lp65575214 lp655b60b3 lp47406 lp66995 lp855dc lp45bfa lpf87aa lp657fc31b lp4af99 lp656d83ab lp4a14d lp656369b7 lp6556f7b4 lp6554ec39 lp65644c25 lp1c6806 lp657ec75c lp4f2de lpc7175 lp656d44b1 lp4a8d1 lp56d46 lp6554cc3a lp2360d3 lp6eeeb lp4bee4 lp569d1 lp4ed91'.split()}
PRIV={'sauna':['lp54e21','lp6554f0d6','lp6554cd17','lp70ab8'],'tub':['lp6554f0d6','lp70ab8','lp8fb8f']}
FEE={'sauna':'lp29b34 lp4efe2 lp655456b7 lp79ca5 lp496d9'.split(),'indoor':'lp4c5b8 lp31091 lp6557b7f0 lp655b3d8f lp4c551'.split(),'tub':['lp38f6e','lp70ab8'],'thermal':['lp37b85','lp33cc0']}
FM=[('Sauna','sauna',r'^sauna'),('st','steam',r'^steam room'),('hm','hammam',r'hammam'),('ht','tub',r'^hot tub'),('ip','indoor',r'^indoor pool'),('rp','roof',r'^rooftop pool'),('op','outdoor',r'^outdoor pool'),('sp','spa',r'^spa'),('gy','gym',r'^fitness cent'),('ms','massage',r'massage'),('ho','hot',r'hot spring bath'),('yo','yoga',r'^yoga classes'),('ao','adults',r'^adults? only')]
us=sorted({u for P in O.values() for p in P.values() for x in p['picks'].values() for u in x['ph'] if u})
def hd(u):
    for m in('HEAD','GET'):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,method=m,headers={'User-Agent':'Mozilla/5.0'}),timeout=20);return r.status==200
        except Exception as e: err=e
    return False
with cf.ThreadPoolExecutor(20) as ex: OK=dict(zip(us,ex.map(hd,us)))
print('fotos',len(us),'vivas',sum(OK.values()))
R={}
for f,P in O.items():
    R[f]={}
    for s,p in P.items():
        q={}
        used=set()
        for t,x in p['picks'].items():
            ph=[u for u in x['ph'] if OK.get(u) and u not in used][:3]
            if not ph: print('SIN FOTO',f,s,x['n'])
            if not x['la']: print('SIN COORD',f,s,x['n'],x['i'])
            used|=set(ph);tg=[k for k,n in x['tg'].items() if n>=2 and k not in('inroom','fee')]
            if x['i'] in FEE.get(f,[]): tg=[k for k in tg if k!='free']+['fee']
            if 'warm' in tg and 'cold' in tg: tg=[k for k in tg if k not in('warm','cold')]
            if x['i'] in ROOM.get(f,[]): tg=['room']+tg
            elif x['i'] in PRIV.get(f,[]): tg=['priv']+tg
            n=re.sub(r'\s*-\s*(NO RESORT FEE|Official|SHA Plus)$','',x['n'])
            q[t]=dict(n=n,s=x['st'],r=x['r'],c=x['rc'],k=x['km'],g=[round(x['la'],5),round(x['lo'],5)] if x['la'] else None,a=(x['ad'] or '')[:90],p=ph,m=x['m'],o=x['of'],v=[x['seen'],x['seen']-x['neg']],t=tg,f=[k for _,k,r in FM if any(re.search(r,z,re.I) for z in x['fac'])],**({'b':x['bk']} if x['bk'] else {}))
        R[f][s]=dict(p=q,x=[[m['n'],m['st'],m['r'],m['rc'],m['km'],m['m'],m['of'],[round(m['la'],5),round(m['lo'],5)] if m['la'] else None,m['bk']] for m in p['more']])
json.dump(R,open('/home/claude/top-3-hotels/src/generated/niche.json','w'),ensure_ascii=False,separators=(',',':'))
import os;print(os.path.getsize('/home/claude/top-3-hotels/src/generated/niche.json')//1024,'KB')
