import json,re,collections,math
from pickc import *;from ev import OWN,nk,D as DET
RV=json.load(open('rv.json'))
K={'sauna':'sauna','indoor':'pool','roof':'pool','tub':'tub','yoga':'yoga','adults':'adults','thermal':'thermal'}
MIN={'sauna':2,'indoor':4,'roof':4,'tub':2,'yoga':1,'adults':1,'thermal':2}
NO=re.compile(r'\b(no|not a|kein\w*|sin|pas de|senza|without|lack of|missing|geen|bez)\b.{0,18}(saun|pool|piscin|schwimm|jacu|hot ?tub|whirl|yoga)|(saun|pool|piscin|schwimm|jacu|hot ?tub|whirl)\w*.{0,25}(closed|geschlossen|cerrad|ferm[ée]|chius|broken|not working|out of order|defekt|renovat|unavailable|nieczynn)',re.I)
OPP={'sauna':r'(ladies|women|mixed|gemischt|nud|naked|textil)'}
def info(f,i):
    r=RV.get(i);k=K[f]
    if not r: return None
    X=r['x'].get(k,[]);n=r['c'].get(k,0);neg=sum(x[0] for x in X);no=sum(bool(NO.search(x[1])) for x in X)
    return dict(n=n,tot=r['n'],neg=neg,seen=len(X),no=no,X=X)
EXC={('sauna','lp5bb4c'),('indoor','lp18dad4'),('yoga','lp4fcc2')} # read by hand: guests say it is not there or not working, or the mention is too weak
def ok(f,h):
    if (f,h[0]) in EXC: return None
    a=info(f,h[0])
    if not a: return None
    own=[x for x in OWN.get(nk(h[1]),[])]
    nm=bool(re.search(r'adults? only|only adults',h[1],re.I)) if f=='adults' else False
    if a['n']<MIN[f] and not nm: return None
    if re.search(r'female only|women only|men only|gay',h[1],re.I): return None
    if f=='adults' and not nm and a['n']<2: return None
    if a['no']>=2 or (a['seen'] and a['neg']/a['seen']>.6): return None
    return a
def best(f,s):
    F=FF[f];t,_=tiers(F,s);o={}
    for k,v in t.items():
        c=[(sc(h)+.12*math.log1p(a['n'])-.5*(a['neg']/max(1,a['seen'])),h,a) for h in v[:9] if (a:=ok(f,h))]
        if c: o[k]=max(c,key=lambda z:z[0])[1:]
    return o
FF={f:json.load(open(f'f_{f}.json')) for f in K}
# 1-Jan-2027: the LiteAPI hotel rating is rounded up (KPM Berlin: 10 against a real 9.34). Use the average of the latest reviews instead.
for f in FF:
    for c,L in FF[f].items():
        N=[]
        for h in L:
            r=RV.get(h[0]) or {}
            if r.get('ns',0)>=10: h=list(h);h[3]=round(r['av'],1);N.append(h)
        FF[f][c]=N
if __name__=='__main__':
    r=collections.Counter(h[3] for v in FF['sauna'].values() for h in v);print(sorted(r.items())[-14:])
    for f in K:
        R=[(s,best(f,s)) for s in json.load(open(f'c_{f}.json'))]
        full=[s for s,b in R if len(b)==3];print(f,'completas',len(full),'de',len(R),full[:60])
    for s in('helsinki','vienna'):
        for k,(h,a) in best('sauna',s).items(): print(s,k,h[:6],a['n'],a['neg'],a['no'],[x[1] for x in a['X'][:5]])
