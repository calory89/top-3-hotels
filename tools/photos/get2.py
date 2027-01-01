import json,os,re,unicodedata,urllib.parse,urllib.request,concurrent.futures as cf,time,threading,sys
from get import jobs,cities,UA
A=json.load(open('res.json'));out='res2.json';R2=json.load(open(out)) if os.path.exists(out) else {}
lock=threading.Lock();nxt=[0.0]
def pace():
  with lock:
    t=max(time.time(),nxt[0]);nxt[0]=t+.16
  time.sleep(max(0,t-time.time()))
def api(q):
  for a in range(6):
    pace()
    try:return json.load(urllib.request.urlopen(urllib.request.Request('https://www.top3hotels.com/api/hphoto?'+urllib.parse.urlencode(q),headers=UA),timeout=45))
    except urllib.error.HTTPError as e:
      b=e.read()[:120]
      if e.code in(503,429):time.sleep(12)
      else:return {'err':f'{e.code} {b}'}
    except Exception as e:time.sleep(4)
  return {'err':'timeout'}
def nz(s):
  s=unicodedata.normalize('NFD',s.lower());s=''.join(c for c in s if not unicodedata.combining(c));return re.sub('[^a-z0-9]+',' ',s).split()
STOP=set('hotel hotels the by and a an of in at de la le les el del di il da do du des resort spa suites suite inn hôtel & with'.split())
BR='doubletree hampton garden curio conrad embassy homewood tru home2 canopy tapestry waldorf motto delta courtyard fairfield residence springhill sheraton westin aloft moxy ac element regency place grand centric ibis styles budget novotel mercure pullman sofitel express crowne indigo voco intercontinental radisson blu red park plaza royal select luxury apartment apartments villa villas residences studio room holiday vacation club ramada wyndham comfort quality clarion sleep collection by airport north south east west northeast northwest southeast southwest downtown'.split()
SOFT=set('collection by luxury club'.split())
def ok(q,n,c):
  C=set(nz(c));a=set(nz(q));b=set(nz(n))
  core=a-STOP-C;cb=b-STOP-C
  if nz(q)==nz(n):return 2
  conf=((a^b)&set(BR))-SOFT-C
  # tokens of another brand or building on one side only
  if conf-{'royal','grand','park','select','airport','downtown','residences','residence'} :return 0
  if not core:return 1 if (a-STOP)==(b-STOP) or (a-STOP)<=(b-STOP) and len(b)<=len(a)+3 and len(a&C)>0 and len(a-{'the'})>=2 and not (cb) else 0
  i=len(core&cb)
  if conf and i/max(1,len(core|cb))<.7:return 0
  if core<=cb:
    first=nz(n)[:len(nz(q))+2]
    return 1 if len(core)>=2 or len(cb)<=3 or core<=set(first) else 0
  if cb and cb<=core:return 1 if len(cb)>=2 or len(core)<=2 else 0
  return 1 if i>=2 and i/len(core|cb)>=.6 else 0
def one(j):
  k,n,c,cc=j
  r=A.get(k,{});id_=r.get('id') if r.get('photos') and ok(n,r['name'],c) else None
  nm=r.get('name') if id_ else None;cand=None
  if not id_:
    g=cities.get(k.split('|')[1],{})
    s=api({'name':n,'city':c,'cc':cc,'la':g.get('lat',0),'lo':g.get('lng',0)})
    if 'c' not in s:return k,{'err':s.get('err')}
    cand=s['c'];best=sorted([(ok(n,h['name'],c),h['sc'],bool(h['ph']),-(h['km'] or 0),i) for i,h in enumerate(cand)],reverse=True)
    if not best or not best[0][0]:return k,{'none':1,'q':n,'city':c,'c':cand}
    h=cand[best[0][4]];id_=h['id'];nm=h['name']
  d=api({'id':id_})
  if d.get('err'):return k,{'err':d['err']}
  return k,{'id':id_,'name':nm,'q':n,'city':c,'photos':d.get('photos') or [],'caps':d.get('caps') or []}
if __name__=='__main__':
  J=[j for j in jobs() if j[0] not in R2 or R2[j[0]].get('err')]
  t=time.time();print(len(J),flush=True)
  with cf.ThreadPoolExecutor(10) as ex:
    fs=[ex.submit(one,j) for j in J]
    for i,f in enumerate(cf.as_completed(fs)):
      k,v=f.result();R2[k]=v
      if i%250==0:json.dump(R2,open(out,'w'),ensure_ascii=False);print(i,int(time.time()-t),sum(1 for r in R2.values() if r.get('photos')),sum(1 for r in R2.values() if r.get('none')),sum(1 for r in R2.values() if r.get('err')),flush=True)
  json.dump(R2,open(out,'w'),ensure_ascii=False)
  print('fin',int(time.time()-t),sum(1 for r in R2.values() if r.get('photos')),sum(1 for r in R2.values() if r.get('none')),sum(1 for r in R2.values() if r.get('err')),flush=True)
