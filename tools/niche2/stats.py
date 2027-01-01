import json
from pick2 import *
from dem import nm
def H(s,st=3): return [NX[h[0]] for h in B[s] if h[0] in NX and NX[h[0]]['rooms'] and NX[h[0]]['st']>=st]
bath=lambda d:bool(re.search('hot spring|public bath|open-air bath',' | '.join(d['fac']),re.I))
ban=lambda d:bool(re.search('may not be permitted',str(d['info'].get('tattoo',''))))
CC=[s for s in B if s.startswith('c:') and s!='c:giza']+['tokyo','kyoto','osaka']
RS=[s for s in P if P[s][3]=='R']
def share(t,S):
    o=[]
    for s in S:
        L=H(s)
        if len(L)>=40: n=sum(bool(ev(t,d)) for d in L);o.append((s.replace('c:',''),nm(s)[0],nm(s)[1],n,len(L),round(100*n/len(L))))
    return sorted(o,key=lambda z:-z[5])
O={'total':len(NX)}
jp={d['id']:d for d in NX.values() if d['cc']=='jp'};b=[d for d in jp.values() if bath(d)]
O['tat']=dict(n=len(b),ban=sum(map(ban,b)),ry=[sum(d['ty']=='Ryokans' for d in b),sum(d['ty']=='Ryokans' and ban(d) for d in b)],ho=[sum(d['ty']=='Hotels' for d in b),sum(d['ty']=='Hotels' and ban(d) for d in b)],priv=sum(bool(rn(d,BATH,BATHX)) for d in b if ban(d)),rows=[])
for s in P:
    if P[s][3]=='J':
        L=[NX[h[0]] for h in B[s] if h[0] in NX and bath(NX[h[0]])];O['tat']['rows'].append((s,P[s][0],P[s][1],len(L),sum(map(ban,L))))
on=[d for d in jp.values() if rn(d,BATH,BATHX)];O['ons']=dict(n=len(on),hs=sum(any(re.search('hot spring|onsen',n,re.I) for n in rn(d,BATH,BATHX)) for d in on))
for t in('fam5','balcony','kitchen'): O[t]=share(t,CC)
for t in('swimup','privpool','slides'): O[t]=share(t,RS)
O['heat']=[]
for s in('tenerife','gran-canaria','lanzarote','fuerteventura','madeira','algarve','mallorca','costa-del-sol','benidorm','malta'):
    L=[d for d in H(s) if re.search('outdoor pool|swimming pool',' '.join(d['fac']),re.I)];hp=[d for d in L if re.search('heated pool',' '.join(d['fac']),re.I)];w=c_=0
    for d in hp:
        for x in d['x'].get('heated',[]):
            if re.search(r'pool|piscin|schwimm|basen',x[1],re.I):
                if re.search(r'cold|freez|not heated|n.t heated|unheated|kalt|fr[ií]a|froid|helad|chilly',x[1],re.I): c_+=1
                else: w+=1
    O['heat'].append((s,P[s][0],P[s][1],len(L),len(hp),w,c_))
sw=[d for d in NX.values() if ev('swimup',d)];O['sw']=[len(sw),sum(bool(ev('privpool',d)) for d in sw)]
pd=[]
for d in NX.values():
    X=d['x'].get('padel',[])
    if d['st']>=3 and d['av']>=8 and len(X)>=4 and sum(x[0] for x in X)/len(X)<.5: pd.append((d['name'],d['cy'],d['cc'],d['st'],round(d['av'],1),d['rc'],d['c']['padel'],d['ns'],d['la'],d['lo'],d['id'],[x[1][:110] for x in X[:4]]))
O['padel']=sorted(pd,key=lambda z:(-z[6],-z[4]))
json.dump(O,open('stats.json','w'),ensure_ascii=False);print(len(pd));[print(z[0],z[1],z[2],z[6],z[11][:3]) for z in O['padel']]
