import re,urllib.request,concurrent.futures as cf,random,collections,sys
class NR(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
op=urllib.request.build_opener(NR)
def get(p):
    try:
        r=op.open('http://localhost:8787'+p,timeout=120);b=r.read().decode('utf8','replace');return r.status,b
    except urllib.error.HTTPError as e: return e.code,''
    except Exception as e: return 0,str(e)
urls=[]
for L in ['en','es','de','fr','it','pt','da']:
    s=get(f'/sitemap-{L}.xml')[1]; urls+= [u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',s)]
h=get('/sitemap-hotels.xml')[1]; hu=[u.split('.com',1)[1] for u in re.findall(r'<loc>([^<]+)</loc>',h)]
random.seed(1); urls+=random.sample(hu,800)
print('total',len(urls),'dupes',len(urls)-len(set(urls)),flush=True)
bad=collections.Counter(); ex=[]; titles=collections.defaultdict(list)
def chk(p):
    st,b=get(p)
    if st!=200: return p,f'status{st}',None
    if 'noindex' in (re.search(r'name="robots" content="([^"]*)"',b) or [None,''])[1]: return p,'noindex',None
    c=re.search(r'rel="canonical" href="https://www.top3hotels.com([^"]*)"',b)
    if not c or c.group(1)!=p: return p,'canon:'+(c.group(1) if c else 'none'),None
    t=re.search(r'<title>(.*?)</title>',b)
    return p,'ok',t.group(1) if t else ''
with cf.ThreadPoolExecutor(8) as ex_:
    for p,res,t in ex_.map(chk,urls):
        bad[res if not res.startswith('canon') else 'canon']+=1
        if res!='ok' and len(ex)<40: ex.append((p,res))
        if t: titles[t].append(p)
print(dict(bad)); print('\n'.join(f'{a} {b}' for a,b in ex))
d=[(t,v) for t,v in titles.items() if len(v)>1]
print('dup titles',len(d)); print('\n'.join(f'{t} -> {v[:3]}' for t,v in d[:15]))
