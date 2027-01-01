import json,glob,collections,re
R='/home/claude/top-3-hotels/';ch=json.load(open('ch.json'));H={};[H.update(json.load(open(f'head{i}.json'))) for i in(1,2,3)]
dead={u for u,v in H.items() if v[0] in(404,410)}
hp=json.load(open(R+'src/generated/hotel-photos.json'))
def ik(u):
  m=re.search(r'bstatic\.com/xdata/images/hotel/[^/]+/(\d+)\.',u);return 'b:'+m[1] if m else u
cat=json.load(open('cat.json'))
n0=len(hp['dead']);D=set(hp['dead'])|{ik(u) for u in dead};hp['dead']=sorted(D)
c=collections.Counter()
for cid,hs in cat.items():
  for h in hs:
    k=f"cat|{cid}|{h['cat']}"
    if k in ch:
      b=re.search(r'/hotel/([a-z]{2}/[^.?#/]+)',h['bk'] or '')
      if b:hp['hotels'][b[1]]=' '.join(ch[k]['L'][:4]);c['cat']+=1
      else:print('sin bk',k)
json.dump(hp,open(R+'src/generated/hotel-photos.json','w'),ensure_ascii=False,indent=0)
for fam in('pools','gyms'):
  for f in sorted(glob.glob(R+f'data/{fam}/*.json')):
    s=open(f).read()
    try:d=json.loads(s)
    except: continue
    if not isinstance(d,dict) or d.get('status')!='ok':continue
    used=set();mod=0
    for t in('luxury','standard','budget'):
      p=d['tiers'].get(t)
      if not p:continue
      k=f"{fam}|{d['slug']}|{t}";q=p.get('photo') or {}
      if q.get('url') and ik(q['url']) in D:p['photo']=None;q={};mod=1;c[fam+'_muerta']+=1
      if k in ch and not q.get('url'):
        L=[u for u in ch[k]['L'] if u not in used]
        if L:
          p['photo']={'url':L[0],'gym':ch[k]['hit']>0 and L[0]==ch[k]['L'][0]}
          if len(L)>1:p['photo']['alt']=L[1]
          mod=1;c[fam]+=1;used.update(L[:1])
      elif q.get('url'):
        if q['url'] in used:c[fam+'_dup']+=1
        used.add(q['url'])
    if mod:open(f,'w').write(json.dumps(d,ensure_ascii=False,indent=2)+('\n' if s.endswith('\n') else ''))
print(dict(c),'dead',n0,'->',len(D))
