import json,re,collections,urllib.request,concurrent.futures as cf,math
from pick2 import *
from dem import nm,T   # (dem re-runs only missing keys)
DEM=json.load(open('dem.json'));VOL=json.load(open('vol.json'))
BAD={'tattoo':{'Rihga Gran Kyoto','First Cabin Nishi Umeda','Beppu Nagomitsuki','APA Hotel Sapporo Odori Ekimae Minami','Odakyu Hotel de Yama','LiVEMAX RESORT Kusatsu Onsen','Kojohama Onsen Hotel','Trust Hotel','Miyajima Morinoyado','Anshin oyado Tokyo Man Shinjuku','Y\'s CABIN&HOTEL Naha Kokusai Street','Kuretake Inn Osaka Midousuji Hommachi'}}
PAR={'spain':('Spain','España','es'),'canary-islands':('the Canary Islands','Canarias','es'),'greece':('Greece','Grecia','gr'),'turkey':('Turkey','Turquía','tr'),'egypt':('Egypt','Egipto','eg'),'cyprus':('Cyprus','Chipre','cy'),'mexico':('Mexico','México','mx'),'thailand':('Thailand','Tailandia','th'),'japan':('Japan','Japón','jp')}
CAN=['tenerife','gran-canaria','lanzarote','fuerteventura']
VW={'balcony':'hotels with balcony in {}','kitchen':'hotels with kitchen in {}','privpool':'{} hotels with private pool','swimup':'swim up rooms {}','tattoo':'tattoo friendly onsen {}','slides':'hotel con toboganes en {}','heated':'hotels with heated pools in {}'}
def demand(t,s):
    a=DEM.get(f'{t}|{s}|en',0);b=DEM.get(f'{t}|{s}|es',0)
    if t=='fam5': a+=DEM.get(f'fam5b|{s}|en',0);b+=DEM.get(f'fam5b|{s}|es',0)
    if s=='c:york': a=b=0
    v=VOL.get(VW.get(t,'-').format(nm(s)[0].lower()),0) or VOL.get(VW.get(t,'-').format(nm(s)[1].lower()),0)
    return a+b,v
CAPS={'swimup':r'pool|room','onsen':r'hot spring|bath|onsen','tattoo':r'hot spring|public bath|open air|onsen','slides':r'slide|water park|aqua','heated':r'swimming pool|pool','privpool':r'pool','balcony':r'balcon|terrace','kitchen':r'kitchen','fam5':r'room|bed','lazy':r'pool','view':r'view|landmark|city view|bird'}
def clean(n):
    n=re.sub(r'\s+',' ',n).strip(' -,')
    if n.isupper() and len(n)>6: n=n.title()
    return n if len(n)<=78 else n[:75].rsplit(' ',1)[0]+'...'
def near(s,d,kind):
    best=min(((km(d['la'],d['lo'],*p),x) for x in P if P[x][3]==kind for p in P[x][4]),default=(0,s)) if d['la'] else (0,s);return best[1]
def ent(t,z,s):
    sc_,d,e,h=z
    c=[u for u,cap in d.get('caps',[]) if re.search(CAPS[t],cap,re.I)][:3]
    ph=[u for u in dict.fromkeys(c+d['photos'] if t=='view' else d['photos'][:1]+c[:1]+d['photos'][1:]+c) if u and 'static.cupid.travel/hotels/' in u][:8]
    rooms=[clean(x) for x in e.get('rooms',[])];rooms=list(dict.fromkeys(rooms))
    o=dict(n=re.sub(r'\s*-\s*(NO RESORT FEE|Official|SHA Plus|SHA Extra Plus)$','',d['name']).strip(),s=d['st'],r=round(d['av'],1),c=d['rc'],o=d['ns'],g=[round(d['la'],5),round(d['lo'],5)] if d['la'] else None,a=d['ad'],cy=d['cy'],p=ph,rm=rooms[:4],rn=len(rooms),m=e.get('m',0),_i=d['id'],_t=tier(d))
    for k in('q','pr','park','warm','cold','tot','wash','mx','sz'):
        if e.get(k) not in(None,False): o[k]=e[k]
    if s.startswith('c:') or (s in P and P[s][3]=='J'): o['k']=h[5]
    b=BK.get(nk(d['name']))
    if b: o['b']=b
    return o
def pick3(L):
    pk={}
    M=[z for z in L if z[2].get('q')!='private'] or L
    for z in (L if len(M)<3 else M):
        pk.setdefault(tier(z[1]),z)
    if len(M)<3: pk={k:next((m for m in M if tier(m[1])==k),v) for k,v in pk.items()}
    R=[pk[k] for k in('standard','luxury','budget') if k in pk]
    for z in L:
        if len(R)>=3: break
        if z not in R: R.append(z)
    return R[:3]
