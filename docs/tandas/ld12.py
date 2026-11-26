"""T13.21/T13.36/T13.39/T13.48/T13.49 (adelantados en T12, 26-nov-2026): JSON-LD audit on a sample of local pages (:8787).
Checks: every block parses; no page with two BreadcrumbList or two Organization at top level; no empty string values; size per page; minified."""
import re,json,random,urllib.request,collections,concurrent.futures as cf
def get(p):
    try: return urllib.request.urlopen('http://localhost:8787'+p,timeout=120).read().decode('utf8','replace')
    except Exception: return ''
urls=[]
for L in ['en','es','de','fr','it','pt','da']: urls+=[u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',get(f'/sitemap-{L}.xml'))]
hot=[u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',get('/sitemap-hotels.xml'))]
random.seed(12); S=random.sample(urls,400)+random.sample(hot,100)+['/regions/tuscany','/islands/sicily','/rome','/es/country/spain','/routes/italy']
res=collections.Counter(); ex=collections.defaultdict(list); sizes=[]
def empties(o,path=''):
    if isinstance(o,dict):
        for k,v in o.items(): yield from empties(v,path+'.'+k)
    elif isinstance(o,list):
        for i,v in enumerate(o): yield from empties(v,path+f'[{i}]')
    elif o=='' : yield path
def chk(p):
    b=get(p); bl=re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>',b); out=[]
    types=collections.Counter(); size=sum(len(x.encode()) for x in bl)
    for x in bl:
        try: o=json.loads(x)
        except Exception as e: out.append(('parse_error',str(e)[:80])); continue
        for it in (o if isinstance(o,list) else [o]): types[it.get('@type') if isinstance(it,dict) else '?']+=1
        e=list(empties(o)); 
        if e: out.append(('empty',e[0]))
        if '\n' in x or '": ' in x: out.append(('not_minified',''))
    for t in ('BreadcrumbList','Organization','WebPage','FAQPage'):
        if types[t]>1: out.append(('dup_'+t,''))
    return p,size,out
with cf.ThreadPoolExecutor(8) as e:
    for p,size,out in e.map(chk,S):
        sizes.append((size,p))
        for k,v in out: res[k]+=1; ex[k].append(f'{p} {v}') if len(ex[k])<5 else None
sizes.sort()
print('pages',len(S),'issues',dict(res)); print('max ld bytes',sizes[-3:],'median',sizes[len(sizes)//2][0])
for k,v in ex.items(): print(k,v)
