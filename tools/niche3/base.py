import json,re
S={}
for l in open('/tmp/n3/sp.jsonl'):
  j=json.loads(l);S[j['id']]=j
C=json.load(open('/tmp/n3/cand.json'))
def ok(j,n=40): return j['rc']>=n and j['ns']>=min(n,30) and j['av']>=8 and len(j['ph'])>=2 and j['nw']>='2026-03' and re.search(r'hotel|resort|inn|lodge|castle|cave|capsule|hostel|palace|guest|bed|villa|camp|ryokan|farm|tree|country|aparthotel|chalet|glamping|paradores|holiday|property|',j['ty'],re.I)
