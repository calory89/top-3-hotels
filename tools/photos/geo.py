import json,time,urllib.request,concurrent.futures as cf,threading,os,sys
UA={'User-Agent':'Mozilla/5.0 Chrome/130'}
ids=sorted({v['id'] for v in json.load(open('res3.json')).values() if v.get('id')})
extra=sys.argv[1:] and json.load(open(sys.argv[1])) or []
ids+=extra
G=json.load(open('geo.json')) if os.path.exists('geo.json') else {}
todo=[i for i in ids if i not in G];lk=threading.Lock();nxt=[time.time()]
def go(i):
  for k in range(5):
    with lk:
      t=max(nxt[0],time.time());nxt[0]=t+.19
    time.sleep(max(0,t-time.time()))
    try:
      d=json.load(urllib.request.urlopen(urllib.request.Request('https://www.top3hotels.com/api/hphoto?id='+i,headers=UA),timeout=25))
      if d.get('la') is not None: G[i]=d;return
      if d.get('id') and k>1: G[i]=d;return
    except Exception as e: time.sleep(4)
with cf.ThreadPoolExecutor(8) as ex:
  for n,_ in enumerate(ex.map(go,todo)):
    if n%200==0: json.dump(dict(G),open('geo.json','w'))
json.dump(G,open('geo.json','w'));print(len(ids),len(G),sum(1 for v in G.values() if v.get('la')))
