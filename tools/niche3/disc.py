import sys,json,urllib.parse as u;sys.path.insert(0,'/home/claude/ph')
from cand_h import get
import time
Q={'castle':[('castle','GB IE US CA AT CZ PL NL BE'),('chateau','FR BE CH'),('château','FR BE'),('schloss','DE AT CH'),('burg','DE AT'),('castello','IT'),('castillo','ES'),('parador','ES'),('castelo','PT'),('pousada castelo','PT'),('kasteel','NL BE'),('zamek','PL CZ SK'),('slot','DK SE NO'),('fort','IN')],
'cave':[('cave','TR GR IT ES US AU'),('cueva','ES'),('grotta','IT'),('sassi','IT'),('troglodyte','FR TN'),('desert cave','AU')],
'tree':[('treehouse','US GB SE TH ID ZA CR CA FR IN NZ'),('tree house','US TH ID IN CR PH LK ZA'),('treehotel','SE'),('baumhaus','DE AT'),('cabanes','FR BE'),('canopy','CR')],
'capsule':[('capsule','JP SG KR CN TH GB IS MY VN HK TW ID US PL ES CH'),('pod','GB US SG MY'),('nine hours','JP'),('first cabin','JP'),('cabin','HK SG')],
'bubble':[('bubble','ES FR IE GB IS MX CO IT PT TH ID JO'),('igloo','FI NO SE'),('dome','GR CL US ID GB JO IS PT FI'),('burbuja','ES'),('bulles','FR'),('glass','FI IS NO SE'),('aurora','FI')],
'water':[('overwater','MV PF MY ID PH'),('water villa','MV'),('over water','MV PF')]}
O={}
for t,L in Q.items():
  for w,cs in L:
    for c in cs.split():
      j=get(f'hn={u.quote(w)}&cc={c}&name=');time.sleep(.2)
      for h in j.get('h') or []: O.setdefault(t,{})[h[0]]=h+[c]
      if j.get('err'): print('err',t,w,c,j['err'])
  print(t,len(O.get(t,{})),flush=True)
json.dump(O,open('disc.json','w'),ensure_ascii=False)
