import json,urllib.request,urllib.parse,time,sys
UA={'user-agent':'Top3HotelsNames/1.0 (https://www.top3hotels.com/contact)'}
d=json.load(open('ll.json'))
q2c={}
for k,v in d.items(): q2c.setdefault(v['qid'],[]).append(k)
qids=list(q2c); lab={}
for i in range(0,len(qids),50):
    q=urllib.parse.urlencode({'action':'wbgetentities','ids':'|'.join(qids[i:i+50]),'props':'labels|claims','languages':'en|es|de|fr|it|pt|da','format':'json'})
    for a in range(6):
        try: j=json.load(urllib.request.urlopen(urllib.request.Request('https://www.wikidata.org/w/api.php?'+q,headers=UA),timeout=60)); break
        except Exception as e: print('retry',i,e,file=sys.stderr); time.sleep(6*(a+1))
    for qid,e in j.get('entities',{}).items():
        labels={l:x['value'] for l,x in e.get('labels',{}).items()}
        p31=[c['mainsnak'].get('datavalue',{}).get('value',{}).get('id') for c in e.get('claims',{}).get('P31',[])]
        lab[qid]={'labels':labels,'p31':p31}
    time.sleep(1.2)
out={}
for qid,cids in q2c.items():
    for c in cids: out[c]={'qid':qid,**lab.get(qid,{})}
json.dump(out,open('wd.json','w'),ensure_ascii=False); print(len(out))