R=collections.OrderedDict();DROP=[]
def add(t,key,L,s):
    L=[z for z in L if z[1]['name'] not in BAD.get(t,())]
    if len(L)<3: return False
    pk=pick3(L);ids={z[1]['id'] for z in pk};names={z[1]['name'] for z in pk}
    if len(names)<3: return False
    more=[z for z in L if z[1]['id'] not in ids and z[1]['name'] not in names][:5]
    ms=[]
    for z in more:
        e=ent(t,z,s);ms.append([e['n'],e['s'],e['r'],e['c'],(e['rm'] or [''])[0],e.get('q') or (e.get('mx') if t=='fam5' else e['m']),e['g'],e['cy']])
    R.setdefault(t,{})[key]=dict(p=[ent(t,z,s) for z in pk],x=ms,n=len(L));return True
for t,S in T.items():
    for s in S:
        L=choose(t,s)
        if s in P and P[s][3]=='J': L=[z for z in L if near(s,z[1],'J')==s]
        d,v=demand(t,s);need=3 if (v>=90 or d>=5) else 4
        ok=(d>=2 or v>=50 or (t in('tattoo','onsen') and d>=1)) and len(L)>=need
        if not ok or not add(t,s.replace('c:',''),L,s): DROP.append((t,s,len(L),d,v))
for s in('las-vegas','orlando'): add('lazy',s,choose('lazy',s),s)
for s,V in VIEW.items():
    if s in B:
        for v in V:
            L=choose('view',s,v[3],v[4],8)
            if len(L)>=4: add('view',v[0],L,s) and R['view'][v[0]].update(city=s.replace('c:',''),en=v[1],es=v[2])
# country pages
for t in('swimup','slides','heated','privpool'):
    for par in PAR:
        if par=='japan': continue
        ch=[s for s in P if s in R.get(t,{}) and (s in CAN if par=='canary-islands' else P[s][5]==par)]
        if len(ch)<2: continue
        seen=set();L=[]
        for s in ch:
            for z in choose(t,s):
                if z[1]['id'] not in seen: seen.add(z[1]['id']);L.append(z)
        L.sort(key=lambda z:-z[0]);add(t,par,L,'-') and R[t][par].update(ch=ch)
for t in('onsen','tattoo'):
    ch=[s for s in P if s in R[t]];seen=set();L=[]
    for s in ch:
        for z in choose(t,s):
            if z[1]['name'] in BAD['tattoo']: continue
            if z[1]['id'] not in seen and (t!='tattoo' or z[2]['q']=='ok'): seen.add(z[1]['id']);L.append(z)
    L.sort(key=lambda z:-z[0]);add(t,'japan',L,'-');R[t]['japan']['ch']=ch
us=sorted({u for t in R.values() for p in t.values() for x in p['p'] for u in x['p']});print('fotos',len(us))
def hd(u):
    for m in('HEAD','GET'):
        try: return urllib.request.urlopen(urllib.request.Request(u,method=m,headers={'User-Agent':'Mozilla/5.0'}),timeout=20).status==200
        except Exception: pass
    return False
with cf.ThreadPoolExecutor(30) as ex: OK=dict(zip(us,ex.map(hd,us)))
print('vivas',sum(OK.values()))
for t in R:
    for k,p in R[t].items():
        used=set()
        for x in p['p']:
            x['p']=[u for u in x['p'] if OK[u] and u not in used][:3];used|=set(x['p'])
            if not x['p']: print('SIN FOTO',t,k,x['n'])
json.dump(R,open('r2.json','w'),ensure_ascii=False)
print({t:len(v) for t,v in R.items()},sum(len(v) for v in R.values()));print('fuera',len(DROP),[x for x in DROP if x[4]>=90 or x[3]>=4])

# compact file for the site
BASE='https://static.cupid.travel/hotels/';Z={};NAMES={}
for t in R:
    Z[t]={}
    for k,p in R[t].items():
        if k=='japan' and t in('onsen','tattoo'): continue
        q=dict(p=[],x=p['x'],n=p['n'])
        for f in('city','en','es','ch'):
            if f in p: q[f]=p[f]
        for x in p['p']:
            y={a:b for a,b in x.items() if not a.startswith('_') and b not in(None,[],0) or a in('s','m')}
            y['p']=[u.replace(BASE,'') for u in x['p']];y['t']=x['_t'];q['p'].append(y)
        Z[t][k]=q
        if k in P: NAMES[k]=[P[k][0],P[k][1],P[k][2],P[k][5] or '']
        elif k in PAR: NAMES[k]=list(PAR[k])+['']
        elif t!='view': a=nm('c:'+k);NAMES[k]=[a[0],a[1],(by.get(k) or {}).get('cc','') ,'']
json.dump({'d':Z,'n':NAMES},open('/home/claude/top-3-hotels/src/generated/niche2.json','w'),ensure_ascii=False,separators=(',',':'))
import os;print(os.path.getsize('/home/claude/top-3-hotels/src/generated/niche2.json')//1024,'KB')
