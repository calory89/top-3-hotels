import json,glob,sys,urllib.parse,urllib.request,concurrent.futures as cf,time,os,threading
R='/home/claude/top-3-hotels/'
cities={c['id']:c for c in json.load(open(R+'src/generated/seo-data.json'))['cities']}
out='res.json';res=json.load(open(out)) if os.path.exists(out) else {}
lock=threading.Lock();stop=[0]
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'}
def jobs():
  for fam in('pools','gyms'):
    for f in sorted(glob.glob(R+f'data/{fam}/*.json')):
      if os.path.basename(f)[0]=='_':continue
      d=json.load(open(f))
      if d.get('status')!='ok':continue
      for t,p in (d.get('tiers') or {}).items():
        if p and not (p.get('photo') or {}).get('url'):
          c=cities.get(d['slug'])
          yield f"{fam}|{d['slug']}|{t}",p['hotel'],d['city'],(c or {}).get('cc','')
def one(j):
  k,n,c,cc=j
  time.sleep(.25)
  for a in range(5):
    try:
      u='https://www.top3hotels.com/api/hphoto?'+urllib.parse.urlencode({'name':n,'city':c,'cc':cc})
      r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
      with lock: res[k]={**r,'q':n,'c':c,'cc':cc}
      return
    except Exception as e:
      err=str(e);time.sleep(3*(a+1))
  with lock: res[k]={'photos':[],'err':err,'q':n,'c':c,'cc':cc}
if __name__=='__main__':
  J=[j for j in jobs() if j[0] not in res or res[j[0]].get("err")]
  print(len(J),sum(1 for j in J if not j[3]),flush=True)
  t=time.time()
  with cf.ThreadPoolExecutor(3) as ex:
    for i,_ in enumerate(ex.map(one,J)):
      if i%200==0:
        with lock: json.dump(res,open(out,'w'),ensure_ascii=False)
        print(i,int(time.time()-t),sum(1 for r in res.values() if r['photos']),sum(1 for r in res.values() if r.get('err')),flush=True)
  json.dump(res,open(out,'w'),ensure_ascii=False)
  print('fin',len(res),sum(1 for r in res.values() if r['photos']),sum(1 for r in res.values() if r.get('err')))
