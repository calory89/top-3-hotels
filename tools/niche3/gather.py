import sys,json,re,time,urllib.parse as u,os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/home/claude/ph')
from cand_h import get
D=json.load(open('disc.json'));C={}
def add(t,i,name,pl=None,**k): C.setdefault(t,{})[i]=dict(n=name,pl=pl,**k)
bad=r'newcastle|ibis|premier inn|travelodge|apartment|apartament|castleford|hostel|ferienwoh|pension|penzion|guest ?house|augsburg|freiburg|salzburg|regensburg|wolfsburg|magdeburg|hamburg|würzburg|wurzburg|duisburg|flensburg|neuburg|castletown|castleblayney|castletroy|castleknock|newcastle|piazza castello|sand ?castle|view|blick|vista|near |by the castle|mercure|kyriad|plaza del cast|comfort|fortune|cottage|casa |rooms|suites?\b|budget'
rx={'GB':r'\bcastle\b','IE':r'castle\b','FR':r'ch[âa]teau (de|d\'|du|des|la|le)|manoir','DE':r'\bburg\b|schloss|burghotel','AT':r'\bburg\b|schloss','ES':r'castillo|parador','IT':r'castello','PT':r'castelo|pousada castelo','PL':r'zamek','CZ':r'z[áa]mek','BE':r'ch[âa]teau|kasteel','SE':r'slott\b','DK':r'slot\b','IN':r'\bfort\b'}
for h in D['castle'].values():
  i,n,city,st,r,rc,la,lo,cc=h
  if cc in rx and rc>=60 and r>=8 and re.search(rx[cc],n,re.I) and not re.search(bad,n,re.I): add('castle',i,n,cc)
for t,mn in (('cave',40),('tree',20),('capsule',80),('bubble',20)):
  for h in D[t].values():
    if h[5]>=mn and h[4]>=7.5: add(t,h[0],h[1],h[8])
def hn(t,w,cc,mn,mr=7.5,rx=None):
  j=get(f'hn={u.quote(w)}&cc={cc}&name=')
  for h in j.get('h') or []:
    if h[5]>=mn and h[4]>=mr and (not rx or re.search(rx,h[1],re.I)): add(t,h[0],h[1],cc)
for w in ['maldives','island resort','resort']: hn('water',w,'MV',40,8)
for w in ['bora','resort','tahiti','moorea','hotel','hilton','intercontinental','conrad','regis','seasons','manava','maitai','taha','lodge','bungalow']: hn('water',w,'PF',20,7.5)
for w,c in [('lexis','MY'),('avani','MY'),('resort langkawi','MY'),('water village','MY'),('island resort','MY'),('momi','FJ'),('resort bocas','PA'),('palafitos','MX'),('song saa','KH'),('resort koh rong','KH'),('water','PH'),('el nido','PH'),('likuliku','FJ'),('thatch caye','BZ'),('resort','WS'),('resort','CK')]: hn('water',w,c,20)
for c in 'ES PT TR GB IE US AE MA CY FR MX DO TH ZA MU VN IT AT EG'.split():
  for w in ['golf']+(['links'] if c in('GB','IE','US') else []): hn('golf',w,c,80,8.0)
P={'miami':(25.778,-80.179),'fort-lauderdale':(26.093,-80.120),'port-canaveral':(28.409,-80.617),'galveston':(29.310,-94.795),'seattle':(47.611,-122.349),'vancouver':(49.2888,-123.111),'new-york':(40.768,-73.997),'san-juan':(18.463,-66.113),'barcelona':(41.3583,2.1805),'southampton':(50.900,-1.410),'civitavecchia':(42.095,11.790),'piraeus':(37.938,23.633),'copenhagen':(55.700,12.598),'amsterdam':(52.378,4.913),'hamburg':(53.543,9.996),'sydney':(-33.857,151.210),'singapore':(1.2666,103.8635),'palma':(39.551,2.625),'tampa':(27.944,-82.446),'new-orleans':(29.937,-90.061),'los-angeles':(33.749,-118.278),'lisbon':(38.711,-9.122),'malaga':(36.712,-4.414),'boston':(42.343,-71.030),'genoa':(44.413,8.916),'valencia':(39.449,-0.318)}
json.dump(P,open('ports.json','w'))
for p,(la,lo) in P.items():
  j=get(f'near=1&la={la}&lo={lo}&fac=&stars=&name=')
  L=[h for h in j.get('h') or [] if h[5]<=6 and h[3]>=7.8 and h[4]>=150 and not re.search('hostel',h[1],re.I)]
  L.sort(key=lambda h:h[5]/4-h[3]/3-min(h[4],4000)/4000)
  for h in L[:30]: add('port',h[0],h[1],p)
  print(p,len(L),flush=True)
json.dump(C,open('cand.json','w'),ensure_ascii=False)
ids=sorted({i for t in C for i in C[t]});print({t:len(C[t]) for t in C},len(ids),flush=True)
out=open('sp.jsonl','a');done=set()
if os.path.getsize('sp.jsonl'): done={json.loads(l)['id'] for l in open('sp.jsonl')}
def one(i):
  j=get('sp='+i+'&name=');return i,j
n=0
with ThreadPoolExecutor(6) as ex:
  for i,j in ex.map(one,[i for i in ids if i not in done]):
    n+=1
    if j.get('name'): out.write(json.dumps(j,ensure_ascii=False)+'\n')
    if n%200==0: out.flush();print(n,flush=True)
out.close();print('FIN')
