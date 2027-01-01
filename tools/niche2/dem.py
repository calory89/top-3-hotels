import json,time,urllib.request,urllib.parse,re,unicodedata,os
from pick2 import *
CES=json.load(open('/home/claude/top-3-hotels/src/generated/city-names.json'))
def nm(s):
    if s in P: return re.sub(r' \(.*| and .*| coast','',P[s][0]),re.sub(r' \(.*| y .*| e .*','',P[s][1])
    k=s[2:]
    x={'kuala-lumpur':'Kuala Lumpur','zermatt':'Zermatt','giza':'Giza','queenstown':'Queenstown','banff':'Banff','lake-district':'Lake District','key-west':'Key West','destin':'Destin','myrtle-beach':'Myrtle Beach','dublin-ireland':'Dublin','vancouver-canada':'Vancouver','palm-springs':'Palm Springs','fort-lauderdale':'Fort Lauderdale'}
    c=by.get(k);en=x.get(k) or (c['city'] if c else k.replace('-',' ').title());es=(CES.get(c['id'],{}).get('es') if c else None) or en
    return en,es
Q={'swimup':('swim up rooms {}','hotel swim up {}'),'onsen':('private onsen {}','onsen privado {}'),'tattoo':('tattoo friendly onsen {}','onsen tatuajes {}'),'slides':('hotels with water slides in {}','hotel con toboganes {}'),'heated':('hotels with heated pools in {}','hotel piscina climatizada {}'),'privpool':('hotels with private pool in {}','hotel piscina privada {}'),'balcony':('hotels with balcony in {}','hotel con terraza {}'),'kitchen':('hotels with kitchen in {}','hotel con cocina {}'),'fam5':('hotels for 5 people in {}','hotel para 5 personas {}'),'fam5b':('family of 5 hotel {}','hotel familia numerosa {}')}
def norm(x): return re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFD',x.lower()).encode('ascii','ignore').decode())
def g(q,l):
    for k in range(3):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request('https://suggestqueries.google.com/complete/search?client=firefox&hl=%s&q=%s'%(l,urllib.parse.quote(q)),headers={'User-Agent':'Mozilla/5.0'}),timeout=15).read().decode('utf-8','replace'))[1]
        except Exception: time.sleep(2+3*k)
    return None
K={'swimup':r'swim','onsen':r'private|privado|ryokan','tattoo':r'tattoo|tatuaj','slides':r'slide|tobog|acua|water ?park','heated':r'heat|climat','privpool':r'private|privada','balcony':r'balcon|terra','kitchen':r'kitchen|cocina','fam5':r'5|five|cinco|famil|large','fam5b':r'5|five|famil'}
JP=[s for s in P if P[s][3]=='J'];RS=[s for s in P if P[s][3]=='R'];CC=[s for s in B if s.startswith('c:') and s!='c:dubai']
T={'swimup':RS,'onsen':JP,'tattoo':JP,'slides':RS,'heated':RS,'privpool':RS,'balcony':CC+['tokyo','dubai'],'kitchen':CC+['tokyo','kyoto','osaka','dubai'],'fam5':CC+['tokyo','kyoto','osaka','dubai']}
O=json.load(open('dem.json')) if os.path.exists('dem.json') else {}
t0=time.time()
for t,S in T.items():
    for s in S:
        n=len(choose(t,s))
        if n<3: continue
        for tt in ([t,'fam5b'] if t=='fam5' else [t]):
            for i,l in enumerate(('en','es')):
                k=f'{tt}|{s}|{l}'
                if k in O or time.time()-t0>560: continue
                q=Q[tt][i].format(nm(s)[i]);r=g(q,l)
                if r is None: continue
                O[k]=sum(norm(nm(s)[i]).split()[0] in norm(x) and bool(re.search(K[tt],norm(x))) for x in r);time.sleep(.12)
json.dump(O,open('dem.json','w'));print(len(O),round(time.time()-t0))
for t in Q:
    print(t,'EN',[(k.split('|')[1].replace('c:',''),v) for k,v in O.items() if k.startswith(t+'|') and k.endswith('en') and v],'\n   ES',[(k.split('|')[1].replace('c:',''),v) for k,v in O.items() if k.startswith(t+'|') and k.endswith('es') and v])
