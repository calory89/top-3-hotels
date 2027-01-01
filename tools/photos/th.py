import json,glob,collections
from head import run
R='/home/claude/top-3-hotels/';P=[]
for fam in('pools','gyms'):
  for f in glob.glob(R+f'data/{fam}/*.json'):
    d=json.load(open(f))
    if isinstance(d,dict):
      for p in (d.get('tiers') or {}).values():
        u=p and (p.get('photo') or {}).get('url') or ''
        if u.startswith('https://static.cupid.travel/hotels/') and u.count('/')==4:P.append((f,u))
T={u:u.replace('/hotels/','/hotels/thumbnail/') for _,u in P};H=run(sorted(set(T.values())),40);print(len(T),collections.Counter(v[0] for v in H.values()))
for f in {f for f,_ in P}:
  s=open(f).read();d=json.loads(s)
  for p in d['tiers'].values():
    u=p and (p.get('photo') or {}).get('url')
    if u in T and H[T[u]][0]==200:p['photo']['th']=1
  open(f,'w').write(json.dumps(d,ensure_ascii=False,indent=2)+('\n' if s.endswith('\n') else ''))
