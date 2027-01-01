import json,concurrent.futures as cf
from scan2 import get
B=json.load(open('base2.json'));have={json.loads(l)['id'] for l in open('nx.jsonl')}
E={'tokyo':[(35.68,139.76),(35.69,139.70),(35.71,139.80),(35.63,139.74),(35.55,139.75),(35.66,139.70),(35.73,139.71)],'kyoto':[(35.0,135.76),(34.985,135.76),(35.01,135.68)],'osaka':[(34.69,135.50),(34.665,135.50),(34.65,135.43),(34.73,135.50)],'fukuoka':[(33.59,130.40)],'sapporo':[(43.06,141.35),(42.97,141.17)],'hiroshima':[(34.39,132.45)],'kanazawa':[(36.56,136.65)],'nara':[(34.68,135.83)],'okinawa':[(26.21,127.68)]}
J=[]
for s,L in E.items():
    for la,lo in L:
        for f in('138','431','63'):
            J.append((s,f'/api/hphoto?near=1&la={la:.4f}&lo={lo:.4f}&fac={f}'))
ids=[]
with cf.ThreadPoolExecutor(8) as ex:
    for (s,u),r in zip(J,ex.map(lambda j:get(j[1]),J)):
        h0={h[0] for h in B[s]}
        for h in (r or {}).get('h',[]):
            if h[2]>=2 and h[4]>=80 and h[3]>=7.5 and h[0] not in h0: B[s].append(h);h0.add(h[0])
            if h[2]>=2 and h[4]>=80 and h[3]>=7.5: ids.append(h[0])
for s in('benidorm','salou','costa-del-sol','cadiz','murcia','mallorca','marrakech','gandia','peniscola','tenerife'): ids+=[h[0] for h in B[s] if h[2]>=3 and h[4]>=60]
json.dump(B,open('base2.json','w'));ids=[i for i in dict.fromkeys(ids) if i not in have];print('nuevos',len(ids),flush=True)
with open('nx.jsonl','a') as f, cf.ThreadPoolExecutor(44) as ex:
    for a in range(0,len(ids),200):
        for r in ex.map(lambda i:get('/api/hphoto?nx='+i),ids[a:a+200]):
            if r and r.get('name'): f.write(json.dumps(r)+'\n')
        f.flush()
