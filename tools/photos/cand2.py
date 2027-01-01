import json,time,re
from cand_h import get,NC
R=json.load(open('rest2.json'))
FIX={'cremona':(45.133,10.023),'davis':(38.545,-121.74),'kurashiki':(34.585,133.772),'liepaja':(56.505,21.011),'san-jose-united-states':(37.335,-121.89)}
O=json.load(open('cands.json')) if __import__('os').path.exists('cands.json') else {}
import math
for k,v in R.items():
  if k in O: continue
  sl=k.split('|')[0].split('/')[2];g=FIX.get(sl) or v['pt'][:2]
  t=v['t'];ok={'luxury':(5,4),'standard':(4,),'budget':(3,2,1)}[t]
  H={}
  for fc in (('301','610','609') if v['f']=='pools' else ('11','492')):
    for h in (get(f"near=1&la={g[0]}&lo={g[1]}&fac={fc}&stars={','.join(map(str,ok))}").get('h') or []): H[h[0]]=h
    time.sleep(.3)
  H=list(H.values())
  pk={NC(x) for x in v['picks']}
  L=[h for h in H if int(h[2]) in ok and h[5]<=15 and h[4]>=25 and NC(h[1]) not in pk and not re.search(r'apart|studio|flat|suite home|villa |residence|hostel|camping|pension|dorm|b&b|bed and|guest|domitys|senior|house',h[1],re.I)]
  L.sort(key=lambda h:(-(h[2]==5) if t=='luxury' else 0, -((h[3]*h[4]+7.3*80)/(h[4]+80)-0.05*h[5]+(0.3 if re.search(r'hotel|resort|inn|spa|pool',h[1],re.I) else 0))))
  c=[];n=0
  for h in L[:10]:
    d=get('id='+h[0]);time.sleep(.2);n+=1
    if d.get('err'): continue
    fac=' | '.join(d.get('fac') or [])
    if v['f']=='pools':
      if not re.search(r'\bpool\b|swimming',re.sub(r'(?i)pool table|billiards|wheelchair-accessible pool|carpool|no pool','',fac),re.I): continue
    elif not re.search(r'fitness|gym',fac,re.I): continue
    c.append(dict(id=h[0],n=d['name'],st=h[2],r=h[3],rc=h[4],km=h[5],cy=d['cy'],ad=d['ad'],ty=d['ty'],la=d['la'],lo=d['lo'],fac=[x for x in d['fac'] if re.search(r'pool|swim|spa|sauna|steam|fitness|gym|hot tub|jacuzzi|hammam|whirlpool|rooftop|sun lou|umbrel',x,re.I)],photos=d['photos'],caps=[x for x in d['caps'] if re.search('pool|fitness|gym|build|facade|swim|exter',x[1] or '',re.I)][:6]))
    if len(c)>=4: break
  O[k]=c;print(k,len(H),len(L),n,len(c),'|',c[0]['n']+' '+str(c[0]['r']) if c else '-',flush=True)
  json.dump(O,open('cands.json','w'),ensure_ascii=False)
