import json,os,time,concurrent.futures as cf
from scan2 import get;from places import P
B=json.load(open('base2.json'));BAD=('hostel','capsule','backpack','dormitor','camping','zedwell')
# base.json of the first batch already covers some cities
ids=[]
Q=[]
for s,L in B.items():
    k='C' if s.startswith('c:') else P[s][3]
    M=[h for h in L if h[2]>=(1 if k=='J' else 3) and h[4]>=(80 if k!='C' else 300) and h[3]>=7.5 and not any(b in h[1].lower() for b in BAD)]
    Q.append(M[:{'J':140,'C':90,'R':110+30*(len(P[s][4])-1) if k=='R' else 0}[k]])
for i in range(260):
    for M in Q:
        if i<len(M): ids.append(M[i][0])
ids=list(dict.fromkeys(ids));print(len(ids),flush=True)
fn='nx.jsonl';done=set()
if os.path.exists(fn):
    for l in open(fn):
        try: done.add(json.loads(l)['id'])
        except Exception: pass
J=[i for i in ids if i not in done];print('faltan',len(J),flush=True);t=time.time();n=0;bad=0
with open(fn,'a') as f, cf.ThreadPoolExecutor(44) as ex:
    for a in range(0,len(J),200):
        for i,r in zip(J[a:a+200],ex.map(lambda i:get('/api/hphoto?nx='+i),J[a:a+200])):
            if r and r.get('name'): f.write(json.dumps(r,ensure_ascii=True)+'\n');n+=1
            else: bad+=1
        f.flush();print(n,bad,round(time.time()-t),flush=True)
