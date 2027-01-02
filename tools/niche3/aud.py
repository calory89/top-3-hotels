import json,re,urllib.request,html
from concurrent.futures import ThreadPoolExecutor
ix=json.load(open('/home/claude/top-3-hotels/src/generated/niche3-index.json'))
SL=dict(castle='castle-hotels',cave='cave-hotels',tree='treehouse-hotels',igloo='glass-igloo-hotels',bubble='bubble-hotels',capsule='capsule-hotels',water='overwater-bungalows',port='cruise-port-hotels',golf='golf-hotels')
U=[p+'/'+SL[t]+(('/'+k) if k else '') for t in SL for k in ['']+ix['d'][t] for p in('','/es')]
img=set();lk=set();T={};bad=0
for u in U:
  h=urllib.request.urlopen('http://localhost:8787'+u).read().decode()
  c=re.findall(r'<article class="gcard.*?</article>',h,re.S);e=[]
  if len(c)<3:e.append('pocas')
  L=[re.search(r'<img [^>]*?src="([^"]+)"',x) for x in c]
  if not all(L): print(u,'SIN IMG',[x[:200] for x,y in zip(c,L) if not y][:1]);L=[y for y in L if y]
  L=[y.group(1) for y in L];img|=set(re.findall(r'<li><a href="[^"]*"><img src="([^"]+)"',h))
  if len(set(L))!=len(L):e.append('foto repetida')
  img|=set(L)
  for x in re.findall(r'data-fb="([^"]*)"',h): img|=set(html.unescape(x).split('|'))
  if any('anrdoezrs' not in x for x in c):e.append('sin boton')
  ti=re.search('<title>(.*?)</title>',h).group(1);de=re.search(r'name="description" content="([^"]*)"',h).group(1)
  if ti in T:e.append('title repetido '+T[ti])
  T[ti]=u
  if len(ti)>78:e.append('title %d %s'%(len(ti),ti))
  if 'undefined' in h or 'NaN' in re.sub('<script.*?</script>','',h,flags=re.S):e.append('undef')
  if h.count('<h1')!=1 or 'hreflang="es"' not in h or 'rel="canonical"' not in h:e.append('seo')
  for l in re.findall(r'<script type="application/ld\+json">(.*?)</script>',h,re.S): json.loads(l)
  m=re.search(r'<div class="gym ni">.*?</div>\s*</(?:main|div)',h,re.S);lk|={x for x in re.findall(r'href="(/[^"#?]*)"',h)}
  if e:bad+=1;print(u,e)
print(len(U),'paginas, con fallo',bad,'| fotos',len(img),'enlaces',len(lk))
def ok(u):
  try:
    r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 Chrome/130'}),timeout=30);n=len(r.read());return u if n<2500 else None
  except Exception as x: return u+' '+str(x)
img.discard('')
with ThreadPoolExecutor(24) as ex: R=[x for x in ex.map(ok,img) if x]
print('fotos rotas',len(R),R[:20]);json.dump(R,open('broken.json','w'))
def lo(u):
  try: return None if urllib.request.urlopen('http://localhost:8787'+u,timeout=60).status==200 else u
  except Exception as x: return u+' '+str(x)
with ThreadPoolExecutor(4) as ex: print('enlaces malos',[x for x in ex.map(lo,[l for l in lk if 'niche' in l or any(s in l for s in SL.values())]) if x])
