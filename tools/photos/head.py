import json,sys,urllib.request,concurrent.futures as cf,collections,glob
def chk(u):
  for a in range(3):
    try:
      q=urllib.request.Request(u,method='HEAD',headers={'User-Agent':'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'})
      with urllib.request.urlopen(q,timeout=25) as r:return u,r.status,r.headers.get('content-type'),int(r.headers.get('content-length') or 0)
    except urllib.error.HTTPError as e:
      if e.code in(404,410,403) or a==2:return u,e.code,None,0
    except Exception as e:
      if a==2:return u,0,str(e)[:60],0
def run(us,n=24):
  with cf.ThreadPoolExecutor(n) as ex:return {u:(s,t,l) for u,s,t,l in ex.map(chk,us)}
if __name__=='__main__':
  us=set();R='/home/claude/top-3-hotels/'
  for hs in json.load(open('cat.json')).values():
    for h in hs:
      if h['g']:us.add(h['g'][0])
  n=len(us)
  for f in glob.glob(R+'data/gyms/*.json'):
    d=json.load(open(f))
    if isinstance(d,dict):
     for p in (d.get('tiers') or {}).values():
      if p and (p.get('photo') or {}).get('url'):us.add(p['photo']['url'])
  print(n,len(us),flush=True)
  r=run(sorted(us));json.dump(r,open('head1.json','w'))
  print(collections.Counter((v[0],u.split('/')[2]) for u,v in r.items()).most_common(25))
