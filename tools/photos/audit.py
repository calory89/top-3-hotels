import json,re,urllib.request,concurrent.futures as cf,collections,sys
B='http://localhost:8787';R='/home/claude/top-3-hotels/'
C=json.load(open(R+'src/generated/seo-data.json'))['cities']
by={c['id']:c['slug'] for c in C}
def g(p):
  try:return p,urllib.request.urlopen(B+p,timeout=90).read().decode()
  except urllib.error.HTTPError as e:return p,f'ERR{e.code}'
ps=[]
for f in('pools','gyms'):
  ids=json.load(open(R+f'src/generated/{f}-index.json'))['ids'];ps+=[f'/{f}/{by.get(i,i)}' for i in ids]
ps+=['/'+c['slug'] for c in C]
S=collections.defaultdict(collections.Counter);bad=[]
with cf.ThreadPoolExecutor(6) as ex:
  for p,h in ex.map(g,ps):
    fam=p.split('/')[1] if p.count('/')==2 else 'city';S[fam]['pag']+=1
    if h.startswith('ERR'):S[fam][h]+=1;continue
    cards=re.findall(r'<article class="(?:gcard|card) [^"]*"[\s\S]*?</article>',h);im=[]
    for c in cards:
      if 'gcard' in c[:30] and ' empty"' in c[:50]:continue
      m=re.search(r'<div class="(?:ph|media)"[\s\S]*?(?=<div class="(?:bd|body|b)")',c);z=m[0] if m else c
      i=re.search(r'<img [^>]*?\bsrc="([^"]+)"',z);S[fam]['tarjetas']+=1
      if 'class="nophoto"' in z:S[fam]['sinfoto']+=1;bad.append((p,'sinfoto',re.search('aria-label="([^"]*)"',z[z.find('nophoto'):])[1]))
      elif i:
        im.append(i[1]);
        if '/api/img/' in z:S[fam]['FOTO_CIUDAD']+=1
      else:S[fam]['??']+=1
    if len(set(im))<len(im):S[fam]['REPETIDA']+=1;bad.append((p,'rep',im))
for f,c in S.items():print(f,dict(c))
json.dump(bad,open('/home/claude/ph/bad.json','w'),ensure_ascii=False);print([b for b in bad if b[1]=='rep'][:5])
