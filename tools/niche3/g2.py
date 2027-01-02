import sys,json,re,time,urllib.parse as u,os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/home/claude/ph')
from cand_h import get
C=json.load(open('cand.json'))
ids=sorted({i for t in C for i in C[t]})
out=open('sp.jsonl','a');done=set()
if os.path.getsize('sp.jsonl'): done={json.loads(l)['id'] for l in open('sp.jsonl')}
def one(i):
  j=get('sp='+i+'&name=');return i,j
n=0
with ThreadPoolExecutor(8) as ex:
  for i,j in ex.map(one,[i for i in ids if i not in done]):
    n+=1
    if j.get('name'): out.write(json.dumps(j)+'\n')
    if n%200==0: out.flush();print(n,flush=True)
out.close();print('FIN')
