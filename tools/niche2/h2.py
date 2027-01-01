import json,time,subprocess
from scan2 import get
E={'kuala-lumpur':[(3.155,101.71)],'zermatt':[(46.02,7.75)],'dublin-ireland':[(53.345,-6.26)],'vancouver-canada':[(49.283,-123.12)],'niagara-falls':[(43.08,-79.08)],'giza':[(29.98,31.13)],'queenstown':[(-45.03,168.66)],'banff':[(51.18,-115.57)],'helsinki':[(60.17,24.94)],'glasgow':[(55.86,-4.25)],'manchester':[(53.48,-2.24)],'liverpool':[(53.41,-2.98)],'lake-district':[(54.38,-2.91),(54.60,-3.13)],'san-antonio':[(29.42,-98.49)],'austin':[(30.27,-97.74)],'denver':[(39.74,-104.99)],'philadelphia':[(39.95,-75.16)],'atlanta':[(33.76,-84.39)],'phoenix':[(33.5,-111.95)],'palm-springs':[(33.82,-116.53)],'anaheim':[(33.81,-117.92)],'myrtle-beach':[(33.69,-78.88)],'key-west':[(24.56,-81.79)],'fort-lauderdale':[(26.12,-80.13)],'destin':[(30.39,-86.48)],'charleston':[(32.78,-79.94)]}
B={}
for s,L in E.items():
    D={}
    for la,lo in L:
        for h in (get(f'/api/hphoto?near=1&la={la:.4f}&lo={lo:.4f}') or {}).get('h',[]): D[h[0]]=h
    B[s]=sorted(D.values(),key=lambda h:-h[4]);print(s,len(B[s]),flush=True)
json.dump(B,open('base3.json','w'))
while subprocess.run(['pgrep','-f','harvest.py'],capture_output=True).stdout: time.sleep(5)
have={json.loads(l)['id'] for l in open('nx.jsonl')}
import concurrent.futures as cf
ids=[i for i in dict.fromkeys(h[0] for L in B.values() for h in [h for h in L if h[2]>=3 and h[4]>=150 and h[3]>=7.5][:80]) if i not in have];print('extra',len(ids),flush=True)
with open('nx.jsonl','a') as f, cf.ThreadPoolExecutor(44) as ex:
    for a in range(0,len(ids),200):
        for r in ex.map(lambda i:get('/api/hphoto?nx='+i),ids[a:a+200]):
            if r and r.get('name'): f.write(json.dumps(r)+'\n')
        f.flush();print(a,flush=True)
print('FIN',flush=True)
