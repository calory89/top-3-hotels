import json,re,urllib.request,concurrent.futures as cf,glob,collections
B='http://localhost:8787'
C=json.load(open('/home/claude/top-3-hotels/src/generated/seo-data.json'))['cities']
ps=['/hotel/'+p.split('/')[-1][:-5] for p in glob.glob('/home/claude/top-3-hotels/data/hotel-pages/*.json') if not p.split('/')[-1].startswith('_')]
ps+=['/country/'+s for s in {c['cslug'] for c in C}]+['/lists','/lists/spa','/','/five-star-under-150','/rated-9-under-60','/best-value-hotels-2026','/budget']
S=collections.Counter();bad=[]
def g(p):
  try:return p,urllib.request.urlopen(B+p,timeout=90).read().decode()
  except urllib.error.HTTPError as e:return p,f'ERR{e.code}'
with cf.ThreadPoolExecutor(6) as ex:
  for p,h in ex.map(g,ps):
    S[p.split('/')[1]]+=1
    if h.startswith('ERR'):S[p.split('/')[1]+h[:6]]+=1;continue
    n=[x for x in re.findall(r'class="nophoto" role="img" aria-label="([^"]*)"',h)]
    if n:S['nophoto '+p.split('/')[1]]+=1;bad.append((p,n))
    if p.startswith('/hotel/') and not re.search(r'<img[^>]+(bstatic|cupid|trvl|http)[^>]+>',h):S['hotel sin img']+=1;bad.append((p,'sin img'))
print(S);print(len(bad),bad[:25])
